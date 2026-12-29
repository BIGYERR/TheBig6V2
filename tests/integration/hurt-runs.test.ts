// What an injury does to the runs, and the way back (P-HURTRUNS, docs/decisions/injury-overlays.md): the length of a
// swapped run, the long run's steps, race day, the card against its own words, the second week back, the lifting beside
// them, the bandage, and "Any pain on that run?" (P-PAINFREE). Every grid is typed from the ruling. The program is the ruling's own: a half marathon, an 8:00
// mile, rest on Wednesday, starting Monday 2026-09-07, hurt from the Monday of week 4 (day 21).
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { hurtRuns } from '@ia/core/engine/state-overlays.ts';
import { refreshStoredProgram } from '@ia/core/engine/state-refresh.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { easyTarget } from '../../frontends/native/src/mile-nudge/mile-nudge-model.ts';
import { imBackFromInjury, removeOverlay } from '../../frontends/native/src/change-sheet/overlay-writes.ts';
import { painAnswer, painAsk, watchedRun } from '../../frontends/native/src/pain-question/pain-question.ts';
import { overlayChips } from '../../frontends/native/src/change-sheet/overlay-readers.ts';
import { cardioCard } from '../../frontends/native/src/day-detail/cardio-card-model.ts';
import { runMeta } from '../../frontends/native/src/this-week/week-view-model.ts';

const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const RACES = ['run_5k', 'run_10k', 'run_half', 'run_marathon'];
type Any = any;
const cfg = (id = 'run_half', x: object = {}): Any => ({
  name: 'M', primaryPath: 'event', cardioTypes: ['run'], cardioGoals: { run: { id, label: id, mileBestMins: '8', mileBestSecs: '00', ...(RACES.includes(id) ? {} : { baselineDist: '3', goalDist: '1', goalMins: '7', goalSecs: '00' }) } },
  eventTargeted: RACES.includes(id), liftingFocus: 'support_strength', experience: 'intermediate', ageBracket: '18-35', equipment: 'commercial', unit: 'lbs',
  restDays: ['wed'], days: ISO.filter((d) => d !== 'wed'), bench: 135, squat: 155, deadlift: 185, seed: 1013, ...x,
});
const iso = (n: number): string => new Date(Date.UTC(2026, 8, 7 + n)).toISOString().slice(0, 10);
const noon = (n: number): number => new Date(2026, 8, 7 + n, 12).getTime();
const loud = { overlay: (_: unknown, e: unknown) => { throw e; }, freeze: (e: unknown) => { throw e; }, rebuild: (e: unknown) => { throw e; } } as Any;
const stored = (overlays: object[], c: Any = cfg()): Any => ({ ...(buildProgram(structuredClone(c)) as Any), id: 'p1', startDate: iso(0), overlays });
const launch = (overlays: object[], day: number, c?: Any): Any => refreshStoredProgram(memoryStore(), stored(overlays, c), noon(day), loud);
const hurt = (region: string, tier: string, at = 21): object => ({ id: 'a', type: 'injury', from: iso(at), to: null, patch: { injury: { region, tier } }, created: 1 });
/** I'm back, tapped on `day` through the app's own write. */
const back = (region: string, tier: string, day: number, at = 21): object[] => { const s = { store: memoryStore(), prog: stored([hurt(region, tier, at)]) }; imBackFromInjury(s as Any, 'a', noon(day), loud); return s.prog.overlays; };
const runs = (p: Any): [number, string, Any][] => Object.keys(p.weeks).flatMap((w) => ISO.map((d) => [+w, d, p.weeks[w][d]?.cardio] as [number, string, Any])).filter((x) => x[2]);
/** The long run's miles by week from `from` on, the race left out; null where running is off. */
const longs = (p: Any, from: number, to = 13): (number | null)[] => Array.from({ length: to - from + 1 }, (_, i) => runs(p).find(([w, , c]) => w === from + i && /^Long Run/.test(c.subtype))?.[2].dose.mi ?? null);

