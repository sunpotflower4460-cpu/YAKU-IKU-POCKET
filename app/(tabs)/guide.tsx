import { Ionicons } from '@expo/vector-icons';
import { Link, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { FieldBookContents } from '../../src/components/FieldBookContents';
import { GuideBookmark } from '../../src/components/GuideBookmark';
import { GuideFilter } from '../../src/components/GuideFilter';
import { GuideLink } from '../../src/components/GuideLink';
import { HabitatMap } from '../../src/components/HabitatMap';
import { PlantNews } from '../../src/components/PlantNews';
import { findReadingSection, READER_START, type ReaderSection } from '../../src/data/fieldBookSections';
import {
  FIELD_READING_TOPIC_IDS, FIELD_READING_TOPICS, getFieldReading, isReadingTopic, READING_CATEGORY_LABELS, searchFieldReadings,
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
import { CONTROL_TEXT_SCALE, HEADING_TEXT_SCALE } from '../../src/theme/textScale';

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

export default function GuideScreen() {
  const router = useRouter();
  const { view: requestedView, chapter } = useLocalSearchParams<{ view?: string; chapter?: string }>();
  const clientReady = useClientReady();
  const view = clientReady && (requestedView === 'map' || requestedView === 'news') ? requestedView : 'read';
  const { colors, minTapTarget } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const columns = width < 360 || fontScale >= 1.35 ? 1 : width >= 920 ? 3 : 2;
  const [currentSeason, setCurrentSeason] = useState<Season>();
  const [category, setCategory] = useState<ReadingCategory>('all');
  const topic = clientReady && isReadingTopic(chapter) ? chapter : undefined;
  const [season, setSeason] = useState<Season>();
  const [query, setQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const bookmarkedIds = useGameStore((state) => state.bookmarkedReadingIds);
  const lastOpenedReadingId = useGameStore((state) => state.lastOpenedReadingId);
  const lastOpenedSectionId = useGameStore((state) => state.lastOpenedSectionId);
  const lastOpened = lastOpenedReadingId ? getFieldReading(lastOpenedReadingId) : undefined;
  const resumeSection = lastOpened && lastOpenedSectionId !== READER_START.id
    ? findReadingSection(lastOpened, lastOpenedSectionId)
    : undefined;
  const emptyBookmarks = bookmarkedOnly && bookmarkedIds.length === 0;
  const searching = query.trim().length > 0;
  const resultColumns = searching && width < 500 ? 1 : columns;
  const compactResults = searching && resultColumns === 1 && width >= 360 && fontScale < 1.35;
  const browsing = !bookmarkedOnly && category === 'all' && !searching;
  const feature = browsing && !topic ? getFieldReading(seasonalFeatures[currentSeason ?? '秋']) : undefined;
  const shelfLabel = bookmarkedOnly ? 'しおりの読みもの' : topic ? `${FIELD_READING_TOPICS[topic].title}の索引` : '読みもの索引';
  const matches = useMemo(() => searchFieldReadings(
    query,
    category,
    bookmarkedOnly ? bookmarkedIds : undefined,
    category === 'plant' ? season : undefined,
    topic,
  ), [query, category, bookmarkedOnly, bookmarkedIds, season, topic]);
  const readings = matches.slice(0, visibleCount);
  const columnBasis = resultColumns === 3 ? '32%' : resultColumns === 2 ? '47%' : '100%';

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
    router.setParams({ chapter: value === topic ? '' : value ?? '' });
    setVisibleCount(PAGE_SIZE);
  }

  function resetSearchFilters() {
    setQuery('');
    setCategory('all');
    router.setParams({ chapter: '' });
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
            <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.mapLabel, { color: colors.accentPrimary }]}>環境マップ</Text>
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
                <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.switchLabel, { color: ink }]}>{item.label}</Text>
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
                <View style={styles.shelfToolbar}>
                  <View style={[styles.search, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderStrong }]}>
                    <Ionicons name="search-outline" size={19} color={colors.textSecondary} aria-hidden importantForAccessibility="no" />
                    <TextInput
                      value={query}
                      onChangeText={changeQuery}
                      placeholder="植物名・本文から探す"
                      placeholderTextColor={colors.textTertiary}
                      accessibilityLabel="読みものを検索"
                      accessibilityHint="植物名や学名のほか、本文、材料、参考資料の名前から検索できます"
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
                <GuideLink href="/book/food" label="食のブック（味・部位・料理から読む）" />
                {searching && !topic && !bookmarkedOnly && (
                  <GuideLink href={{ pathname: '/book/plants', params: { q: query.trim() } }} label="植物の索引でも探す" />
                )}
                {feature && (
                  <FieldBookContents
                    feature={feature}
                    season={currentSeason ?? '秋'}
                    lastOpened={lastOpened}
                    resumeSection={resumeSection}
                  />
                )}
                <View style={styles.catalogue}>
                  <View style={styles.shelfHeading}>
                    <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.headline, { color: colors.textPrimary }]}>{shelfLabel}</Text>
                    <Text accessibilityLiveRegion="polite" style={[styles.resultCount, { color: colors.textSecondary }]}>
                      {matches.length > readings.length && !searching ? `${readings.length} / ${matches.length}本` : `${matches.length}本`}
                    </Text>
                  </View>
                  <View accessibilityLabel="読みものの分野" style={styles.filters}>
                    {readingCategories.map((item) => (
                      <GuideFilter key={item.id} label={item.label} compact={width < 500} onPress={() => changeCategory(item.id)} selected={category === item.id} />
                    ))}
                  </View>
                  {(!browsing || topic) && (
                    <View style={[styles.seasonFilter, { borderColor: colors.borderSubtle }]}>
                      <Text style={[styles.resultCount, { color: colors.textSecondary }]}>章で絞る</Text>
                      <View style={styles.filters}>
                        <GuideFilter label="全章" compact selected={!topic} onPress={() => changeTopic()} />
                        {FIELD_READING_TOPIC_IDS.map((id) => (
                          <GuideFilter key={id} label={FIELD_READING_TOPICS[id].title} compact selected={topic === id} onPress={() => changeTopic(id)} />
                        ))}
                      </View>
                    </View>
                  )}
                  {category === 'plant' && (
                    <View style={[styles.seasonFilter, { borderColor: colors.borderSubtle }]}>
                      <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.resultCount, { color: colors.textSecondary }]}>見どころの季節</Text>
                      <View style={styles.filters}>
                        <GuideFilter label="すべての季節" onPress={() => changeSeason()} selected={season === undefined} />
                        {SEASON_ORDER.map((value) => (
                          <GuideFilter key={value} label={value} onPress={() => changeSeason(value)} selected={season === value} />
                        ))}
                      </View>
                    </View>
                  )}
                </View>
                {matches.length === 0 && (
                  <View style={[styles.empty, { backgroundColor: colors.surfaceSecondary }]}>
                    <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.emptyTitle, { color: colors.textPrimary }]}>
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
                  {readings.map(({ article, section }) => (
                    <View key={article.id} style={{ flexBasis: columnBasis, flexGrow: 1 }}>
                      <ReadingCard article={article} matchingSection={section} compact={compactResults} />
                    </View>
                  ))}
                  {Array.from({ length: (resultColumns - readings.length % resultColumns) % resultColumns }, (_, index) => (
                    <View key={index} style={{ flexBasis: columnBasis, flexGrow: 1 }} />
                  ))}
                </View>
                {matches.length > visibleCount && (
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

function ReadingCard({ article, matchingSection, compact }: {
  article: FieldReading;
  matchingSection?: ReaderSection;
  compact: boolean;
}) {
  const { colors } = useTheme();
  const seasons = article.kind === 'plant' && article.observation?.seasons.join('・');
  const category = seasons ? `${READING_CATEGORY_LABELS.plant} · ${seasons}` : READING_CATEGORY_LABELS[article.kind];

  return (
    <View style={styles.cardFill}>
      <Link
        href={{
          pathname: '/read/[id]',
          params: matchingSection ? { id: article.id, section: matchingSection.id } : { id: article.id },
        }}
        asChild
      >
        <TouchableOpacity
          accessibilityRole="link"
          accessibilityLabel={matchingSection ? `${article.title}、該当箇所、${matchingSection.title}` : article.title}
          activeOpacity={0.76}
          style={StyleSheet.flatten([
            styles.card,
            { borderColor: colors.borderSubtle, backgroundColor: colors.surfacePrimary },
            compact && styles.compactCard,
          ])}
        >
          <View
            style={[styles.photoFrame, compact && styles.compactPhoto, { backgroundColor: colors.surfaceTertiary }]}
            aria-hidden
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Image source={article.photo.source} resizeMode={article.photo.resizeMode ?? 'cover'} style={styles.photo} />
          </View>
          <View style={[styles.cardBody, compact && styles.compactBody]}>
            <Text style={[styles.category, { color: colors.accentPrimary }]}>{category}</Text>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={[styles.cardTitle, { color: colors.textPrimary }]}>{article.title}</Text>
            <Text style={[styles.cardSummary, { color: colors.textSecondary }]}>{article.summary}</Text>
            {matchingSection && (
              <View style={[styles.searchMatch, { borderColor: colors.borderSubtle }]}>
                <Text style={[styles.category, { color: colors.accentPrimary }]}>該当箇所</Text>
                <View style={styles.matchLink}>
                  <Text style={[styles.matchTitle, { color: colors.textPrimary }]}>{matchingSection.title}</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.accentPrimary} aria-hidden />
                </View>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Link>
      <GuideBookmark id={article.id} title={article.title} style={compact ? styles.compactBookmark : styles.cardBookmark} />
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
  card: { flex: 1, borderWidth: 1, borderRadius: 17, overflow: 'hidden' },
  cardFill: { flex: 1 },
  cardBookmark: { position: 'absolute', top: 9, right: 9, borderRadius: 22 },
  compactCard: { flexDirection: 'row' },
  compactBookmark: { position: 'absolute', top: 9, left: 9, borderRadius: 22 },
  photoFrame: { width: '100%', aspectRatio: 1.48 },
  compactPhoto: { width: '31%', aspectRatio: undefined },
  photo: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  cardBody: { padding: 12, gap: 5 },
  compactBody: { flex: 1, minWidth: 0 },
  category: { fontSize: 13, lineHeight: 18, fontWeight: '800' },
  cardTitle: { fontSize: 16, lineHeight: 23, fontWeight: '800' },
  cardSummary: { fontSize: 13, lineHeight: 20 },
  searchMatch: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 4, paddingTop: 7, gap: 3 },
  matchLink: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  matchTitle: { flex: 1, minWidth: 0, fontSize: 13, lineHeight: 20, fontWeight: '700' },
  more: { alignSelf: 'center', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 8 },
  pressed: { opacity: 0.76 },
});
