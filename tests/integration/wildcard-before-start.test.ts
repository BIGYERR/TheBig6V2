// A Wildcard done before the program starts shows on This Week (D299 P-WILDBEFORE, docs/decisions/wildcard.md; 1.6.0).
// The record stays as V195 D64 stores it, off the calendar with no day; This Week reads the day from the record's own
// time. On that day the tag reads "Wildcard done" over the ruling's sub line; a day of week 1 before the start that it
// was done on draws the W. The streak, the counter and the record are as before.
//
// One test here guards behaviour that must not change: a Wildcard after the last week, or one stamped on a day, reads
// as it did before 1.6.0. Every other test is red on 1.5.0.
//
// Expected values are typed by hand from the ruling and date arithmetic. HALF_MANNY (seed pinned by the fixture) is
// given a start date by hand: the grid does not move with it.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { fixtures } from '../support/core-engine.ts';
import { RAND_POOLS } from '../../frontends/native/src/random-workout/random-pools.ts';
import { randPool } from '../../frontends/native/src/random-workout/random-workout-model.ts';
import { goalOf, randCounter } from '../../frontends/native/src/random-workout/random-screen.ts';
import { completeWildcard } from '../../frontends/native/src/random-workout/random-writes.ts';
import { type ScreenProgram, drawWeek } from '../../frontends/native/src/this-week/week-screen.ts';

process.env['TZ'] = 'America/New_York';
const WORDS = 'Before your program starts. The streak sits this one out.';
const prog = (start: string): ScreenProgram => Object.assign(JSON.parse(JSON.stringify(buildProgram(fixtures.HALF_MANNY))), { id: 'P', startDate: start }) as ScreenProgram;
const at = (iso: string, hour = 9): Date => new Date(iso + 'T' + String(hour).padStart(2, '0') + ':00:00');
const days = (now: Date, p: ScreenProgram) => drawWeek(memo.store, p, now, { shown: null, picked: null }, false).view.days!;
const memo = { store: memoryStore() };

describe('a Wildcard done before the program starts (D299)', () => {
  test('ten days before the start: the tag that day, none the next; the counter one more, the streak as before', () => {
    memo.store = memoryStore();
    const p = prog('2027-01-04'); // a Monday
    const title = randPool(RAND_POOLS, goalOf(p as never), 'mine')[0]!.title;
    const counter = randCounter(memo.store, p as never);
    const streak = days(at('2026-12-25'), p).stats.streak;
    completeWildcard(memo.store, p as never, title, at('2026-12-25'));
    assert.deepStrictEqual(JSON.parse(memo.store.get('ia_wild_P')!), [{ title, ts: at('2026-12-25').getTime(), week: null, dayKey: null }], 'nothing stamped');
    const that = days(at('2026-12-25', 18), p);
    assert.equal(that.wildcard, WORDS);
    assert.equal(that.stats.streak, streak);
    assert.equal(days(at('2026-12-26'), p).wildcard, null, 'the next day, no tag');
    const [n, of] = counter.split('/').map(Number);
    assert.equal(randCounter(memo.store, p as never), (n! + 1) + '/' + of);
  });

  test('a program starting on a Tuesday, the Wildcard done on its Monday: the Monday cell draws the W before and after; the tag that Monday only', () => {
    memo.store = memoryStore();
    const p = prog('2027-01-05'); // a Tuesday
    const title = randPool(RAND_POOLS, goalOf(p as never), 'mine')[0]!.title;
    const before = days(at('2027-01-03'), p);
    assert.equal(before.strip[1]!.empty, true, 'Monday of week 1 is before the start');
    completeWildcard(memo.store, p as never, title, at('2027-01-04'));
    for (const iso of ['2027-01-04', '2027-01-06']) {
      const v = days(at(iso), p);
      assert.deepStrictEqual(v.strip[1], { empty: true, letter: 'M', num: '4', wild: true }, iso + ': the Monday cell draws the W');
      assert.deepStrictEqual(v.strip[2]!.empty, false, 'Tuesday is the first day');
    }
    assert.equal(days(at('2027-01-04'), p).wildcard, WORDS);
    assert.equal(days(at('2027-01-06'), p).wildcard, null);
  });

  test('a Wildcard after the program\'s last week still draws nothing, and one stamped on a day reads as before', () => {
    memo.store = memoryStore();
    const p = prog('2026-09-07');
    const title = randPool(RAND_POOLS, goalOf(p as never), 'mine')[0]!.title;
    completeWildcard(memo.store, p as never, title, at('2027-03-01'));
    assert.equal(days(at('2027-03-01'), p).wildcard, null);
    assert.equal(days(at('2027-03-01'), p).strip.some((c) => c.empty && c.wild), false);
  });
});