describe('the long run steps back up', () => {
  test('hurt in week 4 and worked around: 4 miles, then a mile a week until it meets the plan', () => {
    assert.deepEqual(longs(launch([], 21), 3), [5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6], 'the plan');
    assert.deepEqual(longs(launch([hurt('lowback', 'workaround')], 21), 3), [5.5, 4, 5, 6, 7, 8, 9, 8, 10, 8, 6]);
  });
  test('I\'m back does not make it jump: the light week and the weeks after it carry on up the same steps', () => {
    assert.deepEqual(longs(launch(back('lowback', 'workaround', 49), 49), 8), [8, 9, 8, 10, 8, 6]);
  });
  test('no running for four weeks: the steps start the first week running is back, from the run before the injury', () => {
    assert.deepEqual(longs(launch([hurt('lowback', 'protect')], 21), 3, 6), [5.5, null, null, null]);
    assert.deepEqual(longs(launch(back('lowback', 'protect', 49), 49), 8), [4, 5, 6, 7, 8, 6]);
  });
  test('an ankle keeps 60% of it, to the half mile, and climbs back from what was run', () => {
    assert.deepEqual(longs(launch([hurt('ankle', 'workaround')], 21), 4), [2, 3, 3.5, 4, 4.5, 5, 4.5, 6, 4.5, 3.5]);
    assert.deepEqual(longs(launch(back('ankle', 'workaround', 49), 49), 8), [4.5, 5.5, 6.5, 7.5, 8, 6]);
  });
  // A guard, green on v1.15.0 too: what this ruling must not move.
  test('a sore shoulder or elbow moves no long run, and a program with no injury is the one it was', () => {
    for (const r of ['shoulder', 'elbow']) assert.deepEqual(longs(launch([hurt(r, 'protect')], 21), 3), [5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6], r);
    for (const id of [...RACES, 'run_base']) assert.equal(JSON.stringify(launch([], 0, cfg(id)).weeks), JSON.stringify((buildProgram(cfg(id)) as Any).weeks), id);
  });
  test('no long run after an injury is over double the longest one run in the four weeks before it', () => {
    let seen = 0;
    for (const id of RACES) for (const region of ['lowback', 'ankle']) for (const tier of ['workaround', 'protect']) for (const weeks of [1, 2, 4, 6]) {
      const plan = stored([], cfg(id)), end = 21 + weeks * 7; if (end + 14 >= plan.totalWeeks * 7) continue;
      const live = launch([hurt(region, tier)], 21, cfg(id)), s = { store: memoryStore(), prog: stored([hurt(region, tier)], cfg(id)) };
      imBackFromInjury(s as Any, 'a', noon(end), loud);
      // The longest run of a week, in miles, by what its card tells the athlete to run: the words first, then the dose.
      const card = (c: Any): number => { const m = /^Easy (\d+) minutes/.exec(c.detail); return c.type !== 'run' || !c.dose?.tgt || /^Speed|RACE/.test(c.subtype) ? 0 : m ? +m[1]! * 60 / c.dose.tgt : c.dose.k === 'dist' ? c.dose.mi : c.dose.k === 'time' ? c.dose.mins * 60 / c.dose.tgt : 0; };
      const mi = (p: Any, w: number): number => Math.max(0, ...runs(p).filter(([k]) => k === w).map((x) => card(x[2])));
      const ran = (w: number): number => (w < 4 ? mi(plan, w) : w < 4 + weeks ? mi(live, w) : mi(s.prog, w));
      const after = refreshStoredProgram(memoryStore(), { ...stored(s.prog.overlays, cfg(id)) }, noon(end), loud) as Any;
      for (let w = 4 + weeks; w < plan.totalWeeks; w++) { s.prog = after; const best = Math.max(...[1, 2, 3, 4].map((k) => (w - k > 0 ? ran(w - k) : 0))); if (!best || !ran(w)) continue; seen++; assert.ok(ran(w) <= best * 2 + 0.01, [id, region, tier, weeks, 'week', w, ran(w), 'after', best].join(' ')); }
    }
    assert.ok(seen > 100, 'weeks read: ' + seen);
  });
});

