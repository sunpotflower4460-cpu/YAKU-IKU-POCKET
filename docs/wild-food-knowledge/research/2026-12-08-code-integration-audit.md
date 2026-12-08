> 実行時コードの読み取り監査です。基準コミット以降の設計文書変更・将来の機能実装とは区別してください。最新の着手指示は [実装AI向け指示書](../AI_IMPLEMENTATION_PROMPT.md) を参照してください。

# 野草の食知識を接続するための現行コード監査

調査日: 2026-12-08（日本時間）\
対象: `sunpotflower4460-cpu/YAKU-IKU-POCKET`\
読取対象コミット: `b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657`\
範囲: 型・データ・カメラ・ブック・植物詳細・保存・既存テストの静的読取。アプリコードの変更、テスト実行、画像同定性能の測定はしていない。以下の行番号はこのコミットのもの。

## 1. 結論

食文化・味・部位・加工の知識をブック、植物詳細、カメラ候補から読めるようにする基盤は既にある。大きなデータモデルの作り直しは不要で、`KnowledgeClaim`、`SourceRefV2`、canonical taxon、既存の読みもの画面をつなぐ小さな食知識の型と表示用の変換関数から実装できる。

最も大きな接続上の問題は、現行の `PlantUse` と `useGate` が「知識を読む」と「観察個体を利用する」を同じロックで扱っていること。ここへ新しい食情報を入れるだけでは、通常の利用者が読めない。新しい食知識の閲覧条件は、観察・購入・専門家確認の登録状況から独立させるのが適切である。既存 Gate 2 を満たすための専門家承認機能を新設する必要はない。

もう一つの重要点は、分類IDが一致しても、部位・成長段階・調理条件までは一致しないこと。ツクシとスギナは既に一つの canonical taxon を共有している。ノカンゾウなどでは、今回資料と既存カタログの学名表記・階級が異なる。分類の文字列正規化と、食の主張を当てはめてよい範囲の確認を別々に行う必要がある。

新設計の正本として予定されている `docs/wild-food-knowledge/README.md` と `01`〜`04`、`AI_IMPLEMENTATION_PROMPT.md` は、**現在実装されている制約**と**今回承認された次の方針**を分けて示すと、後続AIが古いロックを製品要件と取り違えにくい。

## 2. 接続点の一覧

| 実現したいこと | 現在の接続点 | 実装時の意味 |
|---|---|---|
| 一つの根拠に一つの主張をひもづける | `src/types/knowledgeClaim.ts:63–84` | 食利用、味、加工の効果、危険性、食文化の記録を別 claim にする。ページ全体に一つの「安全」判定を置かない。 |
| 資料の書誌・公開年・参照日を持つ | `src/types/sourceRef.ts:34–51` | `scope` に `food_use`、`chemistry`、`traditional_use`、`toxicity` 等が既にある。全文・抄録・該当箇所は追加データが必要。 |
| AIの抽出・要約・確認履歴を残す | `src/types/provenance.ts:34–50` | `transformation`、`agents`、`modelVersion` が使える。`ai_validated` / `source_validated` と、実際の専門家レビューは区別できる。 |
| 古い主張の差し替え・部分停止 | `src/types/knowledgeLifecycle.ts:23–61,98–141` | assertion の失効、version/stage、依存関係、snapshot の型と関数は既存。食データの運用実装はまだない。 |
| カタログIDから分類IDへ | `src/data/globalPlantBrain/taxonSeedRegistry.ts:37–49,128–136` | `getCanonicalTaxonIdForPlant()` と `getCurrentCatalogTaxon()`。`p009` は `yaku:taxon:p005`。 |
| 植物詳細から食情報へ | `app/plant/[id].tsx:99–103,468–472` | `getPlantFieldProfile()`、既存の「ブックで詳しく読む」の直近が接続しやすい。下部の `latestScan` 依存の用途表示とは分けられる。 |
| ブックの索引・検索 | `src/data/fieldGuide.ts:81–95,627–748`、`app/(tabs)/guide.tsx:27–33,77–84` | `FieldReading` と全文検索を再利用できる。味・加工の語も検索対象にするには本文または明示した索引へ追加。 |
| ブック本文・出典 | `app/read/[id].tsx:150–209,268–277` | 料理だけ特別な材料・手順UI。他の記事は section/paragraph。現在の出典一覧は記事単位なので claim 単位の参照表示は追加する。 |
| カメラ候補から読む | `src/components/ScanResultModal.tsx:132–137,560–582` | 選択した候補の `PlantFieldProfile` を表示済み。ここへ食知識の短文と記事リンクを追加できる。保存前に読める位置である。 |
| カタログ外候補から読む | `ScanResultModal.tsx:136–137,404–406` | 現在は学名文字列の一致で植物記事を探す。属・科では検索しない。食主張の結合はより明示的な taxon mapping を使う。 |
| しおり・読書位置 | `src/store/useGameStore.ts:532–546`、`persistSanitizer.ts:378–387` | 既存 `FIELD_READINGS` へ追加する方式なら、登録IDは既存保存形式で扱える。記事ID・section ID は安定させる。 |
| 個人の観察記録 | `src/types/index.ts:25–63`、`useGameStore.ts:359–403,440–457` | 現在は個々の食可否・食知識評価を保存していない。静的食知識の追加だけなら観察レコードの移行は不要。 |

