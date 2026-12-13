// Save to the day in the Expo app's recording screen (MIGRATION.md phase 4; D272 P-RECORDRUN item 4 with Amendment 3,
// docs/decisions/gps-recording.md), on real programs through the beta's own launch: a recorded run's entry is one
// the hand log could have written. Each saved entry is checked two ways. Its fields are typed here by hand from the
// ruling's oracles (2,700 s moving over 3.379 mi is 45.00 min and 3.38 mi, and 45.00 × 60 ÷ 3.38 = 798.8 s a mile,
// 13:19; 4,800 s over 6.2 mi is 80.00 min, 6.20 mi and 774.2 s, 12:54; 1,800 s over 3.3 mi is 545.5 s, 9:05). And
// the same numbers typed into the hand log on a second copy of the same phone leave every stored key equal, but for
// the one field the recorder adds: the run's file id.
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored and showed at every step is
// in tests/snapshots/walks/integration-native-recording-screen.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). It starts from both apps launched on one set of keys (support/native-deck-swap.ts both); the
// page's half is support/native-run-day-page.ts with support/native-launch-page.ts, booted only under
// UPDATE_WALKS=page, where every comparison is made live against the page as before and the record is written; from
// the record each launch the page made is replayed where it fell. The day a walk picks from the page's own program is
// the record's, and is read again on the beta's grid.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { type Cfg, runLogFields } from '@ia/core';
import { dayStoreKey, readDayLogs, writeDayLogs } from '@ia/core/engine/state-day-log.ts';
import { type StateStore, memoryStore } from '@ia/core/engine/state-store.ts';
import { cardioLogOf, logCardio, setNode, swapSport } from '../../frontends/native/src/day-detail/cardio-log.ts';
import { type SheetProgram, logOf, sheetView } from '../../frontends/native/src/day-detail/sheet-screen.ts';
import { type CardioDay, doseFromCardio } from '../../frontends/native/src/day-detail/sheet-readers.ts';
import { formOf } from '../../frontends/native/src/day-detail/sheet-writes.ts';
import type { DeckProgram } from '../../frontends/native/src/deck/deck-screen.ts';
import type { Session } from '../../frontends/native/src/deck/deck-writes.ts';
import { keepRunDay, readRunDay, saveRun } from '../../frontends/native/src/run-recorder/record-writes.ts';
import { newRecorderState } from '../../frontends/native/src/run-recorder/recorder-screen.ts';
import { DAY_NAME, dayGuard, recordingView } from '../../frontends/native/src/run-recorder/recording-model.ts';
import { type RecordAfter, type RecordingDeps, recordingSave } from '../../frontends/native/src/run-recorder/recording-rules.ts';
import type { GpsLine } from '../../frontends/native/src/run-recorder/run-recorder-model.ts';
import { runLine } from '../../frontends/native/src/this-week/week-view-model.ts';
import { fixtures } from '../support/core-engine.ts';
import { PROGRAMS } from '../support/programs.ts';
import { both } from '../support/native-deck-swap.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';
const MILE = 1609.344;
const NOW = Date.UTC(2026, 10, 30, 15, 0, 0);
const RUN = 'run-1764514800000';

type Day = { rest?: boolean; cardio?: (CardioDay & { dose?: { k?: string; cap?: number; tgt?: number } | null }) | null };


const T = walkTape('integration/native-recording-screen');
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phones, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-run-day-page.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

/** A phone on the first day of `cfg`'s program whose run `want` picks, the beta's own store and grid over its keys. */
function onRun(cfg: Cfg, want: (c: NonNullable<Day['cardio']>) => boolean) {
  const isRun = (day: Day | null | undefined): boolean => !!day && !day.rest && !!day.cardio && String(day.cardio.type).toLowerCase() === 'run' && want(day.cardio);
  const found = PAGE ? PAGE.firstDay(cfg, CREATED, (day: Day | null) => isRun(day)) : null;
  const at = T.input('the run\'s day, as the page\'s program holds it', () => (found ? found.at : null));
  if (!at) throw new Error('no such run');
  const { store, grid } = both(T, PAGE, found ? found.phone : null);
  const w = at.week, d = at.d;
  const day = grid.weeks[w]![d] as unknown as Day;
  assert.ok(isRun(day), 'the beta\'s grid holds that run on the day the page picked');
  return { store, grid, week: w, d, cardio: day.cardio!, s: { store, prog: grid, week: w, dayKey: d } as Session };
}

