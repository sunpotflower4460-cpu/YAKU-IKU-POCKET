import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { ReaderSection } from '../data/fieldBookSections';
import {
  FIELD_BOOK_MAIN_TOPICS, FIELD_BOOK_MORE_TOPICS, FIELD_READINGS, FIELD_READING_TOPIC_IDS,
  FIELD_READING_TOPICS, getFieldReading, getReadingChapter, type FieldReading,
} from '../data/fieldGuide';
import { FIELD_GUIDE_FEATURES } from '../data/fieldGuideFeatures';
import { readingTitleFont } from '../theme/reading';
import { useTheme } from '../theme/ThemeProvider';
import { useLayoutDimensions } from '../ui/useLayoutDimensions';
import type { Season } from '../utils/season';

const cover = { canvas: '#203D30', text: '#FFF9EA', muted: '#E4ECDF', accent: '#F2DEAA' };

export function FieldBookContents({ feature, season, lastOpened, resumeSection }: {
  feature: FieldReading;
  season: Season;
  lastOpened?: FieldReading;
  resumeSection?: ReaderSection;
}) {
  const { colors } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const wide = width >= 760 && fontScale < 1.3;
  const tiles = fontScale < 1.35;
  const tileBasis = wide ? '31%' : tiles ? '46%' : '100%';
  const features = [feature, ...FIELD_GUIDE_FEATURES.filter(({ id }) => id !== feature.id)];

  return (
    <>
      <View style={[styles.cover, wide && styles.coverWide]}>
        <View style={[styles.coverCopy, wide && styles.coverCopyWide]}>
          <Text style={styles.coverMeta}>{FIELD_READING_TOPIC_IDS.length}章 · 全{FIELD_READINGS.length}本</Text>
          <Text accessibilityRole="header" style={[styles.coverTitle, wide && styles.coverTitleWide]}>フィールドブック</Text>
          <Text style={styles.coverSummary}>
            足元の葉から、台所に広がる香りまで。写真を見比べながら、植物と食材のことを知る一冊です。
          </Text>
        </View>
        {tiles && (
          <View style={[styles.coverPhoto, wide && styles.coverPhotoWide]}>
            <Image source={feature.photo.source} resizeMode="cover" style={styles.photo} aria-hidden accessible={false} />
          </View>
        )}
      </View>

      <Link href="/book/plants" asChild>
        <TouchableOpacity
          accessibilityRole="link"
          accessibilityLabel="植物を名前から探す"
          activeOpacity={0.76}
          style={StyleSheet.flatten([styles.indexLink, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }])}
        >
          <Ionicons name="search-outline" size={19} color={colors.accentPrimary} aria-hidden />
          <Text style={[styles.indexLabel, { color: colors.textPrimary }]}>植物を名前から探す</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.accentPrimary} aria-hidden />
        </TouchableOpacity>
      </Link>

      <View style={styles.contents}>
        <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>テーマから読む</Text>
        <View style={styles.chapters}>
          {FIELD_BOOK_MAIN_TOPICS.map(({ topic, label, focus }) => {
            const chapter = FIELD_READING_TOPICS[topic];
            const article = getFieldReading(chapter.coverReadingId ?? chapter.readingIds[0]);
            return (
              <Link key={topic} href={{ pathname: '/book/[chapter]', params: { chapter: topic } }} asChild>
                <TouchableOpacity
                  accessibilityRole="link"
                  accessibilityLabel={label}
                  accessibilityHint={`${focus}、${chapter.readingIds.length}本`}
                  activeOpacity={0.76}
                  style={StyleSheet.flatten([
                    styles.chapter,
                    { flexBasis: tileBasis, backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle },
                  ])}
                >
                  {article && (
                    <View style={[styles.chapterPhoto, { backgroundColor: colors.surfaceTertiary }]}>
                      <Image source={article.photo.source} resizeMode="cover" style={styles.photo} aria-hidden accessible={false} />
                    </View>
                  )}
                  <View style={styles.chapterCopy}>
                    <View style={styles.chapterLabel}>
                      <Text style={[styles.chapterTitle, { color: colors.textPrimary }]}>{label}</Text>
                      <Ionicons name="chevron-forward" size={16} color={colors.accentPrimary} aria-hidden />
                    </View>
                    <Text style={[styles.chapterSummary, { color: colors.textSecondary }]}>{focus}</Text>
                    <Text style={[styles.chapterMeta, { color: colors.accentPrimary }]}>{chapter.readingIds.length}本</Text>
                  </View>
                </TouchableOpacity>
              </Link>
            );
          })}
        </View>
      </View>

      {lastOpened && (
        <Link
          href={{ pathname: '/read/[id]', params: resumeSection ? { id: lastOpened.id, section: resumeSection.id } : { id: lastOpened.id } }}
          asChild
        >
          <TouchableOpacity
            accessibilityRole="link"
            accessibilityLabel={`続きから読む、${lastOpened.title}`}
            accessibilityHint={resumeSection?.title}
            activeOpacity={0.76}
            style={StyleSheet.flatten([
              styles.resume,
              { backgroundColor: colors.surfaceSecondary, borderColor: colors.borderSubtle },
            ])}
          >
            <Image source={lastOpened.photo.source} resizeMode="cover" style={styles.resumePhoto} aria-hidden accessible={false} />
            <View style={styles.resumeCopy}>
              <Text style={[styles.chapterMeta, { color: colors.accentPrimary }]}>続きから読む</Text>
              <Text style={[styles.moreTitle, { color: colors.textPrimary }]}>{lastOpened.title}</Text>
              {resumeSection && <Text style={[styles.chapterSummary, { color: colors.textSecondary }]}>{resumeSection.title}</Text>}
            </View>
            <Ionicons name="arrow-forward" size={18} color={colors.accentPrimary} aria-hidden />
          </TouchableOpacity>
        </Link>
      )}

      <View style={styles.contents}>
        <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>あわせて学ぶ</Text>
        <View style={styles.chapters}>
          {FIELD_BOOK_MORE_TOPICS.map((topic) => {
            const chapter = FIELD_READING_TOPICS[topic];
            return (
              <Link key={topic} href={{ pathname: '/book/[chapter]', params: { chapter: topic } }} asChild>
                <TouchableOpacity
                  accessibilityRole="link"
                  accessibilityLabel={chapter.title}
                  accessibilityHint={chapter.summary}
                  activeOpacity={0.76}
                  style={StyleSheet.flatten([
                    styles.moreChapter,
                    { flexBasis: wide ? '47%' : '100%', backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle },
                  ])}
                >
                  <View style={styles.resumeCopy}>
                    <Text style={[styles.moreTitle, { color: colors.textPrimary }]}>{chapter.title}</Text>
                    <Text style={[styles.chapterSummary, { color: colors.textSecondary }]}>{chapter.summary}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.accentPrimary} aria-hidden />
                </TouchableOpacity>
              </Link>
            );
          })}
        </View>
      </View>

      <View style={styles.contents}>
        <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>特集</Text>
        <View style={[styles.featuredList, wide && styles.featuredListWide]}>
          {features.map((article) => (
            <Link key={article.id} href={{ pathname: '/read/[id]', params: { id: article.id } }} asChild>
              <TouchableOpacity
                accessibilityRole="link"
                accessibilityLabel={article.id === feature.id ? `${season}の特集、${article.title}` : `特集、${article.title}`}
                activeOpacity={0.76}
                style={StyleSheet.flatten([
                  styles.featuredCard,
                  wide && styles.featuredCardWide,
                  { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle },
                ])}
              >
                <View style={[styles.featuredPhoto, wide && styles.featuredPhotoWide, { backgroundColor: colors.surfaceTertiary }]}>
                  <Image source={article.photo.source} resizeMode="cover" style={styles.photo} aria-hidden accessible={false} />
                </View>
                <View style={styles.featuredCopy}>
                  <Text style={[styles.chapterMeta, { color: colors.accentPrimary }]}>
                    {article.id === feature.id ? `${season}の一編` : getReadingChapter(article.id)?.chapter.title}
                  </Text>
                  <View style={styles.chapterLabel}>
                    <Text style={[styles.featuredTitle, { color: colors.textPrimary }]}>{article.title}</Text>
                    <Ionicons name="chevron-forward" size={15} color={colors.accentPrimary} aria-hidden />
                  </View>
                  {wide && <Text style={[styles.chapterSummary, { color: colors.textSecondary }]}>{article.summary}</Text>}
                </View>
              </TouchableOpacity>
            </Link>
          ))}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  cover: { flexDirection: 'row', minHeight: 136, borderRadius: 20, overflow: 'hidden', backgroundColor: cover.canvas },
  coverWide: { minHeight: 185 },
  coverPhoto: { width: '31%', minWidth: 66, alignSelf: 'stretch' },
  coverPhotoWide: { width: '40%' },
  photo: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  coverCopy: { flex: 1, minWidth: 0, gap: 4, justifyContent: 'center', padding: 15 },
  coverCopyWide: { padding: 24, gap: 7 },
  coverMeta: { color: cover.accent, fontSize: 12, lineHeight: 18, fontWeight: '700' },
  coverTitle: { color: cover.text, fontSize: 25, lineHeight: 35, fontWeight: '700', fontFamily: readingTitleFont },
  coverTitleWide: { fontSize: 38, lineHeight: 48 },
  coverSummary: { color: cover.muted, fontSize: 13, lineHeight: 21 },
  indexLink: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderRadius: 12 },
  indexLabel: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 21, fontWeight: '800' },
  contents: { gap: 10 },
  heading: { fontSize: 24, lineHeight: 34, fontWeight: '700', fontFamily: readingTitleFont },
  chapters: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, alignItems: 'stretch' },
  chapter: { flexGrow: 1, minWidth: 0, borderRadius: 15, borderWidth: 1, overflow: 'hidden' },
  chapterPhoto: { aspectRatio: 2.7, overflow: 'hidden' },
  chapterCopy: { flex: 1, paddingHorizontal: 10, paddingVertical: 8, gap: 3 },
  chapterLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  chapterTitle: { flexShrink: 1, minWidth: 0, fontSize: 19, lineHeight: 25, fontWeight: '700', fontFamily: readingTitleFont },
  chapterMeta: { fontSize: 12, lineHeight: 16, fontWeight: '700' },
  chapterSummary: { fontSize: 13, lineHeight: 18 },
  moreChapter: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0, minHeight: 58, padding: 10, borderWidth: 1, borderRadius: 12 },
  moreTitle: { fontSize: 15, lineHeight: 22, fontWeight: '700' },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 66, padding: 9, borderWidth: 1, borderRadius: 14 },
  resumeCopy: { flex: 1, minWidth: 0, gap: 3 },
  resumePhoto: { width: 49, height: 49, borderRadius: 8 },
  featuredList: { gap: 8 },
  featuredListWide: { flexDirection: 'row', alignItems: 'stretch', gap: 10 },
  featuredCard: { minWidth: 0, minHeight: 78, flexDirection: 'row', borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  featuredCardWide: { flex: 1, flexDirection: 'column' },
  featuredPhoto: { width: 92, overflow: 'hidden' },
  featuredPhotoWide: { width: '100%', aspectRatio: 2.4 },
  featuredCopy: { flex: 1, minWidth: 0, gap: 4, justifyContent: 'center', padding: 10 },
  featuredTitle: { flex: 1, minWidth: 0, fontFamily: readingTitleFont, fontSize: 16, lineHeight: 23, fontWeight: '700' },
});
