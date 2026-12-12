// The pace clock on the old page: programs built through the wizard's own generate (D186, the clock ends where the
// block ends), and the mile's entry state (D187).
// These tests stood in integration/pace-clock.test.ts, whose other tests are the engine's and now run from core alone (the
// test ledger, Post-v1.1.0, MIGRATION.md section 6, decision 24). They boot the old page and go with it at the delete
// step; tests/measure/rn-migration_test-ledger.md names what stands in for them.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { loadAppAt } from '../support/pace-clock-page.ts';
import { clone, runSessions, sessions, stripComments } from '../support/pace-clock.ts';
import type { CardioGoal, Program } from '@ia/core';
import type { ChartRow } from '../support/pace-clock-lattices.ts';
import { HAND, handRow, handRowPaceAt, paceGoal, prtTing, progression, anchorLatticeTests, appendixLatticeTests } from '../support/pace-clock-lattices.ts';
const IA = loadAppAt(new Date(2026, 9, 11, 12, 0, 0));
/** Builds a lattice config (the lattices write them loosely, as the wizard does). */
const build = (cfg: Record<string, any>): Program => IA.buildProgram(clone(cfg));
const clock = (s: number): string => {
  const t = Math.round(s);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
};
const SI = /Short Interval \(SI\)/;
const LI = /Long Interval \(LI\)/;
const MID_DASH = /\s[—–-]\s/;


