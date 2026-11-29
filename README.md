# YAKU-IKU-POCKET

薬育ポケット — 植物観察・見分け学習を補助する Living Field Guide。

## 植物ニュース

ニュースタブは、植物園の見ごろ情報、公的機関の安全情報、薬用植物に関する研究機関のお知らせを表示します。取得先と掲載条件は [server/plantNews.ts](server/plantNews.ts) に記載しています。

Vercel の `/api/plant-news` が配信元を確認し、1時間のキャッシュを使います。アプリはニュースを開いたときや表示中の1時間ごとに確認し、通信できないときは端末に保存した情報を表示します。

Web は同じサイトの API、iOS・Android は公開サイトの API を使います。別の環境で確認するときは `EXPO_PUBLIC_PLANT_NEWS_URL` で API の URL を指定できます。

## Design sources of truth

- App Store初回リリース: [docs/APP_STORE_RELEASE_FINALIZATION.md](docs/APP_STORE_RELEASE_FINALIZATION.md)
- Global Plant Brain 長期設計: [docs/global-plant-brain/00_OVERVIEW.md](docs/global-plant-brain/00_OVERVIEW.md)
- Global Plant Brain 実装計画: [docs/global-plant-brain/05_IMPLEMENTATION_PLAN.md](docs/global-plant-brain/05_IMPLEMENTATION_PLAN.md)
- 現行知識スキーマ: [docs/KNOWLEDGE_SCHEMA.md](docs/KNOWLEDGE_SCHEMA.md)
- 現行識別パイプライン: [docs/IDENTIFICATION_PIPELINE.md](docs/IDENTIFICATION_PIPELINE.md)
- 安全ポリシー: [docs/SAFETY_POLICY.md](docs/SAFETY_POLICY.md)
