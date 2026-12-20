// The watch import's read (MIGRATION.md phase 4; D292 P-WATCHIMPORT item 2 with Amendments 1 and 4,
// docs/decisions/watch-import.md): when the app reads Health, how far back, and what it tells the athlete.
//
// WHEN. As the app launches, on each return to the front, and when Health wakes it for a new workout. A wake has no
// screen, and the launch it starts runs the same read. One read at a time: a read asked for while one runs is run
// once more when it ends, so a workout that lands mid read is not missed.
// HOW FAR BACK. Thirty days, and never before the day the athlete connected: nothing already in the history is
// filled in after the fact. Thirty days, not the day before the last read, because a watch hands its runs to its
// own app only when that app is opened: a run that reaches Health four days late still fills its card. The ids kept
// make each run written once, however often it is read. A read Health does not answer (the phone is locked) changes
// nothing.
// THE PHONE'S OWN RECORDING. Before a pass, the files of the recordings it may write over are read back through the
// recorder's module, so the pass can tell a phone's Save from a hand log (Amendment 4).
// WHAT THE ATHLETE IS TOLD. Your run is in., once, the first time the app is in front after a run was placed, and
// once nothing stands over the screen: a pop-up or another toast is waited out (the launch's reminder rises 600 ms in).
// COROS'S OWN TIME (D354 with Amendment 2). With COROS the watch and the athlete signed in to COROS, each new run is
// asked of COROS's record and takes its workout time, the pause out (core's corosTimeOf). COROS not answering, a run
// of the last day waits for the next read; an older one, or one COROS does not hold, goes in with Health's time.
import { type CorosRecord, type GpsLine, type WatchRun, corosDates, corosTimeOf, gpsSummary, localDay } from '@ia/core';
import { readActiveProgramId } from '@ia/core/engine/state-programs.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { type GpsBridge, parseRecording } from '../run-recorder/run-recorder-model';
import { launch } from '../this-week/week-screen';
import type { HealthBridge } from './health-bridge';
import { connectWatch, markTold, readWatch, untold } from './watch-store';
import { type ImportProgram, type ImportResult, type PhoneRuns, freshRuns, importRuns, phoneIdsFor } from './watch-writes';
import type { WatchState } from './watch-store';

/** The import's words to the athlete. */
export const WATCH_TOAST = 'Your run is in.';

/** How many days back a read asks Health for. */
export const WATCH_WINDOW_DAYS = 30;

/** The first instant a read asks Health for: the phone's midnight thirty days before now, never before the day connected. */
export function readFrom(since: string, now: number): Date {
  const [y, m, d] = since.split('-').map(Number);
  const from = new Date(y!, m! - 1, d!, 0, 0, 0, 0);
  const back = new Date(now);
  back.setHours(0, 0, 0, 0);
  back.setDate(back.getDate() - WATCH_WINDOW_DAYS);
  return back > from ? back : from;
}

/** A phone recording's totals, read back from its file as Save reads them; null where the file is gone or does not read. */
export function phoneRun(gps: Pick<GpsBridge, 'read'>, id: string): Promise<{ movingS: number; distanceM: number } | null> {
  return new Promise((done) => {
    try {
      gps.read(id, (text) => {
        try {
          const run = gpsSummary(parseRecording(text) as GpsLine[]);
          done({ movingS: run.movingS, distanceM: run.distanceM });
        } catch { done(null); }
      }, () => done(null));
    } catch { done(null); }
  });
}

/**
 * The program a read places runs on: the active one, as a launch hands it back. The one This Week holds when it is
 * the active one; else a launch of its own, as This Week makes it (a wake has no screen, and a program made active
 * on the Programs tab is not in hand until This Week shows again). Null with no active program.
 */
export function programFor(store: StateStore, inHand: { id: string } | null, now: number): ImportProgram | null {
  const active = readActiveProgramId(store);
  if (!active) return null;
  if (inHand && inHand.id === active) return inHand as unknown as ImportProgram;
  return launch(store, now, () => { /* a part of the launch that fails is This Week's to report */ }).prog as unknown as ImportProgram | null;
}

/** What a read is handed. */
export interface ReadDeps {
  store: StateStore;
  health: HealthBridge;
  /** The recorder's module, or null where the build has none: then no entry is taken for a phone's Save. */
  gps: Pick<GpsBridge, 'read'> | null;
  /** The active program as a launch hands it back, or null with none. */
  program: () => ImportProgram | null;
  now: () => number;
  /** COROS's runs over two dates, or 'out' when not signed in, or null when COROS did not answer (coros-account.ts corosRuns). Absent in a build with no sign in. */
  coros?: ((dates: { startDate: string; endDate: string }) => Promise<CorosRecord[] | 'out' | null>) | null;
}

