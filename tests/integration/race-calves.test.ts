// A race goal's calf, foot and hip work (D361 P-RACECALVES, docs/decisions/race-calves.md): on the 5K, 10K, half and
// marathon goals the leg day's first foot drill is always calf work, the bent knee raise climbs by reps, the drills turn
// by the program week, and near a long run of 75 minutes or more they are the ones that leave nothing sore. Every other
// goal keeps its draw.
//
// Oracles are typed by hand from the ruling's grid and its dose line, never asked of the app.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import type { Cfg, Day, Item, Section } from '@ia/core';
import { fixtures, loadCore } from '../support/core-engine.ts';
import * as R from '../support/run-week-layout.ts';

const IA = loadCore();
const HM = (over: Partial<Cfg> = {}): Cfg => Object.assign(R.clone(fixtures.HALF_MANNY), over);
const goal = (id: string, over: Partial<Cfg> = {}): Cfg => HM({
  cardioGoals: { run: { ...fixtures.HALF_MANNY.cardioGoals.run, id } } as Cfg['cardioGoals'], ...over });
const SOLEUS = 'Single-leg bent-knee soleus raise', STEP = 'Single-leg calf raise off a step', HOLD = 'Split-squat heel-raise hold';
const CHOP = 'Cross chop step (band)', COP = 'Copenhagen plank (bent knee)';
const RACES = ['run_5k', 'run_10k', 'run_half', 'run_marathon'];

const say = (i: Item): string => i.name + ' ' + i.detail;
const block = (y: Day | undefined, re: RegExp): string[] => {
  const s = Array.from(y?.sections || []).find((x: Section) => x.hip && re.test(String(x.label || '')));
  return Array.from(s?.items || []).map(say);
};
const foot = (y: Day | undefined): string[] => block(y, /^Foot & ankle$/);
const hip = (y: Day | undefined): string[] => block(y, /^Hip stability$/);
/** Every leg day of a program that carries the foot block: its week, its day. */
const legDays = (p: any): { w: number; y: Day }[] => Object.keys(p.weeks).map(Number).sort((a, b) => a - b)
  .flatMap((w) => Object.values(p.weeks[w] as Record<string, Day>).filter((y) => foot(y).length > 0).map((y) => ({ w, y })));
const all = (p: any): string[] => Object.values(p.weeks as Record<string, Record<string, Day>>).flatMap((wk) => Object.values(wk))
  .flatMap((y) => Array.from(y.sections || []) as Section[]).flatMap((s) => Array.from(s.items || []).map((i) => String(i.name)));

describe('THE HALF MANNY, week by week (long runs of 75 minutes and up from week 4)', () => {
  const p = R.build(HM());
  const thu = (w: number): Day => p.weeks[w]!.thu as Day;
  test('the first foot drill is calf work every week to week 13, at the ruled dose', () => {
    assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((w) => foot(thu(w))[0]), [
      SOLEUS + ' 2×12 each, slow', STEP + ' 2×12 each, slow', SOLEUS + ' 2×15 each, slow',
      HOLD + ' 2×30 sec each, band row', SOLEUS + ' 2×12 each, slow', HOLD + ' 2×30 sec each, band press out',
      SOLEUS + ' 2×12 each, slow', HOLD + ' 2×30 sec each, band lift up', SOLEUS + ' 2×12 each, slow',
      HOLD + ' 2×30 sec each, band row', SOLEUS + ' 2×12 each, slow', HOLD + ' 2×30 sec each, band press out',
      SOLEUS + ' 2×12 each, slow']);
  });
  test('the second foot drill turns: tibialis in weeks 1, 4, 7, 10, 13, balance in weeks 2, 5, 8, 11, neither in weeks 3, 6, 9, 12', () => {
    for (const w of [1, 4, 7, 10, 13]) assert.match(foot(thu(w))[1]!, /tibialis raise/i, 'W' + w);
    for (const w of [2, 5, 8, 11]) assert.match(foot(thu(w))[1]!, /balance hold|pass-around/i, 'W' + w);
    for (const w of [3, 6, 9, 12]) assert.doesNotMatch(foot(thu(w))[1]!, /tibialis raise|balance hold|pass-around|calf|soleus|heel-raise|tiptoe/i, 'W' + w);
  });
  test('the hip block: Copenhagen in week 1, a hip flexor drill in weeks 2, 5, 8 and 11, the cross chop step in week 3 alone', () => {
    assert.equal(hip(thu(1))[0], COP + ' 2×20 sec each');
    for (const w of [2, 5, 8, 11]) assert.match(hip(thu(w))[0]!, /hip flexion|hip flexor raise/i, 'W' + w);
    assert.equal(hip(thu(3))[0], CHOP + ' 2×10 each');
    assert.equal(all(p).filter((n) => n === CHOP).length, 1);
    for (const w of [4, 5, 6, 7, 8, 9, 10, 11, 12]) assert.doesNotMatch(hip(thu(w)).join(), /copenhagen|chop/i, 'W' + w);
  });
  test('race week keeps its fixed mobility pair (D8)', () => {
    assert.deepEqual(block(thu(14), /mobility only/), ['Standing ankle CARs 2×5 each direction', 'Toe yoga (splay + big-toe lifts) 2×10 each foot']);
  });
});

