// The lift done on its own (D302 P-LIFTDONE and its Amendment 1, docs/decisions/this-week.md; 1.6.0). On a day with a
// run and a lift, the deck's finish while the run is neither logged nor skipped marks the lift done and leaves the day
// open; the run logged or skipped closes it. The mark is `ia_partdone_<program>`, keyed like ia_comp_. Reopen on that
// lift takes the mark off in one tap; the session sheet's Done, Skip and undo and the reminder take it with the day.
//
// One test here guards behaviour that must not change: on a closed day Reopen opens the session sheet, as it did
// before 1.6.0 (D278 item 4). Every other test is red on 1.5.0.
//
// Every expected value is typed by hand from the ruling. HALF_MANNY (seed pinned by the fixture): week 1 Monday is
// Posterior Chain with a Fartlek run, Thursday is lift work alone.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { StateStore } from '@ia/core/engine/state-store.ts';
import { fixtures } from '../support/core-engine.ts';
import { cardRoute } from '../../frontends/native/src/day-detail/cardio-sheet-model.ts';
import { type LogForm, persistLog, tapStatus } from '../../frontends/native/src/day-detail/sheet-writes.ts';
import { markDay } from '../../frontends/native/src/deck/deck-writes.ts';
import { resolveReminder } from '../../frontends/native/src/pop-up/pop-ups.ts';
import { type ScreenProgram, drawWeek, reopenLiftPart, skipPart } from '../../frontends/native/src/this-week/week-screen.ts';

const NOW = 1797219114569;
const MON = 1; // the strip's column: 0 is Sunday
const THU = 4;
const prog = (): ScreenProgram => Object.assign(JSON.parse(JSON.stringify(buildProgram(fixtures.HALF_MANNY))), { id: 'P' }) as ScreenProgram;
const read = (s: StateStore, k: string): unknown => { const v = s.get(k + 'P'); return v === null ? null : JSON.parse(v); };
const finish = (s: StateStore, p: ScreenProgram, key: string, now = NOW): boolean =>
  markDay({ store: s, prog: p as never, week: 1, dayKey: key }, p.weeks[1]![key]!.title as string, null, '', now);
/** The hand log's Log (cardio-log.ts: a commit): thirty minutes over three miles. */
const runLog = (): LogForm => ({ rpe: '5', touched: false, notes: '', nodes: { log_run_mins: '30.00', log_run_dist: '3.00' }, wrap: { planned: 'run', active: 'run' } });
const logRun = (s: StateStore, p: ScreenProgram, now = NOW): void => persistLog({ store: s, prog: p as never, week: 1, dayKey: 'mon' }, runLog(), { k: 'time', mins: 30 } as never, true, now);
const blankLog = (): LogForm => ({ rpe: '5', touched: false, notes: '', nodes: { log_run_mins: '', log_run_dist: '' }, wrap: { planned: 'run', active: 'run' } });
/** The session sheet's Done or Skip, its form holding what the day holds: the run logged, or nothing. */
const sheet = (s: StateStore, p: ScreenProgram, status: 'complete' | 'skipped', now = NOW, form: LogForm = blankLog()) =>
  tapStatus({ store: s, prog: p as never, week: 1, dayKey: 'mon' }, form, { k: 'time', mins: 30 } as never, 'Posterior Chain', status, now);
/** This Week's cards on a day, as the athlete reads them: each card done or its button and its Skip pill. */
const cards = (s: StateStore, p: ScreenProgram, col = MON) => drawWeek(s, p, new Date(NOW), { shown: 1, picked: col }, false).view.days!.cards
  .map((c) => ({ kind: c.kind, done: c.done, button: c.button && c.button.text, skip: c.skip && c.skip.label }));
const LIFT_OWN = { kind: 'lift', done: { title: 'Posterior Chain', line: 'Closed out', own: true }, button: null, skip: null };
const LIFT_CLOSED = { kind: 'lift', done: { title: 'Posterior Chain', line: 'Closed out' }, button: null, skip: null };
const LIFT_OPEN = { kind: 'lift', done: null, button: 'Start lift', skip: 'Skip lift' };
const RUN_OPEN = { kind: 'run', done: null, button: 'Log the run', skip: 'Skip run' };