## 3. 既存モデルの使い方と不足する部分

### 3.1 再利用できるもの

`KnowledgeClaim` は `subjectType/subjectId/predicate/object/context`、出典ID、provenance ID、review status、temporal role を持つ。食知識を原子的に持つ意図に合っている。現状の実データへの利用は限定されており、型を追加しただけでUIや品質検証が完成しているわけではない。

`KnowledgeClaimContext` は `plantPart`、`preparationId`、`population`、`jurisdiction`、`traditionId`、`timepoint` 等を持つ。味の官能試験を医学の `rct` に無理に入れる必要はない。初期は `descriptive` と明示的な試験方法メタデータ、あるいは food/sensory/processing 用 evidence class の追加が選べる。分類方法はデータ量と検索・表示上の必要性で決める。

`ClaimReviewStatus` には `raw`、`auto_extracted`、`source_validated`、`ai_validated`、`curator_reviewed`、`expert_reviewed`、`rejected`、`superseded`、`invalidated` がある。自動確認を通った資料の公開を専門家レビュー待ちにする必要はない。自動確認を専門家レビューと呼ばず、何を検証したかを provenance に残す。

`SourceRefV2` は legacy の `sourceRefs: string[]` と併存する設計である。`upgradeLegacySourceRef()` はタイトル・scope・参照日・rights policy を呼出側に要求するので、既存の裸URLから未確認の書誌情報を自動補完しない。（`sourceRef.ts:65–89`）

### 3.2 食知識に必要な追加情報

以下は実装AIが表現方法を選べる。`KnowledgeClaim` の optional context を拡張しても、食用途の型付き `object` / sidecar に置いてもよい。ただし表示・検証関数から機械的に参照できる形にする。

| 情報 | 現状との差 | 具体例 |
|---|---|---|
| 資料中の学名と適用する分類範囲 | `subjectId` 一つでは原資料表記・階級差が消える | `H. fulva var. longituba` の若芽を `H. citrina` の花へ展開しない。 |
| 部位と成長段階 | `plantPart` のみで段階は明示されていない | 若葉、成熟葉、葉柄、花序、胞子茎、栄養茎。 |
| 加工条件 | 自由な文字列や `preparationId` はあるが処理比較の構造はない | 茹で／蒸す／乾燥、加熱時間、水さらし時間、排液の扱い。資料にない値は作らない。 |
| 味の条件付き記述 | 一般的な `JsonValue` のまま | 部位、調理、参加者、試料、比較対象、観測された差と差のなかった項目。 |
| 資料の読めた範囲 | SourceRefV2 には未実装 | 本文、抄録、書誌だけ、引用された二次情報。 |
| 原文の根拠箇所 | SourceRefV2 には未実装 | ページ・表・段落・section。短い要約と対象条件を保持する。 |
| 同じ主張の不一致・適用不能 | `conflicting_evidence` はあるが関係を表す食データはない | 「ある成分が含まれる」の争点と「国内で若芽を食べてきた」記録を別々に残す。 |
| 一般の植物知識と撮影個体の関係 | 観察候補と claim は未接続 | claim の存在だけで、その写真の個体に食用状態を付けない。 |

`validateKnowledgeClaim()` が確認するのは subject/predicate/日付文字列の非空と出典ID配列の存在程度。`validateSourceRefV2()` も書誌の基本的な形とHTTPS等が中心である。**既存バリデータに通ったことは、出典の本文が主張を支持していること、種・部位が合うこと、出典IDが実在することの証明ではない。** 食用の追加検証は参照解決・適用範囲・表示への反映を対象とする小さな関数にする。（`knowledgeClaim.ts:86–95`、`sourceRef.ts:100–111`）

