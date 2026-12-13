// Injury overlays on the old page: the elbow workaround's copy and the travel tab's holds copy as the page prints them,
// the cap cue beside the page's RPE card, and the live swap, the boot replay, the undo and the add path under a hold,
// each through the page's own handlers.
// These tests stood in integration/injury-overlays.test.ts, whose other tests are the engine's (the filter, the
// renamer, the pools, the clamp, the calf plan) and now run from core alone (the OPEN split, Post-v1.1.0, MIGRATION.md
// section 6, decisions 24 and 28). They boot the old page and go with it at the delete step;
// tests/measure/rn-migration_test-ledger.md names what stands in for them.
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { loadApp } from '../support/app.ts';
import * as I from '../support/injury-overlays-page.ts';
import type { DayKey } from '@ia/core';

const IA = loadApp();
const { clean, host, E } = I;
const ELBOW_COPY = 'Straight bar work moves to neutral grips. Skullcrushers become pushdowns, or close grip pushups where there is no cable. Dips and carries are out. Pressing holds RPE 7.';

test('the elbow workaround copy is the ruled sentence, with no hyphen or dash', () => {
  const s = IA.eval('_INJ_EFFECT').elbow.workaround;
  assert.equal(s, ELBOW_COPY);
  assert.doesNotMatch(s, /[-‐‑–—]/);
});

// ── D54: the travel overlay's holds copy asserts no implement ───────────────────────────────────────────────────────
const IMPLEMENT_WORDS = ['on the bar', 'the bar', 'barbell', 'dumbbell', 'kettlebell', 'plates', 'pair they have', 'machine', 'bands', 'sandbag'];
function travelHolds(equipment: any) {
  const { X } = I.progAt(I.L9.mario_noinj, 'CFG', '2026-09-24');
  E(X, `Object.assign(_ovDraft,{tab:'travel',equipment:${JSON.stringify(equipment)},from:'2026-09-22',to:'2026-09-24'});`);
  const html = String(E(X, '_renderTravelTab()'));
  const subs = [...html.matchAll(/<div class="ov-effect-sub"[^>]*>([^<]*)<\/div>/g)].map((m) => m[1]);
  return subs[subs.length - 1] || '';
}

test('the travel holds copy names no implement on any tier, keeps the single arm progression, and has no mid-sentence dash', () => {
  const GEAR_HOLDS = 'Lifting holds steady while you’re away. Grab the heaviest load you can control and work in the 8 to 12 range. If that still feels easy, go single arm. Your running keeps building. That only needs shoes.';
  const bw = travelHolds('bodyweight');
  assert.match(bw, /^Lifting holds steady while you’re away\./);
  for (const eq of ['minimal', 'home_basic', 'home_full', 'crossfit']) assert.equal(travelHolds(eq), GEAR_HOLDS, eq);
  for (const s of [bw, GEAR_HOLDS]) {
    assert.deepEqual(IMPLEMENT_WORDS.filter((w) => s.toLowerCase().includes(w)), [], s);
    assert.ok(!/\w-\w/.test(s) && !s.includes('—'), s);
  }
});

// ── D193: the cap cue says three in the tank, and the stripper knows both wordings (R1, R4, R5, R6) ─────────────────
const NUMWORD: Record<number, string> = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five' };
const RIR = (rpe: any) => Math.round(10 - rpe);   // the hand rule: reps in reserve = 10 − RPE
const TSAME = (to: any, from: any) => `${to} in, ${from.toLowerCase()} out. Same job, same numbers.`;

test('the cap cue is "hold RPE 7, three in the tank": three is 10 − 7, the rule the RPE card states', () => {
  const lit = E(IA, 'INJ_CAP_CUE');
  const m = /^ — hold RPE (\d+), (\w+) in the tank$/.exec(String(lit));
  assert.ok(m, String(lit));
  assert.equal(m[1], '7');
  assert.equal(m[2], NUMWORD[RIR(7)]);
  assert.equal(lit, I.NEWC);
  const html = IA.html.replace(/<!--[\s\S]*?-->/g, '');
  const cards = [...html.matchAll(/<div class="rpe-info-note">[^<]*?RPE (\d+) ≈ (\d+) reps? left in the tank[^<]*<\/div>/g)];
  assert.equal(cards.length, 1);
  assert.equal(RIR(+cards[0][1]), +cards[0][2], 'RPE 8 ≈ 2 reps left: the same rule');
});

