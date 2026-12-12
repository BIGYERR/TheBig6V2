// Swim: the swim time goal's clock, the goal sheet, the required current time, and the program sizer. Rulings:
//   D110a one rate on one clock: the weekly split gain is the program sizer's 4 / 3 / 2 s per 100 x the age scale; a goal
//         not faster than the current split holds; the repeat split is the week's split less 2 s (guide A p12); the
//         notes quote the block target, the goal met line, the default anchor line, and guide A's cap of 8;
//   D144  the 100 goal anchors on a 500 (its pace moved by the 100 gap), floored at the anchor; its copy says "this
//         week's 500 pace"; the goal sheet carries each current time to where it lives;
//   M2    a current time is required (the 500 always, the 100 on a 100 goal), and must be a real time;
//   D157  the sizer reads the same total-seconds clock as the engine: seconds typed alone count, 0:00 is absent;
//   D183  the wizard's pace line reads "<time> is <pace> per 100 <unit>."
// The record is in the handoff and tests/measure/ (v212, v218).
//
// Oracles, typed by hand (tests/support/swim.js): the wizard contract, the rate table, the hand model, guide A's worked
// example, the sentences, the sizer's hand row and the m:ss twins of every seconds-only entry. This file runs each
// claim on hand fixtures and a sample of each lattice; tests/sweeps/swim.test.js runs the lattices whole. Swimmer B's
// rebuilt program digest is the golden value in tests/snapshots/swim.json (coach's surgery print, a0f2e847ed9473d7).
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { loadCore, pinClock, progDigest } from '../support/core-engine.ts';
import { matchSnapshot } from '../support/snapshot.ts';
import * as S from '../support/swim.ts';
import type { CardioGoal, Cfg, Day, Program } from '@ia/core';
const { clone } = S;

const NOON = new Date(2026, 9, 11, 12, 0, 0);
const IA = loadCore();
pinClock(IA, NOON);
const build = (cfg: Cfg): Program => IA.buildProgram(clone(cfg));
const fresh = () => { const A = loadCore(); pinClock(A, NOON); return A; };

test('a swim time program equals itself built twice', () => {
  const c = S.swimCfg({ goal: 'swim_100_time', exp: 'intermediate', age: '18-35', base: 90, b500: 500, tgt: 80, unit: 'yd', seed: 76308 });
  assert.equal(progDigest(build(c)), progDigest(build(c)));
});

// ── the clock (D110a, D144) ─────────────────────────────────────────────────────────────────────────────────────────
const LAT = S.swimLattice();
const SAMPLE = LAT.filter((_, i) => i % 7 === 0);
const CK = S.clockAudit(IA, SAMPLE);

test('the sample reaches every kind of goal: faster, at or slower than current, out of reach, no current time, a 0:00 entry', () => {
  // L0
  const { R } = CK;
  assert.equal(R.builds, SAMPLE.length);
  assert.ok(R.ints >= R.builds * 3, R.ints + ' INT cards');
  for (const k of ['faster', 'slower', 'damp', 'blank', 'rawZero', 'steps', 'w1F', 'w1S'] as (keyof S.ClockTally)[]) assert.ok(R[k] > 0, k);
});

test('week 1 prints the anchor split, every split is on the hand model, and every step is within the rate', () => {
  // R1, R3a, R3b, R3c
  assert.deepEqual(CK.bad.r1, []);
  assert.deepEqual(CK.bad.r3a, []);
  assert.deepEqual(CK.bad.r3b, []);
  assert.deepEqual(CK.bad.r3c, []);
});

test('every repeat split is the printed split less 2 s, in the detail and in the Main set (guide A p12)', () => {
  // R2
  assert.deepEqual(CK.bad.r2, []);
});

test('a goal at or slower than current holds at the anchor, and every INT note says so, and no other', () => {
  // R4, N2
  assert.ok(CK.R.met > 0 && CK.R.metCards > 0);
  assert.deepEqual(CK.bad.r4, []);
  assert.deepEqual(CK.nbad.n2, []);
  assert.equal(CK.N.metNote, CK.R.met);
});

test('an out-of-reach goal\'s note names a block target that a card of the same program prints', () => {
  // N1
  assert.deepEqual(CK.nbad.n1, []);
  assert.equal(CK.N.dampNote, CK.R.damp);
});

test('with no current time every INT note opens with the default anchor line, and with one entered none says "No current"', () => {
  // N3
  assert.deepEqual(CK.nbad.n3, []);
  assert.equal(CK.N.anchorProgs, CK.R.blank);
  assert.equal(CK.N.zeroEntry, CK.R.rawZero);
});

