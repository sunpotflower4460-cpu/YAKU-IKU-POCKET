import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { ResponsiveFrame } from './ResponsiveFrame';
import { HEADING_TEXT_SCALE } from '../theme/textScale';

export function PageMasthead({
  title,
  icon,
  action,
  maxWidth,
}: {
  title: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  action?: ReactNode;
  maxWidth?: number;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { backgroundColor: colors.canvas, borderColor: colors.borderSubtle, paddingTop: insets.top }]}>
      <ResponsiveFrame maxWidth={maxWidth} style={styles.row}>
        <View style={[styles.mark, { backgroundColor: colors.accentPrimary }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Ionicons name={icon} size={19} color={colors.textOnAccent} />
        </View>
        <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
        {action}
      </ResponsiveFrame>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderBottomWidth: StyleSheet.hairlineWidth },
  row: { minHeight: 66, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 9, gap: 11 },
  mark: { width: 37, height: 37, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 19, lineHeight: 27, fontWeight: '800' },
});