### 3.3 Source Registry と資料単位の識別

`src/data/globalPlantBrain/sourceRegistry.ts` は、COL等の**提供元レベル**の registry で、`SourceRefV2` は特定の**資料・記事レベル**の参照にも使う。J-STAGE等の提供元だけを一つの出典IDにして、すべての論文を同じ根拠にしない。文献単位のIDと提供元との関係を決めてから取り込む。

既存の rights 型は、原文の保存・再配布・RAG・学習等を分ける。出典リンク、自分の言葉による事実の要約、本文の大量保存、写真の配信を同じ許可状態で扱わない。資料内容の条件は自動確認可能なものから確認し、未知を根拠なく `allowed` に塗り替えない。これは全資料に新しい専門家承認待ちを置く理由にはならない。（`src/types/rights.ts`、`src/types/provenance.ts`）

## 4. 分類IDと部位の具体的な接続注意点

### 4.1 正規化してよいもの、意味まで変えてはいけないもの

既存の安定キーは `p001` 等の製品カードIDと `yaku:taxon:...` の分類概念IDである。外部COL/WFO IDは別フィールドに保持する。`makeCanonicalId('taxon', ...)` は形式を作るだけで、その分類が registry に実在することまで確認しない。

画像候補のカタログ外IDは `scanCandidateId()` が返す **`col:<外部ID>`**。これは `YakuTaxonConceptId` ではない。外部IDを文字列の接頭辞だけで内部IDへ変換しない。既存 registry への明示的なリンク、またはカタログ外の独立した分類参照として扱う。（`src/types/plantIdentification.ts:66–68`）

`normalizeScientificName()` や NFKC/かな正規化は検索・照合の前処理であり、同義名や同じ食習慣の証拠ではない。和名索引の `p023` ホトケノザと `p068` コオニタビラコは同じ検索語で現れるが、別植物である。既存テストもその区別を保持している。（`plantFieldProfiles.ts:64–118`、`__tests__/plantFieldProfiles.test.ts:20–26`）

### 4.2 優先して扱う具体例

以下は実装上の接続注意点であり、この監査で全名称の同義関係を新たに確定したものではない。

| 対象 | 現行コード | 今回資料・設計で扱う範囲 | 接続判断 |
|---|---|---|---|
| ツクシ／スギナ | `p009` と `p005` は両方 `Equisetum arvense`、canonical は `yaku:taxon:p005`。 | ツクシの食記録は胞子茎。 | taxon 共有のまま、部位・段階を必ず保持する。p005 に p009 の食部位を無条件表示しない。「同じ植物の胞子茎についての記録」として読むことは可能。 |
| ノカンゾウ | `p056 = Hemerocallis fulva var. angustifolia`（`plants.ts:875–884`）、COL `7M4GJ`、WFO `wfo-0000771104`。 | 調査CSV F20 の国内若芽資料は `H. fulva var. longituba`。海外の `H. citrina` 花の分析はさらに別。 | local mapping は要確認。IDがあるというだけで longituba と同一と宣言しない。国内若芽の記録は原資料の名前で残せる。学名未記載の daylily 花、薬用甘草、全園芸品種をまとめない。 |
| ヤブカンゾウ | `p034` は `Hemerocallis fulva` の種レベル、八重咲きの説明。（`plants.ts:518–530`） | ノカンゾウ若芽・海外daylily花と混ざりやすい。 | 和英名が似ていても p056 や H. citrina の主張を共有しない。食利用の対象部位・分類を資料ごとに確認する。 |
| ツリガネニンジン | `p020 = Adenophora triphylla`。 | F39 は `A. triphylla var. japonica` の春の若芽。 | 変種の主張を種全体へ拡張しない。種レベルのページに「この変種・若芽の記録」として条件を保つことと、撮影個体への該当を分ける。 |
| ギョウジャニンニク | `p040 = Allium victorialis`、COL `65WWJ`、WFO `wfo-0000757703`。 | F28 は日本の若い葉・茎と類似毒草の資料。 | 日本で資料が指す分類概念と、現行種名の広さを照合する。海外同名の集団や、別の部位まで適用しない。今回の監査は代替学名の確定を行っていない。 |
| カキドオシ | 表示は `p047 = Glechoma hederacea var. grandis`。既存 cross-source review は `Glechoma grandis`、COL `3G6WD` に照合済み。 | F43 の科博資料は `G. hederacea subsp. grandis`。 | 既存 var.→G. grandis の根拠は再利用できる。ただし subsp. 表記の資料まで確認済みとしない。その関係を確認して原資料表記・照合根拠を残す。海外ground ivy全体へ拡張しない。 |
| ヨメナ | `p027 = Aster yomena`。WFO特例で `(Kitam.) Honda`、IPNI `182620-1`、WFO `wfo-0000134015` を選択。 | F29には `Aster yomena (Kitam.) Honda` と `Kalimeris yomena Kitam.` の表記がある。 | 著者名まで扱う既存の分岐を消さない。Aster表記との接続根拠を使い、Kalimeris表記も資料側で関係を確認する。カントウヨメナや野菊全体を同義として扱わない。 |
| タンポポ | `p001 = Taraxacum officinale`。COLは種、WFOはunchecked、POWOは節への異名という `conflicted` 記録が既存。 | タンポポ一般・国内種・栽培セイヨウタンポポの記述には適用範囲差がある。 | `conflicted` を名前の多数決で解消しない。国内別種の味や調理の記述を p001 全体へ移さない。資料が定める範囲の食文化はそのまま公開できる。 |

