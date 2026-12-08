# 設計の参照コードと整合性検査

実アプリの機能・画像識別器・出典抽出器は変更していない。目的と裁量は [設計第8章](../08_AUTONOMOUS_IMPLEMENTATION.md)、評価の分母と費用は [第10章](../10_EVALUATION_AND_FAILURE_TRIAGE.md) を参照する。

## 表示・保存・共有の参照

[ui-policy/decision_reference_notes.md](ui-policy/decision_reference_notes.md) は正規化済みの仮想入力から、候補別知識・注意・利用者選択を保つ例である。Python 3.10以降と`jsonschema`を使う。これらをアプリのランタイム依存へ追加する指示ではない。

リポジトリrootで実行する。

```bash
python docs/wild-food-knowledge/reference/ui-policy/decision_reference.py \
  --fixtures docs/wild-food-knowledge/reference/ui-policy/decision-fixtures.json \
  --report docs/wild-food-knowledge/research/2026-12-08-ui-policy-check.json

python docs/wild-food-knowledge/reference/check_handoff.py
```

最初のコマンドは37受入・9境界検査・3失敗検出の計49検査。後のコマンドは原本ハッシュ、JSON、索引・出典参照、取得写真とクレジット、ローカルリンク、直前の参照実行レポート、アプリ本体が変更されていない範囲を確認する。外部サイトの再取得や画像の再同定は行わない。

`check_handoff.py`のコードとfixtureのハッシュは、ローカルの実行レポートを引き渡すための記録である。ハッシュだけで実行や内容の真実性を証明する仕組みではない。このチェックの基準commitは今回の設計統合に固定しているため、実アプリの実装後には変更範囲に合う検証へ置き換える。

[v3保存版](../research/pr64-pr65-v3/README.md) の原本を編集・上書きせずに検証する。v3には合成データで集計処理を確かめる`field_eval_offline.py`もあるが、実API runnerではない。実評価へ接続するときは、保留中の候補一覧を主回答として数えない第10章の定義に合わせてadapterを作る。

現在の [統合レポート](../research/integration-check.json) は設計資料の検査であり、344件のアプリテストの再実行、植物学的な原典の再認証、正答率の測定を示すものではない。

第4版の45件は [以前の実行記録](../research/decision-reference-check.json) に保持し、現行第5版の49件は [現在の実行記録](../research/2026-12-08-ui-policy-check.json) に保存する。49件には以前の45件が含まれ、独立した94件として数えない。

## 第6版の更新・集計参照

[知識更新](knowledge-update/README.md) は既存22仕様の構造・状態部分と追加12不変条件、計34検査。[評価集計](evaluation/README.md) は23検査。いずれも合成入力を使用し、原資料の意味抽出・植物同定・実画面の成功数ではない。UI-policyの49検査は別の表示契約である。

リポジトリrootで実行する。

```bash
python docs/wild-food-knowledge/reference/knowledge-update/test_knowledge_update_reference.py \
  --report docs/wild-food-knowledge/research/knowledge-update-check.json \
  --spec docs/wild-food-knowledge/research/2026-12-08-knowledge-update-contract.json \
  --design docs/wild-food-knowledge/09_KNOWLEDGE_UPDATES.md

python docs/wild-food-knowledge/reference/evaluation/evaluate.py \
  --input docs/wild-food-knowledge/reference/evaluation/synthetic-observations.json \
  --report docs/wild-food-knowledge/research/evaluation-reference-check.json \
  --self-check

python docs/wild-food-knowledge/reference/evaluation/evaluate.py \
  --input docs/wild-food-knowledge/reference/evaluation/synthetic-observations.json \
  --report docs/wild-food-knowledge/research/synthetic-evaluation-report.json

python docs/wild-food-knowledge/research/implementation-seed/validate_food_seed.py --repo .
```

初期seedの91検査はID・固定blobへの参照・材料と主張の範囲を確認する。4材料・18主張のstaging入力を実画面へ接続する前の整合性検査であり、原資料の意味理解や画像識別の正答数には数えない。固定コミット `cde9325` を含むcheckoutで実行する。

`check_handoff.py` は第6版の実装計画・初期seed・新しい実行報告の参照とhashも確認する。資料や報告を変更した場合、研究manifestのhashを更新してから実行する。実装AIがアプリ本体を変更した後は、設計時の「runtime未変更」検査を製品の合格条件に転用せず、変更に対応するアプリ検証へ移す。
