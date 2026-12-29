// The watch import in the Expo app, rule by rule (MIGRATION.md phase 4; D292 P-WATCHIMPORT with Amendments 1, 3 and
// 4, docs/decisions/watch-import.md): where a run goes on what a day holds, what the import keeps, what Health is
// asked, the Your watch block's words, and the wiring. Every expected value is typed by hand from the ruling.
// tests/integration/native-watch-import.test.ts walks the same rules on real programs, against the hand log.
//
// It reads the Expo app's sources and its config, never its packages: the HealthKit package is named in one file
// (watch-import/health.ts), which no test imports.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'vitest';
import { watchFields } from '@ia/core';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { HEALTH_READS, type HealthCalls, type RawWorkout, RUNNING, distanceOf, healthOver, runOf } from '../../frontends/native/src/watch-import/health-bridge.ts';
import { WATCH_TELL_MS, WATCH_WINDOW_DAYS, readFrom, tellWhenClear } from '../../frontends/native/src/watch-import/watch-read.ts';
import { type DayFacts, placeRun, restRunOf } from '../../frontends/native/src/watch-import/watch-rules.ts';
import {
  WATCH_KEEP, WATCH_KEY, type WatchRecord, type WatchState, connectWatch, fromWatch, importOf, markTold, readWatch, restRunIs, runFieldsAre, untold, writeWatch,
} from '../../frontends/native/src/watch-import/watch-store.ts';
import { FROM_WATCH, WATCH_COPY, WATCH_LISTED, WATCH_WHY, watchBlock, watchDay, watchHead, watchWhere } from '../../frontends/native/src/watch-import/your-watch-model.ts';

process.env['TZ'] = 'America/New_York';
const HERE = dirname(fileURLToPath(import.meta.url));
const NATIVE = join(HERE, '..', '..', 'frontends', 'native');
const src = (...p: string[]): string => readFileSync(join(NATIVE, 'src', ...p), 'utf8');
const require = createRequire(import.meta.url);

const rec = (over: Partial<WatchRecord> = {}): WatchRecord => ({ ids: ['a'], date: '2026-11-20', seconds: 2700, metres: 7500, prog: 'p1', week: 11, key: 'fri', to: 'card', wrote: { run_dist: '4.66', run_mins: '45.00', run_pace: '9:39/mi' }, at: 1, told: false, ...over });
const state = (over: Partial<WatchState> = {}): WatchState => ({ since: '2026-11-01', source: 'COROS', last: null, ids: [], runs: [], ...over });

