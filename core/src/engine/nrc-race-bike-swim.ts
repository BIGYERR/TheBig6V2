import { _ISO_ORDER, _isoOf, _parseLocalDate, getWeekMonday } from './calendar.ts';
import { _clkMS } from './clock-format.ts';
import { getCHIBike, getCHISwim, getINTBike, getINTReps, isCardioCutbackWeek } from './nsw-cardio.ts';
import { WALK_WHENEVER, easyByFeel, easyPace, paceChartLookup, steadyCapSec } from './cardio-progression.ts';
// end of the module imports (scripts/module-blocks.mjs writes them; build-index.mjs strips them)
import type { CardioDose, CardioGoal, CardioSegment, DayKey, Experience, HurtRun, RunOpen } from '../domain/index.ts';
import type { PaceCol } from './cardio-progression.ts';
import type { CardioSession, QualityPhase, TaperStep } from './nsw-cardio.ts';

/** A swim time goal's weekly paces (seconds per 100), and what the progression found on the way. */
export type SwimPace = number[] & { _dampened?: boolean; _weeklyGain?: number; _realisticTarget?: number; _originalTarget?: number; _goalMet?: boolean; _baseEntered?: boolean; _expDefault?: number; _dist?: number; _goal100?: number | null; _unit?: string };

/** Days and whole weeks from today to a race (raceCountdown). */
export interface RaceCountdown { days: number; weeks: number }
/** An NRC race goal laid back from its race date (raceAlignment). `tw` counts the program's calendar weeks; `tail` is 1 when the
 *  last of them comes after the plan's own, for a race on a Monday, Tuesday or Wednesday (D357 A7 call 17). */
export interface RaceAlignment { tw: number; tail: 0 | 1; raceIso: string; raceDay: DayKey; raceMon: string; start: string; weeksOut: number; openWeek: number; floor: number; underFloor: boolean; futureWeeks: number; behindWeeks: number }
/** The race week's pin (raceWeekPin), carried on the cfg for one build (cfg._racePin, deleted before the cfg is stored).
 *  `lead` is the week before a race that comes after its plan: the days that rest, and `bare`, a run day with no lifting.
 *  `cut` is the week before a Thursday race: the long run's day, and the easy run it ships with (D357 A8). */
export interface RacePin { w: number; race: DayKey; from: string | null; rest: string[]; test?: boolean; slots?: { w: number; d: DayKey; t: string }[]; shakeout?: string; cut?: { d: DayKey; run: CardioSession }; lead?: { w: number; rest: string[]; bare?: string } }
/** One week of a race plan: the long run (`block`: its last miles at race pace), the speed sessions, the first the week's main one, and the recovery runs (minutes, or a distance). */
export interface NrcWeek {
  long: { val: number; unit: 'mi' | 'min'; label: string; race?: boolean; rehearsal?: boolean; peak?: boolean; taper?: boolean; cutback?: boolean; hold?: boolean; block?: { mi: number; pace: 'half' | 'marathon' } };
  speed: { type: string; detail: string; detailIfHalfSlow?: string }[];
  recovery: (number | { mi: number; label: string })[];
}

/** One week of a race plan on the entry gate (runGate): the long run in miles, whether it is held under the plan's own
 *  or raised over it, and which of the plan's labels are true of it. */
export interface GatedWeek { mi: number; held: boolean; raised: boolean; cutback: boolean; hold: boolean; peak: boolean; taper: boolean }
/** A week whose speed day is eased in: the plan week it takes its own from, and whether its easy parts are walked (D357 A6, A9). */
export interface EasedSpeed { from: number; walk: boolean }
/** What the athlete already runs, on a whole plan: the weeks from the opening one whose long runs are not the plan's (none
 *  when they all are), the weeks whose speed day is eased, the minutes of each easy run in the weeks topped up (D357 A7), its longest long run and the plan's own. */
export interface RunGate { weeks: Record<number, GatedWeek>; speed: Record<number, EasedSpeed>; easy: Record<number, number[]>; longest: number; planLongest: number }
/** The run days a race week is laid out on, the same every week, and whether the athlete has a lifting goal beside the race. */
export interface RunLayout { easySlots: number; speed1: boolean; speed2: boolean; lifting: boolean; tight?: { own: EasyDay[]; all: EasyDay[] } }
/** What an easy run's day already carries (D357 A7 calls 11 and 12): leg work, or the long run the morning after. In the
 *  week's order: `own` the easy days, `all` those and the second speed day, for a week that runs one speed day. */
export type EasyDay = 'legs' | 'eve' | null;

// ════════════════════════════════════════════════════════════════════
// NRC ENGINE — 5K (8 wk) + 10K (8 wk) + Half Marathon (14 wk) + Marathon (18 wk)
// TABLE-DRIVEN (D357 A2 to A4, docs/decisions/race-plans.md): Nike's plans with training fixes, week by week: smaller
// steps in the long run, easier easy weeks (marathon 4/7/13; half 10/12), race pace late, and speed days of our own
// where they train as well as Nike's. A row's first speed session is the week's main one, and a layout with one speed
// day prints it; the second is an advanced athlete's. Paces come from the shared pace chart.
// V186: RACE → NRC, TEST → NSW. run_5k / run_10k are race goals and ride these
// tables; run_pace_goal / run_mile_time / run_15_under10 / run_base are the PST-
// shaped goals and stay on the NSW engine. NRC_GOALS is the single routing set.
// ════════════════════════════════════════════════════════════════════
const NRC_GOALS: ReadonlySet<unknown> = new Set(['run_5k', 'run_10k', 'run_half', 'run_marathon']);
// V205 (D125): the NSW pace family — the test goals whose weekly shape is INT + CHI +
// long + easy. The wizard aliases run_mile_time / run_15_under10 to run_pace_goal before
// the engine sees a cfg (_GOAL_ALIAS, V126); both legacy ids are listed anyway so this
// set answers the question for a cfg from any era. run_base is NOT here: a Lydiard block
// has no hard day to space, so the spacing chooser has nothing to choose.
const PACE_GOALS: ReadonlySet<unknown> = new Set(['run_pace_goal', 'run_mile_time', 'run_15_under10']);
// D187: seconds per mile per week, a planning rate, not a limit; the age scalers
// multiply it; the same number sizes the undated block and caps the clock (D101).
const PACE_IMPROVE: Record<string, number> = {beginner:3, intermediate:3, advanced:2};
// V188 (D14a): race alignment. Count BACK from the race, not forward from today.
// Plan lengths are the table lengths; floors are the source's own minimums (app copy
// says "I don't recommend", never names the source — ruled V188).
const NRC_PLAN_WEEKS: Record<string, number> = {run_5k:8, run_10k:8, run_half:14, run_marathon:18};
const NRC_PLAN_FLOOR: Record<string, number> = {run_5k:4, run_10k:4, run_half:6, run_marathon:12};
const NRC_SHORTER: Record<string, string>    = {run_marathon:'run_half', run_half:'run_10k', run_10k:'run_5k'};
// D182 (V223): raceCountdown(raceIso, todayIso?) → {days, weeks} from local midnight today
// to the race, or null when a date is unreadable. Pure like raceAlignment: dates in, numbers
// out, no DOM, no WD, no program object. It takes the ISO, not an alignment, so a test goal
// carrying a date (D106a) counts down too. Days are rounded BEFORE weeks are floored, so a
// span across a DST change still counts whole days (a raw floor of ms/7 days loses a week).
function raceCountdown(raceIso: string | null | undefined, todayIso?: string | null): RaceCountdown | null{
  const race = _parseLocalDate(raceIso); if(!race) return null;
  const today = todayIso ? _parseLocalDate(todayIso) : new Date(); if(!today) return null;
  today.setHours(0,0,0,0);
  const days = Math.round((race.getTime() - today.getTime())/86400000);
  return {days, weeks: Math.floor(days/7)};
}
// D182 (V223): raceCountdownWords(cd) → {card, copy} for a raceCountdown result, null on null.
// Pure: it takes the countdown, never the program. The ruling's table, key stays "Time out":
// 7 or more days counts weeks (the unit a plan is built in), race week counts days, day 0 is
// the header's own "Race day", and past the race is "Behind you" (neutral on whether he ran it).
function raceCountdownWords(cd: RaceCountdown | null | undefined): { card: string; copy: string } | null{
  if(!cd || !isFinite(cd.days)) return null;
  const d = cd.days, w = cd.weeks;
  if(d >= 7){ const n = w+' week'+(w===1?'':'s'); return {card:n, copy:n+' out'}; }
  if(d >= 1){ const n = d+' day'+(d===1?'':'s');  return {card:n, copy:n+' out'}; }
  if(d === 0) return {card:'Race day', copy:'race day'};
  return {card:'Behind you', copy:'behind you'};
}
// raceAlignment(goalId, raceIso, eventOn, todayIso?) → null when not an aligned goal, else
// {tw, raceIso, raceDay (ISO key), raceMon, start (Monday ISO), weeksOut, openWeek,
//  floor, underFloor, futureWeeks}. Pure: dates in, dates out, no DOM, no WD.
function raceAlignment(goalId: string | null | undefined, raceIso: string | null | undefined, eventOn: boolean | null | undefined, todayIso?: string | null): RaceAlignment | null{
  if(!NRC_GOALS.has(goalId) || eventOn === false || !raceIso) return null;
  const race = _parseLocalDate(raceIso); if(!race) return null;
  const raceMon = getWeekMonday(raceIso);
  // D357 A7 call 17: the plan counts to the Sunday nearest the race, so a race on Monday to Wednesday comes after its last week.
  const raceIdx = Math.round((race.getTime() - raceMon.getTime())/86400000), tail = raceIdx <= 2 ? 1 : 0;
  const tw = NRC_PLAN_WEEKS[goalId!] + tail;
  const start = new Date(raceMon); start.setDate(raceMon.getDate() - (tw-1)*7); start.setHours(0,0,0,0);
  const today = todayIso ? _parseLocalDate(todayIso)! : new Date(); today.setHours(0,0,0,0);
  const todayMon = getWeekMonday(_isoOf(today));
  const weeksOut = raceCountdown(raceIso, todayIso)!.weeks;   // D182: one day-count in the file
  const openWeek = Math.max(1, Math.min(tw, Math.round((todayMon.getTime() - start.getTime())/86400000/7) + 1));
  const futureWeeks = Math.max(0, Math.round((start.getTime() - todayMon.getTime())/86400000/7));
  const floor = NRC_PLAN_FLOOR[goalId!];
  return {tw, tail, raceIso, raceDay:_ISO_ORDER[raceIdx], raceMon:_isoOf(raceMon),
          start:_isoOf(start), weeksOut, openWeek: futureWeeks ? 1 : openWeek, floor, underFloor: weeksOut < floor, futureWeeks,
          behindWeeks: futureWeeks ? 0 : openWeek - 1};
}
// D106a (V207): the program week that holds a test date. Same Monday arithmetic as
// _progDayDate / getWeekMonday: week N runs from Mon(start) + 7(N-1) days to the Sunday
// after. Pure: dates in, a week number out, no DOM, no WD. Local dates only (no UTC parse),
// and the day count is rounded so a DST change inside the span cannot move the week.
// Null when a date is unreadable or the test falls before the start.
function testWeekIndex(startIso: string | null | undefined, raceIso: string | null | undefined): number | null{
  const s = _parseLocalDate(startIso), t = _parseLocalDate(raceIso);
  if(!s || !t || t < s) return null;
  const days = Math.round((getWeekMonday(_isoOf(t)).getTime() - getWeekMonday(_isoOf(s)).getTime()) / 86400000);
  return Math.floor(days / 7) + 1;   // week 1 is the week holding the start
}
// The race-week pin: race day is the entered date's weekday; every train day AFTER it in
// race week rests; the day that held the race session (found by the cardio engine, by
// subtype — never by position, which fails under the spacer and in multi-sport) rests
// too and is appended to `rest` there. Null only when there is no alignment.
function raceWeekPin(align: Pick<RaceAlignment, 'tw' | 'raceDay'> | null | undefined, trainDays: DayKey[] | null | undefined): RacePin | null{
  if(!align) return null;
  const iso = _ISO_ORDER.filter(d => (trainDays||[]).includes(d));
  const ri = _ISO_ORDER.indexOf(align.raceDay);
  const after = iso.filter(d => _ISO_ORDER.indexOf(d) > ri);
  return {w: align.tw, race: align.raceDay, from: null, rest: after};
}
// Grammar (D2): detail strings are line-per-segment on \n. Line 1 is the headline the compact renderers read; the day
// card converts \n to <br>. {mile}/{fiveK}/{tenK}/{tempo}/{half}/{recovery} fill from the athlete's chart row. Recovery
// entries: minutes, or {mi,label} (D4b). hold:true = same distance as last week on purpose (D4e). Every speed day has
// 10:00 easy before and 5:00 after, and ends on its whole length, written "36:00": the readers of "N min" (the injury
// sweep, the leg cost) take that as a run's prescribed minutes. A hill day carries what to run with no long hill.
const NRC_MARATHON_TABLE: NrcWeek[] = [
  {long:{val:5,unit:'mi',label:'5 Mile Run'}, speed:[{type:'Fartlek', detail:'21:00 fartlek — 0:30 building to 1:30 hard, easy twice as long\n10:00 easy warm up\n2 × 0:30 hard, 1:00 easy after each\n3 × 1:00 hard, 2:00 easy after each\n2 × 1:30 hard, 3:00 easy after each\nGo by feel. Strong, never a sprint. Run the last surge as hard as the first.\n5:00 easy cool down\nWhole run about 36:00'}], recovery:[20,25,20]},
  {long:{val:6.2,unit:'mi',label:'10K Run'}, speed:[{type:'Intervals', detail:'8 × 1:00 at 5K Pace — 8:00 of work\n10:00 easy warm up\n8 × 1:00 at 5K Pace ({fiveK})\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 30:00'}], recovery:[25,25,20]},
  {long:{val:7,unit:'mi',label:'7 Mile Run'}, speed:[{type:'Tempo', detail:'3 × 6:00 at Tempo Pace — 18:00 of work\n10:00 easy warm up\n3 × 6:00 at Tempo Pace ({tempo})\n1:30 easy between efforts\n5:00 easy cool down\nWhole run about 36:00'}], recovery:[25,30,20]},
  {long:{val:6.2,unit:'mi',label:'10K Run',cutback:true}, speed:[{type:'Hills', detail:'Hill workout — 5 rounds of 10K effort into Fast effort\n10:00 easy warm up\n5 rounds of:\n  0:45 uphill at 10K Effort — 1:15 recovery\n  0:15 uphill at Fast Effort, strong but not a sprint — 0:45 recovery\n5:00 easy cool down\nWhole run about 29:00\nNo long hill? Pick one. Same efforts, same rests.\nTreadmill: set it to 5%. Slow the belt until the effort matches. Run the 0:15 at Mile Effort, and count it once the belt is up to speed.\nShort hill: run up it, then keep going on the flat until the time is up.\nFlat ground: same times at 10K and Fast Pace.'}], recovery:[25,25,20]},
  {long:{val:8,unit:'mi',label:'8 Mile Run'}, speed:[{type:'Intervals', detail:'5K reps around a 10:00 tempo — 22:00 of work\n10:00 easy warm up\n3 × 2:00 at 5K Pace ({fiveK}) — 1:00 recovery after each\n10:00 at Tempo Pace ({tempo}) — 2:00 recovery\n3 × 2:00 at 5K Pace ({fiveK}) — 1:00 recovery after each\n5:00 easy cool down\nWhole run about 44:00'}], recovery:[30,35,25]},
  {long:{val:9.32,unit:'mi',label:'15K Run'}, speed:[{type:'Intervals', detail:'3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work\n10:00 easy warm up\n3 rounds of:\n  3:00 at 5K Pace ({fiveK}) — 2:00 recovery\n  4 × 0:30 at Mile Pace ({mile}) — 1:00 recovery after each\n5:00 easy cool down\nWhole run about 47:00'}], recovery:[35,35,25]},
  {long:{val:7,unit:'mi',label:'7 Mile Run',cutback:true}, speed:[{type:'Tempo', detail:'20:00 tempo at {tempo}\n10:00 easy warm up\n20:00 at Tempo Pace ({tempo})\n5:00 easy cool down\nWhole run about 35:00'}], recovery:[30,30,20]},
  {long:{val:11,unit:'mi',label:'11 Mile Run'}, speed:[{type:'Intervals', detail:'10:00 at 10K Pace, 5K Pace either side — 22:00 of work\n10:00 easy warm up\n1:00 at 5K Pace ({fiveK}) — 0:30 recovery\n4:00 at 5K Pace ({fiveK}) — 2:00 recovery\n10:00 at 10K Pace ({tenK}) — 3:00 recovery\n4:00 at 5K Pace ({fiveK}) — 2:00 recovery\n1:00 at 5K Pace ({fiveK}) — 0:30 recovery\n1:00 at Mile Pace ({mile}) — 0:30 recovery\n1:00 at Mile Pace ({mile})\n5:00 easy cool down\nWhole run about 46:00'}], recovery:[40,40,30]},
  {long:{val:12.5,unit:'mi',label:'20K Run'}, speed:[{type:'Tempo', detail:'25:00 tempo at {tempo}\n10:00 easy warm up\n25:00 at Tempo Pace ({tempo})\n5:00 easy cool down\nWhole run about 40:00'}], recovery:[45,40,30]},
  {long:{val:120,unit:'min',label:'Two Hour Run'}, speed:[{type:'Intervals', detail:'Countdown from 7:00 to 3:00 at 10K Pace — 25:00 of work\n10:00 easy warm up\n7:00 at 10K Pace ({tenK}) — 2:00 recovery\n6:00 at 10K Pace ({tenK}) — 2:00 recovery\n5:00 at 10K Pace ({tenK}) — 2:00 recovery\n4:00 at 10K Pace ({tenK}) — 2:00 recovery\n3:00 at 10K Pace ({tenK})\n5:00 easy cool down\nWhole run about 48:00'}], recovery:[45,45,30]},
  {long:{val:14,unit:'mi',label:'14 Mile Run'}, speed:[{type:'Tempo', detail:'23:00 progression tempo — Marathon Pace to 10K Pace\n10:00 easy warm up\nRun the next 23:00 as one continuous progression:\n8:00 at Marathon Pace ({marathon})\n8:00 at Half Marathon Pace ({half})\n7:00 at 10K Pace ({tenK})\n5:00 easy cool down\nWhole run about 38:00', detailIfHalfSlow:'23:00 progression tempo — Marathon Pace to 10K Pace\n10:00 easy warm up\nRun the next 23:00 as one continuous progression:\n12:00 at Marathon Pace ({marathon})\n11:00 at 10K Pace ({tenK})\n5:00 easy cool down\nWhole run about 38:00'}], recovery:[45,40,30]},
  {long:{val:16,unit:'mi',label:'16 Mile Run'}, speed:[{type:'Hills', detail:'Hill workout — 3 rounds of 10K, 5K and Mile efforts\n10:00 easy warm up\n3 rounds of:\n  1:00 uphill at 10K Effort — 2:00 recovery\n  0:45 uphill at 5K Effort — 1:30 recovery\n  0:30 uphill at Mile Effort — 1:00 recovery\n5:00 easy cool down\nWhole run about 34:00\nNo long hill? Pick one. Same efforts, same rests.\nTreadmill: set it to 5%. Slow the belt until the effort matches.\nShort hill: run up it, then keep going on the flat until the time is up.\nFlat ground: same times at 10K, 5K and Mile Pace.'}], recovery:[45,35,30]},
  {long:{val:90,unit:'min',label:'90 Minute Run',cutback:true}, speed:[{type:'Intervals', detail:'2 rounds of 10K → 5K → Mile — 14:00 of work\n10:00 easy warm up\n2 rounds of:\n  4:00 at 10K Pace ({tenK}) — 1:30 recovery\n  2:00 at 5K Pace ({fiveK}) — 1:00 recovery\n  1:00 at Mile Pace ({mile}) — 1:00 recovery\n5:00 easy cool down\nWhole run about 35:00'}], recovery:[30,35,25]},
  {long:{val:18,unit:'mi',label:'18 Mile Run',peak:true}, speed:[{type:'Fartlek', detail:'21:00 fartlek — 2:00 hard, 1:00 easy\n10:00 easy warm up\n21:00 fartlek: alternate 2:00 hard running and 1:00 easy running for 21:00\n5:00 easy cool down\nWhole run about 36:00'}], recovery:[45,35,30]},
  {long:{val:15,unit:'mi',label:'15 Mile Run',taper:true,block:{mi:2,pace:'marathon'}}, speed:[{type:'Intervals', detail:'8 × 1:00 at 5K Pace — 8:00 of work\n10:00 easy warm up\n8 × 1:00 at 5K Pace ({fiveK})\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 30:00'}], recovery:[35,35,30]},
  {long:{val:12,unit:'mi',label:'12 Mile Run',taper:true}, speed:[{type:'Tempo', detail:'20:00 tempo at {tempo}\n10:00 easy warm up\n20:00 at Tempo Pace ({tempo})\n5:00 easy cool down\nWhole run about 35:00'}], recovery:[40,35,25]},
  {long:{val:10,unit:'mi',label:'10 Mile Run',taper:true}, speed:[{type:'Intervals', detail:'Mile to 10K, then 7:00 easy — 9:00 of work\n10:00 easy warm up\n1:00 at Mile Pace ({mile}) — 0:30 recovery\n3:00 at 5K Pace ({fiveK}) — 1:30 recovery\n5:00 at 10K Pace ({tenK}) — 2:30 recovery\n7:00 at Recovery Pace ({recovery})\n5:00 easy cool down\nWhole run about 36:00'}], recovery:[35,30,25]},
  {long:{val:26.2,unit:'mi',label:'THE RACE',race:true}, speed:[{type:'Tempo', detail:'15:00 progression tempo — Recovery Pace down to Fast\n10:00 easy warm up\nRun the next 15:00 as one continuous progression:\n5:00 at Recovery Pace ({recovery})\n4:00 at 10K Pace ({tenK})\n3:00 at 5K Pace ({fiveK})\n2:00 at Mile Pace ({mile})\n1:00 at Fast Pace, just quicker than Mile Pace\n5:00 easy cool down\nWhole run about 30:00'}], recovery:[{mi:3.1,label:'5K'},25,{mi:2,label:'2 Mile'}]},
];

