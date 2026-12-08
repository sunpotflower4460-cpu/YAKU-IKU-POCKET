# 野草13種の食情報・一次資料メモ

統合第3版・更新確認：2026-12-08。33出典・92主張を収録。YAKU-IKU-POCKETの候補別知識カードに使うための調査草案。個人開発で参照できる公開資料を集め、部位・味・処理・地域を分けた。写真の個体を食べてよいと判断した資料ではない。専門家への個別判断依頼は前提にしていない。

## 主要結果

| 候補 | 食用記録の部位 | 資料の味・食感 | 記録された処理・文脈 | 有毒植物との直接関係 |
|---|---|---|---|---|
| セイヨウタンポポ | 軟白葉／根・花 | 生の軟白葉は少し苦い。同じ筆者は加熱した軟白葉では苦味をほとんど感じなかった。／花には少し苦味。 | 葉をおひたし・天ぷら・汁の具、根をきんぴら風の炒め物、花を寒天に使う例。 | 今回の資料では直接関係を未確認（存在しないとの意味ではない） |
| ヨモギ | 新芽、柔らかな若葉 | さわやかな香り、ほろ苦さ。／芽吹いた葉を用いた草餅の香り。 | 栃木の草餅では洗浄、重曹入りの湯で茹でる、水に浸してあくを抜く、絞って細かくする、という下処理を記載。 | トリカブト：若葉 |
| スベリヒユ（ひょう） | 若い茎と葉 | 乾燥前のひょうには酸味、干したひょうの煮物には軽い歯ごたえという説明。／茹でるとぬめりが出るという実食記録。 | 乾燥保存は茹でた後に天日干し。干したものは水戻し・水替えを行い煮物にする地域レシピ。 | コニシキソウ：地をはう外観・葉 |
| ツクシ（スギナの胞子茎） | 胞子茎（ツクシ）／若い栄養茎・栄養葉についても、昔は茹でて佃煮等にしたという別の歴史記録がある。 | 苦味。植物園資料は胞子にもやや苦味があると説明。 | 甲賀市公開資料は『はかま』を除き、湯通ししてあくを抜く方法と天ぷら・佃煮を記す。 | 今回の資料では直接関係を未確認（存在しないとの意味ではない） |
| セリ（食文化例：仙台せり） | 葉・茎・根 | さわやかな香り、歯切れのよいシャキシャキした食感。 | 雑煮・鍋という加熱料理への利用を記載。 | ドクゼリ：若葉 |
| ノビル | 鱗茎／葉と球根 | ぴりっとした辛さとネギ属特有の風味。加熱条件別の官能評価は下記の研究文脈で別記。 | 地域記録では葉・球根を茹でて酢味噌和えにする。別地区には味噌和えやジャガイモと煮る記録。 | スイセン・ヒガンバナ・タマスダレ：混生する球根植物の混入 |
| ドクダミ | 葉／根茎の茹で・水さらしによる臭気除去が記載される。 | 根茎の臭気と、茹で・水さらしによる臭気の変化。 | 天ぷらという利用方法、および根茎を茹でて水にさらす臭気処理を記載。 | 今回の資料では直接関係を未確認（存在しないとの意味ではない） |
| ユキノシタ | 葉 | 採用資料に未記載 | 天ぷらにする利用方法を記載。 | 今回の資料では直接関係を未確認（存在しないとの意味ではない） |
| フキ／フキノトウ | 葉柄（ふき）と花穂（ふきのとう） | えぐみ・苦味が強い。 | 茹でこぼし・水さらしによるあく抜きは、風味調整に加え、含有するピロリジジンアルカロイド類を減らすことが農水省調査で検証されている。 | ハシリドコロ・フクジュソウ：ふきのとうに似る芽など |
| アシタバ | 若葉 | 特有の香り、やや苦味。 | おひたし・天ぷら・和え物という利用方法。八丈島の植物公園も天ぷら・お浸しを紹介。 | チョウセンアサガオ：葉 |

