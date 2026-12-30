# dsh-esign-track

[![npm version](https://img.shields.io/npm/v/dsh-esign-track?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-esign-track)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-esign-track?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-esign-track?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的跨平台电子签进度追踪与本地存证验真插件：统一归一化 e签宝、法大大与腾讯电子签状态机，自动输出超 48 小时未签催办清单与 SHA-256 证据包防篡改校验，严格只读绝不静默代签。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（台账查询、催办统计、合同存证归档与 SHA-256 验真均在本机完成，外部凭据严格托管于 `dsh-keyseam`）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（签署状态摘要与未签催办清单会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-esign-track`（Cordis 行 ID `perrylink-esign-track`）面向企业法务、采购与 HR。企业往往同时对接 e签宝、法大大和腾讯电子签，各家接口状态码各异，合同发出去后经常卡在某位签署人手上无人跟进，签完后也容易散落缺乏完整性封存。本插件抽象出统一的 5 态生命周期状态机（`draft → signing → completed / expired / revoked`），一键拉取超 48 小时未签催办清单，并将已签合同与审计日志封存为带 `evidence-manifest.json` 的 SHA-256 证据包供随时验真。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-esign-track
```

2. 确认 profile 中已挂载 `perrylink-esign-track`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-esign-track'
```

### 装完后第一句试试

> 查询当前电子签台账中所有处于签署中的合同，列出等待超过 48 小时未签的催办清单，并校验 `flow_001` 归档证据包的 SHA-256 封存完整性。

卸载请执行 `dsh plugin --profile <name> remove dsh-esign-track`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **三平台统一状态机**：屏蔽 e签宝、法大大、腾讯电子签的字段命名差异，统一映射至标准 5 态模型并给出合法下一状态集合。
- **超 48 小时未签催办雷达**：自动按发送时间计算每位未签签署人的等待小时数，按逾期时长降序输出催办清单。
- **SHA-256 证据包封存与防篡改验真**：`esign_archive_evidence` 复制并封存已签合同与审计日志；`esign_verify_seal` 重算单文件哈希与整包封存哈希，一字节篡改立即报警。
- **零静默代签铁律**：架构级禁用任何自动签署或代为加盖公章行为，守住法律合规红线。

## 工作原理

`esign_list_flows` 与 `esign_get_status` 只读查询本地电子签台账并计算待签时长；`esign_archive_evidence` 将目标合同与审计轨迹归档至独立目录并原子写入 `evidence-manifest.json`；`esign_verify_seal` 离线重算每个文件与整包 SHA-256，返回逐文件完整性报告。

## 命令、工具与界面

插件注册 4 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `esign_list_flows` | R0（只读） | 按平台/状态筛选签署流程并生成超 48 小时未签催办清单 |
| `esign_get_status` | R0（只读） | 查看单个签署流程的统一状态、已签人数与待签人等待时长 |
| `esign_archive_evidence` | R1（本地写入） | 将已签合同与审计日志归档为带 SHA-256 封存清单的本地证据包 |
| `esign_verify_seal` | R0（只读） | 重算证据包内各文件与整包 SHA-256，检测缺失或内容篡改 |

## 配置

```yaml
- insert:
    - id: perrylink-esign-track
      name: 'dsh-esign-track'
```

## 安全边界、权限与已知限制

- **永久禁止静默代签**：任何工具都不会调用法律签署、盖章或作废接口，所有签署决策必须由授权人在官方平台完成。
- **非司法鉴定机构出证**：本地 SHA-256 证据包用于企业内控防篡改与完整归档，涉诉司法出证仍需以各电子签平台与公证处原始出证报告为准。
- **零明文凭据**：对接平台凭据统一经 `dsh-keyseam` 管理。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **归档后的合同 PDF 如果被人修改了哪怕一个字节，能检出来吗？**
  能。`esign_verify_seal` 会立即返回 `valid: false` 并标出具体文件的 `sha256_mismatch`。
- **催办阈值只能是 48 小时吗？**
  不是。`overdueHoursThreshold` 默认 48 小时，可按紧急合同需求灵活调小或调大。
- **为什么不直接加上“自动发起签署”功能？**
  电子签约具备直接法律效力，防止 Agent 误操作触发不可逆法律风险是本插件的核心安全边界。

## 生态与互操作

可与 `dsh-contract-suite`（合同审查与台账）、`dsh-contract-renewal`（到期续签预警）及 `dsh-keyseam`（零明文凭据托管）无缝协同。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-esign-track`
<!-- /automd:footer -->
