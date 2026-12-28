// A phone an athlete joins a race plan on: the wizard's own Generate over a store, on a pinned Monday, 2026-08-31, with
// the race counted back to the week each case joins on, and the readers the tests of a race program share (the entry
// gate, D357 A6, and more miles, D357 A7).
import assert from 'node:assert/strict';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { type Draft, newDraft } from '../../frontends/native/src/wizard/wizard-readers.ts';
import { beginGenerate, finishGenerate } from '../../frontends/native/src/wizard/wizard-writes.ts';

export const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const WEEKS: Record<string, number> = { run_5k: 8, run_10k: 8, run_half: 14, run_marathon: 18 };
export const MONDAY = '2026-08-31';
export const boom = { overlay: () => assert.fail('an overlay failed'), freeze: () => assert.fail('the freeze failed'), rebuild: () => assert.fail('the rebuild failed') };
export const J = JSON.stringify;

export function atInstant<T>(ms: number, fn: () => T): T {
  const Real = Date;
  class Pinned extends Real {
    constructor(...a: unknown[]) { if (a.length === 0) super(ms); else super(...(a as [number])); }
    static override now(): number { return ms; }
  }
  (globalThis as { Date: DateConstructor }).Date = Pinned as unknown as DateConstructor;
  try { return fn(); } finally { (globalThis as { Date: DateConstructor }).Date = Real; }
}
export const at = (iso: string, hour = 9): number => { const [y, m, d] = iso.split('-').map(Number); return new Date(y!, m! - 1, d!, hour).getTime(); };
export const plus = (iso: string, days: number): string => { const [y, m, d] = iso.split('-').map(Number), x = new Date(y!, m! - 1, d! + days); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };

/** A draft whose race is the Sunday that puts the week of MONDAY at plan week `week`; the answers as typed, or blank. */
export function draftOf(goal: string, week: number, answer: string, over: Partial<Draft> = {}, weekly = ''): Draft {
  return { ...newDraft(new Date(at(MONDAY))), name: 'GATE', primaryPath: 'event', cardioTypes: ['run'], liftingFocus: 'support_strength', restDays: ['wed'], startDate: MONDAY,
    raceDate: plus(MONDAY, (WEEKS[goal]! - week) * 7 + 6), eventTargeted: true, bench: 135, squat: 155, deadlift: 185, seed: 1013,
    cardioGoals: { run: { id: goal, label: goal, mileBestMins: '8', mileBestSecs: '00', baseline: answer && answer + ' mi', ...(answer ? { baselineDist: answer } : {}), ...(weekly ? { weekMiles: weekly } : {}) } }, ...over };
}
export interface Phone { store: StateStore; prog: any; now: number }
export function open(goal: string, week: number, answer: string, over: Partial<Draft> = {}, day = MONDAY, weekly = ''): Phone {
  const store = memoryStore(), now = at(day);
  // Both halves of Generate, as the phone runs them: the first writes the plan's length on the config.
  const d = draftOf(goal, week, answer, over, weekly);
  return { store, now, prog: atInstant(now, () => { beginGenerate(d, new Date(now)); return finishGenerate(store, d, now, boom); }).prog };
}
export const stored = (s: StateStore): any => JSON.parse(s.get('ia_programs')!)[0];
export const launch = (s: StateStore, day: string): any => atInstant(at(day), () => liveProgram(s, at(day), boom));

export const runs = (p: any, w: number): any[] => ISO.map((d) => p.weeks[w][d]?.cardio).filter((c) => c && c.type === 'run');
export const long = (p: any, w: number): any => runs(p, w).find((c) => /^Long Run/.test(c.subtype));
export const speed = (p: any, w: number): string[] => runs(p, w).filter((c) => /^Speed Run/.test(c.subtype)).map((c) => c.detail.split('\n')[0]);
export const easy = (p: any, w: number): number[] => runs(p, w).filter((c) => /^Recovery Run/.test(c.subtype)).map((c) => c.dose.mins);
/** The long run as its card prints it: '4 mi', or '120 min'. */
export const says = (c: any): string => (c.dose.k === 'dist' ? c.dose.mi + ' mi' : c.dose.mins + ' min');
export const from = (p: any, w: number): number[] => Array.from({ length: p.totalWeeks - w }, (_, i) => w + i);
export const longs = (p: any, w: number): string => from(p, w).map((k) => says(long(p, k)).replace(/ mi$/, '')).join(', ');
