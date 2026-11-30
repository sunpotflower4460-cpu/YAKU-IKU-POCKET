# 薬育ポケット — App Store 提出前 監査レポート

> 対象: React Native + Expo SDK 52 アプリ。監査日: 2026-07-18。
> このレポートは提出準備の到達点と残タスクをまとめた保存版です。

---

> **過去の記録です。** 現在の状態は [APP_STORE_RELEASE_CHECKLIST.md](./APP_STORE_RELEASE_CHECKLIST.md) と [store/RELEASE_RUNBOOK.md](./store/RELEASE_RUNBOOK.md) を参照してください。

## サマリー

アプリ本体は完成度が高く（免責バナー全画面表示、危険植物の警告、50種の完全なデータ、正常なカメラ実装）、致命的な設計上の欠陥はありません。本監査では、**提出をブロックする項目**、**実害のあるバグ**、**安全性・法的リスクの高い表現**を洗い出し、コードで安全に直せるものは修正済みです。アイコン画像・プライバシーポリシーURL・Apple 認証情報など、**開発者ご本人にしか用意できない項目**は「残タスク」に整理しました。

- ✅ 第1次で修正済み: バグ C1〜C8、安全表現 S1〜S3、App Store 設定の一部
- ✅ 第2次で修正済み（外部レビュー反映）: R1〜R4
- ✅ 第3次 = PR6（統合仕様書対応, 下記「PR6対応」）: 安全性・コピー・状態モデル・テスト
- ⏳ ご本人対応が必要: アイコン差し替え、プライバシーポリシー、EAS 認証情報、年齢レーティング、**実AI用バックエンド**、**植物データの専門家監修**等

> 統合仕様書（`docs/PRODUCT_VISION_V2.md` 他）を今後の統合仕様として採用。PR計画は `docs/IMPLEMENTATION_ROADMAP.md`、安全方針は `docs/SAFETY_POLICY.md`、移行は `docs/MIGRATION_PLAN.md` 参照。

---

## 追記: PR6 対応（統合仕様書 — Safety & Product Repositioning）

### ✅ 本PRで実装
| 項目 | 対応 |
|---|---|
| 本番でランダムを返さない | R1で実装済（維持）。ユニットテストで固定 |
| 判定不能を正式に実装 | `IdentificationState`/`SafetyProfile` 型を `src/types/observation.ts` に新設 |
| 禁止表現の全撤去 | `食用可/食用可能/食用植物/安全な収穫/AI認識精度` = 0件（CIで回帰検査）。`AI認識精度→候補一致度`、`図鑑に登録→観察記録として保存`、`発見→観察`（スキャン結果・クエスト） |
| **デモ/本番の完全分離** | `src/utils/appMode.ts` の `IS_DEMO_MODE` を単一ソース化 |
| **デモ結果でXP/履歴/図鑑を更新しない** | デモは閲覧のみ。保存ボタンを「閉じる（記録されません）」に。実AIのみ保存可 |
| 危険類似種の警告構造 | `src/data/safety.ts`（ノビル/セリ/ヨモギ⇔有毒種）＋ `getSafetyWarnings` ＋ `SafetyBanner`（色以外でも伝わる）を結果・詳細に表示 |
| アトミック保存 | store `recordObservation`（発見+履歴+XP+当日集計を1操作） |
| AsyncStorage を壊さない | 追加のみ・version据え置き。`MIGRATION_PLAN.md` を新設 |
| Unit Test 追加 | jest-expo 導入。日付/モック排除/二重報酬/安全ルール/recordObservation の15テスト。CI(`.github/workflows/ci.yml`)に typecheck+test+禁止語grep+web export |
| docs | `PRODUCT_VISION_V2 / UX_IA / DESIGN_SYSTEM / IDENTIFICATION_PIPELINE / KNOWLEDGE_SCHEMA / SAFETY_POLICY / DATA_SOURCES_AND_LICENSES / APP_STORE_RELEASE_CHECKLIST / MIGRATION_PLAN / IMPLEMENTATION_ROADMAP` を追加 |

### ⚠️ 重要な帰結
仕様書どおり「デモ結果は記録しない」を実装したため、**実AI（PR14）導入まで、デモモードでは図鑑コレクション・XPが増えません**（既存の収集済みデータは保持）。デモはフロー体験と学習用の閲覧に限定。審査説明用に `APP_STORE_RELEASE_CHECKLIST.md` / `SAFETY_POLICY.md` へ明記。

