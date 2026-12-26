// Leg day volume: how much the squat-and-armor leg day carries against the week's long run. Rulings:
//   D273        P-PEAKLEGS: a lifting day whose role is legs, one or two days before a long run the engine reads as tier A
//               (75 minutes and up at the prescribed pace, the long-run day's own line), is a maintenance day: no carry,
//               no eccentric calf block, no glute block; the hip stability and foot & ankle drills stay whole; the day
//               never moves (D36). Tier B and C weeks, a leg day three or more days out, the taper primer and the
//               long-run day itself are untouched;
//   Amendment 1 the maintenance day keeps the main lift exactly as written (sets, reps, load, RPE) and the first
//               accessory block after it, whole; every other loaded block goes whole.
//   D362        P-LEGEVE: a Full Body day the day before a tier A long run prints no leg work, whatever the athlete's level.
//   D363        P-RUNEVE: no card the day before one prints a jump, a swing, a climber or a carry, whatever it is called.
// The record is docs/decisions/leg-day-volume.md and the measure tests/measure/leg-day-volume_peak-week.md.
//
// Oracles are typed by hand from the ruling's after-cards and the v0.255.2 cards it was ruled against, never asked of
// the app; the long-run minutes are the card's own dose (tests/support/long-run-day.ts).
import { test } from 'vitest';
import assert from 'node:assert/strict';
import type { Day, DayKey, Section } from '@ia/core';
import { fixtures, progDigest } from '../support/core-engine.ts';
import * as R from '../support/run-week-layout.ts';
import * as T from '../support/long-run-day.ts';
import { PROGRAMS } from '../support/programs.ts';

/** Mario's live program: THE HALF MANNY, rest Sunday and Wednesday, the leg day on Thursday, the long run on Saturday. */
const HM = () => R.clone(fixtures.HALF_MANNY);
/** The same calendar on the support_strength template (Leg superset A and B instead of the circuit), a 10K plan. */
const STR = () => Object.assign(HM(), { liftingFocus: 'support_strength', experience: 'beginner', seed: 1013,
  cardioGoals: { run: { ...fixtures.HALF_MANNY.cardioGoals.run, id: 'run_10k' } } });
/** Rest Sunday and Thursday: the leg day lands on Wednesday, three days before the Saturday long run. */
const GAP3 = () => Object.assign(HM(), { experience: 'beginner', seed: 1013, restDays: ['sun', 'thu'],
  cardioGoals: { run: { ...fixtures.HALF_MANNY.cardioGoals.run, id: 'run_10k' } } });

let P: Record<string, any> = {};
const prog = (k: 'hm' | 'str' | 'gap3') => P[k] || (P[k] = R.build(k === 'hm' ? HM() : k === 'str' ? STR() : GAP3()));
const day = (k: 'hm' | 'str' | 'gap3', w: number, d: DayKey): Day => prog(k).weeks[w][d];
const labels = (y: Day): string[] => Array.from(y.sections || []).map((s: Section) => String(s.label || s.coreHeader || ''));
/** A loaded block: not hip-flagged, not trunk, and with at least one prescribed item. */
const loaded = (y: Day): Section[] => Array.from(y.sections || []).filter((s: Section) => !s.hip && !s.core && !s.coreHeader && (s.items || []).some(i => i && i.detail));
const loadedSets = (y: Day): number => loaded(y).reduce((a, s) => a + (s.items || []).reduce((b, i) => b + T.docSets(i.detail), 0), 0);
const text = (y: Day): string => T.items(y).map(i => (i.name || '') + ' ' + (i.detail || '')).join(' | ');
const minutes = (y: Day): number => Math.round(T.minutesOf(y.cardio && y.cardio.dose));

test('THE HALF MANNY and the two variants each equal themselves built twice', () => {
  for (const c of [HM(), STR(), GAP3()]) assert.equal(progDigest(R.build(c)), progDigest(R.build(c)), c.liftingFocus + '/' + c.restDays.join('+'));
});

