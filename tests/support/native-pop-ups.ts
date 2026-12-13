// The Expo app's pop-ups, held to the pop-ups the old page raised (tests/integration/native-pop-ups.test.ts and the
// sweep of that name; MIGRATION.md phase 3, the deck's fourth session; docs/decisions/swipe-deck.md, the pop-ups'
// entry). The walkers' freeze (MIGRATION.md section 6, decision 28): what the page raised and stored at every step is
// on the walk's tape (support/walk-tape.ts), and this file runs the Expo app's side alone.
//
//   the page   today's own functions, run on the page of a test phone (support/native-pop-ups-page.ts): the launch's
//              timer, the reminder's button through its own handler code, the deck's Mark the day done. Driven only
//              under UPDATE_WALKS=page, where every comparison below is made live and recorded.
//   the beta   frontends/native/src/pop-up/pop-ups.ts over its own SQLite store and the grid its own launch handed
//              back.
//
// After every step the two stores hold every ia_ key equal, value for value, with no family left out, and each
// pop-up raised is the same pop-up, whole: its tier, icon, kicker, line, sub line, stats, buttons with their handler
// code, classes and confetti count. The two apps draw their random lines from the same pinned sequence, in the same
// order. What the Expo side starts from (the program's plan, the phone's keys once, each launch's date and instant)
// is on the tape whole.
import assert from 'node:assert/strict';
import type { Cfg } from '@ia/core';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { type DeckProgram, deckView } from '../../frontends/native/src/deck/deck-screen.ts';
import { type Session, markDay } from '../../frontends/native/src/deck/deck-writes.ts';
import type { PopView } from '../../frontends/native/src/pop-up/pop-up-model.ts';
import { type PopCall, type PopSession, type Reminder, fireCompletionPopup, maybeShowReminder, popOf, resolveReminder } from '../../frontends/native/src/pop-up/pop-ups.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { sqliteTestStore } from './sqlite-kv.ts';
import type { PagePhone, Tape } from './walk-tape.ts';

const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
export const held = (s: StateStore): Record<string, string> => Object.fromEntries(s.keys().filter((k) => k.startsWith('ia_')).sort().map((k) => [k, s.get(k)!]));
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/** One pop-up the page raised, as the Angular PopUp would show it. */
export interface Raised { tier: string; view: unknown }
/** What the page did during one step: the pop-ups it raised and the toasts it showed, in order. */
export interface PageStep { raised: Raised[]; toasts: string[] }
/** The plan of a program's life, as the page holds it: its first whole week, its Monday, its weeks, its scheduled days from that week on. */
export interface LifePlan { first: number; start: string; total: number; days: { week: number; d: string }[] }

/** The page's half, as these walks call it (support/native-pop-ups-page.ts; null when the walk runs from its record). */
export interface PopUpsPage {
  /** The page's Math.random set to the start of the sequence `seed` names. */
  seedPage(P: any, seed: number): void;
  /** `step` run on the page, then its queued timers: the pop-ups raised and the toasts shown meanwhile. */
  during(P: any, step: () => void): PageStep;
  /** The reminder's Done or Skip, through the button's own handler code. */
  pressReminder(P: any, reminder: Raised, done: boolean): void;
  /** Mark the day done as deck.ts markDay writes it, with the pop-up that follows. */
  markDayDone(P: any, week: number, dayKey: string, title: string, rpe: number | null, notes: string): void;
  /** A phone just set up with a program, for a life. */
  lifePhone(cfg: Cfg, createdAt: string): any;
  lifePlan(P: any, createdAt: string): LifePlan;
  /** The phone launched `days` after the plan's Monday at `time`: the date it launched at and its instant. */
  lifeLaunch(P: any, start: string, days: number, time: string): { when: string; now: number };
}
/** Both sides of a walk: its tape, the page's half and the page's phone (both null from the record). */
export interface Pop { T: Tape; PAGE: PopUpsPage | null; P: PagePhone | null }

