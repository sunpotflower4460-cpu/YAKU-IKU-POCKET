# 実装AIの一本の入口をつくるための追加監査

調査日: 2026-12-08（日本時間）
対象コミット: `73378cd2b7fd56ace9f5960868c238d71213ada0`
方法: 既存設計・コード・テストの静的読取り。**画面を動かしておらず、テストも実行していない。アプリの機能実装や識別精度の測定を行った報告ではない。** この監査は読み取りのみで実施し、成果を設計資料として収録した。

## 1. 最初に着手するもの

**既存ブックの入口を使い、少数の材料・料理について「出典付きの食文化と味を、観察やAI同意なしで読む」縦の実装から始める。** 先に全51行を移す必要はない。候補からの読書はその次の単位とし、既存の保存処理とは分けて接続する。

一本の入口は `AI_IMPLEMENTATION_PROMPT.md → IMPLEMENTATION_HANDOFF.md → 選んだ作業に必要な章・コード・調査レコード` とするのがよい。README と各設計章が持つ定義を統合ガイドへ再定義せず、統合ガイドは現状・優先作業・依存・完了証拠・局所保留を案内する。全研究ファイルの通読を最初の作業の前提にしない。

過去の包括的コード監査の基準は `b63d3eb...`。今回の `73378cd...` はブックと候補・観察経路を中心に再確認した基準であり、古い監査の全対象を再検証したという意味にしない。設計を追記したことと、実行時へ実装されたことを分けて記載する。

## 2. いま存在する経路と、追加時に注意する境界

| 経路 | 静的に確認できた現在の挙動 | 設計に残す判断 |
|---|---|---|
| ブック → 植物索引 | `/book/plants` は未発見でも検索・閲覧でき、図鑑外の `FIELD_READINGS` も含む | 既存入口を再利用する。収集図鑑の未発見ヒントを一括撤去する必要はない |
| 本文・材料の検索 | `searchFieldReadings` は本文、材料、参照資料名等の文字検索 | 食味フィルターは、同じ材料・料理に結びつく公開主張を照合する別の契約 |
| 候補モーダル → 読書 | 既存カタログ候補は観察メモを表示。図鑑外候補は学名文字列一致で記事へ進む場合がある | 既存カタログ候補に保存前の「読む」を追加。外部分類群の食主張は文字一致だけで確定しない |
| 植物詳細 | `id` のみで開き、用途ゲートと入手経路は `latestScan`、写真も過去の観察から選ぶ | 一般知識と今回の未保存候補と過去の観察を区別する |
| 観察を保存 | 最初の使用可能な写真1枚を保存。カタログ候補は発見/XPに作用。撮影下書きを消して遷移 | 読むボタンで保存処理を呼ばない。全写真が保存済みとも表示しない |
| 図鑑外候補を保存 | `UnidentifiedObservation.note` に未確認の分類名を文章として残す | 構造化された taxon/rank/material/review の保存が済んでいるとみなさない |
| 読む → 戻る | ブック/記事は back とフォールバックを持つ。カメラは写真や候補を画面内 state に持つ | 変更後に実画面で往復を確認する。現在の読取りだけで下書きやスクロール復元を保証しない |

コード根拠: HA-C01〜HA-C12、HA-C19。詳しい識別子とコミット固定の参照先は末尾と JSON に記録。

## 3. 名前・材料・観察・同意を混ぜない

- **名前の候補**: `ほとけのざ` には p023 と p068 の両方が返る。どちらか一方の食材へ自動決定しない。ひらがな化や学名の正規化は検索補助であり、食の主張の適用範囲を保証しない。
- **材料の候補**: ブックで「若葉」「胞子茎」を選ぶのは読む範囲の指定である。写真にその部位が写り、その状態と確認されたという意味にしない。
- **今回の観察**: 新しいカメラ候補を開いたとき、同じ植物の過去の `latestScan.sourceOrigin`、確認状態、写真を今回の事実として表示しない。保存済み観察を表示するときは対象の observation ID を明示する。
- **AIへの送信同意**: 現在は `AI_CONSENT_VERSION = 2`。一般ブックを読む操作や材料の絞込みから `setAiConsentGiven` を呼ばない。画像送信を伴わない静的食知識の追加だけで、送信同意の更新を要求しない。
- **通常の読書保存**: しおり・読書位置の保存は継続できる。一般記事を読むだけで、観察記録・発見・XP・食材の確認状態を作らない。植物詳細には既存の安全カード閲覧記録があるため、「すべての読書でストアを一切更新しない」といった過剰な全体禁止にはしない。

