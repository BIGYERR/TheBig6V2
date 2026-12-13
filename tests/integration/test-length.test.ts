// How long a dated NSW test goal's program is, and where it starts. Rulings: D106a (doGenerate writes the test pin from
// the resolved start; a stored dated test goal with no pin backfills it on boot; setProgStart re-pins), D183 (the race
// date card's sentences), D184 (P-TESTLEN: the pin holds whenever the test week is a row of Table 6, weeks 1 to 26; one
// owner, progTestPin, and one length on every surface; past week 26 the goal length builds and the card prints the
// interim sentence; (c') a start whose week holds the test is kept, and week 1 is the test week) and D187 R3 (a
// non-beginner pace goal with no mile has no anchor and doGenerate refuses it). The record is in the handoff and
// tests/measure/v207_rulings/, tests/measure/v223_rulings/.
//
// This file runs each claim on hand cells and a sample of each lattice; tests/sweeps/test-length.test.js runs the
// lattices whole (the 1,440-cell length lattice, the 120,050-point snap lattice, every (c) cell's build, start sentence
// and card) in both zones. The length and snap claims run under TZ=America/New_York and TZ=UTC: test weeks are counted
// across both 2026-11-01 (fall back) and 2027-03-14 (spring forward).
//
// Oracles, typed by hand: Monday week arithmetic on integer civil days (tests/support/test-week.js); 26, Table 6's last
// row, typed from the ruling; the ruling's After cells, sentences and toasts; dates printed by Intl in UTC from the ISO
// date, never by the app's formatter; the goal length past week 26 is what the same inputs build with no test date.
//
// What stays here needs no page (the OPEN split, Post-v1.1.0): the backfill on a launch runs on core's
// refreshStoredProgram, and the hand dates and the snap lattice's counts are date arithmetic. The wizard, the race date
// card, a start moved from the Programs card and the scan of the page's script are in
// integration/test-length-page.test.ts.
process.env.TZ = 'America/New_York';
import { test, vi } from 'vitest';
import assert from 'node:assert/strict';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { dayStoreKey } from '@ia/core/engine/state-day-log.ts';
import { refreshStoredProgram } from '@ia/core/engine/state-refresh.ts';
import type { RefreshReport, StoredProgram } from '@ia/core/engine/state-refresh.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { fixtures } from '../support/core-engine.ts';
import * as X from '../support/test-week.ts';
import * as L from '../support/test-length.ts';
import type { Cfg, Section } from '@ia/core';
const { clone, canon, own } = X;

// ── the boot backfill and setProgStart (D106a slice C, D184) ─────────────────────────────────────────────────────
// Today is pinned to Sun 2026-10-11 12:00. Dates by hand: S, the next Monday after today, is 2026-10-12; the test
// R = S + 28 = Mon 2026-11-09 is week 5 from S and week 4 from S + 7 = 2026-10-19. The fixture's goal length is 11.
const TODAY = '2026-10-11', S = '2026-10-12', S7 = '2026-10-19', R = '2026-11-09';
const PAST_START = '2026-08-31', PAST_TEST = '2026-09-28';   // S - 42 and S - 14: week 5 of that start, before today
const W15 = '2027-01-18', W14 = '2027-01-11', W28 = '2027-04-19';   // S + 98, S + 91, S + 189

test('the hand dates of the backfill are what the calendar says', () => {
  assert.equal(X.dayKey(TODAY), 'sun');
  assert.deepEqual([S, S7, R, PAST_START, PAST_TEST, W15, W14, W28].map(X.dayKey), Array(8).fill('mon'));
  assert.deepEqual([X.addDays(TODAY, 1), X.addDays(S, 7), X.addDays(S, 28), X.addDays(S, -42), X.addDays(S, -14), X.addDays(S, 98), X.addDays(S, 91), X.addDays(S, 189)],
    [S, S7, R, PAST_START, PAST_TEST, W15, W14, W28]);
  assert.deepEqual([X.handWeek(S, R), X.handWeek(S7, R), X.handWeek(PAST_START, PAST_TEST), X.handWeek(S, W15), X.handWeek(S, W14), X.handWeek(S, W28)], [5, 4, 5, 15, 14, 28]);
});

