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
// made before the gate that nobody has trained in. No answer to "Longest run in the past month", no stamp, no gate.
import type { StateStore } from './state-store.ts';
import type { Cardio, Cfg, RunOpen } from '../domain/index.ts';
import type { LiftEntry } from './state-lift-log.ts';
/** A program, as far as the stamp reads it: the screens hand in their own shapes of one. */
export interface OpeningProgram {
  id: string; startDate?: string | null; totalWeeks?: number;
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

/** The longest run of the past month as the athlete typed it, in miles, on a race goal; null when blank or not one. */
export function longestRunAnswer(cfg: Partial<Cfg> | null | undefined): number | null{
  const types = cfg && cfg.cardioTypes, g = Array.isArray(types) && types.includes('run') && cfg!.cardioGoals ? cfg!.cardioGoals.run : null;
  if(!g || !NRC_GOALS.has(g.id)) return null;
  const mi = parseFloat(String(g.baselineDist ?? g.baseline ?? ''));
  return mi >= 0 ? mi : null;
}

const miles = (c: Cardio): number => !c.dose ? 0 : c.dose.k === 'dist' ? (c.dose.mi || 0) : (c.dose.mins || 0) * 60 / (c.dose.tgt || 600);
const isLong = (c: Cardio | null | undefined): boolean => !!c && c.type === 'run' && /^Long Run/.test(c.subtype);
const isSpeed = (c: Cardio | null | undefined): boolean => !!c && c.type === 'run' && /^Speed Run/.test(c.subtype);

/** The longest long run done: the miles logged on its day, else the miles asked of a day marked done with its run not skipped. */
function longestDone(store: StateStore, prog: OpeningProgram): number{
  const logs = readDayLogs(store, prog.id), done = readCompleted(store, prog.id), skips = readPartSkips(store, prog.id), hist = readDayHistory(store, prog.id);
  let top = 0;
  Object.keys(prog.weeks||{}).forEach(w => _ISO_ORDER.forEach(d => {
    const k = 'w'+w+'_'+d, c = (hist[k] && hist[k]!.cardio) || prog.weeks![w]![d]?.cardio;
    if(!isLong(c)) return;
    const logged = +(logs[k]?.run_dist || 0), rec = done[k];
    if(logged > 0) top = Math.max(top, logged);
    else if(rec && rec.status !== 'skipped' && !(skips[k] && skips[k]!['run'])) top = Math.max(top, miles(c!));
  }));
  return top;
}

/**
 * The stamp for a program opened now: the first week whose long run is still ahead (today counts), what the athlete has
 * run, and the first week whose speed day is still ahead. Null with no answer, or no long run ahead. A program already
 * trained in gets no `ease`, and the longest long run done when that is more than the answer.
 */
export function runOpenOf(store: StateStore, prog: OpeningProgram, now: number): RunOpen | null{
  const answer = longestRunAnswer(prog.cfg);
  if(answer === null || !prog.weeks) return null;
  const touched = touchedDays(store, prog.id), trained = Object.keys(touched).length > 0;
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
  const week = first(isLong, 1);
  if(week === null) return null;
  if(trained) return {week, mi: Math.max(answer, Math.round(longestDone(store, prog)*100)/100)};
  const ease = first(isSpeed, week);
  return ease === null ? {week, mi: answer} : {week, mi: answer, ease};
}
