// The pace clock of a pace goal (run_pace_goal): where it starts, what it walks toward, how fast, where the block
// ends, and what the interval note says about it.
//   D100 (amended): the clock anchors on the athlete's own chart row read at the distance entered, and walks toward
//     the goal entered, read once (paceGoalTarget) for both sizing and pacing.
//   D101 and D187: one planning rate, {beginner 3, intermediate 3, advanced 2} s/mi/wk scaled by age; no 12 s/mi/wk
//     ceiling, no x2.5 multiplier; PACE_IMPROVE is its one owner and no copy calls it safe.
//   E7 and E12: a goal at or slower than the athlete's own pace holds the anchor and says so.
//   D186: the block target is the last build week's pace and the taper holds it; the note drops "needs more weeks"
//     when the goal and the block target print the same clock.
//   D2b-iii: an injury pace shift appends the PACE CLOCK sentence to whichever interval note fires.
// The lattice claims run here on a sample; tests/sweeps/pace-clock.test.js runs the whole lattice.
//
// Oracles: the hand chart and rates in tests/support/pace-clock-lattices.js, the ruled sentences typed from the
// rulings, hand clocks, and date arithmetic. The pinned PRT TING row is the ruling's after-grid, re-derived by hand.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { loadCoreAt, clone, runSessions, sessions, stripComments } from '../support/pace-clock.ts';
import type { CardioGoal, Program } from '@ia/core';
import type { ChartRow } from '../support/pace-clock-lattices.ts';
import { HAND, handRow, handRowPaceAt, paceGoal, prtTing, progression, anchorLatticeTests, appendixLatticeTests } from '../support/pace-clock-lattices.ts';
const IA = loadCoreAt(new Date(2026, 9, 11, 12, 0, 0));
/** Builds a lattice config (the lattices write them loosely, as the wizard does). */
const build = (cfg: Record<string, any>): Program => IA.buildProgram(clone(cfg));
const clock = (s: number): string => {
  const t = Math.round(s);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
};
const SI = /Short Interval \(SI\)/;
const LI = /Long Interval \(LI\)/;
const MID_DASH = /\s[—–-]\s/;

anchorLatticeTests(IA, 'sample lattice (3 levels x 3 ages x mi and km, an 8:15 mile, goals 1.5 in 10:30 and 3 in 21:30)', {
  exps: ['beginner', 'intermediate', 'advanced'],
  ages: ['18-35', '36-54', '55+'],
  units: ['mi', 'km'],
  miles: [['8', '15']],
  goals: [{ targetDist: '1.5', targetMins: '10', targetSecs: '30' }, { targetDist: '3', targetMins: '21', targetSecs: '30' }],
});

test('a 6:00 mile at a 1.5 mi goal anchors at 370.73 s/mi for a beginner exactly as for an intermediate', () => {
  // The 6:00 row: mile 360, 5K 390. 360 + 30 x ln 1.5 / ln 3.107 = 360 + 30 x 0.405465 / 1.133657 = 370.73.
  for (const exp of ['beginner', 'intermediate']) {
    const cfg = paceGoal({ targetDist: '1.5', targetMins: '9', targetSecs: '00', mileBestMins: '6', mileBestSecs: '00' }, { experience: exp });
    const pp = progression(IA, build(cfg), cfg);
    assert.ok(Math.abs(pp.ip - 370.73) < 0.005, `${exp}: ${pp.ip}`);
  }
});

// ── The pinned row: PRT TING, an 8:15 mile, 1.5 mi in 10:30, intermediate, 18-35 ──
const PINNED = paceGoal({ targetDist: '1.5', targetMins: '10', targetSecs: '30', targetTime: '10:30', mileBestMins: '8', mileBestSecs: '15', mileBestSrc: { kind: 'entered' } });
// The 8:15 mile reads the chart row halfway between 8:00 and 8:30: mile 495, 5K 535. At 1.5 mi in log distance:
// 495 + 40 x ln 1.5 / ln 3.107 = 509.3064 s/mi. Intermediate rate 3 x age 1.0. The race taper is 2 weeks, so 11 weeks
// hold 9 build weeks, 8 steps (D186): realistic = 509.3064 - 3 x 8 = 485.3 (8:05/mi), held through the taper.
const PIN = {
  weeks: 11, initial: 509.3064395186472, target: 420, gain: 3, realistic: 485.3, dampened: true,
  arr: [509.3, 506.3, 503.3, 500.3, 497.3, 494.3, 491.3, 488.3, 485.3, 485.3, 485.3],
};

