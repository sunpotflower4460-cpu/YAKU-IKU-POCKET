import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { CONTROL_TEXT_SCALE } from '../theme/textScale';

export function GuideFilter({ label, accessibilityLabel = label, compact = false, icon, selected, onPress }: {
  label: string;
  accessibilityLabel?: string;
  compact?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  selected: boolean;
  onPress: () => void;
}) {
  const { colors, minTapTarget } = useTheme();
  const ink = selected ? colors.textOnAccent : colors.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={selected ? `${accessibilityLabel}、選択中` : accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        compact && styles.compact,
        {
          minHeight: minTapTarget,
          backgroundColor: selected ? colors.accentPrimary : colors.surfacePrimary,
          borderColor: selected ? colors.accentPrimary : colors.borderStrong,
        },
        pressed && styles.pressed,
      ]}
    >
      {icon && <Ionicons name={icon} size={16} color={ink} importantForAccessibility="no" />}
      <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.label, { color: ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { alignItems: 'center', flexDirection: 'row', gap: 6, paddingHorizontal: 13, paddingVertical: 7, borderWidth: 1, borderRadius: 22 },
  compact: { paddingHorizontal: 9 },
  label: { flexShrink: 1, fontSize: 13, lineHeight: 18, fontWeight: '700' },
  pressed: { opacity: 0.78 },
});
