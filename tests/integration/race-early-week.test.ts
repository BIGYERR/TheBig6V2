// A race early in the week, a race on a Thursday (D357 A8), and the day before any race (D357 A7 call 17,
// docs/decisions/race-plans.md). The plan counts to
// the Sunday nearest the race, so a race on a Monday, Tuesday or Wednesday comes one to three days after its last week and
// the program ends on one more calendar week. The day before is the shakeout, 2 miles on the marathon, and no hard run is
// in the last two days of any race.
//
// Every distance is typed by hand from the ruling's table and the plans' own weeks. Programs are the wizard's own Generate
// on Monday 2026-08-31. The Sundays that end a plan opened in its first week that day are 25 October on the 5K and the 10K,
// 6 December on the half and 3 January on the marathon.
//
// Two tests pass on 1.14.1 too, and each guards behaviour that must not change: a saved race on any other day is not
// written at launch, and a config builds the same program twice.
process.env['TZ'] = 'America/New_York';
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { raceAlignment } from '@ia/core/engine/nrc-race-bike-swim.ts';
import { commitGoalChange } from '../../frontends/native/src/program-list/list-writes.ts';
import { openMile } from '../../frontends/native/src/program-list/list-screen.ts';
import { setProgRace } from '../../frontends/native/src/week-dates/week-dates.ts';
import { dayBeforeStart } from '../../frontends/native/src/this-week/week-readers.ts';
import { alignedStartCopy, nameWeeks, wizardAlignment } from '../../frontends/native/src/wizard/wizard-readers.ts';
import { beginGenerate } from '../../frontends/native/src/wizard/wizard-writes.ts';
import { ISO, J, MONDAY, WEEKS, at, atInstant, boom, draftOf, launch, open, plus, stored } from '../support/race-opening.ts';

const RACES = Object.keys(WEEKS), WED = ['wed'];
/** The last Sunday of a plan whose first week holds MONDAY, and the race `days` after it. */
const after = (goal: string, days: number): string => plus(MONDAY, WEEKS[goal]! * 7 - 1 + days);
const racing = (goal: string, race: string, restDays: string[] = WED, answer = '', weekly = ''): any => open(goal, 1, answer, { raceDate: race, restDays }, MONDAY, weekly);
/** The day that many days before the race, off the program's own start. */
function out(p: any, race: string, days: number): any {
  const n = Math.round((at(race) - at(p.startDate)) / 864e5) - days;
  return p.weeks[Math.floor(n / 7) + 1]?.[ISO[((n % 7) + 7) % 7]!];
}
const run = (d: any): string => (!d?.cardio ? '-' : d.cardio.dose?.k === 'dist' ? d.cardio.dose.mi + '' : d.cardio.dose?.mins ? d.cardio.dose.mins + 'm' : /^Speed Run/.test(d.cardio.subtype) ? 'speed' : d.cardio.subtype);
const runsAt = (p: any, race: string, days: number[]): string => days.map((n) => run(out(p, race, n))).join(', ');
const hard = (d: any): boolean => /^(Speed|Long) Run/.test(d?.cardio?.subtype || '');
const raceDays = (p: any): string[] => Object.keys(p.weeks).flatMap((w) => ISO.filter((d) => /RACE DAY/.test(p.weeks[w][d]?.cardio?.subtype || '')).map((d) => plus(p.startDate, (+w - 1) * 7 + ISO.indexOf(d))));
const labels = (d: any): string => (d?.sections || []).map((s: any) => s.label).join(' / ');
const SHAKE: Record<string, number> = { run_5k: 0.62, run_10k: 1, run_half: 2, run_marathon: 2 };
const PATTERNS: string[][] = [[], ...ISO.map((d) => [d]), ...ISO.flatMap((a, i) => ISO.slice(i + 1).map((b) => [a, b]))];

