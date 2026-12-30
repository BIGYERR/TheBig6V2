// A Wildcard is its own workout (D356 P-WILDALONE, docs/decisions/wildcard.md). Its cards read the Wildcard tracker
// alone: the check, the sets and the last load are the ones logged on that Wildcard, never a program day's and never
// another program's. A card reads logged for the rest of the day it was logged on. And one done on a rest day inside
// the program adds one to the streak, as one on a training day does.
//
// Every expected value is typed by hand from the ruling. The programs are the ten seeded ones on a test phone
// (support/test-phone.ts); the move a Wildcard is given is the program's own first lift, so the two logs share a name.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { writeWildcardDone } from '@ia/core/engine/state-programs.ts';
import { dayCards, movesOf } from '../../frontends/native/src/deck/deck-screen.ts';
import { typeRep } from '../../frontends/native/src/deck/set-fields.ts';
import { type WildDraw, newRandState, openRandom, wildFields, wildMoves, wildSections } from '../../frontends/native/src/random-workout/random-screen.ts';
import { completeWildcard, fireWildcardPopup, logWildMove, undoWildcard } from '../../frontends/native/src/random-workout/random-writes.ts';
import { computeStreak } from '../../frontends/native/src/this-week/week-readers.ts';
import { drawWeek, midnight } from '../../frontends/native/src/this-week/week-screen.ts';
import { PROGRAMS } from '../support/programs.ts';
import { ORDER, TestPhone } from '../support/test-phone.ts';

const HALF = Object.values(PROGRAMS)[0];
const draw = (title: string, name: string, detail = '3×5 — RPE 8'): WildDraw => {
  const sections = [{ label: 'Main', items: [{ name, detail }] }];
  return { w: { title, sections } as never, sections: JSON.parse(JSON.stringify(sections)), swaps: [] };
};
const card = (P: TestPhone, w: WildDraw, ms: number) => wildMoves(wildSections(P.store, P.prog, w, ms))[0]!;
const loads = (x: ReturnType<typeof card>): string[] => x.log!.sets!.rows.map((r) => r.weight!.value);
/** Log on the Wildcard's one card, three sets of 5 at a load. */
const log = (P: TestPhone, w: WildDraw, load: string, ms: number): void => {
  const x = card(P, w, ms), F = wildFields(wildSections(P.store, P.prog, w, ms));
  let f = F[x.exKey]!;
  f.reps.forEach((_, i) => { f = typeRep(f, i, '5'); });
  f = { ...f, loads: f.loads.map((c) => ({ ...c, value: load })) };
  logWildMove(P.store, P.prog, w.w.title, { ...F, [x.exKey]: f }, x, new Date(ms));
};

describe('a Wildcard\'s cards read its own log alone (D356)', () => {
  for (const [name, cfg] of Object.entries(PROGRAMS)) {
    test(name + ': a lift logged on a program day is not logged on a Wildcard, and shows it no load', () => {
      const P = new TestPhone(cfg);
      P.launch(P.at(1, 'mon'));
      const { week, key } = P.firstTraining(), ms = P.at(week, key, 18);
      P.launch(ms);
      const lift = P.logFirstLift(week, key, ms);
      const own = () => movesOf(dayCards(P.store, P.prog, week, key, ms)).find((m) => m.name === lift)!;
      assert.equal(own().logged, true, 'the program\'s card holds its log');
      const x = card(P, draw('A', lift), ms);
      assert.deepStrictEqual([x.logged, x.log!.load!.value, x.log!.load!.reuse, x.log!.load!.fill, x.log!.load!.warn], [false, '', null, null, null]);
      assert.ok(loads(x).every((v) => v === ''), 'no set carries a load');
      // And a Wildcard's log leaves the program's card as it was.
      const before = JSON.stringify(own());
      log(P, draw('A', lift), '60', ms);
      assert.equal(JSON.stringify(own()), before);
    });
  }

  test('logged on a Wildcard: it reads logged on the next sheet opened that day, and the day after it holds the load to reuse', () => {
    const P = new TestPhone(HALF), ms = P.at(2, 'tue', 9);
    P.launch(ms);
    log(P, draw('A', 'Back squat'), '185', ms);
    const later = card(P, draw('A', 'Back squat'), P.at(2, 'tue', 23));
    assert.deepStrictEqual([later.logged, later.log!.load!.value, loads(later)], [true, '185', ['185', '185', '185']]);
    const next = card(P, draw('A', 'Back squat'), P.at(2, 'wed', 1));
    assert.deepStrictEqual([next.logged, next.log!.load!.value, loads(next), next.log!.load!.reuse!.value], [false, '', ['', '', ''], 185]);
    assert.deepStrictEqual([card(P, draw('B', 'Back squat'), ms).logged, card(P, draw('B', 'Back squat'), ms).log!.load!.reuse], [false, null], 'another Wildcard reads none of it');
  });

  test('a fresh draw of a Wildcard logged that day opens on its log', () => {
    const P = new TestPhone(HALF), ms = P.at(2, 'tue');
    P.launch(ms);
    const first = openRandom(newRandState(), P.store, P.prog, () => 0.1, ms), x = wildMoves(first.sections).find((m) => m.log && !m.logged)!;
    logWildMove(P.store, P.prog, first.head.title, wildFields(first.sections), x, new Date(ms));
    const again = openRandom(newRandState(), P.store, P.prog, () => 0.1, P.at(2, 'tue', 23));
    assert.equal(again.head.title, first.head.title);
    assert.equal(wildMoves(again.sections).find((m) => m.exKey === x.exKey)!.logged, true);
  });

  test('reps logged with no load: the card reads logged with those reps, and offers no load, that day or the next', () => {
    const P = new TestPhone(HALF), ms = P.at(2, 'tue'), w = draw('A', 'Push-ups', '3×15');
    P.launch(ms);
    const x = card(P, w, ms), F = wildFields(wildSections(P.store, P.prog, w, ms));
    logWildMove(P.store, P.prog, 'A', { ...F, [x.exKey]: typeRep(F[x.exKey]!, 0, '12') }, x, new Date(ms));
    const y = card(P, w, ms);
    assert.deepStrictEqual([y.logged, y.log!.sets!.rows.map((r) => String(r.value)), y.log!.load?.reuse ?? null], [true, ['12', '15', '15'], null]);
    const next = card(P, w, P.at(2, 'wed'));
    assert.deepStrictEqual([next.logged, next.log!.load?.reuse ?? null], [false, null]);
  });

  test('a load older than three weeks is marked old, and no card asks if it still holds', () => {
    const P = new TestPhone(HALF), ms = P.at(1, 'tue');
    P.launch(ms);
    log(P, draw('A', 'Back squat'), '185', ms);
    const old = card(P, draw('A', 'Back squat'), P.at(6, 'tue')).log!.load!;
    assert.deepStrictEqual([old.reuse!.stale, old.warn], [true, null]);
  });

  test('in kilograms the loads read back as typed, a quarter kilogram among them', () => {
    const P = new TestPhone({ ...(HALF as object), unit: 'kg' }), ms = P.at(2, 'tue');
    P.launch(ms);
    log(P, draw('A', 'Back squat'), '82.25', ms);
    const x = card(P, draw('A', 'Back squat'), ms);
    assert.deepStrictEqual([x.log!.load!.unit, x.log!.load!.value, loads(x)], ['kg', '82.25', ['82.25', '82.25', '82.25']]);
  });
});

