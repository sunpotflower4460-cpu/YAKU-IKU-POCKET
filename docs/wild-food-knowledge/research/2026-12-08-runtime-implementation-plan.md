# 第6版の追加監査：B1/B2/C1を現行ランタイムへ接続する最小契約

**基準の区別:** この監査はPR #73より前のコードを基準とする。PR #73で追加された表示・往復・評価helperは [最新の差分監査](2026-12-08-pr73-delta.md) を優先して接続し、実装済みの機能を未実装へ戻さない。送信・保存等の未変更部分は引き続き本契約の対象である。

更新：2026-12-08。これは実装計画と未実行fixtureの仕様であり、アプリの修正完了報告ではない。リポジトリは読み取りだけで確認した。

読取checkout：`food-guide-design-v4`、HEAD `3b58503dec4c297ad6b14f71ab55f8bfee855fc9`、tree `60d341dbb56ab2f28efbe58ae34bae9f0f0588df`。親の確認ではPR #71の `cde9325` とtreeが同一。`b63d3e`からこのtreeまでの `app/`、`src/`、`server/`、`.github/workflows/ci.yml` の差分は0。以下の行番号はこの実行コードに対応する。

## 1. 既に決まっていることと、今回具体化すること

既存入口、01〜10章、v4表示参照の目的は維持する。専門家承認を一般知識の閲覧条件にしない、写真から食用・薬用を保証しない、食歴と材料条件を分ける、観察IDで履歴を開く、共有文字列も検査する、という方針は新規提案ではない。

今回埋めるのは、**その方針を現在の状態管理と非同期処理へどう渡すか**である。B1だけを完成させて今回の製品改善全体を完了扱いにせず、B1・B2・C1、U1の小さな更新確認、採用する表示に必要なN1、C2のオフライン準備までを進める。実画像APIや未承認の費用だけが必要な部分を、独立して未実施とする。

| 既設計の契約 | 実行コードでまだ決まっていない接続 |
|---|---|
| WF-47/48：今回・保存済み・一般知識を分ける | 下書きの所有者、寿命、ルート参照、どの結果版へ戻るか |
| WF-52/53：共有条件と利用者選択を保持する | 実際のcomponent・shareText・保存・検索が使うselectorと版 |
| 同意を維持し、古い応答を混ぜない | encode中の撤回、二重開始、遅延response/finallyの採用条件 |
| WF-21/56：移行で過去を格上げせず、知識を更新する | 保存のreceipt、schema不明時の扱い、写真参照・XP・exportの整合 |
| 写真ID・根拠・provider版を保持する | 送信のindex変換、候補IDの名前空間、現APIが返さない情報の扱い |

## 2. 重大な未解消箇所を五つに絞る

### R1：同意と写真集合が変わった後も、古い非同期処理が送信・反映できる

**根拠**：`app/(tabs)/scan.tsx:366–385,503–526` は主に `dataResetCount` を検査する。capture/saveには同期的なin-flight refがあるが、identifyには同等のrefがない。`src/utils/aiRecognition.ts:95–132` は入口のboolで同意を一度確認し、複数の画像変換をawaitした後でfetchする。外からのAbortSignalや同意の再確認を受けない。`useGameStore.ts:426–427` の同意変更は通常のデータリセットとは別である。

**具体的な危険**：変換中にプロフィール側でAI同意を取り消しても、その変換が返れば送信処理へ進み得る。現在の画面のリセットガードは結果の採用を止めるが、すでに始まった `scanPlant()` 内の送信を止めるガードではない。新しいC1下書きや再試行を導入すると、遅いAの応答やfinallyで新しいBの画面状態を上書きする経路も生じる。

**最小契約**：一回の要求は `draftId / inputRevision / requestId / consentEpoch / resetEpoch` と不変の入力写真参照を持つ。送信直前と結果反映直前に同じ世代か検査する。入口の同期refで二重開始を防ぎ、入力変更・下書き破棄・同意撤回・リセットで外部Signalをabortする。古いfinallyは現在のbusy状態を書き換えない。画面のblurを無条件に下書き破棄とせず、候補から読書へ移る操作を区別する。

同意をoff→onに戻しても、以前の要求を復活させないため、同意文面の版と操作の世代は別にする。送信済み通信のabortはbest effortであり、送信した写真を外部から回収できたとは表示しない。撤回後も一般のブックは利用でき、既存の保存履歴を自動削除しない。

