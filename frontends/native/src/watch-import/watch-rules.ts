// Where a watch's run goes (MIGRATION.md phase 4; D292 P-WATCHIMPORT items 3 and 4 with Amendments 1 and 4,
// docs/decisions/watch-import.md). One rule, on what a day holds and nothing else: no store, no Health, no clock.
//
// A TRAINING DAY whose run is a whole outing, or a race plan's Speed Run, takes the fields its own hand log form
// writes. Not a day with no run card (a lift only day, a ride or a swim, a run swapped to another sport), not a
// skipped run, not a session whose dose is a block inside the run (it waits for the laps).
// A REST DAY takes the run in its own record (D223's restLog.run) and never touches a session's fields.
//
// WHAT IS NEVER OVERWRITTEN: a run the athlete logged by hand, on a card or on a rest day.
// WHAT THE WATCH WRITES OVER (Amendment 4): a phone recording as its Save left it (the entry carries the run's file
// id and its run fields are still the recording's own), and the watch's own earlier import of the same date while the
// entry is still what that import wrote. That last one is how two runs on one date stay one run when Health hands
// them over one at a time: the second is added to the first.
import { type RunDose, type RunLogFields, watchFields, watchFills, watchRest, watchSum } from '@ia/core';
import { cardioEntryLogged } from '@ia/core/engine/state-day-log.ts';

import { type CardioDay, doseFromCardio } from '../day-detail/sheet-readers';
import { type WatchRecord, type WatchWhy, restRunIs, runFieldsAre } from './watch-store';

/** What the rule reads of a day. */
export interface DayFacts {
  /** The day as the program's grid holds it, or null where the date is on no day of the program. */
  day: { rest?: unknown; cardio?: CardioDay | null } | null;
  /** The day's stored entry, or null. */
  entry: Record<string, unknown> | null;
  /** The run is skipped: the day whole, or its run part (D284). */
  skipped: boolean;
  /** The watch's own earlier import of this day, when one placed a run here. */
  earlier: WatchRecord | null;
  /** The phone's recording of this day as its Save writes it, when the entry carries a file id and the file was read. */
  phone: RunLogFields | null;
}

/** What a placed run is written over: nothing, the watch's own earlier import (added to it), or a phone recording's Save. */
export type WatchOver = 'none' | 'watch' | 'phone';

/** Where a run goes, and what it writes there. */
export type Placement =
  | { to: 'card'; seconds: number; metres: number; fields: RunLogFields; over: WatchOver }
  | { to: 'rest'; seconds: number; metres: number; rec: { mins: number; dist: number }; over: WatchOver }
  | { to: 'none'; why: WatchWhy };

const none = (why: WatchWhy): Placement => ({ to: 'none', why });

/** A rest day's own run record, when it holds a time or a distance (the page's _restIsRec). */
export function restRunOf(entry: Record<string, unknown> | null | undefined): { mins?: unknown; dist?: unknown; rpe?: unknown } | null {
  const rl = entry && (entry['restLog'] as Record<string, unknown> | null | undefined);
  const r = rl && typeof rl === 'object' ? (rl['run'] as { mins?: unknown; dist?: unknown; rpe?: unknown } | null | undefined) : null;
  return r && typeof r === 'object' && (+(r.mins as number) > 0 || +(r.dist as number) > 0) ? r : null;
}

/** The rule: one run (a date's runs, already added together) against the day it fell on. */
export function placeRun(f: DayFacts, run: { seconds: number; metres: number }): Placement {
  const day = f.day, entry = f.entry || {};
  if (!day) return none('noRun');

  if (day.rest) {
    let total = run, over: WatchOver = 'none';
    if (restRunOf(entry)) {
      if (!(f.earlier && f.earlier.to === 'rest' && restRunIs(restRunOf(entry), f.earlier.wrote))) return none('logged');
      total = watchSum([f.earlier, run]);
      over = 'watch';
    }
    const rec = watchRest(total.seconds, total.metres);
    return rec ? { to: 'rest', seconds: total.seconds, metres: total.metres, rec, over } : none('noRun');
  }

  const c = day.cardio;
  if (!c || String(c.type || '').toLowerCase() !== 'run') return none('noRun');
  const on = String(entry['swapTo'] || '');
  if (on && on !== 'run') return none('noRun');
  if (f.skipped) return none('skipped');
  const dose = doseFromCardio(c);
  if (!watchFills(dose, c.subtype)) return none('splits');

  let total = run, over: WatchOver = 'none';
  if (cardioEntryLogged(entry as never, 'run')) {
    if (f.earlier && f.earlier.to === 'card' && runFieldsAre(entry, f.earlier.wrote)) { total = watchSum([f.earlier, run]); over = 'watch'; }
    else if (entry['run_gps'] && f.phone && runFieldsAre(entry, f.phone as unknown as Record<string, string>)) over = 'phone';
    else return none('logged');
  }
  const fields = watchFields(total.seconds, total.metres, dose as RunDose | null);
  return fields ? { to: 'card', seconds: total.seconds, metres: total.metres, fields, over } : none('noRun');
}
