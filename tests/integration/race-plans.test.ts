// The race plans (D357 P-RACEBUILD, docs/decisions/race-plans.md, amendments A2 to A4): the half, marathon, 10K and 5K.
//   every week's long run, main speed day and second speed day, as the ruling's four tables give them;
//   one speed day prints the week's main session; the second is an advanced athlete's;
//   the last 2 miles at race pace in the half's week 12 and the marathon's week 15, judged on the run's average;
//   the marathon's longest run stops at 3:30 at the athlete's easy pace, never under 16 miles;
//   three ways to run a hill day with no long hill; Fast where the cards said Best; a tempo's pace in its title.
//
// Two tests here guard behaviour that must not change, and pass on v1.7.0 too: the lifting deloads' own clock, and the
// progression run on the chart's slowest rows.
//
// Oracles: typed by hand from the ruling's tables, and the paces from the pace chart's 8:00 row (5K 8:40, 10K 9:00, tempo
// 9:25, half 9:30, marathon 9:45, recovery 10:30, easy limit 9:58). The tables are never asked. Seeds are pinned.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import type { Cfg, Program } from '@ia/core';
import { runGuard } from '../../core/src/gps/run-log.ts';
import { loadCore, pinClock } from '../support/core-engine.ts';

const IA = loadCore();
pinClock(IA, new Date(2026, 9, 11, 12, 0, 0));

type Run = { type: string; subtype: string; detail: string; note: string; dose?: { k: string; mi?: number; mins?: number; tgt?: number; cap?: number } };
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const build = (goal: string, experience: string, mile = '8', over: Record<string, unknown> = {}): Program => IA.buildProgram({
  name: 'RACE', primaryPath: 'event', cardioTypes: ['run'],
  cardioGoals: { run: { id: goal, label: goal, mileBestMins: mile, mileBestSecs: '00', baselineDist: '5', baseline: '5mi' } },
  eventTargeted: true, raceDate: '2027-03-14', liftingFocus: 'support_strength', experience, ageBracket: '18-35',
  equipment: 'crossfit', unit: 'lbs', restDays: ['sun', 'wed'], days: DAYS.slice(), bench: 135, squat: 155, deadlift: 185,
  seed: 1013, ...over,
} as unknown as Cfg) as Program;
const runs = (p: Program, w: number): Run[] => DAYS.map((d) => (p.weeks as any)[w][d]?.cardio).filter((c) => c && c.type === 'run');
const speed = (p: Program, w: number) => runs(p, w).filter((c) => /^Speed Run/.test(c.subtype));
const head = (c: Run) => c.detail.split('\n')[0];
const long = (p: Program, w: number) => runs(p, w).find((c) => /^Long Run/.test(c.subtype))!;

const TEMPO = (min: number) => `${min}:00 tempo at 9:25/mi`;
const BUILDER = '21:00 fartlek — 0:30 building to 1:30 hard, easy twice as long';
const EIGHT = '8 × 1:00 at 5K Pace — 8:00 of work';
const SIXES = '3 × 6:00 at Tempo Pace — 18:00 of work';
const HILL5 = 'Hill workout — 5 rounds of 10K effort into Fast effort';
const HILL3 = 'Hill workout — 3 rounds of 10K, 5K and Mile efforts';
const CLIMB = '10:00 at 10K Pace, 5K Pace either side — 22:00 of work';
const BETWEEN = '10:00 tempo between 3:00 and 1:30 reps at 5K Pace — 22:00 of work';
const COUNTDOWN = 'Countdown from 7:00 to 3:00 at 10K Pace — 25:00 of work';
const PROG = '23:00 progression tempo — Marathon Pace to 10K Pace';
const TWO = '2 rounds of 10K → 5K → Mile — 14:00 of work';
const TENS = '10 × 2:00 at 5K Pace — 20:00 of work';
const LAST = '15:00 progression tempo — Recovery Pace down to Fast';
const FART2 = '21:00 fartlek — 2:00 hard, 1:00 easy';
const MIX = 'Mixed-pace ladder down to Fast — 10:00 of work, 10 efforts';
const EQUAL = 'Fartlek, recovery equals the effort — 9:15 of work, 14 efforts';
const TOTEN = 'Mile to 10K, then 7:00 easy — 9:00 of work';
const ROUNDS = '3 rounds of 5K, Mile and two Fast bursts — 10:30 of work';
const BOOK = '10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts';

