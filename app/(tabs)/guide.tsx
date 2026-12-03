import { Ionicons } from '@expo/vector-icons';
import { Link, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GuideBookmark } from '../../src/components/GuideBookmark';
import { GuideFilter } from '../../src/components/GuideFilter';
import { HabitatMap } from '../../src/components/HabitatMap';
import { PlantNews } from '../../src/components/PlantNews';
import {
  FIELD_READINGS, FIELD_READING_TOPICS, filterFieldReadings, getFieldReading, READING_CATEGORY_LABELS,
  type FieldReading, type ReadingCategory, type ReadingTopic,
} from '../../src/data/fieldGuide';
import { useGameStore } from '../../src/store/useGameStore';
import { useTheme } from '../../src/theme/ThemeProvider';
import { READING_MAX_WIDTH } from '../../src/theme/layout';
import { readingTitleFont } from '../../src/theme/reading';
import { PageMasthead } from '../../src/ui/PageMasthead';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';
import { getCurrentSeason, SEASON_ORDER, type Season } from '../../src/utils/season';
import { useClientReady } from '../../src/utils/useClientReady';

const readingCategories = [
  { id: 'all', label: 'すべて' },
  { id: 'plant', label: READING_CATEGORY_LABELS.plant },
  { id: 'recipe', label: READING_CATEGORY_LABELS.recipe },
  { id: 'culture', label: READING_CATEGORY_LABELS.culture },
  { id: 'tip', label: READING_CATEGORY_LABELS.tip },
] as const;

const views = [
  { id: 'read', label: 'ブック', icon: 'book-outline' },
  { id: 'news', label: 'ニュース', icon: 'newspaper-outline' },
] as const;

const seasonalFeatures: Record<Season, string> = {
  春: 'japanese-violet',
  夏: 'lotus',
  秋: 'yuzu',
  冬: 'camellia',
};
const PAGE_SIZE = 12;
const cover = { background: '#1B392C', title: '#FAF6E8', text: '#DFE9D9', accent: '#EEDBA2' };
const readingTopics = Object.keys(FIELD_READING_TOPICS) as ReadingTopic[];

