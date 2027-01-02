<div align="center">

# dsh-esign-track

**DSH 0.4.x 向けの電子署名進捗追跡・48 時間超リマインダー・SHA-256 証拠検証プラグイン**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · ゼロ設定

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-esign-track`（Cordis ID: `perrylink-esign-track`）は、eSignBao・Fadada・Tencent ESS の電子署名ステータスを統一の 5 状態モデルに正規化し、48 時間以上未署名の督促リスト出力と、署名済み契約書・監査ログの SHA-256 証拠バンドル封存および改ざん検証を行います。代理署名は設計上完全に禁止されています。

## 主な機能

- **3 プラットフォーム統一ステートマシン**：eSignBao・Fadada・Tencent ESS の差異を吸収し統一モデルで管理します。
- **48 時間超の未署名督促レーダー**：署名者の待機時間を算出し超過順に一覧化します。
- **SHA-256 証拠バンドル封存・検証**：`evidence-manifest.json` を原子的書き込みし、1 バイトの改ざんも検知します。
- **無断代理署名の完全禁止**：署名・押印・失効を行う API は一切持ちません。

## ツール一覧

| ツール名 | リスクレベル | 説明 |
| --- | --- | --- |
| `esign_list_flows` | R0 ローカル読取専用 | プラットフォーム/状態で署名フローを絞り込み 48 時間超未署名リストを生成します |
| `esign_get_status` | R0 ローカル読取専用 | 単一フローの正規化状態、署名済み人数、待機時間を確認します |
| `esign_archive_evidence` | R1 ローカル書込 | 署名済み契約書と監査ログを SHA-256 封存付きローカル証拠バンドルに保存します |
| `esign_verify_seal` | R0 ローカル読取専用 | 各ファイルと全体バンドルの SHA-256 を再計算し欠損や改ざんを検知します |

## クイックインストール

動作要件：DSH `>=0.4.0-rc.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-esign-track
```

## 設定

本プラグインはゼロ設定で利用できます。各電子署名プラットフォームの認証情報は `dsh-keyseam` で管理してください。

## セキュリティとデータ境界

- **実行分離**：`Plugin Local-Only` —— 台帳照会、督促集計、証拠アーカイブ、SHA-256 検証はすべてローカルで完結します。
- **エンドツーエンド境界**：`Egress: Unknown (Host-Managed)` —— 状態サマリーと督促リストは DSH ホストのモデル設定に従って LLM コンテキストへ渡されます。
- **法的境界**：代理署名や押印は永久に無効であり、ローカル証拠バンドルは社内改ざん防止用途であって公証機関の公式証明書を代替しません。

## ドキュメントとライセンス

- マーケット説明（中国語）：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- マーケット説明（英語）：[docs/MARKET-en.md](docs/MARKET-en.md)
- スクリーンショット計画：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス：[LICENSE](LICENSE)