/** Each week: the long run (miles, or minutes as '120 min'), the main speed day, and the second (null: the plan has one). */
type Row = [string, string, string | null];
const PLANS: Record<string, Row[]> = {
  run_half: [
    ['3.7', BUILDER, EIGHT],
    ['4.5', SIXES, 'Mixed-pace ladder — 9:00 of work, 5 efforts'],
    ['5.5', '5 × 3:00 at 5K Pace — 15:00 of work', HILL5],
    ['6.5', TEMPO(25), 'Descending ladder of Mile and 5K reps — 18:00 of work, 12 efforts'],
    ['6.5', PROG, '3 rounds of a 5K rep and three Mile-pace bursts — 11:15 of work'],
    ['7.5', HILL3, '20 × 0:30 at Mile Pace — 10:00 of work'],
    ['9', CLIMB, '2 × 10:00 at Tempo Pace — 20:00 of work'],
    ['10', TENS, '15:00 fartlek — 1:00 hard, 1:00 easy'],
    ['11', TEMPO(30), 'Pyramid from 10K to Fast and back — 18:00 of work, 8 efforts'],
    ['8', BETWEEN, null],
    ['12', COUNTDOWN, FART2],
    ['8', TWO, null],
    ['6', '3 × 6:00 at Half Marathon Pace — 18:00 of work', null],
    ['13.1', 'Race-week sharpener — 11:00 of work around 5:00 at race pace', null],
  ],
  run_marathon: [
    ['5', BUILDER, null],
    ['6.2', EIGHT, null],
    ['7', SIXES, null],
    ['6.2', HILL5, null],
    ['8', '5K reps around a 10:00 tempo — 22:00 of work', null],
    ['9.32', '3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work', null],
    ['7', TEMPO(20), null],
    ['11', CLIMB, null],
    ['12.5', TEMPO(25), null],
    ['120 min', COUNTDOWN, null],
    ['14', PROG, null],
    ['16', HILL3, null],
    ['90 min', TWO, null],
    ['18', FART2, null],
    ['15', EIGHT, null],
    ['12', TEMPO(20), null],
    ['10', TOTEN, null],
    ['26.2', LAST, null],
  ],
  run_10k: [
    ['3.1', EIGHT, MIX],
    ['3.7', SIXES, TOTEN],
    ['4.5', 'Descending ladder 10K → 5K → Mile → Fast — 15:30 of work, 7 efforts', EQUAL],
    ['5.5', TEMPO(25), BETWEEN],
    ['6.2', TENS, ROUNDS],
    ['7', '5 × 5:00 at 10K Pace — 25:00 of work', HILL3],
    ['6.2', BOOK, null],
    ['6.2', LAST, null],
  ],
  run_5k: [
    ['2', '21:00 fartlek — 0:30 then 1:00 hard, easy twice as long', MIX],
    ['2.5', EIGHT, 'Mile bursts between 5K and 10K reps — 6:00 of work, 7 efforts'],
    ['3', ROUNDS, EQUAL],
    ['3', SIXES, '5K bursts around a 3:00 10K rep — 8:00 of work, 11 efforts'],
    ['3.5', '5 × 4:00 at 5K Pace — 20:00 of work', HILL5],
    ['4', TEMPO(25), 'Mile reps growing 0:30 → 1:30, each chased by 0:15 at Fast — 6:15 of work'],
    ['3.1', BOOK, null],
    ['3.1', LAST, null],
  ],
};
const longSays = (c: Run) => (c.dose!.k === 'time' ? c.dose!.mins + ' min' : String(c.dose!.mi));

describe('every week of the four race plans is the ruling\'s (D357 A2 to A4)', () => {
  for (const [goal, rows] of Object.entries(PLANS)) {
    test(`${goal}: the long run and the week's main speed day, for a beginner and an intermediate`, () => {
      for (const experience of ['beginner', 'intermediate']) {
        const p = build(goal, experience);
        const got = rows.map((_, i) => [longSays(long(p, i + 1)), ...speed(p, i + 1).map(head)]);
        assert.deepEqual(got, rows.map(([l, main]) => [l, main]), experience);
      }
    });
    test(`${goal}: an advanced athlete gets both of the week's sessions, the main one first`, () => {
      const p = build(goal, 'advanced');
      const got = rows.map((_, i) => [longSays(long(p, i + 1)), ...speed(p, i + 1).map(head)]);
      assert.deepEqual(got, rows.map((r) => r.filter((x) => x !== null)));
    });
  }

  test('the lifting deloads keep their own clock: every fourth week of the half and the marathon, none on the 8 week plans', () => {
    const at = (goal: string) => Array.from((build(goal, 'intermediate') as any).liftRecoveryWeeks);
    assert.deepEqual([at('run_half'), at('run_marathon'), at('run_10k'), at('run_5k')], [[4, 8, 12], [4, 8, 12, 16], [], []]);
  });
});

