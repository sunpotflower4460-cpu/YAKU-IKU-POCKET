import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
import { HEADING_TEXT_SCALE } from '../theme/textScale';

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
const headlineTypeface = Platform.select({
  web: { fontFamily: readingTitleFont, wordBreak: 'auto-phrase' },
  default: { fontFamily: readingTitleFont },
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
  const columns = width >= 372 && fontScale < 1.3 ? 2 : 1;
  const compactFilters = width < 500;
  const stackTitle = fontScale >= 1.3 || (width < 360 && fontScale > 1.05);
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
          <View style={[styles.mastheadHeading, stackTitle && styles.mastheadHeadingStacked]}>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.heading, stackTitle && styles.headingStacked, { color: colors.textPrimary }]}>植物ニュース</Text>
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

        <View style={styles.feed}>
          <NewsSection title="最近の記事" articles={recent} columns={columns} spread />
          <NewsSection
            title={mode === 'saved' ? '記事一覧' : 'これまでの記事'}
            articles={earlier}
            columns={wide && columns === 2 && earlier.length >= 6 ? 3 : columns}
            collapsible={category === 'all' && Boolean(lead || recent.length)}
          />
          {!lead && recent.length === 0 && earlier.length === 0 && (
            <View style={[styles.empty, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
              <Text accessibilityLiveRegion="polite" style={[styles.body, { color: colors.textPrimary }]}>{emptyMessage}</Text>
            </View>
          )}
        </View>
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

function NewsSection({ title, articles, columns, collapsible = false, spread = false }: {
  title: string;
  articles: PlantNewsItem[];
  columns: 1 | 2 | 3;
  collapsible?: boolean;
  spread?: boolean;
}) {
  const { colors, minTapTarget } = useTheme();
  const [expanded, setExpanded] = useState(false);
  if (articles.length === 0) return null;
  const basis = columns === 3 ? '32%' : columns === 2 ? '47%' : '100%';
  const withPhotos = spread && columns === 2
    ? articles.filter((article) => article.thumbnail || presentPlantNewsHeadline(article).photo)
    : [];
  const useSpread = withPhotos.length > 0 && withPhotos.length < articles.length;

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
        <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>{title}</Text>
      )}
      {(!collapsible || expanded) && (useSpread ? (
        <View style={styles.storySpread}>
          <View style={styles.photoColumn}>
            {withPhotos.map((article) => <NewsEntry key={article.url} article={article} />)}
          </View>
          <View style={styles.briefColumn}>
            {articles.filter((article) => !withPhotos.includes(article))
              .map((article) => <NewsEntry key={article.url} article={article} />)}
          </View>
        </View>
      ) : (
        <View style={styles.storyGrid}>
          {articles.map((article) => <NewsEntry key={article.url} article={article} basis={basis} />)}
        </View>
      ))}
    </View>
  );
}

