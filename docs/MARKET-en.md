# dsh-esign-track Market Listing (English)

## What Problem It Solves

Teams operating across eSignBao, Fadada, and Tencent ESS face inconsistent status codes, stalled signers without timely follow-up, and scattered signed PDFs lacking tamper-evident sealing. `dsh-esign-track` normalizes all three platforms into a unified 5-state lifecycle (`draft → signing → completed / expired / revoked`), surfaces signers waiting over 48 hours, and archives signed contracts with audit logs into SHA-256 sealed local evidence bundles (`evidence-manifest.json`).

## Core Tools

| Tool | Risk Level | Description |
| --- | --- | --- |
| `esign_list_flows` | R0 Local Read-Only | Filters signing flows by provider/status and builds a >48h overdue reminder list |
| `esign_get_status` | R0 Local Read-Only | Inspects a single flow's normalized status, signer progress, and pending wait hours |
| `esign_archive_evidence` | R1 Local Write | Archives signed contracts and audit logs into a local SHA-256 sealed evidence bundle |
| `esign_verify_seal` | R0 Local Read-Only | Recomputes per-file and bundle SHA-256 digests to detect missing or tampered files |

## First Prompt to Try

> Query all signing-in-progress contracts in the e-signature ledger, list signers waiting more than 48 hours, and verify the SHA-256 seal integrity of the archived evidence bundle for `flow_001`.

## Security & Privacy Boundaries

- **Execution Isolation**: `Plugin Local-Only` — ledger queries, overdue tracking, evidence archiving, and SHA-256 verification execute locally; external provider credentials are managed via `dsh-keyseam`.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — status summaries and overdue reminder lists enter the host LLM context according to the host's model endpoint.
- **Legal Guardrails**: Never signs, seals, or revokes contracts on behalf of users; local SHA-256 bundles support internal tamper-evident archiving and do not replace judicial notarization reports.

## Compatibility & Install

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Zero native deps · Zero-Config
- Install: `dsh plugin --profile <name> add dsh-esign-track`
