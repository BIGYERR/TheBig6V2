// A race date moved, or one race goal switched for another (D357 A7 calls 15 and 16, docs/decisions/race-plans.md). Race day
// is the race date after either, on every plan. With nothing trained the program starts where the plan counts back from the
// race. With a day trained the start and every trained day stay as they were, and the plan slides under the program.
//
// Every date and long run is typed by hand from the calendar and the plans' tables: programs open on Monday 2026-08-31, a
// 5K or 10K is 8 weeks (race day 25 October), a half 14 (6 December), a marathon 18 (3 January). Programs are the wizard's
// own Generate, both halves (support/race-opening.ts), so the length it stores is on them.
//
// A test named "guards what must not change" guards behaviour that must not change (A8), and passes on 1.15.0 too.
// Five more pass on 1.14.1 too: a race moved with nothing trained, a race already
// behind them, a switch and a move there and back, and a config built twice.
process.env['TZ'] = 'America/New_York';
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { commitGoalChange } from '../../frontends/native/src/program-list/list-writes.ts';
import { goalView } from '../../frontends/native/src/program-list/list-screen.ts';
import { DATE_TOASTS, setProgRace } from '../../frontends/native/src/week-dates/week-dates.ts';
import { ISO, J, MONDAY, WEEKS, at, atInstant, boom, launch, long, open, plus, says, stored } from '../support/race-opening.ts';

const RACES = Object.keys(WEEKS);
interface Trained { store: any; day: string; now: number; before: any; id: string }
/** A program trained to the end of week `k`, every day marked done, opened again on the Monday after. */
function after(goal: string, k: number, answer = '', over = {}, weekly = ''): Trained {
  const { store, prog } = open(goal, 1, answer, over, MONDAY, weekly), comp: any = {};
  for (let w = 1; w <= k; w++) for (const d of ISO) if (!prog.weeks[w][d].rest) comp[`w${w}_${d}`] = { ts: at(plus(MONDAY, (w - 1) * 7 + ISO.indexOf(d))), status: 'complete' };
  if (k) store.set('ia_comp_' + prog.id, J(comp));
  const day = plus(MONDAY, k * 7);
  return { store, day, now: at(day), before: launch(store, day), id: prog.id };
}
const swap = (t: Trained, to: string): any => atInstant(t.now, () => commitGoalChange(t.store, { progId: t.id, sport: 'run', sel: to, inputs: {} }, t.id, t.now, boom))!;
const move = (t: Trained, iso: string): any => atInstant(t.now, () => setProgRace(t.store, launch(t.store, t.day), iso, t.now, boom))!;
/** Every day a race card falls on, off the program's own start. */
const raceDays = (p: any): string[] => Object.keys(p.weeks).flatMap((w) => ISO.filter((d) => /RACE DAY/.test(p.weeks[w][d]?.cardio?.subtype || '')).map((d) => plus(p.startDate, (+w - 1) * 7 + ISO.indexOf(d))));
const longs = (p: any, w = 1): string => Array.from({ length: p.totalWeeks - w }, (_, i) => says(long(p, w + i)).replace(/ mi$/, '').replace(' min', 'm')).join(', ');
const weeksTo = (iso: string): number => Math.round((at(iso) - at(MONDAY)) / 6048e5);
/** The record held, race day right, the program ends in race week, and the next launch hands back the same. */
function holds(t: Trained, p: any, k: number, race: string, what: string): void {
  assert.deepEqual(raceDays(p), [race], what + ': one race day, on the race date');
  assert.equal(Object.keys(p.weeks).length, p.totalWeeks, what);
  assert.equal(stored(t.store).totalWeeks, p.totalWeeks, what + ', stored');
  if (k) {
    assert.equal(p.startDate, MONDAY, what + ': the start stays');
    assert.equal(p.totalWeeks, weeksTo(race), what + ': race week is the last');
    for (let w = 1; w <= k; w++) assert.equal(J(p.weeks[w]), J(t.before.weeks[w]), `${what}: trained week ${w}`);
  }
  assert.equal(J(launch(t.store, t.day).weeks), J(p.weeks), what + ': the next launch changes nothing');
  // A week gone by with nothing done is read off the stored weeks, so they are the new plan's too, race day included.
  if (k) assert.equal(J(launch(t.store, plus(race, 1)).weeks), J(p.weeks), what + ': opened after the race with nothing more done');
}

