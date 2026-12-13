// The watch import in the Expo app (MIGRATION.md phase 4; D292 P-WATCHIMPORT with Amendments 1 and 4,
// docs/decisions/watch-import.md), on real programs through the beta's own launch: a run a watch saved to Health
// fills its run card or its rest day, and an imported entry is one the hand log could have written.
//
// Each written day is checked two ways. Its fields are typed here by hand from the ruling's arithmetic (2,700 s over
// 7,500 m is 45.00 min, 4.66 mi and 579.4 s a mile, 9:39; 3,725 s over 10,000 m is 62.08 min, 6.21 mi and 599.8 s,
// 10:00; 1,500 s over 4,200 m is 2.61 mi and 574.8 s, 9:35; the two together 70.00 min, 7.27 mi and 577.7 s, 9:38).
// And the same numbers typed into the hand log, or the rest sheet, on a second copy of the same phone leave every
// stored key equal but the import's own.
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored and showed at every step is
// in tests/snapshots/walks/integration-native-watch-import.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). It starts from both apps launched on one set of keys (support/native-deck-swap.ts both); the
// page's half is support/native-run-day-page.ts with support/native-launch-page.ts, booted only under
// UPDATE_WALKS=page, where every comparison is made live against the page as before and the record is written; from
// the record each launch the page made is replayed where it fell. The day a walk picks from the page's own program is
// the record's, and is read again on the beta's grid.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { type Cfg, type WatchRun, gpsSummary, parseRecording } from '@ia/core';
import { dayStoreKey, readDayLogs, writeDayLogs } from '@ia/core/engine/state-day-log.ts';
import { setDayStatus, skipDayPart } from '@ia/core/engine/state-day-status.ts';
import { type StateStore, memoryStore } from '@ia/core/engine/state-store.ts';
import { cardioLogOf, logCardio } from '../../frontends/native/src/day-detail/cardio-log.ts';
import { type SheetProgram, logOf, sheetView } from '../../frontends/native/src/day-detail/sheet-screen.ts';
import { type CardioDay, doseFromCardio } from '../../frontends/native/src/day-detail/sheet-readers.ts';
import { formOf } from '../../frontends/native/src/day-detail/sheet-writes.ts';
import type { DeckProgram } from '../../frontends/native/src/deck/deck-screen.ts';
import type { Session } from '../../frontends/native/src/deck/deck-writes.ts';
import type { RestDraft, RestProgram } from '../../frontends/native/src/rest-sheet/rest-sheet-model.ts';
import { applyRestCardio } from '../../frontends/native/src/rest-sheet/rest-writes.ts';
import { saveRun } from '../../frontends/native/src/run-recorder/record-writes.ts';
import { runLine } from '../../frontends/native/src/this-week/week-view-model.ts';
import type { HealthBridge } from '../../frontends/native/src/watch-import/health-bridge.ts';
import { WATCH_TOAST, allowWatch, programFor, readOnce, tellOf, watchReader } from '../../frontends/native/src/watch-import/watch-read.ts';
import { WATCH_KEY, type WatchRecord, connectWatch, readWatch, watchShows } from '../../frontends/native/src/watch-import/watch-store.ts';
import { type ImportProgram, dayOnDate, freshRuns, importRuns, phoneIdsFor } from '../../frontends/native/src/watch-import/watch-writes.ts';
import { watchBlock } from '../../frontends/native/src/watch-import/your-watch-model.ts';
import { fixtures } from '../support/core-engine.ts';
import { PROGRAMS } from '../support/programs.ts';
import { both } from '../support/native-deck-swap.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';
const MILE = 1609.344;
const RUN = 'run-1764514800000';
const TEST_PLAN = PROGRAMS['1.5 mile test goal, commercial, balanced']!;
const RUN_BASE = PROGRAMS['run base, bodyweight, balanced']!;

type Dose = { k?: string; key?: string; cap?: number; tgt?: number };
type Day = { rest?: boolean; title?: string; cardio?: (CardioDay & { dose?: Dose | null }) | null; sections?: { items?: unknown[] }[] };
type Prog = ImportProgram & DeckProgram;

const T = walkTape('integration/native-watch-import');
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phones, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-run-day-page.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

