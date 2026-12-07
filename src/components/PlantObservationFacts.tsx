import { StyleSheet, Text, View } from 'react-native';
import type { PlantFieldNotes } from '../data/plantFieldNotes';
import { useTheme } from '../theme/ThemeProvider';

export function PlantObservationFacts({ notes }: { notes: PlantFieldNotes }) {
  const { colors } = useTheme();
  const facts = [
    { label: '姿の特徴', text: notes.appearance },
    { label: '観察する時期と部位', text: notes.timing },
    { label: 'もう一つの手がかり', text: notes.observation },
  ];

  return (
    <View style={styles.list}>
      {facts.map(({ label, text }) => (
        <View key={label} style={[styles.fact, { borderColor: colors.borderStrong }]}>
          <Text accessibilityRole="header" style={[styles.label, { color: colors.accentPrimary }]}>{label}</Text>
          <Text style={[styles.text, { color: colors.textSecondary }]}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 13 },
  fact: { gap: 3, borderStartWidth: 2, paddingStart: 10 },
  label: { fontSize: 13, lineHeight: 19, fontWeight: '800' },
  text: { fontSize: 15, lineHeight: 24 },
});
