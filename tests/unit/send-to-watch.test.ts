// Send to watch (P-SENDTOWATCH, docs/decisions/send-to-watch.md): a run card read as a watch's steps, those steps as
// COROS takes them, and what a change sends. Every number is typed from the ruling, the card in the test or the
// calendar; none is asked of the code.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, test, vi } from 'vitest';
import { type DatedRun, type SentPlan, corosCourse, courseMark, flatSteps, isSet, libraryPlans, planChange, planEnd, planMade, planToMake, planUpdated, planWeek, plansFor, runWorkout } from '@ia/core';
import { memoryStore } from '@ia/core/engine/state-store.ts';

import { openCorosWith } from '../../frontends/native/src/watch-import/coros-app.ts';
import { heardStore } from '../../frontends/native/src/store/heard-store.ts';
import { SEND_SOON_MS, sendWhen } from '../../frontends/native/src/watch-import/send-when.ts';
import { TAKE_OFF_TAPS, SEND_COPY, corosWatch, sendFoot, sendRow } from '../../frontends/native/src/watch-import/your-watch-model.ts';

const speed = (kind: string, ...lines: string[]) => ({ type: 'run', subtype: 'Speed Run — ' + kind, detail: lines.join('\n') });
const NB = '\u00a0\u00a0';
const HILLS = speed('Hills', 'Hill workout — 5 rounds of 10K effort into Fast effort', '10:00 easy warm up', '5 rounds of:',
  NB + '0:45 uphill at 10K Effort — 1:15 recovery', NB + '0:15 uphill at Fast Effort, strong but not a sprint — 0:45 recovery', '5:00 easy cool down', 'Whole run about 29:00',
  'No long hill? Pick one. Same efforts, same rests.', 'Treadmill: set it to 5%. Slow the belt until the effort matches. Run the 0:15 at Mile Effort, and count it once the belt is up to speed.',
  'Short hill: run up it, then keep going on the flat until the time is up.', 'Flat ground: same times at 10K and Fast Pace.');
const steps = (c: Parameters<typeof runWorkout>[0]) => runWorkout(c)!;
const total = (c: Parameters<typeof runWorkout>[0], kind?: string): number => flatSteps(steps(c).parts).filter((s) => !kind || s.kind === kind).reduce((a, s) => a + (s.secs || 0), 0);

