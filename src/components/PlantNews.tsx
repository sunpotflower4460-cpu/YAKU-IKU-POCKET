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
  prioritizePlantNews,
  type NewsCategory,
  type PlantNewsItem,
} from '../data/plantNews';
import { READING_MAX_WIDTH } from '../theme/layout';
import { readingTitleFont } from '../theme/reading';
import { useTheme } from '../theme/ThemeProvider';
import { ResponsiveFrame } from '../ui/ResponsiveFrame';
import { useLayoutDimensions } from '../ui/useLayoutDimensions';
import { usePlantNews } from '../utils/usePlantNews';
import { HEADING_TEXT_SCALE } from '../theme/textScale';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const categories = Object.keys(NEWS_CATEGORY_LABELS) as NewsCategory[];
const categoryIcons: Record<NewsCategory, IconName> = {
  observation: 'leaf-outline',
  food: 'restaurant-outline',
  research: 'school-outline',
  safety: 'warning-outline',
};
const deliveryStates = {
  live: { label: '主配信', icon: 'checkmark-circle-outline' },
  backup: { label: '予備配信', icon: 'cloud-download-outline' },
  saved: { label: '保存した情報', icon: 'time-outline' },
  unavailable: { label: '取得できませんでした', icon: 'cloud-offline-outline' },
  checking: { label: '配信元を確認中', icon: 'time-outline' },
} as const;