根拠となるコード: `taxonSeedRegistry.ts:37–49,70–124`、`taxonomyCrossSourceReview.ts:143–173,290–333`、`wfoResolutionSnapshot.ts:199–207`、`plantFieldReferences.ts:91,98,111,118,126`。

**判断保留は結合の争点だけに適用する。** p056 の原資料名との対応を保留しても、出典に忠実な国内若芽の食文化記事や、ノカンゾウという資料の紹介まで一律停止する必要はない。未解決の資料を、撮影候補に確定した食用ラベルとして自動合流させない。

## 5. `PlantUse` と現在のロックは移行点

`PlantUse` は category、partsUsed、allowedOrigins、evidenceLevel、preparation、warnings、sourceRefs 等を持つ。しかし現行 `getPlantUses()` は、ほぼ全カードに観察・装飾・未確認の文化タグを生成し、GREEN の植物だけに food カードを生成している。（`src/data/plantUses.ts:67–147`）

食文化として記載があるのは現状、ヨモギ `p002` とゴボウ `h040` の小さな override。その他のGREENでは「準備中」という placeholder で、根拠となる食データではない。`MEDICINAL_NOT_FOOD` のゲンノショウコ説明も元コメントでは検索要約に依存しているため、新しい分類の確定根拠として自動移植しない。

`useGate` の現状は次のとおり。

- candidates / unidentified または RED → gate0。
- non-field origin、`expert_verified`、GREEN → gate2。
- それ以外で dangerous look-alike がある → gate0。
- 記録済みの所定 origin → gate1。
- food / drink / preservation 等は gate2 が必要。表示時には `allowedOrigins` も確認する。

（`src/utils/useGate.ts:26–45,47–73,101–104`）

`SavedIdentificationState` は candidates/user_selected のみ。保存の sanitizer は community/expert を user_selected へ戻す。さらに現行サーバーは候補の表示用 score に `visionScore` を入れず、`stateForSavedCandidate()` は score がないと candidates のまま保存する。つまり通常の現行カメラ経路から Gate2 に到達しない。知識を見せるために数値を補ってゲート解除する改変は不要である。（`src/types/index.ts:25`、`src/utils/identificationState.ts:16–23`、`server/plantIdentification.ts:120–131`、`persistSanitizer.ts:144–151`）

植物詳細の「暮らしに活かす」は `latestScan` がなければ用途一覧を表示しない。ロック時には「対象の植物を専門家が確認した記録が必要です。」を表示する。現行UIは unlock しても summary と warnings のみで、partsUsed / preparation / sourceRefs を十分には表示していない。（`app/plant/[id].tsx:623–679`）

### 実装の選択肢

1. **食知識用の projection を追加する。** 同じ claims から、ブック、詳細の短文、カメラ候補の短文を生成。現在の用途ロックとは独立した知識閲覧として小さく導入できる。初期案として扱いやすい。
2. **PlantUse を知識表示と個体の記録に分け直す。** 長期には重複UIを減らせるが、gate・保存型・関連テスト・説明を一緒に整理する必要がある。仕様変更として実装し、旧expert要件を食知識全体へ持ち込まない。

