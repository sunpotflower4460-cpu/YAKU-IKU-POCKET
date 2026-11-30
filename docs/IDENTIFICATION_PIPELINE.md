> **Global Plant Brain note (2026-10-06):** 本書は現行/近未来の識別実装仕様です。Active Evidence Identification、Next Best Observation、open-set、calibration、Safety Critical Mode、YAKU-ID Benchmarkを含む長期正本は [global-plant-brain/02_IDENTIFICATION_AND_BENCHMARK.md](./global-plant-brain/02_IDENTIFICATION_AND_BENCHMARK.md) を参照してください。

# 識別パイプライン（IDENTIFICATION_PIPELINE）

> **現行の構成（2026-11-30）**: アプリは `api/identify.ts`（本体は `server/identify.ts`）に写真を送り、サーバーが Claude を呼びます。回答の検査は `src/shared/identification.ts` をアプリとサーバーで共有します。APIキーはサーバーの環境変数のみです。以下の本文にある `claudeAI.ts` とクライアント直接呼び出しは過去の構成です。

> 統合仕様書 §8, §9 準拠。**実装は PR9/PR10/PR14**。本書はアウトライン。

## 原則
LLM一つに写真を送って名前と知識を同時生成させる設計は**禁止**。役割分割したパイプラインにする。

## パイプライン
Capture → Image Quality Gate → Plant/Non-Plant Rejection → Multi-image Species ID → Organ Detection → Regional Flora Prior → Season/Phenology Prior → Taxonomy Normalization → Look-alike & Toxicity Rule Engine → Knowledge Source Aggregation → Candidate Comparison → LLM Explanation Layer → Observation Save。

## 役割
- **A. Vision Provider**：複数画像・部位指定で候補リスト（genus/family fallback, non-plant rejection, confidence, apiVersion）。候補: Pl@ntNet。
- **B. Regional Service**：任意の粗い地域。GBIF/iNaturalist周辺記録。希少種位置は保護。位置なしでも動作。
- **C. Taxonomy Resolver**：学名/accepted/synonym/family/genus/taxonId/和名/旧名。GBIF/POWO/YList。
- **D. Safety Rule Engine**：LLMに任せない。危険/誤食/接触/公的警告。厚労省・消費者庁優先。**PR6で `src/data/safety.ts` として最小実装済**（look-alike）。
- **E. Knowledge Aggregator**：taxonomy/morphology/distribution/phenology/conservation/safety/use/images/stats をカテゴリ別取得。
- **F. LLM Layer**：**検索済み情報の説明に限定**。根拠なき薬効/特徴/断定/安全判定/食用推奨は禁止。sourceID保持。

## 過去の経緯(PR6〜PR23)

> 以下は当時の記録です。`claudeAI.ts` と `src/utils/appMode.ts` は削除済みです。現行版は、利用者の同意がない間は何も送信せず、植物の候補も表示しません（`src/utils/aiRecognition.ts` の `scanPlant()` が `ai_off` を返します）。

実AI(`claudeAI.ts`)は単一プロバイダの最小版で、未特定/失敗を安全に扱う（ランダム不返却・実行時検証・タイムアウト）。PR9で**複数画像＋部位情報を1リクエストで送信**できるように拡張（`src/types/capture.ts`, `recognizePlantWithClaude(photos, apiKey)`）し、「A. Vision Provider」の複数画像要件をClaude単体で部分的に満たしている。PR10で**最大3件のランク付き候補を返す**ように拡張し（`IdentificationCandidate[]`）、`CandidateComparison`（§13）の最小版を`ScanResultModal`に実装。候補ごとの`seasonScore`はローカルで実計算（`isPlantInSeason`）。`regionScore`（位置情報が未収集）と`morphologyScore`（構造化された形態データが未整備）は実データが無いため意図的に未実装。Regional/Taxonomy Resolver/Knowledge Aggregatorはまだ無い（PR14）。撮影品質スコア（sharpness/brightness等の実測）も未実装 — 実測なしに数値を捏造しない方針のため、実装は端末上解析またはバックエンド連携（PR14）を待つ。PR13で、実AI呼び出しは「APIキーの存在」だけでなく「ユーザーの明示的な同意（`aiConsentGiven`）」も必須条件に変更した（`src/utils/appMode.ts`）。