const pace = (over?: X.TestCfg) => X.prtTing(Object.assign({ raceDate: R }, over || {}));
// The clock every build and every launch here reads: noon on TODAY, as the page's was pinned.
const NOW = new Date(2026, 9, 11, 12, 0, 0);
vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
// What a failed part of the launch tells the caller; the page logged it and went on, and so does this.
const QUIET: RefreshReport = { overlay: () => {}, freeze: () => {}, rebuild: () => {} };
/**
 * A stored program in a fresh store, with a trained W1 Monday (a sentinel) proved by its ia_hist_ snapshot. `IA` holds
 * the two names the tests ask, on core's files with no page (the OPEN split, Post-v1.1.0): the engine's build, and the
 * launch, core's refreshStoredProgram handed this store and the pinned instant as the old page's refreshProgram did.
 */
function stored(cfg: X.TestCfg, startIso: string, id: string) {
  const store = memoryStore();
  const IA = {
    buildProgram: (c: X.TestCfg): any => buildProgram(c as Cfg),
    refreshProgram: (prog: unknown): any => refreshStoredProgram(store, prog as StoredProgram, NOW.getTime(), QUIET),
  };
  const p = clone(IA.buildProgram(clone(cfg)));
  p.id = id; p.startDate = startIso;
  const day = p.weeks[1].mon;
  day.title = 'SENTINEL MON w1';
  const first = (day.sections || []).find((s: Section) => (s.items || []).length); if (first) first.items[0].name = 'Sentinel movement';
  const SENT = clone(day);
  store.set('ia_programs', JSON.stringify([p]));
  store.set('ia_active', p.id);
  const h: Record<string, unknown> = {}; h[dayStoreKey(1, 'mon')] = clone(SENT);
  store.set('ia_hist_' + p.id, JSON.stringify(h));
  const read = () => JSON.parse(store.get('ia_programs')!)[0];
  return { IA, p, SENT, read };
}

test('a stored dated test goal with no pin backfills it on refresh: test week 5, 5 weeks, both pins persisted, the trained day frozen, the trial on the test day', () => {
  // C3a, C3b, C3c
  const Q = stored(pace({ _raceDateCappedWeeks: 11 }), S, 'p_c3'), pre = Q.read();
  assert.ok(!own(pre.cfg, '_testWeek') && pre.totalWeeks === 11, 'premise: no pin, 11 weeks');
  const a = Q.IA.refreshProgram(Q.read()), per = Q.read();
  assert.deepEqual([a.cfg._testWeek, a.cfg._raceDateCappedWeeks, a.totalWeeks], [5, 5, 5]);
  assert.deepEqual([per.cfg._testWeek, per.cfg._raceDateCappedWeeks], [5, 5], 'persisted');
  assert.equal(canon(a.weeks[1].mon), canon(Q.SENT), 'the trained W1 Monday is byte-identical');
  assert.notEqual(Q.IA.buildProgram(clone(pace({ _raceDateCappedWeeks: 5, _testWeek: 5 }))).weeks[1].mon.title, Q.SENT.title, 'a fresh build of that day differs, so the freeze is real');
  assert.ok(X.isTrial(a.weeks[5].mon.cardio), 'the trial on W5 Monday');
});

test('the backfill runs once: with the pin stored, moving the start a week later and refreshing keeps test week 5', () => {
  // C3d: a re-run would derive week 4.
  const Q = stored(pace({ _raceDateCappedWeeks: 11 }), S, 'p_c3');
  Q.IA.refreshProgram(Q.read());
  const p2 = Q.read(); p2.startDate = S7;
  const b = Q.IA.refreshProgram(p2);
  assert.equal(b.cfg._testWeek, 5);
  assert.equal(Q.read().cfg._testWeek, 5);
});

test('the backfill leaves an NRC program and an undated pace goal alone: no test week key, the length unchanged', () => {
  // C3e, C3f
  const N = stored(Object.assign({}, fixtures.HALF_MANNY), S, 'p_c3_nrc'), a = N.IA.refreshProgram(N.read());
  assert.ok(!own(a.cfg, '_testWeek') && !own(N.read().cfg, '_testWeek'));
  assert.equal(a.totalWeeks, N.p.totalWeeks);
  const U = stored(pace({ eventTargeted: false, raceDate: '', _raceDateCappedWeeks: 11 }), S, 'p_c3_nodate'), u = U.IA.refreshProgram(U.read());
  assert.ok(!own(u.cfg, '_testWeek') && !own(U.read().cfg, '_testWeek'));
  assert.equal(u.totalWeeks, 11);
});

