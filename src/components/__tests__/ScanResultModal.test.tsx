import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import { ScanResultModal } from '../ScanResultModal';
import { PLANTS, getPlantById } from '../../data/plants';
import { getPlantFieldProfile } from '../../data/plantFieldProfiles';
import { IdentificationCandidate } from '../../types/observation';

jest.mock('../../utils/reduceMotion', () => ({ useReduceMotion: () => true }));

function allText(root: TestRenderer.ReactTestInstance): string[] {
  return root.findAllByType(Text).map((n) => (Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children ?? '')));
}

function candidate(plantId: string, rank: number, visionScore: number): IdentificationCandidate {
  const plant = getPlantById(plantId)!;
  return { plant, score: { visionScore, overallRank: rank }, reason: 'test reason' };
}

/** Find the Pressable whose rendered text includes `label` (e.g. a labelled button). */
function findButtonByText(root: TestRenderer.ReactTestInstance, label: string): TestRenderer.ReactTestInstance {
  return root
    .findAll((node) => typeof node.props.onPress === 'function')
    .find((node) => allText(node).some((t) => t.includes(label)))!;
}

function renderModal(element: React.ReactElement) {
  act(() => {
    renderer = TestRenderer.create(element);
  });
  return renderer!;
}

jest.mock('../GuideLink', () => ({
  GuideLink: () => null,
}));

// ScanResultModal starts focus and state synchronization on mount;
// unmount inside act so no state/timer work leaks beyond a test boundary.
let renderer: TestRenderer.ReactTestRenderer | null = null;
afterEach(() => {
  if (renderer) {
    act(() => renderer?.unmount());
  }
  renderer = null;
});

