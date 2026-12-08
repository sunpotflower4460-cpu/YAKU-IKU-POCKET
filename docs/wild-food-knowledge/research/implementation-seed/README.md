# B1：4材料を出典から画面へ接続する実装seed

このseedは、現行53テーマから選んだ **4材料・18主張・16出典参照** を実装へ移すための具体データである。新しい植物・テーマは0件。16参照を16の独立試験とも数えない。料理・部位・味を少数から読めるようにするB1の入力であり、アプリへの実装、production公開、画像精度評価は未実施。

PR #73で別の4 subject・9主張が実装されたため、このseedは追加候補として使う。現在のデータを丸ごと置き換えず、末尾の「PR #73へのadapter」を先に読む。

本体は `food-seed.manifest.json`。全claimは現行 `KnowledgeClaim` を `VersionedKnowledgeRecord` の `staging` に入れた形で、`SourceRefV2` と `KnowledgeProvenance` の参照も解決する。部位・加工・表示に必要だが既存型にない情報は、小さな補助配列 `materials`、`preparations`、`evidenceBindings`、`screenCards` に保持した。入口は既存 `AI_IMPLEMENTATION_PROMPT.md` のB1のままにする。

## 1. 追補として接続する4材料

| 材料カード／既存テーマ | 現行catalogとの接続 | seed主張 | 最初から読める内容 | 局所的に未確定のまま残すもの |
|---|---|---|---|---|
| ツクシの胞子茎／F02 | p009 → `yaku:taxon:p005`。p005は関連する別の姿として案内 | b1-c001〜005 | 胞子茎と栄養茎の違い、卵とじ等、2016年の佃煮と食味の記録 | 成熟度全般の味、栄養茎の味、共通の加熱秒数・定量上限 |
| ハコベ料理の材料／F10 | p017 = コハコベ *Stellaria media*。資料のミドリハコベ *S. neglecta* は別の代替材料 | b1-c006〜008 | 2種を材料候補にする町のごま和え、紹介欄の味・食感 | その料理の厳密な部位・生育段階、味を記した時の調理条件 |
| クズ由来の精製澱粉／F12 | p006から原料植物として接続。根 → 精製澱粉 → 葛餅を分離 | b1-c009〜014 | 葛粉の加工文化、料理、葛餅の食感と提供条件、製造と飲食の季節 | 生根の食用判定、家庭の無毒化手順、任意商品の原料割合 |
| ツユクサの若い材料／X02 | p053 = *Commelina communis*。若葉・茎先と歴史記事の上方茎をclaimごとに区別 | b1-c015〜018 | 農研機構の若い材料の利用、1976年の上方茎・味・料理の筆者記録 | 若葉そのものの味、歴史的な味の特定調理条件、全国の採取暦 |

味の調理状態が不明な一項目があっても、資料がある料理や食文化まで隠さない。未知は `null` と局所的な説明に残す。資料上の知識から、撮影株の摂取可能性を生成する処理は含めない。

## 2. 既存型への割り当て

| 既存型・接続先 | manifestの値 | 実装時の扱い |
|---|---|---|
| `KnowledgeClaim.subjectType/subjectId` | `food_material`／`food-material:b1-m001`等 | 植物全体に `edible=true` を持たせない |
| `context.materialId` | `materials[].id` | 現行ではstring。`yaku:material:`はmedicinal_material専用なので食品を型偽装しない |
| `context.plantPart` | 胞子茎、根由来澱粉、上方茎等 | 未記載は省略し、補助materialでnullを保持 |
| `context.preparationId` | `preparations[].id` | 具体的調理に帰属する味だけ結ぶ。一般的な葛餅の食感を特定提供レシピで実測したようにしない |
| `context.timepoint`／`temporalRole` | 2016年の本人記録、1976年の歴史記録 | 発行年・公開URLの年・読んだ日を分ける |
| `object` | 表示文、味語、料理名、条件と未記載値 | 表示は `textJa` から。条件を落とす短縮要約を別LLMに作らせない |
| `SourceRefV2` | `sourceRefs` | 出典のscopeは食利用／分類／命名等を分ける。分類DBは食味根拠にならない |
| `KnowledgeProvenance` | `provenance` | AIの要約として記録。未実施の専門家審査を入れない |
| `VersionedKnowledgeRecord` | `claimRecords` | 現在はstaging。実装検証後にproductionへ昇格した時刻を実値で記録 |
| 元調査と本文locator | `evidenceBindings`／`sourceMetadata` | claim ID、固定blobのJSON pointer、本文見出し／PDF頁が追える |
| 現行 `plantFieldProfiles.ts` | `primaryPlantId`／`relatedPlantIds` | canonical taxonだけで材料まで一致したと見なさない |

