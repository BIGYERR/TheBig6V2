// The Expo app's recording screen (MIGRATION.md phase 4; frontends/native/src/run-recorder: recording-model.ts,
// recording-rules.ts, record-writes.ts, RecordingScreen.tsx), by rule. The screen a run card's Record run opens, as
// D272 P-RECORDRUN items 3 and 4 with Amendments 1 to 3 rule it (docs/decisions/gps-recording.md) and THE MOCKUP
// draws it (R2 over R3). Save to the day's write is held against the hand log in
// tests/integration/native-recording-screen.test.ts.
//
// Expected values are typed by hand from the rulings, the board's own words and plain arithmetic. A run goes north
// along a meridian, one fix every 5 s (one degree of latitude is 111,195.0797 m, a mile 1,609.344 m), at a pace
// chosen to make the sums whole:
// - at 13:20 a mile (800 s) it covers 2.01168 m a second, 10.06 m a fix, so every fix is kept by the 10 m rule
//   (D293); 1,000 s is 1.25 mi, one split of 13:20 and a quarter of the next; 2,400 s is 3.00 mi;
// - at 11:40 a mile (700 s), 350 s is 0.50 mi and 2,100 s is 3.00 mi.
// The session's numbers are D272's: a target of 800 s (13:20) and a ceiling of 760 s (12:40). The guard's band runs
// 80 s either side of the target, so the target stands at 50, the ceiling at (760 − 720) ÷ 160 = 25, and 700 s,
// which would stand at −12.5, is held at 3.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { writePrograms } from '@ia/core/engine/state-programs.ts';
import { type StateStore, memoryStore } from '@ia/core/engine/state-store.ts';
import { RUN_DAY_KEY, clearRunDay, keepRunDay, readRunDay, runOfDay, settleRunDay } from '../../frontends/native/src/run-recorder/record-writes.ts';
import { type RecorderState, newRecorderState, recorderEvent } from '../../frontends/native/src/run-recorder/recorder-screen.ts';
import { DAY_NAME, PILL, RECORDING_COPY, RECORDING_LABEL, type RecordDay, type RecordingContext, bandAt, dayGuard, recordingView, vsTarget } from '../../frontends/native/src/run-recorder/recording-model.ts';
import { type RecordAfter, type RecordingDeps, recordDoor, recordingBack, recordingDelete, recordingKept, recordingOpened, recordingSave, stillGoing } from '../../frontends/native/src/run-recorder/recording-rules.ts';
import type { GpsBridge, GpsEvent, GpsLine } from '../../frontends/native/src/run-recorder/run-recorder-model.ts';
import { REPO } from '../support/core-engine.ts';

process.env['TZ'] = 'America/New_York';
const NATIVE = join(REPO, 'frontends', 'native');
const read = (...p: string[]): string => readFileSync(join(NATIVE, ...p), 'utf8');

const DEG_LAT_M = 111195.0797;
const MILE = 1609.344;
/** 2026-10-26 11:30 UTC. */
const T0 = Date.UTC(2026, 9, 26, 11, 30, 0);
const RUN = 'run-' + T0;

/** A run north along a meridian at `pace` seconds a mile, a fix every 5 s, for `seconds`. No finish mark. */
function going(pace: number, seconds: number): GpsLine[] {
  const v = MILE / pace;
  const lines: GpsLine[] = [{ t: T0, mark: 'start' }];
  for (let s = 0; s <= seconds; s += 5) lines.push({ t: T0 + s * 1000, lat: (v * s) / DEG_LAT_M, lon: 0, ha: 5 });
  return lines;
}
const finished = (pace: number, seconds: number): GpsLine[] => [...going(pace, seconds), { t: T0 + seconds * 1000, mark: 'finish' }];
const file = (lines: GpsLine[]): string => lines.map((l) => JSON.stringify(l)).join('\n') + '\n';

const live = (seconds: number): RecordingContext => ({ auth: 'granted', lastFix: null, live: true, now: T0 + seconds * 1000 });
const over: RecordingContext = { auth: 'granted', lastFix: null, live: false };

const RECOVERY: RecordDay = { dayName: 'Saturday', kind: 'Recovery Run', race: false, dose: { k: 'time', mins: 45, tgt: 800, cap: 760 } };
const LONG: RecordDay = { dayName: 'Sunday', kind: 'Long Run', race: false, dose: { k: 'dist', mi: 8, tgt: 800, cap: 760 } };
const RACE: RecordDay = { dayName: 'Sunday', kind: 'RACE DAY — Half Marathon', race: true, dose: { k: 'dist', mi: 13.1, tgt: 540 } };
const STEADY: RecordDay = { dayName: 'Tuesday', kind: 'Steady Run', race: false, dose: { k: 'dist', mi: 3, tgt: 800 } };
const SPEED: RecordDay = { dayName: 'Thursday', kind: 'Speed Run — Intervals', race: false, dose: null };
const REPS: RecordDay = { dayName: 'Wednesday', kind: 'Interval (INT)', race: false, dose: { k: 'reps_dist', reps: 6, m: 400, tgt: 500 } };

describe('native recording screen: before Start', () => {
  test('with no fix it waits: the pill, D267\'s GPS line, a Start that is off, Back, and the coach\'s line', () => {
    const v = recordingView([], { auth: 'unasked', lastFix: null, live: false }, RECOVERY);
    assert.deepStrictEqual([v.state, v.pill, v.gps, v.denied, v.startOff, v.back, v.coach], ['waiting', 'Waiting', 'Waiting for GPS.', '', true, '‹ Back', 'Start when you are ready.']);
    assert.deepStrictEqual([v.buttons, v.time, v.miles, v.avgPace, v.ring, v.of, v.finished], [['start'], '0:00', '0.00', '—', 0, 'of 45:00', false]);
    assert.deepStrictEqual(v.splits, []);
  });

  test('the first fix makes it ready, and Start is on', () => {
    const v = recordingView([], { auth: 'granted', lastFix: { t: T0, lat: 0, lon: 0, ha: 5.4 }, live: false }, RECOVERY);
    assert.deepStrictEqual([v.state, v.pill, v.gps, v.startOff, v.buttons], ['ready', 'Ready', 'GPS ±5 m', false, ['start']]);
    // A fix iOS marks invalid is no fix.
    assert.equal(recordingView([], { auth: 'granted', lastFix: { t: T0, lat: 0, lon: 0, ha: -1 }, live: false }, RECOVERY).state, 'waiting');
  });

  test('with location off it waits, the chip goes, and D267\'s line says so in full', () => {
    const v = recordingView([], { auth: 'denied', lastFix: { t: T0, lat: 0, lon: 0, ha: 5 }, live: false }, RECOVERY);
    assert.deepStrictEqual([v.state, v.gps, v.denied, v.startOff], ['waiting', '', 'Location is off for The Asylum. Turn it on in Settings.', true]);
  });

  test('a run the module is recording reads as recording before its file has been read back', () => {
    const v = recordingView([], live(0), RECOVERY);
    assert.deepStrictEqual([v.state, v.pill, v.back, v.buttons], ['recording', '● Recording', 'Minimize', ['pause', 'finish']]);
  });
});

