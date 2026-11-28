import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { FieldReading } from '../data/fieldGuide';
import { useTheme } from '../theme/ThemeProvider';

export function GuideReadingTeaser({ article }: { article: FieldReading }) {
  const { colors } = useTheme();
  return (
    <Link href={{ pathname: '/read/[id]', params: { id: article.id } }} asChild>
      <TouchableOpacity
        accessibilityRole="link"
        accessibilityLabel={article.title}
        activeOpacity={0.76}
        style={StyleSheet.flatten([styles.link, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }])}
      >
        <Image
          source={article.photo.source}
          resizeMode="cover"
          style={styles.photo}
          aria-hidden
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <View style={styles.copy}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{article.title}</Text>
          <Text style={[styles.summary, { color: colors.textSecondary }]}>{article.summary}</Text>
        </View>
        <Ionicons name="chevron-forward" size={17} color={colors.accentPrimary} aria-hidden importantForAccessibility="no" />
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', padding: 8, gap: 10, minHeight: 72, borderRadius: 14, borderWidth: 1 },
  photo: { width: 65, height: 60, borderRadius: 9 },
  copy: { flex: 1, gap: 3, minWidth: 0 },
  title: { fontSize: 15, lineHeight: 21, fontWeight: '800' },
  summary: { fontSize: 13, lineHeight: 19 },
});