根拠: HA-C02、HA-C07〜HA-C12、HA-C19〜HA-C21、HA-C23、HA-C26〜HA-C28。

## 4. 残る旧方針と移行箇所

設計01〜06は、食知識の公開と個体の利用判断を分け、実装AIの自律判断と主張単位の保留を繰り返し確認している。今回、相互に両立しない新設計の原則を追加で見つけたということではない。残っている主な食い違いは、**新設計と現在の実行コード・旧テスト**である。

| 現在の実装 | 新方針への移行単位 |
|---|---|
| `getPlantUses()` は GREEN だけに food card を作り、多くは準備中 | 食文化・味・毒性等の根拠付き知識を、danger 値だけで一括除外しない別表示用変換を導入 |
| `determineMaxGate()` の food は expert_verified 等を求めるが、アプリの通常保存状態は candidates / user_selected | 一般知識閲覧に gate2 を要求しない。到達のために専門家状態や score を作らない |
| `isAuthoritativeSourceUrl()` は `.go.jp/.lg.jp` のみ | 出典の役割、対象材料、読取範囲と主張の一致を検証する。大学・原著・原記録をドメインだけで排除しない |
| CI は「食用可」等を機械的に禁止 | 変更対象と同時に「写真だけから食べてよいと確定しない」「引用の範囲を越えない」等の意味を検証する。関連しない既存保護を一括削除しない |
| `fieldGuide.test.ts` は記事種別ごとに note の定型句を要求 | 新しい学習記事の責務に合うテストへ更新し、旧記事の妥当な注意は維持 |
| `MEDICINAL_NOT_FOOD` のコメントは検索要約しか確認していないと記録 | 新しい法的断定の確定資料に自動昇格しない。必要な個別主張の照合を保留する |
| KnowledgeClaim/SourceRefV2 の型と基礎 validator がある | source ID の参照切れ、材料不一致、未公開状態などの関係検証と実データ接続を追加する |

根拠: HA-C13〜HA-C18、HA-C24、HA-C25、HA-C31。この監査で新しい法令上の結論を出してはいない。

## 5. 優先作業・依存・完了証拠

### HA-W01 — 少数の食知識を既存ブックで読む縦の実装

依存: なし。

2〜3個の材料・料理を選び、出典→原子的な主張→材料/料理の接続→公開用表示→既存ブック/植物詳細をつなぐ。最初の構造例は F02 の胞子茎と栄養茎の区別、F33 の図鑑外記事など。選択対象は資料内容に応じて変更できる。

完了を示すもの:

- AI同意なし・未観察でも根拠付きの食文化/味カードと原資料の該当箇所を読める
- 同じ学名の別部位へ味や料理を転記しない
- 未解決の claim は局所保留し、公開可能な別 claim は残る
- 読書だけでは発見/XP/観察/AI同意を変更しない（読書位置・しおりは別）
- 旧 gate/ドメイン/語句テストのうち当該機能と矛盾するものを、境界が壊れる場合に落ちるテストへ変更

**実装AIの裁量**: 既存 FieldReading への追加、共通カード部品、typed sidecar、型の optional 拡張、少数レコードの格納形式、claims の projection 関数の名前を選べる。新サービスや DB は不要。

**局所保留**: 学名対応や材料範囲が未確定の claim の自動結合だけ保留。51行全部・画像API・新評価データ・専門家承認を待たない。

接続箇所: HA-C01, HA-C02, HA-C04, HA-C05, HA-C07, HA-C13, HA-C14, HA-C15, HA-C16, HA-C17, HA-C18。既存テスト: HA-C23, HA-C24, HA-C25, HA-C31。参照設計: 01, 02, 04, 05, 06。

### HA-W02 — 検索と候補からの読書を文脈付きで往復させる

依存: HA-W01。

既存索引と通常検索を活かし、名称候補、材料を指定した味検索、カメラ候補の保存前読書、ブックへの復帰を実装する。selectedCandidateId と draft/observation の識別子、一般 knowledge context を取り違えない。

完了を示すもの:

