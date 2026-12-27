// The entry gate (D357 A6, docs/decisions/race-plans.md): what an athlete gets who joins a race plan late, or with less
// running behind them than the week they join asks for. The long run climbs from the longest run they named, a step at a
// time; the first speed days are the plan's own first two; the card says how far the long run will get.
//
// The programs are the wizard's own Generate over a store, on a pinned Monday, 2026-08-31, with the race counted back to
// the week each case joins on. Every row is typed by hand from the ruling's tables and its rule:
//   a step is half a mile on the 5K, one on the 10K and the half, one and a half on the marathon (or the plan's own rise
//   that week when it is more); never past the plan, never more than double, never under a mile, down to the half mile.
//
// Two tests pass on 1.13.0 too. Each guards behaviour that must not change: the 5K and the 10K say nothing more under
// the race date, and a program with a day trained keeps its plan and its bytes.
process.env['TZ'] = 'America/New_York';
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { commitGoalChange } from '../../frontends/native/src/program-list/list-writes.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { setProgRace } from '../../frontends/native/src/week-dates/week-dates.ts';
import { type Draft, alignedStartCopy, newDraft, wizardAlignment } from '../../frontends/native/src/wizard/wizard-readers.ts';
import { finishGenerate } from '../../frontends/native/src/wizard/wizard-writes.ts';

const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const WEEKS: Record<string, number> = { run_5k: 8, run_10k: 8, run_half: 14, run_marathon: 18 };
const MONDAY = '2026-08-31';
const boom = { overlay: () => assert.fail('an overlay failed'), freeze: () => assert.fail('the freeze failed'), rebuild: () => assert.fail('the rebuild failed') };
const J = JSON.stringify;

function atInstant<T>(ms: number, fn: () => T): T {
  const Real = Date;
  class Pinned extends Real {
    constructor(...a: unknown[]) { if (a.length === 0) super(ms); else super(...(a as [number])); }
    static override now(): number { return ms; }
  }
  (globalThis as { Date: DateConstructor }).Date = Pinned as unknown as DateConstructor;
  try { return fn(); } finally { (globalThis as { Date: DateConstructor }).Date = Real; }
}
const at = (iso: string, hour = 9): number => { const [y, m, d] = iso.split('-').map(Number); return new Date(y!, m! - 1, d!, hour).getTime(); };
const plus = (iso: string, days: number): string => { const [y, m, d] = iso.split('-').map(Number), x = new Date(y!, m! - 1, d! + days); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };

/** A draft whose race is the Sunday that puts the week of MONDAY at plan week `week`; the answer as typed, or blank. */
function draftOf(goal: string, week: number, answer: string, over: Partial<Draft> = {}): Draft {
  return { ...newDraft(new Date(at(MONDAY))), name: 'GATE', primaryPath: 'event', cardioTypes: ['run'], liftingFocus: 'support_strength', restDays: ['wed'], startDate: MONDAY,
    raceDate: plus(MONDAY, (WEEKS[goal]! - week) * 7 + 6), eventTargeted: true, bench: 135, squat: 155, deadlift: 185, seed: 1013,
    cardioGoals: { run: { id: goal, label: goal, mileBestMins: '8', mileBestSecs: '00', baseline: answer && answer + ' mi', ...(answer ? { baselineDist: answer } : {}) } }, ...over };
}
interface Phone { store: StateStore; prog: any; now: number }
function open(goal: string, week: number, answer: string, over: Partial<Draft> = {}, day = MONDAY): Phone {
  const store = memoryStore(), now = at(day);
  return { store, now, prog: atInstant(now, () => finishGenerate(store, draftOf(goal, week, answer, over), now, boom)).prog };
}
const stored = (s: StateStore): any => JSON.parse(s.get('ia_programs')!)[0];
const launch = (s: StateStore, day: string): any => atInstant(at(day), () => liveProgram(s, at(day), boom));