export default function GuideScreen() {
  const router = useRouter();
  const { view: requestedView } = useLocalSearchParams<{ view?: string }>();
  const clientReady = useClientReady();
  const view = clientReady && (requestedView === 'map' || requestedView === 'news') ? requestedView : 'read';
  const { colors, minTapTarget } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const columns = width < 360 || fontScale >= 1.35 ? 1 : width >= 920 ? 3 : 2;
  const [currentSeason, setCurrentSeason] = useState<Season>();
  const [category, setCategory] = useState<ReadingCategory>('all');
  const [topic, setTopic] = useState<ReadingTopic>();
  const [season, setSeason] = useState<Season>();
  const [query, setQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const bookmarkedIds = useGameStore((state) => state.bookmarkedReadingIds);
  const emptyBookmarks = bookmarkedOnly && bookmarkedIds.length === 0;
  const browsing = !bookmarkedOnly && category === 'all' && query.trim().length === 0;
  const feature = browsing && !topic ? getFieldReading(seasonalFeatures[currentSeason ?? '秋']) : undefined;
  const shelfLabel = bookmarkedOnly ? 'しおりの読みもの' : topic ? FIELD_READING_TOPICS[topic].title : '読みもの一覧';
  const matches = filterFieldReadings(
    query,
    category,
    bookmarkedOnly ? bookmarkedIds : undefined,
    category === 'plant' ? season : undefined,
    topic,
  );
  const shelf = feature ? matches.filter(({ id }) => id !== feature.id) : matches;
  const readings = shelf.slice(0, visibleCount);
  const columnBasis = columns === 3 ? '32%' : columns === 2 ? '47%' : '100%';

  useFocusEffect(useCallback(() => {
    setCurrentSeason(getCurrentSeason());
  }, []));

  function changeQuery(value: string) {
    setQuery(value);
    setVisibleCount(PAGE_SIZE);
  }

  function changeCategory(value: ReadingCategory) {
    setCategory(value);
    setVisibleCount(PAGE_SIZE);
  }

  function changeSeason(value?: Season) {
    setSeason(value);
    setVisibleCount(PAGE_SIZE);
  }

  function changeTopic(value?: ReadingTopic) {
    setTopic((current) => current === value ? undefined : value);
    setVisibleCount(PAGE_SIZE);
  }

  function resetSearchFilters() {
    setQuery('');
    setCategory('all');
    setTopic(undefined);
    setSeason(undefined);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <PageMasthead
        title={view === 'map' ? '環境マップ' : '読む'}
        icon={view === 'map' ? 'map-outline' : 'book-outline'}
        maxWidth={READING_MAX_WIDTH}
        action={view === 'read' && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.setParams({ view: 'map' })}
            style={({ pressed }) => [
              styles.mapButton,
              { minHeight: minTapTarget, backgroundColor: colors.surfaceSecondary },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="map-outline" size={17} color={colors.accentPrimary} aria-hidden />
            <Text style={[styles.mapLabel, { color: colors.accentPrimary }]}>環境マップ</Text>
          </Pressable>
        )}
      />
      <ResponsiveFrame maxWidth={READING_MAX_WIDTH} style={styles.switchFrame}>
        <View accessibilityRole="tablist" accessibilityLabel="読む内容" style={[styles.switch, { backgroundColor: colors.surfaceSecondary }]}>
          {views.map((item) => {
            const selected = item.id === (view === 'map' ? 'read' : view);
            const ink = selected ? colors.accentPrimary : colors.textSecondary;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="tab"
                accessibilityLabel={item.label}
                accessibilityState={{ selected }}
                aria-selected={selected}
                onPress={() => router.setParams({ view: item.id })}
                style={({ pressed }) => [
                  styles.switchButton,
                  { borderColor: selected ? colors.borderStrong : 'transparent' },
                  selected && { backgroundColor: colors.canvasElevated },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name={item.icon} size={17} color={ink} importantForAccessibility="no" />
                <Text style={[styles.switchLabel, { color: ink }]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </ResponsiveFrame>

      {view === 'news' ? <PlantNews /> : (
        <ScrollView key={view} style={styles.screen} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <ResponsiveFrame maxWidth={READING_MAX_WIDTH} style={styles.frame}>
            {view === 'map' ? <HabitatMap /> : (
              <>
                <View style={styles.catalogue}>
                  <View style={styles.shelfToolbar}>
                    <View style={[styles.search, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderStrong }]}>
                      <Ionicons name="search-outline" size={19} color={colors.textSecondary} aria-hidden importantForAccessibility="no" />
                      <TextInput
                        value={query}
                        onChangeText={changeQuery}
                        placeholder="植物名や料理で検索"
                        placeholderTextColor={colors.textTertiary}
                        accessibilityLabel="読みものを検索"
                        accessibilityHint="植物名、学名、料理や観察のことばで検索"
                        autoCorrect={false}
                        autoCapitalize="none"
                        returnKeyType="search"
                        style={[styles.searchInput, { color: colors.textPrimary }]}
                      />
                      {query.length > 0 && (
                        <Pressable accessibilityRole="button" accessibilityLabel="検索をクリア" onPress={() => changeQuery('')} style={styles.searchClear}>
                          <Ionicons name="close-circle-outline" size={19} color={colors.textSecondary} aria-hidden importantForAccessibility="no" />
                        </Pressable>
                      )}
                    </View>
                    <GuideFilter label="しおり" icon={bookmarkedOnly ? 'bookmark' : 'bookmark-outline'} selected={bookmarkedOnly} onPress={() => {
                      setBookmarkedOnly((current) => !current);
                      setVisibleCount(PAGE_SIZE);
                    }} />
                  </View>
                  <View accessibilityLabel="読みものの分野" style={styles.filters}>
                    {readingCategories.map((item) => (
                      <GuideFilter key={item.id} label={item.label} compact={width < 500} onPress={() => changeCategory(item.id)} selected={category === item.id} />
                    ))}
                  </View>
                  {category === 'plant' && (
                    <View style={[styles.seasonFilter, { borderColor: colors.borderSubtle }]}>
                      <Text accessibilityRole="header" style={[styles.resultCount, { color: colors.textSecondary }]}>見どころの季節</Text>
                      <View style={styles.filters}>
                        <GuideFilter label="すべての季節" onPress={() => changeSeason()} selected={season === undefined} />
                        {SEASON_ORDER.map((value) => (
                          <GuideFilter key={value} label={value} onPress={() => changeSeason(value)} selected={season === value} />
                        ))}
                      </View>
                    </View>
                  )}
                </View>
                {(browsing || topic) && (
                  <ReadingTopics selected={topic} columns={fontScale >= 1.35 ? 1 : width >= 760 ? 4 : 2} onSelect={changeTopic} />
                )}
                {feature && (
                  <ReadingCard article={feature} featureLabel={currentSeason ? `${currentSeason}の特集` : '季節の特集'} horizontal={width >= 365 && fontScale < 1.35} />
                )}
                <View style={styles.shelfHeading}>
                  <Text accessibilityRole="header" style={[styles.headline, { color: colors.textPrimary }]}>{shelfLabel}</Text>
                  <Text accessibilityLiveRegion="polite" style={[styles.resultCount, { color: colors.textSecondary }]}>
                    {browsing && !topic ? `全${FIELD_READINGS.length}本` : `${matches.length}件`}
                  </Text>
                </View>
                {matches.length === 0 && (
                  <View style={[styles.empty, { backgroundColor: colors.surfaceSecondary }]}>
                    <Text accessibilityRole="header" style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                      {emptyBookmarks ? 'しおりはまだありません' : '条件に合う読みものがありません'}
                    </Text>
                    {emptyBookmarks ? (
                      <Text style={[styles.body, { color: colors.textSecondary }]}>記事のしおりボタンを押すと、ここから開けます。</Text>
                    ) : (
                      <GuideFilter label="検索条件をリセット" selected={false} onPress={resetSearchFilters} />
                    )}
                  </View>
                )}
                <View style={styles.readings}>
                  {readings.map((article) => (
                    <View key={article.id} style={{ flexBasis: columnBasis, flexGrow: 1 }}>
                      <ReadingCard article={article} />
                    </View>
                  ))}
                  {Array.from({ length: (columns - readings.length % columns) % columns }, (_, index) => (
                    <View key={index} style={{ flexBasis: columnBasis, flexGrow: 1 }} />
                  ))}
                </View>
                {shelf.length > visibleCount && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setVisibleCount((count) => count + PAGE_SIZE)}
                    style={({ pressed }) => [styles.more, { borderColor: colors.borderStrong, backgroundColor: colors.surfacePrimary }, pressed && styles.pressed]}
                  >
                    <Text style={[styles.category, { color: colors.accentPrimary }]}>さらに読みものを表示</Text>
                    <Ionicons name="chevron-down" size={17} color={colors.accentPrimary} aria-hidden />
                  </Pressable>
                )}
              </>
            )}
          </ResponsiveFrame>
        </ScrollView>
      )}
    </View>
  );
}

function ReadingTopics({ selected, columns, onSelect }: {
  selected?: ReadingTopic;
  columns: 1 | 2 | 4;
  onSelect: (topic?: ReadingTopic) => void;
}) {
  const { colors } = useTheme();
  const basis = columns === 4 ? '23%' : columns === 2 ? '47%' : '100%';

  return (
    <View style={styles.topicShelf}>
      <View style={styles.topicHeadingRow}>
        <Text accessibilityRole="header" style={[styles.topicHeading, { color: colors.textPrimary }]}>テーマで読む</Text>
        {selected && <GuideFilter label="テーマを解除" icon="close" compact selected={false} onPress={() => onSelect()} />}
      </View>
      <View style={styles.topicGrid}>
        {readingTopics.map((id) => {
          const { title, readingIds } = FIELD_READING_TOPICS[id];
          const coverPhoto = getFieldReading(readingIds[0])?.photo;
          const active = id === selected;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={active ? `${title}、選択中、${readingIds.length}本` : `${title}、${readingIds.length}本`}
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(id)}
              style={({ pressed }) => [
                styles.topicCard,
                {
                  flexBasis: basis,
                  borderColor: active ? colors.accentPrimary : colors.borderSubtle,
                  backgroundColor: active ? colors.surfaceSecondary : colors.surfacePrimary,
                },
                pressed && styles.pressed,
              ]}
            >
              {coverPhoto && (
                <Image source={coverPhoto.source} style={styles.topicPhoto} resizeMode="cover" aria-hidden accessible={false} />
              )}
              <View style={styles.topicCopy}>
                <Text style={[styles.topicTitle, { color: colors.textPrimary }]}>{title}</Text>
                <Text style={[styles.topicCount, { color: colors.textSecondary }]}>{readingIds.length}本</Text>
              </View>
              {active && <Ionicons name="checkmark" size={15} color={colors.accentPrimary} aria-hidden />}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ReadingCard({ article, featureLabel, horizontal = false }: { article: FieldReading; featureLabel?: string; horizontal?: boolean }) {
  const { colors } = useTheme();
  const featured = Boolean(featureLabel);
  const category = article.kind === 'plant'
    ? `${READING_CATEGORY_LABELS.plant} · ${article.observation.seasons.join('・')}`
    : READING_CATEGORY_LABELS[article.kind];

  return (
    <View style={!featured && styles.cardFill}>
      <Link href={{ pathname: '/read/[id]', params: { id: article.id } }} asChild>
        <TouchableOpacity
          accessibilityRole="link"
          accessibilityLabel={article.title}
          activeOpacity={0.76}
          style={StyleSheet.flatten([
            styles.card,
            { borderColor: colors.borderSubtle, backgroundColor: featured ? cover.background : colors.surfacePrimary },
            !featured && styles.cardFill,
            featured && styles.cover,
            horizontal && styles.coverHorizontal,
          ])}
        >
          <View
            style={[styles.photoFrame, { backgroundColor: featured ? cover.background : colors.surfaceTertiary }, featured && styles.photoFeatured, horizontal && styles.photoHorizontal]}
            aria-hidden
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Image source={article.photo.source} resizeMode={article.photo.resizeMode ?? 'cover'} style={styles.photo} />
          </View>
          <View style={[styles.cardBody, featured && styles.featureBody, horizontal && styles.featureBodyHorizontal]}>
            <View style={styles.categoryRow}>
              {featured && <Ionicons name="leaf-outline" size={16} color={cover.accent} aria-hidden />}
              <Text style={[styles.category, { color: featured ? cover.accent : colors.accentPrimary }]}>{featureLabel ?? category}</Text>
            </View>
            <Text style={[styles.cardTitle, { color: featured ? cover.title : colors.textPrimary }, featured && styles.featureTitle]}>{article.title}</Text>
            <Text style={[styles.cardSummary, { color: featured ? cover.text : colors.textSecondary }]}>{article.summary}</Text>
            {featured && (
              <View style={styles.readAction}>
                <Text style={[styles.category, { color: cover.title }]}>記事を読む</Text>
                <Ionicons name="arrow-forward" size={17} color={cover.title} aria-hidden importantForAccessibility="no" />
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Link>
      <GuideBookmark id={article.id} title={article.title} style={styles.cardBookmark} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  mapButton: { maxWidth: '60%', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  mapLabel: { fontSize: 13, lineHeight: 18, fontWeight: '700', flexShrink: 1 },
  switchFrame: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 5 },
  switch: { width: '100%', maxWidth: 424, flexDirection: 'row', padding: 3, borderRadius: 14, gap: 3 },
  switchButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, borderRadius: 11, borderWidth: 1, paddingHorizontal: 7, paddingVertical: 5 },
  switchLabel: { flexShrink: 1, fontWeight: '800', fontSize: 14, lineHeight: 21, textAlign: 'center' },
  scrollContent: { paddingBottom: 32 },
  frame: { paddingHorizontal: 16, paddingTop: 12, gap: 16 },
  catalogue: { gap: 10 },
  topicShelf: { gap: 8 },
  topicHeadingRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  topicHeading: { fontSize: 20, lineHeight: 28, fontWeight: '700', fontFamily: readingTitleFont },
  topicGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  topicCard: { minWidth: 0, minHeight: 60, flexGrow: 1, padding: 7, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 13 },
  topicPhoto: { width: 44, height: 44, borderRadius: 8 },
  topicCopy: { flex: 1, minWidth: 0, gap: 2 },
  topicTitle: { fontSize: 14, lineHeight: 20, fontWeight: '800' },
  topicCount: { fontSize: 12, lineHeight: 16 },
  shelfHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 12 },
  headline: { fontSize: 23, lineHeight: 33, fontWeight: '700', fontFamily: readingTitleFont },
  body: { fontSize: 15, lineHeight: 23 },
  shelfToolbar: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: 580 },
  search: { flex: 1, minWidth: 0, minHeight: 46, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderRadius: 13 },
  searchInput: { flex: 1, minWidth: 0, minHeight: 44, paddingVertical: 8, paddingRight: 8, fontSize: 15 },
  searchClear: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  resultCount: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  seasonFilter: { gap: 8, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 },
  empty: { gap: 8, padding: 16, borderRadius: 15, alignItems: 'flex-start' },
  emptyTitle: { fontSize: 17, lineHeight: 23, fontWeight: '800' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  readings: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { borderWidth: 1, borderRadius: 17, overflow: 'hidden' },
  cardFill: { flex: 1 },
  cover: { borderRadius: 24, borderWidth: 0 },
  coverHorizontal: { flexDirection: 'row-reverse', minHeight: 220 },
  cardBookmark: { position: 'absolute', top: 9, right: 9, borderRadius: 22 },
  photoFrame: { width: '100%', aspectRatio: 1.48 },
  photo: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  photoFeatured: { aspectRatio: 2 },
  photoHorizontal: { width: '44%', aspectRatio: undefined },
  cardBody: { padding: 12, gap: 5 },
  featureBody: { padding: 18, gap: 8 },
  featureBodyHorizontal: { flex: 1, minWidth: 0, justifyContent: 'center', alignSelf: 'stretch' },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  category: { fontSize: 13, lineHeight: 18, fontWeight: '800' },
  cardTitle: { fontSize: 16, lineHeight: 23, fontWeight: '800' },
  featureTitle: { fontSize: 27, lineHeight: 36, fontWeight: '700', fontFamily: readingTitleFont },
  cardSummary: { fontSize: 13, lineHeight: 20 },
  readAction: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 3 },
  more: { alignSelf: 'center', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 8 },
  pressed: { opacity: 0.76 },
});
