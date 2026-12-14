// The page's half of the Expo deck's swap walk (tests/integration/native-deck-swap.test.ts and the sweep of that
// name; MIGRATION.md phase 3, the deck's third session), and of every frozen walk that starts from `both`.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The beta's side and the
// frozen walks are in support/native-deck-swap.ts, which calls this through its DeckSwapPage only under
// UPDATE_WALKS=page. Every walk that starts from `both` is frozen (slice 4), so the live `both` that compared the two
// apps at once is gone; what is left here are the page's own lines.
import { pageSheet } from './native-deck-logging-page.ts';
import { iso } from './native-deck-swap.ts';
import { launchNow } from './native-this-week-page.ts';
import { Phone, training } from './stored-state.ts';

export { iso };
export { during, lifeLaunch, lifePhone, lifePlan, markDayDone, pageDeck, pressReminder, seedPage } from './native-deck-logging-page.ts';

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
