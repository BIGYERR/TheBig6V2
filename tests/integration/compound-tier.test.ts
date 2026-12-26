// The compound tier: _compoundTier ranks a movement 0 to 3, and tier 3 is a loaded compound the session budget never
// trims, the swap sheet tags Heavy compound and the load note measures a swap against. Ruling D89 (V200): a drill
// declared family 'core' in _AUX_FAMILY is a core drill, never a loaded compound (the clause in _compoundTier returns
// 0). _isCompound is untouched, so _itemCost still prices Pallof press as a compound; only the skip and the two copy
// readers moved. D96's tier-3 controls hold. The record is in the handoff and tests/measure/v200_rulings/.
//
// The counterfactual is the app with the one clause line removed (tests/support/session-budget.js variant()). Its
// HALF_MANNY digest is a golden value in tests/snapshots/compound-tier.json (the legacy MANNY_CORE_OFF_DIGEST_BY_VERSION
// row, current).
//
// Oracles are typed by hand: the 23 declared-core names, the D96 control tiers, the load note sentence, the ruled card
// shape on the 49-config lattice (one cell: HALF_MANNY W11 Monday, Pallof press to Plank shoulder taps).
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { coreCopy, coreScript, count, loadCore, pinClock, fixtures, weekGrid, progDigest } from '../support/core-engine.ts';
import type { CoreCopy } from '../support/core-engine.ts';
import { matchSnapshot } from '../support/snapshot.ts';
import * as SB from '../support/session-budget.ts';
import type { App } from '../support/core-engine.ts';
import type { Cfg } from '@ia/core';
const { clone, DAYS } = SB;
// The engine from core alone, and the engine with the clause taken out (the OPEN split, Post-v1.1.0). The page's swap
// sheet, its load note and its swap and add lists on both are read, on the old page, by compound-tier-page.test.ts.
const countIn = (t: string): number => count(coreScript(), t);
const engineOf = (copy?: CoreCopy): App => { const X = loadCore(copy ? { copy } : {}); pinClock(X, SB.CLOCK); return X; };
let noClauseCopy: CoreCopy | undefined;
const noClause = (): CoreCopy => (noClauseCopy ??= coreCopy('no-core-clause', [[CLAUSE, '']]));

const CLAUSE = "  if(_auxFamily(name)==='core') return 0;\n";
const IA = engineOf();
const MO = engineOf(noClause());
const fn = (X: App, n: string) => X.eval(n);
const T = (n: string) => fn(IA, '_compoundTier')(n);

// Typed off the _AUX_FAMILY literal once: the names the author filed as family 'core'.
const CORE23 = ['Ab wheel rollouts', 'Bird dogs', 'Dead bugs', 'Dead bug (slow tempo)', 'Garhammer raises', 'Hanging knee raises',
  'Hanging leg raises', 'Hanging hold', 'L-sit hold', 'McGill curl-up', 'Pallof press', 'Plank hold', 'RKC plank', 'Side plank',
  'Superman', 'Toes-to-bar', 'Windshield wipers', 'Cable woodchoppers', 'Landmine rotations', 'Medicine ball rotary toss',
  'Standing torso rotations (slow)', 'Side plank thread-the-needle', 'Band woodchopper (door anchor)',
  // D241 (v0.242.0): two of these are presses by _isCompound's words ('Hollow hold dumbbell press', 'Wall-press dead bug'),
  // so the clause is what keeps them tier 0.
  'Wall-press dead bug', 'Hollow hold dumbbell press', 'Overhead sit-up', 'V-ups', 'Farmer march', 'Russian twist (heels down)'];

test('the 29 names declared core in _AUX_FAMILY are the hand table, and every one is tier 0 (23 until D241)', () => {
  // A0a, A0b, A1, A2
  const fam = IA.eval('_AUX_FAMILY');
  const declared = Object.keys(fam).filter((n) => fam[n] === 'core');
  assert.equal(declared.length, 29);
  assert.deepEqual(declared.slice().sort(), CORE23.slice().sort());
  assert.deepEqual(CORE23.filter((n) => T(n) !== 0), []);
  assert.equal(T('Pallof press'), 0);
});

test("D96's controls keep their tiers: the ruling selects a family, it deletes no tier", () => {
  // B1, B2, B3
  const CTRL: [string, number][] = [['Jump squats', 3], ['TRX row (if available)', 3], ['Straight-arm pulldown', 3], ['Back squat', 3], ['Bench press', 3],
    ['Overhead press', 3], ['Barbell row', 3], ['Barbell deadlift', 3], ['Dumbbell bench press', 2], ['Chinups', 1], ['Band pull-apart', 1]];
  for (const [n, t] of CTRL) assert.equal(T(n), t, n);
});

