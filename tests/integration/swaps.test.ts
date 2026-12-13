// Swaps and undo: the swap sheet, the card it prescribes, the toast, the undo chip, the boot that replays the athlete's
// swaps, the build-time swap preference, and the sport chip on a cardio day. Rulings:
//   D177 (P-SWAPFLOOR) a swapped Main is prescribed the way the engine would prescribe it in that slot;
//   D181 (P-SWAPDURABLE) a swap stays made until undone, and the boot replays swaps in recording order, never onto a day
//        the freeze restored from ia_hist_;
//   D190 (P-SWAPSEAM) the hold cue belongs to the plan and the movement on the card; D193 the cap says "three in the
//        tank" and holds a capped target at RPE 7 (the hand hold below);
//   D192 (P-UNDOKEY) the undo chip names the lift that just left, one undo walks back one step;
//   D213, D214 (P-SWAPKEEP) the sport chip credits, it never erases; the note says what is kept.
// The record is in the handoff and tests/measure/v221_rulings/ to v234_rulings/.
//
// This file runs each claim on hand fixtures and a small seeded sample of chains; tests/sweeps/swaps.test.ts runs the
// lattices (every Main and Power pair of 384 configs, the chain walk over eight configs, the 504-cell durability
// lattice, every preference build) with the pinned counts in tests/snapshots/swaps.json.
//
// Oracles are typed by hand (tests/support/swaps.ts): the floor table and window rewrite, the toast sentences, the cue
// and the hold, the cap table, the chain tuple (the chip is the last hop's `from`; the store after an undo is the
// first n-1 hops), the day as the athlete last saw it before the boot, the ia_hist_ record as written.
//
// What stays here needs no page (the OPEN split, Post-v1.1.0): the engine's part runs from core alone (the rep floor,
// a preference in the config, the injury filter after one, the natively cued items) and a boot is core's launch
// (refreshStoredProgram, core/src/engine/state-refresh.ts) handed a store and the pinned instant, as the old page's
// refreshProgram handed them. The preference sample asks the Expo app's own swap list (support/expo-swaps.ts). Every
// swap made through the page's tap handler, the toast, the undo chip and the chains moved, whole, to
// integration/swaps-page.test.ts.
import { test, vi } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readPrograms, writePrograms } from '@ia/core/engine/state-programs.ts';
import { refreshStoredProgram } from '@ia/core/engine/state-refresh.ts';
import type { RefreshReport, StoredProgram } from '@ia/core/engine/state-refresh.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { REPO } from '../support/core-engine.ts';
import * as X from '../support/swaps.ts';
const { clean, clone, JS, E } = X;
const DONOR = 'Barbell box squat', GOB = 'Dumbbell goblet squat';

// ── the swap floor (D177) ────────────────────────────────────────────────────────────────────────────────────────
const F = X.floorPage();
const sdE = F.eval('_swapDetailFor'), rfE = F.eval('_repFloor');

// ── the launch, on core's files ───────────────────────────────────────────────────────────────────────────────
// The clock every launch here reads: noon on X.CLOCK, as the old page's was pinned.
const NOW = new Date(X.CLOCK + 'T12:00:00');
vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
// What a failed part of the launch tells the caller; the page logged it and went on, and so does this.
const QUIET: RefreshReport = { overlay: () => {}, freeze: () => {}, rebuild: () => {} };
/** What the old page's boot handed back for the stored program `id`: core's launch on this store at the pinned instant. */
const launch = (store: StateStore, id: string): any =>
  refreshStoredProgram(store, (readPrograms(store) as unknown as StoredProgram[]).find((x) => x.id === id) as StoredProgram, NOW.getTime(), QUIET);
/** A fresh store holding `cfg` as program PM, as the page's helper stored it: the build, then its id, name, start and cfg. */
function storedPM(cfg: unknown): StateStore {
  const st: any = clone(F.buildProgram(clone(cfg) as Record<string, any>));
  Object.assign(st, { id: 'PM', name: 'M', created: 1, startDate: X.START, cfg: clone(cfg) });
  const store = memoryStore();
  writePrograms(store, [st]);
  return store;
}
/** A second store with the first one's keys: what a fresh page booted from the same storage reads. */
const copyOf = (s: StateStore): StateStore => memoryStore(Object.fromEntries(s.keys().map((k) => [k, s.get(k) as string])));

