// The page's half of the Expo deck's swap walk (tests/integration/native-deck-swap.test.ts and the sweep of that
// name; MIGRATION.md phase 3, the deck's third session), and of every frozen walk that starts from `both`.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The beta's side and the
// frozen walks are in support/native-deck-swap.ts, which calls this through its DeckSwapPage only under
// UPDATE_WALKS=page. A walk not yet frozen takes `both` from here, as before: a second phone and the beta launched
// on one set of keys, compared live.
import assert from 'node:assert/strict';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import type { DeckProgram } from '../../frontends/native/src/deck/deck-screen.ts';
import type { PopSession } from '../../frontends/native/src/pop-up/pop-ups.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { held, pageSheet } from './native-deck-logging-page.ts';
import { iso } from './native-deck-swap.ts';
import { pops, sameReminder, seedBoth } from './native-pop-ups-page.ts';
import { launchNow } from './native-this-week-page.ts';
import { sqliteTestStore } from './sqlite-kv.ts';
import { Phone, training } from './stored-state.ts';

export { iso };
export { during, lifeLaunch, lifePhone, lifePlan, markDayDone, pageDeck, pressReminder, seedPage } from './native-deck-logging-page.ts';

let launched = 0;
/**
 * Both apps on one set of keys: a second phone launched on them at the first one's instant (today's page), and the
 * beta launched on the same keys into its own SQLite store. After the two launches the stores are equal. The grid
 * handed back is the launch's own, as the app holds it, never a copy: an edit the walk makes is made on the objects
 * the engine built (D291; a copy hid that the engine once shared some of them between days and builds). Then the
 * launch's reminder, which today's raises 600 ms in: the same pop-up on both, or none, left unanswered, and the
 * stores equal after it (support/native-pop-ups.ts answers one, over whole programs).
 */
export function both(P: Phone): { Q: Phone; store: StateStore; grid: DeckProgram } {
  const pre = P.dump();
  const Q = new Phone();
  for (const [k, v] of Object.entries(pre)) Q.damage(k, v);
  Q.launch(iso(launchNow(P)));
  const store = sqliteTestStore();
  for (const [k, v] of Object.entries(pre)) store.set(k, v);
  const grid = liveProgram(store, launchNow(Q).getTime(), { overlay: () => {}, freeze: () => {}, rebuild: () => {} }) as unknown as DeckProgram;
  assert.ok(grid, 'the store holds an active program');
  assert.deepStrictEqual(held(store), Q.dump(), 'after its own launch the beta holds the keys today\'s launch left');
  pops(Q);
  sameReminder(Q, { store, prog: grid } as unknown as PopSession, seedBoth(Q, (++launched * 69069 + 1) % 4294967296), null, 'the launch both apps made');
  return { Q, store, grid };
}

// ── The page's half of the frozen walks ──────────────────────────────────────────────────────────────────────────────

/** A second phone launched on the first one's keys at its instant (the page's lines of `both`). */
export function secondPhone(P: Phone): Phone {
  const Q = new Phone();
  for (const [k, v] of Object.entries(P.dump())) Q.damage(k, v);
  Q.launch(iso(launchNow(P)));
  return Q;
}
/** That phone launched again at another instant, on what the walk left. */
export function relaunch(Q: Phone, atMs: number): void { Q.launch(iso(new Date(atMs))); }
/** And launched at a local date and time, as a walk's own history launches it. */
export function launchAt(Q: Phone, when: string): void { Q.launch(when); }
/** The week the page has in view, and its training days. */
export function weekInView(Q: Phone): number { return Q.ev('calcCurrentWeek()') as number; }
export function trainingDays(Q: Phone, week: number): string[] { return training(Q, week) as string[]; }
/** Today's swap sheet for one lift of a day: the Angular sheet's open() over the page. */
export function swapSheetOnPage(Q: Phone, week: number, dayKey: string, secIdx: number, itemIdx: number): unknown { return pageSheet(Q, week, dayKey, secIdx, itemIdx); }
