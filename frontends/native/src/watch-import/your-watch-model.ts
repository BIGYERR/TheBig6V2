// The Your watch block's words and what it draws (MIGRATION.md phase 4; D292 P-WATCHIMPORT item 5 with Amendment 3,
// docs/decisions/watch-import.md, the build cut in two): the plain block of the read session. Its state in one line,
// Allow until iOS's sheet has been answered, then the last runs read and where each went. The guided setup (the
// second session) builds on it; nothing here sets a watch up.
import { METRES_PER_MILE } from '@ia/core';

import { clock } from '../this-week/week-view-model';
import type { WatchRecord, WatchState, WatchWhy } from './watch-store';

/** The block's words. Where a run went and why not are D292's own; a skipped run and an indoor run are this build's. */
export const WATCH_COPY = {
  label: 'Your watch',
  off: 'Not set up. Runs from your watch can fill your run cards by themselves.',
  allow: 'Allow',
  via: ' through Apple Health.',
  waiting: ' Waiting for your first run.',
  refused: 'Health did not open. Try again.',
  card: 'On your run card.',
  rest: 'On your rest day.',
  none: 'Not placed.',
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
  /** Allow shows until iOS's sheet has been answered. */
  allow: boolean;
  /** The last runs read, newest first. */
  runs: WatchLine[];
}

/**
 * The block from the kept state. `asked` is iOS's own word on whether its Health sheet was shown to this app on this
 * phone: a backup loaded on a new phone brings the day connected with it and not that word, and the block then
 * offers Allow again, since nothing can be read until iOS has asked.
 */
export function watchBlock(state: WatchState, asked = true): WatchBlock {
  if (!state.since || !asked) return { note: WATCH_COPY.off, allow: true, runs: [] };
  const runs = state.runs.slice(0, WATCH_LISTED).map((r) => ({ id: r.ids.join('+'), head: watchHead(r), where: watchWhere(r) }));
  return { note: state.source + WATCH_COPY.via + (runs.length ? '' : WATCH_COPY.waiting), allow: false, runs };
}
