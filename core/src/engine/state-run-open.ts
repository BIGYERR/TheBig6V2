import { _progDayDate } from './state-overlays.ts';
import { readDayHistory } from './state-day-history.ts';
import { readDayLogs } from './state-day-log.ts';
import { readCompleted, readPartSkips } from './state-day-status.ts';
import { entryDay } from './state-lift-log.ts';
import { NRC_GOALS } from './nrc-race-bike-swim.ts';
import { _ISO_ORDER } from './calendar.ts';
// end of the module imports (scripts/module-blocks.mjs writes them; build-index.mjs strips them)
// ── Where an athlete joined a race plan, cfg._runOpen (D357 A6, docs/decisions/race-plans.md) ──
// The engine's entry gate (runGate) holds a late or light starter's long run to what they have run. It reads one stamp and
// nothing from today; this file writes that stamp: when the program is made, when its race moves, and once for a program
// made before the gate that nobody has trained in. No answer to "Longest run in the past month", no gate, except that a race
// moved or a goal switched with training done is held to the longest run done (A7 call 16). The miles a week
// typed under it (D357 A7) ride the same stamp; with neither answer there is no stamp.
import type { StateStore } from './state-store.ts';
import type { Cardio, CardioGoal, Cfg, RunOpen } from '../domain/index.ts';
import type { LiftEntry } from './state-lift-log.ts';
/** A program, as far as the stamp reads it: the screens hand in their own shapes of one. */
export interface OpeningProgram {
  id: string; startDate?: string | null; totalWeeks?: number; created?: number;
  weeks?: Record<string, Record<string, { cardio?: Cardio | null } | undefined>> | null;
  cfg?: Partial<Cfg> | null;
}

/** Every day the athlete has a record on, by the four stores that prove one (V202 D108): the freeze's own list. */
export function touchedDays(store: StateStore, programId: string): Record<string, unknown>{
  const t: Record<string, unknown> = {};
  try{ Object.assign(t, JSON.parse(store.get('ia_comp_'+programId)||'{}')); }catch(e){}
  try{ Object.assign(t, JSON.parse(store.get('ia_logs_'+programId)||'{}')); }catch(e){}
  try{ Object.assign(t, JSON.parse(store.get('ia_hist_'+programId)||'{}')); }catch(e){}
  try{
    const exw: Record<string, { entries?: LiftEntry[] } | null> = JSON.parse(store.get('ia_exw_'+programId)||'{}');
    Object.keys(exw).forEach(slug=>{
      const ents = (exw[slug] && exw[slug]!.entries) || [];
      ents.forEach(e=>{
        const wn = +(e && e.week);
        if(!(wn > 0)) return;
        t['w'+wn+'_'+(entryDay(e)||'')] = true;
      });
    });
  }catch(e){}
  return t;
}

/** The run goal when it is one of the four race plans. */
function raceGoal(cfg: Partial<Cfg> | null | undefined): CardioGoal | null{
  const types = cfg && cfg.cardioTypes, g = Array.isArray(types) && types.includes('run') && cfg!.cardioGoals ? cfg!.cardioGoals.run : null;
  return g && NRC_GOALS.has(g.id) ? g : null;
}

/** The longest run of the past month as the athlete typed it, in miles, on a race goal; null when blank or not one. */
export function longestRunAnswer(cfg: Partial<Cfg> | null | undefined): number | null{
  const g = raceGoal(cfg);
  const mi = g ? parseFloat(String(g.baselineDist ?? g.baseline ?? '')) : NaN;
  return mi >= 0 ? mi : null;
}

/** The miles a week of the past month as the athlete typed them (D357 A7), on a race goal; null when blank, 0 or not one. */
export function weekMilesAnswer(cfg: Partial<Cfg> | null | undefined): number | null{
  const g = raceGoal(cfg), mi = g ? parseFloat(String(g.weekMiles ?? '')) : NaN;
  return mi > 0 ? mi : null;
}

const miles = (c: Cardio): number => !c.dose ? 0 : c.dose.k === 'dist' ? (c.dose.mi || 0) : (c.dose.mins || 0) * 60 / (c.dose.tgt || 600);
const isLong = (c: Cardio | null | undefined): boolean => !!c && c.type === 'run' && /^Long Run/.test(c.subtype);
const isSpeed = (c: Cardio | null | undefined): boolean => !!c && c.type === 'run' && /^Speed Run/.test(c.subtype);

