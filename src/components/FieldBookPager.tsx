import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FIELD_READING_TOPICS, getFieldReading, type ReadingTopic } from '../data/fieldGuide';
import { readingTitleFont } from '../theme/reading';
import { useTheme } from '../theme/ThemeProvider';
import { GuideLink } from './GuideLink';

export function FieldBookPager({ topic, position }: { topic: ReadingTopic; position: number }) {
  const { colors } = useTheme();
  const chapter = FIELD_READING_TOPICS[topic];
  const adjacent = [
    { id: chapter.readingIds[position - 1], label: '前の読みもの', icon: 'arrow-back' },
    { id: chapter.readingIds[position + 1], label: '次の読みもの', icon: 'arrow-forward' },
  ] as const;

  return (
    <View style={[styles.pager, { borderColor: colors.borderSubtle }]}>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>章のつづき</Text>
        <GuideLink href={{ pathname: '/book/[chapter]', params: { chapter: topic } }} label="章の目次" />
      </View>
      <View style={styles.neighbors}>
        {adjacent.map(({ id, label, icon }) => {
          const article = id ? getFieldReading(id) : undefined;
          return article && (
            <Link key={id} href={{ pathname: '/read/[id]', params: { id } }} asChild>
              <TouchableOpacity
                accessibilityRole="link"
                accessibilityLabel={`${label}、${article.title}`}
                activeOpacity={0.76}
                style={StyleSheet.flatten([
                  styles.neighbor,
                  { backgroundColor: colors.surfacePrimary, borderColor: colors.borderStrong },
                ])}
              >
                <View style={styles.label}>
                  <Ionicons name={icon} size={15} color={colors.accentPrimary} aria-hidden />
                  <Text style={[styles.direction, { color: colors.accentPrimary }]}>{label}</Text>
                </View>
                <Text style={[styles.articleTitle, { color: colors.textPrimary }]}>{article.title}</Text>
              </TouchableOpacity>
            </Link>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pager: { gap: 6, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth },
  heading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 21, lineHeight: 29, fontWeight: '700', fontFamily: readingTitleFont },
  neighbors: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  neighbor: { flexBasis: '46%', flexGrow: 1, minWidth: 142, gap: 4, padding: 11, borderWidth: 1, borderRadius: 13 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  direction: { fontSize: 12, lineHeight: 18, fontWeight: '700', flexShrink: 1 },
  articleTitle: { fontSize: 15, lineHeight: 22, fontWeight: '700' },
});