describe('the deck\'s finish with the run open marks the lift done and leaves the day open (D302)', () => {
  test('the lift reads done, the run reads Log the run with Skip run, and the day has no record', () => {
    const p = prog(), s = memoryStore();
    assert.equal(p.weeks[1]!['mon']!.title, 'Posterior Chain', 'week 1 Monday is the run and lift day the ruling names');
    assert.equal(finish(s, p, 'mon'), false, 'the day did not close');
    assert.deepStrictEqual(read(s, 'ia_comp_'), null, 'no completion is written');
    assert.deepStrictEqual(read(s, 'ia_partdone_'), { w1_mon: { lift: 1 } });
    assert.deepStrictEqual(cards(s, p).map((c) => c.kind), ['run', 'lift']);
    assert.deepStrictEqual(cards(s, p), [RUN_OPEN, LIFT_OWN]);
    assert.equal(drawWeek(s, p, new Date(NOW), { shown: 1, picked: MON }, false).view.days!.stats.done, 0, 'the done tile does not count the day');
  });

  test('the run logged then closes the day, complete, a record the parts wrote', () => {
    const p = prog(), s = memoryStore();
    finish(s, p, 'mon');
    logRun(s, p, NOW + 1);
    assert.deepStrictEqual(read(s, 'ia_comp_'), { w1_mon: { title: 'Posterior Chain', ts: NOW + 1, status: 'complete', parts: 1 } });
    assert.deepStrictEqual(cards(s, p)[1], LIFT_CLOSED);
    assert.equal(cards(s, p)[0]!.done !== null, true, 'the run reads done');
  });

  test('the run skipped instead closes the day, complete', () => {
    const p = prog(), s = memoryStore();
    finish(s, p, 'mon');
    skipPart(s, p, 1, 'mon', 'run', NOW + 1);
    assert.deepStrictEqual(read(s, 'ia_comp_'), { w1_mon: { title: 'Posterior Chain', ts: NOW + 1, status: 'complete', parts: 1 } });
  });

  test('a lift only day, and a day whose run is already logged, close whole as before', () => {
    const p = prog(), s = memoryStore();
    assert.equal(finish(s, p, 'thu'), true);
    assert.deepStrictEqual(read(s, 'ia_comp_'), { w1_thu: { title: 'Leg Strength + Mobility', ts: NOW, status: 'complete' } });
    assert.deepStrictEqual(read(s, 'ia_partdone_'), null, 'no mark on a lift only day');
    assert.deepStrictEqual(cards(s, p, THU), [{ kind: 'lift', done: { title: 'Leg Strength + Mobility', line: 'Closed out' }, button: null, skip: null }]);
    const t = memoryStore();
    logRun(t, p);
    assert.equal(finish(t, p, 'mon', NOW + 1), true);
    assert.deepStrictEqual((read(t, 'ia_comp_') as Record<string, unknown>)['w1_mon'], { title: 'Posterior Chain', ts: NOW + 1, status: 'complete' });
    assert.deepStrictEqual(read(t, 'ia_partdone_'), null);
  });
});

describe('the lift\'s mark comes off (D302 Amendment 1)', () => {
  test('Reopen on the lift done on its own mark takes the mark off in one tap; the sets logged stay', () => {
    const p = prog(), s = memoryStore();
    finish(s, p, 'mon');
    const lift = drawWeek(s, p, new Date(NOW), { shown: 1, picked: MON }, false).view.days!.cards[1]!;
    assert.deepStrictEqual(cardRoute(lift, 'Monday', 'reopen'), { to: 'lift' }, 'Reopen takes the mark off, not the sheet');
    const logs = s.get('ia_logs_P');
    reopenLiftPart(s, p, 1, 'mon', NOW + 1);
    assert.deepStrictEqual(read(s, 'ia_partdone_'), {});
    assert.equal(s.get('ia_logs_P'), logs, 'the day\'s log is kept');
    assert.deepStrictEqual(cards(s, p), [RUN_OPEN, LIFT_OPEN]);
    assert.equal(finish(s, p, 'mon', NOW + 2), false, 'the deck\'s finish puts the mark back');
    assert.deepStrictEqual(read(s, 'ia_partdone_'), { w1_mon: { lift: 1 } });
  });

  test('on a closed day Reopen opens the session sheet, as D278 item 4 rules', () => {
    const p = prog(), s = memoryStore();
    finish(s, p, 'mon');
    logRun(s, p, NOW + 1);
    const lift = drawWeek(s, p, new Date(NOW), { shown: 1, picked: MON }, false).view.days!.cards[1]!;
    assert.deepStrictEqual(cardRoute(lift, 'Monday', 'reopen'), { to: 'day' });
  });

  test('the sheet\'s undo on a day the run closed leaves the day open and the lift open; the run keeps its log', () => {
    const p = prog(), s = memoryStore();
    finish(s, p, 'mon');
    logRun(s, p, NOW + 1);
    assert.deepStrictEqual(sheet(s, p, 'complete', NOW + 2, runLog()), { toast: 'Unmarked', closed: false, popup: false });
    assert.deepStrictEqual([read(s, 'ia_comp_'), read(s, 'ia_partdone_')], [{}, {}]);
    const [run, lift] = cards(s, p);
    assert.equal(run!.done !== null, true, 'the run is still logged');
    assert.deepStrictEqual(lift, LIFT_OPEN);
  });

  test('the day skipped whole from the sheet and put back brings the lift back open', () => {
    const p = prog(), s = memoryStore();
    finish(s, p, 'mon');
    sheet(s, p, 'skipped', NOW + 1);
    assert.deepStrictEqual(read(s, 'ia_partdone_'), {}, 'a status set by hand takes the mark');
    assert.equal(sheet(s, p, 'skipped', NOW + 2).toast, 'Unmarked');
    assert.deepStrictEqual(cards(s, p), [RUN_OPEN, LIFT_OPEN]);
  });

  test('the reminder\'s answer takes the mark with the day', () => {
    const p = prog(), s = memoryStore();
    finish(s, p, 'mon');
    resolveReminder({ store: s, prog: p as never }, 1, 'mon', 'Posterior Chain', 'skipped', NOW + 1, () => {});
    assert.deepStrictEqual(read(s, 'ia_partdone_'), {});
    assert.equal((read(s, 'ia_comp_') as Record<string, { status: string }>)['w1_mon']!.status, 'skipped');
  });

  test('a part is skipped or done, never both', () => {
    const p = prog(), s = memoryStore();
    finish(s, p, 'mon');
    skipPart(s, p, 1, 'mon', 'lift', NOW + 1);
    assert.deepStrictEqual([read(s, 'ia_parts_'), read(s, 'ia_partdone_')], [{ w1_mon: { lift: 1 } }, {}], 'the lift skipped takes its mark off');
    finish(s, p, 'mon', NOW + 2);
    assert.deepStrictEqual([read(s, 'ia_parts_'), read(s, 'ia_partdone_')], [{}, { w1_mon: { lift: 1 } }], 'the lift marked takes its skip off');
    assert.deepStrictEqual(cards(s, p), [RUN_OPEN, LIFT_OWN]);
  });
});