describe('Send to watch: a card read as steps', () => {
  test('a hill day of two efforts: 10:00, five of 0:45, 1:15, 0:15 and 0:45 with no target, 5:00, named by its key', () => {
    assert.deepStrictEqual(steps(HILLS).parts, [
      { kind: 'warm', secs: 600, zone: 2 },
      { repeats: 5, steps: [{ kind: 'work', secs: 45 }, { kind: 'rest', secs: 75 }, { kind: 'work', secs: 15 }, { kind: 'rest', secs: 45 }] },
      { kind: 'cool', secs: 300, zone: 2 },
    ]);
    assert.equal(total(HILLS), 1800);
    assert.equal(steps(HILLS).name, 'Hills: 0:45 10K, 0:15 Fast');
  });
  test('a round indented with plain spaces reads the same', () => {
    assert.deepStrictEqual(steps({ ...HILLS, detail: HILLS.detail.replace(/\u00a0/g, ' ') }).parts, steps(HILLS).parts);
  });
  test('a hill day of three efforts is named by the three', () => {
    const c = speed('Hills', 'Hill workout — 3 rounds of 10K, 5K and Mile efforts', '10:00 easy warm up', '3 rounds of:', NB + '1:00 uphill at 10K Effort — 2:00 recovery',
      NB + '0:45 uphill at 5K Effort — 1:30 recovery', NB + '0:30 uphill at Mile Effort — 1:00 recovery', '5:00 easy cool down', 'Whole run about 34:00');
    assert.equal(steps(c).name, '1:00 10K, 0:45 5K, 0:30 Mile');
  });
  test('8 × 1:00 at 5K Pace: eight of the effort in a band 5 s either side and its rest by time alone', () => {
    const c = speed('Intervals', '8 × 1:00 at 5K Pace — 8:00 of work', '10:00 easy warm up', '8 × 1:00 at 5K Pace (8:40/mi)', '1:00 easy recovery between every effort', '5:00 easy cool down', 'Whole run about 30:00');
    assert.deepStrictEqual(steps(c).parts[1], { repeats: 8, steps: [{ kind: 'work', secs: 60, pace: [515, 525] }, { kind: 'rest', secs: 60 }] });
    assert.equal(steps(c).name, 'Intervals · 8 × 1:00');
  });
  test('a set inside a round is written out: no set holds a set, and the efforts still add to 15:00', () => {
    const c = speed('Intervals', '3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work', '10:00 easy warm up', '3 rounds of:', NB + '3:00 at 5K Pace (8:40/mi) — 2:00 recovery',
      NB + '4 × 0:30 at Mile Pace (8:00/mi) — 1:00 recovery after each', '5:00 easy cool down', 'Whole run about 47:00');
    assert.equal(steps(c).parts.some((p) => isSet(p) && p.steps.some((s) => 'repeats' in s)), false);
    assert.equal(total(c, 'work'), 900);
    assert.deepStrictEqual(flatSteps(steps(c).parts).slice(1, 5), [{ kind: 'work', secs: 180, pace: [515, 525] }, { kind: 'rest', secs: 120 }, { kind: 'work', secs: 30, pace: [475, 485] }, { kind: 'rest', secs: 60 }]);
  });
  test('rests that differ go where the card puts them: 2:00, 2:30, 2:00, 2:30', () => {
    const c = speed('Intervals', '5 × 4:00 at 5K Pace — 20:00 of work', '10:00 easy warm up', '5 × 4:00 at 5K Pace (8:40/mi)', '2:00 recovery after the 1st and 3rd efforts', '2:30 recovery after the 2nd and 4th efforts', '5:00 easy cool down', 'Whole run about 44:00');
    assert.deepStrictEqual(flatSteps(steps(c).parts).filter((s) => s.kind === 'rest').map((s) => s.secs), [120, 150, 120, 150]);
  });
  test('2:00 after #4 and #8 among 1:00s, and two efforts of twenty at another pace', () => {
    const c = speed('Intervals', '10 × 2:00 at 5K Pace — 20:00 of work', '10:00 easy warm up', '10 × 2:00 at 5K Pace (8:40/mi)', '1:00 easy recovery between efforts — 2:00 after #4 and #8', '5:00 easy cool down');
    assert.deepStrictEqual(flatSteps(steps(c).parts).filter((s) => s.kind === 'rest').map((s) => s.secs), [60, 60, 60, 120, 60, 60, 60, 120, 60]);
    const d = speed('Intervals', '20 × 0:30 at Mile Pace — 10:00 of work', '10:00 easy warm up', '20 × 0:30 at Mile Pace (6:00/mi) — run #1 and #11 at 5K Pace (6:30/mi)', '1:00 easy recovery between every effort', '5:00 easy cool down');
    const five = flatSteps(steps(d).parts).filter((s) => s.kind === 'work').map((s, i) => (s.pace![0] === 385 ? i + 1 : 0)).filter(Boolean);
    assert.deepStrictEqual(five, [1, 11]);
  });
  test('an effort that runs straight into a faster one has no rest between', () => {
    const c = speed('Intervals', 'Mile reps — 1:45 of work', '10:00 easy warm up', '0:30 at Mile Pace (6:00/mi) → 0:15 at Fast Pace, just quicker than Mile Pace — 0:30 recovery', '0:45 at Mile Pace (6:00/mi) → 0:15 at Fast Pace', 'Recovery grows 0:15 after every pair', '5:00 easy cool down');
    assert.deepStrictEqual(flatSteps(steps(c).parts).slice(1, -1).map((s) => s.kind[0] + s.secs), ['w30', 'w15', 'r30', 'w45', 'w15']);
  });
  test('a progression has no rests, its Recovery Pace part goes by Zone 2 and its Fast part by time alone', () => {
    const c = speed('Tempo', '15:00 progression tempo — Recovery Pace down to Fast', '10:00 easy warm up', 'Run the next 15:00 as one continuous progression:', '5:00 at Recovery Pace (10:30/mi)', '4:00 at 10K Pace (9:00/mi)', '1:00 at Fast Pace, just quicker than Mile Pace', '5:00 easy cool down');
    assert.deepStrictEqual(steps(c).parts.slice(1, -1), [{ kind: 'work', secs: 300, zone: 2 }, { kind: 'work', secs: 240, pace: [535, 545] }, { kind: 'work', secs: 60 }]);
  });
  test('a fartlek goes by time alone', () => {
    const c = speed('Fartlek', '21:00 fartlek — 2:00 hard, 1:00 easy', '10:00 easy warm up', '21:00 fartlek: alternate 2:00 hard running and 1:00 easy running for 21:00', '5:00 easy cool down');
    assert.deepStrictEqual(steps(c).parts[1], { repeats: 7, steps: [{ kind: 'work', secs: 120 }, { kind: 'rest', secs: 60 }] });
  });
  test('a 5K first speed day with its easy parts walked: the same efforts, walks by time alone, and no Zone 2 anywhere (D357 A9)', () => {
    const c = speed('Fartlek', '21:00 fartlek — 0:30 then 1:00 hard, walk twice as long', '10:00 walk to warm up', '4 × 0:30 hard, 1:00 walk after each', '5 × 1:00 hard, 2:00 walk after each',
      'Go by feel. Strong, never a sprint. Run the last surge as hard as the first.', '5:00 walk to cool down', 'Whole run about 36:00');
    assert.equal(steps(c).read, true);
    assert.deepStrictEqual(steps(c).parts, [{ kind: 'warm', secs: 600 },
      { repeats: 4, steps: [{ kind: 'work', secs: 30 }, { kind: 'rest', secs: 60 }] },
      { repeats: 5, steps: [{ kind: 'work', secs: 60 }, { kind: 'rest', secs: 120 }] }, { kind: 'cool', secs: 300 }]);
  });
  test('easy running goes by heart rate Zone 2; the race pace long run is two steps; a race holds its pace over its own distance', () => {
    const one = (subtype: string, detail: string) => steps({ type: 'run', subtype, detail });
    assert.deepStrictEqual(one('Recovery Run', '25 min recovery run at Recovery Pace (10:30/mi). 4–5/10 effort.').parts, [{ kind: 'work', zone: 2, secs: 1500 }]);
    // The words a day kept from before D360, and today's, are the same steps under the same name. 2 mi is 3,219 m.
    const both = (was: string, now: string) => { const a = steps({ type: 'run', subtype: 'Recovery Run', detail: now }), b = steps({ type: 'run', subtype: 'Recovery Run', detail: was }); assert.deepStrictEqual([a.name, a.parts, a.read], [b.name, b.parts, b.read]); return a; };
    const timed = both('25 min recovery run at Recovery Pace (10:30/mi). 4–5/10 effort.', '25 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sentences.');
    const far = both('2 Mile recovery run. 2 mi at Recovery Pace (10:30/mi). 4–5/10 effort.', '2 Mile recovery run. 2 mi easy, 4 to 5 out of 10. You can talk in full sentences.');
    assert.deepStrictEqual([timed.name, timed.parts, far.name, far.parts], ['Recovery Run · 25 min', [{ kind: 'work', zone: 2, secs: 1500 }], 'Recovery Run · 2 mi', [{ kind: 'work', zone: 2, metres: 3219 }]]);
    // 2.5 mi is 4,023 m.
    assert.deepStrictEqual(one('Long Run', '2.5 Mile Run: 2.5 mile run, run as a progression. Start slower.').parts, [{ kind: 'work', zone: 2, metres: 4023 }]);
    // An injury's long run (P-HURTRUNS): 4.5 mi is 7,242 m; one the plan gives in minutes keeps the long run's name.
    const hurt = one('Long Run', '4.5 mile run, easy and fully conversational. Pain free the whole way or you shut it down.');
    assert.deepStrictEqual([hurt.read, hurt.name, hurt.parts], [true, 'Long Run · 4.5 mi', [{ kind: 'work', zone: 2, metres: 7242 }]]);
    assert.equal(one('Long Run', 'Easy 110 minutes, fully conversational. Pain free').name, 'Long Run · 110 min');
    assert.equal(one('Easy Run', 'Easy 40 minutes, fully conversational. Pain free').name, 'Easy Run · 40 min');
    // 6 mi is 9,656 m, 2 mi is 3,219 m.
    assert.deepStrictEqual(one('Long Run — Dress Rehearsal', '8 Mile Dress Rehearsal: 6 miles easy, then the last 2 at Half Marathon Pace (9:30/mi). Easy means').parts,
      [{ kind: 'work', zone: 2, metres: 9656 }, { kind: 'work', metres: 3219, pace: [565, 575] }]);
    assert.deepStrictEqual(one('Long Run — RACE DAY', '26.2 miles. Marathon race day. Target pace 9:45/mi. Trust your training.').parts, [{ kind: 'work', metres: 42195, pace: [580, 590] }]);
  });
  test('a card it does not know, or one that disagrees with itself, is one step with no target and the card\'s words', () => {
    const odd = speed('Intervals', '3 × 1:00 — 3:00 of work', '10:00 easy warm up', '3 × 1:00 on the track', '5:00 easy cool down', 'Whole run about 20:00');
    assert.deepStrictEqual([steps(odd).read, steps(odd).parts, steps(odd).words], [false, [{ kind: 'work', secs: 1200 }], odd.detail]);
    const cut = speed('Fartlek (re-entry)', '13:00 fartlek — 2:00 hard, 1:00 easy', '10:00 easy warm up', '21:00 fartlek: alternate 2:00 hard running and 1:00 easy running for 21:00', '5:00 easy cool down');
    assert.deepStrictEqual([steps(cut).read, steps(cut).parts, steps(cut).name], [false, [{ kind: 'work', open: true }], 'Speed Run · Fartlek']);
    const noRest = speed('Intervals', '2 efforts', '10:00 easy warm up', '1:00 at 5K Pace (8:40/mi)', '1:00 at 5K Pace (8:40/mi)', '5:00 easy cool down');
    assert.equal(steps(noRest).read, false, 'a rest no line gives is not made up');
  });
  test('a first week back from an injury says so first', () => {
    assert.match(steps({ ...HILLS, note: 'HILLS: x RE-ENTRY WEEK: Cut it in half.' }).words, /^RE-ENTRY WEEK: Cut it in half\.\n\nHill workout/);
  });
  test('a ride, a swim and a day with no session are no run', () => {
    assert.equal(runWorkout({ type: 'bike', subtype: 'x', detail: 'y' }), null);
    assert.equal(runWorkout(null), null);
  });
});