describe('when running was off, read off the overlays', () => {
  const prog = (overlays: object[]): Any => ({ startDate: iso(0), totalWeeks: 14, overlays });
  test('a live injury has no end; the light week carries the day the injury began; the second week back is no hurt day', () => {
    assert.deepEqual(hurtRuns(prog([hurt('lowback', 'workaround')])), [{ at: 21, run: 21, full: 21 }]);
    assert.deepEqual(hurtRuns(prog([hurt('lowback', 'protect')])), [{ at: 21, full: 21 }]);
    assert.deepEqual(hurtRuns(prog([hurt('ankle', 'workaround')])), [{ at: 21, run: 21 }]);
    assert.deepEqual(hurtRuns(prog(back('ankle', 'protect', 49))), [{ at: 21, run: 49, full: 56 }]);
    assert.equal(hurtRuns(prog([hurt('shoulder', 'protect')])), null);
    assert.equal(hurtRuns(prog([])), null);
  });
  test('I\'m back twice keeps the first day, and a light week stored before this release starts from itself', () => {
    const s = { store: memoryStore(), prog: stored(back('lowback', 'protect', 49)) }; imBackFromInjury(s as Any, s.prog.overlays[0].id, noon(51), loud);
    assert.deepEqual(s.prog.overlays.find((o: Any) => o.patch.injury.bridge).was, { from: iso(21), tier: 'protect' });
    const old = back('lowback', 'protect', 49).map(({ was: _, ...o }: Any) => o);
    assert.deepEqual(hurtRuns(prog(old)), [{ at: 49, run: 49, full: 49 }]);
  });
  // A guard, green on v1.15.0 too: the span is never stored.
  test('the span is gone from the config the launch hands back', () => {
    assert.equal('_hurtRuns' in launch([hurt('lowback', 'workaround')], 21).cfg, false);
  });
});

describe('a swapped run keeps its own length', () => {
  const all = (x: object, ids = [...RACES, 'run_pace_goal', 'run_mile_time', 'run_base'], more: object = {}): [string, Any, Any][] => ids.flatMap((id) => { const was = buildProgram(cfg(id, more)) as Any, now = buildProgram(cfg(id, { ...more, injury: x })) as Any;
    return runs(was).map(([w, d, c]) => [id + ' W' + w + ' ' + d, c, now.weeks[w][d]?.cardio] as [string, Any, Any]).filter((r) => r[2]); });
  test('a 40 minute tempo is 40 easy minutes, on the card, on This Week and with no speed left on it', () => {
    const [, , now] = all({ region: 'lowback', tier: 'workaround' }, ['run_half']).find(([, c]) => /Whole run about 40:00/.test(c.detail))!;
    assert.match(now.detail, /^Easy 40 minutes, fully conversational\./);
    assert.deepEqual([now.subtype, now.dose.k, now.dose.mins, now.legLoad, now.hurt, runMeta(now)], ['Easy Run', 'time', 40, false, true, '40 min']);
  });
  test('every speed day prints its whole length, 60% of it on a hurt ankle, and up to 75 minutes of a ride or a walk when runs are off', () => {
    for (const [inj, len] of [[{ region: 'lowback', tier: 'workaround' }, (m: number) => m], [{ region: 'ankle', tier: 'workaround' }, (m: number) => Math.max(15, Math.round(m * 0.6))], [{ region: 'hip', tier: 'protect' }, (m: number) => Math.min(75, m)]] as const) {
      const speed = all(inj, RACES).filter(([, c]) => /^Speed Run/.test(c.subtype));
      assert.ok(speed.length > 30, 'speed days read: ' + speed.length);
      for (const [at, c, now] of speed) assert.equal(+/(\d+) minutes/.exec(now.detail)![1]!, len(+/Whole run about (\d+):00/.exec(c.detail)![1]!), at);
    }
  });
  test('no swapped card\'s dose says other than its words', () => {
    let n = 0;
    for (const inj of [{ region: 'knee', tier: 'workaround' }, { region: 'calf', tier: 'workaround' }]) for (const [at, , now] of all(inj)) {
      if (!now.hurt || /RACE DAY/.test(now.subtype)) continue;
      const mins = /^Easy (\d+) minutes/.exec(now.detail), mi = /^([\d.]+) mile run/.exec(now.detail); n++;
      assert.deepEqual([now.dose.k, now.dose.mins ?? now.dose.mi], mins ? ['time', +mins[1]!] : ['dist', +mi![1]!], at);
    }
    assert.ok(n > 300, 'cards read: ' + n);
  });
  test('a recovery run is left alone by the easy plans, whatever day it sits on', () => {
    const rec = ['intermediate', 'advanced'].flatMap((experience) => all({ region: 'lowback', tier: 'workaround' }, RACES, { experience })).filter(([, c]) => /^Recovery Run/.test(c.subtype));   // advanced: one can sit on the second speed day
    assert.ok(rec.length > 60);
    for (const [at, c, now] of rec) assert.deepEqual([now.subtype, now.detail, now.dose, now.hurt], [c.subtype, c.detail, c.dose, undefined], at);
  });
  test('race day prints the race under every region and tier, with the bandage where running is hurt', () => {
    for (const id of RACES) for (const region of ['shoulder', 'elbow', 'lowback', 'hip', 'knee', 'ankle', 'calf']) for (const tier of ['workaround', 'protect']) {
      const [[at, c, now]] = all({ region, tier }, [id]).filter(([, x]) => /RACE DAY/.test(x.subtype)) as [[string, Any, Any]];
      assert.deepEqual([now.subtype, now.detail, now.dose], [c.subtype, c.detail, c.dose], at + ' ' + region);
      assert.equal(now.hurt, /shoulder|elbow/.test(region) ? undefined : true, at + ' ' + region);
    }
  });
});