describe('a Wildcard on a rest day adds to the streak (D356)', () => {
  /** The program with every training day of weeks 1 and 2 marked done, and week 2's first rest day after one. */
  const phone = () => {
    const P = new TestPhone(HALF);
    P.launch(P.at(1, 'mon'));
    const rest = ORDER.find((d, i) => i > 0 && P.day(2, d).rest)!;
    for (const w of [1, 2]) for (const d of ORDER) if (!P.day(w, d).rest && P.at(w, d) < P.at(2, rest)) P.finish(w, d, P.at(w, d, 19));
    const now = new Date(P.at(2, rest, 18)), streak = (at = now) => computeStreak(P.store, P.prog, P.id, midnight(at));
    return { P, rest, now, streak };
  };

  test('it adds one, says so on the pop-up and on This Week, and Undo takes it back', () => {
    const { P, now, streak } = phone(), was = streak();
    assert.ok(was > 0, String(was));
    const r = completeWildcard(P.store, P.prog, 'A', now);
    assert.deepStrictEqual([r.counts, streak()], [true, was + 1]);
    assert.equal(fireWildcardPopup(P.store, P.prog, r.counts, now).opts.sub, `Streak: ${was + 1}.`);
    const v = drawWeek(P.store, P.prog, now, { shown: null, picked: null }, false).view.days!;
    assert.deepStrictEqual([v.wildcard, v.stats.streak], ['Rest day. It adds to your streak.', was + 1]);
    undoWildcard(P.store, P.prog, 'A');
    assert.equal(streak(), was);
  });

  test('two on one rest day add one, and a rest day with none neither adds nor breaks', () => {
    const { P, now, streak } = phone(), was = streak();
    completeWildcard(P.store, P.prog, 'A', now);
    completeWildcard(P.store, P.prog, 'B', now);
    assert.equal(streak(), was + 1);
    writeWildcardDone(P.store, P.id, []);
    assert.equal(streak(), was);
  });

  test('a status left on a rest day neither adds nor breaks: a Wildcard alone counts there', () => {
    const { P, rest, streak } = phone(), was = streak();
    for (const status of ['skipped', 'complete']) {
      const comp = JSON.parse(P.store.get('ia_comp_' + P.id)!);
      comp[`w2_${rest}`] = { title: 'Rest', ts: 1, status };
      P.store.set('ia_comp_' + P.id, JSON.stringify(comp));
      assert.equal(streak(), was, status);
    }
  });

  test('a day skipped before it still ends the streak: the Wildcard is the one day in it', () => {
    const { P, rest, now, streak } = phone();
    const before = ORDER.slice(0, ORDER.indexOf(rest)).filter((d) => !P.day(2, d).rest).pop()!;
    const comp = JSON.parse(P.store.get('ia_comp_' + P.id)!);
    comp[`w2_${before}`] = { ...comp[`w2_${before}`], status: 'skipped' };
    P.store.set('ia_comp_' + P.id, JSON.stringify(comp));
    assert.equal(streak(), 0);
    completeWildcard(P.store, P.prog, 'A', now);
    assert.equal(streak(), 1);
  });

  test('before the program starts and after it ends, one still adds nothing', () => {
    const P = new TestPhone(HALF);
    P.launch(P.at(1, 'mon'));
    for (const at of [new Date(P.at(1, 'mon') - 3 * 86400000), new Date(P.at(P.prog.totalWeeks + 2, 'mon'))]) {
      const was = computeStreak(P.store, P.prog, P.id, midnight(at)), r = completeWildcard(P.store, P.prog, 'on ' + at.toDateString(), at);
      assert.deepStrictEqual([r.counts, computeStreak(P.store, P.prog, P.id, midnight(at))], [false, was]);
      assert.equal(fireWildcardPopup(P.store, P.prog, r.counts, at).opts.sub, 'Streak holds.');
    }
  });
});
