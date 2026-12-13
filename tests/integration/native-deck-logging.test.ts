// The Expo deck logs as today's deck logs (MIGRATION.md phase 3, the deck's second session; D289 P-NATIVEWRITES,
// docs/decisions/data-backup.md; D290 P-OWNROWS, docs/decisions/set-logging.md). The proof D289 asks for: after the
// same taps on the same keys, the beta's store holds each ia_ key equal to today's page's, value for value, over
// whole histories; and a backup loaded after a logged set leaves the store the file's, key for key and hash for hash.
//
// support/native-deck-logging.ts opens one day's deck on both apps and makes each tap on both, checking the stores,
// every field and every toast after each one. This file walks whole histories through it: at each of the five
// stretches of the standard history (support/stored-state.ts life), a second phone is launched on the keys as they
// stand, the beta launches on the same keys into its own SQLite store, and every training day of the week in view is
// worked through its deck on both. The reference is today's page, on purpose. No key is left out: the pop-ups' five
// families were the one exception until the beta built its pop-ups, and are compared like every other now.
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts), so each launch after a logged day is compared as well.
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/integration-native-deck-logging.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-deck-swap-page.ts with support/native-launch-page.ts,
// booted only under UPDATE_WALKS=page, where every comparison is made live against the page as before and the record
// is written; from the record each launch the page made is replayed where it fell.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import type { Cfg } from '@ia/core';
import { importBackup, misses } from '../../frontends/native/src/store/backup-import.ts';
import { fixtures } from '../support/core-engine.ts';
import { DAYS7, nativeDay } from '../support/native-deck.ts';
import { POPUP_KEYS, TwoDecks, held, tally, workDay } from '../support/native-deck-logging.ts';
import { both, nextMorning, weekInView } from '../support/native-deck-swap.ts';
import { launches, sameLaunch } from '../support/native-launch.ts';
import { PROGRAMS } from '../support/programs.ts';
import { type PagePhone, walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';

const T = walkTape('integration/native-deck-logging');
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phone, its histories and today's handlers, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-deck-swap-page.ts') : null;
const PHONE = T.fromPage ? await import('../support/stored-state.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

test('HALF_MANNY through the standard history: every training day of the week in view worked through its deck on both apps, the stores equal after every tap', () => {
  const C = tally();
  let n = 0, stages = 0;
  let P: PagePhone | null = null;
  T.each<string>('stage', (step) => { PHONE!.life(fixtures.HALF_MANNY, CREATED, undefined, (stage, phone) => { P = phone; step(stage); }); }, (stage) => {
    const B = both(T, PAGE, P);
    const { week, days } = weekInView(B);
    for (const d of days) workDay(B, week, d, n++, C);
    // The next morning, both launch on what the day's work left (support/native-launch.ts compares the two).
    const before = launches.compared;
    nextMorning(B);
    assert.equal(launches.compared, before + 1, stage + ': the launch after the logged days was compared');
    stages++;
  });
  assert.equal(stages, 5);
  // IA_TALLY=<file> writes what the walk compared, for the record (docs/decisions/swipe-deck.md).
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'], JSON.stringify({ walk: C, launches }));
  // Each kind of tap was made, and each kind of write compared. Measured when this was written: 24 days, 1,246 taps
  // (205 steps, 380 typed, 17 pills, 25 Log, 77 Done next one, 80 changes after Log, 505 drafts, 32 skips, 28 put
  // backs, 24 days marked), 108 loaded moves, 99 toasts, and the page's pop-up 24 times. The floors sit under those,
  // so a walk that stopped making one kind is red and a history that grows is not.
  assert.ok(C.days >= 20 && C.taps >= 1000 && C.checks >= C.taps, 'days and taps: ' + JSON.stringify(C));
  assert.ok(C.steps >= 150 && C.typed >= 300 && C.pills >= 10, 'steppers, typed fields and pills: ' + JSON.stringify(C));
  assert.ok(C.drafts >= 400 && C.logs >= 20 && C.dones >= 60 && C.commits >= 60, 'drafts, Log, Done next one, changes after Log: ' + JSON.stringify(C));
  assert.ok(C.skips >= 25 && C.undos >= 20 && C.marks >= 20 && C.loaded >= 80 && C.toasts >= 80, 'skips, put backs, days marked, loaded moves, toasts: ' + JSON.stringify(C));
  assert.ok(C.popups >= 20, 'the pop-up after Mark the day done stored its pick, on both: ' + JSON.stringify(C));
});

test('a backup loaded after logged sets leaves the beta\'s store the file\'s, key for key and hash for hash', () => {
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
    days.slice(0, 2).forEach((d, i) => workDay(B, week, d, i, C));
    assert.ok(C.logs + C.dones >= 2 && C.marks >= 1, 'sets were logged and a day marked in the beta: ' + JSON.stringify(C));
    assert.ok(misses(store, data).length >= 3, 'the beta\'s store is no longer the file\'s: ' + misses(store, data).join(', '));
    const r = importBackup(store, text);
    assert.equal(r.ok, true, 'the backup loads');
    assert.deepStrictEqual(misses(store, data), [], 'no key differs from the file by value or by sha256');
    assert.deepStrictEqual(held(store), Object.fromEntries(Object.keys(data).sort().map((k) => [k, data[k]])), 'the store holds the file\'s keys and no other');
    done++;
  });
  assert.equal(done, 1);
});