// ── D186: the clock ends where the block ends ──
// A second boot, its clock pinned to 2026-09-22 21:16 (week 1 is the week of Monday 2026-09-21), building through
// the wizard's own doGenerate. The race date of a dated cell is the Thursday of its week, by date arithmetic.
const GEN = loadAppAt(new Date(2026, 8, 22, 21, 16, 0));
{
  const els = new Map();
  const mk = GEN.window.document.createElement;
  GEN.window.document.getElementById = (id: string) => {
    if (!els.has(id)) els.set(id, Object.assign(mk('div'), { id }));
    return els.get(id);
  };
  GEN.eval('showToast = function(){};');
  // Hand back each progression array the build makes, keyed by program length; the function is never asked to grade it.
  GEN.eval('var __PPS = {}; (function(){ var o = buildRunProgressionForLength; buildRunProgressionForLength = function(){ var r = o.apply(this, arguments); var p = r && r.paceProgression; if(p) __PPS[arguments[1]] = { arr: Array.from(p), d: p._dampened, rt: p._realisticTarget, ot: p._originalTarget, met: p._goalMet }; return r; }; })();');
  GEN.__els = els;
}
const W1MON = Date.UTC(2026, 8, 21);
const raceFor = (wk: number): string => new Date(W1MON + ((wk - 1) * 7 + 3) * 864e5).toISOString().slice(0, 10);
/** What the wizard is given: experience, age, whether the run is dated, the race date and the run goal. */
interface GenOpts { exp: string; age: string; ev: boolean; race: string; run: CardioGoal }
function generate(o: GenOpts) {
  GEN.eval(`WD = { primaryPath: "event", cardioTypes: ["run"], experience: ${JSON.stringify(o.exp)}, ageBracket: ${JSON.stringify(o.age)}, eventTargeted: ${o.ev}, raceDate: ${JSON.stringify(o.race || '')}, liftingFocus: "support_prevention", equipment: "crossfit", restDays: ["sun","wed"], unit: "lbs", seed: 24865, name: "M", cardioGoals: { run: ${JSON.stringify(o.run)} }, startDate: undefined }; __PPS = {};`);
  GEN.__els.clear();
  GEN.localStorage._map.clear();
  GEN.eval('activeProg = null;');
  GEN.eval('doGenerate()');
  GEN.flushTimers(Infinity);
  const p = GEN.eval('activeProg');
  assert.ok(p, 'doGenerate made a program');
  const pp = GEN.eval('__PPS')[p.totalWeeks];
  assert.ok(pp, `a progression was built for ${p.totalWeeks} weeks`);
  const tgt = new Set();
  const kinds = new Set();
  for (const { s } of runSessions(p)) {
    if (!(s.dose && s.dose.key === 'int')) continue;
    const n = String(s.note || '');
    const m = n.match(/target for this block is (\d+:\d\d)\/mi/);
    if (m) tgt.add(m[1]);
    kinds.add(/needs more weeks/.test(n) ? 'long' : /Hit the prescribed pace precisely/.test(n) ? 'short' : /already within/.test(n) ? 'met' : 'other');
  }
  return { L: p.totalWeeks, taper: (p.taperWeeks || []).length, pp, tgt: [...tgt], kinds: [...kinds] };
}
const DEF: Record<string, number> = { beginner: 690, intermediate: 570, advanced: 450 };
/** A clock-end cell: its label, distance, experience, age, mile (null: none entered), goal offset and dated week (0: undated). */
interface CellSpec { lbl: string; dist: number; exp: string; age: string; mile: number | null; off: number; dt: number }
function cell(c: CellSpec) {
  const anchor = c.mile || DEF[c.exp];
  const goalPace = anchor - c.off;
  const tot = Math.round(goalPace * c.dist);
  const run: CardioGoal = { id: 'run_pace_goal', label: 'Hit a Pace / Time Goal', targetDist: String(c.dist), paceUnit: 'mi', targetMins: String(Math.floor(tot / 60)), targetSecs: String(tot % 60), targetTime: clock(tot) };
  if (c.mile) Object.assign(run, { mileBestMins: String(Math.floor(c.mile / 60)), mileBestSecs: String(c.mile % 60), mileBestSrc: { kind: 'entered' } });
  return { o: { exp: c.exp, age: c.age, ev: !!c.dt, race: c.dt ? raceFor(c.dt) : '', run }, goalPace };
}
const CELLS: CellSpec[] = [
  { lbl: 'beginner 55+, no mile, goal 11:20, 8 weeks dated', dist: 1.0, exp: 'beginner', age: '55+', mile: null, off: 10, dt: 8 },
  { lbl: 'dampened dated', dist: 3.1, exp: 'advanced', age: '55+', mile: 420, off: 100, dt: 12 },
  { lbl: 'dampened undated', dist: 3.1, exp: 'advanced', age: '55+', mile: 420, off: 100, dt: 0 },
  { lbl: 'undampened dated', dist: 1.5, exp: 'intermediate', age: '18-35', mile: 480, off: 10, dt: 8 },
  { lbl: 'undampened undated', dist: 1.5, exp: 'intermediate', age: '18-35', mile: 480, off: 10, dt: 0 },
  { lbl: 'goal met', dist: 1.5, exp: 'intermediate', age: '18-35', mile: 480, off: -20, dt: 8 },
  { lbl: 'beginner 18-35 undated', dist: 1.5, exp: 'beginner', age: '18-35', mile: null, off: 20, dt: 0 },
  { lbl: 'beginner 36-54 dated', dist: 1.5, exp: 'beginner', age: '36-54', mile: null, off: 20, dt: 8 },
  { lbl: 'intermediate 36-54 undated', dist: 1.5, exp: 'intermediate', age: '36-54', mile: 480, off: 20, dt: 0 },
  { lbl: 'intermediate 55+ dated', dist: 1.5, exp: 'intermediate', age: '55+', mile: 480, off: 20, dt: 8 },
  { lbl: 'advanced 18-35 undated', dist: 1.5, exp: 'advanced', age: '18-35', mile: 420, off: 20, dt: 0 },
  { lbl: 'advanced 36-54 dated', dist: 1.5, exp: 'advanced', age: '36-54', mile: 420, off: 20, dt: 8 },
  { lbl: '1 mi, 4 weeks dated', dist: 1.0, exp: 'intermediate', age: '18-35', mile: 480, off: 15, dt: 4 },
  { lbl: '3.1 mi, 12 weeks dated', dist: 3.1, exp: 'intermediate', age: '18-35', mile: 480, off: 15, dt: 12 },
  { lbl: '6.2 mi advanced, 8 weeks dated', dist: 6.2, exp: 'advanced', age: '18-35', mile: 420, off: 30, dt: 8 },
  { lbl: 'undampened dated advanced', dist: 1.5, exp: 'advanced', age: '18-35', mile: 420, off: 5, dt: 4 },
  { lbl: 'undampened undated 1 mi', dist: 1.0, exp: 'intermediate', age: '18-35', mile: 480, off: 3, dt: 0 },
];
let clockEnd: ({ c: CellSpec } & ReturnType<typeof cell> & { r: ReturnType<typeof generate> })[] | undefined;
const clockEndCells = () => clockEnd || (clockEnd = CELLS.map((c) => Object.assign({ c }, cell(c), { r: generate(cell(c).o) })));

