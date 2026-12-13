// The week freeze: a day the athlete has seen keeps its card across a reboot. Ruling D108 (V202, E14): the touched set
// reads all four stores, so a day is frozen by any store that proves the athlete saw it. ia_exw_ is a load written
// against a prescription (selectKBSize writes it and nothing else); ia_hist_ is the snapshot of the card shown.
//
// Method: the stored program's week 4 carries sentinel bytes on the probe day (mon) and the control day (thu), so a day
// rebuilt by the engine is visibly not the stored card. A reboot is the launch's own path, core's refreshStoredProgram
// (core/src/engine/state-refresh.ts), against the same store. Each store gets its own fresh store with only that key
// written, so each claim is attributable to one store (with both stores in one week either alone lifts the cut past
// both days).
//
// It runs on core's files alone, with no page booted (the OPEN split, Post-v1.1.0): the old page's refreshProgram was
// a thin caller that handed refreshStoredProgram its store and the instant, which the fixture now hands it itself.
//
// Oracle: the fixture's own stored bytes (the sentinel week written to ia_programs, the snapshot written to ia_hist_).
// The engine is never asked what the frozen card should be; one test proves the live build differs from the sentinel,
// so "frozen" is a real claim, and the control day proves a day with nothing stored still rebuilds.
import { test, vi } from 'vitest';
import assert from 'node:assert/strict';
import type { Cfg } from '@ia/core';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { exStoreKey } from '@ia/core/engine/exercise-library.ts';
import { dayStoreKey } from '@ia/core/engine/state-day-log.ts';
import { refreshStoredProgram } from '@ia/core/engine/state-refresh.ts';
import type { RefreshReport, StoredProgram } from '@ia/core/engine/state-refresh.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { progDigest } from '../support/core-engine.ts';

const TODAY = new Date(2026, 9, 11, 12, 0, 0);
const clone = (v: unknown) => JSON.parse(JSON.stringify(v));
// A recursive key sort (JSON.stringify with a key list is an allowlist at every level and would strip the sections).
function canon(v: any): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v) || 'null';
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
}
const exNamesOf = (day: any) => {
  const out: string[] = [];
  ((day && day.sections) || []).forEach((s: any) => (s.items || []).forEach((i: any) => { if (i && i.name) out.push(i.name); }));
  return out;
};

// The V202 reporter's config (PRT TING), seed pinned, undated (no race date), so no test week pin touches it.
const CFG = {
  name: 'PRT TING', primaryPath: 'event', cardioTypes: ['run'], eventTargeted: false, raceDate: '',
  liftingFocus: 'support_prevention', experience: 'intermediate', ageBracket: '18-35', equipment: 'full_gym', unit: 'lbs',
  restDays: ['sun', 'wed'], days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], bench: 185, squat: 245, deadlift: 315, seed: 24865,
  cardioGoals: { run: { id: 'run_pace_goal', label: 'Hit a Pace / Time Goal', targetDist: '1.5', paceUnit: 'mi', targetMins: '10', targetSecs: '30',
    targetTime: '10:30', mileBestMins: '8', mileBestSecs: '15', mileBestSrc: { kind: 'entered' }, baselineDist: '3', baseline: '3mi' } },
};
const WK = 4;          // a future week: the program starts this week, so the current week is 1
const PROBE = 'mon';   // the only day with a record, in each scenario
const CONTROL = 'thu'; // nothing written

// The clock every build and every launch here reads: noon on Sunday 2026-10-11.
vi.useFakeTimers({ now: TODAY, toFake: ['Date'] });
// Sunday is a rest day for this config, so the block opens on the Monday after: 2026-10-12, by the calendar.
const START = '2026-10-12';
const build = (): any => buildProgram(clone(CFG) as Cfg);
// What a failed part of the launch tells the caller; the page logged it and went on, and so does this.
const QUIET: RefreshReport = { overlay: () => {}, freeze: () => {}, rebuild: () => {} };