/** A second copy of the phone: the same keys in a store of its own, the same grid. */
function twin(store: StateStore, grid: DeckProgram, week: number, d: string): Session {
  const copy = memoryStore();
  for (const k of store.keys()) copy.set(k, store.get(k)!);
  return { store: copy, prog: JSON.parse(JSON.stringify(grid)) as DeckProgram, week, dayKey: d };
}
const dump = (store: StateStore): Record<string, string> => Object.fromEntries(store.keys().sort().map((k) => [k, store.get(k)!]));
const entry = (s: Session): Record<string, unknown> => (readDayLogs(s.store, s.prog.id) as unknown as Record<string, Record<string, unknown>>)[dayStoreKey(s.week, s.dayKey)]!;

/** The hand log on a session: its form and its card as a draw leaves them. */
function handLog(s: Session, cardio: CardioDay, now: number) {
  const v = sheetView(s.store, s.prog as unknown as SheetProgram, s.week, s.dayKey, now)!;
  return { form: formOf(logOf(v)), card: cardioLogOf(logOf(v), cardio, v.dose) };
}

/** The same numbers typed into the hand log and logged, on the twin. */
function typed(s: Session, cardio: CardioDay, nodes: Record<string, string>, now: number): void {
  const { form, card } = handLog(s, cardio, now);
  assert.equal(logCardio(s, { ...form, nodes: { ...form.nodes, ...nodes } }, card, now), 'Run logged ✓');
}

/** Every key equal between the recorder's store and the hand log's, once the run's file id is taken off the entry. */
function sameButTheId(saved: Session, hand: Session): void {
  const a = dump(saved.store), b = dump(hand.store);
  const logs = 'ia_logs_' + saved.prog.id;
  const mine = JSON.parse(a[logs]!) as Record<string, Record<string, unknown>>;
  delete mine[dayStoreKey(saved.week, saved.dayKey)]!['run_gps'];
  assert.deepStrictEqual(mine, JSON.parse(b[logs]!));
  delete a[logs]; delete b[logs];
  assert.deepStrictEqual(a, b, 'every other key, the day\'s snapshot and its settled parts with them');
}

const byTime = (c: NonNullable<Day['cardio']>): boolean => !!c.dose && c.dose.k === 'time' && !!c.dose.cap && c.subtype === 'Recovery Run';
const byDist = (c: NonNullable<Day['cardio']>): boolean => !!c.dose && c.dose.k === 'dist' && /^Long Run/.test(c.subtype || '');
const noDose = (c: NonNullable<Day['cardio']>): boolean => doseFromCardio(c) === null;
const byReps = (c: NonNullable<Day['cardio']>): boolean => !!c.dose && (c.dose.k === 'reps_dist' || c.dose.k === 'reps_time');

