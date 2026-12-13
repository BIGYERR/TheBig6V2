// The Expo deck's swap sheet is today's, and a swap stores what today's stores (MIGRATION.md phase 3, the deck's third
// session; D289 P-NATIVEWRITES, docs/decisions/data-backup.md). Three proofs over HALF_MANNY's standard history
// (the ten seeded programs are tests/sweeps/native-deck-swap.test.ts):
//
// 1. The sheet's list equals today's for every card: at each of the five stretches, every move that offers a swap on
//    every day of the live grid, the beta's sheet against the Angular sheet's over the page, whole.
// 2. After the same taps, the beta's store holds each ia_ key equal to today's page's, value for value: every
//    training day of the week in view worked through its deck on both apps with swaps among the logging
//    (support/native-deck-swap.ts swapDay), checked after every tap; and the next morning's launch on what was left.
// 3. A backup loaded after a swap leaves the store the file's, key for key and hash for hash.
//
// The reference is today's page, on purpose. No key is left out: the pop-ups' five families are compared like every
// other since the beta built its pop-ups, and each nudge that comes due is answered on both apps.
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts), so a launch after a swap replays the swap on both.
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/integration-native-deck-swap.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-deck-swap-page.ts with support/native-launch-page.ts,
// booted only under UPDATE_WALKS=page, where every comparison is made live against the page as before and the record
// is written; from the record each launch the page made is replayed where it fell.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { importBackup, misses } from '../../frontends/native/src/store/backup-import.ts';
import { fixtures } from '../support/core-engine.ts';
import { TwoDecks, held, tally } from '../support/native-deck-logging.ts';
import { both, everySheet, nextMorning, swapDay, weekInView } from '../support/native-deck-swap.ts';
import { launches, sameLaunch } from '../support/native-launch.ts';
import { type PagePhone, walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const T = walkTape('integration/native-deck-swap');
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phone, its histories and today's handlers, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-deck-swap-page.ts') : null;
const PHONE = T.fromPage ? await import('../support/stored-state.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

test('HALF_MANNY through the standard history: every swap sheet of the live grid is today\'s, at each stretch', () => {
  const C = tally();
  let stages = 0;
  const per: number[] = [];
  let P: PagePhone | null = null;
  T.each<string>('stage', (step) => { PHONE!.life(fixtures.HALF_MANNY, CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, (stage) => {
    per.push(everySheet(both(T, PAGE, P), C, stage));
    stages++;
  });
  assert.equal(stages, 5);
  // Measured when this was written (tests/measure/native-deck-swap_writes.md counts 1,408 for this program over the
  // five stretches). The floors sit under what was measured, so a walk that stops reading is red and a history that
  // grows is not.
  assert.ok(per.every((n) => n >= 200), 'sheets at each stretch: ' + per.join(', '));
  assert.ok(C.sheets >= 1300 && C.rows >= 10000, 'sheets and rows: ' + JSON.stringify(C));
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'] + '.sheets', JSON.stringify({ per, sheets: C.sheets, rows: C.rows, empty: C.empty }));
});

test('HALF_MANNY through the standard history: every training day of the week in view worked through its deck with swaps on both apps, the stores equal after every tap', () => {
  const C = tally();
  let n = 0, stages = 0;
  let P: PagePhone | null = null;
  T.each<string>('stage', (step) => { PHONE!.life(fixtures.HALF_MANNY, CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, (stage) => {
    const B = both(T, PAGE, P);
    const { week, days } = weekInView(B);
    for (const d of days) swapDay(B, week, d, n++, C);
    // The next morning, both launch on what the day's swaps left: the records are replayed by each launch.
    const before = launches.compared;
    nextMorning(B);
    assert.equal(launches.compared, before + 1, stage + ': the launch after the swapped days was compared');
    stages++;
  });
  assert.equal(stages, 5);
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], JSON.stringify({ walk: C, launches }));
  // Each kind of tap was made and compared. The floors sit under what was measured when this was written.
  assert.ok(C.days >= 20 && C.checks >= C.taps, 'days and checks: ' + JSON.stringify(C));
  assert.ok(C.sheets >= 100 && C.picks >= 60 && C.unswaps >= 40, 'sheets, picks and put backs: ' + JSON.stringify(C));
  assert.ok(C.nudges >= 5 && C.accepted >= 2 && C.declined >= 2 && C.moved >= 1, 'the nudge came due on both apps, and was answered both ways on both: ' + JSON.stringify(C));
  assert.ok((C.swapToasts['same'] || 0) >= 20, 'a pick that keeps its numbers: ' + JSON.stringify(C.swapToasts));
  assert.ok(C.logs >= 10 && C.drafts >= 30 && C.marks >= 20, 'logging among the swaps: ' + JSON.stringify(C));
});

test('a backup loaded after a swap leaves the beta\'s store the file\'s, key for key and hash for hash', () => {
  let done = 0;
  let P: PagePhone | null = null;
  T.each<string>('stage', (step) => { PHONE!.life(fixtures.HALF_MANNY, CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, (stage) => {
    if (stage !== '3 third week') return;
    const text = T.input('the backup the page saves', () => JSON.stringify(P!.ev('backupSnapshot()')));
    const data = (JSON.parse(text) as { data: Record<string, string> }).data;
    const B = both(T, PAGE, P);
    const { store } = B;
    const { week, days } = weekInView(B);
    const C = tally();
    days.slice(0, 2).forEach((d, i) => swapDay(B, week, d, i, C, false));
    assert.ok(C.picks >= 2, 'lifts were swapped in the beta: ' + JSON.stringify(C));
    const differ = misses(store, data);
    assert.ok(differ.some((k) => /^ia_swaps_/.test(k)) && differ.some((k) => /^ia_swapct_/.test(k)), 'the beta\'s swaps and counts are no longer the file\'s: ' + differ.join(', '));
    const r = importBackup(store, text);
    assert.equal(r.ok, true, 'the backup loads');
    assert.deepStrictEqual(misses(store, data), [], 'no key differs from the file by value or by sha256');
    assert.deepStrictEqual(held(store), Object.fromEntries(Object.keys(data).sort().map((k) => [k, data[k]])), 'the store holds the file\'s keys and no other');
    done++;
  });
  assert.equal(done, 1);
});

// Typed by hand from the measure (tests/measure/native-deck-swap_writes.md, section B): HALF_MANNY's first Monday
// opens on Barbell Romanian deadlift, 3×12, and the first row of its sheet is Deadlift.
test('HALF_MANNY\'s first Monday: Barbell Romanian deadlift swapped for Deadlift and put back, the keys by hand', () => {
  const P = T.fromPage ? new PHONE!.Phone().launch(CREATED) : null;
  const first = T.input('the first whole week, which opens on a Monday', () => {
    P!.generate(fixtures.HALF_MANNY);
    const w = PHONE!.firstWeek(P!, CREATED);
    const days = PHONE!.training(P!.launch(PHONE!.at(w.start, 7 * (w.first - 1), '06:30')), w.first);
    assert.equal(days[0], 'mon');
    P!.launch(PHONE!.at(w.start, 7 * (w.first - 1) + DAYS.indexOf('mon')));
    return w.first;
  });
  const B = both(T, PAGE, P);
  const { store, grid, now } = B;
  const C = tally();
  const D = new TwoDecks(B, first, 'mon', C, 'the first Monday');
  assert.ok(D.open());
  const card = D.cards()[0]!;
  assert.equal(card.title, 'Barbell Romanian deadlift');
  assert.deepStrictEqual(card.swap, { secIdx: 0, itemIdx: 0 });
  const RX = '3×12 — RPE 6.5 (leave ~4 reps in reserve), ramp up with 2–3 warmup sets, 3 min rest';
  // A draft first, so the day is touched and holds a snapshot.
  D.step('barbell_romanian_deadlift', 0, 1);
  const sheet = D.sheet(0, 0)!;
  // A hinge is leg work in the engine's regions (hinge and heavy lower pair with speed days), so the day's tag is Leg day.
  assert.deepStrictEqual([sheet.view.outName, sheet.view.kindTag, sheet.view.regionTag, sheet.view.slotTag, sheet.view.keeps], ['Barbell Romanian deadlift', 'Hinge', 'Leg day', 'Main lift', '3×12 at RPE 6.5']);
  assert.equal(sheet.view.sameJob[0]!.name, 'Deadlift');
  D.swap(sheet, 'Deadlift');
  const key = 'w' + first + '_mon';
  const read = (k: string): Record<string, unknown> => JSON.parse(store.get(k + grid.id) || '{}') as Record<string, unknown>;
  assert.deepStrictEqual(read('ia_swaps_'), { [key]: [{ from: 'Barbell Romanian deadlift', to: 'Deadlift', ts: now, rx: [{ s: 0, i: 0, d: RX }] }] });
  assert.deepStrictEqual(read('ia_swapct_'), { 'Barbell Romanian deadlift': { to: 'Deadlift', n: 1, offered: false } });
  // The toast the beta raised, which the tap held equal to the page's; and the page's own, while it is there.
  assert.deepStrictEqual(D.said, ['Deadlift in, barbell romanian deadlift out. Same job, same numbers.']);
  if (B.P) assert.equal(B.P.toasts[B.P.toasts.length - 1], 'Deadlift in, barbell romanian deadlift out. Same job, same numbers.');
  const after = D.cards()[0]!;
  assert.deepStrictEqual([after.key, after.title, after.swappedFrom, D.moves(after)[0]!.exKey, D.moves(after)[0]!.rxDetail], [card.key, 'Deadlift', 'Barbell Romanian deadlift', 'deadlift', RX]);
  // The snapshot took the swap in; the draft stays under the lift it was made on, and the new lift starts fresh.
  const snap = (read('ia_hist_')[key] as { sections: { items: { name: string }[] }[] }).sections[0]!.items[0]!.name;
  assert.equal(snap, 'Deadlift');
  const drafts = Object.keys(((read('ia_logs_')[key] as { sets?: Record<string, unknown> }).sets) || {});
  assert.deepStrictEqual(drafts, ['barbell_romanian_deadlift']);
  assert.deepStrictEqual(D.fields['deadlift']!.reps.map((r) => r.value), ['12', '12', '12'], 'each set at its target, none of the other lift\'s draft');
  D.unswap('Barbell Romanian deadlift');
  assert.deepStrictEqual(read('ia_swaps_'), {});
  assert.deepStrictEqual(read('ia_swapct_'), { 'Barbell Romanian deadlift': { to: 'Deadlift', n: 1, offered: false } }, 'put it back takes nothing off the count');
  assert.deepStrictEqual(D.said, ['Barbell Romanian deadlift is back on the card.']);
  if (B.P) assert.equal(B.P.toasts[B.P.toasts.length - 1], 'Barbell Romanian deadlift is back on the card.');
  const back = D.cards()[0]!;
  assert.deepStrictEqual([back.title, back.swappedFrom, D.moves(back)[0]!.exKey], ['Barbell Romanian deadlift', null, 'barbell_romanian_deadlift']);
  assert.deepStrictEqual(D.fields['barbell_romanian_deadlift']!.reps.map((r) => r.value), ['13', '12', '12'], 'its draft is back with it');
  D.close();
});
