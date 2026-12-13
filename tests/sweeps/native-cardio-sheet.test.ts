// The Expo app's cardio sheet against today's page (MIGRATION.md phase 3, row 3), on the ten seeded programs through
// the standard history: every training day of the week in view, at each stretch, has its cardio log worked through on
// both apps, and after every tap every ia_ key is equal, value for value, no family left out, with the form, the
// fields on show, the dose, the readout, each wheel's place and every toast. The runs' two rep forms, the rides and the
// swims are here; tests/integration/native-cardio-sheet.test.ts is HALF_MANNY's part of this, in the fast run.
// Every expected value is today's page, on purpose (support/native-cardio-sheet.ts).
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/sweeps-native-cardio-sheet.json.br, rolled,, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-cardio-sheet-page.ts with support/native-launch-page.ts,
// booted only under UPDATE_WALKS=page, where every comparison is made live against the page as before and the record
// is written; from the record each launch the page made is replayed where it fell.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import type { Cfg } from '@ia/core';
import { cardioTally, workCard } from '../support/native-cardio-sheet.ts';
import { tally, workDay } from '../support/native-deck-logging.ts';
import { both, weekInView } from '../support/native-deck-swap.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { sheetTally } from '../support/native-session-sheet.ts';
import { PROGRAMS } from '../support/programs.ts';
import { type PagePhone, walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';

const T = walkTape('sweeps/native-cardio-sheet', { rolled: true });
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phone, its histories and today's handlers, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-cardio-sheet-page.ts') : null;
const PHONE = T.fromPage ? await import('../support/stored-state.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

/** The seeded swim goal gets the timed 500 the wizard asks for, as tests/sweeps/stored-state.test.ts gives it. */
const walkable = (seeded: Cfg): Cfg => (seeded.cardioGoals.swim ? { ...seeded, cardioGoals: { ...seeded.cardioGoals, swim: { ...seeded.cardioGoals.swim, baseMins: '10', baseSecs: '30' } } } : seeded);

test('the ten seeded programs: every cardio of the week in view, at each stretch, logged by hand on both apps', () => {
  assert.equal(Object.keys(PROGRAMS).length, 10);
  const S = sheetTally(), C = cardioTally(), D = tally();
  let stages = 0;
  for (const seeded of Object.values(PROGRAMS)) {
    let n = 0;
    let P: PagePhone | null = null;
    T.each<string>('stage', (step) => { PHONE!.life(walkable(seeded), CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, () => {
      const B = both(T, PAGE, P);
      const { week, days } = weekInView(B);
      for (const d of days) {
        // Every third day its lift is worked through the deck first and left unmarked, so the cardio's saves carry set drafts.
        if (n % 3 === 0) workDay(B, week, d, n, D, false);
        workCard(B, week, d, n++, S, C);
      }
      stages++;
    });
  }
  assert.equal(stages, 50);
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], JSON.stringify({ sheet: S, cardio: C }));
  // The floors sit under what was measured: 173 days, 3,906 taps, 2,255 rests of a wheel (2,087 wrote, 168 did not,
  // 156 jumped back toward the middle), 35 steps of the stepper, 375 Log taps (135 on an empty card), 516 chips (173
  // on the sport the card was on), and the forms drawn 238 times: 77 time, 72 distance, 23 miles and pace, 12 reps,
  // 33 rides, 21 swims.
  assert.ok(S.days >= 160 && S.taps >= 3500 && S.checks >= S.taps, 'days and taps: ' + JSON.stringify({ S, C }));
  assert.ok(C.rolls >= 2000 && C.rollsWritten >= 1800 && C.rollsHeld >= 120 && C.recentres >= 120 && C.steps >= 25, 'the wheels and the stepper: ' + JSON.stringify(C));
  assert.ok(C.logs >= 330 && C.logsEmpty >= 110 && (C.toasts['Run logged ✓'] || 0) >= 90 && (C.toasts['Ride logged ✓'] || 0) >= 40 && (C.toasts['Swim logged ✓'] || 0) >= 60, 'Log: ' + JSON.stringify(C));
  assert.ok(C.pickers >= 300 && C.chips >= 450 && C.chipsSame >= 150 && C.parked >= 200 && C.returned >= 90, 'the picker: ' + JSON.stringify(C));
  assert.ok(C.alone >= 160 && C.readouts >= 3500, 'sheets drawn for the cardio alone, and readouts compared: ' + JSON.stringify(C));
  for (const [form, floor] of Object.entries({ time: 60, dist: 60, run: 18, reps_dist: 10, bike: 25, swim: 15 })) assert.ok((C.forms[form] || 0) >= floor, form + ': ' + JSON.stringify(C.forms));
  assert.ok(S.dones >= 30 && S.skips >= 15 && S.undone >= 50 && S.popups >= 30 && S.carried >= 30 && S.parts >= 3, 'Done and Skip over the card, each undone, saves that carried set drafts, a day\'s skipped parts cleared: ' + JSON.stringify(S));
});