test('a kilogram program: a load typed in kilograms is stored in pounds, as today\'s stores it', () => {
  const P = T.fromPage ? new PHONE!.Phone().launch(CREATED) : null;
  const { first, days } = T.input('the first whole week and its training days', () => {
    P!.generate({ ...fixtures.HALF_MANNY, unit: 'kg' } as Cfg);
    const w = PHONE!.firstWeek(P!, CREATED);
    const all = PHONE!.training(P!.launch(PHONE!.at(w.start, 7 * (w.first - 1), '06:30')), w.first) as string[];
    P!.launch(PHONE!.at(w.start, 7 * (w.first - 1) + DAYS7.indexOf(all[0]!)));
    return { first: w.first, days: all };
  });
  const B = both(T, PAGE, P);
  const { store, grid } = B;
  assert.equal(grid.cfg!.unit, 'kg');
  // By hand first: 100 kg is 220.462 lb, stored 220; the toast says what was typed.
  const C = tally();
  const D = new TwoDecks(B, first, days[0]!, C, 'kilograms');
  assert.ok(D.open());
  const x = D.cards().flatMap((c) => D.moves(c)).find((m) => m.log && m.log.load && m.log.sets)!;
  assert.ok(x, 'a loaded lift on the day');
  D.typeLoad(x.exKey, '100');
  D.leave(x.exKey);
  D.log(x);
  const entry = (JSON.parse(store.get('ia_exw_' + grid.id)!) as Record<string, { entries: { weight: number; setsW: number[] }[] }>)[x.exKey]!.entries[0]!;
  assert.equal(entry.weight, 220);
  assert.deepStrictEqual([...new Set(entry.setsW)], [220]);
  // The toast the beta raised, which the tap held equal to the page's; and the page's own, while it is there.
  assert.deepStrictEqual(D.said, ['100 kg logged ✓']);
  if (B.P) assert.equal(B.P.toasts[B.P.toasts.length - 1], '100 kg logged ✓');
  // Then the whole week through both decks.
  days.slice(1).forEach((d, i) => workDay(B, first, d, i + 1, C));
  assert.ok(C.loaded >= 5 && C.pills >= 1, JSON.stringify(C));
});

