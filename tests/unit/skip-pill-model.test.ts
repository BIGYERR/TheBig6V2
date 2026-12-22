// Carried from frontends/app/test/unit/skip-pill.test.ts (the test ledger, Post-v1.1.0, MIGRATION.md section 6, decision 24):
// the same assertions, run on the Expo app's copy of the model (frontends/native/src/this-week/week-view-model.ts).
// 8 test(s) were not carried: 5 hold the Angular pill's motion numbers (skip-motion.ts, which the Expo app does not carry: its motion is its own, MIGRATION.md section 6, decision 14) and 3 read the Angular screen's text.
// The Skip pill on This Week's cards: D284 P-SKIPPILL (docs/decisions/this-week.md), Mario's picks on the Skip the Day
// board (docs/design/card-skip.html). The cards come from week-view-model.ts, the motion from skip-motion.ts, and the
// screen's wiring is read as text. Every expected value is typed from the ruling: the press is 70% over 150 ms and back
// over 320 ms through 112% at 55%; the card fades to 50% over 3 x 350 = 1,050 ms; the dumbbell cracks to 7 degrees,
// back to 2, past 30 and rests at 22 in a V 2 units apart, over 520 ms; an undo plays each of them backwards, a curve
// (x1, y1, x2, y2) played backwards being (1 - x2, 1 - y2, 1 - x1, 1 - y1). The program starts Monday Oct 5, 2026, so
// title 1's Tuesday is Oct 6, the day the tests call today.
import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { type DayCard, type WeekDeps, type WeekInput, type WeekProgram, weekView } from '../../frontends/native/src/this-week/week-view-model.ts';

const DAY_FULL = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
const run = (subtype: string, type = 'run') => ({ type, subtype, dose: { k: 'time', mins: 15, tgt: 800 } });
const PROG: WeekProgram = {
  name: 'Half', totalWeeks: 2, startDate: '2026-10-05', primaryPath: 'event',
  weeks: {
    1: {
      mon: { rest: true },
      tue: { title: 'Strength Support', sections: [{ items: [1] }], cardio: run('Recovery Run') },
      wed: { title: 'Swim', cardio: run('Drills', 'swim') },
      thu: { title: 'Leg Strength', sections: [{ items: [1] }] },
      fri: { title: 'Ride', cardio: run('Sweet Spot', 'bike') },
      sat: { title: 'Post-Run Mobility', sections: [{ items: [1] }], cardio: run('Long Run') },
      sun: { rest: true },
    },
    2: {},
  },
};
const COL = { tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 } as const;
type Day = keyof typeof COL;
const cards = (day: Day, o: { status?: string; parts?: WeekInput['parts']; logs?: WeekInput['logs'] } = {}): DayCard[] => {
  const deps: WeekDeps = {
    weekRange: () => null, parseDate: (iso) => new Date(iso + 'T00:00:00'), isTravel: () => false, beforeStart: () => false,
    regionLabel: () => undefined, icon: () => '', liftFocus: (t) => String(t), runChip: (s) => s, wildcardOn: () => false,
    statusOf: (w, d) => (w === 1 && d === day ? o.status : undefined), heroSummary: (day) => `${day.title} first + 3 more`,
    sessionTime: () => 45, restTip: () => ({ label: '', text: '', src: '' }), restLines: () => [], streak: () => 0,
    wildcardSub: () => null, liveInjury: () => null, alignment: () => null, shortDay: (iso) => iso,
    completedKey: (w, d) => `w${w}_${d}`, logKey: (w, d) => `w${w}_${d}`,
  };
  const input: WeekInput = {
    prog: PROG, shown: 1, picked: COL[day], actualWeek: 1, today: new Date(2026, 9, 6), weekMon: new Date(2026, 9, 5),
    completed: {}, logs: o.logs || {}, parts: o.parts || {}, liftMarks: {}, beforeWild: [], dayFull: DAY_FULL, gps: true,
  };
  return weekView(input, deps).days!.cards;
};
const pills = (ks: DayCard[]) => ks.map((k) => k.skip);
const buttons = (ks: DayCard[]) => ks.map((k) => k.button);