describe('the speed days of our own, line by line (D357 A4)', () => {
  const p = build('run_half', 'intermediate');
  const lines = (w: number) => speed(p, w)[0]!.detail.split('\n').slice(1);
  test('week 1, the builder: 0:30, 1:00 and 1:30 by feel, easy twice as long, 36:00 in all', () => {
    assert.deepEqual(lines(1), ['10:00 easy warm up', '2 × 0:30 hard, 1:00 easy after each', '3 × 1:00 hard, 2:00 easy after each',
      '2 × 1:30 hard, 3:00 easy after each', 'Go by feel. Strong, never a sprint. Run the last surge as hard as the first.', '5:00 easy cool down', 'Whole run about 36:00']);
  });
  test('week 7: 1, 4, 10, 4, 1, then two minutes at mile pace, 46:00 in all', () => {
    // 15:00 easy, 22:00 of work, and 0:30 + 2:00 + 3:00 + 2:00 + 0:30 + 0:30 = 8:30 of rest: 45:30.
    assert.deepEqual(lines(7), ['10:00 easy warm up', '1:00 at 5K Pace (8:40/mi) — 0:30 recovery', '4:00 at 5K Pace (8:40/mi) — 2:00 recovery',
      '10:00 at 10K Pace (9:00/mi) — 3:00 recovery', '4:00 at 5K Pace (8:40/mi) — 2:00 recovery', '1:00 at 5K Pace (8:40/mi) — 0:30 recovery',
      '1:00 at Mile Pace (8:00/mi) — 0:30 recovery', '1:00 at Mile Pace (8:00/mi)', '5:00 easy cool down', 'Whole run about 46:00']);
  });
  test('week 10: a 10:00 tempo between long and short reps, 44:00 in all', () => {
    assert.deepEqual(lines(10), ['10:00 easy warm up', '2 × 3:00 at 5K Pace (8:40/mi) — 1:30 recovery after each', '10:00 at Tempo Pace (9:25/mi) — 2:00 recovery',
      '4 × 1:30 at 5K Pace (8:40/mi) — 0:45 recovery after each', '5:00 easy cool down', 'Whole run about 44:00']);
  });
  test('week 11: the countdown, 2:00 between, 48:00 in all', () => {
    const rep = (m: number, rest = ' — 2:00 recovery') => `${m}:00 at 10K Pace (9:00/mi)${rest}`;
    assert.deepEqual(lines(11), ['10:00 easy warm up', rep(7), rep(6), rep(5), rep(4), rep(3, ''), '5:00 easy cool down', 'Whole run about 48:00']);
  });
});

describe('every speed day of every plan', () => {
  const all = Object.entries(PLANS).flatMap(([goal, rows]) => {
    const p = build(goal, 'advanced');
    return rows.flatMap((_, i) => runs(p, i + 1).map((c) => ({ at: `${goal} week ${i + 1}`, c })));
  });
  const speeds = all.filter(({ c }) => /^Speed Run/.test(c.subtype));
  test('opens on 10:00 easy, closes on 5:00 easy and prints its whole length', () => {
    assert.equal(speeds.length, 48 + 10 + 6 + 6, 'a main session in each of 48 weeks, and the second ones');
    for (const { at, c } of speeds) {
      const l = c.detail.split('\n');
      assert.equal(l[1], '10:00 easy warm up', at);
      assert.match(c.detail, /\n5:00 easy cool down\nWhole run about \d\d:00(\n|$)/, at);
    }
  });
  test('says Fast, never Best, and no name from another plan', () => {
    for (const { at, c } of all) assert.doesNotMatch(c.subtype + c.detail + c.note, /\bBest\b|power pyramid|nike|\{\w+\}/i, at);
    assert.ok(speeds.some(({ c }) => c.detail.includes('0:30 at Fast Pace, just quicker than Mile Pace')));
  });
  test('a hill day gives three ways to run it with no long hill, and only a hill day does', () => {
    const hills = speeds.filter(({ c }) => c.subtype === 'Speed Run — Hills');
    assert.equal(hills.length, 6);
    for (const { at, c } of hills) {
      const tail = c.detail.split('\n').slice(-4), five = head(c) === HILL5;
      assert.deepEqual(tail, ['No long hill? Pick one. Same efforts, same rests.',
        'Treadmill: set it to 5%. Slow the belt until the effort matches.' + (five ? ' Run the 0:15 at Mile Effort, and count it once the belt is up to speed.' : ''),
        'Short hill: run up it, then keep going on the flat until the time is up.',
        'Flat ground: same times at ' + (five ? '10K and Fast Pace.' : '10K, 5K and Mile Pace.')], at);
    }
    for (const { at, c } of speeds) if (!hills.some((h) => h.c === c)) assert.doesNotMatch(c.detail, /No long hill/, at);
  });
});

