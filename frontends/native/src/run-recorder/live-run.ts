// The live bar's rules (MIGRATION.md phase 4; D272 P-RECORDRUN item 3 with Amendments 2 and 4,
// docs/decisions/gps-recording.md): a run still going with the recorder minimized. What the bar and the run card's
// button read, where the bar stands, where the recorder opens out of and closes into, and how the app learns that a
// run is going. LiveBar.tsx draws the bar; App.tsx holds the run and wires the rest.
//
// What is read. A minimized recorder is gone from the screen and its channel is closed, so nothing in the app holds
// the run. The run's state and its moving time are its file's Start, Pause and Resume marks and the clock, and
// nothing else (core's gpsSummary takes both from the marks alone), so the bar keeps the marks: handed over by the
// recorder as it closes, or read back from the module as the app launches, returns to the front, or closes the Bugs
// tab's test bench, which can pause or finish any run. The run's day is the one kept under ia_run_day
// (record-writes.ts), and its name is its card's own title for that day.
//
// A run the test bench started has no day and shows no bar: the bench's row on Bugs is its way back.
import { type GpsLine, formatClock, gpsSummary, isGpsMark } from '@ia/core';
import { readPrograms } from '@ia/core/engine/state-programs.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import type { CardioRx } from '../day-detail/cardio-card-model';
import { recordWorkout } from '../day-detail/cardio-sheet-model';
import type { CardioDay } from '../day-detail/sheet-readers';
import type { DeckProgram } from '../deck/deck-screen';
import { type GrowBox, type GrowFrame, growFrames, growPlan } from '../deck/grow-motion';
import { type ScreenProgram, drawWeek } from '../this-week/week-screen';
import { COLS, type DayCard, type WeekDay, runName } from '../this-week/week-view-model';
import { type RunDay, readRunDay } from './record-writes';
import type { RecordFrom } from './recorder-screen';
import { type GpsBridge, parseRecording } from './run-recorder-model';

/**
 * The bar's numbers (Amendment 4): 52 high with corners of 26, 12 above the tab bar, its sides in line with the tab
 * bar's (12 from the screen's edges); 18 inside on the left and 14 on the right, 12 between its halves; on the left a
 * dot 9 across or the pause mark (two bars 3 by 11, 3 apart), 10 on the state word, 10 on the run's name; on the
 * right the time, 6 on a chevron 8 by 13. It comes in over 240 ms from 8 below and clear, on
 * cubic-bezier(.05,.7,.1,1); the dot goes to 35% and back every 1.2 s; a press scales it to 0.98.
 */
export const LIVE_BAR = {
  height: 52, radius: 26, above: 12, side: 12, padLeft: 18, padRight: 14, between: 12,
  dot: 9, gap: 10, timeGap: 6,
  inMs: 240, inFrom: 8, inEase: [0.05, 0.7, 0.1, 1],
  pulseMs: 1200, pulseTo: 0.35, press: 0.98,
} as const;

/** The floating tab bar's height (App.tsx tabbar): 6 inside, a tab of 58, 6 inside, and an edge of 1 either side. */
export const TAB_BAR_H = 72;

/** The room the bar takes over the tab bar: its 52 and the 12 between the two. */
export const BAR_ROOM = LIVE_BAR.height + LIVE_BAR.above;

/** What each tab adds under its content while the bar shows (Amendment 4: the room grows by 64), and 0 with no bar. */
export function barRoom(showing: boolean): number {
  return showing ? BAR_ROOM : 0;
}

/** The bar's words: the state, and what its accessibility label opens with. */
export const LIVE_COPY = { recording: 'Recording', paused: 'Paused', back: 'Back to your run' } as const;

/** A run still going for a day's card: the day it is kept under, its card's name, and its file's marks. */
export interface LiveRun { run: RunDay; name: string; marks: GpsLine[] }

/** A run's marks, in the file's order: Start, Pause, Resume, Finish. */
export function liveMarks(lines: readonly GpsLine[]): GpsLine[] {
  return lines.filter((l) => isGpsMark(l));
}

/** A run whose marks say it is still going: started, and not finished. Paused is still going. */
export function runGoes(marks: readonly GpsLine[]): boolean {
  const state = gpsSummary(marks).state;
  return state === 'recording' || state === 'paused';
}

/** A run still going at `now` (ms since 1970): recording or paused, and its moving seconds. Null for any other run. */
export function liveClock(marks: readonly GpsLine[], now: number): { paused: boolean; movingS: number } | null {
  const run = gpsSummary(marks, now);
  if (run.state !== 'recording' && run.state !== 'paused') return null;
  return { paused: run.state === 'paused', movingS: run.movingS };
}

/** What the bar says: the state word, the run's name, the moving time as the recorder's own clock, and its label. */
export interface LiveBarView { word: string; paused: boolean; name: string; time: string; label: string }