### R2：下書きを現在のGameStoreへ無造作に追加すると、未保存データが永続化される

**根拠**：`scan.tsx:145–165` は写真・結果・選択をscreen内stateに持つ。一方 `useGameStore.ts:621` の `partialize` は除外した四項目以外の残余stateを保存する。新しいdraftフィールドを追加しただけでは、それも保存対象になる。`app/read/[id].tsx:37` と `app/plant/[id].tsx:78` は、現在は観察文脈を解決しない。

**最小契約**：C1用の一つの下書き領域は非永続にする。既存storeを拡張するなら保存の明示的な除外を伴う。より局所的には、小さな非persistのZustand storeまたは既存navigationに沿うcontextでよい。新しいDBや複数下書きの同期機構は不要。

下書きは撮影開始から保持し、知識を開いて戻る間は同じ参照を維持する。新しい観察開始、明示的破棄、全データ削除、プロセス終了で失効する。外部リンク・再起動で参照が失われたら、その旨を示して一般知識を開く。別の観察や同じ植物のlatestScanで補わない。保存・XP・同意操作を「知識を読む」の実装に流用しない。

### R3：保存した観察のID、保存成功、schema移行の境界がC1に足りない

**根拠**：`useGameStore.ts:359–405,440–458` は内部でIDを生成しても、呼出元へ返すのは `'saved'` 等である。`scan.tsx:577–620` は保存後にplantIdだけで遷移する。`persistSanitizer.ts:122–161` は許可フィールドだけを再構築し、`useGameStore.ts:609–620` はversion1・migrate/mergeの両方でsanitizeする。`persistStorage.ts:39–46` のディスク書込み結果は非同期通知で、メモリの保存成功とは別である。

**最小契約**：保存操作には不変のassessmentと選択を渡し、成功receiptにその操作で作成したobservationIdを返す。戻り値の形は選べるが、保存後に `scanHistory[0]` やplantId検索でIDを推測しない。同じ保存操作の再実行は二重の記録・XPを作らない。新しい知識の閲覧や版更新は保存操作ではない。

現行のメモリ反映と非同期永続化を全面的なトランザクション基盤に変える必要はない。ただし `'saved'` をディスク同期済みの証明にしない。現在の書込み失敗通知を維持し、失敗後の再試行で同じメモリ記録へ二重加算しない。ディスク確認済みという表示を新設するなら、その保存要求のackまで結び付ける。

`ScanRecord` と `UnidentifiedObservation` にassessmentを保持する場合は、store・sanitizer・version移行・削除・書き出しを同じ変更に含める。壊れた新assessment一件のために、正常な旧record・写真・XPまで削除しない。旧データで存在しない候補根拠や版を補完しない。未知の将来schemaを現在の型へ無言で読み替えて上書きせず、元の保存物を保護して読み取れる一般知識を残す。

### R4：本文・検索・共有・読み上げの意味を統一するselectorが未定義

**根拠**：`plantFieldProfiles.ts:33–52` は観察プロフィール、`fieldGuide.ts:627–748` は記事と検索、`ScanResultModal.tsx:144–155` は独自の共有文を作る。本文検索の `indexedSections` は `article.id` のみをcache keyにする（`fieldGuide.ts:680–686,718`）。静的記事を再ビルドする現状ではそれでよいが、主張の版を差し替えるU1や派生する味の索引では版の扱いが必要になる。

**最小契約**：少数の公開claim・材料・出典・分類対応から、一つの `FoodKnowledgeView` 相当を導出する純粋selectorを持つ。名称やファイルは選べる。知識の正本をUIごとに複製せず、主張ID/版、材料、対象、必要条件、出典系列をまとまりで渡す。

「同一projection」は全画面が同一の長文を出す意味ではない。screen、検索の一致理由、共有text、accessibility用の短文が、同じclaimと必要条件を参照する意味である。文字数制限に収まらなければ、条件付きの主張単位を本文リンクに置き換え、条件だけ切り落とさない。

初期U1は静的bundleの版と小さな置換fixtureでよい。全文検索は検索のまま残し、味・部位の絞込みは同じ材料・調理条件に対応する公開claimから作る。「苦味は未確認」から苦味タグを作らず、根の味と葉の料理を同じページという理由でAND結合しない。共有・検索は現在の知識版を参照し、保存当時の同定状態を更新しない。

### R5：要求・候補・写真・知識のIDと版を同じ値として扱わない