test('the rep floor table, by movement', () => {
  // G2: the RR1 rows, the RR4 landmine literal, the swing kept at 10 to 15 (Mario 2026-09-23)
  const HAND: [string, number[] | null][] = [['Dumbbell goblet squat', [8, 12]], ['Kettlebell swing', [10, 15]], ['Barbell hip thrust', [6, 10]],
    ['Zercher single-leg deadlift', [6, 10]], ['Landmine reverse lunge', [6, 10]], ['Landmine rotational press', [6, 10]],
    ['Landmine rotations', null], ['Dumbbell row', [6, 10]], ['Dumbbell bench press', [5, 8]], ['Leg press', [5, 8]],
    ['Cable lateral raise', [8, 12]], ['Back squat', null], ['Barbell box squat', null], ['Step-ups (KB)', [6, 10]]];
  for (const [n, w] of HAND) assert.deepEqual(JSON.parse(JSON.stringify(rfE(n))), w, n);
});

test('a core rotation and a renegade row carry their detail verbatim', () => {
  // G4b, G4c: named no-change under _swapDetailFor (on the lattice they carry these details; the sweep checks all)
  for (const [n, d] of [['Landmine rotations', '3×8–12 each @ RPE 7'], ['Landmine rotations', '2×8–12 each @ RPE 6–7'], ['Dumbbell renegade rows', '3×8 each']]) {
    assert.equal(sdE(n, d), d, n);
  }
});

test('a swap preference in the config prints the window on every week it lands, on a build and on a reboot with W1 frozen', () => {
  // G7-1a
  const PREF = { [DONOR]: GOB };
  const c0 = X.MARIO(), p0 = F.buildProgram(c0), cP = Object.assign(X.MARIO(), { exSwapPrefs: Object.assign({}, PREF) }), cPj = JSON.stringify(cP);
  const pp = F.buildProgram(cP);
  assert.equal(JSON.stringify(cP), cPj, 'buildProgram leaves the config unchanged');
  const slots: { w: string; d: string; k: number; j: number; D: string }[] = [];
  Object.keys(p0.weeks).forEach(w => Object.keys(p0.weeks[w]).forEach(d => {
    const a = p0.weeks[w][d]; if (!a || !Array.isArray(a.sections)) return;
    a.sections.forEach((s: any, k: number) => (s.items || []).forEach((x: any, j: number) => { if (x.name === DONOR) slots.push({ w, d, k, j, D: x.detail }); }));
  }));
  const want = (sl: (typeof slots)[number]) => { const H = X.handKind(GOB, sl.D); return H.k === 'win' ? H.out : sl.D; };
  assert.ok(slots.length > 1);
  assert.ok(slots.some(sl => X.handKind(GOB, sl.D).k === 'win'), 'some slot is under the window');
  const at = (P: any, sl: (typeof slots)[number]) => { const y = P.weeks[sl.w] && P.weeks[sl.w][sl.d]; return (y && y.sections && y.sections[sl.k] && y.sections[sl.k].items[sl.j]) || {}; };
  for (const sl of slots) { const x = at(pp, sl); assert.equal(x.name, GOB, 'build W' + sl.w + ' ' + sl.d); assert.equal(x.detail, want(sl), 'build W' + sl.w + ' ' + sl.d); }
  const w1 = slots.find(sl => +sl.w === 1);
  assert.ok(w1, 'W1 carries a box squat');
  const stored = JSON.parse(JSON.stringify(pp)); Object.assign(stored, { id: 'PF', name: 'F', created: 1, startDate: null, cfg: JSON.parse(cPj) });
  const snap = JSON.parse(JSON.stringify(p0.weeks[1][w1.d]));
  const store = memoryStore(); writePrograms(store, [stored]);
  store.set('ia_hist_PF', JSON.stringify({ ['w1_' + w1.d]: snap }));
  const rb = launch(store, 'PF');
  assert.equal(JS(rb.weeks[1][w1.d]), JS(snap), 'frozen W1 is byte-identical to its snapshot');
  for (const sl of slots.filter(s => +s.w > 1)) { const x = at(rb, sl); assert.equal(x.name, GOB); assert.equal(x.detail, want(sl), 'reboot W' + sl.w + ' ' + sl.d); }
});

