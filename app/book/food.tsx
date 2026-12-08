import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { FieldBookBar } from '../../src/components/FieldBookBar';
import { FoodSubjectSection } from '../../src/components/FoodKnowledge';
import { GuideLink } from '../../src/components/GuideLink';
import { FOOD_FACETS, FOOD_FACET_LABEL, searchFood, type FoodFacet } from '../../src/data/foodKnowledge';
import { READING_MAX_WIDTH } from '../../src/theme/layout';
import { readingTitleFont } from '../../src/theme/reading';
import { useTheme } from '../../src/theme/ThemeProvider';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';

const contentsHref = { pathname: '/(tabs)/guide', params: { view: 'read' } } as const;

function parseFacets(value: unknown): FoodFacet[] {
  const text = typeof value === 'string' ? value : '';
  return text.split(',').filter((facet): facet is FoodFacet => (FOOD_FACETS as string[]).includes(facet));
}

/**
 * 食のブック。撮影していなくても、植物の食利用・味・香り・食感・料理を、
 * 部位と出典の条件つきで読める。検索は名前・本文・味の切り口から。
 */
export default function FoodBookScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ q?: string; facet?: string }>();
  const [query, setQuery] = useState('');
  const [facets, setFacets] = useState<FoodFacet[]>([]);
  const results = useMemo(() => searchFood({ query, facets }), [query, facets]);

  useEffect(() => {
    setQuery(typeof params.q === 'string' ? params.q : '');
    setFacets(parseFacets(params.facet));
  }, [params.q, params.facet]);

  function toggleFacet(facet: FoodFacet) {
    setFacets((current) => (current.includes(facet) ? current.filter((value) => value !== facet) : [...current, facet]));
  }

  const filtered = query.trim().length > 0 || facets.length > 0;

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <FieldBookBar
        maxWidth={READING_MAX_WIDTH}
        onBack={() => { if (router.canGoBack()) router.back(); else router.replace(contentsHref); }}
        action={<GuideLink href={contentsHref} label="全体の目次" />}
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent}>
        <ResponsiveFrame maxWidth={READING_MAX_WIDTH} style={styles.frame}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>食のブック</Text>
          <Text style={[styles.lead, { color: colors.textSecondary }]}>
            野草や香草が、どの部分を、どんな料理で、どんな味・香り・食感で楽しまれてきたか。資料で確かめられた記録を、部位と出典とともに読めます。ここは読みもので、写真の植物が食べられるかどうかは示しません。
          </Text>
          <View style={[styles.search, { borderColor: colors.borderStrong, backgroundColor: colors.surfacePrimary }]}>
            <Ionicons name="search-outline" size={19} color={colors.accentPrimary} aria-hidden />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="植物名・料理・食べ方"
              placeholderTextColor={colors.textTertiary}
              accessibilityLabel="食のブックを検索"
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              style={[styles.input, { color: colors.textPrimary }]}
            />
            {query.length > 0 && (
              <Pressable accessibilityRole="button" accessibilityLabel="検索をクリア" onPress={() => setQuery('')} style={styles.clear}>
                <Ionicons name="close-circle-outline" size={19} color={colors.textSecondary} aria-hidden />
              </Pressable>
            )}
          </View>
          <View accessibilityRole="toolbar" accessibilityLabel="味・香り・食感で絞り込む" style={styles.facets}>
            {FOOD_FACETS.map((facet) => {
              const selected = facets.includes(facet);
              return (
                <Pressable
                  key={facet}
                  onPress={() => toggleFacet(facet)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={FOOD_FACET_LABEL[facet]}
                  style={[styles.chip, { backgroundColor: selected ? colors.accentPrimary : colors.surfacePrimary, borderColor: selected ? colors.accentPrimary : colors.borderStrong }]}
                >
                  {selected && <Ionicons name="checkmark" size={15} color={colors.textOnAccent} aria-hidden />}
                  <Text style={[styles.chipLabel, { color: selected ? colors.textOnAccent : colors.textPrimary }]}>{FOOD_FACET_LABEL[facet]}</Text>
                </Pressable>
              );
            })}
          </View>
          {facets.length > 1 && (
            <Text style={[styles.hint, { color: colors.textSecondary }]}>複数を選ぶと、同じ一つの記録がすべてに当てはまる場合だけ表示します。</Text>
          )}
          <Text accessibilityLiveRegion="polite" style={[styles.count, { color: colors.textSecondary }]}>
            {results.length > 0
              ? `${results.length}件${facets.length > 0 ? '（味・香り・食感の記録で絞り込み）' : ''}`
              : '一致する記録がありません。別の言葉や、選んだ条件を減らして探してください。資料で確かめられた植物だけを載せているため、載っていない植物もあります。'}
          </Text>

          {results.map(({ view, reason, matchKind, matched }) => (
            <View key={view.subject.id} style={[styles.subject, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
              <FoodSubjectSection view={matchKind === 'facet' || matchKind === 'text' ? { ...view, cards: matched } : view} showTitle />
              {reason ? <Text style={[styles.hint, { color: colors.textSecondary }]}>一致: {reason}</Text> : null}
              {view.subject.plantId && (
                <Link href={{ pathname: '/plant/[id]', params: { id: view.subject.plantId } }} asChild>
                  <Pressable accessibilityRole="link" accessibilityLabel={`${view.subject.name}の植物の詳細へ`} style={styles.detail}>
                    <Text style={[styles.detailLabel, { color: colors.accentPrimary }]}>植物の詳細を見る</Text>
                    <Ionicons name="arrow-forward" size={16} color={colors.accentPrimary} aria-hidden />
                  </Pressable>
                </Link>
              )}
            </View>
          ))}
          {filtered && results.length > 0 && (
            <GuideLink href={{ pathname: '/book/plants', params: { q: query.trim() } }} label="植物の索引でも探す" />
          )}
        </ResponsiveFrame>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 28 },
  frame: { padding: 16, gap: 10 },
  title: { fontFamily: readingTitleFont, fontSize: 29, lineHeight: 39, fontWeight: '700' },
  lead: { fontSize: 14, lineHeight: 22 },
  search: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 11, borderWidth: 1, borderRadius: 12 },
  input: { flex: 1, minWidth: 0, paddingVertical: 10, fontSize: 16 },
  clear: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  facets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, borderWidth: 1, borderRadius: 999 },
  chipLabel: { fontSize: 14, fontWeight: '700' },
  hint: { fontSize: 13, lineHeight: 20 },
  count: { fontSize: 13, lineHeight: 20 },
  subject: { gap: 10, padding: 13, borderWidth: 1, borderRadius: 14 },
  detail: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailLabel: { fontSize: 14, fontWeight: '700' },
});
