# 追加撮影の効果を実測するための公開データ準備状況

後続調査: この報告の8開始候補について、[公開写真の素材監査](2026-12-08-photo-sample-audit.md) で19枚を取得・閲覧した。本報告の以下の件数・未確認事項はメタデータ調査時点の記録として保持する。画像の実見と識別APIによる性能評価は別である。

調査日: 2026-12-08。基準コード: main `51b6557160a4bff9a56ab0246055c3171e96de45`。これは **公開メタデータの実集計と、次に行う評価の設計**。画像取得・画像閲覧・実画像認識評価・外部識別API呼び出し・有料実行はいずれも **0件**。認識精度、食用判定の正確さ、追加撮影の改善率は未測定である。

## 1. 今回具体化できたこと

**Pl@ntNet-300K-v2 を、そのまま日本の主要誤認組の追加撮影ベンチマークにする案は成立しない。** 公式の種CSVと全画像メタデータを実取得し、両方とも公開MD5と一致した。指定した8組の代表学名・確認した別名では該当種行がなく、さらに画像メタデータ306,087行の `PN_observation_id` がすべて別の値だった。同一観察の複数写真を、この配布CSVから再構成することはできない。[CER-S01–S03]

代わりに、**iNaturalistの日本の公開観察メタデータを4組8種、各最大10観察に絞って取得**した。61観察・95写真レコードのうち、指定ライセンスの写真を2枚以上含むものが22観察あった。各種1観察ずつ、計8観察のID・写真ID・権利情報を、次の小規模確認の開始候補として残した。同じ個体が写るか、必要な部位が見えるかはまだ見ていない。[CER-S06、取得応答の集計]

この不足は、**公開300K-v2の収載と配布形式についての結果**である。現在のPl@ntNet識別APIがその植物を認識対象に持たない、性能が低い、という意味にはならない。iNaturalistの開始候補も、独立評価済みの正解セットではない。

## 2. Pl@ntNet-300K-v2: 公式記載と今回の実確認

### 2.1 取得物

| ファイル | 今回取得したサイズ | 公式MD5と実計算 | 閲覧・集計範囲 |
|---|---:|---|---|
| `species_metadata.csv` | 106,651 bytes | `106b21ebc7bdde38725ad49e299ebc74` 一致 | 全1,000種行、9列 |
| `plantnet300K_metadata.csv` | 27,738,434 bytes | `87e7d4b94f2b709524a7e90c7e9060ba` 一致 | 全306,087画像行、7列 |
| `images.zip` | 未取得 | 計算していない | 公式表示41.8 GB。今回不要 |

取得元、SHA256、完全な検索語と集計値は同名JSONに記録した。公式レコードはVersion 2.0、2026-02-11公開、DOI `10.5281/zenodo.10419064`。旧論文の306,146画像・1,081種という値はv1のため混ぜていない。[CER-S01–S05]

### 2.2 観察・器官・権利を実際に数えた結果

| 項目 | 実集計 | 評価材料としての意味 |
|---|---:|---|
| 種ID / 属名 | 1,000 / 325 | 日本の食草を代表する標本ではない |
| 画像行 / 異なる画像ハッシュ | 306,087 / 306,087 | 同一ハッシュの重複行は0。見た目の重複は未調査 |
| 異なる観察ID | 306,087 | 同一IDに2枚以上の画像がある組は0 |
| 同一観察の複数器官の組 | 0 | 葉→花、葉→全体像の追加効果を、このCSVの組だけでは比べられない |
| train / val / test | 243,866 / 31,115 / 31,106画像 | 配布区分はある。現行APIに対する未学習保証ではない |
| splitをまたぐ観察ID | 0 | 全IDが一意なので、これだけで独立性を確認したとはいえない |
| train・testに共通する撮影者文字列 | 15,670 | 撮影者を分離した分割とはみなせない。同じ文字列が同一人物であることは未検証 |
| `cc-by-sa` / `cc-by-nc` / `cc-by-nc-sa` | 305,614 / 376 / 97画像 | レコードのCC BY 4.0表示を全画像に適用しない |

