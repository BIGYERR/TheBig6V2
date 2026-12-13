// The Expo app's Progress against today's page (MIGRATION.md phase 3, row 4), on HALF_MANNY: the screen opened at each
// stretch of the standard history, then on three weeks of runs logged with a pace (which the standard history never
// stores, so no run card but the ladder shows on it), then with a second program beside it (the chips, the archived
// bar, Restore, Delete Forever), then on a lift log that needs the open's cleanup. After every tap every word and
// number of the screen and every ia_ key is equal, value for value, no family left out (support/native-progress.ts).
// The ten programs are tests/sweeps/native-progress.test.ts's.
//
// Each run card the walks draw is also read as this app's drawer reads it (support/native-progress.ts readCard):
// its title, every word of its head, body and footer, each bold run and its colour, each block's type, and every
// element of its picture. The last run card test holds a floor for each of the eight kinds and for each part.
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/integration-native-progress.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-progress-page.ts with support/native-launch-page.ts,
// booted only under UPDATE_WALKS=page, where every comparison is made live against the page as before and the record
// is written; from the record each launch the page made is replayed where it fell.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { fixtures } from '../support/core-engine.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { type Side, TwoProgress, cardKind, chipsWalk, openBoth, progressTally } from '../support/native-progress.ts';
import { PROGRAMS } from '../support/programs.ts';
import { type PagePhone, walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';
const HALF = fixtures.HALF_MANNY;
const SECOND = Object.values(PROGRAMS)[5]!;

const T = walkTape('integration/native-progress');
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phones, its histories and today's calls, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-progress-page.ts') : null;
const PHONE = T.fromPage ? await import('../support/stored-state.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);
const S: Side = { T, PAGE };
/** Runs logged with a pace on a phone of the page's (support/native-progress-page.ts runsLife): the phone (null from the record), and how many it logged. */
function runsLife(cfg: unknown, weeks = 3, short = false): { phone: PagePhone | null; runs: number; shortRuns: number } {
  const made = PAGE ? PAGE.runsLife(cfg, CREATED, weeks, short) : null;
  return { phone: made ? made.phone : null, ...T.input('the runs logged, and those of the short first week', () => ({ runs: made!.runs, shortRuns: made!.shortRuns })) };
}
/** A phone of the page's at the end of a program's standard history; null from the record. */
const atEnd = (cfg: unknown): PagePhone | null => (PAGE ? PAGE.lifePhoneAtEnd(cfg, CREATED) : null);

const C0 = progressTally();
/** The run cards the walks drew, and what the drawer read off them. */
const CARDS = progressTally();
const fold = (R: typeof C0): void => {
  for (const k of Object.keys(R.cardKinds)) CARDS.cardKinds[k] = (CARDS.cardKinds[k] || 0) + R.cardKinds[k]!;
  for (const k of Object.keys(R.cardParts)) CARDS.cardParts[k] = (CARDS.cardParts[k] || 0) + R.cardParts[k]!;
};

test('HALF_MANNY through the standard history: Progress opened at each stretch and the estimator worked, the screens and the stores equal', () => {
  let stages = 0;
  let P: PagePhone | null = null;
  T.each<string>('stage', (step) => { PHONE!.life(HALF, CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, (stage) => {
    const two = openBoth(S, P, C0, 'HALF_MANNY, ' + stage);
    if (stage === '0 generated') assert.equal(two.view && two.view.empty, 'none', 'nothing logged: No data yet');
    else assert.equal(two.view && two.view.empty, null);
    stages++;
  });
  assert.equal(stages, 5);
  // Measured: 25 draws (five taps at each of five stretches), 5 of them No data yet, 20 with a ledger (75 main
  // blocks, 80 ladder rows), 40 dot charts, 105 journal entries (40 with a note), 15 estimates and 5 with none.
  assert.ok(C0.draws >= 25 && C0.empties >= 5 && C0.ledgers >= 20 && C0.mains >= 40 && C0.ladder >= 50 && C0.dots >= 40, 'what was drawn: ' + JSON.stringify(C0));
  assert.ok(C0.journalEntries >= 80 && C0.notes >= 20 && C0.estimates >= 15 && C0.estimatesEmpty >= 5, 'the journal and the estimator: ' + JSON.stringify(C0));
});

test('HALF_MANNY in kilograms: the ledger\'s loads and the estimate are said in kg, as today\'s', () => {
  const K = progressTally();
  const two = openBoth(S, atEnd({ ...HALF, unit: 'kg' }), K, 'HALF_MANNY in kg');
  const led = two.view!.charts.find((c) => c.kind === 'ledger');
  assert.ok(led && led.kind === 'ledger' && led.view.ladder && led.view.ladder.rows.every((r) => / kg$/.test(r.weight)), 'every ladder row reads kg');
  assert.match(two.estimate('Squat', '100', '5'), /^Estimated Squat 1RM: 115 kg /);
});

test('three weeks of runs logged with a pace: every run card, the swap line and the jog line equal to today\'s', () => {
  const R = progressTally();
  const { phone, runs } = runsLife(HALF);
  assert.ok(runs >= 10, 'runs logged: ' + runs);
  const two = openBoth(S, phone, R, 'HALF_MANNY, three weeks of runs');
  const titles = two.view!.charts.flatMap((c) => (c.kind === 'card' ? [cardKind(c.spec)] : []));
  // Typed from the measure (tests/measure/native-progress_today.md, section A2), in today's order.
  assert.deepEqual(titles, ['Long Run Ladder', 'Is Your Easy Actually Easy?', 'Recovery Pace — Easy-Effort Trend', 'Mileage — Drift From Plan']);
  assert.ok(R.swaps >= 1 && R.jogs >= 1 && R.notes >= 1, 'the journal holds a swap, a jog and a note: ' + JSON.stringify(R));
  const note = two.view!.journal!.flatMap((w) => w.entries).find((e) => e.notes);
  assert.ok(note && /Legs heavy/.test(note.notes!), 'the note is in the journal');
  fold(R);
});

test('one and two weeks of runs are too few for the trend and the zone chart: the easy effort\'s empty state, then the easy bands, equal to today\'s', () => {
  const R = progressTally();
  const one = runsLife(HALF, 1);
  assert.equal(one.runs, 4);
  let two = openBoth(S, one.phone, R, 'HALF_MANNY, one week of runs');
  // Typed from the measure of today's page: one card, the easy effort chart's empty state.
  assert.deepEqual(two.view!.charts.flatMap((c) => (c.kind === 'card' ? [cardKind(c.spec)] : [])), ['Same Effort, More Speed (its empty state)']);
  const twoWeeks = runsLife(HALF, 2);
  assert.equal(twoWeeks.runs, 8);
  two = openBoth(S, twoWeeks.phone, R, 'HALF_MANNY, two weeks of runs');
  assert.deepEqual(two.view!.charts.flatMap((c) => (c.kind === 'card' ? [cardKind(c.spec)] : [])),
    ['Long Run Ladder', 'Is Your Easy Actually Easy? (the easy bands)', 'Recovery Pace — Easy-Effort Trend', 'Mileage — Drift From Plan']);
  fold(R);
});

test('a run base program after three weeks draws the easy effort chart and where it is heading; with them each of the eight run cards was read as this app draws it, part by part', () => {
  const R = progressTally();
  const two = openBoth(S, runsLife(PROGRAMS['run base, bodyweight, balanced']!).phone, R, 'the run base program, three weeks of runs');
  const titles = two.view!.charts.flatMap((c) => (c.kind === 'card' ? [cardKind(c.spec)] : []));
  assert.ok(titles.includes('Same Effort, More Speed') && titles.includes('Where This Is Heading'), 'the run base program\'s cards: ' + titles.join(', '));
  fold(R);
  // Each kind is drawn on one screen at least, and a screen is read at each of its five taps.
  for (const k of ['Long Run Ladder', 'Is Your Easy Actually Easy?', 'Is Your Easy Actually Easy? (the easy bands)', 'Recovery Pace — Easy-Effort Trend', 'Same Effort, More Speed',
    'Same Effort, More Speed (its empty state)', 'Where This Is Heading', 'Mileage — Drift From Plan']) assert.ok((CARDS.cardKinds[k] || 0) >= 5, 'the run card ' + k + ': ' + JSON.stringify(CARDS.cardKinds));
  // Measured on these four walks: each count below is what they drew, five taps a screen.
  const P = CARDS.cardParts, at = (k: string): number => P[k] || 0;
  assert.ok(at('head') >= 20 && at('body') >= 5 && at('foot') >= 50 && at('picture') >= 60 && at('card with no picture') >= 5, 'heads, bodies, footers and pictures: ' + JSON.stringify(P));
  assert.ok(at('block') >= 45 && at('display block') >= 20 && at('block with a line height') >= 40 && at('block with a tracking') >= 20 && at('block with no room under it') >= 10, 'the blocks and what their styles name: ' + JSON.stringify(P));
  assert.ok(at('bold') >= 70 && at('bold in a colour') >= 55 && at('bold') - at('bold in a colour') >= 15, 'bold runs, in a colour and in none: ' + JSON.stringify(P));
  assert.ok(at('line') >= 225 && at('rect') >= 245 && at('circle') >= 180 && at('path') >= 20 && at('polygon') >= 5 && at('text') >= 675 && at('text that names no face') >= 30, 'the six elements of a picture: ' + JSON.stringify(P));
  for (const c of ['var(--run)', 'var(--red)', 'var(--muted)', 'var(--hip)']) assert.ok(at('card in ' + c) >= 5, 'a card in ' + c + ': ' + JSON.stringify(P));
});

test('a run logged in the short first week is left out of the weekly sums, the ladder and the drift on both (D26)', () => {
  const R = progressTally();
  // A test goal program starts the day it is made, a Saturday here, so its first week is two days long and holds a
  // run (a race program is counted back from its race and starts on a Monday).
  const { phone, shortRuns } = runsLife(Object.values(PROGRAMS)[4]!, 3, true);
  assert.equal(shortRuns, 1, 'the Saturday run of the short week was logged');
  const two = openBoth(S, phone, R, 'the 1.5 mile program, a run in its short first week');
  assert.ok(two.view!.charts.some((c) => c.kind === 'card' && cardKind(c.spec) === 'Mileage — Drift From Plan'), 'the drift is drawn');
  const dot = two.view!.charts.find((c) => c.kind === 'dot');
  assert.ok(dot && dot.kind === 'dot' && dot.spec.points.length === 3, 'three whole weeks on the mileage chart, the short one left out');
});

test('a second program beside it: both chips, the archived bar, the trash and Cancel, Restore, then Delete Forever, the stores equal after each', () => {
  const C = progressTally();
  // The standard history's phone: its lifts are logged, and the second program's lifts start from those loads, so
  // the delete's confirmation carries its warning.
  const two = chipsWalk(S, atEnd(HALF), SECOND, C, 'HALF_MANNY and a second program');
  assert.ok(C.chips >= 20 && C.bars >= 5 && C.confirms === 2 && C.warned === 2 && C.restores === 1 && C.deletes === 1, 'chips, bars and the two writes: ' + JSON.stringify(C));
  assert.ok(C.removed >= 10, 'Delete Forever removed the program\'s own keys: ' + C.removed);
  assert.deepEqual(two.wrote.filter((k) => k === 'ia_programs'), ['ia_programs'], 'and its row in ia_programs');
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], JSON.stringify({ standard: C0, chips: C }));
});

test('the open cleans the viewed program\'s lift log once: an old exercise key folded and a same day pair dropped, on both', () => {
  const F = progressTally();
  // A second program becomes the active one, so no launch folds the first one's log before Progress shows it. In
  // the first one's log the old key and today's key each hold an entry of one day: folding makes a same day pair,
  // which the cleanup then drops (the fold runs first for that reason); and another row holds a same day pair
  // (support/native-progress-page.ts logToClean lays both in, on the page's phone).
  const made = PAGE ? PAGE.logToClean(HALF, SECOND, CREATED) : null;
  const { first, old, now, rowName, pairs } = T.input('the first program, the old key and today\'s for it, the row with a pair and its entries', () => ({ first: made!.first, old: made!.old, now: made!.now, rowName: made!.rowName, pairs: made!.pairs }));
  const two = new TwoProgress(S, made ? made.phone : null, F, 'a lift log to clean');
  two.open();
  assert.deepEqual(two.wrote, [], 'the active program\'s log needs nothing');
  two.chip(first);
  assert.deepEqual(two.wrote, ['ia_exw_' + first], 'showing the first program cleans its log');
  const after = JSON.parse(two.store.get('ia_exw_' + first)!) as Record<string, { name: string; entries: { week: number; day?: string; weight: number; ts: number }[] }>;
  assert.equal(after[old], undefined, 'the old key is gone');
  assert.deepEqual(after[now]!.entries.map((e) => e.weight), [105], 'its row is under today\'s key, and of the pair the fold made the later entry is kept');
  assert.equal(Object.values(after).find((r) => r.name === rowName)!.entries.length, pairs - 1, 'the same day pair is one entry');
  assert.ok(Object.values(after).find((r) => r.name === rowName)!.entries.some((e) => e.weight === 999), 'the later of the two is kept');
  two.chip(first);
  assert.deepEqual(two.wrote, [], 'and the next draw writes nothing');
  assert.equal(F.folds, 1);
});