test('no swim note says build to 10 or cap at 10, both rep notes say build to 8, and no note carries a dash', () => {
  // N4, N5
  const N = clone(CK.N), nbad = { n4: CK.nbad.n4.slice(), n5: CK.nbad.n5.slice() };
  for (const [lbl, c] of S.distanceGoals([76308])) S.auditNotes(build(c), lbl, N, nbad);
  assert.deepEqual(nbad.n4, []);
  assert.deepEqual(nbad.n5, []);
  assert.ok(N.cap8Time > 0 && N.cap8Dist > 0 && N.swimNotes > 0);
});

test('guide A p12\'s worked example: a 500 in 10:30 is a 2:06 split and a 2:04 repeat in week 1', () => {
  // R1k
  const w1 = S.intCards(build(S.swimCfg({ goal: 'swim_500_time', exp: 'intermediate', age: '18-35', base: 630, tgt: 540, unit: 'yd', seed: 76308 }))).find(x => x.w === 1);
  assert.ok(w1);
  const det = String(w1.c.detail || '');
  assert.equal((det.match(S.DET_SPLIT) || [])[1], '2:06');
  assert.equal((det.match(S.DET_REP) || [])[2], '2:04');
});

test('buildProgram leaves a swim time cfg byte-identical', () => {
  // L:691f71a2 (CP)
  const c = S.swimCfg({ goal: 'swim_500_time', exp: 'beginner', age: '18-35', base: 390, tgt: 450, unit: 'yd', seed: 76308 });
  const before = JSON.stringify(c); IA.buildProgram(c);
  assert.equal(JSON.stringify(c), before);
});

test('every distance swim INT note, alone or beside a run, is the distance note: build to 8', () => {
  // P1n
  const A = S.distanceNoteAudit(IA, S.otherGoals(['intermediate'], [76308]));
  assert.ok(A.n > 0);
  assert.deepEqual(A.bad, []);
});

// ── the 100 goal anchors on a 500 (D144) ────────────────────────────────────────────────────────────────────────────
test('a 100 goal with a 10:16 500, a 1:30 current 100 and a 1:20 goal: week 1 is 2:03 (616 / 5) with a 2:01 repeat, on the hand line', () => {
  // D1 (both rows)
  const p = build(S.goal100({ base500Mins: '10', base500Secs: '16', baseMins: '1', baseSecs: '30', targetMins: '1', targetSecs: '20' }));
  const tw = Object.keys(p.weeks).length, s = S.splitsOf(p), w1 = s.find(x => x.w === 1)!;
  assert.deepEqual([w1.s, w1.r], ['2:03', '2:01']);
  const E = 616 / 5, gap = 90 - 80, r = Math.min(gap / tw, 3);
  assert.ok(s.length >= 3);
  for (const x of s) assert.ok(Math.abs(S.secs(x.s) - (E - r * (x.w - 1))) <= 0.55, 'W' + x.w + ' ' + x.s);
  const byW = new Map(); s.forEach(x => { if (!byW.has(x.w)) byW.set(x.w, S.secs(x.s)); });
  const ws = [...byW.keys()].sort((a, b) => a - b);
  for (let i = 1; i < ws.length; i++) if (ws[i] === ws[i - 1] + 1) assert.ok(byW.get(ws[i - 1]) - byW.get(ws[i]) <= 3);
  assert.equal(S.handClock(E - gap), '1:53');
});

test('a 100 goal slower than the current 100 holds at 2:03 with the goal met note', () => {
  // D2
  const s = S.splitsOf(build(S.goal100({ base500Mins: '10', base500Secs: '16', baseMins: '1', baseSecs: '20', targetMins: '1', targetSecs: '30' })));
  assert.ok(s.length >= 3);
  for (const x of s) { assert.equal(x.s, '2:03'); assert.ok(x.n.indexOf(S.GOAL_MET_NOTE) >= 0); }
});

test('a 100 goal with no 500 on file starts from the 2:00 default and says so; with no 100 either it holds there', () => {
  // D3 (both rows)
  const LINE = 'No current 500yd time was entered. This split starts from the intermediate default of 2:00/100, not from your own time. ';
  const s = S.splitsOf(build(S.goal100({ baseMins: '1', baseSecs: '30', targetMins: '1', targetSecs: '20' })));
  assert.ok(s.length >= 3); assert.equal(s[0].s, '2:00');
  for (const x of s) assert.equal(x.n.indexOf(LINE), 0);
  const s2 = S.splitsOf(build(S.goal100({ targetMins: '1', targetSecs: '20' })));
  assert.ok(s2.length >= 3);
  for (const x of s2) { assert.equal(x.s, '2:00'); assert.equal(x.n.indexOf(LINE + S.GOAL_MET_NOTE), 0); }
});

