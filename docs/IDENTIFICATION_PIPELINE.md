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

1. 同じ株の写真を最大5枚、撮影部位とともに画像解析サーバーに送ります。解析の利用には利用者の同意が必要です。
2. 端末での変換やサーバーでの読み取りに失敗した写真、極端に暗い写真、白飛びや細部不足の写真、同一写真を除きます。使える写真で判定を続け、画面に除いた写真番号と理由を表示します。撮影画面から理由と撮り直し方を確認し、その写真を同じ位置で入れ替えられます。画像判定サービスへの送信前にJPEGに再変換し、位置情報を含む画像メタデータを落とします。
3. 世界の植物を対象とする Pl@ntNet からは属・科の候補と、写真ごとに自動で検出した部位を受け取ります。Claude Vision は候補の学名、花や実が見える写真番号、次の撮影部位を提案します。設定済みの各サービスに1回ずつ問い合わせます。 [Pl@ntNet 仕様](https://my.plantnet.org/doc/api/identify)
4. 図鑑の学名と、確認済みの別名を照合します。図鑑外の候補は Catalogue of Life 2026-09-25 XR の完全一致検索を使い、交雑種の学名や分類上の品種（f.）も扱います。検索に接続できないときは、同じリリースをGBIF経由で照合します。候補の学名だけを送り、照合時に分類階級と所属を確認します。 [Catalogue of Life 2026-09-25 XR](https://doi.org/10.48580/dgz9s)
5. 同じ学名が複数の分類に使われているときは、共通の属・科まで表示できるかを調べます。亜種・変種・分類上の品種は、両方の画像判定が同じ分類を候補に挙げた場合に表示します。有力な学名が確認できない場合は、属・科の直接判定も活用します。
6. 図鑑に登録された危険な植物や有毒な類似種が候補に上がったときは、2つの画像判定が同じ候補を支持し、同じ写真で花または実を確認したかを照合します。特徴が足りない場合は近い属・科を表示するか、判断を保留して撮り足す部位を案内します。属や科、図鑑外の候補は、未同定の観察のメモとして残せます。

種候補を表示するときのスコア差は、サービスごとに適用する暫定条件です。画面に確率として表示していません。分類資料との一致で確かめるのは学名と分類上の位置です。写った個体を利用する際は、専門家による確認が必要です。

## 実AIを使う設定

- アプリの配布用設定は `EXPO_PUBLIC_IDENTIFY_URL` です。同じホストのWebでは `/api/identify`、ネイティブアプリや別ホストのWebでは中継APIのHTTPS URLを指定します。別ホストのWebを許可する場合は、中継サーバーに `IDENTIFY_ALLOWED_ORIGINS` を設定します。
- 中継サーバーに `PLANTNET_API_KEY` または `ANTHROPIC_API_KEY` を設定します。両方を設定すると、1回の解析で両サービスの候補を照合します。片方が接続できない場合は、応答したサービスの判定を使えるときに続行します。
- 本番では共有の利用回数管理を有効にします。`UPSTASH_REDIS_REST_URL`、`UPSTASH_REDIS_REST_TOKEN`、管理者が生成した `IDENTIFY_RATE_SALT` を中継サーバーに設定します。カウンターを利用できない場合は画像を外部に送る前に停止します。運用側で `IDENTIFY_LIMIT_PER_DAY` を契約と予算に合わせて設定できます。
- 新しい写真の送信先を説明するため、以前同意した利用者にも設定画面で改めて同意が必要です。APIキーはサーバー側に置きます。旧ビルドで公開プレフィックス付きのキーを使っていた場合は、配布されているキーを失効させます。

## 検証範囲

- 写真から判定までの経路は、実際の写真・分類データと画像サービスの模擬応答を使って確認します。亜種・変種、別名、照合不成立、類似種への注意、暗さやぼけによる写真の除外を検証します。
- 実機と実AIによる同定精度は未測定です。実測には、出典と種が確認できる写真で、第1候補の正答率、判定保留率、有毒植物を別の植物として返す割合を集計します。類似種、図鑑外、植物以外、特徴が写っていない写真も含めます。

### 位置情報同意フロー（Regional Service用）
- 位置情報は**オプトイン**。同意していない場合は`regionScore`を計算せず、UI上も「地域情報なしで判定」であることを明示
- 収集する場合も粗い精度（市区町村レベル等）に丸め、希少種の詳細位置は保存・表示しない

### Taxonomy Resolver / Knowledge Aggregator
- GBIF/POWO/YList等への問い合わせ結果はサーバー側でキャッシュし、`sourceRefs`（`src/types/plantDefinition.ts`）に出典・取得日時を必ず記録
- `PlantDefinition.reviewStatus` を `'expert'` に更新する際は、出典を確認し、専門家がレビューした記録を残す
