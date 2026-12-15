// What the watch import keeps (MIGRATION.md phase 4; D292 P-WATCHIMPORT items 4 and 5 with Amendment 1, D289
// P-NATIVEWRITES, docs/decisions/watch-import.md): the day the athlete connected, the watch app read, the ids of the
// workouts handled, and what each import wrote. One key of its own, WATCH_KEY, in this app's own store, beside the
// log and never on it: a log entry holds the hand log's fields and no other (core's LogEntry), and the hand log's
// writer would drop one on the next edit.
//
// The ids make a run written at most once, so a run the athlete clears stays cleared. What each import wrote is how
// From your watch shows while the entry's run fields still equal it, and goes by itself on an edit, with no field
// added to the entry. The key holds ids and numbers and no token: Health asks for none. It is an ia_ key, so this
// app's backup carries it (D297).
import { WATCH_SOURCE } from '@ia/core';
import { dayStoreKey, readDayLogs } from '@ia/core/engine/state-day-log.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';

/** The key the import's state is kept under. */
export const WATCH_KEY = 'ia_watch';

/** Why a run was not placed. */
export type WatchWhy = 'logged' | 'splits' | 'noRun' | 'skipped' | 'indoor';

/** Where a run went. */
export type WatchTo = 'card' | 'rest' | 'none';

/** One import: the workouts it holds as one run, the day it found, where the run went and what it wrote there. */
export interface WatchRecord {
  /** The Health ids of the workouts this run is: one, or every run of the date added together. */
  ids: string[];
  /** The phone's date of the run, YYYY-MM-DD. */
  date: string;
  /** The seconds and the metres written, or the run's own where nothing was written. */
  seconds: number;
  metres: number;
  /** The program day, or nulls for a date outside the program. */
  prog: string | null;
  week: number | null;
  key: string | null;
  to: WatchTo;
  why?: WatchWhy;
  /** The run card's fields as written (run_dist, run_mins, run_pace), or the rest day's record (mins, dist). */
  wrote?: Record<string, string | number>;
  /** When it was read, ms since 1970. */
  at: number;
  /** Whether the app has said so (Your run is in.). */
  told: boolean;
}

/** The import's state. `since` is null until the athlete has answered iOS's sheet. */
export interface WatchState {
  /** The day the athlete connected, YYYY-MM-DD: nothing before it is ever read. */
  since: string | null;
  /** The watch app whose runs are read. */
  source: string;
  /** The day of the last read, YYYY-MM-DD. */
  last: string | null;
  /** Every workout id handled, newest last. */
  ids: string[];
  /** The imports, newest first. */
  runs: WatchRecord[];
}

/** How many imports and ids are kept: the list the block draws from, and enough ids to cover any window read again. */
export const WATCH_KEEP = { runs: 30, ids: 400 } as const;

const fresh = (): WatchState => ({ since: null, source: WATCH_SOURCE, last: null, ids: [], runs: [] });

const isRecord = (r: unknown): r is WatchRecord => {
  const v = r as Partial<WatchRecord> | null;
  return !!v && Array.isArray(v.ids) && typeof v.date === 'string' && typeof v.seconds === 'number' && typeof v.metres === 'number'
    && (v.to === 'card' || v.to === 'rest' || v.to === 'none') && typeof v.at === 'number';
};

/** The state as stored. A key that is missing or is not this app's reads as never connected. */
export function readWatch(store: StateStore): WatchState {
  const raw = store.get(WATCH_KEY);
  if (!raw) return fresh();
  try {
    const v = JSON.parse(raw) as Partial<WatchState> | null;
    if (!v || typeof v !== 'object') return fresh();
    return {
      since: typeof v.since === 'string' && v.since !== '' ? v.since : null,
      source: typeof v.source === 'string' && v.source !== '' ? v.source : WATCH_SOURCE,
      last: typeof v.last === 'string' && v.last !== '' ? v.last : null,
      ids: Array.isArray(v.ids) ? v.ids.filter((x): x is string => typeof x === 'string') : [],
      runs: Array.isArray(v.runs) ? v.runs.filter(isRecord).map((r) => ({ ...r, told: !!r.told })) : [],
    };
  } catch { return fresh(); }
}

/** The state stored, its lists cut to what is kept. */
export function writeWatch(store: StateStore, state: WatchState): void {
  store.set(WATCH_KEY, JSON.stringify({
    since: state.since, source: state.source, last: state.last,
    ids: state.ids.slice(-WATCH_KEEP.ids),
    runs: state.runs.slice(0, WATCH_KEEP.runs),
  }));
}