/** A stored program whose week WK carries sentinels, with exactly one store written for the probe day; then a reboot. */
function scenario(only: string) {
  const V = memoryStore();
  const stored = clone(build());
  stored.id = 'p_freeze_' + only;
  stored.startDate = START;
  for (const d of [PROBE, CONTROL]) {
    const day = stored.weeks[WK][d];
    day.title = 'SENTINEL ' + d.toUpperCase() + ' w' + WK;
    const first = (day.sections || []).find((s: any) => (s.items || []).length);
    if (first) first.items[0].name = 'Sentinel movement ' + d;
  }
  const SENT = clone(stored.weeks[WK]);
  V.set('ia_programs', JSON.stringify([stored]));
  V.set('ia_active', stored.id);
  let HIST: Record<string, unknown> | null = null, histKey: string | null = null;
  if (only === 'hist') {
    histKey = dayStoreKey(WK, PROBE);
    HIST = { [histKey as string]: clone(SENT[PROBE]) };
    V.set('ia_hist_' + stored.id, JSON.stringify(HIST));
  } else {
    // keyed by exercise slug through the app's one writer of that slug; the week and day live on the entry
    const exName = exNamesOf(SENT[PROBE])[0] || 'Back squat';
    const EXW = { [exStoreKey(exName)]: { name: exName, entries: [{ weight: 135, setsReps: '3x5', setsDone: [], setsW: [], week: WK, day: PROBE, ts: 1 }] } };
    V.set('ia_exw_' + stored.id, JSON.stringify(EXW));
  }
  const stores = ['ia_comp_', 'ia_logs_', 'ia_hist_', 'ia_exw_'].filter(p => V.get(p + stored.id) !== null);
  const after: any = refreshStoredProgram(V, JSON.parse(V.get('ia_programs') as string)[0] as StoredProgram, TODAY.getTime(), QUIET);
  return { SENT, HIST, histKey, after, A: (after.weeks && after.weeks[WK]) || {}, stores };
}

const LIVE = build();
const SX = scenario('exw');
const SH = scenario('hist');

test('the pinned config builds the same program twice', () => {
  // R0
  assert.equal(progDigest(build()), progDigest(LIVE));
});

test('the fixture week carries the probe day and the control day', () => {
  // R0b
  assert.ok(LIVE.weeks[WK] && LIVE.weeks[WK][PROBE] && LIVE.weeks[WK][CONTROL]);
});

test('each scenario writes exactly one store', () => {
  // R0c
  assert.deepEqual(SX.stores, ['ia_exw_']);
  assert.deepEqual(SH.stores, ['ia_hist_']);
});

test('the live build of both days differs from the stored sentinels, so a frozen day is a real claim', () => {
  // R4
  assert.notEqual(canon(LIVE.weeks[WK][PROBE]), canon(SX.SENT[PROBE]));
  assert.notEqual(canon(LIVE.weeks[WK][PROBE]), canon(SH.SENT[PROBE]));
  assert.notEqual(canon(LIVE.weeks[WK][CONTROL]), canon(SX.SENT[CONTROL]));
});

test('a logged weight alone (ia_exw_) freezes the day: the reboot keeps the stored card byte for byte', () => {
  // R1
  assert.ok(SX.A[PROBE]);
  assert.equal(canon(SX.A[PROBE]), canon(SX.SENT[PROBE]));
});

test('beside a logged weight, a day with no record is rebuilt to the live build', () => {
  // R1c
  assert.notEqual(canon(SX.A[CONTROL]), canon(SX.SENT[CONTROL]));
  assert.equal(canon(SX.A[CONTROL]), canon(LIVE.weeks[WK][CONTROL]));
});

test('a snapshot alone (ia_hist_) freezes the day to the snapshot, byte for byte', () => {
  // R2
  assert.ok(SH.A[PROBE]);
  assert.equal(canon(SH.A[PROBE]), canon((SH.HIST as Record<string, unknown>)[SH.histKey as string]));
});

test('beside a snapshot, a day with no record is rebuilt to the live build', () => {
  // R2c
  assert.notEqual(canon(SH.A[CONTROL]), canon(SH.SENT[CONTROL]));
  assert.equal(canon(SH.A[CONTROL]), canon(LIVE.weeks[WK][CONTROL]));
});

test('the week beyond the freeze cut is the live build in both scenarios', () => {
  // R5: the cut is a frontier, not a blanket
  for (const S of [SX, SH]) {
    if (S.after.weeks[WK + 1]) assert.equal(canon(S.after.weeks[WK + 1]), canon(LIVE.weeks[WK + 1]));
  }
  assert.ok(SX.after.weeks[WK + 1] || SH.after.weeks[WK + 1], 'a week after the cut exists');
});
