// The Expo session sheet against today's, swept (the integration file of this name walks HALF_MANNY; this walks the
// ten seeded programs of support/programs.ts). Each program goes through the standard history (support/stored-state.ts
// life), and at each of its five stretches: every training day of every week is drawn as a sheet by both apps and
// compared whole; then every training day of the week in view is worked through its sheet on both, the stores, the
// form and the toasts held equal after every tap (support/native-session-sheet.ts). Every launch a phone makes here is
// a launch of the beta's seam too (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/sweeps-native-session-sheet.json.br, rolled,, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-session-sheet-page.ts with support/native-launch-page.ts,
// booted only under UPDATE_WALKS=page, where every comparison is made live against the page as before and the record
// is written; from the record each launch the page made is replayed where it fell.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import type { Cfg } from '@ia/core';
import { tally, workDay } from '../support/native-deck-logging.ts';
import { both, weekInView } from '../support/native-deck-swap.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { everySheetDrawn, sheetTally, sheetsSeen, workSheet } from '../support/native-session-sheet.ts';
import { PROGRAMS } from '../support/programs.ts';
import { type PagePhone, walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';

const T = walkTape('sweeps/native-session-sheet', { rolled: true });
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phone, its histories and today's handlers, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-session-sheet-page.ts') : null;
const PHONE = T.fromPage ? await import('../support/stored-state.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

/** Floors for the second session's counts, each under what was measured. */
// Measured: 2,755 add sheets holding 41,093 rows; 40 sheets with the move the history added, 30 with the Wildcard tag;
// in the walk 198 add sheets (706, 950 and 1,188 rows by tier), 198 picks (89 on the fallback dose, 87 on a donor's,
// 22 as open sets), 127 removes, 354 sheets drawn holding an added move.
const ADD_ROWS_FLOOR = 40000, ADDED_FLOOR = 30, WILD_FLOOR = 25;
/** The seeded swim goal gets the timed 500 the wizard asks for, as tests/sweeps/stored-state.test.ts gives it. */
const walkable = (seeded: Cfg): Cfg => (seeded.cardioGoals.swim ? { ...seeded, cardioGoals: { ...seeded.cardioGoals, swim: { ...seeded.cardioGoals.swim, baseMins: '10', baseSecs: '30' } } } : seeded);

test('the ten seeded programs: every day\'s sheet drawn by the beta is today\'s, whole, at every launch of the standard history', () => {
  assert.equal(Object.keys(PROGRAMS).length, 10);
  const seen = sheetsSeen();
  let stages = 0;
  for (const seeded of Object.values(PROGRAMS)) {
    let P: PagePhone | null = null;
    T.each<string>('stage', (step) => { PHONE!.life(walkable(seeded), CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, () => { everySheetDrawn(T, PAGE, P, seen); stages++; });
  }
  assert.equal(stages, 50);
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'] + '.drawn', JSON.stringify(seen));
  // The ten programs hold 551 training days as generated; five launches of each make 2,755 sheets.
  assert.ok(seen.days >= 2700, 'sheets drawn: ' + JSON.stringify(seen));
  assert.ok(seen.kinds['log'] === seen.days && (seen.kinds['sections'] || 0) >= 2600, 'every sheet has its log, and its sections where it lifts: ' + JSON.stringify(seen));
  assert.ok(seen.cardio >= 1800 && seen.live >= 30, 'sheets with a run, a ride or a swim, and with it logged: ' + JSON.stringify(seen));
  assert.ok(seen.done >= 100 && seen.skipped >= 30 && (seen.kinds['nudge'] || 0) >= 10, 'sheets of a day done, of a day skipped, with the range nudge: ' + JSON.stringify(seen));
  // The sheet's second session: the add sheet of every day, on both, whole. The floors sit under what was measured.
  assert.ok(seen.addSheets === seen.days && seen.addRows >= ADD_ROWS_FLOOR, 'the add sheet compared for every day: ' + JSON.stringify(seen));
  assert.ok(seen.added >= ADDED_FLOOR && (seen.kinds['wildcard'] || 0) >= WILD_FLOOR, 'sheets with an added move, and with the Wildcard tag: ' + JSON.stringify(seen));
});

test('the ten seeded programs: every training day of the week in view, at each stretch, worked through its sheet on both apps', () => {
  const C = sheetTally(), D = tally();
  let stages = 0;
  for (const seeded of Object.values(PROGRAMS)) {
    let n = 0;
    let P: PagePhone | null = null;
    T.each<string>('stage', (step) => { PHONE!.life(walkable(seeded), CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, () => {
      const B = both(T, PAGE, P);
      const { week, days } = weekInView(B);
      for (const d of days) {
        // Every other day its cards are worked through the deck first, on both, and left unmarked.
        if (n % 2 === 0) workDay(B, week, d, n, D, false);
        workSheet(B, week, d, n++, C);
      }
      stages++;
    });
  }
  assert.equal(stages, 50);
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], JSON.stringify({ sheet: C, deck: D }));
  // HALF_MANNY alone makes 25 days and 128 taps (the integration file); ten programs make several times that.
  assert.ok(C.days >= 150 && C.taps >= 800 && C.checks >= C.taps, JSON.stringify(C));
  assert.ok(C.slides >= 100 && C.notes >= 150 && C.edits >= 60 && C.dones >= 100 && C.skips >= 50 && C.undone >= 100 && C.reopens >= 150, JSON.stringify(C));
  assert.ok(C.popups >= 100 && C.cardio >= 200 && C.live >= 20 && C.carried >= 15 && C.logNudges >= 30 && C.drawnDone >= 60 && C.drawnSkipped >= 30, JSON.stringify(C));
  // The sheet's second session: add sheets, picks of every kind of dose, removes.
  assert.ok(C.addSheets >= 100 && C.adds >= 100 && C.removes >= 60 && C.addedDrawn >= 150, JSON.stringify(C));
  assert.ok((C.addRows['gap'] || 0) >= 300 && (C.addRows['more'] || 0) >= 300 && (C.addRows['off'] || 0) >= 300, JSON.stringify(C.addRows));
  assert.ok((C.addDoses['fallback'] || 0) >= 30 && (C.addDoses['a donor\'s'] || 0) >= 20 && (C.addDoses['open sets'] || 0) >= 5, JSON.stringify(C.addDoses));
});
