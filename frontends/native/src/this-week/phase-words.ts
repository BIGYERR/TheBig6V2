// The phase pill's words (D374 P-PHASEWORDS, docs/decisions/this-week.md): Base, Build, Peak up to the longest run,
// Deload for a lighter week with more building after it, Taper until race week, then Race Week or Test Week. The order
// never goes backwards. It reads the grid and writes nothing.
import { PACE_GOALS, racePlanPeak } from '@ia/core/engine/nrc-race-bike-swim.ts';
import { isCardioCutbackWeek } from '@ia/core/engine/nsw-cardio.ts';
import type { Cardio, WeekProgram } from './week-view-model.ts';

export type PhaseWord = 'Base' | 'Build' | 'Peak' | 'Deload' | 'Taper' | 'Race Week' | 'Test Week';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const cards = (p: WeekProgram, w: number): Cardio[] => DAYS.map((k) => p.weeks?.[w]?.[k]).filter((d) => d && !d.rest && d.cardio).map((d) => d!.cardio!);
const says = (c: Cardio, re: RegExp): boolean => re.test(String(c.subtype || ''));
/** A long run's miles, one set by the clock at its own pace. */
const miles = (c: Cardio): number => { const d = c.dose; return !d ? 0 : d.k === 'dist' ? d.mi || 0 : (d.mins || 0) * 60 / (d.tgt || 600); };

/** The length split: thirds up to eight weeks, 0.30 and 0.60 past that. */
export function splitWord(week: number, total: number): PhaseWord {
  if (total <= 8) return (['Base', 'Build', 'Peak'] as const)[Math.min(2, Math.floor((week - 1) / (total / 3)))]!;
  const f = (week - 1) / total;
  return f < 0.3 ? 'Base' : f < 0.6 ? 'Build' : 'Peak';
}

/** Every week's word, week 1 first. */
export function phaseWords(p: WeekProgram): PhaseWord[] {
  const total = p.totalWeeks || 6, taper = p.taperWeeks || [], goals = (p.cfg && p.cfg.cardioGoals) || {};
  const ids = Object.values(goals).map((g) => g && g.id).filter((x): x is string => !!x);
  const test = ids.some((x) => PACE_GOALS.has(x)), planPeak = racePlanPeak(goals.run && goals.run.id), race = planPeak > 0;
  // A race moved mid plan slides the plan under the program: program week w runs the plan's week w - by.
  const by = race ? (p.cfg && p.cfg._slide && p.cfg._slide.by) || 0 : 0;
  const first = race ? Math.min(total, by + planPeak) : total - taper.length, tapers = first < total;
  let peak = first;
  if (race) {
    // A late starter's long run can still be climbing past the plan's own peak: a new longest before the engine's taper is the peak.
    let top = 0;
    for (let w = Math.max((p.cfg && p.cfg._runOpen && p.cfg._runOpen.week) || 1, by + 1); w < total; w++) {
      const m = Math.max(0, ...cards(p, w).filter((c) => says(c, /^Long Run/)).map(miles));
      if (m > top + 0.01) { top = m; if (w > first && !taper.includes(w)) peak = w; }
    }
  }
  // With a race goal on, its runs alone name the weeks.
  const own = (w: number): Cardio[] => cards(p, w).filter((c) => !race || c.type === 'run');
  const lighter = (w: number): boolean => own(w).some((c) => says(c, /— Cutback$/))
    || (!race && isCardioCutbackWeek(w, total) && own(w).some((c) => c.type === 'swim' && says(c, /INT|CHI/)))   // a swim plan's sessions do not name it
    || ((test || !ids.length) && (p.liftRecoveryWeeks || []).includes(w));   // on another cardio goal the lifting's deload is not the pill's
  const out: PhaseWord[] = [];
  for (let w = 1; w <= total; w++) {
    if (w === total && (tapers || test)) out.push(test || own(w).some((c) => says(c, /TIME TRIAL/)) ? 'Test Week' : 'Race Week');
    else if (w > peak) out.push('Taper');
    else if (lighter(w)) out.push('Deload');
    else if (tapers && w >= first) out.push('Peak');
    else out.push(splitWord(Math.max(1, w - by), total - by));
  }
  // A lighter week right before the taper has no building after it.
  if (tapers) for (let i = out.indexOf('Taper') - 1; i >= 0 && out[i] === 'Deload'; i--) out[i] = 'Taper';
  return out;
}
