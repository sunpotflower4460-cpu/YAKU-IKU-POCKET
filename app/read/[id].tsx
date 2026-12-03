import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FieldBookBar } from '../../src/components/FieldBookBar';
import { FieldBookComparison } from '../../src/components/FieldBookComparison';
import { FieldBookFigure } from '../../src/components/FieldBookFigure';
import { FieldBookPager } from '../../src/components/FieldBookPager';
import { FieldBookReadingMenu } from '../../src/components/FieldBookReadingMenu';
import { GuideBookmark } from '../../src/components/GuideBookmark';
import { GuideLink } from '../../src/components/GuideLink';
import { GuideReadingTeaser } from '../../src/components/GuideReadingTeaser';
import { useReadingPosition } from '../../src/components/useReadingPosition';
import {
  findReadingSection, readingTextSectionId, READER_HEALTH, READER_INGREDIENTS, READER_METHOD, READER_PHOTO,
  READER_REFERENCES, READER_START, READER_TIP,
} from '../../src/data/fieldBookSections';
import { FIELD_READINGS, getFieldReading, getReadingChapter, READING_CATEGORY_LABELS, type FieldReading } from '../../src/data/fieldGuide';
import { HEALTH_BASIS_LABELS } from '../../src/data/fieldGuideHealthNotes';
import { OBSERVATION_ENVIRONMENTS } from '../../src/data/observationPlaces';
import { useTheme } from '../../src/theme/ThemeProvider';
import { readingTitleFont } from '../../src/theme/reading';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';

export function generateStaticParams() {
  return FIELD_READINGS.map(({ id }) => ({ id }));
}

const guideHref = { pathname: '/(tabs)/guide', params: { view: 'read', chapter: '' } } as const;
const READER_WIDTH = 866;

export default function ReadingScreen() {
  const { id, section } = useLocalSearchParams<{ id: string; section?: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const article = getFieldReading(id);

  function exitReading() {
    if (router.canGoBack()) router.back();
    else router.replace(guideHref);
  }

  if (!article) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
        <ResponsiveFrame maxWidth={READER_WIDTH} style={[styles.frame, { paddingTop: insets.top + 19 }]}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>読みものが見つかりません</Text>
          <GuideLink href={guideHref} label="読みもの一覧を開く" />
        </ResponsiveFrame>
      </View>
    );
  }

  const initialSectionId = findReadingSection(article, section)?.id ?? READER_START.id;
  return <ReadingArticle key={`${article.id}:${initialSectionId}`} article={article} initialSectionId={initialSectionId} onBack={exitReading} />;
}

