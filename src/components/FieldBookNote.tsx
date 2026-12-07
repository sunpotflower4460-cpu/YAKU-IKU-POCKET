import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import type { GuideSource } from '../data/fieldGuide';
import { useTheme } from '../theme/ThemeProvider';
import { readingTitleFont } from '../theme/reading';
import { GuideLink } from './GuideLink';

type Props = {
  title: string;
  basis: string;
  note: { heading: string; paragraphs: readonly string[]; sources: readonly GuideSource[] };
  aside?: { title: string; text: string; caution?: boolean };
  onLayout: (event: LayoutChangeEvent) => void;
};

export function FieldBookNote({ title, basis, note, aside, onLayout }: Props) {
  const { colors } = useTheme();
  return (
    <View onLayout={onLayout} style={[styles.panel, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.basis, { color: colors.accentPrimary }]}>{basis}</Text>
      <Text style={[styles.heading, { color: colors.textPrimary }]}>{note.heading}</Text>
      {note.paragraphs.map((paragraph) => (
        <Text key={paragraph} style={[styles.copy, { color: colors.textPrimary }]}>{paragraph}</Text>
      ))}
      {aside && (
        <View style={[styles.aside, {
          borderStartColor: aside.caution ? colors.statusCaution : colors.accentPrimary,
          backgroundColor: colors.surfaceSecondary,
        }]}>
          <Text style={[styles.asideTitle, { color: colors.textPrimary }]}>{aside.title}</Text>
          <Text style={[styles.copy, { color: colors.textPrimary }]}>{aside.text}</Text>
        </View>
      )}
      <View style={[styles.sources, { borderTopColor: colors.borderSubtle }]}>
        {note.sources.map((source) => (
          <GuideLink key={source.url} href={source.url} label={source.label} external />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { alignSelf: 'center', width: '100%', maxWidth: 610, gap: 10, padding: 16, borderRadius: 16, borderWidth: 1 },
  title: { fontSize: 23, lineHeight: 32, fontWeight: '700', fontFamily: readingTitleFont },
  basis: { fontSize: 13, lineHeight: 19, fontWeight: '800' },
  heading: { fontSize: 18, lineHeight: 27, fontWeight: '700' },
  copy: { fontSize: 16, lineHeight: 29 },
  aside: { gap: 4, padding: 10, borderRadius: 7, borderStartWidth: 2 },
  asideTitle: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  sources: { marginTop: 3, paddingTop: 4, borderTopWidth: 1 },
});
