// Random Workout in the Expo app, as a view (MIGRATION.md phase 3, row 7): the stored state, the program in hand, the
// day last opened and a draw in, the sheet out. It is the Angular screen's own reads (random-workout.ts over
// random-workout-model.ts, a copy held to the byte) with the page's globals taken as arguments:
//
//   randFilter, lastRandIdx           RandState, kept for the app's life: the filter and the last draw outlive the sheet
//   _wildDraw (D250 P-WILDEDIT)       WildDraw: the draw's own working day, which a swap or a minus changes and nothing stores
//   activeProg, currentWeek           the program in hand and the week This Week holds as its own
//   currentDayKey, _unitLabel,
//   _staleWarnShown, _staleWarnSrc    DayInHand (../deck/deck-screen.ts): what the last deck or sheet opened left behind
//
// The cards are the session sheet's own (sectionsView), read as the Angular sectionReads reads them with the source
// 'wild': each section off the working day, each swap chip off the working day's own swaps, and everything else as
// the workout's own logs in the Wildcard tracker (D356 P-WILDALONE, 1.19.0): the check, the sets and the last load are
// the ones logged on a Wildcard, never a program day's. A card is drawn in the program's own unit and its Log goes to
// that tracker alone (D301 P-WILDLOG, 1.6.0), whose "Last time" line each card reads.
// Nothing here writes a key: what the sheet writes is random-writes.ts and ../deck/deck-writes.ts.
import { exStoreKey } from '@ia/core/engine/exercise-library.ts';
import { type WildLogMove, lastWildMove, readWildcardDone, readWildLog } from '@ia/core/engine/state-programs.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import type { ExCard, ExEntry, ExSection, SectionView } from '../day-detail/session-sections-model';
import { sectionsView } from '../day-detail/session-sections-model';
import type { Session, WildDay } from '../deck/deck-writes';
import { type DayInHand, type DeckProgram, type Fields, deckReads } from '../deck/deck-screen';
import { fieldsOf } from '../deck/set-fields';
import { isoDay } from '../this-week/week-view-model';
import { RAND_POOLS } from './random-pools';
import { type RandFilter, type RandView, type RandWorkout, randCount, randDraw, randPool, randView } from './random-workout-model';

/** The program in hand, as far as Random Workout reads it. */
export type RandProgram = DeckProgram & { goal?: string };
/** What outlives the sheet (the Angular screen's filter signal and the page's lastRandIdx): the filter, the last draw. */
export interface RandState { filter: RandFilter; lastIdx: number }
export const newRandState = (): RandState => ({ filter: 'mine', lastIdx: -1 });

/** The page's _wildDraw: the workout drawn, and its own working day (a copy of its sections, the swaps made on it). */
export interface WildDraw extends WildDay { w: RandWorkout; sections: ExSection[] }
/** An open sheet: the working day, and its head as the draw read it (the badge is not read again until the next draw). */
export interface RandOpen { wild: WildDraw; head: RandView }

/** The page's activeProg?.goal||'balanced'. */
export const goalOf = (prog: RandProgram | null | undefined): string => (prog && prog.goal) || 'balanced';

/**
 * The Angular reroll(): a workout other than the last drawn, from the pool the filter names, its working day made
 * afresh, and its head read against the Wildcards already done. The draw's index is kept for the next one.
 */
export function drawRandom(st: RandState, store: StateStore, prog: RandProgram, random: () => number): RandOpen {
  const goal = goalOf(prog);
  const pool = randPool(RAND_POOLS, goal, st.filter);
  const idx = randDraw(pool.length, st.lastIdx, random);
  st.lastIdx = idx;
  const w = pool[idx]!;
  const wild: WildDraw = { w, sections: JSON.parse(JSON.stringify(w.sections || [])) as ExSection[], swaps: [] };
  return { wild, head: randView(w, readWildcardDone(store, prog.id), goal) };
}

/** The page's swapOriginOf for a Wildcard card: the lift the newest of the working day's own swaps took this name from. */
export function wildOrigin(wild: WildDay, name: string): string | null {
  const hit = (wild.swaps || []).filter((e) => e && e.to === name).pop();
  return (hit && hit.from) || null;
}

/** The program's unit (D301 item 3: a Wildcard's cards are drawn in it, never the last opened day's label). */
export const progUnit = (prog: RandProgram): 'lbs' | 'kg' => (prog.cfg && prog.cfg.unit === 'kg' ? 'kg' : 'lbs');

/** The program as a Wildcard card reads it: in the program's own unit (D301 item 3). */
export function inUnit(prog: RandProgram): RandProgram {
  return { ...prog, cfg: { ...(prog.cfg || {}), unit: progUnit(prog) } };
}

/**
 * What a Wildcard card's taps write under: the week in hand and the day last opened, blank when none was (the page's
 * logExerciseWeight stores currentDayKey||''). The page's Log turns the load field and names its toast by the
 * program's unit, and turns each set's load by the unit label, which is the last opened day's: both are handed on.
 */
export function wildSession(store: StateStore, prog: RandProgram, hand: DayInHand, week: number): Session {
  return { store, prog, week, dayKey: hand.dayKey || '', label: progUnit(prog) };
}

