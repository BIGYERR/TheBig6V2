// The program's runs as a COROS training plan (P-SENDTOWATCH, docs/decisions/send-to-watch.md): a workout in the
// shape COROS's tools take, how a program is cut into plans, what a change has to send, and COROS's answers read.
// Nothing here asks COROS anything: frontends/native/src/watch-import/coros-send.ts does.
//
// COROS'S LIMITS, its tools' own words (createTrainingPlan, updateTrainingPlan, 2026-12-25): a plan is 4 to 16 weeks
// from Monday to Sunday, a first week cut short counting as one; it starts within 14 days; its last week holds a
// workout; a day sent again is replaced whole; a day already run is skipped; no tool ends a plan.
import { type WatchStep, type WatchWorkout, isSet } from './run-steps.ts';

export const COROS_WEEKS = { least: 4, most: 16 } as const;
export const COROS_AHEAD_DAYS = 14;

/** A section as COROS takes it: running alone. */
export interface CorosSection {
  sectionType?: 1 | 2 | 3 | 4;
  targetType?: 1 | 2 | 4;
  targetValue?: number;
  intensityType?: 1 | 2;
  sectionIntensity?: number;
  intensityValueStart?: number;
  intensityValueEnd?: number;
  intervalGroup?: true;
  repeats?: number;
  sets?: CorosSection[];
}
export interface CorosCourse { sportType: 1 | 4; courseName: string; courseDescription: string; sections: CorosSection[] }

const KINDS = { warm: 1, work: 2, rest: 3, cool: 4 } as const;
const KM_A_MILE = 1.609344;

function section(s: WatchStep): CorosSection {
  const out: CorosSection = { sectionType: KINDS[s.kind] };
  if (s.secs) { out.targetType = 2; out.targetValue = s.secs; } else if (s.metres) { out.targetType = 1; out.targetValue = s.metres; } else out.targetType = 4;
  if (s.pace) { out.intensityType = 2; out.intensityValueStart = Math.round(s.pace[0] / KM_A_MILE); out.intensityValueEnd = Math.round(s.pace[1] / KM_A_MILE); }
  else if (s.zone) { out.intensityType = 1; out.sectionIntensity = s.zone; }
  return out;
}

/** A workout as COROS takes it. */
export function corosCourse(w: WatchWorkout): CorosCourse {
  return {
    sportType: 1, courseName: w.name.slice(0, 100), courseDescription: w.words,
    sections: w.parts.map((p) => (isSet(p) ? { intervalGroup: true, repeats: p.repeats, sets: p.steps.map(section) } : section(p))),
  };
}
/** What clears a day. */
export const COROS_REST: CorosCourse = { sportType: 4, courseName: 'Rest', courseDescription: 'No run today.', sections: [] };

/** A run on its date, YYYY-MM-DD. */
export interface DatedRun { date: string; course: CorosCourse }

const DAY = 86400000;
const num = (iso: string): number => Date.parse(iso + 'T00:00:00Z') / DAY;
const isoOf = (n: number): string => new Date(n * DAY).toISOString().slice(0, 10);
const compact = (iso: string): number => Number(iso.replace(/-/g, ''));
/** The Monday on or before a date, as a day number (1970-01-05 was a Monday). */
const monday = (iso: string): number => num(iso) - ((((num(iso) - 4) % 7) + 7) % 7);
/** The week of a plan a date falls in, counted from 1. */
export const planWeek = (start: string, date: string): number => Math.floor((num(date) - monday(start)) / 7) + 1;
/** The Sunday a plan ends on. */
export const planEnd = (start: string, weeks: number): string => isoOf(monday(start) + weeks * 7 - 1);
export const daysOn = (iso: string, n: number): string => isoOf(num(iso) + n);

/** A plan to make: the dates it covers. */
export interface PlanSpan { start: string; weeks: number }
/** What the runs from today on ask for: nothing COROS takes, a day to wait for, or the plans that carry them. */
export type PlanAsk = { kind: 'none' } | { kind: 'later'; on: string } | { kind: 'plans'; spans: PlanSpan[] };