test('a 5K has no long run of 75 minutes: the bent knee raise is 2×12, 2×15, 2×20 in weeks 1, 3 and 5, and the step raise fills weeks 2 and 4', () => {
  const p = R.build(goal('run_5k', { liftingFocus: 'balanced' }));   // a focus with no calf raise of its own on the card
  const at = (w: number): string => legDays(p).find((x) => x.w === w)?.y ? foot(legDays(p).find((x) => x.w === w)!.y)[0]! : '';
  assert.deepEqual([1, 3, 5].map(at), [SOLEUS + ' 2×12 each, slow', SOLEUS + ' 2×15 each, slow', SOLEUS + ' 2×20 each, slow']);
  assert.deepEqual([2, 4].map((w) => at(w).replace(/ 2×.*/, '')), [STEP, STEP]);
});

test('the ladder waits near a long run and goes on after it: an 8:00 miler\'s marathon prints 2×12, 2×15, 2×12 before week 5\'s long run, then 2×20', () => {
  const p = R.build(goal('run_marathon', { liftingFocus: 'balanced',
    cardioGoals: { run: { ...fixtures.HALF_MANNY.cardioGoals.run, id: 'run_marathon', mileBestMins: '8', mileBestSecs: '00' } } as Cfg['cardioGoals'] }));
  assert.deepEqual([1, 3, 5, 7].map((w) => foot(legDays(p).find((x) => x.w === w)!.y)[0]),
    [SOLEUS + ' 2×12 each, slow', SOLEUS + ' 2×15 each, slow', SOLEUS + ' 2×12 each, slow', SOLEUS + ' 2×20 each, slow']);
});

test('on all four races, four gear tiers and four focuses: near a long run no Copenhagen, no cross chop and no step raise; the bent knee raise climbs one rung at a time and is back at 2×12 near one', () => {
  const RUNGS = ['2×12 each, slow', '2×15 each, slow', '2×20 each, slow'];
  let near = 0, clear = 0, top = 0, afterNear = 0;
  for (const id of RACES) for (const equipment of ['bodyweight', 'home_basic', 'commercial', 'crossfit'] as Cfg['equipment'][])
    for (const liftingFocus of ['strength', 'balanced', 'support_athletic', 'support_prevention'] as Cfg['liftingFocus'][])
      for (const [restDays, mile] of [[['sun', 'wed'], '9'], [['fri'], '9'], [['sun', 'wed'], '6'], [['mon'], '6']] as [Cfg['restDays'], string][]) {
        const tag = [id, equipment, liftingFocus, restDays, mile + ':00 mile'].join('/');
        // A 6:00 miler's easy weeks fall back under 75 minutes, so a clear week follows a near one.
        const p: any = R.build(goal(id, { equipment, liftingFocus, restDays,
          cardioGoals: { run: { ...fixtures.HALF_MANNY.cardioGoals.run, id, mileBestMins: mile, mileBestSecs: '00' } } as Cfg['cardioGoals'] }));
        const ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
        const days: { w: number; d: string; y: Day }[] = [];
        for (const w of Object.keys(p.weeks).map(Number).sort((a, b) => a - b)) for (const d of ORDER) days.push({ w, d, y: p.weeks[w][d] });
        // D273's own test of a long run: 75 minutes and up reads as tier A.
        const big = (i: number): boolean => { const c = days[i]?.y?.cardio; return !!c && IA.eval('_longRunTier')(c) === 'A'; };
        let rung = 0, wasNear = false;
        days.forEach(({ w, y }, i) => {
          if (!foot(y).length) return;
          const f = foot(y), taper = (y.sections || []).some((s) => /^Taper$/.test(String(s.label)));
          const isNear = taper || big(i + 1) || big(i + 2);
          const words = f.concat(hip(y)).join(' ; ');
          if (isNear) { near++; assert.doesNotMatch(words, /copenhagen|cross chop|off a step/i, tag + ' W' + w); }
          if (w % 2 === 1) {
            assert.ok(f[0]!.startsWith(SOLEUS + ' '), tag + ' W' + w + ' ' + f[0]);
            if (!isNear) { rung++; clear++; if (wasNear) afterNear++; }
            assert.equal(f[0], SOLEUS + ' ' + (isNear ? RUNGS[0] : RUNGS[Math.min(rung, 3) - 1]), tag + ' W' + w);
            if (!isNear && rung >= 3) top++;
          } else if (isNear) assert.ok(f[0]!.startsWith(HOLD + ' 2×30 sec each'), tag + ' W' + w + ' ' + f[0]);
          wasNear = isNear || (wasNear && w % 2 === 0);
          assert.equal(new Set(f).size, 2, tag + ' W' + w + ' two foot drills, not one twice');
          if (equipment === 'bodyweight') assert.doesNotMatch(words, /(?<!IT )band|\bKB\b|kettlebell/i, tag + ' W' + w);
        });
      }
  assert.ok(near > 100 && clear > 100 && top > 20 && afterNear > 0, JSON.stringify({ near, clear, top, afterNear }));
});