function NewsEntry({ article, featured = false, wide = false, basis }: {
  article: PlantNewsItem;
  featured?: boolean;
  wide?: boolean;
  basis?: '32%' | '47%' | '100%';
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
  const background = featured ? cover.background : image || publisher.category === 'safety'
    ? colors.surfacePrimary : colors.surfaceSecondary;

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
          styles.story,
          { backgroundColor: background, borderColor: colors.borderSubtle },
          featured && styles.featured,
          basis && { flexBasis: basis, flexGrow: 1 },
          featured && wide && image && styles.featuredWide,
        ])}
      >
        {image && (
          <View style={featured ? (wide ? styles.featurePhotoWide : styles.featurePhoto) : styles.storyPhoto}>
            <Image source={image.source} onError={onImageError} resizeMode="cover" accessible={false} style={styles.photo} />
          </View>
        )}
        <View style={[styles.entryCopy, featured && styles.featuredCopy, featured && wide && styles.featuredCopyWide]}>
          <View style={styles.storyText}>
            <View style={styles.topicLabel}>
              <Ionicons name={categoryIcons[publisher.category]} size={15} color={accent} aria-hidden />
              <Text style={[styles.topic, { color: accent }]}>{NEWS_CATEGORY_LABELS[publisher.category]}</Text>
            </View>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} textBreakStrategy="balanced" lineBreakStrategyIOS="standard" style={[
              styles.entryTitle,
              featured && styles.featuredTitle,
              headlineTypeface,
              { color: titleColor },
            ]}>
              {headline}
            </Text>
            {detail && <Text style={[styles.detail, featured && styles.featuredDetail, { color: detailColor }]}>{detail}</Text>}
          </View>
          <View style={[styles.entryFooter, featured && styles.featuredFooter, { borderColor: featured ? cover.rule : colors.borderSubtle }]}>
            <View style={styles.byline}>
              <Text style={[styles.meta, { color: detailColor }]}>{publisher.name}</Text>
              <Text style={[styles.meta, { color: detailColor }]}>{date}{pdf ? ' · PDF' : ''}</Text>
            </View>
            <View style={[styles.openArticle, featured && styles.openFeatured]}>
              {featured && <Text style={[styles.actionLabel, { color: cover.background }]}>原文を読む</Text>}
              <Ionicons name="open-outline" color={featured ? cover.background : colors.accentPrimary} size={15} aria-hidden />
            </View>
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
  frame: { paddingHorizontal: 16, paddingTop: 14, gap: 16 },
  masthead: { gap: 3, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  mastheadHeading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mastheadHeadingStacked: { flexDirection: 'column', alignItems: 'flex-start' },
  headingStacked: { flex: 0, alignSelf: 'stretch' },
  heading: { flex: 1, minWidth: 0, fontSize: 29, lineHeight: 40, fontWeight: '700', fontFamily: readingTitleFont },
  meta: { fontSize: 13, lineHeight: 19, flexShrink: 1 },
  body: { fontSize: 14, lineHeight: 22 },
  refresh: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 12, borderWidth: 1 },
  actionLabel: { fontSize: 13, lineHeight: 19, fontWeight: '700', flexShrink: 1 },
  pressed: { opacity: 0.74 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  notice: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', padding: 12, borderRadius: 12 },
  noticeCopy: { flex: 1, minWidth: 0, gap: 3 },
  feed: { gap: 20, minWidth: 0, paddingTop: 3 },
  section: { gap: 11 },
  sectionTitle: { fontSize: 22, lineHeight: 31, fontWeight: '700', fontFamily: readingTitleFont },
  storyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 11, alignItems: 'flex-start' },
  storySpread: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  photoColumn: { flex: 1.08, minWidth: 0, gap: 11 },
  briefColumn: { flex: 1, minWidth: 0, gap: 11 },
  archive: { paddingVertical: 12, paddingHorizontal: 15, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  archiveLabel: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 8 },
  archiveTitle: { fontSize: 16, lineHeight: 23, fontWeight: '700' },
  story: { minWidth: 0, borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  entryCopy: { flex: 1, minWidth: 0, padding: 12, gap: 8 },
  storyText: { gap: 6 },
  featured: { borderRadius: 19, borderWidth: 0 },
  featuredWide: { minHeight: 254, flexDirection: 'row', alignItems: 'stretch' },
  featuredCopy: { padding: 16, gap: 8 },
  featuredCopyWide: { padding: 22, justifyContent: 'center' },
  storyPhoto: { aspectRatio: 1.8, maxHeight: 180, overflow: 'hidden' },
  featurePhoto: { aspectRatio: 2.2, overflow: 'hidden', backgroundColor: cover.rule },
  featurePhotoWide: { width: '45%', alignSelf: 'stretch', overflow: 'hidden', backgroundColor: cover.rule },
  photo: { width: '100%', height: '100%' },
  topicLabel: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  topic: { fontSize: 13, lineHeight: 19, fontWeight: '700', flexShrink: 1 },
  entryTitle: { fontSize: 19, lineHeight: 27, fontWeight: '700' },
  featuredTitle: { fontSize: 28, lineHeight: 38 },
  detail: { fontSize: 13, lineHeight: 21 },
  featuredDetail: { fontSize: 14, lineHeight: 23 },
  photoCredit: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 3 },
  creditText: { fontSize: 11, lineHeight: 16, flexShrink: 1 },
  entryFooter: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 'auto', gap: 6, paddingTop: 7, borderTopWidth: StyleSheet.hairlineWidth },
  featuredFooter: { alignItems: 'center', marginTop: 2, gap: 12, paddingTop: 8 },
  byline: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap', columnGap: 9, rowGap: 2 },
  openArticle: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '42%' },
  openFeatured: { paddingHorizontal: 9, paddingVertical: 7, backgroundColor: cover.accent, borderRadius: 8 },
  empty: { padding: 15, borderRadius: 14, borderWidth: 1 },
  sources: { paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  sourceLinks: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 20 },
});