test('the long runs the leg day answers to: Saturdays of weeks 4 to 12 are 87 87 100 120 133 147 107 160 104 minutes (tier A); weeks 1 to 3 are 49 60 73 (tier B) (D357)', () => {
  const m: number[] = [], t: (string | null)[] = [];
  for (let w = 1; w <= 12; w++) { const s = day('hm', w, 'sat'); m.push(minutes(s)); t.push(T.handTier(s.cardio)); }
  // D357's miles at his 13:20 recovery pace: 3.7 4.5 5.5 6.5 6.5 7.5 9 10 11 8 12, then 8 with the last 2 at half pace
  // (12:10): 6 x 13:20 + 2 x 12:10 = 104.
  assert.deepEqual(m, [49, 60, 73, 87, 87, 100, 120, 133, 147, 107, 160, 104]);
  assert.equal(t.join(''), 'BBBAAAAAAAAA');
});

// D361 (v1.12.0) turned the hip and foot drills of the three cards typed below; their lifting blocks stand as D273 ruled them.
test('week 11 Thursday, two days before the 160-minute peak long run: the squat as written, the circuit, the drills, nothing else', () => {
  const y = day('hm', 11, 'thu');
  assert.equal(y.title, 'Leg Strength + Mobility');
  assert.equal(T.shape(y), '[Main — Back squat] Back squat ; [Leg circuit — runner armor] Goblet side lunge to knee drive, Wall sit, Kettlebell single-leg deadlift ; [Hip stability] Kettlebell hip flexor raise, Side plank (top leg raised), Weighted 90/90 hip switch ; [Foot & ankle] Single-leg bent-knee soleus raise, Single-leg balance hold (eyes closed)');
  assert.match(String(y.sections![0].items![0].detail), /^2×8 — RPE 6\.5 /, 'the squat keeps its sets, reps and RPE');
  assert.equal(loadedSets(y), 8);
  assert.doesNotMatch(text(y), /carry|hip thrust|slow 3-sec lower/i);
});

