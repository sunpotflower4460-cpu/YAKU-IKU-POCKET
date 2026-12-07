import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { AppModal } from '../ui/AppModal';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { GuidePhoto } from '../data/fieldGuide';
import { readingTitleFont } from '../theme/reading';
import { useTheme } from '../theme/ThemeProvider';
import { GuideLink } from './GuideLink';

type FigureProps = {
  photo: GuidePhoto;
  aspectRatio: number;
  comparisonCaption?: { label: string; detail: string };
};

const PREVIEW_MAX_WIDTH = 980;
const PREVIEW_PADDING = 12;

export function FieldBookFigure({ photo, aspectRatio, comparisonCaption }: FigureProps) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.figure}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`写真を拡大、${comparisonCaption?.label ?? photo.description}`}
        accessibilityHint={comparisonCaption ? photo.description : undefined}
        onPress={() => setExpanded(true)}
        style={({ pressed }) => [
          styles.frame,
          { aspectRatio, backgroundColor: colors.surfaceTertiary },
          pressed && styles.pressed,
        ]}
      >
        <Image
          source={photo.source}
          accessibilityRole="image"
          accessibilityLabel={photo.description}
          resizeMode={photo.resizeMode ?? 'cover'}
          accessibilityIgnoresInvertColors
          style={styles.image}
        />
        <View style={[styles.expand, { backgroundColor: colors.canvasElevated }]} aria-hidden>
          <Ionicons name="expand-outline" size={16} color={colors.accentPrimary} aria-hidden />
        </View>
      </Pressable>
      {comparisonCaption ? (
        <View style={styles.comparisonCaption}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>{comparisonCaption.label}</Text>
          <Text style={[styles.caption, { color: colors.textSecondary }]}>{comparisonCaption.detail}</Text>
          <Text style={[styles.author, { color: colors.textTertiary }]}>{photo.credit.author}</Text>
        </View>
      ) : <FigureCredit photo={photo} />}
      {expanded && (
        <PhotoPreview
          photo={photo}
          title={comparisonCaption?.label ?? '写真'}
          initialAspectRatio={aspectRatio}
          onClose={() => setExpanded(false)}
        />
      )}
    </View>
  );
}

function FigureCredit({ photo }: { photo: GuidePhoto }) {
  const { colors } = useTheme();
  const { author, original, license } = photo.credit;

  return (
    <View style={[styles.credit, { borderColor: colors.borderSubtle }]}>
      <Text style={[styles.caption, { color: colors.textPrimary }]}>{photo.description}</Text>
      <Text style={[styles.caption, { color: colors.textSecondary }]}>{author} · 薬育ポケットで表示用に調整</Text>
      <View style={styles.creditLinks}>
        <GuideLink href={original.url} label={original.label} external />
        <GuideLink href={license.url} label={license.label} external />
      </View>
    </View>
  );
}

function PhotoPreview({ photo, title, initialAspectRatio, onClose }: {
  photo: GuidePhoto;
  title: string;
  initialAspectRatio: number;
  onClose: () => void;
}) {
  const { colors, minTapTarget } = useTheme();
  const { top, bottom, left, right } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [aspectRatio, setAspectRatio] = useState(initialAspectRatio);
  const previewWidth = Math.min(width - left - right - PREVIEW_PADDING * 2, PREVIEW_MAX_WIDTH);
  const availableWidth = Math.max(1, previewWidth - (PREVIEW_PADDING + 1) * 2);
  const imageHeight = Math.min(availableWidth / aspectRatio, height * 0.64, 680);

  return (
    <AppModal visible transparent onRequestClose={onClose} animationType="none" accessibilityLabel={`${title}の拡大表示`}>
      <View style={[
        styles.overlay,
        {
          backgroundColor: colors.overlay,
          paddingTop: top + PREVIEW_PADDING,
          paddingBottom: bottom + PREVIEW_PADDING,
          paddingLeft: left + PREVIEW_PADDING,
          paddingRight: right + PREVIEW_PADDING,
        },
      ]}>
        <View
          style={[styles.preview, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
        >
          <View style={[styles.previewHeader, { borderColor: colors.borderSubtle }]}>
            <Text accessibilityRole="header" style={[styles.previewTitle, { color: colors.textPrimary }]}>{title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="拡大写真を閉じる"
              onPress={onClose}
              style={({ pressed }) => [
                styles.close,
                { minWidth: minTapTarget, minHeight: minTapTarget, backgroundColor: colors.surfaceSecondary },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="close" size={21} color={colors.textPrimary} aria-hidden />
            </Pressable>
          </View>
          <ScrollView style={styles.previewScroll} contentContainerStyle={styles.previewContent}>
            <Image
              source={photo.source}
              resizeMode="contain"
              accessibilityLabel={photo.description}
              accessibilityRole="image"
              accessibilityIgnoresInvertColors
              onLoad={({ nativeEvent }) => {
                // React Native Web supplies the loaded DOM image instead of a source object.
                const webImage = (nativeEvent as unknown as { target?: HTMLImageElement }).target;
                const photoWidth = nativeEvent.source?.width ?? webImage?.naturalWidth;
                const photoHeight = nativeEvent.source?.height ?? webImage?.naturalHeight;
                if (photoWidth && photoHeight) setAspectRatio(photoWidth / photoHeight);
              }}
              style={[
                styles.previewImage,
                { width: imageHeight * aspectRatio, height: imageHeight, backgroundColor: colors.surfaceSecondary },
              ]}
            />
            <FigureCredit photo={photo} />
          </ScrollView>
        </View>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  figure: { minWidth: 0, gap: 8 },
  frame: { borderRadius: 14, overflow: 'hidden' },
  image: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  expand: { position: 'absolute', right: 7, bottom: 7, padding: 7, borderRadius: 8 },
  pressed: { opacity: 0.78 },
  comparisonCaption: { gap: 3 },
  label: { fontSize: 15, lineHeight: 21, fontWeight: '800' },
  caption: { fontSize: 13, lineHeight: 20 },
  author: { fontSize: 12, lineHeight: 18 },
  credit: { borderStartWidth: 2, paddingStart: 9, gap: 3 },
  creditLinks: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 14 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  preview: { width: '100%', maxWidth: PREVIEW_MAX_WIDTH, maxHeight: '100%', overflow: 'hidden', borderRadius: 20, borderWidth: 1 },
  previewHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 15, paddingVertical: 7 },
  previewTitle: { flex: 1, minWidth: 0, fontFamily: readingTitleFont, fontSize: 21, lineHeight: 29, fontWeight: '700' },
  close: { alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  previewScroll: { flexGrow: 0, flexShrink: 1 },
  previewContent: { padding: PREVIEW_PADDING, gap: 12 },
  previewImage: { alignSelf: 'center', maxWidth: '100%', borderRadius: 12 },
});
