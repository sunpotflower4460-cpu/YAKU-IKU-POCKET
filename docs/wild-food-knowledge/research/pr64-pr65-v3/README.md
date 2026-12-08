# 薬育ポケット：実装AIが判断して改善する統合設計

2026-12-08 統合第3版／設計版 `2026-12-08.3`。製品方針・PRレビュー・改善条件を維持し、食情報の範囲、現場の混同、実行できる表示ルール、実写真の取り込み、追加撮影の評価を同じ設計へ組み込んだ。

## 実装AIが読む順番

1. [YAKU_IKU_POCKET_AUTOMATIC_FOOD_GUIDE_DESIGN_2026-12-08.md](./YAKU_IKU_POCKET_AUTOMATIC_FOOD_GUIDE_DESIGN_2026-12-08.md)：統合設計。今回の追加は第15〜17章。
2. [YAKU_IKU_POCKET_CODEX_AUTOMATIC_FOOD_GUIDE_2026-12-08.md](./YAKU_IKU_POCKET_CODEX_AUTOMATIC_FOOD_GUIDE_2026-12-08.md)：既存コードへの変更指示、50受入条件、判断権限。今回の追加は第11章。
3. [implementation-decision-contract.json](./implementation-decision-contract.json) と [decision_reference_notes.md](./reference/decision_reference_notes.md)：自動判断の契約と実行例。
4. [food_evidence.json](./food_evidence.json)、[food_evidence.md](./food_evidence.md)、[catalog-food-scope-audit.json](./catalog-food-scope-audit.json)、[knowledge-transformation-cases.json](./knowledge-transformation-cases.json)：13植物記録、33出典、92主張、既存IDとの接続、24の知識変換条件。
5. [field-confusion-research.md](./field-confusion-research.md) と [field-confusion-cases.json](./field-confusion-cases.json)：7組の現場比較、18出典、任意の次の一枚、局所的な保留条件。
6. [automatic-evaluation-plan.json](./automatic-evaluation-plan.json)、[field_evaluation_extension.md](./field_evaluation_extension.md)、[field-evaluation-extension.json](./field-evaluation-extension.json)：270観察の計画、撮影条件、追加写真比較、共有費用枠。
7. [benchmark-observation.schema.json](./benchmark-observation.schema.json) と [evaluation-result.template.json](./evaluation-result.template.json)：正解・権利台帳の契約、未測定の結果形式。
8. [photo-metadata-examples.json](./photo-metadata-examples.json) と [photo-probe/README.md](./photo-probe/README.md)：10媒体のメタデータ、うち2枚のCC0原画像と取り込み台帳。
9. [cost-plan.csv](./cost-plan.csv) と [artifact-check.json](./evidence/artifact-check.json)：費用の計算例と成果物の整合検査。

## 設計の中心

候補名と候補別の食用部位・味・地域料理を読める。閲覧に観察保存・由来回答・新規専門家確認を要求しない。画像だけで撮影個体の食用・薬用安全を保証する出力は作らない。未知、食感が好みに合わないこと、有毒性を一つの分類へまとめない。

情報不足は該当する種の絞り込みや主張だけへ反映する。任意の写真提案、危険関係が存在するという一般論、同じ和名の一致だけで、一律保留・全情報非表示・食用承認を行わない。

## オフラインで実行する

ZIPを展開したrootから実行する。画像APIは呼ばない。policy参照はPython3.10以上とjsonschema、集計参照はPython標準ライブラリを使用する。製品へPythonを追加する要求ではなく、既存TypeScriptへ挙動を移すための例である。

```bash
python reference/decision_reference.py --fixtures reference/decision-fixtures.json --report evidence/decision-reference-check.json
python reference/field_eval_offline.py --self-check --plan field-evaluation-extension.json --output evidence/field-evaluation-checks.json
```

表示policyは30受入fixture＋8関係・境界検査＋2変形検出検査の計40件を実行。集計は合成fixtureで欠測・全保留・重複・分割・費用を検証する。これらは画像識別の正答率ではない。24知識変換ケースと既存50受入条件は仕様であり、AI抽出器やアプリの実行済み試験数へ加算しない。

## 実施範囲と未測定

今回行ったことは、同じレビュー対象commitの関連コードの読み取り、資料本文の照合、13植物記録への拡張、7組の現場ケース、参照コードと集計の実行、CC0原画像2枚の取得と画素確認。2枚は合計8,205,129 bytesで、正解benchmark採用は0件。残り8媒体はメタデータ段階である。

アプリ変更0、実画像識別API0、画像API支出0、新規専門家依頼0、GitHub書き込み0。今回アプリの344テストは再実行していない。コードレビューはcommit b63d3eb0e53c74db4b2da6ce015dbbc4a3d4c657のsnapshotで、remote mainをこの第3版で再照合したとはしない。

以前の大規模Gold標本・新規専門家委託を必須にする案は採用しない。基本30＋80＋160＝270独立観察、追加54回/providerは再試行14・追加写真20・適応用20を共有する案。最大324回/providerと画像API8米ドルの両方の枠を守る。支出の実行・承認済み金額ではない。

## 出典と配布範囲

食情報の33出典は33独立研究ではなく、食文化、実食記録、研究、掲載元と原発信元を区別する。現場ケースの18出典は別の台帳で、二つのsource ID集合をID文字列だけで併合しない。主張の部位・処理・地域・分類範囲を保持する。

原画像2枚は個別CC0宣言に基づき収録し、原資料全文・内部の生HTML・API応答cache・認証情報は収録しない。ファイルの整合はSHA256SUMS.txtで確認できる。既存v2変更台帳のhashはその当時の版を示し、現在のfood_evidence.jsonのhashはv3変更台帳を参照する。