/** The bar for a run at `now`, or null when the run is not going: the bar shows for recording and paused alone. */
export function liveBarView(live: Pick<LiveRun, 'name' | 'marks'>, now: number): LiveBarView | null {
  const c = liveClock(live.marks, now);
  if (!c) return null;
  const word = c.paused ? LIVE_COPY.paused : LIVE_COPY.recording;
  const time = formatClock(c.movingS);
  return { word, paused: c.paused, name: live.name, time, label: LIVE_COPY.back + '. ' + word + ', ' + time + '.' };
}

/** The run card's button on the day whose run is going (D272 item 3): "Back to your run · 12:34". Null when it is not going. */
export function backToRun(marks: readonly GpsLine[], now: number): string | null {
  const c = liveClock(marks, now);
  return c ? LIVE_COPY.back + ' · ' + formatClock(c.movingS) : null;
}

/** The marks of the run going on this day of this program, for its card's button, or null for any other card. */
export function goingOn(live: LiveRun | null, prog: string | null, week: number, key: string): GpsLine[] | null {
  return live && prog !== null && live.run.prog === prog && live.run.week === week && live.run.key === key ? live.marks : null;
}

/**
 * The bar shows while a run is going with the recorder minimized, and nowhere else: not while the recorder is open,
 * and not under the Bugs tab's test bench, which holds the same run.
 */
export function barShows(live: LiveRun | null, recorderOpen: boolean, benchOpen: boolean): boolean {
  return !!live && !recorderOpen && !benchOpen;
}

/**
 * Where the bar stands on a screen `vw` by `vh` whose home indicator takes `insetBottom`: its foot 12 above the tab
 * bar's top, the tab bar standing 12, or the indicator's room, above the screen's foot.
 */
export function barBox(vw: number, vh: number, insetBottom: number): GrowBox {
  const foot = Math.max(12, insetBottom) + TAB_BAR_H + LIVE_BAR.above;
  return { t: vh - foot - LIVE_BAR.height, l: LIVE_BAR.side, w: vw - 2 * LIVE_BAR.side, h: LIVE_BAR.height };
}

/** The bar's distance from the screen's foot, as its style takes it. */
export function barBottom(insetBottom: number): number {
  return Math.max(12, insetBottom) + TAB_BAR_H + LIVE_BAR.above;
}

/**
 * A box measured on This Week while it stands shrunk under the recorder (to `scale`, about the screen's middle), as
 * it stands once This Week is its own size again: where the recorder closes to.
 */
export function unshrunk(box: GrowBox, vw: number, vh: number, scale: number): GrowBox {
  const cx = vw / 2, cy = vh / 2;
  return { t: cy + (box.t - cy) / scale, l: cx + (box.l - cx) / scale, w: box.w / scale, h: box.h / scale };
}

/** A box any part of which is on the screen. The recorder closes into a card only when it is. */
export function onScreen(box: GrowBox, vw: number, vh: number): boolean {
  return box.w > 0 && box.h > 0 && box.t < vh && box.t + box.h > 0 && box.l < vw && box.l + box.w > 0;
}

/**
 * The app's way to the run card of a day: set by This Week while it is on the screen, null otherwise. It answers
 * with the card and its place, or with none when it shows another day, another week or another program.
 */
export interface CardPlaces {
  ask: ((run: { prog: string; week: number; key: string }, done: (from: { box: GrowBox; card: DayCard } | null) => void) => void) | null;
}

/** What the recorder opens out of and closes into: a run card, under a copy of it, or the live bar, with no copy. */
export interface RecordPlace { box: GrowBox; card: DayCard | null }

/**
 * The frame's three rests for a place (deck/grow-motion.ts growFrames): a card's are the deck's own, corners 24 and
 * 28 lifted; the bar's are the same boxes with its own corners, 26 and 30 lifted.
 */
export function placeFrames(place: RecordPlace, vw: number, vh: number): { card: GrowFrame; lifted: GrowFrame; full: GrowFrame } {
  const f = growFrames(place.box, vw, vh);
  if (place.card) return f;
  return { card: { ...f.card, r: LIVE_BAR.radius }, lifted: { ...f.lifted, r: LIVE_BAR.radius + 4 }, full: f.full };
}

/** This Week's size under an open recorder (the deck's own, grow-motion.ts growPlan): 0.96. */
export function weekUnder(): number {
  const step = growPlan().open.find((s) => s.part === 'week');
  return step ? step.to : 1;
}

/** How long the recorder waits to be told where the run's card stands before it closes where it opened. */
export const PLACE_WAIT_MS = 150;

/**
 * Where a recorder the live bar opened closes (Amendment 4: "Minimize closes the recorder into the run card"): the
 * run's card, where This Week shows it now, at the place it will stand once This Week is its own size again. None,
 * and the recorder closes into the bar's place, where it opened: on another tab (`ask` is null), on another day or
 * week of This Week, with the card scrolled off the screen, or when no answer comes in time. Answers once.
 */
