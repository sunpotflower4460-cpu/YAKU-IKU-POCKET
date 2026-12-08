# 分類名の照合から、食文化データの接続を前へ進める

確認日：2026-12-08（Asia/Tokyo）\
対象：YAKU-IKU-POCKET の p056 / p040 / p047 / p020 / p027\
参照したコード：main `f87ed3ebd0d4e3f9ac06de924246b2d9e224ebe0`\
今回の操作：分類の調査と設計への統合。実行時コード・分類snapshotは変更せず、比較CSVの研究欄へ照合結果を反映した。\
機械可読の詳細：同じディレクトリの [2026-12-08-taxon-food-links.json](2026-12-08-taxon-food-links.json)。以下の資料IDはその出典台帳と共通。

## 1. 今回進められること

**5件をすべて「学名が違うため未接続」にしておく必要はない。** カキドオシ・ツリガネニンジン・ヨメナは、資料名と既存アプリの分類名を結ぶ直接の異名記録が確認できた。ギョウジャニンニクとノカンゾウも、国内資料の対象を保持した食文化記述を進められる。ただし後者2件は、分類体系や時代を消した無条件の名前統合を避ける。

| 対象 | 既存アプリの名称 | 確認できた関係 | 実装AIが進められる接続 |
|---|---|---|---|
| p047 カキドオシ | Glechoma hederacea var. grandis。既存preferredは G. grandis | var. grandis / subsp. grandis は、POWO 2026でともに G. grandis の同タイプ異名 | 資料のsubsp. grandisを既存のp047概念へ接続。部位・料理・乾燥葉茶の記述を保持 |
| p020 ツリガネニンジン | Adenophora triphylla | 資料のvar. japonicaは、POWO 2026では種の異タイプ異名 | p020へ接続し、日本の若芽の食用記述として掲載 |
| p027 ヨメナ | Aster yomena | Kalimeris yomenaは、POWO 2026でAster yomenaの同タイプ異名。福岡県は同じ完全学名を使用 | 属名差による保留を解除し、春の若芽の料理・香りを接続 |
| p040 ギョウジャニンニク | Allium victorialis | 日本資料のsubsp. platyphyllumはPOWO 2026でA. ochotenseの異名。Flora of China 2000では広義A. victorialisに包含 | 日本の対象概念を明記して食文化を接続。外部IDは採用体系に合わせて見直す |
| p056 ノカンゾウ | Hemerocallis fulva var. angustifolia | longitubaはPOWO 2026で別の受容変種だが、Flora of China 2000 / GRINではangustifoliaの異名。国内にはdistichaという用法もある | 資料名・分類体系・春の若芽という範囲を残して接続。全体系共通のalias化のみ保留 |

この表は「食用資料をブックへ結ぶ判断」であり、「カメラの被写体を食用個体と確認した」という意味ではない。分類の名前がつながっても、資料が扱う部位・成長段階・地域・加工条件は引き継ぐ。

## 2. p056 ノカンゾウ：不一致の中身が分かった

### 同じ名前対でも、分類体系により関係が違う

