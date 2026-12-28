// ── A race date moved, or one race goal switched for another (D357 A7 calls 15 and 16, docs/decisions/race-plans.md) ──
// Race day is the race date after either. With nothing trained the program starts where the plan counts back from the
// race (D14a). With a day trained the start never moves, because a record is stored by its program week and a moved start
// would date it anew: the plan slides under the program instead (cfg._slide, read by engine B).
import { _ISO_ORDER, _isoOf, getWeekMonday } from './calendar.ts';
import { buildProgram } from './budget-engine-d.ts';
import { NRC_PLAN_FLOOR, raceAlignment, testWeekIndex } from './nrc-race-bike-swim.ts';
import { type OpeningProgram, runOpenOf, touchedDays } from './state-run-open.ts';
import type { StateStore } from './state-store.ts';
import type { CardioGoal, Cfg, Day, DayKey, Program, RaceSlide, RunOpen } from '../domain/index.ts';

/** A program as far as a moved race goes. */
export interface RacingProgram extends OpeningProgram { blockOpen?: string | null }
/** The plan they were on before the change: its run goal and the config it was built from. */
export interface RaceBefore { goal: CardioGoal | null | undefined; cfg: Partial<Cfg>; totalWeeks?: number }
/** What the change left: the new plan's first day when it is still ahead, else null. */
export interface RaceMove { starts: string | null }

type Weeks = Record<string, Record<string, Day>>;

/** Whether a race date can hold this program's race: still ahead, and no trained week after it. Any date can, untrained. */
export function raceDateHolds(store: StateStore, prog: RacingProgram, raceIso: string, now: number): boolean {
  const touched = Object.keys(touchedDays(store, prog.id));
  if (!touched.length || !prog.startDate) return true;
  const week = testWeekIndex(prog.startDate, raceIso);
  return raceIso >= _isoOf(new Date(now)) && week !== null && lastTouched(touched) <= week;
}
const by0 = (slide: RaceSlide | undefined): number => slide?.by || 0;
const lastTouched = (days: string[]): number => Math.max(0, ...days.map((k) => +(/^w(\d+)_/.exec(k)?.[1] || 0)));

/**
 * Lines a program up with its race. `prog.cfg` already holds the new race goal and race date; the start, the slide, the
 * entry gate's stamp and the length are written here, and the stored weeks when the plan under them changed. The caller stores
 * the program and rebuilds it.
 */
export function lineUpWithRace(store: StateStore, prog: RacingProgram, was: RaceBefore, now: number): RaceMove {
  const held = prog.cfg!, goal = held.cardioGoals!.run!, today = _isoOf(new Date(now)), switched = !was.goal || was.goal.id !== goal.id;
  const al = raceAlignment(goal.id, held.raceDate, held.eventTargeted !== false, today);
  const touched = Object.keys(touchedDays(store, prog.id)), trained = touched.length > 0 && !!prog.startDate;
  let starts: string | null = null, slide: RaceSlide | undefined, tail = 0;
  // The wizard's length is the one of the goal it built; a race plan has its own.
  const { _slide: _s, _runOpen: _o, _raceTail: _t, _raceDateCappedWeeks: length, ...rest } = held, build = (open?: RunOpen | null): Program =>
    buildProgram({ ...rest, ...(slide ? { _slide: slide } : {}), ...(tail ? { _raceTail: 1 } : {}), ...(open ? { _runOpen: open } : {}) } as Cfg);
  if (al && !trained && (!switched || al.raceIso >= today)) {   // a switch leaves a race already behind them where it is
    if (switched && !prog.blockOpen && prog.startDate) prog.blockOpen = prog.startDate;   // the weeks before it opened are not missed ones
    prog.startDate = al.start; tail = al.tail;
    if (al.futureWeeks) starts = al.start;
  } else if (al && trained && raceDateHolds(store, prog, al.raceIso, now)) {
    const by = testWeekIndex(prog.startDate, al.raceIso)! - al.tw, week = testWeekIndex(prog.startDate, today) || 1;
    tail = al.tail;
    if (by) slide = { by };
    if (by >= week) {
      const first = getWeekMonday(prog.startDate!); first.setDate(first.getDate() + by * 7); starts = _isoOf(first);
      // The weeks until the new plan opens keep the plan they were on. Changed again before it opens, it is still that one.
      const old = was.cfg._slide, oldBy = (old && old.by) || 0;
      if (old && old.before && week <= oldBy) slide!.before = old.before;
      else if (was.goal) slide!.before = { goal: was.goal, weeks: (was.totalWeeks || 0) - oldBy - (was.cfg._raceTail || 0), ...(oldBy ? { by: oldBy } : {}), ...(was.cfg._runOpen ? { open: was.cfg._runOpen } : {}) };
    }
  } else if (trained && switched) {
    // No race day ahead of them: the new plan is joined at the week they are in, or earlier when that would leave fewer
    // weeks than it needs.
    const week = testWeekIndex(prog.startDate, today) || 1, by = week + NRC_PLAN_FLOOR[goal.id]! - 1 - build().totalWeeks;
    if (by > 0) slide = { by };
  }
  const plan = build();
  // What they have run is read off the days they trained as those days were, never off the new plan's.
  const seen = { ...plan.weeks } as unknown as NonNullable<OpeningProgram['weeks']>;
  touched.forEach((k) => {
    const [, w, d] = /^w(\d+)_(\w+)$/.exec(k) || [];
    if (w && d && prog.weeks?.[w]) seen[w] = { ...seen[w], [d]: prog.weeks[w]![d] };
  });
  const open = runOpenOf(store, { ...prog, cfg: { ...rest, ...(slide ? { _slide: slide } : {}) }, weeks: seen, totalWeeks: plan.totalWeeks }, now);
  if (slide) held._slide = slide; else delete held._slide;
  if (tail) held._raceTail = 1; else delete held._raceTail;
  if (open) held._runOpen = open; else delete held._runOpen;
  if (length !== plan.totalWeeks - (slide ? slide.by : 0)) delete held._raceDateCappedWeeks;
  // A day gone by with nothing on it is read off the stored weeks, so another plan stores its own: every day but those
  // trained and those already behind them.
  if (plan.totalWeeks !== prog.totalWeeks || switched || was.cfg.raceDate !== held.raceDate || by0(slide) !== by0(was.cfg._slide)) {
    const fresh = (open ? build(open) : plan).weeks as unknown as Weeks, stood = (prog.weeks || {}) as unknown as Weeks;
    const done = new Set(touched), monday = prog.startDate ? getWeekMonday(prog.startDate) : null;
    const behind = (w: number, d: string): boolean => {
      if (!trained || !monday) return false;
      const day = new Date(monday); day.setDate(day.getDate() + (w - 1) * 7 + _ISO_ORDER.indexOf(d as DayKey));
      return _isoOf(day) < today;
    };
    prog.weeks = Object.fromEntries(Object.entries(fresh).map(([w, wk]) => [w, Object.fromEntries(Object.entries(wk).map(([d, x]) =>
      [d, stood[w]?.[d] && (done.has(`w${w}_${d}`) || behind(+w, d)) ? stood[w]![d] : x]))])) as unknown as OpeningProgram['weeks'];
    prog.totalWeeks = plan.totalWeeks;
  }
  return { starts };
}
