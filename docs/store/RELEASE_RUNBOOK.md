# 公開までの残り作業

> 2026-12-07 統合時点。ここに挙げる作業は、アカウント、秘密情報、実機、または判断が必要です。
> 優先順位と完了条件の正本は [../APP_STORE_RELEASE_FINALIZATION.md](../APP_STORE_RELEASE_FINALIZATION.md) です。

実施済みの確認は [RELEASE_EVIDENCE.md](./RELEASE_EVIDENCE.md) にあります。

## 1. 内容の確認（運営者の判断）

- [ ] `public/privacy.html`・`terms.html`・`support.html` を読み、運営者名・連絡先・責任の範囲を確定する。法的な確認は未実施
- [ ] [APP_STORE_METADATA.md](./APP_STORE_METADATA.md) の原稿、年齢区分、Appプライバシーの回答を確定する
- [ ] アイコン（`assets/icon.png`）を採用するか決める
- [ ] 植物データを確認する。用途の分類は編集部の割り当てで個別の出典がない。専門家のレビューは未実施
- [ ] 公的資料で確認できていない類似種の組み合わせ（`src/data/safety.ts` で出典のないもの）を残すか決める
- [ ] Expo SDK 57 / React Native 0.86 のネイティブビルド環境を準備し、提出時点のAppleの要件と照合する
- [x] `CLAUDE.md` のSDK、画像識別、同意版、安全データ、デモ廃止の説明を統合実装と同期した
- [ ] PR #64 の健康記事を含めて年齢区分と掲載内容を確認する。健康・医療情報がないという旧原稿を使わない

## 2. サーバーの公開（Vercel）

- [ ] Upstash Redis を作成する
- [ ] 利用する画像サービス（Pl@ntNet API、Anthropic API、または両方）の契約・利用条件・費用上限を確認する。APIキーは必要なサービスだけ発行する
- [ ] サーバー専用の `PLANTNET_API_KEY` / `ANTHROPIC_API_KEY` と、`UPSTASH_REDIS_REST_URL`、`UPSTASH_REDIS_REST_TOKEN`、`IDENTIFY_RATE_SALT` を設定する
- [ ] 別ホストのWebから使う場合は `IDENTIFY_ALLOWED_ORIGINS` と中継URLを確認する。アプリ設定は `EXPO_PUBLIC_IDENTIFY_API_URL` 優先、旧 `EXPO_PUBLIC_IDENTIFY_URL` を互換用に読む
- [ ] Vercel の Node.js バージョンを 22 にする
- [ ] 公開する `main` のコミットとVercelデプロイが一致することを確認する
- [ ] `/privacy`・`/terms`・`/support` がログインなしで開けることを確認する
- [ ] 同意版2の説明と再同意を確認し、Web版でAIをオンにして1回識別する。Pl@ntNet・Claudeへの写真送信、Catalogue of Life・GBIFへの学名のみの照合が設定と一致し、ログに写真・プロンプト・回答が残らないことを確認する
- [ ] Pl@ntNet API の契約に対応する表示とクレジットを確認する（[公式利用条件](https://my.plantnet.org/terms_of_use)）
- [ ] 以前に配布したビルドやリポジトリ履歴で使ったAPIキーがあれば無効化する

上限の初期値は1接続元あたり毎時20回・毎日60回、全体で毎日300解析です（`.env.example`）。全体上限は使用可能な写真を画像サービスへ送る直前に1解析として数えます。両サービス設定では1解析で各サービスへ1回ずつ送るため、画像サービスへの呼び出しは最大で各300回、計600回/日になり得ます。自動再試行は行いません。共有カウンターやsaltが未設定・利用不能のときは画像を外部へ送らず停止します。`IDENTIFY_LOCAL_DEVELOPMENT=1` は配布環境で使えません。複数の接続元を使った大量利用は防ぎきれないため、Vercel のファイアウォールでも `/api/identify` に回数制限を設定することを検討してください。

## 3. ビルドと TestFlight

- [ ] SDK 57 が要求するXcodeとiOS SDKを用意する。EASを使う場合は対応するビルドイメージを選ぶ
- [ ] `npx eas-cli login`、`npx eas-cli init`（`projectId` と `owner` が `app.json` に入る）
- [ ] App Store Connect でアプリを作成する（Bundle ID `com.ueki.yakuiku-pocket`）
- [ ] `npx eas-cli build --platform ios --profile production`
- [ ] `npx eas-cli submit --platform ios --profile production`
- [ ] ビルドの Privacy Manifest 警告を確認する

## 4. 実機テスト

[APP_STORE_RELEASE_CHECKLIST.md](../APP_STORE_RELEASE_CHECKLIST.md) の「TestFlight real-device QA」を実施する。SDK更新後のiOSネイティブ動作は一度も確認していないため、次を重点的に見る。

- [ ] 起動、タブ移動、ライト／ダーク、スプラッシュ
- [ ] カメラの許可・拒否・撮影、写真の縮小と送信
- [ ] 観察の保存、写真の表示、削除、アプリ更新後の写真表示
- [ ] 以前の版の保存データを引き継げること
- [ ] AI同意のオン・オフ、旧同意からの移行、上限超過、通信失敗
- [ ] 品質の悪い写真の除外と番号表示、1枚だけの撮り直し、図鑑外・属・科の未特定保存
- [ ] 利用許諾と同定根拠の明確な写真で、本番画像サービスの正答率・保留率・危険類似種の見逃しを評価する。模擬応答試験から本番精度を推定しない

## 5. 提出

- [ ] スクリーンショットを撮影して登録する
- [ ] EU で配信する場合は DSA のトレーダー情報を登録する
- [ ] `npm run check`、`npm run check:api`、`npm run audit:release`、`npm run build:web` と秘密情報の確認を提出するコミットで実行する
- [ ] コミットを固定して提出する
