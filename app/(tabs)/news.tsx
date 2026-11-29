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
import { READING_MAX_WIDTH } from '../../src/theme/layout';
import { readingTitleFont } from '../../src/theme/reading';
import { useTheme } from '../../src/theme/ThemeProvider';
import { PageMasthead } from '../../src/ui/PageMasthead';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';
import { usePlantNews } from '../../src/utils/usePlantNews';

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

export default function NewsScreen() {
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

  const lead = category === 'all' ? items.find(({ source }) => PLANT_NEWS_SOURCES[source].category !== 'safety') : undefined;
  const otherTopics = lead ? categories.flatMap((value) => {
    if (value === 'safety' || PLANT_NEWS_SOURCES[lead.source].category === value) return [];
    const first = items.find(({ source }) => PLANT_NEWS_SOURCES[source].category === value);
    return first ? [first] : [];
  }) : [];
  const headlines = lead ? items.filter((item) => item !== lead && !otherTopics.includes(item)) : items;

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <PageMasthead
        title="植物ニュース"
        icon="newspaper-outline"
        maxWidth={READING_MAX_WIDTH}
        action={(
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
        )}
      />

      <ScrollView style={styles.screen} contentContainerStyle={styles.scrollContent}>
        <ResponsiveFrame maxWidth={READING_MAX_WIDTH} style={styles.frame}>
          <View style={[styles.edition, { borderColor: colors.accentPrimary }, wide && styles.editionWide]}>
            <View style={styles.editionHeading}>
              <Text accessibilityRole="header" style={[styles.headline, { color: colors.textPrimary }]}>野草・薬草の新着</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>植物園や公的機関の発表から</Text>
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
              <View style={styles.leadFrame}>
                <NewsEntry article={lead} variant="lead" />
              </View>
              {otherTopics.length > 0 && (
                <View style={[styles.topicFrame, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
                  {otherTopics.map((item, index) => <NewsEntry key={item.url} article={item} variant="topic" bordered={index > 0} />)}
                </View>
              )}
            </View>
          )}

          {headlines.length > 0 && (
            <View style={styles.section}>
              <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>{lead ? 'ほかの新着' : '記事一覧'}</Text>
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
            <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>配信元</Text>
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

function NewsEntry({ article, variant = 'row', bordered }: { article: PlantNewsItem; variant?: 'lead' | 'topic' | 'row'; bordered?: boolean }) {
  const { colors } = useTheme();
  const publisher = PLANT_NEWS_SOURCES[article.source];
  const label = NEWS_CATEGORY_LABELS[publisher.category];
  const pdf = article.url.endsWith('.pdf');
  const date = article.publishedOn.replace(/-/g, '/');
  const featured = variant === 'lead';
  const categoryInk = publisher.category === 'safety' ? colors.statusCaution : colors.accentPrimary;
  const externalMark = (
    <View style={[styles.externalMark, featured && { backgroundColor: colors.canvasElevated }]}>
      <Ionicons name="open-outline" color={colors.accentPrimary} size={featured ? 19 : 16} aria-hidden importantForAccessibility="no" />
    </View>
  );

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
        <View style={[styles.rowBody, featured && styles.leadBody]}>
          <View style={styles.rowMeta}>
            <View style={styles.topicLabel}>
              <Ionicons name={categoryIcons[publisher.category]} size={15} color={categoryInk} aria-hidden />
              <Text style={[styles.category, { color: categoryInk }]}>{label}</Text>
            </View>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>{date}{pdf ? ' ・ PDF' : ''}</Text>
          </View>
          <Text textBreakStrategy="balanced" style={[styles.rowTitle, { color: colors.textPrimary }, featured && styles.leadTitle]}>{article.title}</Text>
          <View style={styles.publisherRow}>
            <Text style={[styles.meta, styles.publisherName, { color: colors.textSecondary }]}>{publisher.name}</Text>
            {featured && externalMark}
          </View>
        </View>
        {!featured && externalMark}
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 36 },
  frame: { paddingHorizontal: 18, paddingTop: 18, gap: 15 },
  edition: { borderTopWidth: 3, paddingTop: 14, gap: 12 },
  editionWide: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 },
  editionHeading: { gap: 3, minWidth: 0, flexShrink: 1 },
  headline: { fontSize: 31, lineHeight: 41, fontWeight: '700', fontFamily: readingTitleFont },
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
  leadFrame: { flex: 1.15, minWidth: 0 },
  topicFrame: { flex: 1, minWidth: 0, borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  lead: { flex: 1, borderWidth: 1, borderStartWidth: 4, borderRadius: 17, paddingHorizontal: 16, paddingVertical: 18 },
  leadBody: { gap: 8 },
  topic: { flex: 1, paddingVertical: 11 },
  leadTitle: { fontSize: 24, lineHeight: 34, fontFamily: readingTitleFont, fontWeight: '700' },
  externalMark: { justifyContent: 'center', alignItems: 'center', width: 34, height: 34, borderRadius: 17 },
  empty: { padding: 15, borderRadius: 14, borderWidth: 1 },
  section: { gap: 8 },
  list: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 13, minHeight: 64 },
  rowBody: { flex: 1, gap: 4, minWidth: 0 },
  rowMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 9, rowGap: 2 },
  publisherRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  publisherName: { flex: 1, minWidth: 0 },
  topicLabel: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5 },
  category: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  rowTitle: { fontSize: 16, lineHeight: 23, fontWeight: '800' },
  sources: { borderTopWidth: 1, paddingTop: 13, gap: 2 },
  sectionTitle: { fontSize: 18, lineHeight: 26, fontWeight: '700', fontFamily: readingTitleFont },
  sourceLinks: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18 },
});
