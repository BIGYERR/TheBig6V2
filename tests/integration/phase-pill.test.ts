// This Week's phase pill: one word a week, Base, Build, Peak, Deload, Taper, then Race Week or Test Week (D374
// P-PHASEWORDS, docs/decisions/this-week.md, which amends D355). Every pill is typed by hand from the ruling's tables,
// the length split's arithmetic beside it. The programs are the ten seeded ones on a test phone (support/test-phone.ts)
// and the wizard's own race programs (support/race-opening.ts), drawn by the screen.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { PROGRAMS, cfg } from '../support/programs.ts';
import { ISO, J, MONDAY, WEEKS, at, atInstant, boom, launch, open, plus } from '../support/race-opening.ts';
import { TestPhone } from '../support/test-phone.ts';
import { drawWeek } from '../../frontends/native/src/this-week/week-screen.ts';
import { setProgRace } from '../../frontends/native/src/week-dates/week-dates.ts';

const byName = (start: string) => Object.entries(PROGRAMS).find(([n]) => n.startsWith(start))![1];
const words = (html: string): string => html.replace(/<[^>]*>/g, '').trim();
/** Every week's pill on a program, its words as the athlete reads them (the flag's icon left out). */
const drawn = (store: any, g: any, ms: number): string[] =>
  Array.from({ length: g.totalWeeks }, (_, i) => words(drawWeek(store, g, new Date(ms), { shown: i + 1, picked: 1 }, false).view.pill.html));
const pills = (c: unknown): string[] => { const P = new TestPhone(c), ms = P.at(1, 'mon', 7); return drawn(P.store, P.launch(ms), ms); };
const seeded = (goals: any, over: any = {}): any => ({ ...cfg({ goals, focus: 'balanced', experience: 'intermediate', equipment: 'commercial', rest: ['sun', 'wed'], seed: 24865 }), startDate: '2026-09-21', ...over });
const BA = 'Base', BU = 'Build', PK = 'Peak', D = '↓ Deload', T = 'Taper', RACE = 'Race Week', TEST = 'Test Week';