test('a card stored with the old "two" cue keeps it on a past week, and a live swap re-cues the capped target and undoes to the stored words', () => {
  // Mario at knee/workaround, stored with W5 thu Step-ups (KB) carrying the retired wording, booted in W6 (W5 is past)
  const st0 = I.clone(I.appAt('2026-09-24').buildProgram(I.clone(I.L9.mario)));
  let n = 0;
  st0.weeks[5].thu.sections!.forEach((s) => s.items.forEach((it) => {
    if (it.name === 'Step-ups (KB)' && it.detail === '2×10 each' + I.NEWC) { it.detail = '2×10 each' + I.OLDC; n++; }
  }));
  assert.equal(n, 1, 'W5 thu Leg superset A carries Step-ups (KB) under the cue');
  Object.assign(st0, { id: 'PM', name: 'M', created: 1, startDate: I.START, cfg: I.clone(I.L9.mario) });
  const pat = I.patternOf(IA);
  assert.deepEqual(['Step-ups (KB)', 'Reverse lunge (KB)', 'Barbell good mornings'].map(pat), ['lunge', 'lunge', 'hinge']);
  const WANT: Record<string, string> = { 'Reverse lunge (KB)': '2×10 each' + I.NEWC, 'Barbell good mornings': '2×10 each' };
  for (const to of Object.keys(WANT)) {
    const X = I.appAt('2026-10-01');
    I.setup(X, JSON.stringify(st0));
    assert.equal(E(X, 'calcCurrentWeek()'), 6);
    const L = I.findSlot(X, 5, 'thu', 'Leg superset A', 'Step-ups (KB)')!;
    assert.equal(I.slotOf(X, 5, 'thu', L.si, L.ii).d, '2×10 each' + I.OLDC, 'the stored words show on the past week');
    const h = I.hop(X, L, to);
    assert.ok(h.offered && h.landed, `${to} offered and landed`);
    assert.equal(h.d, WANT[to], to);
    assert.equal(h.t, TSAME(to, 'Step-ups (KB)'));
    const rec = JSON.parse(E(X, "localStorage.getItem('ia_swaps_PM')")).w5_thu;
    assert.equal(rec[rec.length - 1].rx[0].d, '2×10 each' + I.OLDC, 'the swap record keeps the stored string');
    const u = I.undoLast(X, L);
    assert.deepEqual([u.chip, u.slot.n, u.slot.d], ['Step-ups (KB)', 'Step-ups (KB)', '2×10 each' + I.OLDC]);
  }
});

test('an uninjured program keeps no pre-hold dose: not after a build, two live swaps, a boot replay, or an undo', () => {
  for (const c of [I.L9.mario_noinj, I.L9.manny]) assert.doesNotMatch(JSON.stringify(I.appAt('2026-09-24').buildProgram(I.clone(c))), /"_preHold"/);
  const { X, st } = I.progAt(I.L9.mario_noinj, 'CFG', '2026-09-24');
  const Y = I.appAt('2026-09-24');
  const W5 = I.weekOf(X, 5)!;
  let slots = 0;
  for (const d of Object.keys(W5) as DayKey[]) ((W5[d] && W5[d].sections) || []).forEach((s, si) => (s.items || []).forEach((it, ii) => {
    if (!it || !it.name) return;
    I.setup(X, st);
    const c = { w: 5, d, si, ii };
    const tg = host(E(X, `__cands(activeProg.weeks[5].${d},5,${JSON.stringify(it.name)})`));
    if (!tg.length) return;
    slots++;
    tg.slice(0, 2).forEach((to: string) => I.hop(X, c, to));
    I.bootFrom(X, Y);
    I.undoLast(X, c);
    const blobs = [JSON.stringify(I.dayOf(X, 5, d)), JSON.stringify(I.dayOf(Y, 5, d))]
      .concat(['ia_programs', 'ia_hist_PM', 'ia_swaps_PM'].map((k) => E(X, `localStorage.getItem('${k}')`) || ''));
    assert.ok(!blobs.some((b) => /_preHold|"ph"/.test(b)), `W5 ${d} ${it.name}: a kept dose on an uninjured program`);
  }));
  assert.ok(slots > 20, `${slots} swappable W5 slots`);
});

test('the add path refuses a cued detail and R7\'s held-test prose, and a loaded-to-loaded swap carries the donor dose live and at boot', () => {
  for (const d of ['3×10' + I.OLDC, '3×10' + I.NEWC, '2×10 each' + I.OLDC, '2×10 each' + I.NEWC]) assert.equal(E(IA, `_addRxKind(${JSON.stringify(d)},'Step-ups (KB)')`), null, d);
  assert.notEqual(E(IA, "_addRxKind('3×10','Step-ups (KB)')"), null, 'the bare dose is a rep dose');
  assert.equal(I.patternOf(IA)('Leg press'), 'squat');
  assert.equal(E(IA, `_addRxKind(${JSON.stringify(I.R7_T)},'Leg press')`), null);
  const SUMO_D = '4×3 — RPE 7 (leave ~3 reps in reserve), ramp up with 2–3 warmup sets, 3 min rest';
  const L2L = [{ w: 5, d: 'thu', sec: 'Leg superset B', from: 'Kettlebell swing', d0: '2×8', to: 'Dumbbell split-stance deadlift' },
    { w: 5, d: 'tue', sec: 'Main', from: 'Sumo deadlift', d0: SUMO_D, to: 'Barbell Romanian deadlift' }];
  const { st } = I.progAt(I.L9.mario, 'CFG', '2026-09-24');
  for (const p of L2L) {
    const X = I.appAt('2026-09-24');
    I.setup(X, st);
    const L = I.findSlot(X, p.w, p.d, p.sec, p.from);
    assert.ok(L, `${p.from} on W${p.w} ${p.d} ${p.sec}`);
    assert.equal(I.slotOf(X, p.w, p.d, L.si, L.ii).d, p.d0);
    const h = I.hop(X, L, p.to);
    assert.ok(h.offered && h.landed);
    assert.deepEqual([h.n, h.d, h.t], [p.to, p.d0, TSAME(p.to, p.from)]);
    const Y = I.appAt('2026-09-24');
    I.bootFrom(X, Y);
    const b = I.slotOf(Y, p.w, p.d, L.si, L.ii);
    assert.deepEqual([clean(b.n), b.d], [p.to, p.d0], 'after a boot');
  }
});
