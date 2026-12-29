// "Any pain on that run?" (D371 P-PAINFREE, docs/decisions/injury-overlays.md): after a hurt or returning athlete's
// long run is logged, by hand, from the recorder or from the watch, one answer sets the next long run.
//
//   painAsk      the judge, on the run just logged: the question, or null when it stays unasked
//   painAnswer   the answer kept on the program (longRunSaid), the program rebuilt, and what it did, in words
//
// It is asked only where the two answers give two different next long runs, so an answer always does something. The
// miles are the engine's (hurtGate): nothing here works a distance out.
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { _ISO_ORDER } from '@ia/core/engine/calendar.ts';
import { _progDayDate, hurtRuns } from '@ia/core/engine/state-overlays.ts';
import { readDayLogs } from '@ia/core/engine/state-day-log.ts';
import { readCompleted, readPartSkips } from '@ia/core/engine/state-day-status.ts';
import { readPrograms, writePrograms } from '@ia/core/engine/state-programs.ts';
import { type RefreshReport, type StoredProgram, refreshStoredProgram } from '@ia/core/engine/state-refresh.ts';
import { touchedDays } from '@ia/core/engine/state-run-open.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { type LongRun, fullPlanWeek, longRuns } from './long-runs';

/** The two answers. */
export type PainWord = 'free' | 'sore';
/** A question waiting for This Week: the program and the long run it is about. */
export interface PainAsk { progId: string; key: string }

/** The sheet's words. What an answer does is said after it, never here. */
export const PAIN_TEXT = { label: 'Coach', title: 'Any pain on that run?', free: 'Pain free', sore: 'Sore' } as const;

const programs = (store: StateStore): StoredProgram[] => readPrograms(store) as unknown as StoredProgram[];

/** The next long run after `week`, when it is still ahead: today or later, with nothing recorded on it. */
function nextLong(store: StateStore, prog: StoredProgram, week: number, now: Date): LongRun | null {
  const next = longRuns(prog).find((r) => r.week > week);
  if (!next) return null;
  const day = _progDayDate(prog, next.week, next.day), today = new Date(now); today.setHours(0, 0, 0, 0);
  const key = 'w' + next.week + '_' + next.day;
  return day && day >= today && !Object.prototype.hasOwnProperty.call(touchedDays(store, prog.id), key) ? next : null;
}

/**
 * The judge, after a run is logged on (week, day) of the program in hand. Null unless the program has an injury on it,
 * the card is a long run that was run and not skipped, it was not asked about before, the long run is still short of
 * the plan's from here on, and the two answers would set two different next long runs. It runs on the tap that logs, so
 * the program is read as it is drawn, and each answer is one build of its runs, not a launch.
 */
export function painAsk(store: StateStore, prog: StoredProgram | null, week: number, day: string, now: Date): PainAsk | null {
  const key = 'w' + week + '_' + day;
  if (!prog || !prog.cfg || !(prog.overlays || []).some((o) => o?.patch?.injury) || prog.longRunSaid?.[key]) return null;
  if (!longRuns(prog).some((r) => r.week === week && r.day === day)) return null;
  const log = readDayLogs(store, prog.id)[key] as { run_dist?: unknown; run_mins?: unknown; swapTo?: string } | undefined;
  if (!log || (log.swapTo && log.swapTo !== 'run') || !(parseFloat(String(log.run_dist ?? '')) > 0 || parseFloat(String(log.run_mins ?? '')) > 0)) return null;
  if (readCompleted(store, prog.id)[key]?.status === 'skipped' || (readPartSkips(store, prog.id)[key] as { run?: unknown } | undefined)?.run) return null;
  const next = nextLong(store, prog, week, now);
  if (!next || fullPlanWeek(prog, week) === week) return null;
  const miles = (word: PainWord): number | undefined => {
    const hurt = hurtRuns({ ...prog, longRunSaid: { ...prog.longRunSaid, [key]: word } });
    return longRuns(buildProgram({ ...prog.cfg, ...(hurt ? { _hurtRuns: hurt } : {}) })).find((r) => r.week === next.week)?.size;
  };
  return miles('free') !== miles('sore') ? { progId: prog.id, key } : null;
}

/** What the answer did: the next long run, and the week the plan is whole again once the injury is over and it is in reach. */
export function painWords(prog: StoredProgram, week: number): string {
  const next = longRuns(prog).find((r) => r.week > week);
  if (!next) return '';
  const hurt = (prog.overlays || []).some((o) => o?.type === 'injury' && !o.to), full = hurt ? null : fullPlanWeek(prog, next.week);
  return 'Next long run ' + next.words + '.' + (full === null ? '' : full === next.week ? ' Back on the full plan.' : ' Full plan by week ' + full + '.');
}

/** The answer: kept on the stored program, which is rebuilt. Null when the program is gone, and nothing is written. */
export function painAnswer(store: StateStore, ask: PainAsk, word: PainWord, now: number, failed: RefreshReport): { prog: StoredProgram; toast: string } | null {
  const progs = programs(store), p = progs.find((x) => x.id === ask.progId);
  if (!p) return null;
  p.longRunSaid = { ...p.longRunSaid, [ask.key]: word };
  writePrograms(store, progs as never);
  const prog = refreshStoredProgram(store, p, now, failed);
  return { prog, toast: painWords(prog, +/^w(\d+)_/.exec(ask.key)![1]!) };
}

/** The long run among the days a watch import placed, the latest one, or null (watch-writes.ts ImportResult). */
export function watchedRun(records: readonly { to: string; prog: string | null; week: number | null; key: string | null }[]): { prog: string; week: number; day: string } | null {
  const runs = records.filter((r) => r.to === 'card' && r.prog && r.week && r.key).map((r) => ({ prog: r.prog!, week: r.week!, day: r.key! }));
  const at = (r: { week: number; day: string }): number => r.week * 7 + _ISO_ORDER.indexOf(r.day as (typeof _ISO_ORDER)[number]);
  return runs.sort((a, b) => at(b) - at(a))[0] || null;
}
