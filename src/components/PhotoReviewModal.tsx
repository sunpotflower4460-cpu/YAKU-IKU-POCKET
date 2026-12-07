import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppModal } from '../ui/AppModal';
import { useTheme } from '../theme/ThemeProvider';
import { CapturedPhoto, ORGAN_CYCLE, ORGAN_LABEL, PhotoOrgan } from '../types/capture';
import { PHOTO_ISSUE_LABEL, RETAKE_PHOTO_GUIDANCE, type PhotoIssue } from '../types/plantIdentification';
import { useReduceMotion } from '../utils/reduceMotion';
import { useModalPadding } from '../ui/useModalPadding';
import { CONTROL_TEXT_SCALE, HEADING_TEXT_SCALE } from '../theme/textScale';

interface Props {
  photo: CapturedPhoto | undefined;
  position: number;
  issue?: PhotoIssue['kind'];
  onClose: () => void;
  onSelectOrgan: (organ: PhotoOrgan) => void;
  onRemove: () => void;
  onRetake: () => void;
}

export function PhotoReviewModal({ photo, position, issue, onClose, onSelectOrgan, onRemove, onRetake }: Props) {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const modalPadding = useModalPadding(16);
  if (!photo) return null;

  return (
    <AppModal visible transparent animationType={reduceMotion ? 'none' : 'fade'} onRequestClose={onClose}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay }, modalPadding]}>
        <View style={[styles.sheet, { backgroundColor: colors.surfacePrimary }]} accessibilityViewIsModal onAccessibilityEscape={onClose}>
          <View style={[styles.header, { borderColor: colors.borderSubtle }]}>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>写真 {position} を確認</Text>
            <Pressable onPress={onClose} style={[styles.close, { backgroundColor: colors.surfaceSecondary }]} accessibilityRole="button" accessibilityLabel="写真の確認を閉じる">
              <Ionicons name="close" size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content} style={styles.scroll}>
            <Image source={{ uri: photo.uri }} resizeMode="contain" style={[styles.image, { backgroundColor: colors.surfaceSecondary }]} accessibilityLabel={`撮影した写真 ${position}`} accessibilityIgnoresInvertColors />
            {issue && (
              <View style={[styles.issue, { backgroundColor: colors.surfaceSecondary }]}>
                <Ionicons name="alert-circle-outline" size={20} color={colors.statusCaution} />
                <View style={styles.issueCopy}>
                  <Text style={[styles.label, { color: colors.statusCaution }]}>{PHOTO_ISSUE_LABEL[issue]}</Text>
                  <Text style={[styles.issueHint, { color: colors.textSecondary }]}>{RETAKE_PHOTO_GUIDANCE[issue]}</Text>
                </View>
              </View>
            )}
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.label, { color: colors.textPrimary }]}>写っている部位</Text>
            <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="写真に写っている部位">
              {ORGAN_CYCLE.map((organ) => {
                const selected = photo.organ === organ;
                return (
                  <Pressable
                    key={organ}
                    onPress={() => onSelectOrgan(organ)}
                    accessibilityRole="radio"
                    aria-checked={selected}
                    style={({ pressed }) => [
                      styles.chip,
                      { backgroundColor: selected ? colors.accentPrimary : colors.surfaceSecondary, borderColor: selected ? colors.accentPrimary : colors.borderSubtle },
                      pressed && styles.pressed,
                    ]}
                  >
                    {selected && <Ionicons name="checkmark" size={14} color={colors.textOnAccent} aria-hidden />}
                    <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.chipLabel, { color: selected ? colors.textOnAccent : colors.textPrimary }]}>{ORGAN_LABEL[organ]}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          <View style={[styles.footer, { borderColor: colors.borderSubtle }]}>
            <Pressable onPress={onRemove} style={({ pressed }) => [styles.action, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="写真を削除">
              <Ionicons name="trash-outline" size={17} color={colors.statusDanger} aria-hidden />
              <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.chipLabel, { color: colors.statusDanger }]}>写真を削除</Text>
            </Pressable>
            <Pressable onPress={issue ? onRetake : onClose} style={({ pressed }) => [styles.action, { backgroundColor: colors.accentPrimary }, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={issue ? 'この写真を撮り直す' : '完了'}>
              {issue && <Ionicons name="camera-outline" size={17} color={colors.textOnAccent} aria-hidden />}
              <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.chipLabel, { color: colors.textOnAccent }]}>{issue ? 'この写真を撮り直す' : '完了'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', padding: 16 },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '100%', alignSelf: 'center', borderRadius: 22, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 9, borderBottomWidth: 1 },
  title: { flex: 1, fontSize: 18, lineHeight: 24, fontWeight: '800' },
  close: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  scroll: { flexShrink: 1 },
  content: { padding: 14, gap: 10 },
  image: { width: '100%', height: 200, borderRadius: 14 },
  issue: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderRadius: 13, padding: 11 },
  issueCopy: { flex: 1, gap: 3 },
  issueHint: { fontSize: 14, lineHeight: 21 },
  label: { fontSize: 15, lineHeight: 21, fontWeight: '800' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 13 },
  chipLabel: { flexShrink: 1, fontSize: 13, lineHeight: 19, fontWeight: '800' },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, justifyContent: 'space-between', padding: 12, borderTopWidth: 1 },
  action: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 13 },
  pressed: { opacity: 0.74 },
});