/**
 * The plans a program needs, from today, or from the Monday of `opens` where that is ahead: the program's own first
 * day, whatever is skipped, since no tool moves a plan's start and a run brought back needs a day to go on (D359
 * Amendment 3). Longer than 16 weeks goes as two, the second always 4 weeks, the shortest COROS takes; it starts on a
 * Monday. `none` with fewer than 4 weeks left.
 */
export function plansFor(dates: readonly string[], today: string, opens: string): PlanAsk {
  const ahead = dates.filter((d) => d >= today).sort();
  if (!ahead.length) return { kind: 'none' };
  const first = ahead[0]!, last = ahead[ahead.length - 1]!;
  // A program under way starts its plan today; one ahead starts it on its first Monday.
  const mon = isoOf(monday(opens < first ? opens : first)), start = mon > today ? mon : today;
  const weeks = planWeek(start, last);
  if (weeks < COROS_WEEKS.least) return { kind: 'none' };
  if (num(start) - num(today) > COROS_AHEAD_DAYS) return { kind: 'later', on: isoOf(num(start) - COROS_AHEAD_DAYS) };
  if (weeks <= COROS_WEEKS.most) return { kind: 'plans', spans: [{ start, weeks }] };
  const second = COROS_WEEKS.least, one = weeks - second;
  if (one > COROS_WEEKS.most) return { kind: 'none' };
  // The first plan ends on its last week that holds a run; the second opens on the Monday it always would.
  const cut = planEnd(start, one), held = ahead.filter((d) => d <= cut);
  // Not one run in the first plan's weeks: COROS will not hold a plan that empty, so it opens on the first run there is.
  if (!held.length) return plansFor(dates, today, first);
  return { kind: 'plans', spans: [{ start, weeks: Math.max(COROS_WEEKS.least, planWeek(start, held[held.length - 1]!)) }, { start: daysOn(cut, 1), weeks: second }] };
}

