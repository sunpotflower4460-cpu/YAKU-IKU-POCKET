> 調査履歴（2026-12-07）。本文は当時の範囲を保存したものです。最新の実装方針は [設計の入口](../README.md)、後続調査と比較表は [調査索引](README.md) を参照してください。

# YAKU-IKU-POCKET：野草の食文化・味・安全情報の調査

調査日：2026年12月7日（日本時間）\
対象：[YAKU-IKU-POCKET](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET)、main `b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657`

## 調査で分かったこと

**撮影を入口に、野草の名前、食べられてきた部位、味、料理、似た有毒植物を学べるアプリは実現できる。食文化の情報を具体的に増やす余地も大きい。** 今回は食文化・食利用の資料を28項目、有毒植物の対照資料を8項目に整理した。これは公開用データを育てるための一次調査であり、36種類の採集可否を判定した一覧ではない。名称が複数種を含む項目や、同種の別部位をまとめた項目もある。

農水省の地域料理、自治体の植物・栽培資料、国立科学博物館、学会抄録、食品安全の公的資料を比較した。全150カタログ項目の調査、分類IDへの最終対応付け、各料理の安全条件の監修、実機写真による同定性能評価は今回の完了範囲に含まれない。

情報は、**種や食材についての記録**と、**今写っている個体の確認状態**を別々に持つ。前者は根拠を付けて詳しく読めるようにし、後者から自動で「食べてよい」を出さない。この区別により、写真が未確定でも、ヨモギの草餅やスベリヒユの保存食について学べる。

### 食の知識を増やせる具体例

