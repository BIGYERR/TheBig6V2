// The Expo app's Bugs tab is today's (MIGRATION.md phase 3, row 7, the second session; the rulings are today's and
// keep their D-codes: D261, docs/decisions/night-mode.md; D264 and D289, docs/decisions/data-backup.md; and two of
// its own: D297 P-NEXTKIND, the kind IA Next saved under, which today's app turns away, and D348 P-ONEKIND, today's
// kind from the cutover). Proofs
// over HALF_MANNY's standard history (the ten seeded programs are tests/sweeps/native-bugs-tab.test.ts):
//
// 1. The tab worked through on both apps at each of the five stretches (support/native-bugs-tab.ts): after every tap
//    the stores hold each ia_ key equal, the toasts are the same, and the look, the line under Your data, its
//    question and the bug report read the same. Every load is followed by its start afresh on both.
// 2. A phone with nothing on it: nothing to save, a report with no program, and a backup loaded onto it.
// 3. D348 on today's page (the test MIGRATION.md decision 22 owes): a file the Expo app saves, holding the keys
//    today's page never wrote, is asked about and loads, every key kept; This Week then shows what it shows
//    without them; the page's own launch and its next save keep them.
// 4. D297 on today's page: a file of the kind IA Next saved is turned away with no question and no key changed.
//
// The reference is today's page, on purpose. No key is left out. No report is sent: the form is a stand-in.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { VERSION } from '@ia/core';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { saveBackup } from '../../frontends/native/src/bugs/bugs-writes.ts';
import { connectWatch, hideInvite } from '../../frontends/native/src/watch-import/watch-store.ts';
import { fixtures } from '../support/app.ts';
import { type Keys, bugsTally, keysOf, todaysBackup, walkBugs, walkEmpty } from '../support/native-bugs-tab.ts';
import { pageGrid, pageShown, pageView } from '../support/native-this-week-page.ts';
import { PROGRAMS } from '../support/programs.ts';
import { Phone, life } from '../support/stored-state.ts';

process.env['TZ'] = 'America/New_York';
const CREATED = '2026-08-29T09:00:00';
const J = JSON.stringify;

// Each history is walked once for the file: the keys are plain data, and every walk copies them onto phones of its
// own, so the three tests share them (the 60-second check runs this file beside five other lanes).
const walked = new Map<unknown, Record<string, Keys>>();
/** Each stretch of a program's standard history, as keys a walk is handed. */
function stretches(cfg: unknown): Record<string, Keys> {
  let out = walked.get(cfg);
  if (!out) {
    const made: Record<string, Keys> = {};
    life(cfg as never, CREATED, undefined, (stage, P) => { made[stage] = keysOf(P); });
    walked.set(cfg, out = made);
  }
  return out;
}
let other: { text: string; from: Keys } | null = null;
/** Another phone's backup, saved by today's page under the Day look: a second seeded program on its third week. */
function another(): { text: string; from: Keys } {
  if (!other) {
    const cfg = Object.values(PROGRAMS).find((c) => J(c) !== J(fixtures.HALF_MANNY))!;
    const from = stretches(cfg)['3 third week']!;
    other = { text: todaysBackup(from, 'day'), from };
  }
  return other;
}