器官の内訳は、花176,501、葉110,760、果実11,275、全体像4,442、樹皮2,076、other 993、branch 37、scan 2、none 1。**leafラベルは「その個体が非開花」ではなく、「その写真の器官が葉」である。** 同様にhabitというラベルだけで葉の付け根・茎の連続性まで見えるとはいえない。[CER-S03、集計と設計上の解釈]

公式説明は観察ID・器官・撮影者・画像ライセンスを提供するとしている。その列があることと、複数写真の組が実在することを分けて確認した。元のPl@ntNet観察サービスに複数写真の観察がないという主張ではない。

画像メタデータには撮影日時、撮影順、場所、同一個体の確認、若芽/成熟段階、混生、撮影所要時間の専用列がない。一般的な単写の候補集合や分類階層を試す材料には使えるが、これらの評価軸は補えない。[CER-S03]

### 2.3 重要な8組の収載照合

選定は既存の観察カード7組と前回追加したスベリヒユ/コニシキソウ。属全体の危険性や未記載の混同関係を新たに作るための表ではない。

| 既存の比較組 | 照合した代表名・一部の別名 | 今回の配布ファイル上の結果 |
|---|---|---|
| セリ／ドクゼリ | Oenanthe javanica / Cicuta virosa | 指定名に該当する種行 0 / 写真行 0 |
| ヨモギ類／トリカブト類 | Artemisia princeps / Aconitum japonicum | 指定名に該当する種行 0 / 写真行 0 |
| ノビル／スイセン類 | Allium macrostemon / Narcissus tazetta | 指定名に該当する種行 0 / 写真行 0 |
| ギョウジャニンニク／イヌサフラン・スズラン | Allium victorialis, Allium ochotense / Colchicum autumnale / Convallaria majalis | 指定名に該当する種行 0 / 写真行 0 |
| ウルイ／バイケイソウ類 | Hosta sieboldiana, Hosta sieboldiana var. sieboldiana / Veratrum album subsp. oxysepalum, Veratrum oxysepalum | 指定名に該当する種行 0 / 写真行 0 |
| フキノトウ／ハシリドコロ | Petasites japonicus / Scopolia japonica | 指定名に該当する種行 0 / 写真行 0 |
| ニリンソウ／トリカブト類 | Anemone flaccida, Anemonastrum flaccidum / Aconitum japonicum | 指定名に該当する種行 0 / 写真行 0 |
| スベリヒユ／コニシキソウ | Portulaca oleracea / Euphorbia maculata, Chamaesyce maculata | 指定名に該当する種行 0 / 写真行 0 |

照合はUTF-8のCSVパーサーで行い、Unicode NFKC、前後・連続空白、小文字化をそろえ、`species` と `genus` の列で完全一致を比較した。著者名付き `full_species` も学名の先頭一致で補助確認した。CSVの引用符やコンマを文字列分割で誤処理する方法は使っていない。[CER-S02]

名称を理由に見落としていないか、次の範囲を追加確認した。データセットはWCVP v13に沿う表記で、補助確認に使ったPOWOは今回の閲覧時点の表記。両者の分類を同一版として扱わず、照合語の補完にだけ使用した。

- ギョウジャニンニク: appの `Allium victorialis` に加え、`A. ochotense`、`A. victorialis var. platyphyllum` 等を照合。POWOで後二者の関係を確認したが、**A. victorialis種全体をA. ochotenseと同一に統合したわけではない**。[CER-S11]
- ウルイ・バイケイソウ: `Hosta montana` 等、`Veratrum oxysepalum`、コバイケイソウの検索名も明示して照合した。[CER-S12–S13]
- ニリンソウ: `Anemonastrum flaccidum` と旧属名の組合せを追加照合した。`Anemone` に6種、`Anemonastrum` に2種、`Anemonoides` に7種の別種はあるが、調べたニリンソウ名は0。同じ属の別種で埋めない。[CER-S02、S14]
- コニシキソウ: `Euphorbia maculata`、`Chamaesyce maculata`、`Euphorbia supina` を別々に照合した。全文の `Euphorbia` 部分一致では科名Euphorbiaceaeまで拾うので、属列で判定した。[CER-S02、S15]