describe('the Skip pill on This Week', () => {
  it('puts a pill on every card whose part is not done, in the sport\'s own word, and takes it off a done card', () => {
    assert.deepEqual(pills(cards('tue')), [{ label: 'Skip run', on: false }, { label: 'Skip lift', on: false }]);
    assert.deepEqual(pills(cards('fri')), [{ label: 'Skip ride', on: false }]);
    assert.deepEqual(pills(cards('wed')), [{ label: 'Skip swim', on: false }]);
    assert.deepEqual(pills(cards('sat')), [{ label: 'Skip run', on: false }, { label: 'Skip stretch', on: false }], 'the cool down card is a stretch');
    assert.deepEqual(pills(cards('thu')), [{ label: 'Skip lift', on: false }], 'a lift only day has one card and one pill');
    const logged = cards('tue', { logs: { w1_tue: { run_mins: '15' } } });
    assert.deepEqual(pills(logged), [null, { label: 'Skip lift', on: false }], 'a logged run is done and loses its pill');
    assert.deepEqual(pills(cards('tue', { status: 'complete' })), [null, null], 'a closed day has no pills');
  });

  it('a skipped run keeps its words, sinks, takes no orange, and passes the orange to the lift', () => {
    const k = cards('tue', { parts: { w1_tue: { run: 1 } } });
    assert.deepEqual(buttons(k), [
      { text: 'Record run', act: 'record', glow: false, sunk: true },
      { text: 'Start lift', act: 'deck', glow: true, sunk: false },
    ]);
    assert.deepEqual(pills(k), [{ label: 'Skip run', on: true }, { label: 'Skip lift', on: false }]);
    assert.deepEqual(k.map((c) => c.done), [null, null], 'a skipped card draws no Skipped row (D276 item 7 amended)');
  });

  it('a skipped lift sinks Start lift and leaves the orange on the run', () => {
    const k = cards('tue', { parts: { w1_tue: { lift: 1 } } });
    assert.deepEqual(buttons(k), [
      { text: 'Record run', act: 'record', glow: true, sunk: false },
      { text: 'Start lift', act: 'deck', glow: false, sunk: true },
    ]);
  });

  it('a day skipped however it was skipped draws every card skipped, and no orange', () => {
    const k = cards('tue', { status: 'skipped' });
    assert.deepEqual(buttons(k).map((b) => b && [b.glow, b.sunk]), [[false, true], [false, true]]);
    assert.deepEqual(pills(k), [{ label: 'Skip run', on: true }, { label: 'Skip lift', on: true }]);
    assert.deepEqual(cards('thu', { status: 'skipped' }).map((c) => [c.button!.sunk, c.skip!.on]), [[true, true]]);
  });

  it('a logged run beside a skipped lift is done while the lift stays skipped, the day closed by its parts', () => {
    const k = cards('tue', { status: 'complete', parts: { w1_tue: { lift: 1 } }, logs: { w1_tue: { run_mins: '15' } } });
    assert.equal(k[0]!.button, null);
    assert.notEqual(k[0]!.done, null);
    assert.equal(k[0]!.skip, null);
    assert.deepEqual([k[1]!.button!.sunk, k[1]!.skip, k[1]!.done], [true, { label: 'Skip lift', on: true }, null]);
  });

  it('a run skipped before the deck closed the lift stays skipped, and the lift is closed out', () => {
    const k = cards('tue', { status: 'complete', parts: { w1_tue: { run: 1 } } });
    assert.deepEqual([k[0]!.button!.sunk, k[0]!.skip, k[0]!.done], [true, { label: 'Skip run', on: true }, null]);
    assert.deepEqual([k[1]!.button, k[1]!.done, k[1]!.skip], [null, { title: 'Strength Support', line: 'Closed out' }, null]);
  });
});
