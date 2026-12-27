import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

export type EsignProvider = 'esignbao' | 'fadada' | 'tencent_ess';
export type EsignFlowStatus = 'draft' | 'signing' | 'completed' | 'expired' | 'revoked';

export interface SignerProgress {
  name: string;
  organization: string;
  signed: boolean;
  sentAt: string;
  signedAt?: string;
}

export interface EsignFlowRecord {
  flowId: string;
  provider: EsignProvider;
  contractTitle: string;
  status: EsignFlowStatus;
  createdAt: string;
  expiresAt?: string;
  signers: SignerProgress[];
  evidenceManifestPath?: string;
  contractSha256?: string;
}

export interface EsignLedger {
  schemaVersion: 1;
  flows: EsignFlowRecord[];
}

export const ALLOWED_TRANSITIONS: Record<EsignFlowStatus, EsignFlowStatus[]> = {
  draft: ['signing', 'revoked'],
  signing: ['completed', 'expired', 'revoked'],
  completed: [],
  expired: [],
  revoked: [],
};

const PROVIDER_STATUS_MAP: Record<string, EsignFlowStatus> = {
  DRAFT: 'draft',
  INIT: 'draft',
  SIGNING: 'signing',
  IN_PROGRESS: 'signing',
  WAIT_SIGN: 'signing',
  FINISH: 'completed',
  COMPLETED: 'completed',
  SIGNED: 'completed',
  EXPIRED: 'expired',
  OVERDUE: 'expired',
  REVOKED: 'revoked',
  CANCELLED: 'revoked',
};

export function normalizeProviderStatus(rawStatus: string): EsignFlowStatus {
  const key = rawStatus.trim().toUpperCase();
  return PROVIDER_STATUS_MAP[key] ?? 'signing';
}

