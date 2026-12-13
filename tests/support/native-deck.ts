// The swipe deck in the Expo app, held to the deck the old page drew (tests/integration/native-deck.test.ts and the
// sweep of that name). The walkers' freeze (MIGRATION.md section 6, decision 28): what the page drew for each day is
// on the walk's tape (support/walk-tape.ts), and this file draws the Expo app's side alone.
//
//   the page   the Angular deck's own models fed by the legacy page's own functions (support/native-deck-page.ts
//              pageDay), read only under UPDATE_WALKS=page, where every comparison below is made live and recorded.
//   the beta   frontends/native/src/deck/deck-screen.ts over core's store, the phone's keys in it, and over the grid
//              its own launch hands back (support/native-this-week.ts gridOf).
//
// Each day is compared twice: its cards (every card of every training day, the cool down's alone included), and the
// deck Start opens (its title, the card it opens on, Call it's effort and notes, whether the day is done), or none.
// What the Expo side starts from at a launch is the phone's keys, the launch's instant and the days the page's grid
// trains on, which the record holds whole.
import type { StateStore } from '@ia/core/engine/state-store.ts';
import type { DeckCard } from '../../frontends/native/src/deck/deck-model.ts';
import { type DeckProgram, type DeckView, dayCards, deckView } from '../../frontends/native/src/deck/deck-screen.ts';
import { gridOf, storeOf } from './native-this-week.ts';
import type { PagePhone, Tape } from './walk-tape.ts';

/** One day, drawn: its cards, and the deck Start opens, or null where it opens none. */
export interface DayDeck { cards: DeckCard[]; view: DeckView | null }

const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
export const DAYS7 = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/** What a draw of today's deck made the page hold, so a test can say which readers a comparison went through. */
export interface Went { drafts: number; cross: number; warned: number }

/** The page's half, as this walk calls it (support/native-deck-page.ts; null when the walk runs from its record). */
export interface DeckPage {
  pageDay(P: any, week: number, dayKey: string, went?: Went): unknown;
  deckDays(P: any): [number, string][];
}

/** The Expo app's deck for a day, over the grid and the store given. */
export function nativeDay(store: StateStore, grid: DeckProgram, week: number, dayKey: string, nowMs: number): DayDeck {
  return plain({ cards: dayCards(store, grid, week, dayKey, nowMs), view: deckView(store, grid, week, dayKey, nowMs) });
}

/** What the comparisons held, so a test can say it compared something of each kind. */
export interface Seen {
  days: number; decks: number; coolOnly: number; cards: number; lift: number; round: number; block: number; cool: number;
  logged: number; skipped: number; swapped: number; added: number; moves: number; rows: number; loads: number; reuse: number; stale: number;
  drafts: number; cross: number; warned: number; done: number; noted: number;
}
export const seen = (): Seen => ({
  days: 0, decks: 0, coolOnly: 0, cards: 0, lift: 0, round: 0, block: 0, cool: 0, logged: 0, skipped: 0, swapped: 0, added: 0, moves: 0, rows: 0,
  loads: 0, reuse: 0, stale: 0, drafts: 0, cross: 0, warned: 0, done: 0, noted: 0,
});

/**
 * One launch of a test phone, as the deck's walk holds it on both sides: the page's phone (null from the record) and
 * what the Expo side starts from, the phone's keys in a store of core's and the grid its own launch hands back.
 */
export class DeckLaunch {
  readonly T: Tape;
  readonly PAGE: DeckPage | null;
  readonly P: PagePhone | null;
  readonly keys: Record<string, string>;
  readonly now: number;
  readonly store: StateStore;
  readonly grid: DeckProgram;
  constructor(T: Tape, PAGE: DeckPage | null, P: PagePhone | null) {
    this.T = T;
    this.PAGE = PAGE;
    this.P = P;
    this.keys = T.inputStore('the phone\'s keys', () => P!.dump());
    this.now = T.input('the instant', () => P!.ev('Date.now()') as number);
    this.store = storeOf(this.keys);
    this.grid = gridOf(this.store, new Date(this.now)) as unknown as DeckProgram;
  }
  /** The Expo app's deck for a day of this launch. */
  day(week: number, dayKey: string): DayDeck { return nativeDay(this.store, this.grid, week, dayKey, this.now); }
  /** A day's deck, compared to the page's: its cards, then the deck Start opens. Returns the Expo app's. */
  sameDay(what: string, week: number, dayKey: string, went?: Went): DayDeck {
    const native = this.day(week, dayKey);
    let page: DayDeck | null = null;
    const drawn = (): DayDeck => (page ??= this.PAGE!.pageDay(this.P, week, dayKey, went) as DayDeck);
    this.T.same(what + ': the cards', native.cards, () => drawn().cards);
    this.T.same(what + ': the deck Start opens', native.view, () => drawn().view);
    return native;
  }
}

/**
 * Every training day of every week the phone's program holds: the Expo app's draw compared to the page's, under
 * `what`. The Expo app draws over its own launch's grid, from a store holding the phone's keys. Returns what the
 * draws held: read from the Expo app's, which each comparison holds equal to the page's, but for the three counts
 * of the page's own readers (a set draft read, a load from another program, the stale warning spoken).
 */
export function everyDeck(L: DeckLaunch, what: string, tally: Seen = seen()): Seen {
  const days = L.T.input('the days the page\'s grid trains on', () => L.PAGE!.deckDays(L.P));
  const went: Went = { drafts: 0, cross: 0, warned: 0 };
  for (const [w, d] of days) {
    const day = L.sameDay(what + ', week ' + w + ', ' + d, w, d, went);
    tally.days++;
    if (day.view) { tally.decks++; if (day.view.dayDone) tally.done++; if (day.view.notes) tally.noted++; } else if (day.cards.length) tally.coolOnly++;
    for (const c of day.cards) {
      if (c.kind === 'finish') continue;
      tally.cards++;
      tally[c.kind]++;
      if (c.logged) tally.logged++;
      if (c.skipped) tally.skipped++;
      if (c.swappedFrom) tally.swapped++;
      for (const v of c.views) if (v.kind === 'section') for (const x of v.body.items) {
        if (x.kind !== 'card') continue;
        tally.moves++;
        if (x.added) tally.added++;
        if (x.log && x.log.sets) tally.rows += x.log.sets.rows.length;
        if (x.log && x.log.load) tally.loads++;
        if (x.log && x.log.load && x.log.load.reuse) { tally.reuse++; if (x.log.load.reuse.stale) tally.stale++; }
      }
    }
  }
  const read = L.T.input('what the page\'s readers went through', () => went);
  tally.drafts += read.drafts; tally.cross += read.cross; tally.warned += read.warned;
  return tally;
}