const runs = (p: any, w: number): any[] => ISO.map((d) => p.weeks[w][d]?.cardio).filter((c) => c && c.type === 'run');
const long = (p: any, w: number): any => runs(p, w).find((c) => /^Long Run/.test(c.subtype));
const speed = (p: any, w: number): string[] => runs(p, w).filter((c) => /^Speed Run/.test(c.subtype)).map((c) => c.detail.split('\n')[0]);
const easy = (p: any, w: number): number[] => runs(p, w).filter((c) => /^Recovery Run/.test(c.subtype)).map((c) => c.dose.mins);
/** The long run as its card prints it: '4 mi', or '120 min'. */
const says = (c: any): string => (c.dose.k === 'dist' ? c.dose.mi + ' mi' : c.dose.mins + ' min');
const from = (p: any, w: number): number[] => Array.from({ length: p.totalWeeks - w }, (_, i) => w + i);
const longs = (p: any, w: number): string => from(p, w).map((k) => says(long(p, k)).replace(/ mi$/, '')).join(', ');

const BUILDER = '21:00 fartlek — 0:30 building to 1:30 hard, easy twice as long';
const BUILDER5 = '21:00 fartlek — 0:30 then 1:00 hard, easy twice as long';
const EIGHT = '8 × 1:00 at 5K Pace — 8:00 of work';
const SIXES = '3 × 6:00 at Tempo Pace — 18:00 of work';
const PROG = '23:00 progression tempo — Marathon Pace to 10K Pace';
const TEMPO20 = '20:00 tempo at 9:25/mi';

describe('the long run climbs from the longest run named', () => {
  const ROWS: [string, number, string, string][] = [
    ['run_5k', 4, '1', '1.5, 2, 2.5, 3'],
    ['run_10k', 4, '3', '4, 5, 6, 6.2'],
    ['run_half', 4, '3', '4, 5, 6, 7, 8, 9, 8, 10, 8, 6'],
    ['run_half', 5, '4', '5, 6, 7, 8, 9, 8, 10, 8, 6'],
    ['run_half', 8, '5', '6, 7, 8, 9, 8, 6'],
    ['run_marathon', 6, '6', '7.5, 7, 9, 10.5, 120 min, 12.5, 14, 90 min, 15.5, 15, 12, 10'],
    ['run_marathon', 6, '4', '5.5, 7, 8.5, 10, 120 min, 12.5, 14, 90 min, 15.5, 15, 12, 10'],
    // Double, not a step, from one mile: 2, then a mile and a half a week.
    ['run_marathon', 6, '1', '2, 3.5, 5, 6.5, 8, 9.5, 11, 90 min, 12.5, 14, 12, 10'],
  ];
  for (const [goal, week, answer, row] of ROWS) test(`${goal} joined at week ${week} with ${answer} mi: ${row}`, () => assert.equal(longs(open(goal, week, answer).prog, week), row));
  test('an answer of 0 is an answer: the first long run is one mile, then a mile more a week', () => {
    assert.ok(longs(open('run_half', 1, '0').prog, 1).startsWith('1, 2, 3, 4, 5, 6, 7, 8, 9, 8, 10, 8, 6'));
  });
});

test('no answer, no gate: nothing is stored and the weeks are the plan\'s own', () => {
  const { prog, store } = open('run_half', 8, '');
  assert.equal('_runOpen' in stored(store).cfg, false);
  assert.equal(longs(prog, 8), '10, 11, 8, 12, 8, 6');
  assert.deepEqual(stored(open('run_half', 8, '5').store).cfg._runOpen, { week: 8, mi: 5, ease: 8 }, 'and one that is answered is stored once, with the program');
});

test('an athlete the opening week suits gets the plan to the byte, on all four plans, and at a late start with the miles for it', () => {
  for (const [goal, week, answer] of [['run_5k', 1, '1.5'], ['run_10k', 1, '3'], ['run_half', 1, '3'], ['run_marathon', 1, '4'], ['run_marathon', 6, '10'], ['run_marathon', 6, '8'], ['run_half', 8, '9']] as const) {
    const { prog } = open(goal, week, answer), { _runOpen, ...plain } = prog.cfg;
    assert.deepEqual(_runOpen, { week, mi: +answer, ease: week }, goal);
    assert.equal(J(prog.weeks), J((buildProgram(plain) as any).weeks), `${goal} week ${week}, ${answer} mi`);
  }
});

