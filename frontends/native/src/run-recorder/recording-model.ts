// The recording screen's words (MIGRATION.md phase 4; D272 P-RECORDRUN items 3 and 4 with Amendments 1 to 3,
// docs/decisions/gps-recording.md): what Record run's screen shows for a run against its day, as R2 over R3 on THE
// MOCKUP draws it (https://claude.ai/artifact/1km7jKQuQTDrdVQ71roHaH, AllTogether): the state pill, the ring and its
// dose line, Miles and Avg pace, the pace guard, the splits with the mile in progress live and the "vs" column, and
// once the run is over the summary's Effort, Save to the day, Share and Delete.
// The math is core's (core/src/gps): the run from its lines (track.ts), the guard's kind and the fields Save writes
// (run-log.ts). This file turns them into the screen's words, which is all RecordingScreen.tsx draws. The Bugs
// tab's row keeps today's screen (run-recorder-model.ts, RunRecorder.tsx): it is the test bench and offers no Save.
import {
  formatCadence,
  formatClock,
  formatFeet,
  formatFeetChange,
  formatSteps,
  gpsSummary,
  METRES_PER_MILE,
  pacePerMile,
  runGuard,
  runSaves,
  type GpsFix,
  type GpsLine,
  type GpsSummary,
  type RunDose,
  type RunGuard,
} from '@ia/core';

import type { Dose } from '../day-detail/cardio-fields-model';
import { RECORDER_COPY, gpsLine, type GpsAuth } from './run-recorder-model';

/** The dose the hand log reads for a run: the engine's, with its ceiling, or a parse of the session's text. */
export type RunDayDose = Dose & { cap?: number; parsed?: boolean };

/** The run's day, as far as the screen's words read it. */
export interface RecordDay {
  /** The day's name in full, for Save's words: Saturday. */
  dayName: string;
  /** The session's kind: the run's subtype. */
  kind: string;
  /** Race Day: its target reads as one to hold in the race. */
  race: boolean;
  /** The dose the hand log reads for this run, or none (a Speed Run). */
  dose: RunDayDose | null;
}

export const RECORDING_COPY = {
  minimize: 'Minimize',
  back: '‹ Back',
  totals: 'Totals only',
  totalsNote: 'A speed session records the whole run. Effort by effort comes later.',
  noSplits: 'Splits land here, one row a mile.',
  paused: 'Paused',
  guardPaused: 'Paused. The clock waits for you.',
  guardWaiting: 'Your pace shows here once you start.',
  guardEasy: 'Easy, right where it should be. Keep talking.',
  guardEffort: 'Start easy, finish a touch quicker.',
  guardFinish: 'Easy first. Race pace for the last miles.',
  doseDone: 'That is the dose. Finish when you are ready.',
  ready: 'Start when you are ready.',
  noSave: 'Kept on this phone. Log the reps by hand for now.',
  nothing: 'Nothing to log yet.',
  deleted: 'Run deleted.',
  effort: 'Effort',
  effortUnset: 'Not set',
  effortLow: '1 easy',
  effortHigh: '10 all out',
  effortLabel: 'Effort, 1 to 10',
} as const;

export type RecordingState = 'waiting' | 'ready' | 'recording' | 'paused' | 'finished';
export const PILL: Record<RecordingState, string> = { waiting: 'Waiting', ready: 'Ready', recording: '● Recording', paused: 'Paused', finished: 'Finished' };

export type RecordingButton = 'start' | 'pause' | 'resume' | 'finish' | 'share' | 'delete' | 'save';
/** The foot's buttons, left to right; the last is the one that glows. */
const BUTTONS: Record<RecordingState, RecordingButton[]> = {
  waiting: ['start'],
  ready: ['start'],
  recording: ['pause', 'finish'],
  paused: ['finish', 'resume'],
  finished: ['delete', 'share', 'save'],
};

