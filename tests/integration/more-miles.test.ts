// More miles for an athlete who already runs more than the plan asks (D357 A7, docs/decisions/race-plans.md). They type
// the miles a week of the past month under their longest run. An early long run starts at three quarters of the longest,
// the easy runs grow to an hour at most, and the week never passes what they typed unless the plan's own does.
//
// Beside the lifting (calls 11 to 14): an easy run on the leg day stops at 45 minutes, the one the day before the long run
// keeps the plan's length, an early long run on the race path stops under 75 minutes when that costs a mile or less, and
// a race goal switched for another keeps both answers. What the switch does to the dates is race-move.test.ts.
//
// Every row is typed by hand from the ruling's tables: an 8:00 mile, easy runs at 10:30, a whole speed day counted at
// the easy pace. Programs are the wizard's own Generate on Monday 2026-08-31 (support/race-opening.ts).
//
// Seven tests guard behaviour that must not change, and pass on 1.14.1 too: no answer, 10 miles a week, an answer on a
// goal that is not a race, a program with a day trained, the gate without the miles, the limits on every rest pattern
// (no run is made longer there), and a race switched for a goal that is not one.
process.env['TZ'] = 'America/New_York';
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { commitGoalChange } from '../../frontends/native/src/program-list/list-writes.ts';
import { setProgRace } from '../../frontends/native/src/week-dates/week-dates.ts';
import type { Draft } from '../../frontends/native/src/wizard/wizard-readers.ts';
import { ISO, J, MONDAY, at, atInstant, boom, easy, from, launch, long, longs, open, plus, runs, says, speed, stored } from '../support/race-opening.ts';

/** Four runs beside a strength goal; without it the race path's own five. */
const LIFT: Partial<Draft> = { primaryPath: 'both', liftingFocus: 'strength' };
const at8 = (goal: string, longest: string, weekly: string, over: Partial<Draft> = {}, week = 1): any => open(goal, week, longest, over, MONDAY, weekly).prog;
/** The same program with neither answer on it: the plan's own weeks. */
const planOf = (p: any): any => { const { _runOpen: _, ...cfg } = p.cfg; return buildProgram(cfg); };
const easySec = (p: any): number => runs(p, 1).find((c) => /^Recovery Run/.test(c.subtype)).dose.tgt;
const mins = (c: any, sec: number): number => /^Speed Run/.test(c.subtype) ? +/Whole run about (\d+):00/.exec(c.detail)![1]! : c.dose.k === 'dist' ? c.dose.mi * sec / 60 : c.dose.mins;
const miles = (p: any, w: number): number => runs(p, w).reduce((a, c) => a + mins(c, easySec(p)), 0) * 60 / easySec(p);
const week = (p: any, w = 1): string => from(p, w).map((k) => Math.round(miles(p, k))).join(', ');
const label = (p: any, w: number): string => long(p, w).subtype.replace(/^Long Run( — )?/, '');

describe('the weeks an athlete who already runs gets', () => {
  // goal, miles a week, longest, lifting goal | long runs | week 1's easy runs | miles a week
  const ROWS: [string, string, string, boolean, string, number[], string][] = [
    ['run_5k', '20', '8', true, '6, 6, 6, 6, 6, 6, 3.1', [55, 55], '20, 20, 20, 20, 20, 20, 12'],
    ['run_10k', '25', '10', true, '7, 7, 7, 7, 7, 7, 6.2', [60, 60], '21, 22, 22, 22, 23, 23, 19'],
    ['run_half', '25', '10', true, '7, 7, 7, 7, 7, 7.5, 9, 10, 11, 8, 12, 8, 6', [60, 60], '22, 22, 22, 22, 22, 22, 25, 25, 25, 19, 25, 17, 15'],
    ['run_marathon', '30', '12', true, '7, 7, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 14, 16, 90 min, 18, 15, 12, 10', [60, 60], '22, 21, 22, 19, 24, 25, 19, 27, 28, 27, 29, 30, 20, 30, 25, 23, 20'],
    ['run_half', '25', '10', false, '7, 7, 7, 7, 7, 7.5, 9, 10, 11, 8, 12, 8, 6', [55, 50, 45], '25, 25, 25, 25, 25, 25, 25, 25, 25, 19, 26, 18, 16'],
    ['run_marathon', '30', '12', false, '9, 9, 9, 6.2, 9, 9.32, 7, 11, 12.5, 120 min, 14, 16, 90 min, 18, 15, 12, 10', [60, 60, 45], '28, 28, 28, 25, 29, 30, 23, 30, 30, 30, 30, 30, 20, 32, 27, 25, 22'],
  ];
  for (const [goal, weekly, longest, lift, long7, easy1, wk] of ROWS) test(`${goal}, ${weekly} miles a week, longest ${longest}, ${lift ? 'a lifting goal' : 'no lifting goal'}`, () => {
    const p = at8(goal, longest, weekly, lift ? LIFT : {});
    assert.equal(longs(p, 1), long7);
    assert.deepEqual(easy(p, 1), easy1);
    assert.equal(week(p), wk);
  });
  test('the longest run left blank: the long runs are the plan\'s, and the easy runs alone grow, none past that week\'s long run', () => {
    const p = at8('run_half', '', '25', LIFT);
    assert.deepEqual(p.cfg._runOpen, { week: 1, weekly: 25 });
    assert.equal(longs(p, 1), '3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6');
    // 3.7 miles at 10:30 is 38:51, so 35 minutes in week 1; 4.5 is 47:15, so 45 in week 2.
    assert.deepEqual([easy(p, 1), easy(p, 2), easy(p, 4)], [[35, 35], [45, 45], [60, 60]]);
    assert.equal(label(p, 11), 'Peak');
  });
});

