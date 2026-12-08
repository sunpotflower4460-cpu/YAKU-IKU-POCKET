# 観察単位の評価を再現する小さな参照

設計版: `2026-12-08.6`。Python標準ライブラリのみ。通信・画像識別・閾値学習・課金を行わない。

第10章の主指標を、実装AIが取り違えず実装するための参照である。旧v3の `primary_taxon` だけで回答を数える例より、今回の明示的な `decision: species` と固定した観察集合を優先する。旧原本は履歴として変更しない。

## 実行

リポジトリのルートで次を実行する。

```bash
python docs/wild-food-knowledge/reference/evaluation/evaluate.py \
  --input docs/wild-food-knowledge/reference/evaluation/synthetic-observations.json \
  --report docs/wild-food-knowledge/research/evaluation-reference-check.json \
  --self-check

python docs/wild-food-knowledge/reference/evaluation/evaluate.py \
  --input docs/wild-food-knowledge/reference/evaluation/synthetic-observations.json \
  --report docs/wild-food-knowledge/research/synthetic-evaluation-report.json
```

## 入力の意味

`cohort` は結果とは別に固定する。1観察・1個体群は1行。同じ観察の写真、追加前後、再処理は `results` のvariantとして持つ。同一個体を別観察へ分けて件数を増やさない。結果を見て集合を減らすとdigestが一致しなくなる。digestは改ざんを数学的に防ぐ署名ではなく、実装上の取り違えを発見する記録である。

`entered_run` は、その比較の観察試行へ入ったことを表し、結果を読む前に固定する。準備中の写真を評価済みへ加算しない。開始した観察の品質除外・障害はNに残る。開始後に結果行が欠けたら `missing_record` と数え、0%誤りや正常な保留に補完しない。追加を案内したが撮れなかった場合は `not_captured` を明示し、案内対象の分母から落とさない。候補追加の招待対象がbaseline結果に依存する設計なら、招待規則と対象集合をafter結果の取得前に固定し、対象内の集計と全利用開始の成績を分ける。

`decision: species` と `primary_species_id` が対応するときだけDへ数える。保留中の候補一覧、ユーザー選択、図鑑の種名、属・科の答えを加えない。Top-kは別に計算する。種より下位の分類を種へ丸める場合、実装側で版付きの分類対応を終え、その規則を記録する。文字列の前半一致で丸めない。

`split` と `stratum` ごとに報告し、開発・校正・固定評価や、通常群・有毒対照群を勝手に合算しない。評価セットの構成比を実利用の頻度と仮定しない。`reported_provider_versions` が不明ならnullを残す。要求モデル名だけを提供元の実際の版と扱わない。

## 実行した検査と限界

架空10観察の追加前後を、既存 `research/2026-12-08-evaluation-measures.json` から状態を変えず明示的な主回答へ変換した。元は正答4→5、誤答2→2であり、その中の正答→誤答1件と保留→誤答1件を残す。20行は10観察の二条件であり、20の独立した観察ではない。未知の分類階級・文字列でないID・未撮影に残った候補は入力エラーにし、分母や正誤を静かに変えない。追加前の結果が欠けている場合、その後の誤答を「新しく発生した誤答」と断定しない。

23検査は、全保留時の回答率0、上位階級、障害、欠測、撮影中断、版の変更・不明、重複・分割漏洩・答えの混入・矛盾した主回答・予定外の結果・集合の変更を扱う。外部から取り込んだ結果も `imported_records_not_independently_verified` と表す。ラベル、許諾、同一個体、実際の送信や実データ由来を自動で証明するものではない。

この参照が計算するのは種の主回答・候補保持・追加前後の遷移まで。属科の正しさ、食の主張の接続、警告の関連性、費用、所要時間、実画面は別の受け入れ条件として実装する。版が同じでも、写真だけの因果効果やモデル間の独立性が証明されたとはしない。`application_accuracy_established` は常にfalseで、現行アプリの正答率を生成しない。

集計原理の参照は [Selective Classification for Deep Neural Networks, §2–3](https://proceedings.neurips.cc/paper/2017/file/4a8423d5e91fda00bb7e46540e2b0cf1-Paper.pdf)。今回はその学習アルゴリズムや統計的保証の実装ではない。