describe('ScanResultModal — candidate compare (§7.5)', () => {
  it('shows the single-result view (no compare header) when only one candidate exists', () => {
    renderModal(
      <ScanResultModal
        visible
        plant={PLANTS[0]}
        isNewDiscovery={false}
        candidates={[candidate(PLANTS[0].id, 1, 90)]}
        selectedCandidateId={PLANTS[0].id}
        onAddToZukan={async () => true}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );
    const texts = allText(renderer!.root);
    expect(texts.some((t) => t.includes('候補が') && t.includes('件あります'))).toBe(false);
    expect(texts.some((t) => t.includes('採取・摂取の判断には使用しないでください'))).toBe(true);
    expect(texts.some((t) => t.includes('90%') || t.includes('一般に食用とされる'))).toBe(false);
  });

  it('shows a named dangerous look-alike and its source even for a single candidate', () => {
    const plant = getPlantById('p040')!;
    const result = renderModal(
      <ScanResultModal
        visible
        plant={plant}
        isNewDiscovery={false}
        candidates={[candidate(plant.id, 1, 90)]}
        selectedCandidateId={plant.id}
        onAddToZukan={async () => true}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );
    const texts = allText(result.root);
    expect(texts.some((text) => text.startsWith('類似種への注意') && text.includes('イヌサフラン'))).toBe(true);
    expect(result.root.findAllByProps({ accessibilityLabel: 'イヌサフランの注意情報の出典を開く' })).not.toHaveLength(0);
  });

  it('offers to save just the photo when a candidate has a dangerous look-alike', () => {
    const plant = getPlantById('p040')!;
    const onSaveUnidentified = jest.fn();
    const onAddToZukan = jest.fn();
    const result = renderModal(
      <ScanResultModal
        visible
        plant={plant}
        isNewDiscovery={true}
        candidates={[candidate(plant.id, 1, 98)]}
        selectedCandidateId={plant.id}
        onSaveUnidentified={onSaveUnidentified}
        onAddToZukan={onAddToZukan}
        onScanAgain={() => {}}
      />
    );

    act(() => findButtonByText(result.root, '未特定として保存').props.onPress());
    expect(onSaveUnidentified).toHaveBeenCalledTimes(1);
    expect(onAddToZukan).not.toHaveBeenCalled();
    expect(allText(result.root).some((text) => text.includes('XP'))).toBe(false);
  });

  it('shows the compare header and every candidate name when multiple candidates exist', () => {
    const [a, b] = PLANTS;
    renderModal(
      <ScanResultModal
        visible
        plant={a}
        isNewDiscovery={false}
        candidates={[candidate(a.id, 1, 90), candidate(b.id, 2, 60)]}
        selectedCandidateId={a.id}
        onAddToZukan={async () => true}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );
    const texts = allText(renderer!.root);
    expect(texts.some((t) => t.includes('候補が2件あります'))).toBe(true);
    expect(texts.some((t) => t.includes(a.name))).toBe(true);
    expect(texts.some((t) => t.includes(b.name))).toBe(true);
  });

  it('shows the cross-candidate safety block when a dangerous plant is among the candidates', () => {
    const trikabuto = getPlantById('p024')!; // トリカブト, RED
    const tanpopo = getPlantById('p001')!; // non-RED comparison candidate
    renderModal(
      <ScanResultModal
        visible
        plant={tanpopo}
        isNewDiscovery={false}
        candidates={[candidate(tanpopo.id, 1, 70), candidate(trikabuto.id, 2, 55)]}
        selectedCandidateId={tanpopo.id}
        onAddToZukan={async () => true}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );
    const texts = allText(renderer!.root);
    expect(texts.some((t) => t.includes('有毒な植物との取り違えに注意が必要です'))).toBe(true);
    expect(texts.some((t) => t.includes('採取・摂取の判断には使用しないでください'))).toBe(true);
  });

  it('calls onSelectCandidate when a candidate card is pressed', () => {
    const [a, b] = PLANTS;
    const onSelect = jest.fn();
    renderModal(
      <ScanResultModal
        visible
        plant={a}
        isNewDiscovery={false}
        candidates={[candidate(a.id, 1, 90), candidate(b.id, 2, 60)]}
        selectedCandidateId={a.id}
        onSelectCandidate={onSelect}
        onAddToZukan={async () => true}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );
    const secondCandidateButton = renderer!.root.findAll(
      (node) => node.props.accessibilityLabel?.startsWith(`候補2　${b.name}`)
    )[0];
    act(() => secondCandidateButton.props.onPress());
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0].plant.id).toBe(b.id);
  });

  it('shows the selected plant’s notes before saving and switches them with the candidate', () => {
    const [first, second] = PLANTS;
    const save = jest.fn();
    function result(plant: typeof first) {
      return <ScanResultModal
        visible
        plant={plant}
        isNewDiscovery={false}

        candidates={[candidate(first.id, 1, 80), candidate(second.id, 2, 70)]}
        selectedCandidateId={plant.id}
        onAddToZukan={save}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />;
    }
    const modal = renderModal(result(first));
    act(() => findButtonByText(modal.root, 'この候補の植物を知る').props.onPress());
    expect(allText(modal.root)).toContain(getPlantFieldProfile(first.id)?.notes.appearance);

    act(() => modal.update(result(second)));
    expect(allText(modal.root)).toContain(getPlantFieldProfile(second.id)?.notes.appearance);
    expect(allText(modal.root)).not.toContain(getPlantFieldProfile(first.id)?.notes.appearance);
    expect(save).not.toHaveBeenCalled();
  });

  it('shows a wider taxon and a concrete next step while keeping the save provisional', () => {
    const saveMemo = jest.fn();
    const addToZukan = jest.fn();
    renderModal(
      <ScanResultModal
        visible
        plant={null}
        taxon={{ id: '4JYX', rank: 'genus', japaneseName: 'イチジク属', scientificName: 'Ficus' }}
        isNewDiscovery={false}

        nextPhoto="leaf_underside"
        onAddToZukan={addToZukan}
        onSaveUnidentified={saveMemo}
        onScanAgain={() => {}}
      />
    );
    const texts = allText(renderer!.root);
    expect(texts).toContain('属までの候補');
    expect(texts).toContain('イチジク属');
    expect(texts).toContain('Ficus');
    expect(texts.some((text) => text.includes('葉の裏側'))).toBe(true);
    expect(texts).not.toContain('候補として保存');
    act(() => findButtonByText(renderer!.root, '候補をメモして保存').props.onPress());
    expect(saveMemo).toHaveBeenCalledTimes(1);
    expect(addToZukan).not.toHaveBeenCalled();
  });

  it('keeps the original photo numbers and accounts for excluded photos when offering a retake', () => {
    renderModal(
      <ScanResultModal
        visible
        plant={null}
        taxon={{ id: '4JYX', rank: 'genus', scientificName: 'Ficus' }}
        isNewDiscovery={false}

        nextPhoto="leaf"
        capturedPhotoCount={5}
        photos={[
          { id: 'second', uri: '/second.jpg', organ: 'leaf', photoNumber: 2 },
          { id: 'fifth', uri: '/fifth.jpg', organ: 'flower', photoNumber: 5 },
        ]}
        onAddToZukan={async () => true}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );
    expect(allText(renderer!.root)).toContain('観察ノートには写真 2 を保存します。');
    expect(allText(renderer!.root)).toContain('写真を入れ替える');
    const fifthPhoto = renderer!.root.findAll((node) => node.props.accessibilityLabel === '写真 5、花' && !!node.props.onPress)[0];
    act(() => fifthPhoto.props.onPress());
    expect(allText(renderer!.root)).toContain('写真 5 · 花');
  });
});

