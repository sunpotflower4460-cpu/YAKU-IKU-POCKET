import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GuideBookmark } from '../../src/components/GuideBookmark';
import { GuideFilter } from '../../src/components/GuideFilter';
import { HabitatMap } from '../../src/components/HabitatMap';
import { FIELD_READINGS, filterFieldReadings, READING_CATEGORY_LABELS, type FieldReading, type ReadingCategory } from '../../src/data/fieldGuide';
import { useGameStore } from '../../src/store/useGameStore';
import { useTheme } from '../../src/theme/ThemeProvider';
import { PageMasthead } from '../../src/ui/PageMasthead';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';
import { SEASON_ORDER, type Season } from '../../src/utils/season';
import { useClientReady } from '../../src/utils/useClientReady';

const readingCategories = [
  { id: 'all', label: 'すべて' },
  { id: 'plant', label: READING_CATEGORY_LABELS.plant },
  { id: 'recipe', label: READING_CATEGORY_LABELS.recipe },
  { id: 'culture', label: READING_CATEGORY_LABELS.culture },
  { id: 'tip', label: READING_CATEGORY_LABELS.tip },
] as const;

const views = [
  { id: 'read', label: '読みもの', icon: 'book-outline' },
  { id: 'map', label: '環境マップ', icon: 'map-outline' },
] as const;

