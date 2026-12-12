// The clock format on the old page's wizard: the mile it seeds from logged runs.
// These tests stood in integration/clock-format.test.ts, whose other tests are the engine's and now run from core alone (the
// test ledger, Post-v1.1.0, MIGRATION.md section 6, decision 24). They boot the old page and go with it at the delete
// step; tests/measure/rn-migration_test-ledger.md names what stands in for them.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { loadAppAt } from '../support/pace-clock-page.ts';
const IA = loadAppAt(new Date(2026, 9, 11, 12, 0, 0));

test('the wizard seeds a mile from logged runs as carried minutes and seconds', () => {
  // mileSec -> minutes, seconds by hand: 59.5 -> 1:0; 419.6 -> 7:0; 450.4 -> 7:30; 479.4 -> 7:59; 479.5 -> 8:0;
  // 3599.5 -> 60:0. The site floors the minutes off the raw value, rounds the remainder and carries its own 60.
  const SEED = [[59.5, '1', '0'], [419.6, '7', '0'], [450.4, '7', '30'], [479.4, '7', '59'], [479.5, '8', '0'], [3599.5, '60', '0']];
  IA.eval('var __wdSaved = { cg: WD.cardioGoals, seed: WD._seed, ap: WD._seedApplied };');
  try {
    for (const [ms, wm, ws] of SEED) {
      IA.eval(`WD.cardioGoals = { run: {} }; WD._seed = { mileSec: ${ms} };`);
      try {
        IA.eval('applySeedData()');
      } catch {
        // the wizard re-render after the write is DOM work the harness does not carry; the fields are written first
      }
      const g = JSON.parse(IA.eval('JSON.stringify(WD.cardioGoals.run)'));
      assert.equal(g.mileBestMins + ':' + g.mileBestSecs, wm + ':' + ws, `seeded mile ${ms} s`);
    }
  } finally {
    IA.eval('WD.cardioGoals = __wdSaved.cg; WD._seed = __wdSaved.seed; WD._seedApplied = __wdSaved.ap;');
  }
});
