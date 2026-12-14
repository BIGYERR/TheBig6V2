// The watch import's guided setup in the Expo app (MIGRATION.md phase 4; D292 Amendment 3,
// docs/decisions/watch-import.md), on a test phone's keys through the beta's own launch: when the card stands on This
// Week, and what the setup's own calls write. The card is the model's to show (inviteShows) over what the store and
// iOS say; the setup's calls are Allow (allowWatch), the check (checkWatch) and Not now (hideInvite).
//
// Every expected value is typed by hand: the import's key as Allow leaves it on the day of the launch, the hide's
// key as "1", and the counts the stand in for Health holds (six runs COROS saved, two another app did).
//
// Every launch a phone makes here is a launch of the beta's seam too, held equal key for key
// (support/native-launch.ts).
//
// Frozen (the walkers' freeze, MIGRATION.md section 6, decision 28): what the page stored and showed at every step is
// in tests/snapshots/walks/integration-native-watch-setup.json, and this file runs the Expo app alone against it
// (support/walk-tape.ts). It starts from both apps launched on one set of keys (support/native-deck-swap.ts both); the
// page's half is support/native-run-day-page.ts with support/native-launch-page.ts, booted only under
// UPDATE_WALKS=page, where every comparison is made live against the page as before and the record is written; from
// the record each launch the page made is replayed where it fell. The day a walk picks from the page's own program is
// the record's, and is read again on the beta's grid.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import type { WatchRun } from '@ia/core';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { launch } from '../../frontends/native/src/this-week/week-screen.ts';
import type { HealthBridge } from '../../frontends/native/src/watch-import/health-bridge.ts';
import { checkWatch } from '../../frontends/native/src/watch-import/watch-check.ts';
import { allowWatch } from '../../frontends/native/src/watch-import/watch-read.ts';
import { answerOf, checklist, inviteShows } from '../../frontends/native/src/watch-import/watch-setup-model.ts';
import { WATCH_INVITE_KEY, WATCH_KEY, hideInvite, inviteHidden, readWatch } from '../../frontends/native/src/watch-import/watch-store.ts';
import { watchBlock } from '../../frontends/native/src/watch-import/your-watch-model.ts';
import { fixtures } from '../support/core-engine.ts';
import { both } from '../support/native-deck-swap.ts';
import { sameLaunch } from '../support/native-launch.ts';
import { walkTape } from '../support/walk-tape.ts';

const CREATED = '2026-08-29T09:00:00';
/** The launch the phone is on, and the same instant as the beta's clock reads it. */
const TODAY = '2026-09-09T09:00:00';
const NOW = new Date(2026, 8, 9, 9, 0, 0).getTime();
/** The import's key as Allow leaves it on that day: connected, COROS read, nothing read yet. */
const CONNECTED = '{"since":"2026-09-09","source":"COROS","last":null,"ids":[],"runs":[]}';

const T = walkTape('integration/native-watch-setup');
T.on('launch', (what: string) => sameLaunch(T, null, null, what));
// The page's half: its test phones, only while the record is made.
const PAGE = T.fromPage ? await import('../support/native-run-day-page.ts') : null;
if (T.fromPage) (await import('../support/native-launch-page.ts')).tapeLaunches(T);

/** A phone with The Half Manny on it, the beta's own store over its keys after the beta's own launch. */
function phone(): StateStore {
  return both(T, PAGE, PAGE ? PAGE.madeAt(fixtures.HALF_MANNY, CREATED, TODAY) : null).store;
}

const dump = (store: StateStore): Record<string, string> => Object.fromEntries(store.keys().sort().map((k) => [k, store.get(k)!]));
/** The keys whose bytes differ between two records of a store, by name. */
const changed = (a: Record<string, string>, b: Record<string, string>): string[] => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort().filter((k) => a[k] !== b[k]);

const run = (id: string, source: string, daysBack: number): WatchRun => ({ id, source, startMs: NOW - daysBack * 86400000, seconds: 2700, metres: 7500, indoor: false });
/** Six runs COROS saved in the last thirty days, and two another app did. */
const SIX: WatchRun[] = [run('c1', 'COROS', 1), run('c2', 'COROS', 3), run('h1', 'Health', 4), run('c3', 'COROS', 8), run('c4', 'COROS', 15), run('h2', 'Strava', 16), run('c5', 'COROS', 22), run('c6', 'COROS', 29)];

/** A stand in for Health: iOS's sheet answers `allows`, and it hands back the runs it holds inside the window asked. */
function health(runs: WatchRun[], allows = true): HealthBridge {
  return {
    asked: async () => true,
    allow: async () => allows,
    runs: async (from, to) => runs.filter((r) => r.startMs >= from.getTime() && r.startMs <= to.getTime()),
    moved: async () => false,
    watch: () => () => {},
  };
}

/** Whether the card stands, as WatchInvite.tsx asks it: a build with Health, the store's day connected, iOS's word, the hide. */
const cardShows = (store: StateStore, asked: boolean): boolean => inviteShows(true, readWatch(store).since, asked, inviteHidden(store));

