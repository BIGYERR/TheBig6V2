// The pace chart past a 12:00 mile (P-SLOWMILE, D364 and its A1, docs/decisions/pace-chart.md): the paces keep slowing at
// the 12:00 row's own proportions, easy runs go by feel with walking in them, and a race plan's long run ends at 3:52.
//
// Oracles: typed by hand from the ruling's tables and its words. 15:00's row: easy 18:08, 5K 15:50, half 17:36.
// One test passes on v1.20.0 too. It guards behaviour that must not change: a program at 11:00 to the byte (its digests
// are the ones v1.20.0 prints).
process.env['TZ'] = 'America/New_York';
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { runEffort, runGuard, runWorkout } from '@ia/core';
import { paceChartLookup } from '@ia/core/engine/cardio-progression.ts';
import { refreshStoredProgram } from '@ia/core/engine/state-refresh.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { doseReadout } from '../../frontends/native/src/day-detail/cardio-log.ts';
import { type Dose, planStrip } from '../../frontends/native/src/day-detail/cardio-fields-model.ts';
import { doseFromCardio } from '../../frontends/native/src/day-detail/sheet-readers.ts';
import { easyTarget } from '../../frontends/native/src/mile-nudge/mile-nudge-model.ts';
import { easyVsPrescribed } from '../../frontends/native/src/progress/progress-readers.ts';
import { dayGuard } from '../../frontends/native/src/run-recorder/recording-model.ts';
import { runBlurb, runMeta } from '../../frontends/native/src/this-week/week-view-model.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { type Draft, alignedStartCopy, wizardAlignment } from '../../frontends/native/src/wizard/wizard-readers.ts';
import { fixtures, progDigest } from '../support/core-engine.ts';
import { clone, loadCoreAt } from '../support/pace-clock.ts';
import { MONDAY, at, draftOf, long, runs } from '../support/race-opening.ts';

const IA = loadCoreAt(new Date(2026, 7, 3, 9, 0, 0));
const clock = (s: number): string => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const secs = (c: string): number => { const [m, s] = c.split(':').map(Number); return m! * 60 + s!; };
function build(goal: string, mile: string, over: Record<string, unknown> = {}, run: Record<string, unknown> = {}): any {
  const cfg = clone(fixtures.HALF_MANNY), [m, s] = mile.split(':');
  if (goal === 'run_marathon') cfg.raceDate = '2027-01-03';
  Object.assign(cfg.cardioGoals.run, { id: goal, label: goal, mileBestMins: m, mileBestSecs: s, ...run });
  return IA.buildProgram(Object.assign(cfg, over));
}
const open = { primaryPath: 'hybrid', raceDate: '', eventTargeted: false };
const all = (p: any): any[] => Array.from({ length: p.totalWeeks }, (_, i) => runs(p, i + 1)).flat();
/** The plan's first 25 minute recovery run. */
const recovery = (p: any): any => all(p).find((c) => c.subtype === 'Recovery Run' && c.dose.mins === 25);
const longest = (p: any): number => Math.max(...all(p).filter((c) => /^Long Run/.test(c.subtype) && !/RACE DAY/.test(c.subtype)).map((c) => c.dose.mi || 0));

test('the rows at 12:00, 13:00, 15:00, 18:00 and 25:00: every pace slows with the mile, and the marathon is twice the half', () => {
  const ROWS: Record<string, string[]> = {
    //        5K       10K      tempo    half     marathon easy
    '12:00': ['12:40', '13:05', '13:35', '14:05', '14:10', '14:30'],
    '13:00': ['13:43', '14:10', '14:43', '15:15', '15:21', '15:43'],
    '15:00': ['15:50', '16:21', '16:59', '17:36', '17:43', '18:08'],
    '18:00': ['19:00', '19:37', '20:23', '21:07', '21:15', '21:45'],
    '25:00': ['26:23', '27:15', '28:18', '29:20', '29:31', '30:13'],
  };
  for (const [mile, want] of Object.entries(ROWS)) {
    const r = paceChartLookup('mile', secs(mile));
    assert.deepEqual([r.fiveK, r.tenK, r.tempo, r.half, r.marathon, r.recovery].map(clock), want, mile);
  }
  assert.equal(paceChartLookup('mile', 720).marBest, 22200, 'the 12:00 marathon is 6:10');
  assert.equal(paceChartLookup('mile', 690).marathon, 800, 'the 11:30 row does not move');
});