**根拠**：`scanCandidateId()` はローカルplantIdまたは `col:{id}`（`plantIdentification.ts:66–68`）。`CapturedPhoto` はIDを持つが、`IdentifyPhoto` はdata/organのみ（`capture.ts:23–28`、`identifyProtocol.ts:9–13`）。clientは `uploadedIndices` で除外前後を戻す（`aiRecognition.ts:107–149`）。serverの `PreparedPhoto` はimage/organのみで、現在の `IdentificationReview` はproviders/mode/cautionPlantIdsが中心である。

**最小契約**：候補のキーはassessment内で解決し、同じp番号やCOL番号が別の要求にも出たことを「同じ観察の結果」と扱わない。入力写真の集合・順序・organの版を要求に固定する。写真を取り直すと新photoIdまたは新inputRevisionになり、古い結果の根拠を現在の配列indexへ読み替えない。

現APIが返さない候補別の根拠写真、provider失敗理由、実モデル版を推測しない。送った写真集合は保存できるが、それを全候補の形態根拠として断定しない。`review.providers` にないproviderを「失敗」と決めず、meta未提供なら未提供とする。追加metadataが必要な範囲だけprotocol/serverを拡張する。

`usedRealAI:true` は現在、`invalid_request` や `not_configured` の早期returnにも付く（`aiRecognition.ts:102–105`）。この既存フラグを実API呼出し数・課金・精度評価の証拠にしない。要求したモデル名と、応答が報告したモデル版も分け、不明値を現在の設定で埋めない。

## 3. 最小のデータ契約と処理責任

以下の名称は提案であり、新しい汎用フレームワークの導入要求ではない。現行型に相当情報があれば再利用する。

### 3.1 一時状態

```ts
type ReadingContext =
  | { kind: 'knowledge' }
  | { kind: 'draft'; draftId: string; assessmentId: string; candidateKey: string }
  | { kind: 'saved'; observationId: string; candidateKey?: string };

type IdentifyRunContext = {
  draftId: string;
  inputRevision: number;
  requestId: string;
  resetEpoch: number;
  consentEpoch: number;
  consentVersion: number;
  inputPhotoRefs: readonly { photoId: string; organ: PhotoOrgan; ordinal: number }[];
};
```

- `inputRevision`：写真の追加・削除・置換・順序・器官ラベル・選択対象を変更した時に更新。読書や候補の選択だけでは更新しない。
- `requestId`：同じ入力を再要求しても新しくする。結果の採用とfinallyの所有者確認に使う。
- `assessmentId`：採用された正規化結果の一つの版。providerスコアやユーザー選択とは別。
- `candidateKey`：そのassessmentの候補内で解決する。現行 `scanCandidateId` の値を再利用できるが、assessment IDとの組を文脈キーにする。
- `consentEpoch`：同意操作の世代。文面版の `AI_CONSENT_VERSION` と区別し、非永続でもよい。
- `ReadingContext`：routeのstringを検査して生成する内部union。IDの存在だけでなく、候補が指定assessmentに属し、表示対象と整合することを確認する。任意のURLパラメータを型castだけで信頼しない。

URLへbase64、写真URI、全結果JSON、危険の自由文を入れない。共有する知識リンクからはdraftId・内部observationId等を外す。アプリ内部の読書往復用ルートと、外部向けのリンクは同じ関数の無条件再利用にしない。

### 3.2 永続する情報

既存recordを残し、optionalなversion付きassessmentを追加する程度から始める。

| 項目 | 保持する意味 |
|---|---|
| record ID | 実際に保存した観察。保存receiptで呼出元へ返す |
| assessment ID/schema | 採用された候補・判定の版。形状を解釈する版と内容のIDを分ける |
| request/input参照 | 同じ要求に使ったphotoId集合と順序。生画像やAPIの秘密を含めない |
| 主候補・ユーザー選択 | システムの支持とユーザーの選択事実を別に保持 |
| 候補・危険関係・限界 | 使用したデータの版とともに保存。図鑑外も構造化できる |
| provider metadata | 実際に得られた成功・失敗・要求名・応答版のみ。未提供はnull等で明示 |
| 知識参照 | 使用したclaim/material/bundleのIDと版。全記事本文を各観察へコピーしない |
| 写真の保存範囲 | 入力に使った写真と、永続ファイルとして残した写真を区別 |