test('HALF_MANNY: the Bugs tab worked through on both apps at each stretch, every load followed by its start afresh', async () => {
  const T = bugsTally();
  const half = stretches(fixtures.HALF_MANNY), other = another();
  const names = Object.keys(half);
  assert.deepStrictEqual(names, ['0 generated', '1 first week', '2 second week', '3 third week', '4 after two weeks away']);
  for (const stage of names) await walkBugs(half[stage]!, other.text, T, stage);
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'] + '.bugs', J(T));
  // Typed from the walk's own list of steps, a stretch at a time: 8 looks tapped, 2 more around the beta's own
  // save and 1 at the end; 5 launch reads; 9 reports (2 with nothing typed, 5 answers, 1 after a load, 1 with no
  // program); 2 saves and one with nothing to save; one share that fails; 22 picks (13 files turned away, the other
  // phone's backup 4 times with one bad file between, and 4 more files loaded) and 21 taps of Load it (13 after a
  // file turned away, 1 after Cancel, 1 refused, 1 after the bad file, and 5 that load); 5 starts afresh; each
  // app shown the other's file at both saves.
  assert.deepStrictEqual([T.looks, T.launches, T.sends, T.saves, T.shareFails, T.picks, T.cancels, T.loads, T.refused, T.restarts, T.crossed],
    [11, 5, 9, 3, 1, 22, 1, 21, 1, 5, 2].map((n) => n * 5), J(T));
  const K = T.kinds;
  // Every kind of thing the screen can draw, drawn and compared. The floors sit under what was measured.
  for (const k of ['look on: auto', 'look on: day', 'look on: night',
    'block: no line', 'block: That file is not an Asylum backup.', 'block: This backup is from a newer app. Update the app first.',
    'block: Backup from a day. N programs. Loading it replaces everything on this phone., asked', 'pick: the beta\'s own kind',
    'save: a file', 'save: nothing to back up', 'load: afresh', 'load: refused', 'load: nothing waiting', 'afresh: week', 'afresh: home',
    'status: empty, nothing sent', 'status: sent', 'status: failed', 'status: network', 'report: a program', 'report: no program']) {
    assert.ok((K[k] || 0) >= 5, k + ' was drawn fewer than five times: ' + J(K));
  }
  // What each tap wrote, by family: a look writes its one key or nothing, a load every family, and nothing else writes.
  for (const k of Object.keys(T.wrote)) assert.ok(/^(look|Load it)/.test(k), 'only a look and a load write: ' + k);
  assert.ok(T.wrote['look night → ia_theme']! >= 5 && T.wrote['look auto → ia_theme']! >= 5 && T.wrote['look another word → ia_theme']! >= 5, J(T.wrote));
  assert.ok(T.wrote['look night → nothing']! >= 5, 'the look tapped twice writes nothing the second time: ' + J(T.wrote));
  assert.equal(T.wrote['Load it, refused → nothing'], 5, J(T.wrote));
  assert.ok(T.checks >= 350, 'the stores were held equal after every tap: ' + T.checks);
}, 120000);

test('a phone with nothing on it: nothing to save, a report with no program, then a backup loaded onto it', async () => {
  const T = bugsTally(), other = another();
  await walkEmpty(new Date(2026, 10, 27, 12, 0, 0), other.text, T, 'an empty phone');
  assert.deepStrictEqual([T.looks, T.sends, T.saves, T.picks, T.loads, T.restarts], [3, 2, 1, 1, 1, 1], J(T));
  assert.equal(T.kinds['report: no program'], 1, J(T.kinds));
  assert.equal(T.kinds['report: a program'], 1, J(T.kinds));
  assert.equal(T.kinds['afresh: week'], 1, J(T.kinds));
  // Day is drawn on twice: at its own tap, and again as the tab opens after the load, from the file's own look.
  assert.equal(T.kinds['look on: day'], 2, 'the look the file carries is the look after the load: ' + J(T.kinds));
});

