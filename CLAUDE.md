# YAKU-IKU POCKET（薬育ポケット）

## プロジェクト概要

植物観察・見分け学習を補助する **Living Field Guide**。撮影して候補を比較し、見分け方・生態・季節・危険性を学び、自分のフィールドノートを育てる。図鑑収集やXPなどのゲーム要素を持つ。

**「食べられるかを判定する道具」ではない。** 安全性は食用可否の断定ではなく、危険を避けるための知識として提供する（[docs/SAFETY_POLICY.md](docs/SAFETY_POLICY.md)）。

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
    globalPlantBrain/  長期知識基盤（分類・学名・出典）
  services/     外部分類データの解決
  store/        useGameStore と永続データの検査
  types/        型定義
  utils/        識別、季節、日付、写真保存、ニュース取得など
```

import は相対パスを使う（`tsconfig.json` の `@/*` は未使用で、Jest にも対応する設定がない）。

## 安全性（変更時は必ず守る）

- 次の語は UI・データ・テスト・コメントを含め `src/` と `app/` に書かない（CIが検出して失敗する）: `食用可` `食用可能` `食用植物` `安全な収穫` `AI認識精度`
- 観察結果から摂取・採取を推奨しない。図鑑の用途タグは `plantUseTags.ts` の暮らし・文化分類に限定し、根拠未確認と表示する。固定の健康記事は出典と限界を示し、観察した個体への薬効・安全性に結び付けない。
- 危険な類似種の真実源は `src/data/safety.ts`。LLMに安全性を判定させない。
- 危険度は GREEN / YELLOW / RED。色だけで伝えず、アイコンと文字を併用する。
- 用途情報の表示範囲は `src/utils/useGate.ts` が決める（同定状態・入手経路・類似種・危険度）。AIの確信度では開放しない。
- `DisclaimerBanner` は今日・カメラ・図鑑・記録・植物詳細に表示している。読みものでは記事の `note` で注意を示す（植物・料理の記事は必須）。
- 情報を追加するときは出典を記録する。専門家レビュー済みの項目だけを `reviewStatus: expert` にする。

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

- 読みものは `src/data/fieldGuide*.ts`。写真は作者・原本・ライセンスのクレジット必須、記事は出典必須。植物記事の `note` には「観察の参考」、料理記事の `note` には「食用として販売」を含める（テストで検査。料理の材料は販売品が前提）。
- ニュースの配信元は `src/data/plantNews.ts`、取得・解析は `server/plantNews.ts`。配信の仕組みは [README.md](README.md) を参照。
- `plant-news-feed` ブランチは GitHub Actions が自動更新する配信用。手で編集・マージしない。

## UI の実装

- 色や余白は `useTheme()`（`src/theme/`）を使う。ライト/ダーク両対応。`src/constants/colors.ts` は旧定義で、新しいコードでは使わない。
- 幅は `src/theme/layout.ts` の定数と `ResponsiveFrame` を使う。
- Web の静的HTMLと表示を一致させるため、画面サイズは `useLayoutDimensions()`、ブラウザ依存の値は `useClientReady()` を通す。
- 触覚は `src/utils/haptics.ts` 経由（`expo-haptics` を直接呼ぶと Web で失敗する）。
- タップ領域44以上、Dynamic Type、VoiceOver / TalkBack、Reduce Motion に対応する（[docs/UI_UX_RELEASE_QA.md](docs/UI_UX_RELEASE_QA.md)）。

## Global Plant Brain

世界規模の植物・薬草知識基盤の長期設計（[docs/global-plant-brain/](docs/global-plant-brain/00_OVERVIEW.md)）。現行の `Plant` / `PlantDefinition` / `Observation` は作り直さず残す。初回 App Store 公開の判断では [docs/APP_STORE_RELEASE_FINALIZATION.md](docs/APP_STORE_RELEASE_FINALIZATION.md) が優先される。

## 設計ドキュメント

- 初回公開の優先順位と完了条件: [docs/APP_STORE_RELEASE_FINALIZATION.md](docs/APP_STORE_RELEASE_FINALIZATION.md)
- 安全ポリシー: [docs/SAFETY_POLICY.md](docs/SAFETY_POLICY.md)
- 知識スキーマ: [docs/KNOWLEDGE_SCHEMA.md](docs/KNOWLEDGE_SCHEMA.md)
- 識別パイプライン: [docs/IDENTIFICATION_PIPELINE.md](docs/IDENTIFICATION_PIPELINE.md)

ドキュメントと実装が食い違う場合は実装を確認する。

## 公開前の外部設定と未確認事項

- ポリシー・規約・サポートのURLは `src/constants/app.ts` に設定済み。公開されたページの到達性、運営者情報、外部サービスの契約条件は提出前に確認する。
- `eas.json` の仮Apple IDは削除済み。実際のEASプロジェクト・App Store Connect・署名の設定は別途必要。
- サーバーの画像サービスキー・Upstash・salt、実機ビルド・TestFlight、本番画像での精度評価は、コード統合と区別して記録する。