describe('nothing trained yet: the program starts where the plan counts back from the race', () => {
  test('one race switched for another', () => {
    const ROWS: [string, string, string, string, number, string][] = [
      ['run_half', 'run_10k', '2026-12-06', '2026-10-12', 1, 'Goal switched. Your new plan starts Mon, Oct 12.'],
      ['run_marathon', 'run_half', '2027-01-03', '2026-09-28', 1, 'Goal switched. Your new plan starts Mon, Sep 28.'],
      ['run_10k', 'run_half', '2026-10-25', '2026-07-20', 7, 'Goal switched. Program rebuilt from this week.'],
      ['run_half', 'run_marathon', '2026-12-06', '2026-08-03', 5, 'Goal switched. Program rebuilt from this week.'],
      ['run_5k', 'run_10k', '2026-10-25', '2026-08-31', 1, 'Goal switched. Program rebuilt from this week.'],
    ];
    for (const [goal, to, race, start, week, words] of ROWS) {
      const t = after(goal, 0, '10'), { prog: p, toast } = swap(t, to), what = goal + ' to ' + to;
      assert.deepEqual([p.cfg.raceDate, p.startDate, p.totalWeeks, toast], [race, start, WEEKS[to], words], what);
      assert.deepEqual(p.cfg._runOpen, { week, mi: 10, ease: week }, what + ': the gate opens where they join');
      assert.equal(p.cfg._slide, undefined, what);
      holds(t, p, 0, race, what);
    }
  });
  test('switched there and back, it is the first program again', () => {
    const t = after('run_half', 0, '10');
    swap(t, 'run_10k');
    const back = swap(t, 'run_half').prog;
    assert.deepEqual([back.startDate, J(back.weeks)], [t.before.startDate, J(t.before.weeks)]);
  });
  test('the weeks before an older program opened are not missed ones when its start moves back', () => {
    const t = after('run_10k', 0, '10'), [p] = JSON.parse(t.store.get('ia_programs')!);
    delete p.blockOpen; t.store.set('ia_programs', J([p]));
    swap(t, 'run_half');
    assert.deepEqual([stored(t.store).startDate, stored(t.store).blockOpen], ['2026-07-20', MONDAY]);
  });
  test('a race already behind them does not move the start', () => {
    const t = after('run_10k', 0, '10'), late = { ...t, day: '2026-10-26', now: at('2026-10-26') };
    swap(late, 'run_half');
    assert.equal(stored(t.store).startDate, MONDAY);
  });
  test('a moved race date moves the start by as much', () => {
    const t = after('run_half', 0), r = move(t, '2026-12-13');
    assert.deepEqual([r.prog.startDate, r.prog.totalWeeks, r.toast], ['2026-09-07', 14, 'Race day Sun, Dec 13. Your plan starts Mon, Sep 7.']);
    holds(t, r.prog, 0, '2026-12-13', 'half');
  });
});