test('the injury filter still runs after a preference: Box jumps lands when healthy and never on a knee workaround ("Jumps are out.")', () => {
  // G7-1b
  // The app is the Expo app now: the line is read off its own Hurt? sheet (change-sheet/change-sheet-model.ts).
  const sheet = readFileSync(join(REPO, 'frontends', 'native', 'src', 'change-sheet', 'change-sheet-model.ts'), 'utf8');
  assert.ok(sheet.replace(/^\s*\/\/.*$/gm, '').includes('Jumps are out.'), 'the doctrine line is in the app');
  const PREF = { [DONOR]: 'Box jumps' };
  const count = (P: any) => { let n = 0; Object.values(P.weeks).forEach((W: any) => Object.values(W).forEach((D: any) => ((D && D.sections) || []).forEach((s: any) => ((s && s.items) || []).forEach((x: any) => { if (x && /jump/i.test(x.name || '')) n++; })))); return n; };
  const h = X.MARIO(); delete h.injury; h.exSwapPrefs = Object.assign({}, PREF);
  const k = Object.assign(X.MARIO(), { exSwapPrefs: Object.assign({}, PREF) });
  assert.ok(count(F.buildProgram(h)) > 0);
  assert.equal(count(F.buildProgram(k)), 0);
});

// ── the boot replays the athlete's swaps (D181 R4', R5), the cue (D190), the undo chip (D192) ──────────────────────
const RX_TAIL = ' — RPE 7 (leave ~3 reps in reserve), ramp up with 2–3 warmup sets, 2–3 min rest';
const RX812 = '4×8–12' + RX_TAIL, RX3 = '4×3' + RX_TAIL;

test('a boot equals itself and a fresh-page boot (Mario, the ankle plan, HALF_MANNY)', () => {
  for (const ck of ['knee_wa', 'ankle_wa', 'manny']) {
    const A = storedPM(X.CFGS[ck]), thu = (s: StateStore) => JS(launch(s, 'PM').weeks[5].thu);
    const a = thu(A); const b = thu(A); const c = thu(copyOf(A));
    assert.ok(a.length > 20, ck); assert.equal(b, a, ck); assert.equal(c, a, ck);
  }
});

const patOf = (() => { const P = X.page(), c: Record<string, any> = {}; return (n: string) => (n in c) ? c[n] : (c[n] = E(P, '_pattern(' + JSON.stringify(n) + ')') || null); })();

// The four natively cued items (D190 (e)): Mario W3 Thu Reverse lunge (KB), W5 Thu Step-ups (KB), both in Leg superset
// A; the ankle plan's Dumbbell Bulgarian split squat, W3 and W5 Thu. Each is a lunge pattern, capped on both plans.
const CUED = [
  { ck: 'knee_wa', w: 3, d: 'thu', sec: 'Leg superset A', name: 'Reverse lunge (KB)', pat: 'lunge' },
  { ck: 'knee_wa', w: 5, d: 'thu', sec: 'Leg superset A', name: 'Step-ups (KB)', pat: 'lunge' },
  { ck: 'ankle_wa', w: 3, d: 'thu', sec: null, name: 'Dumbbell Bulgarian split squat', pat: 'lunge' },
  { ck: 'ankle_wa', w: 5, d: 'thu', sec: null, name: 'Dumbbell Bulgarian split squat', pat: 'lunge' },
];
const LOC = CUED.map(h => {
  const A = launch(storedPM(X.CFGS[h.ck]), 'PM'); const hits: { si: number; ii: number; label: string; detail: string }[] = [];
  (((A.weeks[h.w] || {})[h.d] || {}).sections || []).forEach((s: any, si: number) => (s.items || []).forEach((it: any, ii: number) => { if (it && clean(it.name) === h.name) hits.push({ si, ii, label: clean(s.label), detail: it.detail || '' }); }));
  return { h, hits };
});

test('the four natively cued items sit on their days once each, carry the cue, and their lunge pattern is capped', () => {
  // seam e-PRE
  for (const { h, hits } of LOC) {
    assert.equal(hits.length, 1, h.ck + ' W' + h.w + ' ' + h.name);
    if (h.sec) assert.ok(hits[0].label.startsWith(h.sec), hits[0].label);
    assert.ok(hits[0].detail.endsWith(X.CUE), hits[0].detail);
    assert.ok(X.CAP[X.REGION(h.ck)].includes(h.pat));
    assert.equal(patOf(h.name), h.pat);
  }
});