- ほとけのざは複数候補を示し、自動的に一方の料理へ決めない
- 低苦味等のフィルターは同一 material/preparation の公開 claim に基づく。通常全文検索のヒットと区別される
- 候補を切り替えて開いた記事は最新選択の対象を示すが同定確定とは表示しない
- 同じ植物の古い記録を事前に作っても、今回の未保存写真にその記録の入手経路を当てない
- 読む→戻るで写真下書き/選択候補/必要な注意が残り、保存・画像再送を勝手に行わない
- 図鑑外候補/属科止まり/ゼロ件には材料や食可否を仮に埋めない

**実装AIの裁量**: ルート引数、短命の context store、draft token の方式を選べる。画像データ自体を URL に載せない。戻る方式はナビゲーション実測で選ぶ。

**局所保留**: 外部分類群と特定食材の確実な対応がない場合は一般検索/資料閲覧に留め、その結合だけ未解決にする。

接続箇所: HA-C01, HA-C02, HA-C03, HA-C04, HA-C07, HA-C08, HA-C09, HA-C19。既存テスト: HA-C23, HA-C24, HA-C26, HA-C27。参照設計: 01, 03, 04, 07。

### HA-W03 — 観察に文脈を残す場合だけ保存形式を拡張する

依存: HA-W02。必要な利用体験を実装する場合だけ選ぶ条件付きの作業。

後日の候補再開や同じ写真群の再評価を提供する場合に限り、必要な構造化 taxon/rank/material choice provenance/review snapshot/photo references を設計する。初期の静的ブックには不要。

完了を示すもの:

- 新旧データの読込と sanitizer、削除、リセット、XP を確認する
- 過去の note 文字列から taxon ID・成熟段階・確認済み状態を推測しない
- 読書用材料選択と、ユーザーの観察メモ/写真由来の情報は由来が区別される
- 1枚だけ保存を維持するなら現行表示を保ち、全5枚で再評価できると表現しない
- 複数枚保存に変える場合は全参照の所有/失敗時 cleanup/削除を一緒に扱う

**実装AIの裁量**: 現行の1枚保存を維持したまま読書を公開できる。複数枚保存と taxonomy snapshot は必要な利用体験が出た単位で追加できる。

**局所保留**: 過去記録に存在しない判定写真やレビュー結果は unavailable とする。既存記録全体を無効にしない。

接続箇所: HA-C08, HA-C10, HA-C11, HA-C12, HA-C19。既存テスト: HA-C26, HA-C28, HA-C29, HA-C30。参照設計: 03, 04, 06。

### HA-W04 — 同定と追加撮影の評価を読書の公開と並行して進める

依存: なし。

第3/6章と既存カメラ調査の入力・撮影単位・由来を使い、現行の識別/品質/危険候補維持を評価する。今回の監査はサーバー判定全体の再監査ではないため、以前の写真監査と今回の専門担当の結果を併読する。

完了を示すもの:

- 机上の候補数・データセット枚数と実測の識別性能を分ける
- 見えていない特徴やユーザーの部位ラベルを確認済み証拠へ変換しない
- 候補選択後も関連する危険候補の文脈を失わない
- 変更した経路の評価結果と未計測の範囲を記録する

**実装AIの裁量**: 候補生成を変えない読書機能を先に出せる。検証対象に必要な少数評価ケースから始め、根拠のない閾値や精度を固定しない。

**局所保留**: 測定できない層だけ精度主張を保留し、既存の一般ブックを停止しない。

接続箇所: HA-C08, HA-C09, HA-C19, HA-C20, HA-C21, HA-C26, HA-C27。既存テスト: HA-C26, HA-C27。参照設計: 03, 04, 06。

### HA-W05 — 材料単位で収載を増やし更新・撤回を局所化する

依存: HA-W01。

51行を材料・料理・主張・出典へ順に移す。収載、部分収載、未接続、対象外の状態を区別し、元資料の訂正が関係するカード/検索索引へ伝わるようにする。

完了を示すもの:

- 1出典の重複転載を複数の独立根拠に数えない
- 味の撤回は該当材料/料理/検索結果だけへ伝わる
- 参照切れは未収載または更新確認中として表示し、食不可へ変換しない
- カタログ項目数、原資料数、材料数、公開 claim 数、外部分類群の接続数を別に集計する

**実装AIの裁量**: 初期は同梱データと version ID、手動で実行できる検証でよい。専用バックエンド・自動収集・全件移行を最初の依存にしない。

**局所保留**: 更新不能な source/claim/mapping だけ保留し、無関係な記事を維持する。

