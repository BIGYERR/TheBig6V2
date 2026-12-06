// The guided setup's check (MIGRATION.md phase 4; D292 Amendment 3, docs/decisions/watch-import.md): what Health
// holds from the watch's app, so a step the athlete has just done in another app is seen the moment they come back.
//
// WHAT IT ASKS. The running workouts of the last thirty days, counted by the app that saved them, as the read
// matches them (core's watchReads). The window is not cut at the day connected: a run from before the setup proves
// the watch's app sends to Health, though the read will never place it.
// WHETHER HEALTH IS OPEN TO US. iOS never says whether a read was refused: a refused read looks like an empty
// Health. So a run of any app says Health is open; with none, one walking and running distance entry does (the
// phone writes them all day from its own steps, a type the app already asks to read). Neither: refused, or a phone
// that has never moved.
// A check Health does not answer (a locked phone) is read as nothing at all, and the next one asks again.
// IT WRITES NOTHING. Counts only, kept in the app's memory by the shell.
import { watchReads } from '@ia/core';

import type { HealthBridge } from './health-bridge';
import { WATCH_WINDOW_DAYS } from './watch-read';
import type { WatchCheck } from './watch-setup-model';

/** The first instant the check asks Health for: the phone's midnight thirty days before now. */
export function checkFrom(now: number): Date {
  const from = new Date(now);
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - WATCH_WINDOW_DAYS);
  return from;
}

/** One check: the runs `source` saved in the window, and whether Health handed back anything at all. */
export async function checkWatch(health: Pick<HealthBridge, 'runs' | 'moved'>, source: string, now: number): Promise<WatchCheck> {
  const from = checkFrom(now), to = new Date(now);
  const runs = await health.runs(from, to);
  if (!runs) return { found: 0, any: false };
  const found = runs.filter((r) => watchReads(r, source, '')).length;
  return { found, any: runs.length > 0 || (await health.moved(from, to)) };
}
