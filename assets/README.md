# assets/ — 画像

アイコン類は `scripts/generate-app-icons.mjs` の図形から生成します。図案を変える場合はスクリプトを編集して実行してください。

```bash
node scripts/generate-app-icons.mjs
```

| ファイル | サイズ | 用途 |
|----------|--------|------|
| `icon.png` | 1024×1024（透過なし） | App Store アイコン |
| `splash.png` | 1024×1024（角丸・透過） | スプラッシュ中央の図案（背景色は `app.json`） |
| `adaptive-icon.png` | 1024×1024（透過） | Android アダプティブアイコン前景 |
| `favicon.png` | 48×48 | Web版ファビコン |

`field-guide/` は読みものの写真です。クレジットは `src/data/fieldGuide*.ts` にあります。
