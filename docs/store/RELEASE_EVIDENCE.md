# リリース証跡（途中経過）

> 提出候補（RC）を固定する前の記録です。RC のコミットで取り直してください。

実施日: 2026-11-30 ／ ブランチ: `release/app-store-prep` ／ 手元の環境: macOS (Intel)、Node 22.22.2、Xcode 26.2

| 項目 | 結果 |
|---|---|
| Expo / React Native / React | SDK 57.0.34 / 0.86.3 / 19.2.3 |
| `npm ci`（lockfileどおりの導入） | 成功 |
| typecheck | 成功 |
| lint | エラー0件、警告2件（`Array<T>` の書き方） |
| Jest | 44スイート、644件成功 |
| Web export | 成功 |
| 配布物の秘密情報確認 | `dist/` に `api.anthropic.com`・`sk-ant-`・`x-api-key` なし |
| Git履歴の秘密情報確認 | 全ブランチ468コミットを正規表現で確認し、鍵・秘密鍵の形式の一致なし。gitleaks などの専用ツールは未実施 |
| `npm run audit:release` | 受け入れ対象外の high / critical なし。受け入れ済みは `decode-uri-component`（expo-router 経由、high 2件） |
| `expo-doctor` | 20/21。不合格は手元の Xcode 版のみ（SDK 57 は 26.4 以降が必要） |
| Web版の画面確認 | 今日・図鑑・植物詳細・読みもの・記録・AI同意画面・プライバシーポリシーを表示。コンソールエラーなし |
| iOSネイティブビルド | **未実施** |
| TestFlight / 実機確認 | **未実施** |
| 本番のAI中継API | **未公開・未確認**（自動テストはAnthropicとRedisを模擬） |
| Privacy Manifest の最終確認 | **未実施** |
