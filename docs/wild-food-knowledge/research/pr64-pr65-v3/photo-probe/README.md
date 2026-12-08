# 原画像の取り込み確認用素材

2枚とも画像単位のCC0 1.0宣言を確認し、原画像bytesを変更せず、中立なファイル名で収録した。精度評価の正解画像への採用は0件。撮影者の植物名と、今回の画素確認・同定根拠を区別する。利用条件は個別ページと `download-audit.json` に記録する。

| ファイル | 作者 | 原ページ | 利用条件 | 今回確認した問題 |
|---|---|---|---|---|
| media-probe-001.jpg | Daderot | [Commonsの個別ファイル](https://commons.wikimedia.org/wiki/File:Allium_tuberosum_-_Copenhagen_Botanical_Garden_-_DSC07676.JPG) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | 学名の名札が画像内に写る。個体台帳との対応は未取得 |
| media-probe-002.jpg | Nefronus | [Commonsの個別ファイル](https://commons.wikimedia.org/wiki/File:Colchicum_autumnale_(fruit).jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | EXIF Orientation=6。対象株の境界と独立同定は未確定 |

合計8,205,129 bytes。SHA-256、配布元SHA-1との一致、取得日時、表示寸法、名札の写り込み、採用しない理由は台帳に保存した。許諾宣言の確認は、第三者が所有権を独立に鑑定したことではない。

既存のclient/serverの画像入力経路と同等かを試す素材として使える。原画像はserverの直接入力上限を超えるが、製品にはclient縮小経路がある。今回の製品経路実行・画像識別API送信は0。現行serverにはEXIFに基づく回転処理が既にある。
