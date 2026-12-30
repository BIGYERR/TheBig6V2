// The Expo app's Random Workout against today's, swept (the integration file of this name walks HALF_MANNY; this
// walks the ten seeded programs of support/programs.ts, whose goals draw from all five pools and, for the two
// endurance programs, from the balanced pool a goal with none of its own falls back to). Each program goes through
// the standard history (support/stored-state.ts life), and at each of its five stretches the sheet is worked through
// on both apps twice, with no day opened since the launch and with one opened first: the stores, the fields, the
// sheet and the toasts held equal after every tap, and each Complete raising the same pop-up on both
// (support/native-random-workout.ts). On each program's third week every workout of See All is shown on both.
// Every launch a phone makes here is a launch of the beta's seam too (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/sweeps-native-random-workout.json.br, rolled,, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-random-workout-page.ts with support/native-launch-page.ts,
// booted only under UPDATE_WALKS=page, where every comparison is made live against the page as before and the record
// is written; from the record each launch the page made is replayed where it fell.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import type { RandProgram } from '../../frontends/native/src/random-workout/random-screen.ts';
import { both } from '../support/native-deck-swap.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { TwoRandoms, randTally, walkRandom } from '../support/native-random-workout.ts';
import { PROGRAMS } from '../support/programs.ts';
import { walkTape } from '../support/walk-tape.ts';
const J = JSON.stringify;

const T = walkTape('sweeps/native-random-workout', { rolled: true });
T.on('launch', (what: string) => sameLaunch(T, what));

test('the ten seeded programs: Random Workout worked through on both apps at each stretch, and every workout of See All shown on both in the third week', () => {
  assert.equal(Object.keys(PROGRAMS).length, 10);
  const C = randTally(), S = randTally();
  const goals: Record<string, number> = {};
  let stages = 0, n = 0;
  for (const name of Object.keys(PROGRAMS)) {
    T.each<string>('stage', (stage) => {
      for (const day of [false, true]) walkRandom(both(T), n++, C, name + ', ' + stage + (day ? ', a day opened first' : ', no day opened'), { day });
      if (stage === '3 third week') {
        const B = both(T);
        const R = new TwoRandoms(B, 31 + n, S, name + ', every workout');
        for (let i = 0; i < 149; i++) R.show(i);
        const goal = String((B.grid as RandProgram).goal);
        goals[goal] = (goals[goal] || 0) + 1;
      }
      stages++;
    });
  }
  assert.equal(stages, 50);
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], J({ walk: C, shown: S, goals }));
  // Typed from the seeded programs' goals (tests/measure/native-row7_today.md, section B): two of the ten have no
  // pool of their own.
  assert.deepStrictEqual(goals, { athletic: 2, balanced: 3, endurance: 2, fatloss: 1, hypertrophy: 1, strength: 1 });
  assert.equal(S.shown, 1490, J(S));
  // Each kind of tap was made and compared. The floors sit under what was measured when this was written.
  assert.ok(C.checks >= C.taps && C.taps >= 1500, J(C));
  assert.ok(C.opens >= 180 && C.filters >= 300 && C.draws >= 800 && C.daysOpened >= 50, J(C));
  assert.ok(C.sheets >= 90 && C.picks >= 90 && C.unswaps >= 45, 'swaps: ' + J(C));
  assert.ok(C.skips >= 140 && C.undos >= 80 && C.steps >= 150 && C.typed >= 140 && C.logs >= 160, 'the minus and set logging: ' + J(C));
  assert.ok(C.resets >= 50 && C.completes >= 90 && C.weeks >= 90, 'the reset and Complete: ' + J(C));
  for (const k of ['a training day → Streak: N.', 'a rest day → Streak: N.']) assert.ok((C.landed[k] || 0) >= 10, k + ': ' + J(C.landed));
  for (const k of ['head: not done', 'cardio: run-block', 'note', 'section: block', 'section: round', 'section: a skipped round', 'item: skipped', 'card: swapped in']) assert.ok((C.kinds[k] || 0) + (S.kinds[k] || 0) >= 1, k + ' was never drawn: ' + J(C.kinds));
  // No card reads what a program day logged: none is logged, and none offers a load (D356).
  for (const k of ['card: logged on the day in hand', 'card: a reuse pill', 'card: a stale reuse pill', 'card: the stale warning spoken']) assert.equal((C.kinds[k] || 0) + (S.kinds[k] || 0), 0, k + ': ' + J(C.kinds));
});
