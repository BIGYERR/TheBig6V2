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
//
// The first speed day of a start (D357 A9) is here too. Four of its tests pass on 1.19.0: each guards behaviour that must
// not change (the 10K, half and marathon are run, a start in the taper, no harder day for a lighter one, a trained day).
process.env['TZ'] = 'America/New_York';
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { commitGoalChange } from '../../frontends/native/src/program-list/list-writes.ts';
import { setProgRace } from '../../frontends/native/src/week-dates/week-dates.ts';
import { type Draft, alignedStartCopy, wizardAlignment } from '../../frontends/native/src/wizard/wizard-readers.ts';
import { ISO, MONDAY, boom, J, atInstant, at, plus, draftOf, open, stored, launch, runs, long, speed, easy, says, from, longs } from '../support/race-opening.ts';

const BUILDER = '21:00 fartlek — 0:30 building to 1:30 hard, easy twice as long';
const BUILDER5 = '21:00 fartlek — 0:30 then 1:00 hard, easy twice as long';
const WALKED5 = '21:00 fartlek — 0:30 then 1:00 hard, walk twice as long';
const EIGHT = '8 × 1:00 at 5K Pace — 8:00 of work';
const SIXES = '3 × 6:00 at Tempo Pace — 18:00 of work';
const PROG = '23:00 progression tempo — Marathon Pace to 10K Pace';
const TEMPO20 = '20:00 tempo at 9:25/mi', TEMPO30 = '30:00 tempo at 9:25/mi';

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

test('an athlete the opening week suits gets the plan to the byte, on all four plans', () => {
  for (const [goal, week, answer] of [['run_5k', 1, '3.5'], ['run_10k', 1, '3'], ['run_half', 1, '3'], ['run_marathon', 1, '4']] as const) {
    const { prog } = open(goal, week, answer), { _runOpen, ...plain } = prog.cfg;
    assert.deepEqual(_runOpen, { week, mi: +answer, ease: week }, goal);
    assert.equal(J(prog.weeks), J((buildProgram(plain) as any).weeks), `${goal} week ${week}, ${answer} mi`);
  }
});

