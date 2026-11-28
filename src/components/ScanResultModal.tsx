import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RARITY_XP, XP_PER_RESCAN } from '../store/useGameStore';
import {
  AccessibilityInfo,
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  Modal,
  findNodeHandle,
  Pressable,
  ScrollView,
  Image,
  Share,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Plant } from '../types';
import { IdentificationCandidate } from '../types/observation';
import { CapturedPhoto, ORGAN_LABEL } from '../types/capture';
import { RarityStars } from './RarityStars';
import { DangerBadge, DANGER_LABEL } from './DangerBadge';
import { SafetyBanner } from './SafetyBanner';
import { DisclaimerBanner } from './DisclaimerBanner';
import { getSafetyWarnings } from '../data/safety';
import { assessCandidateSafety } from '../utils/candidateSafety';
import { useReduceMotion } from '../utils/reduceMotion';
import { useTheme } from '../theme/ThemeProvider';
import { buildTraitChecklist } from '../utils/traitChecklist';
import { TraitCheck, TraitCheckState, summarizeTraitChecks } from '../types/traitCheck';
import { FEATURE_FLAGS } from '../constants/featureFlags';
import * as Haptics from '../utils/haptics';

interface Props {
  visible: boolean;
  plant: Plant | null;
  confidence: number;
  isNewDiscovery: boolean;
  usedRealAI: boolean;
  /** Demo (mock) mode: result is view-only — no save, no XP, no registration. */
  isDemo?: boolean;
  /** True while the selected observation photo/record is being persisted. */
  isSaving?: boolean;
  reason?: string;
  candidates?: IdentificationCandidate[];
  selectedPlantId?: string;
  onSelectCandidate?: (candidate: IdentificationCandidate) => void;
  photos?: Pick<CapturedPhoto, 'id' | 'uri' | 'organ'>[];
  saveError?: string;
  /** Receives the user's completed 現物確認 checklist (empty if unused/skipped). */
  onAddToZukan: (traitChecks: TraitCheck[]) => void;
  onScanAgain: () => void;
}