// D290: on today's page (v0.262.3) and in the beta, Log stores a move's own sets. The bodyweight run base program
// puts Split squat (3 sets) on a day with Split-squat heel-raise hold (2×30 sec each), whose key starts with its key.
test('two moves on one day whose keys start alike: each one\'s Log stores its own sets, on both apps (D290)', () => {
  const cfg = PROGRAMS['run base, bodyweight, balanced']!;
  const P = T.fromPage ? new PHONE!.Phone().launch(CREATED) : null;
  const found = T.input('the day holding the pair', () => {
    P!.generate(cfg);
    let hit: { w: number; d: string } | null = null;
    const prog = P!.prog as { weeks: Record<string, Record<string, { rest?: unknown; sections?: { items?: { name?: string }[] }[] } | null>> };
    for (const w of Object.keys(prog.weeks)) for (const d of DAYS7) {
      const names = ((prog.weeks[w]![d] || {}).sections || []).flatMap((x) => (x.items || []).map((i) => i.name));
      if (!hit && names.includes('Split squat') && names.includes('Split-squat heel-raise hold')) hit = { w: +w, d };
    }
    const at = hit as { w: number; d: string } | null;
    assert.ok(at, 'the program holds the pair on a day');
    const { first, start } = PHONE!.firstWeek(P!, CREATED);
    P!.launch(PHONE!.at(start, 7 * (at.w - 1) + DAYS7.indexOf(at.d)));
    assert.ok(at.w >= first);
    return at;
  });
  const B = both(T, PAGE, P);
  const { store, grid } = B;
  const C = tally();
  const D = new TwoDecks(B, found.w, found.d, C, 'the pair');
  assert.ok(D.open());
  const moves = D.cards().flatMap((c) => D.moves(c));
  const a = moves.find((m) => m.exKey === 'split_squat')!, b = moves.find((m) => m.exKey === 'split_squat_heel_raise_hold')!;
  assert.ok(a && b && a.log && b.log);
  [8, 8, 7].forEach((r, s) => D.typeRep(a.exKey, s, String(r)));
  [31, 32].forEach((r, s) => D.typeRep(b.exKey, s, String(r)));
  D.leave(a.exKey);
  D.leave(b.exKey);
  D.log(a);
  D.log(b);
  D.step(a.exKey, 0, 1);
  const log = JSON.parse(store.get('ia_exw_' + grid.id)!) as Record<string, { entries: { setsDone: number[] }[] }>;
  assert.deepStrictEqual(log['split_squat']!.entries[0]!.setsDone, [9, 8, 7]);
  assert.deepStrictEqual(log['split_squat_heel_raise_hold']!.entries[0]!.setsDone, [31, 32]);
  D.close();
});

test('the first pop-up stores its pick and the button\'s words for the day, in the beta as on the page', () => {
  // A phone with nothing marked yet: no pop-up's key on either, then the first day marked done writes two on both.
  const P = T.fromPage ? new PHONE!.Phone().launch(CREATED) : null;
  const { first, days } = T.input('the first whole week and its training days', () => {
    P!.generate(fixtures.HALF_MANNY);
    const w = PHONE!.firstWeek(P!, CREATED);
    const all = PHONE!.training(P!.launch(PHONE!.at(w.start, 7 * (w.first - 1), '06:30')), w.first) as string[];
    P!.launch(PHONE!.at(w.start, 7 * (w.first - 1) + DAYS7.indexOf(all[0]!)));
    return { first: w.first, days: all };
  });
  const B = both(T, PAGE, P);
  const { store, grid } = B;
  // The beta's keys, which the launch both apps made has just held equal to the page's.
  assert.deepStrictEqual(Object.keys(held(store)).filter((k) => POPUP_KEYS.test(k)), []);
  const C = tally();
  assert.ok(workDay(B, first, days[0]!, 0, C));
  assert.equal(C.marks, 1);
  const id = grid.id as string;
  assert.deepStrictEqual(Object.keys(held(store)).filter((k) => POPUP_KEYS.test(k)), ['ia_pop_dismiss_' + id, 'ia_pop_idx_' + id], 'the beta\'s pop-up stored its pick and the button\'s words');
  // The pick is one line of the workout pool, the words one of the seven, dated the day of the tap.
  const idx = JSON.parse(store.get('ia_pop_idx_' + id)!) as { workout: number }, dis = JSON.parse(store.get('ia_pop_dismiss_' + id)!) as { date: string; idx: number };
  assert.ok(Number.isInteger(idx.workout) && idx.workout >= 0 && Number.isInteger(dis.idx) && dis.idx >= 0 && dis.idx < 7 && /^\d{4}-\d{1,2}-\d{1,2}$/.test(dis.date), JSON.stringify([idx, dis]));
  // Every key the beta holds is the page's, and the page holds no other.
  T.sameStore('every key the beta holds is the page\'s, and the page holds no other', held(store), () => B.P!.dump());
});