| イタドリ | 春の若芽 | 酸味、歯ごたえ | 地域資料の皮むき・湯通し・水さらしと料理。成分ゼロの証明にはしない | 今回の採用資料では直接関係を未評価 |
| カラスノエンドウ／ヤハズエンドウ | 若芽・若葉・若い鞘 | 茹でた鞘の豆らしい風味と筋の硬さは記事筆者の感想 | 資料はVicia sativa subsp. nigra。成熟乾燥種子へ拡張しない | 今回の採用資料では直接関係を未評価 |
| ワラビ | 地域の春の山菜素材 | ぬめり・柔らかさ、たたき料理のとろみ | アク抜き済み素材の利用。前処理と残留への注意を保持 | 今回の採用資料では直接関係を未評価 |

## 実装時に保持する区別

- 食情報は候補植物の知識として閲覧できる。写真の同定が保留でも、その候補の文化・部位・味・料理例を閉じる必要はない。
- セイヨウタンポポの苦味比較は、大学職員が購入した軟白栽培葉の実食。セリの根や食感は、管理された『仙台せり』という栽培産品の説明。撮影個体の産地や管理履歴を補完しない。
- ツクシはスギナの胞子茎。若い栄養茎の歴史的な食用記録も見つかったので別フィールドに残した。全草・全生育期にまとめた edible=true は使えない。
- スベリヒユの新鮮素材の酸味、乾燥品の歯ごたえ、茹でた時のぬめりは、それぞれ調理文脈と出典を持つ。
- ユキノシタの葉の天ぷらは記録あり。味・食感は採用資料に未記載なので空欄を許容する。ドクダミも臭気の処理と、味そのものを区別した。
- フキのあく抜きは単なる味の好みだけでなく、農水省の成分低減調査を伴う。一方、他の植物の『茹でる』という料理例に同じ毒性低減の証明を自動付与しない。
- 毒草との違いは『どの部位・生育段階を見るか』と共に示す。チョウセンアサガオの単葉とアシタバの複葉の比較には葉全体が必要。ドクゼリの根茎の説明は若い葉だけの画像では確認できない。
- 毒草の関係を未確認という値は、『類似毒草なし』に表示変換しない。味見や切断して汁を見る方法を、追加撮影の代わりに案内しない。

## 第2版までの本文確認と追加研究

多賀町のノビル記録は現行の公式PDFで本文確認済み。PDF64ページ目（冊子172ページ）の地区名は「萱原」で、前版の検索索引由来の「菅原」を訂正した。本文待ちだった4主張を更新した。これは本文との対応確認であり、撮影個体の同定記録ではない。

ノビルの一次研究では、栽培試料の鱗茎について、茹で条件の違いによるセンサー応答と大学生19名の官能評価を調べている。センサーの値と人の好みは別の主張とし、試料・条件・参加者の範囲を保持した。研究中の分数や水量は実験条件であり、野外の株の安全調理手順ではない。詳細はJSON内の `food_nobiru` と `kayashima_2022_nobiru` を参照する。

## 第3版の追加と自動収集の検査

イタドリ、カラスノエンドウ、ワラビを追加し、13記録・33出典・92主張とした。原発信元の確認用の紹介資料も出典数に含む。研究33件や独立証拠33系統という意味ではない。

カラスノエンドウでは亜種名と親種名の範囲、ワラビでは下処理済みという料理の前提と研究の方法欄、海外情報では掲載機関と原発信機関を区別した。これらの保持条件は`knowledge-transformation-cases.json`の24ケースに対応する。全体のpublication_statusは引き続き調査素材であり、一括して本番掲載済みや食用承認済みへ変更しない。

## 一次資料一覧

以下は内容の根拠。文章や掲載写真の再配布許諾とは別である。各出典の対象範囲・取得状態を保持し、原本全文や写真は同梱しない。

### toho_dandelion