const NRC_HALF_TABLE: NrcWeek[] = [
  {long:{val:3.7,unit:'mi',label:'6K Run'}, speed:[{type:'Fartlek', detail:'21:00 fartlek — 0:30 building to 1:30 hard, easy twice as long\n10:00 easy warm up\n2 × 0:30 hard, 1:00 easy after each\n3 × 1:00 hard, 2:00 easy after each\n2 × 1:30 hard, 3:00 easy after each\nGo by feel. Strong, never a sprint. Run the last surge as hard as the first.\n5:00 easy cool down\nWhole run about 36:00'}, {type:'Intervals', detail:'8 × 1:00 at 5K Pace — 8:00 of work\n10:00 easy warm up\n8 × 1:00 at 5K Pace ({fiveK})\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 30:00'}], recovery:[20,25]},
  {long:{val:4.5,unit:'mi',label:'4.5 Mile Run'}, speed:[{type:'Tempo', detail:'3 × 6:00 at Tempo Pace — 18:00 of work\n10:00 easy warm up\n3 × 6:00 at Tempo Pace ({tempo})\n1:30 easy between efforts\n5:00 easy cool down\nWhole run about 36:00'}, {type:'Intervals', detail:'Mixed-pace ladder — 9:00 of work, 5 efforts\n10:00 easy warm up\n1:00 at Mile Pace ({mile})\n2:00 at 5K Pace ({fiveK})\n3:00 at 10K Pace ({tenK})\n2:00 at 5K Pace ({fiveK})\n1:00 at Mile Pace ({mile})\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 28:00'}], recovery:[20,30]},
  {long:{val:5.5,unit:'mi',label:'5.5 Mile Run'}, speed:[{type:'Intervals', detail:'5 × 3:00 at 5K Pace — 15:00 of work\n10:00 easy warm up\n5 × 3:00 at 5K Pace ({fiveK})\n1:30 easy between efforts\n5:00 easy cool down\nWhole run about 36:00'}, {type:'Hills', detail:'Hill workout — 5 rounds of 10K effort into Fast effort\n10:00 easy warm up\n5 rounds of:\n  0:45 uphill at 10K Effort — 1:15 recovery\n  0:15 uphill at Fast Effort, strong but not a sprint — 0:45 recovery\n5:00 easy cool down\nWhole run about 29:00\nNo long hill? Pick one. Same efforts, same rests.\nTreadmill: set it to 5%. Slow the belt until the effort matches. Run the 0:15 at Mile Effort, and count it once the belt is up to speed.\nShort hill: run up it, then keep going on the flat until the time is up.\nFlat ground: same times at 10K and Fast Pace.'}], recovery:[25,30]},
  {long:{val:6.5,unit:'mi',label:'6.5 Mile Run'}, speed:[{type:'Tempo', detail:'25:00 tempo at {tempo}\n10:00 easy warm up\n25:00 at Tempo Pace ({tempo})\n5:00 easy cool down\nWhole run about 40:00'}, {type:'Intervals', detail:'Descending ladder of Mile and 5K reps — 18:00 of work, 12 efforts\n10:00 easy warm up\n3 × 1:00 at Mile Pace ({mile}) — 1:00 recovery after each\n3 × 2:00 at 5K Pace ({fiveK}) — 1:30 recovery after each\n2 × 1:00 at Mile Pace ({mile}) — 1:00 recovery after each\n2 × 2:00 at 5K Pace ({fiveK}) — 1:30 recovery after each\n1 × 1:00 at Mile Pace ({mile}) — 1:00 recovery\n1 × 2:00 at 5K Pace ({fiveK})\n5:00 easy cool down\nWhole run about 47:00'}], recovery:[25,30]},
  {long:{val:6.5,unit:'mi',label:'6.5 Mile Run',hold:true}, speed:[{type:'Tempo', detail:'23:00 progression tempo — Marathon Pace to 10K Pace\n10:00 easy warm up\nRun the next 23:00 as one continuous progression:\n8:00 at Marathon Pace ({marathon})\n8:00 at Half Marathon Pace ({half})\n7:00 at 10K Pace ({tenK})\n5:00 easy cool down\nWhole run about 38:00', detailIfHalfSlow:'23:00 progression tempo — Marathon Pace to 10K Pace\n10:00 easy warm up\nRun the next 23:00 as one continuous progression:\n12:00 at Marathon Pace ({marathon})\n11:00 at 10K Pace ({tenK})\n5:00 easy cool down\nWhole run about 38:00'}, {type:'Intervals', detail:'3 rounds of a 5K rep and three Mile-pace bursts — 11:15 of work\n10:00 easy warm up\n3 rounds of:\n  1:30 at 5K Pace ({fiveK})\n  3 × 0:45 at Mile Pace ({mile})\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 37:00'}], recovery:[25,30]},
  {long:{val:7.5,unit:'mi',label:'7.5 Mile Run'}, speed:[{type:'Hills', detail:'Hill workout — 3 rounds of 10K, 5K and Mile efforts\n10:00 easy warm up\n3 rounds of:\n  1:00 uphill at 10K Effort — 2:00 recovery\n  0:45 uphill at 5K Effort — 1:30 recovery\n  0:30 uphill at Mile Effort — 1:00 recovery\n5:00 easy cool down\nWhole run about 34:00\nNo long hill? Pick one. Same efforts, same rests.\nTreadmill: set it to 5%. Slow the belt until the effort matches.\nShort hill: run up it, then keep going on the flat until the time is up.\nFlat ground: same times at 10K, 5K and Mile Pace.'}, {type:'Intervals', detail:'20 × 0:30 at Mile Pace — 10:00 of work\n10:00 easy warm up\n20 × 0:30 at Mile Pace ({mile}) — run #1 and #11 at 5K Pace ({fiveK})\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 44:00'}], recovery:[30,35]},
  {long:{val:9,unit:'mi',label:'9 Mile Run'}, speed:[{type:'Intervals', detail:'10:00 at 10K Pace, 5K Pace either side — 22:00 of work\n10:00 easy warm up\n1:00 at 5K Pace ({fiveK}) — 0:30 recovery\n4:00 at 5K Pace ({fiveK}) — 2:00 recovery\n10:00 at 10K Pace ({tenK}) — 3:00 recovery\n4:00 at 5K Pace ({fiveK}) — 2:00 recovery\n1:00 at 5K Pace ({fiveK}) — 0:30 recovery\n1:00 at Mile Pace ({mile}) — 0:30 recovery\n1:00 at Mile Pace ({mile})\n5:00 easy cool down\nWhole run about 46:00'}, {type:'Tempo', detail:'2 × 10:00 at Tempo Pace — 20:00 of work\n10:00 easy warm up\n2 × 10:00 at Tempo Pace ({tempo})\n2:00 easy between efforts\n5:00 easy cool down\nWhole run about 37:00'}], recovery:[25,35]},
  {long:{val:10,unit:'mi',label:'10 Mile Run'}, speed:[{type:'Intervals', detail:'10 × 2:00 at 5K Pace — 20:00 of work\n10:00 easy warm up\n10 × 2:00 at 5K Pace ({fiveK})\n1:00 easy recovery between efforts — 2:00 after #4 and #8\n5:00 easy cool down\nWhole run about 46:00'}, {type:'Fartlek', detail:'15:00 fartlek — 1:00 hard, 1:00 easy\n10:00 easy warm up\n15:00 fartlek: alternate 1:00 hard running and 1:00 easy running for 15:00\n5:00 easy cool down\nWhole run about 30:00'}], recovery:[30,35]},
  {long:{val:11,unit:'mi',label:'11 Mile Run'}, speed:[{type:'Tempo', detail:'30:00 tempo at {tempo}\n10:00 easy warm up\n30:00 at Tempo Pace ({tempo})\n5:00 easy cool down\nWhole run about 45:00'}, {type:'Intervals', detail:'Pyramid from 10K to Fast and back — 18:00 of work, 8 efforts\n10:00 easy warm up\n5:00 at 10K Pace ({tenK}) — 1:30 recovery\n2:30 at 5K Pace ({fiveK}) — 1:30 recovery\n1:00 at Mile Pace ({mile}) — 1:00 recovery\n0:30 at Fast Pace, just quicker than Mile Pace — 1:00 recovery\n0:30 at Fast Pace — 1:00 recovery\n1:00 at Mile Pace ({mile}) — 1:00 recovery\n2:30 at 5K Pace ({fiveK}) — 1:30 recovery\n5:00 at 10K Pace ({tenK})\n5:00 easy cool down\nWhole run about 42:00'}], recovery:[30,35]},
  {long:{val:8,unit:'mi',label:'8 Mile Run',cutback:true}, speed:[{type:'Intervals', detail:'10:00 tempo between 3:00 and 1:30 reps at 5K Pace — 22:00 of work\n10:00 easy warm up\n2 × 3:00 at 5K Pace ({fiveK}) — 1:30 recovery after each\n10:00 at Tempo Pace ({tempo}) — 2:00 recovery\n4 × 1:30 at 5K Pace ({fiveK}) — 0:45 recovery after each\n5:00 easy cool down\nWhole run about 44:00'}], recovery:[20,30,20]},
  {long:{val:12,unit:'mi',label:'12 Mile Run',peak:true}, speed:[{type:'Intervals', detail:'Countdown from 7:00 to 3:00 at 10K Pace — 25:00 of work\n10:00 easy warm up\n7:00 at 10K Pace ({tenK}) — 2:00 recovery\n6:00 at 10K Pace ({tenK}) — 2:00 recovery\n5:00 at 10K Pace ({tenK}) — 2:00 recovery\n4:00 at 10K Pace ({tenK}) — 2:00 recovery\n3:00 at 10K Pace ({tenK})\n5:00 easy cool down\nWhole run about 48:00'}, {type:'Fartlek', detail:'21:00 fartlek — 2:00 hard, 1:00 easy\n10:00 easy warm up\n21:00 fartlek: alternate 2:00 hard running and 1:00 easy running for 21:00\n5:00 easy cool down\nWhole run about 36:00'}], recovery:[30,35]},
  {long:{val:8,unit:'mi',label:'8 Mile Dress Rehearsal',cutback:true,rehearsal:true,block:{mi:2,pace:'half'}}, speed:[{type:'Intervals', detail:'2 rounds of 10K → 5K → Mile — 14:00 of work\n10:00 easy warm up\n2 rounds of:\n  4:00 at 10K Pace ({tenK}) — 1:30 recovery\n  2:00 at 5K Pace ({fiveK}) — 1:00 recovery\n  1:00 at Mile Pace ({mile}) — 1:00 recovery\n5:00 easy cool down\nWhole run about 35:00'}], recovery:[20,25,20]},
  {long:{val:6,unit:'mi',label:'6 Mile Run',taper:true}, speed:[{type:'Tempo', detail:'3 × 6:00 at Half Marathon Pace — 18:00 of work\n10:00 easy warm up\n3 × 6:00 at Half Marathon Pace ({half})\n1:30 easy between efforts\n5:00 easy cool down\nWhole run about 36:00'}], recovery:[20,25,20]},
  {long:{val:13.1,unit:'mi',label:'THE RACE',race:true}, speed:[{type:'Intervals', detail:'Race-week sharpener — 11:00 of work around 5:00 at race pace\n10:00 easy warm up\n1:00 at 5K Pace ({fiveK})\n2:00 at 10K Pace ({tenK})\n5:00 at Half Marathon Pace ({half})\n2:00 at 10K Pace ({tenK})\n1:00 at 5K Pace ({fiveK})\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 30:00'}], recovery:[20,25,{mi:2,label:'2 Mile'}]},
];

