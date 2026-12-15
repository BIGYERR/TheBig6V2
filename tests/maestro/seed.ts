// The seeded phone the Maestro flows start from (MIGRATION.md section 3.3, decision 23): a program made the Expo
// app's own way (its wizard's writer, frontends/native/src/wizard/wizard-writes.ts finishGenerate, over core's
// store), so it stands once the old page is gone. Nothing of the old page is read.
//
// The program is The Half Manny's choices (tests/program-print.js fixtures, typed here so the seed reads no page), built
// "just building fitness" so no race date in the past pins it, made on the Monday on or before a week back (madeAt).
// Launched today, the strip holds the program's second or third week, whatever day the flow runs on: its Sunday and
// Wednesday are rest days, its Tuesday holds a timed recovery run, its Thursday a lift day that opens the deck.
//
// Usage, from tests/, with the app stopped:
//   node --no-warnings --import ./measure/native-deck-popups_resolve.mjs maestro/seed.ts <store> [now]
// <store> is Documents/SQLite/iron-asylum-state in the app's data container (maestro/run.mjs finds it). Every key in
// it is removed first. `now` (a local date and time, 2026-12-13T20:00:00) stands for this Mac's clock.
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { finishGenerate } from '../../frontends/native/src/wizard/wizard-writes.ts';
import { sqliteTestStore } from '../support/sqlite-kv.ts';

/** Runs `fn` with this process's clock pinned to an instant, then puts the clock back. */
function atInstant<T>(ms: number, fn: () => T): T {
  const Real = Date;
  class Pinned extends Real {
    constructor(...a: unknown[]) { if (a.length === 0) super(ms); else super(...(a as [number])); }
    static override now(): number { return ms; }
  }
  (globalThis as { Date: DateConstructor }).Date = Pinned as unknown as DateConstructor;
  try { return fn(); } finally { (globalThis as { Date: DateConstructor }).Date = Real; }
}

/** The Half Manny's choices, as tests/program-print.js fixtures.HALF_MANNY holds them, with no race date. */
export const SEED_DRAFT = {
  name: 'THE HALF MANNY', primaryPath: 'event', cardioTypes: ['run'],
  cardioGoals: { run: { id: 'run_half', label: 'Half Marathon', mileBestMins: '10', mileBestSecs: '30', baselineDist: '5', baseline: '5mi' } },
  eventTargeted: false, liftingFocus: 'support_prevention', experience: 'intermediate', ageBracket: '18-35', equipment: 'crossfit',
  unit: 'lbs', restDays: ['sun', 'wed'], days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], bench: 135, squat: 155, deadlift: 185, seed: 76308,
};

/**
 * The Monday on or before a week before `now`, five minutes after midnight: the program is in its second week, so
 * This Week's strip (Sunday to Saturday, holding today) starts on a Sunday inside the program and never after today.
 * That Sunday is a rest day a session can be moved onto (the rest sheet refuses a day still ahead).
 */
export function madeAt(now: Date): Date {
  const made = new Date(now);
  made.setDate(made.getDate() - 7);
  made.setDate(made.getDate() - ((made.getDay() + 6) % 7));
  made.setHours(0, 5, 0, 0);
  return made;
}

/** Every key of the store removed, the seeded program made in it at `made`. Returns the program's id and length. */
export function seedStore(path: string, made: Date): { id: string; weeks: number; keys: number } {
  mkdirSync(dirname(path), { recursive: true });
  const store = sqliteTestStore(path);
  for (const k of store.keys()) store.remove(k);
  const draft = JSON.parse(JSON.stringify(SEED_DRAFT)) as Record<string, unknown>;
  const failed = { overlay: () => { throw new Error('an overlay failed'); }, freeze: () => { throw new Error('the freeze failed'); }, rebuild: () => { throw new Error('the rebuild failed'); } };
  const { prog } = atInstant(made.getTime(), () => finishGenerate(store, draft as never, made.getTime(), failed as never));
  return { id: String((prog as { id: string }).id), weeks: Number((prog as { totalWeeks: number }).totalWeeks), keys: store.keys().length };
}

if (process.argv[1] && process.argv[1].endsWith('seed.ts')) {
  const path = process.argv[2];
  if (!path) { console.error('usage: maestro/seed.ts <store> [now]'); process.exit(2); }
  const now = process.argv[3] ? new Date(process.argv[3]) : new Date();
  const made = madeAt(now);
  const r = seedStore(path, made);
  console.log('seed: program ' + r.id + ', ' + r.weeks + ' weeks, made ' + made.toString() + ', ' + r.keys + ' keys in ' + path);
}