describe('Send to watch: the steps as COROS takes them', () => {
  test('8:40 a mile goes as 320 to 326 seconds a kilometre; Zone 2 as heart rate; a rest with no target at all', () => {
    const c = corosCourse(steps(speed('Intervals', '8 × 1:00', '10:00 easy warm up', '8 × 1:00 at 5K Pace (8:40/mi)', '1:00 easy recovery between every effort', '5:00 easy cool down')));
    assert.deepStrictEqual(c.sections, [
      { sectionType: 1, targetType: 2, targetValue: 600, intensityType: 1, sectionIntensity: 2 },
      { intervalGroup: true, repeats: 8, sets: [{ sectionType: 2, targetType: 2, targetValue: 60, intensityType: 2, intensityValueStart: 320, intensityValueEnd: 326 }, { sectionType: 3, targetType: 2, targetValue: 60 }] },
      { sectionType: 4, targetType: 2, targetValue: 300, intensityType: 1, sectionIntensity: 2 },
    ]);
  });
  test('a distance goes in metres, and a step the athlete ends carries no value', () => {
    const c = corosCourse(steps({ type: 'run', subtype: 'Easy Run + Strides', detail: '25 min easy and conversational (RPE 3-4 out of 10). Log it.\nFinish with 4 x 20 sec strides. Fast but relaxed, walk back for full recovery. Strides.' }));
    assert.deepStrictEqual(c.sections[1], { intervalGroup: true, repeats: 4, sets: [{ sectionType: 2, targetType: 2, targetValue: 20 }, { sectionType: 3, targetType: 4 }] });
  });
});