const KG_LB = 0.453592;
/** A Wildcard has no week of the program: its entries carry this one, and their day is their date. */
const WILD_WEEK = 1;
/**
 * The workout's own logs of a move, as a card reads a lift's entries (D356): one a date, in pounds, newest last. A
 * card reads logged for as long as today's date holds the move, on this sheet and on the next one opened.
 */
function wildEntries(store: StateStore, prog: RandProgram, title: string, exKey: string): ExEntry[] {
  return (readWildLog(store, prog.id)[title] || []).flatMap((e) => Object.entries(e.moves).filter(([name]) => exStoreKey(name) === exKey).map(([, m]) => {
    const lb = m.loads.map((v) => (m.unit === 'kg' ? v / KG_LB : v));
    return { weight: lb.length ? Math.max(...lb) : 0, setsDone: m.reps, setsW: lb, week: WILD_WEEK, day: e.date, ts: e.ts };
  }));
}

/** The Angular drawSections(): the working day's cards, on every draw and again after a swap or a minus on one. */
export function wildSections(store: StateStore, prog: RandProgram, wild: WildDraw, nowMs: number): SectionView[] {
  const kg = progUnit(prog) === 'kg';
  return sectionsView(wild.sections, undefined, {
    ...deckReads(store, inUnit(prog), WILD_WEEK, isoDay(new Date(nowMs)), nowMs),
    entries: (k) => wildEntries(store, prog, wild.w.title, k),
    entryDay: (e) => (e as { day?: string }).day || '',
    crossLast: () => null,
    readDraft: () => null,
    // As typed: a program's load is shown to the half kilogram, and this one was never turned to whole pounds.
    toDispW: (x) => (x === '' || x == null ? '' : kg ? Math.round(+(x as number) * KG_LB * 100) / 100 : +(x as number)),
    // "Last time" says when a load is from, so no card asks if it still holds.
    warnShown: () => true,
    daySection: (i) => wild.sections[i] || null,
    swapOrigin: (n) => wildOrigin(wild, n),
  });
}

/** A move's last log in a workout, as its card says it (D301 item 4): "Last time: 5, 5 at 100 lbs", reps alone with no load. */
export function lastTimeLine(m: WildLogMove | null): string | null {
  if (!m || !m.reps.length) return null;
  const top = m.loads.length ? Math.max(...m.loads) : 0;
  return 'Last time: ' + m.reps.join(', ') + (top > 0 ? ' at ' + top + ' ' + m.unit : '');
}

/** Each card's "Last time" line on a Wildcard's own sheet (D301 item 4), by its key; a move never logged has none. */
export function wildLastLines(store: StateStore, prog: RandProgram, title: string, sections: SectionView[]): Record<string, string> {
  const log = readWildLog(store, prog.id);
  const out: Record<string, string> = {};
  for (const x of wildMoves(sections)) {
    const line = lastTimeLine(lastWildMove(log, title, x.name));
    if (line) out[x.exKey] = line;
  }
  return out;
}

/** A sheet as drawn: the draw, and its cards. */
export interface RandSheet extends RandOpen { sections: SectionView[] }
/**
 * The Angular open() and setFilter(): a fresh draw and its cards. Made where the tap lands, never while the screen
 * draws: a draw moves the last index on.
 */
export function openRandom(st: RandState, store: StateStore, prog: RandProgram, random: () => number, nowMs: number): RandSheet {
  const o = drawRandom(st, store, prog, random);
  return { ...o, sections: wildSections(store, prog, o.wild, nowMs) };
}

/** Every move's card of the sheet, in order. */
export function wildMoves(sections: SectionView[]): ExCard[] {
  return sections.flatMap((sec) => (sec.kind === 'section' ? sec.body.items : [])).filter((x): x is ExCard => x.kind === 'card');
}
/** Each move's fields as its card draws them: at a draw, and again after every redraw. */
export function wildFields(sections: SectionView[]): Fields {
  const out: Fields = {};
  for (const x of wildMoves(sections)) out[x.exKey] = fieldsOf(x);
  return out;
}

/** The sheet's head read again against the record, after an Undo (D300): the badge and Complete come back. */
export function headAgain(store: StateStore, prog: RandProgram, wild: WildDraw): RandView {
  return randView(wild.w, readWildcardDone(store, prog.id), goalOf(prog));
}

/** The Angular updateCounter(): the goal's own Wildcards done, out of how many its pool holds, on This Week's button. */
export function randCounter(store: StateStore, prog: RandProgram | null | undefined): string {
  return randCount(prog ? readWildcardDone(store, prog.id) : [], RAND_POOLS, goalOf(prog));
}

/** The words of the sheet that no model holds (the Angular template's, and the page's reset). */
export const RAND_WORDS = {
  back: '← Back',
  reset: '↺ Reset',
  again: 'Tap again',
  resetLabel: 'Reset wildcard counter',
  badge: 'Wildcard',
  badgeDone: 'Done Before ✓',
  doneBlock: '✓ You\'ve done this one before',
  /** The done block's Undo (D300), which asks again with `again` as the reset does. */
  undo: 'Undo',
  complete: ' Complete',
  completeIcon: '✅',
} as const;
/** The reset asks again for this long (the page's two tap reset). */
export const RESET_ASK_MS = 3000;
