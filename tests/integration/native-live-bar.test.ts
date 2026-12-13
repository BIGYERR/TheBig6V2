// The Expo app's live bar on real programs (MIGRATION.md phase 4; D272 P-RECORDRUN item 3 with Amendment 4,
// docs/decisions/gps-recording.md), through the beta's own launch: the run's name as its card shows it, the card the
// bar's recorder closes into, and the recorder the bar opens, which is the one the card's own Record run opens.
//
// Expected values are typed by hand from the rulings: the bar names the run "as the card shows it (Recovery Run)",
// a long run is Long Run, a speed session Speed Run and the race Race Day (D269's names, D276's card); a phone
// launched on the run's own day reads "Today" and the day's name over it (D276's when line). Each is also held
// against This Week's own draw of that day, so the bar and the card can never name a run differently.
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored and showed at every step is
// in tests/snapshots/walks/integration-native-live-bar.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). It starts from both apps launched on one set of keys (support/native-deck-swap.ts both); the
// page's half is support/native-run-day-page.ts with support/native-launch-page.ts, booted only under
// UPDATE_WALKS=page, where every comparison is made live against the page as before and the record is written; from
// the record each launch the page made is replayed where it fell. The day a walk picks from the page's own program is
// the record's, and is read again on the beta's grid.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import type { Cfg } from '@ia/core';
import { readPrograms, writePrograms } from '@ia/core/engine/state-programs.ts';
import { recordWorkout } from '../../frontends/native/src/day-detail/cardio-sheet-model.ts';
import type { CardioDay } from '../../frontends/native/src/day-detail/sheet-readers.ts';
import { liveBarView, liveOf, liveRunName, recordFromBar, runCardOf, runProgram } from '../../frontends/native/src/run-recorder/live-run.ts';
import { keepRunDay } from '../../frontends/native/src/run-recorder/record-writes.ts';
import type { GpsLine } from '../../frontends/native/src/run-recorder/run-recorder-model.ts';
import type { ScreenProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { COLS } from '../../frontends/native/src/this-week/week-view-model.ts';
import { fixtures } from '../support/core-engine.ts';
import { PROGRAMS } from '../support/programs.ts';
import { DAYS7 } from '../support/native-deck.ts';
import { nativeView } from '../support/native-this-week.ts';
import { both } from '../support/native-deck-swap.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';
const RUN = 'run-1764514800000';
const FULL: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };

type Day = { rest?: boolean; title?: string; cardio?: (CardioDay & { dose?: { k?: string; cap?: number; tgt?: number } | null }) | null };

const T = walkTape('integration/native-live-bar');
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phones, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-run-day-page.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

/** A phone launched on the day of `cfg`'s program whose run `want` picks, the beta's own store and grid over its keys. */
function onRun(cfg: Cfg, want: (c: NonNullable<Day['cardio']>, d: string, w: number) => boolean) {
  const isRun = (day: Day | null | undefined, w: number, d: string): boolean => !!day && !day.rest && !!day.cardio && String(day.cardio.type).toLowerCase() === 'run' && want(day.cardio, d, w);
  const found = PAGE ? PAGE.firstDay(cfg, CREATED, (day: Day | null, w, d) => isRun(day, w, d)) : null;
  const at = T.input('the run\'s day, as the page\'s program holds it', () => (found ? found.at : null));
  if (!at) throw new Error('no such run');
  const { store, grid, now } = both(T, PAGE, found ? found.phone : null);
  const prog = grid as unknown as ScreenProgram;
  const w = at.week, d = at.d;
  const day = (prog.weeks[w] as Record<string, unknown>)[d] as Day;
  assert.ok(isRun(day, w, d), 'the beta\'s grid holds that run on the day the page picked');
  return { store, prog, week: w, d, now: new Date(now), run: { id: RUN, prog: prog.id, week: w, key: d }, day };
}

const recovery = (c: NonNullable<Day['cardio']>): boolean => c.subtype === 'Recovery Run';
const long = (c: NonNullable<Day['cardio']>): boolean => /^Long Run/.test(c.subtype || '') && !/RACE DAY/.test(c.subtype || '');
/** The race, which HALF_MANNY runs on a Sunday: the one day that stands under the next week's title. */
const sunday = (c: NonNullable<Day['cardio']>, d: string): boolean => d === 'sun';
const speed = (c: NonNullable<Day['cardio']>): boolean => /^Speed Run/.test(c.subtype || '');
const race = (c: NonNullable<Day['cardio']>): boolean => /RACE DAY/.test(c.subtype || '');

/** This Week's own run card for that day, drawn as the screen draws it with that day picked. */
function weeksCard(r: ReturnType<typeof onRun>) {
  const col = (COLS as readonly string[]).indexOf(r.d);
  const days = nativeView(r.store, r.prog, r.now, col === 0 ? r.week + 1 : r.week, col, true).days!;
  return { card: days.cards.find((k) => k.kind === 'run' && k.week === r.week && k.key === r.d)!, when: days.cards[0]!.label };
}