// 2027-01-04 is a Monday.
const weekly = (from: string, n: number): string[] => Array.from({ length: n }, (_, i) => new Date(Date.parse(from + 'T00:00:00Z') + i * 7 * 86400000).toISOString().slice(0, 10));
const run = (date: string, name = 'Run'): DatedRun => ({ date, course: { sportType: 1, courseName: name, courseDescription: 'x', sections: [{ sectionType: 2, targetType: 2, targetValue: 600 }] } });

describe('Send to watch: the plans a program needs', () => {
  test('14 weeks are one plan; 18 are one of 14 and one of 4, opening on a Monday; 3 are none', () => {
    assert.deepStrictEqual(plansFor(weekly('2027-01-09', 14), '2027-01-04', '2027-01-04'), { kind: 'plans', spans: [{ start: '2027-01-04', weeks: 14 }] });
    // 14 weeks from Monday January 4 end on Sunday April 11.
    assert.deepStrictEqual(plansFor(weekly('2027-01-09', 18), '2027-01-04', '2027-01-04'), { kind: 'plans', spans: [{ start: '2027-01-04', weeks: 14 }, { start: '2027-04-12', weeks: 4 }] });
    assert.deepStrictEqual(plansFor(weekly('2027-01-09', 3), '2027-01-04', '2027-01-04'), { kind: 'none' });
    assert.deepStrictEqual(plansFor([], '2027-01-04', '2027-01-04'), { kind: 'none' });
  });
  test('sent in the middle of a week, the plan starts that day and the week counts as one', () => {
    assert.deepStrictEqual(plansFor(weekly('2027-01-09', 5), '2027-01-07', '2027-01-04'), { kind: 'plans', spans: [{ start: '2027-01-07', weeks: 5 }] });
    assert.deepStrictEqual([planEnd('2027-01-07', 5), planWeek('2027-01-07', '2027-01-10'), planWeek('2027-01-07', '2027-01-11')], ['2027-02-07', 1, 2]);
  });
  test('a program that starts more than 14 days off waits for the day COROS will take it', () => {
    assert.deepStrictEqual(plansFor(weekly('2027-01-30', 8), '2027-01-04', '2027-01-25'), { kind: 'later', on: '2027-01-11' }, 'week 1 opens Monday January 25');
    assert.deepStrictEqual(plansFor(weekly('2027-01-30', 8), '2027-01-11', '2027-01-25'), { kind: 'plans', spans: [{ start: '2027-01-25', weeks: 8 }] });
  });
  test('with this week\'s runs all skipped the plan still starts today, so one brought back has its day', () => {
    // Saturday January 9, the next run Monday January 11, a program that began on January 4: 5 weeks from the 11th, and this one.
    assert.deepStrictEqual(plansFor(weekly('2027-01-11', 5), '2027-01-09', '2027-01-04'), { kind: 'plans', spans: [{ start: '2027-01-09', weeks: 6 }] });
  });
  test('ahead of its start with week 1 skipped, the plan starts on the program\'s own Monday', () => {
    assert.deepStrictEqual(plansFor(weekly('2027-01-19', 5), '2027-01-04', '2027-01-11'), { kind: 'plans', spans: [{ start: '2027-01-11', weeks: 6 }] });
  });
  test('two plans\' worth with not one run in the first (guards behaviour that must not change): the plan opens on the first run, since COROS holds no empty plan', () => {
    // Opened January 4 it is 18 weeks to May 9, the first plan 14 of them, to April 11: the four runs are all after it.
    assert.deepStrictEqual(plansFor(weekly('2027-04-13', 4), '2027-01-04', '2027-01-04'), { kind: 'later', on: '2027-03-29' });
  });
});

