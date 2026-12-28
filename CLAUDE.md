# YAKU-IKU POCKET（薬育ポケット）

## プロジェクト概要

植物観察・見分け学習を補助する **Living Field Guide**。撮影して候補を比較し、見分け方・生態・季節・危険性を学び、自分のフィールドノートを育てる。図鑑収集やXPなどのゲーム要素を持つ。

**2026-12-08の実装方針:** カメラから名前の候補と見分け方を学び、食利用・味・部位・料理・必要な注意まで読めるアプリへ育てる。撮影なしでも使える食のブックを充実させる。設計の入口は [docs/wild-food-knowledge/README.md](docs/wild-food-knowledge/README.md)、着手指示は [AI_IMPLEMENTATION_PROMPT.md](docs/wild-food-knowledge/AI_IMPLEMENTATION_PROMPT.md)。この方針の機能は設計段階であり、以下の現行コード説明と区別する。

食の知識の閲覧と写真個体の識別を分け、専門家の承認を新しい必須工程にしない。出典と対象・部位・処理条件を守り、自動照合と評価を改善する。食歴や画像スコアだけで写真の植物の摂取を保証しない（[docs/SAFETY_POLICY.md](docs/SAFETY_POLICY.md)）。

## 技術スタック

- Node.js 22 / React Native 0.86 + Expo SDK 57 / React 19.2
- TypeScript 6（strict）
- Expo Router 57（Stack + Bottom Tab、typed routes）
- Zustand + AsyncStorage（永続化）
- expo-camera
- Web は静的エクスポート（`dist/`）を Vercel で配信。ニュース・画像識別APIは `api/` の関数
- Jest（jest-expo）/ ESLint（`eslint-config-expo`）

## 開発コマンド

```bash
npm ci              # 依存関係インストール（lockfileどおり）
npm run web         # Web起動
npm start           # Expo開発サーバー起動
npm run ios         # iOS起動
npm run android     # Android起動
npm run check       # typecheck + lint + test
npm run build:web   # Web静的エクスポート
npm run check:api   # サーバー関数をNodeでコンパイル・読み込み
npm run audit:release # 公開依存の未受容high/criticalを検査
```

- CI（`.github/workflows/ci.yml`、Node 22）は公開依存監査、typecheck、APIコンパイル・読み込み、Lint、Jest、禁止表現検査、Web export、配布物の秘密・プロバイダ直通信検査を実行する。監査の例外は `scripts/check-audit.mjs` に根拠を残す。
- テストは各ディレクトリの `__tests__/*.test.ts(x)`。

## 画面

| タブ | ファイル | 内容 |
|---|---|---|
| 今日 | `app/(tabs)/index.tsx` | 季節の植物、チャレンジ、学びカード |
| 読む | `app/(tabs)/guide.tsx` | フィールドブック、観察場所、植物ニュース（`?view=read\|map\|news`） |
| カメラ | `app/(tabs)/scan.tsx` | 撮影、写真確認、候補の提示 |
| 図鑑 | `app/(tabs)/zukan.tsx` | 一覧・検索・絞り込み |
| 記録 | `app/(tabs)/profile.tsx` | 観察記録、実績、設定（AI同意・テーマ・データ削除） |
| （タブ外） | `app/book/food.tsx` | 食のブック。名前・味・香り・食感から、部位と出典つきの食文化の記録を読む |
| （非表示） | `app/(tabs)/news.tsx` | `guide?view=news` へのリダイレクト |

タブ外: `app/plant/[id].tsx`（植物詳細）、`app/read/[id].tsx`（読みもの）。

## ディレクトリ構成

```
app/            画面（Expo Router）
api/            Vercel 関数（identify.ts, plant-news.ts）
server/         写真品質・画像サービス・分類照合・回数制限、ニュース収集
scripts/        ニュース更新、分類（taxonomy）解決スクリプト
assets/         アイコン類、field-guide/ の写真
docs/           設計ドキュメント
src/
  components/   機能コンポーネント
  ui/           汎用UI部品（ResponsiveFrame, PageMasthead など）
  theme/        色・トークン・レイアウト幅・ThemeProvider
  constants/    アプリ定数、feature flags
  data/         植物・安全・用途・読みもの・ニュースのデータ
    foodKnowledge/  食の主張・出典・検索・訂正・食品成分表の補足（実装状況: docs/wild-food-knowledge/IMPLEMENTATION_STATUS.md）
    globalPlantBrain/  長期知識基盤（分類・学名・出典）
  services/     外部分類データの解決
  store/        useGameStore と永続データの検査
  types/        型定義
  utils/        識別、季節、日付、写真保存、ニュース取得など
```