describe('native watch import: where a run goes (D292 items 3 and 4, Amendment 4)', () => {
  const RECOVERY = { type: 'run', subtype: 'Recovery Run', dose: { k: 'time', mins: 45, tgt: 600, cap: 570 } };
  const facts = (over: Partial<DayFacts> = {}): DayFacts => ({ day: { cardio: RECOVERY }, entry: null, skipped: false, earlier: null, phone: null, ...over });
  const RUN = { seconds: 2700, metres: 7500 };
  const WATCHED = { run_dist: '2.61', run_mins: '25.00', run_pace: '9:35/mi' };

  test('a whole outing with nothing logged takes the hand log\'s fields', () => {
    assert.deepStrictEqual(placeRun(facts(), RUN), { to: 'card', seconds: 2700, metres: 7500, fields: { run_dist: '4.66', run_mins: '45.00', run_pace: '9:39/mi' }, over: 'none' });
    assert.deepStrictEqual(placeRun(facts({ entry: { rpe: '6', notes: 'legs heavy', run_dist: '', run_mins: '' } }), RUN).to, 'card', 'an entry holding no run field');
  });

  test('a run with no dose takes the miles and the pace', () => {
    const speed = { type: 'run', subtype: 'Speed Run — Intervals', detail: 'Intervals. See the session.' };
    assert.deepStrictEqual(placeRun(facts({ day: { cardio: speed } }), { seconds: 1500, metres: 4200 }), { to: 'card', seconds: 1500, metres: 4200, fields: { run_dist: '2.61', run_pace: '9:35' }, over: 'none' });
  });

  test('a date on no day, a lift only day, a ride, and a run swapped to another sport have no run card', () => {
    assert.deepStrictEqual(placeRun(facts({ day: null }), RUN), { to: 'none', why: 'noRun' });
    assert.deepStrictEqual(placeRun(facts({ day: {} }), RUN), { to: 'none', why: 'noRun' });
    assert.deepStrictEqual(placeRun(facts({ day: { cardio: null } }), RUN), { to: 'none', why: 'noRun' });
    assert.deepStrictEqual(placeRun(facts({ day: { cardio: { type: 'bike', subtype: 'Endurance Ride', dose: { k: 'time', mins: 45 } } } }), RUN), { to: 'none', why: 'noRun' });
    assert.deepStrictEqual(placeRun(facts({ day: { cardio: { type: 'swim', subtype: 'Swim' } } }), RUN), { to: 'none', why: 'noRun' });
    assert.deepStrictEqual(placeRun(facts({ entry: { swapFrom: 'run', swapTo: 'bike' } }), RUN), { to: 'none', why: 'noRun' });
    assert.equal(placeRun(facts({ entry: { swapFrom: '', swapTo: '' } }), RUN).to, 'card');
    assert.equal(placeRun(facts({ entry: { swapFrom: 'bike', swapTo: 'run' } }), RUN).to, 'card', 'an entry that names the run as its sport is on the run');
    assert.equal(placeRun(facts({ day: { cardio: { ...RECOVERY, type: 'Run' } } }), RUN).to, 'card', 'the sport is read whatever its case');
  });

  test('a skipped run is not written', () => {
    assert.deepStrictEqual(placeRun(facts({ skipped: true }), RUN), { to: 'none', why: 'skipped' });
  });

  test('a session whose dose is a block inside the run waits for its splits', () => {
    for (const cardio of [
      { type: 'run', subtype: 'Short Interval (SI)', dose: { k: 'reps_dist', reps: 6, m: 400, key: 'int' } },
      { type: 'run', subtype: 'Long Interval (LI)', dose: { k: 'time', mins: 15, key: 'chi' } },
      { type: 'run', subtype: 'Benchmark Run', dose: { k: 'time', mins: 12, key: 'bench' } },
      { type: 'run', subtype: 'Continuous High Intensity', detail: '15 min at tempo' },
    ]) assert.deepStrictEqual(placeRun(facts({ day: { cardio } }), RUN), { to: 'none', why: 'splits' }, cardio.subtype);
  });

  test('an older grid whose reps are only in the session\'s words is read as the hand log reads it', () => {
    // No dose on the session: the hand log parses "6 x 400 m" out of its detail and shows reps, so the totals do not fit.
    const older = { type: 'run', subtype: 'Track Session', detail: '6 x 400 m at 1:45, 90 s jog between' };
    assert.deepStrictEqual(placeRun(facts({ day: { cardio: older } }), RUN), { to: 'none', why: 'splits' });
    // And one whose words give a time takes the time form's fields.
    const timed = { type: 'run', subtype: 'Recovery Run', detail: '45 min easy at 10:00/mi' };
    assert.deepStrictEqual((placeRun(facts({ day: { cardio: timed } }), RUN) as { fields: unknown }).fields, { run_dist: '4.66', run_mins: '45.00', run_pace: '9:39/mi' });
  });

  test('the reasons are read in one order: no run card, then skipped, then the splits, then logged', () => {
    const interval = { type: 'run', subtype: 'Short Interval (SI)', dose: { k: 'reps_dist', reps: 6, m: 400 } };
    assert.equal((placeRun(facts({ day: { cardio: interval }, skipped: true, entry: { swapTo: 'bike', run_reps: '6' } }), RUN) as { why: string }).why, 'noRun');
    assert.equal((placeRun(facts({ day: { cardio: interval }, skipped: true, entry: { run_reps: '6' } }), RUN) as { why: string }).why, 'skipped');
    assert.equal((placeRun(facts({ day: { cardio: interval }, entry: { run_reps: '6' } }), RUN) as { why: string }).why, 'splits');
    assert.equal((placeRun(facts({ entry: { run_reps: '6' } }), RUN) as { why: string }).why, 'logged');
  });

  test('any run field the athlete logged is never overwritten', () => {
    for (const entry of [{ run_dist: '5.5' }, { run_mins: '40.00' }, { run_pace: '9:00' }, { run_reps: '6' }, { run_rep_time: '1:30' }, { run_dist: '0.00' }]) {
      assert.deepStrictEqual(placeRun(facts({ entry }), RUN), { to: 'none', why: 'logged' }, JSON.stringify(entry));
    }
  });

  test('the watch\'s own earlier import of the day is added to, while the entry is still what it wrote', () => {
    const earlier = rec({ ids: ['early'], seconds: 1500, metres: 4200, wrote: WATCHED });
    assert.deepStrictEqual(placeRun(facts({ entry: { ...WATCHED, rpe: '6' }, earlier }), RUN),
      { to: 'card', seconds: 4200, metres: 11700, fields: { run_dist: '7.27', run_mins: '70.00', run_pace: '9:38/mi' }, over: 'watch' });
    assert.deepStrictEqual(placeRun(facts({ entry: { ...WATCHED, run_dist: '2.70' }, earlier }), RUN), { to: 'none', why: 'logged' }, 'edited by hand since');
    assert.deepStrictEqual(placeRun(facts({ entry: { ...WATCHED, run_reps: '2' }, earlier }), RUN), { to: 'none', why: 'logged' }, 'a field the import never wrote');
    assert.deepStrictEqual(placeRun(facts({ entry: WATCHED, earlier: rec({ to: 'rest', wrote: { mins: 25, dist: 2.61 } }) }), RUN), { to: 'none', why: 'logged' }, 'an import of a rest day is not this card\'s');
    assert.deepStrictEqual(placeRun(facts({ entry: WATCHED, earlier: rec({ to: 'rest', wrote: WATCHED }) }), RUN), { to: 'none', why: 'logged' }, 'whatever it wrote');
    assert.deepStrictEqual(placeRun(facts({ entry: WATCHED, earlier: rec({ to: 'none', why: 'logged', wrote: WATCHED }) }), RUN), { to: 'none', why: 'logged' }, 'nor a run that was not placed');
    assert.equal(placeRun(facts({ entry: null, earlier }), RUN).to === 'card' && (placeRun(facts({ entry: null, earlier }), RUN) as { over: string }).over, 'none', 'cleared by the athlete: this run alone');
  });

  test('a phone recording as its Save left it is written over; one edited since, or with no file id, is not', () => {
    const SAVED = { run_mins: '46.10', run_dist: '4.70', run_pace: '9:49/mi' };
    const phone = { run_dist: '4.70', run_mins: '46.10', run_pace: '9:49/mi' };
    assert.deepStrictEqual(placeRun(facts({ entry: { ...SAVED, run_gps: 'run-1', rpe: '6' }, phone }), RUN),
      { to: 'card', seconds: 2700, metres: 7500, fields: { run_dist: '4.66', run_mins: '45.00', run_pace: '9:39/mi' }, over: 'phone' });
    assert.deepStrictEqual(placeRun(facts({ entry: { ...SAVED, run_gps: 'run-1', run_dist: '4.80' }, phone }), RUN), { to: 'none', why: 'logged' });
    assert.deepStrictEqual(placeRun(facts({ entry: { ...SAVED }, phone }), RUN), { to: 'none', why: 'logged' }, 'no file id: typed');
    assert.deepStrictEqual(placeRun(facts({ entry: { ...SAVED, run_gps: 'run-1' }, phone: null }), RUN), { to: 'none', why: 'logged' }, 'the file was not read');
    // The watch's own earlier import wins the reading: an entry that is both is added to, not replaced.
    const both = placeRun(facts({ entry: { ...SAVED, run_gps: 'run-1' }, phone, earlier: rec({ seconds: 2766, metres: 7563.9, wrote: SAVED }) }), RUN);
    assert.equal(both.to === 'card' && both.over, 'watch');
  });

  test('a run of no seconds or no distance is on no card', () => {
    assert.deepStrictEqual(placeRun(facts(), { seconds: 0, metres: 7500 }), { to: 'none', why: 'noRun' });
    assert.deepStrictEqual(placeRun(facts(), { seconds: 2700, metres: 0 }), { to: 'none', why: 'noRun' });
  });

  test('a rest day takes its own record, keeps one it holds, and adds to the watch\'s own', () => {
    const rest = { day: { rest: true, cardio: RECOVERY } };
    assert.deepStrictEqual(placeRun(facts(rest), RUN), { to: 'rest', seconds: 2700, metres: 7500, rec: { mins: 45, dist: 4.66 }, over: 'none' });
    assert.deepStrictEqual(placeRun(facts({ ...rest, skipped: true, entry: { run_dist: '5.5', restLog: { walk: { mins: 30 } } } }), RUN).to, 'rest', 'a rest day reads its record and nothing else');
    assert.deepStrictEqual(placeRun(facts({ ...rest, entry: { restLog: { run: { mins: 20, dist: 2 } } } }), RUN), { to: 'none', why: 'logged' });
    assert.deepStrictEqual(placeRun(facts({ ...rest, entry: { restLog: { run: { mins: 20 } } } }), RUN), { to: 'none', why: 'logged' }, 'a time alone is a record');
    assert.deepStrictEqual(placeRun(facts({ ...rest, entry: { restLog: { run: { dist: 2 } } } }), RUN), { to: 'none', why: 'logged' }, 'a distance alone is a record');
    assert.equal(placeRun(facts({ ...rest, entry: { restLog: { run: { mins: 0, dist: 0 } } } }), RUN).to, 'rest', 'a record rolled to zero is none');
    const earlier = rec({ to: 'rest', seconds: 1500, metres: 4200, wrote: { mins: 25, dist: 2.61 } });
    assert.deepStrictEqual(placeRun(facts({ ...rest, entry: { restLog: { run: { mins: 25, dist: 2.61, rpe: 4 } } }, earlier }), RUN),
      { to: 'rest', seconds: 4200, metres: 11700, rec: { mins: 70, dist: 7.27 }, over: 'watch' });
    assert.deepStrictEqual(placeRun(facts({ ...rest, entry: { restLog: { run: { mins: 30, dist: 2.61 } } }, earlier }), RUN), { to: 'none', why: 'logged' }, 'edited by hand since');
    assert.deepStrictEqual(placeRun(facts({ ...rest, entry: { restLog: { run: { mins: 25, dist: 2.61 } } }, earlier: rec({ wrote: { mins: 25, dist: 2.61 } }) }), RUN), { to: 'none', why: 'logged' }, 'an import of a card is not this day\'s');
    assert.deepStrictEqual(placeRun(facts({ ...rest, entry: { restLog: { run: { mins: 25, dist: 2.61 } } }, earlier: rec({ to: 'none', why: 'logged', wrote: { mins: 25, dist: 2.61 } }) }), RUN), { to: 'none', why: 'logged' }, 'nor a run that was not placed');
    assert.deepStrictEqual(placeRun(facts(rest), { seconds: 0, metres: 7500 }), { to: 'none', why: 'noRun' });
  });

  test('a rest day\'s run record is one that holds a time or a distance', () => {
    assert.deepStrictEqual(restRunOf({ restLog: { run: { mins: 20 } } }), { mins: 20 });
    assert.equal(restRunOf({ restLog: { walk: { mins: 20 } } }), null);
    assert.equal(restRunOf({ restLog: { run: {} } }), null);
    assert.equal(restRunOf({ restLog: 'x' } as never), null);
    assert.equal(restRunOf({}), null);
    assert.equal(restRunOf(null), null);
  });
});