describe('the second week back, and the lifting', () => {
  test('a race plan runs its own first speed day where that is less hard work, one speed day, and keeps week 1 as it was', () => {
    const plan = buildProgram(cfg()) as Any, half = buildProgram(cfg('run_half', { injury: { region: 'lowback', tier: 'workaround', halfstep: true } })) as Any;
    const speed = (p: Any, w: number): Any[] => runs(p).filter(([k, , c]) => k === w && /^Speed Run/.test(c.subtype)).map((x) => x[2]);
    assert.deepEqual(runs(half).filter(([w]) => w === 1), runs(plan).filter(([w]) => w === 1));
    assert.deepEqual(speed(half, 9).map((c) => c.detail), [speed(plan, 1)[0].detail]);
    assert.notEqual(speed(plan, 9)[0].detail, speed(plan, 1)[0].detail);
  });
  test('worked around, the leg day is never the day before the long run', () => {
    for (const id of RACES) for (const region of ['lowback', 'knee', 'ankle']) for (const restDays of [['wed'], ['mon', 'fri'], ['tue', 'thu', 'sun']]) {
      const on = { restDays, days: ISO.filter((d) => !restDays.includes(d)) }, p = buildProgram(cfg(id, { ...on, injury: { region, tier: 'workaround' } })) as Any;
      for (const [w, d, c] of runs(buildProgram(cfg(id, on)))) if (/^Long Run/.test(c.subtype)) assert.notEqual(p.weeks[w][ISO[ISO.indexOf(d) - 1]!]?.title, 'Legs', [id, region, restDays, w, d].join(' '));
    }
  });
  test('the stretch after a long run leaves a hurt ankle or calf alone, and is whole for a sore back', () => {
    const names = (region: string): string[] => [...new Set(Object.values((buildProgram(cfg('run_half', { cardioGoals: { run: { id: 'run_half', label: 'run_half', mileBestMins: '11', mileBestSecs: '00' } }, injury: { region, tier: 'workaround' } })) as Any).weeks).flatMap((wk: Any) => Object.values(wk).flatMap((d: Any) => (d.sections || []).filter((s: Any) => s.label === 'Post-run mobility').flatMap((s: Any) => s.items.map((i: Any) => i.name)))))] as string[];
    assert.ok(names('lowback').includes('Standing calf stretch'));
    for (const r of ['ankle', 'calf']) assert.deepEqual(names(r), ['Couch stretch', 'Hip 90/90 stretch', 'T-spine mobility', 'Foam roll'], r);
  });
});