| 原資料・版 | angustifolia / longituba の関係 | 今回確認した範囲 |
|---|---|---|
| POWO / WCVP 2026 | 両方を別々の受容変種とする | [angustifolia、名前ID 77189035-1](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:77189035-1) と [longituba、77188838-1](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:77188838-1) の本文。longitubaの参照文献はFlora of Japan IVb (2016)だが、同原書は未閲覧 |
| Flora of China 24 (2000) | longitubaをangustifoliaに含める | [原書PDF](https://www.iplant.cn/foc/pdf/Liliaceae.pdf) のPDF92ページ目、Hemerocallis 5c。抄録や検索要約ではなく本文 [P02] |
| USDA GRIN、レコード確認2002-10-22、閲覧2026-12-08 | longitubaとdistichaをangustifoliaの異名に置く | [nomen number 427844](https://npgsweb.ars-grin.gov/gringlobal/taxon/taxonomydetail?id=427844) の異名一覧 [G01] |

したがって、**「現行Kewで別名だから別植物」「古い資料で異名だから常に同一」のどちらも、この調査の結論にしない。** 保存するのは、名前同士の関係に加え、その関係を採る分類体系と版である。データベースの表示年が新しいことだけで、他体系の食文化記述を失効させない。

### 国内の「ノカンゾウ」にも、名前の使用範囲の履歴がある

国立科学博物館の[野外観察100種](https://www.kahaku.go.jp/research/db/botany/wild_p100/summer/24_nokanzou.html)は `H. fulva L. var. longituba (Miq.) Maxim.` を使う。一方、同館の[筑波実験植物園](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?f=%E3%83%AF%E3%82%B9%E3%83%AC%E3%82%B0%E3%82%B5&mode=easy&name=%E3%83%8E%E3%82%AB%E3%83%B3%E3%82%BE%E3%82%A6&order=ruby&p=1&pn=1)と[熊本大学](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/003541.php)は `var. disticha (Donn ex Ker Gawl.) M.Hotta` を採用する。発行元が同じでもページ単位で記録すべき例である。[J01–J03]

[京都府レッドデータブック2015](https://www.pref.kyoto.jp/kankyo/rdb/bio/db/flo0608.html)には、distichaとともに `var. longituba auct. non (Miq.) Maxim.` とある。これは、ここでのlongitubaという使用を正式な著者の名の概念とそのまま同一視しない記載であり、通常の異名リストとして処理できない。[J04]

さらに、松岡・堀田の[1966年原著PDF](https://www.jstage.jst.go.jp/article/bunruichiri/22/1-2/22_KJ00002992820/_pdf/-char/ja)を確認できた。印刷ページ42–43でlongitubaとdistichaを別に扱い、disticha側に中井のlongitubaの一部の用法を含めている。USDA GRINの[disticha、nomen number 18862](https://npgsweb.ars-grin.gov/gringlobal/taxon/taxonomydetail?id=18862)は、この原著のM. Hotta表記を当該レコードの参照文献注記として明示する。[P01、G02]

この原著・GRINの経路により、日本資料のdistichaという用法を追跡できる。ただし、POWO/IPNI側の正式な組合せはBakerであり、GRINでは基礎異名の著者もSweetと表記される。[IPNI 77278862-1](https://www.ipni.org/n/77278862-1)はDonn ex Ker Gawl.を基礎異名として記載する。**原資料の著者表記を消して、一つの文字列へ無記録にそろえることはしない。** 今回はすべての命名史を裁定したのではなく、どの資料がどの用法を採るかを明確にした。[I01、K03、G02]

### 食用情報は、ここまで進められる

国立科博の野外観察100種は、春の若芽をゆでる山菜利用を記載する。熊本大学は新芽の料理と蕾の料理を分けて記す。これらは国内の食文化記述として掲載できる。新たな専門家承認を要求したり、分類史が複雑であることを理由に全記述を停止したりする必要はない。[J01、J02]

掲載短文の例：

> 日本の資料では、春の若芽をゆで、酢味噌などで食べる山菜として紹介されています。

この短文の出典には、資料の学名と対象部位を残す。資料間の分類差は詳細な根拠表示で説明できる。味の紹介文は官能試験の点数へ変換しない。

**限定して残る未解決点**は、野外観察100種の対象個体群と、現行POWOの狭いlongituba概念がどこまで一致するかである。資料中にその照合を完成させる標本番号は見当たらない。未解決はこの範囲であり、若芽利用の存在を否定するものではない。

また、同じ科博ページの後半に登場するホンカンゾウの乾燥花、トビシマカンゾウの花、海外でdaylilyとだけ記された生花、H. citrinaの成分研究は、国内ノカンゾウの若芽の主張へ自動転用しない。今回の分類照合で、この部位・植物の区別が不要になったわけではない。

## 3. p040 ギョウジャニンニク：日本の基原へ接続できる

[熊本大学](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/006799.php)は `Allium victorialis L. subsp. platyphyllum Hultén`、[帯広市](https://www.city.obihiro.hokkaido.jp/kurashi/kouen/yasouen/1010349/1010940.html)は `A. victorialis ssp. platyphyllum` と記載する。帯広市ページは2022-03-31更新で、同じページに若芽を汁物やおひたしにする食文化も記す。[J05、J07]

POWO 2026では、この[亜種名、77258889-1](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:77258889-1)は受容種[Allium ochotense Prokh.、528513-1](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:528513-1)の異名である。一方、既存アプリが名前IDまで結び付けている[Allium victorialis L.、529108-1](https://powo.science.kew.org/taxon/529108-1)も別の受容種で、現在の自然分布の範囲はヨーロッパからヒマラヤである。[K04–K06]

ただし、旧名を一律に「誤り」とするのも適切でない。Flora of China 2000はA. victorialisを広く扱い、ochotenseとsubsp. platyphyllumをそこに含める。今回の問題は、昔の広い概念を、現在の狭い名前IDへ無条件に接続することである。[P02]

### 具体的な実装判断

- 内部のp040は維持し、日本資料が扱うギョウジャニンニクの食文化を追加できる。帯広市の資料は学名と若芽利用を同時に支持する。
- [農水省2016年5月資料](https://www.maff.go.jp/j/syouan/nouan/rinsanbutsu/pdf/02gyouja.pdf)の春の若い葉・茎という範囲は保持する。同資料には学名がないので、学名照合を農水省の直接記載と説明しない。[J06]
- 外部分類をPOWO 2026に合わせるなら、日本の対象概念をA. ochotenseへ対応させる判断に根拠がある。既存の名称ID、COL/WFOとの接続、資料の対象範囲を一緒に見直す。
- 今回取得できなかった新しいCOL/WFOのIDは推測しない。既存のCOL `65WWJ` / WFO `wfo-0000757703` は固定snapshot由来として残し、確認済みと未確認を区別する。これを理由に日本の食文化カードまで止めない。

掲載短文の例：

> 春の若い葉や茎を食用にする山菜です。帯広市の資料には、若芽を汁物やおひたしにする食文化が紹介されています。

熊本大学の同ページにある薬用酒の作り方・服用法は、この食用情報の根拠に含めない。欧州のA. victorialis一般やAllium属全体へ、国内資料の料理条件を横展開しない。

## 4. p047 カキドオシ：名称差による保留を解消できる

POWO 2026の[受容種Glechoma grandis、447336-1](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:447336-1)には、次の2名が同タイプ異名として明記される。[K07]

| 表記 | 名前ID | 今回の判断 |
|---|---|---|
| G. hederacea var. grandis (A.Gray) Kudô | [77440395-1](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:77440395-1) | 既存catalog名側。G. grandisへ接続 |
| G. hederacea subsp. grandis (A.Gray) H.Hara | [77256544-1](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:77256544-1) | 国立科博資料側。G. grandisへ接続 |

既存repoはすでにvar. grandisをpreferred nameのG. grandisに対応させ、COL `3G6WD` / WFO `wfo-0000972869` に結んでいる。今回必要なのは、この仕組みを作り直すことではなく、食用資料で使われるsubsp. grandisも同じ概念へ結べる根拠を加えることである。

[筑波実験植物園の本文](https://tbg.kahaku.go.jp/recommend/illustrated/result.php?list=jname&mode=easy&name=%E3%82%AB%E3%82%AD%E3%83%89%E3%82%AA%E3%82%B7&p=1&ruby=ka)には、和え物・天ぷら、乾燥葉の茶の利用がある。この資料の名称差は、掲載を止める理由として解消できる。ただし若い茎葉・花付き茎という詳細は既存CSVの別資料に基づくので、このページ単独の説明へ付け足さない。[J08]

掲載短文の例：

> カキドオシには和え物や天ぷら、乾燥葉をお茶にする利用の記録があります。

POWOは[無限定のGlechoma hederacea L.](https://powo.science.kew.org/taxon/447338-1)を別の受容種に置く。海外のground ivyという一般名から、食用・醸造・精油・薬用量をすべてカキドオシへ流し込めるという結論にはならない。[K10]

コード上ではcatalog名のIPNI IDが未収録である。今回POWOで名前ID `77440395-1` を確認したので、後続実装で欠損補完の候補にできる。ただしIPNIの独立ページは取得できず、今回はPOWOのIPNI名前空間から確認した情報だと記録する。

## 5. p020 ツリガネニンジン：変種名を保持したまま種へ接続

[国立科博の資料](https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/07_turiganeninjin.html)はvar. japonicaを使用する。POWOの[受容種Adenophora triphylla、139531-1](https://powo.science.kew.org/taxon/139531-1)は、[var. japonica、77414653-1](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:77414653-1)を異タイプ異名として含む。この対応は本文で確認できた。[J09、K11、K12]

**分類名はp020へつなげられるが、若芽の食用主張の範囲は広がらない。** 日本資料のvar. japonicaに関する説明を、A. triphyllaの全地域・全変異・根・同属植物へ自動適用しない。

掲載短文の例：

> 春の若芽はトトキと呼ばれる山菜。国立科学博物館は、特別な苦味がなく、ゆでて料理できると紹介しています。

根の食用も同じ資料に記載されるが、若芽のカードと同じ条件で扱わず、追加するなら別の部位の主張として記録する。「アク出しを要しない」という説明を「加熱を省略できる」に変換しない。

検索には仮ID `360541-4` も現れた。今回受容種の異名一覧から実際に開けたリンク先は `77414653-1` である。検索結果のIDをそのまま確定値にせず、開いた原ページのIDを採る例になる。

## 6. p027 ヨメナ：属名差は確認済みの異名で扱える

POWOは[Aster yomena (Kitam.) Honda、182620-1](https://powo.science.kew.org/taxon/182620-1)を受容し、[Kalimeris yomena (Kitam.) Kitam.、227181-1](https://powo.science.kew.org/taxon/227181-1)を同タイプ異名とする。[K13、K14]

[国立科博](https://www.kahaku.go.jp/research/db/botany/wild_p100/autumn/05_yomena.html)の原表記は `Kalimeris yomena Kitam.` である。著者略記を資料の原文として勝手に補正せず、別に正規化名との対応を持つ。[福岡県](https://biodiversity.pref.fukuoka.lg.jp/futsushu/picturebook/yomena.html)は `Aster yomena (Kitam.) Honda` を使い、同じページで春の若芽と菜飯・天ぷら・おひたしを記載する。したがって、属名差だけの保留を残す必要はない。[J10、J11]

掲載短文の例：

> 春の柔らかい若芽は、菜飯や天ぷら、おひたしに使われてきました。資料では香りのよさも紹介されています。

repoのWFO特殊処理では、著者なしの同名候補を避けて `(Kitam.) Honda` / IPNI `182620-1` を選択している。この既存判断を継承する。POWOには種内の複数変種も含まれるため、名称の正規化からカントウヨメナ、ユウガギク、野菊全体の食用を推論しない。

## 7. 既存コードへ渡すときの判断条件

この調査は新たな固定スキーマを要求しない。既存の分類レビュー、名前記録、出典付き主張を使うか拡張するかは、実装AIがコード全体を見て選べる。ただし次の意味は保持する。

1. **内部の植物IDと外部の名前IDを区別する。** 内部p040を残したまま、日本の対象概念や外部対応だけを修正できる。
2. **原資料の学名は原表記で残す。** 正規化後の受容名だけでは、後日の分類変更や誤用名を追跡できなくなる。
3. **同じ名前対に異なる関係を記録できる。** ノカンゾウのKewとGRINの判断を、最後に取得した方で上書きしない。
4. **食用主張は部位・段階・地域・加工に結び付ける。** 異名対応の成功によって、この条件を空欄にしない。
5. **争点だけを保留する。** p056の現行POWO概念への無条件統合を保留しても、原資料に基づく国内若芽の食文化を掲載できる。
6. **名前の一致は現物の同定結果ではない。** 料理ブックの参照を、カメラの「この個体を食べてよい」という自動判定へ転換しない。

### 意味のある受入例

- p047のvar. grandisとsubsp. grandisを検索すると同じ国内カキドオシの知識へ到達し、G. hederacea L.一般の海外記録は混入しない。
- p020へvar. japonica資料を結んでも、若芽の料理主張が根・全地域・同属種へ複製されない。
- p027のKalimeris表記から既存の著者付きAster概念へ到達し、原資料の表記を閲覧できる。
- p040の日本食文化が表示でき、旧広義A. victorialisと現行POWOの狭義A. victorialisを同一の無条件aliasとして出力しない。
- p056について、POWOでは別受容、Flora of China/GRINでは異名という両方の根拠を復元できる。同時に、国内若芽の食文化は表示される。
- 保存された料理主張から出典、資料側の名称、部位、段階、加工条件を追え、分類名の更新だけでその内容が黙って変わらない。

これは今回runtimeに追加したテストではなく、後続実装で判定すべき挙動の例である。

## 8. 版と閲覧範囲の限界

repoのCOL固定記録は2026-09-25 XR、dataset `316441`、DOI `10.48580/dgz9s`。WFOは2026-06、DOI `10.5281/zenodo.20782718`、確認日2026-10-06である。今回読んだのはrepoに保存された値であり、全外部IDを最新サービスに再照合したわけではない。

COLの公開ページで現在の2026-11-20 XR、dataset `317037`、DOI `10.48580/dgzzc` は確認したが、分類本文/APIは取得できていない。WFO現行個別ページ、YListのカキドオシ詳細も取得できなかった。未取得のサービスが同意していると数えない。

POWOの各ページはWCVP 2026の表記に従う。受容名の根拠欄に載る原書すべてを読んだわけではない。直接本文を確認した原書・原著は、Flora of China 2000の対象箇所と松岡・堀田1966の対象箇所である。検索のクロール時期を論文の発行年に取り違えない。

詳細な30件の出典台帳、原資料名、URL、ID、版・公表年、閲覧範囲、対象ごとの実装提案は [2026-12-08-taxon-food-links.json](2026-12-08-taxon-food-links.json) に収録した。植物ページの年月表示がない場合は不明とし、サイトの著作権年や写真撮影年を公表年の代用にしていない。
