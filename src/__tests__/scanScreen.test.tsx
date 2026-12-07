import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Modal, Platform, Text } from 'react-native';
import ScanScreen from '../../app/(tabs)/scan';
import { AiConsentModal } from '../components/AiConsentModal';
import { ScanResultModal } from '../components/ScanResultModal';
import { PhotoReviewModal } from '../components/PhotoReviewModal';
import { PLANTS } from '../data/plants';
import type { CapturedPhoto } from '../types/capture';
import type { IdentificationCandidate } from '../types/observation';
import { scanPlant, type ScanOutcome } from '../utils/aiRecognition';
import { deleteObservationPhoto, persistObservationPhoto } from '../utils/observationPhotoStorage';
import { useGameStore } from '../store/useGameStore';
import { MAX_OBSERVATIONS } from '../store/limits';

let mockShot = 0;
type CameraShot = { uri: string; width: number; height: number };
const mockTakePicture = jest.fn<Promise<CameraShot>, []>();
const mockNavigation = { push: jest.fn(), navigate: jest.fn() };
const nextShot = async (): Promise<CameraShot> => ({ uri: `file://shot-${++mockShot}.jpg`, width: 1200, height: 900 });
jest.mock('expo-camera', () => {
  const ReactLib = jest.requireActual<typeof React>('react');
  return {
    useCameraPermissions: () => [{ granted: true }, jest.fn()],
    CameraView: ReactLib.forwardRef(function Camera({ onCameraReady }: { onCameraReady: () => void }, ref: React.Ref<unknown>) {
      ReactLib.useImperativeHandle(ref, () => ({
        takePictureAsync: () => mockTakePicture(),
      }));
      ReactLib.useEffect(() => { onCameraReady(); }, [onCameraReady]);
      return null;
    }),
  };
});
jest.mock('expo-router', () => {
  const ReactLib = jest.requireActual<typeof React>('react');
  return {
    useRouter: () => mockNavigation,
    useFocusEffect: (effect: () => void) => ReactLib.useEffect(effect, [effect]),
  };
});
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('../utils/reduceMotion', () => ({ useReduceMotion: () => true }));
jest.mock('../utils/haptics', () => ({
  impactAsync: jest.fn(), notificationAsync: jest.fn(), selectionAsync: jest.fn(),
  ImpactFeedbackStyle: {}, NotificationFeedbackType: {},
}));
jest.mock('../components/GuideLink', () => ({ GuideLink: () => null }));
jest.mock('../utils/aiRecognition', () => ({ scanPlant: jest.fn() }));
jest.mock('../utils/observationPhotoStorage', () => ({
  persistObservationPhoto: jest.fn(async (uri: string) => uri),
  clearObservationPhotos: jest.fn(async () => {}),
  deleteObservationPhoto: jest.fn(),
  deleteAllObservationPhotos: jest.fn(),
}));

const DROPPED_PHOTOS = '写真1だけが残り';