C1で現在の一枚保存を維持する場合も、入力写真IDを残すことはできる。ただし残りを「保存済みの写真」と表示せず、`storedPhotoId` と未保存の入力参照を区別する。複数写真を永続化する方式を選ぶなら、`isPhotoReferenced`、削除、重複、全データ削除、容量とWebの縮小まで一緒に拡張する。一枚保存の制約を隠すために架空の写真を復元しない。

`SavedIdentificationState` を専門家・共同体確認へ拡張する必要はない。現在の `stateForSavedCandidate()` は欠けたvisionScoreから候補状態へ下げるため（`identificationState.ts:16–23`）、ユーザー選択の事実を扱う新しい保存にはそのまま流用せず、選択イベントの事実と同定の支持状態を分ける。スコアを補完してゲートを通さない。

### 3.3 知識を描画する流れ

1. `getCanonicalTaxonIdForPlant` / `getCurrentCatalogTaxon` と明示的な資料対応を使い、図鑑・外部分類群・材料を解決する。
2. 公開bundleから、主張・必要な条件・出典を同じ版で選ぶ。掲載条件を満たさない一主張だけを隔離し、他の食文化は残す。
3. `FoodKnowledgeView` 相当へ導出する。観察の由来、AI同意、XP、専門家状態をselectorの閲覧条件にしない。
4. 現在の観察文脈があれば、候補・支持階級・未解決の注意を別の層として添える。図鑑の一般知識と混同しない。
5. そのviewからscreen、検索一致理由、share text、a11y文を生成する。renderer版とknowledge bundle版を必要な派生物へ残す。

知識の本文・検索cacheが同じ版へ切り替わったことを小さなU1fixtureで確認する。最初から定期取得、分散cache、全文検索サーバー、外部DB、LLMによる都度要約を導入しない。

## 4. 現存ファイルへの変更map

| 接続点 | B1/B2/C1で必要な変更 | 過剰に広げない境界 |
|---|---|---|
| `src/types/knowledgeClaim.ts`、`sourceRef.ts`、`knowledgeLifecycle.ts` | 既存context・版・主張/出典を利用し、材料条件と原典帰属に不足する意味だけ追加 | 全知識モデルの置換、専門家レビュー状態の偽装をしない |
| `src/data/globalPlantBrain/taxonSeedRegistry.ts` | 既存canonical対応を参照。親種/亜種・材料を明示 | provider候補文字列をcanonical IDへ単純castしない |
| 静的食知識データと小さなselector（新設可） | 公開claim・材料・出典bundleから共通のviewを導出 | 調査CSV全件を未検査でランタイムへ入れない |
| `src/data/plantFieldProfiles.ts` | プロフィールの知識参照と既存索引を接続 | 保存や発見を知識の条件にしない |
| `src/data/fieldGuide.ts`、`fieldBookSections.ts` | 食の節と検索の説明を接続。版付きcacheまたはbundle単位の再構築 | 文字列の出現を味の主張にしない。既存記事/節IDを不要に変えない |
| `app/book/plants.tsx`、`app/(tabs)/guide.tsx` | B2の名前・小さな味/材料検索、条件と一致理由、戻り先 | 別検索サーバーを作らない。検索0件を毒性等へ変換しない |
| `app/plant/[id].tsx`、`app/read/[id].tsx` | 文脈resolverを使って一般/今回/保存済みを区別し、共通知識viewを描画 | 一般知識にlatestScanを暗黙適用しない |
| `GuideLink.tsx`、`GuideReadingTeaser.tsx`等 | 内部のcontext参照を必要なリンクに渡し、外部共有リンクから除く | 全リンクを写真文脈付きにしない |
| 非永続の下書き領域（小さな新設可） | C1のdraftと採用assessmentを読書往復中だけ保持 | `useGameStore`のpartializeへ無意識に混ぜない |
| `src/types/capture.ts`、`plantIdentification.ts` | 入力写真・要求・結果の参照を定義。現在のoutcomeを包む小さなassessment | 一つの万能状態enumへ統合しない |
| `src/utils/aiRecognition.ts` | 呼出元Signal・送信前の有効性確認・index→photoId対応。既存reason制限を保つ | 食の知識をprovider自由文から生成しない |
| `server/identify.ts`、`visionProviders.ts` | 必要なmetadataを実応答から返す場合に限り薄く拡張 | C1のためにモデル・prompt・閾値を同時変更しない。不明版を作らない |
| `app/(tabs)/scan.tsx`、`ScanResultModal.tsx` | request owner、選択、今回のcontext、保存せず読む導線、共通share/a11y | `saveObservation()`を読書の入口にしない |
| `src/types/index.ts`、`useGameStore.ts` | optional assessment、明示的な保存receipt、二重保存防止 | 元のXP/発見ルールを知識閲覧へ広げない |
| `persistSanitizer.ts`、`persistStorage.ts` | schema移行・不正assessmentの局所隔離・不明版の原本保護 | 壊れた一件で正常な履歴を削除しない |
| `observationPhotoStorage.ts`、storeの写真参照 | 選んだ保存範囲を正しく持ち、必要なら複数参照へ拡張 | C1で不要な写真保管基盤を作らない |
| `app/(tabs)/profile.tsx`、`shareText.ts` | 観察ID付き履歴遷移、外部向けallowlist、実文字列の意味検査 | snapshot全体を全送信先へ渡さない |
| `.github/workflows/ci.yml`、コピー関連試験 | 出典付き知識を許可し、無根拠な保証を落とす意味の検査へ同じPRで移行 | 単語フィルタだけ撤去する変更にしない。画像理由の専用制限は別責務 |