describe('speed is eased in while the long run is held', () => {
  // The first two speed days of a start, the plan's own first two when those hold less hard work.
  const ROWS: [string, number, string, string, string][] = [
    ['run_5k', 4, '1', WALKED5, EIGHT],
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

// D357 A9. At an 8:00 mile an easy mile is 10:30, so 3 miles is 31:30 and 3.5 is 36:45: a first speed day of 36:00 is over
// a tenth longer than the first and not the second.
describe('a new 5K runner walks the easy parts of a first speed day longer than any run they have done', () => {
  const card = (p: any, w: number): any => runs(p, w).find((c) => /^Speed Run/.test(c.subtype));
  test('the whole card: the same hard minutes, the rest walked, 36:00 as before', () => {
    assert.deepEqual(card(open('run_5k', 1, '1').prog, 1).detail.split('\n'), [
      '21:00 fartlek — 0:30 then 1:00 hard, walk twice as long', '10:00 walk to warm up', '4 × 0:30 hard, 1:00 walk after each', '5 × 1:00 hard, 2:00 walk after each',
      'Go by feel. Strong, never a sprint. Run the last surge as hard as the first.', '5:00 walk to cool down', 'Whole run about 36:00']);
  });
  test('from 3 miles down it is walked, from 3.5 up it is run, and with no answer it is run', () => {
    for (const [answer, line] of [['0', WALKED5], ['2', WALKED5], ['3', WALKED5], ['3.5', BUILDER5], ['6', BUILDER5], ['', BUILDER5]] as const) assert.deepEqual(speed(open('run_5k', 1, answer).prog, 1), [line], answer + ' mi');
  });
  test('the first speed day alone: the second is the plan\'s own, and nothing else of the program moves', () => {
    const { prog } = open('run_5k', 1, '2'), { _runOpen: _, ...plain } = prog.cfg, plan = buildProgram(plain) as any;
    assert.deepEqual([speed(prog, 1), speed(prog, 2)], [[WALKED5], [EIGHT]]);
    const day = ISO.find((d) => prog.weeks[1][d]?.cardio?.detail.startsWith(WALKED5))!;
    prog.weeks[1][day].cardio.detail = plan.weeks[1][day].cardio.detail;
    assert.equal(J(prog.weeks), J(plan.weeks));
  });
  test('the 10K, the half and the marathon are run, whatever the athlete has run', () => {
    for (const [goal, line] of [['run_10k', EIGHT], ['run_half', BUILDER], ['run_marathon', BUILDER]] as const) {
      const { prog } = open(goal, 1, '1');
      assert.deepEqual(speed(prog, 1), [line], goal);
      assert.doesNotMatch(card(prog, 1).detail, /walk/, goal);
    }
  });
  test('a long run done before the first speed day counts', () => {
    // Opened on Saturday 5 September, week 5's speed day gone by: Sunday's long run is a mile and a half, and the first speed
    // day is week 6's. From 3 miles Sunday's is 3.5 (36:45), so the same day is run.
    const at5 = (answer: string): any => open('run_5k', 5, answer, { startDate: '2026-09-05' }, '2026-09-05').prog;
    const low = at5('1'), up = at5('3');
    assert.deepEqual([low.cfg._runOpen, up.cfg._runOpen], [{ week: 5, mi: 1, ease: 6 }, { week: 5, mi: 3, ease: 6 }]);
    assert.deepEqual([says(long(low, 5)), says(long(up, 5))], ['1.5 mi', '3.5 mi']);
    assert.deepEqual([speed(low, 6), speed(up, 6)], [[WALKED5], [BUILDER5]]);
  });
  test('a start in the taper keeps that week\'s own speed day', () => {
    assert.deepEqual(speed(open('run_5k', 7, '1').prog, 7), ['10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts']);
  });
  test('an advanced athlete runs one speed day that week and two the next, and the lifting stays on its days', () => {
    const { prog } = open('run_5k', 1, '3', { experience: 'advanced', restDays: ['mon', 'fri'] }), { _runOpen: _, ...plain } = prog.cfg, plan = buildProgram(plain) as any;
    assert.deepEqual([1, 2].map((w) => speed(prog, w).length), [1, 2]);
    assert.equal(runs(prog, 1).length, runs(plan, 1).length, 'as many days run');
    for (const w of [1, 2, 5, 8]) assert.deepEqual(ISO.map((d) => prog.weeks[w][d]?.title), ISO.map((d) => plan.weeks[w][d]?.title), 'week ' + w);
  });
});

describe('a late starter whose long run is up to the plan takes week 1\'s speed day first, one day and not two', () => {
  const ROWS: [string, number, string, string, string][] = [
    ['run_5k', 4, '4', BUILDER5, '5 × 4:00 at 5K Pace — 20:00 of work'],
    ['run_10k', 4, '6', EIGHT, '10 × 2:00 at 5K Pace — 20:00 of work'],
    ['run_half', 8, '9', BUILDER, TEMPO30],
    ['run_marathon', 6, '10', BUILDER, TEMPO20],
  ];
  for (const [goal, week, answer, a, b] of ROWS) test(`${goal} joined at week ${week} with ${answer} mi: only the first speed day moves`, () => {
    const { prog } = open(goal, week, answer), { _runOpen: _, ...plain } = prog.cfg, plan = buildProgram(plain) as any;
    assert.deepEqual([speed(prog, week), speed(prog, week + 1)], [[a], [b]]);
    const moved = from(prog, 1).flatMap((w) => ISO.filter((d) => J(prog.weeks[w][d]) !== J(plan.weeks[w][d])).map((d) => 'w' + w + ' ' + /^[A-Z][a-z]+ Run/.exec(plan.weeks[w][d].cardio.subtype)![0]));
    assert.deepEqual(moved, ['w' + week + ' Speed Run']);
  });
  test('never a harder day for a lighter one, nor in the taper or the dress rehearsal\'s week', () => {
    for (const [goal, week, answer] of [['run_marathon', 4, '8'], ['run_half', 6, '9'], ['run_half', 12, '9'], ['run_marathon', 15, '18']] as const) {
      const { prog } = open(goal, week, answer), { _runOpen: _, ...plain } = prog.cfg;
      assert.equal(J(prog.weeks), J((buildProgram(plain) as any).weeks), goal + ' week ' + week);
    }
  });
  test('an advanced athlete runs one speed day that week and two the next', () => {
    const { prog } = open('run_half', 8, '10', { experience: 'advanced' });
    assert.deepEqual([speed(prog, 8), speed(prog, 9).length], [[BUILDER], 2]);
  });
  test('typed miles still fill the week: the easy runs take what the shorter speed day leaves', () => {
    // Half week 8 at 28 miles a week, 9 its longest: 294 minutes at 10:30. The long run is 105 and the speed day 36.
    const { prog } = open('run_half', 8, '10', {}, MONDAY, '28');
    const mins = easy(prog, 8).reduce((a, b) => a + b, 0) + 36 + long(prog, 8).dose.mi * 10.5;
    assert.ok(mins > 294 - 5.01 && mins <= 294.01, String(mins));
  });
});

describe('an update from the release before, on a program under way', () => {
  /** The store as the release before left it: week 8's speed day the plan's own, in full. */
  function before(): { store: StateStore; id: string; key: string; day: string; old: string } {
    const { prog, store } = open('run_half', 8, '9'), { _runOpen: _, ...plain } = prog.cfg, weeks = (buildProgram(plain) as any).weeks;
    const day = ISO.find((d) => /^Speed Run/.test(weeks[8][d]?.cardio?.subtype || ''))!;
    store.set('ia_programs', J([{ ...stored(store), weeks }]));
    return { store, id: prog.id, key: 'w8_' + day, day, old: J(weeks[8][day].cardio) };
  }
  test('the first speed day still ahead becomes week 1\'s, and no other day moves', () => {
    const { store, day } = before(), was = stored(store).weeks, p = launch(store, MONDAY);
    assert.deepEqual(speed(p, 8), [BUILDER]);
    for (const w of from(p, 8)) for (const d of ISO) if (w !== 8 || d !== day) assert.equal(J(p.weeks[w][d]), J(was[w][d]), 'w' + w + ' ' + d);
  });
  test('a first speed day already trained stays as it was run, that week and at the next launch', () => {
    const { store, id, key, day, old } = before();
    store.set('ia_comp_' + id, J({ [key]: { ts: 1, status: 'complete' } }));
    for (const at of ['2026-09-04', '2026-09-08']) assert.equal(J(launch(store, at).weeks[8][day].cardio), old, at);
    assert.deepEqual(speed(launch(store, '2026-09-08'), 9), [TEMPO30], 'and the next is the plan\'s own');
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
    // Monday 21 September is week 4, and stays so. The race goes to the Sunday that makes it the plan's week 8.
    const now = at('2026-09-21'), p = launch(store, '2026-09-21');
    const near = atInstant(now, () => setProgRace(store, p, plus('2026-09-21', 6 * 7 + 6), now, boom))!.prog as any;
    assert.deepEqual(near.cfg._runOpen, { week: 4, back: 5, mi: 5 });
    assert.equal(longs(near, 4), '6, 7, 8, 9, 8, 6');
    assert.deepEqual(speed(near, 4), ['10 × 2:00 at 5K Pace — 20:00 of work']);
  });
  test('one race switched for another keeps the longest run, and the gate opens on the new plan (A7 call 14)', () => {
    const { store, prog, now } = open('run_half', 1, '0');
    assert.deepEqual(stored(store).cfg._runOpen, { week: 1, mi: 0, ease: 1 });
    const out = atInstant(now, () => commitGoalChange(store, { progId: prog.id, sport: 'run', sel: 'run_10k', inputs: {} }, prog.id, now, boom))!;
    assert.deepEqual(stored(store).cfg._runOpen, { week: 1, mi: 0, ease: 1 });
    assert.deepEqual([says(long(out.prog, 1)), says(long(out.prog, 6))], ['1 mi', '6 mi'], 'the 10K\'s own are 3.1 and 7');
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