describe('Send to watch: what a change sends', () => {
  const runs = weekly('2027-01-05', 6).map((d) => run(d));
  const made = planToMake('n', { start: '2027-01-04', weeks: 6 }, runs);
  const plan: SentPlan = { id: '7', start: '2027-01-04', weeks: 6, sent: made.sent };
  const args = (c: ReturnType<typeof planChange>) => (c && c !== 'full' ? c.args as { planInfo: { totalWeeks?: number }; courseList?: { dayNo: number; sportType: number }[]; phaseInfo?: unknown } : null);
  test('the plan is made with its runs alone, each on its day', () => {
    assert.deepStrictEqual((made.args as { courseList: { dayNo: number }[] }).courseList.map((c) => c.dayNo), [1, 8, 15, 22, 29, 36]);
  });
  test('nothing changed sends nothing', () => assert.equal(planChange(plan, runs, '2027-01-04', null), null));
  test('a run moved from Tuesday to Wednesday sends those two days and no other', () => {
    const c = args(planChange(plan, [runs[0]!, run('2027-01-13'), ...runs.slice(2)], '2027-01-04', null))!;
    assert.deepStrictEqual(c.courseList!.map((d) => [d.dayNo, d.sportType]), [[8, 4], [9, 1]]);
    assert.equal(c.planInfo.totalWeeks, undefined);
  });
  test('a day before today is never sent, whatever it holds now', () => {
    assert.equal(planChange(plan, runs.slice(1), '2027-01-06', null), null);
  });
  test('the last week losing its run shortens the plan, and a run past its end lengthens it', () => {
    const short = args(planChange(plan, runs.slice(0, 5), '2027-01-04', null))!;
    assert.deepStrictEqual([short.planInfo.totalWeeks, short.courseList, short.phaseInfo], [5, undefined, { periodization: [{ phaseType: 3, startDate: 20270104, endDate: 20270207, durationWeeks: 5 }] }]);
    const long = args(planChange(plan, [...runs, run('2027-02-16')], '2027-01-04', null))!;
    assert.deepStrictEqual([long.planInfo.totalWeeks, long.courseList!.map((d) => d.dayNo)], [7, [43]]);
  });
  test('runs past the 16 weeks a plan can hold do not fit', () => {
    assert.equal(planChange(plan, [...runs, run('2027-05-01')], '2027-01-04', null), 'full');
  });
  test('every run gone in the first week, as an injury does: the last week keeps its own, since COROS will not empty it', () => {
    const c = planChange(plan, [], '2027-01-04', null);
    assert.ok(c && c !== 'full');
    assert.equal(c.weeks, 6);
    assert.deepStrictEqual(Object.keys(c.sent), ['2027-02-09']);
    assert.deepStrictEqual(args(c)!.courseList!.map((d) => [d.dayNo, d.sportType]), [[1, 4], [8, 4], [15, 4], [22, 4], [29, 4]]);
  });
  test('every run gone in week 5, after this week\'s was run: the plan ends this Sunday', () => {
    const c = planChange(plan, [], '2027-02-03', null);
    assert.ok(c && c !== 'full');
    assert.equal(c.weeks, 5);
  });
  test('what a change leaves is settled: asked again at once, there is nothing more to send', () => {
    const cases: [string, DatedRun[], string][] = [['moved', [runs[0]!, run('2027-01-13'), ...runs.slice(2)], '2027-01-04'], ['shortened', runs.slice(0, 5), '2027-01-04'], ['emptied in week 1', [], '2027-01-04'], ['emptied in week 5', [], '2027-02-03'], ['lengthened', [...runs, run('2027-02-16')], '2027-01-04']];
    for (const [what, next, today] of cases) {
      const c = planChange(plan, next, today, null);
      assert.ok(c && c !== 'full', what);
      assert.equal(planChange({ ...plan, weeks: c.weeks, sent: c.sent }, next, today, null), null, what);
    }
  });
  test('a mark is the same for the same run and another for a changed one', () => {
    assert.equal(courseMark(run('a').course), courseMark(run('b').course));
    assert.notEqual(courseMark(run('a').course), courseMark(run('a', 'Other').course));
  });
});

