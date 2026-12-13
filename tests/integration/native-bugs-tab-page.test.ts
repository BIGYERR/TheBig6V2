// Today's page shown the files the Expo app saves (MIGRATION.md section 6, decision 22; D297 and D348,
// docs/decisions/data-backup.md): the two tests of tests/integration/native-bugs-tab.test.ts that are of the old page
// itself, moved here whole at the walkers' freeze (MIGRATION.md section 6, decision 28). They boot the page and hold
// it to values typed by hand from the rulings, so they have no record to run against, and they go with the page.
//
// 3. D348 on today's page (the test MIGRATION.md decision 22 owes): a file the Expo app saves, holding the keys
//    today's page never wrote, is asked about and loads, every key kept; This Week then shows what it shows
//    without them; the page's own launch and its next save keep them.
// 4. D297 on today's page: a file of the kind IA Next saved is turned away with no question and no key changed.
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { VERSION } from '@ia/core';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { saveBackup } from '../../frontends/native/src/bugs/bugs-writes.ts';
import { connectWatch, hideInvite } from '../../frontends/native/src/watch-import/watch-store.ts';
import { fixtures } from '../support/app.ts';
import type { Keys } from '../support/native-bugs-tab.ts';
import { stretches, todaysBackup } from '../support/native-bugs-tab-page.ts';
import { pageGrid, pageShown, pageView } from '../support/native-this-week-page.ts';
import { PROGRAMS } from '../support/programs.ts';
import { Phone } from '../support/stored-state.ts';

process.env['TZ'] = 'America/New_York';
const CREATED = '2026-08-29T09:00:00';
const J = JSON.stringify;

let other: { text: string; from: Keys } | null = null;
/** Another phone's backup, saved by today's page under the Day look: a second seeded program on its third week. */
function another(): { text: string; from: Keys } {
  if (!other) {
    const cfg = Object.values(PROGRAMS).find((c) => J(c) !== J(fixtures.HALF_MANNY))!;
    const from = stretches(cfg, CREATED)['3 third week']!;
    other = { text: todaysBackup(from, 'day'), from };
  }
  return other;
}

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
  const half = stretches(fixtures.HALF_MANNY, CREATED)['3 third week']!, other = another();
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
  const half = stretches(fixtures.HALF_MANNY, CREATED)['3 third week']!, other = another();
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