describe('camera screen with AI analysis off', () => {
  let renderer: TestRenderer.ReactTestRenderer;
  let fetchSpy: jest.SpyInstance;

  const texts = () => renderer.root.findAllByType(Text)
    .map((node) => ([] as unknown[]).concat(node.props.children).join(''));
  const shows = (part: string) => texts().some((text) => text.includes(part));
  const pressables = () => renderer.root.findAll((node) => typeof node.props.onPress === 'function');
  const byLabel = (label: string) => pressables().find((node) => node.props.accessibilityLabel === label);
  const byText = (label: string) => pressables().find((node) => node
    .findAllByType(Text).some((text) => text.props.children === label));
  const press = async (node: TestRenderer.ReactTestInstance | undefined) => {
    expect(node).toBeDefined();
    await act(async () => { await node!.props.onPress(); });
  };
  const noticeModal = () => renderer.root.findAllByType(Modal)
    .find((modal) => typeof modal.props.onDismiss === 'function')!;

  async function captureAndContinue(count: number) {
    await press(byLabel('写真を撮影'));
    for (let taken = 1; taken < count; taken += 1) await press(byLabel('写真を追加撮影'));
    await press(byLabel(`${count}枚の写真の残し方を選ぶ`));
  }

  beforeEach(async () => {
    mockShot = 0;
    mockTakePicture.mockReset().mockImplementation(nextShot);
    jest.mocked(scanPlant).mockReset();
    jest.mocked(persistObservationPhoto).mockReset().mockImplementation(async (uri) => uri);
    useGameStore.setState({ aiConsentGiven: false, unidentifiedObservations: [], scanHistory: [] });
    fetchSpy = jest.spyOn(global, 'fetch');
    await act(async () => { renderer = TestRenderer.create(<ScanScreen />); });
  });
  afterEach(() => {
    act(() => renderer.unmount());
    fetchSpy.mockRestore();
  });

  it('sends nothing, names no plant and offers consent or photo-only saving', async () => {
    await captureAndContinue(1);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(shows('AI解析はオフです')).toBe(true);
    expect(byText('内容を確認してオンにする')).toBeDefined();
    expect(byText('未特定として保存')).toBeDefined();
    expect(shows(DROPPED_PHOTOS)).toBe(false);
  });

  it('warns that only the first photo is kept', async () => {
    await captureAndContinue(2);
    expect(shows(DROPPED_PHOTOS)).toBe(true);
    await press(byText('未特定として保存'));
    expect(useGameStore.getState().unidentifiedObservations).toHaveLength(1);
  });

  it('turns analysis on only after the disclosure is agreed to', async () => {
    await captureAndContinue(1);
    await press(byText('内容を確認してオンにする'));
    // iOS opens the second dialog once the first has closed.
    if (Platform.OS === 'ios') act(() => noticeModal().props.onDismiss());
    const consent = () => renderer.root.findByType(AiConsentModal);
    expect(consent().props.visible).toBe(true);
    expect(useGameStore.getState().aiConsentGiven).toBe(false);

    act(() => consent().props.onAgree());
    expect(useGameStore.getState().aiConsentGiven).toBe(true);
    expect(byLabel('1枚の写真から植物候補を確認する')).toBeDefined();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('offers no second save when the notebook is full', async () => {
    act(() => {
      useGameStore.setState({
        unidentifiedObservations: Array.from({ length: MAX_OBSERVATIONS }, (_, index) => ({
          id: `full-${index}`, observedAt: '2026-11-01T00:00:00.000Z',
        })),
      });
    });
    await captureAndContinue(1);
    await press(byText('未特定として保存'));
    expect(shows('件まで保存できます')).toBe(true);
    expect(byText('未特定として保存')).toBeUndefined();
    expect(byText('写真に戻る')).toBeDefined();
  });
});


function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

function localCandidate(index: number, rank: number, score = 90): IdentificationCandidate {
  return { plant: PLANTS[index], score: { overallRank: rank, visionScore: score } };
}

function identified(candidates: [IdentificationCandidate, ...IdentificationCandidate[]]): Extract<ScanOutcome, { status: 'identified' }> {
  return { status: 'identified', candidates, review: { providers: ['claude', 'plantnet'], mode: 'agreement', cautionPlantIds: [] }, usedRealAI: true };
}

describe('integrated camera, candidate selection and reset boundaries', () => {
  let renderer: TestRenderer.ReactTestRenderer;
  let fetchSpy: jest.SpyInstance;
  let consoleSpy: jest.SpyInstance;
  const scan = jest.mocked(scanPlant);
  const persistPhoto = jest.mocked(persistObservationPhoto);

  const texts = () => renderer.root.findAllByType(Text)
    .map((node) => ([] as unknown[]).concat(node.props.children).join(''));
  const pressables = () => renderer.root.findAll((node) => typeof node.props.onPress === 'function');
  const byLabel = (label: string) => pressables().find((node) => node.props.accessibilityLabel === label);
  const byText = (label: string) => pressables().find((node) => node
    .findAllByType(Text).some((text) => text.props.children === label));
  const press = async (node: TestRenderer.ReactTestInstance | undefined) => {
    expect(node).toBeDefined();
    expect(node!.props.disabled).not.toBe(true);
    await act(async () => { await node!.props.onPress(); });
  };
  const resultProps = () => renderer.root.findByType(ScanResultModal).props;
  const photos = (): CapturedPhoto[] => resultProps().photos;
  const activeNotice = () => renderer.root.findAllByType(Modal)
    .some((modal) => typeof modal.props.onDismiss === 'function' && modal.props.visible);

  async function capture(count: number) {
    await press(byLabel('写真を撮影'));
    for (let taken = 1; taken < count; taken += 1) await press(byLabel('写真を追加撮影'));
  }

  async function identify(count: number) {
    const button = byLabel(`${count}枚の写真から植物候補を確認する`);
    expect(button).toBeDefined();
    await act(async () => {
      const pending = button!.props.onPress();
      await jest.advanceTimersByTimeAsync(700);
      await pending;
    });
  }

  async function startRetake(position: number) {
    const tile = pressables().find((node) => node.props.accessibilityLabel?.startsWith(`写真 ${position} · `));
    await press(tile);
    expect(renderer.root.findByType(PhotoReviewModal).props.position).toBe(position);
    await press(byLabel('この写真を撮り直す'));
  }

  beforeEach(async () => {
    jest.useFakeTimers();
    mockShot = 0;
    mockTakePicture.mockReset().mockImplementation(nextShot);
    mockNavigation.push.mockReset();
    mockNavigation.navigate.mockReset();
    scan.mockReset();
    persistPhoto.mockReset().mockImplementation(async (uri) => uri);
    jest.mocked(deleteObservationPhoto).mockClear();
    useGameStore.setState({ ...useGameStore.getInitialState(), _hasHydrated: true });
    useGameStore.getState().setAiConsentGiven(true);
    fetchSpy = jest.spyOn(global, 'fetch').mockImplementation(() => { throw new Error('Unexpected real network call'); });
    consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await act(async () => { renderer = TestRenderer.create(<ScanScreen />); });
  });

  afterEach(() => {
    act(() => renderer.unmount());
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
    consoleSpy.mockRestore();
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('replaces only the selected failed photo and preserves its organ and the other photos', async () => {
    await capture(3);
    await press(byLabel('写真 2 · 自動'));
    await press(byText('花'));
    await press(byLabel('完了'));
    const originals = photos().map((photo) => ({ ...photo }));
    scan.mockResolvedValueOnce({ status: 'invalid_photo', photoIndex: 1, usedRealAI: true });
    await identify(3);
    await press(byText('写真に戻る'));
    await startRetake(2);
    await press(byLabel('写真 2 を撮り直す'));

    expect(photos()).toHaveLength(3);
    expect(photos()[0]).toEqual(originals[0]);
    expect(photos()[2]).toEqual(originals[2]);
    expect(photos()[1]).toMatchObject({ uri: 'file://shot-4.jpg', organ: 'flower', width: 1200, height: 900 });
    expect(photos()[1].id).not.toBe(originals[1].id);
    expect(byLabel('写真 2 · 花')).toBeDefined();
  });

  it('keeps all originals when a retake is cancelled or the camera fails', async () => {
    await capture(2);
    const originals = photos().map((photo) => ({ ...photo }));
    scan.mockResolvedValueOnce({ status: 'invalid_photo', photoIndex: 0, usedRealAI: true });
    await identify(2);
    await press(byText('写真に戻る'));
    await startRetake(1);
    await press(byText('入れ替えをやめる'));
    expect(photos()).toEqual(originals);
    expect(mockTakePicture).toHaveBeenCalledTimes(2);

    await startRetake(1);
    mockTakePicture.mockRejectedValueOnce(new Error('Camera unavailable'));
    await press(byLabel('写真 1 を撮り直す'));
    expect(photos()).toEqual(originals);
    expect(texts()).toContain('撮影に失敗しました');
    expect(byLabel('写真 1 を撮り直す')).toBeDefined();
  });

  it('saves the same usable photo whose original number is shown in the result', async () => {
    await capture(2);
    scan.mockResolvedValueOnce({ ...identified([localCandidate(0, 1)]), excludedPhotos: [{ photoIndex: 0, kind: 'too_dark' }] });
    await identify(2);
    expect(resultProps().photos).toEqual([expect.objectContaining({ uri: 'file://shot-2.jpg', photoNumber: 2 })]);
    expect(resultProps().excludedPhotoText).toContain('写真 1');
    expect(renderer.root.findAllByProps({ accessibilityLabel: '撮影した写真 2、自動' })).not.toHaveLength(0);
    await press(byLabel('候補として保存'));
    expect(persistPhoto).toHaveBeenCalledWith('file://shot-2.jpg');
    expect(useGameStore.getState().scanHistory).toEqual([expect.objectContaining({ imageUri: 'file://shot-2.jpg', plantId: PLANTS[0].id })]);
  });

  it('uses the first usable photo for a provisional notice too, matching its save warning', async () => {
    await capture(2);
    scan.mockResolvedValueOnce({ status: 'unidentified', nextPhoto: 'leaf', excludedPhotos: [{ photoIndex: 0, kind: 'too_dark' }], usedRealAI: true });
    await identify(2);
    expect(texts().some((text) => text.includes('写真2だけが残り'))).toBe(true);
    await press(byText('未特定として保存'));
    expect(persistPhoto).toHaveBeenCalledWith('file://shot-2.jpg');
    expect(useGameStore.getState().unidentifiedObservations).toEqual([expect.objectContaining({ imageUri: 'file://shot-2.jpg' })]);
  });

  it('saves a taxon outside the catalog as an unidentified memo without discovery or XP', async () => {
    await capture(1);
    scan.mockResolvedValueOnce({
      status: 'identified',
      candidates: [{ taxon: { id: '4JYX', rank: 'genus', japaneseName: 'イチジク属', scientificName: 'Ficus' }, score: { overallRank: 1 } }],
      review: { providers: ['plantnet'], mode: 'broader', cautionPlantIds: [] }, nextPhoto: 'leaf_underside', usedRealAI: true,
    });
    await identify(1);
    expect(byLabel('候補として保存')).toBeUndefined();
    await press(byLabel('候補をメモして保存'));
    const state = useGameStore.getState();
    expect(state.unidentifiedObservations).toEqual([expect.objectContaining({ imageUri: 'file://shot-1.jpg', note: '未確認の属候補　イチジク属' })]);
    expect(state.scanHistory).toEqual([]);
    expect(state.discoveredPlantIds).toEqual([]);
    expect(state.xp).toBe(0);
    expect(mockNavigation.navigate).toHaveBeenCalledWith(expect.objectContaining({ pathname: '/(tabs)/profile' }));
  });

  it.each([
    { score: 85, mismatch: false, expected: 'user_selected' },
    { score: 40, mismatch: false, expected: 'candidates' },
    { score: 85, mismatch: true, expected: 'candidates' },
  ])('saves the selected second plant with $expected state (score $score, mismatch $mismatch)', async ({ score, mismatch, expected }) => {
    await capture(1);
    scan.mockResolvedValueOnce(identified([localCandidate(0, 1, 95), localCandidate(1, 2, score)]));
    await identify(1);
    const second = pressables().find((node) => node.props.accessibilityLabel?.startsWith(`候補2　${PLANTS[1].name}`));
    await press(second);
    if (mismatch) await press(byLabel('生育場所: 違う'));
    await press(byLabel('候補として保存'));

    const state = useGameStore.getState();
    expect(state.scanHistory).toEqual([expect.objectContaining({ plantId: PLANTS[1].id, identificationState: expected })]);
    expect(state.discoveredPlantIds).toEqual([PLANTS[1].id]);
    expect(mockNavigation.push).toHaveBeenCalledWith(`/plant/${PLANTS[1].id}`);
  });

  it.each(['resolve', 'reject'] as const)('ignores a late identification %s after all data is deleted', async (settlement) => {
    await capture(1);
    const request = deferred<ScanOutcome>();
    scan.mockReturnValueOnce(request.promise);
    let pending!: Promise<void>;
    await act(async () => {
      pending = byLabel('1枚の写真から植物候補を確認する')!.props.onPress();
      await jest.advanceTimersByTimeAsync(400);
    });
    expect(scan).toHaveBeenCalledTimes(1);
    await act(async () => { expect(useGameStore.getState().resetAllData()).toBe(true); });
    await act(async () => {
      if (settlement === 'resolve') request.resolve(identified([localCandidate(0, 1)]));
      else request.reject(new Error('Late response failed'));
      await pending;
    });
    expect(resultProps().visible).toBe(false);
    expect(resultProps().plant).toBeNull();
    expect(photos()).toEqual([]);
    expect(activeNotice()).toBe(false);
    expect(useGameStore.getState().scanHistory).toEqual([]);
  });

  it('ignores an in-flight capture after all data is deleted', async () => {
    const shot = deferred<CameraShot>();
    mockTakePicture.mockReturnValueOnce(shot.promise);
    let pending!: Promise<void>;
    await act(async () => { pending = byLabel('写真を撮影')!.props.onPress(); });
    await act(async () => { useGameStore.getState().resetAllData(); });
    await act(async () => {
      shot.resolve({ uri: 'file://late-shot.jpg', width: 1200, height: 900 });
      await pending;
    });
    expect(photos()).toEqual([]);
    expect(activeNotice()).toBe(false);
    expect(byLabel('写真を撮影')?.props.disabled).toBe(false);
  });

  it('prevents a duplicate save and drops a completed photo copy after all data is deleted', async () => {
    await capture(1);
    scan.mockResolvedValueOnce(identified([localCandidate(0, 1)]));
    await identify(1);
    const copy = deferred<string>();
    persistPhoto.mockReturnValueOnce(copy.promise);
    let pending!: Promise<boolean>;
    await act(async () => {
      const save = resultProps().onAddToZukan;
      pending = save([]);
      expect(await save([])).toBe(false);
    });
    expect(persistPhoto).toHaveBeenCalledTimes(1);
    await act(async () => { useGameStore.getState().resetAllData(); });
    await act(async () => {
      copy.resolve('file://durable-copy.jpg');
      expect(await pending).toBe(false);
    });
    expect(deleteObservationPhoto).toHaveBeenCalledWith('file://durable-copy.jpg');
    expect(useGameStore.getState().scanHistory).toEqual([]);
    expect(useGameStore.getState().unidentifiedObservations).toEqual([]);
    expect(resultProps().visible).toBe(false);
    expect(photos()).toEqual([]);
    expect(mockNavigation.push).not.toHaveBeenCalled();
    expect(mockNavigation.navigate).not.toHaveBeenCalled();
  });
});
