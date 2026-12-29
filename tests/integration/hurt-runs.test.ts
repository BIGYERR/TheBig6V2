// What an injury does to the runs, and the way back (P-HURTRUNS, docs/decisions/injury-overlays.md): the length of a
// swapped run, the long run's steps, race day, the card against its own words, the second week back, the lifting beside
// them, and the bandage. Every grid is typed from the ruling. The program is the ruling's own: a half marathon, an 8:00
// mile, rest on Wednesday, starting Monday 2026-09-07, hurt from the Monday of week 4 (day 21).
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { hurtRuns } from '@ia/core/engine/state-overlays.ts';
import { refreshStoredProgram } from '@ia/core/engine/state-refresh.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { easyTarget } from '../../frontends/native/src/mile-nudge/mile-nudge-model.ts';
import { imBackFromInjury, removeOverlay } from '../../frontends/native/src/change-sheet/overlay-writes.ts';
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
