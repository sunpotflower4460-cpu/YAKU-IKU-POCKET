# 類似種リンクの根拠監査と追加観察案

調査日：2026-12-08\
状態：**資料に基づく実装用の下書き。実画像評価 0 件。**\
対象：既存の `src/data/safety.ts` にある無出典の編集注意 7 リンク。優先 4 リンクを詳しく読み、残る 3 リンクも限定的に調べた。新たにスベリヒユ／コニシキソウの観察案を加えた。この個別監査では実行時コードを変更していない。調査結果は本ディレクトリの設計・資料へ統合する。

## 1. 今回確かめられたこと

無出典だったリンクを一律に「必要な危険候補」または「不要な注意」とする根拠はない。**植物の毒性、2 種の混同関係、今回の写真による支持は別々に記録する必要がある。**

今回、セリ→ドクニンジンには著者付き植物解説の明示比較、パセリ→ドクニンジンには米国行政研究機関の誤認説明を確認できた。ゴボウ→ヨウシュヤマゴボウでは、根の比較資料と、別の食用植物・商品名に関する事故を分けられた。ノビル→スズラン、ノビル→イヌサフラン、ウド→ハシリドコロ、ミツバ→ドクニンジンは、今回閲覧した範囲で対象の組み合わせを直接裏付ける資料を見つけていない。これは、混同関係や未収集の事故が存在しないという意味ではない。

