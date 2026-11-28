import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GuideBookmark } from '../../src/components/GuideBookmark';
import { GuideLink } from '../../src/components/GuideLink';
import { GuideReadingTeaser } from '../../src/components/GuideReadingTeaser';
import { FIELD_READINGS, getFieldReading, READING_CATEGORY_LABELS, type GuidePhoto } from '../../src/data/fieldGuide';
import { OBSERVATION_ENVIRONMENTS } from '../../src/data/observationPlaces';
import { useTheme } from '../../src/theme/ThemeProvider';
import { READING_MAX_WIDTH } from '../../src/theme/layout';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';

export function generateStaticParams() {
  return FIELD_READINGS.map(({ id }) => ({ id }));
}

const guideHref = { pathname: '/(tabs)/guide', params: { view: 'read' } } as const;

export default function ReadingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const article = getFieldReading(id);

  function exitReading() {
    if (router.canGoBack()) router.back();
    else router.replace(guideHref);
  }

  if (!article) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <ResponsiveFrame maxWidth={READING_MAX_WIDTH} style={styles.frame}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>読みものが見つかりません</Text>
          <GuideLink href={guideHref} label="読みもの一覧を開く" />
        </ResponsiveFrame>
      </View>
    );
  }

  const observation = article.kind === 'plant' ? article.observation : undefined;
  const environment = OBSERVATION_ENVIRONMENTS.find((item) => item.id === observation?.environment);
  const related = (article.relatedIds ?? []).map(getFieldReading).filter((reading) => reading !== undefined);
  const wideFacts = width >= 720 && fontScale < 1.35;
  const imageAspectRatio = width >= 720 ? 2.25 : 1.46;

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.canvas }]} contentContainerStyle={styles.scrollContent}>
      <ResponsiveFrame maxWidth={READING_MAX_WIDTH} style={styles.frame}>
        <View style={styles.intro}>
          <View style={styles.articleTools}>
            <Text style={[styles.eyebrow, { color: colors.accentPrimary }]}>{READING_CATEGORY_LABELS[article.kind]}</Text>
            <GuideBookmark id={article.id} title={article.title} showLabel />
          </View>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>{article.title}</Text>
          {article.kind === 'plant' && <Text style={[styles.scientificName, { color: colors.textSecondary }]}>{article.scientificName}</Text>}
          <Text style={[styles.summary, { color: colors.textSecondary }]}>{article.summary}</Text>
          {environment && (
            <GuideLink
              href={{ pathname: '/(tabs)/guide', params: { view: 'map', environment: environment.id } }}
              label={`${environment.label}の環境を見る`}
            />
          )}
        </View>

        {article.note && (
          <View style={[styles.note, { backgroundColor: colors.surfaceSecondary }]}>
            <Ionicons name="information-circle-outline" size={22} color={colors.accentPrimary} importantForAccessibility="no" />
            <Text style={[styles.noteText, { color: colors.textPrimary }]}>{article.note}</Text>
          </View>
        )}

        <ReadingFigure photo={article.photo} aspectRatio={imageAspectRatio} />

        {observation && (
          <View style={[styles.observation, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>観察の目安</Text>
            <View style={[styles.facts, wideFacts && styles.factsWide]}>
              {[
                ['見どころの時期', observation.timing],
                ['育つ環境', observation.habitat],
                ['注目するところ', observation.feature],
              ].map(([label, value]) => (
                <View key={label} style={[styles.fact, wideFacts && styles.factWide]}>
                  <Text style={[styles.factLabel, { color: colors.accentPrimary }]}>{label}</Text>
                  <Text style={[styles.noteText, { color: colors.textPrimary }]}>{value}</Text>
                </View>
              ))}
            </View>
            <Text style={[styles.caption, { color: colors.textSecondary }]}>時期は地域やその年の気候によって前後します。</Text>
          </View>
        )}

        {article.kind === 'recipe' ? (
          <>
            <View style={[styles.ingredients, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
              <View style={styles.ingredientsTitle}>
                <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>材料</Text>
                <Text style={[styles.caption, { color: colors.textSecondary }]}>{article.yield}</Text>
              </View>
              {article.ingredients.map((ingredient) => (
                <Text key={ingredient} style={[styles.body, { color: colors.textPrimary }]}>{ingredient}</Text>
              ))}
            </View>
            <View style={styles.section}>
              <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>作り方</Text>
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
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>{section.title}</Text>
            {section.paragraphs.map((paragraph) => (
              <Text key={paragraph} style={[styles.body, { color: colors.textPrimary }]}>{paragraph}</Text>
            ))}
            {section.photo && <ReadingFigure photo={section.photo} aspectRatio={imageAspectRatio} />}
          </View>
        ))}

        <View style={[styles.sources, { borderTopColor: colors.borderSubtle }]}>
          <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>
            {article.kind === 'recipe' ? '食材と衛生の参考資料' : '参考資料'}
          </Text>
          {article.sources.map((source) => (
            <GuideLink key={source.url} href={source.url} label={source.label} external />
          ))}
        </View>

        {related.length > 0 && (
          <View style={styles.section}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>あわせて読む</Text>
            {related.map((reading) => <GuideReadingTeaser key={reading.id} article={reading} />)}
          </View>
        )}

        {article.kind === 'tip' && article.next === 'camera' && <GuideLink href="/(tabs)/scan" label="カメラで観察する" />}
        {article.kind === 'tip' && article.next === 'map' && (
          <GuideLink href={{ pathname: '/(tabs)/guide', params: { view: 'map' } }} label="環境マップを開く" />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="前の画面に戻る"
          style={({ pressed }) => [styles.returnButton, { backgroundColor: colors.accentPrimary }, pressed && styles.pressed]}
          onPress={exitReading}
        >
          <Ionicons name="arrow-back" size={17} color={colors.textOnAccent} importantForAccessibility="no" />
          <Text style={[styles.linkText, { color: colors.textOnAccent }]}>戻る</Text>
        </Pressable>
      </ResponsiveFrame>
    </ScrollView>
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
      <Text style={[styles.caption, { color: colors.textSecondary }]}>{photo.description}</Text>
      {credit && (
        <View style={styles.credit}>
          <Text style={[styles.caption, { color: colors.textSecondary }]}>{credit.author}（縮小・圧縮）</Text>
          <GuideLink href={credit.original.url} label={credit.original.label} external />
          <GuideLink href={credit.license.url} label={credit.license.label} external />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { paddingBottom: 32 },
  frame: { paddingHorizontal: 18, paddingTop: 22, gap: 20 },
  intro: { gap: 6 },
  articleTools: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  eyebrow: { fontSize: 14, lineHeight: 21, fontWeight: '800' },
  title: { fontSize: 28, lineHeight: 38, fontWeight: '800' },
  scientificName: { fontSize: 15, lineHeight: 23, fontStyle: 'italic' },
  summary: { fontSize: 16, lineHeight: 25 },
  figure: { gap: 5 },
  imageFrame: { borderRadius: 18, overflow: 'hidden' },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  caption: { fontSize: 13, lineHeight: 19 },
  credit: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 14 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, padding: 13, borderRadius: 13 },
  noteText: { flex: 1, fontSize: 14, lineHeight: 21 },
  section: { gap: 9 },
  heading: { fontSize: 19, lineHeight: 27, fontWeight: '800' },
  body: { fontSize: 16, lineHeight: 26 },
  ingredients: { gap: 8, padding: 15, borderWidth: 1, borderRadius: 16 },
  observation: { gap: 11, padding: 15, borderWidth: 1, borderRadius: 16 },
  facts: { gap: 10 },
  factsWide: { flexDirection: 'row', gap: 16 },
  fact: { minWidth: 0, gap: 3 },
  factWide: { flex: 1 },
  factLabel: { fontSize: 13, lineHeight: 19, fontWeight: '800' },
  recipeTip: { padding: 14, borderRadius: 13, gap: 4 },
  ingredientsTitle: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 9 },
  step: { flexDirection: 'row', alignItems: 'baseline', gap: 9 },
  stepText: { flex: 1 },
  sources: { paddingTop: 16, borderTopWidth: 1 },
  linkText: { flexShrink: 1, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  returnButton: { minHeight: 46, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 15, paddingVertical: 7, borderRadius: 12 },
  pressed: { opacity: 0.75 },
});