test('a 100 goal\'s card says "two seconds under this week\'s 500 pace"; a 500 goal\'s keeps "goal split"; no dash', () => {
  // D6
  const all100 = LAT.filter(o => o.goal === 'swim_100_time').slice(0, 10).flatMap(o => S.intCards(build(S.swimCfg(o))).map(x => x.c));
  const all500 = LAT.filter(o => o.goal === 'swim_500_time').slice(0, 10).flatMap(o => S.intCards(build(S.swimCfg(o))).map(x => x.c));
  assert.ok(all100.length > 0 && all500.length > 0);
  const MAIN100 = /^\d+ x 100(?:yd|m) at \d+:\d\d\/100\. Two seconds under this week's 500 pace of \d+:\d\d\/100\. /;
  for (const c of all100) {
    const m = (c.segments || []).find(z => /main/i.test(z.label || ''));
    assert.ok(m && MAIN100.test(m.text || '') && !S.DASH(m.text || ''), String(m && m.text));
    assert.ok(String(c.detail).indexOf("Two seconds under this week's 500 pace of") >= 0 && !/goal split/.test(c.detail));
  }
  for (const c of all500) assert.ok(String(c.detail).indexOf("Slightly faster than this week's goal split of") >= 0 && !/500 pace/.test(c.detail));
});

test('an out-of-reach 100 goal names the goal as "0:50 for 100yd", week 5 splits 1:51 (123.2 less 4 x 3), and the note quotes it', () => {
  // D7, D8 (both rows)
  const s = S.splitsOf(build(S.goal100({ base500Mins: '10', base500Secs: '16', baseMins: '1', baseSecs: '30', targetMins: '0', targetSecs: '50' })));
  assert.ok(s.length >= 3);
  for (const x of s) {
    assert.ok(x.n.indexOf('Your full goal of 0:50 for 100yd needs more weeks than this block has.') >= 0);
    assert.ok(x.n.indexOf('The target for this block is 1:51/100.') >= 0);
  }
  assert.equal(s.find(x => x.w === 5)!.s, '1:51');
});

test('the 100 goal floor: a gap at or past the advanced default holds at 1:35 with a 1:33 repeat, the anchor line and the goal met note', () => {
  // FL1 (both rows)
  const LINE = 'No current 500yd time was entered. This split starts from the advanced default of 1:35/100, not from your own time. ';
  for (const [cm, cs] of [['2', '40'], ['2', '35']]) {
    const s = S.splitsOf(build(S.goal100({ baseMins: cm, baseSecs: cs, targetMins: '1', targetSecs: '0' }, 'advanced')));
    assert.ok(s.length >= 3);
    for (const x of s) { assert.deepEqual([x.s, x.r], ['1:35', '1:33']); assert.equal(x.n.indexOf(LINE + S.GOAL_MET_NOTE), 0); }
  }
});

test('a seconds-only goal (0:55, minutes box empty) builds a progression from 1:00', () => {
  // GT1
  const s = S.splitsOf(build(S.goal100({ base500Mins: '5', base500Secs: '0', baseSecs: '58', targetSecs: '55' })));
  assert.ok(s.length >= 3);
  assert.deepEqual([s[0].w, s[0].s], [1, '1:00']);
  assert.ok(S.secs(s[s.length - 1].s) < 60);
});

test('a seconds-only current 100 (0:58) is read as entered: the gap applies, no goal met note, no "No current"', () => {
  // SO1
  const c = S.swimCfg({ goal: 'swim_100_time', exp: 'intermediate', age: '18-35', b500: 300, tgt: 55, unit: 'yd', seed: 76308, raw: { baseMins: '', baseSecs: '58' } });
  const s = S.splitsOf(build(c));
  assert.equal(s.find(x => x.w === 1)!.s, '1:00');
  assert.ok(S.secs(s[s.length - 1].s) < 60);
  assert.ok(!s.some(x => x.n.indexOf(S.GOAL_MET_NOTE) >= 0) && !s.some(x => /No current/.test(x.n)));
});

// ── the sizer reads the engine's clock (D157) ───────────────────────────────────────────────────────────────────────
const LEN = S.sizer(IA);
const lenEq = (a: S.Sized, b: S.Sized) => a.weeks === b.weeks && a.warning === b.warning;
const weeksOf = (cfg: Cfg) => { const c = clone(cfg), before = JSON.stringify(c), p = IA.buildProgram(c); return { p, pure: JSON.stringify(c) === before }; };