describe('Save to the day writes the hand log\'s own entry', () => {
  test('a Recovery Run by time: the minutes, the miles, the pace the hand log derives, and the run\'s file id', () => {
    const { store, grid, week, d, cardio, s } = onRun(fixtures.HALF_MANNY, byTime);
    const hand = twin(store, grid, week, d);
    assert.deepStrictEqual(dayGuard({ dayName: '', kind: cardio.subtype || '', race: false, dose: doseFromCardio(cardio) }), { kind: 'mile', tgt: cardio.dose!.tgt, cap: cardio.dose!.cap }, 'the day the guard was ruled on');
    assert.equal(saveRun(s, cardio, { movingS: 2700, distanceM: 3.379 * MILE }, null, RUN, NOW), true);
    const e = entry(s);
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['run_gps'], e['rpe'], e['ts'], e['week']], ['45.00', '3.38', '13:19/mi', RUN, '', NOW, week]);
    assert.deepStrictEqual([e['run_reps'], e['run_rep_time'], e['bike_mins'], e['swim_yards'], e['swapFrom'], e['swapTo']], ['', '', '', '', '', '']);
    typed(hand, cardio, { log_run_mins: '45.00', log_run_dist: '3.38' }, NOW);
    sameButTheId(s, hand);
    // The run card's done row reads it as it reads a typed run.
    assert.equal(runLine(e as never), '3.38 mi · 45:00 · 13:19/mi');
    assert.equal(runLogFields(2700, 3.379 * MILE, cardio.dose as never)!.run_pace, e['run_pace'], 'core names the pace the writer derives');
  });

  test('the stored pace is the one the hand log derives from the stored fields', () => {
    // 2,700 s over 3.3749 mi: 45.00 and 3.37 are stored, and 2,700 / 3.37 is 801.2 s a mile, 13:21.
    const { cardio, s } = onRun(fixtures.HALF_MANNY, byTime);
    assert.equal(saveRun(s, cardio, { movingS: 2700, distanceM: 3.3749 * MILE }, null, RUN, NOW), true);
    assert.deepStrictEqual([entry(s)['run_dist'], entry(s)['run_mins'], entry(s)['run_pace']], ['3.37', '45.00', '13:21/mi']);
    assert.equal(runLogFields(2700, 3.3749 * MILE, cardio.dose as never)!.run_pace, '13:21/mi');
  });

  test('a day whose stored grid carries no dose saves by the dose the hand log reads from its text', () => {
    // A grid built before the engine wrote doses: the hand log parses "N min" out of the session's words, shows Time
    // and Miles, and Save fills those two.
    const { cardio, s } = onRun(fixtures.HALF_MANNY, byTime);
    const old = { ...cardio, dose: null };
    assert.equal(saveRun(s, old, { movingS: 2700, distanceM: 3.379 * MILE }, null, RUN, NOW), true);
    const e = entry(s);
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace']], ['45.00', '3.38', '13:19/mi']);
  });

  test('a day saved a second time carries the second run\'s file', () => {
    const { cardio, s } = onRun(fixtures.HALF_MANNY, byTime);
    saveRun(s, cardio, { movingS: 2700, distanceM: 3.379 * MILE }, null, RUN, NOW);
    saveRun(s, cardio, { movingS: 1800, distanceM: 2.25 * MILE }, null, 'run-1764600000000', NOW + 1000);
    assert.deepStrictEqual([entry(s)['run_gps'], entry(s)['run_mins'], entry(s)['run_dist']], ['run-1764600000000', '30.00', '2.25']);
  });

  test('a Long Run by distance saves the same three', () => {
    const { store, grid, week, d, cardio, s } = onRun(fixtures.HALF_MANNY, byDist);
    const hand = twin(store, grid, week, d);
    assert.equal(saveRun(s, cardio, { movingS: 4800, distanceM: 6.2 * MILE }, null, RUN, NOW), true);
    const e = entry(s);
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['run_gps']], ['80.00', '6.20', '12:54/mi', RUN]);
    typed(hand, cardio, { log_run_mins: '80.00', log_run_dist: '6.20' }, NOW);
    sameButTheId(s, hand);
  });

  test('a Speed Run, which has no dose: the miles and a typed pace, and no time', () => {
    const { store, grid, week, d, cardio, s } = onRun(fixtures.HALF_MANNY, noDose);
    assert.match(cardio.subtype || '', /^Speed Run/);
    const hand = twin(store, grid, week, d);
    assert.equal(saveRun(s, cardio, { movingS: 1800, distanceM: 3.3 * MILE }, null, RUN, NOW), true);
    const e = entry(s);
    assert.deepStrictEqual([e['run_dist'], e['run_pace'], e['run_mins'], e['run_gps']], ['3.30', '9:05', '', RUN]);
    typed(hand, cardio, { log_run_dist: '3.30', log_run_pace: '9:05' }, NOW);
    sameButTheId(s, hand);
    assert.equal(runLine(e as never), '3.3 mi · 9:05/mi');
  });

  test('the effort is stored only once the slider was moved (D219), and what the entry held rides the save', () => {
    const moved = onRun(fixtures.HALF_MANNY, byTime);
    assert.equal(saveRun(moved.s, moved.cardio, { movingS: 2700, distanceM: 3.379 * MILE }, 7, RUN, NOW), true);
    assert.equal(entry(moved.s)['rpe'], '7');
    // An entry that already holds an effort, a note and a set draft: an untouched slider carries the effort.
    const kept = onRun(fixtures.HALF_MANNY, byTime);
    const logs = readDayLogs(kept.s.store, kept.s.prog.id) as unknown as Record<string, Record<string, unknown>>;
    logs[dayStoreKey(kept.week, kept.d)] = { rpe: '4', notes: 'Legs heavy.', sets: { squat: { r: ['5'], w: ['135'], L: 'lb' } }, week: kept.week, ts: 1 };
    writeDayLogs(kept.s.store, kept.s.prog.id, logs as never);
    assert.equal(saveRun(kept.s, kept.cardio, { movingS: 2700, distanceM: 3.379 * MILE }, null, RUN, NOW), true);
    const e = entry(kept.s);
    assert.deepStrictEqual([e['rpe'], e['notes'], e['sets'], e['run_mins'], e['run_gps']], ['4', 'Legs heavy.', { squat: { r: ['5'], w: ['135'], L: 'lb' } }, '45.00', RUN]);
  });

  test('a run dosed by reps is not saved, and a run with nothing to log is not: the store is left as it was', () => {
    let reps: ReturnType<typeof onRun> | null = null;
    for (const cfg of Object.values(PROGRAMS)) { try { reps = onRun(cfg, byReps); break; } catch { /* the next program */ } }
    assert.ok(reps, 'a program of the lattice has a run by reps');
    const before = dump(reps.store);
    assert.equal(saveRun(reps.s, reps.cardio, { movingS: 1800, distanceM: 3.3 * MILE }, 6, RUN, NOW), false);
    assert.deepStrictEqual(dump(reps.store), before);
    const short = onRun(fixtures.HALF_MANNY, byTime);
    const was = dump(short.store);
    assert.equal(saveRun(short.s, short.cardio, { movingS: 600, distanceM: 5 }, 6, RUN, NOW), false, 'no hundredth of a mile');
    assert.equal(saveRun(short.s, short.cardio, { movingS: 0, distanceM: 3.3 * MILE }, 6, RUN, NOW), false, 'no second');
    assert.deepStrictEqual(dump(short.store), was);
  });
});