`food-material:` はこの補助レイヤーで明示的に割り当てた文字列IDであり、現行 `makeCanonicalId()` に存在する新kindだとは主張していない。既存のclaim/source/provenance/preparation IDは対応するcanonical prefixを使っている。loaderでIDを検査して既存branded typeに変換する。型を通すだけの大量の `as` でscope確認を省略しない。

## 3. 出典 → 既存調査 → 表示文

既存の文を全件production化するのではなく、選んだ主張だけを以下の対応で移す。完全な各claimのlocatorと本文帰属はmanifestにある。

| 公開一次資料 | 元調査のID | seed | 表示で守る範囲 |
|---|---|---|---|
| [国立科学博物館・スギナ](https://www.kahaku.go.jp/research/db/botany/wild_p100/spring/36_sugina.html)、[梅花女子大学・食文化 春のかおり](https://blog.baika.ac.jp/detail/?id=952) | TASTE5-S02/S03、TASTE5-F02-C02/C03 | c001〜005 | 博物館の胞子嚢穂除去と、関野の佃煮の所感を別の調理記録にする |
| [あさぎり町レシピ集](https://www.town.asagiri.lg.jp/kiji0034089/3_4089_3_dl_q_44390_filelib_e17d49ecfe1ba58bb694c187b1644bef.pdf#page=14)、[日本薬学会](https://www.pharm.or.jp/flowers/post_6.html) | FX4-S04/S05、FX4-H01〜H03/H05 | c006〜008、分類binding | ごま和えと植物紹介欄の食感を混ぜず、通称の材料集合を残す |
| [農林水産省・吉野本葛](https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/yosino_honkuzu.html)、[葛餅 奈良県](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/kuzu_mochi_nara.html) | FX4-S07/S08、FX4-K01〜K06 | c009〜014 | 精製澱粉・料理・提供条件に分け、具体的レシピの提供元を井上天極堂と表示 |
| [農研機構・農村の草花](https://www.naro.go.jp/event/files/naro_winter2023-nousonnokusabana-tsujo02.pdf#page=3)、[広報うまじ第62号](https://vill.umaji.lg.jp/wp/wp-content/uploads/2023/10/6b4adc279b5499d8b95eef693749964c.pdf#page=6) | FX4-S02/S03、FX4-T02/T04〜T06 | c015〜018 | 若い葉・茎先と、1976年の上方茎の記録を混ぜない |

クズの和名と学名の接続は[熊本大学薬学部薬用植物園](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003366.php)で補強した。採用分類はKewで *Pueraria lobata* が *P. montana var. lobata* の異名であることを確認したが、農水省の食材に変種の標本同定記録が付いているとはしていない。

p017の既存IPNI ID `30072255-2` は[IPNI本文](https://www.ipni.org/n/30072255-2)で *Stellaria media (L.) Vill.* を確認できる。Kewのaccepted taxon page `159330-1` とIDが異なることだけで、既存IPNI IDを誤りとして上書きしない。命名記録のIDと採用分類ページの役割を別に保持する。

## 4. 本文再確認で必要になった訂正

`research-corrections.json` に、元の入力を消さず追える訂正を記録した。

**FX4-S03の年月は1976年12月1日。** 同一URLを再取得したPDF表紙には「昭和51年12月1日発行／第六十二号」とある。旧入力の1988年7月は再採用しない。ファイルは3,770,643 bytes、SHA256 `a89987677bd8a263fde57c382128a441c9e0a1d74131ba9747f5336ab60ac234`。記事はPDF6頁で、上方の柔らかい茎、春〜秋、淡泊という筆者所感、料理、島崎英夫の署名は引き続き確認できる。先端の葉を外す扱いと、そのまま調理する筆者自身の選択も区別する。

**梅花ブログの原文は「頭の胞子とハカマ」。** これだけで胞子嚢穂全体の除去まで断定しない。B1では「袴などの下処理」に狭め、胞子嚢穂の除去を明示する博物館の別料理と分離する。佃煮・調味料・筆者の食味所感は維持する。

元調査の追跡先は固定コミット `cde9325be3ae2d868a4f2bacc6dff58f1cdfd417` のblob。そのtreeは `60d341dbb56ab2f28efbe58ae34bae9f0f0588df` で、第4版コミット `3b58503dec4c297ad6b14f71ab55f8bfee855fc9` と同じ。現在の `research/2026-12-08-food-expansion.json` と `research/2026-12-08-taste-and-stage-followup.json` の訂正済み本文、およびこのseedの訂正overlayを併用する。固定blobに旧日付があることは、実装文に旧日付を残す理由にならない。

## 5. 写真なし図鑑と候補からの文を分ける

`screenCards.sections[].claimIds` は両画面で同じ。観察の有無が変えるのは導入文と、その観察に関連する材料かどうかの表示だけ。

| 場面 | 導入文の例 |
|---|---|
| 未撮影でp009を開く | 「ツクシの胞子茎を料理した記録」 |
| p009が写真候補 | 「候補のツクシに関連する、胞子茎の料理記録。」 |
| p005が写真候補 | 「同じ植物の別の姿：ツクシの胞子茎の料理記録。」 |
| p006が写真候補 | 「クズ候補からたどる、精製された葛粉の食文化。」 |
| p053の歴史的な味 | 「1976年の筆者記録：上方の茎」と表示し、その下に味の所感を出す |

このseedの基準commitでは植物詳細の一般食知識が旧gateの影響を受けていたが、PR #73で独立した食知識欄と `FoodSubjectView` が実装された。現在はその欄・selectorへ追補し、同じ用途のカードを別系統で作らない。食品の説明をcultureと偽装したり、架空の `expert_verified` を作ったりしない。見出しは「味・食感」「料理の記録」「どの部分の話？」など読み手に分かる表現でよく、stagingなど内部状態は開発UIに限る。

資料知識の公開に必要なのは、この小さなclaim集合の本文対応・scope・参照・表示の検証である。全53テーマの完成、全地域全条件の実写、専門家の新規判定、常に2出典という条件をB1に持ち込まない。識別候補の不確実性は候補文に保持し、一般知識の本文を一括でロックしない。

## 6. source licenseと写真の権利

このseedに含めるのは、今回独自に書いた事実の要約とメタデータ・リンクだけである。資料写真、原文全文、元PDFを配布ペイロードに入れない。`sourceRefs[].rightsPolicyId` と `provenance[].rightsPolicyId` は異なる対象の方針なので、後者のallowをraw sourceの許諾へ戻してはならない。

[農水省の利用条件](https://www.maff.go.jp/j/use/link.html)はPDL1.0、出典・加工主体の表記、第三者素材の別扱いを記す。葛餅の具体レシピには井上天極堂、伝統食ページ末尾のくず湯には森野吉野葛本舗という別の提供元がある。本文のpublisher、レシピの提供元、写真提供元を一つに潰さない。KewのCC BY3.0もNames and Taxonomic Backboneの表示された範囲であり、写真や他者のFlora本文へ適用しない。

原資料全体の許諾がunknownでも、短い独自の事実要約と出典リンクまで全消去する設計にはしない。一方、将来の全文RAG・埋め込み・画像利用は対象資産ごとに別のrights判定を通す。本文を読めたことを写真の再利用許可としない。

## 7. Codexの実装順と完了条件

1. 下記adapterでseedのIDとscopeを現行型へ変換する。既存selectorを再利用し、補助material／preparation／evidence locatorを保持する。18主張を18枚の味カードへ固定する必要はない。
2. 植物詳細に一般知識カードを接続する。p009は主表示、p005は胞子茎への関連表示。観察履歴0件でも本文・味・部位・出典が読めるようにする。
3. 候補から開いた場合は候補用導入文を合成する。食用可否や毒草排除済みを追加出力しない。既存の根拠付き混同注意は独立に合成する。
4. 次の挙動を実画面と少数の意味のある検査で確認し、通ったclaimだけproductionへ昇格する。stagingをproductionとして読む抜け道を作らない。

完了条件は、履歴0件と候補ありで同じ一般知識を読めること、p005に胞子茎の味が直接付かないこと、p017で2種の資料範囲が消えないこと、クズの食感の主語が葛餅であること、ツユクサの味が上方茎・1976年・筆者に帰属すること、未記載が勝手に埋まらないこと、各主張から原資料へ到達できること。カードの存在だけを検査するテストは十分でない。

本タスクで行ったのは原資料再確認、分類・部位の接続判断、seed作成、参照・scopeのオフライン検証。`food-seed-validation.json` の件数は実装・画像識別テストの通過件数ではない。

リポジトリrootで検証を再実行する例（固定コミット `cde9325` を含むcheckoutを使う）：

```sh
python docs/wild-food-knowledge/research/implementation-seed/validate_food_seed.py --repo .
```

このseedは確認済みの小さな入力であり、production更新で毎回インターネットを読み直す仕組みではない。将来の研究更新は元調査のID・source lineage・訂正overlayを参照し、この18主張への影響を局所的に判断する。

## 8. PR #73へのadapter

接続先はmain `c6339a2496f196d86cce3896ad0004ba767039be` の `src/data/foodKnowledge/{types,seed,index}.ts` と `FoodKnowledge.tsx`。既存の対象はツクシ・ハハコグサ・コオニタビラコ・イタドリで、4 subject・7 material・9 claim・8 sourceである。こちらとsubjectとして重なるのはツクシだけ。現行ツクシは `TASTE5-F02-C01/C04` を使い、今回の博物館・梅花資料は別の記録である。両方の「4」を同じ集合として扱わない。

| seedの表現 | 現行への変換 |
|---|---|
| `subjectType=food_material`、subjectId=材料ID | `FoodSubject`を解決して`food_subject`へ変換する。ツクシは既存`subject-tsukushi`を再利用する。元の主張ID・出典・scopeを保持し、変換mapを残す。 |
| `context.materialId`、補助material | `FoodClaim.materialId`と`claim.context.materialId`を同時に変換する。材料のsubjectIdをclaimのsubjectIdに一致させる。そのままspreadすると`subject_mismatch`になる。 |
| `object.textJa` | `FoodClaim.text`へ渡す。構造化objectをnullへ捨てない。 |
| `SourceRefV2`＋metadata | `FoodSource`の`readScope/locator/limits`へ実際に読んだ範囲を渡す。資料全体を読んだように広げない。 |
| claim別のprovenance・rights・本文箇所 | 既存の共有provenanceで上書きせず補助map等で保持する。source単位のlocatorだけでclaimごとの該当箇所を失わない。 |
| staging envelope | 検証・適用した追補claimだけを公開snapshotへ追加する。現行`isClaimPublishable()`はstageを見ないため、envelopeを一括で剥がしてimportしない。 |

`KnowledgeClaim`等の基礎型は残っており、全面的な知識基盤の作り直しは不要。変換後のsnapshotへ `validateFoodKnowledge()` と必要なscope検査を通し、既存9主張を保持した状態を確認する。検査でpublicに出せることと、写真個体を食べられると判断することを混ぜない。

### 材料別の接続

- **ツクシ:** 既存2主張と材料を保持する。梅花の庭の佃煮を、岡山理科大学の観察や愛媛の粕漬け材料へ上書きしない。佃煮用の材料を追加できる。p005のprimary subjectをツクシへ変えず、必要なら「同じ植物の別の姿」としてp009へ案内する。
- **ハコベ:** p017はコハコベ。ミドリハコベをaliasへ混ぜず、料理資料の二種という範囲を各カードのscopeまたは帰属と共有文へ残す。未記載の部位はnullを保つ。
- **クズ:** 根から精製した澱粉を材料にする。食感の主語は葛餅で、`dish`にも残す。現行の学名完全一致を補う場合、確認済みの *Pueraria lobata*／*P. montana var. lobata* の対応を分類のmapへ入れ、一般検索aliasをそのまま同定用の異名関係にしない。
- **ツユクサ:** 現行`scopeLabel()`はmaterial.partを使い、claim.context.plantPartを見ない。その実装を維持するなら、農研機構の「若い葉・茎先」と1976年の「上方の柔らかい茎」を二つのmaterialへ分ける。claimごとのscopeを確実に導くようselectorを改める方法でもよい。総括materialのpart:nullをそのまま表示して、部位が分かる主張まで未記載にしない。

### 味の切り口と表示単位

現行facetは苦味・甘み・香り・歯ごたえ・繊維感である。「淡泊」を甘み、「滑らか・弾力」を歯ごたえへ無理に変換しない。対応するfacetがなければ空配列のまま本文に掲載し、必要な新facetは出典と表示の意味を保って追加できる。

部位の関係、季節、筆者の量に関する注意を、味や実験結果として型合わせしない。補足topicを足すか、関係するカードの条件へ合成してよい。18個の原子的な主張は、読めるまとまりへ組み合わせられる。元claim ID、本文箇所、必須条件は保持する。

既存の「ツクシのタイトルが2件」というテストは、既存2主張の保持と新主張の正しい追加を検査する形へ更新できる。材料分離・同名別植物・検索・訂正の意味の検査は残す。年月と梅花の訂正は現行researchへ反映済みだが、PR #73のruntimeにはまだ該当claimがなく、今回の訂正を既存画面の誤表示修正と報告しない。