/** The watch picked on the setup's first screen (Amendment 3, every watch on the pick): kept under `source` where it differs from the one held; nothing else moves. True when it wrote. */
export function pickWatch(store: StateStore, watch: string): boolean {
  const state = readWatch(store);
  if (state.source === watch) return false;
  writeWatch(store, { ...state, source: watch });
  return true;
}

/** The athlete has answered iOS's sheet: the day is kept, once. A later answer never moves it back or forward. */
export function connectWatch(store: StateStore, today: string): WatchState {
  const state = readWatch(store);
  if (state.since) return state;
  const next = { ...state, since: today };
  writeWatch(store, next);
  return next;
}

/**
 * The key that says the athlete sent the card on This Week away (Not now, D292 Amendment 3): a key of its own, so
 * the shape of WATCH_KEY and its readers do not move. It is an ia_ key, so this app's backup carries it (D297).
 */
export const WATCH_INVITE_KEY = 'ia_watch_invite';

/** Not now: the card is hidden for good. */
export function hideInvite(store: StateStore): void {
  store.set(WATCH_INVITE_KEY, '1');
}

/** Whether the athlete has sent the card away. */
export function inviteHidden(store: StateStore): boolean {
  return store.get(WATCH_INVITE_KEY) === '1';
}

/** The import that wrote a day of a program, when one did: the newest that placed a run there. */
export function importOf(state: WatchState, prog: string, week: number, key: string, to: 'card' | 'rest'): WatchRecord | null {
  return state.runs.find((r) => r.to === to && r.prog === prog && r.week === week && r.key === key) || null;
}

/** The run fields an entry holds, each as the hand log stores it. */
export const RUN_FIELDS = ['run_dist', 'run_pace', 'run_mins', 'run_reps', 'run_rep_time'] as const;

const held = (v: unknown): string => (v === undefined || v === null ? '' : String(v));

/** Whether an entry's run fields are exactly these: every run field equal, a field not named being empty. */
export function runFieldsAre(entry: Record<string, unknown> | null | undefined, fields: Record<string, string | number | undefined> | null | undefined): boolean {
  if (!entry || !fields) return false;
  return RUN_FIELDS.every((f) => held(entry[f]) === held(fields[f]));
}

/** Whether a rest day's run record is exactly this one: its minutes and its miles, as numbers. The effort is the athlete's. */
export function restRunIs(rec: unknown, wrote: Record<string, string | number | undefined> | null | undefined): boolean {
  const r = rec as { mins?: unknown; dist?: unknown } | null;
  if (!r || typeof r !== 'object' || !wrote) return false;
  const n = (v: unknown): number => { const x = parseFloat(held(v)); return x > 0 ? x : 0; };
  return n(r.mins) === n(wrote['mins']) && n(r.dist) === n(wrote['dist']);
}

/**
 * Whether a day's run card still shows the watch's numbers (From your watch): an import wrote this day, and the
 * entry's run fields are still what it wrote. An edit by hand changes a field, and the line goes.
 */
export function fromWatch(state: WatchState, prog: string, week: number, key: string, entry: Record<string, unknown> | null | undefined): boolean {
  const r = importOf(state, prog, week, key, 'card');
  return !!r && runFieldsAre(entry, r.wrote);
}

/** From your watch for a day of a program, read from the store: the kept state against the day's entry as it stands. */
export function watchShows(store: StateStore, prog: string, week: number, key: string): boolean {
  const state = readWatch(store);
  if (!importOf(state, prog, week, key, 'card')) return false;
  const entry = (readDayLogs(store, prog) as unknown as Record<string, Record<string, unknown> | undefined>)[dayStoreKey(week, key)];
  return fromWatch(state, prog, week, key, entry);
}

/** The imports the app has not yet told the athlete of: a run placed on a card or a rest day. */
export function untold(state: WatchState): WatchRecord[] {
  return state.runs.filter((r) => !r.told && r.to !== 'none');
}

/** Told: every placed import is marked. Nothing is written when none was waiting. */
export function markTold(store: StateStore): number {
  const state = readWatch(store);
  const n = untold(state).length;
  if (n) writeWatch(store, { ...state, runs: state.runs.map((r) => (r.told ? r : { ...r, told: true })) });
  return n;
}
