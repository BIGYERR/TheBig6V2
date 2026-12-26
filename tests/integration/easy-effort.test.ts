// Easy effort (P-EASYEFFORT, D360, docs/decisions/easy-effort.md): a race program's recovery runs and long runs go by
// effort under the speed limit, with no target pace. Every expected line is typed from the ruling's hand table: a 10:30
// mile, whose limit is (12:00 + 13:20) / 2 = 12:40.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { runEffort } from '@ia/core';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { runWorkout } from '../../core/src/watch/run-steps.ts';
import { doseFromCardio } from '../../frontends/native/src/day-detail/sheet-readers.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { fixtures } from '../support/core-engine.ts';
import { clone, loadCoreAt } from '../support/pace-clock.ts';

interface Run { type: string; subtype: string; detail: string; isNRC?: true; dose?: { k: string; tgt?: number; cap?: number } }
const IA = loadCoreAt(new Date(2026, 7, 3, 9, 0, 0));
type Grid = Record<string, Record<string, { cardio?: Run | Run[] }>>;
const gridOf = (goal: string): Grid => {
  const cfg = clone(fixtures.HALF_MANNY);
  Object.assign(cfg.cardioGoals.run, { id: goal, label: goal });
  return IA.buildProgram(cfg).weeks as Grid;
};
const listOf = (c?: Run | Run[]): Run[] => ([] as Run[]).concat(c || []).filter((x) => x.type === 'run');
const HALF = gridOf('run_half');
const run = (w: number, d: string): Run => listOf(HALF[w]![d]!.cardio)[0]!;

test('the half plan at a 10:30 mile: a recovery run and a long run say the effort and the limit, and no other pace', () => {
  assert.equal(run(3, 'tue').detail, '25 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sentences. Slower is always fine. Start easy, finish a touch quicker. Do not run faster than 12:40/mi.');
  assert.equal(run(3, 'sat').detail, '5.5 Mile Run: 5.5 mile run, run as a progression. Start easy, finish a touch quicker. A talking effort the whole way. Average no faster than 12:40/mi.');
  assert.equal(run(14, 'sat').detail, '2 Mile recovery run. 2 mi easy, 4 to 5 out of 10. You can talk in full sentences. Slower is always fine. Start easy, finish a touch quicker. Do not run faster than 12:40/mi.');
});

test('the race pace long run keeps its race pace and reads as one that finishes at it; race day keeps its target', () => {
  const w12 = run(12, 'sat');
  assert.match(w12.detail, /6 miles easy, then the last 2 at Half Marathon Pace \(12:10\/mi\)\./);
  assert.equal(doseFromCardio(w12)!.effort, 'finish');
  const race = listOf(Object.values(HALF[14]!).flatMap((d) => listOf(d.cardio))).find((c) => /RACE DAY/.test(c.subtype))!;
  assert.match(race.detail, /Target pace 12:10\/mi/);
  assert.equal(doseFromCardio(race)!.effort, undefined);
});

test('the four race plans: every recovery and long run before the race goes by effort, no speed run or race does, and each easy run keeps its steps for the watch', () => {
  let easy = 0, finish = 0;
  for (const goal of ['run_5k', 'run_10k', 'run_half', 'run_marathon'])
    for (const c of Object.values(gridOf(goal)).flatMap((w) => Object.values(w)).flatMap((d) => listOf(d.cardio))) {
      const want = /RACE DAY|TIME TRIAL/.test(c.subtype) || !/^(Recovery Run|Long Run)/.test(c.subtype) ? null : /then the last/.test(c.detail) ? 'finish' : 'easy';
      assert.equal(runEffort(c), want, goal + ' ' + c.subtype + ': ' + c.detail);
      if (!want) continue;
      want === 'easy' ? easy++ : finish++;
      assert.doesNotMatch(c.detail, /Recovery Pace/, c.detail);
      assert.ok(runWorkout(c)?.read, 'read for the watch: ' + c.detail);
      if (want === 'easy') assert.equal((c.detail.match(/\d+:\d\d\/mi/g) || []).length, 1, 'the limit alone: ' + c.detail);
    }
  assert.ok(easy > 100 && finish >= 2, `${easy} easy, ${finish} with a race pace finish`);
});

test('an athlete mid program: a run already trained keeps the words it was run with, and the next one takes the new ones', () => {
  const WAS = '25 min recovery run at Recovery Pace (13:20/mi). 4–5/10 effort. Do not run faster than 12:40/mi.';
  const old = clone(IA.buildProgram(clone(fixtures.HALF_MANNY)));
  for (const w of [3, 4]) (old.weeks[w].tue.cardio as Run).detail = WAS;
  // The race is Sunday 2026-12-06 and the program 14 weeks, so week 1's Monday is 2026-08-31. Today is week 3's Wednesday.
  Object.assign(old, { id: 'p1', name: 'Mine', created: 5, startDate: '2026-08-31', overlays: [] });
  const store = memoryStore({ ia_active: 'p1', ia_programs: JSON.stringify([old]), ia_hist_p1: JSON.stringify({ w3_tue: old.weeks[3].tue }), ia_comp_p1: JSON.stringify({ w3_tue: { title: 'x', ts: 1, status: 'complete' } }) });
  const live = liveProgram(store, new Date(2026, 8, 16, 9).getTime(), { overlay: () => {}, freeze: () => {}, rebuild: () => {} })!.weeks as unknown as Grid;
  assert.equal((live[3]!['tue']!.cardio as Run).detail, WAS);
  assert.match((live[4]!['tue']!.cardio as Run).detail, /^\d+ min recovery run\. Easy, 4 to 5 out of 10\./);
});