`category: 'culture'` に食手順を偽装して古いゲートだけ通過させる方法は避ける。新しい知識表示の責務を明示する方が後続AIも判断しやすい。GREENだけを知識追加の条件にもしない。セリ等の注意区分と、確かな食文化の存在は併記できる。

## 6. カメラの実際のデータ経路

### 6.1 写真と送信

`scan.tsx` は同じ個体の写真を最大5枚保持し、各写真に部位ラベルを付ける。`scanPlant()` は同意がなければ画像加工・通信をせず `ai_off` を返す。端末でJPEG化・縮小し、送れる写真だけ `/api/identify` に送る。（`src/types/capture.ts`、`src/utils/aiRecognition.ts:95–149`）

サーバーは consent version、body size、画像形式・画質・重複をチェックし、使用可能な写真を設定された画像サービスへ送る。片方のサービスが失敗しても、もう一方の使える結果を保持する。COL/GBIF等の分類照合は名前を検証する工程で、写真を再判定するものではない。（`server/identify.ts:83–119`、`server/plantIdentification.ts:145`）

現行 consent version は2。静的な食知識を表示するだけで同意を取り直す理由はない。画像の新しい送信先、保存・二次利用等を追加する場合は、実際に変わる説明・クライアント・server・保存の整合性を扱う。

### 6.2 危険候補の保持

`resolveIdentification()` はプロバイダーごとの最低値を上回る既知の候補から、表示ランキングの前に危険文脈を集める。上位以外の既知の危険候補も `cautionPlantIds` に残り、別種にまとまった場合・分類サービス障害・unidentifiedでも返る経路がある。これは**既知のローカル候補と設定された閾値の範囲**の処理であり、世界中の全毒草を検出している意味ではない。（`server/plantIdentification.ts:174–193,224–245,270–291,360–361`）

`assessCandidateSafety()` は全表示候補と関連IDを合わせ、RED候補と類似種警告を集める。`ScanResultModal` は選択候補だけでなく、その集合の警告を表示する。候補を食文化のある植物へ切り替えても、他候補由来の注意を失わない形を保つ。（`src/utils/candidateSafety.ts:19–38`、`ScanResultModal.tsx:90–92,161–166,255–271`）

現行の高リスク候補には、2サービスが同じ写真の花または果実を検出する追加条件がある。ユーザーが単に部位をflowerと選んだだけでは足りない。（`server/plantIdentification.ts:138–142,253–263`）これは既存の一般的な判定手続きであり、すべての野草を見分ける植物学的な必要十分条件ではない。今回設計に「必ず花か実」を新しい永続ルールとしてコピーしない。将来、植物ごとの根拠ある特徴に置き換える余地はあるが、具体的な識別テストと実画像評価の対象になる。

### 6.3 食知識を載せる場所

`ScanResultModal` の「この候補の植物を知る」は保存前に開ける。ここに「この植物の○○は、△△として食べられてきた」「□□という調理では苦味が残る」などの**根拠と条件を保持した種の知識**を表示できる。写真に基づいて味・成分・加熱完了を新たに生成しない。

画像サービスの `reason` はサーバーとクライアントの両方で食・毒・味・採取等の自由生成文を除く。これは、検証された食知識を別経路で表示することと両立する。新機能のためにこのフィルターを緩める必要はない。（`server/visionProviders.ts:45–48,105–117`、`src/utils/aiRecognition.ts:59–64`）

属・科までしか絞れていない場合は、その範囲と次の写真を示し、食知識の検索や参考記事へ進める。属の中の一つの食用種の知識を、写真の個体がその種だという表示に変えない。候補なし・障害時に既知の食用植物を仮の結果として補わない。

### 6.4 保存と再評価に関する実装上の空白

判定には最大5枚を使うが、現在保存する写真は最初の使用可能な**1枚**。画面にもそう表示され、テストされている。`review`、候補集合、`cautionPlantIds`、除外写真、判定に使用した全写真はScanRecordに構造化して残らない。（`scan.tsx:175–186,553–619`、`ScanResultModal.tsx:285–287`）

食知識の閲覧だけならこの保存を変更しなくてもよい。後から同じ写真組で再評価する機能や、個別判定の履歴を新設する場合は、既存保存から再構成できると仮定しない。複数写真の保存、参照所有、削除、旧レコードの扱いを別の実装単位として選ぶ。

## 7. ブックを再利用する二つの方法

