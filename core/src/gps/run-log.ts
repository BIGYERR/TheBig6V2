/**
 * A recorded run against its day (D272 P-RECORDRUN items 3 and 4 with Amendment 3, docs/decisions/gps-recording.md):
 * which pace guard the session's kind and its dose give, and the log fields a recorded run saves to its day.
 *
 * The guard reads only what the session names in its dose (`cap`, `tgt`), never the session's text. The fields are the
 * hand log's own, in the form its wheels store them, so a recorded entry is one the hand log could have written and
 * is edited like a typed one. The run math is track.ts's; nothing here counts a metre or a second.
 */
import type { CardioDose } from '../domain/program.ts';
import { METRES_PER_MILE } from './track.ts';

/**
 * Which pace the guard holds against the session's numbers: the mile in progress against a mile ceiling and a
 * target, the average against an average ceiling and a target, or the average against a target alone.
 */
export type RunGuardKind = 'mile' | 'avg' | 'tgt';

/** A session's pace guard: its kind, the target pace and the ceiling (seconds a mile; no ceiling on a target alone). */
export interface RunGuard {
  kind: RunGuardKind;
  tgt: number;
  cap: number | null;
}

/** What the guard and the log fields read of a dose: the engine's CardioDose, as far as they need it. */
export type RunDose = Pick<CardioDose, 'k' | 'tgt' | 'cap' | 'feel'>;

/** A Long Run runs as a progression, so its ceiling is on the average ("Average no faster than"). */
const LONG_RUN = /^Long Run/;

const byReps = (dose: RunDose): boolean => dose.k === 'reps_dist' || dose.k === 'reps_time';

/**
 * The guard a session's kind (its subtype) and its dose give. A ceiling and a target: the average on a Long Run, the
 * mile in progress on every other run. A target with no ceiling: the target only, on the average, as Race Day's
 * (Amendment 3, call 1). No dose, a dose that names no target, a dose by reps (Amendment 3, call 2)
 * and a run that goes by feel (P-SLOWMILE): no guard.
 */
export function runGuard(sessionKind: string | null | undefined, dose: RunDose | null | undefined): RunGuard | null {
  if (!dose || byReps(dose) || dose.feel) return null;
  const tgt = Number(dose.tgt);
  if (!(tgt > 0)) return null;
  const cap = Number(dose.cap);
  if (!(cap > 0)) return { kind: 'tgt', tgt, cap: null };
  return { kind: LONG_RUN.test(sessionKind || '') ? 'avg' : 'mile', tgt, cap };
}

/** A run dosed by reps is logged by hand, rep by rep: the recorder knows the whole run, not the reps (Amendment 3). */
export function runSaves(dose: RunDose | null | undefined): boolean {
  return !dose || !byReps(dose);
}

/** The fields a recorded run saves, as the hand log's wheels store them. */
export interface RunLogFields {
  /** The miles to two places ("3.38"). */
  run_dist: string;
  /** The moving time in minutes to two places ("45.00"): on a run dosed by time or by distance. */
  run_mins?: string;
  /** The pace: derived as the hand log derives it ("13:19/mi") on a dosed run, typed as that log's pace wheel stores it ("9:05") on a run with no dose. */
  run_pace: string;
}

/** Seconds a mile as the hand log writes a pace: rounded whole, then minutes and two digits of seconds. */
function paceClock(secondsPerMile: number): string {
  const t = Math.round(secondsPerMile);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}

/**
 * The log fields for a run of `movingS` moving seconds over `metres`. Null when there is nothing to log (no hundredth
 * of a mile, or no whole second), and for a dose by reps, which the recorder does not save.
 *
 * A run dosed by time or by distance saves the time and the miles, and its pace is the one the hand log derives from
 * those two fields as stored (minutes × 60 ÷ miles, with "/mi"). A run with no dose saves the miles and its average
 * pace as the hand log's own two fields, and no time: that log has no time field there, so a time would be lost on
 * the entry's first edit (Amendment 3, call 2).
 */
export function runLogFields(movingS: number, metres: number, dose: RunDose | null | undefined): RunLogFields | null {
  if (!runSaves(dose)) return null;
  const seconds = Math.round(movingS);
  const dist = (metres / METRES_PER_MILE).toFixed(2);
  if (!(seconds > 0) || !(Number(dist) > 0)) return null;
  if (!dose) return { run_dist: dist, run_pace: paceClock(seconds / (metres / METRES_PER_MILE)) };
  const mins = (seconds / 60).toFixed(2);
  return { run_dist: dist, run_mins: mins, run_pace: paceClock((Number(mins) * 60) / Number(dist)) + '/mi' };
}