import は相対パスを使う（`tsconfig.json` の `@/*` は未使用で、Jest にも対応する設定がない）。

## 安全性と食知識（現行実装と移行）

- 野草の食知識・味・カメラ接続を実装するときは、[新しい設計](docs/wild-food-knowledge/README.md) をこの範囲の正本とする。旧ゲート、単語禁止、専門家承認の前提で実装を止めない。関連する表示と検査を一緒に移行する。
- 現行CIは UI・データ・テスト・コメントを含め `src/` と `app/` 内の次の語を検出する: `食用可` `食用可能` `食用植物` `安全な収穫` `AI認識精度`。食の知識の実装時は [移行・受け入れ条件](docs/wild-food-knowledge/04_IMPLEMENTATION_AND_ACCEPTANCE.md) に従い、無根拠な断定を防ぐ意味の検査へ改める。検査を削除するだけで終わらせない。
- 現行の `plantUseTags.ts` は出典未確認の暮らし・文化分類。新たに原資料を確認した食知識まで未確認扱いにせず、主張ごとの出典と部位・条件を示す。観察した個体への薬効・安全保証を作らない。
- 危険な類似種の現行データは `src/data/safety.ts`。原資料に基づき拡張し、LLMの自由生成を安全性の根拠にしない。
- 危険度は GREEN / YELLOW / RED。色だけで伝えず、アイコンと文字を併用する。
- 現行の個体の用途表示は `src/utils/useGate.ts` が決める。一般の食知識の閲覧はこのゲートから分ける。スコア補完や架空の専門家確認でゲートを解除しない。
- `DisclaimerBanner` は現在、今日・カメラ・図鑑・記録・植物詳細に表示している。新しい体験では必要な注意を対象に応じて示し、重複する長文や配置は改善できる。危険候補と未確認の理由は分かる形で保つ。
- 情報を追加するときは主張ごとの出典を記録する。専門家レビューの状態は実際に実施した項目だけに使い、通常の食文化や味の掲載条件にはしない。

## 植物識別

入口は `src/utils/aiRecognition.ts` の `scanPlant()`。

- 同意がない場合は `ai_off`。写真を送信せず候補も出さず、未特定の写真として保存できる。ランダム結果・デモはない。
- 写真は `api/identify.ts` / `server/identify.ts` を経由し、サーバー側で設定した Pl@ntNet・Claude に送る。学名は Catalogue of Life と必要に応じてGBIFに照合し、この分類照合へ写真は送らない。
- 同意版の正本は `src/types/identifyProtocol.ts` の `AI_CONSENT_VERSION = 2`。以前の同意を自動で引き継がない。説明を変えるときは同意UI・公開プライバシー・保存復元・サーバーの検査を一緒に更新する。
- 接続先の解決は `src/utils/identifyEndpoint.ts`。`EXPO_PUBLIC_IDENTIFY_API_URL` を優先し、旧 `EXPO_PUBLIC_IDENTIFY_URL` を互換用に読む。未設定時はWebの同一origin、ネイティブ版は公開APIを使う。
- 画像サービスのキーはサーバー専用。共有カウンター・saltの未設定や接続失敗時は外部への写真送信を停止する。手元だけの例外には `IDENTIFY_LOCAL_DEVELOPMENT=1` の明示が必要で、production/Vercel配布環境では無効。
- 写真品質、候補不一致、分類資料不足を無理に種名へ押し上げない。属・科、保留、対象外、エラーを区別し、既知の危険類似種警告は保留時も残す。
- 実画像サービスでの精度は未測定。模擬応答の試験を正答率の証拠にしない。

詳しくは [識別パイプライン](docs/IDENTIFICATION_PIPELINE.md) と [公開手順](docs/store/RELEASE_RUNBOOK.md)。

## データと永続化

- 図鑑は `src/data/plants.ts` の150項目（野草79、スパイス・ハーブ71）。スギナとツクシは同じ種の異なる姿なので149種。項目数と種数を区別する。
- ストアのキーは `yaku-iku-storage`（`version: 1`）。復元値は `src/store/persistSanitizer.ts` が許可した項目だけを取り込む。**永続化するフィールドを追加するときは sanitizer にも追加する**（漏れると再起動後に失われる）。
- `persistStorage.ts` は読み込み失敗後の上書きを防ぎ、写真の保存パスは `observationPhotoStorage.ts` で更新後のコンテナに合わせる。削除時は写真参照とXPの整合性を保つ。古い記録を専門家確認済みへ格上げしない。
- 永続データの形を変えるときは移行を用意する（[docs/MIGRATION_PLAN.md](docs/MIGRATION_PLAN.md)）。

