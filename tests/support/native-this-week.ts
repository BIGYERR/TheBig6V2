// This Week in the Expo app, held to the screen the old page drew (tests/integration/native-this-week.test.ts and the
// sweep of that name). The walkers' freeze (MIGRATION.md section 6, decision 28): what the page drew at each launch
// is on the walk's tape (support/walk-tape.ts), and this file draws the Expo app's side alone.
//
//   the page   the Angular screen's own model fed by the legacy page's own functions, while the record was made
//              (the page went at the delete step; its record stays).
//   the beta   frontends/native/src/this-week/week-screen.ts over core's store, the phone's keys in it (nativeView).
//
// Each draws its own grid: the page the one it held (activeProg), the Expo app the one its own launch hands back from
// the phone's keys (liveProgram, core's refreshStoredProgram). What the Expo side starts from at a launch is the
// phone's keys and the launch's instant, which the record holds whole.
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { type ScreenProgram, drawWeek, liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import type { WeekView } from '../../frontends/native/src/this-week/week-view-model.ts';
import type { Tape } from './walk-tape.ts';

/** The Expo app's screen for a title and a column, over the grid given (its own launch's). */
export function nativeView(store: StateStore, grid: ScreenProgram, now: Date, shown: number | null, picked: number | null, gps: boolean): WeekView {
  return JSON.parse(JSON.stringify(drawWeek(store, grid, now, { shown, picked }, gps).view)) as WeekView;
}

/** How many draws a comparison made, by what they held, so a test can say it compared something. */
export interface Seen { draws: number; cards: number; rests: number; done: number; skipped: number; wild: number; injury: number; travel: number; race: number }
export const seen = (): Seen => ({ draws: 0, cards: 0, rests: 0, done: 0, skipped: 0, wild: 0, injury: 0, travel: 0, race: 0 });

/** Keys in a store of core's (the plain map unless one is given), as the Expo app holds them. */
export function storeOf(keys: Record<string, string>, store: StateStore = memoryStore()): StateStore {
  for (const [k, v] of Object.entries(keys)) store.set(k, v);
  return store;
}
/** A store's keys, sorted, as a test phone's dump holds them. */
export const keysOf = (s: StateStore): Record<string, string> => Object.fromEntries(s.keys().sort().map((k) => [k, s.get(k)!]));

/**
 * The Expo app's own grid from a store: its launch (liveProgram) at the instant given. Plain data. `told` counts the
 * failures the launch reported, when given.
 */
export function gridOf(store: StateStore, now: Date, told: { overlay: number; freeze: number; rebuild: number } = { overlay: 0, freeze: 0, rebuild: 0 }): ScreenProgram {
  const grid = liveProgram(store, now.getTime(), { overlay: () => { told.overlay++; }, freeze: () => { told.freeze++; }, rebuild: () => { told.rebuild++; } });
  if (!grid) throw new Error('the store holds no active program');
  return JSON.parse(JSON.stringify(grid)) as ScreenProgram;
}

/** One launch of a test phone, as the walk holds it: what the Expo side starts from, from the record. */
export class Launch {
  readonly T: Tape;
  /** The phone's keys, and the launch's clock as the page read it (pinClock). */
  readonly keys: Record<string, string>;
  readonly now: Date;
  constructor(T: Tape) {
    this.T = T;
    this.keys = T.inputStore('the phone\'s keys');
    this.now = new Date(T.input<number>('the instant'));
  }
  /** The phone's keys in a store of core's. */
  store(into?: StateStore): StateStore { return storeOf(this.keys, into); }
  /** The grid the page held, compared to the Expo app's own. */
  sameGrid(label: string, grid: ScreenProgram): void { this.T.same(label, grid); }
  /** The title the Angular screen showed at this launch. */
  sameShown(label: string, shown: number | null): void { this.T.same(label, shown); }
  /** A drawn screen, compared to the page's. */
  sameView(label: string, native: unknown): void { this.T.same(label, native); }
  /** Whether the legacy currentWeek is still the week holding today, as a launch leaves it. */
  bootWeek(): boolean { return this.T.input<boolean>('the page still sits on the week it launched on'); }
  /** A store after the walk's reads, against the phone's keys: nothing was written. */
  sameKeys(label: string, s: StateStore): void { this.T.sameStore(label, keysOf(s)); }
}

/**
 * Every title of the program, each with the launch's own pick and with each of the seven columns picked: the Expo
 * app's draw compared to the page's, under `what`. Returns what the draws held.
 */
export function everyDraw(L: Launch, what: string, tally: Seen = seen()): Seen {
  const store = L.store();
  const grid = gridOf(store, L.now);
  const total = L.T.input<number>('the program\'s weeks');
  for (const gps of [true, false]) {
    for (let shown = 1; shown <= total + 1; shown++) {
      for (const picked of [null, 0, 1, 2, 3, 4, 5, 6]) {
        // The run card's words turn on gps alone: every pick with it, the launch's own pick without.
        if (!gps && picked !== null) continue;
        const native = nativeView(store, grid, L.now, shown, picked, gps);
        L.sameView(what + 'title ' + shown + ', column ' + picked + (gps ? ', gps' : ''), native);
        // What the draw held, read from the Expo app's, which the line above holds equal to the page's.
        tally.draws++;
        const d = native.days;
        if (d) {
          tally.cards += d.cards.length;
          if (d.rest) tally.rests++;
          tally.done += d.cards.filter((c) => c.done).length;
          tally.skipped += d.cards.filter((c) => c.skip && c.skip.on).length;
          if (d.wildcard !== null) tally.wild++;
        }
        if (native.injuryWeek) tally.injury++;
        // A travel day's card says so in its meta line; a whole week of them reads Maintenance Week on the pill.
        if (native.pill.html === 'Maintenance Week' || (d && d.cards.some((c) => c.meta.endsWith(' · Travel')))) tally.travel++;
        if (native.row.kind === 'race') tally.race++;
      }
    }
  }
  return tally;
}