describe('native watch import: what is kept, in one key of its own (D292 item 4)', () => {
  test('the key is ia_watch, so this app\'s backup carries it', () => {
    assert.equal(WATCH_KEY, 'ia_watch');
  });

  test('a store with no key, or one that is not this app\'s, reads as never connected', () => {
    const fresh = { since: null, source: 'COROS', last: null, ids: [], runs: [] };
    const store = memoryStore();
    assert.deepStrictEqual(readWatch(store), fresh);
    for (const raw of ['', 'not json', 'null', '7', '"x"', '[]', '{}']) {
      store.set(WATCH_KEY, raw);
      assert.deepStrictEqual(readWatch(store), fresh, raw);
    }
    store.set(WATCH_KEY, JSON.stringify({ since: 7, source: '', last: '', ids: ['a', 3, null, 'b'], runs: [rec(), { ids: 'a' }, null, { ...rec(), to: 'elsewhere' }, { ...rec(), told: undefined }] }));
    assert.deepStrictEqual(readWatch(store), { since: null, source: 'COROS', last: null, ids: ['a', 'b'], runs: [rec(), rec()] });
  });

  test('what is written is read back, and the lists are cut to the newest', () => {
    const store = memoryStore();
    const s = state({ last: '2026-11-20', ids: ['a'], runs: [rec()] });
    writeWatch(store, s);
    assert.deepStrictEqual(readWatch(store), s);
    // A watch app that is not the one read by default is kept as it is.
    const garmin = state({ source: 'Garmin Connect', last: '2026-11-21' });
    writeWatch(store, garmin);
    assert.deepStrictEqual(readWatch(store), garmin);
    assert.deepStrictEqual(WATCH_KEEP, { runs: 30, ids: 400 });
    const many = state({ ids: Array.from({ length: 405 }, (_, i) => 'id' + i), runs: Array.from({ length: 33 }, (_, i) => rec({ ids: ['r' + i] })) });
    writeWatch(store, many);
    const back = readWatch(store);
    assert.deepStrictEqual([back.ids.length, back.ids[0], back.ids[399]], [400, 'id5', 'id404'], 'the newest ids, which are last');
    assert.deepStrictEqual([back.runs.length, back.runs[0]!.ids, back.runs[29]!.ids], [30, ['r0'], ['r29']], 'the newest imports, which are first');
  });

  test('connecting keeps the day once', () => {
    const store = memoryStore();
    assert.equal(connectWatch(store, '2026-11-20').since, '2026-11-20');
    const was = store.get(WATCH_KEY);
    assert.equal(connectWatch(store, '2026-11-25').since, '2026-11-20');
    assert.equal(store.get(WATCH_KEY), was);
  });

  test('the import of a day is the newest that placed a run there, on that program', () => {
    const s = state({ runs: [rec({ ids: ['none'], to: 'none', why: 'logged' }), rec({ ids: ['new'] }), rec({ ids: ['old'] }), rec({ ids: ['rest'], to: 'rest' })] });
    assert.deepStrictEqual(importOf(s, 'p1', 11, 'fri', 'card')!.ids, ['new']);
    assert.deepStrictEqual(importOf(s, 'p1', 11, 'fri', 'rest')!.ids, ['rest']);
    assert.equal(importOf(s, 'p2', 11, 'fri', 'card'), null);
    assert.equal(importOf(s, 'p1', 10, 'fri', 'card'), null);
    assert.equal(importOf(s, 'p1', 11, 'sat', 'card'), null);
  });

  test('an entry\'s run fields are an import\'s when every one is equal, a field not written being empty', () => {
    const wrote = { run_dist: '4.66', run_mins: '45.00', run_pace: '9:39/mi' };
    assert.equal(runFieldsAre({ ...wrote, run_reps: '', run_rep_time: '', rpe: '6', notes: 'x' }, wrote), true);
    assert.equal(runFieldsAre({ ...wrote }, wrote), true, 'a field the entry does not carry is empty');
    for (const f of ['run_dist', 'run_mins', 'run_pace', 'run_reps', 'run_rep_time']) assert.equal(runFieldsAre({ ...wrote, [f]: '9' }, wrote), false, f);
    assert.equal(runFieldsAre({ run_dist: '2.61', run_pace: '9:35', run_mins: '' }, { run_dist: '2.61', run_pace: '9:35' }), true);
    assert.equal(runFieldsAre({ run_dist: '2.61', run_pace: '9:35', run_mins: '25.00' }, { run_dist: '2.61', run_pace: '9:35' }), false);
    assert.equal(runFieldsAre(null, wrote), false);
    assert.equal(runFieldsAre({ ...wrote }, null), false);
  });

  test('a rest day\'s record is an import\'s by its minutes and its miles; the effort is the athlete\'s', () => {
    assert.equal(restRunIs({ mins: 45, dist: 4.66 }, { mins: 45, dist: 4.66 }), true);
    assert.equal(restRunIs({ mins: 45, dist: 4.66, rpe: 4 }, { mins: 45, dist: 4.66 }), true);
    assert.equal(restRunIs({ mins: '45', dist: '4.66' }, { mins: 45, dist: 4.66 }), true, 'numbers, however stored');
    assert.equal(restRunIs({ mins: 46, dist: 4.66 }, { mins: 45, dist: 4.66 }), false);
    assert.equal(restRunIs({ mins: 45, dist: 4.7 }, { mins: 45, dist: 4.66 }), false);
    assert.equal(restRunIs({ mins: 45 }, { mins: 45, dist: 4.66 }), false);
    assert.equal(restRunIs(null, { mins: 45, dist: 4.66 }), false);
    assert.equal(restRunIs({ mins: 45, dist: 4.66 }, undefined), false);
  });

  test('From your watch shows while the entry is still what the import wrote, and goes on an edit', () => {
    const s = state({ runs: [rec()] });
    const e = { run_dist: '4.66', run_mins: '45.00', run_pace: '9:39/mi', rpe: '' };
    assert.equal(fromWatch(s, 'p1', 11, 'fri', e), true);
    assert.equal(fromWatch(s, 'p1', 11, 'fri', { ...e, rpe: '7', notes: 'good', run_gps: 'run-1' }), true, 'an effort, a note or a file is not an edit of the run');
    assert.equal(fromWatch(s, 'p1', 11, 'fri', { ...e, run_dist: '4.70' }), false);
    assert.equal(fromWatch(s, 'p1', 11, 'fri', undefined), false);
    assert.equal(fromWatch(s, 'p1', 11, 'thu', e), false);
    assert.equal(fromWatch(state({ runs: [rec({ to: 'none', why: 'logged' })] }), 'p1', 11, 'fri', e), false);
    assert.equal(fromWatch(state({ runs: [rec({ to: 'rest', wrote: { mins: 45, dist: 4.66 } })] }), 'p1', 11, 'fri', e), false);
  });

  test('a placed import waits to be told of, once', () => {
    const store = memoryStore();
    writeWatch(store, state({ runs: [rec({ ids: ['a'] }), rec({ ids: ['b'], to: 'rest', wrote: { mins: 45, dist: 4.66 } }), rec({ ids: ['c'], to: 'none', why: 'indoor', told: false }), rec({ ids: ['d'], told: true })] }));
    assert.deepStrictEqual(untold(readWatch(store)).map((r) => r.ids[0]), ['a', 'b']);
    assert.equal(markTold(store), 2);
    assert.deepStrictEqual(untold(readWatch(store)), []);
    const was = store.get(WATCH_KEY);
    assert.equal(markTold(store), 0);
    assert.equal(store.get(WATCH_KEY), was, 'nothing waiting, nothing written');
  });
});