// Found by the cutover's rehearsal on Mario's backup (Post-v0.263.0; MIGRATION.md phase 5 step 1): a phone with
// several programs draws a kind no seeded walk drew. A stale load that comes from another program is spoken for once
// by the warning; a pill whose load comes from a different program than the one the warning named carries that
// program's name ("last month · <name>", set-logging.ts _nameIt). The bare page's skip redraws through the session
// sheet's draw, which spends the warning afresh, where the app's deck redraws and keeps it; the walk now puts the
// marks back around a skip as it does around a swap (support/native-deck-logging.ts redrawn). The keys are a test
// phone's, made by hand: HALF_MANNY trained through the standard history, a second program holding newer loads for
// every other lift, and a third, generated two months on, whose first week is walked.
test('three programs: a stale load from another program than the warning named carries that program\'s name on its pill, and both apps keep it through a skip', () => {
  const J = JSON.stringify;
  // Under the page: the three programs made on a test phone, and the phone launched in the third one's first week.
  const setUp = (): PagePhone => {
    const { phone } = PHONE!.life(fixtures.HALF_MANNY, CREATED);
    const a: string = phone.ev('activeProgId');
    const P = phone.launch('2026-10-20T09:00:00');
    const b = P.generate(fixtures.HALF_MANNY);
    assert.notEqual(b, a);
    const logA = JSON.parse(P.dump()['ia_exw_' + a]!) as Record<string, { entries?: { weight?: number; ts?: number }[] }>;
    const loaded = Object.keys(logA).sort().filter((k) => (logA[k]!.entries || []).some((e) => +(e.weight as number) > 0));
    assert.ok(loaded.length >= 8, 'the first program logged loads for its lifts: ' + loaded.length);
    const logB: typeof logA = {};
    loaded.forEach((k, i) => {
      if (i % 2) return;
      const last = (logA[k]!.entries || []).filter((e) => +(e.weight as number) > 0).pop()!;
      logB[k] = { ...logA[k], entries: [{ ...last, ts: Date.parse('2026-10-25T12:00:00') }] };
    });
    P.damage('ia_exw_' + b, J(logB));
    const progs = JSON.parse(P.dump()['ia_programs']!) as { id: string; name: string }[];
    progs.find((p) => p.id === b)!.name = 'SECOND BLOCK';
    P.damage('ia_programs', J(progs));
    const made = '2026-12-15T09:00:00';
    const Q = P.launch(made);
    const c = Q.generate({ ...fixtures.HALF_MANNY, raceDate: '2027-03-21' } as typeof fixtures.HALF_MANNY);
    assert.ok(c !== a && c !== b);
    const { first, start } = PHONE!.firstWeek(Q, made);
    return Q.launch(PHONE!.at(start, 7 * (first - 1) + 1, '07:30'));
  };
  const B = both(T, PAGE, T.fromPage ? setUp() : null);
  const { store, grid } = B;
  const { week, days } = weekInView(B);
  // The kind is drawn: on some day of the week a pill names a program, in the beta's own draw.
  const named = days.filter((d) => / · (SECOND BLOCK|THE HALF MANNY)"/.test(J(nativeDay(store, grid, week, d, B.now).cards)));
  assert.ok(named.length >= 2, 'days whose deck names another program on a pill: ' + named.length + ' of ' + days.length);
  const C = tally();
  let n = 0;
  for (const d of days) workDay(B, week, d, n++, C);
  assert.ok(C.skips >= 4 && C.undos >= 3 && C.pills >= 1, 'skips, put backs and pills on those decks: ' + J(C));
}, 60000);
