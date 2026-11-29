import { Ionicons } from '@expo/vector-icons';
import { useDeferredValue } from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useGameStore } from '../store/useGameStore';
import { useTheme } from '../theme/ThemeProvider';
import { useClientReady } from '../utils/useClientReady';

export function GuideBookmark({ id, title, showLabel, style }: {
  id: string;
  title: string;
  showLabel?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const clientReady = useClientReady();
  const hydrated = useGameStore((state) => state._hasHydrated);
  const saved = useGameStore((state) => state.bookmarkedReadingIds.includes(id));
  const toggle = useGameStore((state) => state.toggleReadingBookmark);
  const ready = useDeferredValue(clientReady && hydrated);
  const selected = ready && saved;
  const { colors, minTapTarget } = useTheme();
  const ink = selected ? colors.textOnAccent : colors.accentPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={selected ? `${title}のしおりを外す` : `${title}にしおりを付ける`}
      accessibilityState={{ selected, disabled: !ready }}
      disabled={!ready}
      onPress={() => toggle(id)}
      style={({ pressed }) => [
        styles.button,
        {
          minHeight: minTapTarget,
          minWidth: minTapTarget,
          backgroundColor: selected ? colors.accentPrimary : colors.canvasElevated,
          borderColor: selected ? colors.accentPrimary : colors.borderStrong,
        },
        showLabel && styles.withLabel,
        style,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={selected ? 'bookmark' : 'bookmark-outline'} size={18} color={ink} aria-hidden importantForAccessibility="no" />
      {showLabel && <Text style={[styles.label, { color: ink }]}>{selected ? 'しおりを外す' : 'しおりを付ける'}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { borderWidth: 1, borderRadius: 13, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 6 },
  withLabel: { paddingHorizontal: 11, paddingVertical: 6, flexShrink: 1 },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '700', flexShrink: 1 },
  pressed: { opacity: 0.76 },
});