export default function GuideScreen() {
  const router = useRouter();
  const { view: requestedView } = useLocalSearchParams<{ view?: string }>();
  const clientReady = useClientReady();
  const view = clientReady && requestedView === 'map' ? 'map' : 'read';
  const { colors } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const columns = width < 360 || fontScale >= 1.35 ? 1 : width >= 920 ? 3 : 2;
  const [category, setCategory] = useState<ReadingCategory>('all');
  const [season, setSeason] = useState<Season>();
  const [query, setQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const bookmarkedIds = useGameStore((state) => state.bookmarkedReadingIds);
  const emptyBookmarks = bookmarkedOnly && bookmarkedIds.length === 0;
  const filtered = bookmarkedOnly || category !== 'all' || query.trim().length > 0;
  const matches = filterFieldReadings(
    query,
    category,
    bookmarkedOnly ? bookmarkedIds : undefined,
    category === 'plant' ? season : undefined,
  );
  const featured = !filtered || matches.length === 1 ? matches[0] : undefined;
  const readings = featured ? matches.slice(1) : matches;
  const columnBasis = columns === 3 ? '32%' : columns === 2 ? '47%' : '100%';

  function resetSearchFilters() {
    setQuery('');
    setCategory('all');
    setSeason(undefined);
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <PageMasthead
        title="フィールドブック"
        icon="book-outline"
        action={(
          <Link href="/(tabs)/scan" asChild>
            <TouchableOpacity
              accessibilityRole="link"
              accessibilityLabel="カメラで観察"
              activeOpacity={0.76}
              style={StyleSheet.flatten([styles.camera, { backgroundColor: colors.surfaceSecondary }])}
            >
              <Ionicons name="camera-outline" size={22} color={colors.accentPrimary} />
            </TouchableOpacity>
          </Link>
        )}
      />
      <ResponsiveFrame style={styles.switchFrame}>
        <View accessibilityRole="tablist" accessibilityLabel="フィールドブックの表示" style={[styles.switch, { backgroundColor: colors.surfaceSecondary }]}>
          {views.map((item) => {
            const selected = item.id === view;
            const ink = selected ? colors.textOnAccent : colors.textPrimary;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="tab"
                accessibilityLabel={item.label}
                accessibilityState={{ selected }}
                onPress={() => router.setParams({ view: item.id })}
                style={({ pressed }) => [
                  styles.switchButton,
                  selected && { backgroundColor: colors.accentPrimary },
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

      <ScrollView key={view} style={styles.screen} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <ResponsiveFrame style={styles.frame}>
          {view === 'map' ? <HabitatMap /> : (
            <>
              <View style={styles.intro}>
                <Text accessibilityRole="header" style={[styles.headline, { color: colors.textPrimary }]}>野草と薬草を読む</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                  全{FIELD_READINGS.length}本。植物の観察から、食卓や暮らしの話まで。
                </Text>
              </View>
              <View style={styles.shelfToolbar}>
                <View style={[styles.search, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderStrong }]}>
                  <Ionicons name="search-outline" size={19} color={colors.textSecondary} aria-hidden importantForAccessibility="no" />
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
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
                    <Pressable accessibilityRole="button" accessibilityLabel="検索をクリア" onPress={() => setQuery('')} style={styles.searchClear}>
                      <Ionicons name="close-circle-outline" size={19} color={colors.textSecondary} aria-hidden importantForAccessibility="no" />
                    </Pressable>
                  )}
                </View>
                <GuideFilter label="しおり" icon={bookmarkedOnly ? 'bookmark' : 'bookmark-outline'} selected={bookmarkedOnly} onPress={() => setBookmarkedOnly((current) => !current)} />
              </View>
              <View style={styles.filters}>
                {readingCategories.map((item) => (
                  <GuideFilter key={item.id} label={item.label} onPress={() => setCategory(item.id)} selected={category === item.id} />
                ))}
              </View>
              {category === 'plant' && (
                <View style={styles.seasonFilter}>
                  <Text accessibilityRole="header" style={[styles.resultCount, { color: colors.textSecondary }]}>見どころの季節</Text>
                  <View style={styles.filters}>
                    <GuideFilter label="すべての季節" onPress={() => setSeason(undefined)} selected={season === undefined} />
                    {SEASON_ORDER.map((value) => (
                      <GuideFilter key={value} label={value} onPress={() => setSeason(value)} selected={season === value} />
                    ))}
                  </View>
                </View>
              )}
              {filtered && (
                <Text accessibilityLiveRegion="polite" style={[styles.resultCount, { color: colors.textSecondary }]}>
                  {bookmarkedOnly ? 'しおりの読みもの' : '読みもの'}　{matches.length}件
                </Text>
              )}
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
              {featured && <ReadingCard article={featured} featured wide={width >= 720 && fontScale < 1.35} />}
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
            </>
          )}
        </ResponsiveFrame>
      </ScrollView>
    </View>
  );
}

function ReadingCard({ article, featured = false, wide = false }: { article: FieldReading; featured?: boolean; wide?: boolean }) {
  const { colors } = useTheme();

  return (
    <View style={!featured && styles.cardFill}>
      <Link href={{ pathname: '/read/[id]', params: { id: article.id } }} asChild>
        <TouchableOpacity
          accessibilityRole="link"
          accessibilityLabel={article.title}
          activeOpacity={0.76}
          style={StyleSheet.flatten([
            styles.card,
            { borderColor: colors.borderSubtle, backgroundColor: colors.surfacePrimary },
            !featured && styles.cardFill,
            wide && styles.cardWide,
          ])}
        >
          <View
            style={[styles.photoFrame, { backgroundColor: colors.surfaceTertiary }, featured && styles.photoFeatured, wide && styles.photoWide]}
            aria-hidden
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Image source={article.photo.source} resizeMode="cover" style={styles.photo} />
          </View>
          <View style={[styles.cardBody, featured && styles.featureBody, wide && styles.featureBodyWide]}>
            <Text style={[styles.category, { color: colors.accentPrimary }]}>{READING_CATEGORY_LABELS[article.kind]}</Text>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }, featured && styles.featureTitle]}>{article.title}</Text>
            <Text style={[styles.cardSummary, { color: colors.textSecondary }]}>{article.summary}</Text>
            {featured && (
              <View style={styles.readAction}>
                <Text style={[styles.category, { color: colors.accentPrimary }]}>記事を読む</Text>
                <Ionicons name="arrow-forward" size={16} color={colors.accentPrimary} aria-hidden importantForAccessibility="no" />
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Link>
      <GuideBookmark id={article.id} title={article.title} style={[styles.cardBookmark, wide && styles.wideBookmark]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  camera: { minHeight: 44, minWidth: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  switchFrame: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 5 },
  switch: { width: '100%', maxWidth: 424, flexDirection: 'row', padding: 4, borderRadius: 15, gap: 4 },
  switchButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 45, borderRadius: 11, paddingHorizontal: 7, paddingVertical: 5 },
  switchLabel: { flexShrink: 1, fontWeight: '800', fontSize: 14, lineHeight: 21, textAlign: 'center' },
  scrollContent: { paddingBottom: 32 },
  frame: { paddingHorizontal: 16, paddingTop: 17, gap: 15 },
  intro: { gap: 5 },
  headline: { fontSize: 32, lineHeight: 42, fontWeight: '800' },
  body: { fontSize: 15, lineHeight: 23 },
  shelfToolbar: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: 580 },
  search: { flex: 1, minWidth: 0, minHeight: 46, paddingLeft: 12, flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderRadius: 13 },
  searchInput: { flex: 1, minWidth: 0, minHeight: 44, paddingVertical: 8, paddingRight: 8, fontSize: 15 },
  searchClear: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  resultCount: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  seasonFilter: { gap: 6 },
  empty: { gap: 8, padding: 16, borderRadius: 15, alignItems: 'flex-start' },
  emptyTitle: { fontSize: 17, lineHeight: 23, fontWeight: '800' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  readings: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { borderWidth: 1, borderRadius: 17, overflow: 'hidden' },
  cardFill: { flex: 1 },
  cardWide: { flexDirection: 'row', minHeight: 235 },
  cardBookmark: { position: 'absolute', top: 9, right: 9 },
  wideBookmark: { right: undefined, left: 12, top: 12 },
  photoFrame: { width: '100%', aspectRatio: 1.48 },
  photo: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  photoFeatured: { aspectRatio: 1.88 },
  photoWide: { width: '53%', minHeight: 235, aspectRatio: undefined },
  cardBody: { padding: 12, gap: 4 },
  featureBody: { paddingHorizontal: 16, paddingVertical: 14, gap: 5 },
  featureBodyWide: { flex: 1, justifyContent: 'center', padding: 25, gap: 8 },
  category: { fontSize: 13, lineHeight: 18, fontWeight: '800' },
  cardTitle: { fontSize: 16, lineHeight: 23, fontWeight: '800' },
  featureTitle: { fontSize: 25, lineHeight: 34 },
  cardSummary: { fontSize: 13, lineHeight: 20 },
  readAction: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 },
  pressed: { opacity: 0.76 },
});