describe('speed is eased in while the long run is held', () => {
  // The first two speed days of a start, the plan's own first two when those hold less hard work.
  const ROWS: [string, number, string, string, string][] = [
    ['run_5k', 4, '1', BUILDER5, EIGHT],
    ['run_10k', 4, '3', EIGHT, SIXES],
    ['run_half', 4, '3', BUILDER, SIXES],
    ['run_half', 4, '5', BUILDER, PROG],   // the long run met the plan in week 5: the plan's own speed day
    ['run_half', 8, '5', BUILDER, SIXES],
    ['run_marathon', 6, '6', BUILDER, TEMPO20],   // the same: week 7 is the plan's own
  ];
  for (const [goal, week, answer, a, b] of ROWS) test(`${goal} joined at week ${week} with ${answer} mi`, () => {
    const { prog } = open(goal, week, answer);
    assert.deepEqual([speed(prog, week), speed(prog, week + 1)], [[a], [b]]);
    const { _runOpen: _, ...plain } = prog.cfg, plan = buildProgram(plain) as any;
    for (const w of from(prog, week + 2)) assert.deepEqual(speed(prog, w), speed(plan, w), 'from the third speed day the calendar\'s, week ' + w);
  });
  test('a lighter speed day is never swapped for a harder one', () => {
    // Half week 6 is 6:45 of hills against week 1's 7:00; marathon week 4 is 5:00 of hills.
    const half = open('run_half', 6, '2').prog, far = open('run_marathon', 4, '1').prog;
    assert.deepEqual([says(long(half, 6)), says(long(far, 4))], ['3 mi', '2 mi'], 'both held');
    assert.deepEqual(speed(half, 6), ['Hill workout — 3 rounds of 10K, 5K and Mile efforts']);
    assert.deepEqual(speed(far, 4), ['Hill workout — 5 rounds of 10K effort into Fast effort']);
  });
  test('never in the taper, nor in the dress rehearsal\'s week, however short the long run', () => {
    const { prog } = open('run_half', 12, '2'), { _runOpen: _, ...plain } = prog.cfg, plan = buildProgram(plain) as any;
    assert.equal(longs(prog, 12), '3, 4');
    for (const w of [12, 13]) assert.deepEqual(speed(prog, w), speed(plan, w), 'week ' + w);
  });
  test('an advanced athlete runs one speed day while the long run is held, an easy run in the other\'s place, and two once it meets the plan', () => {
    const { prog } = open('run_half', 4, '5', { experience: 'advanced' });
    assert.equal(longs(prog, 4), '6, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6');
    assert.deepEqual([4, 5, 6, 7, 8, 9].map((w) => speed(prog, w).length), [1, 2, 2, 2, 2, 2]);
    assert.equal(runs(prog, 4).length, runs(prog, 5).length, 'as many days run as the next week');
  });
  test('the easy runs do not move', () => {
    const { prog } = open('run_marathon', 6, '1'), { _runOpen: _, ...plain } = prog.cfg, plan = buildProgram(plain) as any;
    assert.equal(says(long(prog, 6)), '2 mi', 'the long run is held');
    for (const w of from(prog, 6)) assert.deepEqual(easy(prog, w), easy(plan, w), 'week ' + w);
  });
});

describe('the card says what is true of the run', () => {
  test('half joined at week 8 with 5 mi: week 10 is 8 miles, the longest so far, and not a cutback; week 11 is the peak at 9', () => {
    const { prog } = open('run_half', 8, '5');
    assert.deepEqual([8, 9, 10, 11, 12, 13].map((w) => long(prog, w).subtype.replace(/^Long Run( — )?/, '')), ['', '', '', 'Peak', 'Dress Rehearsal', 'Taper']);
    assert.match(long(prog, 10).detail, /^8 Mile Run: /);
    assert.doesNotMatch(long(prog, 10).note, /cutback|steps back/i);
  });
  test('half joined at week 4 with 3 mi: week 10 steps back from 9 to 8 and says so, and week 5 holds nothing', () => {
    const { prog } = open('run_half', 4, '3');
    assert.match(long(prog, 10).subtype, /Cutback$/);
    assert.deepEqual([9, 10].map((w) => says(long(prog, w))), ['9 mi', '8 mi']);
    assert.equal(long(prog, 5).subtype, 'Long Run');
  });
  test('a 10K taken as far as 6.2 in the last week is no peak at 6 and no taper after it', () => {
    const { prog } = open('run_10k', 4, '3');
    assert.deepEqual([6, 7].map((w) => long(prog, w).subtype), ['Long Run', 'Long Run']);
  });
  test('a run the plan gives in minutes prints its miles when it is held', () => {
    const c = long(open('run_marathon', 6, '1').prog, 10);
    assert.match(c.detail, /^8 Mile Run: /);
    assert.deepEqual([c.dose.k, c.dose.mi], ['dist', 8]);
  });
  test('race pace never takes more than half of a held run: a 3 mile rehearsal closes with 1.5', () => {
    assert.match(long(open('run_half', 12, '2').prog, 12).detail, /^3 Mile Dress Rehearsal: 1\.5 miles easy, then the last 1\.5 at Half Marathon Pace/);
  });
});

