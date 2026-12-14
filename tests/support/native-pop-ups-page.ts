// The page's half of the Expo app's pop-up walks (tests/integration/native-pop-ups.test.ts and the sweep of that
// name; MIGRATION.md phase 3, the deck's fourth session; docs/decisions/swipe-deck.md, the pop-ups' entry), and what
// the walks not yet frozen still take from it. It goes with the old page (the walkers' freeze, MIGRATION.md section 6,
// decision 28).
//
//   the page   today's own functions, run on the page of a test phone (support/stored-state.ts): the launch's timer
//              (maybeShowReminder, 600 ms after init), resolveReminder through the button's own handler code, and
//              fireCompletionPopup. In the app popFire is the Angular PopUp's (LegacyBridge.provide), so the page's
//              is replaced here by that component's own fire(): today's popView over the page's POP_CFG, popPick and
//              popDismissText. What it would show is kept, whole.
//
// The frozen walks and the beta's side are in support/native-pop-ups.ts, which calls the functions at the foot of
// this file through its PopUpsPage only under UPDATE_WALKS=page. Every walk is frozen (slice 4), so the live
// seedBoth, sameView, sameKeys and sameReminder that compared the two apps at once are gone. `pops` stays: the page
// halves of the frozen walks (the change sheet's, the session sheet's, Random Workout's) read the pop-ups the page
// raises with it while a record is made.
import type { Cfg } from '@ia/core';
import { type PopOptions, type PopView, popView } from '../../frontends/app/src/app/screens/pop-up/pop-up-model.ts';
import { callItLog } from '../../frontends/app/src/app/screens/deck/deck-model.ts';
import { Phone, at, firstWeek } from './stored-state.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** One pop-up the page raised, as the Angular PopUp would show it. */
export interface Raised { tier: string; view: PopView }
/**
 * Every pop-up the page raises from here on, in order. The page's popFire becomes the Angular PopUp's fire(): today's
 * popView over the page's own config and pickers. A launch makes a new page, so this is asked again after each one.
 */
export function pops(P: Phone): Raised[] {
  const ctx = P.IA.ctx as Record<string, unknown>;
  if (ctx['__pops']) return ctx['__pops'] as Raised[];
  const list: Raised[] = [];
  ctx['__pops'] = list;
  ctx['__fire'] = (tier: string, opts: PopOptions | undefined): void => {
    const cfg = P.ev('POP_CFG') as Record<string, never>, icons = P.ev('ASY_ICON_PATHS') as object;
    const pick = P.ev('popPick') as (t: string, w: number | undefined, d: string | undefined) => string, dismiss = P.ev('popDismissText') as () => string;
    list.push({ tier, view: plain(popView(tier, opts ? plain(opts) : opts, {
      tier: (n) => cfg[n], isIcon: (n) => Object.prototype.hasOwnProperty.call(icons, n), pick: (t, w, d) => pick(t, w, d), dismissText: () => dismiss(),
    })) });
  };
  P.ev('popFire=function(tier,opts){__fire(tier,opts);};');
  return list;
}

// ── The page's half of the frozen walks (the walkers' freeze, MIGRATION.md section 6, decision 28) ───────────────────
// What support/native-pop-ups.ts calls through its PopUpsPage, only under UPDATE_WALKS=page: each step made on the
// page alone, with what it raised and showed handed back for the tape to compare and record.

/** The page's Math.random set to the start of the sequence `seed` names (seedBoth's first line). */
export function seedPage(P: Phone, seed: number): void {
  P.ev(`Math.random=(function(){var s=${seed};return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296;};})();`);
}
/** `step` run on the page, then its queued timers: the pop-ups raised and the toasts shown meanwhile. */
export function during(P: Phone, step: () => void): { raised: Raised[]; toasts: string[] } {
  const list = pops(P), n0 = list.length, t0 = P.toasts.length;
  step();
  P.settle();
  return { raised: list.slice(n0), toasts: P.toasts.slice(t0) };
}
/** The reminder's Done or Skip, through the button's own handler code (answerReminder's page line). */
export function pressReminder(P: Phone, reminder: { view: unknown }, done: boolean): void {
  P.ev((reminder.view as PopView).actions[done ? 0 : 1]!.onclick);
}
/** Mark the day done as deck.ts markDay writes it, with the pop-up that follows (markBoth's page lines). */
export function markDayDone(P: Phone, week: number, dayKey: string, title: string, rpe: number | null, notes: string): void {
  const nowMs = P.ev('Date.now()') as number;
  P.ev(`currentWeek=${week};_setCurrentDayKey(${J(dayKey)});snapshotDay(${week},${J(dayKey)});`);
  const logs = plain(P.ev('getLogs()')) as Record<string, Record<string, unknown>>;
  const key = P.ev(`logKey(${week},${J(dayKey)})`) as string;
  logs[key] = callItLog(logs[key] as never, rpe, notes, week, nowMs) as never;
  (P.IA.ctx as Record<string, unknown>)['__logs'] = logs;
  P.ev(`saveLogs(__logs);markDayComplete(${week},${J(dayKey)},${J(title)});ruReset();renderWeekView();fireCompletionPopup(${week},${J(dayKey)});`);
}
/** A phone just set up with a program (popLife's first two lines). */
export function lifePhone(cfg: Cfg, createdAt: string): Phone {
  const P = new Phone().launch(createdAt);
  P.generate(cfg);
  return P;
}
/** The plan of a program's life: its first whole week, its Monday, its weeks, its scheduled days from that week on. */
export function lifePlan(P: Phone, createdAt: string): { first: number; start: string; total: number; days: { week: number; d: string }[] } {
  const { first, start } = firstWeek(P, createdAt);
  const total: number = P.ev('activeProg.totalWeeks');
  const days = (JSON.parse(P.ev('JSON.stringify(scheduledDays().map(function(x){return {week:x.week,d:x.d};}))') as string) as { week: number; d: string }[]).filter((x) => x.week >= first);
  return { first, start, total, days };
}
/** The phone launched `days` after the plan's Monday at `time`: the date it launched at and its instant. */
export function lifeLaunch(P: Phone, start: string, days: number, time: string): { when: string; now: number } {
  const when = at(start, days, time);
  P.launch(when);
  return { when, now: P.ev('Date.now()') as number };
}