### A. 既存 FieldReading に食知識の section を追加

部位・味・加工・出典を section として表現し、claim参照を追加する。既存ルート、索引、全文検索、しおり、読書位置、写真クレジットが利用できる。初期の数件を通して価値を見せるのに向いている。

ただし現在は `FieldReading` の各段落に claim ID がなく、記事末尾の出典一覧だけ。食情報のどの一文がどの資料に基づくかを、短文の近くか展開表示で分かるようにする。`plantFieldProfiles.reference` は参考URL一つを選び、場合によって分類サイトへフォールバックするので、これを食主張の出典として代用しない。

### B. 型付きの食知識ブロックを追加し、複数画面で共用

`FoodKnowledgeProfile` 相当の型／selector を設け、書誌・条件・異論を表示する共通コンポーネントをブックと詳細に埋める。短文やタグは同じデータからカメラにも出せる。記事本文を複数個所へコピーするより、部分更新がしやすい。

新しいブロックを導入する場合は、本文だけでなく `src/data/fieldBookSections.ts` の目次と `fieldGuide.ts` の本文索引も更新する。現行section IDは `text:` +見出しなので、見出し変更が保存位置に影響する。新しい食ブロックで安定IDを使うかは実装AIが選べる。（`fieldBookSections.ts:14–35`）

いずれの場合も、味の細かさや資料の全条件を最初のカードに詰め込む必要はない。「食べる部位」「味の特徴」「主な調理」を先に読み、比較試験や資料の差を開いて確認する構成を選べる。注意事項は当該植物・当該条件のものを表示し、全項目に長い一律警告を複製しない。

## 8. 文言・出典・レシピの既存テストを同時に移行する場所

| 場所 | 現在の検査・表示 | 移行時の扱い |
|---|---|---|
| `.github/workflows/ci.yml:28–33` | `src` と `app` 全体で「食用可」「食用可能」「食用植物」等を文字列grep。コメント・テストも対象。 | 新方針で許可する根拠付き知識の語まで失敗する。該当語を使う実装と同じ変更で、文脈に対応した回帰検査へ改める。API key/bundleの別検査（36–40）は維持する。 |
| `src/data/__tests__/plantCopy.test.ts:6–20` | Plant.description/habitat/warningNote の `食べられ` / `食べやす` / `食用`、薬効系語を広く禁止。 | 新しい食ドメインを別フィールドに置くなら現状の検査はそのまま使える。既存文を変えるなら、何を保証しない文かを評価する検査へ置き換える。全面削除は不要。 |
| `src/data/__tests__/fieldGuide.test.ts:195–215` | recipe note に「食用として販売」、plant note に「観察の参考」を必須。 | 通常の販売食材レシピはその条件を保てる。資料の加工記録や食文化を扱う場合は、recipeの適用範囲を定義して検査を更新する。語句だけの通過用に本文を歪めない。 |
| `src/data/__tests__/plantUses.test.ts:22–70` | 食カードは準備中、wild不可、出典 `.go.jp/.lg.jp`、`official_guidance` 固定等。 | 新しい根拠付き食品データを既存関数へ統合する場合の変更点。学術原著や大学資料を官庁ドメイン外という理由で落とさない。 |
| `src/utils/sourceRefValidation.ts:8–16` | 「信頼できる出典」を日本のgo.jp/lg.jpだけで判定。 | 旧PlantDefinition/PlantUse用の限定ルール。新しい食claimの本文支持、原著、適用範囲の検証と混同しない。ドメイン一致だけを根拠の質としない。 |
| `src/utils/__tests__/useGate.test.ts:38–59,89–95` | expert_verified/非野生/GREENでしかfoodを解除しない。 | 新しい知識閲覧経路はこのゲートに依存させない。ゲート自体を再設計するなら期待値・画面文言・SAFETY_POLICYを一緒に更新する。 |
| `src/components/__tests__/ScanResultModal.test.tsx:49–65` | スコア%や「一般に食用とされる」を結果に表示しない。 | 校正なしの%や個体の食用断定は引き続き区別。根拠と部位を明記した知識まで一律禁止しないよう対象を分ける。 |
| `ScanResultModal.tsx:147–155,230–234,431` | 共有文・一律案内・危険候補の文に専門家確認等を含む。 | 食知識の通常閲覧に専門家承認が必要だと見えないよう、候補の不確実性と具体的な危険を簡潔に説明する。危険候補の注意自体を消す必要はない。 |
| `CLAUDE.md:7,75–81,106`、`docs/SAFETY_POLICY.md:8–18` | 旧製品方針、全面語句禁止、Gate2、recipe note の規定。 | 新正本へのリンクだけでなく、どの事項が現行実装で、何が次の実装で置き換わるかを示す。 |