### ⏳ 後続PR（デザイン全面導入はPR7へ分離）
PR7デザイン基盤 / PR8タブ・Today / PR9複数写真撮影 / PR10候補比較 / PR11知識スキーマ / PR12 Explore / PR13 Fieldbook / PR14バックエンド・実AI / PR15 A11y・QA・提出物。詳細は `docs/IMPLEMENTATION_ROADMAP.md`。

### 追記: PR7〜PR13 完了、PR14 判断保留

PR7（デザイン基盤）〜PR13（Fieldbook: 観察数カレンダー・学習系実績・外観/AI同意/エクスポート/削除の設定セクション）まで実装・テスト・マージ済み。

**PR14（バックエンド・実AI連携）は本開発環境では実装せず、判断保留とした。** 理由: `docs/IDENTIFICATION_PIPELINE.md` の「B. Regional Service」「C. Taxonomy Resolver」「E. Knowledge Aggregator」やAPIキー非公開化プロキシは、実際に稼働するサーバー・外部API契約・秘密情報の管理を要し、コードのみのサンドボックスでは「動いているように見えて実際は繋がっていない」ものを作り込むリスクが高い。捏造しない方針を優先し、必要要件を`docs/IDENTIFICATION_PIPELINE.md`に整理するに留めた。ご本人がバックエンド環境・APIキーを用意でき次第、着手可能。
現状の `EXPO_PUBLIC_CLAUDE_API_KEY` 直呼び出し構成は、PR13で「ユーザーが明示的に同意した場合のみ」呼ばれるようゲート済み（`isDemoMode(aiConsentGiven)`）だが、キー自体がバンドルに含まれる問題（P0-2）は未解消のまま。App Store提出前に必ずバックエンドプロキシへ移行すること。

---

## 追記: 第2次対応（外部レビュー反映）

### ✅ 今回のブランチで修正
| # | 内容 | 対応 |
|---|------|------|
| R1 | 実AIが特定不能/失敗時にランダム植物を返していた（トリカブト→ヨモギ等の危険な誤提示） | `claudeAI.ts`/`aiRecognition.ts` を判別可能な結果型（identified / unidentified / error）へ。**ランダムフォールバックを全廃**し、LLM応答を実行時検証、20秒タイムアウトを追加。`scan.tsx` は未特定/エラー時に「特定できませんでした」等を表示し、図鑑登録・XPを行わない |
| R2 | 「食用可」「食用可能」「安全な収穫」等の断定・採取誘発表現の残り | ホーム/図鑑/プロフィールの統計・スポットライト、クエスト（q6を「みどりの観察」に）、`plants.ts` の説明文を「一般に食用とされる」「食用とされる」へ統一。全箇所置換を確認 |
| R3 | クエスト報酬がストア側で二重受取可能・永続化にスキーマ版が無い | `claimChallenge`/`claimSeasonalChallenge` に二重受取ガード。persist に `version: 1` + `migrate` を追加 |
| R4 | アプリを開いたまま日跨ぎするとデイリー/ストリークが更新されない | `AppState` が `active` になった際に `startSession()` を再実行 |

### ⏳ 今後の判断・対応が必要（外部レビュー P0〜P2 のうち未対応）

**設計・運用の判断が必要（コードだけでは完結しない）**
- **実AI用バックエンドプロキシ**（P0-2）: `EXPO_PUBLIC_CLAUDE_API_KEY` はバンドルから抽出可能。実AI公開時は必ずサーバー経由に。認証・レート制限・画像縮小・API利用上限・同一画像連投防止も併せて実装。
- **植物データの専門家監修とスキーマ拡張**（P0-4）: 危険度3段階に加え「有毒部位」「類似毒草」「見分け方」「必要な下処理」「相互作用」「データ信頼度(reviewed/provisional/unverified)」等を持たせ、薬効タグより「観察・見分け」中心へ。**専門家レビュー前提**のため本タスクでは未着手。
- **アプリの位置づけ**（レビュー結論）: 「食べられるか判定する道具」ではなく「観察・見分けを学ぶ収集型フィールドノート」へ寄せる方針。要意思決定。