test('from 12:01 to 25:00, on every goal, no card names a pace faster than the mile, the pace goal\'s own reps and tempo aside', () => {
  let n = 0;
  for (const mile of ['12:01', '13:00', '15:00', '18:00', '21:30', '25:00'])
    for (const goal of ['run_5k', 'run_10k', 'run_half', 'run_marathon', 'run_base', 'run_pace_goal']) {
      const p = build(goal, mile, /base|pace/.test(goal) ? open : {}, goal === 'run_pace_goal' ? { targetDist: '1.5', paceUnit: 'mi', targetMins: String(Math.round(secs(mile) * 1.45 / 60)), targetSecs: '0' } : {});
      for (const c of all(p)) for (const t of c.detail.matchAll(/(\d+:\d\d)\/mi/g)) {
        if (goal === 'run_pace_goal' && /^(Short|Long) Interval/.test(c.subtype)) continue;
        n++; assert.ok(secs(t[1]!) >= secs(mile), `${goal}, a ${mile} mile: ${c.detail}`);
      }
    }
  assert.ok(n > 500, `${n} paces read`);
});

describe('easy runs go by feel past a 12:00 mile', () => {
  test('a race plan: the recovery run and the long run say to walk, and name no pace', () => {
    const p = build('run_half', '15:00');
    assert.equal(recovery(p).detail, '25 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sentences. Slower is always fine. Start easy, finish a touch quicker. Walk whenever talking gets hard.');
    assert.equal(long(p, 3).detail, '5.5 Mile Run: 5.5 mile run, run as a progression. Start easy, finish a touch quicker. A talking effort the whole way. Walk whenever talking gets hard.');
    const finish = long(p, 12);
    assert.equal(finish.detail, '8 Mile Dress Rehearsal: 6 miles easy, then the last 2 at Half Marathon Pace (17:36/mi). Easy means you can talk in full sentences. Walk whenever talking gets hard. At race pace you can still speak a short sentence. If you cannot, slow down.');
    assert.equal('cap' in finish.dose, false);
  });
  test('a recovery run given in miles says it too', () => {
    const c = all(build('run_half', '15:00')).find((x) => x.subtype === 'Recovery Run' && x.dose.k === 'dist');
    assert.match(c.detail, / recovery run\. [\d.]+ mi easy, 4 to 5 out of 10\. .*Walk whenever talking gets hard\.$/);
  });
  test('at 12:00 they keep their limit, 14:03, and 12:01 is the first mile without one', () => {
    assert.match(recovery(build('run_half', '12:00')).detail, /Do not run faster than 14:03\/mi\.$/);
    assert.match(long(build('run_half', '12:00'), 3).detail, /Average no faster than 14:03\/mi\.$/);
    assert.match(recovery(build('run_half', '12:01')).detail, /Walk whenever talking gets hard\.$/);
  });
  test('base: the chart\'s easy pace as a guide, the walking line for the limit, and no 3 minutes and 1', () => {
    const easy = all(build('run_base', '15:00', open)).filter((c) => /^Easy Run/.test(c.subtype));
    assert.ok(easy.length > 10);
    for (const c of easy) {
      assert.match(c.detail, /Around 18:08\/mi is right for you\. Walk whenever talking gets hard\. /);
      assert.doesNotMatch(c.detail, /faster than|run 3 min/);
      assert.equal(runEffort(c), 'feel');
    }
    const at12 = all(build('run_base', '12:00', open)).find((c) => /^Easy Run/.test(c.subtype));
    assert.match(at12.detail, /Do not run faster than 14:03\/mi\. .*run 3 min, walk 1 min/);
  });
  test('a pace goal: walk, not slow down, by the athlete\'s own mile and not the week\'s pace', () => {
    // 1.5 miles in 15:00 is 10:00 a mile: the clock walks from 15:22 toward it, and the athlete's mile stays 15:00.
    const goal = { targetDist: '1.5', paceUnit: 'mi', targetMins: '15', targetSecs: '0' };
    const lsd = (mile: string) => all(build('run_pace_goal', mile, open, goal)).filter((c) => /^Long Slow Distance/.test(c.subtype));
    const slow = lsd('15:00'), fast = lsd('11:00');
    assert.ok(slow.length > 5 && slow.every((c) => c.dose.feel === true && runEffort(c) === 'feel'));
    assert.ok(slow.some((c) => /If you cannot, walk\. Bring water/.test(c.detail)) && !slow.some((c) => /slow down/.test(c.detail)));
    assert.ok(fast.some((c) => /If you cannot, slow down\. Bring water/.test(c.detail)) && fast.every((c) => !('feel' in c.dose)));
  });
  test('the day sheet, the log, the recorder, This Week and Progress name no target and no limit, and a 12:00 miler\'s still name the limit', () => {
    const c = recovery(build('run_half', '15:00')), at12 = recovery(build('run_half', '12:00'));
    const dose = doseFromCardio(c) as Dose, reads = { spec: {}, sessionCode: () => 'RUN', pace: (s: number | undefined) => clock(s!) };
    assert.equal(planStrip('run', dose, c.subtype, reads).value, '25 min');
    // 25 minutes over 2 miles is 12:30 a mile, faster than either limit.
    const said = (x: any) => doseReadout(doseFromCardio(x) as Dose, { log_run_mins: '25', log_run_dist: '2' })[0]!;
    assert.deepEqual([said(c).value, said(c).small], ['12:30/mi', '']);
    assert.equal(said(at12).small, '1:33/mi faster than your limit');
    const guard = (x: any) => dayGuard({ kind: x.subtype, dose: doseFromCardio(x) } as never);
    assert.equal(guard(c), null);
    assert.equal(guard(at12)!.cap, 843);
    assert.equal(runGuard(c.subtype, c.dose), null);
    assert.equal(runMeta(c), '25 min');
    assert.match(runBlurb(c), / Walk whenever talking gets hard\.$/);
    assert.match(runBlurb(at12), / Do not run faster than 14:03\/mi\.$/);
    const zone = (x: any) => easyVsPrescribed({ w1_mon: { run_pace: '12:30/mi' } }, { w1_mon: { cardio: x } } as never, 14).length;
    assert.deepEqual([zone(c), zone(at12)], [0, 1]);
  });
  test('the chart\'s pace stays on the dose for the mile nudge and the seed, and the watch reads the card', () => {
    const c = recovery(build('run_half', '15:00'));
    assert.deepEqual({ ...c.dose }, { k: 'time', mins: 25, tgt: 1088, feel: true });
    assert.equal(easyTarget({ cardio: c }), 1088);
    for (const x of all(build('run_half', '15:00')).filter((r) => /^(Recovery|Long) Run/.test(r.subtype))) assert.ok(runWorkout(x)?.read, x.detail);
  });
  test('the easy run an injury leaves goes by feel too', () => {
    // Hurt from week 4's Monday and worked around: the week's hard runs are easy ones.
    const hurt = (mile: string): any[] => {
      const old = Object.assign(build('run_half', mile), { id: 'p1', startDate: '2026-08-31', overlays: [{ id: 'a', type: 'injury', from: '2026-09-21', to: null, patch: { injury: { region: 'lowback', tier: 'workaround' } }, created: 1 }] });
      const loud = { overlay: assert.fail, freeze: assert.fail, rebuild: assert.fail } as never;
      return all(refreshStoredProgram(memoryStore(), old, new Date(2026, 8, 21, 12).getTime(), loud)).filter((c) => c.hurt && /^(Easy|Long) Run/.test(c.subtype) && !/RACE DAY/.test(c.subtype));
    };
    const slow = hurt('15:00'), at12 = hurt('12:00');
    assert.ok(slow.length > 3 && at12.length > 3);
    for (const c of slow) assert.deepEqual([c.dose.feel, c.dose.cap, c.dose.tgt, runEffort(c)], [true, undefined, 1088, 'feel']);
    for (const c of at12) assert.deepEqual([c.dose.feel, c.dose.cap, c.dose.tgt, runEffort(c)], [undefined, 843, 870, 'easy']);
  });
});

