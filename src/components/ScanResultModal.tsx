import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Image,
  useWindowDimensions,
} from 'react-native';
import { AppModal } from '../ui/AppModal';
import { Ionicons } from '@expo/vector-icons';
import { Plant } from '../types';
import { IdentificationCandidate } from '../types/observation';
import {
  NEXT_PHOTO_GUIDANCE, TAXON_RANK_LABEL, scanCandidateId,
  type IdentificationReview, type NextPhotoHint, type PlantScanCandidate, type ReferencedPlantTaxon,
} from '../types/plantIdentification';
import { CapturedPhoto, MAX_CAPTURE_PHOTOS, ORGAN_LABEL } from '../types/capture';
import { DangerBadge, DANGER_LABEL } from './DangerBadge';
import { SafetyBanner } from './SafetyBanner';
import { DisclaimerBanner } from './DisclaimerBanner';
import { GuideLink } from './GuideLink';
import { PlantObservationFacts } from './PlantObservationFacts';
import { getPlantFieldProfile } from '../data/plantFieldProfiles';
import { getSafetyWarnings } from '../data/safety';
import { FIELD_READINGS } from '../data/fieldGuide';
import { catalogueTaxonUrl, normalizeScientificName } from '../utils/plantTaxonLookup';
import { assessCandidateSafety } from '../utils/candidateSafety';
import { useReduceMotion } from '../utils/reduceMotion';
import { useTheme } from '../theme/ThemeProvider';
import { buildTraitChecklist } from '../utils/traitChecklist';
import { TraitCheck, TraitCheckState, summarizeTraitChecks } from '../types/traitCheck';
import { FEATURE_FLAGS } from '../constants/featureFlags';
import * as Haptics from '../utils/haptics';
import { focusForAccessibility } from '../utils/accessibilityFocus';
import { shareText } from '../utils/shareText';
import { showAlert } from '../ui/dialog';
import { selectCaptureGuidance } from '../data/comparisonFeatures';
import { findFoodSubjectByScientificName } from '../data/foodKnowledge';
import { useModalPadding } from '../ui/useModalPadding';
import { CONTROL_TEXT_SCALE, HEADING_TEXT_SCALE } from '../theme/textScale';

interface Props {
  visible: boolean;
  plant: Plant | null;
  taxon?: ReferencedPlantTaxon;
  isNewDiscovery: boolean;
  savingAs?: 'candidate' | 'unidentified';
  reason?: string;
  candidates?: readonly PlantScanCandidate[];
  selectedCandidateId?: string;
  onSelectCandidate?: (candidate: PlantScanCandidate) => void;
  nextPhoto?: NextPhotoHint;
  photos?: (Pick<CapturedPhoto, 'id' | 'uri' | 'organ'> & { photoNumber?: number })[];
  capturedPhotoCount?: number;
  review?: IdentificationReview;
  excludedPhotoText?: string;
  saveError?: string;
  /** Receives the user's completed 現物確認 checklist (empty if unused/skipped). */
  onAddToZukan: (traitChecks: TraitCheck[]) => Promise<boolean>;
  onSaveUnidentified: () => Promise<boolean>;
  onScanAgain: () => void;
  /**
   * 今回の写真の結果を保ったまま、候補の一般知識を読みに行く。保存や確定はしない。
   * 値が変わるのは新しい結果になったときだけ。読書で画面が隠れても、見分けのチェックは残す。
   */
  contextKey?: number | string;
  onReadCandidate?: (target: { plantId: string } | { foodQuery: string }) => void;
}

