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
//
// The two tests of today's page itself (D348 and D297 on today's page: a file the Expo app saves shown to it) are
// tests/integration/native-bugs-tab-page.test.ts. No key is left out. No report is sent: the form is a stand-in.
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/integration-native-bugs-tab.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-bugs-tab-page.ts, booted only under UPDATE_WALKS=page,
// where every comparison is made live against the page as before and the record is written. The version the backup
// and the report name is the record's (the page's, which was core's when it was made).
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { fixtures } from '../support/core-engine.ts';
import { type Keys, type Side, bugsTally, keysOn, todaysBackup, walkBugs, walkEmpty } from '../support/native-bugs-tab.ts';
import { PROGRAMS } from '../support/programs.ts';
import { walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';
const J = JSON.stringify;

const T = walkTape('integration/native-bugs-tab');
// The page's half: its test phones, its histories and today's handlers, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-bugs-tab-page.ts') : null;
const S: Side = { T, PAGE };

/**
 * Each stretch of a program's standard history, as keys a walk is handed: the page's, walked once for the file
 * (support/native-bugs-tab-page.ts stretches), and whole on the tape of each test that starts from them.
 */
function stretches(cfg: unknown, whose: string): Record<string, Keys> {
  const names = T.input('the stretches of ' + whose + '\'s standard history', () => Object.keys(PAGE!.stretches(cfg, CREATED)));
  const out: Record<string, Keys> = {};
  for (const n of names) out[n] = keysOn(T, whose + ' at ' + n, () => PAGE!.stretches(cfg, CREATED)[n]!);
  return out;
}
/** Another phone's backup, saved by today's page under the Day look: a second seeded program on its third week. */
function another(): { text: string; from: Keys } {
  const cfg = Object.values(PROGRAMS).find((c) => J(c) !== J(fixtures.HALF_MANNY))!;
  const from = keysOn(T, 'another phone, a second program on its third week', () => PAGE!.stretches(cfg, CREATED)['3 third week']!);
  return { text: todaysBackup(S, from, 'day'), from };
}

test('HALF_MANNY: the Bugs tab worked through on both apps at each stretch, every load followed by its start afresh', async () => {
  const C = bugsTally();
  const half = stretches(fixtures.HALF_MANNY, 'HALF_MANNY'), other = another();
  const names = Object.keys(half);
  assert.deepStrictEqual(names, ['0 generated', '1 first week', '2 second week', '3 third week', '4 after two weeks away']);
  for (const stage of names) await walkBugs(S, half[stage]!, other.text, C, stage);
  if (process.env['IA_TALLY']) writeFileSync(process.env['IA_TALLY'] + '.bugs', J(C));
  // Typed from the walk's own list of steps, a stretch at a time: 8 looks tapped, 2 more around the beta's own
  // save and 1 at the end; 5 launch reads; 9 reports (2 with nothing typed, 5 answers, 1 after a load, 1 with no
  // program); 2 saves and one with nothing to save; one share that fails; 22 picks (13 files turned away, the other
  // phone's backup 4 times with one bad file between, and 4 more files loaded) and 21 taps of Load it (13 after a
  // file turned away, 1 after Cancel, 1 refused, 1 after the bad file, and 5 that load); 5 starts afresh; each
  // app shown the other's file at both saves.
  assert.deepStrictEqual([C.looks, C.launches, C.sends, C.saves, C.shareFails, C.picks, C.cancels, C.loads, C.refused, C.restarts, C.crossed],
    [11, 5, 9, 3, 1, 22, 1, 21, 1, 5, 2].map((n) => n * 5), J(C));
  const K = C.kinds;
  // Every kind of thing the screen can draw, drawn and compared. The floors sit under what was measured.
  for (const k of ['look on: auto', 'look on: day', 'look on: night',
    'block: no line', 'block: That file is not an Asylum backup.', 'block: This backup is from a newer app. Update the app first.',
    'block: Backup from a day. N programs. Loading it replaces everything on this phone., asked', 'pick: the beta\'s own kind',
    'save: a file', 'save: nothing to back up', 'load: afresh', 'load: refused', 'load: nothing waiting', 'afresh: week', 'afresh: home',
    'status: empty, nothing sent', 'status: sent', 'status: failed', 'status: network', 'report: a program', 'report: no program']) {
    assert.ok((K[k] || 0) >= 5, k + ' was drawn fewer than five times: ' + J(K));
  }
  // What each tap wrote, by family: a look writes its one key or nothing, a load every family, and nothing else writes.
  for (const k of Object.keys(C.wrote)) assert.ok(/^(look|Load it)/.test(k), 'only a look and a load write: ' + k);
  assert.ok(C.wrote['look night → ia_theme']! >= 5 && C.wrote['look auto → ia_theme']! >= 5 && C.wrote['look another word → ia_theme']! >= 5, J(C.wrote));
  assert.ok(C.wrote['look night → nothing']! >= 5, 'the look tapped twice writes nothing the second time: ' + J(C.wrote));
  assert.equal(C.wrote['Load it, refused → nothing'], 5, J(C.wrote));
  assert.ok(C.checks >= 350, 'the stores were held equal after every tap: ' + C.checks);
}, 120000);

test('a phone with nothing on it: nothing to save, a report with no program, then a backup loaded onto it', async () => {
  const C = bugsTally(), other = another();
  await walkEmpty(S, new Date(2026, 10, 27, 12, 0, 0), other.text, C, 'an empty phone');
  assert.deepStrictEqual([C.looks, C.sends, C.saves, C.picks, C.loads, C.restarts], [3, 2, 1, 1, 1, 1], J(C));
  assert.equal(C.kinds['report: no program'], 1, J(C.kinds));
  assert.equal(C.kinds['report: a program'], 1, J(C.kinds));
  assert.equal(C.kinds['afresh: week'], 1, J(C.kinds));
  // Day is drawn on twice: at its own tap, and again as the tab opens after the load, from the file's own look.
  assert.equal(C.kinds['look on: day'], 2, 'the look the file carries is the look after the load: ' + J(C.kinds));
});