describe('a race plan\'s long run ends at 3:52 at the athlete\'s easy pace', () => {
  test('the marathon: 16 miles at 12:00, then 14.5, 13.5, 12.5, 12 and 10.5', () => {
    const got = ['12:00', '13:00', '14:00', '15:00', '16:00', '18:00'].map((m) => longest(build('run_marathon', m)));
    assert.deepEqual(got, [16, 14.5, 13.5, 12.5, 12, 10.5]);
  });
  test('the half: 12 miles to 16:00, 10.5 at 18:00', () => {
    assert.deepEqual(['12:00', '15:00', '16:00', '18:00'].map((m) => longest(build('run_half', m))), [12, 12, 12, 10.5]);
  });
  test('a taper or a cutback is named only on a run that is shorter: the 15:00 marathon\'s week 15 is as long as week 14', () => {
    const slow = build('run_marathon', '15:00'), at12 = build('run_marathon', '12:00');
    assert.deepEqual([14, 15, 16].map((w) => [long(slow, w).dose.mi, long(slow, w).subtype]), [[12.5, 'Long Run — Peak'], [12.5, 'Long Run'], [12, 'Long Run — Taper']]);
    assert.doesNotMatch(long(slow, 15).note, /reduced/);
    assert.equal(long(at12, 15).subtype, 'Long Run — Taper');
    // At 25:00 the end is 7.5 miles: the half's 8 mile rehearsal is no step back from it, and keeps its name.
    const last = long(build('run_half', '25:00'), 12);
    assert.match(last.detail, /^7\.5 Mile Dress Rehearsal: 5\.5 miles easy, then the last 2 /);
    assert.doesNotMatch(last.note, /steps back/);
  });
});