export function ScanResultModal({
  visible,
  plant,
  taxon,
  isNewDiscovery,
  savingAs,
  reason,
  candidates,
  selectedCandidateId,
  onSelectCandidate,
  nextPhoto,
  photos = [],
  capturedPhotoCount = photos.length,
  review,
  excludedPhotoText,
  saveError,
  onAddToZukan,
  onSaveUnidentified,
  onScanAgain,
  contextKey,
  onReadCandidate,
}: Props) {
  const theme = useTheme();
  const isSaving = savingAs !== undefined;
  const { width, fontScale } = useWindowDimensions();
  const stackActions = width < 350 || fontScale >= 1.4;
  const stackTraitActions = width < 350 || fontScale >= 1.35;
  const showCompare = !!candidates && candidates.length > 1;
  const catalogCandidates = candidates?.filter((candidate): candidate is IdentificationCandidate => !!candidate.plant);
  const candidateSafety = catalogCandidates || review ? assessCandidateSafety(catalogCandidates ?? [], review?.cautionPlantIds) : null;
  const reduceMotion = useReduceMotion();
  const modalPadding = useModalPadding(16);
  const resultHeadingRef = useRef<React.ElementRef<typeof Text>>(null);
  const [traitStatesByPlant, setTraitStatesByPlant] = useState<Record<string, Record<string, TraitCheckState>>>({});
  const [showDescription, setShowDescription] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const currentPreviewIndex = photos[previewIndex] ? previewIndex : 0;
  const preview = photos[currentPreviewIndex];
  const previewNumber = preview?.photoNumber ?? currentPreviewIndex + 1;
  const traitStates = plant ? traitStatesByPlant[plant.id] : undefined;
  const traitItems = useMemo(
    () => (FEATURE_FLAGS.compareInField && plant ? buildTraitChecklist(plant) : []),
    [plant]
  );
  // 読書のために一時的に隠れた間は、チェックを初期化しない。新しい結果（contextKey）か、
  // contextKeyを使わない呼び出しでは閉じたときに初期化する。
  useEffect(() => {
    if (contextKey !== undefined) {
      setTraitStatesByPlant({});
      setShowDescription(false);
      setPreviewIndex(0);
    }
  }, [contextKey]);
  useEffect(() => {
    if (contextKey === undefined && !visible) {
      setTraitStatesByPlant({});
      setShowDescription(false);
      setPreviewIndex(0);
    }
  }, [visible, contextKey]);
  const traitChecks: TraitCheck[] = traitItems.map((item) => ({
    traitId: item.id,
    state: traitStates?.[item.id] ?? 'unknown',
  }));
  const traitSummary = summarizeTraitChecks(traitChecks);

  // Focus the result context once when the modal opens. Do not depend on the
  // selected plant: switching candidates while comparing should keep focus on
  // the user's chosen control rather than yanking it back to the header.
  useEffect(() => {
    if (!visible) return;
    const delay = reduceMotion ? 70 : theme.motion.stateChange + 100;
    const timer = setTimeout(() => {
      focusForAccessibility(resultHeadingRef.current);
    }, delay);
    return () => clearTimeout(timer);
  }, [visible, reduceMotion, theme.motion.stateChange]);

  if (!plant && !taxon) return null;
  const fieldProfile = plant ? getPlantFieldProfile(plant.id) : undefined;
  const acceptedName = plant ? catalogCandidates?.find((candidate) => candidate.plant.id === plant.id)?.acceptedScientificName : undefined;
  const selectedName = plant?.name ?? taxon?.japaneseName ?? taxon?.scientificName;
  const captureGuidance = candidates && candidates.length > 1
    ? selectCaptureGuidance({
      candidates: candidates.map((entry) => ({ plantId: entry.plant?.id, scientificName: entry.plant ? undefined : entry.taxon.scientificName })),
      takenOrgans: photos.map(({ organ }) => organ),
    })
    : undefined;
  const readTarget = plant
    ? { plantId: plant.id }
    : taxon && findFoodSubjectByScientificName(taxon.scientificName)
      ? { foodQuery: taxon.scientificName }
      : undefined;
  const matchingReading = taxon && taxon.rank !== 'genus' && taxon.rank !== 'family' ? FIELD_READINGS.find((reading) => reading.kind === 'plant' &&
    normalizeScientificName(reading.scientificName) === normalizeScientificName(taxon.scientificName)) : undefined;
  const unnamedSaveLabel = taxon ? '候補をメモして保存' : '未特定として保存';
  const showRetakeAction = !!taxon && !!nextPhoto;
  const returnToPhotosLabel = nextPhoto
    ? (capturedPhotoCount < MAX_CAPTURE_PHOTOS ? '追加撮影へ' : '写真を入れ替える')
    : '写真に戻る';

  async function handleShareDiscovery() {
    if (!plant || isSaving) return;
    const rarityStars = '★'.repeat(plant.rarity) + '☆'.repeat(5 - plant.rarity);
    const dangerLabel = plant.danger === 'GREEN' ? '食用の可否は未判定' : DANGER_LABEL[plant.danger];
    const msg =
      `植物候補を観察しました\n\n` +
      `${plant.emoji} ${plant.name} (${plant.nameEn})\n` +
      `珍しさの目安: ${rarityStars}\n` +
      `注意区分: ${dangerLabel}\n\n` +
      `薬育ポケットのフィールドノートから\n` +
      `※AIの候補は参考情報です。採取・摂取はアプリだけで判断せず、専門家に確認してください。\n` +
      `#薬育ポケット #植物観察 #${plant.name}`;
    try {
      if ((await shareText(msg)) === 'copied') showAlert('コピーしました', '共有する内容をクリップボードにコピーしました。');
    } catch { /* user cancellation */ }
  }

  const isDangerous = plant?.danger === 'RED';
  const isWarning = plant?.danger === 'YELLOW';
  const selectedWarnings = plant ? getSafetyWarnings(plant.id) : [];
  const resultWarnings = candidateSafety?.warnings ?? selectedWarnings;
  const needsRiskAlert = isDangerous || candidateSafety?.hasDangerousCandidate || resultWarnings.length > 0;
  const preferUnidentified = !!taxon || candidates?.some((entry) => !entry.plant) || needsRiskAlert || isWarning || traitSummary.mismatch > 0;
  const highlightUnidentified = preferUnidentified && !showRetakeAction;
  const unidentifiedColor = highlightUnidentified ? theme.colors.textOnAccent : theme.colors.textPrimary;
  const candidateColor = preferUnidentified ? theme.colors.textPrimary : theme.colors.textOnAccent;

  function traitStateColor(state: TraitCheckState) {
    if (state === 'match') return theme.colors.statusObserved;
    if (state === 'mismatch') return theme.colors.statusDanger;
    return theme.colors.textTertiary;
  }

  const requestClose = () => {
    if (!isSaving) onScanAgain();
  };

  return (
    <AppModal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={requestClose}
    >
      <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }, modalPadding]}>
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={requestClose}
          style={[styles.card, { backgroundColor: theme.colors.surfacePrimary, borderColor: theme.colors.borderStrong, shadowColor: theme.colors.shadow }]}
        >
          <View style={[styles.sheetHeader, { borderColor: theme.colors.borderSubtle }]}>
            <View style={[styles.headerIcon, { backgroundColor: theme.colors.surfaceTertiary }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Ionicons name="scan-outline" size={21} color={theme.colors.accentPrimary} />
            </View>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} ref={resultHeadingRef} style={[styles.sheetTitle, { color: theme.colors.textPrimary }]} accessibilityRole="header">
              {taxon && taxon.rank !== 'species' ? `${TAXON_RANK_LABEL[taxon.rank]}までの候補` : showCompare ? '植物候補を見比べる' : '植物の候補'}
            </Text>
            {plant && isNewDiscovery && (
              <Pressable
                style={({ pressed }) => [styles.headerButton, pressed && styles.buttonPressed]}
                onPress={handleShareDiscovery}
                disabled={isSaving}
                accessibilityRole="button"
                accessibilityLabel={`${plant.name}の観察をシェア`}
              >
                <Ionicons name="share-outline" size={20} color={theme.colors.accentPrimary} />
              </Pressable>
            )}
            <Pressable
              style={({ pressed }) => [styles.headerButton, { backgroundColor: theme.colors.surfaceSecondary }, pressed && styles.buttonPressed]}
              onPress={requestClose}
              disabled={isSaving}
              accessibilityRole="button"
              accessibilityLabel="観察結果を閉じる"
              accessibilityHint="撮影した写真に戻ります"
            >
              <Ionicons name="close" size={20} color={theme.colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.fallbackNotice, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
              <Ionicons name="information-circle-outline" size={19} color={theme.colors.accentPrimary} />
              <Text style={[styles.fallbackText, { color: theme.colors.textPrimary }]}>
                写真から推定した候補です。採取・摂取の判断には使用しないでください。
              </Text>
            </View>

            {review && (
              <View style={[styles.reasonBox, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
                <Text style={[styles.reasonLabel, { color: theme.colors.textPrimary }]}>
                  {review.mode === 'agreement' ? '2つの画像判定が同じ植物を候補に挙げました' :
                    review.limitedBy === 'lookalike' ? '有毒な植物との区別には、花や実の特徴が必要です' :
                      review.limitedBy === 'ambiguous_name' ? '同じ学名が使われる複数の植物に共通する分類を表示しています' :
                        review.limitedBy === 'name_unverified' ? '照合できた分類の範囲で候補を表示しています' :
                          review.mode === 'broader' ? 'もう一段絞るには、別の部位が手がかりになります' : '画像判定による候補'}
                </Text>
                {review.providers.includes('plantnet') && <GuideLink href="https://plantnet.org/" label="Powered by Pl@ntNet" external />}
                {excludedPhotoText && (
                  <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>
                    {`今回の判定に使えた写真は${photos.length}枚です。\n${excludedPhotoText}`}
                  </Text>
                )}
              </View>
            )}

            {needsRiskAlert && (
              <View
                style={[styles.compareSafetyBlock, { backgroundColor: `${theme.colors.statusDanger}10`, borderColor: `${theme.colors.statusDanger}55` }]}
                accessibilityRole="alert"
              >
                <Ionicons name="warning" size={17} color={theme.colors.statusDanger} />
                <View style={styles.compareSafetyCopy}>
                  <Text style={[styles.compareSafetyText, { color: theme.colors.statusDanger }]}>
                    有毒な植物との取り違えに注意が必要です。
                  </Text>
                  {resultWarnings.length > 0 && (
                    <Text style={[styles.compareSafetyText, { color: theme.colors.statusDanger }]}>
                      類似種への注意　{resultWarnings.map((warning) => warning.name).join('、')}
                    </Text>
                  )}
                </View>
              </View>
            )}

            {preview && (
              <View style={[styles.photoPanel, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
                <Image
                  source={{ uri: preview.uri }}
                  resizeMode="contain"
                  style={[styles.photoPreview, { backgroundColor: theme.colors.surfaceTertiary }]}
                  accessibilityLabel={`撮影した写真 ${previewNumber}、${ORGAN_LABEL[preview.organ]}`}
                  accessibilityIgnoresInvertColors
                />
                <View style={styles.photoCopy}>
                  <Text style={[styles.photoLabel, { color: theme.colors.textPrimary }]}>撮影した写真</Text>
                  <Text style={[styles.photoHint, { color: theme.colors.textSecondary }]}>写真 {previewNumber} · {ORGAN_LABEL[preview.organ]}</Text>
                  {photos.length > 1 && (
                    <Text style={[styles.photoHint, { color: theme.colors.textSecondary }]}>観察ノートには写真 {photos[0].photoNumber ?? 1} を保存します。</Text>
                  )}
                  {photos.length > 1 && (
                    <View style={styles.previewActions} accessibilityRole="radiogroup" accessibilityLabel="表示する写真">
                      {photos.map((photo, index) => {
                        const selected = index === currentPreviewIndex;
                        const photoNumber = photo.photoNumber ?? index + 1;
                        return (
                          <Pressable
                            key={photo.id}
                            onPress={() => setPreviewIndex(index)}
                            accessibilityRole="radio"
                            accessibilityLabel={`写真 ${photoNumber}、${ORGAN_LABEL[photo.organ]}`}
                            aria-checked={selected}
                            style={[styles.previewButton, { backgroundColor: selected ? theme.colors.accentPrimary : theme.colors.surfacePrimary }]}
                          >
                            <Text style={[styles.previewNumber, { color: selected ? theme.colors.textOnAccent : theme.colors.textPrimary }]}>{photoNumber}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                </View>
              </View>
            )}

            {showCompare && candidates && (
              <View style={styles.compareContainer}>
                <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={[styles.compareHeadline, { color: theme.colors.textPrimary }]} accessibilityRole="header">候補が{candidates.length}件あります</Text>
                <Text style={[styles.compareSubtext, { color: theme.colors.textSecondary }]}>特徴を確認する候補を選んでください。</Text>

                <View style={styles.candidateList} accessibilityRole="radiogroup">
                  {candidates.map((candidate) => {
                    const selected = scanCandidateId(candidate) === selectedCandidateId;
                    const candidatePlant = candidate.plant;
                    const candidateTaxon = candidate.plant ? undefined : candidate.taxon;
                    const scientificName = candidatePlant?.nameLatin ?? candidateTaxon?.scientificName;
                    const label = candidatePlant?.name ?? candidateTaxon?.japaneseName ?? scientificName;
                    const detail = candidateTaxon
                      ? `${TAXON_RANK_LABEL[candidateTaxon.rank]}の候補`
                      : candidatePlant?.danger === 'GREEN' ? '食用の可否は未判定' : DANGER_LABEL[candidatePlant?.danger ?? 'GREEN'];
                    return (
                      <Pressable
                        key={scanCandidateId(candidate)}
                        style={({ pressed }) => [
                          styles.candidateCard,
                          {
                            backgroundColor: selected ? theme.colors.surfaceSecondary : theme.colors.surfacePrimary,
                            borderColor: selected ? theme.colors.accentPrimary : theme.colors.borderSubtle,
                          },
                          pressed && !isSaving && styles.cardPressed,
                          isSaving && styles.controlDisabled,
                        ]}
                        onPress={() => onSelectCandidate?.(candidate)}
                        disabled={isSaving}
                        accessibilityRole="radio"
                        aria-checked={selected}
                        accessibilityState={{ disabled: isSaving }}
                        accessibilityLabel={`候補${candidate.score.overallRank}　${label}、${detail}${selected ? '、選択中' : ''}`}
                      >
                        <View style={[styles.candidateEmojiWrap, { backgroundColor: theme.colors.surfaceSecondary }]} accessibilityElementsHidden>
                          {candidatePlant ? <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={styles.candidateEmoji}>{candidatePlant.emoji}</Text> :
                            <Ionicons name="leaf-outline" size={21} color={theme.colors.accentPrimary} />}
                        </View>
                        <View style={styles.candidateTextBlock}>
                          <View style={styles.candidateNameRow}>
                            <Text style={[styles.candidateRank, { color: theme.colors.textTertiary }]}>候補{candidate.score.overallRank}</Text>
                            <Text style={[styles.candidateName, { color: theme.colors.textPrimary }]}>{label}</Text>
                          </View>
                          {label !== scientificName && <Text style={[styles.candidateLatin, { color: theme.colors.textTertiary }]}>{scientificName}</Text>}
                          <View style={styles.candidateMetaRow}>
                            {candidatePlant && candidatePlant.danger !== 'GREEN' && <DangerBadge danger={candidatePlant.danger} size="sm" />}
                            {candidateTaxon && <Text style={[styles.candidateRank, { color: theme.colors.textSecondary }]}>{detail}</Text>}
                            {candidate.score.seasonScore === 1 && (
                              <View style={[styles.candidateSeasonChip, { backgroundColor: theme.colors.surfaceSecondary }]}>
                                <Ionicons name="leaf-outline" size={11} color={theme.colors.accentPrimary} />
                                <Text style={[styles.candidateSeasonChipText, { color: theme.colors.accentPrimary }]}>季節が合う</Text>
                              </View>
                            )}
                          </View>
                        </View>
                        <Ionicons
                          name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                          size={22}
                          color={selected ? theme.colors.accentPrimary : theme.colors.textTertiary}
                        />
                      </Pressable>
                    );
                  })}
                </View>

              </View>
            )}

            {plant && <View style={[styles.identity, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
              <View style={[styles.identityIcon, { backgroundColor: theme.colors.surfaceTertiary }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={styles.identityEmoji}>{plant.emoji}</Text>
              </View>
              <View style={styles.identityCopy}>
                <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={[styles.plantName, { color: theme.colors.textPrimary }]} accessibilityRole="header">{plant.name}</Text>
                <Text style={[styles.plantNameLatin, { color: theme.colors.textSecondary }]}>{plant.nameLatin}</Text>
                {acceptedName && (
                  <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>{`分類資料での学名　${acceptedName}`}</Text>
                )}
                {plant.danger !== 'GREEN' && <DangerBadge danger={plant.danger} size="sm" />}
              </View>
            </View>}

            {taxon && (
              <View style={[styles.identity, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
                <View style={[styles.identityIcon, { backgroundColor: theme.colors.surfaceTertiary }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <Ionicons name="leaf-outline" size={23} color={theme.colors.accentPrimary} />
                </View>
                <View style={styles.identityCopy}>
                  <Text style={[styles.candidateRank, { color: theme.colors.accentPrimary }]}>{TAXON_RANK_LABEL[taxon.rank]}の候補</Text>
                  <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={[styles.plantName, { color: theme.colors.textPrimary }]} accessibilityRole="header">{selectedName}</Text>
                  {taxon.japaneseName && <Text style={[styles.plantNameLatin, { color: theme.colors.textSecondary }]}>{taxon.scientificName}</Text>}
                  <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>学名は分類資料と照合済みです。写真の同定と、扱いに関する安全性は未確認です。</Text>
                  <GuideLink href={catalogueTaxonUrl(taxon.id)} label="分類資料を見る · Catalogue of Life" external />
                  {matchingReading && <GuideLink href={`/read/${matchingReading.id}`} label="フィールドブックで特徴を読む" />}
                </View>
              </View>
            )}

            {readTarget && onReadCandidate && (
              <Pressable
                onPress={() => onReadCandidate(readTarget)}
                disabled={isSaving}
                accessibilityRole="button"
                accessibilityLabel={`${selectedName}の食べ方・味の記録と見分け方を読む`}
                accessibilityHint="保存せずに読めます。戻ると、この写真の結果と見分けのチェックがそのまま残っています"
                style={({ pressed }) => [styles.readKnowledge, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderStrong }, pressed && styles.cardPressed, isSaving && styles.controlDisabled]}
              >
                <Ionicons name="book-outline" size={19} color={theme.colors.accentPrimary} />
                <View style={styles.readKnowledgeCopy}>
                  <Text style={[styles.reasonLabel, { color: theme.colors.textPrimary }]}>この候補について読む</Text>
                  <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>見分け方・食べ方・味の記録。保存はされず、戻ると今回の写真と確認の状態が残ります。</Text>
                </View>
                <Ionicons name="chevron-forward" size={17} color={theme.colors.accentPrimary} />
              </Pressable>
            )}

            {captureGuidance && (
              <View style={[styles.reasonBox, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
                <View style={styles.reasonTitleRow}>
                  <Ionicons name="camera-outline" size={17} color={theme.colors.accentPrimary} />
                  <Text style={[styles.reasonLabel, { color: theme.colors.textPrimary }]}>{captureGuidance.pairNames.join('と')}を見比べるための追加撮影</Text>
                </View>
                <Text style={[styles.reasonText, { color: theme.colors.textPrimary }]}>{captureGuidance.feature.prompt}</Text>
                <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>{captureGuidance.feature.caution}</Text>
                <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>次の場合は無理に撮り足さなくて構いません: {captureGuidance.stopWhen.join('／')}。</Text>
                {captureGuidance.sources.map((source) => (
                  <GuideLink key={source.url} href={source.url as `https://${string}`} label={`比較の出典: ${source.label}`} external />
                ))}
              </View>
            )}

            {nextPhoto && (
              <View style={[styles.reasonBox, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
                <View style={styles.reasonTitleRow}>
                  <Ionicons name="camera-outline" size={17} color={theme.colors.accentPrimary} />
                  <Text style={[styles.reasonLabel, { color: theme.colors.textPrimary }]}>次に撮るなら</Text>
                </View>
                <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>{NEXT_PHOTO_GUIDANCE[nextPhoto]}</Text>
              </View>
            )}

            {isDangerous && (
              <View
                style={[
                  styles.alertBox,
                  { backgroundColor: `${theme.colors.statusDanger}10`, borderColor: `${theme.colors.statusDanger}55` },
                ]}
                accessibilityRole="alert"
              >
                <Ionicons name="skull-outline" size={18} color={theme.colors.statusDanger} />
                <Text style={[styles.alertText, { color: theme.colors.statusDanger }]}>
                  危険・有毒として登録されている植物候補です。採取・摂取せず、専門家に確認してください。
                </Text>
              </View>
            )}
            {isWarning && (
              <View
                style={[
                  styles.alertBox,
                  { backgroundColor: `${theme.colors.statusCaution}10`, borderColor: `${theme.colors.statusCaution}55` },
                ]}
                accessibilityRole="alert"
              >
                <Ionicons name="warning-outline" size={18} color={theme.colors.statusCaution} />
                <Text style={[styles.alertText, { color: theme.colors.statusCaution }]}>扱いに注意が必要な植物候補です。利用前に必ず安全情報を確認してください。</Text>
              </View>
            )}

            <SafetyBanner warnings={selectedWarnings} />

            {!!reason && (
              <View
                style={[
                  styles.reasonBox,
                  { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle },
                ]}
              >
                <View style={styles.reasonTitleRow}>
                  <Ionicons name="search-outline" size={14} color={theme.colors.accentPrimary} />
                  <Text style={[styles.reasonLabel, { color: theme.colors.textPrimary }]}>AIが挙げた特徴（未確認）</Text>
                </View>
                <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>{reason}</Text>
              </View>
            )}

            {plant && traitItems.length > 0 && (
              <View
                style={[
                  styles.traitCheckContainer,
                  { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle },
                ]}
              >
                <Text style={[styles.traitCheckHeadline, { color: theme.colors.textPrimary }]} accessibilityRole="header">観察の手がかりを記録</Text>
                <Text style={[styles.traitCheckSubtext, { color: theme.colors.textSecondary }]}>生育場所や時期は参考情報です。記録しても、種や安全性が確認された状態にはなりません。</Text>
                <Text style={[styles.traitCheckSummaryText, { color: theme.colors.textSecondary }]} accessibilityLiveRegion="polite">
                  一致 {traitSummary.match}　不一致 {traitSummary.mismatch}　未確認 {traitSummary.unknown}
                </Text>
                {traitSummary.mismatch > 0 && (
                  <Text style={[styles.traitCheckSubtext, { color: theme.colors.statusCaution }]}>
                    一致しない点があります。見分けがつかないときは、未特定として写真を残せます。
                  </Text>
                )}
                {traitItems.map((item) => {
                  const state = traitStates?.[item.id] ?? 'unknown';
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.traitItemCard,
                        { backgroundColor: theme.colors.surfacePrimary, borderColor: theme.colors.borderSubtle },
                      ]}
                    >
                      <Text style={[styles.traitItemLabel, { color: theme.colors.textPrimary }]}>{item.label}</Text>
                      <Text style={[styles.traitItemHint, { color: theme.colors.textSecondary }]}>{item.referenceHint}</Text>
                      <View
                        style={[styles.traitItemBtnRow, stackTraitActions && styles.traitItemBtnRowStacked]}
                        accessibilityRole="radiogroup"
                      >
                        {(
                          [
                            { key: 'match', label: '一致' },
                            { key: 'mismatch', label: '違う' },
                            { key: 'unknown', label: '分からない' },
                          ] as { key: TraitCheckState; label: string }[]
                        ).map((option) => {
                          const selected = state === option.key;
                          const optionColor = traitStateColor(option.key);
                          return (
                            <Pressable
                              key={option.key}
                              style={({ pressed }) => [
                                styles.traitItemBtn,
                                stackTraitActions && styles.traitItemBtnStacked,
                                {
                                  backgroundColor: selected ? theme.colors.surfacePrimary : theme.colors.surfaceSecondary,
                                  borderColor: selected ? optionColor : theme.colors.borderSubtle,
                                  borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
                                },
                                pressed && !isSaving && styles.cardPressed,
                                isSaving && styles.controlDisabled,
                              ]}
                              onPress={() => {
                                Haptics.selectionAsync();
                                setTraitStatesByPlant((prev) => ({
                                  ...prev,
                                  [plant.id]: { ...prev[plant.id], [item.id]: option.key },
                                }));
                              }}
                              disabled={isSaving}
                              accessibilityRole="radio"
                              aria-checked={selected}
                              accessibilityState={{ disabled: isSaving }}
                              accessibilityLabel={`${item.label}: ${option.label}`}
                            >
                              {selected && <Ionicons name="checkmark" size={15} color={optionColor} />}
                              <Text style={[styles.traitItemBtnText, { color: selected ? optionColor : theme.colors.textSecondary }]}>{option.label}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {plant?.warningNote && (
              <View
                style={[
                  styles.warningBox,
                  {
                    backgroundColor: `${isDangerous ? theme.colors.statusDanger : theme.colors.statusCaution}0D`,
                    borderColor: `${isDangerous ? theme.colors.statusDanger : theme.colors.statusCaution}44`,
                  },
                ]}
              >
                <Text style={[styles.warningText, { color: isDangerous ? theme.colors.statusDanger : theme.colors.statusCaution }]}>{plant.warningNote}</Text>
              </View>
            )}

            {plant && <Pressable
              onPress={() => setShowDescription((open) => !open)}
              accessibilityRole="button"
              accessibilityLabel="この候補の植物を知る"
              accessibilityState={{ expanded: showDescription }}
              style={({ pressed }) => [styles.descriptionToggle, { backgroundColor: theme.colors.surfaceSecondary }, pressed && styles.buttonPressed]}
            >
              <Ionicons name="book-outline" size={17} color={theme.colors.accentPrimary} aria-hidden />
              <Text style={[styles.descriptionLabel, { color: theme.colors.textPrimary }]}>この候補の植物を知る</Text>
              <Ionicons name={showDescription ? 'chevron-up' : 'chevron-down'} size={16} color={theme.colors.textSecondary} aria-hidden />
            </Pressable>}
            {plant && showDescription && (
              <View style={styles.descriptionBody}>
                {fieldProfile ? (
                  <>
                    <PlantObservationFacts notes={fieldProfile.notes} />
                    {fieldProfile.reference && <GuideLink href={fieldProfile.reference.url} label={fieldProfile.reference.label} external />}
                  </>
                ) : (
                  <Text style={[styles.description, { color: theme.colors.textSecondary }]}>{plant.description}</Text>
                )}
              </View>
            )}

            {plant && <View style={styles.disclaimerWrap}>
              <DisclaimerBanner compact />
            </View>}
          </ScrollView>

          <View style={[styles.actions, { borderTopColor: theme.colors.borderSubtle, backgroundColor: theme.colors.surfacePrimary }]}>
            {saveError && <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.saveError, { color: theme.colors.statusDanger }]} accessibilityRole="alert">{saveError}</Text>}
            <View style={styles.actionContextRow}>
              <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.actionContext, { color: theme.colors.textSecondary }]} accessibilityLiveRegion="polite">
                候補　{selectedName}
              </Text>
              {!showRetakeAction && <Pressable
                style={({ pressed }) => [styles.backAction, pressed && styles.buttonPressed]}
                onPress={requestClose}
                disabled={isSaving}
                accessibilityRole="button"
                accessibilityState={{ disabled: isSaving }}
              >
                <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.btnSecondaryText, { color: theme.colors.accentPrimary }]}>{returnToPhotosLabel}</Text>
              </Pressable>}
            </View>
            <View style={[styles.actionRow, stackActions && styles.actionRowStacked]}>
              <Pressable
                style={({ pressed }) => [
                  styles.btn,
                  { backgroundColor: highlightUnidentified ? theme.colors.accentPrimary : theme.colors.surfaceSecondary },
                  isSaving && styles.controlDisabled,
                  pressed && !isSaving && styles.buttonPressed,
                ]}
                onPress={onSaveUnidentified}
                disabled={isSaving}
                accessibilityRole="button"
                accessibilityLabel={unnamedSaveLabel}
                accessibilityState={{ disabled: isSaving, busy: savingAs === 'unidentified' }}
              >
                {savingAs === 'unidentified' && <ActivityIndicator color={unidentifiedColor} />}
                <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.btnPrimaryText, { color: unidentifiedColor }]}>
                  {savingAs === 'unidentified' ? '保存中…' : unnamedSaveLabel}
                </Text>
              </Pressable>
              {showRetakeAction && (
                <Pressable
                  style={({ pressed }) => [
                    styles.btn,
                    { backgroundColor: theme.colors.accentPrimary },
                    isSaving && styles.controlDisabled,
                    pressed && !isSaving && styles.buttonPressed,
                  ]}
                  onPress={requestClose}
                  disabled={isSaving}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSaving }}
                >
                  <Ionicons name="camera-outline" size={17} color={theme.colors.textOnAccent} aria-hidden />
                  <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.btnPrimaryText, { color: theme.colors.textOnAccent }]}>{returnToPhotosLabel}</Text>
                </Pressable>
              )}
              {plant && <Pressable
                style={({ pressed }) => [
                  styles.btn,
                  { backgroundColor: preferUnidentified ? theme.colors.surfaceSecondary : theme.colors.accentPrimary },
                  isSaving && styles.controlDisabled,
                  pressed && !isSaving && styles.buttonPressed,
                ]}
                onPress={() => onAddToZukan(traitChecks)}
                disabled={isSaving}
                accessibilityRole="button"
                accessibilityLabel="候補として保存"
                accessibilityState={{ disabled: isSaving, busy: savingAs === 'candidate' }}
              >
                {savingAs === 'candidate' && <ActivityIndicator color={candidateColor} />}
                <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.btnPrimaryText, { color: candidateColor }]}>
                  {savingAs === 'candidate' ? '保存中…' : '候補として保存'}
                </Text>
              </Pressable>}
            </View>
          </View>
        </View>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  readKnowledge: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderWidth: 1, borderRadius: 12 },
  readKnowledgeCopy: { flex: 1, minWidth: 0, gap: 2 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: {
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    width: '100%',
    maxWidth: 560,
    maxHeight: '100%',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 24,
    elevation: 18,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, paddingVertical: 10, borderBottomWidth: 1, flexShrink: 0 },
  headerIcon: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  sheetTitle: { flex: 1, minWidth: 0, fontSize: 17, lineHeight: 23, fontWeight: '800' },
  headerButton: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  scroll: { flexShrink: 1 },
  content: { padding: 14, alignItems: 'stretch' },
  photoPanel: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 16, padding: 8, marginBottom: 14 },
  photoPreview: { width: '44%', height: 100, borderRadius: 10 },
  photoCopy: { flex: 1, minWidth: 0, gap: 4 },
  photoHint: { fontSize: 13, lineHeight: 19 },
  previewActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  previewButton: { minWidth: 44, minHeight: 44, padding: 5, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  previewNumber: { fontSize: 13, lineHeight: 18, fontWeight: '800' },
  photoLabel: { fontSize: 14, lineHeight: 19, fontWeight: '800' },
  identity: { flexDirection: 'row', gap: 12, borderWidth: 1, borderRadius: 16, padding: 12, marginBottom: 12 },
  identityIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  identityEmoji: { fontSize: 26 },
  identityCopy: { flex: 1, minWidth: 0, gap: 4 },
  plantName: { fontSize: 22, lineHeight: 30, fontWeight: '800' },
  plantNameLatin: { fontSize: 13, lineHeight: 18, fontStyle: 'italic' },
  descriptionToggle: { width: '100%', minHeight: 48, borderRadius: 13, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, marginBottom: 10 },
  descriptionLabel: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '800' },
  descriptionBody: { width: '100%', gap: 6 },
  actionContextRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  actionContext: { flex: 1, minWidth: 128, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  backAction: { minHeight: 44, paddingHorizontal: 6, justifyContent: 'center' },
  saveError: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  compareContainer: { width: '100%', marginBottom: 16 },
  compareHeadline: { fontSize: 17, lineHeight: 22, fontWeight: '800' },
  compareSubtext: { fontSize: 13, lineHeight: 19, marginTop: 4, marginBottom: 12 },
  compareSafetyBlock: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 11, marginBottom: 12 },
  compareSafetyCopy: { flex: 1, minWidth: 0, gap: 4 },
  compareSafetyText: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  candidateList: { gap: 8 },
  candidateCard: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 15, borderWidth: 1.5, padding: 10 },
  candidateEmojiWrap: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  candidateEmoji: { fontSize: 25 },
  candidateTextBlock: { flex: 1, minWidth: 0 },
  candidateNameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  candidateRank: { fontSize: 10, lineHeight: 14, fontWeight: '800' },
  candidateName: { flexShrink: 1, fontSize: 14, lineHeight: 19, fontWeight: '800' },
  candidateLatin: { fontSize: 11, lineHeight: 15, fontStyle: 'italic', marginTop: 1 },
  candidateMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 6, flexWrap: 'wrap' },
  candidateSeasonChip: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 3 },
  candidateSeasonChipText: { fontSize: 10, lineHeight: 13, fontWeight: '700' },
  traitCheckContainer: { width: '100%', borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 13, marginBottom: 16 },
  traitCheckHeadline: { fontSize: 15, lineHeight: 20, fontWeight: '800' },
  traitCheckSubtext: { fontSize: 13, lineHeight: 19, marginTop: 4, marginBottom: 9 },
  traitCheckSummaryText: { fontSize: 12, lineHeight: 17, fontWeight: '700', marginBottom: 10 },
  traitItemCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 11, marginBottom: 9 },
  traitItemLabel: { fontSize: 13, lineHeight: 18, fontWeight: '800' },
  traitItemHint: { fontSize: 12, lineHeight: 18, marginTop: 3, marginBottom: 10 },
  traitItemBtnRow: { flexDirection: 'row', gap: 7 },
  traitItemBtnRowStacked: { flexDirection: 'column' },
  traitItemBtn: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, paddingVertical: 7, flexDirection: 'row', gap: 5 },
  traitItemBtnStacked: { flex: 0, width: '100%' },
  traitItemBtnText: { fontSize: 12, lineHeight: 16, fontWeight: '700', textAlign: 'center' },
  alertBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 11, marginBottom: 12, width: '100%' },
  alertText: { flex: 1, minWidth: 0, fontWeight: '700', fontSize: 13, lineHeight: 19 },
  reasonBox: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 11, marginBottom: 13, width: '100%' },
  reasonTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 },
  reasonLabel: { fontSize: 12, lineHeight: 16, fontWeight: '800' },
  reasonText: { fontSize: 13, lineHeight: 20 },
  fallbackNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, padding: 11, marginBottom: 11, width: '100%' },
  fallbackText: { flexShrink: 1, minWidth: 0, fontSize: 13, lineHeight: 19 },
  description: { fontSize: 14, lineHeight: 22, textAlign: 'left', width: '100%', marginBottom: 15 },
  warningBox: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 11, marginBottom: 11, width: '100%' },
  warningText: { fontSize: 12, lineHeight: 18, fontWeight: '600' },
  disclaimerWrap: { width: '100%', borderRadius: 15, overflow: 'hidden' },
  actions: { flexShrink: 0, gap: 7, padding: 12, borderTopWidth: StyleSheet.hairlineWidth },
  actionRow: { flexDirection: 'row', gap: 9 },
  actionRowStacked: { flexDirection: 'column' },
  btn: { flex: 1, minHeight: 52, flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 15, alignItems: 'center', justifyContent: 'center', gap: 6 },
  btnPrimaryText: { flexShrink: 1, fontWeight: '800', fontSize: 13, lineHeight: 18, textAlign: 'center' },
  btnSecondaryText: { fontWeight: '700', fontSize: 13, lineHeight: 18, textAlign: 'center' },
  controlDisabled: { opacity: 0.58 },
  cardPressed: { opacity: 0.76, transform: [{ scale: 0.995 }] },
  buttonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
});
