// One Wildcard can be taken back (D300 P-WILDUNDO, docs/decisions/wildcard.md; 1.6.0). The done block carries an Undo,
// two taps as the reset has; the second takes that one title's entry out of `ia_wild_<id>` through core's writer.
// After it the streak, the counter, the W and the tag read as before Complete, and the record is its text before.
//
// Expected values are typed by hand from the ruling. HALF_MANNY (seed pinned by the fixture), started on a Monday.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { setDayStatus } from '@ia/core/engine/state-day-status.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { REPO, fixtures } from '../support/core-engine.ts';
import { RAND_POOLS } from '../../frontends/native/src/random-workout/random-pools.ts';
import { RAND_WORDS, goalOf, headAgain, randCounter } from '../../frontends/native/src/random-workout/random-screen.ts';
import { randPool } from '../../frontends/native/src/random-workout/random-workout-model.ts';
import { completeWildcard, undoWildcard } from '../../frontends/native/src/random-workout/random-writes.ts';
import { type ScreenProgram, drawWeek } from '../../frontends/native/src/this-week/week-screen.ts';

process.env['TZ'] = 'America/New_York';
const prog = (): ScreenProgram => Object.assign(JSON.parse(JSON.stringify(buildProgram(fixtures.HALF_MANNY))), { id: 'P', startDate: '2026-09-07' }) as ScreenProgram;
const at = (iso: string, hour = 9): Date => new Date(iso + 'T' + String(hour).padStart(2, '0') + ':00:00');

describe('the done block\'s Undo (D300)', () => {
  test('Complete on a training day skipped first, then Undo: the streak, the counter, the W, the tag and the record as before Complete', () => {
    const s = memoryStore(), p = prog();
    const pool = randPool(RAND_POOLS, goalOf(p as never), 'mine');
    const [first, second] = [pool[0]!, pool[1]!];
    completeWildcard(s, p as never, second.title, at('2026-09-07')); // an earlier Wildcard, on week 1 Monday: it stays
    const tue = at('2026-09-08', 18);
    setDayStatus(s, 'P', 1, 'tue', p.weeks[1]!['tue']!.title as string, 'skipped', tue.getTime());
    // Read the next morning: the streak counts the days before today.
    const view = () => drawWeek(s, p, at('2026-09-09'), { shown: 1, picked: 2 }, false).view.days!;
    const before = { record: s.get('ia_wild_P'), counter: randCounter(s, p as never), streak: view().stats.streak, mark: view().strip[2]!, tag: view().wildcard };
    completeWildcard(s, p as never, first.title, tue);
    assert.equal(before.streak, 0, 'Tuesday skipped ends the run');
    assert.equal(view().stats.streak, 2, 'the Wildcard rescues the skip, and Monday\'s counts again');
    assert.equal((view().strip[2] as { mark: string }).mark, 'wild');
    assert.notEqual(view().wildcard, null);

    assert.equal(undoWildcard(s, p as never, first.title), 'Wildcard taken back ✓');
    assert.equal(s.get('ia_wild_P'), before.record, 'the record is its text before Complete');
    assert.equal(randCounter(s, p as never), before.counter);
    assert.equal(view().stats.streak, before.streak);
    assert.deepStrictEqual(view().strip[2], before.mark);
    assert.equal(view().wildcard, before.tag);
    const head = headAgain(s, p as never, { w: first, sections: [], swaps: [] } as never);
    assert.equal(head.done, false, 'the badge reads Wildcard and Complete is offered again');
  });

  test('the Undo asks again as the reset does: "Tap again" for 3 s, and its words are the sheet\'s', () => {
    assert.equal(RAND_WORDS.undo, 'Undo');
    assert.equal(RAND_WORDS.again, 'Tap again');
    const src = readFileSync(join(REPO, 'frontends/native/src/random-workout/RandomWorkout.tsx'), 'utf8');
    const block = src.slice(src.indexOf('const tapUndo'), src.indexOf('// ── Set logging'));
    assert.ok(block.includes('setTimeout(') && block.includes('RESET_ASK_MS'), 'the first tap asks for the reset\'s 3 s');
    assert.ok(block.indexOf('undoWildcard(') > block.indexOf('if (!undoAsk)'), 'only the second tap writes');
    assert.ok(!/fire|pop/i.test(block), 'no pop-up');
  });
});