describe('native watch import: how far back a read asks (D292 item 2, Amendment 1; thirty days, the read built)', () => {
  const at = (d: Date): number[] => [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()];
  const now = (y: number, m: number, d: number, hh = 9): number => new Date(y, m - 1, d, hh, 30).getTime();

  test('a read asks thirty days back, from the phone\'s midnight', () => {
    assert.equal(WATCH_WINDOW_DAYS, 30);
    // 2026-12-25 less thirty days is 2026-11-25.
    assert.deepStrictEqual(at(readFrom('2026-09-01', now(2026, 12, 25))), [2026, 11, 25, 0, 0]);
    assert.deepStrictEqual(at(readFrom('2026-09-01', now(2026, 12, 25, 23))), [2026, 11, 25, 0, 0], 'whatever the hour');
    // Across February and the clocks going forward: 2027-03-20 less thirty days is 2027-02-18.
    assert.deepStrictEqual(at(readFrom('2026-09-01', now(2027, 3, 20))), [2027, 2, 18, 0, 0]);
  });

  test('never before the day connected', () => {
    assert.deepStrictEqual(at(readFrom('2026-11-20', now(2026, 11, 20))), [2026, 11, 20, 0, 0]);
    assert.deepStrictEqual(at(readFrom('2026-11-20', now(2026, 11, 25))), [2026, 11, 20, 0, 0]);
    assert.deepStrictEqual(at(readFrom('2026-11-20', now(2026, 12, 20))), [2026, 11, 20, 0, 0], 'thirty days on, the two are the same day');
    assert.deepStrictEqual(at(readFrom('2026-11-20', now(2026, 12, 21))), [2026, 11, 21, 0, 0], 'a day later the window has moved on');
  });
});

describe('native watch import: the athlete is told once the screen is clear', () => {
  /** A store holding one placed run nobody has been told of, and a scheduler that runs nothing until asked. */
  function waiting(told = false) {
    const store = memoryStore();
    writeWatch(store, state({ runs: [rec({ told })] }));
    const said: string[] = [], waits: number[] = [];
    let next: (() => void) | null = null;
    const on = { front: true, covered: false };
    const deps = { store, front: () => on.front, covered: () => on.covered, say: (t: string) => { said.push(t); }, later: (run: () => void, ms: number) => { waits.push(ms); next = run; } };
    const tick = (): void => { const run = next; next = null; if (run) run(); };
    return { store, said, waits, on, deps, tick, pending: () => next !== null };
  }

  test('it looks 900 ms on, and says it when nothing stands over the screen', () => {
    const w = waiting();
    assert.equal(WATCH_TELL_MS, 900);
    tellWhenClear(w.deps);
    assert.deepStrictEqual([w.said, w.waits], [[], [900]], 'nothing is said before the look');
    w.tick();
    assert.deepStrictEqual(w.said, ['Your run is in.']);
    assert.equal(untold(readWatch(w.store)).length, 0);
    assert.equal(w.pending(), false);
  });

  test('a pop-up or a toast is waited out, a look every 900 ms', () => {
    const w = waiting();
    w.on.covered = true;
    tellWhenClear(w.deps);
    w.tick();
    w.tick();
    assert.deepStrictEqual([w.said, w.waits], [[], [900, 900, 900]]);
    assert.equal(untold(readWatch(w.store)).length, 1, 'still waiting to be told');
    w.on.covered = false;
    w.tick();
    assert.deepStrictEqual(w.said, ['Your run is in.']);
    assert.equal(w.pending(), false);
  });

  test('with the app not in front nothing is said and nothing waits: the next return to the front asks again', () => {
    const w = waiting();
    w.on.front = false;
    tellWhenClear(w.deps);
    w.tick();
    assert.deepStrictEqual([w.said, w.pending()], [[], false]);
    assert.equal(untold(readWatch(w.store)).length, 1);
    w.on.front = true;
    tellWhenClear(w.deps);
    w.tick();
    assert.deepStrictEqual(w.said, ['Your run is in.']);
  });

  test('with no placed run untold nothing is waited for', () => {
    const w = waiting(true);
    tellWhenClear(w.deps);
    assert.deepStrictEqual([w.waits, w.pending()], [[], false]);
  });
});