結論は「**このバージョンのCSVで、明記した名称・別名の該当行が見つからない**」。全同義名・全分類体系の網羅的否定ではない。属全体で0だった対象も、別属への移動を無制限に確認したとはしていない。JSONに原名・照合語・該当ID・属内の別種を保存した。

参考として、appの学名と文字列一致する `Lamium amplexicaule`（ホトケノザ）は1,031画像、`Aralia elata`（タラノキ）は105画像あった。単写の一般的な動作確認には使える。これを日本の誤認組や同一個体の追加撮影の評価へ読み替えない。[CER-S02–S03、自動照合]

## 3. 小規模な代替: 日本の公開観察メタデータで開始候補を確保

### 3.1 実行した検索

iNaturalistの公開`v1/taxa`で学名と完全一致する有効なspecies IDを確認し、`v1/places/autocomplete`でJapan=`6737`を取得した。観察検索は、日本・Research Grade・写真あり・観察ライセンスCC0/CC BY・写真ライセンスCC0/CC BY/CC BY-SA・観察日2026-12-08以前に限定。各種で観察ID降順、最大10件だけを取得した。JSONに検索URLと応答SHA256を記録している。[CER-S06、S09–S10]

| 対象 | iNaturalist taxon ID | この検索条件に合う総件数 | 今回取得した観察 | そのうち指定写真ライセンスで2枚以上 |
|---|---:|---:|---:|---:|
| セリ `Oenanthe javanica` | 359175 | 7 | 7 | 4 |
| ドクゼリ `Cicuta virosa` | 160575 | 2 | 2 | 1 |
| ノビル `Allium macrostemon` | 627160 | 41 | 10 | 4 |
| スイセン `Narcissus tazetta` | 56027 | 9 | 9 | 1 |
| フキ `Petasites japonicus` | 129038 | 250 | 10 | 1 |
| ハシリドコロ `Scopolia japonica` | 700353 | 3 | 3 | 3 |
| スベリヒユ `Portulaca oleracea` | 58991 | 55 | 10 | 4 |
| コニシキソウ `Euphorbia maculata` | 58893 | 175 | 10 | 4 |

合計61観察、95写真レコード、複数写真候補22観察。観察ライセンスはCC BY 56、CC0 5。写真ライセンスはCC BY 85、CC0 9、CC BY-SA 1。写真本体は取っていないため、これらは**利用候補の存在確認**である。[CER-S06、実取得の集計]

総件数は「日本に存在する写真全部」ではなく、上記の限定条件に合う動的な検索件数。2枚以上の割合も、最新IDから取った少数サンプルの内訳であり、母集団比率ではない。観察ごとにライセンスが異なる場合もあるため、後の画像取得では選ぶ写真1枚ずつのライセンス、帰属表示、非表示・フラグを確認する。今回の95写真レコードは全て指定コードに収まったが、画像内容や権利上の個別事情を検証したわけではない。[CER-S06、S09–S10]

### 3.2 次の確認を始められる8観察

各種について、返された順で最初の「指定ライセンスの写真2枚以上」を1件残した。**画像を見て正しそうなものだけを選んだリストではない。** 一方で、無作為標本でもない。サムネイルURLと寸法、各写真の帰属表示はJSONに保存し、画像自体は含めていない。保存したURLは`square`サムネイルの所在であり、微細な毛や葉脈の評価用画像としてそのまま使わない。次工程で観察ページ等から利用条件に合う十分な解像度の画像を確認・取得し、実際の入力寸法を記録する。元の`original_dimensions`を、取得したサムネイルの寸法と取り違えない。