// The 5K plan, 8 weeks. Race week recovery is 5K / 25:00 / 1K: the 1K is the shakeout (F5).
const NRC_5K_TABLE: NrcWeek[] = [
  {long:{val:2,unit:'mi',label:'2 Mile Run'}, speed:[{type:'Fartlek', detail:'21:00 fartlek — 0:30 then 1:00 hard, easy twice as long\n10:00 easy warm up\n4 × 0:30 hard, 1:00 easy after each\n5 × 1:00 hard, 2:00 easy after each\nGo by feel. Strong, never a sprint. Run the last surge as hard as the first.\n5:00 easy cool down\nWhole run about 36:00'}, {type:'Intervals', detail:'Mixed-pace ladder down to Fast — 10:00 of work, 10 efforts\n10:00 easy warm up\n1:00 at 5K Pace ({fiveK})\n2:00 at 10K Pace ({tenK})\n1:00 at 5K Pace ({fiveK})\n2 × 0:45 at Mile Pace ({mile})\n2:00 at 10K Pace ({tenK})\n1:00 at 5K Pace ({fiveK})\n0:45 at Mile Pace ({mile})\n0:30 at Fast Pace, just quicker than Mile Pace\n0:15 at Fast Pace\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 34:00'}], recovery:[15,15]},
  {long:{val:2.5,unit:'mi',label:'2.5 Mile Run'}, speed:[{type:'Intervals', detail:'8 × 1:00 at 5K Pace — 8:00 of work\n10:00 easy warm up\n8 × 1:00 at 5K Pace ({fiveK})\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 30:00'}, {type:'Intervals', detail:'Mile bursts between 5K and 10K reps — 6:00 of work, 7 efforts\n10:00 easy warm up\n0:30 at Mile Pace ({mile})\n1:00 at 5K Pace ({fiveK})\n0:30 at Mile Pace ({mile})\n2:00 at 10K Pace ({tenK})\n0:30 at Mile Pace ({mile})\n1:00 at 5K Pace ({fiveK})\n0:30 at Mile Pace ({mile})\n0:45 easy recovery between every effort\n5:00 easy cool down\nWhole run about 26:00'}], recovery:[15,20]},
  {long:{val:3,unit:'mi',label:'3 Mile Run'}, speed:[{type:'Intervals', detail:'3 rounds of 5K, Mile and two Fast bursts — 10:30 of work\n10:00 easy warm up\n3 rounds of:\n  2:00 at 5K Pace ({fiveK}) — 1:00 recovery\n  1:00 at Mile Pace ({mile}) — 0:30 recovery\n  2 × 0:15 at Fast Pace, just quicker than Mile Pace — 0:30 recovery after the first\n2:00 easy recovery between rounds\n5:00 easy cool down\nWhole run about 36:00'}, {type:'Fartlek', detail:'Fartlek, recovery equals the effort — 9:15 of work, 14 efforts\n10:00 easy warm up\nContinuous fartlek run — every hard interval is followed by easy running of the SAME length:\n2 × 1:30 at 10K Pace ({tenK}) — 1:30 easy after each\n3 × 1:00 at 5K Pace ({fiveK}) — 1:00 easy after each\n4 × 0:30 at Mile Pace ({mile}) — 0:30 easy after each\n5 × 0:15 at Fast Pace, just quicker than Mile Pace — 0:15 easy after each\n5:00 easy cool down\nWhole run about 34:00'}], recovery:[20,20]},
  {long:{val:3,unit:'mi',label:'3 Mile Run',hold:true}, speed:[{type:'Tempo', detail:'3 × 6:00 at Tempo Pace — 18:00 of work\n10:00 easy warm up\n3 × 6:00 at Tempo Pace ({tempo})\n1:30 easy between efforts\n5:00 easy cool down\nWhole run about 36:00'}, {type:'Intervals', detail:'5K bursts around a 3:00 10K rep — 8:00 of work, 11 efforts\n10:00 easy warm up\n0:30 at Mile Pace ({mile})\n4 × 0:30 at 5K Pace ({fiveK})\n3:00 at 10K Pace ({tenK})\n4 × 0:30 at 5K Pace ({fiveK})\n0:30 at Mile Pace ({mile})\n0:30 easy recovery between every effort\n5:00 easy cool down\nWhole run about 28:00'}], recovery:[20,25]},
  {long:{val:3.5,unit:'mi',label:'3.5 Mile Run'}, speed:[{type:'Intervals', detail:'5 × 4:00 at 5K Pace — 20:00 of work\n10:00 easy warm up\n5 × 4:00 at 5K Pace ({fiveK})\n2:00 recovery after the 1st and 3rd efforts\n2:30 recovery after the 2nd and 4th efforts\n5:00 easy cool down\nWhole run about 44:00'}, {type:'Hills', detail:'Hill workout — 5 rounds of 10K effort into Fast effort\n10:00 easy warm up\n5 rounds of:\n  0:45 uphill at 10K Effort — 1:15 recovery\n  0:15 uphill at Fast Effort, strong but not a sprint — 0:45 recovery\n5:00 easy cool down\nWhole run about 29:00\nNo long hill? Pick one. Same efforts, same rests.\nTreadmill: set it to 5%. Slow the belt until the effort matches. Run the 0:15 at Mile Effort, and count it once the belt is up to speed.\nShort hill: run up it, then keep going on the flat until the time is up.\nFlat ground: same times at 10K and Fast Pace.'}], recovery:[25,25]},
  {long:{val:4,unit:'mi',label:'4 Mile Run',peak:true}, speed:[{type:'Tempo', detail:'25:00 tempo at {tempo}\n10:00 easy warm up\n25:00 at Tempo Pace ({tempo})\n5:00 easy cool down\nWhole run about 40:00'}, {type:'Intervals', detail:'Mile reps growing 0:30 → 1:30, each chased by 0:15 at Fast — 6:15 of work\n10:00 easy warm up\n0:30 at Mile Pace ({mile}) → 0:15 at Fast Pace, just quicker than Mile Pace — 0:30 recovery\n0:45 at Mile Pace ({mile}) → 0:15 at Fast Pace — 0:45 recovery\n1:00 at Mile Pace ({mile}) → 0:15 at Fast Pace — 1:00 recovery\n1:15 at Mile Pace ({mile}) → 0:15 at Fast Pace — 1:15 recovery\n1:30 at Mile Pace ({mile}) → 0:15 at Fast Pace\nRecovery grows 0:15 after every pair\n5:00 easy cool down\nWhole run about 25:00'}], recovery:[25,30]},
  {long:{val:3.1,unit:'mi',label:'5K Run',taper:true}, speed:[{type:'Intervals', detail:'10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts\n10:00 easy warm up\n3:00 at 10K Pace ({tenK}) — 1:30 recovery\n1:00 at Mile Pace ({mile})\n2:00 at 5K Pace ({fiveK})\n1:00 at Mile Pace ({mile})\n2:00 at 5K Pace ({fiveK})\n1:00 at Mile Pace ({mile})\n5:00 at 10K Pace ({tenK})\n0:30 at Fast Pace, just quicker than Mile Pace\n1:00 easy recovery between every other effort\n5:00 easy cool down\nWhole run about 38:00'}], recovery:[25,25,20]},
  {long:{val:3.1,unit:'mi',label:'THE RACE',race:true}, speed:[{type:'Tempo', detail:'15:00 progression tempo — Recovery Pace down to Fast\n10:00 easy warm up\nRun the next 15:00 as one continuous progression:\n5:00 at Recovery Pace ({recovery})\n4:00 at 10K Pace ({tenK})\n3:00 at 5K Pace ({fiveK})\n2:00 at Mile Pace ({mile})\n1:00 at Fast Pace, just quicker than Mile Pace\n5:00 easy cool down\nWhole run about 30:00'}], recovery:[{mi:3.1,label:'5K'},25,{mi:0.62,label:'1K'}]},
];