/** A short mark of a course, to tell a changed day from one already sent. */
export function courseMark(c: CorosCourse): string {
  const s = JSON.stringify(c);
  let a = 0x811c9dc5, b = 0x1b873593;
  for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = Math.imul(b ^ s.charCodeAt(i), 2654435761); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

/** One plan of ours on COROS, and the mark of each day it holds. */
export interface SentPlan { id: string; start: string; weeks: number; sent: Record<string, string> }

/** One phase over the whole plan: COROS asks for a table, and the app's own weeks say the rest. */
const phases = (start: string, weeks: number) => ({ periodization: [{ phaseType: 3, startDate: compact(start), endDate: compact(planEnd(start, weeks)), durationWeeks: weeks }] });
const dayNo = (start: string, date: string): number => num(date) - num(start);

/** The runs of a span, and the arguments that make its plan. */
export function planToMake(name: string, span: PlanSpan, runs: readonly DatedRun[]): { args: object; sent: Record<string, string> } {
  const end = planEnd(span.start, span.weeks), mine = runs.filter((r) => r.date >= span.start && r.date <= end);
  return {
    args: {
      planInfo: { planName: name, planOverview: 'Your runs from The Asylum. Change them there and this plan follows.', planStartDate: compact(span.start), totalWeeks: span.weeks },
      phaseInfo: phases(span.start, span.weeks),
      courseList: mine.map((r) => ({ dayNo: dayNo(span.start, r.date), ...r.course })),
    },
    sent: Object.fromEntries(mine.map((r) => [r.date, courseMark(r.course)])),
  };
}

/** What a plan has to be sent so that it holds `runs` from today on, or null when it holds them already. */
export interface PlanChange { args: object; sent: Record<string, string>; weeks: number }

/**
 * The days that differ, and no other. `until` is the last date this plan may hold (the day before the marathon's
 * second plan opens), or null when it holds the whole program. A plan's length follows its last run, since COROS
 * wants a workout in a plan's last week. `'full'` when the runs reach past the 16 weeks a plan can grow to.
 */
export function planChange(plan: SentPlan, runs: readonly DatedRun[], today: string, until: string | null): PlanChange | null | 'full' {
  const want = new Map(runs.filter((r) => r.date >= today && r.date >= plan.start && (!until || r.date <= until)).map((r) => [r.date, r.course]));
  const lastRun = [...want.keys()].sort().pop();
  const need = lastRun ? planWeek(plan.start, lastRun) : 0;
  if (need > COROS_WEEKS.most) return 'full';
  const past = Object.keys(plan.sent).filter((d) => d < today).map((d) => planWeek(plan.start, d));
  const holds = (w: number): boolean => w === need || past.includes(w);
  // The shortest length that ends no sooner than this week, holds every run and ends on a week with a workout.
  let weeks = Math.max(COROS_WEEKS.least, need, planWeek(plan.start, today));
  while (weeks < plan.weeks && !holds(weeks)) weeks++;
  // None does: the plan keeps its length, and its last week keeps the runs it has. COROS will not empty it.
  const kept = weeks >= plan.weeks && !holds(weeks);
  if (kept) weeks = plan.weeks;
  const end = planEnd(plan.start, weeks), sent: Record<string, string> = {}, days: object[] = [];
  for (const [d, m] of Object.entries(plan.sent)) if (d < today || (kept && planWeek(plan.start, d) === weeks)) sent[d] = m;
  for (const date of [...new Set([...want.keys(), ...Object.keys(plan.sent)])].sort()) {
    if (date < today || date > end || date in sent) continue;
    const c = want.get(date), mark = c ? courseMark(c) : undefined;
    if (mark) sent[date] = mark;
    if (mark !== plan.sent[date]) days.push({ dayNo: dayNo(plan.start, date), ...(c || COROS_REST) });
  }
  if (!days.length && weeks === plan.weeks) return null;
  return {
    args: {
      planInfo: { planId: plan.id, ...(weeks !== plan.weeks ? { totalWeeks: weeks } : {}) },
      ...(weeks !== plan.weeks ? { phaseInfo: phases(plan.start, weeks) } : {}),
      ...(days.length ? { courseList: days } : {}),
    },
    sent, weeks,
  };
}

/** A plan in COROS's library. */
export interface LibraryPlan { id: string; name: string; start: string; end: string; weeks: number; ours: boolean }

/** COROS sends some answers as one quoted text. */
const textOf = (answer: string): string => { try { const v: unknown = JSON.parse(answer); return typeof v === 'string' ? v : answer; } catch { return answer; } };

/** The plans running on COROS (queryTrainingPlanLibrary, asked with no status). Null where the answer is neither a list nor COROS's word that none runs. */
export function libraryPlans(answer: string): LibraryPlan[] | null {
  const t = textOf(answer);
  if (/^No in-progress training plans found/.test(t)) return [];
  if (!/^Training Plan Library/.test(t)) return null;
  const out: LibraryPlan[] = [];
  for (const b of t.split(/\n(?=\d+\. )/).slice(1)) {
    const name = /^\d+\. (.*?) \[In progress\]/.exec(b), id = /\n\s*Plan ID: (\d+)/.exec(b), dates = /\n\s*Dates: (\d{4}-\d\d-\d\d) to (\d{4}-\d\d-\d\d)/.exec(b), weeks = /\n\s*Weeks: (\d+)/.exec(b);
    if (!name || !id || !dates || !weeks) continue;
    out.push({ id: id[1]!, name: name[1]!, start: dates[1]!, end: dates[2]!, weeks: Number(weeks[1]), ours: /\n\s*Record role: execution/.test(b) && /\n\s*Editable via MCP: yes/.test(b) });
  }
  return out;
}

/** The id of the plan COROS made, or null where it made none. */
export function planMade(answer: string): string | null {
  const m = /^Training plan saved and running\.[\s\S]*?\nPlan ID: (\d+)/.exec(textOf(answer));
  return m ? m[1]! : null;
}
/** COROS took the change. */
export const planUpdated = (answer: string): boolean => /^Training plan updated successfully\./.test(textOf(answer));
