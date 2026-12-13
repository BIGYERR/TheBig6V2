// The Expo deck's logging against today's, swept (the integration file of this name walks HALF_MANNY; this walks the
// ten seeded programs of support/programs.ts). Each program goes through the standard history (support/stored-state.ts
// life), and at each of its five stretches every training day of the week in view is worked through its deck on both
// apps, the stores, the fields and the toasts held equal after every tap (support/native-deck-logging.ts). Every
// launch a phone makes here is a launch of the beta's seam too (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/sweeps-native-deck-logging.json.br, rolled,, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-deck-swap-page.ts with support/native-launch-page.ts,
// booted only under UPDATE_WALKS=page, where every comparison is made live against the page as before and the record
// is written; from the record each launch the page made is replayed where it fell.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import type { Cfg } from '@ia/core';
import { tally, workDay } from '../support/native-deck-logging.ts';
import { both, nextMorning, weekInView } from '../support/native-deck-swap.ts';
import { launches, sameLaunch } from '../support/native-launch.ts';
import { PROGRAMS } from '../support/programs.ts';
import { type PagePhone, walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';

const T = walkTape('sweeps/native-deck-logging', { rolled: true });
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
const PAGE = T.fromPage ? await import('../support/native-deck-swap-page.ts') : null;
const PHONE = T.fromPage ? await import('../support/stored-state.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

test('the ten seeded programs: every training day of the week in view, at each stretch, worked through its deck on both apps', () => {
  assert.equal(Object.keys(PROGRAMS).length, 10);
  const C = tally();
  let stages = 0;
  const before = launches.compared;
  for (const [name, seeded] of Object.entries(PROGRAMS)) {
    // The seeded swim goal gets the timed 500 the wizard asks for, as tests/sweeps/stored-state.test.ts gives it.
    const cfg: Cfg = seeded.cardioGoals.swim ? { ...seeded, cardioGoals: { ...seeded.cardioGoals, swim: { ...seeded.cardioGoals.swim, baseMins: '10', baseSecs: '30' } } } : seeded;
    let n = 0;
    let P: PagePhone | null = null;
    T.each<string>('stage', (step) => { PHONE!.life(cfg, CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, (stage) => {
      // Both apps launched on the keys as they stand, and the launch's reminder compared (support/native-deck-swap.ts).
      void name; void stage;
      const B = both(T, PAGE, P);
      const { week, days } = weekInView(B);
      for (const d of days) workDay(B, week, d, n++, C);
      nextMorning(B);
      stages++;
    });
  }
  assert.equal(stages, 50);
  assert.ok(launches.compared - before >= 150, 'each launch here was a launch of the beta\'s seam too: ' + JSON.stringify(launches));
  // HALF_MANNY alone makes 24 days and 1,246 taps (the integration file); ten programs make several times that.
  assert.ok(C.days >= 100 && C.taps >= 4000 && C.checks >= C.taps, JSON.stringify(C));
  assert.ok(C.logs >= 60 && C.dones >= 200 && C.commits >= 150 && C.skips >= 80 && C.undos >= 60 && C.marks >= 100 && C.pills >= 30 && C.popups >= 60, JSON.stringify(C));
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], JSON.stringify({ walk: C, launches }));
});