describe('the live bar names the run as its card shows it (Amendment 4, Words)', () => {
  for (const [what, pick, name] of [['a Recovery Run', recovery, 'Recovery Run'], ['a Long Run', long, 'Long Run'], ['a speed session', speed, 'Speed Run'], ['the race', race, 'Race Day']] as const) {
    test(what + ' reads ' + name, () => {
      const r = onRun(fixtures.HALF_MANNY, pick);
      assert.equal(liveRunName(r.store, r.prog, r.run), name);
      assert.equal(weeksCard(r).card.title, name, 'the card\'s own title');
    });
  }

  test('the bar for a Recovery Run kept on its day, 754 s in: Recording, Recovery Run, 12:34', () => {
    const r = onRun(fixtures.HALF_MANNY, recovery);
    keepRunDay(r.store, r.run);
    const t0 = r.now.getTime();
    const lines: GpsLine[] = [{ t: t0, mark: 'start' }, { t: t0 + 5000, lat: 0, lon: 0, ha: 5 }];
    const live = liveOf(r.store, r.prog, lines)!;
    assert.deepStrictEqual(live.run, r.run);
    const v = liveBarView(live, t0 + 754000)!;
    assert.deepStrictEqual([v.word, v.name, v.time, v.label], ['Recording', 'Recovery Run', '12:34', 'Back to your run. Recording, 12:34.']);
  });

  test('with no program in hand the name is read off the stored program of the run\'s own id', () => {
    const r = onRun(fixtures.HALF_MANNY, recovery);
    assert.equal(liveRunName(r.store, null, r.run), 'Recovery Run', 'the app launched on another tab');
    assert.equal(liveRunName(r.store, { id: 'another' }, r.run), 'Recovery Run', 'another program in hand');
    assert.equal(runProgram(r.store, r.prog, r.prog.id), r.prog, 'the one in hand when it is that one');
  });

  test('with two programs stored, the name is the kept program\'s own', () => {
    const r = onRun(fixtures.HALF_MANNY, recovery);
    // Another program stored ahead of it, whose same day holds no run: read by mistake, the name would be blank.
    const mine = readPrograms(r.store) as unknown as Record<string, unknown>[];
    const other = { ...mine[0]!, id: 'another', weeks: { [r.week]: { [r.d]: { rest: true } } } };
    writePrograms(r.store, [other, ...mine] as never);
    assert.equal(liveRunName(r.store, null, r.run), 'Recovery Run');
    assert.equal(runProgram(r.store, null, r.prog.id)!.id, r.prog.id);
    assert.equal(liveRunName(r.store, null, { ...r.run, prog: 'another' }), '', 'and the other program\'s day is its own');
  });

  test('a kept day that holds no run has no name: a rest day, and a day that only lifts', () => {
    const r = onRun(fixtures.HALF_MANNY, recovery);
    const days = r.prog.weeks[r.week] as Record<string, Day>;
    const rest = DAYS7.find((d) => (days[d] || {}).rest), lift = DAYS7.find((d) => days[d] && !days[d]!.rest && !days[d]!.cardio);
    assert.ok(rest && lift, 'the week holds a rest day and a day with no run');
    assert.equal(liveRunName(r.store, r.prog, { ...r.run, key: rest! }), '');
    assert.equal(liveRunName(r.store, r.prog, { ...r.run, key: lift! }), '');
    assert.equal(liveRunName(r.store, r.prog, { ...r.run, week: 99 }), '', 'a week the program does not have');
  });

  test('a stored program with no grid is not one to read a name from', () => {
    const r = onRun(fixtures.HALF_MANNY, recovery);
    writePrograms(r.store, (readPrograms(r.store) as unknown as Record<string, unknown>[]).map((p) => ({ ...p, weeks: undefined })) as never);
    assert.equal(runProgram(r.store, null, r.prog.id), null);
    assert.equal(runProgram(r.store, r.prog, r.prog.id), r.prog, 'the one in hand still is');
  });

  test('a run whose program is gone has no name and opens no recorder', () => {
    const r = onRun(fixtures.HALF_MANNY, recovery);
    writePrograms(r.store, (readPrograms(r.store) as unknown as { id?: string }[]).filter((p) => p.id !== r.prog.id) as never);
    assert.equal(runProgram(r.store, null, r.prog.id), null);
    assert.equal(liveRunName(r.store, null, r.run), '');
    assert.equal(recordFromBar(r.store, null, r.run, r.now, () => {}), null);
  });
});