/** The pinned sequence both apps draw from (the one support/stored-state.ts pins a launch to, from any seed). */
export function lcg(seed: number): () => number {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
/** Both apps set to the start of one sequence: the page's Math.random, and the draw handed to the beta. */
export function seedBoth(X: Pop, seed: number): () => number {
  if (X.PAGE) X.PAGE.seedPage(X.P, seed);
  return lcg(seed);
}

/** The beta's pop-up for a call, as plain data, held to the one the page raised: its tier and the pop-up, whole. */
export function sameView(X: Pop, s: PopSession, call: PopCall, now: Date, random: () => number, page: () => Raised | undefined, what: string): PopView {
  const view = plain(popOf(s, call, now, random));
  X.T.same(what + ': the pop-up, whole', { tier: call.tier, view }, () => {
    const p = page();
    assert.ok(p, what + ': the beta raises a ' + call.tier + ' pop-up and today\'s raises none');
    return { tier: p.tier, view: p.view };
  });
  return view;
}
export function sameKeys(X: Pop, store: StateStore, what: string): void {
  X.T.sameStore(what, held(store), () => X.P!.dump());
}

/** What the comparisons held. */
export interface PopTally {
  launches: number; reminders: number; longGaps: number; done: number; skipped: number; left: number; marks: number; checks: number;
  tiers: Record<string, number>; lines: Record<string, number>; mornings: number;
}
export const popTally = (): PopTally => ({ launches: 0, reminders: 0, longGaps: 0, done: 0, skipped: 0, left: 0, marks: 0, checks: 0, tiers: {}, lines: {}, mornings: 0 });
const bump = (m: Record<string, number>, k: string): void => { m[k] = (m[k] || 0) + 1; };
const LONG_GAP = 'More than a week off. Mark what happened, then ease back in. First sessions back at reduced effort. Never chase missed work.';

/** A reminder both apps raised: the beta's, and the page's own (null from the record), whose button the page presses. */
export interface Asked { r: Reminder; view: PopView; page: Raised | null }

/**
 * The reminder a launch raises, on both apps: the page's queued timers run (the launch's own, 600 ms), the beta asks
 * its own port, and the two raise the same pop-up or none. Returns the beta's reminder, with the page's.
 */
export function sameReminder(X: Pop, s: PopSession, now: Date, random: () => number, tally: PopTally | null, what: string): Asked | null {
  const page = X.PAGE ? X.PAGE.during(X.P, () => {}) : null;
  const r = maybeShowReminder(s, now, random);
  X.T.same(what + ': the pop-ups the launch raised', r ? 1 : 0, () => page!.raised.length);
  let view: PopView | null = null;
  if (r) {
    view = sameView(X, s, r.call, now, random, () => page!.raised[0], what + ', the reminder');
    if (tally) { tally.reminders++; if (view.msg === LONG_GAP) tally.longGaps++; bump(tally.tiers, 'reminder'); bump(tally.lines, view.msg); }
  }
  sameKeys(X, s.store, what + ', after the reminder');
  if (tally) tally.checks++;
  return r && view ? { r, view, page: page ? page.raised[0]! : null } : null;
}

/** The reminder answered on both apps: the page through the button's own handler code, the beta through its port. */
export function answerReminder(X: Pop, s: PopSession, asked: Asked, done: boolean, now: Date, random: () => number, tally: PopTally | null, what: string): void {
  // The button the page presses is the one the beta drew: the pop-up was held equal, whole, when it was raised.
  assert.equal(asked.view.actions[done ? 0 : 1]!.label, done ? '✓ Done' : '✕ Skip', what + ': the button');
  const page = X.PAGE ? X.PAGE.during(X.P, () => X.PAGE!.pressReminder(X.P, asked.page!, done)) : null;
  const toast = resolveReminder(s, asked.r.week, asked.r.dayKey, asked.r.title, done ? 'complete' : 'skipped', now.getTime());
  X.T.same(what + ': the toast', [toast], () => page!.toasts);
  if (done) {
    const call = fireCompletionPopup(s, asked.r.week, asked.r.dayKey, now);
    const v = sameView(X, s, call, now, random, () => page!.raised[0], what + ', Done');
    if (tally) { bump(tally.tiers, call.tier); bump(tally.lines, v.msg); }
  }
  if (page) assert.equal(page.raised.length, done ? 1 : 0, what + ': Done raises the completion pop-up, Skip raises none');
  sameKeys(X, s.store, what + ', after the answer');
  if (tally) { tally.checks++; if (done) tally.done++; else tally.skipped++; }
}

/** Mark the day done as the deck does (deck.ts markDay; deck-writes.ts markDay), with the pop-up that follows, on both. */
export function markBoth(X: Pop, s: PopSession, week: number, dayKey: string, title: string, rpe: number | null, notes: string, nowMs: number, random: () => number, tally: PopTally | null, what: string): PopView {
  const now = new Date(nowMs);
  const page = X.PAGE ? X.PAGE.during(X.P, () => X.PAGE!.markDayDone(X.P, week, dayKey, title, rpe, notes)) : null;
  markDay({ store: s.store, prog: s.prog as unknown as DeckProgram, week, dayKey } as Session, title, rpe, notes, nowMs);
  if (page) assert.equal(page.raised.length, 1, what + ': Mark the day done raises one pop-up');
  const call = fireCompletionPopup(s, week, dayKey, now);
  const v = sameView(X, s, call, now, random, () => page!.raised[0], what + ', Mark the day done');
  sameKeys(X, s.store, what + ', after Mark the day done');
  if (tally) { tally.marks++; tally.checks++; bump(tally.tiers, call.tier); bump(tally.lines, v.msg); }
  return v;
}

/**
 * One program from its first whole week to the day after its last: every scheduled day opened on both apps at its own
 * date, some in the morning, except every seventh, which is not opened, and two whole weeks, which are not either.
 * At each launch the reminder is compared and, when raised, answered: Done three times in five, Skip once, left alone
 * once (the last day's is always Done, which is the season on a program whose last day opens no deck). A day whose
 * deck opens is then marked done through it. The beta's store is its own from the first day: it is never copied from
 * the page again, only compared with it. Returns the beta's store, the id of the program its last launch handed
 * back, and the page's phone (null from the record).
 */
export function popLife(T: Tape, PAGE: PopUpsPage | null, cfg: Cfg, createdAt: string, tally: PopTally): { P: PagePhone | null; store: StateStore; id: string } {
  const P: PagePhone | null = PAGE ? PAGE.lifePhone(cfg, createdAt) : null;
  const X: Pop = { T, PAGE, P };
  const { first, start, total, days } = T.input('the program\'s plan: its first whole week, its weeks and its scheduled days', () => PAGE!.lifePlan(P, createdAt));
  const store = sqliteTestStore();
  for (const [k, v] of Object.entries(T.inputStore('the phone\'s keys', () => P!.dump()))) store.set(k, v);
  const last = days[days.length - 1]!;
  const gap = first + Math.min(4, Math.max(1, total - first - 3));
  let seed = 7, asked = 0, id = '';
  const told = { overlay: 0, freeze: 0, rebuild: 0 };
  const report = { overlay: () => { told.overlay++; }, freeze: () => { told.freeze++; }, rebuild: () => { told.rebuild++; } };

  /** One launch on both apps, the reminder and its answer; then the day marked, where one is given and its deck opens. */
  const launch = (offset: number, time: string, day: { week: number; d: string } | null, n: number): void => {
    const { when, now: nowMs } = T.input('the launch', () => PAGE!.lifeLaunch(P, start, offset, time));
    const what = 'the launch at ' + when;
    const now = new Date(nowMs);
    const grid = liveProgram(store, nowMs, report);
    assert.ok(grid, what + ': the beta\'s launch hands back the program');
    sameKeys(X, store, what);
    T.same(what + ': the program each launch hands back', plain(grid), () => plain(P!.prog));
    id = (grid as unknown as { id: string }).id;
    const s: PopSession = { store, prog: grid as PopSession['prog'] };
    const random = seedBoth(X, seed = (seed * 69069 + 1) % 4294967296);
    tally.launches++;
    const r = sameReminder(X, s, now, random, tally, what);
    if (r) {
      const isLast = r.r.week === last.week && r.r.dayKey === last.d;
      const k = asked++ % 5;
      if (isLast || k < 3) answerReminder(X, s, r, true, now, random, tally, what);
      else if (k === 3) answerReminder(X, s, r, false, now, random, tally, what);
      else tally.left++;
    }
    if (!day) return;
    const view = deckView(store, grid as unknown as DeckProgram, day.week, day.d, nowMs);
    if (!view || view.dayDone) return;
    markBoth(X, s, day.week, day.d, view.title, n % 3 === 0 ? 6 + (n % 4) : null, n % 4 === 0 ? 'Felt strong, day ' + n : '', nowMs, random, tally, what + ', week ' + day.week + ' ' + day.d);
  };

  days.forEach((x, g) => {
    if (x.week === gap || x.week === gap + 1) return;
    if (g % 7 === 5) return;
    const morning = g % 4 === 1;
    if (morning) tally.mornings++;
    launch(7 * (x.week - 1) + DAYS.indexOf(x.d), morning ? '06:40' : '18:00', x, g);
  });
  // The day after the last scheduled day, and the day after that: the last day's reminder, then nothing left to ask.
  const end = 7 * (last.week - 1) + DAYS.indexOf(last.d);
  launch(end + 1, '09:00', null, 0);
  launch(end + 2, '09:00', null, 0);
  assert.deepStrictEqual(told, { overlay: 0, freeze: 0, rebuild: 0 }, 'no launch of the beta reported a failure');
  return { P, store, id };
}