// The 10K plan, 8 weeks.
const NRC_10K_TABLE: NrcWeek[] = [
  {long:{val:3.1,unit:'mi',label:'5K Run'}, speed:[{type:'Intervals', detail:'8 × 1:00 at 5K Pace — 8:00 of work\n10:00 easy warm up\n8 × 1:00 at 5K Pace ({fiveK})\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 30:00'}, {type:'Intervals', detail:'Mixed-pace ladder down to Fast — 10:00 of work, 10 efforts\n10:00 easy warm up\n1:00 at 5K Pace ({fiveK})\n2:00 at 10K Pace ({tenK})\n1:00 at 5K Pace ({fiveK})\n2 × 0:45 at Mile Pace ({mile})\n2:00 at 10K Pace ({tenK})\n1:00 at 5K Pace ({fiveK})\n0:45 at Mile Pace ({mile})\n0:30 at Fast Pace, just quicker than Mile Pace\n0:15 at Fast Pace\n1:00 easy recovery between every effort\n5:00 easy cool down\nWhole run about 34:00'}], recovery:[20,25]},
  {long:{val:3.7,unit:'mi',label:'6K Run'}, speed:[{type:'Tempo', detail:'3 × 6:00 at Tempo Pace — 18:00 of work\n10:00 easy warm up\n3 × 6:00 at Tempo Pace ({tempo})\n1:30 easy between efforts\n5:00 easy cool down\nWhole run about 36:00'}, {type:'Intervals', detail:'Mile to 10K, then 7:00 easy — 9:00 of work\n10:00 easy warm up\n1:00 at Mile Pace ({mile}) — 0:30 recovery\n3:00 at 5K Pace ({fiveK}) — 1:30 recovery\n5:00 at 10K Pace ({tenK}) — 2:30 recovery\n7:00 at Recovery Pace ({recovery})\n5:00 easy cool down\nWhole run about 36:00'}], recovery:[25,25]},
  {long:{val:4.5,unit:'mi',label:'4.5 Mile Run'}, speed:[{type:'Intervals', detail:'Descending ladder 10K → 5K → Mile → Fast — 15:30 of work, 7 efforts\n10:00 easy warm up\n2 × 3:30 at 10K Pace ({tenK}) — 1:00 recovery after each\n2 × 2:30 at 5K Pace ({fiveK}) — 1:30 recovery after each\n2 × 1:30 at Mile Pace ({mile}) — 2:00 recovery after each\n0:30 at Fast Pace, just quicker than Mile Pace\n5:00 easy cool down\nWhole run about 40:00'}, {type:'Fartlek', detail:'Fartlek, recovery equals the effort — 9:15 of work, 14 efforts\n10:00 easy warm up\nContinuous fartlek run — every hard interval is followed by easy running of the SAME length:\n2 × 1:30 at 10K Pace ({tenK}) — 1:30 easy after each\n3 × 1:00 at 5K Pace ({fiveK}) — 1:00 easy after each\n4 × 0:30 at Mile Pace ({mile}) — 0:30 easy after each\n5 × 0:15 at Fast Pace, just quicker than Mile Pace — 0:15 easy after each\n5:00 easy cool down\nWhole run about 34:00'}], recovery:[30,30]},
  {long:{val:5.5,unit:'mi',label:'5.5 Mile Run'}, speed:[{type:'Tempo', detail:'25:00 tempo at {tempo}\n10:00 easy warm up\n25:00 at Tempo Pace ({tempo})\n5:00 easy cool down\nWhole run about 40:00'}, {type:'Intervals', detail:'10:00 tempo between 3:00 and 1:30 reps at 5K Pace — 22:00 of work\n10:00 easy warm up\n2 × 3:00 at 5K Pace ({fiveK}) — 1:30 recovery after each\n10:00 at Tempo Pace ({tempo}) — 2:00 recovery\n4 × 1:30 at 5K Pace ({fiveK}) — 0:45 recovery after each\n5:00 easy cool down\nWhole run about 44:00'}], recovery:[30,35]},
  {long:{val:6.2,unit:'mi',label:'10K Run'}, speed:[{type:'Intervals', detail:'10 × 2:00 at 5K Pace — 20:00 of work\n10:00 easy warm up\n10 × 2:00 at 5K Pace ({fiveK})\n1:00 easy recovery between efforts — 2:00 after #4 and #8\n5:00 easy cool down\nWhole run about 46:00'}, {type:'Intervals', detail:'3 rounds of 5K, Mile and two Fast bursts — 10:30 of work\n10:00 easy warm up\n3 rounds of:\n  2:00 at 5K Pace ({fiveK}) — 1:00 recovery\n  1:00 at Mile Pace ({mile}) — 0:30 recovery\n  2 × 0:15 at Fast Pace, just quicker than Mile Pace — 0:30 recovery after the first\n2:00 easy recovery between rounds\n5:00 easy cool down\nWhole run about 36:00'}], recovery:[35,35]},
  {long:{val:7,unit:'mi',label:'7 Mile Run',peak:true}, speed:[{type:'Intervals', detail:'5 × 5:00 at 10K Pace — 25:00 of work\n10:00 easy warm up\n5 × 5:00 at 10K Pace ({tenK})\n2:00 easy recovery between efforts\n5:00 easy cool down\nWhole run about 48:00'}, {type:'Hills', detail:'Hill workout — 3 rounds of 10K, 5K and Mile efforts\n10:00 easy warm up\n3 rounds of:\n  1:00 uphill at 10K Effort — 2:00 recovery\n  0:45 uphill at 5K Effort — 1:30 recovery\n  0:30 uphill at Mile Effort — 1:00 recovery\n5:00 easy cool down\nWhole run about 34:00\nNo long hill? Pick one. Same efforts, same rests.\nTreadmill: set it to 5%. Slow the belt until the effort matches.\nShort hill: run up it, then keep going on the flat until the time is up.\nFlat ground: same times at 10K, 5K and Mile Pace.'}], recovery:[35,40]},
  {long:{val:6.2,unit:'mi',label:'10K Run',taper:true}, speed:[{type:'Intervals', detail:'10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts\n10:00 easy warm up\n3:00 at 10K Pace ({tenK}) — 1:30 recovery\n1:00 at Mile Pace ({mile})\n2:00 at 5K Pace ({fiveK})\n1:00 at Mile Pace ({mile})\n2:00 at 5K Pace ({fiveK})\n1:00 at Mile Pace ({mile})\n5:00 at 10K Pace ({tenK})\n0:30 at Fast Pace, just quicker than Mile Pace\n1:00 easy recovery between every other effort\n5:00 easy cool down\nWhole run about 38:00'}], recovery:[30,30,20]},
  {long:{val:6.2,unit:'mi',label:'THE RACE',race:true}, speed:[{type:'Tempo', detail:'15:00 progression tempo — Recovery Pace down to Fast\n10:00 easy warm up\nRun the next 15:00 as one continuous progression:\n5:00 at Recovery Pace ({recovery})\n4:00 at 10K Pace ({tenK})\n3:00 at 5K Pace ({fiveK})\n2:00 at Mile Pace ({mile})\n1:00 at Fast Pace, just quicker than Mile Pace\n5:00 easy cool down\nWhole run about 30:00'}], recovery:[{mi:3.1,label:'5K'},25,{mi:1,label:'1 Mile'}]},
];


const NRC_TABLES: Record<string, NrcWeek[]> = {run_5k:NRC_5K_TABLE, run_10k:NRC_10K_TABLE, run_half:NRC_HALF_TABLE, run_marathon:NRC_MARATHON_TABLE};
/** The week a race plan's table holds its longest run in, 0 for any other goal (the phase pill, D374). */
function racePlanPeak(goalId: string | null | undefined): number{
  return (NRC_TABLES[goalId || ''] || []).findIndex(w => w.long.peak) + 1;
}
/** The chart row a race plan's paces come from: the mile best when typed, else the experience's own. */
function nrcChartRow(experience: Experience | null | undefined, mileBestSecs: number | null | undefined): ReturnType<typeof paceChartLookup> {
  const expCurrentPace = {beginner:690, intermediate:570, advanced:450}[experience||'intermediate'] || 570;
  return paceChartLookup('mile', mileBestSecs ? mileBestSecs : expCurrentPace);
}
/** D357 A3: the marathon's long run stops at 3:30 at the athlete's easy pace, never under 16 miles, on the half mile.
 *  P-SLOWMILE: past a 12:00 mile every plan's stops at 3:52, what those 16 miles take at 12:00. */
function nrcLongMiles(goalId: string, L: NrcWeek['long'], row: ReturnType<typeof nrcChartRow>): number {
  if(L.unit !== 'mi') return L.val;
  const most: (secs: number) => number = secs => Math.floor(secs / row.recovery * 2) / 2;
  return easyByFeel(row) ? Math.min(L.val, most(13920)) : goalId === 'run_marathon' ? Math.min(L.val, Math.max(16, most(12600))) : L.val;
}
/** The plan's own long runs in miles at the athlete's pace, week by week, the race left out. */
function nrcPlanLongs(goalId: string, experience: Experience | null | undefined, mileBestSecs: number | null | undefined): number[] {
  const row = nrcChartRow(experience, mileBestSecs);
  return NRC_TABLES[goalId].slice(0, -1).map(w => w.long.unit === 'min' ? w.long.val * 60 / row.recovery : nrcLongMiles(goalId, w.long, row));
}

// ── THE ENTRY GATE (D357 A6) ─────────────────────────────────────────────────
// A race plan opens on the calendar's week, whatever the athlete has run. The gate holds the long run to what they have:
// never more than one step past the longest so far (or the share the plan itself rises that week, when that is more),
// never more than double, never longer than the plan's own, never under a mile, rounded down to the half mile. The step
// is each plan's own middle rise. Null when the plan stands as it is: no answer, or no week that has to be held.
// Pure: it reads cfg._runOpen, written when the program is made (state-run-open.ts), and nothing from today.
const RUN_GATE_STEP: Record<string, number> = {run_5k:0.5, run_10k:1, run_half:1, run_marathon:1.5};
/** Hard minutes of each week's main speed day, counted off the tables: a start is eased only onto a lighter day. */
const NRC_HARD_MIN: Record<string, number[]> = {
  run_5k: [7, 8, 10.5, 18, 20, 25, 15.5, 10],
  run_10k: [8, 18, 15.5, 25, 20, 25, 15.5, 10],
  run_half: [7, 18, 15, 25, 23, 6.75, 22, 20, 30, 22, 25, 14, 18, 11],
  run_marathon: [7, 8, 18, 5, 22, 15, 20, 22, 25, 25, 23, 6.75, 14, 14, 8, 20, 9, 10],
};
//
// ── MORE MILES (D357 A7) ─────────────────────────────────────────────────────
// The other way round: an athlete who already runs more than the plan asks, and typed their miles a week (open.weekly),
// is not taken down to it. The order is the long run, the gate, the easy runs. An early long run starts at three quarters
// of their longest, never past their week, never past the plan's own longest (5K and 10K: 75 minutes when that is more),
// under 75 minutes beside a lifting goal (D18's line). Then the easy runs grow five minutes at a time, the shortest
// first, until the week is what they run; none past an hour or that week's long run. Easy weeks and the taper keep their
// long run, and their week falls by the share the plan's own does. Speed days and race week do not move.
// Beside the lifting (calls 11 to 13): an easy run on the leg day grows to 45 minutes at most, one the day before the
// long run keeps the plan's own length, and with no lifting goal an early long run stops under 75 minutes when that
// costs a mile or less. A day whose own run is longer than its limit keeps it: a limit never shortens the plan.
const EASY_LEG_DAY = 45;
/** A run is miles at the easy pace: the whole speed day too, off the length its text ends on. */
const wholeRunMin = (s: NrcWeek['speed'][number]): number => +(/Whole run about (\d+):00/.exec(s.detail)?.[1] || 0);
/** A speed day with its easy parts walked (D357 A9): the plan's own lines, the same efforts and the same minutes. The watch
 *  reads these words (core/src/watch/run-steps.ts). */
const walkedParts = (detail: string): string => detail.replace(/easy warm up/, 'walk to warm up').replace(/easy cool down/, 'walk to cool down')
  .replace(/easy twice as long/, 'walk twice as long').replace(/easy after each/g, 'walk after each');
/** A week's recovery runs on `slots` days (D4b/D4c, F5): the longest ones, race week the last ones, in the plan's order. */
function nrcEasyRuns(wk: NrcWeek, slots: number, recovery: number): { r: NrcWeek['recovery'][number]; min: number }[] {
  const all = (wk.recovery || []).map((r, i) => ({r, i, min: (r && typeof r === 'object') ? (+r.mi || 0) * recovery / 60 : (+r || 0)}));
  const n = slots ? Math.min(slots, all.length) : all.length;
  return (wk.long && wk.long.race) ? all.slice(Math.max(0, all.length - n))
    : all.slice().sort((a,b) => b.min - a.min).slice(0, n).sort((a,b) => a.i - b.i);
}
function runGate(goalId: string | null | undefined, open: RunOpen | null | undefined, experience: Experience | null | undefined, mileBestSecs: number | null | undefined, layout?: RunLayout | null): RunGate | null {
  const table = NRC_TABLES[goalId || ''];
  if(!table || !open || !(open.week >= 1)) return null;
  const answered = typeof open.mi === 'number' && open.mi >= 0, from = answered ? open.mi! : 0, early = Math.max(from, open.early || 0);
  const weekly = layout && open.weekly! > 0 ? open.weekly! : 0, back = layout && open.back! > 0 ? open.back! : 0;
  if(!answered && !weekly) return null;
  const rec = nrcChartRow(experience, mileBestSecs).recovery, last = table.length - 1;   // the race is never held
  const plan = nrcPlanLongs(goalId!, experience, mileBestSecs);
  const half: (x: number) => number = x => Math.floor(x * 2 + 1e-9) / 2;
  const planLongest = Math.max(...plan), soft: (i: number) => boolean = i => { const L = table[i].long; return !!(L.cutback || L.taper || L.rehearsal); };
  // A week's days but its long run, in minutes: the speed days and one entry an easy run. `one`: a single speed day (D4a, A6, A9).
  const rest: (i: number, one: boolean, speedWeek?: number) => { speed: number; easy: number[]; days: EasyDay[] } = (i, one, speedWeek) => {
    const wk = table[i], single = (wk.speed.length === 1 || one) && layout!.speed2, slots = layout!.easySlots + (single ? 1 : 0), kept = nrcEasyRuns(wk, slots, rec);
    return {speed: (layout!.speed1 ? wholeRunMin(speedWeek ? table[speedWeek-1].speed[0] : wk.speed[0]) : 0) + (layout!.speed2 && !single ? wholeRunMin(wk.speed[1]) : 0),
      easy: Array.from({length: kept.length ? slots : 0}, (_, s) => kept[s % kept.length].min),
      days: (single ? layout!.tight?.all : layout!.tight?.own) || []};
  };
  const sum: (a: number[]) => number = a => a.reduce((x, y) => x + y, 0);
  const planRest = plan.map((_, i) => { if(!weekly) return 0; const r = rest(i, false); return (r.speed + sum(r.easy)) * 60 / rec; });
  // A7 calls 4 and 5: the early long run from three quarters of their longest. A8: of the longest run of their last four
  // weeks when a race moved or a goal was switched with training done, whatever they typed, under the same tops.
  const line = half(74.9 * 60 / rec), ceiling = !weekly && !back ? 0 : layout!.lifting ? line : last === 7 ? Math.max(planLongest, line) : planLongest;
  const want = plan.map((mi, i) => {
    const typed = weekly && !soft(i) ? Math.min(half(early * 0.75), ceiling, half(weekly - planRest[i])) : 0;
    const up = Math.max(typed, back && !soft(i) ? Math.min(half(back * 0.75), ceiling) : 0);
    const to = (weekly || back) && !layout!.lifting && up > line && up - line <= 1.01 ? line : up;   // call 13
    return to > mi + 0.01 ? to : mi;
  });
  const run: number[] = []; let far = from, any = false;
  for(let i = open.week - 1; i < last; i++){
    const rise = Math.max(1, plan[i] / Math.max(...plan.slice(0, Math.max(1, i))));
    const top = answered ? Math.max(1, Math.min(far * 2, Math.max(far + RUN_GATE_STEP[goalId!], far * rise))) : Infinity;
    const mi = want[i] <= top + 0.01 ? want[i] : Math.max(1, half(top));
    if(mi !== plan[i]) any = true;
    far = Math.max(far, mi); run.push(mi);
  }
  const weeks: Record<number, GatedWeek> = {};
  if(any) run.forEach((mi, k) => {
    const w = open.week + k, L = table[w-1].long, held = mi < plan[w-1], before = k ? run[k-1] : from;
    // A hold rests on the jump before it: five weeks the same length hold nothing (A7 call 8).
    const jumped = !(weekly || back) || before > (k > 1 ? run[k-2] : from) + 0.01;
    weeks[w] = {mi, held, raised: mi > plan[w-1],
      cutback: !!L.cutback && mi < before - 0.01, hold: !!L.hold && jumped && Math.abs(mi - before) < 0.01,
      peak: !!L.peak && run.every((x, j) => j === k || x < mi - 0.01), taper: !!L.taper && mi < Math.max(from, ...run.slice(0, k)) - 0.01};
  });
  // A6 and A9: the first speed day of a start is the plan's own first, and the second its second while the long run is held,
  // when that holds less hard work and before the taper. A new 5K runner it is over a tenth longer than anything they have
  // run for walks its easy parts.
  const speed: Record<number, EasedSpeed> = {}, hard = NRC_HARD_MIN[goalId!];
  if(typeof open.ease === 'number') [0, 1].forEach(n => {
    const w = open.ease! + n, k = w - open.week;
    if(k < 0 || k >= run.length || table[w-1].long.taper || table[w-1].long.rehearsal || (n && run[k] >= plan[w-1])) return;
    const walk = goalId === 'run_5k' && !n && wholeRunMin(table[0].speed[0]) > 1.1 * Math.max(from, ...run.slice(0, k)) * rec / 60;
    if(hard[n] < hard[w-1] || (walk && w === 1)) speed[w] = {from: n + 1, walk};
  });
  // A7 calls 2, 3 and 6: the easy runs fill what is left of their week.
  const easy: Record<number, number[]> = {};
  let most = 0, mostNew = 0;
  if(weekly) run.forEach((mi, k) => {
    const i = open.week - 1 + k, g = weeks[i+1], sp = speed[i+1], days = rest(i, !!sp || (!!g && g.held), sp && sp.from), mins = days.easy.slice(), long = mi * rec / 60;
    const today = plan[i] + planRest[i]; most = Math.max(most, today);
    const cap = Math.min(60, Math.max(long, ...mins));
    const room = mins.map((m, s) => days.days[s] === 'eve' ? m : days.days[s] === 'legs' ? Math.min(cap, Math.max(EASY_LEG_DAY, m)) : cap);
    let left = (soft(i) ? Math.min(weekly, mostNew) * today / most : weekly) * rec / 60 - long - days.speed - sum(mins);
    for(; left >= 5; left -= 5){
      let s = -1; mins.forEach((m, j) => { if(m + 5 <= room[j] + 0.01 && (s < 0 || m < mins[s])) s = j; });
      if(s < 0) break;
      mins[s] += 5;
    }
    if(mins.some((m, j) => m !== days.easy[j])) easy[i+1] = mins;
    mostNew = Math.max(mostNew, mi + (days.speed + sum(mins)) * 60 / rec);
  });
  if(!any && !Object.keys(speed).length && !Object.keys(easy).length) return null;
  return {weeks, speed, easy, longest: Math.max(...run), planLongest};
}