describe('nothing changes', () => {
  test('without the answer: no figure is stored, and the program is the one it was to the byte', () => {
    for (const goal of ['run_5k', 'run_10k', 'run_half', 'run_marathon']) for (const over of [LIFT, {}]) {
      const p = at8(goal, '10', '', over);
      assert.deepEqual(p.cfg._runOpen, { week: 1, mi: 10, ease: 1 });
      assert.equal(J(p.weeks), J(planOf(p).weeks), goal);
    }
  });
  test('at 10 miles a week, on the half and the marathon', () => {
    for (const goal of ['run_half', 'run_marathon']) for (const over of [LIFT, {}]) { const p = at8(goal, '5', '10', over); assert.equal(J(p.weeks), J(planOf(p).weeks), goal); }
  });
  test('on a goal that is not a race', () => {
    for (const goal of ['run_base', 'run_pace_goal']) assert.equal('_runOpen' in at8(goal, '5', '30').cfg, false);
  });
  test('with a day trained: a program with no figure on it keeps its plan, and its bytes do not move', () => {
    const { prog } = open('run_half', 1, '10', {}, MONDAY, '25'), { _runOpen: _, ...cfg } = prog.cfg;
    const store = memoryStore({ ia_active: prog.id, ia_programs: J([{ ...prog, cfg, weeks: (buildProgram(cfg) as any).weeks }]), ['ia_comp_' + prog.id]: J({ w1_mon: { ts: 1, status: 'complete' } }) });
    const before = store.get('ia_programs'), p = launch(store, '2026-09-01');
    assert.equal(store.get('ia_programs'), before);
    assert.equal(longs(p, 1), '3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6');
  });
  test('an answer of 0, or one that is no number, is no answer', () => {
    for (const x of ['0', '.', 'x']) assert.deepEqual(at8('run_half', '10', x).cfg._runOpen, { week: 1, mi: 10, ease: 1 }, x);
    assert.equal(at8('run_half', '10', '25').cfg._runOpen.weekly, 25, 'and a number is');
  });
});

