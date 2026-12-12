// The old page boots in the VM harness and hands out the names its tests reached for.
// These tests stood in integration/boot.test.ts, whose other tests are the engine's and now run from core alone (the
// test ledger, Post-v1.1.0, MIGRATION.md section 6, decision 24). They boot the old page and go with it at the delete
// step; tests/measure/rn-migration_test-ledger.md names what stands in for them.
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { loadApp } from '../support/app.ts';

const IA = loadApp();

test('the app boots and exports buildProgram, refreshProgram and raceAlignment', () => {
  assert.equal(typeof IA.buildProgram, 'function');
  assert.equal(typeof IA['refreshProgram'], 'function');
  assert.equal(typeof IA['raceAlignment'], 'function');
});
