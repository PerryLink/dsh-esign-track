<div align="center">

# dsh-esign-track

**面向 DSH 0.4.x 的跨平台电子签进度追踪、超 48 小时催办与 SHA-256 存证验真插件**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · 零配置

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-esign-track`（Cordis ID：`perrylink-esign-track`）将 e签宝、法大大与腾讯电子签统一归一化为标准 5 态生命周期状态机（`draft → signing → completed / expired / revoked`），自动汇总超 48 小时未签催办清单，并将已签合同与审计日志封存为带 `evidence-manifest.json` 的 SHA-256 本地证据包供随时验真，严格只读且架构级禁止静默代签。

## 核心能力

- **三平台统一状态机**：屏蔽 e签宝、法大大与腾讯电子签字段差异，统一输出标准状态与合法下一步状态集合。
- **超 48 小时未签催办雷达**：按发送时间计算待签人等待小时数并降序输出催办清单（阈值可调）。
- **SHA-256 证据包封存与防篡改验真**：原子写入 `evidence-manifest.json` 并在验真时重算单文件与整包哈希，一字节篡改立即报 `sha256_mismatch`。
- **零静默代签铁律**：架构级不包含签署、盖章或作废接口，严守电子签约法律合规边界。

## 工具一览

| 工具名 | 风险等级 | 说明 |
| --- | --- | --- |
| `esign_list_flows` | R0 本地只读 | 按平台/状态筛选签署流程并生成超 48 小时未签催办清单 |
| `esign_get_status` | R0 本地只读 | 查看单个签署流程的统一状态、已签人数与待签人等待时长 |
| `esign_archive_evidence` | R1 本地写入 | 将已签合同与审计日志归档为带 SHA-256 封存清单的本地证据包 |
| `esign_verify_seal` | R0 本地只读 | 重算证据包内各文件与整包 SHA-256，检测缺失或内容篡改 |

## 快速安装

环境要求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-esign-track
```

## 配置说明

本插件采用零配置设计，开箱即用，无需在 DSH 插件配置中填写任何必填或可选配置项；对接电子签平台的凭据请统一经 `dsh-keyseam` 管理。

## 安全与数据边界

- **执行隔离级别**：`Plugin Local-Only` —— 台账查询、催办统计、存证归档与 SHA-256 验真均在本机完成，外部凭据严格托管于 `dsh-keyseam`。
- **端到端数据边界**：`Egress: Unknown (Host-Managed)` —— 签署状态摘要与未签催办清单进入宿主 LLM 上下文，取决于宿主机模型端点。
- **法律合规边界**：永久禁止静默代签或盖章；本地 SHA-256 证据包用于企业内控防篡改归档，不替代各电子签平台与公证处的司法出证报告。

## 更多文档与许可

- 中文市场说明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市场说明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截图分镜与采集计划：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 开源许可：[LICENSE](LICENSE)
