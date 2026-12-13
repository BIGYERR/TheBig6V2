// The Expo deck's swap sheet against today's, swept (the integration file of this name walks HALF_MANNY; this walks
// the ten seeded programs of support/programs.ts). Each program goes through the standard history
// (support/stored-state.ts life), and at each of its five stretches: every swap sheet of every day of the live grid
// is today's, whole; and every training day of the week in view is worked through its deck on both apps with swaps
// among the logging, the stores, the fields, the cards and the toasts held equal after every tap
// (support/native-deck-swap.ts), each nudge that comes due answered on both and each day marked done raising the same
// pop-up on both. Every launch a phone makes here is a launch of the beta's seam too
// (support/native-launch.ts), so each launch after swapped days is compared as well.
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/sweeps-native-deck-swap.json.br, rolled,, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-deck-swap-page.ts with support/native-launch-page.ts,
// booted only under UPDATE_WALKS=page, where every comparison is made live against the page as before and the record
// is written; from the record each launch the page made is replayed where it fell.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import type { Cfg } from '@ia/core';
import { tally } from '../support/native-deck-logging.ts';
import { both, everySheet, nextMorning, swapDay, weekInView } from '../support/native-deck-swap.ts';
import { launches, sameLaunch } from '../support/native-launch.ts';
import { PROGRAMS } from '../support/programs.ts';
import { type PagePhone, walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';

const T = walkTape('sweeps/native-deck-swap', { rolled: true });
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
const PAGE = T.fromPage ? await import('../support/native-deck-swap-page.ts') : null;
const PHONE = T.fromPage ? await import('../support/stored-state.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

test('the ten seeded programs: every swap sheet of the live grid at each stretch, and every training day of the week in view worked through its deck with swaps on both apps', () => {
  assert.equal(Object.keys(PROGRAMS).length, 10);
  const S = tally(), C = tally();
  let stages = 0;
  const before = launches.compared;
  for (const [name, seeded] of Object.entries(PROGRAMS)) {
    // The seeded swim goal gets the timed 500 the wizard asks for, as tests/sweeps/stored-state.test.ts gives it.
    const cfg: Cfg = seeded.cardioGoals.swim ? { ...seeded, cardioGoals: { ...seeded.cardioGoals, swim: { ...seeded.cardioGoals.swim, baseMins: '10', baseSecs: '30' } } } : seeded;
    let n = 0;
    let P: PagePhone | null = null;
    T.each<string>('stage', (step) => { PHONE!.life(cfg, CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, (stage) => {
      const B = both(T, PAGE, P);
      everySheet(B, S, name + ', ' + stage);
      const { week, days } = weekInView(B);
      for (const d of days) swapDay(B, week, d, n++, C);
      nextMorning(B);
      stages++;
    });
  }
  assert.equal(stages, 50);
  assert.ok(launches.compared - before >= 150, 'each launch here was a launch of the beta\'s seam too: ' + JSON.stringify(launches));
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], JSON.stringify({ sheets: S, walk: C, launches }));
  // tests/measure/native-deck-swap_writes.md counts 12,131 moves that offer a swap over these fifty launches, 46 of
  // them with no row to pick. The floors sit under what was measured when this was written.
  assert.ok(S.sheets >= 12000 && S.rows >= 120000 && S.empty >= 40, 'every sheet: ' + JSON.stringify({ sheets: S.sheets, rows: S.rows, empty: S.empty }));
  assert.ok(C.days >= 100 && C.checks >= C.taps && C.picks >= 400 && C.unswaps >= 250 && C.nudges >= 30, 'the walk: ' + JSON.stringify(C));
  // The nudge answered on both apps, a core, trunk or carry move as any other (D291). Before D291 four of them had
  // to be left alone on their turn, and once the page the nudge was answered on held another program than a fresh
  // launch: the engine's shared items (tests/measure/day-edits_shared-items.md).
  assert.ok(C.accepted >= 25 && C.declined >= 25 && C.moved >= 15 && C.popups >= 100, 'the nudge\'s answers and the pop-ups after Mark the day done: ' + JSON.stringify(C));
  // Measured: 1,083 picks that keep their numbers, 59 onto a lift with no load, 12 onto a lift whose window moves the
  // reps, and 1 held by an injury plan.
  assert.ok((C.swapToasts['same'] || 0) >= 300 && (C.swapToasts['no load'] || 0) >= 10 && (C.swapToasts['window'] || 0) >= 5, 'the toasts: ' + JSON.stringify(C.swapToasts));
  assert.ok(Object.keys(C.swapToasts).some((k) => / held$/.test(k)), 'a pick held by an injury plan: ' + JSON.stringify(C.swapToasts));
});