const pad = (n: number): string => String(n).padStart(2, '0');
/** `iso` plus `days`, at `hh:mm`, as a local date and time (support/stored-state.ts at, which goes with the page). */
function at(iso: string, days: number, time = '18:00'): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const x = new Date(y, m - 1, d + days);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T${time}:00`;
}
/** The phone's own instant of a local date and time. */
const local = (date: string, hh: number, mm = 0): number => { const [y, m, d] = date.split('-').map(Number); return new Date(y!, m! - 1, d!, hh, mm, 0, 0).getTime(); };

/**
 * A phone on the first day of `cfg`'s program that `want` picks, the beta's own store and grid over its keys, the
 * watch connected that day. The day's date is counted here on the calendar, from the Monday of the program's start.
 */
function onDay(cfg: Cfg, want: (day: Day) => boolean) {
  const found = PAGE ? PAGE.firstDay(cfg, CREATED, (day: Day | null, _w, _d, date, startDate) => !!day && want(day) && date >= startDate) : null;
  const picked = T.input('the day, as the page\'s program holds it', () => (found ? found.at : null));
  if (!picked) throw new Error('no such day');
  const { store, grid } = both(T, PAGE, found ? found.phone : null);
  const w = picked.week, d = picked.d, date = picked.date;
  connectWatch(store, date);
  const prog = grid as unknown as Prog;
  const day = prog.weeks[w]![d] as Day;
  assert.ok(day && want(day) && date >= String(prog.startDate || ''), 'the beta\'s grid holds that day on the date the page picked');
  return { store, prog, week: w, d, date, now: local(date, 20), day, s: { store, prog: grid, week: w, dayKey: d } as Session };
}

const runDay = (want: (c: NonNullable<Day['cardio']>) => boolean) => (day: Day): boolean => !day.rest && !!day.cardio && String(day.cardio.type).toLowerCase() === 'run' && want(day.cardio);
const byTime = runDay((c) => !!c.dose && c.dose.k === 'time' && c.subtype === 'Recovery Run');
const byDist = runDay((c) => !!c.dose && c.dose.k === 'dist' && /^Long Run/.test(c.subtype || ''));
const noDose = runDay((c) => doseFromCardio(c) === null);
const named = (name: RegExp) => runDay((c) => name.test(c.subtype || ''));
const restDay = (day: Day): boolean => !!day.rest;
const liftOnly = (day: Day): boolean => !day.rest && !day.cardio && (day.sections || []).some((s) => (s.items || []).length > 0);

/** A run the watch saved on `date`: outdoor, from COROS, started at 07:30 unless told. */
const watch = (id: string, date: string, seconds: number, metres: number, over: Partial<WatchRun> = {}): WatchRun =>
  ({ id, source: 'COROS', startMs: local(date, 7, 30), seconds, metres, indoor: false, ...over });

/** A second copy of the phone: the same keys in a store of its own, the same grid. */
function twin(store: StateStore, prog: Prog, week: number, d: string): Session {
  const copy = memoryStore();
  for (const k of store.keys()) copy.set(k, store.get(k)!);
  return { store: copy, prog: JSON.parse(JSON.stringify(prog)) as DeckProgram, week, dayKey: d };
}
/** A copy of a store, key for key. */
function twinStore(store: StateStore): StateStore {
  const copy = memoryStore();
  for (const k of store.keys()) copy.set(k, store.get(k)!);
  return copy;
}
/**
 * Two records of a store's keys equal, key for key. A difference names the keys and how long each side is, never the
 * values: Node takes many seconds to draw the difference of two whole stored programs, which made every red run of
 * the break list slow.
 */
function sameKeys(a: Record<string, string>, b: Record<string, string>, why: string): void {
  const off = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort().filter((k) => a[k] !== b[k]);
  const size = (v: string | undefined): string => (v === undefined ? 'missing' : v.length + ' chars');
  assert.deepStrictEqual(off.map((k) => k + ': ' + size(a[k]) + ' against ' + size(b[k])), [], why);
}
const dump = (store: StateStore): Record<string, string> => Object.fromEntries(store.keys().sort().map((k) => [k, store.get(k)!]));
const entryOf = (store: StateStore, prog: { id: string }, week: number, d: string): Record<string, unknown> | undefined =>
  (readDayLogs(store, prog.id) as unknown as Record<string, Record<string, unknown> | undefined>)[dayStoreKey(week, d)];

/** The same numbers typed into the hand log and logged, on the twin. */
function typed(s: Session, cardio: CardioDay, nodes: Record<string, string>, now: number): void {
  const v = sheetView(s.store, s.prog as unknown as SheetProgram, s.week, s.dayKey, now)!;
  const form = formOf(logOf(v)), card = cardioLogOf(logOf(v), cardio, v.dose);
  assert.equal(logCardio(s, { ...form, nodes: { ...form.nodes, ...nodes } }, card, now), 'Run logged ✓');
}

/** Every key equal between the import's store and the hand's, the import's own key apart. */
function sameButTheWatch(mine: StateStore, hand: StateStore): void {
  const a = dump(mine), b = dump(hand);
  delete a[WATCH_KEY]; delete b[WATCH_KEY];
  sameKeys(a, b, 'every key but the import\'s own: the entry, the day\'s snapshot and its settled parts');
}

const fields = (e: Record<string, unknown> | undefined): unknown[] => (e ? [e['run_mins'], e['run_dist'], e['run_pace']] : []);

describe('a watch\'s run fills its run card with the hand log\'s own entry (D292 item 3)', () => {
  test('a Recovery Run by time: 45.00 min, 4.66 mi, the pace the hand log derives, and nothing else', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
    const hand = twin(store, prog, week, d);
    const r = importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now);
    const e = entryOf(store, prog, week, d)!;
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['rpe'], e['notes'], e['ts'], e['week']], ['45.00', '4.66', '9:39/mi', '', '', now, week]);
    assert.deepStrictEqual([e['run_reps'], e['run_rep_time'], e['bike_mins'], e['swim_yards'], e['swapFrom'], e['swapTo'], e['run_gps']], ['', '', '', '', '', '', undefined]);
    typed(hand, day.cardio!, { log_run_mins: '45.00', log_run_dist: '4.66' }, now);
    sameButTheWatch(store, hand.store);
    // The run card's done row reads it as it reads a typed run, and says where it came from.
    assert.equal(runLine(e as never), '4.66 mi · 45:00 · 9:39/mi');
    assert.equal(watchShows(store, prog.id, week, d), true);
    // What the import kept: the id, the day, where it went and what it wrote.
    const kept: WatchRecord = { ids: ['w1'], date, seconds: 2700, metres: 7500, prog: prog.id, week, key: d, to: 'card', wrote: { run_dist: '4.66', run_mins: '45.00', run_pace: '9:39/mi' }, at: now, told: false };
    assert.deepStrictEqual(r, { records: [kept], placed: 1 });
    assert.deepStrictEqual(readWatch(store), { since: date, source: 'COROS', last: date, ids: ['w1'], runs: [kept] });
    assert.deepStrictEqual(watchBlock(readWatch(store)).runs.map((x) => x.where), ['On your run card.']);
  });

  test('a Long Run by distance: 6.21 mi, 62.08 min, 10:00/mi', () => {
    const { store, prog, week, d, date, now, day } = onDay(fixtures.HALF_MANNY, byDist);
    const hand = twin(store, prog, week, d);
    importRuns(store, prog, [watch('w1', date, 3725, 10000)], {}, now);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)), ['62.08', '6.21', '10:00/mi']);
    typed(hand, day.cardio!, { log_run_dist: '6.21', log_run_mins: '62.08' }, now);
    sameButTheWatch(store, hand.store);
    assert.deepStrictEqual(readWatch(store).runs[0]!.wrote, { run_dist: '6.21', run_mins: '62.08', run_pace: '10:00/mi' });
  });

  test('a race plan\'s Speed Run, which has no dose: 2.61 mi and 9:35, and no time', () => {
    const { store, prog, week, d, date, now, day } = onDay(fixtures.HALF_MANNY, noDose);
    assert.match(day.cardio!.subtype || '', /^Speed Run/);
    const hand = twin(store, prog, week, d);
    importRuns(store, prog, [watch('w1', date, 1500, 4200)], {}, now);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)), ['', '2.61', '9:35']);
    typed(hand, day.cardio!, { log_run_dist: '2.61', log_run_pace: '9:35' }, now);
    sameButTheWatch(store, hand.store);
    assert.deepStrictEqual(readWatch(store).runs[0]!.wrote, { run_dist: '2.61', run_pace: '9:35' });
    assert.equal(watchShows(store, prog.id, week, d), true);
  });

  test('an effort and a note already on the day stay, and the watch writes neither', () => {
    const { store, prog, week, d, date, now } = onDay(fixtures.HALF_MANNY, byTime);
    const logs = readDayLogs(store, prog.id) as unknown as Record<string, Record<string, unknown>>;
    logs[dayStoreKey(week, d)] = { rpe: '7', run_dist: '', run_pace: '', run_mins: '', run_reps: '', run_rep_time: '', bike_mins: '', swim_yards: '', notes: 'Windy.', swapFrom: '', swapTo: '', week, ts: now - 5000 };
    writeDayLogs(store, prog.id, logs as never);
    assert.equal(importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now).placed, 1);
    const e = entryOf(store, prog, week, d)!;
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['rpe'], e['notes']], ['45.00', '4.66', '9:39/mi', '7', 'Windy.']);
  });

  test('runs on two dates read together are two imports, the newest first, over the ones kept before', () => {
    const { store, prog, week, d, date, now } = onDay(fixtures.HALF_MANNY, byTime);
    const far = at(date, 7 * 60).slice(0, 10), farther = at(date, 7 * 61).slice(0, 10);
    importRuns(store, prog, [watch('first', far, 1200, 3000)], {}, now);
    const r = importRuns(store, prog, [watch('later', farther, 1500, 4200), watch('w1', date, 2700, 7500), watch('w1', date, 2700, 7500)], {}, now + 1000);
    assert.deepStrictEqual(r.records.map((x) => x.ids), [['later'], ['w1']], 'the newest run first, and one workout handed over twice is one');
    assert.deepStrictEqual(readWatch(store).runs.map((x) => x.ids), [['later'], ['w1'], ['first']]);
    assert.deepStrictEqual(readWatch(store).ids, ['first', 'w1', 'later']);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)), ['45.00', '4.66', '9:39/mi']);
    assert.deepStrictEqual(watchBlock(readWatch(store)).runs.map((x) => x.where), ['Not placed. No run on this day.', 'On your run card.', 'Not placed. No run on this day.']);
  });

  test('a day marked done with no run logged is still filled, and its status stays', () => {
    const { store, prog, week, d, date, now } = onDay(fixtures.HALF_MANNY, byTime);
    setDayStatus(store, prog.id, week, d, 'Recovery Run', 'complete', now - 1000);
    const was = store.get('ia_comp_' + prog.id);
    assert.equal(importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now).placed, 1);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)), ['45.00', '4.66', '9:39/mi']);
    assert.equal(store.get('ia_comp_' + prog.id), was, 'the import writes no status');
  });
});

describe('two or more runs on one date are one run (D292 item 3)', () => {
  test('read together: the times and the miles added, 70.00 min and 7.27 mi, one import of two workouts', () => {
    const { store, prog, week, d, date, now, day } = onDay(fixtures.HALF_MANNY, byTime);
    const hand = twin(store, prog, week, d);
    const r = importRuns(store, prog, [watch('late', date, 2700, 7500, { startMs: local(date, 17) }), watch('early', date, 1500, 4200)], {}, now);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)), ['70.00', '7.27', '9:38/mi']);
    typed(hand, day.cardio!, { log_run_mins: '70.00', log_run_dist: '7.27' }, now);
    sameButTheWatch(store, hand.store);
    assert.equal(r.records.length, 1);
    assert.deepStrictEqual([r.records[0]!.ids, r.records[0]!.seconds, r.records[0]!.metres], [['early', 'late'], 4200, 11700]);
    assert.deepStrictEqual(readWatch(store).ids, ['early', 'late']);
  });

  test('handed over one at a time: the second is added to the first, while the card still shows the watch\'s numbers', () => {
    const { store, prog, week, d, date, now } = onDay(fixtures.HALF_MANNY, byTime);
    importRuns(store, prog, [watch('early', date, 1500, 4200)], {}, now);
    // 1,500 / 60 = 25.00 min; 4,200 m is 2.61 mi; 1,500 / 2.61 = 574.7 s a mile, 9:35.
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)), ['25.00', '2.61', '9:35/mi']);
    const r = importRuns(store, prog, [watch('early', date, 1500, 4200), watch('late', date, 2700, 7500, { startMs: local(date, 17) })], {}, now + 60000);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)), ['70.00', '7.27', '9:38/mi']);
    assert.deepStrictEqual(r.records.map((x) => [x.ids, x.seconds, x.metres, x.to]), [[['early', 'late'], 4200, 11700, 'card']]);
    const kept = readWatch(store);
    assert.equal(kept.runs.length, 1, 'one import for the day: the first one\'s line is gone');
    assert.deepStrictEqual(kept.ids, ['early', 'late']);
    assert.equal(watchShows(store, prog.id, week, d), true);
  });

  test('handed over one at a time after an edit by hand: the second is not placed, and the entry is the athlete\'s', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
    importRuns(store, prog, [watch('early', date, 1500, 4200)], {}, now);
    typed(s, day.cardio!, { log_run_mins: '26.00', log_run_dist: '2.61' }, now + 1000);
    assert.equal(watchShows(store, prog.id, week, d), false, 'an edit drops From your watch');
    const before = dump(store);
    const r = importRuns(store, prog, [watch('late', date, 2700, 7500, { startMs: local(date, 17) })], {}, now + 60000);
    assert.deepStrictEqual(r.records.map((x) => [x.to, x.why]), [['none', 'logged']]);
    const after = dump(store);
    delete before[WATCH_KEY]; delete after[WATCH_KEY];
    sameKeys(after, before, 'nothing but the import\'s own key is written');
    assert.equal(readWatch(store).runs.length, 2);
  });
});

describe('what the import never writes (D292 items 3 and 4)', () => {
  /** One pass that must leave every key but the import's own as it was, and name the run as not placed. */
  function refused(o: ReturnType<typeof onDay>, runs: WatchRun[], why: string | null): void {
    const before = dump(o.store);
    const r = importRuns(o.store, o.prog, runs, {}, o.now);
    const after = dump(o.store);
    if (why === null) {
      assert.deepStrictEqual(r, { records: [], placed: 0 });
      sameKeys(after, before, 'not one key, the import\'s own included');
      return;
    }
    assert.deepStrictEqual(r.records.map((x) => [x.to, x.why, x.told]), [['none', why, true]]);
    assert.equal(r.placed, 0);
    delete before[WATCH_KEY]; delete after[WATCH_KEY];
    sameKeys(after, before, 'nothing but the import\'s own key is written');
  }

  test('a day holding a run the athlete typed keeps it', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    typed(o.s, o.day.cardio!, { log_run_mins: '50.00', log_run_dist: '5.50' }, o.now - 1000);
    refused(o, [watch('w1', o.date, 2700, 7500)], 'logged');
    assert.deepStrictEqual(fields(entryOf(o.store, o.prog, o.week, o.d)).slice(0, 2), ['50.00', '5.50']);
    assert.equal(watchShows(o.store, o.prog.id, o.week, o.d), false);
    assert.deepStrictEqual(watchBlock(readWatch(o.store)).runs.map((x) => x.where), ['Not placed. You logged this run already.']);
  });

  test('a Short Interval, a Long Interval and a Benchmark Run wait for their splits', () => {
    for (const [cfg, name] of [[TEST_PLAN, /^Short Interval/], [TEST_PLAN, /^Long Interval/], [RUN_BASE, /^Benchmark Run/]] as const) {
      const o = onDay(cfg, named(name));
      refused(o, [watch('w1', o.date, 2700, 7500)], 'splits');
      assert.equal(entryOf(o.store, o.prog, o.week, o.d), undefined, String(name));
    }
  });

  test('a test plan\'s Long Slow Distance and a base plan\'s Easy Run are whole outings, and are filled', () => {
    for (const [cfg, name] of [[TEST_PLAN, /^Long Slow Distance/], [RUN_BASE, /^Easy Run/]] as const) {
      const o = onDay(cfg, named(name));
      assert.equal(importRuns(o.store, o.prog, [watch('w1', o.date, 2700, 7500)], {}, o.now).placed, 1, String(name));
      assert.deepStrictEqual(fields(entryOf(o.store, o.prog, o.week, o.d)), ['45.00', '4.66', '9:39/mi'], String(name));
    }
  });

  test('an indoor run is a treadmill run, and is never placed', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    refused(o, [watch('w1', o.date, 2700, 7500, { indoor: true })], 'indoor');
    assert.equal(entryOf(o.store, o.prog, o.week, o.d), undefined);
  });

  test('an indoor run and an outdoor run on one date: the outdoor one alone fills the card', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    const r = importRuns(o.store, o.prog, [watch('in', o.date, 1500, 4200, { indoor: true }), watch('out', o.date, 2700, 7500, { startMs: local(o.date, 17) })], {}, o.now);
    assert.deepStrictEqual(fields(entryOf(o.store, o.prog, o.week, o.d)), ['45.00', '4.66', '9:39/mi']);
    assert.deepStrictEqual(r.records.map((x) => [x.ids, x.to, x.why]).sort(), [[['in'], 'none', 'indoor'], [['out'], 'card', undefined]]);
  });

  test('a skipped run stays skipped: the day skipped whole, or its run alone', () => {
    const whole = onDay(fixtures.HALF_MANNY, byTime);
    setDayStatus(whole.store, whole.prog.id, whole.week, whole.d, 'Recovery Run', 'skipped', whole.now - 1000);
    refused(whole, [watch('w1', whole.date, 2700, 7500)], 'skipped');
    const part = onDay(fixtures.HALF_MANNY, byTime);
    skipDayPart(part.store, part.prog.id, part.week, part.d, part.day as never, 'run', part.now - 1000);
    refused(part, [watch('w1', part.date, 2700, 7500)], 'skipped');
    assert.deepStrictEqual(watchBlock(readWatch(part.store)).runs.map((x) => x.where), ['Not placed. You skipped this run.']);
  });

  test('a lift only day, and a run swapped to another sport, have no run card', () => {
    const lift = onDay(fixtures.HALF_MANNY, liftOnly);
    refused(lift, [watch('w1', lift.date, 2700, 7500)], 'noRun');
    const swapped = onDay(fixtures.HALF_MANNY, byTime);
    const logs = readDayLogs(swapped.store, swapped.prog.id) as unknown as Record<string, Record<string, unknown>>;
    logs[dayStoreKey(swapped.week, swapped.d)] = { swapFrom: 'run', swapTo: 'bike', bike_mins: '', week: swapped.week, ts: swapped.now - 1000 };
    writeDayLogs(swapped.store, swapped.prog.id, logs as never);
    refused(swapped, [watch('w1', swapped.date, 2700, 7500)], 'noRun');
    assert.deepStrictEqual(watchBlock(readWatch(swapped.store)).runs.map((x) => x.where), ['Not placed. No run on this day.']);
  });

  test('a date before the program\'s block opens is on no card', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    assert.deepStrictEqual(dayOnDate(o.prog, o.date), { week: o.week, key: o.d });
    assert.equal(dayOnDate({ ...o.prog, blockOpen: at(o.date, 1).slice(0, 10) }, o.date), null);
    assert.deepStrictEqual(dayOnDate({ ...o.prog, blockOpen: o.date }, o.date), { week: o.week, key: o.d });
    assert.equal(dayOnDate(null, o.date), null);
  });

  test('a date outside the program is on no card', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    const far = at(o.date, 7 * 60).slice(0, 10);
    assert.equal(dayOnDate(o.prog, far), null);
    const before = dump(o.store);
    const r = importRuns(o.store, o.prog, [watch('w1', far, 2700, 7500)], {}, local(far, 20));
    assert.deepStrictEqual(r.records.map((x) => [x.to, x.why, x.prog, x.week, x.key]), [['none', 'noRun', null, null, null]]);
    const after = dump(o.store);
    delete before[WATCH_KEY]; delete after[WATCH_KEY];
    sameKeys(after, before, 'nothing but the import\'s own key is written');
  });

  test('with no program at all a run is named and nothing is written', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    const r = importRuns(o.store, null, [watch('w1', o.date, 2700, 7500)], {}, o.now);
    assert.deepStrictEqual(r.records.map((x) => [x.to, x.why]), [['none', 'noRun']]);
    assert.equal(entryOf(o.store, o.prog, o.week, o.d), undefined);
  });

  test('a workout already handled is never written again, so a run the athlete clears stays cleared', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    importRuns(o.store, o.prog, [watch('w1', o.date, 2700, 7500)], {}, o.now);
    // The athlete clears the run on the day sheet: the entry's run fields go.
    const logs = readDayLogs(o.store, o.prog.id) as unknown as Record<string, Record<string, unknown>>;
    Object.assign(logs[dayStoreKey(o.week, o.d)]!, { run_mins: '', run_dist: '', run_pace: '' });
    writeDayLogs(o.store, o.prog.id, logs as never);
    refused({ ...o, now: o.now + 60000 }, [watch('w1', o.date, 2700, 7500)], null);
    assert.deepStrictEqual(fields(entryOf(o.store, o.prog, o.week, o.d)), ['', '', '']);
    assert.equal(watchShows(o.store, o.prog.id, o.week, o.d), false);
  });

  test('a workout from another app, one from before the day connected, and one with no distance are not read at all', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    importRuns(o.store, o.prog, [], {}, o.now);
    refused(o, [watch('s', o.date, 2700, 7500, { source: 'Strava' })], null);
    refused(o, [watch('a', o.date, 2700, 7500, { source: 'Apple Watch' })], null);
    refused(o, [watch('old', o.date, 2700, 7500, { startMs: local(o.date, 7) - 24 * 3600 * 1000 })], null);
    refused(o, [watch('zero', o.date, 2700, 0)], null);
    refused(o, [watch('still', o.date, 0, 7500)], null);
    assert.deepStrictEqual(readWatch(o.store).ids, [], 'none is marked handled: a distance that lands later is read then');
  });

  test('before the athlete has connected nothing is read and nothing is kept', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    o.store.remove(WATCH_KEY);
    const before = dump(o.store);
    assert.deepStrictEqual(importRuns(o.store, o.prog, [watch('w1', o.date, 2700, 7500)], {}, o.now), { records: [], placed: 0 });
    sameKeys(dump(o.store), before, 'not one key is written');
    // Asked on their own, the workouts a pass would handle and the phone's files it would ask for are none too.
    assert.deepStrictEqual(freshRuns(readWatch(o.store), [watch('w1', o.date, 2700, 7500)]), []);
    saveRun(o.s, o.day.cardio!, { movingS: 2766, distanceM: 4.70 * MILE }, null, RUN, o.now);
    assert.deepStrictEqual(phoneIdsFor(o.store, o.prog, [watch('w1', o.date, 2700, 7500)]), []);
  });
});

describe('a rest day takes the run in its own record (D292 item 3, D223)', () => {
  const draft = (w: number, day: string, mins: string, dist: string): RestDraft => ({ w, day, view: 'cardio', pick: null, type: 'run', mins, dist, rpe: null, armed: false });

  test('restLog.run holds the minutes and the miles, as the rest sheet writes them, and no session field', () => {
    const { store, prog, week, d, date, now } = onDay(fixtures.HALF_MANNY, restDay);
    const hand = twin(store, prog, week, d);
    const r = importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now);
    assert.deepStrictEqual(entryOf(store, prog, week, d), { restLog: { run: { mins: 45, dist: 4.66 } }, week, ts: now });
    assert.equal(applyRestCardio({ store: hand.store, prog: hand.prog as unknown as RestProgram }, draft(week, d, '45', '4.66'), now).closed, true);
    sameButTheWatch(store, hand.store);
    assert.deepStrictEqual(r.records.map((x) => [x.to, x.wrote, x.told]), [['rest', { mins: 45, dist: 4.66 }, false]]);
    assert.deepStrictEqual(watchBlock(readWatch(store)).runs.map((x) => x.where), ['On your rest day.']);
    assert.equal(watchShows(store, prog.id, week, d), false, 'From your watch is the run card\'s line');
  });

  test('a rest day that already holds a run keeps it, and its walk is not touched', () => {
    const { store, prog, week, d, date, now } = onDay(fixtures.HALF_MANNY, restDay);
    const s = { store, prog: prog as unknown as RestProgram };
    applyRestCardio(s, draft(week, d, '20', '2'), now - 2000);
    applyRestCardio(s, { ...draft(week, d, '30', ''), type: 'walk' }, now - 1000);
    const before = dump(store);
    const r = importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now);
    assert.deepStrictEqual(r.records.map((x) => [x.to, x.why]), [['none', 'logged']]);
    const after = dump(store);
    delete before[WATCH_KEY]; delete after[WATCH_KEY];
    sameKeys(after, before, 'nothing but the import\'s own key is written');
  });

  test('a walk logged on the rest day stays beside the watch\'s run', () => {
    const { store, prog, week, d, date, now } = onDay(fixtures.HALF_MANNY, restDay);
    applyRestCardio({ store, prog: prog as unknown as RestProgram }, { ...draft(week, d, '30', ''), type: 'walk' }, now - 1000);
    importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now);
    assert.deepStrictEqual(entryOf(store, prog, week, d)!['restLog'], { walk: { mins: 30 }, run: { mins: 45, dist: 4.66 } });
  });

  test('a second run on the rest day is added to the first, and an effort set on the record stays', () => {
    const { store, prog, week, d, date, now } = onDay(fixtures.HALF_MANNY, restDay);
    importRuns(store, prog, [watch('early', date, 1500, 4200)], {}, now);
    // 1,500 s is 25 min; 4,200 m is 2.61 mi.
    assert.deepStrictEqual(entryOf(store, prog, week, d)!['restLog'], { run: { mins: 25, dist: 2.61 } });
    const logs = readDayLogs(store, prog.id) as unknown as Record<string, { restLog: { run: Record<string, number> } }>;
    logs[dayStoreKey(week, d)]!.restLog.run['rpe'] = 4;
    writeDayLogs(store, prog.id, logs as never);
    importRuns(store, prog, [watch('late', date, 2700, 7500, { startMs: local(date, 17) })], {}, now + 60000);
    assert.deepStrictEqual(entryOf(store, prog, week, d)!['restLog'], { run: { mins: 70, dist: 7.27, rpe: 4 } });
    assert.equal(readWatch(store).runs.length, 1);
  });
});

describe('the watch\'s numbers win over a phone recording, and a hand log wins over both (D292 Amendment 4)', () => {
  // A phone recording of 2,766 moving seconds over 4.70 mi: Save writes 46.10 min and 4.70 mi (Amendment 4's values).
  const PHONE = { movingS: 2766, distanceM: 4.70 * MILE };

  test('Save first, then the watch: the watch\'s numbers go over the recording\'s, and the file and the effort stay', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
    assert.equal(saveRun(s, day.cardio!, PHONE, 6, RUN, now - 1000), true);
    assert.deepStrictEqual([...fields(entryOf(store, prog, week, d)).slice(0, 2), entryOf(store, prog, week, d)!['run_gps']], ['46.10', '4.70', RUN]);
    const hand = twin(store, prog, week, d);
    const runs = [watch('w1', date, 2700, 7500)];
    assert.deepStrictEqual(phoneIdsFor(store, prog, runs), [RUN], 'the file the pass asks for');
    assert.deepStrictEqual(phoneIdsFor(store, prog, [watch('in', date, 2700, 7500, { indoor: true })]), [], 'an indoor run writes over nothing');
    assert.deepStrictEqual(phoneIdsFor(store, prog, [watch('s', date, 2700, 7500, { source: 'Strava' })]), [], 'nor a run that is not read');
    assert.deepStrictEqual(phoneIdsFor(store, null, runs), []);
    const r = importRuns(store, prog, runs, { [RUN]: PHONE }, now);
    const e = entryOf(store, prog, week, d)!;
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['run_gps'], e['rpe']], ['45.00', '4.66', '9:39/mi', RUN, '6']);
    // The hand log typing the watch's numbers over the saved entry leaves the same store.
    typed(hand, day.cardio!, { log_run_mins: '45.00', log_run_dist: '4.66' }, now);
    sameButTheWatch(store, hand.store);
    assert.equal(r.placed, 1);
    assert.equal(watchShows(store, prog.id, week, d), true, 'From your watch shows');
  });

  test('Save, then a field typed by hand, then the watch: nothing is written', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
    saveRun(s, day.cardio!, PHONE, null, RUN, now - 2000);
    typed(s, day.cardio!, { log_run_dist: '4.80' }, now - 1000);
    const before = dump(store);
    const r = importRuns(store, prog, [watch('w1', date, 2700, 7500)], { [RUN]: PHONE }, now);
    assert.deepStrictEqual(r.records.map((x) => [x.to, x.why]), [['none', 'logged']]);
    const after = dump(store);
    delete before[WATCH_KEY]; delete after[WATCH_KEY];
    sameKeys(after, before, 'nothing but the import\'s own key is written');
    assert.equal(entryOf(store, prog, week, d)!['run_dist'], '4.80');
  });

  test('a saved entry whose file cannot be read, or whose recording is another, counts as the athlete\'s', () => {
    for (const phone of [{}, { [RUN]: null }, { [RUN]: { movingS: 2700, distanceM: 4.70 * MILE } }, { 'run-other': PHONE }]) {
      const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
      saveRun(s, day.cardio!, PHONE, null, RUN, now - 1000);
      const r = importRuns(store, prog, [watch('w1', date, 2700, 7500)], phone, now);
      assert.deepStrictEqual(r.records.map((x) => [x.to, x.why]), [['none', 'logged']], JSON.stringify(phone));
      assert.deepStrictEqual(fields(entryOf(store, prog, week, d)).slice(0, 2), ['46.10', '4.70']);
    }
  });

  test('a typed entry that happens to equal a recording, with no file id, is the athlete\'s', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
    typed(s, day.cardio!, { log_run_mins: '46.10', log_run_dist: '4.70' }, now - 1000);
    assert.deepStrictEqual(phoneIdsFor(store, prog, [watch('w1', date, 2700, 7500)]), []);
    const r = importRuns(store, prog, [watch('w1', date, 2700, 7500)], { [RUN]: PHONE }, now);
    assert.deepStrictEqual(r.records.map((x) => [x.to, x.why]), [['none', 'logged']]);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)).slice(0, 2), ['46.10', '4.70']);
  });

  test('the watch, an edit by hand, a phone\'s Save, then a second run from the watch: it goes over the Save alone', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
    importRuns(store, prog, [watch('w1', date, 1500, 4200)], {}, now);
    typed(s, day.cardio!, { log_run_dist: '2.70' }, now + 500);
    saveRun(s, day.cardio!, PHONE, null, RUN, now + 1000);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)).slice(0, 2), ['46.10', '4.70'], 'the card is the phone\'s');
    const r = importRuns(store, prog, [watch('w2', date, 2700, 7500, { startMs: local(date, 17) })], { [RUN]: PHONE }, now + 2000);
    // The second run is written by itself: the first one's numbers were the athlete's to change, and are not added back.
    assert.deepStrictEqual(r.records.map((x) => [x.ids, x.seconds, x.metres, x.to]), [[['w2'], 2700, 7500, 'card']]);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)), ['45.00', '4.66', '9:39/mi']);
    assert.deepStrictEqual(readWatch(store).runs.map((x) => x.ids), [['w2'], ['w1']], 'the first import keeps its own line');
    assert.equal(entryOf(store, prog, week, d)!['run_gps'], RUN);
  });

  test('the watch first, then Save: the watch\'s time, distance and pace stay, and Save adds the effort and the file', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
    importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now);
    assert.equal(saveRun(s, day.cardio!, PHONE, 7, RUN, now + 1000), true);
    const e = entryOf(store, prog, week, d)!;
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['run_gps'], e['rpe'], e['ts']], ['45.00', '4.66', '9:39/mi', RUN, '7', now + 1000]);
    assert.equal(watchShows(store, prog.id, week, d), true, 'the numbers are still the watch\'s');
  });

  test('the watch first, then Save with the slider untouched: no effort is written (D219)', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
    importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now);
    saveRun(s, day.cardio!, PHONE, null, RUN, now + 1000);
    const e = entryOf(store, prog, week, d)!;
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['run_gps'], e['rpe']], ['45.00', '4.66', '9:39/mi', RUN, '']);
  });

  test('the watch first, then Save, on a Speed Run: the watch\'s miles and pace stay', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, noDose);
    importRuns(store, prog, [watch('w1', date, 1500, 4200)], {}, now);
    saveRun(s, day.cardio!, { movingS: 1800, distanceM: 3.3 * MILE }, null, RUN, now + 1000);
    const e = entryOf(store, prog, week, d)!;
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['run_gps']], ['', '2.61', '9:35', RUN]);
  });

  test('the watch, then an edit by hand, then Save: the card is no longer the watch\'s, and Save writes the recording', () => {
    const { store, prog, week, d, date, now, day, s } = onDay(fixtures.HALF_MANNY, byTime);
    importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now);
    typed(s, day.cardio!, { log_run_dist: '4.80' }, now + 500);
    saveRun(s, day.cardio!, PHONE, null, RUN, now + 1000);
    assert.deepStrictEqual(fields(entryOf(store, prog, week, d)).slice(0, 2), ['46.10', '4.70']);
  });
});

describe('the read: when, how far back, one at a time, and what the athlete is told', () => {
  /** A stand in for Health that hands back what it is given, and keeps what it was asked. */
  function health(runs: WatchRun[], asks: { from: Date; to: Date }[] = []): HealthBridge {
    return {
      asked: async () => true,
      allow: async () => true,
      runs: async (from, to) => { asks.push({ from, to }); return runs.filter((r) => r.startMs >= from.getTime() && r.startMs <= to.getTime()); },
      moved: async () => false,
      watch: () => () => {},
    };
  }
  /** The recorder's module, holding one finished run of 2,766 moving seconds. Its fixes are not read: the entry is compared by what Save wrote. */
  const gps = (text: string | null) => ({ read: (_id: string, done: (t: string) => void, fail?: (m: string) => void): void => { if (text === null) { if (fail) fail('gone'); } else done(text); } });

  test('one read places the run through Health, and asks from the day connected to now', async () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    const asks: { from: Date; to: Date }[] = [];
    const r = await readOnce({ store: o.store, health: health([watch('w1', o.date, 2700, 7500)], asks), gps: null, program: () => o.prog, now: () => o.now });
    assert.equal(r!.placed, 1);
    assert.deepStrictEqual(asks.map((a) => [a.from.getTime(), a.to.getTime()]), [[local(o.date, 0), o.now]]);
    assert.deepStrictEqual(fields(entryOf(o.store, o.prog, o.week, o.d)), ['45.00', '4.66', '9:39/mi']);
  });

  test('before the athlete has connected a read asks Health nothing', async () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    o.store.remove(WATCH_KEY);
    const asks: { from: Date; to: Date }[] = [];
    assert.equal(await readOnce({ store: o.store, health: health([watch('w1', o.date, 2700, 7500)], asks), gps: null, program: () => o.prog, now: () => o.now }), null);
    assert.equal(asks.length, 0);
  });

  test('Allow keeps the day connected, once, and a refusal keeps nothing', async () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    o.store.remove(WATCH_KEY);
    assert.equal(await allowWatch(o.store, { ...health([]), allow: async () => false }, o.now), false);
    assert.equal(o.store.get(WATCH_KEY), null);
    assert.equal(await allowWatch(o.store, health([]), o.now), true);
    assert.equal(readWatch(o.store).since, o.date);
    assert.equal(await allowWatch(o.store, health([]), o.now + 3 * 24 * 3600 * 1000), true);
    assert.equal(readWatch(o.store).since, o.date, 'a later answer never moves the day');
  });

  test('a read asks thirty days back, never before the day connected, and keeps the day it read', async () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    const asks: { from: Date; to: Date }[] = [];
    const h = health([], asks);
    const soon = local(at(o.date, 5).slice(0, 10), 9), late = local(at(o.date, 40).slice(0, 10), 9);
    await readOnce({ store: o.store, health: h, gps: null, program: () => o.prog, now: () => o.now });
    await readOnce({ store: o.store, health: h, gps: null, program: () => o.prog, now: () => soon });
    assert.equal(readWatch(o.store).last, at(o.date, 5).slice(0, 10));
    await readOnce({ store: o.store, health: h, gps: null, program: () => o.prog, now: () => late });
    // Forty days on, thirty days back is ten days after the connect.
    assert.deepStrictEqual(asks.map((x) => x.from.getTime()), [local(o.date, 0), local(o.date, 0), local(at(o.date, 10).slice(0, 10), 0)]);
    assert.deepStrictEqual(asks.map((x) => x.to.getTime()), [o.now, soon, late]);
    assert.equal(readWatch(o.store).last, at(o.date, 40).slice(0, 10));
  });

  test('a run that reaches Health days late still fills its card', async () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    const held: WatchRun[] = [];
    const h = health(held);
    const later = local(at(o.date, 4).slice(0, 10), 9);
    await readOnce({ store: o.store, health: h, gps: null, program: () => o.prog, now: () => o.now });
    await readOnce({ store: o.store, health: h, gps: null, program: () => o.prog, now: () => later - 86400000 });
    // The watch hands the run to its app four days on: Health holds it under the day it was run.
    held.push(watch('w1', o.date, 2700, 7500));
    const r = await readOnce({ store: o.store, health: h, gps: null, program: () => o.prog, now: () => later });
    assert.equal(r!.placed, 1);
    assert.deepStrictEqual(fields(entryOf(o.store, o.prog, o.week, o.d)), ['45.00', '4.66', '9:39/mi']);
  });

  test('a read Health does not answer writes nothing, the day of the last read with it', async () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    await readOnce({ store: o.store, health: health([]), gps: null, program: () => o.prog, now: () => o.now });
    const before = dump(o.store);
    const locked: HealthBridge = { ...health([]), runs: async () => null };
    assert.equal(await readOnce({ store: o.store, health: locked, gps: null, program: () => o.prog, now: () => local(at(o.date, 3).slice(0, 10), 9) }), null);
    sameKeys(dump(o.store), before, 'not one key is written');
  });

  test('a phone recording saved first is read back from its file, and the watch goes over it', async () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    // A run file as the module writes it: Start, a fix a second at 4 m a second for ten minutes, Finish.
    const t0 = o.now - 4000000, lines: Record<string, unknown>[] = [{ t: t0, mark: 'start' }];
    for (let sec = 0; sec <= 600; sec++) lines.push({ t: t0 + sec * 1000, lat: (4 * sec) / 111195.0797, lon: 0, ha: 5 });
    lines.push({ t: t0 + 600000, mark: 'finish' });
    const text = lines.map((l) => JSON.stringify(l)).join('\n');
    // Save, as the recording screen makes it: the file's own totals (recording-rules.ts recordingSave).
    const run = gpsSummary(parseRecording(text));
    assert.equal(saveRun(o.s, o.day.cardio!, { movingS: run.movingS, distanceM: run.distanceM }, 8, RUN, o.now - 1000), true);
    const saved = fields(entryOf(o.store, o.prog, o.week, o.d));
    assert.notDeepStrictEqual(saved, ['45.00', '4.66', '9:39/mi']);
    // The file gone: the entry cannot be told from a hand log, and is left alone.
    const gone = await readOnce({ store: twinStore(o.store), health: health([watch('w1', o.date, 2700, 7500)]), gps: gps(null), program: () => o.prog, now: () => o.now });
    assert.deepStrictEqual(gone!.records.map((x) => [x.to, x.why]), [['none', 'logged']]);
    // No recorder in the build: the same.
    const bare = await readOnce({ store: twinStore(o.store), health: health([watch('w1', o.date, 2700, 7500)]), gps: null, program: () => o.prog, now: () => o.now });
    assert.deepStrictEqual(bare!.records.map((x) => [x.to, x.why]), [['none', 'logged']]);
    // The file read: the entry is the phone's Save, and the watch's numbers go over it.
    const asked: string[] = [];
    const read = { read: (id: string, done: (t: string) => void): void => { asked.push(id); done(text); } };
    const r = await readOnce({ store: o.store, health: health([watch('w1', o.date, 2700, 7500)]), gps: read, program: () => o.prog, now: () => o.now });
    assert.deepStrictEqual(asked, [RUN]);
    assert.equal(r!.placed, 1);
    const e = entryOf(o.store, o.prog, o.week, o.d)!;
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['run_gps'], e['rpe']], ['45.00', '4.66', '9:39/mi', RUN, '8']);
  });

  test('a read asked for while one runs is run once more when it ends, and never two at once', async () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    let running = 0, most = 0, calls = 0;
    const gate: (() => void)[] = [];
    const slow: HealthBridge = {
      ...health([]),
      runs: () => new Promise((done) => { calls++; running++; most = Math.max(most, running); gate.push(() => { running--; done(calls === 1 ? [watch('w1', o.date, 2700, 7500)] : []); }); }),
    };
    const wrote: number[] = [];
    const read = watchReader({ store: o.store, health: slow, gps: null, program: () => o.prog, now: () => o.now }, (r) => wrote.push(r.placed));
    read(); read(); read();
    assert.equal(calls, 1, 'one read at a time');
    gate.shift()!();
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(calls, 2, 'and once more, for every ask made meanwhile');
    gate.shift()!();
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));
    assert.deepStrictEqual([calls, most, wrote], [2, 1, [1]]);
  });

  test('Your run is in. is said once, the first time the app is in front after a run was placed', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    assert.equal(tellOf(o.store), null, 'nothing placed, nothing said');
    importRuns(o.store, o.prog, [watch('w1', o.date, 2700, 7500)], {}, o.now);
    assert.equal(WATCH_TOAST, 'Your run is in.');
    assert.equal(tellOf(o.store), 'Your run is in.');
    assert.equal(tellOf(o.store), null);
    assert.equal(readWatch(o.store).runs[0]!.told, true);
    // A run not placed says nothing.
    importRuns(o.store, o.prog, [watch('w2', o.date, 2700, 7500, { indoor: true })], {}, o.now + 1000);
    assert.equal(tellOf(o.store), null);
  });

  test('the program a read places on is the active one: the one in hand, or a launch of its own', () => {
    const o = onDay(fixtures.HALF_MANNY, byTime);
    assert.equal(programFor(o.store, o.prog, o.now), o.prog, 'the one This Week holds');
    const own = programFor(o.store, null, o.now)!;
    assert.equal(own.id, o.prog.id);
    assert.deepStrictEqual(Object.keys(own.weeks).length, Object.keys(o.prog.weeks).length, 'launched with its grid');
    assert.equal(programFor(o.store, { id: 'another' }, o.now)!.id, o.prog.id, 'a program in hand that is not the active one is not used');
    o.store.remove('ia_active');
    assert.equal(programFor(o.store, o.prog, o.now), null);
  });
});

describe('what the import keeps is ids and numbers, in one key of its own (D292 item 4, D297)', () => {
  test('the only key the import adds is its own, and it holds no token', () => {
    const { store, prog, date, now } = onDay(fixtures.HALF_MANNY, byTime);
    const before = Object.keys(dump(store));
    importRuns(store, prog, [watch('w1', date, 2700, 7500)], {}, now);
    const added = Object.keys(dump(store)).filter((k) => !before.includes(k));
    // The day's first touch is snapshotted, as a typed log snapshots it; the watch's key was there from the connect.
    assert.deepStrictEqual(added.filter((k) => !k.startsWith('ia_hist_') && !k.startsWith('ia_logs_') && !k.startsWith('ia_comp_')), []);
    assert.ok(before.includes(WATCH_KEY));
    const kept = JSON.parse(store.get(WATCH_KEY)!) as Record<string, unknown>;
    assert.deepStrictEqual(Object.keys(kept).sort(), ['ids', 'last', 'runs', 'since', 'source']);
    assert.deepStrictEqual(Object.keys((kept['runs'] as Record<string, unknown>[])[0]!).sort(), ['at', 'date', 'ids', 'key', 'metres', 'prog', 'seconds', 'to', 'told', 'week', 'wrote']);
    assert.doesNotMatch(store.get(WATCH_KEY)!, /token|secret|password|bearer/i);
  });
});
