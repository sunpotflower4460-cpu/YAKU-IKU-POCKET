import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/useGameStore';
import { useTheme } from '../theme/ThemeProvider';
import { CONTROL_TEXT_SCALE } from '../theme/textScale';

export const STORAGE_MESSAGE = {
  load: '保存した記録を読み込めませんでした。上書きを防ぐため、今の操作は保存しません。アプリを再起動してください。',
  save: '記録を保存できませんでした。端末の空き容量を確認し、不要な観察記録を削除してください。',
  recovered: '保存した記録が壊れていて読み込めなかったため、新しく始めました。以前の内容の控えは端末に残しています。',
} as const;

/** Shown while saved data cannot be read or written, so nothing is lost silently. */
export function StorageWarning() {
  const problem = useGameStore((state) => state.storageProblem);
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  if (!problem) return null;

  return (
    <View
      style={[
        styles.banner,
        { paddingTop: insets.top + 8, backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.statusDanger },
      ]}
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
    >
      <Ionicons name="warning" size={18} color={theme.colors.statusDanger} accessibilityElementsHidden />
      <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.text, { color: theme.colors.textPrimary }]}>{STORAGE_MESSAGE[problem]}</Text>
      {problem === 'recovered' && (
        <Pressable
          style={styles.close}
          onPress={() => useGameStore.setState({ storageProblem: null })}
          accessibilityRole="button"
          accessibilityLabel="お知らせを閉じる"
        >
          <Ionicons name="close" size={18} color={theme.colors.textSecondary} accessibilityElementsHidden />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 16, paddingBottom: 8, borderBottomWidth: 1 },
  text: { flex: 1, fontSize: 13, lineHeight: 19, fontWeight: '700' },
  close: { width: 44, height: 44, marginTop: -10, alignItems: 'center', justifyContent: 'center' },
});
