// The run's code on the old page, on the lattice: every keyed NSW run's chip on the day and on the strip, renamed or not.
// This test stood in sweeps/run-session-class.test.ts, whose other tests are the engine's and now run from core alone
// (the OPEN split, Post-v1.1.0, MIGRATION.md section 6, decisions 24 and 28). It boots the old page and goes with it at
// the delete step; tests/measure/rn-migration_test-ledger.md names what stands in for it.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { loadApp, pinClock } from '../support/app.ts';
import * as X from '../support/run-session-class.ts';
const NOON = new Date(2026, 9, 11, 12, 0, 0);
const IA = loadApp();
pinClock(IA, NOON);
const buildAll = (L: X.FamCfg[]) => L.map(e => ({ fam: e.fam, cfg: e.cfg, prog: IA.buildProgram(X.clone(e.cfg)) }));

test('the chip lattice: every keyed NSW run wears its ruled chip on the day and the strip, renamed or not', () => {
  // B0, B1, B2, B4
  const L = X.chipLattice(), CA = X.chipAudit(X.chipReaders(IA), buildAll(L));
  assert.equal(L.length, 180);
  assert.ok(CA.nsw > 0 && CA.unkeyed > 0);
  assert.deepEqual(CA.day, []);
  assert.deepEqual(CA.strip, []);
  assert.ok(CA.relabels > 0);
  assert.deepEqual(CA.relabel, []);
});
