# 公開までの残り作業

> 2026-11-30 時点。ここに挙げる作業は、アカウント、秘密情報、実機、または判断が必要です。
> 優先順位と完了条件の正本は [../APP_STORE_RELEASE_FINALIZATION.md](../APP_STORE_RELEASE_FINALIZATION.md) です。

実施済みの確認は [RELEASE_EVIDENCE.md](./RELEASE_EVIDENCE.md) にあります。

## 1. 内容の確認（運営者の判断）

- [ ] `public/privacy.html`・`terms.html`・`support.html` を読み、運営者名・連絡先・責任の範囲を確定する。法的な確認は未実施
- [ ] [APP_STORE_METADATA.md](./APP_STORE_METADATA.md) の原稿、年齢区分、Appプライバシーの回答を確定する
- [ ] アイコン（`assets/icon.png`）を採用するか決める
- [ ] デモモード（AIオフ時のランダム結果）を公開版に残すか決める。審査で未完成・誤解を招くと判断される可能性がある
- [ ] 植物データを確認する。用途の分類は編集部の割り当てで個別の出典がない。専門家のレビューは未実施
- [ ] 公的資料で確認できていない類似種の組み合わせ（`src/data/safety.ts` で出典のないもの）を残すか決める
- [ ] 初回公開を Expo SDK 57 のまま進めるか確認する（SDK 58 も公開されている。Appleは iOS 27 SDK でビルドする場合に追加の対応を求めるため、提出時点の要件を確認する）
- [ ] `CLAUDE.md` は PR #61 で書き直している。この変更と両方マージした後、AI識別・SDK・安全データの記述を更新する

## 2. サーバーの公開（Vercel）

- [ ] Upstash Redis を作成する
- [ ] Anthropic Console で本番用APIキーを発行し、利用額の上限を設定する
- [ ] Vercel の環境変数に `ANTHROPIC_API_KEY`、`UPSTASH_REDIS_REST_URL`、`UPSTASH_REDIS_REST_TOKEN`、`IDENTIFY_RATE_SALT` を設定する
- [ ] Vercel の Node.js バージョンを 22 にする
- [ ] ブランチを `main` にマージして公開する
- [ ] `/privacy`・`/terms`・`/support` がログインなしで開けることを確認する
- [ ] Web版でAIをオンにして1回識別し、Vercelのログに写真や回答が残らないことを確認する
- [ ] 以前に配布したビルドやリポジトリ履歴で使ったAPIキーがあれば無効化する

上限の初期値は1接続元あたり毎時20回・毎日60回、全体で毎日300回です（`.env.example`）。複数の接続元を使った大量利用は防ぎきれないため、Vercel のファイアウォールでも `/api/identify` に回数制限を設定することを検討してください。

## 3. ビルドと TestFlight

- [ ] Xcode を 26.4 以降に更新する（手元で iOS ビルドする場合。EAS のクラウドビルドでは不要）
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
- [ ] AI同意のオン・オフ、上限超過、通信失敗

## 5. 提出

- [ ] スクリーンショットを撮影して登録する
- [ ] EU で配信する場合は DSA のトレーダー情報を登録する
- [ ] `npm run check`、`npm run audit:release`、`npm run build:web` と秘密情報の確認を提出するコミットで実行する
- [ ] コミットを固定して提出する
