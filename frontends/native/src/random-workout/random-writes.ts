// What Random Workout writes in the Expo app (MIGRATION.md phase 3, row 7; D289 P-NATIVEWRITES): Complete and the
// counter's reset. Both end in core's own writer of the Wildcard's record (state-programs.ts, ia_wild_<program>),
// and nothing else here names a key. It is the page's code around that writer (random-wildcard.ts), line for line,
// with its globals (the store, the active program, the clock) taken as arguments:
//
//   wildcardDayFor, completeWildcard, fireWildcardPopup, resetWildcardCounter
//
// The rulings are today's and keep their D-codes (V195 D64 and D71: a Wildcard is a substitute, never a completion;
// docs/decisions/wildcard.md). A swap and a minus are the deck's own writes (../deck/deck-writes.ts), handed the
// Wildcard's working day. A card's Log is the Wildcard tracker's (logWildMove, D301), and the done block's Undo takes
// one Wildcard back (undoWildcard, D300). The store is this app's own SQLite store.
import { getWeekMonday } from '@ia/core/engine/calendar.ts';
import { readWildcardDone, recordWildLog, writeWildcardDone } from '@ia/core/engine/state-programs.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import type { Fields } from '../deck/deck-screen';
import { type MoveFields, afterLog, loadVals, repVals } from '../deck/set-fields';
import type { PopCall } from '../pop-up/pop-ups';
import { isoDay } from '../this-week/week-view-model';
import { type ReadProgram, computeStreak, dayBeforeStart } from '../this-week/week-readers';
import { midnight } from '../this-week/week-screen';
import { type RandProgram, progUnit } from './random-screen';

type DatedProgram = RandProgram & ReadProgram;

/**
 * The page's wildcardDayFor: the program's week and day that hold today, by the date (never the week being viewed),
 * or null off the program's calendar, where a Wildcard still counts and stamps no day.
 */
export function wildcardDayFor(prog: RandProgram | null | undefined, now: Date): { week: number; dayKey: string } | null {
  const g = prog as DatedProgram | null | undefined;
  if (!g || !g.startDate || !g.weeks) return null;
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  const mon = getWeekMonday(g.startDate);
  const diff = Math.round((d.getTime() - mon.getTime()) / 86400000);
  if (diff < 0) return null;
  const week = Math.floor(diff / 7) + 1;
  const tw = g.totalWeeks || Object.keys(g.weeks).length;
  if (week < 1 || week > tw) return null;
  const dayKey = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][diff % 7]!;
  const wk = g.weeks[week];
  if (!wk || !wk[dayKey]) return null;
  if (dayBeforeStart(g, week, dayKey)) return null;
  return { week, dayKey };
}

/** What Complete did: the toast, and whether today is a day of the program, which adds to the streak (the pop-up's sub line reads it). */
export interface Completed { toast: string; counts: boolean }

/**
 * The page's completeWildcard: the title joins the record once, stamped with today's day of the program when there
 * is one; then the toast. The sheet closes, This Week is drawn again and the pop-up follows 380 ms on (the screen's).
 */
export function completeWildcard(store: StateStore, prog: RandProgram, title: string, now: Date): Completed {
  const done = readWildcardDone(store, prog.id);
  const slot = wildcardDayFor(prog, now);
  if (!done.some((d) => d.title === title)) done.push({ title, ts: now.getTime(), week: slot ? slot.week : null, dayKey: slot ? slot.dayKey : null });
  writeWildcardDone(store, prog.id, done);
  return { toast: title + ' logged ✓', counts: !!slot };
}
/** The pop-up follows Complete by this long. */
export const WILD_POP_MS = 380;

/**
 * The page's fireWildcardPopup: its own dispatcher, never the completion's (which raises the season banner on the
 * last scheduled day). A training day and a rest day both add to the streak (D356); before the program starts and
 * after it ends, none does. The streak is read when the pop-up is raised, after the record was written.
 */
export function fireWildcardPopup(store: StateStore, prog: RandProgram, counts: boolean, now: Date): PopCall {
  return { tier: 'workout', opts: {
    kicker: 'Wildcard done',
    msg: 'You showed up. That is the whole game.',
    sub: counts ? 'Streak: ' + computeStreak(store, prog as DatedProgram, prog.id, midnight(now)) + '.' : 'Streak holds.',
  } };
}

/**
 * The done block's Undo, its second tap (D300 P-WILDUNDO, the Expo app's own): that one title's entry taken out of the
 * record, whatever day it was done on, every other entry kept. Returns the toast.
 */
export function undoWildcard(store: StateStore, prog: RandProgram, title: string): string {
  writeWildcardDone(store, prog.id, readWildcardDone(store, prog.id).filter((d) => d.title !== title));
  return 'Wildcard taken back ✓';
}

/**
 * Log on a Wildcard card (D301 P-WILDLOG): the move's sets go to the Wildcard tracker, `ia_wildlog_<program>`, under
 * the workout's title and today's date, and nowhere else: no lift history, no day's log, no snapshot, on any day. The
 * loads are as typed, in the program's unit; a move with one load field and no set loads takes it for every set.
 * The card then reads logged, as a program card does, and the toast names the unit.
 */
export function logWildMove(store: StateStore, prog: RandProgram, title: string, F: Fields, x: { exKey: string; name: string }, now: Date): { fields: Fields; toast: string | null } {
  const f: MoveFields | undefined = F[x.exKey];
  if (!f) return { fields: F, toast: null };
  const unit = progUnit(prog);
  const reps = repVals(f);
  let loads = loadVals(f);
  let top = loads.length ? Math.max(...loads) : 0;
  if (!(top > 0) && f.load) {
    const v = parseFloat(f.load.value !== '' ? f.load.value : f.load.placeholder);
    if (!isNaN(v) && v > 0) { top = v; loads = reps.length ? reps.map(() => v) : [v]; }
  }
  const hasW = top > 0;
  if (!reps.length && !hasW) return { fields: F, toast: 'Nothing to log here' };
  recordWildLog(store, prog.id, title, x.name, { reps, loads: hasW ? loads : [], unit }, now.getTime(), isoDay(now));
  return { fields: { ...F, [x.exKey]: afterLog(f, hasW, top, unit) }, toast: hasW ? top + ' ' + unit + ' logged ✓' : 'Logged ✓' };
}

/** The page's resetWildcardCounter, its second tap: the record emptied. Returns the toast. */
export function resetWildcards(store: StateStore, prog: RandProgram): string {
  writeWildcardDone(store, prog.id, []);
  return 'Wildcard counter reset ✓';
}