/**
 * A race plan's long run through an injury and back (P-HURTRUNS, docs/decisions/injury-overlays.md): the first one after it
 * is three quarters of the longest before it (A7's own start), never past the plan's, and each later one rises by the entry
 * gate's step until it meets the plan. It waits there while running is off, and climbs from what was printed once a cut
 * (the ankle and calf plans' 60%, injurySweepCardio) ends. A held week is a gated week: its own miles, one speed day.
 * P-PAINFREE: after a long run answered pain free the step is up to a quarter of the longest since the injury, where that
 * is more; after one answered sore the next is no longer than it was, as it was printed.
 */
const HURT_START = 0.75, HURT_CUT = 0.6, HURT_FREE = 1.25;
function hurtGate(goalId: string, gate: RunGate | null, open: RunOpen | null | undefined, hurts: HurtRun[] | null | undefined, longDay: number, experience: Experience | null | undefined, mileBestSecs: number | null | undefined): RunGate | null {
  const table = NRC_TABLES[goalId];
  if(!table || !hurts || !hurts.length || longDay < 0) return gate;
  const rec = nrcChartRow(experience, mileBestSecs).recovery, last = table.length - 1;   // the race is never held
  const half: (x: number) => number = x => Math.floor(x * 2 + 1e-9) / 2;
  const plan = nrcPlanLongs(goalId, experience, mileBestSecs);
  const want = plan.map((mi, i) => gate?.weeks[i+1]?.mi ?? mi), run = want.slice(), from = open ? open.week - 1 : 0;
  const list = hurts.slice().sort((a, b) => a.at - b.at), moved: number[] = [];
  const said: (days: number[] | undefined, i: number) => boolean = (days, i) => !!days && days.some(n => Math.floor(n / 7) === i);
  let cur: HurtRun | null = null, next = 0, start = 0, far = 0, printed = 0, wasCut = false, ran = 0;
  for(let i = 0; i < last; i++){
    const n = i * 7 + longDay;
    let began = false;
    while(next < list.length && list[next].at <= n){ cur = list[next++]; began = true; }
    if(!cur) continue;
    if(began){
      const before = Math.max(0, open?.mi || 0, ...run.slice(from, i)) || run[i];
      start = Math.max(1, half(before * HURT_START)); far = printed = ran = 0; wasCut = false;
    }
    const off = cur.run === undefined || n < cur.run, cut = cur.full === undefined || n < cur.full;
    if(wasCut && !cut && printed) far = printed;
    let mi = Math.min(want[i], start);
    if(far && !off){
      const top = Math.min(far * 2, Math.max(far + RUN_GATE_STEP[goalId], far * want[i] / Math.max(...want.slice(0, Math.max(1, i))), said(cur.free, i - 1) ? far * HURT_FREE : 0));
      mi = want[i] <= top + 0.01 ? want[i] : Math.max(1, half(top));
    }
    if(ran && !off && said(cur.sore, i - 1)) mi = Math.min(mi, wasCut && !cut ? Math.max(1, half(ran * HURT_CUT)) : ran);
    if(!off){ far = Math.max(far, mi); printed = Math.max(printed, cut ? mi * HURT_CUT : mi); wasCut = cut; ran = mi; }
    if(mi < want[i] - 0.01){ run[i] = mi; moved.push(i); }
  }
  if(!moved.length) return gate;
  const weeks: Record<number, GatedWeek> = {...gate?.weeks};
  moved.forEach(i => { const L = table[i].long, before = i > from ? run[i-1] : Infinity;
    weeks[i+1] = {mi: run[i], held: run[i] < plan[i] - 0.01, raised: run[i] > plan[i] + 0.01, cutback: !!L.cutback && run[i] < before - 0.01, hold: false,
      peak: !!L.peak && run.every((x, j) => j === i || x < run[i] - 0.01), taper: !!L.taper && run[i] < Math.max(0, ...run.slice(from, i)) - 0.01};
  });
  return {weeks, speed: gate?.speed || {}, easy: gate?.easy || {}, longest: Math.max(...run.slice(from)), planLongest: Math.max(...plan)};
}