describe('the line under the race date', () => {
  const line = (goal: string, week: number, answer: string, over: Partial<Draft> = {}, day = MONDAY): string => {
    const now = new Date(at(day)), d = draftOf(goal, week, answer, over);
    return alignedStartCopy(d, wizardAlignment(d, now)!, now);
  };
  const HALF = ' The <a onclick="offerShorterPlan(\'run_half\')">half marathon plan</a> fits this window better.';
  const TEN = ' The <a onclick="offerShorterPlan(\'run_10k\')">10K plan</a> fits this window better.';
  test('marathon: how far the long run gets, and the half offered under 15 miles alone', () => {
    assert.ok(line('run_marathon', 6, '4').endsWith(' Your longest run will reach 15.5 miles before race day.'));
    assert.ok(line('run_marathon', 6, '1').endsWith(' Your longest run will reach 14 miles before race day.' + HALF));
    for (const answer of ['8', '10', '']) assert.ok(line('run_marathon', 6, answer).endsWith(' Race day pins to <b>Sunday</b>.'), 'nothing said with ' + (answer || 'no answer'));
  });
  test('half: the 10K offered under 8 miles, once, though the start is under the plan\'s floor too', () => {
    assert.ok(line('run_half', 8, '5').endsWith(' Your longest run will reach 9 miles before race day.'));
    // Week 9 is under the half's six weeks: from 2 mi the runs are 3, 4, 5, 6, and the last week's own 6.
    assert.ok(line('run_half', 9, '2').endsWith(' I don’t recommend under 6 weeks for the half. Your longest run will reach 6 miles before race day.' + TEN));
  });
  test('the 5K and the 10K say nothing', () => {
    for (const goal of ['run_5k', 'run_10k']) assert.doesNotMatch(line(goal, 4, '1'), /longest run/);
  });
  test('the line and the program agree on every day of the week, whichever days rest', () => {
    let said = 0;
    for (const restDays of [['wed'], ['sat'], ['fri', 'sat'], []]) for (let k = 0; k < 7; k++) for (const [goal, week, answer] of [['run_marathon', 6, '4'], ['run_half', 8, '3']] as const) {
      const day = plus(MONDAY, k), m = /will reach ([\d.]+) mile/.exec(line(goal, week, answer, { restDays, startDate: day }, day));
      const { prog } = open(goal, week, answer, { restDays, startDate: day }, day);
      const top = Math.max(...from(prog, prog.cfg._runOpen.week).map((w) => long(prog, w).dose.mi || 0));
      assert.equal(m && +m[1]!, top, `${goal}, resting ${restDays}, on ${day}`); said++;
    }
    assert.equal(said, 56);
  });
});