describe('a race on a Monday, Tuesday or Wednesday', () => {
  test('a Monday race takes the Sunday race\'s runs, one day further out', () => {
    const ROWS: [string, number[], string][] = [
      ['run_marathon', [29, 22, 15, 8, 1], '18, 15, 12, 10, 2'],
      ['run_half', [22, 15, 8, 1], '12, 8, 6, 2'],
      ['run_10k', [15, 8, 1], '7, 6.2, 1'],
      ['run_5k', [15, 8, 1], '4, 3.1, 0.62'],
    ];
    for (const [goal, days, want] of ROWS) {
      const race = after(goal, 1), p = racing(goal, race).prog;
      assert.equal(runsAt(p, race, days), want, goal);
      assert.equal(out(p, race, 1).title, 'Shakeout', goal);
    }
    const half = racing('run_half', after('run_half', 1)).prog;
    assert.match(out(half, after('run_half', 1), 15).cardio.subtype, /Dress Rehearsal/);
  });
  test('the marathon\'s last fortnight, day by day', () => {
    const race = after('run_marathon', 1), p = racing('run_marathon', race).prog;
    assert.equal(runsAt(p, race, [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]), '35m, speed, -, 30m, 25m, -, 10, 3.1, speed, -, 25m, -, -, 2, 26.2');
  });
  test('the same start and the same days as a race the Sunday before, up to 8 days out', () => {
    for (const goal of RACES) for (const rest of [WED, ['mon', 'fri'], ['sun']]) {
      const sun = racing(goal, after(goal, 0), rest).prog;
      for (const days of [1, 2, 3]) {
        const p = racing(goal, after(goal, days), rest).prog, what = `${goal}, ${days} after, rest ${rest}`;
        assert.deepEqual([p.startDate, sun.startDate, p.totalWeeks, sun.totalWeeks], [MONDAY, MONDAY, WEEKS[goal]! + 1, WEEKS[goal]], what);
        for (let w = 1; w < WEEKS[goal]!; w++) assert.equal(J(p.weeks[w]), J(sun.weeks[w]), `${what}, week ${w}`);
      }
    }
  });
  test('a Tuesday and a Wednesday race: the speed run five days out, the shakeout the day before', () => {
    const tue = racing('run_marathon', after('run_marathon', 2)).prog, wed = racing('run_marathon', after('run_marathon', 3)).prog;
    assert.equal(runsAt(tue, after('run_marathon', 2), [9, 8, 7, 5, 4, 3, 2, 1, 0]), '10, 3.1, 25m, speed, -, -, -, 2, 26.2');
    assert.equal(runsAt(wed, after('run_marathon', 3), [10, 9, 8, 6, 5, 4, 3, 2, 1, 0]), '10, 3.1, -, 25m, speed, -, 25m, -, 2, 26.2');
  });
  test('the day before is a rest day: the shakeout is two days before, and the last long run is 9 days out', () => {
    const race = after('run_marathon', 1), p = racing('run_marathon', race, ['wed', 'sun']).prog;
    assert.equal(runsAt(p, race, [9, 8, 2, 1, 0]), '10, -, 2, -, 26.2');
    assert.equal(out(p, race, 1).rest, true);
  });
  test('the day the plan had its race on is not left empty: the shakeout when it is the last training day, else 25 easy minutes', () => {
    // The coach agent's table, the marathon, the days in order up to the race.
    const ROWS: [number, string[], string][] = [
      [1, ['sat', 'sun'], 'speed lift, 25m lift, lift, lift, 2, rest, rest'],
      [2, ['mon', 'sun'], '25m lift, speed lift, lift, lift, 2, rest, rest'],
      [3, ['mon', 'tue'], 'lift, 25m lift, speed lift, lift, 2, rest, rest'],
      [3, ['wed'], 'rest, 25m lift, speed lift, lift, 25m, rest, 2'],
      [3, ['sun'], '25m lift, lift, speed lift, 25m, rest, rest, 2'],
      [2, ['sun'], '3.1 lift, speed lift, lift, lift, 25m, rest, 2'],
    ];
    const says = (d: any): string => (d.rest ? 'rest' : [run(d) === '-' ? '' : run(d), d.sections.length ? 'lift' : ''].filter(Boolean).join(' '));
    for (const [days, rest, want] of ROWS) {
      const race = after('run_marathon', days), p = racing('run_marathon', race, rest).prog;
      assert.equal([7, 6, 5, 4, 3, 2, 1].map((n) => says(out(p, race, n))).join(', '), want, `${days} after, rest ${rest}`);
    }
    const race = after('run_marathon', 3), p = racing('run_marathon', race).prog;
    assert.deepEqual([out(p, race, 3).title, out(p, race, 1).title], ['Easy Run', 'Shakeout']);
  });
  test('the easy 25 minutes go into a gap of four days before the shakeout, on a lifting day, and no lifting moves', () => {
    // The coach agent's table, the half, from 9 days out to the day before.
    const ROWS: [number, string[], string][] = [
      [1, ['wed', 'thu'], 'lift, 6 lift, lift, speed lift, rest, rest, 25m lift, rest, 2'],
      [1, ['wed', 'fri'], 'lift, 6 lift, lift, speed lift, rest, 25m lift, rest, rest, 2'],
      [1, ['wed', 'sat'], 'rest, 6 lift, lift, speed lift, rest, 25m lift, lift, rest, 2'],
      [1, ['thu', 'fri'], 'lift, 6 lift, lift, speed lift, 25m lift, rest, rest, rest, 2'],
      [1, ['thu', 'sat'], 'rest, 6 lift, lift, speed lift, lift, rest, 25m lift, rest, 2'],
      [1, ['fri', 'sat'], 'rest, 6 lift, lift, speed lift, lift, 25m lift, rest, rest, 2'],
      [2, ['tue', 'thu'], '6 lift, lift, rest, speed lift, rest, 25m lift, lift, rest, 2'],
      [2, ['thu'], '6 lift, 20m lift, lift, speed lift, rest, 25m lift, lift, rest, 2'],
      [2, ['thu', 'fri'], '6 lift, lift, lift, speed lift, rest, rest, 25m lift, rest, 2'],
      [2, ['thu', 'sat'], '6 lift, lift, lift, speed lift, rest, 25m lift, rest, rest, 2'],
      [2, ['fri', 'sat'], '6 lift, lift, lift, speed lift, 25m lift, rest, rest, rest, 2'],
      // No gap of four days: the plan's own order stays.
      [1, ['wed'], 'lift, 6 lift, 20m lift, speed lift, rest, 25m lift, lift, rest, 2'],
    ];
    const says = (d: any): string => (d.rest ? 'rest' : [run(d) === '-' ? '' : run(d), d.sections.length ? 'lift' : ''].filter(Boolean).join(' '));
    for (const [days, rest, want] of ROWS) {
      const race = after('run_half', days), p = racing('run_half', race, rest).prog;
      assert.equal([9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => says(out(p, race, n))).join(', '), want, `${days} after, rest ${rest}`);
    }
    // Advanced: the 25 minutes come after the speed run there, and still go one day on. A gap further out, after the last
    // long run, is recovery and stays.
    const adv = (days: number, rest: string[]): string => {
      const race = after('run_half', days), p = open('run_half', 1, '', { raceDate: race, restDays: rest, experience: 'advanced' }, MONDAY).prog;
      return [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => says(out(p, race, n))).join(', ');
    };
    assert.equal(adv(1, ['thu', 'fri']), 'rest, rest, lift, 6 lift, speed lift, lift, 25m lift, rest, rest, rest, 2');
    assert.equal(adv(3, ['mon', 'sun']), '6 lift, rest, rest, lift, lift, 25m lift, speed lift, 25m, rest, rest, 2');
  });
  test('on every rest pattern the last run is on the last training day, and no more than three days pass with no run', () => {
    for (const goal of RACES) for (const days of [1, 2, 3]) for (const rest of PATTERNS) {
      const race = after(goal, days), p = racing(goal, race, rest).prog, what = `${goal}, ${days} after, rest ${rest}`, ri = 6 + days;
      const last = [1, 2, 3].find((n) => !rest.includes(ISO[(ri - n) % 7]!))!, eve = out(p, race, last);
      assert.deepEqual([eve.title, eve.cardio?.dose.mi, eve.sections.length], ['Shakeout', SHAKE[goal], 0], what);
      for (let n = 13, none = 0; n >= 1; n--) { none = run(out(p, race, n)) === '-' ? none + 1 : 0; assert.ok(none < 4, `${what}, ${n} out`); }
    }
  });
  test('Boston, Monday 19 April 2027: the plan starts on 14 December, not the 21st', () => {
    const al = raceAlignment('run_marathon', '2027-04-19', true, '2026-12-01')!;
    assert.deepEqual([al.start, al.raceDay, al.tw, al.tail], ['2026-12-14', 'mon', 19, 1]);
    const sun = raceAlignment('run_marathon', '2027-04-18', true, '2026-12-01')!;
    assert.deepEqual([sun.start, sun.tw, sun.tail], ['2026-12-14', 18, 0]);
    const thu = raceAlignment('run_marathon', '2027-04-22', true, '2026-12-01')!;
    assert.deepEqual([thu.start, thu.tw, thu.tail], ['2026-12-21', 18, 0]);
  });
  test('the lifting: primers alone inside 14 days, none from two days out, no calf loading in race week', () => {
    for (const goal of RACES) for (const rest of PATTERNS) {
      const race = after(goal, 1), p = racing(goal, race, rest).prog, what = `${goal}, rest ${rest}`;
      for (let n = 14; n >= 0; n--) {
        const d = out(p, race, n), l = labels(d);
        assert.doesNotMatch(l, /^Main|\/ Main/, `${what}, ${n} out`);
        if (n <= 2) assert.equal((d.sections || []).length, 0, `${what}, ${n} out`);
        if (n <= 7) assert.doesNotMatch(l, /Foot & ankle(?! — mobility only)|calf/i, `${what}, ${n} out`);
      }
    }
    const p = racing('run_marathon', after('run_marathon', 1)).prog;
    assert.match(labels(out(p, after('run_marathon', 1), 3)), /^Primer/);
  });
  test('the wizard counts the extra week everywhere it says a length', () => {
    const now = new Date(at(MONDAY)), d = draftOf('run_half', 1, '', { raceDate: after('run_half', 1) });
    assert.equal(nameWeeks(d, now), 15);
    const words = alignedStartCopy(d, wizardAlignment(d, now)!, now);
    assert.match(words, /The 15-week plan starts <b>Mon, Aug 31<\/b> so race week is week 15\. You open in <b>week 1<\/b>\. Race day pins to <b>Monday<\/b>\./);
    assert.deepEqual([beginGenerate(d, now).weeks, d._raceDateCappedWeeks, d._raceTail], [15, 15, 1]);
    // The race moved to the Sunday on the same draft.
    d.raceDate = after('run_half', 0);
    assert.deepEqual([beginGenerate(d, now).weeks, d._raceDateCappedWeeks, d._raceTail, nameWeeks(d, now)], [14, 14, undefined, 14]);
  });
  test('the mile locks three weeks before race week, as on a Sunday race', () => {
    for (const days of [0, 1]) {
      const { store, prog } = racing('run_half', after('run_half', days));
      const kind = (day: string): string => openMile(store, prog.id, new Date(at(day)))!.kind;
      assert.deepEqual([kind(plus(MONDAY, 76)), kind(plus(MONDAY, 77))], ['edit', 'lock'], days + ' after');
    }
  });
  test('joined late: the same joining week and the same held long runs as the Sunday before', () => {
    const start = plus(MONDAY, -35), sun = plus(start, 97), long = (p: any): string => Array.from({ length: 8 }, (_, i) => run(p.weeks[6 + i].sun)).join(', ');
    const a = open('run_half', 1, '5', { raceDate: sun }).prog, b = open('run_half', 1, '5', { raceDate: plus(sun, 1) }).prog;
    assert.deepEqual([a.startDate, b.startDate], [start, start]);
    assert.deepEqual([a.cfg._runOpen, b.cfg._runOpen], [{ week: 6, mi: 5, ease: 6 }, { week: 6, mi: 5, ease: 6 }]);
    assert.equal(long(b), long(a));
  });
});

