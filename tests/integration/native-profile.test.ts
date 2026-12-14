// The Expo app's Profile page (D298 P-PROFILE, docs/decisions/profile-page.md), on test phones' keys through the
// beta's own start: which tab the app opens on (item 4: with no program, Programs, at a cold start and after a
// backup is loaded alike), what that start writes, and the words a failed plan change is told in now that the beta
// has no Bugs tab.
//
// Every expected value is typed by hand from the ruling: 'home' with no program to open, 'week' with one; no key
// changed by the start but a pointer that leads to no program, removed as today's init removes it; and the toast's
// words, the beta's ending "Flag it in Profile." where today's page keeps "Flag it in Bugs.".
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored and showed at every step is
// in tests/snapshots/walks/integration-native-profile.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). It starts from both apps launched on one set of keys (support/native-deck-swap.ts both); the
// page's half is support/native-run-day-page.ts with support/native-launch-page.ts, booted only under
// UPDATE_WALKS=page, where every comparison is made live against the page as before and the record is written; from
// the record each launch the page made is replayed where it fell. The day a walk picks from the page's own program is
// the record's, and is read again on the beta's grid.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { firstScreen } from '../../frontends/native/src/bugs/bugs-writes.ts';
import { refreshReport } from '../../frontends/native/src/program-list/list-screen.ts';
import { archiveProgram } from '../../frontends/native/src/program-list/list-writes.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { fixtures } from '../support/core-engine.ts';
import { PROGRAMS } from '../support/programs.ts';
import { sqliteTestStore } from '../support/sqlite-kv.ts';
import { both } from '../support/native-deck-swap.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';
const TODAY = '2026-09-09T09:00:00';
const NOW = new Date(2026, 8, 9, 9, 0, 0).getTime();
const held = (s: StateStore): Record<string, string> => Object.fromEntries(s.keys().sort().map((k) => [k, s.get(k)!]));
/** The beta's own store (SQLite) holding these keys. */
function storeOf(keys: Record<string, string>): StateStore {
  const s = sqliteTestStore();
  for (const [k, v] of Object.entries(keys)) s.set(k, v);
  return s;
}

const T = walkTape('integration/native-profile');
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phones, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-run-day-page.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

/** A phone with one program on it, as the beta's own launch leaves its keys. */
function keysOf(name: string): Record<string, string> {
  return held(both(T, PAGE, PAGE ? PAGE.madeAt(PROGRAMS[name]!, CREATED, TODAY) : null).store);
}
const silent = { overlay: () => {}, freeze: () => {}, rebuild: () => {} };
const STARTS: [string, boolean][] = [['a cold start', false], ['after a backup is loaded', true]];
const PHONES = ['half-manny (Mario, NRC half, crossfit)', '5k race, commercial, strength, beginner', 'bike ftp, home full, strength support, advanced'];

describe('native Profile: the tab the app opens on (D298 item 4)', () => {
  test('a phone with nothing on it opens Programs on both starts, and the start writes nothing', () => {
    for (const [what, afresh] of STARTS) {
      const s = sqliteTestStore();
      assert.equal(firstScreen(s, afresh), 'home', what);
      assert.deepStrictEqual(held(s), {}, what);
    }
  });

  test.each(PHONES)('%s: This Week with its program; Programs once it is archived, and only a pointer to no program is cleared', (name) => {
    const keys = keysOf(name);
    const id = keys['ia_active']!;
    assert.ok(id && JSON.parse(keys['ia_programs']!)[0].id === id, 'the phone holds its program and the pointer to it');
    for (const [what, afresh] of STARTS) {
      // With its program: This Week, and the start itself writes nothing (the screen makes the launch as it mounts).
      const live = storeOf(keys);
      assert.equal(firstScreen(live, afresh), 'week', what);
      assert.deepStrictEqual(held(live), keys, what + ': every key byte equal');

      // Archived in the beta's own list: the last program's archive leaves no pointer, and the start changes nothing.
      const gone = storeOf(keys);
      assert.ok(archiveProgram(gone, id, id, NOW, silent), 'archived');
      const archived = held(gone);
      assert.equal(archived['ia_active'], undefined, 'the archive of the only program leaves no pointer');
      assert.equal(JSON.parse(archived['ia_programs']!)[0].archived, true);
      assert.equal(firstScreen(gone, afresh), 'home', what + ', archived');
      assert.deepStrictEqual(held(gone), archived, what + ', archived: every key byte equal');

      // The same keys with the pointer still stored, as a file from another phone can hold them: Programs, and the
      // pointer alone is removed, as today's init removes it.
      const dangling = storeOf({ ...archived, ia_active: id });
      assert.equal(firstScreen(dangling, afresh), 'home', what + ', a pointer to the archived program');
      assert.deepStrictEqual(held(dangling), archived, what + ': the pointer cleared, every other key byte equal');
    }
  }, 120000);
});

describe('native Profile: a plan change that failed is flagged in Profile', () => {
  test('on the same keys today\'s launch says its own words once, and the beta\'s says Profile once', () => {
    // An overlay the engine cannot build (tests/integration/stored-state.test.ts makes the same one), laid in the
    // stored program of a phone of the page's, which then launches on it: the keys before that launch are the beta's.
    const broken = PAGE ? PAGE.brokenOverlay(fixtures.HALF_MANNY, CREATED, TODAY) : null;
    const pre = T.inputStore('the keys with an overlay the engine cannot build', () => broken!.pre);
    T.same('today\'s page keeps its words', ['A plan change failed to apply. Flag it in Bugs.'], () => broken!.toasts.filter((t) => /failed to apply/.test(t)));

    const said: string[] = [], logged: unknown[] = [];
    const grid = liveProgram(storeOf(pre), NOW, refreshReport((t) => said.push(t), (...x) => logged.push(x[0])));
    assert.ok(grid, 'the program still opens');
    assert.deepStrictEqual(said, ['A plan change failed to apply. Flag it in Profile.']);
    assert.deepStrictEqual(logged, ['overlay apply failed']);
  }, 60000);
});