function ReadingArticle({ article, initialSectionId, onBack }: {
  article: FieldReading;
  initialSectionId: string;
  onBack: () => void;
}) {
  const { colors, minTapTarget } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useLayoutDimensions();
  const readingChapter = getReadingChapter(article.id);
  const reading = useReadingPosition(article, initialSectionId);
  const health = article.health;

  const observation = article.kind === 'plant' ? article.observation : undefined;
  const environment = OBSERVATION_ENVIRONMENTS.find((item) => item.id === observation?.environment);
  const related = (article.relatedIds ?? []).map(getFieldReading).filter((reading) => reading !== undefined);
  const wide = width >= 680 && fontScale < 1.35;
  const spread = Boolean(observation) && width >= 780 && fontScale < 1.3;
  const imageAspectRatio = width >= 680 ? 1.85 : 1.46;

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <FieldBookBar
        maxWidth={READER_WIDTH}
        onBack={onBack}
        action={(
          <View style={styles.headerActions}>
            <FieldBookReadingMenu sections={reading.sections} activeSectionId={reading.activeSectionId} onSelect={reading.jumpToSection} />
            <GuideBookmark id={article.id} title={article.title} showLabel={wide} />
          </View>
        )}
      />
      <ScrollView
        ref={reading.scrollRef}
        style={styles.screen}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) + 16 }}
        onLayout={reading.onViewportLayout}
        onContentSizeChange={reading.onContentSizeChange}
        onScroll={reading.onScroll}
        scrollEventThrottle={80}
      >
        <ResponsiveFrame maxWidth={READER_WIDTH} style={styles.frame}>
          <View style={styles.intro}>
            <View style={styles.readingMeta}>
              <View style={[styles.eyebrowFrame, { backgroundColor: colors.surfaceSecondary }]}>
                <Text style={[styles.eyebrow, { color: colors.accentPrimary }]}>{READING_CATEGORY_LABELS[article.kind]}</Text>
              </View>
              {readingChapter && (
                <GuideLink
                  href={{ pathname: '/book/[chapter]', params: { chapter: readingChapter.topic } }}
                  label={`${readingChapter.chapter.title} · ${readingChapter.position + 1} / ${readingChapter.chapter.readingIds.length}`}
                  accessibilityLabel={`${readingChapter.chapter.title}の目次`}
                />
              )}
            </View>
            <Text accessibilityRole="header" style={[styles.title, wide && styles.titleWide, { color: colors.textPrimary }]}>{article.title}</Text>
            {article.kind === 'plant' && <Text style={[styles.scientificName, { color: colors.textSecondary }]}>{article.scientificName}</Text>}
            <Text style={[styles.summary, { color: colors.textPrimary, borderStartColor: colors.borderStrong }]}>{article.summary}</Text>
            {article.opening && (
              <View style={styles.opening}>
                {article.opening.map((paragraph) => (
                  <Text key={paragraph} style={[styles.openingText, { color: colors.textSecondary }]}>{paragraph}</Text>
                ))}
              </View>
            )}
            {health && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="健康との関わりへ移動"
                onPress={() => reading.jumpToSection(READER_HEALTH.id)}
                style={({ pressed }) => [styles.healthJump, {
                  minHeight: minTapTarget,
                  backgroundColor: pressed ? colors.surfaceTertiary : colors.surfaceSecondary,
                }]}
              >
                <Text style={[styles.factLabel, { color: colors.accentPrimary }]}>{READER_HEALTH.title}</Text>
                <Ionicons name="arrow-down" size={15} color={colors.accentPrimary} aria-hidden />
              </Pressable>
            )}
          </View>

          {article.note && (
            <View style={[styles.note, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle, borderStartColor: colors.statusCaution }]}>
              <Ionicons name="information-circle-outline" size={20} color={colors.statusCaution} importantForAccessibility="no" />
              <Text style={[styles.noteText, { color: colors.textPrimary }]}>{article.note}</Text>
            </View>
          )}

          <View onLayout={(event) => reading.onSectionLayout(READER_PHOTO, event)}>
            {article.comparison
              ? <FieldBookComparison comparison={article.comparison} />
              : <FieldBookFigure photo={article.photo} aspectRatio={imageAspectRatio} />}
          </View>

          <View style={[styles.openSpread, spread && styles.openSpreadWide]} onLayout={reading.onBodyLayout}>
            <View style={[styles.prose, spread && styles.proseAlongside]}>
              {article.kind === 'recipe' ? (
                <>
                  <View
                    style={[styles.ingredients, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}
                    onLayout={(event) => reading.onSectionLayout(READER_INGREDIENTS.id, event, true)}
                  >
                    <View style={styles.ingredientsTitle}>
                      <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>材料</Text>
                      <Text style={[styles.caption, { color: colors.textSecondary }]}>{article.yield}</Text>
                    </View>
                    {article.ingredients.map((ingredient) => (
                      <Text key={ingredient} style={[styles.body, { color: colors.textPrimary }]}>{ingredient}</Text>
                    ))}
                  </View>
                  <View style={styles.section} onLayout={(event) => reading.onSectionLayout(READER_METHOD.id, event, true)}>
                    <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>作り方</Text>
                    {article.steps.map((step, index) => (
                      <View key={step} style={styles.step}>
                        <Text style={[styles.eyebrow, { color: colors.accentPrimary }]}>{index + 1}.</Text>
                        <Text style={[styles.body, styles.stepText, { color: colors.textPrimary }]}>{step}</Text>
                      </View>
                    ))}
                  </View>
                  {article.tip && (
                    <View
                      style={[styles.recipeTip, { backgroundColor: colors.surfaceSecondary }]}
                      onLayout={(event) => reading.onSectionLayout(READER_TIP.id, event, true)}
                    >
                      <Text accessibilityRole="header" style={[styles.eyebrow, { color: colors.accentPrimary }]}>ひと工夫</Text>
                      <Text style={[styles.body, { color: colors.textPrimary }]}>{article.tip}</Text>
                    </View>
                  )}
                </>
              ) : article.sections.map((section) => (
                <View
                  key={section.title}
                  style={styles.section}
                  onLayout={(event) => reading.onSectionLayout(readingTextSectionId(section.title), event, true)}
                >
                  <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>{section.title}</Text>
                  {section.paragraphs.map((paragraph) => (
                    <Text key={paragraph} style={[styles.body, { color: colors.textPrimary }]}>{paragraph}</Text>
                  ))}
                  {section.photo && <FieldBookFigure photo={section.photo} aspectRatio={imageAspectRatio} />}
                </View>
              ))}
            </View>
            {observation && (
              <View style={[styles.observation, spread && styles.observationAside, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
                <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>観察の目安</Text>
                <View style={styles.facts}>
                  {([
                    ['calendar-outline', '見どころの時期', observation.timing],
                    ['location-outline', '育つ環境', observation.habitat],
                    ['eye-outline', '注目するところ', observation.feature],
                  ] as const).map(([icon, label, value]) => (
                    <View key={label} style={[styles.fact, { backgroundColor: colors.surfaceSecondary }]}>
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
                    href={{ pathname: '/(tabs)/guide', params: { view: 'map', environment: environment.id } }}
                    label={`${environment.label}の環境を見る`}
                  />
                )}
              </View>
            )}
          </View>

          {health && (
            <View
              onLayout={(event) => reading.onSectionLayout(READER_HEALTH.id, event)}
              style={[styles.healthPanel, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}
            >
              <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>{READER_HEALTH.title}</Text>
              <Text style={[styles.factLabel, { color: colors.accentPrimary }]}>{HEALTH_BASIS_LABELS[health.basis]}</Text>
              <Text style={[styles.healthHeading, { color: colors.textPrimary }]}>{health.heading}</Text>
              {health.paragraphs.map((paragraph) => (
                <Text key={paragraph} style={[styles.healthCopy, { color: colors.textPrimary }]}>{paragraph}</Text>
              ))}
              {health.caution && (
                <View style={[styles.healthCaution, { borderStartColor: colors.statusCaution, backgroundColor: colors.surfaceSecondary }]}>
                  <Text style={[styles.healthCautionLabel, { color: colors.textPrimary }]}>気をつけたいこと</Text>
                  <Text style={[styles.healthCopy, { color: colors.textPrimary }]}>{health.caution}</Text>
                </View>
              )}
              <View style={[styles.healthSources, { borderTopColor: colors.borderSubtle }]}>
                {health.sources.map((source) => (
                  <GuideLink key={source.url} href={source.url} label={source.label} external />
                ))}
              </View>
            </View>
          )}

          {readingChapter && (
            <View style={styles.prose}>
              <FieldBookPager topic={readingChapter.topic} position={readingChapter.position} />
            </View>
          )}

          <View
            style={[styles.prose, styles.sources, { borderTopColor: colors.borderSubtle }]}
            onLayout={(event) => reading.onSectionLayout(READER_REFERENCES, event)}
          >
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>
              {article.kind === 'recipe' ? '食材と衛生の参考資料' : '参考資料'}
            </Text>
            {article.sources.map((source) => (
              <GuideLink key={source.url} href={source.url} label={source.label} external />
            ))}
          </View>

          {related.length > 0 && (
            <View style={[styles.prose, styles.section]}>
              <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>あわせて読む</Text>
              {related.map((reading) => <GuideReadingTeaser key={reading.id} article={reading} />)}
            </View>
          )}

          {article.kind === 'tip' && article.next === 'camera' && <GuideLink href="/(tabs)/scan" label="カメラで観察する" />}
          {article.kind === 'tip' && article.next === 'map' && (
            <GuideLink href={{ pathname: '/(tabs)/guide', params: { view: 'map' } }} label="環境マップを開く" />
          )}
        </ResponsiveFrame>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  frame: { paddingHorizontal: 18, paddingTop: 24, gap: 25 },
  intro: { width: '100%', maxWidth: 610, alignSelf: 'center', gap: 9 },
  readingMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  eyebrowFrame: { alignSelf: 'flex-start', borderRadius: 7, paddingHorizontal: 9, paddingVertical: 4 },
  eyebrow: { fontSize: 13, lineHeight: 19, fontWeight: '800' },
  title: { fontSize: 30, lineHeight: 42, fontWeight: '700', fontFamily: readingTitleFont },
  titleWide: { fontSize: 39, lineHeight: 52 },
  scientificName: { fontSize: 15, lineHeight: 23, fontStyle: 'italic' },
  summary: { marginTop: 3, marginBottom: 3, borderStartWidth: 2, paddingStart: 11, fontSize: 16, lineHeight: 28, fontWeight: '600' },
  opening: { marginTop: 4, gap: 11 },
  openingText: { fontSize: 17, lineHeight: 31, fontFamily: readingTitleFont },
  healthJump: { alignSelf: 'flex-start', maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  caption: { fontSize: 13, lineHeight: 19 },
  note: { width: '100%', maxWidth: 610, alignSelf: 'center', flexDirection: 'row', alignItems: 'flex-start', gap: 9, padding: 12, borderRadius: 12, borderWidth: 1, borderStartWidth: 3 },
  noteText: { flex: 1, fontSize: 14, lineHeight: 21 },
  openSpread: { gap: 26 },
  openSpreadWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 28 },
  prose: { width: '100%', maxWidth: 610, minWidth: 0, alignSelf: 'center', gap: 30 },
  proseAlongside: { flex: 1, width: undefined, alignSelf: 'stretch' },
  section: { gap: 12 },
  heading: { fontSize: 23, lineHeight: 32, fontWeight: '700', fontFamily: readingTitleFont },
  body: { fontSize: 17, lineHeight: 32 },
  healthPanel: { alignSelf: 'center', width: '100%', maxWidth: 610, gap: 9, padding: 16, borderRadius: 16, borderWidth: 1 },
  healthHeading: { fontSize: 18, lineHeight: 27, fontWeight: '700' },
  healthCopy: { fontSize: 16, lineHeight: 28 },
  healthCaution: { gap: 4, padding: 10, borderRadius: 7, borderStartWidth: 2 },
  healthCautionLabel: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  healthSources: { marginTop: 3, paddingTop: 4, borderTopWidth: 1 },
  ingredients: { gap: 8, padding: 15, borderWidth: 1, borderRadius: 16 },
  observation: { width: '100%', maxWidth: 610, alignSelf: 'center', gap: 10, padding: 14, borderWidth: 1, borderRadius: 16 },
  observationAside: { width: 218, alignSelf: 'flex-start' },
  facts: { gap: 10 },
  fact: { minWidth: 0, gap: 4, borderRadius: 10, padding: 10 },
  factTitle: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  factLabel: { fontSize: 13, lineHeight: 19, fontWeight: '800' },
  recipeTip: { padding: 14, borderRadius: 13, gap: 4 },
  ingredientsTitle: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 9 },
  step: { flexDirection: 'row', alignItems: 'baseline', gap: 9 },
  stepText: { flex: 1 },
  sources: { paddingTop: 17, borderTopWidth: 1, gap: 3 },
});
