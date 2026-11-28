import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GuideFilter } from '../../src/components/GuideFilter';
import { HabitatMap } from '../../src/components/HabitatMap';
import { FIELD_READINGS, READING_CATEGORY_LABELS, type FieldReading } from '../../src/data/fieldGuide';
import { useTheme } from '../../src/theme/ThemeProvider';
import { PageMasthead } from '../../src/ui/PageMasthead';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';
import { useClientReady } from '../../src/utils/useClientReady';

const readingCategories = [
  { id: 'all', label: 'すべて' },
  { id: 'plant', label: READING_CATEGORY_LABELS.plant },
  { id: 'recipe', label: READING_CATEGORY_LABELS.recipe },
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
  const [category, setCategory] = useState<(typeof readingCategories)[number]['id']>('all');
  const featured = category === 'all' ? FIELD_READINGS[0] : undefined;
  const readings = FIELD_READINGS.filter((article) =>
    article !== featured && (category === 'all' || article.kind === category),
  );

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

      <ScrollView key={view} style={styles.screen} contentContainerStyle={styles.scrollContent}>
        <ResponsiveFrame style={styles.frame}>
          {view === 'map' ? <HabitatMap /> : (
            <>
              <View style={styles.intro}>
                <Text accessibilityRole="header" style={[styles.headline, { color: colors.textPrimary }]}>野草と薬草を読む</Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                  植物の写真、観察の知恵、市販食材の料理。
                </Text>
              </View>
              <View style={styles.filters}>
                {readingCategories.map((item) => (
                  <GuideFilter key={item.id} label={item.label} onPress={() => setCategory(item.id)} selected={category === item.id} />
                ))}
              </View>
              {featured && <ReadingCard article={featured} featured wide={width >= 720 && fontScale < 1.35} />}
              <View style={styles.readings}>
                {readings.map((article) => (
                  <View key={article.id} style={{ flexBasis: columns === 3 ? '32%' : columns === 2 ? '47%' : '100%', flexGrow: 1 }}>
                    <ReadingCard article={article} />
                  </View>
                ))}
                {Array.from({ length: (columns - readings.length % columns) % columns }, (_, index) => (
                  <View key={index} style={{ flexBasis: columns === 3 ? '32%' : '47%', flexGrow: 1 }} />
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
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  readings: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { borderWidth: 1, borderRadius: 17, overflow: 'hidden' },
  cardFill: { flex: 1 },
  cardWide: { flexDirection: 'row', minHeight: 235 },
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