function buildNRCSession(goalId: string, week: number, totalWeeks: number, sessionType: string, experience: Experience | null | undefined, mileBestSecs: number | null | undefined, recIdx?: number | null, recSlots?: number | null, hasSpeed2?: boolean, recIdxAll?: number | null, eventOn?: boolean | null, gate?: RunGate | null, eased?: boolean): CardioSession {
  // V186: four tables, one engine. The 5K/10K plans share the half's 2-speed layout.
  const table = NRC_TABLES[goalId] || NRC_HALF_TABLE;
  const _raceName = {run_5k:'5K', run_10k:'10K', run_half:'Half Marathon', run_marathon:'Marathon'}[goalId] || 'Half Marathon';
  const _raceKey  = {run_5k:'fiveK', run_10k:'tenK', run_half:'half', run_marathon:'marathon'}[goalId] as PaceCol || 'half';
  const _eventOn  = eventOn !== false;   // V186 (§4): false → 5K/10K race day is a time trial
  const wIdx = Math.min(Math.max(week - 1, 0), table.length - 1);
  const wk = table[wIdx];
  const _g = (gate && gate.weeks[week]) || null;   // D357 A6: this week on the entry gate, null when the plan stands
  const _e = (gate && gate.speed[week]) || null;   // D357 A6, A9: this week's speed day eased, null when it is the plan's own

  // Pace chart anchor — mile best if provided, else experience default
  const chartRow = nrcChartRow(experience, mileBestSecs);
  const fmt: (s: number) => string = s => _clkMS(s) + '/mi';   // D126 (V204): seconds limb owned by _clkMS. Suffix stays here.
  // V171 (D1): {mile} is Nike's first chart column — the row anchor itself. Every "Mile
  // Pace" in both tables printed with no number before this because the key did not exist.
  const paces: Record<string, string> = { mile:fmt(chartRow.mile), fiveK:fmt(chartRow.fiveK), tenK:fmt(chartRow.tenK), tempo:fmt(chartRow.tempo),
                  half:fmt(chartRow.half), marathon:fmt(chartRow.marathon), recovery:fmt(chartRow.recovery) };
  const fillPaces: (str: string) => string = str => str.replace(/\{(\w+)\}/g, (m,k) => paces[k] || m);
  const racePace = paces[_raceKey];   // V186: the race's own chart column (5K / 10K / half / marathon)

  // V171 (D4a, race week): a week with ONE Nike speed session on a two-speed layout must
  // not run it twice. The second speed slot becomes that week's extra recovery run —
  // Nike's half race week is 15:00 / speed / 25:00 / 2 mi / race, and this is what
  // makes ours match it. Every recovery-type day in such a week counts the extra slot
  // so the keep-longest rule below sees the same N from every caller.
  // D357 A6: a held long run takes the same path, so an advanced athlete runs one speed day until it meets the plan. A9: so
  // does a week whose speed day is eased.
  // P-HURTRUNS: `eased`, the second week back from an injury, is one speed day too, the plan's own first, where that one
  // holds less hard work than this week's.
  const _hard = NRC_HARD_MIN[goalId], _first = !!eased && !!_hard && _hard[0] < _hard[wIdx];
  const _single = (wk.speed.length === 1 || !!(_g && _g.held) || !!_e || _first) && !!hasSpeed2;
  let _type = sessionType;
  let _recIdx = (typeof recIdx === 'number') ? recIdx : 0;
  const _baseSlots = (typeof recSlots === 'number' && recSlots > 0) ? recSlots : 0;
  const _slots = _baseSlots ? _baseSlots + (_single ? 1 : 0) : 0;
  // V186 (F4): on a single-speed week the converted speed2 slot and the real recovery
  // slots index Nike's list in CALENDAR order (recIdxAll = ordinal among recovery + speed2
  // days), not by slot kind — the old `_recIdx = _baseSlots` put the LAST entry on the
  // speed2 day wherever it sat, so a 6-day half ran the 2-mile shakeout on Wednesday and
  // the 25:00 on Friday. Falls back to the old rule when the caller sends no ordinal.
  if(_single){ _recIdx = (typeof recIdxAll === 'number') ? recIdxAll : (_type === 'nrc_speed2' ? _baseSlots : _recIdx); }
  // A9: the week whose lifting the whole program's days are placed by keeps the plan's own shape.
  const _forSpeed = _type === 'nrc_speed2' && week === 1 && !!_e && wk.speed.length > 1 && !(_g && _g.held) && !_first;
  if(_type === 'nrc_speed2' && _single){ _type = 'nrc_recovery'; }

  let subtype = '', detail = '', note = '';
  let _dose: CardioDose | null = null;   // V148: structured dose (see buildRunSession)

  if(_type === 'nrc_long') {
    // D357 A6, A7: a held or raised run prints its own miles, and a label only when it is true of the runs around it.
    const _own = !!_g && (_g.held || _g.raised);
    // P-SLOWMILE: where 3:52 levels the plan's own runs, a cutback or a taper is named only on a run that is shorter.
    const _plan = !_g && easyByFeel(chartRow) ? nrcPlanLongs(goalId, experience, mileBestSecs) : null, _far = _plan ? Math.max(0, ..._plan.slice(0, wIdx)) : 0;
    const L: NrcWeek['long'] = !_g ? (_plan && !wk.long.race ? {...wk.long, cutback:!!wk.long.cutback && _plan[wIdx] < _plan[wIdx-1] - 0.01, taper:!!wk.long.taper && _plan[wIdx] < _far - 0.01} : wk.long) : {...wk.long, cutback:_g.cutback, hold:_g.hold, peak:_g.peak, taper:_g.taper,
      ...(_own ? {val:_g.mi, unit:'mi' as const, label:wk.long.rehearsal ? `${_g.mi} Mile Dress Rehearsal` : `${_g.mi} Mile Run`,
        block:wk.long.block && Math.min(wk.long.block.mi, Math.floor(_g.mi)/2) > 0 ? {...wk.long.block, mi:Math.min(wk.long.block.mi, Math.floor(_g.mi)/2)} : undefined} : {})};
    // V186 (§4): with no race date, the 5K/10K plans run all 8 weeks and race day is a
    // TIME TRIAL — a race-less athlete finishes with a number (the evidence D11 wants).
    // Half/marathon never reach this branch without a date (they truncate at peak).
    const _tt = L.race && !_eventOn;
    const phaseTag = L.race ? (_tt ? ' — TIME TRIAL' : ' — RACE DAY') : L.rehearsal ? ' — Dress Rehearsal' : L.peak ? ' — Peak' : L.taper ? ' — Taper' : L.cutback ? ' — Cutback' : '';   // V187 (F6)
    subtype = 'Long Run' + phaseTag;
    if(_tt) {
      detail = `${_raceName} time trial. ${L.val} miles at race effort. Target ${racePace}. Warm up 10 minutes easy, then run it like a race: controlled start, even middle, everything you have in the last third.`;
      note = 'TIME TRIAL: No race on the calendar, so this is your race. Log the time. It is the honest measure of the last 8 weeks and the anchor for your next block.';
      _dose = {k:'dist', mi:L.val, tgt:Math.round(chartRow[_raceKey])};
    } else if(L.race) {
      detail = `${L.val} miles. ${_raceName} race day. Target pace ${racePace}. Trust your training, start controlled, finish strong.`;
      note = 'RACE DAY: This is what every week built toward. Hold your goal pace, fuel early and often, and run your own race.';
      _dose = {k:'dist', mi:L.val, tgt:Math.round(chartRow[_raceKey])};
    } else {
      const _mi = _own ? L.val : nrcLongMiles(goalId, L, chartRow), _feel = easyByFeel(chartRow);
      const _label = _mi === L.val ? L.label : L.rehearsal ? `${_mi} Mile Dress Rehearsal` : `${_mi} Mile Run`;
      const distStr = L.unit === 'min' ? `${L.val}-minute run` : `${_mi} mile run`;
      // V171 (D6): Nike's progression run, never built to race pace. P-EASYEFFORT: by effort, its average under the limit.
      detail = `${_label}: ${distStr}, run as a progression. Start easy, finish a touch quicker. A talking effort the whole way. ${_feel ? WALK_WHENEVER : `Average no faster than ${fmt(steadyCapSec(chartRow))}.`}`;
      // Progress modules filter by subtype before reading tgt, so long runs stay out of
      // the recovery-pace and drift charts.
      _dose = L.unit === 'min' ? {k:'time', mins:L.val, ...easyPace(chartRow)} : {k:'dist', mi:_mi, ...easyPace(chartRow)};
      if(L.block) {
        // D357: the last miles at race pace. The log and the recorder judge a long run on its average, so the target and
        // the limit are averages too: the easy miles at their own (the text prints that limit), the last at race pace.
        const _easy = Math.round((_mi - L.block.mi)*10)/10, _nm = L.block.pace === 'half' ? 'Half Marathon Pace' : 'Marathon Pace';
        // D364 A1: a race pace no faster than the easy limit leaves the limit nothing to say.
        const _free = _feel || chartRow[L.block.pace] >= steadyCapSec(chartRow);
        detail = `${_label}: ${_easy} miles easy, then the last ${L.block.mi} at ${_nm} (${paces[L.block.pace]}). Easy means you can talk in full sentences${_free ? `. ${WALK_WHENEVER}` : `, no faster than ${fmt(steadyCapSec(chartRow))}.`} At race pace you can still speak a short sentence. If you cannot, slow down.`;
        const _avg: (easySec: number) => number = easySec => Math.floor((_easy*easySec + L.block!.mi*chartRow[L.block!.pace])/_mi);
        _dose = {k:'dist', mi:_mi, tgt:_avg(chartRow.recovery), ...(_free ? {feel:true as const} : {cap:_avg(steadyCapSec(chartRow))})};
      }
      if(L.rehearsal) {
        // V187 (F6): it rehearses the routine; D357 A2 adds the race's pace over the last miles.
        note = 'DRESS REHEARSAL: Run this at your race start time, in the shoes and kit you will race in, with the breakfast and fueling you plan to use. Hold race pace only for the last miles.' + (L.cutback ? ' Distance steps back on purpose this week.' : '');
      } else if(L.hold) {
        // V171 (D4e): distance held, not cut.
        note = 'HOLD WEEK: Same distance as last week on purpose. Consolidate the last jump before the build resumes. Do not add.';
      } else if(L.cutback) {
        note = 'CUTBACK WEEK: The long run steps back on purpose. These are built in so your body absorbs the prior weeks of load. You come back stronger, not more tired. Do not add distance.';
      } else if(L.peak) {
        note = 'PEAK LONG RUN: Your longest run of the plan. Run it easy and patient. Time on feet is the goal, not speed. Everything after this tapers down.';
      } else if(L.taper) {
        note = 'TAPER: Distance reduced intentionally. Resist adding miles. The work is done. Arrive at the start line fresh.';
      } else {
        note = 'LONG RUN: Easy start, controlled build. This is your most important session of the week. Bring fuel/water for anything over ~75 minutes.';
      }
    }

  } else if(_type === 'nrc_speed1' || _type === 'nrc_speed2') {
    // D357: the row's first session is the week's main one, and a layout with one speed day (D243) prints it. This
    // retires D252's pick of the longer session: minutes cannot tell 3 × 7:00 from 10 × 2:00.
    const sp = _first ? table[0].speed[0] : _e ? table[_e.from - 1].speed[0] : wk.speed[Math.min(_type === 'nrc_speed1' ? 0 : 1, wk.speed.length - 1)];
    subtype = 'Speed Run — ' + sp.type;
    detail = fillPaces((sp.detailIfHalfSlow && chartRow.half >= chartRow.marathon) ? sp.detailIfHalfSlow : sp.detail);   // V176 (D31)
    if(_e && _e.walk) detail = walkedParts(detail);
    // V171 (D1b): Nike's own framing — each pace is the middle of a range — replaces
    // "hit the prescribed paces precisely". Mile Pace is defined here, Fast Pace on the card (D357 A4).
    const noteByType: Record<string, string> = {
      Intervals: 'INTERVALS: Hard efforts, easy running between. Each pace is the middle of a range. Slightly faster or slower is fine, you are not a robot. If a pace won\'t hold, shorten the effort rather than grind. Mile Pace is what you could race for one mile (9/10 effort).',
      Tempo: 'TEMPO: A hard but controlled pace, "comfortably uncomfortable." Builds the lactate threshold that lets you hold race pace longer.',
      Fartlek: 'FARTLEK: Swedish for "speed play." Unstructured surges build speed and strength through natural variation. Let effort, not the watch, guide you.',
      Hills: 'HILLS: Develops speed, strength, and form with minimal pounding. Go by effort, not pace. Uphills feel harder at the same pace. Chin up, slight lean.',
    };
    note = noteByType[sp.type] || 'SPEED RUN: Quality over quantity. Nail the prescribed efforts.';

  } else if(_type === 'nrc_recovery') {
    // V171 (D4b/D4c): entries are Nike's, in Nike's order — minutes, or {mi,label} for the
    // distance-based recovery runs. When the layout has fewer recovery slots than Nike
    // entries (4-day half, 3-/4-day marathon), the LONGEST survive: the 15:00 "weeks to
    // go" jog is what Nike would drop, not the week's easy volume. Distance entries are
    // compared by their minutes at Recovery Pace.
    // V186 (F5): keep-longest is right on a volume week and wrong on race week — there
    // Nike's LAST entry is the shakeout (1 mi / 1K / 2 mi) and keep-longest dropped it,
    // leaving a 25:00 (or a 5K) the day before the race. Race week keeps the LAST N in
    // Nike's order; every other week keeps the longest N, Nike order preserved (nrcEasyRuns).
    const _kept = nrcEasyRuns(wk, _slots, chartRow.recovery), _more = gate && gate.easy[week];   // D357 A7: the week topped up
    const _pick = _more ? _more[_recIdx % _more.length] : _kept.length ? _kept[_recIdx % _kept.length].r : 30;
    subtype = 'Recovery Run';
    // V171 (D6): Nike runs recovery runs as progression runs too. P-EASYEFFORT: by effort under the limit, no target pace;
    // the watch reads these words (core/src/watch/run-steps.ts).
    const _talk = `You can talk in full sentences. Slower is always fine. Start easy, finish a touch quicker. ${easyByFeel(chartRow) ? WALK_WHENEVER : `Do not run faster than ${fmt(steadyCapSec(chartRow))}.`}`;
    if(_pick && typeof _pick === 'object') {
      const _mi = +_pick.mi || 0;
      detail = `${_pick.label} recovery run. ${_mi} mi easy, 4 to 5 out of 10. ${_talk}`;
      _dose = {k:'dist', mi:_mi, ...easyPace(chartRow)};
    } else {
      const recMin = +_pick || 30;
      detail = `${recMin} min recovery run. Easy, 4 to 5 out of 10. ${_talk}`;
      _dose = {k:'time', mins:recMin, ...easyPace(chartRow)};
    }
    note = 'RECOVERY RUN: Just as important as the hard days. This is where your body absorbs the training. Going too fast here steals from your speed and long runs.';
  }

  return {type:'run', subtype, detail, note, week, goalId, isNRC:true, dose:_dose||undefined, ...(_forSpeed ? {forSpeed:true as const} : {})};
}

// NRC session type assignment. Marathon: 1 speed + 3 recovery + 1 long.
// Half: 2 speed + 2 recovery + 1 long. Degrades gracefully on fewer days.
// v0.243.0 (D243, Mario): the second speed slot is an advanced athlete's. On the 5K, 10K and half plans a beginner or
// intermediate gets one speed day at four and five runs and the slot becomes a recovery run, so the week stops
// stacking two quality sessions on a lifting week. No experience reads as intermediate, as buildNRCSession does.
// The marathon rows already carry one.
function getNRCSessionTypes(nRunDays: number, goalId: unknown, experience?: Experience | null): string[] {
  const isMarathon = goalId === 'run_marathon';
  const _twoSpeed = experience === 'advanced';
  if(isMarathon) {
    if(nRunDays >= 5) return ['nrc_recovery','nrc_speed1','nrc_recovery','nrc_recovery','nrc_long'];
    if(nRunDays === 4) return ['nrc_recovery','nrc_speed1','nrc_recovery','nrc_long'];
    if(nRunDays === 3) return ['nrc_speed1','nrc_recovery','nrc_long'];
    if(nRunDays === 2) return ['nrc_recovery','nrc_long'];
    return ['nrc_long'];
  } else {
    if(nRunDays >= 5) return _twoSpeed ? ['nrc_speed1','nrc_recovery','nrc_speed2','nrc_recovery','nrc_long'] : ['nrc_speed1','nrc_recovery','nrc_recovery','nrc_recovery','nrc_long'];
    if(nRunDays === 4) return _twoSpeed ? ['nrc_speed1','nrc_recovery','nrc_speed2','nrc_long'] : ['nrc_speed1','nrc_recovery','nrc_recovery','nrc_long'];
    if(nRunDays === 3) return ['nrc_speed1','nrc_recovery','nrc_long'];
    if(nRunDays === 2) return ['nrc_recovery','nrc_long'];
    return ['nrc_long'];
  }
}

