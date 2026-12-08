# 写真と同定履歴を追える取り込み例

確認日: 2026-12-08。**2画像・2観察・資料上の分類1種**。画像識別APIへの送信は0回、固定した正答率評価への採用は0観察。

画像の権利、観察への所属、既存の同定履歴を同時に追う例である。新しい専門家依頼は行っていない。どちらも台湾の観察として公開された写真であり、日本の初心者の利用場面を代表する評価セットではない。

## 著作者と再利用条件

| 保管画像 | 著作者と原画像 | ライセンス・変更 |
|---|---|---|
| [trace-001.jpg](trace-001.jpg) | [chiuluan](https://www.inaturalist.org/people/chiuluan) — [Oenanthe javanica iNat-71346052-1.jpg](https://commons.wikimedia.org/wiki/File:Oenanthe_javanica_iNat-71346052-1.jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。画素の変更なし、保管名のみ変更。 |
| [trace-002.jpg](trace-002.jpg) | [Yung-Lun Lin](https://www.inaturalist.org/people/yunglunlin) — [Oenanthe javanica iNat-153293280-4.jpg](https://commons.wikimedia.org/wiki/File:Oenanthe_javanica_iNat-153293280-4.jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。画素の変更なし、保管名のみ変更。 |

画像を別の場所で再配布・表示するときも著作者・原本・ライセンス・変更表示を引き継ぐ。リポジトリの他のコードのライセンスをこの写真へ上書きしない。Commonsの利用許諾確認は植物同定の認証ではない。

## どこまで確かめたか

1. CommonsのファイルページとAPIで写真ごとのCC BY 4.0・著作者・版・元画像のSHA-1を確認した。
2. 画像を取得し、SHA-1の一致とSHA-256、寸法、バイト数を記録した。2枚合計は **1,849,096 bytes**。
3. iNaturalistの観察APIで、対象photo IDがその観察のphotos配列に実在することを確認した。分類群の代表画像を流用していない。
4. 資料上はいずれも `Oenanthe javanica`、階級`species`、taxon ID `359175`。観察とcommunity taxonが一致し、現在有効な同定履歴はそれぞれ2件（投稿者1件＋別利用者1件）。履歴IDと日付を保存した。
5. 2番目には投稿者の同定に `vision: true` がある。1番目の `false` も含め原値を保持し、AI提案の影響や同定者間の独立性がないとは断定しない。
6. 取得画素を表示して確認した。白い小花の集まりと緑の葉・茎が見えるが、株全体や根は写っていない。周囲の葉を同じ個体の特徴として自動合成しない。この確認は再同定ではない。

公開メタデータから必要な項目だけを [manifest.json](manifest.json) に保存した。元のAPI本文のSHA-256と取得時刻は照合履歴であり、本文が将来変わらない保証ではない。正確な位置情報や同定者のプロフィール一式は複製していない。

## 評価へ進める判断

[iNaturalistの説明](https://help.inaturalist.org/en/support/solutions/articles/151000169936-what-is-the-data-quality-assessment-and-how-do-observations-qualify-to-become-research-grade-)によれば、Research Gradeは種未満の解像度だけでなく、属等でも成立し、後から変わり得る。ラベルを採用するときは現行階級と履歴を読み、評価日の版を固定する。

この2件は既存の観察履歴を持つB区分の**開発・取り込み確認用候補**である。必要な照合が済めば個人でも利用できるが、独立した専門家の確定標本と同じ群に混ぜない。学習データとの重複は不明であり、外部の未見画像の成績としては扱わない。公開画像は新規撮影画像と別の成績を出す。

実評価へ入れる際は、分類概念のアプリ側対応、モデルへ送る画素とラベル漏洩の確認、観察単位の分割、対象地域・成長段階の偏りを検査する。`prediction` と `correctness` は未実行のため `null`。写真の許諾を得たこと、ラベルの由来を追えたこと、正しく識別できたことを別々に記録する。

過去の [CC0画像2枚](../pr64-pr65-v3/photo-probe/README.md) は別の取得例であり、この2枚と同じものではない。4枚取得済みを4件の正解評価済みとは数えない。

mainの [公開写真素材監査](../2026-12-08-photo-sample-audit.md) の8観察・19枚とも、この2観察のID・photo ID・記載画像hashは重ならない。その19枚は別調査での取得・閲覧記録で、ここに同梱していない。今回2枚の個別CC BY 4.0確認を、ライセンス版が未確定な別の写真へ伝播しない。いずれも実API精度を測定済みという意味ではない。
