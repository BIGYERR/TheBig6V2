// The Your watch block's words and what it draws (MIGRATION.md phase 4; D292 P-WATCHIMPORT item 5 with Amendment 3,
// docs/decisions/watch-import.md, the build cut in two): its state in one line, one button that opens the guided
// setup (Set it up until the watch is set up, Open after: WatchSetup.tsx), then the last runs read and where each
// went. Nothing here sets a watch up, and Allow is the setup's.
import { METRES_PER_MILE } from '@ia/core';

import { clock } from '../this-week/week-view-model';
import type { SendView } from './coros-send';
import type { SendLink } from './send-context';
import { type WatchCheck, runsWord, setUp } from './watch-setup-model';
import type { WatchRecord, WatchState, WatchWhy } from './watch-store';

/** The block's words. Where a run went and why not are D292's own; a skipped run and an indoor run are this build's. */
export const WATCH_COPY = {
  label: 'Your watch',
  off: 'Not set up. Runs from your watch can fill your run cards by themselves.',
  setUp: 'Set it up',
  open: 'Open',
  via: ' through Apple Health.',
  waiting: ' Waiting for your first run.',
  found: (n: number): string => ' ' + runsWord(n) + ' found. Checked just now.',
  refused: 'Health did not open. Try again.',
  card: 'On your run card.',
  rest: 'On your rest day.',
  none: 'Not placed.',
  coros: 'Sign in to COROS',
  corosIn: 'Signed in to COROS.',
  corosOut: 'Sign out',
  corosFailed: 'COROS did not sign you in. Try again.',
} as const;

/** Send to watch's words, on the COROS row and its sheet (P-SENDTOWATCH). */
export const SEND_COPY = {
  setup: 'Watch setup',
  send: 'Send runs to COROS',
  sending: 'Sending',
  sendFailed: 'COROS did not take them. Try again.',
  sent: 'Runs on COROS',
  sentLater: (day: string): string => 'Runs go to COROS on ' + day,
  takeOff: 'Take off COROS',
  blocked: 'Exit your last plan in COROS first.',
  showHow: 'Show me how',
  other: 'Another plan is on COROS',
  otherText: (name: string): string => name + ' covers the same days.',
  otherSend: 'Send anyway',
  otherKeep: 'Cancel',
  openCoros: 'Open COROS',
  // The record screen (D359 Amendment 4).
  toWatch: 'Send runs to watch',
  lost: 'Can\'t reach COROS',
  again: 'Sign in to COROS again',
  askTitle: 'Send your runs to COROS',
  askText: 'Every run left in your program.',
  notNow: 'Not now',
  doneTitle: 'Your runs are on COROS',
  doneText: 'Your watch shows the next week of runs.',
  done: 'Done',
  close: 'Close',
} as const;

/** The quiet line under a run card's done row while its numbers are a watch's (FromWatch.tsx). */
export const FROM_WATCH = 'From your watch';

/** Why a run was not placed, in one short sentence. */
export const WATCH_WHY: Record<WatchWhy, string> = {
  logged: 'You logged this run already.',
  splits: 'This session needs its splits.',
  noRun: 'No run on this day.',
  skipped: 'You skipped this run.',
  indoor: 'Indoor runs are logged by hand.',
};

/** How many of the last runs the block lists. */
export const WATCH_LISTED = 5;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** A date as the block names it: "Fri, Nov 20". The date as stored where it is not one. */
export function watchDay(date: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return date;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
}

/** A run in one line, as its card's done row names it: the day, the miles and the time. */
export function watchHead(r: Pick<WatchRecord, 'date' | 'seconds' | 'metres'>): string {
  return watchDay(r.date) + ' · ' + +(r.metres / METRES_PER_MILE).toFixed(2) + ' mi · ' + clock(r.seconds);
}

/** Where a run went, as the block says it. */
export function watchWhere(r: Pick<WatchRecord, 'to' | 'why'>): string {
  if (r.to === 'card') return WATCH_COPY.card;
  if (r.to === 'rest') return WATCH_COPY.rest;
  return WATCH_COPY.none + ' ' + WATCH_WHY[r.why || 'noRun'];
}

/** One listed run: a key for its row, its line, and where it went. */
export interface WatchLine { id: string; head: string; where: string }

/** What the block draws. */
export interface WatchBlock {
  /** The state in one line. */
  note: string;
  /** The one button's word: Set it up until the watch is set up, Open after. Both open the guided setup. */
  button: string;
  /** The last runs read, newest first. */
  runs: WatchLine[];
}

/**
 * The block from the kept state. `asked` is iOS's own word on whether its Health sheet was shown to this app on this
 * phone: a backup loaded on a new phone brings the day connected with it and not that word, and the block then
 * reads not set up, since nothing can be read until iOS has asked. `check` is what the last check found (the shell
 * keeps it in memory): runs from the watch's app are counted on the line; with none, the line waits for a first run
 * until one is listed.
 */
