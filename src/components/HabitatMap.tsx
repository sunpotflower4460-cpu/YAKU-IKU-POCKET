import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getFieldReading } from '../data/fieldGuide';
import {
  OBSERVATION_ENVIRONMENTS,
  OBSERVATION_PLACES,
  OBSERVATION_REGIONS,
  type ObservationEnvironment,
  type ObservationRegion,
} from '../data/observationPlaces';
import { useTheme } from '../theme/ThemeProvider';
import { useLayoutDimensions } from '../ui/useLayoutDimensions';
import { GuideFilter } from './GuideFilter';
import { GuideLink } from './GuideLink';
import { GuideReadingTeaser } from './GuideReadingTeaser';
import { HEADING_TEXT_SCALE } from '../theme/textScale';

const gridLines = ['25%', '50%', '75%'] as const;

export function HabitatMap() {
  const router = useRouter();
  const { region, environment } = useLocalSearchParams<{ region?: string; environment?: string }>();
  const { colors, mode } = useTheme();
  const { width, fontScale } = useLayoutDimensions();
  const wide = width >= 820 && fontScale < 1.4;
  const selectedEnvironment = OBSERVATION_ENVIRONMENTS.find((item) => item.id === environment);
  const selectedRegion = OBSERVATION_REGIONS.find((item) => item.id === region);
  const example = getFieldReading(selectedEnvironment?.exampleReadingId);
  const places = OBSERVATION_PLACES.filter((place) =>
    (!selectedRegion || place.region === selectedRegion.id) &&
    (!selectedEnvironment || place.environments.includes(selectedEnvironment.id)),
  );

  function selectRegion(region: ObservationRegion | 'all') {
    router.setParams({ region });
  }

  function selectEnvironment(environment: ObservationEnvironment | 'all') {
    router.setParams({ environment });
  }

  return (
    <View style={styles.content}>
      <View style={styles.intro}>
        <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>植物が育つ場所を知る</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          草地や林の縁、水辺。気になる環境を選んで、観察できる植物園や公園を探しましょう。
        </Text>
      </View>

      <View style={styles.filters}>
        <GuideFilter label="すべての環境" selected={!selectedEnvironment} onPress={() => selectEnvironment('all')} />
        {OBSERVATION_ENVIRONMENTS.map((item) => (
          <GuideFilter key={item.id} label={item.label} icon={item.icon} selected={selectedEnvironment?.id === item.id} onPress={() => selectEnvironment(item.id)} />
        ))}
      </View>

      <View style={[styles.columns, wide && styles.columnsWide]}>
        <View style={[styles.mapColumn, wide && styles.mapColumnWide]}>
          <View style={[styles.mapFrame, { borderColor: colors.borderStrong, backgroundColor: mode === 'dark' ? '#192B27' : '#E8F0EC' }]}>
            <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {gridLines.map((line) => (
                <View key={line} style={StyleSheet.absoluteFill}>
                  <View style={[styles.gridHorizontal, { top: line, backgroundColor: colors.borderSubtle }]} />
                  <View style={[styles.gridVertical, { left: line, backgroundColor: colors.borderSubtle }]} />
                </View>
              ))}
              <Image source={require('../../assets/field-guide/japan.png')} resizeMode="stretch" style={[styles.mapImage, { tintColor: mode === 'dark' ? '#415F4B' : '#ABC7AE' }]} />
            </View>
            <Text style={[styles.mapTitle, { color: colors.textPrimary }]}>日本の観察エリア</Text>
            {OBSERVATION_REGIONS.map((item) => {
              const selected = item.id === selectedRegion?.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`地図で${item.label}を選ぶ${selected ? '、選択中' : ''}`}
                  accessibilityState={{ selected }}
                  onPress={() => selectRegion(item.id)}
                  style={({ pressed }) => [styles.marker, { left: item.left, top: item.top }, pressed && styles.pressed]}
                >
                  <View style={[
                    styles.markerLabel,
                    { backgroundColor: selected ? colors.accentPrimary : colors.canvasElevated, borderColor: selected ? colors.accentPrimary : colors.borderStrong },
                  ]}>
                    <Text maxFontSizeMultiplier={1.2} style={[styles.markerText, { color: selected ? colors.textOnAccent : colors.textPrimary }]}>
                      {item.label.replace('・', '\n')}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <Text style={[styles.caption, { color: colors.textSecondary }]}>地図のボタンは地域のおおよその位置を示します。輪郭データは Natural Earth。</Text>
          <Text accessibilityRole="header" style={[styles.smallHeading, { color: colors.textPrimary }]}>地域を選ぶ</Text>
          <View style={styles.filters}>
            <GuideFilter label="全国" selected={!selectedRegion} onPress={() => selectRegion('all')} />
            {OBSERVATION_REGIONS.map((item) => (
              <GuideFilter key={item.id} label={item.label} selected={selectedRegion?.id === item.id} onPress={() => selectRegion(item.id)} />
            ))}
          </View>
        </View>

        <View style={styles.results}>
          {selectedEnvironment && (
            <View style={[styles.environmentNote, { backgroundColor: colors.surfaceSecondary }]}>
              <View style={styles.environmentHeader}>
                <Ionicons name={selectedEnvironment.icon} size={22} color={colors.accentPrimary} aria-hidden importantForAccessibility="no" />
                <Text accessibilityRole="header" style={[styles.smallHeading, styles.flex, { color: colors.textPrimary }]}>{selectedEnvironment.label}の見どころ</Text>
              </View>
              <Text style={[styles.body, { color: colors.textSecondary }]}>{selectedEnvironment.description}</Text>
              {example && (
                <>
                  <Text style={[styles.caption, { color: colors.textSecondary }]}>この環境を写真で知る</Text>
                  <GuideReadingTeaser article={example} />
                </>
              )}
            </View>
          )}
          <View style={styles.resultsHeading}>
            <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>公開施設</Text>
            <Text accessibilityLiveRegion="polite" style={[styles.caption, { color: colors.textSecondary }]}>
              {selectedRegion?.label ?? '全国'}{selectedEnvironment ? `・${selectedEnvironment.label}` : ''}　{places.length}件
            </Text>
          </View>
          <Text style={[styles.caption, { color: colors.textSecondary }]}>
            施設ごとの植物の見頃や公開状況は、公式案内で確認できます。施設の案内に従い、採取せず園路から観察しましょう。
          </Text>
          {places.length === 0 && (
            <View style={[styles.place, { borderColor: colors.borderSubtle, backgroundColor: colors.surfaceSecondary }]}>
              <Text style={[styles.body, { color: colors.textPrimary }]}>この地域と環境の組み合わせは未掲載です。</Text>
              <View style={styles.filters}>
                <GuideFilter label="環境の絞り込みを解除" selected={false} onPress={() => selectEnvironment('all')} />
                <GuideFilter label="全国で探す" selected={false} onPress={() => selectRegion('all')} />
              </View>
            </View>
          )}
          {places.map((place) => (
            <View key={place.name} style={[styles.place, { borderColor: colors.borderSubtle, backgroundColor: colors.surfacePrimary }]}>
              <View style={styles.location}>
                <Ionicons name="location-outline" size={15} color={colors.accentPrimary} aria-hidden importantForAccessibility="no" />
                <Text style={[styles.caption, { color: colors.textSecondary }]}>{place.city}</Text>
              </View>
              <Text accessibilityRole="header" style={[styles.smallHeading, { color: colors.textPrimary }]}>{place.name}</Text>
              <Text style={[styles.body, { color: colors.textSecondary }]}>{place.description}</Text>
              <Text style={[styles.placeEnvironments, { color: colors.accentPrimary }]}>
                {OBSERVATION_ENVIRONMENTS.filter((item) => place.environments.includes(item.id)).map((item) => item.label).join('  /  ')}
              </Text>
              <GuideLink href={place.url} label="公式案内を開く" accessibilityLabel={`${place.name}の公式案内`} external />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 17 },
  intro: { gap: 7 },
  title: { fontSize: 30, lineHeight: 40, fontWeight: '800' },
  body: { fontSize: 15, lineHeight: 23 },
  caption: { fontSize: 13, lineHeight: 20 },
  heading: { fontSize: 22, lineHeight: 30, fontWeight: '800' },
  smallHeading: { fontSize: 16, lineHeight: 23, fontWeight: '800' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  environmentNote: { gap: 7, padding: 14, borderRadius: 16 },
  environmentHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  columns: { gap: 22 },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  mapColumn: { gap: 11 },
  mapColumnWide: { flex: 1.12, minWidth: 0 },
  mapFrame: { aspectRatio: 4 / 3, minHeight: 248, borderWidth: 1, borderRadius: 20, overflow: 'hidden' },
  mapImage: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  mapTitle: { position: 'absolute', top: 14, left: 14, maxWidth: '54%', fontSize: 13, lineHeight: 19, fontWeight: '700' },
  gridHorizontal: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth },
  gridVertical: { position: 'absolute', top: 0, bottom: 0, width: StyleSheet.hairlineWidth },
  marker: { position: 'absolute', width: 44, height: 44, transform: [{ translateX: -22 }, { translateY: -22 }], alignItems: 'center', justifyContent: 'center' },
  markerLabel: { minWidth: 35, paddingHorizontal: 3, paddingVertical: 3, borderRadius: 11, borderWidth: 1, alignItems: 'center' },
  markerText: { fontSize: 10, lineHeight: 13, fontWeight: '800', textAlign: 'center' },
  results: { flex: 1, minWidth: 0, gap: 10 },
  resultsHeading: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 },
  place: { paddingTop: 13, paddingHorizontal: 14, paddingBottom: 5, borderWidth: 1, borderRadius: 16, gap: 5 },
  placeEnvironments: { fontSize: 13, lineHeight: 20, fontWeight: '700' },
  location: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pressed: { opacity: 0.75 },
});