describe('with training on the record: the record stays and the plan slides', () => {
  test('a half after three weeks, its race moved: the long runs still to come', () => {
    const DONE = '3.7, 4.5, 5.5, ';
    const ROWS: [string, number, string, string][] = [
      // A week later, they run the plan's third week again. A week sooner, its fifth is next, no more than a mile past their longest.
      ['2026-12-13', 15, '5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6', 'Race day Sun, Dec 13. Your plan lines up with it.'],
      ['2026-11-29', 13, '6.5, 7.5, 9, 10, 11, 8, 12, 8, 6', 'Race day Sun, Nov 29. Your plan lines up with it.'],
      // Six weeks later, the plan they are on carries them to its new first week, 12 October: three quarters of 5.5 miles (A8).
      ['2027-01-17', 20, '6.5, 6.5, 7.5, 4, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6', 'Race day Sun, Jan 17. Your plan starts over Mon, Oct 12.'],
      ['2026-12-06', 14, '6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6', 'Race day Sun, Dec 6. Your plan starts Mon, Aug 31.'],
    ];
    for (const [race, weeks, ahead, words] of ROWS) {
      const t = after('run_half', 3), r = move(t, race);
      assert.deepEqual([r.set, r.prog.totalWeeks, longs(r.prog), r.toast], [true, weeks, DONE + ahead, words], race);
      holds(t, r.prog, 3, race, race);
    }
  });
  test('one race switched for another after three weeks: the long runs still to come', () => {
    const ROWS: [string, string, string, string, string][] = [
      // The half carries them to the 10K's first week, 12 October.
      ['run_half', 'run_10k', '2026-12-06', '6.5, 6.5, 7.5, 4, 4, 4.5, 5.5, 6.2, 7, 6.2', 'Goal switched. Your new plan starts Mon, Oct 12.'],
      // Eight weeks to a half from a longest run of 4.5 miles: a mile a week, never the plan's own 11 and 12.
      ['run_10k', 'run_half', '2026-10-25', '5.5, 6.5, 7.5, 6', 'Goal switched. Program rebuilt from this week.'],
      // The same length: from a longest run of 3 miles, a mile a week, not the plan's 5.5 and 7.
      ['run_5k', 'run_10k', '2026-10-25', '4, 5, 6, 6.2', 'Goal switched. Program rebuilt from this week.'],
    ];
    for (const [goal, to, race, ahead, words] of ROWS) {
      const t = after(goal, 3), r = swap(t, to), what = goal + ' to ' + to;
      assert.deepEqual([longs(r.prog, 4), r.toast], [ahead, words], what);
      holds(t, r.prog, 3, race, what);
    }
  });
  test('every plan, moved and switched, after one week, three and six: race day is right and no trained day changes', () => {
    let n = 0;
    for (const goal of RACES) for (const k of [1, 3, 6]) for (const answer of ['', '6']) {
      for (const to of RACES) if (to !== goal) { const t = after(goal, k, answer); holds(t, swap(t, to).prog, k, t.before.cfg.raceDate, `${goal} to ${to}, ${k} weeks`); n++; }
      for (const days of [-14, -7, 7, 14, 42, 140]) {
        const t = after(goal, k, answer), race = plus(t.before.cfg.raceDate, days);
        if (weeksTo(race) <= k) continue;
        holds(t, move(t, race).prog, k, race, `${goal} moved ${days} days, ${k} weeks`); n++;
      }
    }
    assert.ok(n > 200, String(n));
  }, 240000);
  test('an answer four weeks old is not their past month: the climb is from the longest run of the last four weeks', () => {
    const typed = (goal: string, k: number, to: string, mark?: (comp: any) => void): any => {
      const t = after(goal, k, '10', {}, '25');
      if (mark) { const key = 'ia_comp_' + t.id, comp = JSON.parse(t.store.get(key)); mark(comp); t.store.set(key, J(comp)); }
      return swap(t, to).prog;
    };
    const ahead = (p: any, k: number): string => longs(p, k + 1), only = (weeks: number[]) => (comp: any): void => Object.keys(comp).forEach((d) => { if (!weeks.includes(+/^w(\d+)/.exec(d)![1]!)) delete comp[d]; });
    // Six weeks of a half, 7.5 miles the longest: a mile and a half more, not 11.5.
    const far = typed('run_half', 6, 'run_marathon');
    assert.deepEqual([far.cfg._runOpen.mi, far.cfg._runOpen.early, ahead(far, 6)], [7.5, 10, '9, 10.5, 90m, 12, 13.5, 12, 10']);
    // Four weeks of a 10K, 7 the longest: a mile more, not 11.
    const four = typed('run_10k', 4, 'run_half');
    assert.deepEqual([four.cfg._runOpen.mi, ahead(four, 4)], [7, '8, 8, 6']);
    // Three weeks: the answer is still their past month.
    const three = typed('run_10k', 3, 'run_half');
    assert.deepEqual([three.cfg._runOpen.mi, three.cfg._runOpen.early], [10, undefined]);
    // Nothing done in the last four weeks: the longest before them.
    assert.equal(typed('run_half', 6, 'run_marathon', only([1])).cfg._runOpen.mi, 7);
  });
  test('an answer four weeks old still sets where the early long runs start', () => {
    // Three quarters of 10 is 7.
    const t = after('run_half', 6, '10', {}, '25'), p = move(t, plus(t.before.cfg.raceDate, 140)).prog;
    assert.deepEqual([p.cfg._runOpen.mi, p.cfg._runOpen.early], [7.5, 10]);
    assert.equal(says(long(p, p.cfg._runOpen.week)), '7 mi');
  });
  test('the switch sheet names the week of the new plan they would join, counted back from the race', () => {
    const says = (t: Trained, to: string): string => /^You would drop into (.*?) without/.exec(goalView(t.store, { progId: t.id, sport: 'run', sel: to, inputs: {} }, new Date(t.now))!.view.decision!.body)![1]!;
    // Six weeks of a half's fourteen gone: eight left of the marathon's eighteen, so its week 11.
    assert.equal(says(after('run_half', 6), 'run_marathon'), 'week 11 of a bigger build');
    // Two weeks of a 10K's eight gone: six left of the half's fourteen, so its week 9.
    assert.equal(says(after('run_10k', 2), 'run_half'), 'week 9 of a bigger build');
    // No race date: the week they are in, as the switch joins it.
    const t = after('run_10k', 3), p = stored(t.store); p.cfg.raceDate = null; t.store.set('ia_programs', J([p]));
    assert.equal(says(t, 'run_half'), 'week 4 of a bigger build');
  });
  test('with nothing typed, the plan they land in climbs from what they have run', () => {
    // One 2 mile long run done, seven weeks to a marathon: a mile and a half a week, not the plan's 16.
    const t = after('run_5k', 1), p = swap(t, 'run_marathon').prog;
    assert.deepEqual([p.cfg._runOpen, longs(p, 2)], [{ week: 2, back: 2, mi: 2 }, '3.5, 5, 6.5, 8, 9.5, 10']);
  });
  test('with no race date, a switch joins the new plan at the same week, or earlier when too few would be left', () => {
    const ROWS: [string, string, number, number, string, boolean][] = [
      // Week 10 of a half: a 5K needs four weeks, so its last four are ahead and it ends in week 13. Off 11 miles, 7 is as
      // far as a 5K's long run goes under 75 minutes (A8).
      ['run_half', 'run_5k', 9, 13, '7, 7, 3.1', true],
      // Week 4 of a 5K: the half's week 4, climbing from 3 miles, and ten more after it.
      ['run_5k', 'run_half', 3, 14, '4, 5, 6, 7, 8, 9, 8, 10, 8, 6', true],
      // With no event the half is 11 weeks, and week 10 joins it with its six still ahead.
      ['run_5k', 'run_half', 3, 11, '4, 5, 6, 7, 8, 9, 8', false],
      ['run_marathon', 'run_half', 9, 15, '9, 9, 10, 11, 8', false],
    ];
    for (const [goal, to, k, weeks, ahead, eventTargeted] of ROWS) {
      const t = after(goal, k, '', { raceDate: '', eventTargeted }), { prog: p } = swap(t, to), what = goal + ' to ' + to;
      assert.deepEqual([p.startDate, p.totalWeeks, stored(t.store).totalWeeks, longs(p, k + 1)], [MONDAY, weeks, weeks, ahead], what);
      for (let w = 1; w <= k; w++) assert.equal(J(p.weeks[w]), J(t.before.weeks[w]), `${what}: trained week ${w}`);
      assert.equal(J(launch(t.store, t.day).weeks), J(p.weeks), what);
    }
  });
  test('changed midweek, the days behind them stay the old plan\'s and the days ahead are the new one\'s, Sunday among them', () => {
    // Thursday of week 4 of a half racing Sunday 6 December. Moved to that Saturday, the length and the slide are the same and
    // the race card alone moves.
    const t = after('run_half', 3), thu = { ...t, day: '2026-09-24', now: at('2026-09-24') };
    const { prog: p } = move(thu, '2026-12-05');
    assert.deepEqual([raceDays(p), p.totalWeeks, p.cfg._slide], [['2026-12-05'], 14, undefined]);
    const gone = launch(t.store, '2026-12-07');
    assert.deepEqual(raceDays(gone), ['2026-12-05'], 'one race day once it has passed, unlogged');
    for (const d of ['mon', 'tue', 'wed']) assert.equal(J(gone.weeks[4][d]), J(t.before.weeks[4][d]), d + ' behind them');
    // Moved a week later, week 4 is the plan's third week again: 5.5 miles, not 6.5, and still so once the week has gone.
    const u = after('run_half', 3), mid = { ...u, day: '2026-09-24', now: at('2026-09-24') };
    const { prog: q } = move(mid, '2026-12-13');
    assert.deepEqual([says(long(q, 4)), says(long(launch(u.store, '2026-09-30'), 4))], ['5.5 mi', '5.5 mi']);
  });
  test('months away, the weeks in between turn over the plan\'s first four, never its taper or its race', () => {
    const t = after('run_5k', 1), p = move(t, plus('2026-10-25', 140)).prog;
    assert.equal(longs(p), '2, 2.5, 3, 3, 3.5, 4, 3, 3, 2, 2.5, 3, 3, 2, 2.5, 3, 3, 2, 2.5, 3, 3, 2, 2.5, 3, 3, 3.5, 4, 3.1');
  });
  test('the lifting keeps its own easy weeks', () => {
    const t = after('run_half', 3), p = move(t, '2026-12-13').prog;
    assert.deepEqual([t.before.liftRecoveryWeeks, p.liftRecoveryWeeks, p.taperWeeks], [[4, 8, 12], [4, 8, 12], [14, 15]]);
  });
  test('moved away and back, it is the program it was', () => {
    const t = after('run_half', 3);
    move(t, '2027-01-17'); move(t, '2027-01-31'); move(t, '2026-12-13');
    const p = move(t, '2026-12-06').prog;
    assert.deepEqual([p.cfg._slide, J(p.weeks)], [undefined, J(t.before.weeks)]);
  });
  test('changed twice before the new plan opens, the weeks until then are still the first plan\'s', () => {
    const t = after('run_half', 3), once = swap(t, 'run_10k').prog, { prog: twice, toast } = move(t, '2026-12-13');
    assert.equal(toast, 'Race day Sun, Dec 13. Your plan starts Mon, Oct 19.', 'a 10K they have not begun does not start over');
    assert.equal(longs(twice, 4), '6.5, 6.5, 7.5, 9, 4, 4, 4.5, 5.5, 6.2, 7, 6.2');
    assert.equal(J(twice.weeks[5]), J(once.weeks[5]));
  });
  test('a race day behind them, or before a week they trained, is refused and nothing is stored', () => {
    const t = after('run_half', 3), was = t.store.get('ia_programs');
    for (const iso of ['2026-09-20', '2026-09-06', '2026-08-01']) {
      const r = move(t, iso);
      assert.deepEqual([r.set, r.toast, r.prog.cfg.raceDate], [false, DATE_TOASTS.behind, '2026-12-06'], iso);
      assert.equal(t.store.get('ia_programs'), was, iso);
    }
  });
  test('switched to a goal that is not a race, the program keeps the length it stands at', () => {
    const t = after('run_half', 3); move(t, '2026-12-13');
    const p = swap(t, 'run_base').prog;
    assert.deepEqual([p.cfg._slide, p.totalWeeks, p.startDate], [undefined, 15, MONDAY]);
    for (let w = 1; w <= 3; w++) assert.equal(J(p.weeks[w]), J(t.before.weeks[w]));
  });
  test('the engine builds a slid plan from the config alone, the same twice', () => {
    const t = after('run_half', 3), p = move(t, '2026-12-13').prog, cfg = J(p.cfg);
    const [a, b] = [buildProgram(JSON.parse(cfg)), buildProgram(JSON.parse(cfg))];
    assert.equal(J(a.weeks), J(b.weeks));
    assert.equal(J(p.cfg), cfg);
  });
});