export function cardPlaceNow(
  ask: ((run: { prog: string; week: number; key: string }, done: (from: { box: GrowBox; card: DayCard } | null) => void) => void) | null,
  run: { prog: string; week: number; key: string },
  screen: { vw: number; vh: number; scale: number },
  done: (to: RecordPlace | null) => void,
  wait: (fn: () => void, ms: number) => unknown = setTimeout,
): void {
  if (!ask) { done(null); return; }
  let answered = false;
  const once = (to: RecordPlace | null): void => { if (!answered) { answered = true; done(to); } };
  wait(() => once(null), PLACE_WAIT_MS);
  ask(run, (from) => {
    const box = from ? unshrunk(from.box, screen.vw, screen.vh, screen.scale) : null;
    once(from && box && onScreen(box, screen.vw, screen.vh) ? { box, card: from.card } : null);
  });
}

/**
 * The program a kept run belongs to: the one in hand when it is that one (This Week's, with what its launch laid
 * over it), else the stored program of that id with the grid it was stored with. Null when it is gone.
 */
export function runProgram(store: StateStore, hand: { id?: string } | null, id: string): ScreenProgram | null {
  if (hand && hand.id === id) return hand as unknown as ScreenProgram;
  const stored = (readPrograms(store) as unknown as (ScreenProgram | null)[]).find((p) => !!p && p.id === id);
  return stored && stored.weeks ? stored : null;
}

const dayOf = (prog: ScreenProgram, run: RunDay): WeekDay | null => (prog.weeks[run.week] || {})[run.key] || null;

/** The run's name as its card shows it (week-view-model.ts runName, the card's title), or '' when its day is gone. */
export function liveRunName(store: StateStore, hand: { id?: string } | null, run: RunDay): string {
  const prog = runProgram(store, hand, run.prog);
  const day = prog ? dayOf(prog, run) : null;
  return day && day.cardio ? runName(day) : '';
}

/** A run the recorder hands over as it closes, still going: kept under its day, named as its card. Null when none is kept. */
export function liveOf(store: StateStore, hand: { id?: string } | null, lines: readonly GpsLine[]): LiveRun | null {
  const run = readRunDay(store);
  if (!run) return null;
  const marks = liveMarks(lines);
  return runGoes(marks) ? { run, name: liveRunName(store, hand, run), marks } : null;
}

/**
 * What the module holds, asked as the app launches, returns to the front or closes the test bench: the kept run
 * when the module is still recording it, read back from its file. Null when no run is kept, when the module records
 * none or another (one the test bench started), or when the file cannot be read.
 */
export function readLiveRun(store: StateStore, gps: Pick<GpsBridge, 'status' | 'read'>, hand: () => { id?: string } | null, done: (live: LiveRun | null) => void): void {
  const kept = readRunDay(store);
  if (!kept) { done(null); return; }
  gps.status((s) => {
    if (!s.recording || s.id !== kept.id) { done(null); return; }
    gps.read(kept.id, (text) => done(liveOf(store, hand(), parseRecording(text))), () => done(null));
  });
}

/**
 * The day's run card as This Week draws it, and the day's when line (its first card's label). Null where that day
 * shows no run card.
 */
export function runCardOf(store: StateStore, prog: ScreenProgram, run: RunDay, now: Date): { card: DayCard; when: string } | null {
  // The title a day stands under (week-view-model.ts columnDay): Sunday is the next title's first column, Monday to
  // Saturday the week's own.
  const col = (COLS as readonly string[]).indexOf(run.key);
  if (col < 0) return null;
  const title = col === 0 ? run.week + 1 : run.week;
  const days = drawWeek(store, prog, now, { shown: title, picked: col }, true).view.days;
  const card = days ? days.cards.find((k) => k.kind === 'run' && k.week === run.week && k.key === run.key) : undefined;
  return card ? { card, when: days!.cards[0]!.label } : null;
}

/**
 * The recorder as the bar opens it: the run's day as its card would hand it over (ThisWeek.tsx record), with the
 * day's when line and the run's name over it and its workout above the clock. Null when the run's program is gone.
 * Ran without the phone? is offered before Start alone, so a run opened from the bar, which is going, never takes it.
 */
export function recordFromBar(store: StateStore, hand: { id?: string } | null, run: RunDay, now: Date, handLog: () => void): RecordFrom | null {
  const prog = runProgram(store, hand, run.prog);
  if (!prog) return null;
  const day = dayOf(prog, run) as (WeekDay & { cardio?: CardioRx | null }) | null;
  const drawn = runCardOf(store, prog, run, now);
  return {
    week: run.week, key: run.key,
    over: drawn ? drawn.when : '',
    title: drawn ? drawn.card.title : day && day.cardio ? runName(day) : '',
    workout: recordWorkout(day),
    handLog,
    prog: prog as unknown as DeckProgram,
    cardio: ((day && day.cardio) || null) as CardioDay | null,
  };
}