test('the pinned PRT TING block: 11 weeks, anchored on the 8:15 row at 1.5 mi, walking 3 s/mi a week to 8:05/mi', () => {
  const prog = build(PINNED);
  const pp = progression(IA, prog, PINNED);
  assert.equal(prog.totalWeeks, PIN.weeks, 'sized to its goal length');
  assert.ok(Math.abs(pp.ip - PIN.initial) < 1e-9, `anchor ${pp.ip}`);
  assert.ok(Math.abs(handRowPaceAt(handRow(495), 1.5) - PIN.initial) < 1e-9, 'the hand chart gives the same anchor by its own route');
  assert.equal(pp.tp, PIN.target, '10:30 over 1.5 mi is 420 s/mi');
  assert.equal(pp.gain, PIN.gain);
  assert.equal(pp.real, PIN.realistic);
  assert.equal(pp.dampened, PIN.dampened);
  assert.deepEqual(pp.arr, PIN.arr);
});

test('the pinned block prints its clock on the cards: W1 SI 8:13, W6 SI 7:58, W10 LI 8:44, W1 long slow distance 10:59', () => {
  // Week 1 SI: 509.3 less Guide A's 16 s/mi = 493.3 -> 493 (8:13). Week 6 SI: 494.3 - 16 = 478.3 -> 478 (7:58).
  // The taper week's long interval reads 524 (8:44); week 1 LSD is the anchor row's recovery, 659 (10:59).
  const CARDS = [
    { w: 1, st: SI, tgt: 493, pace: '8:13/mi' },
    { w: 6, st: SI, tgt: 478, pace: '7:58/mi' },
    { w: 10, st: LI, tgt: 524, pace: '8:44/mi' },
    { w: 1, st: /Long Slow Distance/, tgt: 659, pace: '10:59/mi' },
  ];
  const runs = runSessions(build(PINNED));
  for (const c of CARDS) {
    const hit = runs.find((r) => r.w === c.w && c.st.test(String(r.s.subtype || '')));
    assert.ok(hit, `week ${c.w} ${c.st} exists`);
    assert.equal(hit.s.dose && hit.s.dose.tgt, c.tgt, `week ${c.w} ${c.st} dose`);
    assert.ok(String(hit.s.detail).includes(c.pace), `week ${c.w} ${c.st} prints ${c.pace}`);
    assert.equal(clock(c.tgt) + '/mi', c.pace, 'the printed pace is the clock of the prescribed seconds');
  }
});

test('the pinned block\'s dampened interval note is the ruled sentence, with no safety claim and no dash', () => {
  // The rate 3, the goal 420 s/mi = 7:00, the block target 485.3 = 8:05. D187 R4 deleted "That is the safe rate ...".
  const RULED = 'SI: Pace moves 3 seconds per mile each week. Your full goal of 7:00/mi needs more weeks than this block has. The target for this block is 8:05/mi. Hit the prescribed pace precisely.';
  const damp = runSessions(build(PINNED)).filter((r) => SI.test(String(r.s.subtype || '')) && /Pace moves|Pace capped/.test(String(r.s.note || '')));
  assert.ok(damp.length > 0, 'the dampened note fires on the pinned cfg');
  for (const { w, s } of damp) {
    assert.equal(s.note, RULED, `week ${w}`);
    assert.doesNotMatch(s.note, /physiolog/i);
    assert.doesNotMatch(s.note, /—/);
    assert.doesNotMatch(s.note, MID_DASH);
  }
});

test('the chart row reader returns the mile column at one mile, converts the beginner default, holds the running maximum and both clamps', () => {
  const rowAt = (row: ChartRow, d: number) => IA.eval(`rowPaceAt(${JSON.stringify(row)}, ${d})`);
  const R495 = handRow(495);
  assert.equal(rowAt(R495, 1.0), R495.mile, 'a one mile goal reads the mile column exactly');
  const RBEG = handRow(HAND.EXP_DEFAULT.beginner);
  assert.ok(Math.abs(rowAt(RBEG, 1.5) - 706.09) < 0.01, 'the 11:30 row (690/735) read at 1.5 mi is 706.09');
  assert.ok(Math.abs(rowAt(RBEG, 1.5) - handRowPaceAt(RBEG, 1.5)) < 1e-9);
  const INVERTED = { mile: 720, fiveK: 760, tenK: 785, half: 845, marathon: 825 };
  assert.equal(rowAt(INVERTED, 26.219), 845, 'a longer distance is never a faster pace (a row that inverts, as the source prints its 12:00 row)');
  assert.equal(rowAt(INVERTED, 20), 845);
  assert.equal(rowAt(R495, 0.5), R495.mile);
  assert.equal(rowAt(R495, 0.1), R495.mile);
  assert.equal(rowAt(R495, 50), R495.marathon);
  assert.equal(rowAt(R495, 26.219), R495.marathon);
  const mono = [];
  for (let d = 0.2; d <= 30; d += 0.1) {
    const a = rowAt(R495, d);
    const b = rowAt(R495, d + 0.1);
    if (b < a - 1e-9) mono.push(`${d.toFixed(1)}: ${a} -> ${b}`);
  }
  assert.deepEqual(mono, [], 'monotone non-decreasing in distance from 0.2 to 30 mi');
});

