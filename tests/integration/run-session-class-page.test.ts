// The run's class and code on the old page: the chip a run wears on the day and on the planned dose strip
// (runSessionCode, dayCode, _doseStripHTML), read off the page's own script.
// These tests stood in integration/run-session-class.test.ts, whose other tests are the engine's (the key on every
// card, the readers that go by key, the label swap) and core's run class, and now run with no page (the OPEN split,
// Post-v1.1.0, MIGRATION.md section 6, decisions 24 and 28). They boot the old page and go with it at the delete step;
// tests/measure/rn-migration_test-ledger.md names what stands in for them.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { loadApp, pinClock, fixtures } from '../support/app.ts';
import * as X from '../support/run-session-class.ts';
import type { Cfg, Program } from '@ia/core';
const { clone } = X;

const NOON = new Date(2026, 9, 11, 12, 0, 0);
const IA = loadApp();
pinClock(IA, NOON);
const R = X.chipReaders(IA);
const build = (fam: string, cfg: Cfg): { fam: string; cfg: Cfg; prog: Program } => ({ fam, cfg, prog: IA.buildProgram(clone(cfg)) });

// ── the chip and the run history ────────────────────────────────────────────────────────────────────────────────────
test('both label eras of the LI and the SI, plain, Taper and re-entry, wear one chip and class as one in the run history', () => {
  // A1, A2
  const ERAS = [{ old: 'Continuous High Intensity (CHI)', now: 'Long Interval (LI)', chip: 'LI', cls: 'Tempo' },
    { old: 'Interval (INT)', now: 'Short Interval (SI)', chip: 'SI', cls: 'Interval' }];
  for (const e of ERAS) for (const sfx of ['', ' — Taper', ' (re-entry)', ' — Taper (re-entry)']) for (const lab of [e.old + sfx, e.now + sfx]) {
    for (const t of [undefined, 'run']) assert.equal(R.CODE(lab, null, t), e.chip, lab + ' ' + t);
    assert.equal(R.RC(lab), e.cls, lab);
  }
});

test('a bike or swim CHI or INT, plain or Taper, keeps its CHI or INT chip', () => {
  // A3
  for (const t of ['bike', 'swim']) for (const sfx of ['', ' — Taper'])
    for (const [lab, w] of [['Continuous High Intensity (CHI)', 'CHI'], ['Interval (INT)', 'INT']]) assert.equal(R.CODE(lab + sfx, null, t), w, t + ' ' + lab + sfx);
});

test('NRC keeps its codes: Speed Run — Intervals wears INT, and both Speed Runs class as Interval', () => {
  // C1
  assert.equal(R.CODE('Speed Run — Intervals'), 'INT');
  assert.equal(R.RC('Speed Run — Intervals'), 'Interval');
  assert.equal(R.RC('Speed Run — Tempo'), 'Interval');
});

// the chip sample: per injury mode (none, halfstep, easy) a dated pace goal, a mile goal with a swim, run_base on the
// frequency plan, run_base 55+, and an NRC 10K with a bike
const CHIP: { fam: string; cfg: Cfg; prog: Program }[] = [];
for (const inj of [null, X.INJ.halfstep, X.INJ.easy]) {
  const put = (fam: string, c: Cfg) => { if (inj) c.injury = clone(inj); CHIP.push(build(fam, c)); };
  put('pace', X.paceCfg('C', X.PACE, '', ['sun', 'wed'], 3, 3, true));
  put('pace', X.paceCfg('C', X.MILE, 'swim', ['sun'], 1, 3, true));
  put('run_base freq', X.runBaseFreq('C', '', 'intermediate', ['sun', 'wed'], 24865, false, true));
  put('run_base 55+', X.runBase55('event', '0.1', '', ['sun', 'wed'], true));
  put('NRC', Object.assign(clone(fixtures.HALF_MANNY), { cardioTypes: ['run', 'bike'], cardioGoals: { run: { id: 'run_10k', label: 'run_10k' },
    bike: { id: 'bike_base', label: 'Bike' } }, restDays: ['sun'], seed: 76308 }));
}
const CA = X.chipAudit(R, CHIP);

test('every keyed NSW run wears its ruled chip on the day and on the planned dose strip', () => {
  // B0, B1, B2
  assert.ok(CA.nsw > 0 && CA.unkeyed > 0, CA.nsw + ' keyed, ' + CA.unkeyed + ' unkeyed');
  assert.deepEqual(CA.day, []);
  assert.deepEqual(CA.strip, []);
  for (const k of ['chi LI', 'int SI', 'trial TEST']) assert.ok(CA.byKey[k] > 0, k + ' reached');
});

test('a keyed LI or SI renamed to the other\'s name, either era, or to a name no scan knows keeps its key\'s chip', () => {
  // B4
  assert.ok(CA.relabels > 0);
  assert.deepEqual(CA.relabel, []);
});