describe('the bandage, and who else reads a hurt run', () => {
  test('the sheet marks a hurt run and no other, and adds no word', () => {
    const c = { type: 'run', subtype: 'Easy Run', detail: 'Easy 40 minutes', hurt: true as const };
    assert.deepEqual([cardioCard(c, [])!.hurt, cardioCard(c, [])!.label], [true, 'Run — Easy Run']);
    assert.equal('hurt' in cardioCard({ ...c, hurt: undefined }, [])!, false);
  });
  test('the mile nudge never judges a run an injury changed', () => {
    const c = { type: 'run', subtype: 'Long Run', dose: { tgt: 630 } };
    assert.equal(easyTarget({ cardio: c }), 630);
    assert.equal(easyTarget({ cardio: { ...c, hurt: true } }), null);
  });
});

describe('I\'m back, a pace goal and the pop-up', () => {
  const PACE = cfg('run_pace_goal'); Object.assign(PACE.cardioGoals.run, { targetDist: '1.5', targetMins: '10', targetSecs: '30' });
  const tap = (tier: string, day: number, at: number, c: Any): Any => { const s = { store: memoryStore(), prog: stored([hurt('lowback', tier, at)], c) }; return { sub: (imBackFromInjury(s as Any, 'a', noon(day), loud) as Any).pop.opts.sub, overlays: s.prog.overlays }; };
  /** The interval pace by week, as a clock, from `from` on. */
  const intervals = (p: Any, from: number): string[] => Array.from({ length: p.totalWeeks - from + 1 }, (_, i) => { const t = runs(p).find(([w, , c]) => w === from + i && /Interval/.test(c.subtype) && !c.hurt)?.[2].dose.tgt; return t ? Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') : ''; });
  test('hurt weeks 3 to 5: after the light week the intervals go on from week 3\'s pace, not the calendar\'s', () => {
    assert.deepEqual(intervals(launch([], 35, PACE), 3), ['7:52', '7:52', '7:46', '7:43', '7:40', '7:40', '7:34', '7:31', '7:28'], 'no injury');
    const { sub, overlays } = tap('workaround', 35, 14, PACE);
    assert.deepEqual(intervals(launch(overlays, 35, PACE), 7), ['7:52', '7:52', '7:46', '7:43', '7:40'], 'three weeks hurt and one light: four weeks behind');
    assert.deepEqual(intervals(launch(overlays, 63, PACE), 10), ['7:43', '7:40'], 'and a launch a month later still holds them');
    assert.match(sub, /Full prescription the week after\. Your pace targets resume where you left off, not where the calendar says\. Reaching the original goal pace now needs about 4 more weeks than this block has\./);
  });
  test('✕ on the return week gives back the plan\'s days and keeps the weeks hurt, the day of the tap or three days in', () => {
    for (const day of [35, 38]) {
      const s = { store: memoryStore(), prog: stored([hurt('lowback', 'workaround', 14)], PACE) }; imBackFromInjury(s as Any, 'a', noon(35), loud);
      const light = structuredClone(s.prog.overlays), p = (removeOverlay(s as Any, light[0].id, noon(day), loud) as Any).prog;
      assert.deepEqual(p.overlays.map((o: Any) => [o.from, o.to]), [[iso(35), iso(day - 1)], [iso(42), iso(48)]]);
      assert.deepEqual(overlayChips(p, noon(day)).map((c) => c.title), ['Injury · Week 7'], 'its chip is gone, the second week\'s stays');
      const lifts = (q: Any): string => JSON.stringify(ISO.slice(day - 35).map((d) => q.weeks[6][d].sections)), plan = lifts(launch([], day, PACE));
      assert.notEqual(lifts(launch(light, day, PACE)), plan); assert.equal(lifts(p), plan, 'the rest of the week is the plan\'s');
      // 21 days hurt, and 0 or 3 light ones: three weeks held. The pace moves 3 seconds a week, and week 8 keeps the week before's.
      assert.deepEqual(intervals(launch(p.overlays, day, PACE), 8), ['7:49', '7:43', '7:40', '7:37']);
    }
  });
  const SHORT = 'This week stays light, held at RPE 7. Next week your quality running returns at pace with reduced volume. Everything but the long run is back in full the week after. The long run builds back in steps.';
  const FULL = 'This week stays light, held at RPE 7. Next week your quality running returns at pace with reduced volume. Full prescription the week after.';
  test('a race plan whose long run is still short two weeks on says so, and one that is back on the plan does not', () => {
    assert.equal(tap('workaround', 35, 21, cfg()).sub, SHORT);   // week 6: the grid above is 8 against 10 in week 8
    assert.equal(tap('workaround', 63, 21, cfg()).sub, FULL, 'back in week 10: weeks 12 and 13 are the plan\'s own 8 and 6');
    assert.equal(tap('workaround', 35, 14, cfg('run_base')).sub, FULL, 'a test goal has no steps');
  });
});

describe('any pain on that run', () => {
  // The ruling's grid (D371): the half, hurt in week 4, I'm back on the Monday of week 6 (day 35).
  const said = (weeks: number[], word = 'free'): Any => Object.fromEntries(weeks.map((w) => ['w' + w + '_sun', word]));
  const after = (overlays: object[], answers: Any, day = 35, c?: Any): Any => refreshStoredProgram(memoryStore(), { ...stored(overlays, c), longRunSaid: answers } as Any, noon(day), loud);
  const LIGHT = back('lowback', 'workaround', 35), ALL = [6, 7, 8, 9, 10, 11, 12];
  test('pain free every time: up to a quarter longer each week, never past the plan', () => {
    assert.deepEqual(longs(launch([], 35), 6), [7.5, 9, 10, 11, 8, 12, 8, 6], 'the plan');
    assert.deepEqual(longs(after(LIGHT, {}), 6), [6, 7, 8, 9, 8, 10, 8, 6], 'no answer');
    assert.deepEqual(longs(after(LIGHT, said(ALL)), 6), [6, 7.5, 9, 11, 8, 12, 8, 6]);
  });
  test('sore once repeats the distance, then the steps go on from it', () => {
    assert.deepEqual(longs(after(LIGHT, { ...said(ALL), w7_sun: 'sore' }), 6), [6, 7.5, 7.5, 9, 8, 11, 8, 6]);
  });
  test('still hurt, pain free changes nothing and sore repeats; a pain free run from before I\'m back does not count after it', () => {
    const live = [hurt('lowback', 'workaround')];
    assert.deepEqual(longs(after(live, said([4, 5]), 21), 4), longs(launch(live, 21), 4));
    const plain = longs(launch(live, 21), 4), sore = longs(after(live, said([4], 'sore'), 21), 4);
    assert.deepEqual(sore.slice(0, 2), [plain[0], plain[0]]);
    assert.deepEqual(longs(after(LIGHT, said([5])), 6), longs(after(LIGHT, {}), 6));
  });
  test('on every race plan pain free is never past the plan, nor over a quarter or the step it had without an answer, and sore never grows', () => {
    const STEP: Any = { run_5k: 0.5, run_10k: 1, run_half: 1, run_marathon: 1.5 };
    let grew = 0, weeks = 0;
    for (const id of RACES) for (const start of [2, 4]) for (const off of [1, 3]) {
      // Hurt from the Monday of week `start`, I'm back `off` weeks later; launched the day it began, so nothing is past.
      const c = cfg(id), at = (start - 1) * 7, end = Object.keys((buildProgram(c) as Any).weeks).length, first = start + off;
      const L = back('lowback', 'workaround', at + off * 7, at), every = Array.from({ length: end }, (_, i) => i + 1);
      const miles = (p: Any): number[] => every.map((w) => { const [, , r] = runs(p).find(([k, , x]) => k === w && /^Long Run/.test(x.subtype) && !/RACE|TRIAL/.test(x.subtype)) || []; return r ? r.dose.mi ?? r.dose.mins * 60 / r.dose.tgt : 0; });
      const plan = miles(launch([], at, c)), none = miles(after(L, {}, at, c)), free = miles(after(L, said(every), at, c));
      for (let w = first + 1; w <= end; w++) {
        const i = w - 1, far = Math.max(...free.slice(start - 1, i)), name = [id, start, off, w].join(' ');
        if (!plan[i]) continue;
        weeks++; if (free[i]! > none[i]! + 0.01) grew++;
        assert.ok(free[i]! <= plan[i]! + 0.01 && free[i]! >= none[i]! - 0.01, name + ' is between no answer and the plan');
        assert.ok(free[i]! <= Math.max(far * 1.25, far + STEP[id], far * plan[i]! / Math.max(...plan.slice(0, i))) + 0.01, name + ' is no bigger a step');
        if (w % 3 === 0) assert.ok(miles(after(L, { ...said(every), ['w' + (w - 1) + '_sun']: 'sore' }, at, c))[i]! <= free[i - 1]! + 0.01, name + ' sore');
      }
    }
    assert.ok(weeks > 60 && grew > 15, weeks + ' weeks read, ' + grew + ' longer for the answer');
  });
  test('a hurt ankle repeats what the card printed, the week the runs are full length again', () => {
    // 60% printed in the light week: 3.5. The next week is whole again, and 3.5 is what was run.
    assert.deepEqual(longs(after(back('ankle', 'workaround', 35), said([6], 'sore')), 6, 8), [3.5, 3.5, 4.5]);
  });
  test('no answer leaves no mark on the spans the engine reads, and an answer outside an injury is not read', () => {
    assert.deepEqual(hurtRuns({ ...stored(LIGHT), longRunSaid: said([2]) } as Any), hurtRuns(stored(LIGHT)));
    assert.deepEqual(hurtRuns({ ...stored(LIGHT), longRunSaid: { w5_sun: 'free', w6_sun: 'free', w4_sun: 'sore' } } as Any)!.map((h) => [h.free, h.sore]), [[[41], [27]]]);
  });

  /** A phone with the program on it, its long run of `week` logged. */
  const phone = (overlays: object[], week: number, log: object | null = { run_dist: '6', run_mins: '66' }, x: Any = {}, c?: Any): Any => {
    const store = memoryStore();
    store.set('ia_programs', JSON.stringify([{ ...stored(overlays, c), ...x }]));
    if (log) store.set('ia_logs_p1', JSON.stringify({ ['w' + week + '_sun']: { week, ts: 1, ...log } }));
    return store;
  };
  /** The program in hand, as This Week holds it: the phone's own, launched. */
  const held = (store: Any, day: number): Any => refreshStoredProgram(store, JSON.parse(store.get('ia_programs'))[0], noon(day), loud);
  const ask = (store: Any, week: number, day = week * 7 - 1): Any => painAsk(store, held(store, day), week, 'sun', new Date(noon(day)));
  test('it is asked after a hurt or returning athlete\'s long run, by hand or from the watch', () => {
    assert.deepEqual(ask(phone(LIGHT, 6), 6), { progId: 'p1', key: 'w6_sun' });
    assert.deepEqual(ask(phone([hurt('lowback', 'workaround')], 4), 4), { progId: 'p1', key: 'w4_sun' });
    const rec = (week: number, key: string, to = 'card'): Any => ({ to, prog: 'p1', week, key });
    assert.deepEqual(watchedRun([rec(5, 'sun'), rec(6, 'sun'), rec(6, 'tue'), rec(7, 'mon', 'none')]), { prog: 'p1', week: 6, day: 'sun' });
    assert.equal(watchedRun([rec(6, 'sun', 'rest')]), null);
  });
  test('it stays unasked with no injury, no run, a skip, another sport, an answer given, another day, or once the plan is whole', () => {
    assert.equal(ask(phone([], 6), 6), null, 'no injury');
    assert.equal(ask(phone(LIGHT, 6, null), 6), null, 'nothing logged');
    assert.equal(ask(phone(LIGHT, 6, { run_dist: '', run_mins: '', notes: 'x' }), 6), null, 'a note alone');
    assert.equal(ask(phone(LIGHT, 6, { run_mins: '60', swapTo: 'bike' }), 6), null, 'a ride in its place');
    const day = phone(LIGHT, 6); day.set('ia_comp_p1', JSON.stringify({ w6_sun: { ts: 1, status: 'skipped' } })); assert.equal(ask(day, 6), null, 'the day skipped');
    const part = phone(LIGHT, 6); part.set('ia_parts_p1', JSON.stringify({ w6_sun: { run: 1 } })); assert.equal(ask(part, 6), null, 'the run skipped');
    assert.equal(ask(phone(LIGHT, 6, undefined, { longRunSaid: said([6]) }), 6), null, 'answered');
    const tue = phone(LIGHT, 6); tue.set('ia_logs_p1', JSON.stringify({ w6_tue: { week: 6, ts: 1, run_dist: '4', run_mins: '40' } })); assert.equal(painAsk(tue, held(tue, 36), 6, 'tue', new Date(noon(36))), null, 'not the long run');
    assert.equal(ask(phone(LIGHT, 6), 6, 49), null, 'logged after the next long run\'s day went by');
    assert.equal(ask(phone(LIGHT, 12), 12), null, 'weeks 12 and 13 are the plan\'s');
    assert.equal(ask(phone(LIGHT, 6, undefined, {}, cfg('run_base')), 6), null, 'a test goal has no steps');
  });
  test('the answer is kept on its program, sets the next long run and says what it did', () => {
    const go = (word: Any, overlays = LIGHT, week = 6): Any => { const s = phone(overlays, week), r = painAnswer(s, { progId: 'p1', key: 'w' + week + '_sun' }, word, noon(week * 7 - 1), loud)!; return [r.toast, JSON.parse(s.get('ia_programs'))[0].longRunSaid, longs(r.prog, week + 1, week + 1)]; };
    assert.deepEqual(go('free'), ['Next long run 7.5 mi. Full plan by week 12.', { w6_sun: 'free' }, [7.5]]);
    assert.deepEqual(go('sore'), ['Next long run 6 mi. Full plan by week 12.', { w6_sun: 'sore' }, [6]]);
    const live = go('sore', [hurt('lowback', 'workaround')], 4);
    assert.match(live[0], /^Next long run [\d.]+ mi\.$/, 'still hurt, no week is promised');
  });
  test('an answer outlives I\'m back tapped later on the same program in hand', () => {
    const s: Any = { store: memoryStore(), prog: after([hurt('lowback', 'workaround')], said([5], 'sore')) };
    assert.deepEqual((imBackFromInjury(s, 'a', noon(35), loud) as Any).prog.longRunSaid, { w5_sun: 'sore' });
  });
  test('the second week\'s chip owns up to a long run still on its steps', () => {
    // Day 49, the Monday after the second week: September 7 and 49 days is October 26.
    const chip = (c: Any, day: number, at: number): string => (overlayChips(launch(back('lowback', 'workaround', day, at), day + 7, c), noon(day + 7))[0] as Any).sub;
    assert.equal(chip(cfg(), 35, 21), 'Lower Back (working around it). Back to normal Mon Oct 26, all but the long run.');
    assert.equal(chip(cfg('run_base'), 14, 7), 'Lower Back (working around it). Back to normal Mon Oct 5.');
  });
});