**提出ブロッカー（ご本人のみ対応可）**
- アイコン/スプラッシュの差し替え（現状プレースホルダー）
- プライバシーポリシー/利用規約（`src/constants/app.ts` は example.com のまま）＋アプリ内リンク
- `eas.json` の Apple 認証情報（仮値）
- 実AI使用時の画像送信同意画面、データ削除/履歴リセット機能、サポート導線
- 年齢レーティング質問票、App Privacy 栄養ラベル

**品質向上（任意・別対応推奨）**
- 撮影写真を `expo-file-system` の documentDirectory へ恒久保存（現状はキャッシュURI。破損フォールバックのみ実装済み）
- テスト/Lint/CI 整備（現状 typecheck のみ。優先: ランダム未発生・二重受取・日付境界・migration・カメラ復帰・APIタイムアウト・不正レスポンス）
- Expo SDK の段階的更新（52→…→最新、各段で expo-doctor / 実機カメラ確認）
- アクセシビリティ（危険度・レアリティを色以外でも読み上げ、Safe Area/回転対応）
- README/CLAUDE.md の更新（CLAUDE.md は「Phase 1はカメラもモック」と古い。実カメラ＋直接API呼び出しの現状を反映）
- プロフィールのカレンダーは `useMemo([])` 固定のため、アプリ起動中の月跨ぎで「今日」表示が更新されない（軽微・フォーカス時再計算を推奨）

---

## ✅ 修正済み（このブランチ）

### 実害のあるバグ
| # | 内容 | 対応 |
|---|------|------|
| C1 | モックAIが約5%のスキャンでクラッシュ（rarity1に重みがあるが該当植物0件→`undefined.id`） | `src/utils/mockAI.ts`: rarity1の重みを0に。候補が空でも全体リストへフォールバックするガードを追加 |
| C2 | カメラ拒否後に復帰不能（iOSは許可プロンプト1回のみ） | `app/(tabs)/scan.tsx`: `canAskAgain === false` のとき `Linking.openSettings()` で設定アプリへ誘導 |
| C3 | 永続化のハイドレーション競合（既存ユーザーにオンボーディング一瞬表示・ストリーク破損） | `src/store/useGameStore.ts` に `_hasHydrated` + `onRehydrateStorage` を追加。`app/(tabs)/_layout.tsx` の `startSession()` と `app/(tabs)/index.tsx` のオンボーディング表示をハイドレーション完了後に実行 |
| C4 | 日付境界がUTC（JSTユーザーは午前9時にクエスト/ストリークが切替、カレンダーのズレ） | `src/utils/date.ts` を新設しローカル日付に統一。ストアとプロフィールのカレンダーで共通利用 |
| C5 | 図鑑検索が未発見カードを絞り込まない | `app/(tabs)/zukan.tsx`: 検索時は未発見カードを除外 |
| C6 | ScanResultModal が Android 戻るボタンで閉じない | `onRequestClose` を追加 |
| C7 | 予期せぬ描画エラーで白画面 | `src/components/ErrorBoundary.tsx` を新設し `app/_layout.tsx` 全体を包む |
| C8 | 撮影写真URIがキャッシュ削除で壊れ、詳細画面ヒーロー背景にフォールバック無し | `app/plant/[id].tsx`: 画像 `onError` で solid グラデにフォールバック |

### 安全性・法的リスクの緩和
| # | 内容 | 対応 |
|---|------|------|
| S1 | ランダム/不確実な判定に「食用可能」バッジ、共有テキストに「安全性: 食用可」 | `DangerBadge.tsx`: 「食用可能」→「一般に食用とされる」。共有テキストも「分類」表記＋「採取・摂取は専門家に確認」を明記し、確信度の断定を削除 |
| S2 | 医療的効能の記載（抗うつ・血糖値調整・天然の抗生物質・更年期・母乳促進・止血・血圧・抗ウイルス 等） | `src/data/plants.ts`: 疾病治療・薬効の断定を養生/伝統的用途表現へ言い換え。効能セクション見出しを「伝統的な用途・言い伝え」に変更し、「効果を保証するものではない／医療目的で使用しない」注記を `plant/[id].tsx`・`ScanResultModal.tsx` に追加 |
| S3 | モックが写真に関係なくランダム植物を高い偽の確信度で返すのに「AI認識精度」と表示 | `ScanResultModal.tsx`: モック時はラベルを「一致スコア（デモ）」に、バッジを「デモ判定（ランダム）」にし、「写真の内容に関わらずランダム表示」の注意書きを追加 |