describe('Send to watch: COROS\'s answers read', () => {
  // As COROS wrote them on 2026-12-20; the names and ids are made up.
  const LIST = 'Training Plan Library\n========================\nStatus filter: in progress only.\nPlans on this page: 2\n\n1. The Asylum · TEST [In progress] [mcp]\n   Plan ID: 1111\n   Record role: execution\n   Editable via MCP: yes\n   Dates: 2027-01-04 to 2027-02-14\n   Weeks: 6\n   Overview: x\n\n2. A Coach Plan [In progress] [official]\n   Plan ID: 2222\n   Record role: execution\n   Editable via MCP: no\n   Dates: 2027-01-04 to 2027-03-14\n   Weeks: 10\n\nOnly use a Plan ID with recordRole=execution.';
  test('the plans running, and which of them the app may change; as one quoted text too', () => {
    const want = [{ id: '1111', name: 'The Asylum · TEST', start: '2027-01-04', end: '2027-02-14', weeks: 6, ours: true }, { id: '2222', name: 'A Coach Plan', start: '2027-01-04', end: '2027-03-14', weeks: 10, ours: false }];
    assert.deepStrictEqual(libraryPlans(LIST), want);
    assert.deepStrictEqual(libraryPlans(JSON.stringify(LIST)), want);
  });
  test('none running is an empty list; words that are neither are no answer', () => {
    assert.deepStrictEqual(libraryPlans('No in-progress training plans found (statusList omitted).'), []);
    assert.equal(libraryPlans('Service busy'), null);
  });
  test('a plan made gives its id; anything else none', () => {
    assert.equal(planMade('Training plan saved and running.\nPlan ID: 3333\nStart Day: 2027-01-04'), '3333');
    assert.equal(planMade('planStartDate must be within 14 days'), null);
    assert.deepStrictEqual([planUpdated('Training plan updated successfully.\nUpdated days (dayNo): 1'), planUpdated('Plan not editable')], [true, false]);
  });
});

describe('Send to watch: the row on Your watch', () => {
  test('the button, then on, then the day it waits for, then the plan in the way', () => {
    assert.deepStrictEqual(sendRow({ kind: 'offer' }), { note: 'Signed in to COROS.', on: '', button: 'Send runs to COROS', ink: true, does: 'send' });
    assert.deepStrictEqual(sendRow({ kind: 'on' }), { note: '', on: 'Runs on COROS', button: 'Take off COROS', ink: false, does: 'off' });
    assert.equal(sendRow({ kind: 'later', on: '2027-01-11' })!.on, 'Runs go to COROS on Mon, Jan 11');
    assert.deepStrictEqual([sendRow({ kind: 'blocked' })!.note, sendRow({ kind: 'blocked' })!.button], ['Exit your last plan in COROS first.', 'Show me how']);
    assert.equal(sendRow({ kind: 'offer' }, true)!.button, 'Sending');
    assert.equal(sendRow({ kind: 'offer' }, false, true)!.note, 'COROS did not take them. Try again.');
  });
  test('with nothing to send there is no row, and the card stays as it was', () => assert.equal(sendRow({ kind: 'none' }), null));
  test('no dash in what the athlete reads', () => {
    for (const w of [...TAKE_OFF_TAPS, ...Object.values(SEND_COPY).map((x) => (typeof x === 'function' ? x('Mon, Jan 11') : x))]) assert.equal(/ [-–—] /.test(w), false, w);
  });
});

describe('Send to watch: what stands under Start on the record screen', () => {
  const on = { kind: 'on' } as const;
  test('a button before the runs are on COROS, which says so while it sends and when COROS did not take them', () => {
    assert.deepStrictEqual(sendFoot({ kind: 'offer' }, 'asking'), { look: 'button', dot: null, word: 'Send runs to watch', note: '', does: 'send' });
    assert.equal(sendFoot({ kind: 'offer' }, 'asking', true)!.word, 'Sending');
    assert.equal(sendFoot({ kind: 'offer' }, 'silent', false, true)!.note, 'COROS did not take them. Try again.');
  });
  test('the dot is green only on COROS\'s own answer: gray before it, a ring with none, red when signed out', () => {
    const at = (link: Parameters<typeof sendFoot>[1]) => { const f = sendFoot(on, link)!; return [f.dot, f.word, f.does]; };
    assert.deepStrictEqual(at('live'), ['beat', 'Runs on COROS', 'menu']);
    assert.deepStrictEqual(at('asking'), ['gray', 'Runs on COROS', 'menu']);
    assert.deepStrictEqual(at('silent'), ['ring', 'Can\'t reach COROS', 'menu']);
    assert.deepStrictEqual(at('out'), ['red', 'Sign in to COROS again', 'signIn']);
    assert.deepStrictEqual(at('refused'), ['ring', 'COROS did not take them. Try again.', 'send']);
  });
  test('waiting for its day it names the day; a plan in the way leads to the taps; nothing to send, nothing there', () => {
    assert.deepStrictEqual([sendFoot({ kind: 'later', on: '2027-01-11' }, 'live')!.word, sendFoot({ kind: 'later', on: '2027-01-11' }, 'live')!.dot], ['Runs go to COROS on Mon, Jan 11', 'beat']);
    assert.deepStrictEqual([sendFoot({ kind: 'blocked' }, 'live')!.word, sendFoot({ kind: 'blocked' }, 'live')!.does], ['Exit your last plan in COROS first.', 'takeOff']);
    assert.equal(sendFoot({ kind: 'none' }, 'live'), null);
  });
  test('only the athlete whose watch is COROS and set up is shown it', () => {
    const w = (source: string, since: string | null) => ({ since, source, last: null, ids: [], runs: [] });
    assert.deepStrictEqual([corosWatch(w('COROS', '2027-01-01'), true), corosWatch(w('COROS', null), true), corosWatch(w('COROS', '2027-01-01'), false), corosWatch(w('Garmin Connect', '2027-01-01'), true)], [true, false, false, false]);
  });
});

