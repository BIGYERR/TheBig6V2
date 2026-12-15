// The watch import's calls into Apple Health (MIGRATION.md phase 4; D292 Amendment 1, docs/decisions/watch-import.md),
// over the HealthKit package's own (@kingstinct/react-native-healthkit, which health.ts finds). This file names no
// package: it is handed the calls, so its rules run in a test with a stand in for Health.
//
// READ ONLY. The app asks to read three types and to write none: workouts, walking and running distance, and workout
// routes (asked for now so iOS shows its sheet once; nothing reads a route until the map).
//
// What a run is. A running workout, as Health holds it: its own id, the name of the app that saved it, its start, its
// duration, Health's indoor mark, and its distance. The distance is the workout's own; where the app wrote none on
// the workout, the workout's own statistic; where there is none of that either, the walking and running distance
// entries of the same app that lie inside the workout's start and end, added together (Amendment 1, The numbers).
import type { WatchRun } from '@ia/core';

/** The three types the app asks to read. */
export const HEALTH_READS = ['HKWorkoutTypeIdentifier', 'HKQuantityTypeIdentifierDistanceWalkingRunning', 'HKWorkoutRouteTypeIdentifier'] as const;

const WORKOUT = HEALTH_READS[0], DISTANCE = HEALTH_READS[1];
/** HealthKit's number for a run (HKWorkoutActivityType.running). */
export const RUNNING = 37;
/** iOS has already shown its sheet for these types (HKAuthorizationRequestStatus.unnecessary). */
const ASKED = 2;
/** As soon as Health holds a new workout (HKUpdateFrequency.immediate). */
const AT_ONCE = 1;

interface Amount { unit?: string; quantity: number }
interface Sourced { sourceRevision?: { source?: { name?: string; bundleIdentifier?: string }; productType?: string | null } | null }

/** A workout as the package hands it over. */
export interface RawWorkout extends Sourced {
  uuid: string;
  startDate: Date;
  endDate: Date;
  duration: Amount;
  totalDistance?: Amount | null;
  metadata?: Record<string, unknown> | null;
  getStatistic?(type: string, unit?: string): Promise<{ sumQuantity?: Amount | null } | null | undefined>;
}

/** A distance entry as the package hands it over, in the unit asked for. */
export interface RawAmount extends Sourced { quantity: number }

/** The package's calls this app uses. */
export interface HealthCalls {
  isHealthDataAvailable(): boolean;
  getRequestStatusForAuthorization(types: { toRead: readonly string[] }): Promise<number>;
  requestAuthorization(types: { toRead: readonly string[] }): Promise<boolean>;
  queryWorkoutSamples(options: { filter?: { workoutActivityType?: number; date?: { startDate?: Date; endDate?: Date } }; limit: number; ascending?: boolean }): Promise<readonly RawWorkout[]>;
  queryQuantitySamples(type: string, options: { filter?: { date?: { startDate?: Date; endDate?: Date; strictStartDate?: boolean; strictEndDate?: boolean } }; unit?: string; limit: number }): Promise<readonly RawAmount[]>;
  configureBackgroundTypes(types: string[], frequency: number): Promise<boolean>;
  subscribeToChanges(type: string, on: () => void): { remove(): void };
}

/** Health, as the import asks it. */
export interface HealthBridge {
  /** iOS has already shown its sheet: asking again shows nothing. It never says what the athlete answered. */
  asked(): Promise<boolean>;
  /** iOS's sheet, once. True when it was shown or had been; false when Health refused the ask. */
  allow(): Promise<boolean>;
  /** The running workouts that started between two instants, oldest first, each with its distance. Null when Health does not answer (a locked phone): not the same as none. */
  runs(from: Date, to: Date): Promise<WatchRun[] | null>;
  /** Whether Health hands back one walking and running distance entry between two instants, from any app: the phone writes them from its own steps, so one says Health is open to us (the guided setup's check). False when it hands back none, or does not answer. */
  moved(from: Date, to: Date): Promise<boolean>;
  /** Health wakes the app for a new workout, and `on` is called while the app runs. Returns the way to stop listening. */
  watch(on: () => void): () => void;
}