/** The pace guard as the screen draws it. */
export interface GuardView {
  /** "This mile · Mile 3" on a mile ceiling while the run goes; "Your average" otherwise. */
  label: string;
  /** The pace the guard holds against the session's numbers, or the blank. */
  pace: string;
  /** Where the pace sits along the band, 3 to 97 (percent), or null with no pace yet. */
  mark: number | null;
  /** The target's place on the band, and its pace over it: null and empty on a run that goes by effort (P-EASYEFFORT). */
  tgtAt: number | null;
  tgt: string;
  /** The ceiling's place and pace: null with no ceiling, and then the band has no fast end. */
  capAt: number | null;
  cap: string;
  /** The word under the band's fast end: "Too fast" against a ceiling, "Faster" with none. */
  fastWord: string;
  easyWord: string;
  line: string;
}

/** One row of the splits: a mile run, the mile in progress, or a finished run's last part of a mile. */
export interface SplitRow {
  name: string;
  time: string;
  /** The barometer's net change across a full mile ("+10 ft", D296), or empty. */
  climb: string;
  /** Against the target ("+0:06"), the live mile's pace ("13:05 pace") or "Paused"; empty with no target to aim for. */
  vs: string;
  /** How the third column is coloured: against the ceiling, on the live mile, or quiet. */
  tone: 'fast' | 'easy' | 'live' | 'quiet';
  live: boolean;
  /** The live mile's share run, 0 to 100. */
  progress: number;
}

export interface RecordingView {
  state: RecordingState;
  pill: string;
  /** Back's word: Minimize while the run goes, Back before Start and on a summary with no Save; none on a summary that saves. */
  back: string | null;
  /** The GPS chip, D267's words; empty when location is off, which `denied` then says in full. */
  gps: string;
  denied: string;
  time: string;
  /** Paused: the clock dims. */
  dim: boolean;
  /** The line under the clock: "of 45:00", "of 8 mi", or "Totals only". */
  of: string;
  /** How far round the ring is filled, 0 to 1. */
  ring: number;
  miles: string;
  avgPace: string;
  guard: GuardView | null;
  /** No dose to fill toward (a Speed Run, a run by reps): the card that says the whole run is recorded. */
  totalsOnly: boolean;
  /** The splits' third heading: "vs 13:20" when the session names a target, else empty. */
  vsHead: string;
  splits: SplitRow[];
  /** D296's row: the climb, the cadence and the steps, blank without the sensors. */
  climb: string;
  cadence: string;
  steps: string;
  /** The line under the cards. */
  coach: string;
  buttons: RecordingButton[];
  /** Start waits for the first fix. */
  startOff: boolean;
  /** The summary: the Effort slider shows, and Save's label names the day. */
  finished: boolean;
  saves: boolean;
  saveLabel: string;
}

export interface RecordingContext {
  auth: GpsAuth;
  lastFix: GpsFix | null;
  live: boolean;
  now?: number;
}

const BLANK = '—';
/** Shares of a mile below which a pace is not shown: the mile in progress and the average, and the average on its guard. */
const PART_KNOWN_MI = 0.05;
const AVG_GUARD_MI = 0.1;
/** The live row shows once the mile in progress has a hundredth. */
const LIVE_ROW_MI = 0.01;
/** The guard's band runs from 80 s a mile under the target to 80 s over it. */
const BAND_HALF_S = 80;

/** Seconds against the target, signed: "+0:06", "−0:11", "±0:00". */
export function vsTarget(seconds: number, tgt: number): string {
  const d = Math.round(seconds - tgt);
  if (d === 0) return '±0:00';
  const a = Math.abs(d);
  return (d > 0 ? '+' : '−') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0');
}

/** A pace's place along the band, 3 to 97, to a tenth. */
export function bandAt(seconds: number, tgt: number): number {
  return Math.round(Math.max(3, Math.min(97, ((seconds - (tgt - BAND_HALF_S)) / (2 * BAND_HALF_S)) * 100)) * 10) / 10;
}

/** The guard this day's session gives: read from the dose the engine wrote, never from one parsed out of the text. */
export function dayGuard(day: RecordDay): RunGuard | null {
  return runGuard(day.kind, day.dose && !day.dose.parsed ? (day.dose as RunDose) : null);
}

