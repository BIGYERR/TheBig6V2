// What the recording screen stores (MIGRATION.md phase 4; D272 P-RECORDRUN item 4 with Amendment 3, D289
// P-NATIVEWRITES): the day a run belongs to, and Save to the day.
//
// The day a run belongs to. The module's file names no day, the screen can close while a run records, and iOS can
// end the app during a long run. So the day a run was started from is kept in this app's own store under RUN_DAY_KEY
// beside the run's id, from the moment the module names the run until it is saved or deleted. Record run on that
// day's card then opens that run again: still recording, or over and waiting for Save. It is read at launch, where a
// key whose run's file is gone, or whose program is gone, is removed.
//
// Save to the day goes through the hand log's own writer (day-detail/sheet-writes.ts persistLog, as cardio-log.ts
// logCardio calls it): the day's form drawn from its stored entry, the recorded numbers put into the fields the form
// shows (core/src/gps/run-log.ts runLogFields), the effort only once the slider was moved (D219), and the run's file
// id kept on the entry. On a card a watch's run already filled, the watch's numbers stay and Save adds the effort and
// the file (D292 Amendment 4). A day whose log had been swapped to another sport is brought back to the run first, as the
// sport picker does it (parkSport), so the other sport's numbers park and are not lost.
import { runLogFields, type RunDose } from '@ia/core';
import { dayStoreKey, readDayLogs } from '@ia/core/engine/state-day-log.ts';
import { readPrograms } from '@ia/core/engine/state-programs.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import type { Session } from '../deck/deck-writes';
import { cardioFields } from '../day-detail/cardio-fields-model';
import { type CardioDay, IAW_SPEC, doseFromCardio, fmtPaceMi } from '../day-detail/sheet-readers';
import { type LogForm, nodesOf, parkSport, persistLog } from '../day-detail/sheet-writes';
import { runSessionCode } from '../this-week/week-readers';
import { readWatch, fromWatch } from '../watch-import/watch-store';
import type { GpsBridge } from './run-recorder-model';

/** The key the day of a run is kept under, in this app's own store. */
export const RUN_DAY_KEY = 'ia_run_day';

/** A run and the day it was started from. */
export interface RunDay { id: string; prog: string; week: number; key: string }

/** The kept run and its day, or null when none is kept or what is stored is not one. */
export function readRunDay(store: StateStore): RunDay | null {
  const raw = store.get(RUN_DAY_KEY);
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<RunDay> | null;
    if (v && typeof v.id === 'string' && v.id !== '' && typeof v.prog === 'string' && typeof v.week === 'number' && typeof v.key === 'string') {
      return { id: v.id, prog: v.prog, week: v.week, key: v.key };
    }
  } catch { /* not ours to read: treated as none */ }
  return null;
}

/** The module has named the run: it is kept with its day. Nothing is written when that run is already kept there. */
export function keepRunDay(store: StateStore, run: RunDay): void {
  const was = readRunDay(store);
  if (was && was.id === run.id && was.prog === run.prog && was.week === run.week && was.key === run.key) return;
  store.set(RUN_DAY_KEY, JSON.stringify({ id: run.id, prog: run.prog, week: run.week, key: run.key }));
}

/** Saved or deleted: the run is no longer kept. */
export function clearRunDay(store: StateStore): void {
  if (store.get(RUN_DAY_KEY) !== null) store.remove(RUN_DAY_KEY);
}

/** The kept run when it belongs to this day of this program, else null. */
export function runOfDay(store: StateStore, prog: string, week: number, key: string): string | null {
  const kept = readRunDay(store);
  return kept && kept.prog === prog && kept.week === week && kept.key === key ? kept.id : null;
}

/**
 * At launch: a kept run whose program is gone is let go at once, and one whose file the module no longer lists
 * (deleted from the Bugs tab's Past runs, or a backup loaded onto another phone) once the module has answered.
 */
export function settleRunDay(store: StateStore, gps: Pick<GpsBridge, 'list'> | null): void {
  const kept = readRunDay(store);
  if (!kept) { clearRunDay(store); return; }
  const programs = readPrograms(store) as unknown as { id?: string }[];
  if (!programs.some((p) => p && p.id === kept.prog)) { clearRunDay(store); return; }
  if (!gps) return;
  gps.list((runs) => {
    const now = readRunDay(store);
    if (now && now.id === kept.id && !runs.some((r) => r.id === kept.id)) clearRunDay(store);
  });
}

/** A finished run's numbers, as Save reads them (core's GpsSummary). */
export interface RunTotals { movingS: number; distanceM: number }

/**
 * Save to the day. False when the run has nothing to log or is one the recorder does not save (a dose by reps),
 * and then nothing is written. True once the day's entry holds the run.
 */
export function saveRun(s: Session, cardio: CardioDay | null | undefined, run: RunTotals, effort: number | null, id: string, now: number): boolean {
  const dose = doseFromCardio(cardio);
  const fields = runLogFields(run.movingS, run.distanceM, dose as RunDose | null);
  if (!fields) return false;
  const key = dayStoreKey(s.week, s.dayKey);
  let e = (readDayLogs(s.store, s.prog.id) as unknown as Record<string, Record<string, unknown>>)[key] || {};
  const on = String(e['swapTo'] || '');
  if (on && on !== 'run') e = parkSport(s, on, 'run');
  const drawn = cardioFields('run', e, dose, (cardio && cardio.subtype) || '', { spec: IAW_SPEC, sessionCode: (sub, k, t) => runSessionCode(sub, k, t), pace: (sec) => fmtPaceMi(sec) });
  const nodes = nodesOf(drawn);
  const got = fields as unknown as Record<string, string | undefined>;
  for (const node of Object.keys(nodes)) nodes[node] = got[node.slice('log_'.length)] ?? '';
  // A card a watch's run filled first keeps the watch's time, distance and pace (D292 Amendment 4): the fields go
  // back to the ones drawn from the entry, and Save adds what the watch has no number for, the effort and the run's file.
  if (fromWatch(readWatch(s.store), s.prog.id, s.week, s.dayKey, e)) Object.assign(nodes, nodesOf(drawn));
  const form: LogForm = {
    rpe: effort === null ? String(e['rpe'] || 5) : String(effort),
    touched: effort !== null,
    notes: String(e['notes'] || ''),
    nodes,
    wrap: { planned: 'run', active: 'run' },
  };
  persistLog(s, form, dose, true, now, id);
  return true;
}