describe('a saved run is edited like a typed one, and keeps its file', () => {
  test('a later edit of the hand log keeps the id on the entry', () => {
    const { week, d, cardio, s } = onRun(fixtures.HALF_MANNY, byTime);
    saveRun(s, cardio, { movingS: 2700, distanceM: 3.379 * MILE }, null, RUN, NOW);
    const { form, card } = handLog(s, cardio, NOW + 1000);
    assert.deepStrictEqual([form.nodes['log_run_mins'], form.nodes['log_run_dist']], ['45.00', '3.38'], 'the hand log opens on the recorded numbers');
    setNode(s, form, card, 'log_run_dist', '3.50', NOW + 1000);
    const e = entry(s);
    assert.deepStrictEqual([e['run_dist'], e['run_mins'], e['run_gps'], e['ts'], e['week']], ['3.50', '45.00', RUN, NOW + 1000, week]);
    assert.equal(d, s.dayKey);
  });

  test('a sport swap parks the id with the run\'s fields, and the swap back brings it home', () => {
    const { cardio, s } = onRun(fixtures.HALF_MANNY, byTime);
    saveRun(s, cardio, { movingS: 2700, distanceM: 3.379 * MILE }, null, RUN, NOW);
    const { form, card } = handLog(s, cardio, NOW + 1000);
    const away = swapSport(s, form, card, 'bike', NOW + 1000);
    let e = entry(s);
    assert.equal('run_gps' in e, false, 'off the entry while the day is a ride');
    assert.deepStrictEqual((e['parked'] as Record<string, Record<string, string>>)['run'], { run_dist: '3.38', run_pace: '13:19/mi', run_mins: '45.00', run_reps: '', run_rep_time: '', run_gps: RUN });
    swapSport(s, away.form, away.log, 'run', NOW + 2000);
    e = entry(s);
    assert.deepStrictEqual([e['run_gps'], e['run_mins'], e['run_dist'], 'parked' in e], [RUN, '45.00', '3.38', false]);
  });

  test('a day whose log had been swapped to a ride is brought back to the run by Save, and the ride\'s minutes park', () => {
    const { cardio, s } = onRun(fixtures.HALF_MANNY, byTime);
    const { form, card } = handLog(s, cardio, NOW);
    const ride = swapSport(s, form, card, 'bike', NOW);
    assert.equal(logCardio(s, { ...ride.form, nodes: { ...ride.form.nodes, log_bike_mins: '40.00' } }, ride.log, NOW), 'Ride logged ✓');
    assert.deepStrictEqual([entry(s)['swapTo'], entry(s)['bike_mins']], ['bike', '40.00']);
    assert.equal(saveRun(s, cardio, { movingS: 2700, distanceM: 3.379 * MILE }, null, RUN, NOW + 1000), true);
    const e = entry(s);
    assert.deepStrictEqual([e['swapFrom'], e['swapTo'], e['bike_mins'], e['run_mins'], e['run_dist'], e['run_pace'], e['run_gps']], ['', '', '', '45.00', '3.38', '13:19/mi', RUN]);
    assert.deepStrictEqual((e['parked'] as Record<string, Record<string, string>>)['bike'], { bike_mins: '40.00' });
  });
});