describe('every race day', () => {
  test('one race day on the race date, nothing after it, no hard run in the last two days, on every rest pattern', () => {
    let n = 0;
    for (const goal of RACES) for (let days = -3; days <= 3; days++) for (const rest of PATTERNS) {
      const race = after(goal, days), p = racing(goal, race, rest).prog, what = `${goal}, race ${race}, rest ${rest}`; n++;
      assert.deepEqual(raceDays(p), [race], what);
      assert.equal(hard(out(p, race, 1)) || hard(out(p, race, 2)), false, what + ': a hard run in the last two days');
      assert.equal(Object.keys(p.weeks).length, p.totalWeeks, what);
      for (let k = -1; ; k--) { const d = out(p, race, k); if (!d) break; assert.equal(d.rest, true, `${what}, ${-k} after`); }
    }
    assert.equal(n, 812);
  });
  test('the day before any race is the shakeout, two days before when the day before rests, on every rest pattern', () => {
    let n = 0;
    for (const goal of RACES) for (let days = -3; days <= 3; days++) for (const rest of PATTERNS) {
      const race = after(goal, days), p = racing(goal, race, rest).prog, k = rest.includes(ISO[(5 + days) % 7]!) ? 2 : 1, d = out(p, race, k);
      if (rest.includes(ISO[(6 + days - k) % 7]!)) continue;   // both rest
      assert.deepEqual([d.title, d.cardio?.dose.mi], ['Shakeout', SHAKE[goal]], `${goal}, ${days} after, rest ${rest}`); n++;
    }
    assert.equal(n, 784);
  });
  test('the day before a race is the shakeout at every level, whatever they typed', () => {
    for (const goal of RACES) for (let days = -3; days <= 3; days++) for (const experience of ['beginner', 'intermediate', 'advanced']) for (const weekly of ['', '10', '40']) {
      const race = after(goal, days), p = open(goal, 1, '', { raceDate: race, restDays: [], experience }, MONDAY, weekly).prog, eve = out(p, race, 1);
      assert.deepEqual([eve.title, eve.cardio.dose.k, eve.cardio.dose.mi], ['Shakeout', 'dist', SHAKE[goal]], `${goal}, ${days}, ${experience}, ${weekly}`);
    }
  });
  test('a Thursday race with its speed run two days before: it trades with the easy run further out', () => {
    const race = after('run_marathon', -3), p = racing('run_marathon', race, ['fri']).prog;
    assert.equal(runsAt(p, race, [3, 2, 1, 0]), 'speed, 3.1, 2, 26.2');
  });
  test('a Thursday race with nothing further out to trade with: the shakeout comes back, and with none the day rests', () => {
    const race = after('run_marathon', -3), last = (rest: string[]): string => runsAt(racing('run_marathon', race, rest).prog, race, [4, 3, 2, 1, 0]);
    assert.equal(last(['mon']), '25m, -, 3.1, 2, 26.2');
    assert.equal(last(['mon', 'wed']), '30m, -, 2, -, 26.2');
    assert.equal(last(['mon', 'fri']), '30m, -, -, 2, 26.2');
  });
});