test('weeks 4 to 11 Thursdays are maintenance days: the main squat whole, the circuit whole, both hip blocks whole; the glute block, the calf block and the carry are gone', () => {
  // The squat's sets by week, from the wave as v0.255.2 wrote it: 3×13 (deload) 3×8 3×8 3×10 3×13 (deload) 3×8 3×8 2×8.
  const SQUAT: Record<number, RegExp> = { 4: /^3×13 — RPE 6 \(recovery/, 5: /^3×8 — RPE 7 /, 6: /^3×8 — RPE 7 /, 7: /^3×10 — RPE 6\.5 /,
    8: /^3×13 — RPE 6 \(recovery/, 9: /^3×8 — RPE 7 /, 10: /^3×8 — RPE 7 /, 11: /^2×8 — RPE 6\.5 / };
  for (let w = 4; w <= 11; w++) {
    const y = day('hm', w, 'thu'), L = loaded(y);
    assert.equal(L.length, 2, 'W' + w + ' loaded blocks: ' + labels(y).join(' ; '));
    assert.match(String(L[0].label), /^Main — (Back|Front) squat$/, 'W' + w);
    assert.match(String(L[0].items![0].detail), SQUAT[w], 'W' + w + ' squat as written');
    assert.equal(L[1].label, 'Leg circuit — runner armor', 'W' + w);
    assert.equal(L[1].items!.length, 3, 'W' + w + ' the circuit whole');
    assert.equal(loadedSets(y), (w === 11 ? 2 : 3) + 6, 'W' + w + ' loaded sets');
    const hip = Array.from(y.sections || []).filter((s: Section) => s.hip);
    assert.deepEqual(hip.map(s => [s.label, (s.items || []).length]), [['Hip stability', 3], ['Foot & ankle', 2]], 'W' + w + ' the drills stay whole');
    assert.doesNotMatch(labels(y).join(';'), /Glute|Calf|carry/i, 'W' + w);
    assert.doesNotMatch(text(y), /carry|slow 3-sec lower/i, 'W' + w);
  }
});

test('Amendment 1: week 9 keeps its 3×8 squat whole and the circuit, nine loaded sets; the deload week 8 keeps its 3×13 recovery squat and the circuit, and the cap still takes the glute block', () => {
  const w9 = day('hm', 9, 'thu');
  assert.equal(T.shape(w9), '[Main — Back squat] Back squat ; [Leg circuit — runner armor] Dumbbell goblet side lunge, Spanish squat hold (KB), Dumbbell split-stance deadlift ; [Hip stability] Clamshells w/ band, Banded monster walks, Cossack squat shift ; [Foot & ankle] Single-leg bent-knee soleus raise, Standing ankle CARs');
  assert.equal(loadedSets(w9), 9);
  const w8 = day('hm', 8, 'thu');
  assert.equal(T.shape(w8), '[Main — Front squat] Front squat ; [Leg circuit — runner armor] Step-downs (KB), Wall sit, Kettlebell single-leg deadlift ; [Hip stability] Seated banded hip flexion, Clamshells w/ band, Worlds greatest stretch ; [Foot & ankle] Split-squat heel-raise hold, Single-leg balance hold (eyes closed)');
  assert.match(String(w8.sections![0].items![0].detail), /^3×13 — RPE 6 \(recovery — leave 4\+ reps in the tank\)/);
  assert.equal(loadedSets(w8), 9);
});

test('guard (passes on v0.255.2 too, must not change): weeks 1 to 3 (49, 60 and 73-minute long runs) keep the whole leg day: glute block, calf block and carry still print', () => {
  for (let w = 1; w <= 3; w++) {
    const l = labels(day('hm', w, 'thu'));
    assert.deepEqual(l, ['Main — ' + (w === 3 ? 'Back' : 'Front') + ' squat', 'Leg circuit — runner armor', 'Glute — runner armor', 'Calf — achilles armor', 'Hip stability', 'Foot & ankle', 'Loaded carry finisher'], 'W' + w);
    assert.equal(loadedSets(day('hm', w, 'thu')), (w === 3 ? 3 : 3) + 6 + 2 + 2 + 3, 'W' + w + ': 3-set squat, circuit, glute, calf, carry');
  }
});

test('week 12, two days before the 104-minute dress rehearsal (D357), is a deload leg day less the glute block; week 13, the taper primer, is untouched', () => {
  assert.deepEqual(labels(day('hm', 12, 'thu')), ['Main — Back squat', 'Leg circuit — runner armor', 'Hip stability', 'Foot & ankle']);
  const w13 = day('hm', 13, 'thu');
  assert.deepEqual(labels(w13), ['Primer — Front squat', 'Taper', 'Foot & ankle']);
  assert.match(String(w13.sections![0].items![0].detail), /^3×12 — RPE 5–6 \(primer/);
});

test('guard (passes on v0.255.2 too, must not change): a leg day three days before a tier A long run is untouched: rest Sunday and Thursday, Wednesday leg day, 83-minute Saturday long run in week 5', () => {
  const y = day('gap3', 5, 'wed');
  assert.equal(minutes(day('gap3', 5, 'sat')), 83);
  assert.equal(T.handTier(day('gap3', 5, 'sat').cardio), 'A');
  assert.deepEqual(labels(y), ['Main — Back squat', 'Leg circuit — runner armor', 'Glute — runner armor', 'Calf — achilles armor', 'Hip stability', 'Foot & ankle', 'Loaded carry finisher']);
  assert.equal(loadedSets(y), 3 + 6 + 2 + 2 + 3);
});

test('on the support_strength template the first accessory block is Leg superset A: week 5 Thursday keeps the 4×3 squat and superset A; superset B and the Farmer carry are gone', () => {
  const y = day('str', 5, 'thu');
  assert.equal(minutes(day('str', 5, 'sat')), 83);
  assert.equal(T.shape(y), '[Main — Back squat] Back squat ; [Leg superset A] Goblet side lunge to knee drive, Wall sit ; [Hip stability] Seated banded hip flexion, Banded monster walks, Pigeon lift-offs ; [Foot & ankle] Single-leg bent-knee soleus raise, Single-leg balance hold (eyes closed)');
  assert.match(String(y.sections![0].items![0].detail), /^4×3 — RPE 7 /);
  assert.equal(loadedSets(y), 4 + 4);
  // Week 4's 73-minute long run (5.5 miles, D357) is tier B: the whole day prints.
  const w4 = labels(day('str', 4, 'thu'));
  assert.match(w4[0]!, /^Main — /);
  assert.deepEqual(w4.slice(1), ['Leg superset A', 'Leg superset B', 'Hip stability', 'Foot & ankle', 'Loaded carry finisher']);
});

test('guard (passes on v0.255.2 too, must not change): the long-run day itself is not this pass\'s to touch; week 11 Saturday is still Post-Run Mobility (D18), and this must not change', () => {
  const s = day('hm', 11, 'sat');
  assert.equal(s.title, 'Post-Run Mobility');
  assert.equal(T.shape(s), '[Post-run mobility] Standing calf stretch, Couch stretch, Hip 90/90 stretch, T-spine mobility, Foam roll');
});

// ── D362 (P-LEGEVE): the day before a long run of 75 minutes or more, on a Full Body day ───────────────────────────
/** The ruling's example: half marathon, strength, beginner, rest Monday, a 7:00 mile; the long run is Sunday. */
const EVE = (over: Record<string, unknown> = {}) => Object.assign(HM(), { liftingFocus: 'strength', primaryPath: 'body', experience: 'beginner',
  equipment: 'bodyweight', restDays: ['mon'], cardioGoals: { run: { ...fixtures.HALF_MANNY.cardioGoals.run, mileBestMins: '7', mileBestSecs: '00' } } }, over);
const names = (y: Day): string[] => T.items(y).map(i => String(i.name || ''));
const LEG_WORK = /squat|lunge|step-?up|step-?down|deadlift|hip thrust|bridge|good morning|swing|jump|bound|hop|skater|wall sit|high knees|pogo|calf raise|leg press|leg curl|leg extension|hamstring|nordic|glute-ham|back extension|thruster|\bclean\b|snatch|burpee|sprawl/i;

test('week 7 Saturday, the day before the long run: a Full Body, Upper card of one press and one row, no leg set and no jump', () => {
  const p = R.build(EVE()), sat = p.weeks[7]!.sat as Day;
  assert.equal(T.handTier((p.weeks[7]!.sun as Day).cardio), 'A');
  assert.equal(sat.title, 'Full Body — Upper');
  assert.deepEqual(names(sat), ['Pike pushups (feet elevated)', 'Feet-elevated inverted row (under a table)']);
});

test('guards behaviour that must not change (passes on 1.11.0 too): week 3 Saturday, before a long run under 75 minutes, keeps its Lower card with its lunge, bridge and jumps', () => {
  const p = R.build(EVE()), sat = p.weeks[3]!.sat as Day;
  assert.notEqual(T.handTier((p.weeks[3]!.sun as Day).cardio), 'A');
  assert.equal(sat.title, 'Full Body — Lower');
  assert.deepEqual(names(sat).slice(0, 2), ['Walking lunge', 'Single-leg glute bridge']);
  assert.ok(names(sat).includes('Broad jumps'));
});

test('no exemption for the advanced: every level, gear tier, focus and race here has no leg work the day before, and still has its own leg day that week', () => {
  let eves = 0, advanced = 0;
  const ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  for (const id of ['run_10k', 'run_half', 'run_marathon']) for (const experience of ['beginner', 'advanced']) for (const equipment of ['bodyweight', 'commercial', 'crossfit'])
    for (const liftingFocus of ['strength', 'balanced', 'support_athletic', 'support_prevention']) {
      const p = R.build(EVE({ experience, equipment, liftingFocus, cardioGoals: { run: { ...fixtures.HALF_MANNY.cardioGoals.run, id } } }));
      const flat = Object.keys(p.weeks).map(Number).sort((a, b) => a - b).flatMap(w => ORDER.map(d => ({ w, d, y: p.weeks[w]![d] as Day })));
      flat.forEach(({ w, d, y }, i) => {
        const next = flat[i + 1];
        if (!/^Full Body/.test(String(y.title)) || !next || T.handTier(next.y.cardio) !== 'A') return;
        const tag = [id, experience, equipment, liftingFocus, 'W' + w, d].join('/');
        eves++; if (experience === 'advanced') advanced++;
        assert.deepEqual(names(y).filter(n => LEG_WORK.test(n)), [], tag);
        assert.doesNotMatch(String(y.title), /Lower/, tag);
        assert.ok(ORDER.some(k => /leg/i.test(String((p.weeks[w]![k] as Day).title))), tag + ' has its own leg day');
      });
    }
  assert.ok(eves > 200 && advanced > 100, eves + ' eves, ' + advanced + ' advanced');
});

test('upper body power stays: the crossfit marathon\'s week 5 Saturday keeps its plyo pushups, its pushups and its rows, and loses the box jumps', () => {
  const p = R.build(R.clone(PROGRAMS['marathon, crossfit, athletic support, 36-45']!)), sat = p.weeks[5]!.sat as Day;
  assert.equal(T.handTier((p.weeks[5]!.sun as Day).cardio), 'A');
  assert.deepEqual(names(sat), ['Plyo pushups', 'Decline pushups', 'Inverted rows (rings)']);
});

// ── D363 (P-RUNEVE): the same day, on every card ───────────────────────────────────────────────────────────────────
/** The ruling's example: athletic, bodyweight, rest Wednesday and Friday, an 8:00 mile; the long run is Sunday. */
const ATH = (over: Record<string, unknown> = {}) => Object.assign(HM(), { liftingFocus: 'support_athletic', equipment: 'bodyweight', restDays: ['wed', 'fri'],
  seed: 1013, cardioGoals: { run: { ...fixtures.HALF_MANNY.cardioGoals.run, mileBestMins: '8', mileBestSecs: '00' } } }, over);
const LEG_COND = /swing|burpee|jump|bound|climber|high knees/i;
/** Table anti_rotation (core/src/engine/prehab.ts), its members that are not carries, typed by hand. */
const ANTI_ROTATION = ['Bird dogs', 'Side plank', 'Plank shoulder taps', 'Pallof press', 'Dumbbell renegade rows'];
const ISO: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const flatOf = (p: any): { w: number; d: DayKey; y: Day }[] => Object.keys(p.weeks).map(Number).sort((a, b) => a - b).flatMap(w => ISO.map(d => ({ w, d, y: p.weeks[w][d] as Day })));

test('D363: the athletic Push card of week 6 Saturday, the day before the long run, has no Conditioning block and keeps the rest', () => {
  const p = R.build(ATH()), sat = p.weeks[6]!.sat as Day;
  assert.equal(T.handTier((p.weeks[6]!.sun as Day).cardio), 'A');
  assert.equal(sat.title, 'Push');
  assert.deepEqual(labels(sat), ['Main — Pushups (slow 3s eccentric)', 'Chest + knee']);
});

test('D363 guards behaviour that must not change (passes on 1.12.0 too): before a long run under 75 minutes the athletic Push card keeps its Conditioning', () => {
  const p = R.build(ATH()), kept = flatOf(p).filter((x, i, a) => x.y.title === 'Push' && a[i + 1] && T.handTier(a[i + 1]!.y.cardio) === 'B' && labels(x.y).includes('Conditioning'));
  assert.ok(kept.length >= 1, 'a Push card before a 45 to 74 minute long run keeps its finisher');
  for (const k of kept) assert.ok(names(k.y).some(n => LEG_COND.test(n)), 'W' + k.w);
});

test('D363: THE HALF MANNY, week 6 Friday: the two carries give their places to two other trunk drills', () => {
  const core = Array.from(day('hm', 6, 'fri').sections || []).filter((s: Section) => /^Core/.test(String(s.coreHeader || '')));
  assert.equal(core.length, 1);
  assert.equal(core[0]!.coreHeader, 'Core — Anti-Rotation');
  const n = Array.from(core[0]!.items || []).map(i => String(i.name));
  assert.equal(new Set(n).size, 2);
  for (const x of n) assert.ok(ANTI_ROTATION.includes(x), x);
});

test('D363: every focus, gear tier and race here: the day before has no jump, swing, climber or carry, its trunk block still has two drills, and Ball slams may stay', () => {
  let eves = 0, trunk = 0, slams = 0;
  for (const id of ['run_10k', 'run_half', 'run_marathon']) for (const equipment of ['bodyweight', 'minimal', 'commercial', 'crossfit'])
    for (const liftingFocus of ['strength', 'fatloss', 'support_athletic', 'support_prevention']) for (const restDays of [['wed', 'fri'], ['sun', 'wed'], ['mon', 'thu']]) {
      const p = R.build(ATH({ equipment, liftingFocus, restDays, cardioGoals: { run: { ...fixtures.HALF_MANNY.cardioGoals.run, id } } }));
      flatOf(p).forEach(({ w, d, y }, i, a) => {
        const next = a[i + 1];
        if (!next || y.rest || T.handTier(next.y.cardio) !== 'A') return;
        const tag = [id, equipment, liftingFocus, restDays.join('+'), 'W' + w, d].join('/');
        eves++;
        assert.deepEqual(names(y).filter(n => LEG_COND.test(n) || /carry/i.test(n)), [], tag);
        if (names(y).includes('Ball slams')) slams++;
        for (const s of Array.from(y.sections || []) as Section[]) if (s.coreHeader === 'Core — Anti-Rotation') { trunk++; assert.equal((s.items || []).length, 2, tag); }
      });
    }
  assert.ok(eves > 200 && trunk > 20 && slams > 0, eves + ' eves, ' + trunk + ' trunk blocks, ' + slams + ' with slams');
});