test('a dated pace goal tapers max(2, round(0.12 L)) weeks and an undated one none; a goal at or slower than week 1 is met', () => {
  for (const { c, o, goalPace, r } of clockEndCells()) {
    assert.equal(r.taper, o.ev ? Math.max(2, Math.round(r.L * 0.12)) : 0, `${c.lbl}: taper weeks`);
    assert.equal(r.pp.met, r.pp.arr[0] - goalPace <= 0, `${c.lbl}: goal met`);
  }
});

test('the block target is the last build week\'s pace, the note names it, and the taper holds it', () => {
  let notMet = 0;
  for (const { c, r } of clockEndCells()) {
    if (r.pp.met) continue;
    notMet++;
    const bw = r.L - r.taper;
    const last = r.pp.arr[bw - 1];
    assert.ok(Math.abs(last - r.pp.rt) <= 0.1, `${c.lbl}: last build week ${last} vs block target ${r.pp.rt}`);
    if (r.tgt.length) assert.deepEqual(r.tgt, [clock(last)], `${c.lbl}: the note names the last build week`);
    for (const v of r.pp.arr.slice(bw)) assert.ok(Math.abs(v - last) <= 0.1, `${c.lbl}: taper week ${v} holds ${last}`);
  }
  assert.ok(notMet > 0);
});

test('an undampened block lands on the entered goal by its last build week; a met goal holds week 1 all block', () => {
  let undamped = 0;
  let met = 0;
  for (const { c, r } of clockEndCells()) {
    const bw = r.L - r.taper;
    if (r.pp.met) {
      met++;
      assert.ok(r.pp.arr.every((v: number) => v === r.pp.arr[0]), `${c.lbl}: ${r.pp.arr.join(' ')}`);
    } else if (!r.pp.d) {
      undamped++;
      assert.ok(Math.abs(r.pp.arr[bw - 1] - r.pp.ot) <= 0.1, `${c.lbl}: last build week ${clock(r.pp.arr[bw - 1])} vs goal ${clock(r.pp.ot)}`);
    }
  }
  assert.ok(undamped > 0 && met > 0, `both classes are reached (${undamped} undampened, ${met} met)`);
});

test('a dampened note drops "needs more weeks" exactly when the goal and the block target print the same clock', () => {
  let n = 0;
  let short = false;
  for (const { c, r } of clockEndCells()) {
    if (r.pp.met || !r.pp.d) continue;
    n++;
    const bw = r.L - r.taper;
    const same = clock(r.pp.ot) === clock(r.pp.arr[bw - 1]);
    const hasLong = r.kinds.includes('long');
    const hasShort = r.kinds.includes('short');
    if (hasShort) short = true;
    if (same) assert.ok(hasShort && !hasLong, `${c.lbl}: same clock, want the short form, got ${r.kinds}`);
    else if (hasLong || hasShort) assert.ok(hasLong && !hasShort, `${c.lbl}: different clocks, want the long form, got ${r.kinds}`);
  }
  assert.ok(n > 0 && short, `dampened cells ${n}, at least one prints the short form`);
});

test('a blank mile is refused on an intermediate pace goal, and only there', () => {
  const state = (g: Partial<CardioGoal>, exp: string) => JSON.parse(IA.eval(`JSON.stringify(_mileEntryState(${JSON.stringify(g)}, ${JSON.stringify(exp)}))`));
  const r1 = state({ id: 'run_pace_goal' }, 'intermediate');
  assert.equal(r1.ok, false);
  assert.equal(r1.blank, true);
  assert.equal(state({ id: 'run_5k' }, 'intermediate').ok, true, 'another run goal is unaffected');
  assert.equal(state({ id: 'run_pace_goal' }, 'beginner').ok, true, 'a beginner pace goal is unaffected');
});

// ── D187: one owner for the rate, read across the whole page's script ──
const SRC = stripComments(IA.js);

test('the rate has one owner: PACE_IMPROVE is declared once, read on four lines, and the old 3/5/7 table is gone', () => {
  assert.equal((SRC.match(/\bPACE_IMPROVE\s*=\s*\{/g) || []).length, 1, 'declared once');
  assert.equal((SRC.match(/\{beginner\s*:\s*3\s*,\s*intermediate\s*:\s*5\s*,\s*advanced\s*:\s*7\s*\}/g) || []).length, 0, 'the old literal table');
  const readers = SRC.split('\n').filter((l) => /\bPACE_IMPROVE\b/.test(l) && !/\bPACE_IMPROVE\s*=\s*\{/.test(l));
  assert.equal(readers.length, 4, 'reader lines');
});
