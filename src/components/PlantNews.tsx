import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
import {
  formatPlantNewsDay,
  organizePlantNews,
  presentPlantNewsHeadline,
  type PlantNewsPhoto,
} from '../data/plantNewsPresentation';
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
const compactCategoryLabels: Record<NewsCategory, string> = {
  observation: '季節',
  food: '薬膳',
  research: '研究・催し',
  safety: '安全情報',
};
const photos = {
  momiji: {
    source: require('../../assets/plant-news/momiji.jpg'),
    alt: '北の丸公園で赤や橙に色づくモミジ',
    takenOn: '11月30日',
  },
  kantsubaki: {
    source: require('../../assets/plant-news/kantsubaki.jpg'),
    alt: '濃い緑の葉の間に咲く桃色のカンツバキ',
    takenOn: '11月19日',
  },
} satisfies Record<PlantNewsPhoto, { source: number; alt: string; takenOn: string }>;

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
  const compactFilters = width < 500;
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
          <View style={styles.mastheadHeading}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>植物ニュース</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="ニュースを更新"
              aria-busy={loading}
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
          {checked && (
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              最終確認 {formatPlantNewsDay(newsDayInJapan(checked.getTime()))} {checkedTime.format(checked)}（日本時間）
            </Text>
          )}
        </View>

        <View accessibilityLabel="ニュースの分野" style={styles.filters}>
          <GuideFilter label="すべて" compact={compactFilters} selected={category === 'all'} onPress={() => setCategory('all')} />
          {categories.map((value) => (
            <GuideFilter
              key={value}
              label={compactFilters ? compactCategoryLabels[value] : NEWS_CATEGORY_LABELS[value]}
              accessibilityLabel={NEWS_CATEGORY_LABELS[value]}
              compact={compactFilters}
              selected={category === value}
              onPress={() => setCategory(value)}
            />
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

        {lead && <NewsEntry article={lead} featured wide={wide} />}

        <View style={[styles.content, wide && styles.contentWide]}>
          <View style={[styles.feed, wide && styles.feedWide]}>
            <NewsSection title="最近の記事" articles={recent} />
            <NewsSection
              title={mode === 'saved' ? '記事一覧' : 'これまでの記事'}
              articles={earlier}
              collapsible={category === 'all' && Boolean(lead || recent.length)}
            />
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

function NewsSection({ title, articles, collapsible = false }: {
  title: string;
  articles: PlantNewsItem[];
  collapsible?: boolean;
}) {
  const { colors, minTapTarget } = useTheme();
  const [expanded, setExpanded] = useState(false);
  if (articles.length === 0) return null;

  return (
    <View style={styles.section}>
      {collapsible ? (
        <Pressable
          accessibilityRole="button"
          aria-expanded={expanded}
          onPress={() => setExpanded((value) => !value)}
          style={({ pressed }) => [
            styles.archive,
            { minHeight: minTapTarget, backgroundColor: colors.surfacePrimary, borderColor: colors.borderStrong },
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.archiveLabel}>
            <Text style={[styles.archiveTitle, { color: colors.textPrimary }]}>{title}</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>{articles.length}件</Text>
          </View>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.accentPrimary} aria-hidden />
        </Pressable>
      ) : (
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>{title}</Text>
      )}
      {(!collapsible || expanded) && (
        <View style={[styles.list, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
          {articles.map((article, index) => <NewsEntry key={article.url} article={article} bordered={index > 0} />)}
        </View>
      )}
    </View>
  );
}

function NewsEntry({ article, featured = false, wide = false, bordered = false }: {
  article: PlantNewsItem;
  featured?: boolean;
  wide?: boolean;
  bordered?: boolean;
}) {
  const { colors } = useTheme();
  const [failedThumbnail, setFailedThumbnail] = useState<string>();
  const publisher = PLANT_NEWS_SOURCES[article.source];
  const { headline, detail, photo } = presentPlantNewsHeadline(article);
  const localImage = photo ? photos[photo] : undefined;
  const thumbnail = article.thumbnail?.url === failedThumbnail ? undefined : article.thumbnail;
  const image = localImage ?? (thumbnail && {
    source: { uri: thumbnail.url },
    alt: thumbnail.alt,
    takenOn: formatPlantNewsDay(thumbnail.takenOn),
  });
  const onImageError = !localImage && thumbnail ? () => setFailedThumbnail(thumbnail.url) : undefined;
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
        accessibilityLabel={[
          headline,
          '発表元 ' + publisher.name,
          date,
          pdf ? 'PDF' : undefined,
          featured ? '原文を読む' : undefined,
          image?.alt,
        ].filter(Boolean).join('、')}
        activeOpacity={0.76}
        style={StyleSheet.flatten([
          featured ? styles.featured : styles.entry,
          featured && wide && image && styles.featuredWide,
          bordered && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSubtle },
        ])}
      >
        {featured && image && (
          <View style={[styles.featurePhoto, wide && styles.featurePhotoWide]}>
            <Image source={image.source} onError={onImageError} resizeMode="cover" accessible={false} style={styles.featureImage} />
          </View>
        )}
        <View style={[styles.entryCopy, featured && styles.featuredCopy, featured && wide && styles.featuredCopyWide]}>
          <View style={styles.entryLead}>
            <View style={styles.entryCopy}>
              <View style={styles.topicLabel}>
                <Ionicons name={categoryIcons[publisher.category]} size={15} color={accent} aria-hidden />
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
                <View style={[styles.openArticle, featured && styles.openFeatured]}>
                  {featured && <Text style={[styles.actionLabel, { color: cover.background }]}>原文を読む</Text>}
                  <Ionicons name="open-outline" color={featured ? cover.background : colors.accentPrimary} size={15} aria-hidden />
                </View>
              </View>
            </View>
            {!featured && image && (
              <Image source={image.source} onError={onImageError} resizeMode="cover" accessible={false} style={styles.thumbnail} />
            )}
          </View>
          {image && (
            <View style={styles.photoCredit}>
              <Text style={[styles.creditText, { color: detailColor }]}>{image.takenOn}撮影 · 写真 環境省</Text>
              <Text style={[styles.creditText, { color: detailColor }]}>（薬育ポケットで加工）</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 36 },
  frame: { paddingHorizontal: 16, paddingTop: 14, gap: 14 },
  masthead: { gap: 3, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  mastheadHeading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heading: { flex: 1, minWidth: 0, fontSize: 29, lineHeight: 40, fontWeight: '700', fontFamily: readingTitleFont },
  meta: { fontSize: 13, lineHeight: 19, flexShrink: 1 },
  body: { fontSize: 14, lineHeight: 22 },
  refresh: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 12, borderWidth: 1 },
  actionLabel: { fontSize: 13, lineHeight: 19, fontWeight: '700', flexShrink: 1 },
  pressed: { opacity: 0.74 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  notice: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', padding: 12, borderRadius: 12 },
  noticeCopy: { flex: 1, minWidth: 0, gap: 3 },
  content: { gap: 22, paddingTop: 4 },
  contentWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 24 },
  feed: { gap: 19, minWidth: 0 },
  feedWide: { flex: 1 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 20, lineHeight: 29, fontWeight: '700', fontFamily: readingTitleFont },
  list: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  archive: { paddingVertical: 12, paddingHorizontal: 15, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  archiveLabel: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 8 },
  archiveTitle: { fontSize: 16, lineHeight: 23, fontWeight: '700' },
  entry: { paddingHorizontal: 15, paddingVertical: 13, minHeight: 64 },
  entryCopy: { flex: 1, minWidth: 0, gap: 6 },
  entryLead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  featured: { backgroundColor: cover.background, borderRadius: 19, overflow: 'hidden' },
  featuredWide: { minHeight: 254, flexDirection: 'row', alignItems: 'stretch' },
  featuredCopy: { padding: 16, gap: 8 },
  featuredCopyWide: { padding: 22, justifyContent: 'center' },
  featurePhoto: { aspectRatio: 2.12, overflow: 'hidden', backgroundColor: cover.rule },
  featurePhotoWide: { width: '46%', aspectRatio: undefined },
  featureImage: { width: '100%', height: '100%' },
  thumbnail: { width: 72, height: 72, borderRadius: 10, alignSelf: 'center' },
  topicLabel: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  topic: { fontSize: 13, lineHeight: 19, fontWeight: '700', flexShrink: 1 },
  entryTitle: { fontSize: 18, lineHeight: 27, fontWeight: '700' },
  featuredTitle: { fontSize: 27, lineHeight: 36, fontFamily: readingTitleFont },
  detail: { fontSize: 14, lineHeight: 23 },
  photoCredit: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 3 },
  creditText: { fontSize: 12, lineHeight: 18, flexShrink: 1 },
  entryFooter: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  featuredFooter: { alignItems: 'center', paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderColor: cover.rule },
  byline: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', columnGap: 9, rowGap: 2 },
  openArticle: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '42%' },
  openFeatured: { paddingHorizontal: 9, paddingVertical: 7, backgroundColor: cover.accent, borderRadius: 8 },
  empty: { padding: 15, borderRadius: 14, borderWidth: 1 },
  sources: { gap: 4, padding: 14, borderRadius: 16, borderWidth: 1 },
  sourcesWide: { width: 228 },
});