describe('native watch import: what Health is asked (D292 Amendment 1; read only, Amendment 3)', () => {
  interface Asked { auth: unknown[]; status: unknown[]; workouts: unknown[]; amounts: unknown[]; background: unknown[]; subs: string[]; removed: number }
  function calls(over: Partial<HealthCalls> = {}, found: RawWorkout[] = []): { c: HealthCalls; asked: Asked } {
    const asked: Asked = { auth: [], status: [], workouts: [], amounts: [], background: [], subs: [], removed: 0 };
    const c: HealthCalls = {
      isHealthDataAvailable: () => true,
      getRequestStatusForAuthorization: async (t) => { asked.status.push(t); return 2; },
      requestAuthorization: async (t) => { asked.auth.push(t); return true; },
      queryWorkoutSamples: async (o) => { asked.workouts.push(o); return found; },
      queryQuantitySamples: async (type, o) => { asked.amounts.push([type, o]); return []; },
      configureBackgroundTypes: async (types, f) => { asked.background.push([types, f]); return true; },
      subscribeToChanges: (type) => { asked.subs.push(type); return { remove: () => { asked.removed++; } }; },
      ...over,
    };
    return { c, asked };
  }
  const START = new Date(2026, 10, 20, 7, 30), END = new Date(2026, 10, 20, 8, 15);
  const workout = (over: Partial<RawWorkout> = {}): RawWorkout => ({
    uuid: 'W-1', startDate: START, endDate: END, duration: { unit: 's', quantity: 2700 },
    totalDistance: { unit: 'meters', quantity: 7500 }, metadata: {}, sourceRevision: { source: { name: 'COROS' } }, ...over,
  });

  test('the app asks to read three types and to write none', async () => {
    assert.deepStrictEqual([...HEALTH_READS], ['HKWorkoutTypeIdentifier', 'HKQuantityTypeIdentifierDistanceWalkingRunning', 'HKWorkoutRouteTypeIdentifier']);
    const { c, asked } = calls();
    assert.equal(await healthOver(c)!.allow(), true);
    assert.deepStrictEqual(asked.auth, [{ toRead: HEALTH_READS }]);
    assert.equal('toShare' in (asked.auth[0] as object), false, 'nothing is written to Health');
  });

  test('a device with no Health has no import', () => {
    assert.equal(healthOver(calls({ isHealthDataAvailable: () => false }).c), null);
    assert.equal(healthOver(calls({ isHealthDataAvailable: () => { throw new Error('no module'); } }).c), null);
  });

  test('asked is iOS saying its sheet has been shown, and a failure is not', async () => {
    assert.equal(await healthOver(calls().c)!.asked(), true);
    assert.equal(await healthOver(calls({ getRequestStatusForAuthorization: async () => 1 }).c)!.asked(), false);
    assert.equal(await healthOver(calls({ getRequestStatusForAuthorization: async () => 0 }).c)!.asked(), false);
    assert.equal(await healthOver(calls({ getRequestStatusForAuthorization: async () => { throw new Error('x'); } }).c)!.asked(), false);
    assert.equal(await healthOver(calls({ requestAuthorization: async () => { throw new Error('x'); } }).c)!.allow(), false);
  });

  test('a read asks for running workouts between two instants, all of them, oldest first', async () => {
    assert.equal(RUNNING, 37);
    const from = new Date(2026, 10, 19), to = new Date(2026, 10, 20, 20);
    const later = workout({ uuid: 'W-2', startDate: new Date(2026, 10, 20, 17), endDate: new Date(2026, 10, 20, 17, 30) });
    const before = workout({ uuid: 'W-0', startDate: new Date(2026, 10, 18, 23, 50), endDate: new Date(2026, 10, 19, 0, 20) });
    const { c, asked } = calls({}, [later, workout(), before]);
    const runs = await healthOver(c)!.runs(from, to);
    assert.deepStrictEqual(asked.workouts, [{ filter: { workoutActivityType: 37, date: { startDate: from, endDate: to } }, limit: 0, ascending: true }]);
    assert.deepStrictEqual(runs!.map((r) => r.id), ['W-1', 'W-2'], 'by its start, and never one that started before the window');
    assert.deepStrictEqual(runs![0], { id: 'W-1', source: 'COROS', startMs: START.getTime(), seconds: 2700, metres: 7500, indoor: false });
    assert.equal(await healthOver(calls({ queryWorkoutSamples: async () => { throw new Error('locked'); } }).c)!.runs(from, to), null, 'Health not answering is not the same as no runs');
    assert.deepStrictEqual(await healthOver(calls().c)!.runs(from, to), []);
  });

  test('a workout as the import reads it: its id, its app, its start, its duration and Health\'s indoor mark', async () => {
    const { c } = calls();
    assert.equal((await runOf(c, workout({ metadata: { HKIndoorWorkout: true } }))).indoor, true);
    assert.equal((await runOf(c, workout({ metadata: { HKIndoorWorkout: false } }))).indoor, false);
    assert.equal((await runOf(c, workout({ metadata: null }))).indoor, false);
    assert.equal((await runOf(c, workout({ sourceRevision: { source: { name: 'Strava' } } }))).source, 'Strava');
    assert.equal((await runOf(c, workout({ sourceRevision: null }))).source, '');
    assert.equal((await runOf(c, workout({ duration: { unit: 's', quantity: 0 } }))).seconds, 0);
  });

  test('a workout carries the app\'s bundle id and the device\'s model id where Health hands them over, and neither key where it does not', async () => {
    const { c } = calls();
    const watch = await runOf(c, workout({ sourceRevision: { source: { name: 'Sam’s Apple Watch', bundleIdentifier: 'com.apple.health.81AC' }, productType: 'Watch7,3' } }));
    assert.equal(watch.app, 'com.apple.health.81AC');
    assert.equal(watch.device, 'Watch7,3');
    assert.equal(watch.source, 'Sam’s Apple Watch');
    const coros = await runOf(c, workout({}));
    assert.equal('app' in coros, false);
    assert.equal('device' in coros, false);
    assert.equal('device' in (await runOf(c, workout({ sourceRevision: { source: { name: 'Connect' }, productType: null } }))), false);
  });

  test('the distance is the workout\'s own; with none, its statistic; with none, its app\'s distance entries inside its window', async () => {
    const entries = [
      { quantity: 3000, sourceRevision: { source: { name: 'COROS' } } },
      { quantity: 4500, sourceRevision: { source: { name: 'COROS' } } },
      { quantity: 900, sourceRevision: { source: { name: 'iPhone' } } },
    ];
    const { c, asked } = calls({ queryQuantitySamples: async (type, o) => { asked.amounts.push([type, o]); return entries; } });
    const statAsks: unknown[][] = [];
    const stat = async (type: string, unit?: string): Promise<{ sumQuantity: { quantity: number } }> => { statAsks.push([type, unit]); return { sumQuantity: { quantity: 7400 } }; };
    assert.equal(await distanceOf(c, workout({ getStatistic: stat })), 7500, 'its own');
    assert.equal(asked.amounts.length, 0, 'and nothing more is asked');
    assert.equal(await distanceOf(c, workout({ totalDistance: null, getStatistic: stat })), 7400, 'its statistic');
    assert.equal(await distanceOf(c, workout({ totalDistance: { quantity: 0 }, getStatistic: stat })), 7400);
    assert.equal(asked.amounts.length, 0);
    assert.deepStrictEqual(statAsks, [['HKQuantityTypeIdentifierDistanceWalkingRunning', 'm'], ['HKQuantityTypeIdentifierDistanceWalkingRunning', 'm']], 'asked in metres, and only where the workout has no distance of its own');
    // Amendment 1's expected value: no distance of its own, two entries of its app inside its window, 3,000 m and 4,500 m.
    const none = workout({ totalDistance: null, getStatistic: async () => null });
    const metres = await distanceOf(c, none);
    assert.equal(metres, 7500);
    assert.equal(watchFields(2700, metres, { k: 'time' })!.run_dist, '4.66');
    assert.deepStrictEqual(asked.amounts, [['HKQuantityTypeIdentifierDistanceWalkingRunning', { filter: { date: { startDate: START, endDate: END, strictStartDate: true, strictEndDate: true } }, unit: 'm', limit: 0 }]]);
    assert.equal(await distanceOf(c, workout({ totalDistance: null, getStatistic: async () => { throw new Error('x'); } })), 7500, 'a statistic that fails falls to the entries');
    assert.equal(await distanceOf(c, workout({ totalDistance: null })), 7500, 'a workout with no statistic to ask');
    assert.equal(await distanceOf(c, workout({ totalDistance: null, getStatistic: async () => ({ sumQuantity: { quantity: -5 } }) })), 7500, 'a statistic of nothing falls to the entries');
    assert.equal(await distanceOf(calls({ queryQuantitySamples: async () => { throw new Error('x'); } }).c, none), 0, 'Health holds none');
    assert.equal(await distanceOf(calls().c, none), 0);
  });

  test('Health wakes the app for a new workout, at once, and the listener can be let go', () => {
    const { c, asked } = calls();
    const stop = healthOver(c)!.watch(() => {});
    assert.deepStrictEqual(asked.background, [[['HKWorkoutTypeIdentifier'], 1]]);
    assert.deepStrictEqual(asked.subs, ['HKWorkoutTypeIdentifier']);
    stop();
    assert.equal(asked.removed, 1);
    // A build that cannot listen still reads as it opens.
    const dead = healthOver(calls({ subscribeToChanges: () => { throw new Error('x'); }, configureBackgroundTypes: async () => { throw new Error('x'); } }).c)!;
    assert.doesNotThrow(() => dead.watch(() => {})());
  });
});