export function ScanResultModal({
  visible,
  plant,
  confidence,
  isNewDiscovery,
  usedRealAI,
  isDemo = false,
  isSaving = false,
  reason,
  candidates,
  selectedPlantId,
  onSelectCandidate,
  photos = [],
  saveError,
  onAddToZukan,
  onScanAgain,
}: Props) {
  const theme = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const stackActions = width < 350 || fontScale >= 1.4;
  const stackTraitActions = width < 350 || fontScale >= 1.35;
  const showCompare = !!candidates && candidates.length > 1;
  const candidateSafety = candidates ? assessCandidateSafety(candidates) : null;
  const reduceMotion = useReduceMotion();
  const resultHeadingRef = useRef<React.ElementRef<typeof Text>>(null);
  const [traitStatesByPlant, setTraitStatesByPlant] = useState<Record<string, Record<string, TraitCheckState>>>({});
  const [showDescription, setShowDescription] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const preview = photos[previewIndex] ?? photos[0];
  const traitStates = plant ? traitStatesByPlant[plant.id] : undefined;
  const traitItems = useMemo(
    () => (FEATURE_FLAGS.compareInField && plant && usedRealAI && !isDemo ? buildTraitChecklist(plant) : []),
    [plant, usedRealAI, isDemo]
  );
  useEffect(() => {
    if (!visible) {
      setTraitStatesByPlant({});
      setShowDescription(false);
      setPreviewIndex(0);
    }
  }, [visible]);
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
      const node = findNodeHandle(resultHeadingRef.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }, delay);
    return () => clearTimeout(timer);
  }, [visible, reduceMotion, theme.motion.stateChange]);

  if (!plant) return null;

  async function handleShareDiscovery() {
    if (!plant || isSaving) return;
    const rarityStars = '★'.repeat(plant.rarity) + '☆'.repeat(5 - plant.rarity);
    const dangerLabel = DANGER_LABEL[plant.danger];
    const msg =
      `植物候補を観察しました\n\n` +
      `${plant.emoji} ${plant.name} (${plant.nameEn})\n` +
      `珍しさの目安: ${rarityStars}\n` +
      `注意区分: ${dangerLabel}\n\n` +
      `薬育ポケットのフィールドノートから\n` +
      `※AIの候補は参考情報です。採取・摂取はアプリだけで判断せず、専門家に確認してください。\n` +
      `#薬育ポケット #植物観察 #${plant.name}`;
    try {
      await Share.share({ message: msg });
    } catch { /* user cancellation */ }
  }

  const isDangerous = plant.danger === 'RED';
  const isWarning = plant.danger === 'YELLOW';
  const confidenceLabel = usedRealAI && confidence > 0 && Number.isFinite(confidence)
    ? `画像一致度 ${Math.round(Math.min(confidence, 100))}%`
    : null;

  function traitStateColor(state: TraitCheckState) {
    if (state === 'match') return theme.colors.statusObserved;
    if (state === 'mismatch') return theme.colors.statusDanger;
    return theme.colors.textTertiary;
  }

  const requestClose = () => {
    if (!isSaving) onScanAgain();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={requestClose}
    >
      <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }]}>
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={requestClose}
          style={[styles.card, { backgroundColor: theme.colors.surfacePrimary, borderColor: theme.colors.borderStrong, shadowColor: theme.colors.shadow }]}
        >
          <View style={[styles.sheetHeader, { borderColor: theme.colors.borderSubtle }]}>
            <View style={[styles.headerIcon, { backgroundColor: theme.colors.surfaceTertiary }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Ionicons name={isDemo ? 'flask-outline' : 'scan-outline'} size={21} color={theme.colors.accentPrimary} />
            </View>
            <Text ref={resultHeadingRef} style={[styles.sheetTitle, { color: theme.colors.textPrimary }]} accessibilityRole="header">
              {isDemo ? 'デモ結果' : '植物候補を見比べる'}
            </Text>
            {!isDemo && isNewDiscovery && (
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
            {isDemo && (
              <View style={[styles.fallbackNotice, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
                <Ionicons name="information-circle-outline" size={19} color={theme.colors.accentPrimary} />
                <Text style={[styles.fallbackText, { color: theme.colors.textPrimary }]}>
                  写真の内容とは関係のないサンプル候補です。観察記録・図鑑・XPには反映されません。
                </Text>
              </View>
            )}

            {preview && (
              <View style={[styles.photoPanel, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
                <Image
                  source={{ uri: preview.uri }}
                  resizeMode="contain"
                  style={[styles.photoPreview, { backgroundColor: theme.colors.surfaceTertiary }]}
                  accessibilityLabel={`撮影した写真 ${previewIndex + 1}、${ORGAN_LABEL[preview.organ]}`}
                  accessibilityIgnoresInvertColors
                />
                <View style={styles.photoCopy}>
                  <Text style={[styles.photoLabel, { color: theme.colors.textPrimary }]}>撮影した写真</Text>
                  <Text style={[styles.photoHint, { color: theme.colors.textSecondary }]}>写真 {previewIndex + 1} · {ORGAN_LABEL[preview.organ]}</Text>
                  {photos.length > 1 && (
                    <View style={styles.previewActions} accessibilityRole="radiogroup" accessibilityLabel="表示する写真">
                      {photos.map((photo, index) => {
                        const selected = index === previewIndex;
                        return (
                          <Pressable
                            key={photo.id}
                            onPress={() => setPreviewIndex(index)}
                            accessibilityRole="radio"
                            accessibilityLabel={`写真 ${index + 1}、${ORGAN_LABEL[photo.organ]}`}
                            aria-checked={selected}
                            style={[styles.previewButton, { backgroundColor: selected ? theme.colors.accentPrimary : theme.colors.surfacePrimary }]}
                          >
                            <Text style={[styles.previewNumber, { color: selected ? theme.colors.textOnAccent : theme.colors.textPrimary }]}>{index + 1}</Text>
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
                <Text style={[styles.compareHeadline, { color: theme.colors.textPrimary }]} accessibilityRole="header">候補が{candidates.length}件あります</Text>
                <Text style={[styles.compareSubtext, { color: theme.colors.textSecondary }]}>特徴を確認する候補を選んでください。</Text>

                {candidateSafety && (candidateSafety.hasDangerousCandidate || candidateSafety.hasLookalikeRisk) && (
                  <View
                    style={[
                      styles.compareSafetyBlock,
                      { backgroundColor: `${theme.colors.statusDanger}10`, borderColor: `${theme.colors.statusDanger}55` },
                    ]}
                    accessibilityRole="alert"
                  >
                    <Ionicons name="warning" size={17} color={theme.colors.statusDanger} />
                    <Text style={[styles.compareSafetyText, { color: theme.colors.statusDanger }]}>
                      候補の中に危険植物、または有毒な類似種があります。採取・摂取の判断には使用しないでください。
                    </Text>
                  </View>
                )}

                <View style={styles.candidateList} accessibilityRole="radiogroup">
                  {candidates.map((candidate) => {
                    const selected = candidate.plant.id === selectedPlantId;
                    return (
                      <Pressable
                        key={candidate.plant.id}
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
                        accessibilityLabel={`候補${candidate.score.overallRank}: ${candidate.plant.name}、${DANGER_LABEL[candidate.plant.danger]}、画像との一致度${candidate.score.visionScore === undefined ? '不明' : `${candidate.score.visionScore}%`}${selected ? '、選択中' : ''}`}
                      >
                        <View style={[styles.candidateEmojiWrap, { backgroundColor: theme.colors.surfaceSecondary }]} accessibilityElementsHidden>
                          <Text style={styles.candidateEmoji}>{candidate.plant.emoji}</Text>
                        </View>
                        <View style={styles.candidateTextBlock}>
                          <View style={styles.candidateNameRow}>
                            <Text style={[styles.candidateRank, { color: theme.colors.textTertiary }]}>候補{candidate.score.overallRank}</Text>
                            <Text style={[styles.candidateName, { color: theme.colors.textPrimary }]}>{candidate.plant.name}</Text>
                          </View>
                          <Text style={[styles.candidateLatin, { color: theme.colors.textTertiary }]}>{candidate.plant.nameLatin}</Text>
                          <View style={styles.candidateMetaRow}>
                            <DangerBadge danger={candidate.plant.danger} size="sm" />
                            {candidate.score.visionScore !== undefined && (
                              <Text style={[styles.candidateScore, { color: theme.colors.textSecondary }]}>画像一致 {candidate.score.visionScore}%</Text>
                            )}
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

            <View style={[styles.identity, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle }]}>
              <View style={[styles.identityIcon, { backgroundColor: theme.colors.surfaceTertiary }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Text style={styles.identityEmoji}>{plant.emoji}</Text>
              </View>
              <View style={styles.identityCopy}>
                <Text style={[styles.plantName, { color: theme.colors.textPrimary }]} accessibilityRole="header">{plant.name}</Text>
                <Text style={[styles.plantNameLatin, { color: theme.colors.textSecondary }]}>{plant.nameLatin}</Text>
                <DangerBadge danger={plant.danger} size="sm" />
                {confidenceLabel && <Text style={[styles.confidenceLabel, { color: theme.colors.textSecondary }]}>{confidenceLabel}</Text>}
              </View>
            </View>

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

            <SafetyBanner warnings={getSafetyWarnings(plant.id)} />

            {usedRealAI && reason && (
              <View
                style={[
                  styles.reasonBox,
                  { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle },
                ]}
              >
                <View style={styles.reasonTitleRow}>
                  <Ionicons name="search-outline" size={14} color={theme.colors.accentPrimary} />
                  <Text style={[styles.reasonLabel, { color: theme.colors.textPrimary }]}>候補にした理由</Text>
                </View>
                <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>{reason}</Text>
              </View>
            )}

            {traitItems.length > 0 && (
              <View
                style={[
                  styles.traitCheckContainer,
                  { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle },
                ]}
              >
                <Text style={[styles.traitCheckHeadline, { color: theme.colors.textPrimary }]} accessibilityRole="header">目の前の植物と見比べる</Text>
                <Text style={[styles.traitCheckSubtext, { color: theme.colors.textSecondary }]}>AIの候補をそのまま正解とせず、実物の特徴を一つずつ照合してください。</Text>
                <Text style={[styles.traitCheckSummaryText, { color: theme.colors.textSecondary }]} accessibilityLiveRegion="polite">
                  一致 {traitSummary.match}　不一致 {traitSummary.mismatch}　未確認 {traitSummary.unknown}
                </Text>
                {traitSummary.mismatch > 0 && (
                  <Text style={[styles.traitCheckSubtext, { color: theme.colors.statusCaution }]}>
                    一致しない特徴があります。ほかの候補や写真を見直してください。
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

            {plant.warningNote && (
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

            <Pressable
              onPress={() => setShowDescription((open) => !open)}
              accessibilityRole="button"
              accessibilityState={{ expanded: showDescription }}
              style={({ pressed }) => [styles.descriptionToggle, { backgroundColor: theme.colors.surfaceSecondary }, pressed && styles.buttonPressed]}
            >
              <Ionicons name="book-outline" size={17} color={theme.colors.accentPrimary} />
              <Text style={[styles.descriptionLabel, { color: theme.colors.textPrimary }]}>図鑑の解説</Text>
              <Ionicons name={showDescription ? 'chevron-up' : 'chevron-down'} size={16} color={theme.colors.textSecondary} />
            </Pressable>
            {showDescription && (
              <View style={styles.descriptionBody}>
                <Text style={[styles.plantNameLatin, { color: theme.colors.textSecondary }]}>{plant.nameEn}</Text>
                <RarityStars rarity={plant.rarity} size="sm" />
                <Text style={[styles.description, { color: theme.colors.textSecondary }]}>{plant.description}</Text>

                {plant.effects.length > 0 && (
                  <View style={styles.effectsContainer}>
                    <View style={styles.effectsTitleRow}>
                      <Ionicons name="leaf-outline" size={16} color={theme.colors.textSecondary} />
                      <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>伝統的な用途・言い伝え</Text>
                    </View>
                    <View style={styles.effectTags}>
                      {plant.effects.map((effect) => (
                        <View
                          key={effect}
                          style={[
                            styles.effectTag,
                            { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderSubtle },
                          ]}
                        >
                          <Text style={[styles.effectText, { color: theme.colors.textSecondary }]}>{effect}</Text>
                        </View>
                      ))}
                    </View>
                    <Text style={[styles.effectsCaveat, { color: theme.colors.textTertiary }]}>伝統的な記録・言い伝えであり、効果・効能を保証する情報ではありません。</Text>
                  </View>
                )}

              </View>
            )}

            <View style={styles.disclaimerWrap}>
              <DisclaimerBanner compact />
            </View>
          </ScrollView>

          <View style={[styles.actions, { borderTopColor: theme.colors.borderSubtle, backgroundColor: theme.colors.surfacePrimary }]}>
            {saveError && <Text style={[styles.saveError, { color: theme.colors.statusDanger }]} accessibilityRole="alert">{saveError}</Text>}
            {isDemo ? (
              <Pressable
                style={({ pressed }) => [styles.btn, { backgroundColor: theme.colors.accentPrimary }, pressed && styles.buttonPressed]}
                onPress={onScanAgain}
                accessibilityRole="button"
                accessibilityLabel="デモ結果を閉じて写真に戻る"
              >
                <Text style={[styles.btnPrimaryText, { color: theme.colors.textOnAccent }]}>写真に戻る</Text>
              </Pressable>
            ) : (
              <>
                <Text style={[styles.actionContext, { color: theme.colors.textSecondary }]} accessibilityLiveRegion="polite">記録する候補　{plant.name}</Text>
                <View style={[styles.actionRow, stackActions && styles.actionRowStacked]}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.btn,
                      { backgroundColor: theme.colors.surfaceSecondary },
                      isSaving && styles.controlDisabled,
                      pressed && !isSaving && styles.buttonPressed,
                    ]}
                    onPress={requestClose}
                    disabled={isSaving}
                    accessibilityRole="button"
                    accessibilityLabel={isSaving ? '観察記録を保存中' : '写真に戻る'}
                    accessibilityState={{ disabled: isSaving, busy: isSaving }}
                  >
                    <Text style={[styles.btnSecondaryText, { color: theme.colors.textSecondary }]}>写真に戻る</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [
                      styles.btn,
                      { backgroundColor: theme.colors.accentPrimary },
                      isSaving && styles.controlDisabled,
                      pressed && !isSaving && styles.buttonPressed,
                    ]}
                    onPress={() => onAddToZukan(traitChecks)}
                    disabled={isSaving}
                    accessibilityRole="button"
                    accessibilityLabel={isSaving
                      ? '観察記録を保存中'
                      : `観察記録として保存${isNewDiscovery ? `、${RARITY_XP[plant.rarity] ?? 100}XP獲得` : `、${XP_PER_RESCAN}XP獲得`}`}
                    accessibilityState={{ disabled: isSaving, busy: isSaving }}
                  >
                    {isSaving ? (
                      <ActivityIndicator color={theme.colors.textOnAccent} />
                    ) : (
                      <Ionicons name="bookmark-outline" size={18} color={theme.colors.textOnAccent} />
                    )}
                    <Text style={[styles.btnPrimaryText, { color: theme.colors.textOnAccent }]} numberOfLines={2}>
                      {isSaving
                        ? '保存中…'
                        : `記録に保存${isNewDiscovery
                            ? `  +${RARITY_XP[plant.rarity] ?? 100}XP`
                            : `  +${XP_PER_RESCAN}XP`}`}
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
  confidenceLabel: { fontSize: 12, lineHeight: 18, fontWeight: '700' },
  descriptionToggle: { width: '100%', minHeight: 48, borderRadius: 13, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, marginBottom: 10 },
  descriptionLabel: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '800' },
  descriptionBody: { width: '100%', gap: 6 },
  actionContext: { fontSize: 12, lineHeight: 17, fontWeight: '700' },
  saveError: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  compareContainer: { width: '100%', marginBottom: 16 },
  compareHeadline: { fontSize: 17, lineHeight: 22, fontWeight: '800' },
  compareSubtext: { fontSize: 13, lineHeight: 19, marginTop: 4, marginBottom: 12 },
  compareSafetyBlock: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 11, marginBottom: 12 },
  compareSafetyText: { flex: 1, minWidth: 0, fontSize: 13, lineHeight: 19, fontWeight: '700' },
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
  candidateScore: { fontSize: 11, lineHeight: 15, fontWeight: '700' },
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
  effectsContainer: { width: '100%', marginBottom: 13 },
  effectsTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  sectionTitle: { fontSize: 14, lineHeight: 19, fontWeight: '800' },
  effectTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  effectTag: { maxWidth: '100%', borderWidth: StyleSheet.hairlineWidth, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  effectText: { flexShrink: 1, fontSize: 12, lineHeight: 16, fontWeight: '600' },
  effectsCaveat: { marginTop: 8, fontSize: 12, lineHeight: 18 },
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