const nameOf = (s: Sourced): string => String((s.sourceRevision && s.sourceRevision.source && s.sourceRevision.source.name) || '');
/** The app's bundle id and the device's model id, where Health hands them over (Amendment 3, every watch on the pick). */
const appOf = (s: Sourced): string => String((s.sourceRevision && s.sourceRevision.source && s.sourceRevision.source.bundleIdentifier) || '');
const deviceOf = (s: Sourced): string => String((s.sourceRevision && s.sourceRevision.productType) || '');
const metresOf = (a: Amount | null | undefined): number => (a && a.quantity > 0 ? a.quantity : 0);

/** A workout's distance in metres: its own, else its statistic, else its app's distance entries inside its window. 0 when Health holds none. */
export async function distanceOf(calls: Pick<HealthCalls, 'queryQuantitySamples'>, w: RawWorkout): Promise<number> {
  const own = metresOf(w.totalDistance);
  if (own > 0) return own;
  try {
    const stat = w.getStatistic ? await w.getStatistic(DISTANCE, 'm') : null;
    const sum = metresOf(stat && stat.sumQuantity);
    if (sum > 0) return sum;
  } catch { /* no statistic: the entries below */ }
  try {
    const entries = await calls.queryQuantitySamples(DISTANCE, {
      filter: { date: { startDate: w.startDate, endDate: w.endDate, strictStartDate: true, strictEndDate: true } }, unit: 'm', limit: 0,
    });
    const app = nameOf(w);
    return entries.filter((e) => nameOf(e) === app).reduce((sum, e) => sum + (e.quantity > 0 ? e.quantity : 0), 0);
  } catch { return 0; }
}

/** A workout as the import reads it. */
export async function runOf(calls: Pick<HealthCalls, 'queryQuantitySamples'>, w: RawWorkout): Promise<WatchRun> {
  const app = appOf(w), device = deviceOf(w);
  return {
    ...(app ? { app } : {}),
    ...(device ? { device } : {}),
    id: w.uuid,
    source: nameOf(w),
    startMs: w.startDate.getTime(),
    seconds: w.duration && w.duration.quantity > 0 ? w.duration.quantity : 0,
    metres: await distanceOf(calls, w),
    indoor: !!(w.metadata && w.metadata['HKIndoorWorkout'] === true),
  };
}

/** Health over the package's calls, or null where Health is not on this device. An ask that fails answers false; a read that fails answers null. */
export function healthOver(calls: HealthCalls): HealthBridge | null {
  try { if (!calls.isHealthDataAvailable()) return null; } catch { return null; }
  const types = { toRead: HEALTH_READS };
  return {
    async asked() {
      try { return (await calls.getRequestStatusForAuthorization(types)) === ASKED; } catch { return false; }
    },
    async allow() {
      try { await calls.requestAuthorization(types); return true; } catch { return false; }
    },
    async runs(from, to) {
      let found: readonly RawWorkout[];
      try {
        found = await calls.queryWorkoutSamples({ filter: { workoutActivityType: RUNNING, date: { startDate: from, endDate: to } }, limit: 0, ascending: true });
      } catch { return null; }
      const runs: WatchRun[] = [];
      for (const w of found) runs.push(await runOf(calls, w));
      return runs.filter((r) => r.startMs >= from.getTime()).sort((a, b) => a.startMs - b.startMs);
    },
    async moved(from, to) {
      try {
        return (await calls.queryQuantitySamples(DISTANCE, { filter: { date: { startDate: from, endDate: to } }, unit: 'm', limit: 1 })).length > 0;
      } catch { return false; }
    },
    watch(on) {
      calls.configureBackgroundTypes([WORKOUT], AT_ONCE).catch(() => { /* no wake: the app still reads as it opens */ });
      let sub: { remove(): void } | null = null;
      try { sub = calls.subscribeToChanges(WORKOUT, on); } catch { /* no listener: the app still reads as it opens */ }
      return () => { if (sub) sub.remove(); };
    },
  };
}