test('the limits hold on every plan: 4 plans, 3 mile times, both run counts, one speed day and two, 5 weekly miles, 3 longest runs', () => {
  const SOFT: Record<string, number[]> = { run_5k: [7], run_10k: [7], run_half: [10, 12, 13], run_marathon: [4, 7, 13, 15, 16, 17] };
  let progs = 0, raised = 0, grown = 0;
  for (const goal of Object.keys(SOFT)) for (const mile of ['6', '8', '12']) for (const lift of [true, false]) for (const experience of ['intermediate', 'advanced'] as const) {
    const cardioGoals = (weekMiles: string, baselineDist: string): any => ({ run: { id: goal, label: goal, mileBestMins: mile, mileBestSecs: '00', baseline: baselineDist + ' mi', baselineDist, weekMiles } });
    const first = open(goal, 1, '20', { ...(lift ? LIFT : {}), experience, cardioGoals: cardioGoals('', '20') }).prog, plan = planOf(first), sec = easySec(plan);
    const top = Math.max(...from(plan, 1).map((w) => mins(long(plan, w), sec)));
    for (const W of [10, 20, 30, 40, 50]) for (const L of [5, 10, 16]) {
      const cfg = { ...first.cfg, _runOpen: { week: 1, mi: L, ease: 1, weekly: W } };
      // The gate is A6's, held by its own tests: here the longest run is one the plan opens on.
      const p = buildProgram(cfg as never) as any; progs++;
      for (const w of from(p, 1)) {
        const what = `${goal} ${mile}:00 ${lift ? 'lifting' : ''} ${experience} runs ${W}, longest ${L}, week ${w}`, was = mins(long(plan, w), sec), now = mins(long(p, w), sec);
        if (now > was + 0.01) {
          raised++;
          assert.ok(now * 60 / sec <= L * 0.75 + 0.01, what + ': an early long run is three quarters of their longest at most');
          if (lift) assert.ok(now < 75, what + ': under 75 minutes beside a lifting goal');
          assert.ok(now <= (goal === 'run_5k' || goal === 'run_10k' ? Math.max(top, 75) : top) + 0.01, what + ': never past the plan\'s own longest');
          assert.ok(!SOFT[goal]!.includes(w), what + ': an easy or taper week\'s long run does not move');
        }
        const a = easy(p, w), b = easy(plan, w);
        a.forEach((m, i) => { if (a.length !== b.length || m > b[i]!) { grown++; assert.ok(m <= 60 && (m <= now + 0.01 || b.includes(m)), what + `: an easy run of ${m} beside a long run of ${now}`); } });
        assert.ok(miles(p, w) <= Math.max(W, miles(plan, w)) + 0.05, what + `: ${miles(p, w)} miles`);
        if (now >= was - 0.01) assert.deepEqual(speed(p, w), speed(plan, w), what + ': the speed days, word for word');
      }
      const last = p.totalWeeks;
      assert.equal(J(ISO.map((d) => p.weeks[last][d]?.cardio)), J(ISO.map((d) => plan.weeks[last][d]?.cardio)), goal + ': race week');
    }
  }
  assert.deepEqual([progs, raised > 500, grown > 5000], [720, true, true], `${raised} long runs raised, ${grown} easy runs grown`);
});

