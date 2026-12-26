// Send to watch, the phone's half (P-SENDTOWATCH, docs/decisions/send-to-watch.md): the program's runs kept as a
// training plan on the athlete's COROS account, which COROS hands to the watch on each run's own day.
//
// WHAT IS SENT is what This Week shows: the program as a launch hands it back, so a moved day, travel, an injury and a
// new mile are in it already, less the runs skipped. Core turns a card into steps and works out what differs
// (run-steps.ts, coros-plan.ts); this file asks COROS and keeps what it took.
// NOTHING STARTS BY ITSELF. The athlete's tap turns it on. A plan the athlete exits in the COROS app is seen at the
// next look, and it goes off: it is never made again without another tap.
// WHAT IS KEPT: one key of its own, SEND_KEY. The program, and for each plan its id, its span and a mark a day. No
// token, no word of a card. It is written after each answer, so a sync cut short goes on from what COROS took.
// A PLAN MADE AND NOT KEPT (the app closed before COROS's answer came, or a new phone) is found by its name and taken
// up again, never made twice.
import {
  COROS_AHEAD_DAYS, COROS_WEEKS, type DatedRun, type LibraryPlan, type PlanSpan, type SentPlan, corosCourse, daysOn, libraryPlans, localDay,
  planChange, planEnd, planMade, planToMake, planUpdated, planWeek, plansFor, runWorkout,
} from '@ia/core';
import { readActiveProgramId } from '@ia/core/engine/state-programs.ts';
import { _progDayDate } from '@ia/core/engine/state-overlays.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { type CorosDeps, type CorosTool, corosAsk } from './coros-account';
import { type ImportProgram, dayOnDate, runSkipped } from './watch-writes';

/** The key what was sent is kept under. */
export const SEND_KEY = 'ia_coros_send';

export type SendProgram = ImportProgram & { name?: string };

export interface SendState {
  /** The athlete turned it on. */
  on: boolean;
  /** The program the plans hold. */
  prog: string | null;
  plans: SentPlan[];
  /** The program in hand does not fit the plan that is running: the athlete exits it first. */
  blocked: boolean;
}

const off = (): SendState => ({ on: false, prog: null, plans: [], blocked: false });
const isPlan = (p: unknown): p is SentPlan => {
  const v = p as Partial<SentPlan> | null;
  return !!v && typeof v.id === 'string' && typeof v.start === 'string' && typeof v.weeks === 'number' && !!v.sent && typeof v.sent === 'object';
};

export function readSend(store: StateStore): SendState {
  try {
    const v = JSON.parse(store.get(SEND_KEY) || 'null') as Partial<SendState> | null;
    if (!v || typeof v !== 'object') return off();
    return { on: v.on === true, prog: typeof v.prog === 'string' ? v.prog : null, plans: Array.isArray(v.plans) ? v.plans.filter(isPlan) : [], blocked: v.blocked === true };
  } catch { return off(); }
}
function writeSend(store: StateStore, s: SendState): void { store.set(SEND_KEY, JSON.stringify(s)); }

