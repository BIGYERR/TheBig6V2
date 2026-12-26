// Carried from frontends/app/test/unit/mile-nudge.test.ts (the test ledger, Post-v1.1.0, MIGRATION.md section 6, decision 24):
// the same assertions, run on the Expo app's copy of the model (frontends/native/src/mile-nudge/mile-nudge-model.ts) and core's pace chart.
// 2 test(s) were not carried: they read the Angular screens' own text and go with those screens.
// D274 P-ANCHORNUDGE with Amendment 1 (docs/decisions/mile-anchor.md): two easy runs in a row more than a chart row
// faster than the plan offer the mile pencil pre-filled with the slower run's mile rounded up a row. Slow ones offer
// nothing since D360 (docs/decisions/easy-effort.md): the easy runs go by effort, and slower is always fine. The tests on
// fast runs guard behaviour that must not change: they read the same on 1.10.0. The judge and
// the sheet's words (src/app/screens/mile-nudge/mile-nudge-model.ts) on the pace chart itself (core's PACE_CHART, read
// as data through its own interpolation), then the screens that wire it, read as text. Every expected value is typed
// here from the ruling's hand table, as Amendment 1 corrects it against the chart: Mario's 11:01 and 11:03 against an
// 8:00 mile (recovery 10:30) read 8:31 and 8:33 and offer nothing; 9:20 and 9:25 (the chart's 7:00 row is 560 s and its
// 7:30 row 595) read 7:00 and 7:04 and offer 7:30 (his logged 1:00:59 over 5.52 mi is 662.83 s, 8:32);
// the fixture's 12:40 and 12:30 against 10:30 (recovery 13:20) read 9:56 and 9:47 and offer 10:00.
import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { paceChartLookup } from '../../core/src/engine/cardio-progression.ts';
import {
  type DayLike,
  type LogLike,
  type NudgeInput,
  clock,
  easyTarget,
  judgeNudge,
  easyCard,
  loggedPace,
  nudgeText,
  offerFields,
  offerSec,
} from '../../frontends/native/src/mile-nudge/mile-nudge-model.ts';
import { afterLog } from '../../frontends/native/src/mile-nudge/nudge-screen.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';

const implied = (pace: number) => paceChartLookup('recovery', pace).mile;
const rx = (subtype: string, tgt?: number): DayLike => ({ cardio: { type: 'run', subtype, dose: tgt ? { tgt } : null } });
/** A run logged as miles and minutes: 6 mi in 66.1 min is 661 s a mile. */
const ran = (dist: number, mins: number): LogLike => ({ run_dist: String(dist), run_mins: String(mins) });

/** Mario's program: an 8:00 mile (480 s), recovery and long runs at 10:30 (630 s), 14 weeks, the calendar in week 10. */
function mario(over: Partial<NudgeInput> = {}): NudgeInput {
  return {
    week: 10, day: 'sat',
    hist: {
      w9_mon: rx('Speed Run — Intervals'), w9_tue: rx('Recovery Run', 630), w9_fri: rx('Recovery Run', 630), w9_sat: rx('Long Run', 630),
      w10_mon: rx('Speed Run — Tempo'), w10_tue: rx('Recovery Run', 630), w10_fri: rx('Recovery Run', 630), w10_sat: rx('Long Run — Dress Rehearsal', 630),
    },
    logs: { w9_tue: ran(3, 31.7), w9_fri: ran(3, 31.7), w9_sat: ran(6, 56), w10_sat: ran(6, 56.5) },
    comp: { w10_tue: { status: 'complete' }, w10_fri: { status: 'complete' } },
    anchor: 480, curWeek: 10, totalWeeks: 14, record: null, implied,
    ...over,
  };
}