describe('the phase pill, one word a week (D374)', () => {
  test('HALF_MANNY: week 10 is the one Deload, week 11 the Peak, and every week after it tapers', () => {
    // 14 weeks: (w − 1)/14 is under 0.30 to week 5 (4/14 = 0.29) and under 0.60 to week 9 (8/14 = 0.57). The lifting
    // deloads of weeks 4 and 8 read the runs' phase (Mario, 2026-12-20).
    assert.deepStrictEqual(pills(byName('half-manny')), [BA, BA, BA, BA, BA, BU, BU, BU, BU, D, PK, T, T, RACE]);
  });

  test('the marathon: the plan\'s three lighter weeks read Deload, its longest run is week 14', () => {
    // 18 weeks: under 0.30 to week 6 (5/18 = 0.28), under 0.60 to week 11 (10/18 = 0.56).
    assert.deepStrictEqual(pills(byName('marathon')), [BA, BA, BA, D, BA, BA, D, BU, BU, BU, BU, PK, D, PK, T, T, T, RACE]);
  });

  test('the 5K and the 10K: week 6 is the Peak', () => {
    // 8 weeks in thirds of 2.67: Base to week 3, Build to week 6, whose longest run makes it the Peak.
    for (const name of ['5k race', '10k race']) assert.deepStrictEqual(pills(byName(name)), [BA, BA, BA, BU, BU, PK, T, RACE], name);
  });

  test('with no race date a 10K ends on a Test Week, and a half stops at its longest run with no Taper', () => {
    const run = (id: string) => seeded({ run: { id, label: id, mileBestMins: '8', mileBestSecs: '00' } });
    assert.deepStrictEqual(pills(run('run_10k')), [BA, BA, BA, BU, BU, PK, T, TEST]);
    // 11 weeks: under 0.30 to week 4 (3/11 = 0.27), under 0.60 to week 7 (6/11 = 0.55).
    assert.deepStrictEqual(pills(run('run_half')), [BA, BA, BA, BA, BU, BU, BU, PK, PK, D, PK]);
  });

  test('a test goal reads the same words: the 1.5 mile test\'s lifting deloads and its Test Week', () => {
    for (const name of ['1.5 mile test goal, minimal', '1.5 mile test goal, commercial']) {
      assert.deepStrictEqual(pills(byName(name)), [BA, BA, BA, D, BU, BU, BU, D, PK, PK, TEST], name);
    }
  });

  test('swim 500: the fourth and eighth weeks, where the hard swims drop, read Deload, and a plan with no event never tapers', () => {
    // 12 weeks: under 0.30 to week 4 (3/12), under 0.60 to week 8 (7/12 = 0.58).
    assert.deepStrictEqual(pills(byName('swim 500')), [BA, BA, BA, D, BU, BU, BU, D, PK, PK, PK, PK]);
  });

  test('a 50 mile ride on a date: Deload where the ride steps back, Peak up to the taper, then Race Week', () => {
    // Monday 21 September to a Sunday 12 weeks on. The engine tapers the last two.
    const ride = seeded({ bike: { id: 'bike_50', label: 'bike_50' } }, { eventTargeted: true, primaryPath: 'event', raceDate: plus('2026-09-21', 83) });
    assert.deepStrictEqual(pills(ride), [BA, BA, BA, D, BU, BU, BU, D, PK, PK, T, RACE]);
  });

  test('a bike cutback on a half does not name the week: the race\'s runs do', () => {
    const both = seeded({ run: { id: 'run_half', label: 'run_half', mileBestMins: '8', mileBestSecs: '00' }, bike: { id: 'bike_century', label: 'bike_century' } }, { eventTargeted: true, primaryPath: 'event', raceDate: plus('2026-09-21', 97) });
    assert.deepStrictEqual(pills(both), [BA, BA, BA, BA, BA, BU, BU, BU, BU, D, PK, T, T, RACE]);
  });

  test('lifting only: Base, Build and Peak in thirds of six weeks', () => {
    assert.deepStrictEqual(pills(seeded({}, { cardioTypes: [], primaryPath: 'lifting', liftingFocus: 'strength' })), [BA, BA, BU, BU, PK, PK]);
  });

  test('a late starter whose long run still climbs past the plan\'s peak: the Peak lasts until it stops', () => {
    // A half joined at week 8 off no running: 1, 2, 3, 4 and 5 miles in weeks 8 to 12. Week 11 is the plan's peak, week 12
    // a new longest, and the engine tapers weeks 13 and 14. Week 10 is 3 miles after 2, no lighter week: 9/14 = 0.64.
    const { store, prog, now } = open('run_half', 8, '0');
    assert.deepStrictEqual(drawn(store, prog, now), [BA, BA, BA, BA, BA, BU, BU, BU, BU, PK, PK, PK, T, RACE]);
  });

  test('a race moved mid plan reads the plan\'s own weeks, and the order still never goes backwards', () => {
    const moved = (days: number): string[] => {
      const { store, prog } = open('run_half', 1, ''), comp: any = {}, day = plus(MONDAY, 42), now = at(day);
      for (let w = 1; w <= 6; w++) for (const d of ISO) if (!prog.weeks[w][d].rest) comp[`w${w}_${d}`] = { ts: at(plus(MONDAY, (w - 1) * 7 + ISO.indexOf(d))), status: 'complete' };
      store.set('ia_comp_' + prog.id, J(comp));
      const p = (atInstant(now, () => setProgRace(store, launch(store, day), plus(prog.cfg.raceDate, days), now, boom)) as any).prog;
      return drawn(store, p, now);
    };
    // Eight weeks later: the plan opens in week 9, so its week 1 to 5 of Base are weeks 9 to 13.
    assert.deepStrictEqual(moved(56), [...Array(13).fill(BA), BU, BU, BU, BU, D, PK, T, T, RACE]);
    // Two weeks sooner: program week 1 is the plan's week 3.
    assert.deepStrictEqual(moved(-14), [BA, BA, BA, BU, BU, BU, BU, D, PK, T, T, RACE]);
  });

  test('on every week a runner can join a race plan, the words only move forward, and only Deload comes between', () => {
    const RANK: Record<string, number> = { [BA]: 0, [BU]: 1, [PK]: 2, [T]: 3, [RACE]: 4 };
    for (const goal of Object.keys(WEEKS)) for (let w = 1; w < WEEKS[goal]!; w++) for (const longest of ['', '3']) {
      const { store, prog, now } = open(goal, w, longest), p = drawn(store, prog, now), order = p.filter((x) => x !== D).map((x) => RANK[x]!);
      const what = `${goal} from week ${w}, ${longest || 'nothing'} typed: ${p.join(', ')}`;
      assert.ok(order.every((r, i) => r >= 0 && (!i || r >= order[i - 1]!)), what);
      assert.ok(p.includes(PK) && p.lastIndexOf(D) < p.indexOf(T), what);
    }
  });
});