test('the clause lives in _compoundTier, not _isCompound: Pallof press is still a compound to _isCompound', () => {
  // C1, C2a, C2b, C2c
  assert.equal(!!IA.eval('_isCompound')('Pallof press'), true);
  assert.equal(countIn(CLAUSE), 1);
  assert.ok(String(IA.eval('_compoundTier')).includes(CLAUSE.trim()));
  assert.ok(!String(IA.eval('_isCompound')).includes('_auxFamily'));
});

test("HALF_MANNY without the clause matches tests/snapshots/compound-tier.json", () => {
  // F1a (the legacy MANNY_CORE_OFF_DIGEST_BY_VERSION row, current)
  const a = progDigest(MO.buildProgram(clone(fixtures.HALF_MANNY))), b = progDigest(engineOf(noClause()).buildProgram(clone(fixtures.HALF_MANNY)));
  assert.equal(a, b, 'the counterfactual equals itself on two loads');
  matchSnapshot('compound-tier', { halfMannyWithoutTheCoreClause: a });
});

// ── the 49-config lattice: HALF_MANNY plus six tiers x two foci x two experiences x two seeds, lift only ───────────
const CFGS: Cfg[] = [clone(fixtures.HALF_MANNY)];
for (const e of ['commercial', 'home_full', 'crossfit', 'home_basic', 'bodyweight', 'minimal'] as const) for (const f of ['balanced', 'support_prevention'] as const)
  for (const x of ['intermediate', 'advanced'] as const) for (const sd of [4242, 9001]) {
    CFGS.push({ name: 'L', primaryPath: 'lift', cardioTypes: [], cardioGoals: {}, eventTargeted: false, raceDate: null, liftingFocus: f, experience: x,
      ageBracket: '18-35', equipment: e, unit: 'lbs', restDays: ['sun'], days: DAYS.slice(), bench: 135, squat: 155, deadlift: 185, seed: sd });
  }
const BEFORE = 'Core — Anti-Rotation[Pallof press]', AFTER = 'Core — Anti-Rotation[Plank shoulder taps]';
const L = { lines: 0, changed: [] as string[], pallof: 0, coreLost: 0, lenMismatch: 0, other: [] as string[] };
CFGS.forEach((cfg, ci) => {
  const pc = IA.buildProgram(clone(cfg)), pm = MO.buildProgram(clone(cfg));
  const gc = weekGrid(pc).split('\n'), gm = weekGrid(pm).split('\n');
  if (gc.length !== gm.length) L.lenMismatch++;
  L.lines += gm.length;
  for (let i = 0; i < Math.min(gc.length, gm.length); i++) {
    if (/Pallof press/.test(gm[i])) L.pallof++;
    if (gc[i] === gm[i]) continue;
    const [hb, rb] = gm[i].split(' :: '), [ha, ra] = gc[i].split(' :: ');
    const bb = (rb || '').split(' | '), aa = (ra || '').split(' | ');
    const diff = [];
    for (let k = 0; k < Math.max(bb.length, aa.length); k++) if (bb[k] !== aa[k]) diff.push(k);
    const ruled = hb === ha && bb.length === aa.length && diff.length === 1 && bb[diff[0]] === BEFORE && aa[diff[0]] === AFTER;
    if (!ruled) L.other.push('cfg' + ci + ' :: ' + gm[i] + '  -->  ' + gc[i]);
    L.changed.push('cfg' + ci + ' ' + hb.split(' ').slice(0, 2).join(' '));
    if (aa.filter((s) => /^Core/.test(s)).length < bb.filter((s) => /^Core/.test(s)).length) L.coreLost++;
  }
});

test('on the 49-config lattice no cell moves since D241 (HALF_MANNY W11 Monday did until then), and no day loses a core section', () => {
  // D241 (v0.242.0) reshuffled HALF_MANNY's core and accessory draws; W11 Monday's Pallof press no longer meets the budget,
  // so the clause decides no cell here. Its effect is held by the tier table above and the swap tag test.
  // F2a, F2b, F2c, F3, F4a, F4b, F4c, F5
  assert.equal(CFGS.length, 49);
  assert.equal(L.lines, 1798);
  assert.equal(L.lenMismatch, 0);
  // 35 until D363 (v1.13.0): HALF_MANNY's week 6 Friday, the day before a long run, takes one in a carry's place.
  assert.equal(L.pallof, 36, 'cells carrying Pallof press without the clause');
  assert.deepEqual(L.changed, []);
  assert.deepEqual(L.other, []);
  assert.equal(L.coreLost, 0);
});