/** The dose the ring fills toward: by time or by distance. A run by reps, like one with no dose, has none. */
function ringDose(dose: RunDayDose | null): { of: string; done: (run: GpsSummary) => number } | null {
  if (dose && dose.k === 'time' && Number(dose.mins) > 0) {
    const s = Number(dose.mins) * 60;
    return { of: 'of ' + formatClock(s), done: (run) => run.movingS / s };
  }
  if (dose && dose.k === 'dist' && Number(dose.mi) > 0) {
    const mi = Number(dose.mi);
    return { of: 'of ' + dose.mi + ' mi', done: (run) => run.distanceM / METRES_PER_MILE / mi };
  }
  return null;
}

function guardView(g: RunGuard, day: RecordDay, run: GpsSummary, state: RecordingState): GuardView {
  const done = state === 'finished';
  const active = state === 'recording' || state === 'paused';
  const miles = run.distanceM / METRES_PER_MILE;
  const partMi = run.partM / METRES_PER_MILE;
  const avg = miles >= PART_KNOWN_MI ? pacePerMile(run.distanceM, run.movingS) : null;
  const part = partMi >= PART_KNOWN_MI ? pacePerMile(run.partM, run.partS) : null;
  const sec = done ? avg : !active ? null : g.kind === 'mile' ? part : miles >= AVG_GUARD_MI ? avg : null;
  const cap = g.cap;
  // Judged on the whole second the screen shows, so a pace that reads as the ceiling is never called too fast.
  const tooFast = (x: number): boolean => cap !== null && Math.round(x) < cap;
  const t = formatClock(g.tgt), effort = day.dose?.effort;
  let line: string;
  if (done) {
    if (sec === null) line = '';
    else if (g.kind === 'mile') {
      const every = run.splits.every((sp) => !tooFast(sp.seconds)) && (part === null || !tooFast(part));
      line = every ? 'Every mile slower than ' + formatClock(cap!) + '. Easy, done right.' : 'A mile ran faster than ' + formatClock(cap!) + '. Ease off next time.';
    } else if (g.kind === 'avg') {
      line = !tooFast(sec) ? 'Averaged slower than ' + formatClock(cap!) + '. Comfortable, as planned.' : 'Averaged faster than ' + formatClock(cap!) + '. Hold back next time.';
    } else line = 'Your average against the ' + t + ' target.';
  } else if (state === 'paused') line = RECORDING_COPY.guardPaused;
  else if (sec === null) line = RECORDING_COPY.guardWaiting;
  else if (tooFast(sec)) line = effort ? 'Too fast. Ease back to ' + formatClock(cap!) + ' or slower.' : 'Too fast. Ease back toward ' + t + '.';
  else if (effort === 'finish') line = RECORDING_COPY.guardFinish;
  else if (effort && g.kind === 'avg') line = RECORDING_COPY.guardEffort;
  else if (g.kind === 'avg') line = 'Start slower, finish faster. Average ' + t + '.';
  else if (g.kind === 'tgt') line = 'Hold ' + t + '.' + (day.race ? ' Run your own race.' : '');
  else line = RECORDING_COPY.guardEasy;
  return {
    label: done || g.kind !== 'mile' ? 'Your average' : 'This mile · Mile ' + (run.splits.length + 1),
    pace: sec === null ? BLANK : formatClock(sec),
    mark: sec === null ? null : bandAt(sec, g.tgt),
    tgtAt: effort ? null : bandAt(g.tgt, g.tgt),
    tgt: effort ? '' : t,
    capAt: cap === null ? null : bandAt(cap, g.tgt),
    cap: cap === null ? '' : formatClock(cap),
    fastWord: cap === null ? 'Faster' : 'Too fast',
    easyWord: 'Easy',
    line,
  };
}

