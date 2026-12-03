import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { GuidePhotoComparison } from '../data/fieldGuide';
import { readingTitleFont } from '../theme/reading';
import { useTheme } from '../theme/ThemeProvider';
import { useLayoutDimensions } from '../ui/useLayoutDimensions';
import { FieldBookFigure } from './FieldBookFigure';

export function FieldBookComparison({ comparison, action }: { comparison: GuidePhotoComparison; action?: ReactNode }) {
  const { colors } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const sideBySide = width >= 350 && fontScale < 1.35;
  const aspectRatio = comparison.photos.some(({ photo }) => photo.resizeMode === 'contain') ? 1.12 : 1.36;

  return (
    <View style={[styles.plate, { backgroundColor: colors.surfacePrimary, borderColor: colors.borderSubtle }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>{comparison.title}</Text>
      <Text style={[styles.introduction, { color: colors.textSecondary }]}>{comparison.introduction}</Text>
      <View style={[styles.photos, sideBySide && styles.photosSideBySide]}>
        {comparison.photos.map(({ label, detail, photo }) => (
          <View key={label} style={sideBySide ? styles.column : undefined}>
            <FieldBookFigure photo={photo} aspectRatio={aspectRatio} comparisonCaption={{ label, detail }} />
          </View>
        ))}
      </View>
      {action && <View style={[styles.action, { borderColor: colors.borderSubtle }]}>{action}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  plate: { padding: 13, gap: 7, borderWidth: 1, borderRadius: 19 },
  title: { fontFamily: readingTitleFont, fontWeight: '700', fontSize: 22, lineHeight: 31 },
  introduction: { fontSize: 14, lineHeight: 23 },
  photos: { marginTop: 4, gap: 13 },
  photosSideBySide: { flexDirection: 'row' },
  column: { flex: 1, minWidth: 0 },
  action: { marginTop: 4, borderTopWidth: StyleSheet.hairlineWidth },
});