test('the unit entry, 0:55 against 0:59 typed as seconds alone, sizes as its m:ss twin: "needs 7 weeks" warned, 8 weeks built', () => {
  // U1, U2
  const e = LEN(S.UNIT, 'advanced', '18-35'), t = LEN(S.UNIT_TWIN, 'advanced', '18-35');
  // by hand: gap 59 - 55 = 4 s/100; advanced 18-35 gains 2 s/100/week; ceil(4 / 2) = 2; round(2 x 1.25) + 4 = 7
  assert.ok(String(e.warning).includes('100 Time (0:55/100yd) needs 7 weeks'), String(e.warning));
  assert.ok(lenEq(e, t));
  const be = weeksOf(S.sizerCfg({ g: S.UNIT, exp: 'advanced', age: '18-35' })), bt = weeksOf(S.sizerCfg({ g: S.UNIT_TWIN, exp: 'advanced', age: '18-35' }));
  assert.equal(be.p.totalWeeks, bt.p.totalWeeks);
  assert.equal(JSON.stringify(be.p.weeks), JSON.stringify(bt.p.weeks));
  assert.ok(be.pure && bt.pure);
  assert.deepEqual([be.p.totalWeeks, e.weeks], [8, 8]);
});

test('every seconds-only sizer entry sizes as its m:ss twin, weeks and warning byte for byte (advanced, 18-35)', () => {
  // L1 (a sample: one experience and age; the sweep runs all nine)
  let n = 0;
  for (const goal of Object.keys(S.SIZER_TIMES)) for (const t of S.SIZER_TIMES[goal].T) for (const c of S.SIZER_TIMES[goal].C) {
    const lt = LEN(S.sizerGoal(goal, t, c, 'mss', 'mss'), 'advanced', '18-35');
    for (const tf of S.FORMS) for (const cf of S.FORMS) {
      if (tf === 'mss' && cf === 'mss') continue;
      n++;
      const le = LEN(S.sizerGoal(goal, t, c, tf, cf), 'advanced', '18-35');
      assert.ok(lenEq(le, lt), `${goal} ${t}/${c} ${tf}/${cf}: ${le.weeks} "${le.warning}" vs ${lt.weeks} "${lt.warning}"`);
    }
  }
  assert.equal(n, 8 * (63 + 42));
});

test('every seconds-only full build equals its m:ss twin, and buildProgram leaves the cfg byte-identical (a sample)', () => {
  // L2 (a sample: intermediate 18-35, one time pair per goal; the sweep runs the 192-build lattice)
  const PAIRS: Record<string, [number, number]> = { swim_100_time: [55, 59], swim_500_time: [420, 480] };
  for (const goal of Object.keys(PAIRS)) for (const mix of ['swim', 'run+swim']) {
    const [t, c] = PAIRS[goal], tw = weeksOf(S.sizerCfg({ g: S.sizerGoal(goal, t, c, 'mss', 'mss'), exp: 'intermediate', age: '18-35', mix }));
    assert.ok(tw.pure);
    for (const [tf, cf] of [['undef', 'mss'], ['mss', 'undef'], ['undef', 'undef'], ['empty', 'empty']]) {
      const e = weeksOf(S.sizerCfg({ g: S.sizerGoal(goal, t, c, tf, cf), exp: 'intermediate', age: '18-35', mix }));
      assert.ok(e.pure);
      assert.equal(e.p.totalWeeks, tw.p.totalWeeks, `${goal} ${mix} ${tf}/${cf}`);
      assert.equal(JSON.stringify(e.p.weeks), JSON.stringify(tw.p.weeks), `${goal} ${mix} ${tf}/${cf}`);
    }
  }
});

test('a 0:00 target sizes as no target (no time label), and a 0:00 current time as no current time', () => {
  // Z1
  let n = 0;
  for (const goal of ['swim_100_time', 'swim_500_time']) for (const exp of ['beginner', 'intermediate', 'advanced'] as const) for (const age of ['18-35', '55+']) {
    const base = goal === 'swim_100_time' ? { baseMins: '1', baseSecs: '5', base500Mins: '6', base500Secs: '0' } : { baseMins: '8', baseSecs: '0' };
    const absT = Object.assign({ id: goal, label: goal, swimUnit: 'yd' }, base), la = LEN(absT, exp, age);
    for (const z of S.ZERO_TARGETS) {
      n++;
      const lz = LEN(Object.assign({}, absT, z), exp, age);
      assert.ok(lenEq(lz, la) && !/\(\d+:\d+\//.test(String(lz.warning || '')), `${goal} ${exp} ${age} target ${JSON.stringify(z)}`);
    }
    const tgt = goal === 'swim_100_time' ? { targetMins: '0', targetSecs: '55' } : { targetMins: '6', targetSecs: '30' };
    const absC = Object.assign({ id: goal, label: goal, swimUnit: 'yd' }, tgt, goal === 'swim_100_time' ? { base500Mins: '6', base500Secs: '0' } : {}), lc = LEN(absC, exp, age);
    for (const z of S.ZERO_CURRENTS) { n++; assert.ok(lenEq(LEN(Object.assign({}, absC, z), exp, age), lc), `${goal} ${exp} ${age} current ${JSON.stringify(z)}`); }
  }
  assert.equal(n, 120);
});
