/**
 * A run a watch saved to Apple Health against the program's days (D292 P-WATCHIMPORT with Amendments 1, 2 and 4,
 * docs/decisions/watch-import.md): the phone's date of a workout, the program day that date is, which runs are one
 * run, which sessions the watch's totals fit, and the fields they write.
 *
 * Nothing here reads Health or the store. The fields are the hand log's own, as a recorded run saves them
 * (../gps/run-log.ts runLogFields): an imported entry is one the hand log could have written.
 */
import type { CardioDose } from '../domain/program.ts';
import { type RunDose, type RunLogFields, runLogFields } from '../gps/run-log.ts';
import { METRES_PER_MILE } from '../gps/track.ts';

/** A running workout as Health holds it: its own id, the app that saved it, its start, its length and its distance. */
export interface WatchRun {
  /** The workout's own id in Health. */
  id: string;
  /** The name of the app that saved it ("COROS"). */
  source: string;
  /** Its start, in ms since 1970. */
  startMs: number;
  /** Its duration in seconds, as Health holds it. */
  seconds: number;
  /** Its distance in metres. */
  metres: number;
  /** Health's indoor mark: a treadmill run. */
  indoor: boolean;
  /** The bundle id of the app that saved it ("com.garmin.connect.mobile"), where Health hands one over. */
  app?: string;
  /** The model id of the device that recorded it ("Watch7,3", "iPhone16,2"), where Health hands one over. */
  device?: string;
}

/** The watch app whose runs are read until the athlete picks another (Amendment 1). */
export const WATCH_SOURCE = 'COROS';

/** The watches the setup offers, in the pick's order, each read by a fixed rule (Amendment 3, every watch on the pick). */
export const WATCHES = ['COROS', 'Garmin', 'Apple Watch'] as const;
export type Watch = (typeof WATCHES)[number];

/** Garmin Connect, as Health names the app (its bundle id, then its names). Not seen on a phone. */
const GARMIN_APP = 'com.garmin.connect.mobile';
const GARMIN_NAMES = ['connect', 'garmin connect'];
const fold = (s: string | undefined): string => (s || '').trim().toLowerCase();

/**
 * Whether a run is the watch's. COROS: its app's name. Garmin: Garmin Connect's bundle id or name. Apple Watch: the
 * device that recorded it is one ("Watch…"), whatever its owner named it. Any other value: the app's name, as before.
 */
export function watchMade(run: WatchRun, watch: string): boolean {
  const w = fold(watch);
  if (w === 'apple watch') return /^Watch/.test(run.device || '');
  if (w === 'garmin') return run.app === GARMIN_APP || GARMIN_NAMES.includes(fold(run.source));
  return fold(run.source) === w;
}

const two = (n: number): string => (n < 10 ? '0' : '') + n;

/** A date as the phone names it, YYYY-MM-DD. */
export function localDay(d: Date): string {
  return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
}

/** The phone's date of an instant, YYYY-MM-DD: the day a run started on is the phone's, never UTC's. */
export function watchDate(startMs: number): string {
  return localDay(new Date(startMs));
}

/** A YYYY-MM-DD date at the phone's midnight, or null when it is not one. */
function midnightOf(date: string | null | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  d.setHours(0, 0, 0, 0);
  return d;
}

/** The Monday of the week a date is in, at the phone's midnight (the engine's getWeekMonday). */
function mondayOf(d: Date): Date {
  const mon = new Date(d);
  const day = mon.getDay();
  mon.setDate(mon.getDate() - (day === 0 ? 6 : day - 1));
  mon.setHours(0, 0, 0, 0);
  return mon;
}

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

/** A program day: its week, counted from 1, and its day key. */
export interface WatchDay { week: number; key: (typeof DAY_KEYS)[number] }

/**
 * The program day a date is: the inverse of the engine's _progDayDate. Calendar days are counted from the Monday of
 * the start's week by the calendar, never by dividing milliseconds, so the Monday after the clocks go forward stays
 * in its own week. Null for a date before the start, past the last week, or with no start.
 */
export function watchDayOf(startDate: string | null | undefined, totalWeeks: number, date: string): WatchDay | null {
  const start = midnightOf(startDate), day = midnightOf(date);
  if (!start || !day || day < start) return null;
  const mon = mondayOf(start);
  // Walk whole weeks by the calendar: each step is setDate, which keeps the phone's midnight across a clock change.
  for (let week = 1; week <= totalWeeks; week++) {
    for (let off = 0; off < 7; off++) {
      const at = new Date(mon);
      at.setDate(mon.getDate() + (week - 1) * 7 + off);
      at.setHours(0, 0, 0, 0);
      if (at.getTime() === day.getTime()) return { week, key: DAY_KEYS[off]! };
      if (at > day) return null;
    }
  }
  return null;
}

/** What the fill rule reads of a session's dose: its kind and its family (the engine's CardioDose, or the hand log's parse of an older grid). */
export interface WatchDose { k: CardioDose['k'] | string; key?: string | undefined }

/** The sessions whose dose is a block inside the outing, by the name an older stored grid carries with no family. */
const BLOCK_NAME = /^(Short Interval|Long Interval|Continuous High Intensity|Benchmark Run)/;

/**
 * Whether the watch's totals are the session's own numbers. A run that is the whole outing (a Recovery Run, a Long
 * Run of any kind, an Easy Run, a Long Slow Distance: a dose by time or by distance) and a run with no dose (a race
 * plan's Speed Run) are. A dose by reps, a Long Interval (family `chi`) and a Benchmark Run (`bench`) dose a block
 * inside the run, and wait for the laps.
 */
export function watchFills(dose: WatchDose | null | undefined, name: string | null | undefined): boolean {
  if (BLOCK_NAME.test(String(name || ''))) return false;
  if (!dose) return true;
  if (dose.k !== 'time' && dose.k !== 'dist') return false;
  return dose.key !== 'chi' && dose.key !== 'bench' && dose.key !== 'int';
}

/** Two or more runs on one date are one run: the seconds and the metres added. */
export function watchSum(runs: readonly Pick<WatchRun, 'seconds' | 'metres'>[]): { seconds: number; metres: number } {
  let seconds = 0, metres = 0;
  for (const r of runs) { seconds += r.seconds; metres += r.metres; }
  return { seconds, metres };
}

/** The fields a watch's run writes to a run card: the hand log's own, as a recorded run's. Null with nothing to log. */
export function watchFields(seconds: number, metres: number, dose: RunDose | null | undefined): RunLogFields | null {
  return runLogFields(seconds, metres, dose);
}

/** The record a watch's run writes on a rest day (D223's restLog.run): minutes and miles, to two places. Null with nothing to log. */
export function watchRest(seconds: number, metres: number): { mins: number; dist: number } | null {
  const mins = Number((Math.round(seconds) / 60).toFixed(2));
  const dist = Number((metres / METRES_PER_MILE).toFixed(2));
  return mins > 0 && dist > 0 ? { mins, dist } : null;
}

/** A workout the import reads: a run of the chosen watch (watchMade), started on or after the day the athlete connected. */
export function watchReads(run: WatchRun, source: string, since: string): boolean {
  return watchMade(run, source) && watchDate(run.startMs) >= since;
}
