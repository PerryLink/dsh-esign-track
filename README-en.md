# dsh-esign-track

[简体中文](README.md) | English

> E-signature contract lifecycle tracker, evidence-chain archiver, and SHA-256 seal integrity verifier (`perrylink-esign-track`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Local-first evidence vault with optional read-only connector adapters for e-signature platforms
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-esign-track` brings visibility and audit readiness to electronic contracts (eSignBao, Fadada, DocuSign, or local signed PDFs). Track pending signature flows, inspect signer bottlenecks, archive complete evidence bundles locally, and verify SHA-256 tamper-evident seal digests—strictly without ever signing contracts automatically.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-esign-track
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-esign-track:
    archiveDir: ~/.dsh/esign-evidence
```

**First prompt to try**:

> List all open e-signature flows awaiting counterparty signature for more than 5 days, archive the completed MSA evidence bundle locally, and verify its SHA-256 seal digest.

## Core Capabilities

- **Contract Flow Directory**: Lists active, pending, completed, expired, and voided signature envelopes (`esign_list_flows`).
- **Signer Bottleneck Status**: Inspects per-party signing order, timestamps, and overdue reminders (`esign_get_status`).
- **Evidence-Chain Archiving**: Packages signed PDFs, audit trails, and hash manifests into a local evidence directory (`esign_archive_evidence`).
- **Seal & Digest Verification**: Recomputes SHA-256 file hashes against archived manifests to detect post-signing tampering (`esign_verify_seal`).

## How It Works

1. Query active contract flows via `esign_list_flows` and drill into individual envelopes with `esign_get_status`.
2. Archive finalized contracts and audit receipts locally via `esign_archive_evidence`.
3. Re-verify integrity anytime via `esign_verify_seal`.

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `esign_list_flows` | List e-signature contract flows filtered by status, counterparty, or age | Read-only |
| `esign_get_status` | Retrieve detailed signer progress and timeline for a specific contract flow | Read-only |
| `esign_archive_evidence` | Archive signed contract artifacts and SHA-256 hash manifest locally | Writes local archive |
| `esign_verify_seal` | Verify archived contract PDFs against recorded SHA-256 digests and seal metadata | Read-only |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `archiveDir` | `string` | `~/.dsh/esign-evidence` | Local directory for archived contract evidence bundles |

## Security & Privacy Boundaries

- **Zero Auto-Signing**: This plugin strictly tracks, archives, and verifies—it never initiates legal signatures or applies corporate seals autonomously.
- **Credential Hygiene**: Optional provider tokens should be managed through `dsh-keyseam` or environment variables, never hardcoded in prompts.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Does `esign_verify_seal` replace a judicial appraisal?**
No. It verifies local file integrity against recorded SHA-256 hashes and certificate metadata; formal legal disputes still rely on the e-signature provider's CA/timestamp authority evidence.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-biz-intel` (counterparty due diligence), `dsh-solo-crm`, and `dsh-keyseam`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