test('race pace no faster than the easy limit: that one long run drops the limit, from 11:49 on the marathon and 11:57 on the half (A1)', () => {
  const m = long(build('run_marathon', '12:00'), 15);
  assert.match(m.detail, /^15 Mile Run: 13 miles easy, then the last 2 at Marathon Pace \(14:10\/mi\)\. Easy means you can talk in full sentences\. Walk whenever talking gets hard\. At race pace /);
  // (13 x 870 + 2 x 850) / 15 = 867.3.
  assert.deepEqual({ ...m.dose }, { k: 'dist', mi: 15, tgt: 867, feel: true });
  for (const [goal, week, before, from] of [['run_marathon', 15, '11:48', '11:49'], ['run_half', 12, '11:56', '11:57']] as const) {
    assert.match(long(build(goal, before), week).detail, /full sentences, no faster than 1[34]:\d\d\/mi\. At race/, goal + ' at ' + before);
    assert.match(long(build(goal, from), week).detail, /full sentences\. Walk whenever/, goal + ' at ' + from);
  }
});

test('a pace goal is not called met when it is not: 1.5 miles in 21:00 from a 15:00 mile runs its reps from 15:02 to 14:32', () => {
  const p = build('run_pace_goal', '15:00', open, { targetDist: '1.5', paceUnit: 'mi', targetMins: '21', targetSecs: '0' });
  const reps = all(p).filter((c) => /^Short Interval/.test(c.subtype));
  assert.ok(reps.length > 5);
  for (const c of reps) assert.doesNotMatch(c.note, /already within/);
  assert.match(reps[0].detail, /at 15:02\/mi/);
  assert.equal(clock(Math.min(...reps.map((c) => c.dose.tgt))), '14:32');
});