// D357 A8. The easy run's minutes are the plan's own that week: 25, 25, 20 on the 5K; 30, 30, 20 on the 10K; 20, 25, 20 on
// the half; 35, 30, 25 on the marathon. The lifting test and the last two guard behaviour that must not change.
describe('a race on a Thursday', () => {
  const thursday = (goal: string): string => after(goal, -3);
  const isLong = (d: any): boolean => /^Long Run/.test(d?.cardio?.subtype || '');
  test('four days before, the long run is an easy run, and the one a week earlier is the plan\'s', () => {
    const ROWS: [string, string][] = [
      ['run_5k', '4, 20m, speed, 3.1, 0.62, 3.1'], ['run_10k', '7, 20m, speed, 3.1, 1, 6.2'],
      ['run_half', '8, 20m, speed, 20m, 2, 13.1'], ['run_marathon', '12, 25m, speed, 3.1, 2, 26.2'],
    ];
    for (const [goal, want] of ROWS) assert.equal(runsAt(racing(goal, thursday(goal), []).prog, thursday(goal), [11, 4, 3, 2, 1, 0]), want, goal);
  });
  test('Sunday a rest day: the long run five days before is an easy run too, at every distance', () => {
    for (const [goal, want] of [['run_5k', '4, 20m, speed'], ['run_10k', '7, 20m, speed'], ['run_half', '8, 20m, speed'], ['run_marathon', '12, 25m, speed']] as const)
      assert.equal(runsAt(racing(goal, thursday(goal), ['sun']).prog, thursday(goal), [12, 5, 3]), want, goal);
  });
  test('no long run in the last five days on any rest pattern, and the last one is 11, 12 or, resting the weekend, 6 days out', () => {
    const last: Record<number, number> = {};
    for (const goal of RACES) for (const rest of PATTERNS) {
      const race = thursday(goal), p = racing(goal, race, rest).prog, n = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].find((k) => isLong(out(p, race, k)))!;
      assert.ok(n > 5, `${goal}, rest ${rest}: ${n}`); last[n] = (last[n] || 0) + 1;
    }
    assert.deepEqual(last, { 6: 4, 11: 88, 12: 24 });
  });
  test('the lifting is the Sunday race\'s that week, day for day: nothing is added where the long run was', () => {
    for (const goal of RACES) for (const rest of PATTERNS) {
      const lift = (p: any): string => J(ISO.map((d) => { const x = p.weeks[WEEKS[goal]! - 1][d]; return [x.title, x.rest, x.tags, x.sections]; }));
      assert.equal(lift(racing(goal, thursday(goal), rest).prog), lift(racing(goal, after(goal, 0), rest).prog), `${goal}, rest ${rest}`);
    }
    const d = out(racing('run_marathon', thursday('run_marathon'), []).prog, thursday('run_marathon'), 4);
    assert.deepEqual([d.title, labels(d)], ['Post-Run Mobility', 'Post-run mobility / Taper']);
  });
  test('typed miles make that week\'s other easy runs longer, never this one', () => {
    const race = thursday('run_marathon'), p = racing('run_marathon', race, [], '', '40').prog;
    assert.equal(runsAt(p, race, [10, 8, 7, 4]), '45m, 45m, 45m, 25m');
  });
  test('hurt that week, the day is swapped at the easy run\'s length, never the long run\'s', () => {
    const race = thursday('run_marathon'), p = racing('run_marathon', race, []).prog;
    const c = JSON.parse(J(p.cfg)); c.injury = { region: 'knee', tier: 'protect' };
    const d = out({ ...(buildProgram(c) as any), startDate: p.startDate }, race, 4);
    assert.equal(d.cardio.subtype, 'Incline Walk');
    assert.match(d.cardio.detail, /25 minutes/);
  });
  test('a race moved to a Thursday with six weeks trained ends the same way', () => {
    const t = racing('run_half', after('run_half', 0), []), comp: any = {}, day = plus(MONDAY, 42), race = plus(thursday('run_half'), 7);
    for (let w = 1; w <= 6; w++) for (const d of ISO) comp[`w${w}_${d}`] = { ts: at(plus(MONDAY, (w - 1) * 7 + ISO.indexOf(d))), status: 'complete' };
    t.store.set('ia_comp_' + t.prog.id, J(comp));
    const p = atInstant(at(day), () => setProgRace(t.store, launch(t.store, day), race, at(day), boom))!.prog;
    assert.deepEqual([p.startDate, raceDays(p), runsAt(p, race, [11, 4, 3, 2, 1, 0])], [MONDAY, [race], '8, 20m, speed, 20m, 2, 13.1']);
    assert.equal('_racePin' in p!.cfg!, false);
  });
  test('a Friday, Saturday or Sunday race keeps its last long run where it was', () => {
    for (const [goal, mi] of [['run_5k', '3.1'], ['run_10k', '6.2'], ['run_half', '6'], ['run_marathon', '10']] as const)
      for (const days of [-2, -1, 0]) assert.equal(runsAt(racing(goal, after(goal, days), []).prog, after(goal, days), [7 + days]), mi, `${goal}, ${days}`);
  });
  test('up to that week a Thursday race is the Sunday race\'s own plan', () => {
    for (const goal of RACES) {
      const a = racing(goal, thursday(goal)).prog, b = racing(goal, after(goal, 0)).prog;
      assert.deepEqual([a.startDate, a.totalWeeks], [b.startDate, b.totalWeeks], goal);
      for (let w = 1; w < WEEKS[goal]! - 1; w++) assert.equal(J(a.weeks[w]), J(b.weeks[w]), `${goal}, week ${w}`);
    }
  });
});

