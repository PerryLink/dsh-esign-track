import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  archiveEvidenceBundle,
  getEsignFlowStatus,
  listEsignFlows,
  verifyEvidenceSeal,
} from '../core/engine.js'

const MAX_OUTPUT_BYTES = 7800

function boundedJson(payload: unknown): string {
  const text = JSON.stringify(payload, null, 2)
  if (Buffer.byteLength(text, 'utf8') <= MAX_OUTPUT_BYTES) return text
  return `${text.slice(0, MAX_OUTPUT_BYTES - 80)}\n... [truncated to <=8KB]`
}

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}


export function createEsignTrackTools() {
  const listFlowsTool = defineTool({
    name: 'esign_list_flows',
    description:
      'List tracked e-signature flows across eSignBao, Fadada, and Tencent ESS and compute >48h overdue signer reminders (strictly read-only; never auto-signs).',
    parameters: {
      ledgerPath: { type: 'string', required: true, description: 'Local e-sign ledger path' },
      provider: { type: 'string', enum: ['esignbao', 'fadada', 'tencent_ess'] },
      status: { type: 'string', enum: ['draft', 'signing', 'completed', 'expired', 'revoked'] },
      overdueHoursThreshold: { type: 'number', default: 48 },
      nowIso: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(listEsignFlows({ ...args, overdueHoursThreshold: args.overdueHoursThreshold ?? 48 }))
    },
  })

  const getStatusTool = defineTool({
    name: 'esign_get_status',
    description: 'Inspect unified state-machine status and pending signers for a specific e-signature flow.',
    parameters: {
      ledgerPath: { type: 'string', required: true },
      flowId: { type: 'string', required: true },
      nowIso: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(getEsignFlowStatus(args))
    },
  })

  const archiveEvidenceTool = defineTool({
    name: 'esign_archive_evidence',
    description: 'Archive a signed contract and optional audit trail into a SHA-256 sealed local evidence bundle.',
    parameters: {
      ledgerPath: { type: 'string', required: true },
      flowId: { type: 'string', required: true },
      archiveDir: { type: 'string', required: true },
      contractFilePath: { type: 'string', required: true },
      auditTrailFilePath: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    async execute(args) {
      return boundedJson(archiveEvidenceBundle(args))
    },
  })

  const verifySealTool = defineTool({
    name: 'esign_verify_seal',
    description: 'Recompute and verify SHA-256 hashes of all archived files and the bundle seal in an evidence manifest.',
    parameters: {
      manifestPath: { type: 'string', required: true, description: 'Evidence manifest path' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(verifyEvidenceSeal(args.manifestPath))
    },
  })

  return [listFlowsTool, getStatusTool, archiveEvidenceTool, verifySealTool]
}