describe('the card on This Week (D292 Amendment 3 item 1)', () => {
  test('it stands on a fresh store', () => {
    const store = phone();
    assert.equal(store.get(WATCH_KEY), null);
    assert.equal(store.get(WATCH_INVITE_KEY), null);
    assert.equal(cardShows(store, true), true);
    assert.equal(cardShows(store, false), true);
    assert.equal(inviteShows(false, readWatch(store).since, true, inviteHidden(store)), false, 'a build with no Health has no card');
  });

  test('Not now writes its one key, and the card is gone after a relaunch', () => {
    const store = phone();
    const before = dump(store);
    hideInvite(store);
    assert.deepStrictEqual(changed(dump(store), before), ['ia_watch_invite']);
    assert.equal(store.get('ia_watch_invite'), '1');
    assert.equal(cardShows(store, true), false);
    // The beta's own launch, a day later, on the same store.
    const again = launch(store, NOW + 86400000, () => {});
    assert.ok(again.prog, 'the program is still in hand');
    assert.equal(store.get('ia_watch_invite'), '1', 'the launch leaves the hide as it was');
    assert.equal(store.get(WATCH_KEY), null, 'and the import\'s key unwritten');
    assert.equal(cardShows(store, true), false);
    assert.equal(cardShows(store, false), false);
  });

  test('it is gone once Allow has run, with nothing hidden', async () => {
    const store = phone();
    assert.equal(await allowWatch(store, health([]), NOW), true);
    assert.equal(store.get(WATCH_INVITE_KEY), null);
    assert.equal(cardShows(store, true), false);
    // A backup's day connected on a phone iOS has not asked: not set up, and the card stands again.
    assert.equal(cardShows(store, false), true);
  });

  test('Allow that Health refuses keeps nothing, and the card stands', async () => {
    const store = phone();
    const before = dump(store);
    assert.equal(await allowWatch(store, health([], false), NOW), false);
    assert.deepStrictEqual(changed(dump(store), before), []);
    assert.equal(cardShows(store, true), true);
  });
});

describe('what the setup\'s own calls write (D292 Amendment 3)', () => {
  test('Allow writes the import\'s key as it always did, the check writes nothing, and no other key moves', async () => {
    const store = phone();
    const before = dump(store);
    const h = health(SIX);
    assert.equal(await allowWatch(store, h, NOW), true);
    assert.deepStrictEqual(changed(dump(store), before), ['ia_watch']);
    assert.equal(store.get('ia_watch'), CONNECTED);
    const allowed = dump(store);
    const check = await checkWatch(h, readWatch(store).source, NOW);
    assert.deepStrictEqual(check, { found: 6, any: true });
    assert.deepStrictEqual(changed(dump(store), allowed), [], 'the check writes not one key');
    assert.equal(store.get('ia_watch_invite'), null, 'the hide is written on Not now alone');
    // What the athlete then reads, over the store as it stands.
    assert.equal(answerOf(check).line, 'Found 6 runs from COROS in the last 30 days.');
    assert.deepStrictEqual(checklist(true, check).rows.map((r) => r.state), ['ok', 'ok', 'ok']);
    assert.deepStrictEqual(watchBlock(readWatch(store), true, check), { note: 'COROS through Apple Health. 6 runs found. Checked just now.', button: 'Open', runs: [] });
  });

  test('the check before Allow, and again after, leaves the store byte for byte', async () => {
    const store = phone();
    const before = dump(store);
    assert.deepStrictEqual(await checkWatch(health(SIX), readWatch(store).source, NOW), { found: 6, any: true });
    assert.deepStrictEqual(await checkWatch(health([]), readWatch(store).source, NOW), { found: 0, any: false });
    assert.deepStrictEqual(changed(dump(store), before), []);
  });

  test('the check counts the app the store reads, inside thirty days', async () => {
    const store = phone();
    await allowWatch(store, health(SIX), NOW);
    // A run thirty one days back is outside the window; one from the day before the day connected is inside it.
    const old = [...SIX, run('c0', 'COROS', 31)];
    assert.deepStrictEqual(await checkWatch(health(old), readWatch(store).source, NOW), { found: 6, any: true });
    assert.deepStrictEqual(await checkWatch(health(SIX), 'Health', NOW), { found: 1, any: true });
    assert.deepStrictEqual(await checkWatch(health(SIX.filter((r) => r.source !== 'COROS')), readWatch(store).source, NOW), { found: 0, any: true });
  });

  test('Not now after Allow writes the hide alone', async () => {
    const store = phone();
    await allowWatch(store, health(SIX), NOW);
    const allowed = dump(store);
    hideInvite(store);
    assert.deepStrictEqual(changed(dump(store), allowed), ['ia_watch_invite']);
    assert.equal(store.get('ia_watch'), CONNECTED);
    assert.equal(store.get('ia_watch_invite'), '1');
  });
});
