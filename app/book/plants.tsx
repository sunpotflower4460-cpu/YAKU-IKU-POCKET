import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { FieldBookBar } from '../../src/components/FieldBookBar';
import { GuideLink } from '../../src/components/GuideLink';
import { findPlantsInFieldBook } from '../../src/data/plantFieldProfiles';
import { READING_MAX_WIDTH } from '../../src/theme/layout';
import { readingTitleFont } from '../../src/theme/reading';
import { useTheme } from '../../src/theme/ThemeProvider';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';

const PAGE_SIZE = 18;
const contentsHref = { pathname: '/(tabs)/guide', params: { view: 'read' } } as const;

export default function PlantIndexScreen() {
  const router = useRouter();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const matches = useMemo(() => findPlantsInFieldBook(query), [query]);

  useEffect(() => {
    setQuery(typeof q === 'string' ? q : '');
    setLimit(PAGE_SIZE);
  }, [q]);

  function changeQuery(value: string) {
    setQuery(value);
    setLimit(PAGE_SIZE);
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <FieldBookBar
        maxWidth={READING_MAX_WIDTH}
        onBack={() => { if (router.canGoBack()) router.back(); else router.replace(contentsHref); }}
        action={<GuideLink href={contentsHref} label="全体の目次" />}
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent}>
        <ResponsiveFrame maxWidth={READING_MAX_WIDTH} style={styles.frame}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>植物の索引</Text>
          <View style={[styles.search, { borderColor: colors.borderStrong, backgroundColor: colors.surfacePrimary }]}>
            <Ionicons name="search-outline" size={19} color={colors.accentPrimary} aria-hidden />
            <TextInput
              value={query}
              onChangeText={changeQuery}
              placeholder="植物名・別名・学名"
              placeholderTextColor={colors.textTertiary}
              accessibilityLabel="植物名で検索"
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              style={[styles.input, { color: colors.textPrimary }]}
            />
            {query.length > 0 && (
              <Pressable accessibilityRole="button" accessibilityLabel="植物検索をクリア" onPress={() => changeQuery('')} style={styles.clear}>
                <Ionicons name="close-circle-outline" size={19} color={colors.textSecondary} aria-hidden />
              </Pressable>
            )}
          </View>
          <GuideLink href={{ pathname: '/book/food', params: query.trim() ? { q: query.trim() } : {} }} label="食のブックで味・料理を読む" />
          <Text accessibilityLiveRegion="polite" style={[styles.count, { color: colors.textSecondary }]}>
            {matches.length ? `${matches.length}件` : '該当する植物が見つかりません。別名や学名でも検索できます。'}
          </Text>
          {matches.slice(0, limit).map((entry) => (
            <Link
              key={entry.id}
              href={entry.kind === 'profile'
                ? { pathname: '/plant/[id]', params: { id: entry.id } }
                : { pathname: '/read/[id]', params: { id: entry.id } }}
              asChild
            >
              <TouchableOpacity
                accessibilityRole="link"
                accessibilityLabel={entry.name}
                accessibilityHint={entry.scientificName}
                activeOpacity={0.76}
                style={StyleSheet.flatten([
                  styles.row,
                  { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle },
                ])}
              >
                {entry.photo && <Image source={entry.photo.source} style={styles.thumbnail} resizeMode="cover" aria-hidden accessible={false} />}
                <View style={styles.rowCopy}>
                  <Text style={[styles.name, { color: colors.textPrimary }]}>{entry.name}</Text>
                  <Text style={[styles.latin, { color: colors.textSecondary }]}>{entry.scientificName}</Text>
                </View>
                <Ionicons name="chevron-forward" size={17} color={colors.accentPrimary} aria-hidden />
              </TouchableOpacity>
            </Link>
          ))}
          {matches.length > limit && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setLimit((count) => count + PAGE_SIZE)}
              style={({ pressed }) => [styles.more, { backgroundColor: colors.surfaceSecondary }, pressed && styles.pressed]}
            >
              <Text style={[styles.moreLabel, { color: colors.accentPrimary }]}>さらに表示</Text>
            </Pressable>
          )}
        </ResponsiveFrame>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 28 },
  frame: { padding: 16, gap: 9 },
  title: { fontFamily: readingTitleFont, fontSize: 29, lineHeight: 39, fontWeight: '700' },
  search: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 11, borderWidth: 1, borderRadius: 12 },
  input: { flex: 1, minWidth: 0, paddingVertical: 10, fontSize: 16 },
  clear: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: 13, lineHeight: 20 },
  row: { minHeight: 74, flexDirection: 'row', alignItems: 'center', padding: 8, gap: 11, borderWidth: 1, borderRadius: 13 },
  thumbnail: { width: 68, height: 56, borderRadius: 7 },
  rowCopy: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontSize: 16, lineHeight: 23, fontWeight: '800' },
  latin: { fontSize: 13, lineHeight: 18, fontStyle: 'italic' },
  more: { minHeight: 46, padding: 10, justifyContent: 'center', alignItems: 'center', borderRadius: 12 },
  moreLabel: { fontSize: 15, fontWeight: '700' },
  pressed: { opacity: 0.76 },
});
