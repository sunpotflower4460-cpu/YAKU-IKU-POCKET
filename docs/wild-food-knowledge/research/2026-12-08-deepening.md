> 調査履歴（2026-12-08、追加調査前）。F13・F30・F40・F42・F43の未確認点は後続調査で更新があります。[追加調査](2026-12-08-food-evidence-gaps.md) と [現在の比較表](food-evidence-51.csv) を優先してください。実装方針は [設計の入口](../README.md) を参照してください。

# 野草を「食べる知識」までつなぐアプリ：深掘り調査と設計案

調査日：2026年12月8日（日本時間）\
対象：YAKU-IKU-POCKET。前回の食文化調査を拡張した研究・編集資料。

## 今回の到達点

**野草の食利用を、部位・成長段階・調理状態・味の根拠まで分けることで、具体的で読みたくなるブックにできる。自動判別は、追加撮影と名前・部位の正確な照合、対象群ごとの実測で改善する。**

新たに15項目を調べ、既存の10項目も再調査した。比較CSVは食文化・食利用43項目と有毒植物の対照8項目、計51項目に拡張した。「43種類すべての採食を承認した」という意味ではない。地域名、複数の分類群、同種の別部位、栽培系統を含むため、単位は植物・食材の「項目」である。

特に大きな前進は、ノビルの本論文、フキの食味と下処理の研究、ハマダイコンの野生型と選抜系統の違いを確認できたこと。情報が食い違うときに、植物全体の可否を一つに決めず、主張の対象と根拠を比べる編集方法も具体化した。

今回行ったのは資料調査・データ整理・設計であり、アプリへの実装、実画像による性能評価、食材の実験・試食は行っていない。

## 1. 今回、新しく分かったこと

### 1.1 ノビル：料理で好みが変わることを、本論文で確認