describe('Send to watch: a change goes from the tap that made it', () => {
  // `busy` is whether COROS is being asked; each entry is the millisecond a look was taken at.
  const bench = () => {
    vi.useFakeTimers({ now: 0 });
    const at: number[] = [], s = { busy: false }, when = sendWhen(() => at.push(Date.now()), () => s.busy);
    return { at, s, when, pass: (ms: number) => vi.advanceTimersByTime(ms) };
  };
  afterEach(() => { vi.useRealTimers(); });
  test('one tap that writes three keys is looked at once, under half a second after the last', () => {
    const b = bench();
    b.when.wrote('ia_part_skips_p'); b.pass(100); b.when.wrote('ia_programs'); b.pass(100); b.when.wrote('ia_moves_p');
    b.pass(5000);
    assert.deepStrictEqual(b.at, [200 + SEND_SOON_MS]);
    assert.ok(SEND_SOON_MS < 500);
  });
  test('the sending\'s own write brings no look', () => {
    const b = bench();
    b.when.wrote('ia_coros_send'); b.pass(5000);
    assert.deepStrictEqual(b.at, []);
  });
  test('a skip taken back while COROS is still being asked is looked at once that ends, and only then', () => {
    const b = bench();
    b.s.busy = true; b.when.wrote('ia_part_skips_p'); b.pass(2000);
    assert.deepStrictEqual(b.at, []);
    b.s.busy = false; b.when.ended(); b.pass(5000);
    assert.deepStrictEqual(b.at, [2000 + SEND_SOON_MS]);
    b.when.ended(); b.pass(5000);
    assert.equal(b.at.length, 1, 'nothing more is owed');
  });
  test('the app left right after a tap: the look is taken there and then, and not again', () => {
    const b = bench();
    b.when.wrote('ia_part_skips_p'); b.pass(50); b.when.leaving(); b.pass(5000);
    assert.deepStrictEqual(b.at, [50]);
    b.when.leaving();
    assert.equal(b.at.length, 1, 'leaving with nothing waiting looks at nothing');
  });
  test('stopped, nothing is looked at', () => {
    const b = bench();
    b.when.wrote('ia_programs'); b.when.stop(); b.pass(5000);
    assert.deepStrictEqual(b.at, []);
  });
  test('the store tells each write it took and no other, and one listener\'s failure is not the writer\'s', () => {
    const under = memoryStore(), store = heardStore({ ...under, set: (k, v) => { if (k === 'full') throw new Error('full'); under.set(k, v); } }), keys: string[] = [];
    store.heard(() => { throw new Error('a bad listener'); });
    const stop = store.heard((k) => keys.push(k + ':' + under.get(k)));
    store.set('a', '1'); store.get('a'); store.remove('a');
    assert.throws(() => store.set('full', '1'), /full/);
    stop(); store.set('b', '2');
    assert.deepStrictEqual([keys, store.get('b'), store.keys()], [['a:1', 'a:null'], '2', ['b']]);
  });
});

describe('Send to watch: Open COROS', () => {
  // A phone that answers the addresses it is given and refuses the rest, as iOS does.
  const phone = (...answers: string[]) => { const asked: string[] = []; return { asked, open: (url: string) => { asked.push(url); return answers.some((a) => url.startsWith(a)) ? Promise.resolve(true) : Promise.reject(new Error('no app')); } }; };
  test('with COROS on the phone it opens COROS, and the App Store is never asked', async () => {
    const p = phone('gccomcoros796:', 'https:');
    await openCorosWith(p.open);
    assert.deepStrictEqual(p.asked, ['gccomcoros796://']);
  });
  test('without it, its App Store page; with neither, nothing breaks', async () => {
    const p = phone('https:'), none = phone();
    await openCorosWith(p.open); await openCorosWith(none.open);
    assert.deepStrictEqual(p.asked, ['gccomcoros796://', 'https://apps.apple.com/app/id1277625343']);
    assert.deepStrictEqual(none.asked, p.asked);
  });
});