function splitRows(g: RunGuard | null, aim: boolean, run: GpsSummary, state: RecordingState): SplitRow[] {
  const cap = g ? g.cap : null;
  const rows: SplitRow[] = run.splits.map((sp) => ({
    name: 'Mile ' + sp.mile,
    time: formatClock(sp.seconds),
    climb: formatFeetChange(sp.climbM),
    vs: g && aim ? vsTarget(sp.seconds, g.tgt) : '',
    tone: cap !== null && Math.round(sp.seconds) < cap ? 'fast' : 'easy',
    live: false,
    progress: 0,
  }));
  const partMi = run.partM / METRES_PER_MILE;
  const pace = partMi >= PART_KNOWN_MI ? pacePerMile(run.partM, run.partS) : null;
  if ((state === 'recording' || state === 'paused') && partMi >= LIVE_ROW_MI) {
    rows.push({
      name: 'Mile ' + (run.splits.length + 1),
      time: partMi.toFixed(2) + ' mi',
      climb: '',
      vs: state === 'paused' ? RECORDING_COPY.paused : pace !== null ? formatClock(pace) + ' pace' : '',
      tone: 'live',
      live: true,
      progress: Math.max(0, Math.min(100, Math.round(partMi * 100))),
    });
  }
  if (state === 'finished' && pace !== null) {
    rows.push({ name: partMi.toFixed(2) + ' mi', time: formatClock(run.partS), climb: '', vs: formatClock(pace) + ' pace', tone: 'quiet', live: false, progress: 0 });
  }
  return rows;
}

/**
 * The screen for a run against its day. A run that is not the live one is over, finish mark or not (iOS closing the
 * app ends a run without one). The module's live run reads as recording before its file has been read back.
 */
export function recordingView(lines: readonly GpsLine[], ctx: RecordingContext, day: RecordDay): RecordingView {
  const run = gpsSummary(lines, ctx.live ? ctx.now : undefined);
  const fix = ctx.lastFix ?? run.lastFix;
  const denied = ctx.auth === 'denied';
  const state: RecordingState = run.state === 'empty'
    ? (ctx.live ? 'recording' : !denied && fix && fix.ha >= 0 ? 'ready' : 'waiting')
    : !ctx.live ? 'finished' : run.state === 'paused' ? 'paused' : 'recording';
  const done = state === 'finished';
  const active = state === 'recording' || state === 'paused';
  const g = dayGuard(day), aim = !day.dose?.effort;
  const ring = ringDose(day.dose);
  const filled = ring ? ring.done(run) : 0;
  const saves = runSaves(day.dose as RunDose | null);
  const miles = run.distanceM / METRES_PER_MILE;
  const avg = miles >= PART_KNOWN_MI ? pacePerMile(run.distanceM, run.movingS) : null;
  const coach = done
    ? (saves ? 'Save it to ' + day.dayName + '. The miles and the ' + (day.dose ? 'time' : 'pace') + ' fill in for you.' : RECORDING_COPY.noSave)
    : active ? (ring && filled >= 1 ? RECORDING_COPY.doseDone : '')
    : RECORDING_COPY.ready;
  return {
    state,
    pill: PILL[state],
    back: active ? RECORDING_COPY.minimize : done && saves ? null : RECORDING_COPY.back,
    gps: denied ? '' : gpsLine(ctx.auth, fix),
    denied: denied ? RECORDER_COPY.denied : '',
    time: formatClock(run.movingS),
    dim: state === 'paused',
    of: ring ? ring.of : RECORDING_COPY.totals,
    ring: Math.max(0, Math.min(1, filled)),
    miles: miles.toFixed(2),
    avgPace: avg === null ? BLANK : formatClock(avg),
    guard: g ? guardView(g, day, run, state) : null,
    totalsOnly: !ring && !g,
    vsHead: g && aim ? 'vs ' + formatClock(g.tgt) : '',
    splits: splitRows(g, aim, run, state),
    climb: formatFeet(run.climbM),
    cadence: formatCadence(run.cadenceSpm),
    steps: formatSteps(run.steps),
    coach,
    buttons: BUTTONS[state].filter((b) => b !== 'save' || saves),
    startOff: state === 'waiting',
    finished: done,
    saves,
    saveLabel: 'Save to ' + day.dayName,
  };
}

/** The foot's words. */
export const RECORDING_LABEL: Record<Exclude<RecordingButton, 'save'>, string> = { start: 'Start', pause: 'Pause', resume: 'Resume', finish: 'Finish', share: 'Share', delete: 'Delete' };

/** The day's name in full from its key. */
export const DAY_NAME: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