function atomicWrite(filePath: string, content: string): void {
  const abs = resolve(filePath);
  mkdirSync(dirname(abs), { recursive: true });
  const tmp = `${abs}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, content, 'utf8');
  renameSync(tmp, abs);
}

export function loadEsignLedger(ledgerPath: string): EsignLedger {
  const abs = resolve(ledgerPath);
  if (!existsSync(abs)) return { schemaVersion: 1, flows: [] };
  const parsed = JSON.parse(readFileSync(abs, 'utf8')) as Partial<EsignLedger>;
  return { schemaVersion: 1, flows: Array.isArray(parsed.flows) ? parsed.flows : [] };
}

export function saveEsignLedger(ledgerPath: string, ledger: EsignLedger): void {
  atomicWrite(ledgerPath, JSON.stringify(ledger, null, 2) + '\n');
}

export function listEsignFlows(input: {
  ledgerPath: string;
  provider?: EsignProvider;
  status?: EsignFlowStatus;
  overdueHoursThreshold?: number;
  nowIso?: string;
}): {
  flows: EsignFlowRecord[];
  overdueReminders: Array<{ flowId: string; contractTitle: string; signerName: string; pendingHours: number }>;
  readOnlyPolicy: string;
} {
  const ledger = loadEsignLedger(input.ledgerPath);
  const nowMs = Date.parse(input.nowIso ?? new Date().toISOString());
  const threshold = input.overdueHoursThreshold ?? 48;

  const flows = ledger.flows.filter((f) => {
    if (input.provider && f.provider !== input.provider) return false;
    if (input.status && f.status !== input.status) return false;
    return true;
  });

  const overdueReminders: Array<{ flowId: string; contractTitle: string; signerName: string; pendingHours: number }> = [];
  for (const f of flows) {
    if (f.status !== 'signing') continue;
    for (const s of f.signers) {
      if (s.signed) continue;
      const sentMs = Date.parse(s.sentAt);
      if (Number.isNaN(sentMs)) continue;
      const hours = Number(((nowMs - sentMs) / 3_600_000).toFixed(1));
      if (hours >= threshold) {
        overdueReminders.push({
          flowId: f.flowId,
          contractTitle: f.contractTitle,
          signerName: s.name,
          pendingHours: hours,
        });
      }
    }
  }

  overdueReminders.sort((a, b) => b.pendingHours - a.pendingHours);
  return {
    flows,
    overdueReminders,
    readOnlyPolicy: 'STRICT_READ_ONLY_TRACKING: Silent auto-signing is permanently disabled.',
  };
}

export function getEsignFlowStatus(input: {
  ledgerPath: string;
  flowId: string;
  nowIso?: string;
}): {
  flow: EsignFlowRecord;
  allowedNextStates: EsignFlowStatus[];
  signedCount: number;
  pendingSigners: Array<{ name: string; organization: string; pendingHours: number }>;
} {
  const ledger = loadEsignLedger(input.ledgerPath);
  const flow = ledger.flows.find((f) => f.flowId === input.flowId);
  if (!flow) throw new Error(`E-sign flow not found: ${input.flowId}`);
  const nowMs = Date.parse(input.nowIso ?? new Date().toISOString());

  const pendingSigners = flow.signers
    .filter((s) => !s.signed)
    .map((s) => {
      const sentMs = Date.parse(s.sentAt);
      const pendingHours = Number.isNaN(sentMs) ? 0 : Number(((nowMs - sentMs) / 3_600_000).toFixed(1));
      return { name: s.name, organization: s.organization, pendingHours };
    });

  return {
    flow,
    allowedNextStates: ALLOWED_TRANSITIONS[flow.status],
    signedCount: flow.signers.filter((s) => s.signed).length,
    pendingSigners,
  };
}

export interface EvidenceBundleManifest {
  schemaVersion: 1;
  flowId: string;
  provider: EsignProvider;
  contractTitle: string;
  archivedAt: string;
  files: Array<{ role: string; fileName: string; sha256: string; bytes: number }>;
  bundleSha256: string;
}

export function archiveEvidenceBundle(input: {
  ledgerPath: string;
  flowId: string;
  archiveDir: string;
  contractFilePath: string;
  auditTrailFilePath?: string;
}): EvidenceBundleManifest {
  const ledger = loadEsignLedger(input.ledgerPath);
  const flow = ledger.flows.find((f) => f.flowId === input.flowId);
  if (!flow) throw new Error(`E-sign flow not found: ${input.flowId}`);

  const destDir = resolve(input.archiveDir, flow.flowId);
  mkdirSync(destDir, { recursive: true });

  const files: Array<{ role: string; fileName: string; sha256: string; bytes: number }> = [];
  const ingestOne = (role: string, srcPath: string) => {
    const absSrc = resolve(srcPath);
    const buf = readFileSync(absSrc);
    const sha256 = createHash('sha256').update(buf).digest('hex');
    const fileName = basename(absSrc);
    copyFileSync(absSrc, join(destDir, fileName));
    files.push({ role, fileName, sha256, bytes: buf.length });
    return sha256;
  };

  const contractSha = ingestOne('signed_contract', input.contractFilePath);
  if (input.auditTrailFilePath) {
    ingestOne('audit_trail', input.auditTrailFilePath);
  }

  const bundleSha256 = createHash('sha256')
    .update(files.map((f) => `${f.role}:${f.fileName}:${f.sha256}`).join('\n'))
    .digest('hex');

  const manifest: EvidenceBundleManifest = {
    schemaVersion: 1,
    flowId: flow.flowId,
    provider: flow.provider,
    contractTitle: flow.contractTitle,
    archivedAt: new Date().toISOString(),
    files,
    bundleSha256,
  };

  const manifestPath = join(destDir, 'evidence-manifest.json');
  atomicWrite(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  flow.evidenceManifestPath = manifestPath;
  flow.contractSha256 = contractSha;
  saveEsignLedger(input.ledgerPath, ledger);

  return manifest;
}

export function verifyEvidenceSeal(manifestPath: string): {
  valid: boolean;
  flowId: string;
  bundleSha256Match: boolean;
  fileChecks: Array<{ fileName: string; role: string; intact: boolean; reason?: string }>;
} {
  const absManifest = resolve(manifestPath);
  const dir = dirname(absManifest);
  const manifest = JSON.parse(readFileSync(absManifest, 'utf8')) as EvidenceBundleManifest;

  const fileChecks: Array<{ fileName: string; role: string; intact: boolean; reason?: string }> = [];
  for (const f of manifest.files) {
    const target = join(dir, f.fileName);
    if (!existsSync(target)) {
      fileChecks.push({ fileName: f.fileName, role: f.role, intact: false, reason: 'missing_file' });
      continue;
    }
    const actualSha = createHash('sha256').update(readFileSync(target)).digest('hex');
    if (actualSha !== f.sha256) {
      fileChecks.push({ fileName: f.fileName, role: f.role, intact: false, reason: 'sha256_mismatch' });
    } else {
      fileChecks.push({ fileName: f.fileName, role: f.role, intact: true });
    }
  }

  const recomputedBundle = createHash('sha256')
    .update(manifest.files.map((f) => `${f.role}:${f.fileName}:${f.sha256}`).join('\n'))
    .digest('hex');
  const bundleSha256Match = recomputedBundle === manifest.bundleSha256;
  const valid = bundleSha256Match && fileChecks.every((c) => c.intact);

  return { valid, flowId: manifest.flowId, bundleSha256Match, fileChecks };
}