describe('native recording screen: its own words', () => {
  test('every word the screen says that is not a number', () => {
    assert.deepStrictEqual(RECORDING_COPY, {
      minimize: 'Minimize', back: '‹ Back', totals: 'Totals only', totalsNote: 'A speed session records the whole run. Effort by effort comes later.',
      noSplits: 'Splits land here, one row a mile.', paused: 'Paused', guardPaused: 'Paused. The clock waits for you.', guardWaiting: 'Your pace shows here once you start.',
      guardEasy: 'Easy, right where it should be. Keep talking.', guardEffort: 'Start easy, finish a touch quicker.', guardFinish: 'Easy first. Race pace for the last miles.', doseDone: 'That is the dose. Finish when you are ready.', ready: 'Start when you are ready.',
      noSave: 'Kept on this phone. Log the reps by hand for now.', nothing: 'Nothing to log yet.', deleted: 'Run deleted.',
      effort: 'Effort', effortUnset: 'Not set', effortLow: '1 easy', effortHigh: '10 all out', effortLabel: 'Effort, 1 to 10',
    });
    assert.deepStrictEqual(RECORDING_LABEL, { start: 'Start', pause: 'Pause', resume: 'Resume', finish: 'Finish', share: 'Share', delete: 'Delete' });
    assert.deepStrictEqual(PILL, { waiting: 'Waiting', ready: 'Ready', recording: '● Recording', paused: 'Paused', finished: 'Finished' });
    assert.deepStrictEqual(DAY_NAME, { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' });
  });

  test('the chip reads the newest fix iOS gave, before the run\'s own last one', () => {
    const v = recordingView(going(800, 100), { auth: 'granted', lastFix: { t: T0 + 100000, lat: 0, lon: 0, ha: 9 }, live: true, now: T0 + 100000 }, RECOVERY);
    assert.equal(v.gps, 'GPS ±9 m');
    assert.equal(recordingView(going(800, 100), live(100), RECOVERY).gps, 'GPS ±5 m');
  });
});

describe('native recording screen: the ring and its dose line', () => {
  test('a dose by time fills by the moving time: 1,000 s of 45 min', () => {
    const v = recordingView(going(800, 1000), live(1000), RECOVERY);
    assert.deepStrictEqual([v.time, v.of], ['16:40', 'of 45:00']);
    assert.ok(Math.abs(v.ring - 1000 / 2700) < 1e-6);
  });

  test('a dose by distance fills by the miles: 3 of 8', () => {
    const v = recordingView(going(800, 2400), live(2400), LONG);
    assert.deepStrictEqual([v.miles, v.of], ['3.00', 'of 8 mi']);
    assert.ok(Math.abs(v.ring - 3 / 8) < 1e-6);
  });

  test('past the dose the ring is full and the coach says so', () => {
    const v = recordingView(going(800, 2800), live(2800), RECOVERY);
    assert.deepStrictEqual([v.ring, v.coach], [1, 'That is the dose. Finish when you are ready.']);
    assert.equal(recordingView(going(800, 1000), live(1000), RECOVERY).coach, '', 'short of it the coach is quiet while the run goes');
  });

  test('no dose and a dose by reps have nothing to fill toward: Totals only, and the card that says so', () => {
    const BY_TIME: RecordDay = { dayName: 'Wednesday', kind: 'Tempo', race: false, dose: { k: 'reps_time', reps: 3, mins: 8, tgt: 600 } };
    for (const day of [SPEED, REPS, BY_TIME]) {
      const v = recordingView(going(800, 1000), live(1000), day);
      assert.deepStrictEqual([v.of, v.ring, v.totalsOnly, v.guard, v.coach], ['Totals only', 0, true, null, ''], day.kind);
    }
  });

  test('a dose that names no target fills the ring and shows neither the guard nor Totals only', () => {
    const v = recordingView(going(800, 1000), live(1000), { dayName: 'Sunday', kind: 'Long Run', race: false, dose: { k: 'dist', mi: 5 } });
    assert.deepStrictEqual([v.of, v.totalsOnly, v.guard, v.vsHead], ['of 5 mi', false, null, '']);
    assert.ok(Math.abs(v.ring - 0.25) < 1e-6);
  });

  test('the clock is the moving time: it stops while paused, and dims', () => {
    const lines: GpsLine[] = [...going(800, 600), { t: T0 + 600000, mark: 'pause' }];
    const v = recordingView(lines, live(900), RECOVERY);
    assert.deepStrictEqual([v.state, v.pill, v.time, v.dim, v.back, v.buttons], ['paused', 'Paused', '10:00', true, 'Minimize', ['finish', 'resume']]);
    // 600 s moving of 900 elapsed: the ring and the average count the moving time (0.75 mi in 10:00 is 13:20).
    assert.ok(Math.abs(v.ring - 600 / 2700) < 1e-6);
    assert.equal(v.avgPace, '13:20');
    assert.equal(recordingView(going(800, 600), live(600), RECOVERY).dim, false);
  });
});

describe('native recording screen: Miles and Avg pace', () => {
  test('the miles to two places, and the average once the run has a twentieth of a mile', () => {
    assert.deepStrictEqual([recordingView(going(800, 1000), live(1000), RECOVERY).miles, recordingView(going(800, 1000), live(1000), RECOVERY).avgPace], ['1.25', '13:20']);
    // 35 s at 13:20 is 0.044 mi: no pace yet. 40 s is 0.05.
    assert.equal(recordingView(going(800, 35), live(35), RECOVERY).avgPace, '—');
    assert.equal(recordingView(going(800, 45), live(45), RECOVERY).avgPace, '13:20');
  });
});

describe('native recording screen: the pace guard (D272 item 3, Amendment 3)', () => {
  test('the guard reads the dose the engine wrote, never one parsed from the session\'s text', () => {
    assert.deepStrictEqual(dayGuard(RECOVERY), { kind: 'mile', tgt: 800, cap: 760 });
    assert.equal(dayGuard({ ...RECOVERY, dose: { k: 'time', mins: 45, tgt: 800, cap: 760, parsed: true } }), null);
    const v = recordingView(going(800, 1000), live(1000), { ...RECOVERY, dose: { k: 'time', mins: 45, tgt: 800, parsed: true } });
    assert.deepStrictEqual([v.guard, v.vsHead, v.totalsOnly, v.of], [null, '', false, 'of 45:00']);
  });

  test('a mile ceiling: the mile in progress against the ceiling and the target, where it should be', () => {
    const g = recordingView(going(800, 1000), live(1000), RECOVERY).guard!;
    assert.deepStrictEqual(g, {
      label: 'This mile · Mile 2', pace: '13:20', mark: 50, tgtAt: 50, tgt: '13:20', capAt: 25, cap: '12:40', fastWord: 'Too fast', easyWord: 'Easy',
      line: 'Easy, right where it should be. Keep talking.',
    });
  });

  test('a mile ceiling: a mile under it is too fast, and the mark stops at the band\'s end', () => {
    const g = recordingView(going(700, 350), live(350), RECOVERY).guard!;
    assert.deepStrictEqual([g.label, g.pace, g.mark, g.line], ['This mile · Mile 1', '11:40', 3, 'Too fast. Ease back toward 13:20.']);
  });

  test('a pace is judged on the whole second the screen shows: at the ceiling it is not too fast', () => {
    // 12:40 a mile, the ceiling itself: 380 s is half a mile, and 1,525 s is two miles and 5 s more.
    const at = recordingView(going(760, 380), live(380), RECOVERY).guard!;
    assert.deepStrictEqual([at.pace, at.line], ['12:40', 'Easy, right where it should be. Keep talking.']);
    assert.deepStrictEqual(recordingView(finished(760, 1525), over, RECOVERY).splits.map((r) => [r.time, r.tone]), [['12:40', 'easy'], ['12:40', 'easy']]);
    assert.equal(recordingView(finished(760, 1525), over, RECOVERY).guard!.line, 'Every mile slower than 12:40. Easy, done right.');
    // 12:39.6 reads 12:40 on the screen, so it is not too fast either: 380 s at that pace is half a mile.
    const near = recordingView(going(759.6, 380), live(380), RECOVERY).guard!;
    assert.deepStrictEqual([near.pace, near.line], ['12:40', 'Easy, right where it should be. Keep talking.']);
    assert.deepStrictEqual(recordingView(finished(759.6, 1525), over, RECOVERY).splits.map((r) => [r.time, r.tone]), [['12:40', 'easy'], ['12:40', 'easy']]);
    // One second under it is.
    assert.deepStrictEqual(recordingView(finished(759, 1525), over, RECOVERY).splits.map((r) => [r.time, r.tone]), [['12:39', 'fast'], ['12:39', 'fast']]);
  });

  test('a mile ceiling: no pace until the mile in progress has a twentieth of a mile, and each new mile starts blank', () => {
    const early = recordingView(going(800, 35), live(35), RECOVERY).guard!;
    assert.deepStrictEqual([early.pace, early.mark, early.line], ['—', null, 'Your pace shows here once you start.']);
    // 805 s is one mile and 5 s of the next: the average is known, the new mile is not.
    const next = recordingView(going(800, 805), live(805), RECOVERY).guard!;
    assert.deepStrictEqual([next.label, next.pace, next.mark], ['This mile · Mile 2', '—', null]);
  });

  test('an average ceiling (a Long Run): the average against it, from a tenth of a mile on', () => {
    // 60 s at 13:20 is 0.075 mi; 100 s is 0.125.
    assert.deepStrictEqual([recordingView(going(800, 60), live(60), LONG).guard!.pace, recordingView(going(800, 60), live(60), LONG).guard!.line], ['—', 'Your pace shows here once you start.']);
    const g = recordingView(going(800, 100), live(100), LONG).guard!;
    assert.deepStrictEqual([g.label, g.pace, g.mark, g.capAt, g.fastWord, g.line], ['Your average', '13:20', 50, 25, 'Too fast', 'Start slower, finish faster. Average 13:20.']);
    assert.equal(recordingView(going(700, 350), live(350), LONG).guard!.line, 'Too fast. Ease back toward 13:20.');
  });

  test('a target with no ceiling: the target only, with no Too fast, and Race Day\'s own second sentence', () => {
    const steady = recordingView(going(700, 350), live(350), STEADY).guard!;
    assert.deepStrictEqual([steady.label, steady.pace, steady.capAt, steady.cap, steady.fastWord, steady.tgt, steady.line], ['Your average', '11:40', null, '', 'Faster', '13:20', 'Hold 13:20.']);
    // 9:00 a mile is 540 s: 270 s is half a mile.
    const race = recordingView(going(540, 270), live(270), RACE).guard!;
    assert.deepStrictEqual([race.pace, race.mark, race.tgt, race.line], ['9:00', 50, '9:00', 'Hold 9:00. Run your own race.']);
  });

  test('paused, the guard says the clock waits', () => {
    const lines: GpsLine[] = [...going(800, 600), { t: T0 + 600000, mark: 'pause' }];
    assert.equal(recordingView(lines, live(900), RECOVERY).guard!.line, 'Paused. The clock waits for you.');
  });

  test('a finished run: every mile judged on a mile ceiling, the last part of a mile with them', () => {
    const easy = recordingView(finished(800, 2400), over, RECOVERY).guard!;
    assert.deepStrictEqual([easy.label, easy.pace, easy.line], ['Your average', '13:20', 'Every mile slower than 12:40. Easy, done right.']);
    assert.equal(recordingView(finished(700, 2100), over, RECOVERY).guard!.line, 'A mile ran faster than 12:40. Ease off next time.');
    // Half a mile at 11:40, no full mile: the part is judged, so the line is not "Every mile slower".
    assert.equal(recordingView(finished(700, 350), over, RECOVERY).guard!.line, 'A mile ran faster than 12:40. Ease off next time.');
    assert.equal(recordingView(finished(800, 400), over, RECOVERY).guard!.line, 'Every mile slower than 12:40. Easy, done right.');
  });

  test('a finished run: the average judged on an average ceiling, and set against a target alone', () => {
    assert.equal(recordingView(finished(800, 2400), over, LONG).guard!.line, 'Averaged slower than 12:40. Comfortable, as planned.');
    assert.equal(recordingView(finished(700, 2100), over, LONG).guard!.line, 'Averaged faster than 12:40. Hold back next time.');
    assert.equal(recordingView(finished(800, 2400), over, STEADY).guard!.line, 'Your average against the 13:20 target.');
    // A run too short to have a pace says nothing.
    const none = recordingView(finished(800, 20), over, LONG).guard!;
    assert.deepStrictEqual([none.pace, none.mark, none.line], ['—', null, '']);
  });

  test('a pace against the target reads signed, and the band holds a pace between 3 and 97', () => {
    assert.deepStrictEqual([vsTarget(806, 800), vsTarget(789, 800), vsTarget(800.4, 800), vsTarget(799.6, 800), vsTarget(865, 800), vsTarget(700, 800)], ['+0:06', '−0:11', '±0:00', '±0:00', '+1:05', '−1:40']);
    assert.deepStrictEqual([bandAt(800, 800), bandAt(760, 800), bandAt(840, 800), bandAt(600, 800), bandAt(1000, 800)], [50, 25, 75, 3, 97]);
  });
});

// D360 P-EASYEFFORT: a race program's easy runs name no target. The limit is judged as before.
describe('native recording screen: a run that goes by effort', () => {
  const easy = (d: RecordDay, effort: 'easy' | 'finish'): RecordDay => ({ ...d, dose: { ...d.dose!, effort } });
  const REC = easy(RECOVERY, 'easy'), LR = easy(LONG, 'easy'), RACE_PACE = easy(LONG, 'finish');
  test('the band shows the limit and no target, and the mile in progress keeps its words', () => {
    assert.deepStrictEqual(recordingView(going(800, 1000), live(1000), REC).guard, {
      label: 'This mile · Mile 2', pace: '13:20', mark: 50, tgtAt: null, tgt: '', capAt: 25, cap: '12:40', fastWord: 'Too fast', easyWord: 'Easy',
      line: 'Easy, right where it should be. Keep talking.',
    });
  });
  test('faster than the limit it says the limit: 12:30 a mile under 12:40, and at 12:40 it is not too fast', () => {
    for (const d of [REC, LR, RACE_PACE]) assert.equal(recordingView(going(750, 375), live(375), d).guard!.line, 'Too fast. Ease back to 12:40 or slower.');
    assert.equal(recordingView(going(760, 380), live(380), REC).guard!.line, 'Easy, right where it should be. Keep talking.');
  });
  test('a long run is told how to run it, and one that ends at race pace is told where the pace belongs', () => {
    assert.equal(recordingView(going(800, 100), live(100), LR).guard!.line, 'Start easy, finish a touch quicker.');
    assert.equal(recordingView(going(800, 100), live(100), RACE_PACE).guard!.line, 'Easy first. Race pace for the last miles.');
  });
  test('the splits have no "vs", and a mile under the limit is still marked fast', () => {
    const v = recordingView(finished(700, 1600), over, REC);
    assert.equal(v.vsHead, '');
    assert.deepStrictEqual(v.splits.map((r) => [r.name, r.time, r.vs, r.tone]), [['Mile 1', '11:40', '', 'fast'], ['Mile 2', '11:40', '', 'fast'], ['0.29 mi', '3:20', '11:40 pace', 'quiet']]);
  });
  test('guards behaviour that must not change: the finished lines are the limit\'s', () => {
    assert.equal(recordingView(finished(800, 2400), over, REC).guard!.line, 'Every mile slower than 12:40. Easy, done right.');
    assert.equal(recordingView(finished(700, 2100), over, LR).guard!.line, 'Averaged faster than 12:40. Hold back next time.');
  });
});

describe('native recording screen: the splits', () => {
  test('a mile a row against the target, and the mile in progress live under them', () => {
    const v = recordingView(going(800, 1000), live(1000), RECOVERY);
    assert.equal(v.vsHead, 'vs 13:20');
    assert.deepStrictEqual(v.splits, [
      { name: 'Mile 1', time: '13:20', climb: '', vs: '±0:00', tone: 'easy', live: false, progress: 0 },
      { name: 'Mile 2', time: '0.25 mi', climb: '', vs: '13:20 pace', tone: 'live', live: true, progress: 25 },
    ]);
  });

  test('a mile under the ceiling is marked fast, and with no ceiling none is', () => {
    const fast = recordingView(finished(700, 2100), over, RECOVERY).splits;
    assert.deepStrictEqual(fast.map((r) => [r.name, r.time, r.vs, r.tone]), [['Mile 1', '11:40', '−1:40', 'fast'], ['Mile 2', '11:40', '−1:40', 'fast'], ['Mile 3', '11:40', '−1:40', 'fast']]);
    assert.deepStrictEqual(recordingView(finished(700, 2100), over, STEADY).splits.map((r) => r.tone), ['easy', 'easy', 'easy']);
  });

  test('the live row waits for a hundredth of a mile, shows its pace from a twentieth, and says Paused when paused', () => {
    // 5 s at 13:20 is 10 m, 0.006 mi; 10 s is 0.0125.
    assert.deepStrictEqual(recordingView(going(800, 5), live(5), RECOVERY).splits, []);
    assert.deepStrictEqual(recordingView(going(800, 10), live(10), RECOVERY).splits.map((r) => [r.name, r.time, r.vs, r.live, r.progress]), [['Mile 1', '0.01 mi', '', true, 1]]);
    const paused: GpsLine[] = [...going(800, 600), { t: T0 + 600000, mark: 'pause' }];
    assert.deepStrictEqual(recordingView(paused, live(900), RECOVERY).splits.map((r) => [r.name, r.time, r.vs, r.tone]), [['Mile 1', '0.75 mi', 'Paused', 'live']]);
  });

  test('a finished run: its last part of a mile as a quiet row, and no live row', () => {
    // 1,000 s at 13:20: one mile, then 0.25 mi in 200 s.
    assert.deepStrictEqual(recordingView(finished(800, 1000), over, RECOVERY).splits, [
      { name: 'Mile 1', time: '13:20', climb: '', vs: '±0:00', tone: 'easy', live: false, progress: 0 },
      { name: '0.25 mi', time: '3:20', climb: '', vs: '13:20 pace', tone: 'quiet', live: false, progress: 0 },
    ]);
    assert.deepStrictEqual(recordingView(finished(800, 2400), over, RECOVERY).splits.map((r) => r.name), ['Mile 1', 'Mile 2', 'Mile 3']);
  });

  test('the "vs" column shows only when the session names a target', () => {
    for (const day of [SPEED, REPS]) {
      const v = recordingView(finished(800, 1000), over, day);
      assert.deepStrictEqual([v.vsHead, v.splits[0]!.vs, v.splits[1]!.vs], ['', '', '13:20 pace'], day.kind);
    }
  });

  test('a split carries the barometer\'s change across its mile (D296), and the row of Climb, Cadence and Steps reads the sensors', () => {
    // The barometer reads 0 at the start and 3.048 m (10 ft) from 400 s on; the step counter 0, then 1,500 at 600 s.
    const lines: GpsLine[] = [...going(800, 1000), { t: T0 + 1000, ralt: 0 }, { t: T0 + 400000, ralt: 3.048 }, { t: T0 + 2000, steps: 0 }, { t: T0 + 600000, steps: 1500 }].sort((a, b) => a.t - b.t);
    const v = recordingView(lines, live(1000), RECOVERY);
    // 1,500 steps over the 1,000 moving seconds is 90 a minute.
    assert.deepStrictEqual([v.splits[0]!.climb, v.climb, v.steps, v.cadence], ['+10 ft', '10 ft', '1,500', '90 spm']);
    const bare = recordingView(going(800, 1000), live(1000), RECOVERY);
    assert.deepStrictEqual([bare.climb, bare.cadence, bare.steps, bare.splits[0]!.climb], ['—', '—', '—', '']);
  });
});

describe('native recording screen: the summary (D272 item 4, Amendment 3)', () => {
  test('a run dosed by time or distance: Finished, no Back, Delete then Share then Save to the day', () => {
    const v = recordingView(finished(800, 2400), over, RECOVERY);
    assert.deepStrictEqual([v.state, v.pill, v.back, v.finished, v.saves, v.saveLabel, v.buttons], ['finished', 'Finished', null, true, true, 'Save to Saturday', ['delete', 'share', 'save']]);
    assert.equal(v.coach, 'Save it to Saturday. The miles and the time fill in for you.');
    assert.deepStrictEqual([v.time, v.miles, v.avgPace], ['40:00', '3.00', '13:20']);
  });

  test('a run with no dose saves its miles and its pace, and the coach says those', () => {
    const v = recordingView(finished(800, 2400), over, SPEED);
    assert.deepStrictEqual([v.saves, v.saveLabel, v.buttons, v.coach], [true, 'Save to Thursday', ['delete', 'share', 'save'], 'Save it to Thursday. The miles and the pace fill in for you.']);
  });

  test('a run dosed by reps offers no Save: Back, Delete and Share, and the summary says to log the reps by hand', () => {
    const v = recordingView(finished(800, 2400), over, REPS);
    assert.deepStrictEqual([v.saves, v.back, v.buttons, v.coach], [false, '‹ Back', ['delete', 'share'], 'Kept on this phone. Log the reps by hand for now.']);
  });

  test('a run iOS ended with no finish mark is over at its last line', () => {
    const v = recordingView(going(800, 2400), over, RECOVERY);
    assert.deepStrictEqual([v.state, v.time, v.buttons], ['finished', '40:00', ['delete', 'share', 'save']]);
  });
});

// ── The stored side: the run's day ─────────────────────────────────────────────────────────────────────────────
/** A store that counts its writes. */
function counted(): { store: StateStore; sets: string[]; removes: string[] } {
  const m = memoryStore(), sets: string[] = [], removes: string[] = [];
  return { sets, removes, store: { get: (k) => m.get(k), set: (k, v) => { sets.push(k); m.set(k, v); }, remove: (k) => { removes.push(k); m.remove(k); }, keys: () => m.keys() } };
}
const SAT = { id: RUN, prog: 'p1', week: 3, key: 'sat' };

describe('native recording screen: the day a run belongs to, kept in the app\'s own store', () => {
  test('one key, ia_run_day, holding the run\'s id, its program, its week and its day', () => {
    const { store } = counted();
    assert.equal(RUN_DAY_KEY, 'ia_run_day');
    assert.equal(readRunDay(store), null);
    keepRunDay(store, SAT);
    assert.equal(store.get('ia_run_day'), '{"id":"' + RUN + '","prog":"p1","week":3,"key":"sat"}');
    assert.deepStrictEqual(readRunDay(store), SAT);
    assert.deepStrictEqual(store.keys(), ['ia_run_day']);
  });

  test('keeping the run already kept writes nothing; another run, or another day, takes its place', () => {
    const { store, sets } = counted();
    keepRunDay(store, SAT);
    keepRunDay(store, { ...SAT });
    assert.equal(sets.length, 1);
    for (const next of [{ ...SAT, id: 'run-1' }, { ...SAT, id: 'run-1', prog: 'p2' }, { ...SAT, id: 'run-1', prog: 'p2', week: 4 }, { ...SAT, id: 'run-1', prog: 'p2', week: 4, key: 'sun' }]) {
      keepRunDay(store, next);
      assert.deepStrictEqual(readRunDay(store), next);
    }
    assert.equal(sets.length, 5);
  });

  test('what is stored and is not a run and its day reads as none', () => {
    const { store } = counted();
    for (const junk of ['', 'x', 'null', '[]', '{}', '{"id":"","prog":"p1","week":3,"key":"sat"}', '{"id":7,"prog":"p1","week":3,"key":"sat"}', '{"id":"run-1","week":3,"key":"sat"}', '{"id":"run-1","prog":"p1","week":"3","key":"sat"}', '{"id":"run-1","prog":"p1","week":3}']) {
      store.set('ia_run_day', junk);
      assert.equal(readRunDay(store), null, junk);
    }
  });

  test('saved or deleted, it is removed, and removing nothing writes nothing', () => {
    const { store, removes } = counted();
    clearRunDay(store);
    assert.deepStrictEqual(removes, []);
    keepRunDay(store, SAT);
    clearRunDay(store);
    assert.deepStrictEqual([removes, store.get('ia_run_day')], [['ia_run_day'], null]);
  });

  test('the run of a day is the kept one only for that day of that program', () => {
    const { store } = counted();
    assert.equal(runOfDay(store, 'p1', 3, 'sat'), null);
    keepRunDay(store, SAT);
    assert.deepStrictEqual([runOfDay(store, 'p1', 3, 'sat'), runOfDay(store, 'p2', 3, 'sat'), runOfDay(store, 'p1', 4, 'sat'), runOfDay(store, 'p1', 3, 'sun')], [RUN, null, null, null]);
  });

  test('at launch: kept while its program and its file are there; let go when either is gone', () => {
    const list = (ids: string[]) => { const asked: number[] = []; return { asked, gps: { list: (done: (r: { id: string; bytes: number }[]) => void) => { asked.push(1); done(ids.map((id) => ({ id, bytes: 1 }))); } } }; };
    const phone = (): StateStore => { const s = memoryStore(); writePrograms(s, [{ id: 'p1' }, { id: 'p2' }] as never); keepRunDay(s, SAT); return s; };
    // Its program and its file are there.
    let s = phone(), g = list(['run-9', RUN]);
    settleRunDay(s, g.gps);
    assert.deepStrictEqual([readRunDay(s), g.asked.length], [SAT, 1]);
    // The file is gone (deleted from Past runs, or a backup loaded onto another phone).
    s = phone(); g = list(['run-9']);
    settleRunDay(s, g.gps);
    assert.equal(s.get('ia_run_day'), null);
    // The program is gone: let go without asking the module.
    s = phone(); writePrograms(s, [{ id: 'p2' }] as never); g = list([RUN]);
    settleRunDay(s, g.gps);
    assert.deepStrictEqual([s.get('ia_run_day'), g.asked.length], [null, 0]);
    // A build without the module keeps what it holds; junk is removed; nothing kept asks nothing.
    s = phone(); settleRunDay(s, null);
    assert.deepStrictEqual(readRunDay(s), SAT);
    s = phone(); s.set('ia_run_day', '{}'); g = list([RUN]); settleRunDay(s, g.gps);
    assert.deepStrictEqual([s.get('ia_run_day'), g.asked.length], [null, 0]);
    s = memoryStore(); g = list([RUN]); settleRunDay(s, g.gps);
    assert.deepStrictEqual([s.keys(), g.asked.length], [[], 0]);
  });

  test('at launch: an answer that comes after another run was kept leaves that one alone', () => {
    const s = memoryStore();
    writePrograms(s, [{ id: 'p1' }] as never);
    keepRunDay(s, SAT);
    let answer: ((r: { id: string; bytes: number }[]) => void) | null = null;
    settleRunDay(s, { list: (done) => { answer = done; } });
    keepRunDay(s, { ...SAT, id: 'run-2' });
    answer!([]);
    assert.deepStrictEqual(readRunDay(s), { ...SAT, id: 'run-2' });
  });
});

// ── The rules a run card's screen adds ─────────────────────────────────────────────────────────────────────────
/** The module, by IAGps.swift's rules, as far as these rules reach it: every call made, in order. */
function plugin(files: Record<string, string> = {}, liveId: string | null = null) {
  const calls: string[] = [];
  const st = { recording: liveId !== null, paused: false, id: liveId };
  let on: ((e: GpsEvent) => void) | null = null;
  const gps: GpsBridge = {
    listen(f) { calls.push('listen'); on = f; },
    warm() { calls.push('warm'); },
    cool() { calls.push('cool'); },
    start() { calls.push('start'); },
    pause() { calls.push('pause'); },
    resume() { calls.push('resume'); },
    finish(done) { calls.push('finish'); const id = st.id!; st.id = null; st.recording = false; done(id); },
    status(done) { calls.push('status'); done({ ...st }); },
    list(done) { calls.push('list'); done(Object.keys(files).sort().reverse().map((id) => ({ id, bytes: files[id]!.length }))); },
    read(id, done, fail) { calls.push('read ' + id); if (id in files) done(files[id]!); else if (fail) fail('no such run'); },
    remove(id, done, fail) {
      calls.push('remove ' + id);
      if (!(id in files) || id === st.id) { if (fail) fail('that run cannot be deleted'); return; }
      delete files[id];
      done();
    },
  };
  return { gps, calls, st, files, send: (e: GpsEvent): void => { assert.ok(on, 'the screen listens before an event comes'); on(e); } };
}

/** A run card's screen over a module: Saturday of week 3 of program p1. */
function screen(p: ReturnType<typeof plugin>, opts: { agree?: boolean; store?: StateStore } = {}) {
  const st: RecorderState = newRecorderState();
  const seen = { draws: 0, closed: 0, asked: [] as string[], left: [] as RecordAfter[] };
  const store = opts.store || memoryStore();
  const d: RecordingDeps = {
    gps: p.gps,
    share: null,
    ask: (text, yes) => { seen.asked.push(text); if (opts.agree !== false) yes(); },
    draw: () => { recordingKept(st, d); seen.draws++; },
    closed: () => { seen.closed++; },
    store,
    session: { store, prog: { id: 'p1', weeks: {} }, week: 3, dayKey: 'sat' },
    cardio: null,
    day: RECOVERY,
    left: (after) => { seen.left.push(after); },
  };
  return { st, d, seen, store };
}

describe('native recording screen: a run kept with its day', () => {
  test('with no run kept it opens as the recorder does: the channel, location on, what the module holds', () => {
    const p = plugin({ [RUN]: file(finished(800, 2400)) });
    const { st, d, store } = screen(p);
    recordingOpened(st, d);
    assert.deepStrictEqual(p.calls, ['listen', 'warm', 'status', 'list', 'read ' + RUN]);
    assert.deepStrictEqual([st.runId, st.live, st.lines.length, store.keys()], [null, false, 0, []]);
  });

  test('Start: once the module names the run it is kept with this day, and never before', () => {
    const p = plugin();
    const { st, d, store } = screen(p);
    recordingOpened(st, d);
    p.st.recording = true; p.st.id = null;
    p.send({ type: 'mark', line: { t: T0, mark: 'start' } });
    assert.equal(store.get('ia_run_day'), null, 'live, and not yet named');
    p.st.id = RUN;
    recorderEvent(st, d, { type: 'mark', line: { t: T0, mark: 'start' } });
    assert.deepStrictEqual(readRunDay(store), { id: RUN, prog: 'p1', week: 3, key: 'sat' });
  });

  test('a finished run on the screen is not kept again by a later draw', () => {
    const p = plugin({ [RUN]: file(finished(800, 2400)) });
    const { st, d, store } = screen(p);
    recordingOpened(st, d);
    st.runId = RUN; st.lines = finished(800, 2400);
    d.draw();
    assert.deepStrictEqual(store.keys(), []);
  });

  test('a run kept for this day and no longer recording opens as its summary, read from its file', () => {
    const store = memoryStore();
    keepRunDay(store, SAT);
    const p = plugin({ [RUN]: file(going(800, 2400)) });
    const { st, d } = screen(p, { store });
    st.message = 'old';
    recordingOpened(st, d);
    assert.deepStrictEqual([st.runId, st.live, st.message], [RUN, false, '']);
    const v = recordingView(st.lines, { auth: st.auth, lastFix: st.lastFix, live: st.live }, RECOVERY);
    assert.deepStrictEqual([v.state, v.miles, v.buttons], ['finished', '3.00', ['delete', 'share', 'save']]);
    assert.deepStrictEqual(readRunDay(store), SAT, 'still kept until it is saved or deleted');
  });

  test('a kept run whose file is gone is let go, and the screen stands at Start', () => {
    const store = memoryStore();
    keepRunDay(store, SAT);
    const p = plugin({});
    const { st, d } = screen(p, { store });
    recordingOpened(st, d);
    assert.deepStrictEqual([st.runId, store.get('ia_run_day')], [null, null]);
  });

  test('a run kept for another day is not opened here', () => {
    const store = memoryStore();
    keepRunDay(store, { ...SAT, key: 'sun' });
    const p = plugin({ [RUN]: file(going(800, 2400)) });
    const { st, d } = screen(p, { store });
    recordingOpened(st, d);
    assert.equal(st.runId, null);
    assert.ok(!p.calls.includes('read ' + RUN) || p.calls.filter((c) => c === 'read ' + RUN).length === 1, 'read once, for Past runs alone');
  });

  test('while the module records, the kept run is the live one: read back once, by the recorder\'s own resync', () => {
    const store = memoryStore();
    keepRunDay(store, SAT);
    const p = plugin({ [RUN]: file(going(800, 600)) }, RUN);
    const { st, d } = screen(p, { store });
    recordingOpened(st, d);
    assert.deepStrictEqual([st.live, st.runId], [true, RUN]);
    assert.equal(p.calls.filter((c) => c === 'read ' + RUN).length, 1);
  });
});

describe('native recording screen: Back, Delete, and the door', () => {
  test('Back before Start closes; while a run goes it is Minimize: the screen closes and the run stays kept', () => {
    const p = plugin();
    const a = screen(p);
    recordingBack(a.st, a.d);
    assert.deepStrictEqual([a.seen.closed, a.store.keys()], [1, []]);
    const store = memoryStore();
    keepRunDay(store, SAT);
    const b = screen(plugin({ [RUN]: file(going(800, 600)) }, RUN), { store });
    recordingOpened(b.st, b.d);
    recordingBack(b.st, b.d);
    assert.deepStrictEqual([b.seen.closed, readRunDay(store)], [1, SAT]);
  });

  test('Back from a summary (a run the recorder does not save) closes and lets the run go of its day; its file stays', () => {
    const store = memoryStore();
    keepRunDay(store, SAT);
    const p = plugin({ [RUN]: file(finished(800, 2400)) });
    const { st, d, seen } = screen(p, { store });
    recordingOpened(st, d);
    recordingBack(st, d);
    assert.deepStrictEqual([seen.closed, store.get('ia_run_day'), Object.keys(p.files)], [1, null, [RUN]]);
  });

  test('Delete asks D267\'s question; a yes deletes the file, lets the run go and closes with its toast after', () => {
    const store = memoryStore();
    keepRunDay(store, SAT);
    const p = plugin({ [RUN]: file(finished(800, 2400)) });
    const { st, d, seen } = screen(p, { store });
    recordingOpened(st, d);
    recordingDelete(st, d);
    assert.deepStrictEqual(seen.asked, ['Delete this run? It cannot come back.']);
    assert.deepStrictEqual([Object.keys(p.files), store.get('ia_run_day'), seen.left, seen.closed], [[], null, [{ toast: 'Run deleted.', logged: null }], 0]);
  });

  test('a no leaves the run, its day and the screen; a run that cannot be deleted says why and stays kept', () => {
    const store = memoryStore();
    keepRunDay(store, SAT);
    const p = plugin({ [RUN]: file(finished(800, 2400)) });
    const no = screen(p, { store, agree: false });
    recordingOpened(no.st, no.d);
    recordingDelete(no.st, no.d);
    assert.deepStrictEqual([Object.keys(p.files), readRunDay(store), no.seen.left, no.st.runId], [[RUN], SAT, [], RUN]);
    const yes = screen(p, { store });
    recordingOpened(yes.st, yes.d);
    delete p.files[RUN];
    recordingDelete(yes.st, yes.d);
    assert.deepStrictEqual([yes.st.message, readRunDay(store), yes.seen.left], ['that run cannot be deleted', SAT, []]);
  });

  test('Save does nothing while a run goes, and nothing with no run on the screen', () => {
    const p = plugin({ [RUN]: file(going(800, 600)) }, RUN);
    const { st, d, seen, store } = screen(p);
    recordingOpened(st, d);
    recordingSave(st, d, 7, T0);
    const none = screen(plugin());
    recordingSave(none.st, none.d, null, T0);
    assert.deepStrictEqual([seen.left, none.seen.left, none.store.keys(), store.keys()], [[], [], [], ['ia_run_day']]);
  });

  test('Record run\'s door: it opens, but not while another day\'s kept run is still recording', () => {
    const at = { prog: 'p1', week: 3, key: 'sat' };
    const tap = (store: StateStore, p: ReturnType<typeof plugin>) => { const got = { opened: 0, said: [] as string[] }; recordDoor(store, p.gps, at, () => { got.opened++; }, (t) => { got.said.push(t); }); return got; };
    // Nothing kept, and the run kept for this very day: it opens without asking the module.
    let p = plugin();
    assert.deepStrictEqual([tap(memoryStore(), p), p.calls], [{ opened: 1, said: [] }, []]);
    let store = memoryStore(); keepRunDay(store, SAT); p = plugin({}, RUN);
    assert.deepStrictEqual([tap(store, p), p.calls], [{ opened: 1, said: [] }, []]);
    // Another day's run, still recording: whose run is going, and nothing opens.
    for (const other of [{ ...SAT, key: 'sun' }, { ...SAT, week: 4 }, { ...SAT, prog: 'p2' }]) {
      store = memoryStore(); keepRunDay(store, other); p = plugin({}, RUN);
      assert.deepStrictEqual(tap(store, p), { opened: 0, said: [(other.key === 'sun' ? 'Sunday' : 'Saturday') + '’s run is still going.'] }, JSON.stringify(other));
    }
    // Another day's run that is over, or a different run recording: it opens.
    store = memoryStore(); keepRunDay(store, { ...SAT, key: 'sun' });
    assert.deepStrictEqual(tap(store, plugin()), { opened: 1, said: [] });
    assert.deepStrictEqual(tap(store, plugin({}, 'run-2')), { opened: 1, said: [] });
    assert.deepStrictEqual([stillGoing('mon'), stillGoing('thu')], ['Monday’s run is still going.', 'Thursday’s run is still going.']);
  });
});

// ── The screen, as it is drawn ─────────────────────────────────────────────────────────────────────────────────
describe('native recording screen: the screen, top to bottom, as R2 over R3', () => {
  const rec = read('src', 'run-recorder', 'RecordingScreen.tsx');
  const app = read('src', 'App.tsx');

  test('the parts stand in the board\'s order, with the workout above the clock (D278) and D296\'s row under the splits', () => {
    const order = ['testID="rec-top"', 'testID="rec-back"', 'testID="rec-pill"', 'testID="rec-scroll"', 'testID="rec-over"', 'testID="rec-title"', 'testID="rec-gps"', 'testID="rec-denied"', 'testID="rec-message"',
      'testID="rec-workout"', 'testID="rec-ring"', 'testID="rec-time"', 'testID="rec-of"', 'testID="rec-miles"', 'testID="rec-avg-pace"', '{view.guard && <Guard g={view.guard} p={p} />}', 'testID="rec-totals"',
      'testID="rec-splits"', 'testID="rec-vs"', 'testID="rec-nosplits"', 'testID="rec-motion"', 'testID="rec-effort"', 'testID="rec-effort-slider"', 'testID="rec-coach"', 'testID="rec-foot"', 'testID="rec-nophone"'];
    const at = order.map((o) => rec.indexOf(o));
    at.forEach((i, n) => assert.ok(i > 0, 'the screen draws ' + order[n]));
    assert.deepStrictEqual([...at].sort((a, b) => a - b), at);
  });

  test('each tap goes to its rule, and each part that comes and goes follows the words', () => {
    for (const part of [
      'onPress={() => recordingBack(st, d)}', "if (b === 'save') recordingSave(st, d, effort, Date.now());", "else if (b === 'delete') recordingDelete(st, d);", 'else recorderPress(st, d, b);',
      '{view.back !== null && (', "{view.gps !== '' && (", "{view.denied !== '' && <Text testID=\"rec-denied\"", "{st.message !== '' && <Text testID=\"rec-message\"", '{rec.workout && <View testID="rec-workout" style={s.workout}><Cardio c={rec.workout} p={p} /></View>}',
      '{view.totalsOnly && (', '{view.splits.length === 0 && <Text testID="rec-nosplits"', '{view.finished && (', "{view.coach !== '' && <Text testID=\"rec-coach\"", '{offersHandLog(st, heading) && (',
      '<Pressable testID="rec-nophone" accessibilityRole="button" onPress={onHandLog} style={s.nophone}>', '{RECORDER_COPY.noPhone}',
      'const view = recordingView(st.lines, { auth: st.auth, lastFix: st.lastFix, live: st.live, now }, d.day);',
      "{b === 'save' ? view.saveLabel : RECORDING_LABEL[b]}", '{g.capAt !== null && <View', "{g.mark !== null && <View testID=\"rec-guard-mark\"", "{g.line !== '' && <Text testID=\"rec-guard-line\"",
    ]) assert.ok(rec.includes(part), part);
  });

  test('Start waits for the first fix: drawn sunk, and not a button that can be pressed', () => {
    assert.ok(rec.includes("if (b === 'start' && view.startOff) {\n              return <View key={b} testID=\"rec-start\" accessibilityRole=\"button\" accessibilityState={{ disabled: true }} style={[s.prime, { backgroundColor: p.surface2 }]}><Text style={[s.primeText, { color: p.muted }]}>{RECORDING_LABEL.start}</Text></View>;"));
  });

  test('the Effort slider is the hand log\'s own, untouched until moved: it reads Not set and hands Save nothing', () => {
    assert.ok(rec.includes('const [effort, setEffort] = useState<number | null>(null);'));
    assert.ok(rec.includes('{effort === null ? RECORDING_COPY.effortUnset : String(effort)}'));
    assert.ok(rec.includes('<Slider testID="rec-effort-slider" label={RECORDING_COPY.effortLabel} p={p} value={effort === null ? 5 : effort} onChange={setEffort} />'));
    const sheet = read('src', 'day-detail', 'SessionSheet.tsx');
    assert.ok(sheet.includes("export function Slider({ p, value, onChange, testID, label = 'How hard was it, 1 to 10' }"));
    assert.ok(sheet.includes('<Slider testID="sheet-slider" p={p} value={+form.rpe || 5} onChange={slid} />'), 'the hand log\'s slider keeps its own name and words');
  });

  test('the run it records for is read off the card\'s day: its name, its kind, Race Day, and the dose the hand log reads', () => {
    assert.ok(rec.includes("  const kind = (rec.cardio && rec.cardio.subtype) || '';\n  return { dayName: DAY_NAME[rec.key] || '', kind, race: /RACE DAY/.test(kind), dose: doseFromCardio(rec.cardio) };"));
    assert.ok(rec.includes('      session: { store, prog: rec.prog, week: rec.week, dayKey: rec.key },\n      cardio: rec.cardio,\n      day: recordDay(rec),'));
  });

  test('every draw keeps a live run with its day; it opens by the card\'s rule and reads the run back when the app returns', () => {
    assert.ok(rec.includes('draw: () => { recordingKept(st, d); if (shown.current) setDraws((n) => n + 1); },'));
    assert.ok(rec.includes('    recordingOpened(st, d);\n    const tick = setInterval(() => setNow(Date.now()), 1000);'));
    assert.ok(rec.includes("const front = AppState.addEventListener('change', (s) => { if (s === 'active') recorderResync(st, d); });"));
    assert.ok(rec.includes('      shown.current = false;\n      clearInterval(tick);\n      front.remove();\n      gps.quiet();\n      recorderGone(d);'));
    assert.ok(rec.includes("ask: (text, yes) => Alert.alert(ASK_TITLE, text, [{ text: 'Cancel', style: 'cancel' }, { text: 'OK', onPress: yes }]),"), 'D267\'s confirm, as the test bench asks it');
  });

  test('the ring is the board\'s: 200 across on a radius of 88, its line 12, filled from the top', () => {
    assert.ok(rec.includes('const RING = { size: 200, r: 88, line: 12, round: 2 * Math.PI * 88 } as const;'));
    assert.ok(rec.includes('strokeDasharray={[view.ring * RING.round, RING.round]} transform="rotate(-90 100 100)" />'));
    assert.ok(rec.includes('<View style={[s.clock, view.dim && s.dim]}>') && rec.includes('  dim: { opacity: 0.45 },'));
  });

  test('the sizes are the board\'s, in the weights Helvetica Neue has', () => {
    for (const part of [
      "  back: { height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1.5, justifyContent: 'center' },",
      "  pill: { marginLeft: 'auto', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999 },",
      "  time: { fontFamily: DISPLAY, fontSize: 54, fontWeight: '700', letterSpacing: -2.7, lineHeight: 51.3, paddingTop: 5.7, marginBottom: -5.7, fontVariant: ['tabular-nums'] },",
      "  card: { borderRadius: 24 },",
      "  bar: { flexDirection: 'row', height: 12, borderRadius: 999, overflow: 'hidden' },",
      "  dot: { position: 'absolute', top: -5, width: 22, height: 22, marginLeft: -11, borderRadius: 11, borderWidth: 4 },",
      "  rowCols: { minHeight: 48 },",
      "  progress: { height: 4, marginTop: -6, marginBottom: 10, borderRadius: 999, overflow: 'hidden' },",
      "  prime: { flex: 1, height: 56, borderRadius: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },",
      "  ghost: { flex: 1, height: 56, borderRadius: 28, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },",
    ]) assert.ok(rec.includes(part), part);
    assert.doesNotMatch(rec, /fontWeight: '(600|800)'/);
  });

  test('each line stands where WebKit lays the board\'s, as measured beside it (tests/measure/native-recording-screen_look.md)', () => {
    // Typed from the measure: the top row 44 with or without Back, the state pill 35 tall, the name 3.7 and the clock
    // 5.7 lower in their lines, a figure 3.6 lower under its label, 1.3 more under the guard's head, over its line and
    // under the splits' heading, and the slider taking 24 of its card.
    for (const part of [
      "  top: { paddingHorizontal: 20 },",
      "  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },",
      "  pillText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700', lineHeight: 19 },",
      "  title: { fontFamily: DISPLAY, fontSize: 30, fontWeight: '700', letterSpacing: -0.9, lineHeight: 31.5, marginTop: 2, paddingTop: 3.7, marginBottom: -3.7 },",
      "  num: { fontFamily: DISPLAY, fontSize: 30, fontWeight: '700', letterSpacing: -0.9, lineHeight: 30, marginTop: 4, paddingTop: 3.6, marginBottom: -2.3, fontVariant: ['tabular-nums'] },",
      "  guardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 1.3 },",
      "  guardLine: { marginTop: 9.3 },",
      "  colsHead: { paddingBottom: 9.4 },",
      "  noSplits: { fontFamily: TEXT, fontSize: 15, paddingTop: 11, paddingBottom: 15.1 },",
      // Ran without the phone?, as the test bench's screen drew it for a run card: at least 44 tall, underlined.
      "  nophone: { alignSelf: 'center', minHeight: 44, paddingVertical: 10, paddingHorizontal: 4, justifyContent: 'center' },",
      "  nophoneText: { fontFamily: TEXT, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },",
      "  effort: { paddingTop: 16, paddingHorizontal: 20, paddingBottom: 19.4 },",
      "  sliderRow: { flexDirection: 'row', marginTop: -9, marginBottom: -7 },",
    ]) assert.ok(rec.includes(part), part);
    assert.ok(rec.includes('        <View style={s.topRow}>\n          {view.back !== null && ('), 'Back and the pill stand in the row of 44, under the safe area\'s room');
  });

  test('the state pill: signal while it records, green when ready and when done, quiet while it waits and while paused', () => {
    assert.ok(rec.includes("  if (state === 'recording') return { bg: 'rgba(' + p.signalRgb + ',0.18)', fg: p.signal };\n  if (state === 'ready' || state === 'finished') return { bg: tint(p.green, 0.15), fg: p.green };\n  return { bg: p.border, fg: state === 'paused' ? p.text : p.muted };"));
  });

  test('the live mile\'s dot holds still under Reduce Motion', () => {
    assert.ok(rec.includes('    if (calm) return;\n    const loop = Animated.loop(Animated.sequence(['));
    assert.ok(rec.includes('{row.live && <Pulse color={p.signal} calm={calm} />}'));
  });

  test('the app reads the kept run once as it launches, and after Save or Delete says the toast once the recorder has closed', () => {
    assert.ok(app.includes('  useEffect(() => { settleRunDay(phoneStore, GPS); }, []);'));
    assert.ok(app.includes('          onAfter={(after) => { say(after.toast); if (after.logged) logged(after.logged.prog, after.logged.week, after.logged.key); }} />'), 'and the mile nudge is judged on a saved run as on a logged one (D274)');
    const opening = read('src', 'run-recorder', 'RecordOpening.tsx');
    assert.ok(opening.includes('      onLeave={(after) => way.current.close(() => way.current.onAfter(after))}'), 'what follows lands after the close (Amendment 2)');
    assert.ok(opening.includes('    const done = (): void => { onClose(); if (then) then(); };'));
  });
});