`src/components/DangerBadge.tsx` の GREEN は現在「一般区分」。旧色を食用知識の可否分類として使わない。食文化の記録、毒性、取り違え、加工条件は別の情報として読めるようにする。

## 9. 保存方式の判断

**初期の静的食知識＋既存記事への追加:** `useGameStore` に食知識をコピーして保存する必要はない。データの正本は同梱するknowledge recordsで、観察の旧IDもそのまま。既存reading IDを持つ記事ならしおりも既存機構で扱える。

**別の食記事ID領域・新しいしおり・比較条件等を保存する場合:** `PersistedUserData`、store action、sanitize、version/migration、削除・resetの対象をそろえる。現在は保存全体がversion1で、migrateとmergeの双方でallowlist型のsanitizeを行う。フィールドをstoreへ追加しただけでは、再起動時に捨てられる。（`useGameStore.ts:605–634`、`persistSanitizer.ts:38–68,378–413`）

**複数写真や判定履歴を追加する場合:** 画像URIの所有、重複、削除、古い単一imageUriの読み込みを扱う。XPや発見履歴と資料の更新は独立させる。ブックの知識が増えたり資料が差し替わっただけで、過去の観察を同定済み・食用確認済みにしない。

## 10. 実装AIが決められること、満たす条件、保留すること

### 選択肢として任せられること

- 食知識を `KnowledgeClaim` の型付き拡張で持つか、薄い食専用profileと参照IDで持つか。
- 最初は既存FieldReadingのsectionへ載せるか、食知識用の共通ブロックを作るか。
- 初回の対象植物数、見出し・カードの順序、味の表現の短縮方法。条件や根拠を落とさない範囲で選ぶ。
- 判定サーバーを変更せず、既存候補に知識を結合するところから始めるか。
- 新しいデータ項目を保存せずに進めるか、必要なユーザー操作が生じた時に保存を追加するか。

### 今回の目的を満たすための必須条件

- 同じ植物・部位・段階・処理の資料を結ぶ。分からない部分を値で埋めず、未確認の範囲を特定する。
- 出典が支持している一文と、アプリの編集上の要約・推論を区別する。本文・抄録を読んだ範囲、発表年、試験条件を取り違えない。
- 食文化の存在、嗜好、加工による成分変化、毒性、個体同定を別々の主張として扱う。
- 古い食文化の記録も、その記録が言える範囲で読めるようにする。最新・公的という属性だけで異論を自動解決しない。
- 資料間の争点が一つなら、その主張だけを保留・併記し、独立に支えられた食文化や味の情報を残す。
- ブックや詳細の食知識を読むために、専門家承認・観察保存・AIへの写真送信を必須にしない。
- カメラの候補切替、低い分類階級、障害時にも既存の危険候補の文脈を失わない。食知識があることを、撮影個体の安全確認へ変換しない。
- 自動品質チェックの失敗を局所化する。特定資料のリンク切れ・未確認箇所で全植物の公開を止めない。

### 判断保留・別の検証課題として残すこと

- p056等の異なる学名表記と食資料の対象との対応。対応が確認できるまで、該当する自動結合だけを保留する。
- 写真の種同定精度、モデルscoreの確率校正、毒草の見逃し率。既存mockテストの合格では測定できない。
- どの部位写真で種・変種・成長段階を十分見分けられるか。現在の花／果実規則を食用判断の保証にしない。
- 資料が与えていない「安全な量」「最適な加熱時間」「最適な美味しさ点数」。一般値を作らない。
- 食材別の加工条件が本当に足りているか。味の試験や成分未検出から万能の処理条件を作らない。

これらの保留事項は、根拠のそろった知識表示を着手する前提条件ではない。

## 11. 小さな縦方向の実装と意味のある受入試験

### 推奨する初回単位

ヨモギ `p002`、ノビル `p007`、ツクシ `p009` とスギナ `p005` の4カード／3つの食テーマは、既存の食文化データ、条件付き官能研究、同一分類内の部位・段階差を一度に確認しやすい。件数は固定要件ではなく、実装AIが最も素直に根拠を結べる1〜数件へ調整してよい。

