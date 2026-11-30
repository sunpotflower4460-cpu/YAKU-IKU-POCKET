import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GuideBookmark } from '../../src/components/GuideBookmark';
import { GuideLink } from '../../src/components/GuideLink';
import { GuideReadingTeaser } from '../../src/components/GuideReadingTeaser';
import { FIELD_READINGS, getFieldReading, READING_CATEGORY_LABELS, type GuidePhoto } from '../../src/data/fieldGuide';
import { OBSERVATION_ENVIRONMENTS } from '../../src/data/observationPlaces';
import { useTheme } from '../../src/theme/ThemeProvider';
import { readingTitleFont } from '../../src/theme/reading';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';
import { CONTROL_TEXT_SCALE, HEADING_TEXT_SCALE } from '../../src/theme/textScale';

export function generateStaticParams() {
  return FIELD_READINGS.map(({ id }) => ({ id }));
}

const guideHref = { pathname: '/(tabs)/guide', params: { view: 'read' } } as const;
const READER_WIDTH = 760;

export default function ReadingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, minTapTarget } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useLayoutDimensions();
  const article = getFieldReading(id);

  function exitReading() {
    if (router.canGoBack()) router.back();
    else router.replace(guideHref);
  }

  if (!article) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <ResponsiveFrame maxWidth={READER_WIDTH} style={[styles.frame, { paddingTop: insets.top + 19 }]}>
          <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>読みものが見つかりません</Text>
          <GuideLink dismissTo href={guideHref} label="読みもの一覧を開く" />
        </ResponsiveFrame>
      </View>
    );
  }

  const observation = article.kind === 'plant' ? article.observation : undefined;
  const environment = OBSERVATION_ENVIRONMENTS.find((item) => item.id === observation?.environment);
  const related = (article.relatedIds ?? []).map(getFieldReading).filter((reading) => reading !== undefined);
  const wide = width >= 680 && fontScale < 1.35;
  const imageAspectRatio = width >= 680 ? 1.85 : 1.46;

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={[styles.readerBar, { paddingTop: insets.top, borderColor: colors.borderSubtle }]}>
        <ResponsiveFrame maxWidth={READER_WIDTH} style={styles.readerBarInner}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="前の画面に戻る"
            style={({ pressed }) => [
              styles.backButton,
              { minHeight: minTapTarget, minWidth: minTapTarget, backgroundColor: colors.surfaceSecondary },
              pressed && styles.pressed,
            ]}
            onPress={exitReading}
          >
            <Ionicons name="arrow-back" size={20} color={colors.accentPrimary} aria-hidden />
          </Pressable>
          <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.barLabel, { color: colors.textPrimary }]}>フィールドブック</Text>
          <GuideBookmark id={article.id} title={article.title} showLabel={wide} />
        </ResponsiveFrame>
      </View>
      <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) + 16 }}>
        <ResponsiveFrame maxWidth={READER_WIDTH} style={styles.frame}>
          <View style={styles.intro}>
            <View style={[styles.eyebrowFrame, { backgroundColor: colors.surfaceSecondary }]}>
              <Text style={[styles.eyebrow, { color: colors.accentPrimary }]}>{READING_CATEGORY_LABELS[article.kind]}</Text>
            </View>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.title, wide && styles.titleWide, { color: colors.textPrimary }]}>{article.title}</Text>
            {article.kind === 'plant' && <Text style={[styles.scientificName, { color: colors.textSecondary }]}>{article.scientificName}</Text>}
            <Text style={[styles.summary, { color: colors.textSecondary }]}>{article.summary}</Text>
          </View>

          {article.note && (
            <View style={[styles.note, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle, borderStartColor: colors.statusCaution }]}>
              <Ionicons name="information-circle-outline" size={20} color={colors.statusCaution} importantForAccessibility="no" />
              <Text style={[styles.noteText, { color: colors.textPrimary }]}>{article.note}</Text>
            </View>
          )}

          <ReadingFigure photo={article.photo} aspectRatio={imageAspectRatio} />

          {observation && (
            <View style={[styles.observation, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
              <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>観察の目安</Text>
              <View style={[styles.facts, wide && styles.factsWide]}>
                {([
                  ['calendar-outline', '見どころの時期', observation.timing],
                  ['location-outline', '育つ環境', observation.habitat],
                  ['eye-outline', '注目するところ', observation.feature],
                ] as const).map(([icon, label, value]) => (
                  <View key={label} style={[styles.fact, wide && styles.factWide, { backgroundColor: colors.surfaceSecondary }]}>
                    <View style={styles.factTitle}>
                      <Ionicons name={icon} size={17} color={colors.accentPrimary} aria-hidden />
                      <Text style={[styles.factLabel, { color: colors.accentPrimary }]}>{label}</Text>
                    </View>
                    <Text style={[styles.noteText, { color: colors.textPrimary }]}>{value}</Text>
                  </View>
                ))}
              </View>
              <Text style={[styles.caption, { color: colors.textSecondary }]}>時期は地域やその年の気候によって前後します。</Text>
              {environment && (
                <GuideLink
                  dismissTo
                  href={{ pathname: '/(tabs)/guide', params: { view: 'map', environment: environment.id } }}
                  label={`${environment.label}の環境を見る`}
                />
              )}
            </View>
          )}

          {article.kind === 'recipe' ? (
            <>
              <View style={[styles.ingredients, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
                <View style={styles.ingredientsTitle}>
                  <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>材料</Text>
                  <Text style={[styles.caption, { color: colors.textSecondary }]}>{article.yield}</Text>
                </View>
                {article.ingredients.map((ingredient) => (
                  <Text key={ingredient} style={[styles.body, { color: colors.textPrimary }]}>{ingredient}</Text>
                ))}
              </View>
              <View style={styles.section}>
                <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>作り方</Text>
                {article.steps.map((step, index) => (
                  <View key={step} style={styles.step}>
                    <Text style={[styles.eyebrow, { color: colors.accentPrimary }]}>{index + 1}.</Text>
                    <Text style={[styles.body, styles.stepText, { color: colors.textPrimary }]}>{step}</Text>
                  </View>
                ))}
              </View>
              {article.tip && (
                <View style={[styles.recipeTip, { backgroundColor: colors.surfaceSecondary }]}>
                  <Text accessibilityRole="header" style={[styles.eyebrow, { color: colors.accentPrimary }]}>ひと工夫</Text>
                  <Text style={[styles.body, { color: colors.textPrimary }]}>{article.tip}</Text>
                </View>
              )}
            </>
          ) : article.sections.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>{section.title}</Text>
              {section.paragraphs.map((paragraph) => (
                <Text key={paragraph} style={[styles.body, { color: colors.textPrimary }]}>{paragraph}</Text>
              ))}
              {section.photo && <ReadingFigure photo={section.photo} aspectRatio={imageAspectRatio} />}
            </View>
          ))}

          <View style={[styles.sources, { borderTopColor: colors.borderSubtle }]}>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>
              {article.kind === 'recipe' ? '食材と衛生の参考資料' : '参考資料'}
            </Text>
            {article.sources.map((source) => (
              <GuideLink key={source.url} href={source.url} label={source.label} external />
            ))}
          </View>

          {related.length > 0 && (
            <View style={styles.section}>
              <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>あわせて読む</Text>
              {related.map((reading) => <GuideReadingTeaser key={reading.id} article={reading} />)}
            </View>
          )}

          {article.kind === 'tip' && article.next === 'camera' && <GuideLink dismissTo href="/(tabs)/scan" label="カメラで観察する" />}
          {article.kind === 'tip' && article.next === 'map' && (
            <GuideLink dismissTo href={{ pathname: '/(tabs)/guide', params: { view: 'map' } }} label="環境マップを開く" />
          )}
        </ResponsiveFrame>
      </ScrollView>
    </View>
  );
}