describe('when the gate is set', () => {
  test('a program made after that week\'s long run starts from the next one', () => {
    // Saturday is the long run day when Sunday rests: a program made on Sunday 6 September has missed week 8's.
    const { prog } = open('run_half', 8, '5', { restDays: ['wed', 'sun'], startDate: '2026-09-06' }, '2026-09-06');
    assert.deepEqual(prog.cfg._runOpen, { week: 9, mi: 5, ease: 9 });
    assert.equal(longs(prog, 9), '6, 7, 8, 8, 6');
  });
  test('the same program a day later, and a week later, untrained: nothing moves', () => {
    const { store, prog } = open('run_half', 4, '3'), before = store.get('ia_programs');
    assert.deepEqual(prog.cfg._runOpen, { week: 4, mi: 3, ease: 4 });
    for (const day of ['2026-09-01', '2026-09-08']) assert.equal(J(launch(store, day).weeks), J(prog.weeks), day);
    assert.equal(store.get('ia_programs'), before);
  });
  test('a race moved closer is held from where it puts the athlete; moved back out it is the plan again', () => {
    const { store, prog, now } = open('run_half', 1, '3');
    assert.equal(longs(prog, 1), '3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6');
    const near = atInstant(now, () => setProgRace(store, prog, plus(MONDAY, 6 * 7 + 6), now, boom))!.prog as any;
    assert.deepEqual(near.cfg._runOpen, { week: 8, mi: 3, ease: 8 });
    assert.equal(longs(near, 8), '4, 5, 6, 7, 8, 6');
    const far = atInstant(now, () => setProgRace(store, near, plus(MONDAY, 13 * 7 + 6), now, boom))!.prog as any;
    assert.equal(longs(far, 1), '3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6');
  });
  test('a race moved once there is training starts from the longest long run done, and eases no speed day', () => {
    const { store, prog } = open('run_half', 1, '3'), id = prog.id;
    const day = (w: number): string => 'w' + w + '_' + ISO.find((d) => /^Long Run/.test(prog.weeks[w][d]?.cardio?.subtype || ''));
    // Week 1's long run marked done with nothing logged (3.7), week 2's logged at 5 miles, week 3's skipped.
    store.set('ia_comp_' + id, J({ [day(1)]: { ts: 1, status: 'complete' }, [day(2)]: { ts: 1, status: 'complete' }, [day(3)]: { ts: 1, status: 'skipped' } }));
    store.set('ia_logs_' + id, J({ [day(2)]: { run_dist: '5', ts: 1 } }));
    // Monday 21 September is week 4. The race goes to the Sunday that makes it week 8.
    const now = at('2026-09-21'), p = launch(store, '2026-09-21');
    const near = atInstant(now, () => setProgRace(store, p, plus('2026-09-21', 6 * 7 + 6), now, boom))!.prog as any;
    assert.deepEqual(near.cfg._runOpen, { week: 8, mi: 5 });
    assert.equal(longs(near, 8), '6, 7, 8, 9, 8, 6');
    assert.deepEqual(speed(near, 8), ['10 × 2:00 at 5K Pace — 20:00 of work']);
  });
  test('switching the run goal drops the gate with the answer it was built on', () => {
    const { store, prog, now } = open('run_half', 1, '0');
    assert.deepEqual(stored(store).cfg._runOpen, { week: 1, mi: 0, ease: 1 });
    const out = atInstant(now, () => commitGoalChange(store, { progId: prog.id, sport: 'run', sel: 'run_10k', inputs: {} }, prog.id, now, boom))!;
    assert.equal('_runOpen' in stored(store).cfg, false);
    assert.equal(says(long(out.prog, 6)), '7 mi', 'the 10K\'s own sixth week, where a gate from 0 would hold it to 6');
  });
});

describe('a program made before the gate', () => {
  /** The store a 1.13.0 phone holds: the same program with no stamp and the plan's own weeks. */
  function older(): { store: StateStore; id: string } {
    const { prog } = open('run_half', 8, '5'), { _runOpen: _, ...cfg } = prog.cfg;
    return { id: prog.id, store: memoryStore({ ia_active: prog.id, ia_programs: J([{ ...prog, cfg, weeks: (buildProgram(cfg) as any).weeks }]) }) };
  }
  test('with a day trained it keeps its plan: no stamp, and its bytes do not move', () => {
    for (const [key, value] of [['ia_comp_', { w8_mon: { ts: 1, status: 'complete' } }], ['ia_logs_', { w8_mon: { ts: 1, note: 'x' } }]] as const) {
      const { store, id } = older(); store.set(key + id, J(value));
      const before = store.get('ia_programs'), p = launch(store, '2026-09-01');
      assert.equal(store.get('ia_programs'), before, key);
      assert.equal(longs(p, 8), '10, 11, 8, 12, 8, 6');
    }
  });
  test('with none it is held as if made now, once: the next launch writes nothing', () => {
    const { store } = older(), p = launch(store, MONDAY), after = store.get('ia_programs');
    assert.deepEqual(stored(store).cfg._runOpen, { week: 8, mi: 5, ease: 8 });
    assert.equal(longs(p, 8), '6, 7, 8, 9, 8, 6');
    // The week gone by untrained reads the grid the program was made with, as a week gone by always has (V133).
    assert.equal(longs(launch(store, '2026-09-08'), 9), '7, 8, 9, 8, 6');
    assert.equal(store.get('ia_programs'), after);
  });
});