describe('beside the lifting', () => {
  const day = (p: any, w: number, d: string): string => { const x = p.weeks[w][d], c = x?.cardio; return (/^Leg/.test(x?.title || '') ? 'legs ' : '') + (c ? c.subtype.split(' ')[0] + (c.dose?.mins ? ' ' + c.dose.mins : '') : 'no run'); };
  test('the leg day: its easy run stops at 45 minutes, and what the other easy days cannot hold is not run', () => {
    // Rest Monday and Friday. 25 miles is 262 minutes; the long run is 73, the speed day 36, Wednesday is at its hour.
    const p = at8('run_half', '10', '25', { restDays: ['mon', 'fri'] });
    assert.deepEqual(['wed', 'thu', 'sun'].map((d) => day(p, 3, d)), ['Recovery 60', 'legs Recovery 45', 'Long']);
    assert.equal(Math.round(miles(p, 3)), 20);
  });
  test('the leg day: the other easy days take its minutes where they have room', () => {
    // Rest Wednesday: 153 minutes over three easy days, 45 of them on Friday, the leg day.
    const p = at8('run_half', '10', '25');
    assert.deepEqual(['mon', 'thu', 'fri'].map((d) => day(p, 1, d)), ['Recovery 55', 'Recovery 50', 'legs Recovery 45']);
    assert.equal(Math.round(miles(p, 1)), 25);
  });
  test('the day before the long run keeps the plan\'s own easy run', () => {
    // Rest Sunday: the long run is Saturday, and Friday is the plan's 20 minutes in weeks 1 and 2.
    const p = at8('run_half', '16', '40', { restDays: ['sun'] });
    for (const w of [1, 2]) assert.deepEqual(['tue', 'wed', 'fri', 'sat'].map((d) => day(p, w, d)), ['Recovery 60', 'Recovery 60', 'Recovery 20', 'Long'], 'week ' + w);
  });
  test('the race path: an early long run stops under 75 minutes when that costs a mile or less', () => {
    // At 10:30 easy, 7 miles is 73:30 and 7.5 is 78:45. Three quarters of 10 is 7.5, of 11 is 8, of 12 is 9.
    const first = (longest: string, weekly: string): string => says(long(at8('run_half', longest, weekly), 1));
    assert.deepEqual([first('10', '25'), first('11', '30'), first('12', '30')], ['7 mi', '7 mi', '9 mi']);
  });
  test('the limits hold on every rest pattern: 4 plans, 29 patterns, one speed day and two', () => {
    const rests: string[][] = [[], ...ISO.map((d) => [d]), ...ISO.flatMap((a, i) => ISO.slice(i + 1).map((b) => [a, b]))];
    const seen = { legs: 0, eve: 0 };
    for (const goal of ['run_5k', 'run_10k', 'run_half', 'run_marathon']) for (const restDays of rests) for (const experience of ['intermediate', 'advanced'] as const) {
      const { cfg } = open(goal, 1, '16', { restDays, experience } as any, MONDAY, '40').prog, p = buildProgram(cfg) as any, plan = planOf(p);
      for (const w of from(p, 1)) ISO.forEach((d, i) => {
        const c = p.weeks[w][d]?.cardio; if (!/^Recovery Run/.test(c?.subtype || '')) return;
        const was = plan.weeks[w][d].cardio.dose.mins, what = `${goal} rest ${restDays} ${experience} week ${w} ${d}`;
        assert.ok(c.dose.mins >= was, what + ': no run is shorter than the plan\'s');
        if (/^Leg/.test(p.weeks[w][d].title)) { seen.legs++; assert.ok(c.dose.mins <= Math.max(45, was), what + `: ${c.dose.mins} on the leg day`); }
        if (/^Long Run/.test(p.weeks[w][ISO[(i + 1) % 7]!]?.cardio?.subtype || '')) { seen.eve++; assert.equal(c.dose.mins, was, what + ': the day before the long run'); }
      });
    }
    assert.ok(seen.legs > 500 && seen.eve > 300, J(seen));
  });
});

describe('the card says what is true of the new runs', () => {
  test('5K: six long runs of 6 miles have no peak and hold nothing', () => {
    const p = at8('run_5k', '8', '20', LIFT);
    assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((w) => label(p, w)), ['', '', '', '', '', '', 'Taper']);
    for (const w of [4, 6]) assert.match(long(p, w).note, /^LONG RUN: /, 'week ' + w);
    assert.match(long(p, 1).detail, /^6 Mile Run: 6 mile run/);
  });
  test('half: week 5 is no hold after four weeks of the same, week 11 is still the peak', () => {
    const p = at8('run_half', '10', '25');
    assert.match(long(p, 5).note, /^LONG RUN: /);
    assert.deepEqual([10, 11, 12, 13].map((w) => label(p, w)), ['Cutback', 'Peak', 'Dress Rehearsal', 'Taper']);
  });
  test('half: a hold is said where the long run did jump the week before', () => {
    // Three quarters of 6 is 4.5: weeks 1 and 2 at 4.5, then the plan's 5.5, 6.5 and 6.5.
    const p = at8('run_half', '6', '20', LIFT);
    assert.ok(longs(p, 1).startsWith('4.5, 4.5, 5.5, 6.5, 6.5, 7.5'));
    assert.match(long(p, 5).note, /^HOLD WEEK: /);
  });
  test('an easy run made longer says its own minutes', () => {
    const c = runs(at8('run_half', '10', '25', LIFT), 1).find((x) => /^Recovery Run/.test(x.subtype));
    assert.match(c.detail, /^60 min recovery run\. Easy, 4 to 5 out of 10\./);
    assert.deepEqual([c.dose.k, c.dose.mins], ['time', 60]);
  });
});

describe('beside the entry gate', () => {
  test('half joined at week 8 with 20 miles a week and a longest of 5: the long runs climb as the gate has them, the easy runs fill the week', () => {
    const p = at8('run_half', '5', '20', LIFT, 8);
    assert.deepEqual(p.cfg._runOpen, { week: 8, mi: 5, ease: 8, weekly: 20 });
    assert.equal(longs(p, 8), '6, 7, 8, 9, 8, 6');
    assert.equal(week(p, 8), '20, 20, 17, 20, 16, 14');
    for (const w of from(p, 8)) assert.ok(Math.max(...easy(p, w)) <= mins(long(p, w), easySec(p)), 'week ' + w);
    assert.deepEqual(speed(p, 8), ['21:00 fartlek — 0:30 building to 1:30 hard, easy twice as long'], 'its first speed day is still eased');
  });
  test('without the miles, the gate moves no easy run', () => {
    const p = at8('run_half', '5', '', LIFT, 8), plan = planOf(p);
    for (const w of from(p, 8)) assert.deepEqual(easy(p, w), easy(plan, w), 'week ' + w);
  });
});

