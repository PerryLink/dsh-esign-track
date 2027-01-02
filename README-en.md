<div align="center">

# dsh-esign-track

**Read-only e-signature tracker, >48h overdue reminder, and SHA-256 seal verifier across eSignBao, Fadada, and Tencent ESS for DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · Zero-Config

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-esign-track` (Cordis ID: `perrylink-esign-track`) normalizes eSignBao, Fadada, and Tencent ESS into a unified 5-state lifecycle (`draft → signing → completed / expired / revoked`), surfaces signers waiting more than 48 hours, and archives signed contracts with audit logs into SHA-256 sealed local evidence bundles (`evidence-manifest.json`). It is strictly read-only on signing actions and never signs on behalf of users.

## Key Features

- **Unified Three-Provider State Machine**: Normalizes eSignBao, Fadada, and Tencent ESS statuses into a consistent 5-state model.
- **>48h Overdue Signer Radar**: Computes pending wait hours per signer and outputs a prioritized follow-up list with configurable thresholds.
- **SHA-256 Evidence Sealing & Verification**: Atomically writes `evidence-manifest.json` and recomputes per-file and bundle hashes to catch any single-byte tampering (`sha256_mismatch`).
- **Zero Silent Proxy-Signing**: Exposes no signing, stamping, or revocation endpoints by design.

## Tools Overview

| Tool | Risk Level | Description |
| --- | --- | --- |
| `esign_list_flows` | R0 Local Read-Only | Filters signing flows by provider/status and builds a >48h overdue reminder list |
| `esign_get_status` | R0 Local Read-Only | Inspects a single flow's normalized status, signer count, and pending wait duration |
| `esign_archive_evidence` | R1 Local Write | Archives signed contracts and audit logs into a local SHA-256 sealed evidence bundle |
| `esign_verify_seal` | R0 Local Read-Only | Recomputes per-file and bundle SHA-256 hashes to detect missing or tampered files |

## Quick Install

Requirements: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-esign-track
```

## Configuration

This plugin is zero-config and works out of the box without plugin-level config keys. Manage external e-signature provider credentials via `dsh-keyseam`.

## Security & Data Boundaries

- **Execution Isolation**: `Plugin Local-Only` — ledger queries, overdue tracking, evidence archiving, and SHA-256 verification execute locally; credentials are stored via `dsh-keyseam`.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — status summaries and overdue reminder lists enter the host LLM context according to the host's model endpoint.
- **Legal Guardrails**: Proxy-signing, stamping, and revocation are permanently disabled; local SHA-256 bundles support internal tamper-evident archiving and do not replace judicial notarization reports.

## Documentation & License

- Market Listing (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Market Listing (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- License: [LICENSE](LICENSE)
