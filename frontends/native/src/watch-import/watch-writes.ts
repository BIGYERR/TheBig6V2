// What the watch import writes (MIGRATION.md phase 4; D292 P-WATCHIMPORT with Amendments 1 and 4, D289
// P-NATIVEWRITES, docs/decisions/watch-import.md), to this app's own store and nowhere else.
//
// A run card is written through the hand log's own writer (day-detail/sheet-writes.ts persistLog, as the recorder's
// Save calls it, run-recorder/record-writes.ts saveRun): the day's form drawn from its stored entry, the watch's
// numbers put into the fields the form shows, the effort untouched (D219), the notes, a recording's file id and the
// parked sports carried by the writer. So the day's first touch is snapshotted and its parts settle as a typed log's
// do, and the entry is one the hand log could have written. No status and no skip is written.
// A rest day is written as the rest sheet writes it (rest-sheet/rest-writes.ts applyRestCardio): restLog.run on the
// day's entry, the day's other records kept.
//
// importRuns is one synchronous pass: it reads the kept state as it starts and writes it as it ends, so two reads
// that overlap never write one workout twice.
import { type RunDose, type RunLogFields, type WatchRun, localDay, runLogFields, watchDate, watchDayOf, watchReads, watchSum } from '@ia/core';
import { dayStoreKey, readDayLogs, writeDayLogs } from '@ia/core/engine/state-day-log.ts';
import { dayStatus, readPartSkips } from '@ia/core/engine/state-day-status.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { cardioFields } from '../day-detail/cardio-fields-model';
import { type CardioDay, IAW_SPEC, doseFromCardio, fmtPaceMi } from '../day-detail/sheet-readers';
import { type LogForm, nodesOf, persistLog } from '../day-detail/sheet-writes';
import type { Session } from '../deck/deck-writes';
import { dayBeforeStart, runSessionCode } from '../this-week/week-readers';
import { type DayFacts, type Placement, placeRun, restRunOf } from './watch-rules';
import { RUN_FIELDS, type WatchRecord, type WatchState, importOf, readWatch, writeWatch } from './watch-store';

/** The program the import places runs on: the one a launch handed back (This Week's own). */
export interface ImportProgram {
  id: string;
  startDate?: string | null;
  blockOpen?: string | null;
  totalWeeks?: number;
  weeks: Record<string, Record<string, { rest?: unknown; cardio?: CardioDay | null } | null | undefined> | undefined>;
}

/** A phone recording's totals by its file id, as Save reads them; null where the file could not be read. */
export type PhoneRuns = Record<string, { movingS: number; distanceM: number } | null | undefined>;

/** What one pass did. */
export interface ImportResult {
  /** The imports of this pass, newest first: placed or not. */
  records: WatchRecord[];
  /** How many of them wrote a run card or a rest day. */
  placed: number;
}

type Entries = Record<string, Record<string, unknown> | undefined>;

const entryOf = (store: StateStore, prog: ImportProgram, week: number, key: string): Record<string, unknown> | null =>
  (readDayLogs(store, prog.id) as unknown as Entries)[dayStoreKey(week, key)] || null;

const dayOf = (prog: ImportProgram, week: number, key: string): { rest?: unknown; cardio?: CardioDay | null } | null => {
  const wk = prog.weeks[week];
  return (wk && wk[key]) || null;
};

/** How many weeks the program runs: its own count, else its grid's. */
const weeksOf = (prog: ImportProgram): number => prog.totalWeeks || Object.keys(prog.weeks || {}).length;

/** The program day a date is, or null: outside the program, before its start, or before its block opens. */
export function dayOnDate(prog: ImportProgram | null, date: string): { week: number; key: string } | null {
  if (!prog) return null;
  const at = watchDayOf(prog.startDate, weeksOf(prog), date);
  if (!at || dayBeforeStart(prog as never, at.week, at.key)) return null;
  return at;
}

/** The run is skipped: the day whole, or its run part alone (D284). */
export function runSkipped(store: StateStore, prog: ImportProgram, week: number, key: string): boolean {
  if (dayStatus(store, prog.id, week, key) === 'skipped') return true;
  const parts = readPartSkips(store, prog.id)[dayStoreKey(week, key)];
  return !!(parts && parts['run']);
}

/** The workouts a pass handles: the chosen app's, from the day the athlete connected, not handled before, with a time and a distance. */
export function freshRuns(state: WatchState, runs: readonly WatchRun[]): WatchRun[] {
  if (!state.since) return [];
  const seen = new Set(state.ids), got = new Set<string>();
  return runs
    .filter((r) => watchReads(r, state.source, state.since!) && !seen.has(r.id) && r.seconds > 0 && r.metres > 0)
    .filter((r) => (got.has(r.id) ? false : (got.add(r.id), true)))
    .sort((a, b) => a.startMs - b.startMs);
}

/**
 * The file ids of the phone recordings a pass may write over: for each date a fresh outdoor run falls on, the id
 * its day's entry carries. The caller reads those files before the pass (Amendment 4: an entry with a file id whose
 * fields are still the recording's own is the phone's).
 */
export function phoneIdsFor(store: StateStore, prog: ImportProgram | null, runs: readonly WatchRun[]): string[] {
  if (!prog) return [];
  const ids = new Set<string>();
  for (const r of freshRuns(readWatch(store), runs)) {
    if (r.indoor) continue;
    const at = dayOnDate(prog, watchDate(r.startMs));
    const e = at && entryOf(store, prog, at.week, at.key);
    if (e && e['run_gps']) ids.add(String(e['run_gps']));
  }
  return [...ids];
}