PR23で「Plant/Non-Plant Rejection」（v3 §12 Subject Router）の最小版を実装。**設計上の原則（LLM一つに識別と説明を同時にさせない）とは異なり**、独立した分類器を新設するのではなく、既存のClaude Vision 1リクエストの中に被写体分類（`subjectCategory`）を先に出力させ、`vascular_plant`（種子植物・シダ植物）と判定された場合のみ候補マッチングへ進む設計にした（`src/types/subject.ts`, `src/utils/claudeAI.ts`）。理由: 別プロバイダの分類器を追加するとAPIコスト・レイテンシが増え、この環境では新規の分類特化モデルの精度を検証する手段も無いため。`vascular_plant`以外（コケ・地衣類/藻類/枯死・加工品/キノコ/昆虫/動物/食材加工品/人工物/複数被写体/判定不能）は`out_of_scope`として、カテゴリ別の正直な案内文とともに返す。未知・未対応のカテゴリ文字列は`unclear`にフォールバックし、`vascular_plant`だと決して誤認しない。将来、真に独立した被写体分類器（例: 軽量ローカルモデル）を導入する場合はこの制約を解消できる。

## 現行版の検証範囲

- 撮影画像は JPEG または PNG の形式に合う MIME タイプと Base64 本体で送る。形式を確認できない写真があれば送信前に撮り直しを案内する。部位指定は写真が1枚でも送る。
- 候補は図鑑の1項目に照合でき、モデルのスコアが応答仕様に合うものだけを表示する。スコアは未校正なので内部の並び順に使う。候補画面では、照合後も採取・摂取には使えないことを表示する。
- Webの撮影データは公開資料の写真を用いた仮想カメラと模擬応答で確認した。実APIと実機の同定精度は未測定。実測時は出典と種が確認できる写真を使い、第1候補の正答率、判定保留率、有毒植物を別の植物として返した割合をそれぞれ集計する。通常の写真に加え、類似種、図鑑外、植物以外、特徴が見えない写真を含める。

## PR14 判断保留の理由と、着手時の設計メモ
PR14（バックエンド・実AI連携）はこの開発環境（サーバーをデプロイできない・外部APIキー/契約が無いコードのみのサンドボックス）では実装しないことにした。理由は「動いているように見えて実際は繋がっていない」機能を作り込むと、本プロジェクトの「捏造しない」原則に反するため。以下は、バックエンド環境が用意でき次第そのまま着手できるよう、要件を先出ししたものです（実装済みコードではありません）。

### 最小プロキシAPIの契約案
```
POST /api/identify
Request:
  - images: string[]  // base64 or signed upload URLs, MAX_CAPTURE_PHOTOS(5)枚まで
  - organs: PhotoOrgan[]  // src/types/capture.ts と揃える
  - clientRequestId: string  // 同一リクエストの重複送信防止
Response:
  - candidates: IdentificationCandidate[]  // src/types/observation.ts と互換の形にする
  - unidentified: boolean
  - apiVersion: string
```
- **APIキーはサーバー環境変数のみに置き、クライアントには一切渡さない**（現行の`EXPO_PUBLIC_CLAUDE_API_KEY`直呼び出しを廃止する）
- レート制限: IP/デバイスID単位、同一画像ハッシュの連投は短時間で弾く
- 画像は受信後にリサイズ・EXIF除去してから外部APIへ転送（プライバシー・帯域対策）
- タイムアウト・エラー時は必ず`unidentified`または明示的なエラーを返し、フォールバックでランダム候補を作らない（既存のクライアント側原則をサーバー側にも適用）

### 位置情報同意フロー（Regional Service用）
- 位置情報は**オプトイン**。同意していない場合は`regionScore`を計算せず、UI上も「地域情報なしで判定」であることを明示
- 収集する場合も粗い精度（市区町村レベル等）に丸め、希少種の詳細位置は保存・表示しない

### Taxonomy Resolver / Knowledge Aggregator
- GBIF/POWO/YList等への問い合わせ結果はサーバー側でキャッシュし、`sourceRefs`（`src/types/plantDefinition.ts`）に出典・取得日時を必ず記録
- `PlantDefinition.reviewStatus` を `'expert'` に更新する際は、出典を確認し、専門家がレビューした記録を残す
