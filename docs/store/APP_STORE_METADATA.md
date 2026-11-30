# App Store Connect 入力原稿

> 下書きです（2026-11-30）。入力前に、提出するビルドの実際の挙動と照合してください。
> 文字数の上限: 名前・サブタイトル各30文字、プロモーション用テキスト170文字、概要4000文字、キーワード100バイト、審査メモ4000バイト。

## 基本情報

| 項目 | 内容 |
|---|---|
| 名前 | 薬育ポケット |
| サブタイトル | 植物の観察と見分けを学ぶノート |
| プライマリカテゴリ | 辞書/辞典/その他（Reference） |
| セカンダリカテゴリ | 教育（Education） |
| 価格 | 無料 |
| コピーライト | 2026 薬育ポケット運営者 |
| プライバシーポリシーURL | https://yaku-iku-pocket.vercel.app/privacy |
| サポートURL | https://yaku-iku-pocket.vercel.app/support |
| 対応端末 | iPhoneのみ（`supportsTablet: false`） |
| Bundle ID | com.ueki.yakuiku-pocket |
| 主言語 | 日本語 |

## プロモーション用テキスト

季節の植物を観察して、候補を見比べる。似た有毒植物の情報も一緒に確認しながら、自分だけのフィールドノートを育てましょう。

## 概要

薬育ポケットは、植物の観察と見分けの学習を手伝うフィールドノートです。

散歩で見かけた草花を撮影して、特徴をひとつずつ確かめる。図鑑と読みもので季節を知る。観察した記録が、自分だけのノートになります。

■ できること
・今日：季節の植物と学びのカード
・読む：植物、料理や暮らしの文化、観察のコツの読みもの。植物ニュースの見出し
・カメラ：葉・花・全体を最大5枚撮影して観察
・図鑑：野草・ハーブ・スパイス150項目を、季節や注意区分で探す
・記録：観察記録、カレンダー、メモ、データの書き出しと削除

■ AI候補（任意）
同意した場合のみ、撮影した写真を Anthropic 社のAI「Claude」に送り、植物の候補を表示します。結果は候補であり、正しいとは限りません。特徴を見比べて、決められないときは未特定のまま記録できます。
AI候補をオフにしている間は、写真を外部へ送信せず、植物の候補は表示しません。写真は未特定の観察として保存できます。

■ 安全のために
このアプリは、植物を口にしてよいか、触れてよいかを判定する道具ではありません。医療の判断にも使えません。野生の植物を、アプリの情報だけで採取・摂取しないでください。見間違えやすい有毒植物がある場合は、注意情報を表示します。

## キーワード

植物,野草,観察,図鑑,見分け方,自然,ハーブ,散歩

## 年齢制限指定の回答案

| 質問の区分 | 回答案 | 理由 |
|---|---|---|
| ペアレンタルコントロール／年齢確認 | なし | 機能がない |
| 無制限のWebアクセス | なし | 外部リンクは端末のブラウザで開く。アプリ内ブラウザはない |
| ユーザー生成コンテンツの配信 | なし | 記録は端末内のみ。共有は端末の共有機能 |
| メッセージ・チャット | なし | 機能がない |
| 広告 | なし | 広告がない |
| 暴力、恐怖、性的表現、粗野な言葉、ギャンブル、コンテスト | なし | 該当表現がない |
| アルコール・タバコ・薬物の言及 | まれ（要確認） | 図鑑の説明に果実酒、ジンや白ワインの香り付けの記述がある |
| 医療・治療情報 | なし（要確認） | 効能や治療の記述は掲載しない。中毒の注意喚起は安全情報 |
| 健康・ウェルネスのトピック | なし（要確認） | 「養生」の称号や生薬の歴史の表示を、Appleの定義と照らして判断する |

算出される年齢区分は App Store Connect の画面で確認してください。

## App プライバシー（栄養ラベル）の回答案

| 項目 | 回答案 |
|---|---|
| データ収集 | あり |
| データの種類 | ユーザコンテンツ ＞ 写真またはビデオ |
| 用途 | アプリの機能 |
| ユーザーに紐付け | いいえ |
| トラッキング | いいえ |

根拠: AI候補に同意した場合のみ写真を中継サーバー経由で Anthropic に送ります。中継サーバーは保存しませんが、Anthropic は原則30日以内の保持があるため「収集」として申告します。アカウント、広告、解析ツール、位置情報、端末IDはありません。
接続元IPアドレスは回数制限のために1時間で変わるハッシュ値として最大1時間保持し、ホスティング事業者の接続記録にも残ります。Appleの定義で申告対象になるかは、提出前に確認してください。

## 輸出コンプライアンス

`ITSAppUsesNonExemptEncryption: false`（HTTPSのみ）。

## 審査メモ（Reviewer Notes）

```text
- No account or login is required.
- Camera permission is used only to photograph plants. Photos are not sent anywhere unless AI candidates are enabled.
- AI candidates are opt-in: tab "記録" (rightmost) > "AI画像解析への同意" switch > the disclosure sheet > "同意してオンにする".
- When enabled, plant photos (up to 5) and the selected plant part are sent through our server to Anthropic (Claude). Names, notes, location and history are not sent. Our server stores no photos.
- Without consent nothing is sent and no plant candidate is shown. The camera tab then offers to review the disclosure, or to save the photo as an unidentified observation.
- Results are candidates, not a definitive identification. The app is not for deciding whether a plant is safe to eat or touch, and gives no medical advice.
- Dangerous look-alike plants are shown separately with sources where available.
- If the AI service fails or hits its limit, the app shows an error. It never substitutes a random real result.
- Location is not collected.
```

## スクリーンショット

縦向き 1320×2868（または 1290×2796）で5〜7枚。TestFlight などの実際の iOS ビルドから撮影します。

| # | 画面 | 添える言葉 |
|---|---|---|
| 1 | 今日 | 毎日の植物観察をフィールドノートに |
| 2 | カメラ（撮影後の写真確認） | 葉・花・全体を撮って確かめる |
| 3 | 候補の見比べ（AIオン） | AIをうのみにせず、候補を見比べる |
| 4 | 植物詳細の類似種注意 | 似ている有毒植物も一緒に確認 |
| 5 | 図鑑 | 150項目の図鑑で観察しながら学ぶ |
| 6 | 読む | 季節の読みものと植物ニュース |
| 7 | 記録 | 自分だけの観察記録を育てる |

「正確に判定」「食べられる」「薬効が分かる」と読める言葉は使いません。
