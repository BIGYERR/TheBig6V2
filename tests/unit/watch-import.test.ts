// The watch import's rule in core (D292 P-WATCHIMPORT with Amendments 1, 2 and 4, docs/decisions/watch-import.md):
// the phone's date of a workout, the program day a date is, which runs are one run, which sessions the watch's
// totals fit, and the fields they write. Every expected value is typed by hand from the ruling's arithmetic or
// counted on the calendar here; none is asked of the rule.
//
// New with the import: core/src/watch/import.ts is not in the release before it, so this file cannot load there
// (`git cat-file -e` on the module is its proof).
import assert from 'node:assert/strict';
import { afterAll, beforeAll, describe, test } from 'vitest';
import { WATCHES, WATCH_SOURCE, type WatchRun, localDay, watchMade, watchDate, watchDayOf, watchFields, watchFills, watchReads, watchRest, watchSum } from '@ia/core';

const SYSTEM_TZ = process.env['TZ'];
const zone = (tz: string): void => { process.env['TZ'] = tz; };
afterAll(() => { if (SYSTEM_TZ === undefined) delete process.env['TZ']; else process.env['TZ'] = SYSTEM_TZ; });

const TIME = { k: 'time' as const, mins: 45, tgt: 600, cap: 570 };
const DIST = { k: 'dist' as const, mi: 6, tgt: 600, cap: 570 };

describe('watch import: the fields a watch\'s run writes (D292, typed from its arithmetic)', () => {
  test('a time dose, 2,700 s over 7.50 km: 45.00 min, 4.66 mi, and the pace the hand log derives, 9:39/mi', () => {
    // 7,500 / 1,609.344 = 4.6603 mi; 2,700 / 4.66 = 579.40 s a mile.
    assert.deepStrictEqual(watchFields(2700, 7500, TIME), { run_dist: '4.66', run_mins: '45.00', run_pace: '9:39/mi' });
  });

  test('a distance dose, 3,725 s over 10.00 km: 6.21 mi, 62.08 min, 10:00/mi', () => {
    // 10,000 / 1,609.344 = 6.2137 mi; 3,725 / 60 = 62.08 min; 62.08 × 60 / 6.21 = 599.81 s a mile.
    assert.deepStrictEqual(watchFields(3725, 10000, DIST), { run_dist: '6.21', run_mins: '62.08', run_pace: '10:00/mi' });
  });

  test('a Speed Run, which has no dose, 1,500 s over 4.20 km: 2.61 mi and 9:35, and no time', () => {
    // 4,200 / 1,609.344 = 2.609759 mi; 1,500 / 2.609759 = 574.77 s a mile.
    assert.deepStrictEqual(watchFields(1500, 4200, null), { run_dist: '2.61', run_pace: '9:35' });
  });

  test('two runs on one date are one run: 1,500 s with 4.20 km and 2,700 s with 7.50 km is 70.00 min and 7.27 mi', () => {
    const one = watchSum([{ seconds: 1500, metres: 4200 }, { seconds: 2700, metres: 7500 }]);
    assert.deepStrictEqual(one, { seconds: 4200, metres: 11700 });
    // 11,700 / 1,609.344 = 7.2700 mi; 4,200 / 7.27 = 577.72 s a mile, 9:38.
    assert.deepStrictEqual(watchFields(one.seconds, one.metres, TIME), { run_dist: '7.27', run_mins: '70.00', run_pace: '9:38/mi' });
    assert.deepStrictEqual(watchSum([]), { seconds: 0, metres: 0 });
    assert.deepStrictEqual(watchSum([{ seconds: 2700, metres: 7500 }]), { seconds: 2700, metres: 7500 });
  });

  test('a run with no whole second or no hundredth of a mile writes nothing, and a dose by reps is not the watch\'s', () => {
    assert.equal(watchFields(0, 7500, TIME), null);
    assert.equal(watchFields(2700, 0, TIME), null);
    assert.equal(watchFields(2700, 7500, { k: 'reps_dist' }), null);
  });

  test('a rest day\'s record is minutes and miles as numbers, to two places', () => {
    assert.deepStrictEqual(watchRest(2700, 7500), { mins: 45, dist: 4.66 });
    // 1,830 / 60 = 30.5 min; 5,000 / 1,609.344 = 3.1069 mi.
    assert.deepStrictEqual(watchRest(1830, 5000), { mins: 30.5, dist: 3.11 });
    // 2,711 / 60 = 45.1833.
    assert.deepStrictEqual(watchRest(2711, 7500), { mins: 45.18, dist: 4.66 });
    assert.equal(watchRest(0, 5000), null);
    assert.equal(watchRest(1830, 0), null);
  });
});