// The schedule builder hands the bike session its ordinal among the week's bike days as a trailing argument, arguments[8].
function buildBikeSession(goalId: string, week: number, dayIdx: number, totalWeeks: number, experience: Experience | null | undefined, assignedType: string | null | undefined, recoveryMode: boolean, taper: TaperStep | null | undefined, bikeOrdinal?: number): CardioSession;
function buildBikeSession(goalId: string, week: number, dayIdx: number, totalWeeks: number, experience: Experience | null | undefined, assignedType: string | null | undefined, recoveryMode: boolean, taper: TaperStep | null | undefined): CardioSession {
  const tw = totalWeeks || 6;
  // ── V140 (Tier-3 Q7 signed): THE FTP CARD DELIVERS FTP WORK ────────────────
  // Before this, a hybrid bike_ftp program under the base-cardio governor emitted
  // recovery spins for the entire block — the athlete bought an FTP goal and never rode
  // a single FTP session. One sweet-spot session per week (the first bike slot);
  // every other slot stays under the governor as an easy spin, which is the point:
  // sweet spot is the highest-return dose that does not compete with lifting.
  // Progression: 2 x 15 climbing to 3 x 20 across the block. Cutback weeks step the
  // minutes back on the same clock every other modality follows. Base cardio never
  // tapers (taperWeeksFor returns 0), so there is no taper interaction to handle.
  // Trailing-argument convention (see _volFreeze / V115): per-sport ordinal when the
  // caller provides it, global dayIdx otherwise — single-sport paths are identical.
  const _bikeOrd = arguments[8] !== undefined ? arguments[8] : dayIdx;
  if(goalId === 'bike_ftp' && _bikeOrd === 0) {
    const _sp = (week-1) / Math.max(tw-1, 1);
    let spReps = _sp < 0.5 ? 2 : 3;
    let spMins = Math.round(15 + _sp * 5);
    if(isCardioCutbackWeek(week, tw)) { spReps = 2; spMins = Math.max(10, Math.round(spMins * 0.7)); }
    return {type:'bike',
      subtype:'Sweet Spot (CHI)' + (isCardioCutbackWeek(week, tw) ? ' — Cutback' : ''),
      detail: spReps + ' x ' + spMins + ' min at sweet spot, 88 to 93 percent of FTP. 5 min easy spin between reps. 10 min easy warmup, 5 min cooldown.',
      note: 'SWEET SPOT: The engine builder. Hard but repeatable, RPE 7 of 10. No FTP number? Ride the hardest pace you could hold for one hour, then back off one notch. Add a rep before you add minutes.',
      week, goalId, dose:{k:'reps_time', reps:spReps, mins:spMins}};
  }
  const sTypes = ['lsd','int','chi','lsd','int','chi','lsd'];
  const rawType = assignedType || sTypes[dayIdx % sTypes.length];
  let sType = (rawType === 'lsd_long' || rawType === 'lsd_easy') ? 'lsd' : rawType;
  // ── V114: THE LONG RIDE IS A REAL SESSION ───────────────────────────────────
  // Before this, 'lsd_long' and 'lsd_easy' both collapsed to 'lsd' on the line above and
  // duration was computed from `week` alone — dayIdx never entered lsdMins. So the two
  // bike days in a week were BYTE-IDENTICAL, and a 12-week bike_50 block finished on two
  // 60-minute Zone 2 spins. Fifty miles is 2.5–3.5 hours in the saddle; nothing in the
  // program ever asked the athlete to sit in it. The run engine already distinguishes long
  // from easy (lsd_long -> `long`), and buildCardioProgression ALREADY flags lsd_long as
  // legLoad:true for bike — the calendar was protecting a long ride that did not exist.
  // This closes that gap; it does not invent a new concept.
  const _isLongRide = (rawType === 'lsd_long') && !recoveryMode;
  // BODY-COMP RECOVERY MODE: cycling becomes easy active-recovery spinning only. Force
  // every session to LSD, cap duration at 30–45 min, low-to-moderate resistance. No
  // intervals, no hill/resistance work — legs stay fresh for squats and leg growth.
  if(recoveryMode) sType = 'lsd';
  let intReps = getINTBike(week, tw);   // D135 (V205): bike keeps the V115 INT hand ramp
  let chi = getCHIBike(week, tw);   // D128 (V205): bike keeps the V115 CHI hand ramp
  // ── V116: BIKE TAPER ────────────────────────────────────────────────────────
  // Before this the bike had no taper of any kind: a 12-week bike_50 build rode 96 -> 106
  // -> 117 -> 128 min, putting the single largest ride of the block in race week. The
  // reduction RAMPS across however many taper weeks the block earned rather than firing
  // flat, and INTENSITY IS HELD — same volume-down/pace-held rule the cutback and run
  // taper branches already follow. Long rides shed more than easy rides because the long
  // ride is where the accumulated fatigue actually lives.
  const _tapStep = (taper && taper.step) || 0;
  const _tapOf   = (taper && taper.of)   || 0;
  const _tapRamp = (hi: number, lo: number) => _tapStep ? (hi - (hi - lo) * ((_tapStep - 1) / Math.max(_tapOf - 1, 1))) : 1;
  if(_tapStep){
    intReps = Math.max(2, Math.round(intReps * 0.55));
    chi = {reps: Math.max(1, chi.reps - 1), minPerRep: Math.max(8, Math.round(chi.minPerRep * 0.6)), note: chi.note};
  }
  const pct = (week-1) / Math.max(tw-1, 1);
  let lsdBase = Math.round(20 + pct * 40);
  const lsdMaxes: Record<string, number> = {bike_century:90, bike_50:70, bike_ftp:50, bike_cals:45, bike_base:45};
  let lsdMins = Math.min(lsdMaxes[goalId]||50, lsdBase);
  // LONG-RIDE CEILINGS are event-anchored, not maintenance-anchored. The rule of thumb the
  // endurance world actually rides on: the longest training session reaches roughly 70-80%
  // of expected event duration. 50 mi ~ 3 h at a realistic amateur average -> ~2.5 h. A
  // century is ~6 h -> ~4 h. FTP and calorie goals are intensity blocks, so their long day
  // stays modest — length is not what makes them work.
  const lsdLongMaxes: Record<string, number> = {bike_century:240, bike_50:150, bike_ftp:90, bike_cals:60, bike_base:75};
  // The long ride climbs GEOMETRICALLY at the same safe weekly build rate the program
  // length calculator already uses, rather than linearly from 20 min. Linear interpolation
  // to a 150-minute ceiling produces a 36% week-one jump; percentage growth is how volume
  // is actually added without breaking people. It plateaus at the ceiling and holds there.
  const _longRate  = {beginner:0.08, intermediate:0.10, advanced:0.12}[experience||'intermediate'] || 0.10;
  const _longStart = {beginner:30,   intermediate:45,   advanced:60  }[experience||'intermediate'] || 45;
  const _longCap   = lsdLongMaxes[goalId] || 90;
  function _longMinsFor(wk: number): number{
    return Math.min(_longCap, Math.max(20, Math.round(Math.min(_longCap, _longStart) * Math.pow(1 + _longRate, wk - 1))));
  }
  if(_isLongRide) lsdMins = _longMinsFor(week);
  // Cutback week: the ride steps back to 70% of the PRIOR build week instead of
  // climbing through the recovery week. The bike was the only modality that kept
  // progressing while lifting, run and swim all deloaded — this brings it onto the
  // same w%4 clock. recoveryMode (body-comp governor) already freezes volume and wins.
  let _bikeCutback = false;
  // Taper wins over cutback where the two windows overlap — otherwise the ride would be
  // reduced twice off the same base and land absurdly short in race week.
  if(!recoveryMode && !_tapStep && isCardioCutbackWeek(week, tw)){
    const prevMins = _isLongRide
      ? _longMinsFor(week - 1)
      : Math.min(lsdMaxes[goalId]||50, Math.round(20 + ((week-2) / Math.max(tw-1,1)) * 40));
    lsdMins = Math.max(15, Math.round(prevMins * 0.7));
    _bikeCutback = true;
  }
  if(_tapStep) lsdMins = Math.max(15, Math.round(lsdMins * _tapRamp(0.70, _isLongRide ? 0.50 : 0.60)));
  if(recoveryMode){
    if(goalId === 'bike_cals'){
      // V140 (Q7): the calorie card's honest lever is total work, and total work means
      // the minutes climb. 20 to 45 across the block, Zone 2 the whole way so the legs
      // stay fresh for lifting, cutback weeks step back on the shared clock.
      const _cp = (week-1) / Math.max(tw-1, 1);
      lsdMins = Math.min(45, Math.round(20 + _cp * 25));
      if(isCardioCutbackWeek(week, tw)) lsdMins = Math.max(20, Math.round(lsdMins * 0.7));
    } else {
      lsdMins = 20; // hard freeze for every other governed goal (flat, no climb)
    }
  }
  const intWork = week <= 8 ? '45s' : week <= 16 ? '50s' : '60s';
  const intRecov = week <= 8 ? '90s' : week <= 16 ? '80s' : '75s';
  let detail = '', note = '', subtype = '';
  if(sType === 'lsd') {
    if(recoveryMode) {
      if(goalId === 'bike_cals'){
        // V140: honest copy for the honest ramp. Keeps the LSD token for session-code mapping.
        subtype = 'Steady Burn (LSD)' + (isCardioCutbackWeek(week, tw) ? ' — Cutback' : '');
        detail = lsdMins + ' min steady spin, moderate resistance, Zone 2. Talk Test holds the ceiling. The minutes are the workout and they climb week to week.';
        note = 'STEADY BURN: Total work is the goal. Zone 2 keeps it repeatable and keeps your legs fresh for lifting. Do not chase intensity. Chase the clock.';
      } else {
      subtype = 'Active Recovery Spin';
      detail = lsdMins + ' min easy spin, low to moderate resistance. Zone 1–2, light and smooth. This is recovery. Keep the legs fresh for lifting, do not chase intensity.';
      note = 'ACTIVE RECOVERY: Easy spinning to promote blood flow and recovery without taxing the legs. Should feel almost too easy. Your squats and leg growth come first.';
      }
    } else {
      // 'LSD' stays inside the long-ride label on purpose: runSessionCode() maps on
      // /\blsd\b/ and would fall through to a generic code without it.
      subtype = (_isLongRide ? 'Long Ride (LSD)' : 'Long Slow Distance (LSD)') + (_bikeCutback ? ' — Cutback' : (_tapStep ? ' — Taper' : ''));
      detail = _isLongRide
        ? lsdMins + ' min continuous, Zone 2, rolling or flat terrain. Stay seated on the climbs. Eat and drink on the bike from 60 min onward: 40–60g carbs and one bottle per hour. This is the ride the event is built on.'
        : lsdMins + ' min steady state, moderate resistance. Zone 2 effort. Talk Test: you should be able to hold a full conversation throughout.';
      note = _tapStep
        ? 'TAPER: The ride is short on purpose. Fitness is already banked. The only thing left to gain is freshness. Hold Zone 2, keep the legs turning, and arrive rested.'
        : _bikeCutback
        ? 'CUTBACK WEEK: The ride steps back on purpose so the prior weeks of load can sink in. Hold Zone 2 and resist adding minutes. You come back stronger next week.'
        : _isLongRide
        ? 'LONG RIDE: The single most important cardio session of your week. Zone 2 the whole way. Going harder here costs you next week. Time in the saddle, fueling practice, and contact point tolerance are the adaptations; average speed is not.'
        : 'LSD: Zone 2 (60-70% max HR). Easy, conversational pace. Builds aerobic base and fat metabolism. Do not go harder than Zone 2 here.';
    }
  } else if(sType === 'chi') {
    const chiMins = chi.minPerRep;
    const chiReps = chi.reps;
    subtype = 'Continuous High Intensity (CHI)' + (_tapStep ? ' — Taper' : '');
    if(chiReps === 1) {
      detail = chiMins + ' min sustained hard effort, high resistance. RPE 8-9 out of 10. Consistent cadence throughout. You should NOT be able to hold a conversation.';
    } else {
      detail = chiReps + ' x ' + chiMins + ' min at RPE 8-9, high resistance. Recovery: ' + Math.round(chiMins/2) + ' min easy spin between reps. Keep pedaling. Do not stop.';
    }
    note = 'CHI: Zone 3-4 (85-95% max HR). High resistance, sustained hard effort. Breathing labored, short phrases only. RPE 8-9. Add reps as fitness improves.';
  } else if(sType === 'int') {
    subtype = 'Interval (INT)' + (_tapStep ? ' — Taper' : '');
    detail = intReps + ' x ' + intWork + ' max effort / ' + intRecov + ' easy spin recovery (RPE 9+ on work intervals). 3 min easy warmup + 2 min cooldown.';
    note = 'INT: Max effort on work intervals. Legs should burn. Full recovery between reps. Hard cap: 8 reps. Quality over volume.';
  }
  // V148: structured dose. Bike keeps its single minutes input; the dose only feeds
  // the planned strip. INT deliberately emits none — 45s reps have no honest minutes box.
  let _doseB: CardioDose | null = null;
  if(sType === 'lsd') _doseB = {k:'time', mins:lsdMins};
  else if(sType === 'chi') _doseB = (chi.reps === 1) ? {k:'time', mins:chi.minPerRep} : {k:'reps_time', reps:chi.reps, mins:chi.minPerRep};
  return {type:'bike', subtype, detail, note, week, goalId, dose:_doseB||undefined};
}