## 5. 実装する順序と完了を判断する証拠

### S1：B1とU1最小

少数の公開claim、必要条件、資料対応、版を用意し、既存植物詳細・読みものへ同じ知識viewを出す。未撮影・同意off・由来未入力でも読めることを確認する。材料の違いを一例、分類の適用範囲を一例含める。既存のexpert gateを一般知識へ持ち込まず、単語検査の移行は表示と意味試験を一緒に行う。

U1は静的bundleを一版差し替え、該当する本文・条件・共有・検索用情報だけ変わるfixtureで足りる。データ取得ジョブの完成は待たない。

### S2：B2

同じviewから1〜2種類の有用な味・材料の絞込みと一致理由を導出する。既存の名前/本文検索、sectionへの移動、検索語と戻り位置を再利用する。同じ材料について成立しない条件のANDと、未確認文からのタグ生成を落とす。

### S3：C1の要求所有と下書き往復

R1の要求所有とR2の一時領域を先に整え、現在の候補から保存なしで読む導線を通す。実APIは必須ではなく、既存mockと制御可能な遅延Promiseで接続を検査できる。これは精度評価とは別である。候補選択で確定状態を上げず、具体的な関連注意を保持する。

### S4：C1の保存・復元・共有

保存する場合のID・snapshot・写真の保存範囲・XPを一つの操作として接続し、実際のsanitizer経由で復元する。履歴から観察IDを渡し、外部共有の最終文字列とJSONのallowlistを検査する。専用TTSを作らず、実際の可視文とaccessibilityLabelを確認する。

### S5：必要なN1とC2のオフライン準備、報告

栄養・成分値を今回の表示に採用する場合は、N1の食品番号・材料・処理・単位・未測定と0の区別まで完成させる。成分表示を入れない場合は不要な栄養UIを増やさず、その理由を実装範囲に記す。

C2は入力前処理・photo ID・要求数・保存応答replay・分母をオフラインで扱えるところまで進める。APIキーや予算が不足してもS1〜S4とこの準備は停止しない。既知の候補・危険・文脈消失はオフラインで修正できるが、実写真で精度が上がったと主張しない。

## 6. 追加fixtureの提案

以下は **試験仕様であり未実装・未実行**。既存v4の45件とアプリの既存試験へ必要なものを追加する。件数を一対一で増やすことが目的ではなく、現在の型・状態・画面を通る試験にする。

