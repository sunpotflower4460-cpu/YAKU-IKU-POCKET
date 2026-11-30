import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Modal, Platform, Text } from 'react-native';
import ScanScreen from '../../app/(tabs)/scan';
import { AiConsentModal } from '../components/AiConsentModal';
import { useGameStore } from '../store/useGameStore';
import { MAX_OBSERVATIONS } from '../store/limits';

let mockShot = 0;
jest.mock('expo-camera', () => {
  const ReactLib = jest.requireActual<typeof React>('react');
  return {
    useCameraPermissions: () => [{ granted: true }, jest.fn()],
    CameraView: ReactLib.forwardRef(function Camera({ onCameraReady }: { onCameraReady: () => void }, ref: React.Ref<unknown>) {
      ReactLib.useImperativeHandle(ref, () => ({
        takePictureAsync: async () => ({ uri: `file://shot-${++mockShot}.jpg`, base64: '/9j/2Q==' }),
      }));
      ReactLib.useEffect(() => { onCameraReady(); }, [onCameraReady]);
      return null;
    }),
  };
});
jest.mock('expo-router', () => {
  const ReactLib = jest.requireActual<typeof React>('react');
  return {
    useRouter: () => ({ push: jest.fn(), navigate: jest.fn() }),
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
jest.mock('../utils/observationPhotoStorage', () => ({
  persistObservationPhoto: async (uri: string) => uri,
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