/** A program as it was stored before call 17: the race inside its last week, a week too soon. */
function saved(goal: string, days: number, trainedWeeks: number, day: string): any {
  const race = after(goal, days), t = racing(goal, race), p = stored(t.store);
  delete p.cfg._raceTail; p.cfg._raceDateCappedWeeks = WEEKS[goal]; p.startDate = plus(p.startDate, 7);
  const old: any = buildProgram(JSON.parse(J(p.cfg)));
  p.weeks = JSON.parse(J(old.weeks)); p.totalWeeks = old.totalWeeks; p.taperWeeks = old.taperWeeks;
  t.store.set('ia_programs', J([p]));
  const comp: any = {};
  for (let w = 1; w <= trainedWeeks; w++) for (const d of ISO) if (!p.weeks[w][d].rest) comp[`w${w}_${d}`] = { ts: at(plus(p.startDate, (w - 1) * 7 + ISO.indexOf(d))), status: 'complete' };
  if (trainedWeeks) t.store.set('ia_comp_' + p.id, J(comp));
  return { store: t.store, old: p, race, day };
}
describe('a program already saved with a race early in the week', () => {
  test('as it was saved, the last long run is the day before the race', () => {
    const { old, race } = saved('run_marathon', 1, 0, MONDAY);
    assert.deepEqual([old.totalWeeks, runsAt(old, race, [1, 0])], [18, '10, 26.2']);
  });
  test('nothing trained: its start moves back a week and it is the new plan', () => {
    for (const goal of RACES) for (const days of [1, 2, 3]) {
      const t = saved(goal, days, 0, MONDAY), p = launch(t.store, MONDAY), fresh = racing(goal, t.race).prog, what = `${goal}, ${days}`;
      assert.deepEqual([p.startDate, p.totalWeeks, p.cfg._raceTail, p.cfg._slide], [MONDAY, WEEKS[goal]! + 1, 1, undefined], what);
      assert.equal(J(p.weeks), J(fresh.weeks), what);
      assert.deepEqual([stored(t.store).startDate, stored(t.store).totalWeeks, J(stored(t.store).weeks)], [MONDAY, WEEKS[goal]! + 1, J(fresh.weeks)], what + ', stored');
      const bytes = t.store.get('ia_programs');
      launch(t.store, MONDAY);
      assert.equal(t.store.get('ia_programs'), bytes, what + ': the next launch writes nothing');
    }
  });
  test('the days an earlier start puts in the past are not missed ones', () => {
    const t = saved('run_half', 1, 0, MONDAY), p = launch(t.store, '2026-09-03');   // a Thursday; it was to start on the 7th
    assert.deepEqual([p.startDate, p.blockOpen], [MONDAY, '2026-09-03']);
    assert.deepEqual(['mon', 'tue', 'wed', 'thu'].map((d) => dayBeforeStart(p, 1, d)), [true, true, true, false]);
  });
  test('trained in: the start and every trained day stay, and the last weeks are the new plan\'s', () => {
    for (const [goal, days, k] of [['run_marathon', 1, 3], ['run_half', 1, 3], ['run_half', 2, 6], ['run_10k', 3, 2], ['run_5k', 1, 1]] as const) {
      const t = saved(goal, days, k, ''), day = plus(t.old.startDate, k * 7), p = launch(t.store, day), what = `${goal}, ${days}, ${k} weeks`;
      assert.deepEqual([p.startDate, p.totalWeeks, p.cfg._slide, p.cfg._raceTail], [t.old.startDate, WEEKS[goal], { by: -1 }, 1], what);
      for (let w = 1; w <= k; w++) assert.equal(J(p.weeks[w]), J(t.old.weeks[w]), `${what}: trained week ${w}`);
      assert.deepEqual(raceDays(p), [t.race], what);
      const fresh = racing(goal, t.race).prog, ends = [8, 7, 6, 5, 4, 3, 2, 1, 0].map((n) => n + days - 1);
      assert.equal(runsAt(p, t.race, ends), runsAt(fresh, t.race, ends), what);
      const bytes = t.store.get('ia_programs');
      launch(t.store, day);
      assert.equal(t.store.get('ia_programs'), bytes, what + ': once');
    }
  });
  test('opened the day before the race, trained all the way: a shakeout and not 10 miles', () => {
    const t = saved('run_marathon', 1, 16, ''), p = launch(t.store, plus(t.race, -1));
    assert.equal(runsAt(p, t.race, [1, 0]), '2, 26.2');
  });
  test('a race behind them moves nothing', () => {
    const t = saved('run_half', 1, 5, ''), bytes = t.store.get('ia_programs');
    const p = launch(t.store, plus(t.race, 1));
    assert.deepEqual([t.store.get('ia_programs'), p.totalWeeks, raceDays(p)[0]], [bytes, 14, t.race]);
  });
  test('a race on any other day is not written', () => {
    for (const days of [-3, -2, -1, 0]) {
      const t = racing('run_half', after('run_half', days)), bytes = t.store.get('ia_programs');
      launch(t.store, MONDAY);
      assert.equal(t.store.get('ia_programs'), bytes, String(days));
    }
  });
});