describe('native watch import: the Your watch block and the run card\'s line (D292 item 5, Amendment 3)', () => {
  test('the words', () => {
    // The line that carries a count is a function, read beside it; JSON leaves it out.
    assert.deepStrictEqual(JSON.parse(JSON.stringify(WATCH_COPY)), {
      label: 'Your watch',
      off: 'Not set up. Runs from your watch can fill your run cards by themselves.',
      setUp: 'Set it up',
      open: 'Open',
      via: ' through Apple Health.',
      waiting: ' Waiting for your first run.',
      refused: 'Health did not open. Try again.',
      card: 'On your run card.',
      rest: 'On your rest day.',
      none: 'Not placed.',
      // D354: the COROS row.
      coros: 'Sign in to COROS',
      corosIn: 'Signed in to COROS.',
      corosOut: 'Sign out',
      corosFailed: 'COROS did not sign you in. Try again.',
    });
    assert.deepStrictEqual(WATCH_WHY, {
      logged: 'You logged this run already.',
      splits: 'This session needs its splits.',
      noRun: 'No run on this day.',
      skipped: 'You skipped this run.',
      indoor: 'Indoor runs are logged by hand.',
    });
    assert.equal(FROM_WATCH, 'From your watch');
    assert.equal(WATCH_COPY.found(6), ' 6 runs found. Checked just now.');
  });

  test('no line the athlete reads holds a dash between words', () => {
    const lines = Object.values(WATCH_COPY).map((v) => (typeof v === 'function' ? v(6) : v));
    assert.equal(lines.length, 15);
    for (const line of [...lines, ...Object.values(WATCH_WHY), FROM_WATCH]) assert.doesNotMatch(line, / [-–—] |—|–/, line);
  });

  test('a run in one line: its day, its miles and its time', () => {
    // 2026-11-20 is a Friday (D292: a program started 2026-09-09 has it on week 11, Friday).
    assert.equal(watchDay('2026-11-20'), 'Fri, Nov 20');
    assert.equal(watchDay('2027-01-03'), 'Sun, Jan 3');
    assert.equal(watchDay('soon'), 'soon');
    assert.equal(watchHead({ date: '2026-11-20', seconds: 2700, metres: 7500 }), 'Fri, Nov 20 · 4.66 mi · 45:00');
    // 3,725 s is 1:02:05; 10,000 m is 6.21 mi. 8,046.72 m is 5 mi, written without its zeros.
    assert.equal(watchHead({ date: '2026-11-21', seconds: 3725, metres: 10000 }), 'Sat, Nov 21 · 6.21 mi · 1:02:05');
    assert.equal(watchHead({ date: '2026-11-21', seconds: 2400, metres: 8046.72 }), 'Sat, Nov 21 · 5 mi · 40:00');
  });

  test('where a run went', () => {
    assert.equal(watchWhere({ to: 'card' }), 'On your run card.');
    assert.equal(watchWhere({ to: 'rest' }), 'On your rest day.');
    assert.equal(watchWhere({ to: 'none', why: 'logged' }), 'Not placed. You logged this run already.');
    assert.equal(watchWhere({ to: 'none', why: 'splits' }), 'Not placed. This session needs its splits.');
    assert.equal(watchWhere({ to: 'none', why: 'noRun' }), 'Not placed. No run on this day.');
    assert.equal(watchWhere({ to: 'none', why: 'skipped' }), 'Not placed. You skipped this run.');
    assert.equal(watchWhere({ to: 'none', why: 'indoor' }), 'Not placed. Indoor runs are logged by hand.');
    assert.equal(watchWhere({ to: 'none' }), 'Not placed. No run on this day.');
  });

  test('the block: Set it up until the watch is set up, then Open, the app read and the last five runs', () => {
    assert.deepStrictEqual(watchBlock(state({ since: null })), { note: 'Not set up. Runs from your watch can fill your run cards by themselves.', button: 'Set it up', runs: [] });
    assert.deepStrictEqual(watchBlock(state({ since: null, runs: [rec()] })).runs, [], 'nothing is listed before the athlete connects');
    assert.deepStrictEqual(watchBlock(state()), { note: 'COROS through Apple Health. Waiting for your first run.', button: 'Open', runs: [] });
    assert.deepStrictEqual(watchBlock(state(), true, null), watchBlock(state()));
    // A backup loaded on a new phone: the store says connected, and iOS has never shown its sheet to this app.
    assert.deepStrictEqual(watchBlock(state({ runs: [rec()] }), false), { note: 'Not set up. Runs from your watch can fill your run cards by themselves.', button: 'Set it up', runs: [] });
    assert.equal(WATCH_LISTED, 5);
    const seven = Array.from({ length: 7 }, (_, i) => rec({ ids: ['r' + i, 's' + i], date: '2026-11-2' + i }));
    const b = watchBlock(state({ source: 'Garmin Connect', runs: [rec({ ids: ['x'], to: 'none', why: 'indoor' }), ...seven] }));
    assert.equal(b.note, 'Garmin Connect through Apple Health.');
    assert.equal(b.button, 'Open');
    assert.deepStrictEqual(b.runs.map((r) => r.id), ['x', 'r0+s0', 'r1+s1', 'r2+s2', 'r3+s3']);
    assert.deepStrictEqual(b.runs[0], { id: 'x', head: 'Fri, Nov 20 · 4.66 mi · 45:00', where: 'Not placed. Indoor runs are logged by hand.' });
    assert.deepStrictEqual(b.runs[1], { id: 'r0+s0', head: 'Fri, Nov 20 · 4.66 mi · 45:00', where: 'On your run card.' });
  });
});