/** The program's runs from today on, each on its date: what This Week shows, less the skipped. */
export function runsAhead(store: StateStore, prog: SendProgram, today: string): DatedRun[] {
  const out: DatedRun[] = [];
  for (const [week, days] of Object.entries(prog.weeks || {})) for (const [key, day] of Object.entries(days || {})) {
    if (!day || day.rest || !day.cardio) continue;
    const at = _progDayDate(prog, Number(week), key), date = at && localDay(at);
    if (!date || date < today || !dayOnDate(prog, date) || runSkipped(store, prog, Number(week), key)) continue;
    const w = runWorkout(day.cardio as Parameters<typeof runWorkout>[0]);
    if (w) out.push({ date, course: corosCourse(w) });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** The program's first day, YYYY-MM-DD, rest and skipped days among them: where a plan for it opens. Today with no dates. */
function firstDay(prog: SendProgram, today: string): string {
  let first: string | null = null;
  for (const [week, days] of Object.entries(prog.weeks || {})) for (const key of Object.keys(days || {})) {
    const at = _progDayDate(prog, Number(week), key), date = at && localDay(at);
    if (date && (!first || date < first)) first = date;
  }
  return first || today;
}

/** The plan's name on COROS, which is also how a plan is found again. 90 characters is COROS's most. */
export const planName = (prog: SendProgram): string => ('The Asylum · ' + (prog.name || 'Program')).slice(0, 90);

/** What the row says (your-watch-model.ts sendRow). */
export type SendView = { kind: 'none' } | { kind: 'offer' } | { kind: 'on' } | { kind: 'later'; on: string } | { kind: 'blocked' };

/**
 * What COROS last said, for the dot on the record screen (D359 Amendment 4). `asking`: nothing yet. `live`: it answered,
 * signed in, and holds the runs. `silent`: no answer. `out`: signed out. `refused`: it answered and did not take a change.
 */
export type SendLink = 'asking' | 'live' | 'silent' | 'out' | 'refused';

export function sendView(store: StateStore, prog: SendProgram | null, today: string): SendView {
  const s = readSend(store);
  if (s.on && s.blocked) return { kind: 'blocked' };
  if (s.on && s.plans.some((p) => planEnd(p.start, p.weeks) >= today)) return { kind: 'on' };
  if (!prog) return { kind: 'none' };
  const ask = plansFor(runsAhead(store, prog, today).map((r) => r.date), today, firstDay(prog, today));
  if (ask.kind === 'none') return { kind: 'none' };
  return s.on && ask.kind === 'later' ? { kind: 'later', on: ask.on } : { kind: 'offer' };
}

/**
 * How a sync ended. `other`: a plan that is not ours is running over the same days, and COROS asks that the athlete
 * says so first. `out`: not signed in. `silent`: no answer, or one that is not known. `refused`: COROS did not take it.
 */
export type SendEnd = { kind: 'ok' } | { kind: 'other'; name: string } | { kind: 'out' } | { kind: 'silent' } | { kind: 'refused' };

/** A plan of ours found on COROS and not on this phone: every day it may hold is written again, or cleared. */
function takeUp(l: LibraryPlan, today: string): SentPlan {
  const sent: Record<string, string> = {};
  for (let d = l.start > today ? l.start : today, end = planEnd(l.start, l.weeks); d <= end; d = daysOn(d, 1)) sent[d] = '?';
  return { id: l.id, start: l.start, weeks: l.weeks, sent };
}

/**
 * The last date the first plan may hold, and the plan to make after it. Longer than one plan holds, the first gives
 * its last 4 weeks to a second, made once COROS will take it. Both null while one plan holds everything.
 */
function handOver(plans: readonly SentPlan[], runs: readonly DatedRun[], today: string): { until: string | null; second: PlanSpan | null } {
  if (plans.length > 1) return { until: daysOn(plans[1]!.start, -1), second: null };
  const one = plans[0];
  if (!one || planChange(one, runs, today, null) !== 'full') return { until: null, second: null };
  const until = planEnd(one.start, planWeek(one.start, runs[runs.length - 1]!.date) - COROS_WEEKS.least);
  return { until, second: { start: daysOn(until, 1), weeks: COROS_WEEKS.least } };
}

/** One look at COROS, and whatever the program needs sent. `turnOn` is the athlete's tap; `anyway`, their word over another plan. */
export async function syncSend(d: CorosDeps, store: StateStore, prog: SendProgram | null, now: number, turnOn = false, anyway = false): Promise<SendEnd> {
  if (!prog || (!turnOn && !readSend(store).on)) return { kind: 'ok' };
  const today = localDay(new Date(now));
  const r = await corosAsk(d, (tool) => sync(tool, store, prog, today, turnOn, anyway));
  return r === 'out' ? { kind: 'out' } : r || { kind: 'silent' };
}

async function sync(tool: CorosTool, store: StateStore, prog: SendProgram, today: string, turnOn: boolean, anyway: boolean): Promise<SendEnd> {
  const got = await tool('queryTrainingPlanLibrary', {});
  const library = got.refused ? null : libraryPlans(got.text);
  if (!library) return { kind: 'silent' };
  let s = readSend(store);
  const wasOn = s.on, runs = runsAhead(store, prog, today), name = planName(prog);

  // The plans kept that have not ended: one COROS no longer runs was exited there, and that is the athlete's word.
  const live = s.plans.filter((p) => planEnd(p.start, p.weeks) >= today);
  const still = live.filter((p) => library.some((l) => l.ours && l.id === p.id));
  if (!turnOn && still.length < live.length) { writeSend(store, { ...off(), plans: still, prog: s.prog }); return { kind: 'ok' }; }
  s = { on: wasOn, prog: s.prog, plans: still, blocked: false };
  if (!s.plans.length) {
    s.plans = library.filter((l) => l.ours && l.name === name && l.end >= today).sort((a, b) => (a.start < b.start ? -1 : 1)).map((l) => takeUp(l, today));
    s.prog = s.plans.length ? prog.id : null;
  }

  const save = (): void => { s.on = true; writeSend(store, s); };
  const make = async (span: PlanSpan): Promise<SendEnd | null> => {
    const m = planToMake(name, span, runs), a = await tool('createTrainingPlan', m.args), id = a.refused ? null : planMade(a.text);
    if (!id) return { kind: 'refused' };
    s.plans.push({ id, start: span.start, weeks: span.weeks, sent: m.sent }); s.prog = prog.id; save();
    return null;
  };
  const reach = daysOn(today, COROS_AHEAD_DAYS);

  if (!s.plans.length) {
    const ask = plansFor(runs.map((r) => r.date), today, firstDay(prog, today));
    if (ask.kind === 'none') { if (wasOn) writeSend(store, off()); return { kind: 'ok' }; }
    if (ask.kind === 'later') { s.prog = prog.id; save(); return { kind: 'ok' }; }
    const last = ask.spans[ask.spans.length - 1]!, end = planEnd(last.start, last.weeks);
    const other = library.find((l) => l.start <= end && l.end >= today);
    if (other && !anyway) return { kind: 'other', name: other.name };
    for (const span of ask.spans) if (span.start <= reach) { const bad = await make(span); if (bad) return bad; }
    return { kind: 'ok' };
  }

  const blocked = (): SendEnd => { s.blocked = true; save(); return { kind: 'ok' }; };
  const moved = s.prog !== prog.id;
  if (moved && s.plans.length > 1) return blocked();
  // A run due before the plan opens has no day on COROS, and no tool moves a plan's start.
  if (runs.length && runs[0]!.date < s.plans[0]!.start) return blocked();
  const { until, second } = handOver(s.plans, runs, today);
  for (const [i, p] of s.plans.entries()) {
    const c = planChange(p, runs, today, i === 0 ? until : null);
    if (c === 'full') return blocked();
    if (!c && !moved) continue;
    const args = c ? c.args as { planInfo: object } : { planInfo: { planId: p.id } };
    if (c) {
      const a = await tool('updateTrainingPlan', moved ? { ...args, planInfo: { ...args.planInfo, planName: name } } : args);
      if (a.refused || !planUpdated(a.text)) return { kind: 'refused' };
      s.plans[i] = { ...p, weeks: c.weeks, sent: c.sent };
    }
    s.prog = prog.id; save();
  }
  if (second && second.start <= reach) { const bad = await make(second); if (bad) return bad; }
  save();
  return { kind: 'ok' };
}

/** Whether a day from today on differs from what was sent: read off the phone alone, so it may be asked often. */
export function sendDue(store: StateStore, prog: SendProgram | null, now: number): boolean {
  const s = readSend(store);
  if (!s.on || s.blocked || !prog || prog.id !== readActiveProgramId(store)) return false;
  if (s.prog !== prog.id) return true;
  const today = localDay(new Date(now)), runs = runsAhead(store, prog, today), { until } = handOver(s.plans, runs, today);
  return s.plans.some((p, i) => {
    if (planEnd(p.start, p.weeks) < today) return false;
    const c = planChange(p, runs, today, i === 0 ? until : null);
    return c !== null && c !== 'full';
  });
}

/** Turned off on this phone, with nothing of ours on COROS (the runs were still waiting for their day). */
export function sendOff(store: StateStore): void { writeSend(store, off()); }
