import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../src/theme/ThemeProvider';
import { HEADING_TEXT_SCALE } from '../src/theme/textScale';

/** Replaces the router's English default for an unknown link. */
export default function NotFoundScreen() {
  const router = useRouter();
  const { colors, minTapTarget } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.canvas }]}>
      <Stack.Screen options={{ title: 'ページがありません' }} />
      <Ionicons name="leaf-outline" size={34} color={colors.textTertiary} accessibilityElementsHidden />
      <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={[styles.title, { color: colors.textPrimary }]} accessibilityRole="header">ページが見つかりません</Text>
      <Pressable
        style={({ pressed }) => [styles.button, { minHeight: minTapTarget, backgroundColor: colors.accentPrimary }, pressed && styles.pressed]}
        onPress={() => router.replace('/')}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: colors.textOnAccent }]}>今日の画面へ</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  title: { fontSize: 18, lineHeight: 26, fontWeight: '800', textAlign: 'center' },
  button: { borderRadius: 12, paddingHorizontal: 20, justifyContent: 'center' },
  buttonText: { fontSize: 15, lineHeight: 20, fontWeight: '800' },
  pressed: { opacity: 0.8 },
});
