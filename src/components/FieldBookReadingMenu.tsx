import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { AppModal } from '../ui/AppModal';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ReaderSection } from '../data/fieldBookSections';
import { useTheme } from '../theme/ThemeProvider';
import { readingTitleFont } from '../theme/reading';
import { IconButton } from '../ui/IconButton';

type Props = {
  sections: readonly ReaderSection[];
  activeSectionId: string;
  onSelect: (id: string) => void;
};

export function FieldBookReadingMenu({ sections, activeSectionId, onSelect }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const close = () => setOpen(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="本文の目次"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.toggle,
          {
            minHeight: theme.minTapTarget,
            backgroundColor: pressed ? theme.colors.surfaceTertiary : theme.colors.surfaceSecondary,
          },
        ]}
      >
        <Ionicons name="list-outline" size={18} color={theme.colors.accentPrimary} aria-hidden />
        <Text style={[styles.toggleLabel, { color: theme.colors.textPrimary }]}>目次</Text>
      </Pressable>
      {open && (
        <AppModal visible transparent animationType="none" onRequestClose={close} accessibilityLabel="本文の目次">
          <View style={[
            styles.overlay,
            {
              backgroundColor: theme.colors.overlay,
              paddingTop: insets.top + 14,
              paddingBottom: insets.bottom + 14,
              paddingLeft: insets.left + 14,
              paddingRight: insets.right + 14,
            },
          ]}>
            <View
              accessibilityViewIsModal
              onAccessibilityEscape={close}
              style={[styles.sheet, { backgroundColor: theme.colors.surfacePrimary, borderColor: theme.colors.borderSubtle }]}
            >
              <View style={[styles.header, { borderColor: theme.colors.borderSubtle }]}>
                <Text accessibilityRole="header" style={[styles.title, { color: theme.colors.textPrimary }]}>本文の目次</Text>
                <IconButton
                  icon="close"
                  variant="surface"
                  accessibilityLabel="本文の目次を閉じる"
                  onPress={close}
                  style={styles.button}
                />
              </View>
              <ScrollView style={styles.scroll} contentContainerStyle={styles.list}>
                {sections.map(({ id, title }) => {
                  const selected = activeSectionId === id;
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="button"
                      accessibilityLabel={title}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        onSelect(id);
                        close();
                      }}
                      style={({ pressed }) => [
                        styles.row,
                        { borderBottomColor: theme.colors.borderSubtle, minHeight: theme.minTapTarget },
                        selected && { backgroundColor: theme.colors.surfaceSecondary },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={[styles.rowTitle, { color: selected ? theme.colors.accentPrimary : theme.colors.textPrimary }]}>{title}</Text>
                      <Ionicons name={selected ? 'checkmark' : 'chevron-forward'} size={16} color={theme.colors.accentPrimary} aria-hidden />
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </AppModal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 11 },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 11 },
  toggleLabel: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  sheet: { width: '100%', maxWidth: 500, maxHeight: '100%', overflow: 'hidden', borderRadius: 20, borderWidth: 1 },
  header: { paddingVertical: 9, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 11, borderBottomWidth: StyleSheet.hairlineWidth },
  title: { flex: 1, fontFamily: readingTitleFont, fontSize: 23, lineHeight: 32, fontWeight: '700' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  list: { padding: 11 },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 11, paddingVertical: 9, gap: 12, borderRadius: 8 },
  rowTitle: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 22, fontWeight: '700' },
  pressed: { opacity: 0.76 },
});