// ── the cue on the ruling's own chains (D190 (b)) ────────────────────────────────────────────────────────────────
const SSDL = 'Dumbbell split-stance deadlift';

// ── the build-time preference keeps the cue on the plan and the movement on the card (D190 build path) ─────────
const capped = (reg: string, n: string) => { const p = patOf(n); return !!p && X.CAP[reg].includes(p); };
const cueViol = (reg: string, c: X.Card) => c.det.endsWith(X.CUE) !== (capped(reg, c.n) && !/RPE/.test(X.stripCue(c.det)));

test("a preference for Reverse lunge (KB) on a knee plan prints the deadlift's own dose; Dumbbell incline press to Cable pushdown on a shoulder plan likewise", () => {
  // prefpath c2-hand: W3 and W4 Thu Leg superset A `2×8–12 each @ RPE 7`; W1 Mon `3×8–12 @ RPE 6–7`
  const HAND = [
    { reg: 'knee', src: 'Reverse lunge (KB)', tgt: SSDL, pat: 'hinge', label: 'Leg superset A', cells: [[3, 'thu'], [4, 'thu']], want: '2×8–12 each @ RPE 7' },
    { reg: 'shoulder', src: 'Dumbbell incline press', tgt: 'Cable pushdown', pat: 'tri_iso', label: null, cells: [[1, 'mon']], want: '3×8–12 @ RPE 6–7' },
  ];
  let n = 0;
  for (const h of HAND) {
    assert.equal(patOf(h.tgt), h.pat);
    assert.ok(!X.CAP[h.reg].includes(h.pat), 'uncapped on the plan');
    const A = X.cards(X.prefCfg(h.reg, { [h.src]: h.tgt }));
    for (const [w, d] of h.cells) {
      const hit = [...A.values()].filter(c => c.w === w && c.d === d && c.n === h.tgt && (!h.label || c.label.replace(/ — .*/, '') === h.label));
      assert.ok(hit.length > 0, h.reg + ' W' + w + ' ' + d + ' carries ' + h.tgt);
      for (const c of hit) { n++; assert.equal(c.det, h.want); }
    }
  }
  assert.ok(n >= 3);
});

// A sample of preference builds: two natively cued sources per region, one target each, seeded (the sweep builds every
// source and every target).
const PREFS = X.prefPopulation(X.PREF_REGIONS, 1, 2);
const PREF_BUILDS = PREFS.map(r => ({ r, A: X.cards(X.prefCfg(r.reg, { [r.src]: r.tgt })) }));

test('every card of a preference build carries the cue exactly when the plan caps it and its dose names no RPE', () => {
  // prefpath c2-i
  for (const reg of X.PREF_REGIONS) assert.ok(PREFS.some(r => r.reg === reg), reg + ' contributes a preference build');
  const bad: string[] = [];
  let n = 0;
  for (const { r, A } of PREF_BUILDS) for (const c of A.values()) { n++; if (cueViol(r.reg, c)) bad.push(r.reg + ' {' + r.src + ' -> ' + r.tgt + '} W' + c.w + ' ' + c.d + ' ' + c.n + ' ' + c.det); }
  assert.ok(n > 0);
  assert.deepEqual(bad.slice(0, 5), []);
});

test('an uncapped preference target prints what the uninjured build with the same preference prints in that slot', () => {
  // prefpath c2-ii (reference: the uninjured build with the same preference, which never meets a cue)
  let pop = 0;
  const bad: string[] = [];
  for (const { r, A } of PREF_BUILDS) {
    const U = X.cards(X.prefCfg(null, { [r.src]: r.tgt }));
    for (const a of A.values()) {
      if (a.n !== r.tgt) continue;
      const u = U.get(a.k);
      if (!u || u.n !== a.n || capped(r.reg, a.n)) continue;
      pop++; if (u.det !== a.det) bad.push(r.reg + ' ' + a.k + ' ' + a.n + ' ' + a.det + ' vs ' + u.det);
    }
  }
  assert.ok(pop > 0);
  assert.deepEqual(bad.slice(0, 5), []);
});
