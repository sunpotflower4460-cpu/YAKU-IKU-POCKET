import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  Animated,
  Pressable,
  Platform,
  Easing,
  Linking,
  ScrollView,
  Image,
} from 'react-native';
import { AppModal } from '../../src/ui/AppModal';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from '../../src/utils/haptics';
import { useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { scanPlant, type ScanOutcome } from '../../src/utils/aiRecognition';
import { useGameStore } from '../../src/store/useGameStore';
import { ScanResultModal } from '../../src/components/ScanResultModal';
import { PhotoReviewModal } from '../../src/components/PhotoReviewModal';
import { DisclaimerBanner } from '../../src/components/DisclaimerBanner';
import { GuideLink } from '../../src/components/GuideLink';
import {
  NEXT_PHOTO_GUIDANCE, PHOTO_ISSUE_LABEL, RETAKE_PHOTO_GUIDANCE, TAXON_RANK_LABEL, scanCandidateId,
  type NextPhotoHint, type PhotoIssue, type PlantScanCandidate,
} from '../../src/types/plantIdentification';
import { TraitCheck } from '../../src/types/traitCheck';
import { AiConsentModal } from '../../src/components/AiConsentModal';
import { stateForSavedCandidate } from '../../src/utils/identificationState';
import { useReduceMotion } from '../../src/utils/reduceMotion';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { PageMasthead } from '../../src/ui/PageMasthead';
import { FOCUSED_MAX_WIDTH } from '../../src/theme/layout';
import { deleteObservationPhoto, persistObservationPhoto } from '../../src/utils/observationPhotoStorage';
import { MAX_OBSERVATIONS } from '../../src/store/limits';
import { useTheme } from '../../src/theme/ThemeProvider';
import { assessCandidateSafety } from '../../src/utils/candidateSafety';
import { generateId } from '../../src/utils/id';
import {
  CapturedPhoto,
  ORGAN_LABEL,
  PhotoOrgan,
  MAX_CAPTURE_PHOTOS,
} from '../../src/types/capture';
import { NATIVE_DRIVER } from '../../src/utils/animation';
import { useModalPadding } from '../../src/ui/useModalPadding';
import { useLastShown } from '../../src/ui/useLastShown';
import { CONTROL_TEXT_SCALE, HEADING_TEXT_SCALE } from '../../src/theme/textScale';

type ScanState = 'idle' | 'scanning' | 'done';
type ScanNotice = {
  title: string;
  message: string;
  canSaveUnidentified: boolean;
  offerConsent?: boolean;
  returnToPhotosLabel?: string;
  excludedPhotos?: PhotoIssue[];
};
type ScanResult = Extract<ScanOutcome, { status: 'identified' }>;
const AI_OFF_NOTICE: ScanNotice = {
  title: 'AI解析はオフです',
  message: '写真は外部へ送信していません。植物の候補を表示するには、内容を確認してAI解析をオンにしてください。写真だけでも観察ノートに残せます。',
  canSaveUnidentified: true,
  offerConsent: true,
};
const DUPLICATE_PHOTO_MESSAGE = 'この写真はすでに観察ノートにあります。別の写真で記録してください。';

function photoIssuesText(issues: readonly PhotoIssue[]) {
  return issues.map(({ photoIndex, kind }) => `写真 ${photoIndex + 1}　${PHOTO_ISSUE_LABEL[kind]}`).join('\n');
}

// Stages we actually perform, shown honestly — never a step we don't run
// (§7.4 "実際に行っていない処理を表示しない").
type ProcessingStage = 'reviewing' | 'identifying' | 'safety';

const STAGE_LABEL: Record<ProcessingStage, string> = {
  reviewing: '写真を確認中...',
  identifying: '植物候補を解析中...',
  safety: '安全情報を確認中...',
};

// Space reserved below the status bar for the camera controls, and under the frame.
const TOP_CONTROLS_HEIGHT = 8 + 44 + 12;
const FRAME_BOTTOM_GAP = 12;
// Below this the corner frame is left out instead of covering the text around it.
const MIN_VIEWFINDER_SIZE = 96;
// Text on this screen shares a fixed height with the camera and shutter, so it
// stops growing here instead of pushing the controls away.
const OVERLAY_TEXT_SCALE = 1.4;

export default function ScanScreen() {
  const router = useRouter();
  const [isFocused, setIsFocused] = useState(false);
  useFocusEffect(useCallback(() => {
    setIsFocused(true);
    return () => setIsFocused(false);
  }, []));
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const noticePadding = useModalPadding(16);
  const { width, height, fontScale } = useLayoutDimensions();
  // The photo tray and the progress hint shrink the space for the frame, so it is
  // also fitted to what is left.
  const [frameAreaHeight, setFrameAreaHeight] = useState(0);
  const compactControls = width < 380 || fontScale >= 1.3;
  // On the narrowest screens "add" and "identify" must still share one row, or
  // the identify button ends up below the fold.
  const narrowCapture = width < 360 && fontScale < 1.3;
  const {
    discoveredPlantIds,
    recordObservation,
    recordUnidentifiedObservation,
    aiConsentGiven,
    setAiConsentGiven,
    markCandidatesCompared,
    dataResetCount,
  } = useGameStore();

  // Camera permissions
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<'on' | 'off'>('off');
  const cameraRef = useRef<CameraView>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  // The camera unmounts when the tab loses focus and must report ready again.
  useEffect(() => {
    if (!isFocused) {
      setCameraReady(false);
      setCameraError(false);
    }
  }, [isFocused]);

  // Scan state
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [processingStage, setProcessingStage] = useState<ProcessingStage>('reviewing');
  // Multi-photo capture (§7.4): 1-5 photos of the same specimen, each taggable
  // by organ (whole/leaf/flower/...), sent together for identification.
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [reviewPhotoId, setReviewPhotoId] = useState<string>();
  const [replacingPhotoId, setReplacingPhotoId] = useState<string>();
  const [photoFeedback, setPhotoFeedback] = useState<Partial<Record<string, PhotoIssue['kind']>>>({});
  const [scanNotice, setScanNotice] = useState<ScanNotice | null>(null);
  const shownNotice = useLastShown(scanNotice);
  // An unidentified record keeps one photo. Held like the notice while it closes.
  const warnsOfDroppedPhotos = useLastShown(
    scanNotice ? scanNotice.canSaveUnidentified && photos.length > 1 : null
  );
  const [capturing, setCapturing] = useState(false);
  const captureInFlight = useRef(false);
  const [savingObservation, setSavingObservation] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const [savingUnidentified, setSavingUnidentified] = useState(false);
  const saveInFlight = useRef(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  // 新しい識別結果ごとに増える。候補を読みに行って戻っても、同じ結果のチェックを保つ鍵。
  const [resultSerial, setResultSerial] = useState(0);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>();
  const [suggestedPhoto, setSuggestedPhoto] = useState<NextPhotoHint>();
  const [modalVisible, setModalVisible] = useState(false);
  const [consentVisible, setConsentVisible] = useState(false);
  // iOS cannot present a dialog while another is still closing.
  const consentAfterNotice = useRef(false);

  const prioritizeRetake = !!shownNotice?.returnToPhotosLabel || !shownNotice?.canSaveUnidentified;
  const candidates = result?.candidates;
  const selectedCandidate = candidates?.find((entry) => scanCandidateId(entry) === selectedCandidateId) ?? candidates?.[0];
  const selectedPlant = selectedCandidate?.plant;
  const selectedTaxon = selectedCandidate && !selectedCandidate.plant ? selectedCandidate.taxon : undefined;
  const photoIssues = result?.excludedPhotos;
  const analyzedPhotos = photos.flatMap((photo, index) => photoIssues?.some(({ photoIndex }) => index === photoIndex)
    ? [] : [{ ...photo, photoNumber: index + 1 }]);

  const reviewPhotoIndex = photos.findIndex((photo) => photo.id === reviewPhotoId);
  const replacingPhotoIndex = photos.findIndex((photo) => photo.id === replacingPhotoId);
  const replacing = replacingPhotoIndex >= 0;
  const replacementIssue = replacingPhotoId ? photoFeedback[replacingPhotoId] : undefined;
  const photoUri = scanNotice
    ? photos.find((_, index) => !scanNotice.excludedPhotos?.some(({ photoIndex }) => photoIndex === index))?.uri
      ?? photos.find((_, index) => !scanNotice.excludedPhotos?.some(({ photoIndex, kind }) => photoIndex === index && kind === 'unreadable'))?.uri
      ?? null
    : analyzedPhotos[0]?.uri ?? null;
  const cameraControlsLocked = scanState !== 'idle' || capturing || savingUnidentified;
  const hasPhotos = photos.length > 0;
  const captureDisabled = cameraControlsLocked || (!replacing && photos.length >= MAX_CAPTURE_PHOTOS) || !cameraReady;
  const shownNoticePhotoNumber = useLastShown(scanNotice ? photos.findIndex((photo) => photo.uri === photoUri) + 1 : null);

  const processing = scanState === 'scanning' || savingUnidentified;
  const topControlsSpace = insets.top + TOP_CONTROLS_HEIGHT;
  // Margin, padding and the lines of the status label under the frame.
  const overlayScale = Math.min(fontScale, OVERLAY_TEXT_SCALE);
  const statusSpace = 34 + 18 * overlayScale * (overlayScale >= 1.3 ? 2 : 1);
  const fittedHeight = frameAreaHeight
    ? frameAreaHeight - topControlsSpace - FRAME_BOTTOM_GAP - statusSpace
    : Number.POSITIVE_INFINITY;
  const viewfinderSize = Math.min(width * 0.62, height * 0.28, 280, fittedHeight);
  const showViewfinder = viewfinderSize >= MIN_VIEWFINDER_SIZE;

  // "Delete all data" removes the captured files, so drop the tray that shows them.
  useEffect(() => {
    setPhotos([]);
    setResult(null);
    setModalVisible(false);
    setScanNotice(null);
    setConsentVisible(false);
    setScanState('idle');
    setReplacingPhotoId(undefined);
    setPhotoFeedback({});
    setSelectedCandidateId(undefined);
    setSuggestedPhoto(undefined);
  }, [dataResetCount]);

  // Animations
  const reduceMotion = useReduceMotion();
  const scanLineY = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;

  // Scan line
  useEffect(() => {
    if (scanState === 'scanning' && !reduceMotion) {
      const scanLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineY, {
            toValue: viewfinderSize - 4,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: NATIVE_DRIVER,
          }),
          Animated.timing(scanLineY, {
            toValue: 0,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: NATIVE_DRIVER,
          }),
        ])
      );
      scanLoop.start();

      const spinLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(spinAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: NATIVE_DRIVER,
          }),
          Animated.timing(spinAnim, { toValue: 0, duration: 0, useNativeDriver: NATIVE_DRIVER }),
        ])
      );
      spinLoop.start();

      return () => {
        scanLoop.stop();
        spinLoop.stop();
      };
    } else {
      scanLineY.setValue(0);
      spinAnim.setValue(0);
    }
  }, [scanState, reduceMotion, viewfinderSize, scanLineY, spinAnim]);

  // Idle pulse — restrained enough to signal the primary action without
  // making the camera screen feel gamey or visually restless.
  useEffect(() => {
    if (isFocused && scanState === 'idle' && photos.length === 0 && !reduceMotion && !savingUnidentified) {
      const pulseLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.035, duration: 1000, useNativeDriver: NATIVE_DRIVER }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: NATIVE_DRIVER }),
        ])
      );
      pulseLoop.start();
      return () => pulseLoop.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isFocused, scanState, photos.length, reduceMotion, savingUnidentified, pulseAnim]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const processingLabel = STAGE_LABEL[processingStage];
  const cameraStatusLabel = savingUnidentified
    ? '未特定の観察記録を保存中...'
    : capturing
      ? '写真を撮影中...'
      : cameraError
        ? 'カメラを起動できませんでした。画面を開き直してください'
      : scanState === 'idle'
        ? (replacing ? `写真 ${replacingPhotoIndex + 1} を撮り直します` : photos.length === 0
            ? '植物にカメラをかざしてください'
            : photos.length >= MAX_CAPTURE_PHOTOS
              ? (aiConsentGiven ? '写真がそろいました。候補を確認できます' : '写真がそろいました。次へ進めます')
              : '同じ植物の別の部位も撮影できます')
        : scanState === 'scanning'
          ? processingLabel
          : '候補を確認できます';

  // Keep the original photo until a replacement is captured successfully.
  async function handleCapturePhoto() {
    if (captureDisabled || captureInFlight.current || !cameraRef.current) return;
    captureInFlight.current = true;
    const resetAtStart = useGameStore.getState().dataResetCount;
    setCapturing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        base64: false,
        quality: 0.9,
        exif: false,
      });
      const { uri, width: photoWidth, height: photoHeight } = photo ?? {};
      if (!uri || !photoWidth || !photoHeight) throw new Error('Camera returned an empty photo');
      if (useGameStore.getState().dataResetCount !== resetAtStart) return;
      // iOS also reports a session restart as a mount error; a photo proves it works.
      setCameraError(false);
      const replacement = photos.find((entry) => entry.id === replacingPhotoId);
      const captured: CapturedPhoto = {
        id: generateId('photo'), uri, width: photoWidth, height: photoHeight, organ: replacement?.organ ?? 'auto',
      };
      setPhotos((prev) => replacement
        ? prev.map((entry) => entry.id === replacement.id ? captured : entry)
        : [...prev, captured]);
      if (replacement) clearPhotoFeedback(replacement.id);
      setReplacingPhotoId(undefined);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      if (useGameStore.getState().dataResetCount !== resetAtStart) return;
      console.error('[Capture] Error:', err);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setScanNotice({ title: '撮影に失敗しました', message: 'カメラの状態を確認して、もう一度お試しください。', canSaveUnidentified: false });
    } finally {
      captureInFlight.current = false;
      setCapturing(false);
    }
  }

  function clearPhotoFeedback(id: string) {
    setPhotoFeedback((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleRemovePhoto(id: string) {
    if (savingUnidentified) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    clearPhotoFeedback(id);
    if (replacingPhotoId === id) setReplacingPhotoId(undefined);
  }

  function handleSelectOrgan(organ: PhotoOrgan) {
    Haptics.selectionAsync();
    setPhotos((prev) => prev.map((photo) => photo.id === reviewPhotoId ? { ...photo, organ } : photo));
  }

  // ── Identify from the captured photo set ──
  async function handleIdentify() {
    if (cameraControlsLocked || replacing || photos.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!aiConsentGiven) {
      setScanNotice(AI_OFF_NOTICE);
      return;
    }
    setScanState('scanning');
    const resetAtStart = useGameStore.getState().dataResetCount;

    try {
      // Stages shown here are the real steps we perform, in order — never a
      // step we don't actually run (§7.4).
      setProcessingStage('reviewing');
      await new Promise((r) => setTimeout(r, 400)); // let the stage render before the network call
      if (useGameStore.getState().dataResetCount !== resetAtStart) return;

      setProcessingStage('identifying');
      const outcome = await scanPlant(discoveredPlantIds, photos, useGameStore.getState().aiConsentGiven);
      if (useGameStore.getState().dataResetCount !== resetAtStart) return;
      if (outcome.status !== 'ai_off' && outcome.status !== 'error') {
        const issues = outcome.status === 'invalid_photo'
          ? [...(outcome.excludedPhotos ?? []), { photoIndex: outcome.photoIndex, kind: 'unreadable' as const }]
          : outcome.excludedPhotos ?? [];
        const feedback: Partial<Record<string, PhotoIssue['kind']>> = {};
        for (const { photoIndex, kind } of issues) {
          const photo = photos[photoIndex];
          if (photo) feedback[photo.id] = kind;
        }
        setPhotoFeedback(feedback);
      }

      if (outcome.status === 'ai_off') {
        setScanState('idle');
        setScanNotice(AI_OFF_NOTICE);
        return;
      }

      if (outcome.status === 'invalid_photo') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setScanState('idle');
        setScanNotice({
          title: '写真を読み取れませんでした',
          message: `写真 ${outcome.photoIndex + 1} を開くと、同じ位置で撮り直せます。`,
          canSaveUnidentified: false,
        });
        return;
      }

      if (outcome.status === 'photo_quality') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setScanState('idle');
        setSuggestedPhoto(undefined);
        const allUnreadable = outcome.excludedPhotos?.length === photos.length &&
          outcome.excludedPhotos.every(({ kind }) => kind === 'unreadable');
        setScanNotice({
          title: '写真を撮り直す',
          message: allUnreadable ? '写真を入れ替えて、候補をもう一度確認してください。' : '明るい場所で、葉や花の輪郭にピントを合わせてください。',
          canSaveUnidentified: !allUnreadable,
          returnToPhotosLabel: '写真を入れ替える',
          excludedPhotos: outcome.excludedPhotos,
        });
        return;
      }

      if (outcome.status === 'unidentified') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setScanState('idle');
        setSuggestedPhoto(outcome.nextPhoto);
        const caution = assessCandidateSafety([], outcome.cautionPlantIds);
        const prompt = {
          unspecified: '候補を絞る手がかりが足りません。',
          different_candidates: '画像判定の候補が分かれました。',
          name_unverified: '候補の学名を分類資料で確認できませんでした。',
          ambiguous_name: 'この学名は複数の植物に使われます。',
          lookalike: '有毒な植物との見分けに、もう少し特徴が必要です。',
        }[outcome.reason ?? 'unspecified'];
        setScanNotice({
          title: 'もう一枚、違う角度から',
          message: `${prompt}${NEXT_PHOTO_GUIDANCE[outcome.nextPhoto]}${
            outcome.reason !== 'lookalike' && (caution.hasDangerousCandidate || caution.hasLookalikeRisk)
              ? '\n\n有毒な植物との取り違えに注意が必要です。' : ''
          }`,
          canSaveUnidentified: true,
          excludedPhotos: outcome.excludedPhotos,
          returnToPhotosLabel: photos.length < MAX_CAPTURE_PHOTOS ? '写真を撮り足す' : '写真を入れ替える',
        });
        return;
      }

      if (outcome.status === 'catalogue_unavailable') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setScanState('idle');
        setSuggestedPhoto(outcome.nextPhoto);
        const caution = assessCandidateSafety([], outcome.cautionPlantIds);
        setScanNotice({
          title: '分類資料につながりませんでした',
          message: `写真は残っています。時間をおいて、もう一度候補を確認してください。${
            caution.hasDangerousCandidate || caution.hasLookalikeRisk ? '\n\n有毒な植物との取り違えに注意が必要です。' : ''
          }`,
          canSaveUnidentified: true,
          excludedPhotos: outcome.excludedPhotos,
        });
        return;
      }

      if (outcome.status === 'out_of_scope') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setScanState('idle');
        setScanNotice({
          // The guidance names what the photo seems to show.
          title: '植物の候補を出せませんでした',
          message: outcome.guidance,
          canSaveUnidentified: true,
          excludedPhotos: outcome.excludedPhotos,
        });
        return;
      }

      // Real AI call failed (network/timeout/malformed). No random fallback.
      if (outcome.status === 'error') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setScanState('idle');
        setScanNotice(outcome.code === 'rate_limited'
          ? {
              title: 'AIの利用上限に達しました',
              message: '時間をおいてから、もう一度候補を確認してください。写真だけでも観察ノートに残せます。',
              canSaveUnidentified: true,
            }
          : {
              title: 'AIに接続できませんでした',
              message: '写真を残しています。通信状況を確認してからもう一度候補を確認するか、未特定のまま記録してください。',
              canSaveUnidentified: true,
            });
        return;
      }

      const topPlant = outcome.candidates[0].plant;
      if (outcome.candidates.some(({ plant }) => !!plant)) {
        setProcessingStage('safety');
        await new Promise((r) => setTimeout(r, 300));
      }
      if (useGameStore.getState().dataResetCount !== resetAtStart) return;
      setResult(outcome);
      setResultSerial((serial) => serial + 1);
      setSelectedCandidateId(scanCandidateId(outcome.candidates[0]));
      setSuggestedPhoto(outcome.nextPhoto);

      if (topPlant && !discoveredPlantIds.includes(topPlant.id)) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      setScanState('done');
      setModalVisible(true);
    } catch (err) {
      if (useGameStore.getState().dataResetCount !== resetAtStart) return;
      console.error('[Scan] Error:', err);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setScanState('idle');
      setScanNotice({ title: '候補を確認できませんでした', message: '写真を残しています。もう一度候補を確認するか、未特定のまま記録してください。', canSaveUnidentified: true });
    }
  }

  function handleReviewConsent() {
    consentAfterNotice.current = Platform.OS === 'ios';
    setScanNotice(null);
    if (Platform.OS !== 'ios') setConsentVisible(true);
  }

  function handleNoticeDismissed() {
    if (!consentAfterNotice.current) return;
    consentAfterNotice.current = false;
    setConsentVisible(true);
  }

  // User picked a different candidate in the compare view (§7.5) — switch
  // the result to reflect their choice so it (not the top rank) gets saved.
  function handleSelectCandidate(candidate: PlantScanCandidate) {
    Haptics.selectionAsync();
    const id = scanCandidateId(candidate);
    if (selectedCandidateId !== id) {
      markCandidatesCompared();
      setSelectedCandidateId(id);
    }
  }

  async function saveObservation(kind: 'candidate' | 'unidentified', traitChecks?: TraitCheck[]): Promise<boolean> {
    const candidate = selectedPlant ?? null;
    if (saveInFlight.current || !photoUri) return false;
    if (kind === 'candidate' ? !candidate : !(result || scanNotice?.canSaveUnidentified)) return false;

    const fromCandidateResult = modalVisible && !!result;
    const setSaving = kind === 'candidate' ? setSavingObservation : setSavingUnidentified;
    function showSaveError(message: string, canRetry = true) {
      if (fromCandidateResult) {
        setSaveError(message);
      } else {
        setScanNotice({
          title: '観察記録を保存できませんでした',
          message,
          canSaveUnidentified: canRetry,
        });
      }
    }

    saveInFlight.current = true;
    setSaving(true);
    setSaveError(undefined);
    const resetAtStart = useGameStore.getState().dataResetCount;
    try {
      const durableUri = await persistObservationPhoto(photoUri);
      if (useGameStore.getState().dataResetCount !== resetAtStart) {
        if (durableUri !== photoUri) void deleteObservationPhoto(durableUri);
        return false;
      }
      const savedPlant = kind === 'candidate' ? candidate : null;
      const note = selectedTaxon
        ? `未確認の${TAXON_RANK_LABEL[selectedTaxon.rank]}候補　${selectedTaxon.japaneseName ?? selectedTaxon.scientificName}`
        : undefined;
      const outcome = savedPlant
        ? recordObservation(
            savedPlant.id,
            durableUri,
            traitChecks,
            stateForSavedCandidate(
              selectedCandidate?.plant ? selectedCandidate : undefined,
              traitChecks
            )
          )
        : recordUnidentifiedObservation(durableUri, note);
      if (outcome !== 'saved') {
        // Do not leave a copy behind for a record that was not made.
        if (outcome !== 'duplicate' && durableUri !== photoUri) void deleteObservationPhoto(durableUri);
        showSaveError(
          outcome === 'duplicate' ? DUPLICATE_PHOTO_MESSAGE
            : outcome === 'full' ? `観察記録は${MAX_OBSERVATIONS}件まで保存できます。不要な記録を削除してから保存してください。`
              : '候補の植物が図鑑に見つかりませんでした。',
          // Saving the same photo again, or into a full notebook, cannot succeed.
          outcome !== 'duplicate' && outcome !== 'full'
        );
        return false;
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScanState('idle');
      setPhotos([]);
      setPhotoFeedback({});
      setReplacingPhotoId(undefined);
      setScanNotice(null);
      setModalVisible(false);
      setResult(null);
      setSuggestedPhoto(undefined);
      if (savedPlant) router.push(`/plant/${savedPlant.id}`);
      else router.navigate({ pathname: '/(tabs)/profile', params: { saved: String(Date.now()) } });
      return true;
    } catch (err) {
      if (useGameStore.getState().dataResetCount !== resetAtStart) return false;
      console.error('[ObservationSave] Error:', err);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showSaveError('写真はそのまま残っています。端末の空き容量などを確認して、もう一度お試しください。');
      return false;
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  }

  // 候補の一般知識を、保存せずに読む。結果・写真・チェックはこの画面に残り、戻ると同じ状態で開く。
  function handleReadCandidate(target: { plantId: string } | { foodQuery: string }) {
    if ('plantId' in target) router.push({ pathname: '/plant/[id]', params: { id: target.plantId, ctx: 'candidate' } });
    else router.push({ pathname: '/book/food', params: { q: target.foodQuery } });
  }

  function handleReturnToPhotos() {
    if (saveInFlight.current) return;
    setModalVisible(false);
    setResult(null);
    setSaveError(undefined);
    setScanState('idle');
  }

  if (!permission) {
    return (
      <View
        style={[styles.container, styles.permissionLoading, { backgroundColor: theme.colors.canvas }]}
        accessible
        accessibilityRole="text"
        accessibilityLabel="カメラを準備中"
      >
        {/* The camera view uses light status text, which is unreadable here. */}
        {isFocused && <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />}
        <ActivityIndicator size="large" color={theme.colors.accentPrimary} />
        <Text style={[styles.permissionLoadingText, { color: theme.colors.textSecondary }]}>カメラを準備中…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    const mustUseSettings = !permission.canAskAgain;
    const blockedInBrowser = mustUseSettings && Platform.OS === 'web';

    return (
      <View style={[styles.container, { backgroundColor: theme.colors.canvas }]}>
        <PageMasthead title="植物を観察" icon="camera-outline" />
        <ScrollView
          contentContainerStyle={styles.permissionContainer}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <ResponsiveFrame maxWidth={FOCUSED_MAX_WIDTH} style={[styles.permissionCard, { backgroundColor: theme.colors.surfacePrimary, borderColor: theme.colors.borderSubtle }]}>
            <View
              style={[styles.permissionIconWrap, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.borderStrong }]}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Ionicons name="scan-outline" size={56} color={theme.colors.accentPrimary} style={styles.permissionFrameIcon} />
              <Ionicons name="leaf-outline" size={27} color={theme.colors.accentPrimary} />
            </View>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={[styles.permissionTitle, { color: theme.colors.textPrimary }]} accessibilityRole="header">写真から観察を始めよう</Text>
            <Text style={[styles.permissionDesc, { color: theme.colors.textSecondary }]}>
              {blockedInBrowser
                ? 'ブラウザーのサイト設定でカメラを許可し、このページを再読み込みしてください。'
                : mustUseSettings
                  ? '端末の設定でカメラへのアクセスを許可してください。'
                  : '植物を撮影するには、カメラへのアクセスが必要です。'}
            </Text>
            {!blockedInBrowser && (
              <Pressable
                style={({ pressed }) => [styles.permissionBtn, { backgroundColor: theme.colors.accentPrimary }, pressed && styles.buttonPressed]}
                onPress={mustUseSettings ? () => Linking.openSettings() : requestPermission}
                accessibilityRole="button"
              >
                <Ionicons name="camera-outline" size={20} color={theme.colors.textOnAccent} />
                <Text style={[styles.permissionBtnText, { color: theme.colors.textOnAccent }]}>
                  {mustUseSettings ? '設定を開く' : 'カメラを許可する'}
                </Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => router.navigate('/(tabs)/zukan')}
              style={({ pressed }) => [styles.permissionAlt, pressed && styles.buttonPressed]}
              accessibilityRole="button"
            >
              <Text style={[styles.permissionAltText, { color: theme.colors.accentPrimary }]}>図鑑を見る</Text>
              <Ionicons name="arrow-forward" size={15} color={theme.colors.accentPrimary} />
            </Pressable>
          </ResponsiveFrame>
          <ResponsiveFrame maxWidth={FOCUSED_MAX_WIDTH} style={styles.permissionGuide}>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={[styles.permissionGuideTitle, { color: theme.colors.textPrimary }]} accessibilityRole="header">観察の流れ</Text>
            <View style={[styles.permissionSteps, compactControls && styles.permissionStepsStacked]}>
              {[
                ['1', '全体を撮る', '姿や大きさを記録'],
                ['2', '葉や花を撮る', '見分ける特徴を追加'],
                ['3', '候補を見比べる', '特徴を確かめて記録'],
              ].map(([step, title, detail]) => (
                <View key={step} style={[styles.permissionStep, { backgroundColor: theme.colors.surfaceSecondary }]}>
                  <View style={[styles.permissionStepNumber, { backgroundColor: theme.colors.accentPrimary }]}>
                    <Text style={[styles.permissionStepNumberText, { color: theme.colors.textOnAccent }]}>{step}</Text>
                  </View>
                  <View style={styles.permissionStepCopy}>
                    <Text style={[styles.permissionStepTitle, { color: theme.colors.textPrimary }]}>{title}</Text>
                    <Text style={[styles.permissionStepDetail, { color: theme.colors.textSecondary }]}>{detail}</Text>
                  </View>
                </View>
              ))}
            </View>
            <GuideLink href="/read/observation-photos" label="写真の撮り方を読む" />
          </ResponsiveFrame>
          <ResponsiveFrame maxWidth={FOCUSED_MAX_WIDTH} style={styles.permissionSafetyWrap}>
            <DisclaimerBanner compact />
          </ResponsiveFrame>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isFocused && <StatusBar style="light" />}
      {/* Short screens give up camera height so the controls and safety guide fit. */}
      <View style={[styles.cameraArea, { minHeight: Math.min(300, height * 0.34) }]}>
        {isFocused && <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          flash={flash}
          onCameraReady={() => setCameraReady(true)}
          onMountError={() => setCameraError(true)}
        />}

        {(scanState === 'scanning' || savingUnidentified) && (
          <View style={[StyleSheet.absoluteFill, styles.scanningDim]} />
        )}

        <View style={[styles.topControls, { top: insets.top + 8 }]}>
          <Pressable
            style={({ pressed }) => [
              styles.controlBtn,
              cameraControlsLocked && styles.cameraControlDisabled,
              pressed && !cameraControlsLocked && styles.cameraControlPressed,
            ]}
            onPress={() => setFlash((f) => (f === 'off' ? 'on' : 'off'))}
            disabled={cameraControlsLocked}
            accessibilityRole="button"
            accessibilityLabel={flash === 'off' ? 'フラッシュをオンにする' : 'フラッシュをオフにする'}
            accessibilityState={{ selected: flash === 'on', disabled: cameraControlsLocked }}
          >
            <Ionicons
              name={flash === 'off' ? 'flash-off' : 'flash'}
              size={22}
              color="#FFFFFF"
            />
          </Pressable>

          {aiConsentGiven ? (
            <View style={styles.aiModeBadge} accessible accessibilityRole="text" accessibilityLabel="AI解析モード">
              <Ionicons name="hardware-chip-outline" size={13} color="#FFFFFF" />
              <Text style={styles.aiModeText} maxFontSizeMultiplier={1.4}>AI解析</Text>
            </View>
          ) : (
            <View
              style={[styles.aiModeBadge, styles.aiModeOff]}
              accessible
              accessibilityRole="text"
              accessibilityLabel="AI解析はオフ"
            >
              <Ionicons name="cloud-offline-outline" size={13} color="#FFFFFF" />
              <Text style={styles.aiModeText} maxFontSizeMultiplier={1.4}>AIオフ</Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.controlBtn,
              !compactControls && styles.helpBtn,
              cameraControlsLocked && styles.cameraControlDisabled,
              pressed && !cameraControlsLocked && styles.cameraControlPressed,
            ]}
            onPress={() => router.push('/read/observation-photos')}
            disabled={cameraControlsLocked}
            accessibilityRole="button"
            accessibilityLabel="写真の撮り方を読む"
            accessibilityState={{ disabled: cameraControlsLocked }}
          >
            <Ionicons name="help-outline" size={compactControls ? 22 : 18} color="#FFFFFF" aria-hidden importantForAccessibility="no" />
            {!compactControls && <Text style={styles.aiModeText}>撮り方</Text>}
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.controlBtn,
              cameraControlsLocked && styles.cameraControlDisabled,
              pressed && !cameraControlsLocked && styles.cameraControlPressed,
            ]}
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            disabled={cameraControlsLocked}
            accessibilityRole="button"
            accessibilityLabel="カメラを切り替える"
            accessibilityState={{ disabled: cameraControlsLocked }}
          >
            <Ionicons name="camera-reverse-outline" size={22} color="#FFFFFF" />
          </Pressable>
        </View>

        <View
          style={[styles.viewfinderWrapper, { paddingTop: topControlsSpace, paddingBottom: FRAME_BOTTOM_GAP }]}
          onLayout={(event) => setFrameAreaHeight(event.nativeEvent.layout.height)}
        >
          {showViewfinder && (
            <View style={[styles.viewfinder, { width: viewfinderSize, height: viewfinderSize }]} accessibilityElementsHidden>
              <View style={styles.cornerTL} />
              <View style={styles.cornerTR} />
              <View style={styles.cornerBL} />
              <View style={styles.cornerBR} />

              {scanState === 'scanning' && (
                <Animated.View
                  style={[
                    styles.scanLine,
                    { transform: [{ translateY: scanLineY }] },
                  ]}
                />
              )}
            </View>
          )}

          <View
            style={styles.statusLabel}
            accessible
            accessibilityRole="text"
            accessibilityLabel={cameraStatusLabel}
            accessibilityLiveRegion="polite"
          >
            <View style={styles.statusTextRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {savingUnidentified ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons
                  name={
                    scanState === 'idle' ? 'leaf-outline' :
                    scanState === 'scanning' ? 'hardware-chip-outline' :
                    'checkmark-circle-outline'
                  }
                  size={14}
                  color="#FFFFFF"
                />
              )}
              <Text style={styles.statusText} maxFontSizeMultiplier={OVERLAY_TEXT_SCALE}>{cameraStatusLabel}</Text>
            </View>
          </View>
        </View>

        {/* The safety guide below the controls is always shown, so this only reports progress. */}
        {processing && (
          <View style={styles.hintBar}>
            <Text style={styles.hintText} maxFontSizeMultiplier={OVERLAY_TEXT_SCALE}>
              {savingUnidentified
                ? '保存が終わるまで写真をそのまま残しています'
                : '処理が終わるまで、そのままお待ちください'}
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.controlArea, { backgroundColor: theme.colors.canvas }]}>
        <ScrollView
          style={styles.controlScroll}
          contentContainerStyle={styles.controlScrollContent}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {scanState === 'idle' && (
            <>
              {/* With large text the shutter comes first, so it needs no scrolling. */}
              <View style={[styles.captureGroup, fontScale >= 1.3 && styles.captureGroupShutterFirst]}>
                {photos.length > 0 && (
                  <View style={[styles.photoTray, { backgroundColor: theme.colors.surfacePrimary, borderColor: theme.colors.borderSubtle }]}>
                    <View style={styles.photoTrayHeader}>
                      <Text style={[styles.photoTrayTitle, { color: theme.colors.textPrimary }]} accessibilityRole="header" maxFontSizeMultiplier={CONTROL_TEXT_SCALE}>撮影した写真</Text>
                      <Text style={[styles.photoCount, { color: theme.colors.textSecondary }]} maxFontSizeMultiplier={CONTROL_TEXT_SCALE}>{photos.length} / {MAX_CAPTURE_PHOTOS} 枚</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoStripContent}>
                      {photos.map((photo, index) => (
                        <Pressable
                          key={photo.id}
                          onPress={() => setReviewPhotoId(photo.id)}
                          disabled={cameraControlsLocked}
                          accessibilityRole="button"
                          accessibilityLabel={`写真 ${index + 1} · ${ORGAN_LABEL[photo.organ]}${photoFeedback[photo.id] ? ` · ${PHOTO_ISSUE_LABEL[photoFeedback[photo.id]!]}` : ''}`}
                          accessibilityHint="写真の確認、部位の変更、撮り直し、削除"
                          style={({ pressed }) => [styles.photoTile, { backgroundColor: theme.colors.surfaceSecondary }, pressed && styles.buttonPressed]}
                        >
                          <Image source={{ uri: photo.uri }} style={styles.photoThumb} accessibilityIgnoresInvertColors />
                          {photoFeedback[photo.id] && (
                            <View style={[styles.photoIssueBadge, { backgroundColor: theme.colors.statusCaution }]}>
                              <Ionicons name="alert-outline" size={13} color={theme.colors.surfacePrimary} aria-hidden />
                            </View>
                          )}
                          <View style={styles.photoTileLabel}>
                            <Text style={[styles.photoOrganText, { color: theme.colors.textPrimary }]} maxFontSizeMultiplier={CONTROL_TEXT_SCALE}>{ORGAN_LABEL[photo.organ]}</Text>
                            <Ionicons name="create-outline" size={13} color={theme.colors.accentPrimary} />
                          </View>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                )}

                <View style={styles.captureRow}>
                  <Animated.View style={{ transform: [{ scale: hasPhotos ? 1 : pulseAnim }] }}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.scanBtn,
                        hasPhotos && styles.addPhotoBtn,
                        { backgroundColor: hasPhotos ? theme.colors.surfaceTertiary : theme.colors.accentPrimary, shadowColor: theme.colors.shadow },
                        captureDisabled && styles.controlDisabled,
                        pressed && styles.buttonPressed,
                      ]}
                      onPress={handleCapturePhoto}
                      disabled={captureDisabled}
                      accessibilityLabel={replacing ? `写真 ${replacingPhotoIndex + 1} を撮り直す` : hasPhotos ? '写真を追加撮影' : '写真を撮影'}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: captureDisabled, busy: capturing || savingUnidentified }}
                    >
                      {hasPhotos ? (
                        <>
                          <Ionicons name={replacing ? 'camera-outline' : 'add'} size={20} color={theme.colors.accentPrimary} />
                          <Text style={[styles.addPhotoText, { color: theme.colors.accentPrimary }]} maxFontSizeMultiplier={CONTROL_TEXT_SCALE}>{replacing ? `写真 ${replacingPhotoIndex + 1} を撮り直す` : '撮り足す'}</Text>
                        </>
                      ) : (
                        <View style={styles.scanBtnInner}>
                          {capturing ? <ActivityIndicator color={theme.colors.textOnAccent} /> : <Ionicons name="camera-outline" size={32} color={theme.colors.textOnAccent} />}
                        </View>
                      )}
                    </Pressable>
                  </Animated.View>

                  {photos.length > 0 && !replacing && (
                    <Pressable
                      style={({ pressed }) => [
                        styles.identifyBtn,
                        narrowCapture && styles.identifyBtnNarrow,
                        { backgroundColor: theme.colors.accentPrimary },
                        cameraControlsLocked && styles.controlDisabled,
                        pressed && !cameraControlsLocked && styles.buttonPressed,
                      ]}
                      onPress={handleIdentify}
                      disabled={cameraControlsLocked}
                      accessibilityLabel={savingUnidentified ? '未特定の観察記録を保存中' : aiConsentGiven ? `${photos.length}枚の写真から植物候補を確認する` : `${photos.length}枚の写真の残し方を選ぶ`}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: cameraControlsLocked, busy: capturing || savingUnidentified }}
                    >
                      {!narrowCapture && <Ionicons name={aiConsentGiven ? 'search-outline' : 'arrow-forward'} size={21} color={theme.colors.textOnAccent} />}
                      <Text style={[styles.identifyBtnText, { color: theme.colors.textOnAccent }]} numberOfLines={2} maxFontSizeMultiplier={CONTROL_TEXT_SCALE}>{aiConsentGiven ? '候補を確認' : '次へ'}（{photos.length}枚）</Text>
                    </Pressable>
                  )}
                  {replacing && (
                    <Pressable onPress={() => setReplacingPhotoId(undefined)} disabled={cameraControlsLocked} accessibilityRole="button" style={styles.cancelRetake}>
                      <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.addPhotoText, { color: theme.colors.textSecondary }]}>入れ替えをやめる</Text>
                    </Pressable>
                  )}
                </View>
              </View>
              <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.scanLabel, { color: theme.colors.textSecondary }]}>
                {savingUnidentified
                  ? '未特定の観察記録を保存中…'
                  : capturing
                    ? '写真を保存中…'
                    : replacing && replacementIssue
                      ? RETAKE_PHOTO_GUIDANCE[replacementIssue]
                      : suggestedPhoto && hasPhotos
                        ? NEXT_PHOTO_GUIDANCE[suggestedPhoto]
                        : photos.length >= MAX_CAPTURE_PHOTOS
                      ? `最大${MAX_CAPTURE_PHOTOS}枚まで撮影できます`
                      : photos.length ? '写真をタップすると部位を変更できます' : 'まずは植物全体を撮影しましょう'}
              </Text>
            </>
          )}

          {scanState === 'scanning' && (
            <>
              <View style={[styles.scanBtn, styles.scanBtnDisabled]} accessibilityElementsHidden>
                <View style={styles.scanBtnInner}>
                  <Animated.View style={[{ transform: [{ rotate: spin }] }]}>
                    <Ionicons name="cog-outline" size={32} color="#FFFFFF" />
                  </Animated.View>
                </View>
              </View>
              <Text
                style={[styles.scanLabel, { color: theme.colors.textSecondary }]}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                {photos.length}枚の写真を確認しています
              </Text>
            </>
          )}

          {scanState === 'done' && (
            <>
              <Pressable
                style={({ pressed }) => [
                  styles.scanBtn,
                  { backgroundColor: theme.colors.accentPrimary, shadowColor: theme.colors.shadow },
                  savingUnidentified && styles.controlDisabled,
                  pressed && !savingUnidentified && styles.buttonPressed,
                ]}
                onPress={() => setModalVisible(true)}
                disabled={savingUnidentified}
                accessibilityRole="button"
                accessibilityLabel="植物候補を表示"
                accessibilityState={{ disabled: savingUnidentified }}
              >
                <View style={styles.scanBtnInner}>
                  <Ionicons name="leaf-outline" size={32} color={theme.colors.textOnAccent} />
                </View>
              </Pressable>
              <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.scanLabel, { color: theme.colors.textSecondary }]}>植物候補を表示</Text>
            </>
          )}
        </ScrollView>

        <View style={styles.safetyNoticeWrap}>
          <DisclaimerBanner compact maxFontSizeMultiplier={CONTROL_TEXT_SCALE} />
        </View>
      </View>

      <PhotoReviewModal
        photo={isFocused ? photos[reviewPhotoIndex] : undefined}
        position={reviewPhotoIndex + 1}
        issue={reviewPhotoId ? photoFeedback[reviewPhotoId] : undefined}
        onClose={() => setReviewPhotoId(undefined)}
        onSelectOrgan={handleSelectOrgan}
        onRetake={() => {
          setReplacingPhotoId(reviewPhotoId);
          setReviewPhotoId(undefined);
        }}
        onRemove={() => {
          if (reviewPhotoId) handleRemovePhoto(reviewPhotoId);
          setReviewPhotoId(undefined);
        }}
      />
      <AppModal
        visible={isFocused && scanNotice !== null}
        transparent
        animationType={reduceMotion ? 'none' : 'fade'}
        onRequestClose={() => { if (!savingUnidentified) setScanNotice(null); }}
        onDismiss={handleNoticeDismissed}
      >
        <View style={[styles.noticeOverlay, { backgroundColor: theme.colors.overlay }, noticePadding]}>
          <View style={[styles.noticeCard, { backgroundColor: theme.colors.surfacePrimary }]} accessibilityViewIsModal>
            <ScrollView style={styles.noticeScroll} contentContainerStyle={styles.noticeContent}>
              <Ionicons name="information-circle-outline" size={30} color={theme.colors.accentPrimary} />
              <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={[styles.noticeTitle, { color: theme.colors.textPrimary }]} accessibilityRole="header">{shownNotice?.title}</Text>
              {/* Above the message, so large text does not push it out of sight. */}
              {warnsOfDroppedPhotos && (
                <Text style={[styles.noticeMessage, { color: theme.colors.statusCaution }]}>{`未特定として保存すると、写真${shownNoticePhotoNumber ?? 1}だけが残り、ほかの写真は消えます。`}</Text>
              )}
              <Text style={[styles.noticeMessage, { color: theme.colors.textSecondary }]}>{shownNotice?.message}</Text>
              {!!shownNotice?.excludedPhotos?.length && (
                <Text style={[styles.noticeMessage, { color: theme.colors.textSecondary }]}>{photoIssuesText(shownNotice.excludedPhotos)}</Text>
              )}
            </ScrollView>
            <View style={styles.noticeActions}>
              <Pressable style={[styles.noticeButton, { backgroundColor: prioritizeRetake ? theme.colors.accentPrimary : theme.colors.surfaceSecondary }]} disabled={savingUnidentified} onPress={() => setScanNotice(null)} accessibilityRole="button">
                <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.noticeButtonText, { color: prioritizeRetake ? theme.colors.textOnAccent : theme.colors.textPrimary }]}>{shownNotice?.returnToPhotosLabel ?? '写真に戻る'}</Text>
              </Pressable>
              {shownNotice?.offerConsent && (
                <Pressable style={[styles.noticeButton, { backgroundColor: theme.colors.surfaceSecondary }]} disabled={savingUnidentified} onPress={handleReviewConsent} accessibilityRole="button">
                  <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.noticeButtonText, { color: theme.colors.textPrimary }]}>内容を確認してオンにする</Text>
                </Pressable>
              )}
              {shownNotice?.canSaveUnidentified && (
                <Pressable style={[styles.noticeButton, { backgroundColor: theme.colors.accentPrimary }]} disabled={savingUnidentified} onPress={() => saveObservation('unidentified')} accessibilityRole="button" accessibilityState={{ busy: savingUnidentified, disabled: savingUnidentified }}>
                  <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.noticeButtonText, { color: theme.colors.textOnAccent }]}>{savingUnidentified ? '保存中…' : '未特定として保存'}</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </AppModal>

      <ScanResultModal
        visible={isFocused && modalVisible}
        plant={selectedPlant ?? null}
        taxon={selectedTaxon}
        isNewDiscovery={!!selectedPlant && !discoveredPlantIds.includes(selectedPlant.id)}
        savingAs={savingObservation ? 'candidate' : savingUnidentified ? 'unidentified' : undefined}
        reason={selectedCandidate?.reason}
        candidates={candidates}
        selectedCandidateId={selectedCandidateId}
        onSelectCandidate={handleSelectCandidate}
        nextPhoto={suggestedPhoto}
        photos={analyzedPhotos}
        capturedPhotoCount={photos.length}
        review={result?.review}
        excludedPhotoText={photoIssues?.length ? photoIssuesText(photoIssues) : undefined}
        saveError={saveError}
        onAddToZukan={(traitChecks) => saveObservation('candidate', traitChecks)}
        onSaveUnidentified={() => saveObservation('unidentified')}
        onScanAgain={handleReturnToPhotos}
        contextKey={resultSerial}
        onReadCandidate={handleReadCandidate}
      />
      <AiConsentModal
        visible={isFocused && consentVisible}
        onAgree={() => {
          setAiConsentGiven(true);
          setConsentVisible(false);
        }}
        onDecline={() => setConsentVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1117' },

  permissionLoading: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 28,
  },
  permissionLoadingText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  permissionContainer: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24, gap: 18 },
  permissionCard: { alignItems: 'center', borderWidth: 1, borderRadius: 24, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 12 },
  permissionIconWrap: { width: 88, height: 88, borderRadius: 24, borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  permissionFrameIcon: { position: 'absolute' },
  permissionTitle: { fontSize: 24, lineHeight: 34, fontWeight: '800', textAlign: 'center', marginBottom: 7 },
  permissionDesc: { fontSize: 14, lineHeight: 22, textAlign: 'center', marginBottom: 16, maxWidth: 420 },
  permissionBtn: { width: '100%', maxWidth: 340, minHeight: 52, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 8 },
  permissionBtnText: { flexShrink: 1, fontWeight: '800', fontSize: 15, lineHeight: 22, textAlign: 'center' },
  permissionAlt: { minHeight: 44, paddingHorizontal: 12, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  permissionAltText: { flexShrink: 1, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  permissionGuide: { gap: 8 },
  permissionGuideTitle: { fontSize: 18, lineHeight: 25, fontWeight: '800' },
  permissionSteps: { flexDirection: 'row', gap: 7 },
  permissionStepsStacked: { flexDirection: 'column' },
  permissionStep: { flex: 1, alignItems: 'flex-start', gap: 7, borderRadius: 14, padding: 10 },
  permissionStepNumber: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  permissionStepNumberText: { fontSize: 12, lineHeight: 16, fontWeight: '800' },
  permissionStepCopy: { minWidth: 0 },
  permissionStepTitle: { fontSize: 13, lineHeight: 19, fontWeight: '800' },
  permissionStepDetail: { fontSize: 12, lineHeight: 18 },
  permissionSafetyWrap: { borderRadius: 16, overflow: 'hidden' },

  cameraArea: {
    flex: 1,
    position: 'relative',
  },
  scanningDim: {
    backgroundColor: 'rgba(0,0,0,0.25)',
  },

  topControls: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  controlBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.48)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpBtn: { width: 'auto', paddingHorizontal: 11, flexDirection: 'row', gap: 4 },
  cameraControlDisabled: { opacity: 0.5 },
  cameraControlPressed: {
    opacity: 0.65,
  },
  aiModeBadge: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(24,79,44,0.88)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  aiModeOff: {
    backgroundColor: 'rgba(60,60,60,0.88)',
  },
  aiModeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  viewfinderWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewfinder: {
    position: 'relative',
    overflow: 'hidden',
  },
  cornerTL: {
    position: 'absolute', top: 0, left: 0,
    width: 32, height: 32,
    borderTopWidth: 3, borderLeftWidth: 3,
    borderColor: '#75E180', borderTopLeftRadius: 6,
  },
  cornerTR: {
    position: 'absolute', top: 0, right: 0,
    width: 32, height: 32,
    borderTopWidth: 3, borderRightWidth: 3,
    borderColor: '#75E180', borderTopRightRadius: 6,
  },
  cornerBL: {
    position: 'absolute', bottom: 0, left: 0,
    width: 32, height: 32,
    borderBottomWidth: 3, borderLeftWidth: 3,
    borderColor: '#75E180', borderBottomLeftRadius: 6,
  },
  cornerBR: {
    position: 'absolute', bottom: 0, right: 0,
    width: 32, height: 32,
    borderBottomWidth: 3, borderRightWidth: 3,
    borderColor: '#75E180', borderBottomRightRadius: 6,
  },
  scanLine: {
    position: 'absolute', left: 0, right: 0, height: 2,
    backgroundColor: '#75E180',
    shadowColor: '#75E180',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 6,
  },
  statusLabel: {
    marginTop: 18,
    maxWidth: '88%',
    backgroundColor: 'rgba(0,0,0,0.68)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  statusTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    textAlign: 'center',
    flexShrink: 1,
  },

  hintBar: {
    marginHorizontal: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  hintText: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
    textAlign: 'center',
  },

  controlArea: {
    flexShrink: 1,
    paddingBottom: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  // Never shorter than the shutter, whatever else has to fit.
  controlScroll: { alignSelf: 'stretch', flexGrow: 0, flexShrink: 1, minHeight: 110 },
  captureGroup: { alignSelf: 'stretch', alignItems: 'center' },
  captureGroupShutterFirst: { flexDirection: 'column-reverse' },
  controlScrollContent: { alignItems: 'center', paddingTop: 12 },
  photoTray: { width: '100%', maxWidth: 540, borderWidth: 1, borderRadius: 16, padding: 9, marginBottom: 8, gap: 6 },
  photoTrayHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 5 },
  photoTrayTitle: { fontSize: 13, lineHeight: 18, fontWeight: '800' },
  photoCount: { fontSize: 12, lineHeight: 17, fontWeight: '700', fontVariant: ['tabular-nums'] },
  photoStripContent: { gap: 7 },
  photoTile: { width: 84, borderRadius: 10, padding: 3, gap: 2, borderWidth: 1 },
  photoThumb: { width: '100%', height: 42, borderRadius: 7 },
  photoTileLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 3, gap: 2 },
  photoOrganText: { flexShrink: 1, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  addPhotoBtn: { width: 'auto', height: 'auto', minHeight: 52, flexDirection: 'row', gap: 4, borderRadius: 15, paddingHorizontal: 10, paddingVertical: 8, marginBottom: 0, shadowOpacity: 0, elevation: 0 },
  addPhotoText: { flexShrink: 1, fontSize: 13, lineHeight: 19, fontWeight: '800' },
  cancelRetake: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  photoIssueBadge: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  noticeOverlay: { flex: 1, padding: 16, justifyContent: 'center' },
  noticeCard: { width: '100%', maxWidth: 440, maxHeight: '100%', alignSelf: 'center', borderRadius: 22, overflow: 'hidden' },
  noticeScroll: { flexShrink: 1 },
  noticeContent: { padding: 18, gap: 8 },
  noticeTitle: { fontSize: 20, lineHeight: 28, fontWeight: '800' },
  noticeMessage: { fontSize: 14, lineHeight: 22 },
  noticeActions: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, paddingBottom: 12, gap: 7 },
  noticeButton: { flexGrow: 1, minHeight: 46, justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 13 },
  noticeButtonText: { fontSize: 13, lineHeight: 19, fontWeight: '800', textAlign: 'center' },

  captureRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    marginBottom: 8,
  },
  identifyBtn: {
    flexShrink: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 9,
    maxWidth: '100%',
  },
  identifyBtnNarrow: { paddingHorizontal: 12 },
  identifyBtnText: { fontWeight: '800', fontSize: 15, lineHeight: 21, textAlign: 'center', flexShrink: 1 },

  scanBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.26,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 8,
  },
  scanBtnDisabled: {
    backgroundColor: '#7E8880',
    shadowColor: '#000000',
    shadowOpacity: 0.08,
  },
  scanBtnInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.26)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanLabel: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
    marginBottom: 13,
    textAlign: 'center',
  },
  safetyNoticeWrap: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  controlDisabled: { opacity: 0.58 },
  buttonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
});
