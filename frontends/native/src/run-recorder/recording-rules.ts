// The recording screen's rules beyond the recorder's own (MIGRATION.md phase 4; D272 P-RECORDRUN items 3 and 4 with
// Amendments 2 and 3). What the module's events do, what each of Start, Pause, Resume, Finish, Share and Delete does
// and what the screen reads back are recorder-screen.ts's, the same rules the Bugs tab's test bench runs on. What
// stands here is what a run opened from a day's card adds: the run kept with its day, a kept run opened again,
// Back's three meanings, Save to the day, what follows Delete, and Record run's door when another day's run is going.
import { gpsSummary } from '@ia/core';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import type { Session } from '../deck/deck-writes';
import type { CardioDay } from '../day-detail/sheet-readers';
import { clearRunDay, keepRunDay, readRunDay, runOfDay, saveRun } from './record-writes';
import { type RecorderDeps, type RecorderState, recorderOpened, recorderPress } from './recorder-screen';
import { DAY_NAME, RECORDING_COPY, type RecordDay } from './recording-model';
import { type GpsBridge, type GpsLine, parseRecording } from './run-recorder-model';

/** What follows the recorder's close into its card: a toast, and the day whose log was just saved, if one was. */
export interface RecordAfter { toast: string; logged: { prog: string; week: number; key: string } | null }

/** The day the screen records for, and how it leaves. */
export interface RecordingDeps extends RecorderDeps {
  store: StateStore;
  session: Session;
  cardio: CardioDay | null;
  day: RecordDay;
  /** The screen closes into its card, and `after` lands once it has closed (Amendment 2). */
  left: (after: RecordAfter) => void;
}

const here = (d: RecordingDeps): { prog: string; week: number; key: string } => ({ prog: d.session.prog.id, week: d.session.week, key: d.session.dayKey });

/**
 * The screen as it is made: the recorder's own opening, and then, when no run is recording, the run kept for this
 * day read back from its file, so a run iOS ended, or one finished and not yet saved, opens as its summary. A kept
 * run whose file is gone is let go.
 */
export function recordingOpened(st: RecorderState, d: RecordingDeps): void {
  recorderOpened(st, d);
  const gps = d.gps;
  if (!gps) return;
  const at = here(d);
  const id = runOfDay(d.store, at.prog, at.week, at.key);
  if (!id) return;
  gps.status((s) => {
    if (s.recording && s.id) return;
    gps.read(
      id,
      (text) => { st.runId = id; st.lines = parseRecording(text); st.message = ''; d.draw(); },
      () => { clearRunDay(d.store); d.draw(); },
    );
  });
}

/** After each draw: a run the module is recording, once it has named it, is kept with this day. */
export function recordingKept(st: RecorderState, d: RecordingDeps): void {
  if (st.live && st.runId) keepRunDay(d.store, { id: st.runId, ...here(d) });
}

/**
 * What Minimize hands the app for the live bar (D272 Amendment 4): the lines of the run the module is recording,
 * once it has named it. None before Start and none on a summary: Back from those leaves no run going.
 */
export function goingLines(st: RecorderState): readonly GpsLine[] | null {
  return st.live && st.runId ? st.lines : null;
}

/**
 * Back. While a run goes it is Minimize: the screen closes and the run records on. Before Start it closes. On a
 * summary with no Save (a run by reps) it closes and the run is let go of its day; its file stays on the phone.
 */
export function recordingBack(st: RecorderState, d: RecordingDeps): void {
  if (!st.live && st.runId) clearRunDay(d.store);
  d.closed();
}

/**
 * Save to the day: the finished run's moving time and distance through the hand log's writer, the effort only once
 * the slider was moved, the run's file id on the entry. Then the run is let go of its day and the screen closes into
 * its card, the toast and the done row after the close. A run with nothing to log says so and stays.
 */
export function recordingSave(st: RecorderState, d: RecordingDeps, effort: number | null, now: number): void {
  if (st.live || !st.runId) return;
  const run = gpsSummary(st.lines);
  if (!saveRun(d.session, d.cardio, { movingS: run.movingS, distanceM: run.distanceM }, effort, st.runId, now)) {
    st.message = RECORDING_COPY.nothing;
    d.draw();
    return;
  }
  clearRunDay(d.store);
  d.left({ toast: 'Saved to ' + d.day.dayName + '.', logged: here(d) });
}

/** Delete, D267's question first: once the file is gone the run is let go of its day and the screen closes into its card. */
export function recordingDelete(st: RecorderState, d: RecordingDeps): void {
  recorderPress(st, { ...d, deleted: () => { clearRunDay(d.store); d.left({ toast: RECORDING_COPY.deleted, logged: null }); } }, 'delete');
}

/**
 * Record run's door. A run kept for another day that the module is still recording stays that day's: the tap says
 * whose run is going and opens nothing. Anything else opens the recorder for the card tapped.
 */
export function recordDoor(store: StateStore, gps: Pick<GpsBridge, 'status'>, at: { prog: string; week: number; key: string }, open: () => void, say: (text: string) => void): void {
  const kept = readRunDay(store);
  if (!kept || (kept.prog === at.prog && kept.week === at.week && kept.key === at.key)) { open(); return; }
  gps.status((s) => {
    if (s.recording && s.id === kept.id) say(stillGoing(kept.key));
    else open();
  });
}

/** "Saturday’s run is still going." */
export function stillGoing(dayKey: string): string {
  return (DAY_NAME[dayKey] || 'Another day') + '’s run is still going.';
}
