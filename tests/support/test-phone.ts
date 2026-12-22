// A test phone for the day edit rulings (D303, D304, D305, D309): a fresh SQLite store, the program made by the
// wizard's own build on 2026-08-29 (New York), each launch the app's own, each tap the app's own writer. The rulings'
// re-measure built its programs the same way (tests/measure/day-edits_native-recheck.ts).
process.env['TZ'] = 'America/New_York';
import { getWeekMonday } from '@ia/core/engine/calendar.ts';
import { readDayLogs } from '@ia/core/engine/state-day-log.ts';
import { readCompleted } from '@ia/core/engine/state-day-status.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { sqliteTestStore } from './sqlite-kv.ts';
import { dayCards, freshFields, movesOf } from '../../frontends/native/src/deck/deck-screen.ts';
import { type Session, markDay, tapLog } from '../../frontends/native/src/deck/deck-writes.ts';
import { typeLoad, typeRep } from '../../frontends/native/src/deck/set-fields.ts';
import { type MoveView, type RestDraft, restView } from '../../frontends/native/src/rest-sheet/rest-sheet-model.ts';
import { touchedDays } from '../../frontends/native/src/rest-sheet/rest-writes.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { finishGenerate } from '../../frontends/native/src/wizard/wizard-writes.ts';

export const ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const J = JSON.stringify;
const CREATED = new Date('2026-08-29T09:00:00').getTime();
const failed = { overlay: () => { throw new Error('an overlay failed'); }, freeze: () => { throw new Error('the freeze failed'); }, rebuild: () => { throw new Error('the rebuild failed'); } };

/** The clock pinned at an instant while fn runs: the wizard's build and the launch read `new Date()`. */
function atInstant<T>(ms: number, fn: () => T): T {
  const Real = Date;
  class Pinned extends Real {
    constructor(...a: unknown[]) { if (a.length === 0) super(ms); else super(...(a as [number])); }
    static override now(): number { return ms; }
  }
  (globalThis as { Date: DateConstructor }).Date = Pinned as unknown as DateConstructor;
  try { return fn(); } finally { (globalThis as { Date: DateConstructor }).Date = Real; }
}
/** A swim goal walks with a base time filled in, as the measure's did. */
const walkable = (c: any): any => (c.cardioGoals.swim ? { ...c, cardioGoals: { ...c.cardioGoals, swim: { ...c.cardioGoals.swim, baseMins: '10', baseSecs: '30' } } } : c);

export class TestPhone {
  store: StateStore = sqliteTestStore();
  prog: any;
  constructor(cfg: unknown) { this.prog = atInstant(CREATED, () => finishGenerate(this.store, JSON.parse(J(walkable(cfg))) as never, CREATED, failed)).prog; }
  get id(): string { return this.prog.id; }
  /** The instant of a program day, at an hour. */
  at(week: number, dayKey: string, hour = 9): number {
    const d = getWeekMonday(this.prog.startDate); d.setDate(d.getDate() + (week - 1) * 7 + ORDER.indexOf(dayKey)); d.setHours(hour, 0, 0, 0);
    return d.getTime();
  }
  /** The app's launch at an instant: the grid it hands back is the program in hand. */
  launch(ms: number): any { this.prog = atInstant(ms, () => liveProgram(this.store, ms, failed)); return this.prog; }
  session(week: number, dayKey: string): Session { return { store: this.store, prog: this.prog, week, dayKey }; }
  day(week: number, dayKey: string): any { return this.prog.weeks[week] && this.prog.weeks[week][dayKey]; }
  /** The deck's Log on the day's first move with a load field: two sets of 5 at 100. No status is set. */
  logFirstLift(week: number, dayKey: string, ms: number): string {
    const cards = dayCards(this.store, this.prog, week, dayKey, ms);
    const x = movesOf(cards).find((m) => m.log && m.log.load && m.log.sets)!;
    const F = freshFields(cards);
    tapLog(this.session(week, dayKey), { ...F, [x.exKey]: typeLoad(typeRep(typeRep(F[x.exKey]!, 0, '5'), 1, '5'), '100') }, x, ms);
    return x.name;
  }
  /** The deck's finish: Mark the day done. */
  finish(week: number, dayKey: string, ms: number): void { markDay(this.session(week, dayKey), this.prog.weeks[week][dayKey].title, null, '', ms); }
  /** The rest sheet's Move view on a rest day, as the screen draws it, a session picked or none. */
  move(week: number, dayKey: string, pick: string | null = null): MoveView {
    const d: RestDraft = { w: week, day: dayKey, view: 'move', pick, type: 'run', mins: '', dist: '', rpe: null, armed: false };
    return restView(d, this.prog, readCompleted(this.store, this.prog.id) as Record<string, unknown>, readDayLogs(this.store, this.prog.id) as never, touchedDays(this.store, this.prog.id)) as MoveView;
  }
  /** The first week and day with a lift on it. */
  firstTraining(): { week: number; key: string } {
    for (let w = 1; w <= this.prog.totalWeeks; w++) for (const k of ORDER) { const d = this.day(w, k); if (d && !d.rest && (d.sections || []).some((s: any) => (s.items || []).length)) return { week: w, key: k }; }
    throw new Error('no training day');
  }
}