describe('Send to watch: the wiring', () => {
  const src = (...p: string[]): string => readFileSync(join(__dirname, '..', '..', 'frontends', 'native', 'src', ...p), 'utf8');
  const app = src('App.tsx'), hook = src('watch-import', 'send-context.ts'), row = src('watch-import', 'SendRow.tsx'), off = src('watch-import', 'TakeOff.tsx');
  test('COROS is given the program as a launch hands it back, and the sheet of taps opens over every tab', () => {
    assert.match(app, /program: \(\) => programFor\(phoneStore, hand\.prog, Date\.now\(\)\) as SendProgram \| null, held: \(\) => hand\.prog/);
    assert.match(app, /<SendContext\.Provider value=\{sender\}>\s*<Bugs /);
    assert.match(app, /\{takingOff && <TakeOff palette=\{p\} calm=\{calm\} onClose=\{\(\) => setTakingOff\(false\)\} \/>\}/);
  });
  test('the sheet of taps closes itself once the plan is gone, and does not come back at the next send', () => {
    assert.match(app, /const toTake = sender\.view\.kind === 'on' \|\| sender\.view\.kind === 'blocked';\s*useEffect\(\(\) => \{ if \(!toTake\) setTakingOff\(false\); \}, \[toTake\]\);/);
  });
  test('it looks at COROS on each return to the front only once it is on, one look at a time, and waits after a failure', () => {
    assert.match(hook, /const front = \(\): void => \{ waits\.current = false; if \(readSend\(store\)\.on\) run\(false, false\); \};/);
    assert.match(hook, /if \(!coros \|\| running\.current\) return;/);
    assert.match(hook, /changed\.current = \(\): void => \{ if \(coros && !waits\.current && !running\.current && sendDue\(/);
    assert.match(hook, /waits\.current = end\.kind !== 'ok';/);
  });
  test('the phone\'s store is the one that is heard, a tab opened is looked at, and leaving the app takes the look that waits', () => {
    assert.match(src('store', 'phone-store.ts'), /export const phoneStore = heardStore\(sqliteStore\(/);
    assert.match(hook, /const deaf = store\.heard\(when\.wrote\);/);
    assert.match(hook, /if \(s === 'active'\) front\(\); else when\.leaving\(\);/);
    assert.match(hook, /when\.ended\(\); \}\);/);
    assert.match(hook, /when\.soon\(\); \}, \[coros, when, tab\]\);/);
    assert.match(app, /useCorosSend\(\{\s*store: phoneStore, coros: COROS_PHONE, shown: tab === 'bugs' \|\| !!record, tab,/);
  });
  test('the record screen: the button and the dot stand before Start alone, COROS is asked as they show and each minute, and the pop-ups sign in, send, open COROS and take off', () => {
    const rec = src('run-recorder', 'RecordingScreen.tsx'), foot = src('watch-import', 'SendFoot.tsx'), sheet = src('watch-import', 'SendSheet.tsx');
    assert.match(app, /<SendContext\.Provider value=\{sender\}>\s*\{record && GPS && \(\s*<RecordOpening /);
    assert.match(rec, /\{offersHandLog\(st, heading\) && <SendFoot palette=\{p\} store=\{store\} calm=\{calm\} onPop=\{setPop\} \/>\}/);
    assert.match(rec, /\{pop && <SendSheet key=\{pop\} palette=\{p\} pop=\{pop\} calm=\{calm\} onClose=\{\(\) => setPop\(null\)\} \/>\}/);
    assert.match(foot, /export const SEND_BEAT_MS = 60 \* 1000;/);
    assert.match(foot, /check\(\);\s*const every = setInterval\(\(\) => \{ if \(AppState\.currentState === 'active'\) check\(\); \}, SEND_BEAT_MS\);\s*return \(\) => clearInterval\(every\);/);
    assert.match(foot, /if \(yes\) sender\.send\(\); else onPop\('ask'\);/);
    assert.match(foot, /const beats = kind === 'beat' && !calm;/);
    assert.match(sheet, /if \(ok\) leave\(sender\.send\); else setFailed\(true\);/);
    assert.match(sheet, /button\('take-off', W\.takeOff, 'line', \(\) => leave\(sender\.takeOff\)\)/);
  });
  test('the dot is told what COROS said: its answer, none within 8 seconds, or signed out', () => {
    assert.match(hook, /setLink\(end\.kind === 'ok' \|\| end\.kind === 'other' \? 'live' : end\.kind\);/);
    assert.match(hook, /export const SEND_LINK_MS = 8 \* 1000;/);
    assert.match(hook, /setTimeout\(\(\) => \{ if \(running\.current\) setLink\('silent'\); \}, SEND_LINK_MS\);/);
  });
  test('the row holds its send button, Watch setup and Sign out; the sheet its taps and the way to COROS', () => {
    for (const id of ['coros-send', 'watch-open', 'coros-button']) assert.equal(row.split("'" + id + "'").length, 2, id);
    assert.match(off, /TAKE_OFF_TAPS\.map/);
    assert.match(off, /testID="take-off-open"[^\n]*openCorosWith\(\(url\) => Linking\.openURL\(url\)\); leave\(\);/);
  });
});