### App Store 設定
- `app.json`: `ITSAppUsesNonExemptEncryption: false` を追加（輸出コンプライアンスの手動プロンプト回避。HTTPS のみ利用のため）
- `package.json`: `typecheck` スクリプト（`tsc --noEmit`）を追加。**現状パスすることを確認済み**
- プロフィール画面に「プライバシーポリシー / 利用規約 / バージョン」表示を追加（URL は `src/constants/app.ts` の定数、要差し替え）

---

## 🔴 残タスク（開発者ご本人の対応が必須）

1. **アイコン / スプラッシュの差し替え**
   現状は空白のプレースホルダー（`assets/README.md` に明記、`icon.png`/`adaptive-icon.png` は約5KB）。Apple は空白アイコンをリジェクトします。仕様は `assets/README.md` 参照（icon 1024×1024 透過なし 等）。

2. **プライバシーポリシーの作成・ホスティング**
   App Store Connect は Privacy Policy URL が必須。作成後、App Store Connect に登録し、`src/constants/app.ts` の `PRIVACY_POLICY_URL` / `TERMS_URL` を実URLに差し替え。

3. **`eas.json` の提出用認証情報**
   `submit.production.ios` の `appleId` / `ascAppId` / `appleTeamId` が `YOUR_...` のまま。実値に置換しないと `eas submit` が失敗します。

4. **App Privacy「栄養ラベル」の設定**
   ※ 実AI導入後はカメラ画像を第三者API（Anthropic）へ送信するため、データ収集・第三者送信の申告が必要になります。

5. **年齢レーティング質問票**
   毒/死の記述・健康関連表現を正直に申告（4+ より上になる想定）。

6. **EAS `projectId` / `owner`**
   初回 `eas build` 実行時に `app.json` に付与されます。

---

## 🔒 セキュリティ（実AI導入時の必須事項）

現状はモック判定のため実害はありませんが、将来 Claude Vision を有効化する際の注意です。

- `EXPO_PUBLIC_CLAUDE_API_KEY` は **クライアントバンドルに埋め込まれ、配布物から抽出可能**（`src/utils/aiRecognition.ts`, `src/utils/claudeAI.ts` が `api.anthropic.com` を端末から直接呼び出す）。`.env.example` 自身も警告済み。
- **実APIを入れる時は必ずバックエンドプロキシ経由**にし、APIキーを配布物に含めないこと。キー漏洩＝課金悪用リスク。

---

## 推奨フォローアップ（任意）

- ~~撮影写真の永続化~~: **PR17で対応済み**。観察を保存するタイミングで `expo-file-system` の `documentDirectory` へコピーするようになり、OSのキャッシュ削除による画像消失リスクが解消（`src/utils/observationPhotoStorage.ts`）。Web はキャッシュ/永続の区別が無いため対象外（no-op）。
- ~~ESLint / テストの導入~~: **PR15で対応済み**（`eslint-config-expo`、CIに追加）。
- **未使用コードの整理**: 一部の未使用スタイル・`Colors` キーが残存（無害）。

### ⚠️ 新規発見（PR17検証中）: `Alert.alert` は Web ターゲットで無音に失敗する
`react-native-web` は `Alert.alert` を実装しておらず、Web（`npm run build:web`／Vercelデプロイ）では確認ダイアログ・選択肢ボタンが一切表示されません（ボタンに紐づくコールバックも呼ばれない）。影響範囲: メモ削除・すべてのデータを削除（`profile.tsx`）、養生メモ削除（`plant/[id].tsx`）、未特定のまま記録する選択肢・再訪日時選択（`scan.tsx`/`plant/[id].tsx`、PR17で追加）、共有前の確認（`ShareCard.tsx`）。
**iOS/Android実機では`Alert.alert`はOSネイティブのダイアログとして正常動作するため、App Store提出（主要ターゲット）には影響しません。** Web版の体験を揃える場合は、これらの呼び出しをクロスプラットフォームな独自モーダルコンポーネントへ置き換える改修が必要（8箇所、複数ファイルにまたがるため独立したPRとして扱うのが適切）。

---

## ✅ 良好な点（維持）

- 免責バナーが全画面＋モーダル＋オンボーディングに表示
- 危険（RED）植物 = トリカブト / スズラン の警告が的確で目立つ
- カメラ許可文字列が具体的で二重宣言、ランタイム許可フローも正常
- 50種のデータは完全でクリーン、型定義も適切
- コミット済みシークレット無し、`.env` は gitignore 済み