function buildSwimSession(goalId: string, week: number, dayIdx: number, totalWeeks: number, experience: Experience | null | undefined, assignedType: string | null | undefined, swimGoal: CardioGoal | null | undefined, ageBracket: string, recoveryMode: boolean, qPhase: QualityPhase | null | undefined, taper: TaperStep | null | undefined): CardioSession {
  const tw = totalWeeks || 6;
  const sTypes = ['lsd','int','chi','lsd','int','chi','lsd'];
  const rawType = assignedType || sTypes[dayIdx % sTypes.length];
  let sType = (rawType === 'lsd_long' || rawType === 'lsd_easy') ? 'lsd' : rawType;
  // BODY-COMP RECOVERY MODE: swimming becomes easy aerobic recovery laps only. Force
  // every session to LSD and cap yardage to a recovery dose — no intervals, no tempo.
  // This protects the shoulders and lats from the volume/intensity that would compete
  // with upper-body lifting and growth.
  if(recoveryMode) sType = 'lsd';
  const isMilGoal = goalId === 'swim_tri' || goalId === 'swim_mile';
  // V115: optional quality-phase window, passed only when the compressed 3-day quality
  // slot is periodized. Follows this file's existing trailing-`arguments[N]` convention
  // (see _volFreeze above) rather than widening an already-long signature. Shape:
  // {intSpan, chiFrom, chiTo}. Absent => the un-periodized ramps, unchanged.
  const _qph = qPhase || null;
  let intReps = getINTReps(week, tw, isMilGoal, _qph && _qph.intSpan);
  // D128 (V205): swim takes the Table 6 rep TIER only; yards are unchanged.
  let chi = getCHISwim(week, tw, isMilGoal, _qph && _qph.chiFrom, _qph && _qph.chiTo);
  // V116: swim taper — same shape as bike and run. Volume down, intensity held. Swim had
  // no taper for the same reason bike had none: the whole computation lived inside
  // buildRunSession and was never handed to anyone else.
  const _tapStep = (taper && taper.step) || 0;
  const _tapOf   = (taper && taper.of)   || 0;
  const _tapRamp = (hi: number, lo: number) => _tapStep ? (hi - (hi - lo) * ((_tapStep - 1) / Math.max(_tapOf - 1, 1))) : 1;
  if(_tapStep){
    intReps = Math.max(2, Math.round(intReps * 0.55));
    chi = {reps: Math.max(1, chi.reps - 1), minPerRep: Math.max(8, Math.round(chi.minPerRep * 0.6)), note: chi.note};
  }
  const pct = (week-1) / Math.max(tw-1, 1);
  const exp = experience || 'intermediate';

  // ── SWIM PACE PROGRESSION (time goals only) ──
  // Per-100 target splits per week, mirroring the run pace engine: linear improvement
  // toward goal pace, capped by a physiological/age-scaled weekly limit. If the timeline
  // is too short for the full goal, the working target is scaled to what's achievable.
  let swimPace: SwimPace | null = null;
  if((goalId === 'swim_500_time' || goalId === 'swim_100_time') && swimGoal) {
    const fixedDist = goalId === 'swim_500_time' ? 500 : 100;
    const expPace100 = {beginner:150, intermediate:120, advanced:95}[exp] || 120; // sec/100
    let targetPace100: number | null = null, initialPace100 = expPace100;
    // D110a (V212, coach): the minutes box is a limb, not the time. A time is entered when its total
    // (minutes*60 + seconds, a missing limb as 0) is above 0, never by the minutes box. The goal time
    // and every current time read through _swimTot.
    // D157 (queued, measure first): the SIZER (calcProgramLength's swim branch) still reads the goal
    // and the current time by the minutes box. The two readers differ ON PURPOSE until D157, so a
    // seconds-only entry changes the cards here and never the program length.
    const _swimTot = (m: string | undefined, s: string | undefined) => (+m!||0)*60 + (+s!||0);
    const _tgtTotal = _swimTot(swimGoal.targetMins, swimGoal.targetSecs);
    if(_tgtTotal > 0) targetPace100 = _tgtTotal / (fixedDist / 100);
    // D144 (V212, coach): the anchor is always a 500. The 500 goal reads its current 500
    // (baseMins/baseSecs); the 100 goal reads base500Mins/base500Secs. E = the 500 total / 5.
    const _is100 = goalId === 'swim_100_time';
    const _baseTotal = _is100 ? _swimTot(swimGoal.base500Mins, swimGoal.base500Secs) : _swimTot(swimGoal.baseMins, swimGoal.baseSecs);
    if(_baseTotal > 0) initialPace100 = _baseTotal / 5;
    // D144: the 100 goal's target is the 500 pace moved by the 100 gap. The current 100 is used for
    // this gap, the E7 hold (gap <= 0) and the sizer, nothing else. No current 100 means no gap.
    let _goal100: number | null = null;
    if(_is100 && targetPace100) {
      const tgt100 = targetPace100, cur100 = _swimTot(swimGoal.baseMins, swimGoal.baseSecs);
      const gap100 = cur100 > 0 ? cur100 - tgt100 : 0;
      // D144 floor (coach, V212): a 100 gap at or past the anchor pace would put the target at or
      // below zero. A card never carries a target that is not a swim, so hold at E (goal met).
      targetPace100 = gap100 >= initialPace100 ? initialPace100 : initialPace100 - gap100;
      _goal100 = tgt100;
    }
    if(targetPace100) {
      const enteredTarget100 = targetPace100; const goalAlreadyMet = enteredTarget100 >= initialPace100; targetPace100 = Math.min(enteredTarget100, initialPace100);
      const agePaceScale = {'55+':0.65, '36-54':0.85, '18-35':1.0}[ageBracket] || 1.0;
      const baseImprove = ({beginner:4, intermediate:3, advanced:2}[exp] || 3) * agePaceScale; // sec/100/wk
      const maxImprove = baseImprove;
      const rawImprove = (initialPace100 - targetPace100) / Math.max(tw, 1);
      const weeklyImprove = Math.min(rawImprove, maxImprove);
      const realisticTarget = initialPace100 - weeklyImprove * tw;
      swimPace = [];
      for(let w = 0; w < tw; w++) {
        swimPace.push(+Math.max(realisticTarget, initialPace100 - weeklyImprove * w).toFixed(1));
      }
      swimPace._dampened       = weeklyImprove < rawImprove - 0.05;
      swimPace._weeklyGain     = +weeklyImprove.toFixed(1);
      swimPace._realisticTarget = +realisticTarget.toFixed(1);
      swimPace._originalTarget = +enteredTarget100.toFixed(1); swimPace._goalMet = goalAlreadyMet; swimPace._baseEntered = _baseTotal > 0; swimPace._expDefault = expPace100; swimPace._dist = 500; swimPace._goal100 = _goal100;
      swimPace._unit           = swimGoal.swimUnit || 'yd';
    }
  }

  const lsdStarts: Record<string, Record<Experience, number>> = {swim_tri:{beginner:500,intermediate:800,advanced:1000},swim_mile:{beginner:500,intermediate:700,advanced:900},swim_100_time:{beginner:400,intermediate:600,advanced:800},swim_500_time:{beginner:400,intermediate:600,advanced:800},swim_base:{beginner:400,intermediate:600,advanced:800}};
  const lsdMaxes: Record<string, number> = {swim_tri:3000,swim_mile:3500,swim_100_time:2500,swim_500_time:2500,swim_base:2000};
  const lsdStart = (lsdStarts[goalId]||lsdStarts.swim_base)[exp];
  const lsdMax = lsdMaxes[goalId]||2000;
  function lsdYards(w: number): number {
    // V136: the ramp was a DECAYING SAWTOOTH. The cutback week wrote cur from last, but
    // the next build week grew from cur (the cutback value) and then clobbered last with
    // it — the pre-cutback peak was permanently lost, so every 4-week cycle topped out
    // ~7% lower than the one before it. A 16-week tri athlete's longest swim of the
    // final month was shorter than their week-3 swim, and swim_mile peaked at 932 yd
    // against a 1,650 yd event. Same latch class as the set-bar display bug: the boring
    // branch is what releases it. Build weeks now compound from last (the running peak),
    // matching the bike engine (54 → 38 cutback → 66). The designed lsdMax caps were
    // always sufficient — they were simply unreachable — so caps, the 10% build rate and
    // the w%4 cutback clock are untouched.
    let cur=lsdStart,last=lsdStart;
    for(let i=0;i<w-1;i++){
      if(i%4===3){cur=Math.round(last*0.70);}
      else{const next=Math.min(lsdMax,Math.round(last*1.10));cur=next;last=next;}
    }
    return cur;
  }
  // Cutback week: CHI yardage steps back to 70% of the prior build week rather than
  // climbing through the recovery week — same w%4 clock as reps (getCHI), LSD yards,
  // and the lifting deload.
  const chiYards = isCardioCutbackWeek(week, tw)
    ? Math.max(150, Math.round((200 + ((week-2) / Math.max(tw-1,1)) * 600) * 0.7))
    : Math.round(200 + pct * 600);
  const chiReps = chi.reps;
  // ── V141: SEGMENTED SESSION GRAMMAR (RG Active harvest) ──
  // Gated to swim-family PERFORMANCE goals only: athletes who chose swimming as the
  // thing they're training for get swim-club structure (WU / drill set / main / CD).
  // swim_base (support cardio for lifting-primary athletes) and recovery mode stay
  // flat NSW-style — one dose, go execute. The flat `detail` string is ALWAYS the
  // mechanical flatten of `segments` (same pass, single source) so the flat-string
  // consumers — injury sweeps, interference scorer, compact summaries — can never
  // drift from what the athlete sees.
  const _segGoal = (goalId==='swim_tri'||goalId==='swim_mile'||goalId==='swim_100_time'||goalId==='swim_500_time') && !recoveryMode;
  let segments: CardioSegment[] | null = null;
  const _blk = Math.floor((week-1)/4); // drill rotation rides the existing 4-week cutback clock
  const _GEN_DRILLS = [
    {n:'catch up drill', c:'Slow and deliberate. Full extension before the pull.'},
    {n:'fingertip drag', c:'High elbow on recovery. Fingertips trace the water.'},
    {n:'fist drill', c:'Closed fists the whole length. Feel the forearm catch.'},
    {n:'6-kick switch', c:'Six kicks on your side, then switch. Balance and rotation.'}
  ];
  const _TRI_DRILLS = [
    {n:'sighting drill', c:'Lift your eyes forward every 6th stroke. Race skill for open water.'},
    {n:'hypoxic breathing', c:'Breathe every 5th stroke. Builds calm for rough water.'}
  ];
  // swim_tri weights open-water skills into the back half of the program — race prep
  // lands closest to the race. Everyone else rotates the general menu block by block.
  const _drill = (goalId==='swim_tri' && pct>=0.4) ? _TRI_DRILLS[_blk%2] : _GEN_DRILLS[_blk%4];
  let detail = '', note = '', subtype = '';
  if(sType === 'lsd') {
    let yards = lsdYards(week);
    // Long swims shed more than easy swims, same rationale as the bike.
    if(_tapStep) yards = Math.max(300, Math.round(yards * _tapRamp(0.70, rawType === 'lsd_long' ? 0.50 : 0.60) / 25) * 25);
    if(recoveryMode) {
      // Hard recovery FREEZE: flat ~600 yd of easy technique swimming, no weekly climb.
      // Keeps the shoulders/lats fresh for lifting — this is active recovery, not training.
      yards = 600;
      subtype = 'Recovery Swim';
      detail = yards + ' yards easy. Relaxed stroke, focus on technique and breathing. Zone 1–2, fully conversational rests at the wall. This is active recovery, not a workout.';
      note = 'RECOVERY SWIM: Light aerobic laps to flush the upper body without taxing the shoulders or lats. Keep it short and smooth. Your pressing and pulling lifts come first.';
    } else {
      subtype = 'Long Slow Distance (LSD)' + (_tapStep ? ' — Taper' : '');
      detail = yards + ' yards continuous. Easy stroke, comfortable breathing. Zone 2 effort. Brief wall rest allowed. Keep it short.' + (_tapStep ? ' Taper week. Yardage cut on purpose. The work is done, resist adding laps.' : '');
      note = 'LSD: Zone 2. Easy, relaxed stroke. Focus on form and breathing. Should feel sustainable indefinitely. Build to 3,500-4,000 yards before diminishing returns.';
      // V141: long days carve WU/CD out of the dose (it is all Zone 2 anyway) so the
      // total is conserved EXACTLY. No drill set here by design — the long swim is the
      // point of the session and carving it up would gut the endurance stimulus. Doses
      // under 600 yd are too short to segment meaningfully and stay flat.
      if(_segGoal && yards >= 600) {
        segments = [
          {label:'Warm up',   yd:200, text:'200 yd easy. Mix strokes. Loosen up.'},
          {label:'Main set',  yd:yards-300, text:(yards-300)+' yd continuous freestyle. Zone 2. Easy stroke, comfortable breathing. Brief wall rest allowed. Keep it short.'+(_tapStep?' Taper week. Yardage cut on purpose. The work is done, resist adding laps.':'')},
          {label:'Cool down', yd:100, text:'100 yd easy.'}
        ];
      }
    }
  } else if(sType === 'chi') {
    subtype = 'Continuous High Intensity (CHI)';
    if(chiReps === 1) {
      detail = chiYards + ' yards continuous at 90-95% of your fastest sustainable pace. 200 yard easy warmup + 100 yard cooldown.';
    } else {
      detail = chiReps + ' x ' + chiYards + ' yards at 90-95% pace. Recovery: ' + Math.round(chiYards/2) + ' yards easy stroke between reps. Keep moving. 200 yard warmup + 100 yard cooldown.';
    }
    note = 'CHI: Zone 3-4. Hard sustained effort in the water. Breathing labored, push the pace. Add reps before adding yards as fitness improves.';
    // V141: quality work preserved exactly (rounded to pool-legal 25s); drill set is a
    // bounded addition (4 x 25 = 100 yd, well under the 25%-of-session cap).
    if(_segGoal) {
      const _rY = Math.max(150, Math.round(chiYards/25)*25);
      const _rec = Math.max(25, Math.round(_rY/50)*25);
      const _mainYd = chiReps*_rY + Math.max(0, chiReps-1)*_rec;
      const _mainTxt = chiReps === 1
        ? _rY + ' yd continuous at 90-95% of your fastest sustainable pace.'
        : chiReps + ' x ' + _rY + ' yd at 90-95% pace. Recovery: ' + _rec + ' yd easy stroke between reps. Keep moving.';
      segments = [
        {label:'Warm up',   yd:200, text:'200 yd easy. Mix strokes.'},
        {label:'Drill set', yd:100, text:'4 x 25 yd ' + _drill.n + '. ' + _drill.c},
        {label:'Main set',  yd:_mainYd, text:_mainTxt},
        {label:'Cool down', yd:100, text:'100 yd easy.'}
      ];
    }
  } else if(sType === 'int') {
    subtype = 'Interval (INT)';
    if(swimPace) {
      const wIdx = Math.min(week-1, tw-1);
      const weekPace = swimPace[wIdx];
      const intPace = weekPace - 2;
      const fmt: (s: number) => string = s => _clkMS(s);   // D126 (V204): seconds limb owned by _clkMS. Bare; callers append '/100'.
      const u = swimPace._unit;
      // D144 (V212): on the 100 goal the rep is keyed to the 500 pace, and the card says so.
      const _is100c = goalId === 'swim_100_time';
      detail = _is100c
        ? `${intReps} x 100${u} at ${fmt(intPace)}/100 (week ${week} target, two seconds under this week's 500 pace of ${fmt(weekPace)}/100). Recovery: 2-3 min easy stroke between reps. 200${u} warmup + 100${u} cooldown.`
        : `${intReps} x 100${u} at ${fmt(intPace)}/100 (week ${week} target, slightly faster than this week's goal split of ${fmt(weekPace)}/100). Recovery: 2-3 min easy stroke between reps. 200${u} warmup + 100${u} cooldown.`;
      // V141: the 100s and their split are the pace engine's output — preserved exactly.
      // Drill set shrinks to 4 x 25 whenever reps are cut (taper or early ramp) so it
      // never exceeds 25% of session volume.
      if(_segGoal) {
        const _dr = (_tapStep || intReps < 4) ? 25 : 50;
        segments = [
          {label:'Warm up',   yd:200, text:`200${u} easy, last 2 x 25 building speed.`},
          {label:'Drill set', yd:4*_dr, text:`4 x ${_dr}${u} ${_drill.n}. ${_drill.c}`},
          {label:'Main set',  yd:intReps*100, text:_is100c
            ? `${intReps} x 100${u} at ${fmt(intPace)}/100. Two seconds under this week's 500 pace of ${fmt(weekPace)}/100. Rest 2 to 3 min easy between reps. If the split slips, end the set.`
            : `${intReps} x 100${u} at ${fmt(intPace)}/100. Slightly faster than this week's goal split of ${fmt(weekPace)}/100. Rest 2 to 3 min easy between reps. If the split slips, end the set.`},
          {label:'Cool down', yd:100, text:`100${u} easy.`}
        ];
      }
      const _anchorLine = swimPace._baseEntered ? '' : `No current ${swimPace._dist}${u} time was entered. This split starts from the ${exp} default of ${fmt(swimPace._expDefault!)}/100, not from your own time. `;
      const _reachSplit = (_qph && _qph.intSpan) ? swimPace[Math.min(_qph.intSpan, tw) - 1] : swimPace._realisticTarget!;
      const _goalPhrase = goalId === 'swim_100_time' ? fmt(swimPace._goal100!) + ' for 100' + u : fmt(swimPace._originalTarget!) + '/100';
      if(swimPace._goalMet) {
        note = _anchorLine + 'INT: Your goal split is already within your current split. This block holds your split and builds your reps.';
      } else if(swimPace._dampened) {
        note = _anchorLine + `INT: Split moves ${swimPace._weeklyGain} seconds per 100 each week. Your full goal of ${_goalPhrase} needs more weeks than this block has. The target for this block is ${fmt(_reachSplit)}/100. Hit the prescribed split precisely.`;
      } else {
        note = _anchorLine;
        note += 'INT: 100 repeats at your target split. Start at 4, build to 8. Hard cap at 8. If your split slips, end the session. Consistency between reps matters.';
      }
    } else {
      detail = intReps + ' x 100 yards at 90% effort, slightly faster than recent 500yd pace. Recovery: 2-3 min easy stroke between reps (2-2.5x work time). 200 yard warmup + 100 yard cooldown.';
      note = 'INT: 100 yard repeats. Start at 4, build to 8. Hard cap at 8. If pace drops significantly, end the session. Consistency between reps matters.';
      if(_segGoal) {
        const _dr = (_tapStep || intReps < 4) ? 25 : 50;
        segments = [
          {label:'Warm up',   yd:200, text:'200 yd easy, last 2 x 25 building speed.'},
          {label:'Drill set', yd:4*_dr, text:'4 x ' + _dr + ' yd ' + _drill.n + '. ' + _drill.c},
          {label:'Main set',  yd:intReps*100, text:intReps + ' x 100 yd at 90% effort, slightly faster than recent 500 yd pace. Rest 2 to 3 min easy between reps. If pace drops, end the set.'},
          {label:'Cool down', yd:100, text:'100 yd easy.'}
        ];
      }
    }
  }
  // V141: detail IS the flatten of segments — one pass, one source, so the flat string
  // and the segmented render can never disagree. Sessions without segments (swim_base,
  // recovery mode, short LSD, frozen pre-V141 days) keep their flat detail untouched,
  // and `undefined` drops the key entirely from history snapshots via JSON.stringify.
  if(segments) detail = segments.map(sg => sg.label + ': ' + sg.text).join('\n');
  return {type:'swim', subtype, detail, note, week, goalId, segments: segments || undefined};
}

// the module exports (scripts/module-blocks.mjs writes them; build-index.mjs strips them)
export {
  HURT_CUT, NRC_10K_TABLE, NRC_5K_TABLE, NRC_GOALS, NRC_PLAN_FLOOR, NRC_SHORTER, PACE_GOALS, PACE_IMPROVE, buildBikeSession, buildNRCSession,
  buildSwimSession, getNRCSessionTypes, hurtGate, nrcChartRow, nrcPlanLongs, raceAlignment, racePlanPeak, raceCountdown, raceCountdownWords, raceWeekPin, runGate, testWeekIndex,
};