describe('the recorder the bar opens is the one the card opens (Amendment 4, Motion)', () => {
  for (const [what, pick, name] of [['a Recovery Run', recovery, 'Recovery Run'], ['a Long Run', long, 'Long Run'], ['a Sunday\'s run, which stands under the next week\'s title', sunday, 'Race Day']] as const) {
    test(what + ': its when line, its name, its workout and its day', () => {
      const r = onRun(fixtures.HALF_MANNY, pick);
      const rec = recordFromBar(r.store, r.prog, r.run, r.now, () => {})!;
      assert.equal(rec.over, 'Today · ' + FULL[r.d], 'launched on the run\'s own day');
      assert.equal(rec.title, name);
      assert.deepStrictEqual([rec.week, rec.key], [r.week, r.d]);
      assert.equal(rec.prog, r.prog, 'the program in hand, with what its launch laid over it');
      assert.equal(rec.cardio, r.day.cardio, 'the day\'s own cardio: Save reads its dose and its kind');
      assert.deepStrictEqual(rec.workout, recordWorkout(r.day as never), 'the workout above the clock (D278)');
      assert.notEqual(rec.workout, null);
      // What the card itself hands the recorder (ThisWeek.tsx record): the first card's label and the run card's title.
      const mine = weeksCard(r);
      assert.deepStrictEqual([rec.over, rec.title], [mine.when, mine.card.title]);
    });
  }

  test('on a day that lifts first the run card is the second card: the when line is still the day\'s own', () => {
    // A test plan, where lifting goes first: the run card's own label reads "Then run", and the recorder opens
    // under the day's when line, the first card's, as the card's own Record run hands it over. Its second week:
    // the plan starts on the Saturday it was made, so the first week's days before it draw no card.
    const r = onRun(PROGRAMS['1.5 mile test goal, minimal, fat loss, beginner']!, (_c, d, w) => w === 2 && d !== 'sun');
    const mine = weeksCard(r);
    assert.equal(mine.card.first, false, 'the lift card comes first on this day');
    assert.equal(mine.card.label, 'Then run');
    const rec = recordFromBar(r.store, r.prog, r.run, r.now, () => {})!;
    assert.equal(rec.over, 'Today · ' + FULL[r.d]);
    assert.equal(rec.title, mine.card.title);
    assert.deepStrictEqual(runCardOf(r.store, r.prog, r.run, r.now), mine);
  });

  test('the card the recorder closes into is This Week\'s own run card of that day', () => {
    for (const pick of [recovery, long, speed, sunday]) {
      const r = onRun(fixtures.HALF_MANNY, pick);
      assert.deepStrictEqual(runCardOf(r.store, r.prog, r.run, r.now), weeksCard(r));
    }
  });

  test('a run kept on a day This Week draws no card for still opens under its own name, with no when line', () => {
    // A program whose start is moved to the Saturday of its first week: the days before it are drawn as empty
    // columns, with no card. A run kept on one of them (the start date moved after the run began) keeps its name.
    const r = onRun(fixtures.HALF_MANNY, recovery);
    const early = DAYS7.slice(0, 5).find((d) => { const day = (r.prog.weeks[1] as Record<string, Day>)[d]; return !!day && !!day.cardio; });
    assert.ok(early, 'the first week holds a run before Saturday');
    const [y, m, d] = String(r.prog.startDate).split('-').map(Number) as [number, number, number];
    const start = new Date(y, m - 1, d);
    // The Saturday of the start's own week (Monday first): Monday and 5, Sunday the day before.
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + 5);
    const iso = start.getFullYear() + '-' + String(start.getMonth() + 1).padStart(2, '0') + '-' + String(start.getDate()).padStart(2, '0');
    const late = { ...r.prog, startDate: iso } as typeof r.prog;
    const run = { ...r.run, week: 1, key: early! };
    assert.notEqual(runCardOf(r.store, r.prog, run, r.now), null, 'drawn while the day is in the program');
    assert.equal(runCardOf(r.store, late, run, r.now), null, 'no card: the day stands before the program\'s start');
    const rec = recordFromBar(r.store, late, run, r.now, () => {})!;
    assert.equal(rec.title, liveRunName(r.store, late, run));
    assert.notEqual(rec.title, '');
    assert.equal(rec.over, '');
    assert.notEqual(rec.cardio, null);
    assert.equal(rec.prog, late);
  });

  test('a day that shows no run card answers with none', () => {
    const r = onRun(fixtures.HALF_MANNY, recovery);
    assert.equal(runCardOf(r.store, r.prog, { ...r.run, key: 'xyz' }, r.now), null, 'no such day');
    const rest = DAYS7.find((d) => ((r.prog.weeks[r.week] as Record<string, Day>)[d] || {}).rest);
    assert.ok(rest, 'the week has a rest day');
    assert.equal(runCardOf(r.store, r.prog, { ...r.run, key: rest! }, r.now), null, 'a rest day');
  });
});