[セイヨウタンポポ／私が関わった生き物たち](https://www.mnc.toho-u.ac.jp/v-lab/creaturesImet/category/plant/seiyou_tanpopo.html) — 東邦大学メディアネットセンター・薬草園技術員の日記

該当箇所：食用（2022年3月）

根拠種別：`university_first_person_food_record`。取得状態：`passage_reviewed_for_research`。

適用範囲：葉の味の比較は筆者が購入した軟白葉の実食。無作為試験でも、野生タンポポ全般の性質でもない。

### maff_kusamochi

[草餅 栃木県／うちの郷土料理](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/31_24_tochigi.html) — 農林水産省。レシピ提供：柏村祐司・半田久江『ふる里の和食 宇都宮の伝統料理』

該当箇所：食習の機会や時季／飲食方法／保存・継承

根拠種別：`government_regional_food_record`。取得状態：`passage_reviewed_for_research`。

適用範囲：栃木の伝承料理の記録。家庭・地域でレシピは異なる。薬効・未同定個体の安全性の根拠ではない。

### maff_yomogi

[活用法はさまざま フレッシュハーブの世界](https://www.maff.go.jp/j/pr/aff/2108/spe1_04.html) — 農林水産省 aff（2021年8月）

該当箇所：フレッシュハーブの魅力／キク科 よもぎ

根拠種別：`government_food_feature`。取得状態：`passage_reviewed_for_research`。

適用範囲：一般的な食材紹介で、調理後の味の測定や官能評価ではない。

### tokyo_poison_pairs

[有毒植物による食中毒に注意しましょう](https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/00.html) — 東京都保健医療局

該当箇所：食用植物と間違えやすい有毒植物の対照表

根拠種別：`government_toxic_lookalike_table`。取得状態：`passage_reviewed_for_research`。

適用範囲：誤認関係と似る部位の根拠。表の一項目を個体同定の十分条件にしない。

### maff_hyouboshi

[ひょう干しの煮物 山形県／うちの郷土料理](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/hyoboshinonimono_yamagata.html) — 農林水産省。レシピ提供：山形県

該当箇所：歴史・由来／飲食方法／作り方

根拠種別：`government_regional_food_record`。取得状態：`passage_reviewed_for_research`。

適用範囲：干したひょうの食感と、生のひょうの酸味を分けて紹介している。加工後の味を植物すべてに転用しない。

### abiko_suberihiyu

[広報あびこ 第1053号（2001年9月16日）](https://www.city.abiko.chiba.jp/shisei/kouhou/abiko/backnumber/h1-20backnumber/h13hakkoubun.files/2001_0916.pdf) — 我孫子市

該当箇所：4ページ下部 スベリヒユ

根拠種別：`municipal_botanical_column`。取得状態：`passage_reviewed_for_research`。

適用範囲：古い自治体広報の食用記録。本文の量的・毒性評価ではない。PDF画像と検索索引を確認。

### enken_suberihiyu

[オープンデー準備しています－スベリヒユの収穫も－](https://www.enken.jp/column/column6/6551) — 公益財団法人 園芸植物育種研究所（長廣匠亮）

該当箇所：スベリヒユの収穫・調理／コニシキソウとの比較

根拠種別：`research_institute_first_person_column`。取得状態：`passage_reviewed_for_research`。

適用範囲：味と食感は筆者の実食記録。シュウ酸や比較植物への言及はコラムの説明であり、残留量・摂取量の検証研究ではない。

### shigei_sugina

[おかやまの植物事典：スギナ](https://www.shigei.or.jp/herbgarden/album/sugina/album_sugina.html) — 重井薬用植物園

該当箇所：胞子茎と栄養茎の説明／2018年3月24日

根拠種別：`botanical_garden_morphology_and_food_history`。取得状態：`passage_reviewed_for_research`。

適用範囲：若い栄養茎の歴史的な食用記録もある。全生育期・全草の現代的な調理条件を示した資料ではない。

### maff_tsukushi

[つくしが顔を出しています](https://www.maff.go.jp/tokai/keiei/shokuhin/bunka/attach/pdf/kaihou-93.pdf) — 農林水産省 東海農政局・東海地域の和食文化ネットワーク

該当箇所：PDF1ページ つくしの記事

根拠種別：`government_food_culture_newsletter`。取得状態：`passage_reviewed_for_research`。

適用範囲：卵とじ・お浸し、あく抜きの食文化紹介。栄養・健康訴求は本データに採用しない。

### koka_tsukushi

[ゆうポケット29号・春の山野草](https://www.city.koka.lg.jp/secure/14767/yupocket29.pdf) — 甲賀市が公開する地域広報PDF

該当箇所：PDF5ページ『ツクシ』

根拠種別：`municipal_food_culture_column`。取得状態：`passage_reviewed_for_research`。

適用範囲：PDF画像で、はかま除去・湯通しによる灰汁抜き・天ぷらや佃煮を確認。工程時間・成分残留量の定量根拠ではない。

### maff_sendai_seri

[第149号：仙台せり](https://www.maff.go.jp/j/shokusan/gi_act/register/0149/index.html) — 農林水産省 地理的表示保護制度

該当箇所：特性／地域との結び付き

根拠種別：`government_registered_cultivated_product`。取得状態：`passage_reviewed_for_research`。

適用範囲：栽培・選抜・出荷管理された仙台せりの特性。写真の野生セリや水辺植物すべてに転用しない。

### mhlw_dokuzeri

[自然毒のリスクプロファイル：ドクゼリ](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082096.html) — 厚生労働省

該当箇所：形態／中毒予防対策／間違えやすい植物

根拠種別：`government_toxic_plant_profile`。取得状態：`passage_reviewed_for_research`。

適用範囲：若葉のセリ誤認と、成長期の根茎等の特徴の根拠。味見・採集・切断を識別操作として案内しない。

### noda_nobiru

[ノビル（野蒜）](https://www.city.noda.chiba.jp/shisei/1016739/1016740/kusakoho/kusazukan/1015602.html) — 野田市 草花図鑑

該当箇所：特徴／誤食事故の多い山菜

根拠種別：`municipal_botanical_food_and_risk_record`。取得状態：`passage_reviewed_for_research`。

適用範囲：植物の味・風味の記載。個別の調理条件を特定した官能評価ではない。毒草は混生・混入も問題としている。

### taga_nobiru

[多賀町文化財保存活用地域計画2・参考資料の郷土食／方言表](https://www.town.taga.lg.jp/material/files/group/11/tagabunka-02.pdf#page=64) — 多賀町

該当箇所：PDF64ページ（冊子172ページ）：萱原／保月のノビル行。PDF67・69ページ（冊子175・177ページ）：保月の方言。

根拠種別：`municipal_regional_food_record`。取得状態：`full_pdf_body_verified`。

適用範囲：地域の食用記録。茹で時間・量・毒性残留や採取個体の安全性は検証していない。旧検索索引は萱原を菅原と誤認していたため訂正。

### kumamoto_dokudami

[ドクダミ／薬草データベース](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003405.php) — 熊本大学薬学部薬用植物園

該当箇所：薬効と用途のうち食用記述のみ

根拠種別：`university_botanical_database`。取得状態：`passage_reviewed_for_research`。

適用範囲：生食は東南アジアの一部という文脈。薬用部位『花期の地上部』を食用部位に転記しない。薬効の記載は不採用。

### kumamoto_yukinoshita

[ユキノシタ／薬草データベース](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/007412.php) — 熊本大学薬学部薬用植物園

該当箇所：薬効と用途のうち食用・観賞用の記述のみ

根拠種別：`university_botanical_database`。取得状態：`passage_reviewed_for_research`。

適用範囲：味・食感の記載はない。薬効の記載は不採用。

### maff_fuki_pa

[食品中のピロリジジンアルカロイド類に関する情報](https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/pyrrolizidine_alkaloids.html) — 農林水産省

該当箇所：5 国内実態調査／フキ（平成27～29年）

根拠種別：`government_analytical_food_risk_research`。取得状態：`passage_reviewed_for_research`。

適用範囲：PA含有実態と低減の調査。あく抜きでゼロになる、どの方法・量でも安全になるという根拠ではない。

### maff_fuki_leaflet

[ふき・ふきのとうはあく抜きして食べましょう](https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/attach/pdf/pyrrolizidine_alkaloids-10.pdf) — 農林水産省

該当箇所：PDF1〜2ページ（2022年11月第2版）

根拠種別：`government_food_risk_guidance`。取得状態：`passage_reviewed_for_research`。

適用範囲：農水省の親ページから現行リンクを辿って本文を確認。加熱のみと、ゆでこぼし・水さらしを区別する。低減試験は各4点の試料の条件付き結果で、万能な無毒化ではない。

### maff_poison_pairs

[有毒植物による食中毒を防ぐために](https://www.maff.go.jp/j/syouan/nouan/rinsanbutsu/leaflet.html) — 農林水産省

該当箇所：食用と間違えやすい有毒植物の対応表

根拠種別：`government_toxic_lookalike_table`。取得状態：`passage_reviewed_for_research`。

適用範囲：フキ（ふきのとう）とハシリドコロ・フクジュソウの対応根拠。似る生育段階と部位の確認が必要。

### kumamoto_ashitaba

[アシタバ／薬草データベース](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003570.php) — 熊本大学薬学部薬用植物園

該当箇所：植物解説／薬効と用途の食用記述

根拠種別：`university_botanical_database`。取得状態：`passage_reviewed_for_research`。

適用範囲：薬効を転載しない。学名欄の先頭欠落は八丈植物公園の学名で確認する。翌日再生という説明は事実として採用しない。

### tokyo_ashitaba

[アシタバ／八丈植物公園・八丈ビジターセンター](https://www.tokyo-park.or.jp/park/hachijo/creature/detail/0053.html) — 公益財団法人 東京都公園協会

該当箇所：学名／一言

根拠種別：`botanical_garden_local_food_and_cultivation`。取得状態：`passage_reviewed_for_research`。

適用範囲：八丈島の植物・山菜利用の紹介。若葉の味の根拠には熊本大学の記述を用いる。

### mhlw_datura

[自然毒のリスクプロファイル：チョウセンアサガオ](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000060246.html) — 厚生労働省

該当箇所：形態／間違えやすい植物

根拠種別：`government_toxic_plant_profile`。取得状態：`passage_reviewed_for_research`。

適用範囲：誤認する部位は葉。食用知識は否定せず、候補照合時の類似種情報として使う。

### kayashima_2022_nobiru

[山野草ノビル（Allium macrostemon Bunge）の嗜好特性とDPPHラジカル消去活性](https://doi.org/10.11428/jhej.73.31) — 一般社団法人 日本家政学会／著者所属：佐賀大学等

該当箇所：日本家政学会誌 73(1), 31–38 (2022)。2実験方法（1）試料、（2）味覚応答、（3）官能評価；3実験結果。

根拠種別：`peer_reviewed_primary_food_sensory_and_sensor_study`。取得状態：`full_pdf_body_verified`。

適用範囲：佐賀大学で栽培・5月収穫の試料と特定条件の実験。味覚センサーと大学生の官能評価を分ける。処理条件を一般的な安全調理時間へ変換しない。DPPH等の試験管内指標を人の健康効果に転記しない。

## 取り込み時の状態

出典本文との対応を確認できても、アプリ内のtaxon conceptとの接続、適切な部位・成長段階、表示文の検査は別に必要である。全項目を一括で専門家確認済みや本番公開済みにしない。一つの主張に不足があっても、他の根拠のある知識は利用できる。

画像識別API実行は0件。ここにある10種の知識レコードは、写真の正解ラベル付き評価集合ではない。更新の差分は `evidence/food-evidence-change-log.json` に記録した。

### maff_itadori_kochi

[いたどりの油いため 高知県](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/itadorinoaburaitame_kochi.html) — 農林水産省 うちの郷土料理

該当箇所：歴史・由来／食習の機会や時季／飲食方法

根拠種別：`government_regional_food_record`。取得状態：`source_body_passage_reviewed`。

適用範囲：高知の食文化と下処理の記録。生食の記載は文化の記述として保持し、未同定の株をその場で味見する手順にしない。

### wakayama_itadori

[イタドリ](https://www.pref.wakayama.lg.jp/prefg/130600/130651/corection/itadori.html) — 和歌山県 西牟婁振興局

該当箇所：特徴／食べ方／補足

根拠種別：`government_regional_food_record`。取得状態：`source_body_passage_reviewed`。

適用範囲：若芽利用、酸味、シュウ酸への注意を述べる産地紹介。定量的な安全量や毒素ゼロの証明はない。

### ffpri_itadori

[イタドリ（Reynoutria japonica）](https://www.ffpri.go.jp/labs/mebaezukan/itadori.html) — 森林総合研究所 芽ばえ図鑑

該当箇所：表題／特徴／見分けるポイント

根拠種別：`research_institute_botanical_record`。取得状態：`source_body_passage_reviewed`。

適用範囲：資料中の和名と学名の対応および実生形態。料理写真や野外の株の確定同定の根拠にはしない。

### kyoto_karasunoendou

[京大！バイオスクープ file8 5月の野草 ヤハズエンドウ（カラスノエンドウ）](https://eco.kyoto-u.ac.jp/?p=8944) — 京都大学 エコ〜るど京大

該当箇所：2023-05-22、学名欄／へぇ☆☆☆ 食べられる。しかもおいしい

根拠種別：`university_first_person_food_record`。取得状態：`source_body_passage_reviewed`。

適用範囲：Vicia sativa subsp. nigraの鞘を茹でた筆者の実食。査読官能試験ではなく、全員の好み・乾燥種子・全草・属全体へ広げない。

### shigei_karasunoendou

[カラスノエンドウ／ヤハズエンドウ](https://www.shigei.or.jp/herbgarden/album/karasunoendou/album_karasunoendou.html) — 重井薬用植物園 おかやまの植物事典

該当箇所：2021-04-24、表題／花後の豆果と若い部位の食用／和名の説明

根拠種別：`botanical_garden_morphology_and_food_record`。取得状態：`source_body_passage_reviewed`。

適用範囲：春の若芽・葉・若い鞘の利用。成熟乾燥種子の食用や、昔カラスノエンドウと呼ばれた別種V. sepiumの食用を裏付けない。

### maff_warabi_yamagata

[わらびたたき 山形県](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/warabitataki_yamagata.html) — 農林水産省 うちの郷土料理

該当箇所：歴史・由来／食習の機会や時季／飲食方法

根拠種別：`government_regional_food_record`。取得状態：`source_body_passage_reviewed`。

適用範囲：山形の料理例。アク抜き済み素材が前提で、記載された後段の加熱だけをアク抜き全工程に置き換えない。

### maff_2016_akunuki

[家庭でできる食品安全 平成28年度食品安全セミナー 資料2](https://www.maff.go.jp/j/syouan/seisaku/seminar_jisseki/pdf/h28_siryo2.pdf) — 農林水産省 消費・安全局

該当箇所：2016-12-01、PDF27ページ（印刷26ページ）③調理：アク抜き

根拠種別：`government_food_safety_guidance`。取得状態：`source_body_passage_reviewed`。

適用範囲：ワラビ・フキの毒素低減と残留への注意。毒素の完全除去や無制限の摂取安全を示す資料ではない。

### niph_2008_warabi

[重金属等を含む食品の安全性に関する研究 200837023A](https://mhlw-grants.niph.go.jp/project/15871) — 厚生労働科学研究成果データベース／研究代表者 香山不二雄

該当箇所：2008年度、研究報告書（概要版）の研究方法3／結果と考察3

根拠種別：`primary_research_project_summary`。取得状態：`source_body_passage_reviewed`。

適用範囲：100gの15検体を用いた試験。方法欄の塩漬群は重曹灰汁抜き後と記載される一方、結果欄では工程名が短縮される。塩だけの処理効果・標準調理法・安全量に読み替えない。

### cfs_2014_bracken

[Risk in Brief: Bracken Ferns and Carcinogen](https://www.cfs.gov.hk/english/programme/programme_rafs/programme_rafs_fci_02_04.html) — 香港食物環境衛生署 Centre for Food Safety

該当箇所：August 2014; Consumption of Bracken Ferns / How to Reduce the Risk?

根拠種別：`government_risk_communication_primary`。取得状態：`source_body_passage_reviewed`。

適用範囲：香港向けの2014年情報。日本の食品安全委員会独自の評価・日本向け標準調理時間として扱わない。本文には別のシダの例もあるため植物と工程の主体を保持。

### fsc_2014_bracken_index

[香港食物環境衛生署食物安全センター「ワラビと発がん物質」情報の紹介](https://www.fsc.go.jp/fsciis/foodSafetyMaterial/show/syu04100490482) — 食品安全委員会 食品安全関係情報データベース

該当箇所：冒頭の利用上の注意／情報源／資料日付2014-08-27

根拠種別：`government_index_translation_not_original_opinion`。取得状態：`source_body_passage_reviewed`。

適用範囲：原発信元は香港CFS。同委員会の見解として引用しないと明記。原文と独立した根拠2件には数えない。