接続箇所: HA-C02, HA-C04, HA-C05, HA-C13, HA-C14, HA-R01。既存テスト: HA-C23, HA-C24, HA-C31。参照設計: 02, 04, 05, 06。

## 6. 150項目と51行をつなぐときの数え方

静的集計ではカタログは150カード（p が79、h が71）、学名文字列は149種類である。同じ学名の p005 スギナと p009 ツクシは材料・段階が異なり、既存の索引テストも写真と形態の違いを確認している。これは分類学上の149種を独自に再検証した集計ではない。

調査 CSV の51行は材料・料理・対照情報を整理した行であり、カタログへ接続済みの51植物という意味ではない。`src/app` を検索した範囲で調査 CSV の実行時取込みはなく、新食知識の公開用表示もない。最初に移すレコードで明示的な関係を作り、その方式を増やす。

| 例 | 接続する範囲 | 保留する範囲 |
|---|---|---|
| F02 ツクシ | p009 の胞子茎の該当料理と味。p005 には同じ種の別段階という関連説明 | p005 の緑の栄養茎へ同じ食味を自動転記すること |
| F33 ハマダイコン | カタログIDなしのブック記事・資料中の材料として公開可能な内容 | 仮の pNNN を捏造すること、野生根・選抜系統・交雑疑い・市販ダイコンを一つにすること |
| p023 / p068 ほとけのざ | 名前検索で複数候補を返す現行挙動 | 名前だけから七草の材料へ一意に結ぶこと |

根拠: HA-C02、HA-C10〜HA-C12、HA-C22、HA-C23、HA-R01。CSV は今回のコード接続監査の入力として読んだもので、この監査で料理の原資料を再検証したわけではない。

## 7. 入口で削れる重複と、残す情報

1. 「専門家承認を一律必須にしない」「未知を局所保留する」「昔の利用を安全保証にしない」は統合ガイドに短く置き、定義は第1/2章へリンクする。各段落で長く再説明しない。
2. コード基準、いま実装済みの範囲、最初の作業、依存、完了証拠は統合ガイドに集める。食材ごとの調査経緯は研究索引と個別ファイルに残す。
3. 調査一覧をすべて最初の必読にせず、作業に関係する F 行・source/claim ID へ直行できるようにする。既存受入基準に接続し、別の全部必須チェックリストを増やさない。
4. 実装AIは作業範囲を小さく選び、妥当な型・部品・格納方式を判断できる。専門家ゲート、新バックエンド、全件移行、精度データ完成を一般ブックの前提にしない。
5. 研究 JSON の項目追加や設計文書の更新だけでは runtime の完了にならない。画面から読めること、根拠が追えること、保存・同意へ誤接続しないことを該当作業の完了証拠にする。

## 8. 検証の範囲と残る不確実性

この監査ではコード読取りと150/149/51の集計だけを行った。アプリ起動、画面操作、Jest、型検査、ビルド、実写真評価はしていない。既存テストの記述を読んだことは、現在それが成功することの報告ではない。

実装時は当該変更の意味を検証するテストに加え、リポジトリの既存ゲートを使う。新しい画面経路を変える場合、候補の切替、古い観察がある状態、一般ブックからの入場、戻る、未同意、図鑑外、ゼロ件、保存せず離脱を実際に確認する。モーダルと戻る動作、スクロール/フォーカス、静的 export の追加ルートは現在の静的監査だけでは確定できない。

## 9. コミット固定のコード・入力根拠

JSON には各ファイルの SHA-256、参照した symbol、基準 commit を保存した。本文中の HA-C/HA-R は以下に対応する。