describe('race pace closes one long run on the half and one on the marathon (D357 A2, A3)', () => {
  test('half week 12, the dress rehearsal: 6 miles easy, then 2 at half pace', () => {
    const c = long(build('run_half', 'intermediate'), 12);
    assert.equal(c.subtype, 'Long Run — Dress Rehearsal');
    assert.equal(c.detail, '8 Mile Dress Rehearsal: 6 miles easy, then the last 2 at Half Marathon Pace (9:30/mi). Easy means you can talk in full sentences, no faster than 9:58/mi. At race pace you can still speak a short sentence. If you cannot, slow down.');
    assert.match(c.note, /Hold race pace only for the last miles\./);
    // (6 x 10:30 + 2 x 9:30) / 8 = 10:15; (6 x 9:58 + 2 x 9:30) / 8 = 9:51.
    assert.deepEqual({ ...c.dose }, { k: 'dist', mi: 8, tgt: 615, cap: 591 });
  });
  test('marathon week 15: 13 miles easy, then 2 at marathon pace', () => {
    const c = long(build('run_marathon', 'intermediate'), 15);
    assert.match(c.detail, /^15 Mile Run: 13 miles easy, then the last 2 at Marathon Pace \(9:45\/mi\)\. /);
    // (13 x 630 + 2 x 585) / 15 = 624; (13 x 598 + 2 x 585) / 15 = 596.3.
    assert.deepEqual({ ...c.dose }, { k: 'dist', mi: 15, tgt: 624, cap: 596 });
  });
  test('no other long run asks for race pace', () => {
    for (const [goal, rows] of Object.entries(PLANS)) {
      const p = build(goal, 'intermediate');
      const got = rows.map((_, i) => i + 1).filter((w) => /then the last/.test(long(p, w).detail));
      assert.deepEqual(got, goal === 'run_half' ? [12] : goal === 'run_marathon' ? [15] : [], goal);
    }
  });
  test('the recorder never calls it too fast for an athlete who runs every easy mile at the limit and the last two at race pace', () => {
    // At 8:00, 10:00 and 12:00 miles. Half: 6 easy + 2. Easy limit and half pace off the chart: 9:58/9:30, 12:10/11:45, 14:03/14:05.
    for (const [mile, limit, race] of [['8', 598, 570], ['10', 730, 705], ['12', 843, 845]] as const) {
      const c = long(build('run_half', 'intermediate', mile), 12);
      const g = runGuard(c.subtype, c.dose as any)!;
      assert.equal(g.kind, 'avg');
      assert.ok(Math.round((6 * limit + 2 * race) / 8) >= g.cap!, `${mile}:00 mile: ${(6 * limit + 2 * race) / 8} against ${g.cap}`);
    }
  });
});

test('the marathon\'s longest run stops at 3:30 at easy pace: 18 miles to a 9:00 mile, 17 at 9:30, 16 from 10:00; no other week moves (D357 A3)', () => {
  const at = (mins: string, secs: string) => build('run_marathon', 'intermediate', mins, {
    cardioGoals: { run: { id: 'run_marathon', label: 'm', mileBestMins: mins, mileBestSecs: secs, baselineDist: '5', baseline: '5mi' } } });
  const peak = (p: Program) => { const c = long(p, 14); return [c.dose!.mi, c.detail.split(':')[0], c.subtype]; };
  assert.deepEqual(peak(at('8', '00')), [18, '18 Mile Run', 'Long Run — Peak']);
  assert.deepEqual(peak(at('9', '00')), [18, '18 Mile Run', 'Long Run — Peak']);
  assert.deepEqual(peak(at('9', '30')), [17, '17 Mile Run', 'Long Run — Peak']);
  assert.deepEqual(peak(at('10', '00')), [16, '16 Mile Run', 'Long Run — Peak']);
  const slow = at('12', '00');
  assert.deepEqual(peak(slow), [16, '16 Mile Run', 'Long Run — Peak']);
  const others = PLANS['run_marathon']!.map((_, i) => i + 1).filter((w) => w !== 14);
  assert.deepEqual(others.map((w) => longSays(long(slow, w))), others.map((w) => PLANS['run_marathon']![w - 1]![0]));
});

test('at a 12:00 mile, where the chart\'s half pace is no faster than its marathon pace, the progression run drops the half pace step', () => {
  const lines = (mile: string) => speed(build('run_half', 'intermediate', mile), 5)[0]!.detail.split('\n').filter((l) => /Pace \(/.test(l)).map((l) => l.replace(/ \(.*/, ''));
  assert.deepEqual(lines('8'), ['8:00 at Marathon Pace', '8:00 at Half Marathon Pace', '7:00 at 10K Pace']);
  assert.deepEqual(lines('12'), ['12:00 at Marathon Pace', '11:00 at 10K Pace']);
});
