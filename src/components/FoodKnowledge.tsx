import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  FOOD_FACET_LABEL,
  foodCardAccessibilityLabel,
  foodCardShareText,
  type FoodCard,
  type FoodSubjectView,
} from '../data/foodKnowledge';
import { compositionRowLabel, type FoodCompositionGroup } from '../data/foodKnowledge/composition';
import { useTheme } from '../theme/ThemeProvider';
import { shareText } from '../utils/shareText';
import { GuideLink } from './GuideLink';

/** 一つの主張の短い紹介。部位・料理・書き手は冒頭に、限定と出典は読める形で添える。 */
export function FoodClaimCard({ subjectName, card }: { subjectName: string; card: FoodCard }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);

  async function share() {
    try { await shareText(foodCardShareText(subjectName, card)); } catch { /* user cancellation */ }
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.surfaceSecondary, borderColor: colors.borderSubtle }]}>
      <View accessible accessibilityLabel={foodCardAccessibilityLabel(card)} style={styles.copy}>
      <Text style={[styles.topic, { color: colors.accentPrimary }]}>{card.topicLabel}</Text>
      <Text accessibilityRole="header" style={[styles.cardTitle, { color: colors.textPrimary }]}>{card.title}</Text>
      <Text style={[styles.scope, { color: colors.textSecondary }]}>対象　{card.scopeLabel}</Text>
      {card.facets.length > 0 && (
        <View style={styles.facets}>
          {card.facets.map((facet) => (
            <View key={facet} style={[styles.facet, { borderColor: colors.borderStrong }]}>
              <Text style={[styles.facetText, { color: colors.textSecondary }]}>{FOOD_FACET_LABEL[facet]}</Text>
            </View>
          ))}
        </View>
      )}
      <Text style={[styles.body, { color: colors.textPrimary }]}>{card.text}</Text>
      <Text style={[styles.attribution, { color: colors.textSecondary }]}>記録　{card.attribution}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable
          onPress={() => setOpen((value) => !value)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={open ? 'この記録の条件と出典を閉じる' : 'この記録の条件と出典を開く'}
          style={styles.action}
        >
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.accentPrimary} aria-hidden />
          <Text style={[styles.actionLabel, { color: colors.accentPrimary }]}>条件と出典</Text>
        </Pressable>
        <Pressable onPress={share} accessibilityRole="button" accessibilityLabel={`${card.title}を共有`} style={styles.action}>
          <Ionicons name="share-outline" size={16} color={colors.accentPrimary} aria-hidden />
          <Text style={[styles.actionLabel, { color: colors.accentPrimary }]}>共有</Text>
        </Pressable>
      </View>
      {open && (
        <View style={styles.detail}>
          {card.limits.map((limit) => (
            <Text key={limit} style={[styles.limit, { color: colors.textSecondary }]}>・{limit}</Text>
          ))}
          {card.sources.map((source) => (
            <View key={source.id} style={styles.source}>
              <Text style={[styles.limit, { color: colors.textPrimary }]}>{source.title}{source.publisher ? `（${source.publisher}）` : ''}</Text>
              <Text style={[styles.limit, { color: colors.textSecondary }]}>読んだ箇所: {source.locator}</Text>
              {source.url && <GuideLink href={source.url as `https://${string}`} label="原資料を開く" external />}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

/** 食の知識。写真の識別状態や観察の記録に関係なく読める。 */
export function FoodSubjectSection({ view, showTitle = false }: { view: FoodSubjectView; showTitle?: boolean }) {
  const { colors } = useTheme();
  const { subject } = view;
  return (
    <View style={styles.section}>
      {showTitle && (
        <View>
          <Text accessibilityRole="header" style={[styles.subjectName, { color: colors.textPrimary }]}>{subject.name}</Text>
          <Text style={[styles.latin, { color: colors.textSecondary }]}>{subject.scientificName}</Text>
        </View>
      )}
      {subject.distinctFrom?.map((other) => (
        <View key={other.name} style={[styles.distinct, { borderColor: colors.borderStrong }]}>
          <Ionicons name="information-circle-outline" size={17} color={colors.accentPrimary} aria-hidden />
          <Text style={[styles.limit, { color: colors.textPrimary, flex: 1 }]}>{other.name}: {other.note}</Text>
        </View>
      ))}
      {view.cards.map((card) => <FoodClaimCard key={card.claimId} subjectName={subject.name} card={card} />)}
      {view.notes.map((card) => <FoodClaimCard key={card.claimId} subjectName={subject.name} card={card} />)}
      {subject.relatedPlantIds && subject.relatedPlantIds.length > 0 && (
        <Text style={[styles.limit, { color: colors.textSecondary }]}>
          同じ種の別の姿（スギナなど）の味や料理は、ここに載せた記録とは別です。
        </Text>
      )}
    </View>
  );
}

/** 食品成分表の補足。部位・状態・版を行ごとに示す。 */
export function FoodCompositionSection({ group }: { group: FoodCompositionGroup }) {
  const { colors } = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.cardTitle, { color: colors.textPrimary }]}>食品成分表の補足　{group.title}</Text>
      <Text style={[styles.limit, { color: colors.textSecondary }]}>{group.scopeNote}</Text>
      {group.rows.map((row) => (
        <View
          key={row.foodNumber}
          accessible
          accessibilityLabel={compositionRowLabel(row)}
          style={[styles.card, { backgroundColor: colors.surfaceSecondary, borderColor: colors.borderSubtle }]}
        >
          <Text style={[styles.topic, { color: colors.accentPrimary }]}>{row.part}・{row.state}　食品番号 {row.foodNumber}</Text>
          <Text style={[styles.body, { color: colors.textPrimary }]}>{row.officialName}</Text>
          <Text style={[styles.limit, { color: colors.textSecondary }]}>{row.basis}／廃棄率 {row.refusePercent}%</Text>
          {row.notes.map((note) => <Text key={note} style={[styles.limit, { color: colors.textSecondary }]}>・{note}</Text>)}
          {row.sampleMethod && <Text style={[styles.limit, { color: colors.textSecondary }]}>・{row.sampleMethod}これは成分表の試料の条件で、家庭の安全な処理手順ではありません。</Text>}
        </View>
      ))}
      <Text style={[styles.limit, { color: colors.textSecondary }]}>{group.edition.publisher}『{group.edition.title}』 {group.edition.version}</Text>
      <GuideLink href={group.edition.url as `https://${string}`} label="成分表の公式ページ" external />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  card: { gap: 6, padding: 13, borderWidth: 1, borderRadius: 13 },
  copy: { gap: 6 },
  topic: { fontSize: 12, lineHeight: 17, fontWeight: '800' },
  cardTitle: { fontSize: 16, lineHeight: 23, fontWeight: '800' },
  scope: { fontSize: 13, lineHeight: 19 },
  facets: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  facet: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
  facetText: { fontSize: 12, lineHeight: 17, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 25 },
  attribution: { fontSize: 13, lineHeight: 19 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  action: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5, paddingRight: 14 },
  actionLabel: { fontSize: 14, fontWeight: '700' },
  detail: { gap: 5 },
  source: { gap: 2, marginTop: 4 },
  limit: { fontSize: 13, lineHeight: 20 },
  subjectName: { fontSize: 20, lineHeight: 28, fontWeight: '800' },
  latin: { fontSize: 13, lineHeight: 18, fontStyle: 'italic' },
  distinct: { flexDirection: 'row', gap: 8, padding: 10, borderWidth: 1, borderRadius: 11 },
});
