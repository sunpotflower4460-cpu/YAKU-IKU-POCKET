import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useRef } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FieldBookBar } from '../../src/components/FieldBookBar';
import { FieldBookComparison } from '../../src/components/FieldBookComparison';
import { GuideLink } from '../../src/components/GuideLink';
import { FIELD_READING_TOPIC_IDS, FIELD_READING_TOPICS, getFieldReading, isReadingTopic } from '../../src/data/fieldGuide';
import { readingTitleFont } from '../../src/theme/reading';
import { useTheme } from '../../src/theme/ThemeProvider';
import { ResponsiveFrame } from '../../src/ui/ResponsiveFrame';
import { useLayoutDimensions } from '../../src/ui/useLayoutDimensions';

const BOOK_WIDTH = 866;
const contentsHref = { pathname: '/(tabs)/guide', params: { view: 'read', chapter: '' } } as const;

export function generateStaticParams() {
  return FIELD_READING_TOPIC_IDS.map((chapter) => ({ chapter }));
}

export default function BookChapterScreen() {
  const { chapter } = useLocalSearchParams<{ chapter: string }>();
  const router = useRouter();
  const { colors, minTapTarget } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { width, fontScale } = useLayoutDimensions();
  const scroll = useRef<ScrollView>(null);
  const frameTop = useRef(0);
  const sectionsTop = useRef(0);
  const sectionTops = useRef(new Map<string, number>());
  const sectionHeadings = useRef(new Map<string, View>());
  const wide = width >= 720 && fontScale < 1.3;
  const topicId = isReadingTopic(chapter) ? chapter : undefined;
  const topic = topicId ? FIELD_READING_TOPICS[topicId] : undefined;
  const comparisonReading = topic && getFieldReading(topic.comparisonReadingId);

  function exitChapter() {
    if (router.canGoBack()) router.back();
    else router.replace(contentsHref);
  }

  function openSection(title: string) {
    const key = `${topicId}:${title}`;
    const top = sectionTops.current.get(key);
    if (top === undefined) return;
    scroll.current?.scrollTo({ y: Math.max(0, frameTop.current + sectionsTop.current + top - 14), animated: false });
    if (Platform.OS === 'web') sectionHeadings.current.get(key)?.focus();
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <FieldBookBar
        maxWidth={BOOK_WIDTH}
        onBack={exitChapter}
        action={<GuideLink href={contentsHref} label="全体の目次" accessibilityLabel="フィールドブックの目次" />}
      />
      <ScrollView ref={scroll} key={topicId} style={styles.screen} contentContainerStyle={{ paddingBottom: Math.max(bottom, 24) + 16 }}>
        <ResponsiveFrame maxWidth={BOOK_WIDTH} style={styles.frame} onLayout={(event) => { frameTop.current = event.nativeEvent.layout.y; }}>
          {topicId && topic ? (
            <>
              <ChapterOpening id={topicId} wide={wide} />
              <View style={styles.sectionIndex}>
                <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>この章の目次</Text>
                <View style={styles.sectionJumps}>
                  {topic.sections.map(({ title, readingIds }) => (
                    <Pressable
                      key={title}
                      accessibilityRole="button"
                      accessibilityLabel={`${title}へ移動、${readingIds.length}本`}
                      onPress={() => openSection(title)}
                      style={({ pressed }) => [
                        styles.sectionJump,
                        {
                          minHeight: minTapTarget,
                          backgroundColor: pressed ? colors.surfaceSecondary : colors.surfacePrimary,
                          borderColor: colors.borderSubtle,
                        },
                      ]}
                    >
                      <Text style={[styles.jumpTitle, { color: colors.textPrimary }]}>{title}</Text>
                      <Text style={[styles.jumpCount, { color: colors.textSecondary }]}>{readingIds.length}本</Text>
                      <Ionicons name="arrow-down" size={15} color={colors.accentPrimary} aria-hidden />
                    </Pressable>
                  ))}
                </View>
              </View>
              {comparisonReading?.comparison && (
                <FieldBookComparison
                  comparison={comparisonReading.comparison}
                  action={(
                    <GuideLink
                      href={{ pathname: '/read/[id]', params: { id: comparisonReading.id } }}
                      label="本文を読む"
                      accessibilityLabel={`図版から読む、${comparisonReading.title}`}
                    />
                  )}
                />
              )}
              <View
                style={[styles.sections, wide && styles.sectionsWide]}
                onLayout={(event) => { sectionsTop.current = event.nativeEvent.layout.y; }}
              >
                {topic.sections.map(({ title, readingIds }) => (
                  <View
                    key={title}
                    style={[styles.section, wide && styles.column]}
                    onLayout={(event) => { sectionTops.current.set(`${topicId}:${title}`, event.nativeEvent.layout.y); }}
                  >
                    <View
                      tabIndex={-1}
                      ref={(heading) => {
                        const key = `${topicId}:${title}`;
                        if (heading) sectionHeadings.current.set(key, heading);
                        else sectionHeadings.current.delete(key);
                      }}
                    >
                      <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>{title}</Text>
                    </View>
                    <View style={[styles.readings, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
                      {readingIds.map((id, index) => {
                        const article = getFieldReading(id);
                        return article && (
                          <Link key={id} href={{ pathname: '/read/[id]', params: { id } }} asChild>
                            <TouchableOpacity
                              accessibilityRole="link"
                              accessibilityLabel={article.title}
                              accessibilityHint={article.summary}
                              activeOpacity={0.76}
                              style={StyleSheet.flatten([
                                styles.reading,
                                index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSubtle },
                              ])}
                            >
                              <Text style={[styles.position, { color: colors.textSecondary }]}>
                                {String(topic.readingIds.indexOf(id) + 1).padStart(2, '0')}
                              </Text>
                              <View style={styles.readingCopy}>
                                <Text style={[styles.readingTitle, { color: colors.textPrimary }]}>{article.title}</Text>
                                <Text numberOfLines={2} style={[styles.readingSummary, { color: colors.textSecondary }]}>{article.summary}</Text>
                              </View>
                              <Ionicons name="chevron-forward" size={15} color={colors.accentPrimary} aria-hidden />
                            </TouchableOpacity>
                          </Link>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.textPrimary }]}>章が見つかりません</Text>
          )}
          <GuideLink href={contentsHref} label="目次に戻る" />
        </ResponsiveFrame>
      </ScrollView>
    </View>
  );
}

function ChapterOpening({ id, wide }: { id: keyof typeof FIELD_READING_TOPICS; wide: boolean }) {
  const { colors } = useTheme();
  const chapter = FIELD_READING_TOPICS[id];
  const firstId = chapter.sections[0].readingIds[0];
  const photo = getFieldReading(chapter.coverReadingId ?? firstId)?.photo;

  return (
    <View style={[styles.opening, wide && styles.openingWide, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
      {photo && (
        <View style={[styles.photoFrame, wide && styles.photoFrameWide, { backgroundColor: colors.surfaceTertiary }]}>
          <Image source={photo.source} resizeMode="cover" style={styles.photo} aria-hidden accessible={false} />
        </View>
      )}
      <View style={[styles.openingCopy, wide && styles.openingCopyWide]}>
        <Text style={[styles.meta, { color: colors.accentPrimary }]}>第{FIELD_READING_TOPIC_IDS.indexOf(id) + 1}章 · {chapter.readingIds.length}本</Text>
        <Text accessibilityRole="header" style={[styles.title, wide && styles.titleWide, { color: colors.textPrimary }]}>{chapter.title}</Text>
        {chapter.opening.map((paragraph) => (
          <Text key={paragraph} style={[styles.paragraph, { color: colors.textSecondary }]}>{paragraph}</Text>
        ))}
        <View style={[styles.actions, { borderColor: colors.borderSubtle }]}>
          <GuideLink href={{ pathname: '/read/[id]', params: { id: firstId } }} label="最初から読む" />
          <GuideLink href={{ pathname: '/(tabs)/guide', params: { view: 'read', chapter: id } }} label="この章の索引" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  frame: { paddingHorizontal: 18, paddingTop: 18, gap: 26 },
  opening: { overflow: 'hidden', borderRadius: 20, borderWidth: 1 },
  openingWide: { flexDirection: 'row-reverse', minHeight: 280 },
  photoFrame: { aspectRatio: 2.15, overflow: 'hidden' },
  photoFrameWide: { width: '43%', aspectRatio: undefined, alignSelf: 'stretch' },
  photo: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  openingCopy: { flex: 1, minWidth: 0, gap: 9, padding: 17 },
  openingCopyWide: { padding: 24, justifyContent: 'center' },
  meta: { fontSize: 13, lineHeight: 19, fontWeight: '700' },
  title: { fontSize: 28, lineHeight: 38, fontWeight: '700', fontFamily: readingTitleFont },
  titleWide: { fontSize: 35, lineHeight: 45 },
  paragraph: { fontSize: 15, lineHeight: 25, fontFamily: readingTitleFont },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, marginTop: 4, borderTopWidth: StyleSheet.hairlineWidth },
  sectionIndex: { gap: 9 },
  sectionJumps: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sectionJump: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 11, paddingVertical: 7, borderWidth: 1, borderRadius: 10 },
  jumpTitle: { minWidth: 0, flexShrink: 1, fontSize: 14, lineHeight: 21, fontWeight: '700' },
  jumpCount: { fontSize: 12, lineHeight: 18, fontVariant: ['tabular-nums'] },
  sections: { gap: 23 },
  sectionsWide: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', columnGap: 19 },
  section: { minWidth: 0, gap: 10 },
  sectionTitle: { fontSize: 22, lineHeight: 31, fontWeight: '700', fontFamily: readingTitleFont },
  readings: { borderWidth: 1, borderRadius: 15, overflow: 'hidden' },
  reading: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, minHeight: 50, paddingHorizontal: 12, paddingVertical: 10 },
  position: { minWidth: 22, fontSize: 12, lineHeight: 18, fontVariant: ['tabular-nums'] },
  readingCopy: { flex: 1, minWidth: 0, gap: 3 },
  readingTitle: { fontSize: 16, lineHeight: 23, fontWeight: '700' },
  readingSummary: { fontSize: 13, lineHeight: 20 },
  column: { flexBasis: '47%', flexGrow: 1 },
});