1. 原資料を保持した小さなclaims/sourcesセットと、カタログへの明示的なmappingを用意する。
2. 純粋なselectorで「このページに表示できる主張」と「適用範囲が違う主張」を分け、出典つきの短文を作る。
3. ブック検索→記事→植物詳細から同じ内容を読めるようにする。
4. 既存カメラ候補から、保存せず同じ内容へ進めるようにする。サーバーの同定方式を変えなくてもここまで可能。
5. 必要になった語句・recipe・旧用途UIの検査だけを、新仕様に合わせて移行する。
6. この経路で部位や候補の取り違えが起きないことを確認し、43件の食利用記録と8件の対照記録へ順次広げる。CSVを未照合のまま全件runtimeへ読み込まない。

### 受入試験

以下は結果の違いを確かめる試験例であり、すべてを最初の変更で実装する固定チェックリストではない。変更箇所に対応するものを選ぶ。

| 試験 | 期待する利用者から見た結果 | 主な既存テストへの接続 |
|---|---|---|
| 観察記録なし、AI同意なしで食知識を読む | ブック・詳細で部位、味、主要な調理、出典を読める。専門家確認の登録を要求しない。 | 新しいfood selector/UI test、`fieldGuide.test.ts` |
| 同じclaimを3画面で読む | ブック、詳細、候補の短文で対象部位と処理条件が矛盾しない。出典・資料範囲を開ける。 | 共有projectionとUIのテスト |
| p009とp005、種だけのEquisetum候補を切り替える | 胞子茎の食記録を栄養茎の利用説明へ変換しない。種だけなら段階未確認と分かる。 | `plantFieldProfiles.test.ts`、`plantIdentification.test.ts:315–328` |
| ノカンゾウ若芽と海外daylily花のclaimを入力する | 花の成分分析を国内若芽の安全・危険断定へ転用しない。若芽の食文化は残る。 | 新しいscope/conflict test |
| 一つの成分説明に相反する資料がある | 該当する成分説明だけ保留・異論表示。他の根拠のある食文化・味は表示される。 | knowledge lifecycle/food projection |
| 論文抄録と本文の証拠を混在させる | 抄録を全文と表示しない。官能試験の母集団・調理・比較を保持し、有意差なしを優劣へ改変しない。 | source/claim semantic validator |
| 官庁資料と学術原著を入力する | `.go.jp` 以外というだけで原著を捨てず、本文が当該主張を支えるかで扱う。分類だけのURLは食claimの根拠にならない。 | 新domain validator、旧`sourceRefValidation`との分離 |
| 上位候補が食文化のある種、別候補に毒草 | 候補切替や食情報の展開で危険文脈が消えない。共有文にも個体の食用保証が生じない。 | `candidateSafety.test.ts`、`ScanResultModal.test.tsx`、`plantIdentification.test.ts:162–196` |
| genus/family/未特定/分類障害で食記事へ進む | どの範囲まで分かっているかが残り、一般の記事が写真の種の確定として表示されない。 | `scanScreen.test.tsx`、`ScanResultModal.test.tsx` |
| ローカルの食知識と、画像AIの自由文を別経路で返す | 確認済み食知識は表示。画像AIが生成した「安全なので食べられる」等はreasonに出ない。 | `aiRecognition.test.ts:51–64`、`server/__tests__/identify.test.ts` |
| しおりを保存して再起動する | 新しい記事・sectionに戻れる。旧観察の状態・XP・AI同意が勝手に変わらない。 | `persistSanitizer.test.ts`、store tests |
| 複数写真保存まで変更した場合のみ | 除外写真の番号と保存対象が一致。削除が残る参照を壊さず、旧単一写真を読める。 | `scanScreen.test.tsx:233–309`、photo storage/store tests |

実装の検証は、変更した領域の意味のあるテストと、既存CIの型・lint・API build・unit・web exportで足りる範囲から行う。静的な文書追加だけをもってアプリ機能が完成したとは扱わず、逆に知識閲覧の実装のために未実施の全画像ベンチマークや新しい専門家業務を前提にしない。

## 12. この監査の限界

このメモはコードの現在形と実装上の接続点を示したもので、51件すべての分類照合、資料本文の再監査、アプリの動作試験、実機の使いやすさ評価は行っていない。監査中のrepoは当該コミットで変更なしだった。メモは後続の設計書へ統合するための中間資料であり、これ自体が新しいrootルールや専門家承認ゲートではない。
