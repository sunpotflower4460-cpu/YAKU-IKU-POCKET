> **Global Plant Brain note (2026-10-06):** 現行のGREEN/YELLOW/REDと危険類似種ルールはProduct Projectionとして維持します。Intrinsic toxicity / exposure / interaction / special population / poisoning incident / product quality / pharmacovigilanceを分離する長期Safety Graphは [global-plant-brain/03_MEDICINAL_EVIDENCE_AND_SAFETY.md](./global-plant-brain/03_MEDICINAL_EVIDENCE_AND_SAFETY.md) を参照してください。

# 安全ポリシー（SAFETY_POLICY）

> 対象: 薬育ポケット / 統合仕様書 §9.2D, §10.4, §21 準拠。PR6で確立。

## 原則
本アプリは **「食べられるか判定する道具」ではない**。植物を観察し、危険や類似種を学ぶための参考情報を提供する。安全性は「食用可否の断定」ではなく「危険回避の知識」として提供する。

## 実装済みルール（PR6）
1. **本番でランダム植物を返さない**：実AIが特定不能/低信頼/DB外/失敗のときは `unidentified` / `error` を返し、ランダムな代替を出さない（`server/identify.ts`, `src/utils/identifyClient.ts`, `src/utils/aiRecognition.ts`）。
2. **判定不能を正式状態化**：`IdentificationState`（`src/types/observation.ts`）。UIは断定しない。
3. **サンプル結果を出さない**：AI候補への同意がない間は何も送信せず、植物名を一切表示しない（`scanPlant()` は `ai_off` を返す）。利用者は同意内容を確認するか、写真を未特定として保存する（`app/(tabs)/scan.tsx`）。
4. **危険類似種の警告**：LLMではなくデータ（`src/data/safety.ts`）を真実源に、`getSafetyWarnings()` が危険な類似種を返し、`SafetyBanner` が結果画面・詳細画面に色以外（アイコン+見出し+本文）で表示。
5. **禁止表現の撤去**：`食用可 / 食用可能 / 食用植物 / 安全な収穫 / AI認識精度` はUI・データ・共有文・クエストから0件（CIで回帰検査）。
6. **薬効の非掲載**：図鑑の用途タグは `src/data/plantUseTags.ts` の「暮らし・文化」の分類だけを使い、体への働きを書かない。「出典未確認」と表示し、`src/data/__tests__/plantCopy.test.ts` で回帰検査する。
7. **候補と同定の区別**：観察ノートに保存した候補は利用者が選んだ参考記録として扱う。種を選べないときは結果画面から未特定で写真を保存でき、その記録には植物名やXPを付けない。
8. **入手経路と専門家確認の区別**：購入品や栽培品の選択は利用者の申告として保存する。栽培・購入品向けの用途（Gate 2）は、対象の個体を専門家が確認し、図鑑の注意区分と用途ごとの入手経路の条件を満たした場合に限る。現行版に専門家確認の登録機能はなく、既存の観察記録も同じ条件で扱う。

## LLMの役割制限（実AI導入時 / §9.2F）
LLMは「検索済み情報の説明」に限定。禁止: 根拠のない薬効生成／存在しない特徴の追加／候補外の種の断定／安全性の独自判定／食用推奨。安全判定は必ずルールエンジン（公的情報: 厚労省・消費者庁）を優先。

## 危険類似種データ（2026-11-30更新）

`src/data/safety.ts` が正本。`sourceUrl` がある組み合わせは厚生労働省または東京都保健医療局のページで確認した（植物の専門家のレビューは未実施）。公的資料で確認できない組み合わせは注意喚起として残し、本文にその旨を書いて事故や死亡例を主張しない。

## 当初の危険類似種（PR6時点）
- ノビル(p007) ⇔ スイセン（有毒）。スズランとの組み合わせは公的資料で未確認
- セリ(p008) ⇔ ドクゼリ（猛毒）
- ヨモギ(p002)の若葉と有毒なトリカブト(p024)は見間違うおそれがある。[東京都の有毒植物資料](https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/00.html)
- 有毒なトリカブトをニリンソウやモミジガサと取り違えた事故が報告されている。[厚生労働省のトリカブト資料](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082112.html)

情報を追加する際は、出典を記録し、専門家によるレビューを経た項目だけを `reviewStatus: expert` とする。

## 審査（App Store）向け
- Reviewer Notes の原稿は [APP_STORE_METADATA.md](./store/APP_STORE_METADATA.md) を使う。
- 同意前に候補が出ないことは仕様であり、機能が壊れているのではない。