describe('watch import: the date is the phone\'s, never UTC\'s (D292)', () => {
  test('17:00 EST is the same date in New York and in UTC', () => {
    zone('America/New_York');
    assert.equal(watchDate(1795212000 * 1000), '2026-11-20');
    zone('UTC');
    assert.equal(watchDate(1795212000 * 1000), '2026-11-20');
  });

  test('19:30 EST is the 20th on the phone and the 21st in UTC', () => {
    zone('America/New_York');
    assert.equal(watchDate(1795221000 * 1000), '2026-11-20');
    zone('UTC');
    assert.equal(watchDate(1795221000 * 1000), '2026-11-21');
  });

  test('a date is written with two digits for the month and the day', () => {
    zone('America/New_York');
    assert.equal(localDay(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
    assert.equal(localDay(new Date(2026, 11, 31, 0, 0)), '2026-12-31');
  });
});

describe('watch import: the program day a date is (D292: counted from the Monday of the start\'s week)', () => {
  beforeAll(() => zone('America/New_York'));

  test('a program started Wednesday 2026-09-09 puts 2026-11-20 on week 11, Friday', () => {
    // Its Monday is 2026-09-07; 2026-11-20 is 74 days on: 10 whole weeks and 4 days.
    assert.deepStrictEqual(watchDayOf('2026-09-09', 12, '2026-11-20'), { week: 11, key: 'fri' });
  });

  test('a date before the start is on no day, though it is in the start\'s week', () => {
    assert.equal(watchDayOf('2026-09-09', 12, '2026-09-08'), null);
    assert.equal(watchDayOf('2026-09-09', 12, '2026-09-07'), null);
    assert.deepStrictEqual(watchDayOf('2026-09-09', 12, '2026-09-09'), { week: 1, key: 'wed' });
    assert.deepStrictEqual(watchDayOf('2026-09-09', 12, '2026-09-13'), { week: 1, key: 'sun' });
    assert.deepStrictEqual(watchDayOf('2026-09-09', 12, '2026-09-14'), { week: 2, key: 'mon' });
  });

  test('a program started on a Sunday counts from the Monday six days before it', () => {
    // 2026-09-13 is a Sunday; its week's Monday is 2026-09-07.
    assert.deepStrictEqual(watchDayOf('2026-09-13', 12, '2026-09-13'), { week: 1, key: 'sun' });
    assert.deepStrictEqual(watchDayOf('2026-09-13', 12, '2026-09-14'), { week: 2, key: 'mon' });
    assert.equal(watchDayOf('2026-09-13', 12, '2026-09-12'), null);
    // A Saturday start: 2026-09-12, the same Monday.
    assert.deepStrictEqual(watchDayOf('2026-09-12', 12, '2026-09-12'), { week: 1, key: 'sat' });
    assert.deepStrictEqual(watchDayOf('2026-09-12', 12, '2026-09-13'), { week: 1, key: 'sun' });
  });

  test('a date past the last week is on no day', () => {
    // Twelve weeks from Monday 2026-09-07 end on Sunday 2026-11-29.
    assert.deepStrictEqual(watchDayOf('2026-09-09', 12, '2026-11-29'), { week: 12, key: 'sun' });
    assert.equal(watchDayOf('2026-09-09', 12, '2026-11-30'), null);
    assert.equal(watchDayOf('2026-09-09', 11, '2026-11-23'), null);
    assert.equal(watchDayOf('2026-09-09', 0, '2026-09-09'), null);
  });

  test('no start, or a date that is not one, is on no day', () => {
    assert.equal(watchDayOf(null, 12, '2026-11-20'), null);
    assert.equal(watchDayOf('', 12, '2026-11-20'), null);
    assert.equal(watchDayOf('2026-09-09', 12, '11/20/2026'), null);
    assert.equal(watchDayOf('2026-09-09', 12, ''), null);
  });

  // The clocks go forward in New York on Sunday 2027-03-14. A count of milliseconds over a day puts every Monday
  // after it a week back (tests/measure/watch-import_beta-read.md, section E: 10 of 84 dates, all Mondays).
  for (const tz of ['America/New_York', 'UTC', 'Pacific/Auckland']) {
    test('every one of 84 dates across the clocks going forward is on its own calendar day, in ' + tz, () => {
      zone(tz);
      const KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
      for (let n = 0; n < 84; n++) {
        // The date n calendar days after Monday 2027-03-01, counted in UTC, which has no clock change.
        const date = new Date(Date.UTC(2027, 2, 1 + n)).toISOString().slice(0, 10);
        assert.deepStrictEqual(watchDayOf('2027-03-01', 12, date), { week: Math.floor(n / 7) + 1, key: KEYS[n % 7] }, date);
      }
      assert.deepStrictEqual(watchDayOf('2027-03-01', 12, '2027-03-15'), { week: 3, key: 'mon' }, 'the Monday after the change, typed by hand');
      zone('America/New_York');
    });
  }
});

describe('watch import: which sessions the watch\'s totals fit (D292 item 3)', () => {
  test('a whole outing by time or by distance, and a run with no dose, are filled', () => {
    assert.equal(watchFills({ k: 'time' }, 'Recovery Run'), true);
    assert.equal(watchFills({ k: 'dist' }, 'Long Run'), true);
    assert.equal(watchFills({ k: 'dist' }, 'Long Run — RACE DAY'), true);
    assert.equal(watchFills({ k: 'time', key: 'easy' }, 'Easy Run + Strides'), true);
    assert.equal(watchFills({ k: 'time', key: 'long' }, 'Easy Run — Long + Strides'), true);
    assert.equal(watchFills({ k: 'dist', key: 'easy' }, 'Long Slow Distance (LSD)'), true);
    assert.equal(watchFills({ k: 'dist', key: 'long' }, 'Long Slow Distance (LSD)'), true);
    assert.equal(watchFills(null, 'Speed Run — Intervals'), true);
    assert.equal(watchFills(undefined, 'Speed Run — Tempo'), true);
    assert.equal(watchFills(null, null), true);
  });

  test('a dose that is a block inside the run waits for the laps', () => {
    assert.equal(watchFills({ k: 'reps_dist', key: 'int' }, 'Short Interval (SI)'), false);
    assert.equal(watchFills({ k: 'reps_time' }, 'Recovery Run'), false, 'any dose by reps');
    assert.equal(watchFills({ k: 'reps_dist' }, 'Recovery Run'), false);
    assert.equal(watchFills({ k: 'time', key: 'chi' }, 'Long Interval (LI)'), false);
    assert.equal(watchFills({ k: 'time', key: 'chi' }, 'Recovery Run'), false, 'by the family alone');
    assert.equal(watchFills({ k: 'time', key: 'bench' }, 'Benchmark Run'), false);
    assert.equal(watchFills({ k: 'time', key: 'bench' }, 'Recovery Run'), false, 'by the family alone');
    assert.equal(watchFills({ k: 'time', key: 'int' }, 'Recovery Run'), false, 'by the family alone');
  });

  test('an older stored grid, whose dose carries no family, is told by the session\'s name', () => {
    assert.equal(watchFills({ k: 'time' }, 'Continuous High Intensity'), false);
    assert.equal(watchFills({ k: 'time' }, 'Long Interval (LI)'), false);
    assert.equal(watchFills({ k: 'time' }, 'Benchmark Run — Retest'), false);
    assert.equal(watchFills(null, 'Short Interval (SI)'), false);
    assert.equal(watchFills({ k: 'time' }, 'Easy Run before a Long Interval'), true, 'the name is read from its start');
  });
});

describe('watch import: which workouts are read (Amendment 1)', () => {
  const run = (over: Partial<WatchRun>): WatchRun => ({ id: 'a', source: 'COROS', startMs: 1795212000 * 1000, seconds: 2700, metres: 7500, indoor: false, ...over });
  beforeAll(() => zone('America/New_York'));

  test('the watch app read until another is picked is COROS', () => {
    assert.equal(WATCH_SOURCE, 'COROS');
  });

  test('a workout of the chosen app is read, whatever the case or the spaces round its name', () => {
    assert.equal(watchReads(run({}), 'COROS', '2026-11-20'), true);
    assert.equal(watchReads(run({ source: ' coros ' }), 'COROS', '2026-11-20'), true);
  });

  test('a workout from any other app is never read: Strava, an Apple Watch, the phone\'s own recorder', () => {
    for (const source of ['Strava', 'Apple Watch', 'IA Next', 'COROS Pod', '']) assert.equal(watchReads(run({ source }), 'COROS', '2026-11-20'), false, source);
  });

  test('nothing from before the day the athlete connected is read', () => {
    assert.equal(watchReads(run({}), 'COROS', '2026-11-21'), false);
    assert.equal(watchReads(run({}), 'COROS', '2026-11-20'), true, 'the day itself is read');
    // 19:30 EST on the 20th is the 21st in UTC: the phone's date decides.
    assert.equal(watchReads(run({ startMs: 1795221000 * 1000 }), 'COROS', '2026-11-21'), false);
  });
});

describe('watch import: each watch the pick offers is read by its own rule (Amendment 3, every watch on the pick)', () => {
  const run = (over: Partial<WatchRun>): WatchRun => ({ id: 'a', source: 'COROS', startMs: 1795212000 * 1000, seconds: 2700, metres: 7500, indoor: false, ...over });
  /** The ruling's four workouts, typed by hand. */
  const appleWatch = run({ source: 'Sam’s Apple Watch', device: 'Watch7,3' });
  const garmin = run({ source: 'Connect', app: 'com.garmin.connect.mobile' });
  const coros = run({ source: 'COROS', device: 'iPhone16,2' });
  const iphone = run({ source: 'Sam’s iPhone', device: 'iPhone16,2' });
  beforeAll(() => zone('America/New_York'));

  test('the pick offers COROS, Garmin and Apple Watch, in that order', () => {
    assert.deepStrictEqual([...WATCHES], ['COROS', 'Garmin', 'Apple Watch']);
  });

  test('each workout is read for its own watch and for no other; an iPhone\'s own run for none', () => {
    const reads = (r: WatchRun): string[] => WATCHES.filter((w) => watchMade(r, w));
    assert.deepStrictEqual(reads(appleWatch), ['Apple Watch']);
    assert.deepStrictEqual(reads(garmin), ['Garmin']);
    assert.deepStrictEqual(reads(coros), ['COROS']);
    assert.deepStrictEqual(reads(iphone), []);
  });

  test('an Apple Watch is read by the device, whatever its owner named it; a name alone is not enough', () => {
    assert.equal(watchMade(run({ source: 'Running Watch', device: 'Watch6,14' }), 'Apple Watch'), true);
    assert.equal(watchMade(run({ source: 'Apple Watch' }), 'Apple Watch'), false, 'no device handed over');
    assert.equal(watchMade(run({ source: 'Apple Watch', device: 'iPhone16,2' }), 'Apple Watch'), false);
    assert.equal(watchMade(run({ source: 'x', device: 'iWatch1,1' }), 'Apple Watch'), false, 'the model id begins with Watch');
  });

  test('Garmin is read by Garmin Connect\'s bundle id, or by its name, case and spaces aside', () => {
    assert.equal(watchMade(run({ source: 'Whatever', app: 'com.garmin.connect.mobile' }), 'Garmin'), true);
    assert.equal(watchMade(run({ source: ' Garmin Connect ' }), 'Garmin'), true);
    assert.equal(watchMade(run({ source: 'connect' }), 'Garmin'), true);
    assert.equal(watchMade(run({ source: 'Garmin' }), 'Garmin'), false, 'not a name Garmin Connect saves under');
    assert.equal(watchMade(run({ source: 'Strava', app: 'com.strava.stravaride' }), 'Garmin'), false);
  });

  test('the watch is matched case and spaces aside; any other value reads the app\'s name, as before', () => {
    assert.equal(watchMade(appleWatch, ' apple watch '), true);
    assert.equal(watchMade(garmin, 'GARMIN'), true);
    assert.equal(watchMade(run({ source: 'Strava' }), 'Strava'), true);
    assert.equal(watchMade(run({ source: 'Strava' }), 'COROS'), false);
  });

  test('the import reads an Apple Watch\'s run from the day connected, and no other watch\'s', () => {
    assert.equal(watchReads(appleWatch, 'Apple Watch', '2026-11-20'), true);
    assert.equal(watchReads(appleWatch, 'Apple Watch', '2026-11-21'), false);
    assert.equal(watchReads(appleWatch, 'COROS', '2026-11-20'), false);
    assert.equal(watchReads(garmin, 'Garmin', '2026-11-20'), true);
  });
});