- **スベリヒユ**：山形の「ひょう干し」は、身近な野草を冬や正月の食卓につないできた例。酸味と乾燥後の食感の違いも説明できる。[農水省の食文化記録](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/hyoboshinonimono_yamagata.html)
- **ノビル**：2018年の小規模な官能評価では、部位や料理によって評価が変わった。大学生18人・19人を対象とした学会抄録であり、全国共通の味の順位ではない。「料理を選ぶ香り」という説明に向く。[日本調理科学会](https://www.jstage.jst.go.jp/article/ajscs/30/0/30_94/_article/-char/ja/)
- **タラノメ**：栽培品と天然品、芽の成長による苦味の違いが、公的機関の食材解説にある。「苦いからまずい」と固定せず、好みを選べる情報にできる。[FAMIC](https://www.famic.go.jp/public_relations_magazine/kouhoushi/back_number/201405-36.pdf#page=14)
- **クズ**：根由来の精製澱粉と、そこから作る葛餅の文化を扱える。これを根・若葉・花の一括した食用表示へ広げない。[農水省の伝統食品記録](https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/yosino_honkuzu.html)

## 1. 「緩すぎず、厳しすぎず」を決める軸

単に安全側と自由側の中間を取る方式にはしない。主張ごとに、その根拠が何を示しているかを見る。

| 軸 | アプリで示す情報 | 取り違えない点 |
|---|---|---|
| 食文化・利用 | 地域、料理、部位、成長段階、食材としての継承 | 利用記録だけで目の前の株を承認しない |
| 味・食感 | 香り、酸味、苦味、辛味、ぬめり、硬さ、調理条件 | おいしさと毒性を同じスコアにしない |
| 条件・危険 | 類似種、使わない部位、必要な処理、現在の注意情報 | 「加熱」「あく抜き」を全植物共通の無毒化処理にしない |
| 個体の確認 | 写真の候補、確認できた特徴、未確認事項 | 種の候補やAIスコアを摂取許可に変換しない |

「食べられない」の中も区別する。有毒と分かっている、部位が違う、昔の特殊利用しか確認できない、食用資料が不足している、写真の同定が不明という状態は別である。資料不足の種を毒草と断定せず、同時に食用にも昇格させない。

味は、**「食文化あり・香りが強い・この料理に使われる」**という組み合わせで伝える。「美味しくない」を固定ラベルにするより、「苦味が強く好みが分かれる」「成長すると硬くなる」「下処理や調理で評価が変わる」という出典付きの説明が実用的である。味の記載が見つからない項目は欠測のまま残す。

## 2. 横断調査で扱いを分けた事例

### フキ：食経験と成分の条件を一緒に載せる

農水省は長い食経験を評価しつつ、部位と下処理を区別している。アプリでも、季節の食材としての文化を紹介し、品目専用の取扱い情報へつなぐ。成分が検出されたという理由だけで食文化を消す必要はない。[農水省](https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/attach/pdf/pyrrolizidine_alkaloids-10.pdf)

### コゴミ：食文化資料と食品安全資料の役割を分ける

富山の料理記録には干したコゴミを煮る利用がある。一方、カナダ保健省はクサソテツの若芽について、生や加熱不足による食中毒と十分な加熱の必要性を案内する。日本の物産紹介に生食の説明があっても、記事数の多数決で採用しない。これは海外当局の助言であり、日本の一律の法的基準という意味ではない。[富山の食文化](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/37_29_toyama.html)／[カナダ保健省](https://www.canada.ca/en/health-canada/services/food-safety-fruits-vegetables/fiddlehead-safety-tips.html)

### 小笹うるい：栽培品の味を野生株に転用しない

GI明細書には苦味の少ない系統を選び、栽培を継いだ経緯がある。「野生のウルイも全てクセがない」と書かず、栽培系統の知識として残す。[農水省公開の明細書](https://www.maff.go.jp/j/shokusan/gi_act/register/0076/pdf/0076_specification.pdf)

### 救荒食・古い食用記録：歴史として残す

ヒガンバナは博物館の図鑑に救荒食の記録と有毒性が併記される。コンフリーも過去の食経験だけで現行の扱いを決められない例である。歴史は学べるように残し、現在の家庭料理の案内とは分ける。[国立科学博物館](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?name=%E3%83%92%E3%82%AC%E3%83%B3%E3%83%90%E3%83%8A)／[農水省](https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/pyrrolizidine_alkaloids.html)

## 3. カメラからブックへつなぐ画面案

画面上部は「候補：○○」「現在確認できた範囲」を示す。その下に「この種類の食文化」を置き、食べられてきた部位、味の特徴、料理と地域、間違えやすい植物、出典を読めるようにする。観察記録の保存は閲覧の必須条件にしない。

例えばスベリヒユの候補が出た画面なら、次の順序が分かりやすい。

1. **候補：スベリヒユ** — 同定の状態を表示。
2. **山形で親しまれる「ひょう」** — 食材としての文化へ。
3. **味の特徴** — 酸味と、乾燥による食感の変化。
4. **利用の記録** — 対象部位、郷土料理、処理の意味。
5. **この写真で未確認のこと** — 個体の確認状態を食文化と混ぜず示す。
6. **出典／ブックで詳しく読む**。

属・科までしか候補が出ない場合は、特定の一種の料理をその個体の情報として表示せず、比較する植物の資料へ進める。追加写真は学習と識別の支援として求め、枚数が揃えば安全という条件にはしない。

山形県衛生研究所は、単一特徴では区別しにくいこと、芽生えや地域差で形態が変わることを説明している。また、2023年の米国16種の識別アプリ研究では有毒種を食用種と誤った例が報告された。ただし、その研究から現在の本アプリの精度は計算できない。[県衛生研究所](https://www.eiken.yamagata.yamagata.jp/rikagaku/rikagaku_sansai_miwake.html)／[原著抄録](https://pubmed.ncbi.nlm.nih.gov/37535032/)

ブックには「香りを楽しむ」「酸味のある野草」「歯ごたえ・ぬめり」「苦味が持ち味」「七草と行事」「地域の保存食」「似た有毒植物を比べる」の入口を用意すると、初心者の関心から読み進められる。苦味などの記述は確認された食材の情報であり、未知の株を味見して確かめる操作は設けない。

## 4. 今のアプリで変えるとよいところ

以下は現mainのコード・データを読んだ結果と、それに基づく提案である。今回、アプリ本体は変更していない。

- **食文化まで閲覧制限に入っている。** `useGate.ts` では food 等が Gate 2 に分類され、非野外由来・専門家確認済み・GREEN が必要。現行の通常保存は候補またはユーザー選択であり、専門家確認を登録する機能がない。植物詳細では説明や出典を読む導線を分ける必要がある。[利用制御](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657/src/utils/useGate.ts)／[現行方針](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657/docs/SAFETY_POLICY.md)
- **一律の単語禁止が文脈まで落としている。** CIは「食用植物」なども全域で検出するため、資料名や食文化の説明まで書きにくい。撮影結果の断定、危険な利用導線、根拠の欠落を検査する方式へ改める案が適切。[CI](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657/.github/workflows/ci.yml)
- **既存のブックを活用できる。** 238記事があり、料理記事は20本。植物詳細から直接リンクするカタログ項目は150中65。一方、food用途カード109件中106件は準備中の文章であり、出典確認済みの食知識が109件あるという意味ではない。[用途データ](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657/src/data/plantUses.ts)／[ブック基盤](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657/src/data/fieldGuide.ts)
- **出典を持つ型は既にある。** `KnowledgeClaim` は個別の主張・部位・処理・出典・確認状況を、`SourceRefV2` は情報の適用範囲と取得日を持つ。これを利用し、植物詳細とブックで同じ知識を表示する。[KnowledgeClaim](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657/src/types/knowledgeClaim.ts)／[SourceRefV2](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657/src/types/sourceRef.ts)

食文化カードはGREENだけに限定しない。危険な類似種への注意が必要なセリにも、食文化は存在する。食用記録と毒性・誤認情報をそれぞれ持ち、意味の違う評価を一本の色に潰さない。

## 5. 継続して情報を増やす編集ルール

| 確認対象 | 優先する資料 | 採用する範囲 |
|---|---|---|
| 名称・分類 | 植物園、標本情報、分類データベース | 学名・異名・種の範囲。近縁種の食利用を借りない |
| 食文化・部位 | 自治体の郷土食、農水省、民族植物学・地域史 | 料理、地域、部位、時代、加工状態 |
| 味 | 官能研究、料理・生産者資料、専門家の試食記録 | 試料・調理・評価者の条件を保持 |
| 毒性・混同 | 保健当局、事故資料、原著、現在の公的評価 | 具体的な対象部位・危険・残る条件 |
| 調理 | 対象食材に合う公的助言、処理試験、管理された料理資料 | 食材状態が一致する範囲。量や除去率を推測しない |

複数のサイトが同じ元資料を転載していても、独立した根拠が増えたとは数えない。公的ドメインの食文化ページにも医療効果の記述があるため、ページ全体を一括で医学的に検証済みとしない。成分実験、食経験、臨床安全性は区別する。

部位・成長段階・加工状態・栽培系統を保持し、同じ学名なら全ての情報が共有できるという設計を避ける。量の根拠がない場合は「一日○g」のような数字を作らない。味の欠測は毒性を意味せず、危険資料欄の空欄も安全を意味しない。

公開前には、既存分類IDとの照合、各文の出典範囲、危険類似種の網羅性、対象部位・処理条件、画像の利用条件を確認する。資料の文字情報を参照できることと、写真を転載できることは別である。ブックを読むだけなら観察保存は不要とし、個体確認の状態を偽って閲覧制限を外す改修は行わない。

## 6. 収録データの読み方

次の表と同梱のCSV・JSONは調査素材である。`culture_documented` は食文化の記録、`use_note_only` は食利用解説・試食・研究の確認を表す。どちらも写真個体の安全評価ではない。`toxic_do_not_eat` は有毒植物の学習用対照。全行の `specimen_edibility` は `not_assessed` とした。

CSVでは、部位、食利用記録、味、処理の文脈、未確認事項、出典URL、確認日を分けた。注意・分類の資料が入る欄には、毒性資料以外の名称照合資料も含む。最終実装時には、それぞれを既存の主張モデルと出典スコープに割り振る。


記録の種類は資料の性格を示すもので、安全度の順位ではない。例えばミツバは栽培・食材解説を確認したため、特定地域の伝承料理として記録した項目とは別表示にしている。


## 7. 食文化・食利用28項目の一覧

ここでは対象部位と味を要約する。料理・処理の文脈、適用範囲、各出典の性格は比較表CSVに保持した。出典が扱う植物・部位の情報であり、撮影した個体の食用判定ではない。木の芽や果実を使う山菜・野生植物も一部含む。

| 対象 | 部位・段階 | 味・香り・食感の記録 | 食文化・味の資料 |
|---|---|---|---|
| ヨモギ | 春の柔らかい葉。 | 若い葉の特有の香りが草餅に生かされる。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/31_24_tochigi.html) |
| ツクシ（スギナの胞子茎） | スギナの胞子茎であるツクシ。 | 東海農政局の食文化資料に苦味の記述がある。食感の具体的な評価は今回未確認。 | [資料1](https://www.pref.shimane.lg.jp/medical/kenko/kenko/syokuiku/recipe/tsutaetaishimanenoryori/shoku_tuduri.data/02_izumo-spring.pdf#page=32) / [資料2](https://www.maff.go.jp/tokai/keiei/shokuhin/bunka/attach/pdf/kaihou-93.pdf) |
| スベリヒユ（ひょう） | 夏の葉・茎。農水省は花のつぼみを持つ前の利用を紹介し、北大資料が葉・茎を明記する。 | 農水省は生のものの酸味と、乾物にした際の軽い歯ごたえ・異なる風味を記載する。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/hyoboshinonimono_yamagata.html) / [資料2](https://hosho.ees.hokudai.ac.jp/tsuyu/top/plt/purslane/fam-j.html) |
| セイヨウタンポポ | 試食記録の軟白葉、根、花。 | 技術員の試食では葉と花に軽い苦味があり、加熱した葉の料理では苦味を感じにくかった。 | [資料1](https://www.mnc.toho-u.ac.jp/v-lab/creaturesImet/category/plant/seiyou_tanpopo.html) / [資料2](https://www.pharm.or.jp/flowers/post_38.html) |
| ナズナ | 花茎が伸びる前の若い根出葉。 | 福岡県は野草らしい風味を述べるが、苦味・辛味などの具体的な味の軸は記載していない。 | [資料1](https://biodiversity.pref.fukuoka.lg.jp/futsushu/what/whatplants/nazuna.html) |
| ノビル | 戸田市資料は球根。官能研究は栽培株の全体と保存鱗茎を対象とする。 | 戸田市はネギに似た香りと記載。官能研究では、部位・加熱時間・料理によって辛味や後味を含む評価が変わった。 | [資料1](https://www.city.toda.saitama.jp/site/opendata/kyo-saiko-p-nobiru.html) / [資料2](https://www.jstage.jst.go.jp/article/ajscs/30/0/30_94/_article/-char/ja/) |
| セリ | 春の若く柔らかい茎葉。 | 農水省は清涼感のある香りと歯ざわりを記載し、天然品と栽培品でアクの強さが異なるとも説明する。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/serino_yogoshi_miyazaki.html) |
| ミツバ | 栽培資料が扱う地上部。部位別の可食範囲を網羅した資料ではない。 | 特有の香りを生かす食材として説明される。 | [資料1](https://www.pref.nara.lg.jp/n120/16296.html) |
| イタドリ | 春の新芽・若い茎。 | 農水省は酸味と歯切れのよい食感を記載し、加熱しすぎると歯ごたえが失われると説明する。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/itadorinoaburaitame_kochi.html) |
| ハコベ／コハコベ資料 | 資料で食利用が紹介される茎と葉。 | 森林研究所は茎葉の柔らかさを記載する。甘味・旨味などは未確認。 | [資料1](https://www.pref.okayama.lg.jp/page/855090.html) / [資料2](https://www.pharm.or.jp/flowers/post_6.html) |
| ユキノシタ | 実習記録で用いられた葉。 | 市民大学の報告は、癖が少ない味と表現する。個人・集団の実習感想として扱う。 | [資料1](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?name=%E3%83%A6%E3%82%AD%E3%83%8E%E3%82%B7%E3%82%BF) / [資料2](https://www.city.higashimatsuyama.lg.jp/uploaded/attachment/4183.pdf#page=17) |
| クズ（根から精製した澱粉） | 根から取り出して精製した澱粉。掘った根そのものとは区別する。 | 農水省が記載する滑らかな口当たりと弾力は、精製澱粉を使った葛餅の食感である。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/yosino_honkuzu.html) / [資料2](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/kuzu_mochi_nara.html) |
| カラスノエンドウ（ヤハズエンドウ） | 若芽、花、若いさや。 | 今回の資料では未確認。推測で補わない。 | [資料1](https://himeji-machishin.jp/lib/files/m2-yahazuendou.pdf) |
| ハハコグサ（ゴギョウ／オギョウ） | 若葉。 | 今回の資料では未確認。推測で補わない。 | [資料1](https://www.kahaku.go.jp/research/db/botany/wild_p100/spring/02_hahakogusa.html) |
| コオニタビラコ（七草のホトケノザ） | 若葉。 | 今回の資料では未確認。推測で補わない。 | [資料1](https://toyamap.or.jp/shizen/search/%E3%82%B3%E3%82%AA%E3%83%8B%E3%82%BF%E3%83%93%E3%83%A9%E3%82%B3/) |
| ギシギシ | 薄皮に包まれた若芽、若葉、若い茎。 | 薬剤師会は若芽のぬめり、若葉・若茎の酸味を記載する。 | [資料1](https://kpanews.sakura.ne.jp/kayaku-renew/1974) |
| コゴミ（クサソテツ） | 丸まった若芽。料理資料では乾燥品も使用。 | つぼ煮では、くごみの風味を含む煮汁の味わいが紹介される。植物単体の味とは区別。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/37_29_toyama.html) |
| ウド | 春の若い芽・茎を使う山菜料理。 | 特徴的な香りと適度な苦味。油を使う料理との相性が紹介される。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/udotoshimidaikonnodonkoroni_yamagata.html) / [資料2](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/34_30_tokyo.html) |
| アケビ類（料理名『あけび』） | 今回の料理は果皮。果肉・新芽の利用とは分ける。 | 果皮はほろ苦く、味噌と合わせる食べ方が記録される。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/akebinomisozumeyaki_yamagata.html) |
| ノカンゾウ | 春に出る若芽。 | クセの少ない山菜として紹介される。官能試験の数値ではない。 | [資料1](https://www.kahaku.go.jp/research/db/botany/wild_p100/summer/24_nokanzou.html) |
| ウコギ類（料理名『うこぎ』） | 春の若芽。 | 山形の振興会資料は、苦味と香りを楽しむ山菜として紹介。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/28_19_iwate.html) / [資料2](https://sansai-kinoko.nmai.org/learn/plants/p011.html) |
| ウルイ（オオバギボウシ／栽培系統） | 食材として出荷される若い茎葉。小笹うるいは特定の栽培系統。 | ぬめりと歯切れ。小笹うるいは苦味の少ない系統を選抜したもの。 | [資料1](https://www.maff.go.jp/j/shokusan/gi_act/register/0076/pdf/0076_specification.pdf) |
| ウワバミソウ（ミズ・アカミズ） | 茎・赤い根元部分。別資料にむかごの利用もある。 | クセが少なく、歯切れとぬめりが特徴。刻むことで粘りが出る。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/28_25_iwate.html) / [資料2](https://www.rinya.maff.go.jp/tohoku/syo/huzisato/zukan/uwabamisou.html) / [資料3](https://sansai-kinoko.nmai.org/learn/plants/p008.html) |
| ゼンマイ | 山菜として処理された若芽の乾燥品・水煮。 | 干す過程で揉む作業が、柔らかい食感を生むと料理資料に記載。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/zenmaino_nimono_niigata.html) / [資料2](https://sansai-kinoko.nmai.org/learn/plants/p002.html) |
| タラノメ（タラノキの新芽） | タラノキの新芽。天然品と栽培品を分ける。 | 芽が育つと苦味が増す傾向、天然品は栽培品より香り・苦味が強い傾向を紹介。 | [資料1](https://www.famic.go.jp/public_relations_magazine/kouhoushi/back_number/201405-36.pdf#page=14) |
| フキ・フキノトウ | フキは葉柄、フキノトウは若い花穂。 | 独特の風味に加え、苦味・えぐみがある。 | [資料1](https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/attach/pdf/pyrrolizidine_alkaloids-10.pdf) |
| ワラビ | 山菜としてあく抜きした若芽。 | 細かくたたいた料理の、とろみのある食感が紹介される。 | [資料1](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/warabitataki_yamagata.html) |
| ギョウジャニンニク | 春の若い葉・茎。 | 強いニンニク様のにおいという形態・識別資料上の記述。料理の味の評価は未確認。 | [資料1](https://www.maff.go.jp/j/syouan/nouan/rinsanbutsu/pdf/02gyouja.pdf) |

## 8. 有毒植物の対照8項目

料理の候補にせず、似た食材との比較や文化の説明に用いる。家庭で食用化する手順を付けない。

| 対象 | 混同・適用範囲の注意 | 根拠 |
|---|---|---|
| ドクゼリ | セリやワサビとの混同に注意。セリと同じ場所に生えていても食用と判断しない。 | [資料1](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082096.html) / [資料2](https://www.city.niigata.lg.jp/iryo/shoku/syokuei/shokucyudokuinfo/yudokushokubutsu/dokuzeri.html) |
| トリカブト類 | ヨモギ、ニリンソウ、モミジガサ等との混同に注意。葉形など一つの特徴や加熱だけで食用と判断しない。 | [資料1](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082112.html) / [資料2](https://www.eiken.yamagata.yamagata.jp/rikagaku/rikagaku_sansai_miwake.html) / [資料3](https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/00.html) |
| スイセン類 | ニラやノビル等との混同に注意。家庭の庭の個体や加熱料理でも誤食を防げるとは限らない。 | [資料1](https://www.pref.aomori.lg.jp/release/2021/67794.html) / [資料2](https://www.maff.go.jp/j/syouan/nouan/rinsanbutsu/pdf/01nira.pdf) / [資料3](https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/00.html) / [資料4](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000075843.html) |
| イヌサフラン | ギョウジャニンニクやギボウシ、ジャガイモ、タマネギ等との混同に注意。花が見えないことを食用の根拠にしない。 | [資料1](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000058791.html) / [資料2](https://www.maff.go.jp/j/syouan/nouan/rinsanbutsu/pdf/02gyouja.pdf) |
| バイケイソウ類 | ギョウジャニンニク、オオバギボウシ等との混同に注意。新芽の写真や加熱だけで食用と判断しない。 | [資料1](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079821.html) / [資料2](https://www.maff.go.jp/j/syouan/nouan/rinsanbutsu/pdf/02gyouja.pdf) / [資料3](https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/00.html) |
| ヨウシュヤマゴボウ | 「ヤマゴボウ」の呼称で食材と混同しない。東京都資料が紹介するヤマゴボウ漬物の原料はモリアザミの根で、本種ではない。 | [資料1](https://www.eiken.yamagata.yamagata.jp/rikagaku/rikagaku_sansai_miwake.html) / [資料2](https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/00.html) |
| ヒガンバナ | 国立科博は有毒性と飢饉時の利用歴を併記。『昔食べた』だけで食用候補へ昇格しない。ノビル等との混同情報も残す。 | [資料1](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?name=%E3%83%92%E3%82%AC%E3%83%B3%E3%83%90%E3%83%8A) / [資料2](https://www.eiken.yamagata.yamagata.jp/rikagaku/rikagaku_sansai_miwake.html) |
| コンフリー（ヒレハリソウ） | 農水省はPA類による懸念と、コンフリー及びそれを含む食品の流通・販売禁止を説明。古い野草本だけで現行の扱いを決めない。 | [資料1](https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/pyrrolizidine_alkaloids.html) |

## 9. 調査の実施範囲と残る確認

今回確認したのは、食利用28項目と危険対照8項目の文献・公的資料、および現在のアプリの表示条件である。文献は総説、機関解説、地域の伝承、個人試食、研究抄録を含み、すべてが実験研究という意味ではない。

採取場所ごとの薬剤散布、衛生状態、出荷制限、採取権限や保護対象、各利用者のアレルギー等を判定した資料ではない。こうした情報は植物名や写真の見た目だけで確定できないため、製品化時には別の確認項目として扱う。

今回の成果を本番データにする前に、学名・部位の照合、各文と出典の対応付け、食品安全に関わる条件の確認を行う。写真AIについては、誤認しやすい有毒種、芽生え、複数株の混在、カタログ外種を含む評価が必要であり、本調査は精度を実測していない。

味の記述と料理・文化の情報は積極的に充実させ、未確認の個体を食用と断定する接続は作らない。この方針なら、野草の楽しさと具体的な知識を前に出しながら、情報の根拠も保てる。