/** The longest long run done, on or after `since` when there is one: the miles logged on its day, else the miles asked of a day marked done with its run not skipped. */
function longestDone(store: StateStore, prog: OpeningProgram, since?: Date): number{
  const logs = readDayLogs(store, prog.id), done = readCompleted(store, prog.id), skips = readPartSkips(store, prog.id), hist = readDayHistory(store, prog.id);
  let top = 0;
  Object.keys(prog.weeks||{}).forEach(w => _ISO_ORDER.forEach(d => {
    const k = 'w'+w+'_'+d, c = (hist[k] && hist[k]!.cardio) || prog.weeks![w]![d]?.cardio;
    if(!isLong(c)) return;
    const day = since ? _progDayDate(prog as Parameters<typeof _progDayDate>[0], +w, d) : null;
    if(since && day && day < since) return;
    const logged = +(logs[k]?.run_dist || 0), rec = done[k];
    if(logged > 0) top = Math.max(top, logged);
    else if(rec && rec.status !== 'skipped' && !(skips[k] && skips[k]!['run'])) top = Math.max(top, miles(c!));
  }));
  return top;
}

/**
 * The stamp for a program opened now: the first week whose long run is still ahead (today counts), what the athlete has
 * run, and the first week whose speed day is still ahead. Null with no answer, or no long run ahead. A program already
 * trained in gets no `ease`, and the longest long run done when that is more than the answer. An answer four weeks old is
 * no longer their past month (call 14, A): then it is the longest of the last four weeks alone. `ease` goes with `mi`: it
 * is the gate's.
 */
export function runOpenOf(store: StateStore, prog: OpeningProgram, now: number): RunOpen | null{
  if(!prog.weeks) return null;
  const touched = touchedDays(store, prog.id), trained = Object.keys(touched).length > 0, by = prog.cfg?._slide?.by || 0;
  const typed = longestRunAnswer(prog.cfg), weekly = weekMilesAnswer(prog.cfg);
  // Call 16: a race moved, or a goal switched, with training done is held to the longest run they have done, typed or not.
  const answer = typed === null && trained && raceGoal(prog.cfg) ? longestDone(store, prog) || null : typed;
  if(answer === null && weekly === null) return null;
  const today = new Date(now); today.setHours(0,0,0,0);
  const s = prog.startDate ? new Date(prog.startDate+'T00:00:00') : null, from = s && s > today ? s : today;
  const first = (is: (c: Cardio | null | undefined) => boolean, at: number): number | null => {
    for(let w = at; w <= (prog.totalWeeks||0); w++) for(const d of _ISO_ORDER){
      if(!is(prog.weeks![w]?.[d]?.cardio) || touched['w'+w+'_'+d]) continue;
      const day = _progDayDate(prog as Parameters<typeof _progDayDate>[0], w, d);
      if(!day || day >= from) return w;
    }
    return null;
  };
  const week = first(isLong, Math.max(1, by + 1));
  if(week === null) return null;
  const cents: (x: number) => number = x => Math.round(x*100)/100;
  const month = new Date(today); month.setDate(month.getDate() - 28);
  // A8: what they ran in those four weeks starts the early long runs, whatever they typed. Nothing run in them, nothing here.
  const back = trained && raceGoal(prog.cfg) ? cents(longestDone(store, prog, month)) : 0;
  const open: RunOpen = {week, ...(weekly === null ? {} : {weekly}), ...(back ? {back} : {})};
  if(answer === null) return open;
  if(trained){
    const done = cents(longestDone(store, prog)), best = Math.max(answer, done);
    const asked = prog.created ? new Date(prog.created).setHours(0,0,0,0) : Infinity;
    if(typed === null || asked > month.getTime()) return {...open, mi: best};
    // Nothing run in those four weeks: what they did before them, and with no long run done at all, what they typed.
    const mi = back || done || typed;
    return weekly !== null && best > mi ? {...open, mi, early: best} : {...open, mi};
  }
  const ease = first(isSpeed, week);
  return ease === null ? {...open, mi: answer} : {...open, mi: answer, ease};
}