| 対象 | 観察ページ | 観察日 | 写真レコード数 | 写真ID |
|---|---|---|---:|---|
| セリ | [390253719](https://www.inaturalist.org/observations/390253719) | 2026-08-11 | 2 | 714939259, 714939275 |
| ドクゼリ | [305727429](https://www.inaturalist.org/observations/305727429) | 2025-08-12 | 3 | 551269331, 551269351, 551269372 |
| ノビル | [370235576](https://www.inaturalist.org/observations/370235576) | 2026-06-05 | 2 | 676355634, 676355658 |
| スイセン | [271908148](https://www.inaturalist.org/observations/271908148) | 2025-01-30 | 3 | 489134262, 489133819, 489133803 |
| フキ | [371493667](https://www.inaturalist.org/observations/371493667) | 2016-03-31 | 2 | 678750653, 678750680 |
| ハシリドコロ | [358548473](https://www.inaturalist.org/observations/358548473) | 2026-05-05 | 3 | 654096984, 654097001, 654097024 |
| スベリヒユ | [314945690](https://www.inaturalist.org/observations/314945690) | 2025-09-19 | 2 | 568895359, 568895368 |
| コニシキソウ | [406887091](https://www.inaturalist.org/observations/406887091) | 2026-10-07 | 2 | 747631034, 747631051 |

この8観察について、同一個体・同時点・器官・非開花・混生・画像内容のフラグ確認は全て未実施。次に少数の画像を確認する対象が具体的になった、という位置づけである。

### 3.3 メタデータだけでは埋まらない点

**Research Grade は絶対的な種の正解ではない。** iNaturalistの説明では、種以下の同定合意に加え、属などの階層で十分と投票される場合もある。今回の61観察は60件がspecies、1件がスイセンのsubspeciesだった。今後も `quality_grade` だけでなく、戻されたtaxon ID、rank、community taxon、取得日を保存する。モデルの回答が公開ラベルと違っただけで、モデルが誤りと即断する設計にはしない。[CER-S07、実取得]

**同じ観察IDは、同一個体・同一時点の証明ではない。** iNaturalistは、同種の別個体写真や同一個体の別時期写真などを「単一対象」のDQAで否定しない例外として明記している。これらは追加撮影の効果を確かめる前に、写真の連続性と記録を短く確認する必要がある。確認できないセットは、通常の同一個体比較の分母へ混ぜず、未確認・混在の検証材料として残せる。[CER-S08]

**器官タグは不足する。** 今回返された各`photos`オブジェクトには、ID・権利・寸法等はあるが、Pl@ntNetのような専用`organ`列がなかった。61観察中11件には観察レベルのannotationsがあったが、今回はそれを写真ごとの器官や「非開花」の正解に変換していない。次に「葉表、葉裏、節、茎の連続、全体、花、果実、解像不足、判別不能」を写真ごとに短く付記する。[CER-S06、実取得と提案]

**新しい投稿IDは、新しい写真の保証ではない。** 例えばフキの開始候補371493667は2026-06-14投稿、観察日は2016-03-31。観察日・投稿日・モデル版を別々に保存する。公開写真が学習済みでないとは確認できていない。[CER-S06、実取得]

## 4. すぐ着手する順序と、今回やっていないこと

### 4.1 まず8観察の画像セットを少量確認する

次の実装AIは、上表の8観察のメタデータを再取得し、選ぶ写真の利用条件と内容の状態を確認する。その後、同じ株のつながり、必要な観察が写るか、異なる個体・季節が混ざらないかを短く記録する。これは**評価材料を整える作業**であり、利用者に専門家の承認待ちを必須にする画面ではない。材料が不明瞭でも、一般の図鑑を読む機能を閉じる理由にはしない。

1. 観察ID・写真ID・出典ラベル・権利・撮影者ID・取得日を固定する。
2. 同じ個体として扱えるか、写真ごとの観察範囲を記録する。断定できなければunknownのまま保持する。
3. 最初の1枚を、画像の正解・モデル結果を見ない規則で固定する。表示順を使うなら「実際の撮影順とは未確認」と残す。
4. 同一観察の全写真を同じ開発/評価区分へ入れる。同じ撮影者・同じ個体・近接した連写が区分をまたがないよう可能な範囲でまとめる。
5. 画像を取得した時点で画像ハッシュを保存し、同一画像や切り抜き等の重複を確認する。公開元を変えただけで別の独立画像と数えない。

不明な種ラベルは「種の正誤を採点できない」とする。未知対象や混在を適切な案内へ回せるかの評価には残せる。正解を評価対象モデル自身に作らせない。公共ラベル、複数の公開同定、出典形態との整合などの由来を記録し、すべての記録に新たな専門家承認を必須とはしない。

### 4.2 同じ開始写真から3条件を比べる

| 条件 | 入力 | 比較できること | 留意点 |
|---|---|---|---|
| A: 1枚 | 固定した最初の写真 | 基準の候補・階層・保留 | 最初の写真を成功しやすいものへ後から交換しない |
| B: 固定した追加1枚 | Aと同じ写真＋事前規則の別写真 | 単に写真が増える効果 | 正解ラベルを使って有利な器官を選ばない |
| C: 質問に対応する追加1枚 | Aの結果から求めた観察が、既存写真にあれば追加 | 追加写真の選び方の効果 | 求めた観察がない場合も unavailable として残す |

Cは既存の出典付き観察カードを使い、**最初のモデル出力と既に見えた観察**から質問を選ぶ。正解の種を見てから、判別しやすい写真を選ぶ方法は使わない。対応する写真がない場合、別の株や後日の花で穴埋めしない。単なる追加枚数の効果と、質問の有効性を分ける。

8観察が全て使用可能で、各条件につき1プロバイダーへのリクエストが1回なら、最初の出力を共有して最大24リクエストという小規模案にできる。ただしappが複数プロバイダーを呼ぶ場合は、それぞれを別に見積もる。同一の入力・モデル・設定は再実行せず保存結果を使う。これは実行予算の組み方で、今回の実行数は0。

公開の既存写真で測れるのは「この写真を追加できた場合の出力変化」。**ユーザーが質問どおり撮れた率や所要時間は測れない。** そこは次段階の少数の新規撮影で、再撮影回数、撮れなかった理由、キャンセル、実際の所要時間を記録する。

### 4.3 入出力を曖昧にしない具体例

次は実在するメタデータから作る入力候補であり、認識試験の結果ではない。

```json
{
  "source_observation_id": 305727429,
  "source_taxon": "Cicuta virosa",
  "reference_label_provenance": "iNaturalist community record; independently unchecked",
  "photo_ids": [551269331, 551269351, 551269372],
  "same_individual": null,
  "photo_organs": null,
  "first_input": null,
  "requested_additional_view": null,
  "provider_result": null,
  "before_after_transition": null
}
```

3枚あるという理由だけで、同一個体の葉・茎・全体がそろうとはしない。画像確認後に対象が適合すれば、たとえば「同じ株の葉の付き方が分かる写真」を選べるかを記録する。求めた部位がなく、花もまだない場合は、追加撮影を繰り返す設計にせず、残る観察の不足を記録する。味見・においの確認のための損傷・掘り取りは質問にしない。

実行結果は別資料 `2026-12-08-evaluation-measures.md/.json` の指標に合わせ、種の正誤、属/科までの回答、保留、品質不足、通信失敗を分ける。追加前後の **誤り→正解、保留→正解、正解→誤り、保留→誤り、誤り→保留、保留→保留** を含めて記録し、改善した例だけを抜き出さない。技術的失敗は植物が不明なケースと分離する。

有毒な元ラベルの写真が別種の食情報へ誤って結び付いた件数と、正常な食知識へ到達できた範囲、保留、追加負担を同時に見る。食文化記事を利用者が自分で開いたことと、撮影物をその食材と結び付ける案内は区別する。種が合っていても、若葉の調理を種子や成熟葉へ誤接続していないかは別軸である。

## 5. この材料で残る評価の穴

- **非開花期・若芽**: 撮影月やleafタグだけで確定しない。写真に花が写らないケースと、その個体が非開花であると確認したケースを分ける。
- **混生・切れた断片・加工済み**: 同じ観察の正常な複写比較とは別の対象群にする。混在を検出・確認する応答は評価できるが、1種の正解ラベルへ押し込まない。
- **未知対象**: 対象8種以外、図鑑未収録の植物、植物でない画像を別に用意する。Research Gradeの植物検索から非植物の母集団は得られない。今回その画像は集めていない。
- **学習混入**: 元のPl@ntNet-300Kのラベルは市民観察の加重投票等に由来する。現行Pl@ntNet APIやClaudeの学習との非重複は、この公開データやiNaturalistメタデータから確定できない。開発・回帰用と表示し、新規撮影の別集団も育てる。[CER-S04]
- **モデル版**: 日時、要求モデル名、プロバイダーが返す版またはunknown、app commit、プロンプト・設定・データmanifestのハッシュを保存する。版が不明なサービスを同一固定モデルとして扱わない。
- **小さな分母**: 8観察は取り込みと比較手順の開始に適する規模で、毒草誤接続率の低さを証明する規模ではない。欠けた組は「未評価」であり、自動の危険除外にも全候補への危険追加にも使わない。

## 6. 再現手順

1. JSONの`plantnet300k_v2.files_downloaded`にある2つのCSVだけを取得し、公開MD5および記録したSHA256と照合する。画像ZIPはこの集計に不要。
2. 標準CSVパーサーで種と画像を読む。観察IDごとの件数、器官、ライセンス、splitを集計し、JSONの`target_name_checks`に列挙した名前と属を照合する。
3. 同名JSONにあるiNaturalistの`queries[].url`を、読み取り専用のメタデータ要求として再実行する。動的データなので件数が変われば、取得日と応答ハッシュを別のスナップショットとして保存する。
4. 収載や件数の再現と、画像の内容確認やモデル性能評価を別工程にする。別名の新しい対応を見つけても、自動で全食知識を結合せず、採用する分類体系を記録する。

最小集計は次のように再現できる。全件が一意かどうかの判定であり、原サービスの観察構造を推定するコードではない。

```python
import csv
from collections import Counter

with open("species_metadata.csv", encoding="utf-8-sig", newline="") as f:
    species = list(csv.DictReader(f))
with open("plantnet300K_metadata.csv", encoding="utf-8-sig", newline="") as f:
    photos = list(csv.DictReader(f))
counts = Counter(row["PN_observation_id"] for row in photos)
print(len(species), len(photos), len(counts))
print(sum(n >= 2 for n in counts.values()))
# 今回: 1000, 306087, 306087 / 0
```

生の27.7 MBメタデータや画像をリポジトリへ入れる必要はない。集計、照合語、取得URL、バージョン、チェックサム、開始候補のIDで次の作業に引き継げる。

## 7. 一次資料台帳

新しい比較規則の有効性や食品安全性を証明した資料一覧ではなく、今回のデータ入手・名称照合・評価範囲を裏付ける台帳である。各資料から採用した範囲だけを記載する。

| ID | 一次資料 | 今回読んだ範囲 |
|---|---|---|
| CER-S01 | [Pl@ntNet-300K-v2 image dataset, Version 2.0](https://zenodo.org/records/10419064) — Pl@ntNet dataset authors / Zenodo | Description、Metadata Files、Files、Rights。画像ZIPは取得していない。 |
| CER-S02 | [species_metadata.csv](https://zenodo.org/records/10419064/files/species_metadata.csv?download=1) — Pl@ntNet dataset authors / Zenodo | 全1,000行をCSVとして取得・照合。 |
| CER-S03 | [plantnet300K_metadata.csv](https://zenodo.org/records/10419064/files/plantnet300K_metadata.csv?download=1) — Pl@ntNet dataset authors / Zenodo | 全306,087行のメタデータのみを取得・集計。 |
| CER-S04 | [Pl@ntNet-300K: a plant image dataset with high label ambiguity and a long-tailed distribution](https://datasets-benchmarks-proceedings.neurips.cc/paper/2021/file/7e7757b1e12abcb736ab9a754ffb617a-Paper-round2.pdf) — Garcin et al., NeurIPS Datasets and Benchmarks | Section 3.1–3.4、7。元版の属抽出、加重投票ラベル、画像に識別情報がない場合を確認。v2の実測行数に旧版の数値を混ぜない。 |
| CER-S05 | [PlantNet-300K official README](https://github.com/plantnet/PlantNet-300K/blob/main/README.md?plain=1) — Pl@ntNet | Dataset節・画像ごとのライセンスの注意。 |
| CER-S06 | [iNaturalist public v1 taxa, places and observations metadata](https://api.inaturalist.org/v1/docs/) — iNaturalist / observation contributors | 公開JSONを実取得。taxaの完全一致ID、Japanのplace_id、8種の観察検索。実行したURL・応答SHA256はqueriesに記録。写真本体は取得しない。 |
| CER-S07 | [What is the Data Quality Assessment and how do observations qualify to become Research Grade?](https://help.inaturalist.org/en/support/solutions/articles/151000169936-what-is-the-data-quality-assessment-and-how-do-observations-qualify-to-become-research-grade-) — iNaturalist | Research Gradeの合意条件、属等でも成立し得る例外。 |
| CER-S08 | [What do I do if the observation has multiple photos depicting different species?](https://help.inaturalist.org/en/support/solutions/articles/151000171680-what-do-i-do-if-the-observation-has-multiple-photos-depicting-different-species-) — iNaturalist | 単一対象DQAを否定しない例外として、同種の別個体や同一個体の別時期等を記載する箇所。 |
| CER-S09 | [What are licenses? How can I update the licenses on my content?](https://help.inaturalist.org/en/support/solutions/articles/151000175695) — iNaturalist | 観察データ・画像・音声が別々にライセンスされる点。 |
| CER-S10 | [How to use iNaturalist Search URLs](https://help.inaturalist.org/en/support/solutions/articles/151000170738) — iNaturalist | 複数photo_licenseおよびlicenseフィルタ。 |
| CER-S11 | [Allium ochotense Prokh.](https://powo.science.kew.org/taxon/528513-1) — Royal Botanic Gardens, Kew / POWO | 採用名とAllium victorialis var. platyphyllum等の異名欄。A. victorialis種全体を同一と決める用途ではない。 |
| CER-S12 | [Hosta sieboldiana var. sieboldiana](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A77170849-1) — Royal Botanic Gardens, Kew / POWO | Hosta montana、Funkia sieboldiana var. bracteataを含む異名欄。全76異名の総当たりではない。 |
| CER-S13 | [Veratrum album subsp. oxysepalum (Turcz.) Hultén](https://powo.science.kew.org/taxon/262863-2) — Royal Botanic Gardens, Kew / POWO | Veratrum oxysepalumの異名とされる箇所。 |
| CER-S14 | [Anemonastrum flaccidum (Fr.Schmidt) Mosyakin](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A60476962-2) — Royal Botanic Gardens, Kew / POWO | Anemone flaccida、Anemonoides flaccida、Anemonidium flaccidum、Arsenjevia flaccidaの異名欄。 |
| CER-S15 | [コニシキソウ](https://www.nies.go.jp/biodiversity/invasive/DB/detail/80180.html) — 国立環境研究所 侵入生物DB | Chamaesyce maculata、Euphorbia supinaの名称欄。Euphorbia maculataは既存調査および今回iNaturalistの現行名として別に照合。 |