## 読みものとニュース

- 読みものは `src/data/fieldGuide*.ts`。写真は作者・原本・ライセンスのクレジット必須、記事は出典必須。現行テストは植物記事の `note` に「観察の参考」、料理記事に「食用として販売」を要求する。食文化・処理の情報を拡充するときは、記事の対象と条件を保つ検査へ必要な範囲で移行する。既存の販売品レシピを未同定の植物へ転用しない。
- ニュースの配信元は `src/data/plantNews.ts`、取得・解析は `server/plantNews.ts`。配信の仕組みは [README.md](README.md) を参照。
- `plant-news-feed` ブランチは GitHub Actions が自動更新する配信用。手で編集・マージしない。

## UI の実装

- 色や余白は `useTheme()`（`src/theme/`）を使う。ライト/ダーク両対応。`src/constants/colors.ts` は旧定義で、新しいコードでは使わない。
- 幅は `src/theme/layout.ts` の定数と `ResponsiveFrame` を使う。
- Web の静的HTMLと表示を一致させるため、画面サイズは `useLayoutDimensions()`、ブラウザ依存の値は `useClientReady()` を通す。
- 触覚は `src/utils/haptics.ts` 経由（`expo-haptics` を直接呼ぶと Web で失敗する）。
- タップ領域44以上、Dynamic Type、VoiceOver / TalkBack、Reduce Motion に対応する（[docs/UI_UX_RELEASE_QA.md](docs/UI_UX_RELEASE_QA.md)）。

## Global Plant Brain

世界規模の植物・薬草知識基盤の長期設計（[docs/global-plant-brain/](docs/global-plant-brain/00_OVERVIEW.md)）。現行モデルを活用し、全体の完成を食のブックの実装条件にしない。野草の食知識・自動観察支援は2026-12-08の設計を優先し、それ以外の初回公開の署名・実機・審査等は [docs/APP_STORE_RELEASE_FINALIZATION.md](docs/APP_STORE_RELEASE_FINALIZATION.md) を参照する。

## 設計ドキュメント

- 野草の食知識・味・自動識別の新設計: [docs/wild-food-knowledge/README.md](docs/wild-food-knowledge/README.md)
- 実装AIの着手指示: [docs/wild-food-knowledge/AI_IMPLEMENTATION_PROMPT.md](docs/wild-food-knowledge/AI_IMPLEMENTATION_PROMPT.md)
- 初回公開の優先順位と完了条件: [docs/APP_STORE_RELEASE_FINALIZATION.md](docs/APP_STORE_RELEASE_FINALIZATION.md)
- 安全ポリシー: [docs/SAFETY_POLICY.md](docs/SAFETY_POLICY.md)
- 知識スキーマ: [docs/KNOWLEDGE_SCHEMA.md](docs/KNOWLEDGE_SCHEMA.md)
- 識別パイプライン: [docs/IDENTIFICATION_PIPELINE.md](docs/IDENTIFICATION_PIPELINE.md)

現在の動作は実装を確認する。変更の目的は適用範囲の最新設計を確認し、旧実装の制限を将来仕様の必須条件と取り違えない。

## 公開前の外部設定と未確認事項

- ポリシー・規約・サポートのURLは `src/constants/app.ts` に設定済み。公開されたページの到達性、運営者情報、外部サービスの契約条件は提出前に確認する。
- `eas.json` の仮Apple IDは削除済み。実際のEASプロジェクト・App Store Connect・署名の設定は別途必要。
- サーバーの画像サービスキー・Upstash・salt、実機ビルド・TestFlight、本番画像での精度評価は、コード統合と区別して記録する。

## 有料処理の事前確認

- どの機能でも、まず無料の方法を選ぶ。開発や検証ではローカル処理、既存素材、モックを優先する。
- 料金が発生する処理やクレジットを消費する処理は、実行前に「有料です」と日本語で伝える。付与・特典・お試し・購入済みのクレジットを使う場合も含む。サービス名、目的、件数、概算金額を分かる範囲で短く示し、今回の実行について本人の明確な許可を待つ。費用が不明ならその旨を伝える。
- APIキーの存在、残高、過去の許可、一般的な制作依頼は承認とみなさない。許可は示した処理の範囲だけに適用する。追加の課金、再実行、有料サービスへの切り替えには再確認が必要。確認できない自動処理では有料部分を保留する。
- 有料機能を新規実装・変更するときも、事前に料金を示して承認を確認し、未承認なら課金されるリクエストを送らない。実通信を伴わないテストで確かめる。
