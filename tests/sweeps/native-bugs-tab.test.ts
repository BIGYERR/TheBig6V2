// The Expo app's Bugs tab is today's, on the ten seeded programs (tests/integration/native-bugs-tab.test.ts has
// HALF_MANNY at each stretch, and the proofs' list). Each program's phone on its third week is walked whole on both
// apps (support/native-bugs-tab.ts), and loads the next program's backup, saved by today's page: after every tap the
// stores hold each ia_ key equal, and every load is followed by its start afresh on both.
//
// No key is left out. No report is sent: the form is a stand-in.
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored, drew and said at every tap
// is in tests/snapshots/walks/sweeps-native-bugs-tab.json.br, rolled, and this file runs the Expo app alone against it
// (support/walk-tape.ts). The page's half is support/native-bugs-tab-page.ts, booted only under UPDATE_WALKS=page,
// where every comparison is made live against the page as before and the record is written. The version the backup
// and the report name is the record's (the page's, which was core's when it was made).
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { type Keys, type Side, bugsTally, keysOn, todaysBackup, walkBugs } from '../support/native-bugs-tab.ts';
import { PROGRAMS } from '../support/programs.ts';
import { walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';
const J = JSON.stringify;

const T = walkTape('sweeps/native-bugs-tab', { rolled: true });
// The page's half: its test phones, its histories and today's handlers, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-bugs-tab-page.ts') : null;
const S: Side = { T, PAGE };
// The swim goals of the seeded programs carry no base time, which the standard history's walk needs (as the other sweeps).
const walkable = (seeded: any): any => (seeded.cardioGoals && seeded.cardioGoals.swim ? { ...seeded, cardioGoals: { ...seeded.cardioGoals, swim: { ...seeded.cardioGoals.swim, baseMins: '10', baseSecs: '30' } } } : seeded);

test('the ten seeded programs: the Bugs tab worked through on both apps, each loading the next one\'s backup', async () => {
  const names = Object.keys(PROGRAMS);
  assert.equal(names.length, 10);
  // Each program's phone on its third week, as keys: the page's, whole on the tape.
  const thirds: Keys[] = Object.values(PROGRAMS).map((cfg, i) => keysOn(T, names[i] + ' on its third week', () => PAGE!.stretches(walkable(cfg), CREATED)['3 third week']!));
  assert.equal(thirds.length, 10);
  const C = bugsTally();
  for (const [i, from] of thirds.entries()) await walkBugs(S, from, todaysBackup(S, thirds[(i + 1) % 10]!, 'day'), C, names[i]!);
  // A program's walk, typed in the integration file: 11 looks, 5 launch reads, 9 reports, 3 saves, 22 picks, 21 taps
  // of Load it, 5 starts afresh.
  assert.deepStrictEqual([C.looks, C.launches, C.sends, C.saves, C.shareFails, C.picks, C.cancels, C.loads, C.refused, C.restarts, C.crossed],
    [11, 5, 9, 3, 1, 22, 1, 21, 1, 5, 2].map((n) => n * 10), J(C));
  for (const k of ['look on: auto', 'look on: day', 'look on: night', 'save: a file', 'save: nothing to back up', 'load: afresh', 'load: refused', 'afresh: week', 'afresh: home',
    'status: sent', 'status: failed', 'status: network', 'report: a program', 'report: no program', 'pick: the beta\'s own kind']) {
    assert.ok((C.kinds[k] || 0) >= 10, k + ': ' + J(C.kinds));
  }
  assert.ok(C.checks >= 700, 'the stores were held equal after every tap: ' + C.checks);
}, 300000);
