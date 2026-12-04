> **Global Plant Brain note (2026-10-06):** 現行のGREEN/YELLOW/REDと危険類似種ルールはProduct Projectionとして維持します。Intrinsic toxicity / exposure / interaction / special population / poisoning incident / product quality / pharmacovigilanceを分離する長期Safety Graphは [global-plant-brain/03_MEDICINAL_EVIDENCE_AND_SAFETY.md](./global-plant-brain/03_MEDICINAL_EVIDENCE_AND_SAFETY.md) を参照してください。

# 安全ポリシー（SAFETY_POLICY）

> 対象: 薬育ポケット / 統合仕様書 §9.2D, §10.4, §21 準拠。PR6で確立。

## 原則
本アプリは **「食べられるか判定する道具」ではない**。植物を観察し、危険や類似種を学ぶための参考情報を提供する。安全性は「食用可否の断定」ではなく「危険回避の知識」として提供する。

## 実装済みルール（PR6）
1. **候補の表示**。写真から提案された名前を図鑑または Catalogue of Life に照合する。画像判定が分かれる場合は、根拠が共通する属や科まで表示する。照合できる候補がなければ、撮影案内つきで判定を保留する。分類資料の通信障害は別の状態で表示する（`server/plantIdentification.ts`）。
2. **判定不能を正式状態化**：`IdentificationState`（`src/types/observation.ts`）。UIは断定しない。
3. **デモ（モック）と本番の完全分離**：`IS_DEMO_MODE`（`src/utils/appMode.ts`）。デモ結果は閲覧のみで、**XP・観察履歴・図鑑に一切反映しない**（`app/(tabs)/scan.tsx`, `ScanResultModal`）。
4. **危険類似種の警告**：LLMではなくデータ（`src/data/safety.ts`）を真実源に、`getSafetyWarnings()` が危険な類似種を返し、`SafetyBanner` が結果画面・詳細画面に色以外（アイコン+見出し+本文）で表示。
5. **禁止表現の撤去**：`食用可 / 食用可能 / 食用植物 / 安全な収穫 / AI認識精度` はUI・データ・共有文・クエストから0件（CIで回帰検査）。
6. **薬効の非断定**：効能は「伝統的な用途・言い伝え」として表示し、医療目的利用の否定注記を付す。
7. **観察記録の扱い**。保存した候補は利用者が選んだ参考記録として扱う。図鑑外・属・科の候補を残す場合は、未同定の写真に候補名のメモを添える。メモに「未確認」と明記して、図鑑の登録やXPの対象外とする。
8. **入手経路と専門家確認の区別**：購入品や栽培品の選択は利用者の申告として保存する。栽培・購入品向けの用途（Gate 2）は、対象の個体を専門家が確認し、図鑑の注意区分と用途ごとの入手経路の条件を満たした場合に限る。現行版に専門家確認の登録機能はなく、既存の観察記録も同じ条件で扱う。

## LLMの役割制限（実AI導入時 / §9.2F）
LLMは「検索済み情報の説明」に限定。禁止: 根拠のない薬効生成／存在しない特徴の追加／候補外の種の断定／安全性の独自判定／食用推奨。安全判定は必ずルールエンジン（公的情報: 厚労省・消費者庁）を優先。

## 危険類似種データ（PR6時点・editorialレベル）
- ノビル(p007) ⇔ スイセン / スズラン（有毒）
- セリ(p008) ⇔ ドクゼリ（猛毒）
- ヨモギ(p002)の若葉と有毒なトリカブト(p024)は見間違うおそれがある。[東京都の有毒植物資料](https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/00.html)
- 有毒なトリカブトをニリンソウやモミジガサと取り違えた事故が報告されている。[厚生労働省のトリカブト資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082112.html)

情報を追加する際は、出典を記録し、専門家によるレビューを経た項目だけを `reviewStatus: expert` とする。

## 審査（App Store）向け
- Reviewer Notes に「現状はデモ（体験）モードで、実際の識別・収集は今後のアップデートで有効化する」旨を記載。
- デモ結果が記録されないことは仕様であり、機能が壊れているのではない。
