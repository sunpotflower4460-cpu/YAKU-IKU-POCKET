import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { ReaderSection } from '../data/fieldBookSections';
import {
  FIELD_READINGS, FIELD_READING_TOPIC_IDS, FIELD_READING_TOPICS, getFieldReading, getReadingChapter, type FieldReading,
} from '../data/fieldGuide';
import { FIELD_GUIDE_FEATURES } from '../data/fieldGuideFeatures';
import { readingTitleFont } from '../theme/reading';
import { useTheme } from '../theme/ThemeProvider';
import { useLayoutDimensions } from '../ui/useLayoutDimensions';
import type { Season } from '../utils/season';

const cover = { canvas: '#203D30', text: '#FFF9EA', muted: '#E4ECDF', accent: '#F2DEAA', rule: '#698174' };

export function FieldBookContents({ feature, season, lastOpened, resumeSection }: {
  feature: FieldReading;
  season: Season;
  lastOpened?: FieldReading;
  resumeSection?: ReaderSection;
}) {
  const { colors } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const wide = width >= 760 && fontScale < 1.3;
  const basis = wide ? '31%' : width >= 354 && fontScale < 1.35 ? '47%' : '100%';

  return (
    <>
      <View style={[styles.cover, wide && styles.coverWide]}>
        <View style={[styles.coverPhoto, wide && styles.coverPhotoWide]}>
          <Image source={feature.photo.source} resizeMode="cover" style={styles.photo} aria-hidden accessible={false} />
        </View>
        <View style={[styles.coverCopy, wide && styles.coverCopyWide]}>
          <Text style={styles.coverMeta}>{FIELD_READING_TOPIC_IDS.length}章 · 全{FIELD_READINGS.length}本</Text>
          <Text accessibilityRole="header" style={[styles.coverTitle, wide && styles.coverTitleWide]}>フィールドブック</Text>
          <Text style={styles.coverSummary}>散歩の帰りに名前を調べ、台所でまた開く。草木の姿と暮らしの知恵を、実写でたどる一冊です。</Text>
          <Link href={{ pathname: '/read/[id]', params: { id: feature.id } }} asChild>
            <TouchableOpacity
              accessibilityRole="link"
              accessibilityLabel={`${season}の特集、${feature.title}`}
              activeOpacity={0.76}
              style={styles.featureLink}
            >
              <View style={styles.featureCopy}>
                <Text style={styles.featureLabel}>{season}の一編</Text>
                <Text style={styles.featureTitle}>{feature.title}</Text>
              </View>
              <Ionicons name="arrow-forward" size={18} color={cover.accent} aria-hidden />
            </TouchableOpacity>
          </Link>
          <Link href={{ pathname: '/book/[chapter]', params: { chapter: 'tea' } }} asChild>
            <TouchableOpacity accessibilityRole="link" activeOpacity={0.76} style={styles.teaLink}>
              <Ionicons name="cafe-outline" size={18} color={cover.accent} aria-hidden />
              <Text style={styles.teaLabel}>お茶とハーブの章へ</Text>
              <Ionicons name="arrow-forward" size={16} color={cover.accent} aria-hidden />
            </TouchableOpacity>
          </Link>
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
            <View style={styles.featureCopy}>
              <Text style={[styles.chapterMeta, { color: colors.accentPrimary }]}>続きから読む</Text>
              <Text style={[styles.chapterTitle, { color: colors.textPrimary }]}>{lastOpened.title}</Text>
              {resumeSection && <Text style={[styles.chapterSummary, { color: colors.textSecondary }]}>{resumeSection.title}</Text>}
            </View>
            <Ionicons name="arrow-forward" size={18} color={colors.accentPrimary} aria-hidden />
          </TouchableOpacity>
        </Link>
      )}

      <View style={styles.contents}>
        <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>目次</Text>
        <View style={styles.chapters}>
          {FIELD_READING_TOPIC_IDS.map((topic, index) => {
            const chapter = FIELD_READING_TOPICS[topic];
            const article = getFieldReading(chapter.sections[0].readingIds[0]);
            const compact = topic === 'health' || topic === 'tea';
            return (
              <Link key={topic} href={{ pathname: '/book/[chapter]', params: { chapter: topic } }} asChild>
                <TouchableOpacity
                  accessibilityRole="link"
                  accessibilityLabel={`第${index + 1}章、${chapter.title}、${chapter.readingIds.length}本`}
                  activeOpacity={0.76}
                  style={StyleSheet.flatten([
                    styles.chapter,
                    compact && styles.compactChapter,
                    { flexBasis: compact ? (wide ? '47%' : '100%') : basis, backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle },
                  ])}
                >
                  {article && (
                    <View style={[styles.chapterPhoto, compact && styles.compactChapterPhoto, { backgroundColor: colors.surfaceTertiary }]}>
                      <Image source={article.photo.source} resizeMode="cover" style={styles.photo} aria-hidden accessible={false} />
                    </View>
                  )}
                  <View style={[styles.chapterCopy, compact && styles.compactChapterCopy]}>
                    <Text style={[styles.chapterMeta, { color: colors.textSecondary }]}>第{index + 1}章 · {chapter.readingIds.length}本</Text>
                    <View style={styles.chapterLabel}>
                      <Text style={[styles.chapterTitle, { color: colors.textPrimary }]}>{chapter.title}</Text>
                      <Ionicons name="chevron-forward" size={15} color={colors.accentPrimary} aria-hidden />
                    </View>
                    <Text style={[styles.chapterSummary, { color: colors.textSecondary }]}>{chapter.summary}</Text>
                  </View>
                </TouchableOpacity>
              </Link>
            );
          })}
        </View>
      </View>

      <View style={styles.contents}>
        <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>特集</Text>
        <View style={[styles.featuredList, wide && styles.featuredListWide]}>
          {FIELD_GUIDE_FEATURES.map((article) => (
            <Link key={article.id} href={{ pathname: '/read/[id]', params: { id: article.id } }} asChild>
              <TouchableOpacity
                accessibilityRole="link"
                accessibilityLabel={`特集、${article.title}`}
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
                  <Text style={[styles.chapterMeta, { color: colors.accentPrimary }]}>{getReadingChapter(article.id)?.chapter.title}</Text>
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
  cover: { borderRadius: 22, overflow: 'hidden', backgroundColor: cover.canvas },
  coverWide: { flexDirection: 'row-reverse', minHeight: 264 },
  coverPhoto: { aspectRatio: 2.35, overflow: 'hidden' },
  coverPhotoWide: { aspectRatio: undefined, width: '46%', alignSelf: 'stretch' },
  photo: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  coverCopy: { flex: 1, minWidth: 0, gap: 7, padding: 17 },
  coverCopyWide: { padding: 25, justifyContent: 'center' },
  coverMeta: { color: cover.accent, fontSize: 13, lineHeight: 19, fontWeight: '700' },
  coverTitle: { color: cover.text, fontSize: 30, lineHeight: 41, fontWeight: '700', fontFamily: readingTitleFont },
  coverTitleWide: { fontSize: 39, lineHeight: 50 },
  coverSummary: { color: cover.muted, fontSize: 14, lineHeight: 23 },
  featureLink: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4, paddingTop: 10, minHeight: 48, borderTopWidth: StyleSheet.hairlineWidth, borderColor: cover.rule },
  featureCopy: { flex: 1, minWidth: 0, gap: 3 },
  featureLabel: { color: cover.accent, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  featureTitle: { color: cover.text, fontSize: 15, lineHeight: 22, fontWeight: '700' },
  teaLink: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingVertical: 6, borderTopWidth: StyleSheet.hairlineWidth, borderColor: cover.rule },
  teaLabel: { flex: 1, minWidth: 0, fontSize: 14, lineHeight: 22, color: cover.text, fontWeight: '700' },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 66, padding: 9, borderWidth: 1, borderRadius: 14 },
  resumePhoto: { width: 49, height: 49, borderRadius: 8 },
  contents: { gap: 11 },
  heading: { fontSize: 25, lineHeight: 34, fontWeight: '700', fontFamily: readingTitleFont },
  featuredList: { gap: 8 },
  featuredListWide: { flexDirection: 'row', alignItems: 'stretch', gap: 11 },
  featuredCard: { minWidth: 0, minHeight: 86, flexDirection: 'row', borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  featuredCardWide: { flex: 1, flexDirection: 'column' },
  featuredPhoto: { width: 92, overflow: 'hidden' },
  featuredPhotoWide: { width: '100%', aspectRatio: 2.35 },
  featuredCopy: { flex: 1, minWidth: 0, gap: 4, justifyContent: 'center', padding: 10 },
  featuredTitle: { flex: 1, minWidth: 0, fontFamily: readingTitleFont, fontSize: 17, lineHeight: 25, fontWeight: '700' },
  chapters: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, alignItems: 'stretch' },
  chapter: { flexGrow: 1, minWidth: 0, borderRadius: 15, borderWidth: 1, overflow: 'hidden' },
  compactChapter: { flexDirection: 'row', minHeight: 108 },
  chapterPhoto: { aspectRatio: 2.45, overflow: 'hidden' },
  compactChapterPhoto: { width: '35%', maxWidth: 228, aspectRatio: undefined },
  chapterCopy: { flex: 1, padding: 10, gap: 4 },
  compactChapterCopy: { justifyContent: 'center' },
  chapterLabel: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chapterTitle: { flexShrink: 1, fontSize: 16, lineHeight: 23, fontWeight: '700', fontFamily: readingTitleFont },
  chapterMeta: { fontSize: 12, lineHeight: 17, fontWeight: '700' },
  chapterSummary: { fontSize: 13, lineHeight: 20 },
});
