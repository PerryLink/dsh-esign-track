<div align="center">

# dsh-esign-track

**面向 DSH 0.4.x 的跨平台電子簽進度追蹤、超 48 小時催辦與 SHA-256 存證驗真外掛**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · 零配置

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-esign-track`（Cordis ID：`perrylink-esign-track`）將 e簽寶、法大大與騰訊電子簽統一歸一化為標準 5 態生命週期狀態機，自動列出超 48 小時未簽催辦清單，並將已簽合約與稽核日誌封存為附帶 `evidence-manifest.json` 的 SHA-256 本地證據包供隨時驗真，嚴格唯讀且架構級禁止靜默代簽。

## 核心能力

- **三平台統一狀態機**：屏蔽 e簽寶、法大大與騰訊電子簽欄位差異，統一輸出標準狀態。
- **超 48 小時未簽催辦雷達**：自動計算待簽人等待時數並依逾期時長降序輸出催辦清單。
- **SHA-256 證據包封存與防篡改驗真**：原子寫入 `evidence-manifest.json`，單一位元組篡改即刻報警。
- **零靜默代簽鐵律**：不提供任何代為簽署、用印或作廢介面。

## 工具一覽

| 工具名 | 風險等級 | 說明 |
| --- | --- | --- |
| `esign_list_flows` | R0 本地唯讀 | 依平台/狀態篩選簽署流程並產生超 48 小時未簽催辦清單 |
| `esign_get_status` | R0 本地唯讀 | 檢視單一簽署流程的統一狀態、已簽人數與待簽等待時長 |
| `esign_archive_evidence` | R1 本地寫入 | 將已簽合約與稽核日誌歸檔為帶 SHA-256 封存清單的本地證據包 |
| `esign_verify_seal` | R0 本地唯讀 | 重算證據包內各檔與整包 SHA-256，偵測缺失或內容篡改 |

## 快速安裝

環境需求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-esign-track
```

## 配置說明

本外掛採用零配置設計，開箱即用；對接電子簽平台的憑證請統一交由 `dsh-keyseam` 託管。

## 安全與資料邊界

- **執行隔離等級**：`Plugin Local-Only` —— 台帳查詢、催辦統計、存證歸檔與 SHA-256 驗真均於本機執行，憑證由 `dsh-keyseam` 託管。
- **端到端資料邊界**：`Egress: Unknown (Host-Managed)` —— 簽署狀態摘要與催辦清單進入宿主 LLM 上下文，取決於宿主模型端點。
- **法律合規邊界**：永久禁止靜默代簽或用印；本地證據包供內控防篡改使用，不取代平台與公證處司法出證。

## 更多文件與授權

- 中文市場說明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市場說明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截圖分鏡計畫：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 開源授權：[LICENSE](LICENSE)