export function watchBlock(state: WatchState, asked = true, check: WatchCheck | null = null): WatchBlock {
  if (!setUp(state.since, asked)) return { note: WATCH_COPY.off, button: WATCH_COPY.setUp, runs: [] };
  const runs = state.runs.slice(0, WATCH_LISTED).map((r) => ({ id: r.ids.join('+'), head: watchHead(r), where: watchWhere(r) }));
  const found = check && check.found > 0 ? WATCH_COPY.found(check.found) : runs.length ? '' : WATCH_COPY.waiting;
  return { note: state.source + WATCH_COPY.via + found, button: WATCH_COPY.open, runs };
}

/** COROS is the watch, and the watch is set up. */
export const corosWatch = (state: WatchState, asked: boolean): boolean => setUp(state.since, asked) && state.source.trim().toLowerCase() === 'coros';

/** The COROS row under the block (D354): Sign in to COROS, or signed in with Sign out. */
export interface CorosRow {
  /** The line beside the button: signed in, or the last sign in failed. Empty with neither. */
  note: string;
  /** The button's word. */
  button: string;
  /** What the button does. */
  does: 'in' | 'out';
}

/**
 * The row, only while COROS is the watch and the watch is set up, on a build that can sign in. `signedIn` is null
 * until the Keychain has answered: no row until then. `failed` is the last sign in's word.
 */
export function corosRow(state: WatchState, asked: boolean, can: boolean, signedIn: boolean | null, failed = false): CorosRow | null {
  if (!can || signedIn === null || !corosWatch(state, asked)) return null;
  if (signedIn) return { note: WATCH_COPY.corosIn, button: WATCH_COPY.corosOut, does: 'out' };
  return { note: failed ? WATCH_COPY.corosFailed : '', button: WATCH_COPY.coros, does: 'in' };
}

/** The taps that exit a plan in the COROS app: no tool of COROS's ends one (P-SENDTOWATCH item 8). */
export const TAKE_OFF_TAPS = ['Training Calendar', 'The three dots', 'In Progress', 'Your plan', 'The three dots, then Exit'] as const;

/** Send to watch on the COROS row, while signed in (P-SENDTOWATCH item 1). */
export interface SendRow {
  /** The quiet line, or empty. */
  note: string;
  /** The line beside the green dot once it is on, or empty. */
  on: string;
  button: string;
  /** The one ink pill of the card. */
  ink: boolean;
  does: 'send' | 'off';
}

/** What the row draws, or null where there is nothing to send: the card is then as it was before Send to watch. */
export function sendRow(view: SendView, busy = false, failed = false): SendRow | null {
  if (view.kind === 'none') return null;
  if (view.kind === 'offer') return { note: failed ? SEND_COPY.sendFailed : WATCH_COPY.corosIn, on: '', button: busy ? SEND_COPY.sending : SEND_COPY.send, ink: true, does: 'send' };
  if (view.kind === 'blocked') return { note: SEND_COPY.blocked, on: '', button: SEND_COPY.showHow, ink: false, does: 'off' };
  return { note: '', on: view.kind === 'later' ? SEND_COPY.sentLater(watchDay(view.on)) : SEND_COPY.sent, button: SEND_COPY.takeOff, ink: false, does: 'off' };
}

/** Send to watch on the record screen, under Start (D359 Amendment 4, docs/design/send-to-watch-record.html). */
export interface SendFoot {
  /** The button before the runs are on COROS, the bare line with the dot after, the red pill when COROS signed the athlete out. */
  look: 'button' | 'line' | 'warn';
  /** `beat` pulses green, `ring` is gone out, `red` is signed out, `gray` waits for COROS's first answer. */
  dot: 'beat' | 'ring' | 'red' | 'gray' | null;
  word: string;
  /** A quiet line over it, or empty. */
  note: string;
  does: 'send' | 'menu' | 'signIn' | 'takeOff';
}

/** What stands under Start, or null where there is nothing to send. */
export function sendFoot(view: SendView, link: SendLink, busy = false, failed = false): SendFoot | null {
  if (view.kind === 'none') return null;
  if (view.kind === 'offer') return { look: 'button', dot: null, word: busy ? SEND_COPY.sending : SEND_COPY.toWatch, note: failed ? SEND_COPY.sendFailed : '', does: 'send' };
  if (link === 'out') return { look: 'warn', dot: 'red', word: SEND_COPY.again, note: '', does: 'signIn' };
  if (view.kind === 'blocked') return { look: 'line', dot: null, word: SEND_COPY.blocked, note: '', does: 'takeOff' };
  if (link === 'refused') return { look: 'line', dot: 'ring', word: SEND_COPY.sendFailed, note: '', does: 'send' };
  if (link === 'silent') return { look: 'line', dot: 'ring', word: SEND_COPY.lost, note: '', does: 'menu' };
  return { look: 'line', dot: link === 'live' ? 'beat' : 'gray', word: view.kind === 'later' ? SEND_COPY.sentLater(watchDay(view.on)) : SEND_COPY.sent, note: '', does: 'menu' };
}