- **HA-C01** — [app/book/plants.tsx](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/app/book/plants.tsx) — `PlantIndexScreen`
- **HA-C02** — [src/data/plantFieldProfiles.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/data/plantFieldProfiles.ts) — `findPlantsInFieldBook`, `getPlantFieldProfile`
- **HA-C03** — [app/(tabs)/guide.tsx](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/app/%28tabs%29/guide.tsx) — `GuideScreen`
- **HA-C04** — [src/data/fieldGuide.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/data/fieldGuide.ts) — `searchFieldReadings`, `indexReadingSections`, `FieldReading`
- **HA-C05** — [app/read/[id].tsx](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/app/read/%5Bid%5D.tsx) — `ReadingScreen`, `ReadingArticle`, `generateStaticParams`
- **HA-C06** — [app/(tabs)/zukan.tsx](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/app/%28tabs%29/zukan.tsx) — `handlePlantPress`
- **HA-C07** — [app/plant/[id].tsx](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/app/plant/%5Bid%5D.tsx) — `latestScan`, `achievedGate`, `plantImageUri`, `handleSetOrigin`, `generateStaticParams`
- **HA-C08** — [app/(tabs)/scan.tsx](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/app/%28tabs%29/scan.tsx) — `saveObservation`, `selectedCandidate`, `photoUri`, `handleSelectCandidate`
- **HA-C09** — [src/components/ScanResultModal.tsx](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/components/ScanResultModal.tsx) — `ScanResultModal`, `matchingReading`, `Props`
- **HA-C10** — [src/types/index.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/types/index.ts) — `ScanRecord`, `UnidentifiedObservation`, `SavedIdentificationState`
- **HA-C11** — [src/store/useGameStore.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/store/useGameStore.ts) — `recordObservation`, `recordUnidentifiedObservation`, `setAiConsentGiven`
- **HA-C12** — [src/store/persistSanitizer.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/store/persistSanitizer.ts) — `sanitizeScanRecord`, `sanitizePersistedGameState`
- **HA-C13** — [src/types/knowledgeClaim.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/types/knowledgeClaim.ts) — `KnowledgeClaim`, `KnowledgeClaimContext`, `validateKnowledgeClaim`
- **HA-C14** — [src/types/sourceRef.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/types/sourceRef.ts) — `SourceRefV2`, `validateSourceRefV2`, `upgradeLegacySourceRef`
- **HA-C15** — [src/utils/useGate.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/utils/useGate.ts) — `determineMaxGate`, `isUseUnlocked`, `requiredGateForCategory`
- **HA-C16** — [src/data/plantUses.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/data/plantUses.ts) — `getPlantUses`, `FOOD_USE_OVERRIDE`, `MEDICINAL_NOT_FOOD`
- **HA-C17** — [src/utils/sourceRefValidation.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/utils/sourceRefValidation.ts) — `isAuthoritativeSourceUrl`
- **HA-C18** — [.github/workflows/ci.yml](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/.github/workflows/ci.yml)
- **HA-C19** — [src/types/plantIdentification.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/types/plantIdentification.ts) — `PlantScanCandidate`, `TaxonIdentificationCandidate`, `scanCandidateId`
- **HA-C20** — [src/types/identifyProtocol.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/types/identifyProtocol.ts) — `AI_CONSENT_VERSION`
- **HA-C21** — [src/utils/aiRecognition.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/utils/aiRecognition.ts) — `scanPlant`
- **HA-C22** — [src/data/plants.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/data/plants.ts) — `PLANTS`
- **HA-C23** — [src/data/__tests__/plantFieldProfiles.test.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/data/__tests__/plantFieldProfiles.test.ts)
- **HA-C24** — [src/data/__tests__/fieldGuide.test.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/data/__tests__/fieldGuide.test.ts)
- **HA-C25** — [src/data/__tests__/plantUses.test.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/data/__tests__/plantUses.test.ts)
- **HA-C26** — [src/__tests__/scanScreen.test.tsx](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/__tests__/scanScreen.test.tsx)
- **HA-C27** — [src/components/__tests__/ScanResultModal.test.tsx](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/components/__tests__/ScanResultModal.test.tsx)
- **HA-C28** — [src/store/__tests__/persistSanitizer.test.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/store/__tests__/persistSanitizer.test.ts)
- **HA-C29** — [src/store/__tests__/rewardIntegrity.test.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/store/__tests__/rewardIntegrity.test.ts)
- **HA-C30** — [src/store/__tests__/deleteScanRecord.test.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/store/__tests__/deleteScanRecord.test.ts)
- **HA-C31** — [src/types/__tests__/globalPlantBrainFoundation.test.ts](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/src/types/__tests__/globalPlantBrainFoundation.test.ts)
- **HA-C32** — [package.json](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/package.json)
- **HA-R01** — [docs/wild-food-knowledge/research/food-evidence-51.csv](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/docs/wild-food-knowledge/research/food-evidence-51.csv)
- **HA-R02** — [docs/wild-food-knowledge/research/2026-12-08-code-integration-audit.md](https://github.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/blob/73378cd2b7fd56ace9f5960868c238d71213ada0/docs/wild-food-knowledge/research/2026-12-08-code-integration-audit.md)