describe('the line under the race date', () => {
  const line = (goal: string, mile: string, answer = '', week = 1): string => {
    const now = new Date(at(MONDAY)), d: Draft = draftOf(goal, week, answer), [m, s] = mile.split(':');
    Object.assign(d.cardioGoals['run']!, { mileBestMins: m, mileBestSecs: s });
    return alignedStartCopy(d, wizardAlignment(d, now)!, now);
  };
  const HALF = ' The <a onclick="offerShorterPlan(\'run_half\')">half marathon plan</a> fits this window better.';
  const TEN = ' The <a onclick="offerShorterPlan(\'run_10k\')">10K plan</a> fits this window better.';
  const reach = (mi: string) => ` Your longest run will reach ${mi} miles before race day.`;
  test('a marathon whose longest run ends under 15 miles offers the half, whatever the athlete has run', () => {
    for (const answer of ['', '5', '16']) assert.ok(line('run_marathon', '15:00', answer).endsWith(reach('12.5') + HALF), 'longest run: ' + (answer || 'blank'));
    assert.ok(line('run_marathon', '12:49').endsWith(reach('14.5') + HALF));
    assert.ok(line('run_marathon', '12:48').endsWith(' Race day pins to <b>Sunday</b>.'), 'at 12:48 it is 15, and nothing is said');
    // Joined in week 16, what is left is 12 and 10.
    assert.match(line('run_marathon', '15:00', '', 16), /will reach 12 miles before race day\./);
  });
  test('a half whose longest run ends under 8 miles offers the 10K', () => {
    assert.ok(line('run_half', '24:01').endsWith(reach('7.5') + TEN));
    assert.ok(line('run_half', '24:00').endsWith(' Race day pins to <b>Sunday</b>.'));
  });
});

test('a program at an 11:00 mile is the same to the byte', () => {
  assert.deepEqual(['run_5k', 'run_10k', 'run_half', 'run_marathon', 'run_base'].map((g) => progDigest(build(g, '11:00', g === 'run_base' ? open : {}))), ['0d459aed6339c037', 'afd34e9e7da1f4d5', 'cd311176856cb0af', 'e63a5102fe040110', '6a1631a44e63875a']);
});

test('an athlete mid program with a slow mile: the run already trained keeps its words and its limit, and the next one walks', () => {
  const WAS = '25 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sentences. Slower is always fine. Start easy, finish a touch quicker. Do not run faster than 14:03/mi.';
  const old = build('run_half', '15:00');
  for (const w of [3, 4]) Object.assign(old.weeks[w].tue.cardio, { detail: WAS, dose: { k: 'time', mins: 25, tgt: 870, cap: 843 } });
  // The race is Sunday 2026-12-06 and the program 14 weeks, so week 1's Monday is 2026-08-31. Today is week 3's Wednesday.
  Object.assign(old, { id: 'p1', name: 'Mine', created: 5, startDate: '2026-08-31', overlays: [] });
  const store = memoryStore({ ia_active: 'p1', ia_programs: JSON.stringify([old]), ia_hist_p1: JSON.stringify({ w3_tue: old.weeks[3].tue }), ia_comp_p1: JSON.stringify({ w3_tue: { title: 'x', ts: 1, status: 'complete' } }) });
  const live: any = liveProgram(store, new Date(2026, 8, 16, 9).getTime(), { overlay: () => {}, freeze: () => {}, rebuild: () => {} })!.weeks;
  assert.equal(live[3].tue.cardio.detail, WAS);
  assert.equal(live[3].tue.cardio.dose.cap, 843);
  assert.match(live[4].tue.cardio.detail, /Walk whenever talking gets hard\.$/);
});