/** A run COROS does not answer for waits this long from its start for a read COROS answers (Amendment 2). */
export const COROS_WAIT_MS = 24 * 60 * 60 * 1000;

/**
 * The runs a pass is handed, COROS's time put on each new one where the watch is COROS and the athlete is signed in.
 * Nothing is asked of COROS with no new outdoor run. COROS not answering: a new run of the last day is held back
 * from this pass, so the next read asks again.
 */
export async function withCorosTimes(state: WatchState, runs: WatchRun[], ask: ReadDeps['coros'], now: number): Promise<WatchRun[]> {
  if (!ask || state.source.trim().toLowerCase() !== 'coros') return runs;
  const fresh = freshRuns(state, runs).filter((r) => !r.indoor);
  const dates = corosDates(fresh.map((r) => r.startMs));
  if (!dates) return runs;
  let got: CorosRecord[] | 'out' | null;
  try { got = await ask(dates); } catch { got = null; }
  if (got === 'out') return runs;
  if (got === null) {
    const held = new Set(fresh.filter((r) => now - r.startMs < COROS_WAIT_MS).map((r) => r.id));
    return runs.filter((r) => !held.has(r.id));
  }
  const records = got;
  const ids = new Set(fresh.map((r) => r.id));
  return runs.map((r) => {
    if (!ids.has(r.id)) return r;
    const t = corosTimeOf(r, records);
    return t === null ? r : { ...r, seconds: t };
  });
}

/** One read: Health asked, the phone's recordings read back, one pass written. Null before the athlete has connected, and when Health does not answer: then nothing is written. */
export async function readOnce(d: ReadDeps): Promise<ImportResult | null> {
  const state = readWatch(d.store);
  if (!state.since) return null;
  const read: WatchRun[] | null = await d.health.runs(readFrom(state.since, d.now()), new Date(d.now()));
  if (!read) return null;
  const runs = await withCorosTimes(state, read, d.coros, d.now());
  const prog = d.program();
  const phone: PhoneRuns = {};
  if (d.gps) for (const id of phoneIdsFor(d.store, prog, runs)) phone[id] = await phoneRun(d.gps, id);
  return importRuns(d.store, prog, runs, phone, d.now());
}

/** A reader that runs one read at a time, and once more when one was asked for meanwhile. `wrote` is told of each pass that placed a run. */
export function watchReader(d: ReadDeps, wrote: (r: ImportResult) => void): () => void {
  let busy = false, again = false;
  const run = (): void => {
    if (busy) { again = true; return; }
    busy = true;
    readOnce(d).then((r) => { if (r && r.placed) wrote(r); }, () => { /* Health answered nothing: the next read asks again */ }).then(() => {
      busy = false;
      if (again) { again = false; run(); }
    });
  };
  return run;
}

/** Allow: iOS's sheet, then the day kept as the day connected. False when Health refused the ask, and nothing is kept. */
export async function allowWatch(store: StateStore, health: HealthBridge, now: number): Promise<boolean> {
  if (!(await health.allow())) return false;
  connectWatch(store, localDay(new Date(now)));
  return true;
}

/** How long the telling waits before it looks, and between looks while something stands over the screen. */
export const WATCH_TELL_MS = 900;

/** What the telling asks of the app. */
export interface TellDeps {
  store: StateStore;
  /** The app is in front. */
  front: () => boolean;
  /** A pop-up or a toast stands over the screen. */
  covered: () => boolean;
  say: (text: string) => void;
  /** Run this after so many ms (the app's own timers, let go as it closes). */
  later: (run: () => void, ms: number) => void;
}

/**
 * The athlete is told when the screen is clear: a look after WATCH_TELL_MS, and another each WATCH_TELL_MS while a
 * pop-up or a toast is up. Not in front, it stops: the next return to the front asks again. Nothing is waited for
 * when no placed run is untold.
 */
export function tellWhenClear(d: TellDeps): void {
  if (!untold(readWatch(d.store)).length) return;
  const look = (): void => {
    if (!d.front()) return;
    if (d.covered()) { d.later(look, WATCH_TELL_MS); return; }
    const words = tellOf(d.store);
    if (words) d.say(words);
  };
  d.later(look, WATCH_TELL_MS);
}

/** With the app in front: the toast when a placed run has not been told of, and the mark that it has. Null with none. */
export function tellOf(store: StateStore): string | null {
  if (!untold(readWatch(store)).length) return null;
  markTold(store);
  return WATCH_TOAST;
}