前回参照した2018年学会要旨に加え、2022年『日本家政学会誌』の方法・結果を確認した。栽培試料の鱗茎を大学生19人で比較し、試験した1〜3分の茹で条件では長い側が好まれた。別の18人による肉団子の試験では、12%添加で肉臭は弱く、苦味は強く評価されたが、総合の好みには有意差がなかった。[論文・本文PDF](https://www.jstage.jst.go.jp/article/jhej/73/1/73_31/_pdf/-char/ja)

したがって、ブックでは「辛味と香りがあり、鱗茎の好みは加熱で変わる」と説明できる。実験の時間を食の安全基準にせず、特定の若い評価者の好みを全員の好みへ広げない。味覚センサーの値、嗜好、抽出物の化学試験も別の情報として扱う。

### 1.2 フキ：下処理と食の楽しさを一緒に説明できる

2023年の研究は、ピロリジジンアルカロイド類の低減と食味を扱う。葉柄を食べた経験があり、嫌いではない50人による比較では、30分と6時間の水さらしを含む前処理で、総合的な好ましさに有意差がなかった。一方、青煮の香りは短い水さらし側が好まれた。[論文・本文PDF](https://www.jstage.jst.go.jp/article/jhej/74/10/74_555/_pdf/-char/ja)

これは、下処理の説明を食材の魅力と一緒に載せる根拠になる。「完全に同じ味」「どの株も同じ低減率」という意味ではなく、葉柄の嗜好試験をフキノトウの味へ移さない。農水省の説明も長い食経験と適切なあく抜き・摂取条件を併記している。[農水省のフキに関する説明](https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/pyrrolizidine_alkaloids.html)

### 1.3 ハマダイコン：「食用に向かない」の理由を分ける

筑波実験植物園は、根が細く硬いため食用に向きにくいと説明する。高知の植物紹介は根と茎葉を分け、茎葉を食利用の対象として紹介する。2009年の研究では、野生集団から選抜育種した系統の根を辛味ダイコンとして検討していた。[筑波実験植物園](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?name=%E3%83%8F%E3%83%9E%E3%83%80%E3%82%A4%E3%82%B3%E3%83%B3)／[高知の植物紹介](https://kochi-tabi.jp/lp/botanical-guide/?area=center&id=4)／[園芸学会の原著](https://www.jstage.jst.go.jp/article/hrj/8/4/8_4_413/_article/-char/ja/)

また、博物館友の会の栽培・試食報告では、よく育ち好ましく食べられた株が、後に栽培ダイコンとの交雑由来と考察されている。遺伝的に確定した比較試験ではないが、材料の違いを残す意味が分かる例である。[徳島県立博物館友の会](https://museum.bunmori.tokushima.jp/tomo/news/tomonewsNo40.pdf)

このため、「硬くて料理に向かない」と「有毒」を同じ表示にせず、部位・育て方ごとの味として説明する。選抜系統の試験を海岸に生える全個体へ一般化しない。

### 1.4 ノカンゾウ周辺：危険の理由そのものも照合する

国立科学博物館には、ノカンゾウの若芽を茹でて使う食文化の記録がある。一方、英語のdaylilyを使った解説には、別種の花の利用や成分の話が混在する。[国立科学博物館](https://www.kahaku.go.jp/research/db/botany/wild_p100/summer/24_nokanzou.html)

香港CFSの解説は生のdaylilyの花についてコルヒチンを原因として説明するが、学名を記載していない。2021年のHemerocallis citrinaの研究は、質量分析・遺伝子の検討から従来の成分同定に異議を示している。研究の結果・考察は確認できたが、全実験方法の精読には至っていない。[香港CFS](https://www.cfs.gov.hk/english/whatsnew/whatsnew_fst/whatsnew_fst_daylily_and_colchicine)／[原著](https://www.nature.com/articles/s41438-021-00539-6)／[出版社の抄録](https://journal.hep.com.cn/hr/EN/10.1038/s41438-021-00539-6)

編集上は、日本の若芽の食利用を保持し、種・部位が不明な成分説明だけを未確定として扱う。未検出の成分があることから生食の安全性を推定せず、海外の説明をノカンゾウ若芽へ一括転用もしない。公的機関のページでも、個々の文の対象と根拠を確認する必要がある。

### 1.5 食品成分表は「部位・状態」を固定する補助になる

文部科学省の食品成分データベースは、例えば「つくし／胞子茎／ゆで」「のびる／りん茎葉／生」「よめな／葉／生」のように対象を区別する。料理名だけでなく、実際に何を食材として扱っているかを照合する材料になる。「生」は分析対象の状態であり、生食の推薦とは読まない。[ツクシ](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06163_7)／[ノビル](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06232_7)／[ヨメナ](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06300_7)

成分表の食品値の二次利用は出典を明示する条件で案内されている。ただし、写真で同定した個体の成分や安全量を測った値ではない。[文科省の利用案内](https://www.mext.go.jp/a_menu/syokuhinseibun/)

## 2. 「食べられる」「おいしい」をどう表示するか

以下は本調査を踏まえた設計案である。見出しは短く、詳細で根拠と条件を読めるようにする。

| 知りたいこと | 表示案 | 意味 |
|---|---|---|
| 食材として使われるか | 若葉を料理に使う野草 | 根拠がある部位・使い方を明確に伝える |
| どんな味か | 春菊に似た香り／ほろ苦い／辛味が強い | 味の方向を示す。強さと好みを分ける |
| 食べやすくなる条件は何か | 若い茎を使う／茹でると印象が変わる | 部位・段階・調理と結び付ける |
| この部位が向かない理由は何か | 根は硬く、食材として使いにくい | 毒性の表示と混ぜない |
| 明確な危険があるか | 有毒・食べない | 対象となる種・部位と根拠を示す |
| 調べても分からない点は何か | 味の記録はまだ未確認 | 未確認を「まずい」「有毒」に変換しない |

「おいしい」は使える。ただし、資料がそのように評価する料理や部位の文脈で使う。「食べられるけど美味しくない」を一律に付けるより、「硬い」「強く苦い」「香りの好みが分かれる」「若芽だけ柔らかい」と理由まで説明する方が役立つ。

星の評価を自動生成する段階ではない。公的な食材解説、署名付きの試食記録、条件付きの官能試験を、それぞれ区別して表示する。利用者の感想を追加する場合も、料理・部位・好みの記録として保持し、食べてよいことを投票で確定しない。

## 3. カメラの自動判断を良くする設計

### 3.1 次に役立つ一枚を案内する

Pl@ntNetの公式APIは、同じ個体の写真を最大5枚まとめて扱える。一般には花・実は情報量が多いが、必要な写真は植物ごとに違う。写真の器官、候補、モデルの版も扱える。[公式識別API](https://my.plantnet.org/doc/api/identify)

アプリでは、まず候補を出し、候補同士を分ける特徴が見えない場合に「葉の裏」「葉が茎につくところ」など、次の一枚を具体的に案内する。根拠付きの識別資料から選ぶ仕組みにし、言語モデルに見分け方を創作させない。別個体の写真を一つの観察に混ぜず、写っていない特徴は「なし」ではなく「見えていない」と扱う。

花が出ていない時期には、花の撮影を繰り返し求めない。分かるところまで候補を表示し、その植物の図鑑は読めるようにする。この導線は効果を実測する必要があり、追加写真の枚数だけでは判別終了を決めない。

### 3.2 必要以上の保留を減らすため、誤りと保留を両方測る

Pl@ntNetチームの原著では、評価集合全体で自信度が実際の正解率より低い一方、同定が割れる曖昧な観察の高スコア側では過信も見られた。オンライン初出は2025年、巻号は2026年だが、現行の日本向けアプリの性能を測った研究ではない。[原著・図5と本文](https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/2041-210X.14486)

設計上は、一律の厳しい数値を置くより、日本の対象植物、若芽のみ、有毒類似種のある組、群落、カタログ外などに分けて実測する。二つのAIの一致は一つの材料であり、独立性を調べず誤り確率を掛け算しない。

| 評価する点 | 測る内容 |
|---|---|
| 名前の正確さ | 種まで正しく出た割合。属までの一致と分ける |
| 食情報への重大な誤接続 | 有毒種の写真に、別の食草の食情報を主候補として付けた割合 |
| 候補の取りこぼし | 正しい有毒種を途中の候補絞り込みで消していないか |
| 過剰な保留 | 正しい候補を出せる写真を、どれだけ未判定にしているか |
| 追加撮影の価値 | 正しく絞れた件数と、逆に誤った件数の両方 |
| 図鑑への接続 | 種・部位・成長段階・加工状態が根拠に合うか |

同じ程度の重大な誤接続率で、保留をどれだけ減らせるかを改善目標にする。危険な候補は妥当な比較対象として保持し、単にどこかに有毒植物が存在するという理由で、全撮影に同じ制限を付けない。

### 3.3 自動照合するのは「名前」だけではない

接続は「候補の分類ID → 図鑑の分類ID → 部位・段階・処理が一致する食情報」の順にする。分類APIの異名照合は役立つが、名前が辞書にあることは写真が正しいことの独立した証拠ではない。[公式分類API](https://my.plantnet.org/doc/api/taxonomy)

具体例として、モミジガサの国内資料にはParasenecio delphiniifoliusが使われる一方、KewはJaponicalia delphiniifoliaの異名として扱う。逆に、地方名ホンナやウドブキは、資料間で対象が一つに決まらない。前者は異名照合で整合させ、後者は地域・原資料の対象を確認する。[森林総研のモミジガサ](https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/momijigasa.html)／[Kewの対応](https://powo.science.kew.org/taxon/982955-1)／[秋田のホンナの記録](https://www.forest-akita.jp/data/sansai/09-honna/honna.html)

地域と季節は候補の順位付けに使える。ただし、食草だけのリストに写真を押し込んだり、地域外の植物を最初から除外して近くの食草に当てたりしない。食材知識を増やすことと、写真認識の候補を減らすことは別の操作である。

## 4. 読みやすい画面への落とし込み

撮影結果は「名前」「この種類の食情報」「写真で未確認のこと」を短く並べる。研究の細部は、必要な人が出典から読める。

**表示例：ヨメナの候補が出た場合**

> **ヨメナの候補**\
> 春の若葉を使う野草。春菊に似た香りがあり、菜飯や天ぷら、和え物で親しまれてきました。\
> **味：** 香りを楽しむ\
> **使う部分：** 春の柔らかい若葉\
> **料理と出典を見る**

この食知識は国立科学博物館などの記録に基づく。近縁種との判別が残る撮影では、その比較点を別の短い行に表示する。写真の確定が済んでいなくても、ヨメナの食文化を読むことはできる。[ヨメナの資料](https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/05_yomena.html)

**表示例：ハマダイコンのブック**

> **部分で使い方が変わる野草**\
> 根は細く硬く、辛味が強いとされます。茎葉の食利用の記録もあります。辛味ダイコンとして選抜育種された系統は、野生の株と分けて紹介します。

**表示例：追加写真が有効なとき**

> ○○と△△の候補があります。葉が茎につく場所を、もう一枚見せてください。\
> それぞれの植物の図鑑も読めます。

最後の例は画面構成の案であり、特定の植物をその特徴一つで判別できると述べるものではない。食の知識の閲覧に、観察の保存や利用者の専門家確認登録を必須にする必要はない。

ブックの入口には「香り」「苦味」「酸味」「歯ごたえ・ぬめり」「昔の保存食」「地域ごとの呼び名」を設けられる。五つ星の順位より、自分の好みと料理のイメージで探せるようにする。

## 5. 情報が食い違ったときの自動整理

資料を検索して文章を生成するだけでは、別の植物・別の部位の話が混ざりやすい。既存の主張と出典のモデルを使い、次の条件を一緒に保存する設計が適切である。

| 保存する条件 | 必要な理由 |
|---|---|
| 資料が記載した名前と正規化した分類ID | 異名・地方名・同名異種を区別する |
| 部位・成長段階 | 若芽、葉、根、胞子茎を混ぜない |
| 栽培・野生・選抜系統・加工状態 | 軟白葉、選抜ハマダイコン、乾燥ひょうを区別する |
| 主張の種類 | 食利用、味、毒性、成分、調理条件を分ける |
| 地域・時代・試験参加者 | 文化・試食・小規模試験の適用範囲を保つ |
| 発行者・日付・原資料・閲覧範囲 | 抄録のみ、転載、同じ研究の別ページを区別する |
| 未確認・反証・矛盾の状態 | 空欄をAIの推測で埋めず、争点だけ保留する |

例えば「コゴミはアクが少ない」は味の情報であり、「生食できる」という意味ではない。カナダの助言と1994年の一次事故調査は、十分に加熱しない場合の問題を扱う。日本の食材としての魅力を残しながら、味の説明から生食の可否へ飛躍させない。[和歌山県](https://www.pref.wakayama.lg.jp/prefg/130600/130651/corection/kogomi.html)／[Health Canada](https://www.canada.ca/en/health-canada/services/food-safety-fruits-vegetables/fiddlehead-safety-tips.html)／[CDCの一次報告](https://www.cdc.gov/mmwr/preview/mmwrhtml/00032588.htm)

公開範囲は主張ごとに決める。味が未確認でも食利用の記録は読める。成分の原因説明に論争があっても、対象が一致する食文化の記録まで一括で消さない。反対に、最近の記事、行政ドメイン、検索結果の多さだけで争点が解決した扱いにはしない。

地域条件も独立させる。コシアブラの食材価値と、特定産地の出荷制限・採取や摂取の自粛要請は別の情報である。2026年の長野県資料には該当地域と品目が明示されている。該当する情報を地点と更新日付きで表示し、全国一律の「食べられない」に変換しない。同時に、地点情報がないことを安全の根拠にもしない。[長野県・2026年情報](https://www.pref.nagano.lg.jp/ringyo/kurashi/shobo/genshiryoku/hoshasen/hoshase/r8sansai.html)／[林野庁の更新元](https://www.rinya.maff.go.jp/j/tokuyou/kinoko/syukkaseigen.html)

## 6. 個人開発での実装優先順位

以下は今後の実装順の提案であり、今回完了した変更ではない。

1. **食のブックを充実させる。** 根拠が確認できた部位・味・料理をすぐ読めるようにする。味の点数を生成する必要はない。
2. **撮影結果と知識の接続を整える。** 分類ID、異名、部位、成長段階、加工状態を照合する。曖昧な名称は地域資料のまま紹介し、無理に一種へ固定しない。
3. **追加撮影の案内を入れる。** 出典のある比較特徴から次の一枚を選び、同じ個体の複数画像をまとめて認識する。
4. **同じ評価画像で誤りと保留を比較する。** 単独のモデル、複数モデル、追加写真の違いを測る。数字が出てから、結果を出す条件を調整する。
5. **情報の更新を主張単位で自動化する。** ページの変化、分類名の更新、反証、出典切れを検出し、影響する情報だけ更新する。

前回確認したアプリには、主張の対象と出典を持つ `KnowledgeClaim`、`SourceRefV2` がある。食の条件をこの層に結び付け、図鑑とカメラの双方で使うのが自然である。参照したコードは前回監査の固定コミットであり、今回の最新mainの再監査ではない。[既存の主張モデル](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657/src/types/knowledgeClaim.ts)／[既存の出典モデル](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657/src/types/sourceRef.ts)

評価の初期材料には、観察ID・器官・画像別の権利情報があるPl@ntNet-300K-v2を利用できる。2026年2月11日版は1,000種・306,087枚。ただしAPIの学習元と重なる可能性があり、外部ユーザー写真の精度を証明する最終評価には使わない。[配布元](https://zenodo.org/records/10419064)

初期試験は、分類接続、対象外入力、危険候補の保持、追加画像の集約などから始められる。閾値の調整用と最終評価用は分け、同じ観察の別画像を両方へ入れない。API提供元の評価スクリプトも参考にできる。[公式ベンチマーク](https://github.com/plantnet/my.plantnet/blob/master/benchmark/README.md)

識別用の比較写真は、実植物の写真を出典・権利情報と一緒に扱う。Pl@ntNetの画像も各ライセンスを確認する。植物の識別特徴を示す標準写真を生成画像で代用する案は採らない。[画像利用の公式説明](https://my.plantnet.org/doc/references/using-images)

## 7. まだ確かめていないこと

- 全カタログの食情報を調べ尽くしたわけではない。今回の新規項目の中にも、味、調理条件、危険な類似種の調査が足りないものがある。
- 比較CSVの分類名は原資料との対応を記録しているが、既存アプリの全分類IDへの最終接続は未完了。
- 日本の初心者の写真に対する現行アプリの正解率、重大な誤接続率、保留率、追加撮影の効果は未測定。
- 料理の時間・分量を全植物に共通化する安全基準や、個々の利用者に合う摂取量は作っていない。
- 食文化資料、官能研究、成分研究、事故調査は異なる根拠であり、一つの「安全度」「美味しさ」スコアへ統合していない。

**確かめられた食の知識は、分かりやすく豊かに見せる。足りない情報は、その項目だけ具体的に残す。** この方針であれば、図鑑としての楽しさと、自動判断の質の改善を同時に進められる。

---

## 付録A：追加15項目の掲載文案

以下は植物・食材のブック用の文案であり、撮影した個体を食べる判断を済ませた表示ではない。詳しい部位・条件・未確認事項は比較CSVに保持した。

| ID | 植物・食材 | 掲載文案 | 味の根拠の性格 | 出典 |
|---|---|---|---|---|
| F29 | ヨメナ | 若葉は、春菊を思わせる香り。菜飯や天ぷらで親しまれてきた野菊です。 | 公的解説の風味記述あり | [N-S01](https://biodiversity.pref.fukuoka.lg.jp/futsushu/picturebook/yomena.html) / [N-S02](https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/05_yomena.html) / [N-S03](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/005776.php) |
| F30 | シロザ | 新芽を山菜として使う記録があります。地域によって食材としての身近さが違う草です。 | 未確認 | [N-S04](https://wssj.jp/kaisetsu/12_shiroz/shiroz_top.html) / [N-S05](https://www.city.noda.chiba.jp/shisei/1016739/1016740/kusakoho/kusazukan/1012414.html) |
| F31 | オオバコ | 若い葉を料理に使う記録があります。苦味があるため、塩ゆでと水さらしで整える使い方が紹介されています。 | 公的調査資料に苦味の記述あり | [N-S06](https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/010/864/sansaidb1.pdf#page=15) |
| F32 | カラシナ（セイヨウカラシナ） | 葉の辛味が持ち味。種子は、からしの原料にもなります。葉と種子では使い方が変わります。 | 公的解説の辛味記述あり | [N-S07](https://www.city.noda.chiba.jp/shisei/1016739/1016740/kusakoho/kusazukan/1012359.html) / [N-S08](https://biodiversity.pref.fukuoka.lg.jp/invasives/detail/2c94328e-960e-4543-bc0e-9e37cc293b86) / [N-S09](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html) |
| F33 | ハマダイコン（野生型・選抜系統・雑種を区別） | 根は細く硬く、辛味が強いとされます。茎や葉の利用記録や、辛味ダイコンとして育種した研究もあります。 | 公的所感と限定された官能研究を区別して保存 | [N-S10](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?name=%E3%83%8F%E3%83%9E%E3%83%80%E3%82%A4%E3%82%B3%E3%83%B3) / [N-S11](https://kochi-tabi.jp/lp/botanical-guide/?area=center&id=4) / [N-S12](https://www.jstage.jst.go.jp/article/hrj/8/4/8_4_413/_article/-char/ja/) / [N-S13](https://www.jstage.jst.go.jp/article/hrj/8/4/8_4_413/_pdf/-char/ja) / [N-S14](https://museum.bunmori.tokushima.jp/tomo/news/tomonewsNo40.pdf) |
| F34 | ハマボウフウ | お造りのつまにも使われる若葉。やわらかい葉にほろ苦い風味があり、酢味噌和えや天ぷらにも使われます。 | 署名付き解説のほろ苦さ記述あり | [N-S15](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003651.php) / [N-S16](https://www.pharm.or.jp/yakusou/2023/01/post-118.html) |
| F35 | コシアブラ | 香りと苦味を楽しむ春の若芽。天ぷらや和え物として親しまれ、栽培も行われています。 | 公的機関/大学の香り・苦味の記述あり | [N-S17](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/006575.php) / [N-S18](https://www.ffpri.go.jp/pubs/various/documents/chukanhoukoku_1.pdf#page=8) / [N-S19](https://www.u-shizuoka-ken.ac.jp/guide/outline/oike02/february/) / [N-S20](https://aic.pref.gunma.jp/shopping/local-shop/yuudoku) / [N-S21](https://www.pref.nagano.lg.jp/ringyo/kurashi/shobo/genshiryoku/hoshasen/hoshase/r8sansai.html) / [N-S22](https://www.rinya.maff.go.jp/j/tokuyou/kinoko/syukkaseigen.html) |
| F36 | モミジガサ（シドケ） | 若い茎や葉は、ほろ苦さと独特の香り、しゃきっとした歯ごたえが持ち味。おひたしや天ぷらで楽しまれる山菜です。 | 地域の解説による香り・苦味・食感あり | [N-S23](https://www.rinya.maff.go.jp/tohoku/syo/huzisato/zukan/momijigasa.html) / [N-S24](https://www.forest-akita.jp/data/sansai/07-sidoke/sidoke.html) / [N-S25](https://www.tmiph.metro.tokyo.lg.jp/lb_iyaku/plant/yudoku-top/momijigasa/) / [N-S26](https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/momijigasa.html) / [N-S27](https://powo.science.kew.org/taxon/982955-1) / [N-S19](https://www.u-shizuoka-ken.ac.jp/guide/outline/oike02/february/) |
| F37 | ミヤマイラクサ（アイコ） | 東北でアイコとして親しまれる山菜。若い茎はおひたしなどに使われ、癖の少ない味として紹介されています。 | 地域解説の癖の少なさ記述あり | [N-S28](https://www.pref.kyoto.jp/nantan/no-norin/1188959615712.html) / [N-S29](https://www.forest-akita.jp/data/sansai/08-aiko/aiko.html) / [N-S30](https://www.hrr.mlit.go.jp/shinano/shinanogawa_info/gohen/seibutu/list_shk.html) / [N-S31](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:909022-1) |
| F38 | イヌドウナ（ホンナ・ボンナ・ウドブキ） | 歯切れと、少し癖のある香りを楽しむ秋田の山菜。おひたしや和え物として受け継がれています。 | 地域解説の食感・香り記述あり | [N-S32](https://www.forest-akita.jp/data/sansai/09-honna/honna.html) / [N-S33](https://science-net.kahaku.go.jp/search/detail?cls=collect11&pkey=547312) |
| F39 | ツリガネニンジン（若芽名トトキ） | 春の若芽はトトキという山菜。強い苦味が少なく、茹でて料理する食文化が紹介されています。 | 公的植物解説の苦味が少ない記述あり | [N-S34](https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/07_turiganeninjin.html) / [N-S35](https://www.city.noda.chiba.jp/shisei/1016739/1016740/kusakoho/kusazukan/1024588.html) |
| F40 | ハリギリ（センノキ） | 若芽を山菜にする記録がある木です。味や調理の詳しい根拠は、さらに調べている項目です。 | 未確認 | [N-S36](https://www.pref.ishikawa.lg.jp/ringyo/tree/data/harigiri.html) / [N-S37](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003653.php) |
| F41 | ツルナ | 若葉と柔らかい茎先を使う海辺の野草。茹でて水に取り、和え物や炒め物にする食文化があります。 | 硬さ・刺激に関する記述のみ。嗜好評価は未確認 | [N-S38](https://www.town.kikai.lg.jp/fukushi/kanko-iju/tokusanhin/documents/9-oishiitanoshiikikaijima-shizen.pdf#page=4) / [N-S39](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003637.php) |
| F42 | ドクダミ | 独特な香りを持ち、茶や天ぷらにも利用される野草。地域によっては葉を料理に使います。 | 植物園・自治体の香りと食利用の解説。嗜好試験ではない。 | [資料1](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003405.php) / [資料2](https://www.mnc.toho-u.ac.jp/v-lab/yakusou/MedicinalHarbGarden/011-dokudami.html) |
| F43 | カキドオシ | 若い葉や茎を和え物・天ぷらに。やさしい香りを楽しむ野草で、葉を乾かして茶にも使われます。 | 植物園・自治体の香りと食利用の解説。嗜好試験ではない。 | [資料1](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?mode=easy&name=%E3%82%AB%E3%82%AD%E3%83%89%E3%82%AA%E3%82%B7&order=st&p=5) / [資料2](https://www.city.hida.gifu.jp/site/yakusou/81404.html) / [資料3](https://www.saga-st.jp/kongetu/kongetu-202204-kakidoopsi.pdf) |

## 付録B：既存10項目の追加確認

比較CSVではF01、F02、F03、F04、F06、F09、F17、F20、F23、F26を更新した。その他の前回の行は2026年12月7日確認分として保持している。新規はF29〜F43。

| ID | 対象 | 今回の追加価値 | 残る確認点 | 主な資料 |
|---|---|---|---|---|
| F06 | ノビル | 2018年学会要旨から、2022年の無料公開本論文まで遡れた。 | 一般集団・野生系統間の嗜好差、各地域の調理条件は未評価。実験時間は安全調理基準ではない。 | [TC-S01](https://www.jstage.jst.go.jp/article/jhej/73/1/73_31/_article/-char/ja/) / [TC-S22](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06232_7) |
| F26 | フキ／フキノトウ | 2023年一次研究で、PA低減と食味の両立を扱っている。 | 試験は特定の栽培試料・選択されたパネルであり、全野生個体に同一低減率・味を保証しない。 | [TC-S02](https://www.jstage.jst.go.jp/article/jhej/74/10/74_555/_article/-char/ja) / [TC-S03](https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/pyrrolizidine_alkaloids.html) |
| F20 | ノカンゾウ | 同じdaylily名で海外の花・成分の話が混ざる危険と、毒性説明自体の研究上の不一致を確認。 | 国内ノカンゾウ若芽への海外花の毒性知見の適用は未確定。生花の症例原因をこの調査で解決したわけではない。 | [TC-S04](https://www.kahaku.go.jp/research/db/botany/wild_p100/summer/24_nokanzou.html) / [TC-S05](https://www.cfs.gov.hk/english/whatsnew/whatsnew_fst/whatsnew_fst_daylily_and_colchicine) / [TC-S06](https://www.nature.com/articles/s41438-021-00539-6) |
| F17 | コゴミ（クサソテツ） | 日本の地域食材紹介と海外安全助言の差を、1994年のアウトブレイク一次報告まで確認。 | 国内紹介は『軽く茹でる』、カナダ助言は十分な加熱と具体的時間を提示しており、目的・地域・調理条件を併記する必要がある。 | [TC-S07](https://www.pref.wakayama.lg.jp/prefg/130600/130651/corection/kogomi.html) / [TC-S08](https://www.canada.ca/en/health-canada/services/food-safety-fruits-vegetables/fiddlehead-safety-tips.html) / [TC-S09](https://www.cdc.gov/mmwr/preview/mmwrhtml/00032588.htm) |
| F03 | スベリヒユ（ひょう） | 食材の状態を分ければ、『酸味の野草』だけでなく保存後の食感まで紹介できる。 | 日本の野生個体・各料理での官能比較は未確認。研究全文未閲覧のため細かい調理再現条件は採用しない。 | [TC-S10](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/hyoboshinonimono_yamagata.html) / [TC-S11](https://www.wflpublisher.com/Abstract/745) |
| F04 | セイヨウタンポポ | 『苦くて食べにくい』も『美味しい』も、葉の作り方と加熱、書き手の条件付き体験に戻せる。 | 国内種・交雑・季節・軟白の有無を比べる一次官能試験は今回未確認。 | [TC-S12](https://www.mnc.toho-u.ac.jp/v-lab/creaturesImet/category/plant/seiyou_tanpopo.html) |
| F02 | ツクシ（スギナの胞子茎） | 食文化資料を食品成分表の『胞子茎／ゆで』と対応させ、同じ植物の緑の栄養茎への転用を防ぐ。 | 部位や成長段階ごとの嗜好比較、家庭条件での各成分低減率は未確認。 | [TC-S13](https://www.maff.go.jp/tokai/keiei/shokuhin/bunka/attach/pdf/kaihou-93.pdf) / [TC-S14](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06163_7) / [TC-S15](https://www.qsr.mlit.go.jp/chikugo/siryo/02-kawa/01_chikugo/syokubutu/sugina.html) |
| F09 | イタドリ | 高知の選抜系統と商品試食報告まで確認し、『どのイタドリも同じ味』を避けられる。 | 商品アンケートは人数・無作為抽出・比較対照がなく代表的官能データではない。野生株間の食味差は未測定。 | [TC-S16](https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/itadorinoenzou.html) / [TC-S17](https://www.pref.kochi.lg.jp/doc/2021021900283/) |
| F23 | ウワバミソウ（ミズ・アカミズ） | 一本の『食べられる』から、茎の歯ごたえ・株元を刻む粘り・秋のむかごに分けた季節のブックになる。 | 『実』『むかご』『根元』など資料上の料理語を、植物学上の部位へ丁寧に対応させる必要がある。 | [TC-S18](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/28_25_iwate.html) / [TC-S19](https://www.rinya.maff.go.jp/tohoku/syo/huzisato/zukan/uwabamisou.html) |
| F01 | ヨモギ | 公的食材解説の味・香りを、食品成分表の学名・部位・調理状態まで結べる。 | 苦味や香りの数値評価、国内の地域・分類群による差は今回の資料では確定しない。 | [TC-S20](https://www.maff.go.jp/j/pr/aff/2108/spe1_04.html) / [TC-S21](https://fooddb.mext.go.jp/details/foodInfo.pl?ITEM_NO=6_06302_7) |

## 付録C：今回の追加・再確認資料の台帳

発行者だけで証拠の強さを決めず、資料の目的・対象・閲覧範囲を残した。同じ研究のHTMLとPDF、同じ食文化の再紹介は、独立した複数の証拠として数えない。発行日が分からない資料は、閲覧日で代用していない。すべて今回の閲覧確認日は2026年12月8日。

- **N-S01** [ヨメナ](https://biodiversity.pref.fukuoka.lg.jp/futsushu/picturebook/yomena.html) — 福岡県 生物多様性情報総合プラットフォーム。日付明記なし。公的な植物・食文化解説。確認範囲：HTML全文。
- **N-S02** [ヨメナ](https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/05_yomena.html) — 国立科学博物館 野の花100種。日付明記なし。植物形態・食利用の解説。確認範囲：HTML全文。
- **N-S03** [ヨメナ](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/005776.php) — 熊本大学薬学部薬用植物園。日付明記なし。植物・用途データベース。薬効欄は採用しない。確認範囲：HTML全文。
- **N-S04** [シロザ](https://wssj.jp/kaisetsu/12_shiroz/shiroz_top.html) — 日本雑草学会。2022（著作権表示。本文日付なし）。分類・文化利用の学会解説。確認範囲：HTML全文。
- **N-S05** [シロザ](https://www.city.noda.chiba.jp/shisei/1016739/1016740/kusakoho/kusazukan/1012414.html) — 千葉県野田市。2021-05-19更新。公的植物解説。症状注意は臨床原著ではない。確認範囲：HTML全文。
- **N-S06** [沖縄の山菜類データベース（オオバコ）](https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/010/864/sansaidb1.pdf#page=15) — 沖縄県農林水産部森林管理課。2018-04。地域資源調査をもとにした文献集成。安全性欄『食歴あり』は安全試験ではない。確認範囲：PDF本文。表紙/趣旨とPDF15頁（紙面12頁）。
- **N-S07** [カラシナ](https://www.city.noda.chiba.jp/shisei/1016739/1016740/kusakoho/kusazukan/1012359.html) — 千葉県野田市。2021-05-19更新。公的植物解説。確認範囲：HTML全文。
- **N-S08** [カラシナ](https://biodiversity.pref.fukuoka.lg.jp/invasives/detail/2c94328e-960e-4543-bc0e-9e37cc293b86) — 福岡県 生物多様性情報総合プラットフォーム。日付明記なし。分類・分布資料。確認範囲：HTML全文。
- **N-S09** [有毒植物による食中毒に注意しましょう](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html) — 厚生労働省。2026年情報を含む現行ページ、閲覧時点。食品安全情報。キダチタバコ対カラシナ等の誤認例。確認範囲：HTML本文・食中毒表。
- **N-S10** [ハマダイコン](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?name=%E3%83%8F%E3%83%9E%E3%83%80%E3%82%A4%E3%82%B3%E3%83%B3) — 国立科学博物館 筑波実験植物園。日付明記なし。植物解説＋署名付き栽培/試食所感。未検証の推測も混在。確認範囲：HTML全文。
- **N-S11** [ハマダイコン](https://kochi-tabi.jp/lp/botanical-guide/?area=center&id=4) — 高知県観光コンベンション協会 こうち旅ネット。日付明記なし。地域植物紹介。毒性評価ではない。確認範囲：HTML全文。
- **N-S12** [ハマダイコンの栽培化と利用について](https://www.jstage.jst.go.jp/article/hrj/8/4/8_4_413/_article/-char/ja/) — 伴琢也・小林伸雄・本谷宏志・門脇正行・松本真悟／園芸学会。2009、園芸学研究8(4):413–417。一次研究。選抜系統の育種・成分・官能評価。確認範囲：抄録＋リンク先全文PDFを閲覧。
- **N-S13** [ハマダイコンの栽培化と利用について（全文）](https://www.jstage.jst.go.jp/article/hrj/8/4/8_4_413/_pdf/-char/ja) — 園芸学会 J-STAGE。2009、DOI 10.2503/hrj.8.413。S12と同じ研究。同一根拠として数える。確認範囲：全文PDF5頁、方法/第1表確認。
- **N-S14** [ハマダイコンは食べられるのか？](https://museum.bunmori.tokushima.jp/tomo/news/tomonewsNo40.pdf) — 佐中倭文子・茨木靖／徳島県立博物館友の会『アワーミュージアム』No.40。2009-06-01。会員＋植物担当学芸員による栽培・試食の実践報告。比較試験/遺伝的同定ではない。確認範囲：PDF1–2頁全文。
- **N-S15** [ハマボウフウ](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003651.php) — 熊本大学薬学部薬用植物園。日付明記なし。分類・食利用解説。薬効欄は採用しない。確認範囲：HTML全文。
- **N-S16** [ハマボウフウ](https://www.pharm.or.jp/yakusou/2023/01/post-118.html) — 磯田進・鳥居塚和生／日本薬学会 今月の薬草。URL上2023-01、本文に発行日明記なし。署名付き食材・風味の解説。確認範囲：HTML本文。
- **N-S17** [コシアブラ](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/006575.php) — 熊本大学薬学部薬用植物園。日付明記なし。分類・食利用解説。確認範囲：HTML全文。
- **N-S18** [関東・中部地域で林地生産を目指す特用林産物と被害事例 中間報告集I](https://www.ffpri.go.jp/pubs/various/documents/chukanhoukoku_1.pdf#page=8) — 森林総合研究所ほか13機関。2008-11。生産技術事業の一次報告・利用概説。確認範囲：PDF本文。コシアブラPDF8頁（紙面6頁）。
- **N-S19** [薬草園歳時記（14）野草と山菜](https://www.u-shizuoka-ken.ac.jp/guide/outline/oike02/february/) — 静岡県立大学。2022-02。大学植物園の解説。食文化を採用し、治療効能や摂取量は採用しない。確認範囲：HTML本文。
- **N-S20** [野菜や山菜に似た有毒植物による食中毒に気をつけてください](https://aic.pref.gunma.jp/shopping/local-shop/yuudoku) — ぐんまアグリネット／群馬県。掲載日明記なし、2021年事例。行政の食中毒事例紹介。コシアブラ誤認例の原因はウルシ『推定』。確認範囲：HTML本文。
- **N-S21** [令和8年度県内産山菜の放射性物質検査結果](https://www.pref.nagano.lg.jp/ringyo/kurashi/shobo/genshiryoku/hoshasen/hoshase/r8sansai.html) — 長野県。2026-05-15更新。地域・品目を限定した現行行政情報。確認範囲：HTML本文。
- **N-S22** [きのこや山菜の出荷制限等の状況](https://www.rinya.maff.go.jp/j/tokuyou/kinoko/syukkaseigen.html) — 林野庁。随時更新、閲覧時2026-11までの更新を含む。自治体別の出荷制限リンク集。規制範囲の更新元。確認範囲：HTML本文。
- **N-S23** [モミジガサ](https://www.rinya.maff.go.jp/tohoku/syo/huzisato/zukan/momijigasa.html) — 東北森林管理局 藤里森林生態系保全センター。日付明記なし。公的植物・食利用解説。確認範囲：HTML全文。
- **N-S24** [山菜採りシリーズ7 シドケ](https://www.forest-akita.jp/data/sansai/07-sidoke/sidoke.html) — あきた森づくり活動サポートセンター。日付明記なし。地域の食文化・料理解説。支持率等の定量調査ではない。確認範囲：HTML本文。
- **N-S25** [モミジガサとトリカブト類](https://www.tmiph.metro.tokyo.lg.jp/lb_iyaku/plant/yudoku-top/momijigasa/) — 東京都健康安全研究センター／東京都薬用植物園。日付明記なし。公的な誤認・毒性解説。確認範囲：HTML全文。
- **N-S26** [モミジガサ](https://www.ffpri.go.jp/tmk/kengakuannai/midokoro/shokubutsu/momijigasa.html) — 森林総合研究所 多摩森林科学園。日付明記なし。和名と学名・形態の対応。確認範囲：HTML全文。
- **N-S27** [Parasenecio delphiniifolius](https://powo.science.kew.org/taxon/982955-1) — Royal Botanic Gardens, Kew, POWO。閲覧時の分類。Japonicalia delphiniifoliaの異名とする分類記録。確認範囲：HTML本文。
- **N-S28** [特用林産物（アイコ紹介）](https://www.pref.kyoto.jp/nantan/no-norin/1188959615712.html) — 京都府南丹広域振興局。2008-05-30更新。地域の食利用・普及解説。地域差は2008年当時の記述。確認範囲：HTML本文。
- **N-S29** [山菜採りシリーズ8 アイコ](https://www.forest-akita.jp/data/sansai/08-aiko/aiko.html) — あきた森づくり活動サポートセンター。日付明記なし。地域の食文化・料理解説。医療効能の主張は採用しない。確認範囲：HTML本文。
- **N-S30** [植物確認種リスト（五辺の水辺）](https://www.hrr.mlit.go.jp/shinano/shinanogawa_info/gohen/seibutu/list_shk.html) — 国土交通省北陸地方整備局 信濃川河川事務所。日付明記なし。ミヤマイラクサとLaportea macrostachyaの対応。確認範囲：HTML本文。
- **N-S31** [Laportea cuspidata](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:909022-1) — Royal Botanic Gardens, Kew, POWO。閲覧時の分類。Laportea macrostachyaを異名として掲載。確認範囲：HTML本文・異名欄。
- **N-S32** [山菜採りシリーズ9 ホンナ・ヤマブキショウマ](https://www.forest-akita.jp/data/sansai/09-honna/honna.html) — あきた森づくり活動サポートセンター。日付明記なし。秋田の食文化・料理の記録。確認範囲：HTML本文。
- **N-S33** [イヌドウナ 標本547312](https://science-net.kahaku.go.jp/search/detail?cls=collect11&pkey=547312) — 秋田県立博物館／国立科学博物館S-Net。標本採集1980-05-09。歴史的な標本の学名対応。現行の採用名を意味しない。確認範囲：HTML全文。
- **N-S34** [ツリガネニンジン](https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/07_turiganeninjin.html) — 国立科学博物館 野の花100種。日付明記なし。植物・食文化解説。確認範囲：HTML全文。
- **N-S35** [ツリガネニンジン](https://www.city.noda.chiba.jp/shisei/1016739/1016740/kusakoho/kusazukan/1024588.html) — 千葉県野田市。2019-12-10更新。植物形態・食利用・地域の減少の解説。確認範囲：HTML全文。
- **N-S36** [ハリギリ](https://www.pref.ishikawa.lg.jp/ringyo/tree/data/harigiri.html) — 石川県 いしかわ森林図鑑。2010-04-13更新。若芽の食利用記載。確認範囲：HTML本文。
- **N-S37** [ハリギリ](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003653.php) — 熊本大学薬学部薬用植物園。日付明記なし。学名・新芽の食利用解説。確認範囲：HTML全文。
- **N-S38** [喜界島の自然／食用野草図鑑](https://www.town.kikai.lg.jp/fukushi/kanko-iju/tokusanhin/documents/9-oishiitanoshiikikaijima-shizen.pdf#page=4) — 喜界町公開資料。PDF部分に発行年明記なし。地域の野草食文化・部位・調理解説。確認範囲：PDF4頁（紙面68頁）の本文。
- **N-S39** [ツルナ](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003637.php) — 熊本大学薬学部薬用植物園。日付明記なし。分類・食利用解説。医療効能は採用しない。確認範囲：HTML全文。

- **TC-S01** [山野草ノビル（Allium macrostemon Bunge）の嗜好特性とDPPHラジカル消去活性](https://www.jstage.jst.go.jp/article/jhej/73/1/73_31/_article/-char/ja/) — 日本家政学会誌／萱島知子・福田伸二・大島一里。2022（公開2022-02-02）。学術一次研究・資料。確認範囲：本文PDFの方法・結果・考察を確認。
- **TC-S02** [フキの葉柄および花穂の調理によるピロリジジンアルカロイド類含有量の変化](https://www.jstage.jst.go.jp/article/jhej/74/10/74_555/_article/-char/ja) — 日本家政学会誌／竹中真紀子ほか。2023（公開2023-11-01）。学術一次研究・報文。確認範囲：本文PDFの調理条件・50人官能評価・結果を確認。
- **TC-S03** [食品中のピロリジジンアルカロイド類に関する情報](https://www.maff.go.jp/j/syouan/seisaku/foodpoisoning/naturaltoxin/pyrrolizidine_alkaloids.html) — 農林水産省。公開・更新日の全体確定は未実施。フキ調査は2015–2017年。公的リスク管理情報。確認範囲：本文フキ節を確認。
- **TC-S04** [ノカンゾウ](https://www.kahaku.go.jp/research/db/botany/wild_p100/summer/24_nokanzou.html) — 国立科学博物館・野山の花100選。公開日未確認。博物館の植物・利用解説。確認範囲：全文確認。
- **TC-S05** [Daylily and Colchicine](https://www.cfs.gov.hk/english/whatsnew/whatsnew_fst/whatsnew_fst_daylily_and_colchicine) — 香港食物安全センター（CFS）。2024-04-02（ページメタデータの改訂日）。海外公的食品安全解説。確認範囲：HTML本文・改訂日を確認。学名記載なし。
- **TC-S06** [The chromosome-level Hemerocallis citrina Borani genome provides new insights into the rutin biosynthesis and the lack of colchicine](https://www.nature.com/articles/s41438-021-00539-6) — Horticulture Research／Qing et al.。2021-04-07。学術一次研究。確認範囲：書誌と検索サービスが返した原著の結果・考察・結論の本文を確認。出版社openは失敗、PMCは途中からbot確認となり全実験方法は未確認。
- **TC-S07** [コゴミ（クサソテツ）](https://www.pref.wakayama.lg.jp/prefg/130600/130651/corection/kogomi.html) — 和歌山県。公開日未確認。本文の生産量は2012年のもの。自治体の地域食材紹介。確認範囲：全文確認。
- **TC-S08** [Food safety tips for fiddleheads](https://www.canada.ca/en/health-canada/services/food-safety-fruits-vegetables/fiddlehead-safety-tips.html) — Health Canada。2015-05-06（ページ表示）。海外公的食品安全助言。確認範囲：全文確認。
- **TC-S09** [Ostrich Fern Poisoning — New York and Western Canada, 1994](https://www.cdc.gov/mmwr/preview/mmwrhtml/00032588.htm) — CDC MMWR。1994。公的アウトブレイク一次調査。確認範囲：HTML本文確認。HTML変換に関する注意書きがあり原版PDFは未確認。
- **TC-S10** [ひょう干しの煮物／ひょう干し煮 山形県](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/hyoboshinonimono_yamagata.html) — 農林水産省・うちの郷土料理（レシピ提供：山形県）。公開日未確認。公的食文化・郷土料理記録。確認範囲：本文確認。
- **TC-S11** [Oxalate content of raw and cooked purslane](https://www.wflpublisher.com/Abstract/745) — Journal of Food, Agriculture and Environment／Poeydomenge & Savage。2007, 5(1),124–128。学術一次研究（抄録のみ）。確認範囲：出版社抄録を確認。全文は購読対象で未確認。表示DOIは独立確認していないため採用しない。
- **TC-S12** [セイヨウタンポポ／私が関わった生き物たち](https://www.mnc.toho-u.ac.jp/v-lab/creaturesImet/category/plant/seiyou_tanpopo.html) — 東邦大学メディアネットセンター（薬草園技術員の記録）。2022-03。大学掲載の著者個人の食経験。確認範囲：全文確認。
- **TC-S13** [つくしが顔を出しています](https://www.maff.go.jp/tokai/keiei/shokuhin/bunka/attach/pdf/kaihou-93.pdf) — 農林水産省東海農政局・東海地域の和食文化ネットワーク。公開年未確認（本文は3月下旬）。公的食文化広報。確認範囲：2ページPDF全文テキスト確認。
- **TC-S14** [野菜類／つくし／胞子茎／ゆで（06163）](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06163_7) — 文部科学省・食品成分データベース。日本食品標準成分表（八訂）増補2023年。公的食品成分表。確認範囲：食品名・学名・状態と成分表本文確認。
- **TC-S15** [植物 スギナ](https://www.qsr.mlit.go.jp/chikugo/siryo/02-kawa/01_chikugo/syokubutu/sugina.html) — 国土交通省九州地方整備局・筑後川河川事務所。公開日未確認。公的植物形態解説。確認範囲：検索結果に返された原文表を確認。
- **TC-S16** [イタドリの塩蔵](https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/itadorinoenzou.html) — 農林水産省・にっぽん伝統食図鑑。公開日未確認。公的食文化解説。確認範囲：本文確認。
- **TC-S17** [JA高知市女性部鏡支部加工部の技術・文化継承の取り組みについて](https://www.pref.kochi.lg.jp/doc/2021021900283/) — 高知県。公開2021-03-28／更新2026-03-23。報告対象は2020年度。自治体の現地活動・商品試食報告。確認範囲：本文確認。
- **TC-S18** [みずたたき（とろろ） 岩手県](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/28_25_iwate.html) — 農林水産省・うちの郷土料理（提供：岩手県食の匠）。公開日未確認。公的食文化記録。確認範囲：本文確認。
- **TC-S19** [ウワバミソウ](https://www.rinya.maff.go.jp/tohoku/syo/huzisato/zukan/uwabamisou.html) — 林野庁東北森林管理局・藤里森林生態系保全センター。公開日未確認。公的植物・利用解説。確認範囲：本文確認。
- **TC-S20** [活用法はさまざま フレッシュハーブの世界](https://www.maff.go.jp/j/pr/aff/2108/spe1_04.html) — 農林水産省 aff。2021-08（記事の号）。公的食材広報。確認範囲：よもぎの本文確認。
- **TC-S21** [野菜類／よもぎ／葉／ゆで（06302）食品詳細](https://fooddb.mext.go.jp/details/foodInfo.pl?ITEM_NO=6_06302_7) — 文部科学省・食品成分データベース。日本食品標準成分表（八訂）増補2023年。公的食品成分表・試料条件。確認範囲：食品名・学名・備考・調理過程を確認。
- **TC-S22** [野菜類／のびる／りん茎葉／生（06232）](https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=6_06232_7) — 文部科学省・食品成分データベース。日本食品標準成分表（八訂）増補2023年。公的食品成分表。確認範囲：食品名・学名・状態を確認。

### 補足した2項目の資料

- **ドクダミ** [植物・利用の原資料](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003405.php)。大学薬学部薬用植物園の植物利用解説（文献の二次整理。臨床食品安全試験ではない）。味・効能・薬用部位を食用範囲へ混ぜず採用。
- **ドクダミ** [植物・利用の原資料](https://www.mnc.toho-u.ac.jp/v-lab/yakusou/MedicinalHarbGarden/011-dokudami.html)。大学薬学部薬用植物園の植物利用解説（文献の二次整理。臨床食品安全試験ではない）。味・効能・薬用部位を食用範囲へ混ぜず採用。
- **カキドオシ** [植物・利用の原資料](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?mode=easy&name=%E3%82%AB%E3%82%AD%E3%83%89%E3%82%AA%E3%82%B7&order=st&p=5)。国立科学博物館の植物利用解説／自治体の食利用紹介（2016年書籍を参照）／県立科学館資料。味・効能・薬用部位を食用範囲へ混ぜず採用。
- **カキドオシ** [植物・利用の原資料](https://www.city.hida.gifu.jp/site/yakusou/81404.html)。国立科学博物館の植物利用解説／自治体の食利用紹介（2016年書籍を参照）／県立科学館資料。味・効能・薬用部位を食用範囲へ混ぜず採用。
- **カキドオシ** [植物・利用の原資料](https://www.saga-st.jp/kongetu/kongetu-202204-kakidoopsi.pdf)。国立科学博物館の植物利用解説／自治体の食利用紹介（2016年書籍を参照）／県立科学館資料。味・効能・薬用部位を食用範囲へ混ぜず採用。

### 自動判別・データ運用の主要資料

- [識別API仕様](https://my.plantnet.org/doc/api/identify) — Pl@ntNet公式。複数画像、器官、モデル版。現行ページ本文を確認。
- [分類API仕様](https://my.plantnet.org/doc/api/taxonomy) — Pl@ntNet公式。flora、学名、異名照合。本文確認。
- [Lefortほか：協調学習とスコア校正](https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/2041-210X.14486) — 原著全文。オンライン初出2025-02-04、巻号2026。図5と本文の対象を確認。
- [Jones & Jones：都市植物と識別アプリ](https://doi.org/10.1080/17550874.2025.2476938) — 2025年原著。2023年調査。検索取得の原著本文で対象・評価単位を確認。
- [McNeillほか：実際の植物曝露症例の識別アプリ](https://www.tandfonline.com/doi/full/10.1080/24734306.2024.2377523) — 2024年原著。25症例、正解は属一致。検索取得の原著本文を確認。
- [Pl@ntNet-300K-v2](https://zenodo.org/records/10419064) — 配布元メタデータ。2026-02-11、Version2.0。データ本体の画像検証は未実施。
- [画像の再利用](https://my.plantnet.org/doc/references/using-images) — Pl@ntNet公式。画像ごとの作者・ライセンス・表示情報。
- [公式ベンチマーク](https://github.com/plantnet/my.plantnet/blob/master/benchmark/README.md) — 提供元README。今回未実行。

### 比較CSVの読み方

資料URL欄はセル内改行で複数URLを持つ。「注意・分類」の欄には分類対応の資料も含み、危険情報のみを集めた列ではない。そこに資料がないことは安全の意味ではない。全行の写真個体の食用評価は「評価していない（知識資料のみ）」で統一している。分類IDは今回の原資料の名前・異名の照合情報を保持しているが、アプリへの接続完了を示すものではない。