| ID | 入力・操作 | 受入結果 | 主な接続先 |
|---|---|---|---|
| RT-01 | 観察なし、同意off、由来なしで公開済み食情報を読む | 知識が読め、XP・発見・観察・同意が変わらない | selector/植物詳細/読む画面 |
| RT-02 | 根の味と葉の料理だけが同じ記事にある | 「同じ味の葉」の意味検索に完全一致させない | B2 selector/search |
| RT-03 | 料理claimの必要条件参照だけ欠ける | 当該手順を完全な案内にせず、独立した食文化は残す | claim closure/formatter |
| RT-04 | articleIdは同じで知識bundleの条件が更新 | 本文・検索理由・share/a11yが新条件へ揃い、観察とXPは不変 | U1/cache/projection |
| RT-05 | 同じレンダーのidentifyを連続二回開始 | 同じ操作は一要求だけ。新結果を二重登録しない | scanScreen/aiRecognition |
| RT-06 | encodeのPromise待機中に同意off、続いてon | 古い要求は送信0。再開始は新requestとして扱う。ブックは読める | client送信直前/consent epoch |
| RT-07 | A待機中に入力を置換してBを開始し、B→Aの順に完了 | Bだけが現在の結果。Aの候補・写真・注意を混ぜない | request/input owner |
| RT-08 | B処理中に古いAがfinallyへ入る | Bのbusy/結果/エラーをAが変更しない | 非同期cleanup |
| RT-09 | clientで1枚、serverで別の1枚を除外 | 元photoIdとordinalが一致。未提供の候補別根拠を作らない | index/photo adapter |
| RT-10 | 未保存の候補を選び、記事へ進んで戻る | 同じassessment/選択/注意に戻る。観察保存・観察XP・写真所有を変更しない。読書位置・しおりは既存仕様どおり | draft/route/reading |
| RT-11 | 古い観察Aを開く。同じplantの新記録Bあり。A削除後もリンクを開く | AはAを表示。削除後にBを代用せず一般知識へ戻れる | saved context resolver |
| RT-12 | 保存を二重実行し、永続化書込みを失敗させて再試行 | 観察ID/XPは一回分。メモリ反映とディスク結果を混同しない | store/save receipt/storage |
| RT-13 | 正常旧記録と壊れた新assessmentを同時に復元 | 正常なrecord/写真/XPを維持。壊れた根拠だけ隔離し、旧記録を格上げしない | sanitizer/migration |
| RT-14 | 未対応の将来保存schemaを読み込む | 元データを上書き破壊しない。一般知識は読め、未対応を説明する | storage/version boundary |
| RT-15 | nested URI/base64を含む保存物から外部向けJSONとtextを生成 | 私的画像情報を除外し、必要な候補状態・条件・注意は残す | export/share allowlist |
| RT-16 | 条件付き食情報と具体的未解決注意を画面・共有・a11yへ投影 | 対象と条件が揃い、無関係な全件警告や新expert要求を作らない | 実文字列と画面 |

RT-06/07/08は任意sleepや実通信ではなく、deferred Promise、明示した世代、fake timerで順序を制御する。既存 `scanScreen.test.tsx:331–394` のreset・遅延capture・二重保存試験を土台にできる。既に通るreset境界を新発見の不具合として報告しない。

## 7. Codexが自律的に完了するための境界

### 完了まで進める

- 命名、selector配置、最初の植物数、カードの順序、ルートparam名は、上の意味を守って自分で決める。
- B1/B2/C1とU1最小を実装・検証し、採用した表示に必要なN1とC2のオフライン準備を進める。B1だけ完成した時点は中間成果として扱う。
- 旧ゲート・単語検査と衝突しても作業を止めず、出典付き知識の表示と対応する意味試験を同じ変更で移行する。専用provider reasonフィルタを一括撤去せず、expert状態を捏造しない。
- `npm run check` と変更に必要なAPI型検査/画面確認を行う。実行しなかった検証は未実行と記録し、過去の344件や参照45件を現在の実アプリ試験の代わりにしない。
- PRには採用した主張・材料・接続、保持する版、実際に動く範囲、検証結果、未測定の実画像範囲を残す。

### 局所的にだけ休止する

- 新しい有料API、秘密情報、未付与の外部書込み権限等が必要で、既存の承認では実行できない部分。先にローカルでレビュー可能な変更と具体的な費用・対象を用意する。既に承認済みの同じ操作を再確認しない。
- 一つの資料・分類・材料対応が解けない部分。その自動接続や具体的手順だけを保留し、他の確認済み知識や関連資料の閲覧を続ける。
- 保存データを保護できない互換性エラー。その保存物を変更する操作だけ止め、元データと一般知識の閲覧を維持する。

通常の実装判断、資料が一件しかないこと、画像API未測定、専門家確認がないことは、B1/B2/C1を一律に止める理由にしない。作業範囲外のメール、外部レビュー依頼、PRコメント、公開、mergeは、別の明示的許可なく実行しない。

## 8. 今回の実施状況

01〜10章・既存入口・対応する実行コードを静的に確認し、このmapとfixture仕様を作成した。新しいapp実装、fixture実装、アプリ試験、実画像API、外部データ取得は各0件。現行の同定精度について新しい成績は出していない。