describe('a race moved onto a Monday and off it, a goal switched', () => {
  const move = (t: any, iso: string): any => atInstant(at(MONDAY), () => setProgRace(t.store, launch(t.store, MONDAY), iso, at(MONDAY), boom))!.prog;
  test('there and back it is the first program again', () => {
    const t = racing('run_half', after('run_half', 0)), first = launch(t.store, MONDAY);
    const mon = move(t, after('run_half', 1));
    assert.deepEqual([mon.startDate, mon.totalWeeks, raceDays(mon)], [MONDAY, 15, [after('run_half', 1)]]);
    const back = move(t, after('run_half', 0));
    assert.deepEqual([back.startDate, back.totalWeeks, back.cfg._raceTail, J(back.weeks)], [MONDAY, 14, undefined, J(first.weeks)]);
  });
  test('a half racing on a Monday switched to the 10K, then to a goal with no race', () => {
    const race = after('run_half', 1), t = racing('run_half', race);
    const swap = (to: string): any => atInstant(at(MONDAY), () => commitGoalChange(t.store, { progId: t.prog.id, sport: 'run', sel: to, inputs: {} }, t.prog.id, at(MONDAY), boom))!.prog;
    const ten = swap('run_10k');
    assert.deepEqual([ten.totalWeeks, raceDays(ten), runsAt(ten, race, [8, 1, 0])], [9, [race], '6.2, 1, 6.2']);
    const base = swap('run_base');
    assert.deepEqual([base.cfg._raceTail, base.totalWeeks, raceDays(base)], [undefined, 9, []]);
  });
  test('a config builds the same program twice, and keeps no pin', () => {
    const p = racing('run_marathon', after('run_marathon', 1)).prog, cfg = JSON.parse(J(p.cfg)), a: any = buildProgram(cfg), b: any = buildProgram(cfg);
    assert.equal(J(a.weeks), J(b.weeks));
    assert.equal('_racePin' in cfg, false);
  });
});