describe('the mile nudge judge (D274)', () => {
  it('says nothing to two long runs at 11:01 and 11:03, a row slower than an 8:00 mile: an easy run goes by effort (D360)', () => {
    assert.equal(judgeNudge(mario({ logs: { w9_sat: ran(5.46, 60.17), w10_sat: ran(5.52, 60.98) } })), null);
    assert.equal(judgeNudge(mario({ logs: { w9_sat: ran(6, 90), w10_sat: ran(6, 90) } })), null);
  });

  it('reads two long runs at 9:20 and 9:25 as 7:00 and 7:04 and offers 7:30, passing over this week\'s runs marked done with no log', () => {
    const o = judgeNudge(mario());
    assert.ok(o);
    assert.deepEqual(
      { cards: o.cards.map((c) => c.key), paces: o.cards.map((c) => clock(c.pace)), implied: o.implied, offer: o.offer, lock: o.lockWeek },
      { cards: ['w9_sat', 'w10_sat'], paces: ['9:20', '9:25'], implied: [420, 424], offer: 450, lock: 12 },
    );
  });

  it('reads the hand table on whole seconds: 11:01 and 11:03 are 8:31 and 8:33; 12:40 and 12:30 are 9:56 and 9:47', () => {
    assert.deepEqual([661, 663, 760, 750].map(implied), [511, 513, 596, 587]);
  });

  it('offers 10:00 to two runs a row faster than a 10:30 mile (recovery 13:20)', () => {
    const fast = judgeNudge({
      week: 3, day: 'fri', hist: { w3_tue: rx('Recovery Run', 800), w3_fri: rx('Recovery Run', 800) },
      logs: { w3_tue: ran(6, 76), w3_fri: ran(6, 75) }, comp: {}, anchor: 630, curWeek: 3, totalWeeks: 14, implied,
    });
    assert.ok(fast);
    assert.deepEqual({ implied: fast.implied, offer: fast.offer }, { implied: [596, 587], offer: 600 });
  });

  it('never speaks on one run, however far off', () => {
    assert.equal(judgeNudge(mario({ logs: { w10_sat: ran(6, 56.5) } })), null);
  });

  it('stays quiet when a run is under a row off: 15 s a mile faster than the plan', () => {
    assert.equal(judgeNudge(mario({ logs: { w9_sat: ran(6, 61.5), w10_sat: ran(6, 61.5) } })), null);
  });

  it('stays quiet when the two runs are off in opposite directions', () => {
    assert.equal(judgeNudge(mario({ logs: { w9_sat: ran(6, 66.3), w10_sat: ran(6, 55) } })), null);
  });

  it('never reads a speed run, logged or just logged, and never the race', () => {
    assert.equal(judgeNudge(mario({ logs: { w10_mon: ran(4, 30), w10_sat: ran(6, 56.5) } })), null);
    assert.equal(judgeNudge(mario({ day: 'mon', logs: { w9_sat: ran(6, 56), w10_mon: ran(4, 30) } })), null);
    assert.equal(easyTarget(rx('Long Run — RACE DAY', 730)), null);
    assert.equal(easyTarget(rx('Long Run — Peak', 630)), 630);
    assert.equal(easyTarget(rx('Recovery Run')), null);
  });

  it('passes over a skipped run and a run logged as another sport, and counts the easy run before them', () => {
    const logs = { w9_sat: ran(6, 56), w10_tue: ran(3, 33.6), w10_fri: { ...ran(10, 30), swapTo: 'bike' }, w10_sat: ran(6, 56.5) };
    const o = judgeNudge(mario({ logs, comp: { w10_tue: { status: 'skipped' } } }));
    assert.deepEqual(o && o.cards.map((c) => c.key), ['w9_sat', 'w10_sat']);
    assert.equal(loggedPace({ run_dist: '5', run_mins: '' }), null);
  });

  // D307 P-NUDGESKIP: the day's mark is a record (ia_comp_, {title, ts, status[, parts]}), and a run skipped on its own
  // lives in ia_parts_ alone. A card does not count when its record reads skipped, however it was set, or its run is
  // skipped on its own; a lift skipped alone leaves the run counting.
  it('passes over a card whose day record reads skipped, or whose run is skipped on its own (D307)', () => {
    const logs = { w9_sat: ran(6, 56), w10_tue: ran(3, 33), w10_sat: ran(6, 56.5) };
    const tue = (o: Partial<NudgeInput>) => easyCard(mario({ logs, comp: {}, ...o }), 10, 'tue');
    assert.equal(tue({})?.key, 'w10_tue', 'unmarked, the logged recovery run counts');
    assert.equal(tue({ comp: { w10_tue: { status: 'skipped' } } }), null, 'skipped by hand: Skip, the reminder');
    assert.equal(tue({ comp: { w10_tue: { status: 'skipped', parts: 1 } as never } }), null, 'skipped by its parts');
    assert.equal(tue({ parts: { w10_tue: { run: 1 } } }), null, 'its run skipped on its own');
    assert.equal(tue({ parts: { w10_tue: { lift: 1 } } })?.key, 'w10_tue', 'its lift skipped alone: the run still counts');
    assert.equal(tue({ comp: { w10_tue: { status: 'complete' } } })?.key, 'w10_tue', 'done');
    // The judge passes over the skipped Tuesday and pairs Saturday with last Saturday.
    const o = judgeNudge(mario({ logs, comp: {}, parts: { w10_tue: { run: 1 } } }));
    assert.deepEqual(o && o.cards.map((c) => c.key), ['w9_sat', 'w10_sat']);
  });

  it('is silent in the last three weeks, when the pencil is locked: week 12 of 14', () => {
    assert.equal(judgeNudge(mario({ curWeek: 12 })), null);
    assert.ok(judgeNudge(mario({ curWeek: 11 })));
  });

  it('after an answer, waits for two new runs: a third does not reopen it, a fourth does', () => {
    const record = { cards: ['w9_sat', 'w10_sat'], anchor: 480 };
    assert.equal(judgeNudge(mario({ record })), null);
    const hist = { ...mario().hist, w11_tue: rx('Recovery Run', 630), w11_fri: rx('Recovery Run', 630) };
    const third = { ...mario().logs, w11_tue: ran(3, 28) };
    assert.equal(judgeNudge(mario({ week: 11, day: 'tue', curWeek: 11, hist, logs: third, record })), null);
    const fourth = { ...third, w11_fri: ran(3, 28) };
    assert.deepEqual(judgeNudge(mario({ week: 11, day: 'fri', curWeek: 11, hist, logs: fourth, record }))?.cards.map((c) => c.key), ['w11_tue', 'w11_fri']);
  });

  it('forgets the record once the pencil moves the mile', () => {
    const o = judgeNudge(mario({ anchor: 510, record: { cards: ['w9_sat', 'w10_sat'], anchor: 480 } }));
    assert.deepEqual(o && { cards: o.cards.map((c) => c.key), offer: o.offer }, { cards: ['w9_sat', 'w10_sat'], offer: 450 });
  });

  it('offers the slower run\'s mile rounded up a row (Amendment 1)', () => {
    assert.deepEqual([offerSec([511, 513]), offerSec([596, 587]), offerSec([528, 535]), offerSec([510, 540])], [540, 600, 540, 540]);
  });
});