test('a test already past writes nothing: no key in memory or in storage, the stored cfg bytes unchanged, 11 weeks', () => {
  // C3g
  const P = stored(pace({ raceDate: PAST_TEST, _raceDateCappedWeeks: 11 }), PAST_START, 'p_c3_past'), bytes = canon(P.read().cfg);
  const q = P.IA.refreshProgram(P.read());
  assert.ok(!own(q.cfg, '_testWeek') && !own(P.read().cfg, '_testWeek'));
  assert.equal(canon(P.read().cfg), bytes);
  assert.deepEqual([q.cfg._raceDateCappedWeeks, q.totalWeeks], [11, 11]);
});

test('a test past the 11-week goal pins its own week: week 15 builds 15 weeks with the trial on the test weekday, both pins persisted', () => {
  // C3h
  const F = stored(pace({ raceDate: W15, _raceDateCappedWeeks: 11 }), S, 'p_c3_far'), f = F.IA.refreshProgram(F.read()), fp = F.read().cfg;
  assert.deepEqual([f.cfg._testWeek, f.cfg._raceDateCappedWeeks, f.totalWeeks, fp._testWeek, fp._raceDateCappedWeeks], [15, 15, 15, 15, 15]);
  assert.ok(X.isTrial(f.weeks[15][X.dayKey(W15)].cardio));
});

test('a stored null pin with the test in week 14 of 11 re-pins to 14 and keeps the trained day frozen; in week 28, past Table 6, it stays null and writes nothing', () => {
  // C3i, C3j
  const I = stored(pace({ raceDate: W14, _testWeek: null, _raceDateCappedWeeks: 11 }), S, 'p_c3_v209'), ii = I.IA.refreshProgram(I.read()), ip = I.read().cfg;
  assert.deepEqual([ii.cfg._testWeek, ii.cfg._raceDateCappedWeeks, ii.totalWeeks, ip._testWeek, ip._raceDateCappedWeeks], [14, 14, 14, 14, 14]);
  assert.equal(canon(ii.weeks[1].mon), canon(I.SENT));
  assert.notEqual(I.IA.buildProgram(clone(pace({ raceDate: W14, _testWeek: 14, _raceDateCappedWeeks: 14 }))).weeks[1].mon.title, I.SENT.title);
  const Jw = stored(pace({ raceDate: W28, _testWeek: null, _raceDateCappedWeeks: 11 }), S, 'p_c3_w28'), bytes = canon(Jw.read().cfg), jj = Jw.IA.refreshProgram(Jw.read());
  assert.ok(own(jj.cfg, '_testWeek') && jj.cfg._testWeek === null && Jw.read().cfg._testWeek === null);
  assert.equal(canon(Jw.read().cfg), bytes);
  assert.deepEqual([jj.cfg._raceDateCappedWeeks, jj.totalWeeks], [11, 11]);
});

test('the snap lattice holds 120,050 points, 1,206 of them a short week that holds the test, split as the ruling counts them', () => {
  // R1's oracle against the ruling's typed counts (zone free: date arithmetic only)
  const seg: Record<string, number> = {}, byRest: Record<string, number> = {};
  for (const x of L.C_POINTS) { seg[L.segOf(x.eo)] = (seg[L.segOf(x.eo)] || 0) + 1; byRest[x.rk] = (byRest[x.rk] || 0) + 1; }
  assert.equal(L.SNAP_LATTICE.length, 120050);
  assert.equal(L.C_POINTS.length, 1206);
  assert.deepEqual(seg, { '==': 42, '>': 1134, '<': 30 });
  assert.deepEqual(byRest, { 'thu..sun': 580, 'fri,sat,sun': 344, 'sat,sun': 170, sun: 56, 'sun,wed': 56 });
  assert.equal(L.C_CELLS.length, 603);
});