describe('the summary\'s Save, end to end', () => {
  /** A finished run north along a meridian: 2,400 s at 13:20 a mile, 3.00 mi (a fix every 5 s, 10.06 m apart). */
  const lines: GpsLine[] = [{ t: NOW, mark: 'start' }];
  for (let sec = 0; sec <= 2400; sec += 5) lines.push({ t: NOW + sec * 1000, lat: ((MILE / 800) * sec) / 111195.0797, lon: 0, ha: 5 });
  lines.push({ t: NOW + 2400000, mark: 'finish' });

  function summary(run: GpsLine[]) {
    const r = onRun(fixtures.HALF_MANNY, byTime);
    const st = newRecorderState();
    st.runId = RUN; st.lines = run;
    const seen = { left: [] as RecordAfter[], draws: 0 };
    const day = { dayName: DAY_NAME[r.d]!, kind: r.cardio.subtype || '', race: false, dose: doseFromCardio(r.cardio) };
    const d: RecordingDeps = { gps: null, share: null, ask: () => {}, draw: () => { seen.draws++; }, closed: () => {}, store: r.store, session: r.s, cardio: r.cardio, day, left: (a) => { seen.left.push(a); } };
    keepRunDay(r.store, { id: RUN, prog: r.grid.id, week: r.week, key: r.d });
    return { ...r, st, deps: d, seen, day };
  }

  test('the finished run\'s moving time and miles reach the day, the run is let go of its day, and the toast names the day', () => {
    const { st, deps, seen, s, store, grid, week, d: dayKey, day } = summary(lines);
    assert.deepStrictEqual(recordingView(st.lines, { auth: 'granted', lastFix: null, live: false }, day).buttons, ['delete', 'share', 'save']);
    recordingSave(st, deps, 6, NOW + 2500000);
    const e = entry(s);
    assert.deepStrictEqual([e['run_mins'], e['run_dist'], e['run_pace'], e['rpe'], e['run_gps'], e['ts']], ['40.00', '3.00', '13:20/mi', '6', RUN, NOW + 2500000]);
    assert.deepStrictEqual(seen.left, [{ toast: 'Saved to ' + DAY_NAME[dayKey] + '.', logged: { prog: grid.id, week, key: dayKey } }]);
    assert.equal(readRunDay(store), null);
  });

  test('a run with nothing to log says so, stays on the screen and stays kept', () => {
    const { st, deps, seen, store, s } = summary([{ t: NOW, mark: 'start' }, { t: NOW + 60000, mark: 'finish' }]);
    const before = dump(store);
    recordingSave(st, deps, 6, NOW + 70000);
    assert.deepStrictEqual([st.message, seen.left, seen.draws, dump(store)], ['Nothing to log yet.', [], 1, before]);
    assert.ok(readRunDay(s.store));
  });
});