describe('native watch import: the package, the read string and the two entitlements (D292 Amendment 1)', () => {
  const pkg = JSON.parse(readFileSync(join(NATIVE, 'package.json'), 'utf8')) as { dependencies: Record<string, string> };
  const config = (require(join(NATIVE, 'app.config.js')) as () => { plugins: unknown[]; ios: { infoPlist: Record<string, unknown>; entitlements?: unknown } })();

  // @kingstinct/react-native-healthkit 16.2.0 asks for react-native-nitro-modules 0.35 or later; 0.37.2 was the
  // newest on the registry when the import was built (2026-12-04).
  test('the HealthKit package and the modules it runs on are pinned exactly', () => {
    assert.equal(pkg.dependencies['@kingstinct/react-native-healthkit'], '16.2.0');
    assert.equal(pkg.dependencies['react-native-nitro-modules'], '0.37.2');
  });

  // App Store Connect refused the first upload (pipeline run 47442018885): a build that links HealthKit must carry
  // a write string too, whether or not it writes. The app still asks to share no type (the bridge's test above).
  test('its plugin is handed the read string, a write string that says nothing is written, and background delivery', () => {
    assert.deepStrictEqual(config.plugins[1], ['@kingstinct/react-native-healthkit', {
      NSHealthShareUsageDescription: 'The Asylum reads the runs your watch saves to Health, so they fill your run cards. It stays on this phone.',
      NSHealthUpdateUsageDescription: 'The Asylum does not write to Health. It only reads the runs your watch saves.',
      background: true,
    }]);
    assert.equal(config.plugins.length, 2);
    // The config sets no HealthKit line itself: the plugin writes the read string and the two entitlements at prebuild.
    assert.equal(config.ios.entitlements, undefined);
    assert.equal(Object.keys(config.ios.infoPlist).some((k) => /Health/.test(k)), false);
    assert.doesNotMatch(readFileSync(join(NATIVE, 'app.config.js'), 'utf8'), /NSHealthUpdateUsageDescription: (false|undefined|'')/);
  });

  test('the package is named in one file of the app, which finds it once and stands in for a build without it', () => {
    const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
    const naming = walk(join(NATIVE, 'src')).filter((f) => /from '@kingstinct|require\('@kingstinct/.test(readFileSync(f, 'utf8'))).map((f) => f.slice(join(NATIVE, 'src').length + 1));
    assert.deepStrictEqual(naming, ['watch-import/health.ts']);
    const health = src('watch-import', 'health.ts');
    assert.match(health, /try \{[\s\S]*require\('@kingstinct\/react-native-healthkit'\)[\s\S]*\} catch \{\s*return null;\s*\}/);
    assert.match(health, /export const HEALTH: HealthBridge \| null = find\(\);/);
    assert.match(health, /return kit && typeof kit\.isHealthDataAvailable === 'function' \? healthOver\(kit\) : null;/);
  });

  // Health refuses an app that carries no HealthKit entitlement, and an unsigned build carries none (seen on the
  // simulator: "Missing com.apple.developer.healthkit entitlement"). So the build a developer runs is signed to run
  // locally, with no certificate and no profile, and CI's compile proof stays unsigned.
  test('the simulator build a developer runs is signed to run locally, and CI\'s stays unsigned', () => {
    const ios = readFileSync(join(NATIVE, 'scripts', 'ios.mjs'), 'utf8');
    assert.match(ios, /\.\.\.\(LOCAL \? \['CODE_SIGN_IDENTITY=-', 'CODE_SIGNING_REQUIRED=NO'\] : \['CODE_SIGNING_ALLOWED=NO'\]\), 'build',/);
    assert.match(ios, /const LOCAL = cmd === 'sim';/);
  });
});

