# dsh-esign-track 截图分镜与采集计划

本插件暂未内嵌截图；在完成真实 `1440×900` 脱敏实拍前，11 语 README 严禁插入占位图标签。

## 采集目标与输出目录

- 目标分辨率：`1440×900` PNG（高分屏缩放 100%）
- 暂存采集目录：`C:\dshcap\dsh-esign-track\`
- 脱敏要求：严禁暴露真实合同甲乙方名称、签署人手机号/身份证号、电子签平台 AppSecret 或真实印章图片，统一使用合成演练台账。

## 3 张推荐实拍分镜

1. **`01-overdue-reminders.png`（跨平台统一状态机与超 48 小时催办清单）**
   - 展示 `esign_list_flows` 聚合 e签宝、法大大、腾讯电子签流程并按逾期等待小时数降序输出催办清单。
2. **`02-archive-evidence.png`（已签合同 SHA-256 证据包封存）**
   - 展示 `esign_archive_evidence` 为 `flow_001` 生成独立归档目录与 `evidence-manifest.json` 哈希清单。
3. **`03-verify-seal-tamper.png`（防篡改验真与一字节改动告警）**
   - 展示 `esign_verify_seal` 分别在完好状态下返回 `valid: true` 以及模拟篡改后立即检出 `sha256_mismatch` 的对比结果。
