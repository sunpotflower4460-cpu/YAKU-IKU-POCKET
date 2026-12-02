import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GuideFilter } from './GuideFilter';
import { externalAnchorProps, GuideLink } from './GuideLink';
import {
  NEWS_CATEGORY_LABELS,
  NEWS_SOURCE_IDS,
  PLANT_NEWS_SOURCES,
  newsDayInJapan,
  type NewsCategory,
  type PlantNewsItem,
} from '../data/plantNews';
import { formatPlantNewsDay, organizePlantNews, presentPlantNewsHeadline } from '../data/plantNewsPresentation';
import { READING_MAX_WIDTH } from '../theme/layout';
import { readingTitleFont } from '../theme/reading';
import { useTheme } from '../theme/ThemeProvider';
import { ResponsiveFrame } from '../ui/ResponsiveFrame';
import { useLayoutDimensions } from '../ui/useLayoutDimensions';
import { usePlantNews } from '../utils/usePlantNews';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const categories = Object.keys(NEWS_CATEGORY_LABELS) as NewsCategory[];
const categoryIcons: Record<NewsCategory, IconName> = {
  observation: 'leaf-outline',
  food: 'restaurant-outline',
  research: 'school-outline',
  safety: 'warning-outline',
};

const cover = {
  background: '#1B392C',
  title: '#FAF6E8',
  text: '#DFE9D9',
  accent: '#EEDBA2',
  rule: '#567062',
};
const checkedTime = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function PlantNews() {
  const { colors, minTapTarget } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const { snapshot, loading, mode, refresh } = usePlantNews();
  const [category, setCategory] = useState<NewsCategory | 'all'>('all');
  const { lead, recent, earlier } = organizePlantNews(snapshot, category, mode === 'saved');
  const partial = Boolean(snapshot?.unavailable.length);
  const checked = snapshot ? new Date(snapshot.checkedAt) : undefined;
  const wide = width >= 820 && fontScale < 1.35;
  const deliveryNotice = mode === 'saved' ? '前回確認した記事を表示しています。'
    : mode === 'backup' ? '別の配信先で確認した記事を表示しています。' : undefined;
  const emptyMessage = loading ? '配信元の記事を確認しています。'
    : mode === 'unavailable' ? '記事を取得できませんでした。更新するか、配信元をご覧ください。'
    : partial ? '配信元のページから記事を確認できます。'
    : 'この分野で表示できる記事は現在ありません。';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scrollContent}>
      <ResponsiveFrame maxWidth={READING_MAX_WIDTH} style={styles.frame}>
        <View style={[styles.masthead, { borderColor: colors.borderStrong }]}>
          <View style={styles.mastheadCopy}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>植物ニュース</Text>
            {checked && (
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                最終確認 {formatPlantNewsDay(newsDayInJapan(checked.getTime()))} {checkedTime.format(checked)}（日本時間）
              </Text>
            )}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="ニュースを更新"
            accessibilityState={{ disabled: loading, busy: loading }}
            disabled={loading}
            onPress={refresh}
            style={({ pressed }) => [
              styles.refresh,
              { minHeight: minTapTarget, backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle },
              pressed && styles.pressed,
            ]}
          >
            {loading
              ? <ActivityIndicator size="small" color={colors.accentPrimary} />
              : <Ionicons name="refresh" size={17} color={colors.accentPrimary} aria-hidden />}
            <Text style={[styles.actionLabel, { color: colors.accentPrimary }]}>更新</Text>
          </Pressable>
        </View>

        <View accessibilityLabel="ニュースの分野" style={styles.filters}>
          <GuideFilter label="すべて" selected={category === 'all'} onPress={() => setCategory('all')} />
          {categories.map((value) => (
            <GuideFilter key={value} label={NEWS_CATEGORY_LABELS[value]} selected={category === value} onPress={() => setCategory(value)} />
          ))}
        </View>

        {(deliveryNotice || partial) && (
          <View style={[styles.notice, { backgroundColor: colors.surfaceSecondary }]} accessibilityLiveRegion="polite">
            <Ionicons name="information-circle-outline" size={18} color={colors.accentPrimary} aria-hidden />
            <View style={styles.noticeCopy}>
              {deliveryNotice && <Text style={[styles.body, { color: colors.textPrimary }]}>{deliveryNotice}</Text>}
              {partial && <Text style={[styles.body, { color: colors.textPrimary }]}>一部の配信元の記事を確認できませんでした。</Text>}
            </View>
          </View>
        )}

        <View style={[styles.content, wide && styles.contentWide]}>
          <View style={[styles.feed, wide && styles.feedWide]}>
            {lead && <NewsEntry article={lead} featured />}
            <NewsSection title="最近の記事" articles={recent} />
            <NewsSection title={mode === 'saved' ? '記事一覧' : 'これまでの記事'} articles={earlier} />
            {!lead && recent.length === 0 && earlier.length === 0 && (
              <View style={[styles.empty, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
                <Text accessibilityLiveRegion="polite" style={[styles.body, { color: colors.textPrimary }]}>{emptyMessage}</Text>
              </View>
            )}
          </View>
          <View style={[styles.sources, wide && styles.sourcesWide, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
            <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>配信元</Text>
            {NEWS_SOURCE_IDS.map((source) => {
              const publisher = PLANT_NEWS_SOURCES[source];
              return <GuideLink key={source} href={publisher.page} label={publisher.name} external />;
            })}
          </View>
        </View>
      </ResponsiveFrame>
    </ScrollView>
  );
}

function NewsSection({ title, articles }: { title: string; articles: PlantNewsItem[] }) {
  const { colors } = useTheme();
  if (articles.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>{title}</Text>
      <View style={[styles.list, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
        {articles.map((article, index) => <NewsEntry key={article.url} article={article} bordered={index > 0} />)}
      </View>
    </View>
  );
}

function NewsEntry({ article, featured = false, bordered = false }: { article: PlantNewsItem; featured?: boolean; bordered?: boolean }) {
  const { colors } = useTheme();
  const publisher = PLANT_NEWS_SOURCES[article.source];
  const { headline, detail } = presentPlantNewsHeadline(article);
  const date = formatPlantNewsDay(article.publishedOn);
  const pdf = /\.pdf(?:\?|$)/iu.test(article.url);
  const titleColor = featured ? cover.title : colors.textPrimary;
  const detailColor = featured ? cover.text : colors.textSecondary;
  const accent = featured ? cover.accent
    : publisher.category === 'safety' ? colors.statusCaution : colors.accentPrimary;

  return (
    <Link href={article.url} asChild>
      <TouchableOpacity
        {...externalAnchorProps}
        accessibilityRole="link"
        accessibilityLabel={[article.title, '発表元 ' + publisher.name, date, pdf ? 'PDF' : undefined].filter(Boolean).join('、')}
        activeOpacity={0.76}
        style={StyleSheet.flatten([
          styles.entry,
          featured && styles.featured,
          bordered && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSubtle },
        ])}
      >
        <View style={styles.topicLabel}>
          <Ionicons name={categoryIcons[publisher.category]} size={16} color={accent} aria-hidden />
          <Text style={[styles.topic, { color: accent }]}>{NEWS_CATEGORY_LABELS[publisher.category]}</Text>
        </View>
        <Text textBreakStrategy="balanced" lineBreakStrategyIOS="standard" style={[
          styles.entryTitle,
          featured && styles.featuredTitle,
          { color: titleColor },
        ]}>
          {headline}
        </Text>
        {detail && <Text style={[styles.detail, { color: detailColor }]}>{detail}</Text>}
        <View style={[styles.entryFooter, featured && styles.featuredFooter]}>
          <View style={styles.byline}>
            <Text style={[styles.meta, { color: detailColor }]}>{publisher.name}</Text>
            <Text style={[styles.meta, { color: detailColor }]}>{date}{pdf ? ' · PDF' : ''}</Text>
          </View>
          <View style={styles.openArticle}>
            {featured && <Text style={[styles.actionLabel, { color: cover.title }]}>原文を読む</Text>}
            <Ionicons name="open-outline" color={featured ? cover.title : colors.accentPrimary} size={16} aria-hidden />
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 36 },
  frame: { paddingHorizontal: 16, paddingTop: 16, gap: 16 },
  masthead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  mastheadCopy: { flex: 1, minWidth: 0, gap: 5 },
  heading: { fontSize: 29, lineHeight: 40, fontWeight: '700', fontFamily: readingTitleFont },
  meta: { fontSize: 13, lineHeight: 19, flexShrink: 1 },
  body: { fontSize: 14, lineHeight: 22 },
  refresh: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 12, borderWidth: 1 },
  actionLabel: { fontSize: 13, lineHeight: 19, fontWeight: '700', flexShrink: 1 },
  pressed: { opacity: 0.74 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  notice: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', padding: 12, borderRadius: 12 },
  noticeCopy: { flex: 1, minWidth: 0, gap: 3 },
  content: { gap: 22 },
  contentWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 24 },
  feed: { gap: 19, minWidth: 0 },
  feedWide: { flex: 1 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 20, lineHeight: 29, fontWeight: '700', fontFamily: readingTitleFont },
  list: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  entry: { gap: 7, paddingHorizontal: 15, paddingVertical: 13, minHeight: 64 },
  featured: { backgroundColor: cover.background, borderRadius: 19, padding: 19, gap: 10 },
  topicLabel: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  topic: { fontSize: 13, lineHeight: 19, fontWeight: '700', flexShrink: 1 },
  entryTitle: { fontSize: 18, lineHeight: 27, fontWeight: '700' },
  featuredTitle: { fontSize: 26, lineHeight: 36, fontFamily: readingTitleFont },
  detail: { fontSize: 14, lineHeight: 23 },
  entryFooter: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  featuredFooter: { paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderColor: cover.rule },
  byline: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', columnGap: 9, rowGap: 2 },
  openArticle: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '42%' },
  empty: { padding: 15, borderRadius: 14, borderWidth: 1 },
  sources: { gap: 4, padding: 14, borderRadius: 16, borderWidth: 1 },
  sourcesWide: { width: 228 },
});
