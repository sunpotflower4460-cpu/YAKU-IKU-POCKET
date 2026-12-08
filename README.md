# YAKU-IKU-POCKET

薬育ポケット — 植物観察・見分け学習を補助する Living Field Guide。

## 野草の食を知るブックとカメラ — 新しい設計

野草を知らない人が、カメラから候補と見分け方を学び、食べてきた部位、味・香り・食感、料理・下処理、必要な注意まで知れる体験を設計しています。撮影なしでも食の知識を読めるブックを充実させ、自動照合と具体的な観察支援で判断の質を高めます。

**この内容は2026-12-08に追加した設計・調査資料であり、機能の実装完了を示しません。**

- [設計の入口と実装AIの裁量](docs/wild-food-knowledge/README.md)
- [実装AIへの着手指示](docs/wild-food-knowledge/AI_IMPLEMENTATION_PROMPT.md)
- [食文化・味・部位の調査と51項目の比較表](docs/wild-food-knowledge/research/README.md)

## カメラの植物判定

Pl@ntNet と Claude Vision を設定でき、両方を使う場合は候補がどこまで一致するかを確認します。運用の設定は [識別パイプライン](docs/IDENTIFICATION_PIPELINE.md#実aiを使う設定) を参照してください。

## 植物ニュース

下部の「読む」から、ブックとニュースを切り替えられます。ニュースでは、季節の植物観察、薬膳・食文化、薬用植物の研究や催しを優先し、「安全情報」から厚生労働省の注意喚起を確認できます。見出しと日付は原典に基づき、記事は配信元のページで読めます。取得先と掲載条件は [server/plantNews.ts](server/plantNews.ts) に記載しています。

1. 主配信は Vercel の `/api/plant-news` です。通常時は1時間のキャッシュを使います。
2. 主配信が応答しない場合や確認結果が古い場合は、[GitHub Raw](https://raw.githubusercontent.com/sunpotflower4460-cpu/YAKU-IKU-POCKET/plant-news-feed/plant-news.json)、[jsDelivr](https://cdn.jsdelivr.net/gh/sunpotflower4460-cpu/YAKU-IKU-POCKET@plant-news-feed/plant-news.json) の順に確認します。jsDelivr は同じ公開データを独自にキャッシュします。
3. すべての配信先で新しい情報を確認できない場合は、取得済みの情報を最終確認日時とともに表示します。

予備の JSON は、既定ブランチ上の [GitHub Actions](.github/workflows/plant-news.yml) が日本時間の毎朝 7:17 頃に配信元を確認し、`plant-news-feed` ブランチに更新します。全配信元の取得に失敗したときは前回の JSON を保持します。アプリはニュース画面を開いたとき、表示中の1時間ごと、または「更新」を押したときに配信先を確認します。

環境省の北の丸公園ブログでは、原記事の見出し・掲載日と本文を照合し、撮影日が明記された写真をサムネイルに使います。主配信と予備配信は、同じ処理で写真のURLと撮影日を取得します。画面には撮影日、出典、表示時の加工を添え、写真を確認できない場合も見出しと原文を表示します。 [環境省ホームページの利用条件](https://www.env.go.jp/mail.html)

表示用の見出しは、新着ごとに原題や写真をもとに整えます。牧野植物園の記事では、RSSで植物と見どころの場所を結びつけられる場合に、温室や回廊などの具体的な見どころを見出しに使います。原題と掲載日、配信元のURLは記事データに保持します。

Web は既定で同じサイトの API を使用し、iOS・Android は公開サイトの API を使用します。`EXPO_PUBLIC_PLANT_NEWS_URL` で主配信先を指定でき、`EXPO_PUBLIC_PLANT_NEWS_BACKUP_URLS` に HTTPS の URL をカンマ区切りで指定すると既定の予備配信より先に確認します。

## AI候補

撮影した写真は、利用者が同意した場合のみ `/api/identify`（[server/identify.ts](server/identify.ts)）を経由して、サーバーに設定された Pl@ntNet・Claude に送ります。APIキーはサーバーにだけ置きます。設定する環境変数は [.env.example](.env.example) を参照してください。

## Design sources of truth

- 野草の食知識・味・自動識別（2026-12-08の実装設計）: [docs/wild-food-knowledge/README.md](docs/wild-food-knowledge/README.md)
- App Store初回リリース: [docs/APP_STORE_RELEASE_FINALIZATION.md](docs/APP_STORE_RELEASE_FINALIZATION.md)
- 公開までの残り作業: [docs/store/RELEASE_RUNBOOK.md](docs/store/RELEASE_RUNBOOK.md)
- ストア原稿: [docs/store/APP_STORE_METADATA.md](docs/store/APP_STORE_METADATA.md)
- Global Plant Brain 長期設計: [docs/global-plant-brain/00_OVERVIEW.md](docs/global-plant-brain/00_OVERVIEW.md)
- Global Plant Brain 実装計画: [docs/global-plant-brain/05_IMPLEMENTATION_PLAN.md](docs/global-plant-brain/05_IMPLEMENTATION_PLAN.md)
- 現行知識スキーマ: [docs/KNOWLEDGE_SCHEMA.md](docs/KNOWLEDGE_SCHEMA.md)
- 現行識別パイプライン: [docs/IDENTIFICATION_PIPELINE.md](docs/IDENTIFICATION_PIPELINE.md)
- 安全ポリシー: [docs/SAFETY_POLICY.md](docs/SAFETY_POLICY.md)