// D357 A8. Three quarters of the longest long run of the last four weeks, to the half mile below, until the plan passes it.
describe('a race pushed back, or a goal switched, with training done: the long runs start from what they ran', () => {
  const mile = (goal: string, m: string): any => ({ cardioGoals: { run: { id: goal, label: goal, mileBestMins: m, mileBestSecs: '00', baseline: '' } } });
  const HALF = '9, 10, 11, 8, 12, 8, 6';
  test('nine weeks into a half, longest 11, the race eight weeks later: 7 miles next, whatever they typed', () => {
    // Three quarters of 11 is 8. At an 8:00 mile that is 84 minutes and 7 is 74, so it is 7 (call 13). 4.5 before.
    for (const [answer, weekly] of [['', ''], ['3', '10'], ['10', ''], ['10', '25']] as const) {
      const t = after('run_half', 9, answer, {}, weekly), p = move(t, '2027-01-31').prog;
      assert.equal(longs(p, 10), '7, 7, 7, 7, 7.5, ' + HALF, answer + '/' + weekly);
      holds(t, p, 9, '2027-01-31', answer + '/' + weekly);
    }
  });
  test('at a mile time where 8 miles is not one mile past 75 minutes, it is 8', () => {
    for (const m of ['7', '9', '10', '12']) assert.equal(longs(move(after('run_half', 9, '', mile('run_half', m)), '2027-01-31').prog, 10), '8, 8, 8, 8, 8, ' + HALF, m + ':00');
  });
  test('the 5K and the 10K six weeks in, six weeks later, and a half switched to a 10K', () => {
    assert.equal(longs(move(after('run_5k', 6), '2026-12-06').prog, 7), '3, 3, 3, 3, 3.5, 4, 3.1', 'longest 4');
    assert.equal(longs(move(after('run_10k', 6), '2026-12-06').prog, 7), '5, 5, 5, 5.5, 6.2, 7, 6.2', 'longest 7');
    assert.equal(longs(swap(after('run_half', 9), 'run_10k').prog, 10), '7, 7, 7, 6.2', 'longest 11');
  });
  test('the easy weeks and the taper keep the plan\'s own long run', () => {
    // Twelve weeks into a marathon, longest 16: 12 miles, but for the easy week of 7.
    assert.equal(longs(move(after('run_marathon', 12), '2027-02-28').prog, 13).split(', ').slice(0, 3).join(', '), '12, 12, 7');
  });
  test('guards what must not change: nothing run in the last four weeks, the plan\'s own climb', () => {
    const t = after('run_half', 9), late = { ...t, day: '2026-11-30', now: at('2026-11-30') }, p = move(late, '2027-01-31').prog;
    assert.equal(p.cfg._runOpen.back, undefined);
    assert.equal(longs(p, 14).split(', ').slice(0, 4).join(', '), '7.5, 9, 10, 11');
  });
  test('guards what must not change: a race pulled in, and one moved there and back', () => {
    assert.equal(longs(move(after('run_half', 9), '2026-11-29').prog, 10), '12, 8, 6');
    const t = after('run_half', 9); move(t, '2027-01-31');
    assert.equal(J(move(t, '2026-12-06').prog.weeks), J(t.before.weeks));
  });
});