test('a card that already prints a loaded standing or split-stance calf raise prints no step raise that day', () => {
  let held = 0;
  for (const id of RACES) for (const liftingFocus of ['support_prevention', 'hypertrophy'] as Cfg['liftingFocus'][]) for (const seed of [1013, 3039, 76308]) {
    for (const { w, y } of legDays(R.build(goal(id, { liftingFocus, seed, equipment: 'commercial' })))) {
      const loaded = (y.sections || []).filter((s) => !s.hip).flatMap((s) => s.items || []).some((i) => /calf raise/i.test(i.name) && !/seated/i.test(i.name));
      if (!loaded) continue;
      if (w % 2 === 0) held++;
      assert.doesNotMatch(foot(y).join(), /off a step/, id + ' ' + liftingFocus + ' ' + seed + ' W' + w);
    }
  }
  assert.ok(held > 0, 'an even week held one');
});

test('injury drops come first: a worked-around calf prints none of the three calf drills and no tiptoe walk; a hurt hip no Copenhagen and no cross chop; every block keeps its count', () => {
  for (const id of RACES) {
    const calf = R.build(goal(id, { injury: { region: 'calf', tier: 'workaround' } as Cfg['injury'] }));
    assert.doesNotMatch(all(calf).join('|'), /soleus raise|off a step|heel-raise hold|tiptoe/i, id);
    for (const tier of ['workaround', 'protect']) {
      const h = R.build(goal(id, { injury: { region: 'hip', tier } as Cfg['injury'] }));
      assert.doesNotMatch(all(h).join('|'), /copenhagen|cross chop/i, id + ' ' + tier);
      for (const { y, w } of legDays(h)) assert.equal(foot(y).length, 2, id + ' ' + tier + ' W' + w);
    }
    for (const { y, w } of legDays(calf)) assert.equal(foot(y).length, 2, id + ' calf W' + w);
  }
});

test('guards behaviour that must not change (passes on 1.11.0 too): the 1.5 mile test and the running base print none of the race drills and no climbing dose', () => {
  for (const id of ['run_1p5', 'run_base']) for (const equipment of ['bodyweight', 'commercial'] as Cfg['equipment'][]) {
    const p: any = R.build(goal(id, { equipment, eventTargeted: false, raceDate: '' }));
    const names = all(p);
    assert.ok(!names.includes(STEP) && !names.includes(CHOP), id);
    const doses = legDays(p).flatMap(({ y }) => foot(y)).filter((s) => s.startsWith(SOLEUS));
    assert.deepEqual([...new Set(doses)].filter((s) => s !== SOLEUS + ' 2×12 each, slow'), [], id);
  }
});

test('the two new drills are prehab: no training pattern, and half price in the day\'s set budget', () => {
  for (const n of [STEP, CHOP, SOLEUS, HOLD]) assert.equal(IA.eval('_pattern')(n), null, n);
  // 12 + 3 + 3 = 18 working sets, and two drills of two sets at half price are 2: 20, the cap, so nothing is cut.
  const day = (n: string) => [
    { label: 'Main lift', items: [{ name: 'Back squat', detail: '12×5' }] },
    { label: 'Accessory', items: [{ name: 'Dumbbell curl', detail: '3×12' }, { name: 'Hammer curl', detail: '3×12' }] },
    { label: 'Foot & ankle', hip: true, items: [{ name: n, detail: '2×12 each, slow' }, { name: 'Tibialis raise (wall lean)', detail: '2×20' }] }];
  for (const n of [STEP, CHOP]) { const at = day(n); assert.equal(IA.eval('capSessionBudget')(at, null), at, n); }
});