/** A run card written with the watch's fields, through the hand log's writer. Returns the run fields the entry then holds. */
function writeCard(s: Session, cardio: CardioDay, fields: RunLogFields, now: number): Record<string, string> {
  const dose = doseFromCardio(cardio);
  const e = entryOf(s.store, s.prog as unknown as ImportProgram, s.week, s.dayKey) || {};
  const drawn = cardioFields('run', e, dose, cardio.subtype || '', { spec: IAW_SPEC, sessionCode: (sub, k, t) => runSessionCode(sub, k, t), pace: (sec) => fmtPaceMi(sec) });
  const nodes = nodesOf(drawn);
  const got = fields as unknown as Record<string, string | undefined>;
  for (const node of Object.keys(nodes)) nodes[node] = got[node.slice('log_'.length)] ?? '';
  const form: LogForm = { rpe: String(e['rpe'] || 5), touched: false, notes: String(e['notes'] || ''), nodes, wrap: { planned: 'run', active: 'run' } };
  persistLog(s, form, dose, true, now);
  const after = entryOf(s.store, s.prog as unknown as ImportProgram, s.week, s.dayKey) || {};
  const wrote: Record<string, string> = {};
  for (const f of RUN_FIELDS) if (after[f]) wrote[f] = String(after[f]);
  return wrote;
}

/** A rest day's run record written, the day's other records kept; an effort the athlete set on it stays. */
function writeRest(store: StateStore, prog: ImportProgram, week: number, key: string, rec: { mins: number; dist: number }, now: number): Record<string, number> {
  const logs = readDayLogs(store, prog.id) as unknown as Entries;
  const k = dayStoreKey(week, key);
  const e: Record<string, unknown> = Object.assign({}, logs[k] || {});
  const rl: Record<string, unknown> = Object.assign({}, (e['restLog'] as Record<string, unknown>) || {});
  const was = restRunOf(e);
  const o: { mins: number; dist: number; rpe?: number } = { mins: rec.mins, dist: rec.dist };
  if (was && was.rpe != null && isFinite(+(was.rpe as number))) o.rpe = +(was.rpe as number);
  rl['run'] = o; e['restLog'] = rl; e['week'] = week; e['ts'] = now;
  logs[k] = e;
  writeDayLogs(store, prog.id, logs as never);
  return { mins: rec.mins, dist: rec.dist };
}

/**
 * One pass: every fresh workout placed or named as not placed, and the state kept. An indoor run is never placed.
 * The outdoor runs of one date are one run. Nothing is read or written until the athlete has connected.
 */
export function importRuns(store: StateStore, prog: ImportProgram | null, runs: readonly WatchRun[], phone: PhoneRuns, now: number): ImportResult {
  const state = readWatch(store);
  if (!state.since) return { records: [], placed: 0 };
  const fresh = freshRuns(state, runs);
  const today = localDay(new Date(now));
  if (!fresh.length) {
    if (state.last !== today) writeWatch(store, { ...state, last: today });
    return { records: [], placed: 0 };
  }

  const made: WatchRecord[] = [];
  let kept = state.runs;
  const base = (ids: string[], date: string, seconds: number, metres: number, at: { week: number; key: string } | null): WatchRecord =>
    ({ ids, date, seconds, metres, prog: at && prog ? prog.id : null, week: at ? at.week : null, key: at ? at.key : null, to: 'none', at: now, told: true });

  // A treadmill's own display is the truth: an indoor run is named and never placed.
  for (const r of fresh.filter((x) => x.indoor)) {
    const date = watchDate(r.startMs);
    made.push({ ...base([r.id], date, r.seconds, r.metres, dayOnDate(prog, date)), why: 'indoor' });
  }

  const byDate = new Map<string, WatchRun[]>();
  for (const r of fresh.filter((x) => !x.indoor)) {
    const date = watchDate(r.startMs);
    byDate.set(date, [...(byDate.get(date) || []), r]);
  }
  for (const [date, group] of byDate) {
    const run = watchSum(group), ids = group.map((r) => r.id);
    const at = dayOnDate(prog, date);
    if (!prog || !at) { made.push({ ...base(ids, date, run.seconds, run.metres, null), why: 'noRun' }); continue; }
    const day = dayOf(prog, at.week, at.key);
    const entry = entryOf(store, prog, at.week, at.key);
    const earlier = importOf({ ...state, runs: [...made, ...kept] }, prog.id, at.week, at.key, day && day.rest ? 'rest' : 'card');
    const gps = entry && entry['run_gps'] ? phone[String(entry['run_gps'])] : null;
    const facts: DayFacts = {
      day, entry, earlier,
      skipped: runSkipped(store, prog, at.week, at.key),
      phone: gps && day && day.cardio ? runLogFields(gps.movingS, gps.distanceM, doseFromCardio(day.cardio) as RunDose | null) : null,
    };
    const put: Placement = placeRun(facts, run);
    if (put.to === 'none') { made.push({ ...base(ids, date, run.seconds, run.metres, at), why: put.why }); continue; }
    // A run added to the watch's earlier import of the same date is one import: the earlier one's line goes.
    const added = put.over === 'watch' && earlier ? earlier.ids : [];
    if (added.length) {
      kept = kept.filter((r) => r !== earlier);
      const i = made.indexOf(earlier!);
      if (i >= 0) made.splice(i, 1);
    }
    const wrote = put.to === 'card'
      ? writeCard({ store, prog: prog as never, week: at.week, dayKey: at.key }, day!.cardio!, put.fields, now)
      : writeRest(store, prog, at.week, at.key, put.rec, now);
    made.push({ ...base([...added, ...ids], date, put.seconds, put.metres, at), to: put.to, wrote, told: false });
  }

  made.reverse();
  writeWatch(store, { ...state, last: today, ids: [...state.ids, ...fresh.map((r) => r.id)], runs: [...made, ...kept] });
  return { records: made, placed: made.filter((r) => r.to !== 'none').length };
}
