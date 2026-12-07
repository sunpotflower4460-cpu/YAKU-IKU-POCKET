import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppModal } from '../ui/AppModal';
import { PRIVACY_POLICY_URL } from '../constants/app';
import { useTheme } from '../theme/ThemeProvider';
import { useModalPadding } from '../ui/useModalPadding';
import { CONTROL_TEXT_SCALE, HEADING_TEXT_SCALE } from '../theme/textScale';

interface Props {
  visible: boolean;
  onAgree: () => void;
  onDecline: () => void;
}

/** Disclosure shown before AI candidates are first enabled (§8.2). */
export const AI_CONSENT_ITEMS = [
  {
    title: '送信する情報',
    body: '撮影した植物の写真（1回に最大5枚）と、写真ごとの部位の指定です。写真に写り込んだ人や場所も含まれます。',
  },
  {
    title: '送信先',
    body: '薬育ポケットのサーバーを経由して、利用設定された画像解析サービス Pl@ntNet や米国 Anthropic 社のAI「Claude」に送ります。両方を使う場合は両方に写真を送ります。',
  },
  {
    title: '学名の照合',
    body: '候補の学名を Catalogue of Life・GBIF の分類資料に照合します。この照合先に写真は送りません。学名の一致は、写っている植物や安全性の確定ではありません。',
  },
  { title: '目的', body: '植物の候補を表示するためだけに使います。' },
  {
    title: '送信しない情報',
    body: 'お名前、メモ、位置情報、観察記録の履歴は送りません。写真の撮影情報（Exif）は取り除きます。',
  },
  {
    title: '保存',
    body: '当アプリのサーバーは写真を保存しません。Pl@ntNet API は写真を処理中のメモリだけで扱い、利用履歴を保持します。Anthropic 社では同社の定めに従い送信内容を保持する場合があります。不正利用を防ぐため、接続元の情報を一時的に使います。',
  },
  {
    title: '同意の取り消し',
    body: '同意は任意で、記録の画面からいつでもオフにできます。オフにしても、送信済みの情報がさかのぼって削除されるわけではありません。',
  },
] as const;

export function AiConsentModal({ visible, onAgree, onDecline }: Props) {
  const theme = useTheme();
  const modalPadding = useModalPadding(20);

  return (
    <AppModal visible={visible} transparent animationType="fade" onRequestClose={onDecline}>
      <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }, modalPadding]}>
        <View
          style={[styles.card, { backgroundColor: theme.colors.surfacePrimary, borderColor: theme.colors.borderSubtle }]}
          accessibilityViewIsModal
          onAccessibilityEscape={onDecline}
        >
          <Text maxFontSizeMultiplier={HEADING_TEXT_SCALE} style={[styles.title, { color: theme.colors.textPrimary }]} accessibilityRole="header">
            写真をAIに送信しますか？
          </Text>
          <ScrollView style={styles.scroll}>
            {AI_CONSENT_ITEMS.map((item) => (
              <View key={item.title} style={styles.item} accessible>
                <Text style={[styles.itemTitle, { color: theme.colors.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.itemBody, { color: theme.colors.textSecondary }]}>{item.body}</Text>
              </View>
            ))}
            <Pressable
              style={styles.link}
              onPress={() => Linking.openURL(PRIVACY_POLICY_URL).catch(() => {})}
              accessibilityRole="link"
            >
              <Text style={[styles.linkText, { color: theme.colors.accentPrimary }]}>プライバシーポリシーを開く</Text>
            </Pressable>
          </ScrollView>
          <Pressable
            style={({ pressed }) => [styles.button, { backgroundColor: theme.colors.accentPrimary }, pressed && styles.pressed]}
            onPress={onAgree}
            accessibilityRole="button"
          >
            <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.buttonText, { color: theme.colors.textOnAccent }]}>同意してオンにする</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.button, { backgroundColor: theme.colors.surfaceSecondary }, pressed && styles.pressed]}
            onPress={onDecline}
            accessibilityRole="button"
          >
            <Text maxFontSizeMultiplier={CONTROL_TEXT_SCALE} style={[styles.buttonText, { color: theme.colors.textPrimary }]}>同意しない</Text>
          </Pressable>
        </View>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 440, maxHeight: '90%', borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, padding: 20, gap: 8 },
  title: { fontSize: 18, lineHeight: 24, fontWeight: '800', textAlign: 'center', marginBottom: 6 },
  scroll: { flexShrink: 1 },
  item: { marginBottom: 12 },
  itemTitle: { fontSize: 13, lineHeight: 19, fontWeight: '800', marginBottom: 2 },
  itemBody: { fontSize: 14, lineHeight: 22 },
  link: { minHeight: 44, justifyContent: 'center' },
  linkText: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  button: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 9 },
  buttonText: { fontSize: 15, lineHeight: 20, fontWeight: '800', textAlign: 'center' },
  pressed: { opacity: 0.82 },
});
