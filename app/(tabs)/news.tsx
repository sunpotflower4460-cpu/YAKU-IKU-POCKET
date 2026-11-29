import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GuideFilter } from '../../src/components/GuideFilter';
import { externalAnchorProps, GuideLink } from '../../src/components/GuideLink';
import {
  NEWS_CATEGORY_LABELS,
  NEWS_SOURCE_IDS,
  PLANT_NEWS_SOURCES,
  prioritizePlantNews,
  type NewsCategory,
  type PlantNewsItem,
} from '../../src/data/plantNews';
import { FOCUSED_MAX_WIDTH } from '../../src/theme/layout';
import { useTheme } from '../../src/theme/ThemeProvider';
import { PageMasthead } from '../../src/ui/PageMasthead';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { usePlantNews } from '../../src/utils/usePlantNews';

const categories = Object.keys(NEWS_CATEGORY_LABELS) as NewsCategory[];
const checkedTime = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export default function NewsScreen() {
  const { colors, minTapTarget } = useTheme();
  const { snapshot, loading, mode, refresh } = usePlantNews();
  const [category, setCategory] = useState<NewsCategory | 'all'>('all');
  const items = snapshot ? prioritizePlantNews(snapshot.items, category) : [];
  const partial = Boolean(snapshot?.unavailable.length);
  const notices: string[] = [];
  if (mode === 'backup') notices.push('予備の配信先から表示しています。');
  if (mode === 'saved') notices.push('以前の配信情報を表示しています。');
  if (mode === 'unavailable') notices.push('ニュースを取得できませんでした。下の配信元から確認できます。');
  if (partial) notices.push('一部の配信元の情報を確認できませんでした。');

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <PageMasthead
        title="植物ニュース"
        icon="newspaper-outline"
        action={(
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="ニュースを更新"
            accessibilityState={{ disabled: loading, busy: loading }}
            disabled={loading}
            onPress={refresh}
            style={({ pressed }) => [
              styles.refresh,
              { minHeight: minTapTarget, backgroundColor: colors.surfaceSecondary },
              pressed && styles.pressed,
            ]}
          >
            {loading
              ? <ActivityIndicator size="small" color={colors.accentPrimary} />
              : <Ionicons name="refresh" size={17} color={colors.accentPrimary} aria-hidden />}
            <Text style={[styles.refreshLabel, { color: colors.accentPrimary }]}>{loading ? '確認中' : '更新'}</Text>
          </Pressable>
        )}
      />

      <ScrollView style={styles.screen} contentContainerStyle={styles.scrollContent}>
        <ResponsiveFrame maxWidth={FOCUSED_MAX_WIDTH} style={styles.frame}>
          <View style={styles.intro}>
            <Text accessibilityRole="header" style={[styles.headline, { color: colors.textPrimary }]}>野草・薬草の新着</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>季節の植物、薬膳や食文化、薬草の研究や催しを配信元の記事で読めます。</Text>
            {snapshot && (
              <Text style={[styles.meta, { color: colors.textSecondary }]}>最終確認　{checkedTime.format(new Date(snapshot.checkedAt))} 日本時間</Text>
            )}
          </View>

          <View accessibilityLabel="ニュースの分野" style={styles.filters}>
            <GuideFilter label="すべて" selected={category === 'all'} onPress={() => setCategory('all')} />
            {categories.map((value) => (
              <GuideFilter key={value} label={NEWS_CATEGORY_LABELS[value]} selected={category === value} onPress={() => setCategory(value)} />
            ))}
          </View>

          {notices.length > 0 && (
            <View style={[styles.notice, { backgroundColor: colors.surfaceSecondary }]}>
              <Ionicons name="information-circle-outline" size={19} color={colors.accentPrimary} aria-hidden />
              <Text accessibilityLiveRegion="polite" style={[styles.noticeText, { color: colors.textPrimary }]}>{notices.join('\n')}</Text>
            </View>
          )}

          {items.length > 0 ? (
            <View style={[styles.list, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
              {items.map((item, index) => <NewsRow key={item.url} article={item} first={index === 0} />)}
            </View>
          ) : (
            <View accessibilityLiveRegion="polite" style={[styles.empty, { backgroundColor: colors.surfaceSecondary }]}>
              <Text style={[styles.body, { color: colors.textPrimary }]}>
                {loading ? '配信元の新着を確認しています。'
                  : mode === 'unavailable' || partial ? '表示できる記事はありません。'
                  : 'この分野の新着記事はありません。'}
              </Text>
            </View>
          )}

          <View style={[styles.sources, { borderColor: colors.borderSubtle }]}>
            <Text accessibilityRole="header" style={[styles.sourcesTitle, { color: colors.textPrimary }]}>配信元</Text>
            <View style={styles.sourceLinks}>
              {NEWS_SOURCE_IDS.map((source) => {
                const publisher = PLANT_NEWS_SOURCES[source];
                return <GuideLink key={source} href={publisher.page} label={publisher.name} external />;
              })}
            </View>
          </View>
        </ResponsiveFrame>
      </ScrollView>
    </View>
  );
}

function NewsRow({ article, first }: { article: PlantNewsItem; first: boolean }) {
  const { colors } = useTheme();
  const publisher = PLANT_NEWS_SOURCES[article.source];
  const label = NEWS_CATEGORY_LABELS[publisher.category];
  const pdf = article.url.endsWith('.pdf');
  const date = article.publishedOn.replace(/-/g, '/');
  const categoryInk = publisher.category === 'safety' ? colors.statusCaution : colors.accentPrimary;

  return (
    <Link href={article.url} asChild>
      <TouchableOpacity
        {...externalAnchorProps}
        accessibilityRole="link"
        accessibilityLabel={`${article.title}。発表元 ${publisher.name}、${date}${pdf ? '、PDF' : ''}`}
        activeOpacity={0.76}
        style={StyleSheet.flatten([
          styles.row,
          !first && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSubtle },
        ])}
      >
        <View style={styles.rowBody}>
          <View style={styles.rowMeta}>
            <Text style={[styles.category, { color: categoryInk }]}>{label}</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>{date}{pdf ? ' ・ PDF' : ''}</Text>
          </View>
          <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{article.title}</Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>{publisher.name}</Text>
        </View>
        <Ionicons name="open-outline" color={colors.accentPrimary} size={19} aria-hidden importantForAccessibility="no" />
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 36 },
  frame: { paddingHorizontal: 18, paddingTop: 22, gap: 16 },
  intro: { gap: 6 },
  headline: { fontSize: 28, lineHeight: 37, fontWeight: '800' },
  body: { fontSize: 15, lineHeight: 23 },
  meta: { fontSize: 13, lineHeight: 19 },
  refresh: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 12 },
  refreshLabel: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
  pressed: { opacity: 0.74 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 11, borderRadius: 12 },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 20 },
  empty: { padding: 14, borderRadius: 12 },
  list: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 15, paddingVertical: 13, minHeight: 64 },
  rowBody: { flex: 1, gap: 4, minWidth: 0 },
  rowMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 10, rowGap: 2 },
  category: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  rowTitle: { fontSize: 17, lineHeight: 24, fontWeight: '800' },
  sources: { borderTopWidth: 1, paddingTop: 14, gap: 2 },
  sourcesTitle: { fontSize: 16, lineHeight: 23, fontWeight: '800' },
  sourceLinks: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18 },
});