describe('the mile nudge sheet (D274 item 3)', () => {
  it('says what the runs say, in the coach\'s words, with no dash', () => {
    const t = nudgeText(judgeNudge(mario())!);
    assert.deepEqual(t, {
      label: 'Coach',
      title: 'Two easy runs in a row off the plan.',
      body: '9:20 and 9:25 a mile on easy days. Your runs say your mile is nearer 7:30 than 8:00. Change it and every run ahead of you rebuilds. The mile locks from week 12.',
      update: 'Update mile time',
      keep: 'Keep 8:00',
    });
    assert.equal(/\w\s?[-–—]\s?\w/.test(t.title + t.body), false);
  });

  it('fills the pencil with the offer: 9 and 00', () => {
    assert.deepEqual(offerFields(540), { mins: '9', secs: '00' });
    assert.deepEqual(offerFields(600), { mins: '10', secs: '00' });
  });
});

// D307 from the store, as the Expo app judges after a log (nudge-screen.ts afterLog): the day's record and the run
// skipped on its own are read from ia_comp_ and ia_parts_. A 10K program with an 8:00 mile from Monday 2026-08-31,
// Thursday of week 1: two recovery runs, Tuesday and Thursday, both logged at 9:20 a mile, faster than the mile says.
describe('the mile nudge from the store (D307)', () => {
  const RUN = { cardioTypes: ['run'], cardioGoals: { run: { id: 'run_10k', mileBestMins: '8', mileBestSecs: '0' } } };
  const easy = { title: 'Easy', cardio: { type: 'run', subtype: 'Recovery Run', dose: { tgt: 600 } } };
  const THU = new Date(2026, 8, 3, 8, 0, 0);
  const phone = (more: Record<string, unknown> = {}) => memoryStore({
    ia_programs: JSON.stringify([{ id: 'p1', totalWeeks: 6, startDate: '2026-08-31', cfg: RUN }]),
    ia_hist_p1: JSON.stringify({ w1_tue: easy, w1_thu: easy }),
    ia_logs_p1: JSON.stringify({ w1_tue: ran(3, 28), w1_thu: ran(3, 28) }),
    ...Object.fromEntries(Object.entries(more).map(([k, v]) => [k, JSON.stringify(v)])),
  });
  it('offers on the two runs, and stays shut when Tuesday is skipped by hand or its run on its own', () => {
    const o = afterLog(phone(), 'p1', 1, 'thu', THU);
    assert.deepEqual(o && o.offer.cards.map((c) => c.key), ['w1_tue', 'w1_thu']);
    assert.equal(afterLog(phone({ ia_comp_p1: { w1_tue: { title: 'Easy', ts: 1, status: 'skipped' } } }), 'p1', 1, 'thu', THU), null);
    assert.equal(afterLog(phone({ ia_parts_p1: { w1_tue: { run: 1 } } }), 'p1', 1, 'thu', THU), null);
    assert.deepEqual(afterLog(phone({ ia_parts_p1: { w1_tue: { lift: 1 } } }), 'p1', 1, 'thu', THU)?.offer.cards.map((c) => c.key), ['w1_tue', 'w1_thu']);
  });
});
