// The Expo session sheet is today's session sheet (MIGRATION.md phase 3, the session sheet's first session; the
// record is docs/decisions/session-sheet.md; D289 P-NATIVEWRITES, docs/decisions/data-backup.md). Two proofs, both
// against today's page, on purpose: the page stays the reference until the cutover.
//
//   drawn   every training day of every week, at every launch of the standard history: the beta's sheet is today's,
//           whole (the header, the counter, every block of the body in order, the log, the foot), and the form each
//           draw leaves holds the same value in every field. Nothing is tapped.
//   tapped  at each of the five stretches of the history a second phone is launched on the keys as they stand, the
//           beta launches on the same keys into its own SQLite store, and every training day of the week in view is
//           worked through its sheet on both (support/native-session-sheet.ts): after every tap each ia_ key is
//           equal, value for value, no family left out, and so is every toast and every pop-up.
//   added   the sheet's second session: the add sheet both apps open for every day is the same sheet, whole; a pick
//           and a remove are taps of the walk above; then, each on its own program, the test week's 1RM card and its
//           save, a double day's jog, and an added move across the launches that keep it and then let it go.
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/integration-native-session-sheet.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-session-sheet-page.ts with support/native-launch-page.ts,
// booted only under UPDATE_WALKS=page, where every comparison is made live against the page as before and the record
// is written; from the record each launch the page made is replayed where it fell.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import type { Cfg } from '@ia/core';
import { fixtures } from '../support/core-engine.ts';
import { DAYS7 } from '../support/native-deck.ts';
import { tally, workDay } from '../support/native-deck-logging.ts';
import { both, weekInView } from '../support/native-deck-swap.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { TwoSheets, everySheetDrawn, removable, sheetTally, sheetsSeen, workSheet } from '../support/native-session-sheet.ts';
import { type PagePhone, walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';

const T = walkTape('integration/native-session-sheet');
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phone, its histories and today's handlers, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-session-sheet-page.ts') : null;
const PHONE = T.fromPage ? await import('../support/stored-state.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

test('HALF_MANNY through the standard history: every day\'s sheet drawn by the beta is today\'s, whole, at every launch', () => {
  const seen = sheetsSeen();
  let stages = 0;
  let P: PagePhone | null = null;
  T.each<string>('stage', (step) => { PHONE!.life(fixtures.HALF_MANNY, CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, () => { everySheetDrawn(T, PAGE, P, seen); stages++; });
  assert.equal(stages, 5);
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'] + '.drawn', JSON.stringify(seen));
  // Measured when this was written: 350 sheets (70 a launch), every one with its sections, its cardio card where
  // the day has one, and its log. The floors sit under what was measured.
  assert.ok(seen.days >= 340, 'sheets drawn: ' + JSON.stringify(seen));
  assert.ok((seen.kinds['sections'] || 0) >= seen.days && seen.kinds['log'] === seen.days, 'every sheet has its log, and sections where it lifts: ' + JSON.stringify(seen));
  assert.ok(seen.cardio >= 250 && seen.live >= 3, 'sheets with a run beside the lift, and with the run logged: ' + JSON.stringify(seen));
  assert.ok(seen.done >= 10 && seen.skipped >= 3 && seen.counters >= 300, 'sheets of a day done, of a day skipped, with a counter: ' + JSON.stringify(seen));
  assert.ok((seen.kinds['nudge'] || 0) >= 1, 'the range nudge drawn: ' + JSON.stringify(seen));
  // The second session. Measured: 350 add sheets with 5,337 rows, 4 sheets holding the move the history added, and
  // 3 with the Wildcard tag (the history's Wildcard, from the launch after it on).
  assert.ok(seen.addSheets === seen.days && seen.addRows >= 5000, 'the add sheet compared for every day: ' + JSON.stringify(seen));
  assert.ok(seen.added >= 3 && (seen.kinds['wildcard'] || 0) >= 3, 'sheets with an added move, and with the Wildcard tag: ' + JSON.stringify(seen));
});

test('HALF_MANNY through the standard history: every training day of the week in view worked through its sheet on both apps, the stores equal after every tap', () => {
  const C = sheetTally(), D = tally();
  let n = 0, stages = 0;
  let P: PagePhone | null = null;
  T.each<string>('stage', (step) => { PHONE!.life(fixtures.HALF_MANNY, CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, () => {
    const B = both(T, PAGE, P);
    const { week, days } = weekInView(B);
    for (const d of days) {
      // Every other day its cards are worked through the deck first, on both, and left unmarked: the sheet then
      // opens on drafts, logged lifts and skipped moves, and its saves carry them.
      if (n % 2 === 0) workDay(B, week, d, n, D, false);
      workSheet(B, week, d, n++, C);
    }
    stages++;
  });
  assert.equal(stages, 5);
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], JSON.stringify({ sheet: C, deck: D }));
  assert.ok(C.days >= 20 && C.taps >= 100 && C.checks >= C.taps, 'days and taps: ' + JSON.stringify(C));
  assert.ok(C.slides >= 15 && C.notes >= 20 && C.edits >= 10, 'the slider, the notes, skips and put backs: ' + JSON.stringify(C));
  assert.ok(C.dones >= 15 && C.skips >= 8 && C.undone >= 15 && C.reopens >= 20, 'Done, Skip, each undone, the sheet opened again: ' + JSON.stringify(C));
  assert.ok(C.popups >= 15 && C.toasts >= 40, 'the pop-up after Done and the toasts: ' + JSON.stringify(C));
  assert.ok(C.cardio >= 30 && C.live >= 3 && C.carried >= 3, 'sheets with a run, with the run logged, and saves that carried set drafts: ' + JSON.stringify(C));
  assert.ok(C.drawnDone >= 10 && C.drawnSkipped >= 5 && C.logNudges >= 1, 'sheets drawn on a day done, on a day skipped, with the never marked nudge: ' + JSON.stringify(C));
  // The second session. Measured: 19 add sheets (73, 95 and 114 rows by tier), 19 picks (13 on the fallback dose, 6
  // on a donor's), 12 removes, 36 sheets drawn holding an added move.
  assert.ok(C.addSheets >= 15 && C.adds >= 15 && C.removes >= 8 && C.addedDrawn >= 25, 'add sheets, picks, removes: ' + JSON.stringify(C));
  assert.ok((C.addRows['gap'] || 0) >= 50 && (C.addRows['more'] || 0) >= 50 && (C.addRows['off'] || 0) >= 50, 'rows of each tier: ' + JSON.stringify(C.addRows));
  assert.ok((C.addDoses['fallback'] || 0) >= 5 && (C.addDoses['a donor\'s'] || 0) >= 3, 'picks on the fallback dose and on a donor\'s: ' + JSON.stringify(C.addDoses));
});

test('a day with a part skipped on This Week: the sheet\'s Done takes the day whole, on both', () => {
  const P = T.fromPage ? new PHONE!.Phone().launch(CREATED) : null;
  const { first, two } = T.input('the first whole week and its day of two parts, the lift skipped on This Week', () => {
    P!.generate(fixtures.HALF_MANNY);
    const w = PHONE!.firstWeek(P!, CREATED);
    const days = PHONE!.training(P!.launch(PHONE!.at(w.start, 7 * (w.first - 1), '06:30')), w.first) as string[];
    const d = days.find((x) => (P!.ev(`dayPartsOf(${w.first},${JSON.stringify(x)})`) as string[]).length > 1);
    assert.ok(d, 'a day of two parts in the first week');
    P!.launch(PHONE!.at(w.start, 7 * (w.first - 1) + DAYS7.indexOf(d)));
    P!.ev(`skipPart(${w.first},${JSON.stringify(d)},'lift');`);
    return { first: w.first, two: d };
  });
  const B = both(T, PAGE, P);
  const { store, grid } = B;
  assert.ok(store.get('ia_parts_' + grid.id), 'the part\'s skip is stored before the sheet opens');
  const C = sheetTally();
  const S = new TwoSheets(B, first, two, C, 'a part skipped');
  assert.ok(S.open());
  S.status('complete');
  assert.equal(JSON.parse(store.get('ia_parts_' + grid.id)!)['w' + first + '_' + two], undefined, 'the day\'s parts are cleared');
  assert.equal(JSON.parse(store.get('ia_comp_' + grid.id)!)['w' + first + '_' + two].status, 'complete');
  assert.equal(JSON.parse(store.get('ia_comp_' + grid.id)!)['w' + first + '_' + two].parts, undefined, 'the status is the athlete\'s, not the parts\'');
  assert.equal(C.parts, 1);
});

test('the program\'s last day: Done raises the season\'s pop-up once, its undo lets it go, and Done raises it again, on both', () => {
  const P = T.fromPage ? new PHONE!.Phone().launch(CREATED) : null;
  const fin = T.input('the program\'s last scheduled day', () => {
    P!.generate(fixtures.HALF_MANNY);
    const { start } = PHONE!.firstWeek(P!, CREATED);
    const last = P!.ev('finalScheduledDay()') as { week: number; d: string };
    P!.launch(PHONE!.at(start, 7 * (last.week - 1) + DAYS7.indexOf(last.d)));
    return { week: last.week, d: last.d };
  });
  const B = both(T, PAGE, P);
  const { store, grid } = B;
  const C = sheetTally();
  const S = new TwoSheets(B, fin.week, fin.d, C, 'the last day');
  assert.ok(S.open());
  S.status('complete');
  assert.equal(store.get('ia_season_shown_' + grid.id), '1', 'the season\'s pop-up is marked shown');
  S.reopen();
  S.status('complete');
  assert.equal(store.get('ia_season_shown_' + grid.id), null, 'the undo lets it go');
  assert.equal(C.seasons, 1);
  S.status('complete');
  assert.equal(store.get('ia_season_shown_' + grid.id), '1', 'and Done marks it again');
  assert.equal(C.popups, 2);
});

// ── The sheet's second session ─────────────────────────────────────────────────────────────────────────────────────
// The one program of the wizard's goal and focus cross that holds a test week (tests/measure/native-sheet-add_today.md):
// no cardio, a strength focus, six weeks. Its last week tests the bench on Monday, the deadlift on Tuesday and the
// squat on Wednesday.
const TEST_WEEK: Cfg = {
  name: 'SWEEP', primaryPath: 'body', cardioTypes: [], cardioGoals: {}, eventTargeted: false, liftingFocus: 'strength', experience: 'intermediate', ageBracket: '18-35',
  equipment: 'minimal', unit: 'lbs', restDays: ['sun'], days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], bench: 135, squat: 155, deadlift: 185, seed: 1001,
} as unknown as Cfg;

test('a test week\'s day: the 1RM card prefilled from the logged test set, the day\'s note, and the card\'s save writing the same max on both', () => {
  const P = T.fromPage ? new PHONE!.Phone().launch(CREATED) : null;
  let start = '';
  // The test set is logged on today's page before the beta takes the keys: 225 for 3 on the day's first move.
  if (T.fromPage) {
    P!.generate(TEST_WEEK);
    start = PHONE!.firstWeek(P!, CREATED).start;
    assert.deepStrictEqual(['mon', 'tue', 'wed'].map((d) => P!.day(6, d as never).testLift), ['bench', 'deadlift', 'squat']);
    P!.launch(PHONE!.at(start, 35 + DAYS7.indexOf('mon')));
    P!.open(6, 'mon');
    const main = P!.day(6, 'mon').sections[0].items[0];
    P!.logLift(main.name, main.detail, [3], [225]);
  }
  const B = both(T, PAGE, P);
  const { store, grid } = B;
  const C = sheetTally();
  const S = new TwoSheets(B, 6, 'mon', C, 'the bench test');
  assert.ok(S.open());
  assert.deepStrictEqual(S.maxCard(), { lift: 'bench', liftLabel: 'bench', unit: 'lbs', weight: '225', reps: 3 });
  const kinds = S.view.body.map((b) => b.kind);
  assert.equal(kinds.indexOf('e1rm'), kinds.indexOf('sections') + 1, 'the card stands after the first section: ' + kinds.join(', '));
  assert.deepStrictEqual(S.view.body.find((b) => b.kind === 'note'), { kind: 'note', html: 'This is what the block built toward. Test it, log it, and the next block anchors off the number you hit.' });
  // 225 × (1 + 3 / 30) = 247.5, rounded.
  assert.equal(S.saveMax('225', '3'), 'Saved. Your next block anchors off 248 lbs.');
  const cfg = (JSON.parse(store.get('ia_programs')!) as { id: string; cfg: Record<string, number> }[]).find((x) => x.id === grid.id)!.cfg;
  assert.deepStrictEqual([cfg['bench'], cfg['squat'], cfg['deadlift']], [248, 155, 185], 'the bench alone moved');
  assert.equal(S.saveMax('', '3'), null, 'no weight: nothing saved, nothing said, on either');
  assert.equal(S.saveMax('250', '1'), 'Saved. Your next block anchors off 250 lbs.', 'a single is itself');
  assert.equal(C.maxSaves, 3);
  // The next morning both launch on what was saved (support/native-launch.ts holds the two launches equal), and
  // every sheet of the program is still the same sheet.
  if (T.fromPage) PAGE!.launchAt(B.P as never, PHONE!.at(start, 36 + DAYS7.indexOf('mon'), '06:30'));
  const seen = everySheetDrawn(T, PAGE, B.P);
  assert.ok((seen.kinds['e1rm'] || 0) === 3 && (seen.kinds['note'] || 0) === 3, 'three test days, each with its card and its note: ' + JSON.stringify(seen.kinds));
});

test('a double day: a jog logged on a rest day, then a session moved onto it, stands above the work on both', () => {
  const P = T.fromPage ? new PHONE!.Phone().launch(CREATED) : null;
  const { first, rest } = T.input('the first whole week and its rest day, a walk logged on it and a session moved onto it', () => {
    P!.generate(fixtures.HALF_MANNY);
    const w = PHONE!.firstWeek(P!, CREATED);
    const J = JSON.stringify;
    const days = PHONE!.training(P!.launch(PHONE!.at(w.start, 7 * (w.first - 1), '06:30')), w.first) as string[];
    const r = DAYS7.find((d) => { const x = P!.day(w.first, d as never); return x && x.rest && days.some((t) => DAYS7.indexOf(t) > DAYS7.indexOf(d)); });
    assert.ok(r, 'a rest day with a session after it');
    P!.launch(PHONE!.at(w.start, 7 * (w.first - 1) + DAYS7.indexOf(r), '10:00'));
    // The rest sheet's own handlers, on today's page: a 25 minute walk at RPE 3, then the week's last session moved here.
    P!.ev(`openRestSheet(${w.first},${J(r)},'cardio');_rdSet('type','walk');_restDraft.mins='25';_restDraft.rpe=3;applyRestCardio();`);
    P!.settle();
    const later = days.filter((t) => DAYS7.indexOf(t) > DAYS7.indexOf(r));
    P!.ev(`openRestSheet(${w.first},${J(r)},'move');_rdSet('pick',${J(later[later.length - 1])});applyRestMove();`);
    P!.settle();
    assert.ok(!P!.day(w.first, r as never).rest, 'the rest day trains now');
    return { first: w.first, rest: r };
  });
  const B = both(T, PAGE, P);
  const { store, grid } = B;
  const C = sheetTally();
  const S = new TwoSheets(B, first, rest, C, 'a double day');
  assert.ok(S.open());
  const dayName = ({ mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' } as Record<string, string>)[rest];
  assert.deepStrictEqual(S.view.body[0], { kind: 'also', label: 'Also on ' + dayName, lines: ['25 min walk logged · RPE 3'], week: first, dayKey: rest });
  // The jog rides the sheet's own saves and an add: it is still the first block after each.
  S.notes('A walk this morning');
  const a = S.addSheet();
  S.add([...a.gap, ...a.more, ...a.off][0]!.name);
  S.status('complete');
  S.reopen();
  assert.equal(S.view.body[0]!.kind, 'also');
  assert.deepStrictEqual(JSON.parse(store.get('ia_logs_' + grid.id)!)['w' + first + '_' + rest].restLog, { walk: { mins: 25, rpe: 3 } });
});

test('an added move on a day touched in no other way: both apps hold it the next morning, and both have let it go once its week has passed', () => {
  const P = T.fromPage ? new PHONE!.Phone().launch(CREATED) : null;
  let start = '';
  const { first, d } = T.input('the first whole week and its first training day', () => {
    P!.generate(fixtures.HALF_MANNY);
    const w = PHONE!.firstWeek(P!, CREATED);
    start = w.start;
    const days = PHONE!.training(P!.launch(PHONE!.at(start, 7 * (w.first - 1), '06:30')), w.first) as string[];
    P!.launch(PHONE!.at(start, 7 * (w.first - 1) + DAYS7.indexOf(days[0]!), '06:30'));
    return { first: w.first, d: days[0]! };
  });
  const at0 = 7 * (first - 1) + DAYS7.indexOf(d);
  let B = both(T, PAGE, P);
  let { store, grid } = B;
  const C = sheetTally();
  let S = new TwoSheets(B, first, d, C, 'the day of the add');
  assert.ok(S.open());
  const a = S.addSheet();
  const name = [...a.gap, ...a.more, ...a.off][0]!.name;
  S.add(name);
  assert.equal(store.get('ia_hist_' + grid.id), null, 'no snapshot: the day was touched in no other way');
  assert.equal((JSON.parse(store.get('ia_edits_' + grid.id)!)['w' + first + '_' + d].add as { name: string }[])[0]!.name, name);
  // The next morning: each app launches on its own keys, and the move is on the card of both.
  if (T.fromPage) PAGE!.launchAt(B.P as never, PHONE!.at(start, at0 + 1, '06:30'));
  B = both(T, PAGE, B.P);
  ({ store, grid } = B);
  S = new TwoSheets(B, first, d, C, 'the morning after');
  assert.ok(S.open());
  assert.equal(removable(S.view, name), name);
  // A week on: the launch has dropped the day's record, no snapshot holds the move, and it is on neither card.
  // Today's behaviour, carried as it is (docs/decisions/session-sheet.md).
  if (T.fromPage) PAGE!.launchAt(B.P as never, PHONE!.at(start, at0 + 7, '06:30'));
  B = both(T, PAGE, B.P);
  ({ store, grid } = B);
  S = new TwoSheets(B, first, d, C, 'a week on');
  assert.ok(S.open());
  assert.equal(removable(S.view, name), null);
  assert.equal(store.get('ia_edits_' + grid.id), '{}');
});