function ReadingFigure({ photo, aspectRatio }: { photo: GuidePhoto; aspectRatio: number }) {
  const { colors } = useTheme();
  const credit = photo.credit;

  return (
    <View style={styles.figure}>
      <View style={[styles.imageFrame, { aspectRatio, backgroundColor: colors.surfaceTertiary }]}>
        <Image
          source={photo.source}
          accessibilityRole="image"
          accessible
          accessibilityLabel={photo.description}
          resizeMode={photo.resizeMode ?? 'cover'}
          style={styles.image}
        />
      </View>
      <View style={[styles.figureMeta, { borderColor: colors.borderSubtle }]}>
        <Text style={[styles.caption, { color: colors.textPrimary }]}>{photo.description}</Text>
        <Text style={[styles.caption, { color: colors.textSecondary }]}>{credit.author}（縮小・圧縮）</Text>
        <View style={styles.credit}>
          <GuideLink href={credit.original.url} label={credit.original.label} external />
          <GuideLink href={credit.license.url} label={credit.license.label} external />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  readerBar: { borderBottomWidth: StyleSheet.hairlineWidth },
  readerBarInner: { paddingHorizontal: 18, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 10 },
  barLabel: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 22, fontWeight: '800' },
  backButton: { borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  frame: { paddingHorizontal: 18, paddingTop: 20, gap: 20 },
  intro: { gap: 8 },
  eyebrowFrame: { alignSelf: 'flex-start', borderRadius: 7, paddingHorizontal: 9, paddingVertical: 4 },
  eyebrow: { fontSize: 13, lineHeight: 19, fontWeight: '800' },
  title: { fontSize: 30, lineHeight: 42, fontWeight: '700', fontFamily: readingTitleFont },
  titleWide: { fontSize: 39, lineHeight: 52 },
  scientificName: { fontSize: 15, lineHeight: 23, fontStyle: 'italic' },
  summary: { fontSize: 16, lineHeight: 26 },
  figure: { gap: 8 },
  imageFrame: { borderRadius: 17, overflow: 'hidden' },
  image: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  caption: { fontSize: 13, lineHeight: 19 },
  figureMeta: { borderStartWidth: 2, paddingStart: 9, gap: 3 },
  credit: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 14 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, padding: 12, borderRadius: 12, borderWidth: 1, borderStartWidth: 3 },
  noteText: { flex: 1, fontSize: 14, lineHeight: 21 },
  section: { gap: 9 },
  heading: { fontSize: 21, lineHeight: 30, fontWeight: '700', fontFamily: readingTitleFont },
  body: { fontSize: 16, lineHeight: 28 },
  ingredients: { gap: 8, padding: 15, borderWidth: 1, borderRadius: 16 },
  observation: { gap: 11, padding: 15, borderWidth: 1, borderRadius: 16 },
  facts: { gap: 10 },
  factsWide: { flexDirection: 'row', gap: 10 },
  fact: { minWidth: 0, gap: 4, borderRadius: 10, padding: 10 },
  factWide: { flex: 1 },
  factTitle: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  factLabel: { fontSize: 13, lineHeight: 19, fontWeight: '800' },
  recipeTip: { padding: 14, borderRadius: 13, gap: 4 },
  ingredientsTitle: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 9 },
  step: { flexDirection: 'row', alignItems: 'baseline', gap: 9 },
  stepText: { flex: 1 },
  sources: { paddingTop: 16, borderTopWidth: 1 },
  pressed: { opacity: 0.75 },
});
