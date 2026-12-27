import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  archiveEvidenceBundle,
  getEsignFlowStatus,
  listEsignFlows,
  normalizeProviderStatus,
  saveEsignLedger,
  verifyEvidenceSeal,
} from '../dist/core/engine.js';
import { apply, inject, name } from '../dist/plugin/index.js';

test('esign-track unified state machine, >48h overdue reminder & SHA-256 seal tamper detection', () => {
  assert.equal(normalizeProviderStatus('WAIT_SIGN'), 'signing');
  assert.equal(normalizeProviderStatus('FINISH'), 'completed');

  const dir = mkdtempSync(join(tmpdir(), 'dsh-esign-track-'));
  try {
    const ledgerPath = join(dir, 'ledger.json');
    saveEsignLedger(ledgerPath, {
      schemaVersion: 1,
      flows: [
        {
          flowId: 'flow_001',
          provider: 'esignbao',
          contractTitle: '年度技术服务协议',
          status: 'signing',
          createdAt: '2026-12-20T09:00:00Z',
          signers: [
            { name: '甲方代表', organization: '示例科技', signed: true, sentAt: '2026-12-20T09:00:00Z', signedAt: '2026-12-20T11:00:00Z' },
            { name: '乙方代表', organization: '协作伙伴', signed: false, sentAt: '2026-12-20T09:00:00Z' },
          ],
        },
      ],
    });

    const listed = listEsignFlows({ ledgerPath, nowIso: '2026-12-23T09:00:00Z' });
    assert.equal(listed.overdueReminders.length, 1);
    assert.equal(listed.overdueReminders[0].pendingHours, 72);

    const status = getEsignFlowStatus({ ledgerPath, flowId: 'flow_001', nowIso: '2026-12-23T09:00:00Z' });
    assert.equal(status.signedCount, 1);
    assert.equal(status.pendingSigners.length, 1);

    const contractFile = join(dir, 'contract.pdf');
    writeFileSync(contractFile, 'PDF-SIGNED-CONTRACT-BYTES', 'utf8');
    const archiveDir = join(dir, 'archive');
    archiveEvidenceBundle({ ledgerPath, flowId: 'flow_001', archiveDir, contractFilePath: contractFile });

    const manifestPath = join(archiveDir, 'flow_001', 'evidence-manifest.json');
    const verified = verifyEvidenceSeal(manifestPath);
    assert.equal(verified.valid, true);

    // Tamper check
    writeFileSync(join(archiveDir, 'flow_001', 'contract.pdf'), 'TAMPERED', 'utf8');
    const tampered = verifyEvidenceSeal(manifestPath);
    assert.equal(tampered.valid, false);
    assert.equal(tampered.fileChecks[0].reason, 'sha256_mismatch');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('plugin entry registers 4 tools', () => {
  assert.equal(name, 'dsh-esign-track');
  assert.deepEqual(inject, ['tools']);
  const registered = [];
  let cleanup;
  apply({
    fiber: { uid: 7, signal: { aborted: false } },
    tools: {
      register(t) {
        registered.push(t.name);
        return () => {};
      },
    },
    effect(fn) {
      cleanup = fn();
    },
  });
  assert.equal(registered.length, 4);
  cleanup();
});