describe('ScanResultModal — 現物確認チェックリスト (v3 §7.3, PR18)', () => {
  it('shows the checklist and both ways of saving for a result', () => {
    renderModal(
      <ScanResultModal
        visible
        plant={PLANTS[0]}
        isNewDiscovery={false}
        onAddToZukan={async () => true}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );
    const texts = allText(renderer!.root);
    expect(texts.some((t) => t.includes('観察の手がかりを記録'))).toBe(true);
    expect(texts).toContain('未特定として保存');
    expect(texts).toContain('候補として保存');
  });

  it('updates the match/mismatch/unknown summary as the user taps and passes checks through onAddToZukan', () => {
    const onAdd = jest.fn();
    renderModal(
      <ScanResultModal
        visible
        plant={PLANTS[0]}
        isNewDiscovery={false}
        onAddToZukan={onAdd}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );
    const matchButtons = renderer!.root.findAll(
      (node) => typeof node.props.accessibilityLabel === 'string' && node.props.accessibilityLabel.startsWith('生育場所: 一致')
    );
    act(() => matchButtons[0].props.onPress());

    const texts = allText(renderer!.root);
    expect(texts.some((t) => t.includes('一致 1') && t.includes('未確認'))).toBe(true);

    // Trigger save via the primary CTA and confirm the checklist state is forwarded.
    act(() => {
      findButtonByText(renderer!.root, '候補として保存').props.onPress();
    });

    expect(onAdd).toHaveBeenCalledTimes(1);
    const passedChecks = onAdd.mock.calls[0][0];
    expect(passedChecks.find((c: { traitId: string }) => c.traitId === 'habitat').state).toBe('match');
  });

  it('keeps checklist answers with their own candidate when switching back and forth', () => {
    const [a, b] = PLANTS;
    const candidates = [candidate(a.id, 1, 80), candidate(b.id, 2, 60)];
    const resultFor = (plant: typeof a) => (
      <ScanResultModal
        visible
        plant={plant}
        isNewDiscovery={false}
        candidates={candidates}
        selectedCandidateId={plant.id}
        onAddToZukan={async () => true}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );
    const result = renderModal(resultFor(a));
    const [matchButton] = result.root.findAll(
      (node) => node.props.accessibilityLabel === '生育場所: 一致'
    );
    act(() => matchButton.props.onPress());
    expect(allText(result.root).some((text) => text.includes('一致 1'))).toBe(true);

    act(() => result.update(resultFor(b)));
    expect(allText(result.root).some((text) => text.includes('一致 0'))).toBe(true);

    act(() => result.update(resultFor(a)));
    expect(allText(result.root).some((text) => text.includes('一致 1'))).toBe(true);
  });

  describe('候補から読む往復（C1）', () => {
    const plant = getPlantById('p009')!;
    const element = (props: { visible: boolean; contextKey: number; onRead?: (t: unknown) => void }) => (
      <ScanResultModal
        visible={props.visible}
        plant={plant}
        isNewDiscovery={false}
        contextKey={props.contextKey}
        onReadCandidate={props.onRead}
        onAddToZukan={async () => true}
        onSaveUnidentified={async () => true}
        onScanAgain={() => {}}
      />
    );

    it('候補を読むボタンは、保存せずに対象の植物IDを渡す', () => {
      const onRead = jest.fn();
      const result = renderModal(element({ visible: true, contextKey: 1, onRead }));
      const button = result.root.findAll((node) => typeof node.props.accessibilityLabel === 'string'
        && node.props.accessibilityLabel.includes('を読む') && typeof node.props.onPress === 'function')[0];
      act(() => button.props.onPress());
      expect(onRead).toHaveBeenCalledWith({ plantId: 'p009' });
    });

    it('読書のために一時的に隠れても、同じ結果の見分けのチェックを保つ', () => {
      const result = renderModal(element({ visible: true, contextKey: 1 }));
      const [match] = result.root.findAll((node) => node.props.accessibilityLabel === '生育場所: 一致');
      act(() => match.props.onPress());
      act(() => result.update(element({ visible: false, contextKey: 1 })));
      act(() => result.update(element({ visible: true, contextKey: 1 })));
      expect(allText(result.root).some((text) => text.includes('一致 1'))).toBe(true);
    });

    it('新しい識別結果（別のcontextKey）では、前の結果のチェックを持ち越さない', () => {
      const result = renderModal(element({ visible: true, contextKey: 1 }));
      const [match] = result.root.findAll((node) => node.props.accessibilityLabel === '生育場所: 一致');
      act(() => match.props.onPress());
      act(() => result.update(element({ visible: true, contextKey: 2 })));
      expect(allText(result.root).some((text) => text.includes('一致 0'))).toBe(true);
    });
  });
});