describe('native watch import: the wiring (D292 items 2 and 5, Amendment 4)', () => {
  const app = src('App.tsx');

  test('Health is read as the shell is built, on each return to the front and on Health\'s wake, once connected', () => {
    assert.match(app, /const \[watchOn, setWatchOn\] = useState\(\(\) => !!readWatch\(phoneStore\)\.since\);/);
    assert.match(app, /useEffect\(\(\) => \{\s*if \(!HEALTH \|\| !readHealth \|\| !watchOn \|\| healthAsked !== true\) return;\s*readHealth\(\);\s*tellWatch\(\);\s*const stop = HEALTH\.watch\(readHealth\);\s*const front = AppState\.addEventListener\('change', \(s\) => \{ if \(s === 'active'\) \{ readHealth\(\); tellWatch\(\); \} \}\);\s*return \(\) => \{ front\.remove\(\); stop\(\); \};\s*\}, \[readHealth, tellWatch, watchOn, healthAsked\]\);/);
    assert.match(app, /watchReader\(\s*\{ store: phoneStore, health: HEALTH, gps: GPS, program: \(\) => programFor\(phoneStore, hand\.prog, Date\.now\(\)\), now: \(\) => Date\.now\(\),\s*coros: COROS_PHONE \? \(dates\) => corosRuns\(COROS_PHONE!, dates\) : null \},\s*\(r\) => \{ setWrites\(\(n\) => n \+ 1\); askWatched\(r\.records\); tellWatch\(\); \},\s*\)/);
  });

  test('nothing is read and nothing listens until iOS has shown its sheet to this app on this phone', () => {
    // The store's day connected travels in a backup; iOS's word does not.
    assert.match(app, /const \[healthAsked, setHealthAsked\] = useState<boolean \| null>\(null\);\s*useEffect\(\(\) => \{ if \(HEALTH\) HEALTH\.asked\(\)\.then\(setHealthAsked, \(\) => setHealthAsked\(false\)\); \}, \[\]\);/);
    assert.match(app, /onWatch=\{HEALTH \? allowHealth : null\} watchAsked=\{healthAsked !== false\}/);
    const bugs = src('bugs', 'Bugs.tsx');
    assert.match(bugs, /<YourWatch palette=\{p\} store=\{store\} asked=\{watchAsked\} \/>/);
    assert.match(src('watch-import', 'YourWatch.tsx'), /const state = readWatch\(store\);\n  const b = watchBlock\(state, asked, setup\.check\);/);
  });

  test('the athlete is told only with the app in front, and once no pop-up and no toast stands over the screen', () => {
    assert.match(app, /coveredRef\.current = !!pop \|\| !!toast \|\| !!pain;/);
    assert.match(app, /const tellWatch = useCallback\(\(\): void => tellWhenClear\(\{\s*store: phoneStore,\s*front: \(\) => AppState\.currentState === 'active',\s*covered: \(\) => coveredRef\.current,\s*say: \(words\) => sayRef\.current\(words\),\s*later: \(run, ms\) => \{ timers\.current\.push\(setTimeout\(run, ms\)\); \},\s*\}\), \[\]\);/);
  });

  test('Allow is the shell\'s: iOS\'s sheet, the day kept, then the read begins and Bugs draws again', () => {
    assert.match(app, /const allowHealth = \(\): Promise<boolean> => \(HEALTH \? allowWatch\(phoneStore, HEALTH, Date\.now\(\)\) : Promise\.resolve\(false\)\)\.then\(\(ok\) => \{\s*if \(ok\) \{ setWatchOn\(true\); setHealthAsked\(true\); setWrites\(\(n\) => n \+ 1\); \}\s*return ok;\s*\}\);/);
    assert.match(app, /onWatch=\{HEALTH \? allowHealth : null\}/);
  });

  test('This Week is told which run cards still show a watch\'s numbers, of the program in hand', () => {
    assert.match(app, /const watchShell = useMemo<WatchShell>\(\(\) => \(\{\s*shows: \(week, key\) => !!hand\.prog && watchShows\(phoneStore, hand\.prog\.id, week, key\),\s*\}\), \[hand\]\);/);
    assert.match(app, /<WatchContext\.Provider value=\{watchShell\}>\s*<ThisWeek [^\n]*\/>\s*<\/WatchContext\.Provider>/);
  });

  test('the line stands under a run card\'s done row, and only there', () => {
    const week = src('this-week', 'ThisWeek.tsx');
    assert.match(week, /Reopen<\/Text>\}\s*<\/View>\s*\)\}\s*\{\/\*[^\n]*\*\/\}\s*\{k\.done && k\.kind === 'run' && <FromWatch week=\{k\.week\} dayKey=\{k\.key\} palette=\{p\} \/>\}/);
    const line = src('watch-import', 'FromWatch.tsx');
    assert.match(line, /if \(!useContext\(WatchContext\)\.shows\(week, dayKey\)\) return null;/);
    assert.match(line, /createContext<WatchShell>\(\{ shows: \(\) => false \}\)/);
    assert.match(line, /<Text testID="week-from-watch" style=\{\[s\.line, \{ color: p\.muted \}\]\}>\{FROM_WATCH\}<\/Text>/);
  });

  test('Your watch is first on Profile, a card above the report, where the build holds Health, and its one button opens the setup', () => {
    const bugs = src('bugs', 'Bugs.tsx');
    // D298 P-PROFILE item 2: first on the page, above the report and its label.
    assert.match(bugs, /\{state\.page === 'profile' \? \(<>\s*\{\/\*[^\n]*\*\/\}\s*\{onWatch && <YourWatch palette=\{p\} store=\{store\} asked=\{watchAsked\} \/>\}\s*<Text testID="bug-label"[^\n]*\{PW\.report\}<\/Text>\s*<Text style=\{\[s\.intro, /);
    const block = src('watch-import', 'YourWatch.tsx');
    assert.match(block, /const state = readWatch\(store\);\n  const b = watchBlock\(state, asked, setup\.check\);/);
    // The card (D298, the card keeps today's words): the surface ground, the label, the one state line.
    assert.match(block, /<View testID="watch-row" accessibilityLabel=\{W\.label\} style=\{\[s\.card, \{ backgroundColor: p\.surface \}\]\}>\s*<Text style=\{\[s\.over, \{ color: p\.muted \}\]\}>\{W\.label\}<\/Text>\s*<Text testID="watch-note" accessibilityLiveRegion="polite" style=\{\[s\.note, \{ color: p\.muted \}\]\}>\{b\.note\}<\/Text>/);
    // One button, always there: Set it up until the watch is set up, Open after. Both open the guided setup, which
    // holds Allow (tests/unit/native-watch-setup.test.ts); the block asks iOS for nothing itself.
    assert.match(block, /<\/View>\s*\)\)\}\s*\{send && row \? <SendRow [^\n]*onSetup=\{\(\) => setup\.open\('bugs'\)\}[^\n]*\/> : \(<>\s*<Pressable testID="watch-open" accessibilityRole="button" onPress=\{\(\) => setup\.open\('bugs'\)\} style=\{\(\{ pressed \}\) => \[s\.go, \{ backgroundColor: p\.accent \}, pressed && s\.sunk\]\}>\s*<Text style=\{\[s\.goText, \{ color: p\.onInk \}\]\}>\{b\.button\}<\/Text>\s*<\/Pressable>\s*\{row && \(/);
    assert.equal(block.split('<Pressable').length, 3, 'one button that opens the setup, and COROS\'s row\'s (D354)');
    assert.equal(block.split('testID="watch-open"').length, 2);
    assert.match(block, /const setup = useContext\(SetupContext\);/);
    assert.doesNotMatch(block, /onAllow|busy|requestAuthorization|W\.refused/, 'Allow is the setup\'s, not the block\'s');
    assert.match(block, /<Text style=\{\[s\.head, \{ color: p\.text \}\]\}>\{r\.head\}<\/Text>\s*<Text style=\{\[s\.where, \{ color: p\.muted \}\]\}>\{r\.where\}<\/Text>/);
  });

  test('Save on a card the watch filled puts the entry\'s own fields back before it writes', () => {
    const save = src('run-recorder', 'record-writes.ts');
    assert.match(save, /nodes\[node\] = got\[node\.slice\('log_'\.length\)\] \?\? '';\s*(\/\/[^\n]*\s*)*if \(fromWatch\(readWatch\(s\.store\), s\.prog\.id, s\.week, s\.dayKey, e\)\) Object\.assign\(nodes, nodesOf\(drawn\)\);/);
  });
});