const checkedTime = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function PlantNews() {
  const { colors, minTapTarget } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const { snapshot, loading, mode, refresh } = usePlantNews();
  const [category, setCategory] = useState<NewsCategory | 'all'>('all');
  const items = snapshot ? prioritizePlantNews(snapshot.items, category) : [];
  const partial = Boolean(snapshot?.unavailable.length);
  const delivery = deliveryStates[mode ?? 'checking'];
  const deliveryInk = mode === 'saved' || mode === 'unavailable' ? colors.statusCaution : colors.accentPrimary;
  const checked = snapshot ? checkedTime.format(new Date(snapshot.checkedAt)) : undefined;
  const wide = width >= 740 && fontScale < 1.35;
  // Beside the refresh button, a large heading would break inside a word.
  const stackTitle = fontScale >= 1.3 || (width < 360 && fontScale > 1.15);

  const lead = category === 'all' ? items.find(({ source }) => PLANT_NEWS_SOURCES[source].category !== 'safety') : undefined;
  const otherTopics = lead ? categories.flatMap((value) => {
    if (value === 'safety' || PLANT_NEWS_SOURCES[lead.source].category === value) return [];
    const first = items.find(({ source }) => PLANT_NEWS_SOURCES[source].category === value);
    return first ? [first] : [];
  }) : [];
  const headlines = lead ? items.filter((item) => item !== lead && !otherTopics.includes(item)) : items;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scrollContent}>
      <ResponsiveFrame maxWidth={READING_MAX_WIDTH} style={styles.frame}>
        <View style={[styles.edition, { borderColor: colors.accentPrimary }]}>
          <View style={[styles.editionTitleRow, stackTitle && styles.editionTitleStacked]}>
            <View style={[styles.editionHeading, stackTitle && styles.editionHeadingStacked]}>
              <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.headline, { color: colors.textPrimary }]}>植物ニュース</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>植物園や公的機関の発表から</Text>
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
              <Text style={[styles.refreshLabel, { color: colors.accentPrimary }]}>{loading ? '確認中' : '更新'}</Text>
            </Pressable>
          </View>
          <View style={[styles.delivery, { backgroundColor: colors.surfaceSecondary }]} accessibilityLiveRegion="polite">
            <View style={styles.deliveryStatus}>
              <Ionicons name={delivery.icon} size={17} color={deliveryInk} aria-hidden />
              <Text style={[styles.deliveryLabel, { color: deliveryInk }]}>{delivery.label}</Text>
            </View>
            {checked && <Text style={[styles.meta, { color: colors.textSecondary }]}>最終確認 {checked}（日本時間）</Text>}
            {partial && <Text style={[styles.meta, { color: colors.textSecondary }]}>一部の配信元の情報を確認できませんでした。</Text>}
          </View>
        </View>

        <View accessibilityLabel="ニュースの分野" style={styles.filters}>
          <GuideFilter label="すべて" selected={category === 'all'} onPress={() => setCategory('all')} />
          {categories.map((value) => (
            <GuideFilter key={value} label={NEWS_CATEGORY_LABELS[value]} selected={category === value} onPress={() => setCategory(value)} />
          ))}
        </View>

        {lead && (
          <View style={[styles.highlights, wide && styles.highlightsWide]}>
            <View style={[styles.leadFrame, wide && styles.leadFrameWide]}>
              <NewsEntry article={lead} variant="lead" />
            </View>
            {otherTopics.length > 0 && (
              <View style={[styles.topicFrame, wide && styles.topicFrameWide, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
                {otherTopics.map((item, index) => <NewsEntry key={item.url} article={item} variant="topic" bordered={index > 0} />)}
              </View>
            )}
          </View>
        )}

        {headlines.length > 0 && (
          <View style={styles.section}>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>{lead ? 'ほかの新着' : '記事一覧'}</Text>
            <View style={[styles.list, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
              {headlines.map((item, index) => <NewsEntry key={item.url} article={item} bordered={index > 0} />)}
            </View>
          </View>
        )}
        {items.length === 0 && (
          <View style={[styles.empty, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
            <Text accessibilityLiveRegion="polite" style={[styles.body, { color: colors.textPrimary }]}>
              {loading ? '新着記事を探しています。'
                : mode === 'unavailable' || partial ? '配信元のページから新着を確認できます。'
                : 'この分野の新着記事はありません。'}
            </Text>
          </View>
        )}

        <View style={[styles.sources, { borderColor: colors.borderSubtle }]}>
          <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>配信元</Text>
          <View style={styles.sourceLinks}>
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

function NewsEntry({ article, variant = 'row', bordered }: { article: PlantNewsItem; variant?: 'lead' | 'topic' | 'row'; bordered?: boolean }) {
  const { colors } = useTheme();
  const publisher = PLANT_NEWS_SOURCES[article.source];
  const label = NEWS_CATEGORY_LABELS[publisher.category];
  const pdf = article.url.endsWith('.pdf');
  const date = article.publishedOn.replace(/-/g, '/');
  const featured = variant === 'lead';
  const categoryInk = publisher.category === 'safety' ? colors.statusCaution : colors.accentPrimary;
  const datedTitle = article.title.match(/^(.+?)\s*(（\d{1,2}\/\d{1,2}更新）)$/);
  const headline = datedTitle?.[1] ?? article.title;

  return (
    <Link href={article.url} asChild>
      <TouchableOpacity
        {...externalAnchorProps}
        accessibilityRole="link"
        accessibilityLabel={`${article.title}。発表元 ${publisher.name}、${date}${pdf ? '、PDF' : ''}`}
        activeOpacity={0.76}
        style={StyleSheet.flatten([
          styles.row,
          bordered && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSubtle },
          variant === 'topic' && styles.topic,
          featured && styles.lead,
          featured && { backgroundColor: colors.surfaceSecondary, borderColor: colors.borderSubtle, borderStartColor: colors.accentPrimary },
        ])}
      >
        <View style={styles.rowMeta}>
          <View style={styles.topicLabel}>
            <Ionicons name={categoryIcons[publisher.category]} size={15} color={categoryInk} aria-hidden />
            <Text style={[styles.category, { color: categoryInk }]}>{label}</Text>
          </View>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>{date}{pdf ? ' ・ PDF' : ''}</Text>
        </View>
        <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE}
          textBreakStrategy="balanced"
          lineBreakStrategyIOS="standard"
          style={[styles.rowTitle, { color: colors.textPrimary }, featured && styles.leadTitle]}
        >
          {headline}
        </Text>
        <View style={styles.publisherRow}>
          <View style={styles.publisherName}>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>{publisher.name}</Text>
            {datedTitle && <Text style={[styles.meta, { color: colors.textSecondary }]}>{datedTitle[2]}</Text>}
          </View>
          <View style={[styles.externalMark, featured && { backgroundColor: colors.canvasElevated }]}>
            {featured && <Text style={[styles.meta, { color: colors.accentPrimary }]}>原文</Text>}
            <Ionicons name="open-outline" color={colors.accentPrimary} size={16} aria-hidden />
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 36 },
  frame: { paddingHorizontal: 16, paddingTop: 12, gap: 13 },
  edition: { borderTopWidth: 3, paddingTop: 14, gap: 12 },
  editionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  editionTitleStacked: { flexDirection: 'column', alignItems: 'flex-start' },
  editionHeading: { gap: 3, minWidth: 0, flex: 1 },
  editionHeadingStacked: { flex: 0, alignSelf: 'stretch' },
  headline: { fontSize: 28, lineHeight: 37, fontWeight: '700', fontFamily: readingTitleFont },
  body: { fontSize: 15, lineHeight: 23 },
  meta: { fontSize: 12, lineHeight: 18 },
  delivery: { paddingVertical: 9, paddingHorizontal: 10, borderRadius: 10, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 4, maxWidth: '100%', flexShrink: 1 },
  deliveryStatus: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4, flexShrink: 1 },
  deliveryLabel: { fontSize: 12, lineHeight: 18, fontWeight: '800' },
  refresh: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 12, borderWidth: 1 },
  refreshLabel: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
  pressed: { opacity: 0.74 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  highlights: { gap: 10 },
  highlightsWide: { flexDirection: 'row', alignItems: 'stretch', gap: 14 },
  leadFrame: { minWidth: 0 },
  leadFrameWide: { flex: 1.15 },
  topicFrame: { minWidth: 0, borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  topicFrameWide: { flex: 1 },
  lead: { flexGrow: 1, borderWidth: 1, borderStartWidth: 4, borderRadius: 17, paddingHorizontal: 16, paddingVertical: 17, gap: 8 },
  topic: { paddingVertical: 11 },
  leadTitle: { fontSize: 24, lineHeight: 34, fontFamily: readingTitleFont, fontWeight: '700' },
  externalMark: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 14, paddingHorizontal: 8, paddingVertical: 4 },
  empty: { padding: 15, borderRadius: 14, borderWidth: 1 },
  section: { gap: 8 },
  list: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  row: { gap: 5, paddingHorizontal: 14, paddingVertical: 12, minHeight: 64 },
  rowMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 9, rowGap: 2 },
  publisherRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  publisherName: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 7 },
  topicLabel: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5 },
  category: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  rowTitle: { fontSize: 17, lineHeight: 25, fontWeight: '700' },
  sources: { borderTopWidth: 1, paddingTop: 13, gap: 2 },
  sectionTitle: { fontSize: 18, lineHeight: 26, fontWeight: '700', fontFamily: readingTitleFont },
  sourceLinks: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18 },
});
