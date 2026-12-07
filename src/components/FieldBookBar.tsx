import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { CONTROL_TEXT_SCALE } from '../theme/textScale';
import { ResponsiveFrame } from '../ui/ResponsiveFrame';

export function FieldBookBar({ maxWidth, onBack, action }: {
  maxWidth: number;
  onBack: () => void;
  action?: ReactNode;
}) {
  const { colors, minTapTarget } = useTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: top, borderColor: colors.borderSubtle }]}>
      <ResponsiveFrame maxWidth={maxWidth} style={styles.inner}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="前の画面に戻る"
          onPress={onBack}
          style={({ pressed }) => [
            styles.back,
            { minWidth: minTapTarget, minHeight: minTapTarget, backgroundColor: colors.surfaceSecondary },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.accentPrimary} aria-hidden />
        </Pressable>
        <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.title, { color: colors.textPrimary }]}>フィールドブック</Text>
        {action}
      </ResponsiveFrame>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderBottomWidth: StyleSheet.hairlineWidth },
  inner: { paddingHorizontal: 18, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 10 },
  back: { borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 22, fontWeight: '800' },
  pressed: { opacity: 0.75 },
});
