// A day's own edits at the launch (D304 P-EDITSKEEP and D305 P-ADDEDLIKEANY, docs/decisions/session-edits.md; 1.6.0).
// A day keeps its skips and its added moves until that day itself is restored from its snapshot; a move the athlete
// added swaps and skips like any other, and both hold at the next launch; Put it back undoes either.
//
// One test here guards behaviour that must not change: Put it back undoes a skip or a swap of an added move, as it
// did before 1.6.0 (D305's Expected). Every other test is red on 1.5.0.
//
// Every expected value is typed by hand from the rulings' Expected lines. HALF_MANNY on a test phone: the wizard's own
// build on 2026-08-29 (New York), each launch the app's own (support/test-phone.ts). Week 1's last training day is
// Saturday; its first training day is week 1 Monday.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { readDayEdits } from '@ia/core/engine/state-day-edits.ts';
import { readSwaps } from '@ia/core/engine/state-swaps.ts';
import { PROGRAMS } from '../support/programs.ts';
import { ORDER, TestPhone } from '../support/test-phone.ts';
import { addMove } from '../../frontends/native/src/day-detail/sheet-writes.ts';
import { dayCards, movesOf } from '../../frontends/native/src/deck/deck-screen.ts';
import { swapSheetOn } from '../../frontends/native/src/deck/deck-swaps.ts';
import { act, swapMove, undoSwap } from '../../frontends/native/src/deck/deck-writes.ts';

const HM = Object.values(PROGRAMS)[0];
const J = JSON.stringify;
const lastTraining = (P: TestPhone): string => [...ORDER].reverse().find((k) => { const d = P.day(1, k); return d && !d.rest && (d.sections || []).some((s: any) => (s.items || []).length); })!;
/** The named move on a day, wherever it stands, or null. */
const moveOn = (day: any, name: string): any => { for (const s of day.sections || []) for (const it of s.items || []) if (it.name === name) return it; return null; };
const added = (day: any): any[] => ((day.sections || []).find((s: any) => s._added) || { items: [] }).items;

describe('a day keeps its skips and adds until that day is restored from its snapshot (D304)', () => {
  /** Monday trained and done, then the edit on Saturday in the morning, and a launch the same evening. */
  const edited = (kind: 'skip' | 'add') => {
    const P = new TestPhone(HM);
    P.launch(P.at(1, 'mon', 7));
    const mon = P.at(1, 'mon', 18);
    P.logFirstLift(1, 'mon', mon);
    P.finish(1, 'mon', mon);
    const last = lastTraining(P), ms = P.at(1, last, 7);
    assert.equal(last, 'sat');
    P.launch(ms);
    const s = P.session(1, last);
    let name: string;
    if (kind === 'skip') { name = movesOf(dayCards(P.store, P.prog, 1, last, ms)).filter((x) => x.skip).pop()!.name; act(s, { kind: 'exercise', name }, true); }
    else { name = 'Barbell Romanian deadlift'; addMove(s, name, ms); }
    P.launch(P.at(1, last, 20));
    return { P, last, name };
  };

  test('Monday trained and done, a move skipped on Saturday, a launch the same evening: still skipped, and still in ia_edits_', () => {
    const { P, last, name } = edited('skip');
    assert.equal(moveOn(P.day(1, last), name)._skipped, true, name + ' on the day');
    assert.deepStrictEqual(readDayEdits(P.store, P.id)['w1_' + last]!.skip, [name]);
  });

  test('Monday trained and done, a move added on Saturday, a launch the same evening: still on the day, and in ia_edits_', () => {
    const { P, last, name } = edited('add');
    assert.deepStrictEqual(added(P.day(1, last)).map((it: any) => it.name), [name]);
    assert.deepStrictEqual(readDayEdits(P.store, P.id)['w1_' + last]!.add!.map((a) => a.name), [name]);
  });

  test('once Saturday is trained and the app launched again, the day reads its snapshot and ia_edits_ no longer holds it', () => {
    for (const kind of ['skip', 'add'] as const) {
      const { P, last, name } = edited(kind);
      P.finish(1, last, P.at(1, last, 21));   // D357: week 1's 6K Saturday is a tier B day, dips and rows alone, with no load to log
      P.launch(P.at(1, last, 22));
      assert.equal(readDayEdits(P.store, P.id)['w1_' + last], undefined, kind + ': the store gave it up');
      const it = moveOn(P.day(1, last), name);
      assert.ok(it && (kind === 'add' ? it._addedByUser === true : it._skipped === true), kind + ': the snapshot holds it, ' + J(it));
    }
  });
});

describe('a move the athlete added swaps and skips like any other, and both hold (D305)', () => {
  /** Deadlift added on HALF_MANNY's first training day, in the morning. */
  const withAdd = () => {
    const P = new TestPhone(HM);
    const ft = P.firstTraining(), ms = P.at(ft.week, ft.key, 7);
    assert.deepStrictEqual(ft, { week: 1, key: 'mon' });
    P.launch(ms);
    const s = P.session(ft.week, ft.key);
    addMove(s, 'Deadlift', ms);
    const next = () => P.launch(ms + 86400000);
    return { P, ft, ms, s, next };
  };

  test('added and skipped, then a launch the next morning: the move is on the day, skipped', () => {
    const { P, ft, s, next } = withAdd();
    act(s, { kind: 'exercise', name: 'Deadlift' }, true);
    next();
    const it = moveOn(P.day(ft.week, ft.key), 'Deadlift');
    assert.ok(it && it._addedByUser === true && it._skipped === true, J(it));
  });

  test('added and swapped to the sheet\'s first offer: the offer stands in its place the next morning', () => {
    const { P, ft, ms, s, next } = withAdd();
    const day = P.day(ft.week, ft.key), si = day.sections.findIndex((x: any) => x._added);
    const sheet = swapSheetOn(P.prog, day, si, 0)!;
    const to = J(sheet.view).match(/"name":"([^"]+)"/)![1]!;
    assert.equal(to, 'Sumo deadlift', 'the sheet\'s first offer, as the measure read it');
    swapMove(s, sheet.ctx, to, ms);
    next();
    assert.deepStrictEqual(added(P.day(ft.week, ft.key)).map((it: any) => it.name), ['Sumo deadlift']);
    assert.equal(moveOn(P.day(ft.week, ft.key), 'Deadlift'), null, 'Deadlift is not back');
  });

  test('Put it back after either: the added move as added', () => {
    {
      const { P, ft, s, next } = withAdd();
      act(s, { kind: 'exercise', name: 'Deadlift' }, true);
      act(P.session(ft.week, ft.key), { kind: 'exercise', name: 'Deadlift' }, false);
      next();
      const it = moveOn(P.day(ft.week, ft.key), 'Deadlift');
      assert.ok(it && it._addedByUser === true && !it._skipped, 'skip put back: ' + J(it));
    }
    {
      const { P, ft, ms, s, next } = withAdd();
      const day = P.day(ft.week, ft.key), si = day.sections.findIndex((x: any) => x._added);
      const sheet = swapSheetOn(P.prog, day, si, 0)!;
      swapMove(s, sheet.ctx, 'Sumo deadlift', ms);
      undoSwap(P.session(ft.week, ft.key), 'Deadlift');
      assert.deepStrictEqual(readSwaps(P.store, P.id)['w1_mon'] || [], [], 'the swap record is gone');
      next();
      assert.deepStrictEqual(added(P.day(ft.week, ft.key)).map((it: any) => [it.name, !!it._addedByUser]), [['Deadlift', true]], 'swap put back');
    }
  });
});