describe('where the answer lives', () => {
  test('it is stored once with the program, and the next launches change nothing', () => {
    const { store, prog } = open('run_half', 1, '10', {}, MONDAY, '25'), before = store.get('ia_programs');
    assert.deepEqual(stored(store).cfg._runOpen, { week: 1, mi: 10, ease: 1, weekly: 25 });
    for (const day of ['2026-09-01', '2026-09-08']) assert.equal(J(launch(store, day).weeks), J(prog.weeks), day);
    assert.equal(store.get('ia_programs'), before);
  });
  const moved = (store: StateStore, prog: any, race: string, now: number): any => atInstant(now, () => setProgRace(store, prog, race, now, boom))!.prog;
  test('a race moved keeps the miles, and moved back it is the first program again', () => {
    const { store, prog, now } = open('run_half', 1, '10', {}, MONDAY, '25'), was = J(prog.weeks);
    const near = moved(store, prog, plus(MONDAY, 6 * 7 + 6), now);
    assert.deepEqual(near.cfg._runOpen, { week: 8, mi: 10, ease: 8, weekly: 25 });
    assert.equal(week(near, 8), '25, 25, 19, 26, 18, 16');
    assert.equal(J(moved(store, near, plus(MONDAY, 13 * 7 + 6), now).weeks), was);
  });
  test('one race switched for another keeps both answers, and the new plan opens on them', () => {
    const { store, prog, now } = open('run_half', 1, '10', {}, MONDAY, '25');
    const out = atInstant(now, () => commitGoalChange(store, { progId: prog.id, sport: 'run', sel: 'run_10k', inputs: {} }, prog.id, now, boom))!;
    const { cfg } = stored(store);
    assert.deepEqual([cfg._runOpen, cfg.cardioGoals.run.baselineDist, cfg.cardioGoals.run.weekMiles], [{ week: 1, mi: 10, ease: 1, weekly: 25 }, '10', '25']);
    assert.equal(longs(out.prog, 1), '7, 7, 7, 7, 7, 7, 6.2');
    const before = store.get('ia_programs');
    assert.equal(J(launch(store, '2026-09-01').weeks), J(out.prog!.weeks), 'and the next launch changes nothing');
    assert.equal(store.get('ia_programs'), before);
  });
  test('one race switched for another after training opens on the longest long run done, and eases no speed day', () => {
    const { store, prog } = open('run_half', 1, '3', {}, MONDAY, '20'), sunday = 'w2_' + ISO.find((d) => /^Long Run/.test(prog.weeks[2][d]?.cardio?.subtype || ''));
    store.set('ia_comp_' + prog.id, J({ [sunday]: { ts: 1, status: 'complete' } }));
    store.set('ia_logs_' + prog.id, J({ [sunday]: { run_dist: '5', ts: 1 } }));
    // Monday 14 September is week 3. The 10K opens in the program's week 7, eight weeks out from the race.
    const now = at('2026-09-14');
    atInstant(now, () => commitGoalChange(store, { progId: prog.id, sport: 'run', sel: 'run_10k', inputs: {} }, prog.id, now, boom));
    assert.deepEqual(stored(store).cfg._runOpen, { week: 7, back: 5, mi: 5, weekly: 20 });
  });
  test('a race switched for a goal that is not one drops both answers', () => {
    const { store, prog, now } = open('run_half', 1, '10', {}, MONDAY, '25');
    atInstant(now, () => commitGoalChange(store, { progId: prog.id, sport: 'run', sel: 'run_base', inputs: {} }, prog.id, now, boom));
    const { cfg } = stored(store);
    assert.deepEqual(['_runOpen' in cfg, 'weekMiles' in cfg.cardioGoals.run, 'baselineDist' in cfg.cardioGoals.run], [false, false, false]);
  });
});
