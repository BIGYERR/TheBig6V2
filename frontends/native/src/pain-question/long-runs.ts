// A race plan's long runs against the same program built with no injury (D370, D371): which weeks are still short of
// the plan's, for I'm back's pop-up, the second week's chip and "Any pain on that run?".
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { _ISO_ORDER } from '@ia/core/engine/calendar.ts';
import { NRC_GOALS } from '@ia/core/engine/nrc-race-bike-swim.ts';

interface Dose { k?: string; mi?: number; mins?: number }
interface Weeks { [week: string]: Record<string, { cardio?: { type?: string; subtype?: string; dose?: Dose } | null } | undefined> | undefined }
/** A program as far as its long runs go; the screens hand in their own shapes of one. */
export interface LongRunProgram { weeks?: unknown; cfg?: unknown }

/** A long run: its week and day, its length as a number, and as the athlete reads it. */
export interface LongRun { week: number; day: string; size: number; words: string }

/** The program's long runs in order, the race and the time trial left out. */
export function longRuns(prog: LongRunProgram | null): LongRun[] {
  const weeks = ((prog && prog.weeks) || {}) as Weeks;
  return Object.keys(weeks).map(Number).sort((a, b) => a - b).flatMap((week) => _ISO_ORDER.flatMap((day) => {
    const c = weeks[week]?.[day]?.cardio, d = c?.dose;
    if (!c || c.type !== 'run' || !/^Long Run/.test(c.subtype || '') || /RACE DAY|TIME TRIAL/.test(c.subtype!) || !d) return [];
    const size = d.mi ?? d.mins ?? 0;
    return size > 0 ? [{ week, day: day as string, size, words: size + (d.mi != null ? ' mi' : ' min') }] : [];
  }));
}

/**
 * The plan's own long runs by week: the config with no injury on it, built once for each program in hand. None for a
 * goal that is no race plan, whose long run no injury holds, and none for a config the engine cannot build.
 */
const plans = new WeakMap<object, Map<number, number>>();
function planSizes(prog: LongRunProgram): Map<number, number> {
  const held = plans.get(prog);
  if (held) return held;
  const cfg = prog.cfg as { cardioGoals?: { run?: { id?: string } | null } | null } | null | undefined;
  let made = new Map<number, number>();
  if (NRC_GOALS.has(cfg?.cardioGoals?.run?.id || '')) {
    try { made = new Map(longRuns(buildProgram({ ...cfg } as never) as unknown as LongRunProgram).map((r) => [r.week, r.size])); } catch { /* nothing to compare with: nothing reads as short */ }
  }
  plans.set(prog, made);
  return made;
}

/**
 * The first week from `from` on whose long run, and every one after it, is the plan's; null when the last one before
 * the race is still short. A long run the injury holds is in miles where the plan's may be in minutes, and is the
 * smaller number of the two.
 */
export function fullPlanWeek(prog: LongRunProgram, from: number): number | null {
  const plan = planSizes(prog), runs = longRuns(prog).filter((r) => r.week >= from);
  const short = runs.map((r) => r.size < (plan.get(r.week) ?? 0) - 0.01), last = short.lastIndexOf(true);
  return last < 0 ? from : (runs[last + 1]?.week ?? null);
}