/** A page watched as the Angular screen watches it: every line Your data shows, whether it asks, and each reload. */
function watched(P: Phone): { shown: [string, boolean][]; reloads: number[]; pick(text: string): Promise<void> } {
  const shown: [string, boolean][] = [], reloads: number[] = [];
  (P.IA.ctx as Record<string, unknown>)['__seen'] = { show: (m: unknown, a: unknown) => { shown.push([String(m), !!a]); }, reload: () => { reloads.push(1); } };
  P.ev('_backupShow=(function(o){return function(m,a){__seen.show(m,a);return o.apply(this,arguments);};})(_backupShow);location.reload=function(){__seen.reload();};');
  const pick = async (text: string): Promise<void> => {
    (P.IA.ctx as Record<string, unknown>)['__in'] = { files: [{ text: () => Promise.resolve(text) }] };
    P.ev('backupFileChosen(__in)');
    await new Promise((r) => setTimeout(r, 0));
  };
  return { shown, reloads, pick };
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const iso = (d: Date): string => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':00';

// D348 P-ONEKIND, the test MIGRATION.md section 6 decision 22 owes. The keys today's page never wrote, each shaped by
// hand as its ruling says: ia_watch and ia_watch_invite by the app's own writers (D292, as built); ia_run_day as
// D272 Amendment 3 item 6 types it ({id, prog, week, key}); run_gps on a logged run (D272 item 4); ia_wildlog_<program>
// as D301 item 1 types it (per workout title its logs, each with its time, its date and, per move, the sets' reps,
// the sets' loads and the unit); and D302's done mark, which the ruling leaves as "a key or a field no older reader
// reads": a key of its own here, under a stand-in name. The Wildcard and This Week builds run this again on their keys
// as built. Expected values are typed by hand from D264: Load it replaces every ia_ key with the file's, and a backup
// holds every ia_ key as stored.
test('D348 on today\'s page: a file the Expo app saves, holding keys the page never wrote, is asked about and loads; the page shows what it shows without them, and keeps them through its launch and its next save', async () => {
  const half = stretches(fixtures.HALF_MANNY)['3 third week']!, other = another();
  const id = (JSON.parse(other.from.keys['ia_active'] ? J(other.from.keys['ia_active']) : '""') as string);
  assert.ok(id && other.from.keys['ia_logs_' + id], 'the other phone holds an active program with a log');
  // A logged run gains the id of its recording's file.
  const logs = JSON.parse(other.from.keys['ia_logs_' + id]!) as Record<string, Record<string, unknown>>;
  const runKey = Object.keys(logs).find((k) => Object.keys(logs[k]!).some((f) => f.startsWith('run_')));
  assert.ok(runKey, 'the other phone has a logged run: ' + Object.keys(logs).join(' '));
  logs[runKey!]!['run_gps'] = 'run-2026-09-18-0700';
  const FOREIGN: Record<string, string> = {
    ia_run_day: J({ id: 'run-2026-09-19-0700', prog: id, week: 3, key: 'sat' }),
    ['ia_wildlog_' + id]: J({ 'Grinder 12': [{ ts: 1789725600000, date: '2026-09-18', moves: [{ name: 'Goblet Squat', reps: [5, 5], loads: [100, 100], unit: 'lbs' }] }] }),
    ['ia_liftdone_' + id]: J({ '3': { fri: { ts: 1789725600000 } } }),
  };
  const store = memoryStore({ ...other.from.keys, ['ia_logs_' + id]: J(logs), ...FOREIGN });
  connectWatch(store, '2026-09-01');
  hideInvite(store);
  FOREIGN['ia_watch'] = store.get('ia_watch')!;
  FOREIGN['ia_watch_invite'] = store.get('ia_watch_invite')!;
  assert.equal(FOREIGN['ia_watch_invite'], '1');
  assert.equal(FOREIGN['ia_watch'], '{"since":"2026-09-01","source":"COROS","last":null,"ids":[],"runs":[]}');
  for (const k of Object.keys(FOREIGN)) assert.equal(other.from.keys[k], undefined, 'today\'s page never wrote ' + k);

  const mine = saveBackup(store, VERSION, other.from.at);
  assert.equal(mine.how, 'file');
  if (mine.how !== 'file') return;
  const file = JSON.parse(mine.text) as { kind: string; format: number; data: Record<string, string> };
  assert.equal(file.kind, 'asylum-backup');
  assert.equal(file.format, 1);
  assert.ok(mine.name.startsWith('asylum-backup-') && mine.name.endsWith('.json'), mine.name);
  for (const [k, v] of Object.entries(FOREIGN)) assert.equal(file.data[k], v, 'the file holds ' + k);
  assert.equal(Object.keys(file.data).length, Object.keys(other.from.keys).length + 5, 'the other phone\'s keys and the five');

  // Today's page, holding another program, is shown the file.
  const P = new Phone();
  for (const [k, v] of Object.entries(half.keys)) P.damage(k, v);
  P.launch(CREATED.replace('08-29', '09-20'));
  const W = watched(P);
  await W.pick(mine.text);
  const made = other.from.at;
  assert.deepStrictEqual(W.shown, [['Backup from ' + MONTHS[made.getMonth()] + ' ' + made.getDate() + '. 1 program. Loading it replaces everything on this phone.', true]]);
  P.ev('backupLoadIt()');
  assert.deepStrictEqual(P.dump(), Object.fromEntries(Object.entries(file.data).sort()), 'every key is the file\'s, the ones the page never wrote among them');
  assert.equal(W.reloads.length, 1);
  assert.deepStrictEqual(P.toasts, [], 'no toast: the load took');

  // The start afresh, beside a phone loaded from the same keys without the five and without the run's file id.
  const start = (keys: Record<string, string>): Phone => {
    const Q = new Phone();
    for (const [k, v] of Object.entries(keys)) Q.damage(k, v);
    return Q.launch(iso(made));
  };
  const Q = start(P.dump()), C = start(other.from.keys);
  assert.equal((Q.prog as { id: string }).id, id, 'the page opens the file\'s program');
  assert.equal(J(pageGrid(Q)), J(pageGrid(C)), 'the program in hand is the same');
  const shown = pageShown(Q);
  assert.equal(shown, pageShown(C));
  // The one difference the page can see: the logged run's entry carries a field it does not read.
  const seen = (X: Phone): string => J(pageView(X, shown, null, false)).split(',"run_gps":"run-2026-09-18-0700"').join('');
  assert.equal(seen(Q), seen(C), 'This Week shows what it shows without the keys');
  // The page's own launch keeps them, byte for byte, and writes nothing else it would not write without them.
  const after = Q.dump(), plain = C.dump();
  for (const [k, v] of Object.entries(FOREIGN)) assert.equal(after[k], v, 'kept through the launch: ' + k);
  assert.equal((JSON.parse(after['ia_logs_' + id]!) as Record<string, Record<string, unknown>>)[runKey!]!['run_gps'], 'run-2026-09-18-0700', 'the run keeps its file id');
  for (const k of Object.keys(plain)) if (k !== 'ia_logs_' + id) assert.equal(after[k], plain[k], 'the launch left ' + k + ' as it does without the five');
  assert.deepStrictEqual(Object.keys(after).sort(), [...Object.keys(plain), ...Object.keys(FOREIGN)].sort());
  // And the page's next save carries them: the way back's backup loses nothing the Expo app wrote.
  const next = JSON.parse(Q.ev('JSON.stringify(backupSnapshot())') as string) as { kind: string; data: Record<string, string> };
  assert.equal(next.kind, 'asylum-backup');
  for (const [k, v] of Object.entries(FOREIGN)) assert.equal(next.data[k], v, 'the page\'s next save holds ' + k);
  assert.equal(next.data['ia_logs_' + id], after['ia_logs_' + id]);
}, 60000);

test('D297 on today\'s page: a file of the kind IA Next saved is turned away with no question and no key changed; the same file under today\'s kind loads', async () => {
  const half = stretches(fixtures.HALF_MANNY)['3 third week']!, other = another();
  // What IA Next saved before the cutover: core's snapshot of the other phone's keys under the beta's kind.
  const saved = saveBackup(memoryStore(other.from.keys), VERSION, other.from.at);
  assert.equal(saved.how, 'file');
  if (saved.how !== 'file') return;
  const next = J({ ...(JSON.parse(saved.text) as object), kind: 'asylum-next-backup' });
  const P = new Phone();
  for (const [k, v] of Object.entries(half.keys)) P.damage(k, v);
  P.launch(CREATED.replace('08-29', '09-20'));
  const before = P.dump();
  const W = watched(P);
  await W.pick(next);
  // Typed by hand: today's words for a file that is not its own, and no question.
  assert.deepStrictEqual(W.shown, [['That file is not an Asylum backup.', false]]);
  P.ev('backupLoadIt()');
  assert.deepStrictEqual(P.dump(), before, 'Load it after IA Next\'s file changes no key');
  assert.equal(W.reloads.length, 0);
  // The control: the same file under today's kind, which is the file the app saves now, is asked about and loads.
  await W.pick(saved.text);
  assert.equal(W.shown[W.shown.length - 1]![1], true, 'the same file under today\'s kind draws the question');
  P.ev('backupLoadIt()');
  assert.deepStrictEqual(P.dump(), Object.fromEntries(Object.entries(other.from.keys).sort()), 'and loads, every key the file\'s');
  assert.equal(W.reloads.length, 1);
});