| 既存リンク | 今回確認した根拠 | まだ言えないこと | 移行案 |
|---|---|---|---|
| ノビル→スズラン | スズランの毒性。長野県が挙げる比較相手はギョウジャニンニク。[L4-S03](https://www.pref.nagano.lg.jp/yakuji/kenko/iryo/yakubutsu/yudoku.html) [L4-S04](https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/19.html) | ノビルとの直接比較・事故は今回未確認 | 既存の未確認編集注意として分離 |
| ノビル→イヌサフラン | イヌサフランの葉・球根と、他の食用植物との比較。[L4-S05](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000058791.html) | ノビルとの直接比較・事故は今回未確認 | 毒性の根拠と関係未確認を別状態へ |
| セリ→ドクニンジン | セリの小葉との類似を著者付き記事が明示。[L4-S01](https://libir.josai.ac.jp/il/user_contents/02/G0000284repository/pdf/JOS-05470277-63(2)-172.pdf) | セリだと思って食べた事故・識別性能の実証 | 植物解説による比較根拠ありへ |
| ウド→ハシリドコロ | ハシリドコロの毒性、フキノトウ・ギボウシ等との比較。[L4-S07](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079840.html) | ウドとの比較・事故・死亡事故は今回未確認 | 未確認編集注意に分離し、関連する既存本文も再監査 |
| ミツバ→ドクニンジン | ドクニンジンの毒性。別の相手、キツネノボタンとのミツバ混入事故あり。[L4-S02](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079871_00001.html) [L4-S14](https://www.city.niigata.lg.jp/iryo/shoku/syokuei/shokucyudokuinfo/yudokushokubutsu/kitsunenobotan.html) | 別の相手の事故をこのリンクに移せない | 未確認編集注意として保存 |
| パセリ→ドクニンジン | USDA ARS が葉の類似と誤認を説明。[L4-S08](https://www.ars.usda.gov/pacific-west-area/logan-ut/poisonous-plant-research/docs/poison-hemlock-conium-maculatum/) | 日本の具体的事故、全品種に同じ識別難度 | 国外行政の一般的誤認説明として出典化候補 |
| ゴボウ→ヨウシュヤマゴボウ | 根を並べた写真キャプション。事故本文は「山ごぼう漬け」材料・モリアザミとの誤認。[L4-S09](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079871.html) | キャプションだけでゴボウとの事故を証明できない | 根の比較資料と商品名の混同を別レコードへ |

ここでの「未確認」は探索状態であり、安全判定ではない。画像解析が独立に有毒種を候補として支持する場合、その毒性情報を、このリンク表の未確認を理由に消してはいけない。

## 2. 優先リンクで、根拠を取り違えやすい箇所

### ノビル→スズラン／イヌサフラン

厚労省の 2026 年 3 月記事では、イヌサフランの段落の次にスイセンとスノーフレークの段落があり、後者でノビルが登場する。**隣り合う植物名の共起は比較関係の根拠にならない。** また、同記事の「スズランスイセン」はスノーフレークの別名であり、スズランへの置換は誤りとなる。[L4-S06](https://www.mhlw.go.jp/stf/web_magazine/closeup/47.html)

イヌサフラン資料のニンニク・タマネギ等との比較を、同じネギ類だからという理由でノビルへ展開する根拠も今回得ていない。[L4-S05](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000058791.html) 一方、ノビル→タマスダレには厚労省の具体的な誤認事例がある。今回の未確認 2 リンクを理由に、ノビルの出典付き注意までまとめて弱める結論にはならない。[L4-S15](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082089.html)

**次の実装の提案：** 未確認 2 リンクは監査履歴に残す。ノビル候補が出たことだけを理由に、それらの毒草が写真に写っているかのように表示しない。画像由来候補と出典付きの限定的な比較関係がある場合の表示を、旧来の編集注意と区別する。

### セリ→ドクニンジン

白瀧義明の植物解説は、小葉単体で見たときのセリとの類似を指摘している。これにより、「この組み合わせは資料未確認」という状態を更新できる。ただし、行政の事故報告に更新する根拠ではない。厚労省プロフィールが記す誤認相手はシャクである。[L4-S01](https://libir.josai.ac.jp/il/user_contents/02/G0000284repository/pdf/JOS-05470277-63(2)-172.pdf) [L4-S02](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079871_00001.html)

**追加撮影案：** 「葉の一部分だけでなく、1 枚の葉がどのように枝分かれし、葉柄から茎へつながるかを写せますか」。必要な観察は小葉のアップだけでなく、複葉全体とつながりである。記事の茎の模様は出現の一般的説明であり、写真で模様が見えないことを除外証拠にはしない。つぶして臭いを調べる手順は求めない。

この撮影案の有効性・解決率は未測定。既に切り分けられた小葉しかなく、全体のつながりが戻せない場合は、同じ断片を繰り返し撮らせず観察不足を明記する。

### ウド→ハシリドコロ

厚労省の比較対象はフキノトウの芽生え、ギボウシ等の柔らかい葉であり、長野県はフキ・タラノメ・ハンゴンソウ・オニドコロを列挙する。これらをウドへ転用しない。[L4-S07](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079840.html) [L4-S03](https://www.pref.nagano.lg.jp/yakuji/kenko/iryo/yakubutsu/yudoku.html)

隣接する既存本文にも確認対象がある。`src/data/plants.ts` の `p036` はウドとの酷似と、ウド・フキ等との誤認死亡事故を断定する。今回取得した厚労省の 2008 年事例は相手をウドと特定しておらず、患者は回復している。したがって、この出典で既存の死亡事故表現を裏付けることはできない。次のコード変更で、確認済みの比較対象と毒性・中毒の説明へ再表現する候補である。**この監査では本文を変更していない。**

## 3. 残る 3 リンクから得られた実装上の区別

- **パセリ：** USDA の説明は資料根拠として使える。ただし相手は英通称 `parsley` で、資料内に学名・品種の指定がない。アプリの `h020: Petroselinum crispum` との名称対応を記録する。セリの英名 `Japanese Parsley` を経由して、同じ根拠をセリに自動継承しない。[L4-S08](https://www.ars.usda.gov/pacific-west-area/logan-ut/poisonous-plant-research/docs/poison-hemlock-conium-maculatum/)
- **ゴボウ：** 厚労省にはゴボウとの根の比較キャプションがあるが、具体的事故はモリアザミ／市販「山ごぼう」材料の名称誤認である。今回は写真そのものを使う識別評価をしていない。「比較写真がある」「形が似る」「事故が起きた」を別の証拠型にする。[L4-S09](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079871.html)
- **ミツバ：** 新潟市にはキツネノボタンの混入事故と若葉比較がある。これは新たな出典付き関係の候補になるが、ドクニンジンとの既存リンクの証明にはならない。資料は成長段階によって特徴が分かりにくい場合も明記している。[L4-S14](https://www.city.niigata.lg.jp/iryo/shoku/syokuei/shokucyudokuinfo/yudokushokubutsu/kitsunenobotan.html)

## 4. 新規：スベリヒユ／コニシキソウの観察下書き

公益財団法人 園芸植物育種研究所の著者付きコラムに、両者の明示比較がある。これは行政の事故資料や検証済みの認識規則ではない。今回の追加価値は、国立環境研究所と大学の形態資料を合わせ、単純な見分け方にある例外を具体化できた点にある。[L4-S10](https://www.enken.jp/column/column6/6551)

資料上の学名は、スベリヒユが `Portulaca oleracea`、コニシキソウは国立環境研究所が `Chamaesyce maculata`、NCSU が `Euphorbia maculata` と表記する。NCSU の旧名一覧にも前者がある。実装の採用名・分類 ID の解決は今回行っていない。[L4-S11](https://www.nies.go.jp/biodiversity/invasive/DB/detail/80180.html) [L4-S12](https://www.umass.edu/agriculture-food-environment/landscape/publications-resources/weed-identification/common-purslane--portulaca-oleracea) [L4-S13](https://plants.ces.ncsu.edu/plants/euphorbia-maculata/)

| 観察 | 写真から追加できる材料 | 例外・限界 |
|---|---|---|
| 葉・茎の厚みと表面 | スベリヒユの多肉質・滑らかな茎、コニシキソウの細毛のある茎を複数部位で比べる案。[L4-S12](https://www.umass.edu/agriculture-food-environment/landscape/publications-resources/weed-identification/common-purslane--portulaca-oleracea) [L4-S13](https://plants.ces.ncsu.edu/plants/euphorbia-maculata/) | 毛が画像に写らないことと、毛がないことは異なる。低解像度・反射・ピンぼけでは陰性所見にしない。 |
| 葉中央の斑点 | 明瞭な斑点はコニシキソウ候補を調べる材料。[L4-S11](https://www.nies.go.jp/biodiversity/invasive/DB/detail/80180.html) | 国立環境研究所は斑点を欠く場合を記載。斑点なしで除外しない。 |
| 葉の付き方 | 同じ茎の複数の節を追う。[L4-S12](https://www.umass.edu/agriculture-food-environment/landscape/publications-resources/weed-identification/common-purslane--portulaca-oleracea) [L4-S13](https://plants.ces.ncsu.edu/plants/euphorbia-maculata/) | スベリヒユも密生すると対生に見える。1 組の葉だけで二択を決めない。 |
| 花 | すでに開いていれば、黄色の 5 弁花か、小さい緑白色の花かを株とのつながり付きで記録。[L4-S12](https://www.umass.edu/agriculture-food-environment/landscape/publications-resources/weed-identification/common-purslane--portulaca-oleracea) [L4-S13](https://plants.ces.ncsu.edu/plants/euphorbia-maculata/) | スベリヒユは日照時に開くとの記述がある。閉花・不在は除外根拠にしない。 |
| 果実 | コニシキソウの小さな三稜の果実と伏毛は、写るときの追加材料。[L4-S11](https://www.nies.go.jp/biodiversity/invasive/DB/detail/80180.html) | 約 1.5 mm の対象。端末で解像しない場合に撮り増しを続けない。 |
| 赤い茎・地を這う姿 | 全体像を記録。[L4-S10](https://www.enken.jp/column/column6/6551) [L4-S12](https://www.umass.edu/agriculture-food-environment/landscape/publications-resources/weed-identification/common-purslane--portulaca-oleracea) [L4-S13](https://plants.ces.ncsu.edu/plants/euphorbia-maculata/) | 両者で現れ得るため、単独の決め手にしない。 |
| 乳白色の液 | コラム等が挙げる非画像の特徴として知識欄に記録。[L4-S10](https://www.enken.jp/column/column6/6551) [L4-S13](https://plants.ces.ncsu.edu/plants/euphorbia-maculata/) | 通常の非破壊写真では確認できない。折る、ちぎる、潰す、味見の試験を求めない。液が写らないことを陰性としない。 |

コニシキソウについて NCSU の毒性表示は `Low` で、乳液の接触・摂食による作用を記している。「毒草」という分類から、トリカブト等と同じ致死性や、既存 `risk()` の一律の表示レベルを自動で割り当てない。これは安全に食べられるという評価でもない。[L4-S13](https://plants.ces.ncsu.edu/plants/euphorbia-maculata/)

### 追加撮影の質問文案

1. 「同じ株の、葉が茎につく部分を数か所まとめて写せますか。近い写真では、葉の厚みと茎の表面が分かる角度が役立ちます。」
2. 「その株に、すでに開いている花や小さな実がありますか。見える場合だけ、茎とのつながりも入れて撮ってください。」
3. 「草が重なっているときは、採らずに、どの葉が同じ茎につながっているか分かる少し引いた写真をお願いします。」

質問文の有効性は提案段階である。花や果実がない、端末で微細形質が解像しない、混合束・断片で同じ個体をたどれない場合は、その時点の写真では解決しにくいと表示して撮影を終える。図鑑の閲覧は続けられる。

応答の例：

> スベリヒユに似た候補があります。葉の厚みや茎の表面をもう少し比べられます。斑点が見えないだけではコニシキソウを除外できません。図鑑では両方の特徴と、スベリヒユの食文化を読めます。

候補の絞り込みと食文化への接続を示す例であり、「写真で食べてよいと保証する」回答ではない。

## 5. 移行の具体案

現在の `safety.ts` は、無出典 7 件も `risk()` で `high_risk` にする。次の設計では少なくとも以下の 3 軸を別にする。

| 軸 | 記録するもの | 他の軸に代用しないこと |
|---|---|---|
| 植物の毒性 | 種・部位・毒性資料とその範囲 | 有毒であるだけでは、任意の食用種との混同関係を作らない |
| 2 種の関係 | 事故、行政比較、著者付き比較、比較写真キャプション、商品名混同、未確認編集注意 | 事故の相手や部位を取り替えない |
| 今回の入力の支持 | 画像由来候補、分類 ID、見える特徴、部位・段階、未観察、矛盾 | 既存リンクがあるだけで「写真に毒草がある」と扱わない |

移行は以下の範囲が実用的である。

1. **未確認リンクを履歴付きの別状態にする。** 植物の毒性そのものを削除せず、出典が未確認だった関係を正確に表す。
2. **限定した比較候補を使う。** 出典付き関係には対象部位・成長段階を付け、候補から危険リンクを再帰的に無限追加しない。部位が見えないことは、不一致ではなく未観察である。
3. **独立に支持された危険情報を保つ。** 旧リンクが未確認でも、画像由来の毒草候補があれば、その候補の毒性資料を照合する。
4. **画像不足と知識の閲覧を分ける。** 解像不能な特徴を延々と撮らせず、候補と不足情報を残して図鑑を読める状態にする。通常フローを専門家確認待ちに固定しない。
5. **関連する表示・判定をまとめて追跡する。** `safety.ts` の出典だけ直して終えず、植物本文、警告表示、分析結果への利用箇所も追跡する。

最初に確認すべき実装ケースは、シャク事故のセリへの誤接続、スズランスイセンのスズランへの誤正規化、商品名「山ごぼう」のゴボウへの同義語化、`parsley` の `Japanese Parsley` への無条件展開である。これらの資料接続確認はできるが、写真での識別性能の評価にはならない。

## 6. 探索範囲と未完了事項

日本の厚労省、自治体、公的研究機関、大学著者の原資料を優先した。組み合わせを引用符で検索し、「誤」「間違」「誤食」および `go.jp / lg.jp / ac.jp` の指定を併用した。パセリの関係と形態の例外は USDA と米国大学の公開資料でも確認した。検索語の記録は同梱 JSON に収めた。

全自治体の過去資料、非公開事故記録、全文未公開書籍、全学術データベースを網羅した調査ではない。検索結果の一覧や別見出しの共起だけでは、関係が確認できたと判定していない。未発見のリンクは、再探索できる状態を保つ。

**未実施：** 実画像による認識評価、追加撮影の解決率計測、危険な誤リンク率・留保率の比較、分類 ID の最終照合、runtime の変更。この資料を「検証済み認識器」や危険候補を自動除外する根拠として使用しない。

## 出典台帳

### L4-S01

[野山の花 — 身近な山野草の食効・薬効 — セリ Oenanthe javanica](https://libir.josai.ac.jp/il/user_contents/02/G0000284repository/pdf/JOS-05470277-63(2)-172.pdf) — New Food Industry／城西大学学術機関リポジトリ／白瀧義明（城西大学薬学部）。公表・更新：2021。

閲覧・採用範囲：Vol.63 No.2 pp.172–174。採用箇所はpp.173–174のドクニンジンとの小葉比較・茎の記述。

限界：行政の事故報告、実画像検証、食用判定試験ではない。薬効記述は採用しない。

### L4-S02

[自然毒のリスクプロファイル：ドクニンジン](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079871_00001.html) — 厚生労働省／吉田尚利（北海道医療大学北方系生態観察園）。公表・更新日の明記は今回未確認。

閲覧・採用範囲：形態・毒性・発生事例・間違えやすい植物。事故集計の基準日は2013-12-31。

限界：本文の事故相手はシャク。セリ・ミツバの事故として転用しない。

### L4-S03

[食べると危険！有毒植物に注意しましょう！](https://www.pref.nagano.lg.jp/yakuji/kenko/iryo/yakubutsu/yudoku.html) — 長野県。公表・更新：2024-09-04。

閲覧・採用範囲：ハシリドコロ、スイセン、スズランの各見出しと比較対象欄。

限界：列挙は網羅的な関係一覧ではない。不掲載は関係不存在を意味しない。

### L4-S04

[スズラン](https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/19.html) — 東京都保健医療局。公表・更新日の明記は今回未確認。

閲覧・採用範囲：本文・特徴表の誤食部位と毒成分。

限界：ノビルとの比較・事故は当該本文では確認できない。

### L4-S05

[自然毒のリスクプロファイル：イヌサフラン](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000058791.html) — 厚生労働省／酒井英二（岐阜薬科大学薬草園）。公表・更新日の明記は今回未確認。

閲覧・採用範囲：発生事例・中毒対策・間違えやすい植物。事故集計の基準日は2015-12-31。

限界：ノビルとの直接比較やノビルだと思って食べた事例は当該本文では確認できない。

### L4-S06

[食中毒予防：有毒植物による食中毒に注意しましょう！](https://www.mhlw.go.jp/stf/web_magazine/closeup/47.html) — 厚生労働省 WEBマガジン「厚生労働」。公表・更新：2026-03-10。

閲覧・採用範囲：イヌサフランの段落と、その直後のスイセン・スノーフレークの段落。

限界：スズランスイセンをスズランに置換しない。隣の段落の植物名に比較を継承しない。

### L4-S07

[自然毒のリスクプロファイル：ハシリドコロ](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079840.html) — 厚生労働省／磯田進（昭和大学薬用植物園）。公表・更新日の明記は今回未確認。

閲覧・採用範囲：形態・2008年事例・間違えやすい植物・中毒対策。

限界：その事例本文はウドを相手と特定しておらず、死亡事例でもない。

### L4-S08

[Poison Hemlock (Conium maculatum)](https://www.ars.usda.gov/pacific-west-area/logan-ut/poisonous-plant-research/docs/poison-hemlock-conium-maculatum/) — USDA Agricultural Research Service, Poisonous Plant Research。公表・更新日の明記は今回未確認。

閲覧・採用範囲：冒頭の形態説明と、人が葉をparsleyと誤る旨の段落。

限界：個々の年月日付き症例や日本での事故を示す資料ではない。相手の学名・品種は未記載。家畜量を人の安全量に換算しない。

### L4-S09

[自然毒のリスクプロファイル：ヨウシュヤマゴボウ](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079871.html) — 厚生労働省／藤野廣春・杉村康司。公表・更新日の明記は今回未確認。

閲覧・採用範囲：根の比較写真キャプション、症例1、間違えやすい植物。写真そのものの識別性能は評価していない。

限界：ゴボウArctium lappaとの事故だと拡張しない。煮沸による成分分解の記述を家庭調理による食用化に変換しない。

### L4-S10

[オープンデー準備しています－スベリヒユの収穫も－](https://www.enken.jp/column/column6/6551) — 公益財団法人 園芸植物育種研究所／長廣匠亮。公表・更新：2022-06-13。

閲覧・採用範囲：スベリヒユの外観と、似たコニシキソウへの注意の段落。

限界：行政事故報告・検証済み判定規則ではない。ちぎる観察手順はアプリへ移植しない。

### L4-S11

[コニシキソウ／侵入生物データベース](https://www.nies.go.jp/biodiversity/invasive/DB/detail/80180.html) — 国立環境研究所。公表・更新日の明記は今回未確認。

閲覧・採用範囲：学名・シノニム・形態・繁殖期の欄。

限界：食品安全評価ではない。資料表記Chamaesyce maculata等を現行採用名へ無検証に正規化しない。

### L4-S12

[common purslane (Portulaca oleracea)](https://www.umass.edu/agriculture-food-environment/landscape/publications-resources/weed-identification/common-purslane--portulaca-oleracea) — University of Massachusetts Amherst, UMass Extension。公表・更新日の明記は今回未確認。

閲覧・採用範囲：Stems、Leaves、Flowersの全項目。

限界：日本での季節・開花確率や日本の撮影精度を測定した資料ではない。

### L4-S13

[Euphorbia maculata](https://plants.ces.ncsu.edu/plants/euphorbia-maculata/) — North Carolina Extension Gardener Plant Toolbox。公表・更新日の明記は今回未確認。

閲覧・採用範囲：Previously known as、Description、Stem、Poisonous to Humans。

限界：同DBのPoison SeverityはLow。トリカブト等と同等の致死危険とは記述しない。同DBの斑点の一般記述はNIESの欠如例で補う。

### L4-S14

[キツネノボタンによる食中毒に注意しましょう](https://www.city.niigata.lg.jp/iryo/shoku/syokuei/shokucyudokuinfo/yudokushokubutsu/kitsunenobotan.html) — 新潟市保健所食の安全推進課。公表・更新：2024-06-18。

閲覧・採用範囲：2024-05-15事例・間違えやすい植物・成長段階による特徴の見えにくさ。

限界：ミツバ→ドクニンジンの根拠ではない。新たな画像判定規則としては未検証。

### L4-S15

[自然毒のリスクプロファイル：タマスダレ](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082089.html) — 厚生労働省／後藤勝実・月岡淳子。公表・更新日の明記は今回未確認。

閲覧・採用範囲：2006年事例と間違えやすい植物。

限界：ノビルに関するすべての既存危険リンクが未確認という意味にはしない。