// ── D2b-iii: the PACE CLOCK appendix under an injury pace shift (sample; the sweep runs all 55 cfgs) ──
appendixLatticeTests(IA, 'sample lattice (miles 5:30 and 11:00, 1 and 3 mi, goals 10:30 and 13:00, beginner and advanced)', {
  exps: ['beginner', 'advanced'],
  miles: [['5', '30'], ['11', '00']],
  dists: ['1', '3'],
  times: [['10', '30'], ['13', '00']],
});

// ── D186: the clock ends where the block ends ──
// The engine again with its clock pinned to 2026-09-22 21:16 (week 1 is the week of Monday 2026-09-21). The cells
// built through the wizard's own generate are in integration/pace-clock-page.test.ts.
const GEN = loadCoreAt(new Date(2026, 8, 22, 21, 16, 0));

test('an intermediate 55+ goal of 1.5 mi in 13:45 with no mile never prints the goal twice in the long form', () => {
  const cfg = {
    name: 'M', primaryPath: 'event', cardioTypes: ['run'], eventTargeted: false, raceDate: '', liftingFocus: 'balanced', experience: 'intermediate',
    ageBracket: '55+', equipment: 'crossfit', unit: 'lbs', restDays: ['sun', 'wed'], days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
    bench: 135, squat: 155, deadlift: 185, seed: 24865, startDate: '2026-09-21',
    cardioGoals: { run: { id: 'run_pace_goal', label: 'Hit a Pace / Time Goal', targetDist: '1.5', paceUnit: 'mi', targetMins: '13', targetSecs: '45', targetTime: '13:45' } },
  };
  const LONG = /Your full goal of (\d+:\d\d)\/mi needs more weeks than this block has\. The target for this block is (\d+:\d\d)\/mi/;
  const notes = runSessions(GEN.buildProgram(clone(cfg))).filter((r) => r.s.dose && r.s.dose.key === 'int').map((r) => String(r.s.note || ''));
  assert.ok(notes.length > 0);
  const m = LONG.exec(notes[0]);
  assert.ok(!(m && m[1] === m[2]), `week 1 note: ${notes[0]}`);
});

// ── D187: one owner for the rate, the mile required where the clock needs it ──
const SRC = stripComments(IA.js);

test('the rate is {beginner 3, intermediate 3, advanced 2} s/mi a week', () => {
  assert.deepEqual(JSON.parse(IA.eval('JSON.stringify(PACE_IMPROVE)')), { beginner: 3, intermediate: 3, advanced: 2 });
});

test('neither the run interval note nor the swim interval note calls a rate safe', () => {
  const run = (SRC.match(/note\s*=\s*`SI: Pace moves[^`]*`/) || SRC.match(/note\s*=\s*_sameFmt[\s\S]{0,800}?Hit the prescribed pace precisely\.`;/) || [''])[0];
  const swim = (SRC.match(/note\s*=\s*_anchorLine\s*\+\s*`INT: Split moves[^`]*`/) || [''])[0];
  assert.ok(run, 'the run note template is found');
  assert.ok(swim, 'the swim note template is found');
  assert.doesNotMatch(run, /safe rate|safely/i);
  assert.doesNotMatch(swim, /safe rate|safely/i);
});

test('every program in this file left its cfg byte-identical', () => {
  const before = JSON.stringify(PINNED);
  IA.buildProgram(PINNED);
  assert.equal(JSON.stringify(PINNED), before);
  assert.ok(sessions(build(prtTing({ cardioGoals: { run: { id: 'run_half', label: 'Half', mileBestMins: '9', mileBestSecs: '0' } } }))).length > 0);
});
