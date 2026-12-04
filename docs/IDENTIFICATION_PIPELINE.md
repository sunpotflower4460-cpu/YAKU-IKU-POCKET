> **Global Plant Brain note (2026-10-06):** 本書は現行/近未来の識別実装仕様です。Active Evidence Identification、Next Best Observation、open-set、calibration、Safety Critical Mode、YAKU-ID Benchmarkを含む長期正本は [global-plant-brain/02_IDENTIFICATION_AND_BENCHMARK.md](./global-plant-brain/02_IDENTIFICATION_AND_BENCHMARK.md) を参照してください。

# 識別パイプライン（IDENTIFICATION_PIPELINE）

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

## 現行の判定処理

1. 同じ株の写真を最大5枚、撮影部位とともに Claude Vision に送ります。運用側のAI連携設定と撮影者の同意が必要です。
2. 種子植物・シダ、コケ植物、緑藻・紅藻を対象に、写真の特徴で支持される種・属・科を提案します。キノコや人工物、識別できる被写体が複数ある場合にはカテゴリー別の案内を出します。
3. 種名候補は、まずアプリの図鑑の学名と照合します。図鑑外の種や属・科は、Catalogue of Life 2026-09-25 XR の分類資料に照合します。GBIF の検索APIに渡すのは学名と階級です。学名・階級・植物の分類群が一致する候補を採用し、同物異名は採用されている学名にまとめます。和名が同じ資料に収録されていれば併記します。 [Catalogue of Life 2026-09-25 XR](https://doi.org/10.48580/dgz9s)
4. 写真から支持できる最も詳しい階級の候補を最大3件表示します。種まで絞り込めない場合は属や科の候補を表示し、花・葉の裏・株全体など次に撮る部位を案内します。
5. 図鑑と照合できた候補の注意情報は、既存の類似種データを使います。外部資料で照合した候補は、未同定の観察記録にメモとして残せます。

分類資料の照合で確かめるのは、名前と分類上の位置です。写った個体の同定や、触れたり食べたりできるかは未確認です。類似種の可能性、写真の不鮮明さ、分類資料の収録範囲によっては、撮影の案内とともに判定を保留します。資料の接続障害時には、写真を保持して再試行を案内します。

## 現行版の検証範囲

- 撮影画像は JPEG または PNG の形式に合う MIME タイプと Base64 本体で送る。形式を確認できない写真があれば送信前に撮り直しを案内する。部位指定は写真が1枚でも送る。
- モデルのスコアは未校正で、同じ分類階級での候補の並び順に使います。アプリの候補は観察や資料との比較に使えます。採取・摂取の判断には専門家による個体の確認が必要です。
- 外部の分類資料は実APIで確認し、画像解析の応答は模擬データで検証しました。実機・実AIによる同定精度は未測定です。実測では、出典と種が確認できる写真を使い、第1候補の正答率、判定保留率、有毒植物を別の植物として返した割合をそれぞれ集計します。類似種、図鑑外、植物以外、特徴が写っていない写真も含めます。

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
  - candidates: PlantScanCandidate[]  // src/types/plantIdentification.ts と互換の形にする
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
