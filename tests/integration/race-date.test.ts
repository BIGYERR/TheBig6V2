// Race dates: the date and the countdown every surface prints, and the days a race-aligned program keeps behind the
// athlete. Rulings: D180 (P-BLOCKOPEN: refreshProgram's copy-back carries blockOpen, so the days between a race
// program's counted-back start and the day the athlete walked in stay behind them after a reboot) and D182
// (P-RACEDATE, with amendment (a): the race date is parsed once as a local date, and the countdown is live: days
// rounded before weeks are floored, nothing stored is read). The record is in the handoff and
// tests/measure/v221_rulings/p_active_ruling.md, tests/measure/v223_rulings/p_racedate_ruling.md.
//
// The countdown claims run under TZ=America/New_York and TZ=UTC (the phone's zone and CI's): the old UTC parse
// printed the day before in New York. The block open claims run in New York on a sample of the 402-config lattice and
// of the 46 wizard rows; tests/sweeps/race-date.test.js runs both whole.
//
// Oracles, typed by hand: "Sun, Dec 6, 2026" built from integers (Sakamoto's weekday, a typed month table) and checked
// against a typed weekday table; day counts as integer civil day differences, checked against the ruling's printed
// numbers; the Time out state table typed row by row from the ruling's table and the amendment's review phrases; the
// Nike plan lengths (5K 8, 10K 8, half 14, marathon 18 weeks) and Monday arithmetic for a race program's start; the
// After column of the D180 ruling's table, typed from the fixture's arithmetic.
//
// What stays here needs no page (the OPEN split, Post-v1.1.0): the fixture's date arithmetic, the clock pin with the
// hand date oracle, and the engine's raceAlignment, from core alone. The page's boot and week view, what a reboot keeps,
// the countdown's four surfaces and the wizard's name step are in integration/race-date-page.test.ts.
process.env.TZ = 'America/New_York';
import { test, describe, beforeAll } from 'vitest';
import assert from 'node:assert/strict';
import * as X from '../support/test-week.ts';
import * as R from '../support/race-date.ts';
import { loadCore, pinClock } from '../support/core-engine.ts';
import type { App } from '../support/core-engine.ts';
// ── the block open (D180), the clock on Thu 2026-09-24 12:00 ─────────────────────────────────────────────────────
const FIX_START = '2026-08-31', FIX_WEEKS = 14;
const AFTER = { W1pre: 'mon tue wed thu fri sat sun', W1done: '0 /0 Done', toast: 'Before your start date', W4pre: 'mon tue wed', W4taps: 4, W4done: '0 /3 Done', sched: 1, streak: 0 };
const PRE_REST_DAYS = [[1, 'wed'], [1, 'sun'], [2, 'wed'], [2, 'sun'], [3, 'wed'], [3, 'sun'], [4, 'wed']];

test('the fixture arithmetic: HALF_MANNY starts Mon 2026-08-31, so W1 and W4 Mon to Wed are before Thu 2026-09-24, and one training day is due', () => {
  // The oracle's own check, engine free: race Sun 2026-12-06, half plan 14 weeks.
  assert.equal(R.handStart('run_half', '2026-12-06'), FIX_START);
  assert.equal(X.dayKey(R.TODAY_ISO), 'thu');
  const before = (w: number) => X.ISO7.filter((d, i) => R.dayISO(FIX_START, w, i) < R.TODAY_ISO).join(' ');
  assert.equal(before(1), AFTER.W1pre);
  assert.equal(before(4), AFTER.W4pre);
  assert.equal(X.ISO7.filter((d, i) => !['wed', 'sun'].includes(d) && R.dayISO(FIX_START, 4, i) >= R.TODAY_ISO).length, 3, 'W4 training days in the block');
  const restPre: [number, string][] = []; let due = 0;
  for (let w = 1; w <= FIX_WEEKS; w++) X.ISO7.forEach((d, i) => {
    const x = R.dayISO(FIX_START, w, i);
    if (['wed', 'sun'].includes(d)) { if (x < R.TODAY_ISO) restPre.push([w, d]); } else if (x === R.TODAY_ISO) due++;
  });
  assert.deepEqual(restPre, PRE_REST_DAYS);
  assert.equal(due, AFTER.sched);
});

// ── the countdown (D182), in both zones ──────────────────────────────────────────────────────────────────────────
const WEEKDAY_TABLE = { '2026-12-06': 'Sun', '2026-12-05': 'Sat', '2026-11-01': 'Sun', '2026-12-31': 'Thu', '2027-01-01': 'Fri', '2027-03-14': 'Sun',
  '2027-03-15': 'Mon', '2027-06-30': 'Wed', '2028-02-29': 'Tue', '2026-10-10': 'Sat', '2026-09-22': 'Tue', '2026-11-16': 'Mon', '2026-08-31': 'Mon' };
const RULING_DAYS: [string, string, number][] = [['2026-09-22', '2026-12-06', 75], ['2026-08-31', '2026-12-06', 97], ['2026-11-20', '2026-12-06', 16], ['2026-11-16', '2027-03-15', 119], ['2026-09-22', '2026-12-13', 82]];
const STATE = [
  { clock: '2026-08-31', race: '2026-12-06', days: 97, card: '13 weeks', copy: '13 weeks out', sheet: '97', review: '13 weeks away' },
  { clock: '2026-09-22', race: '2026-12-06', days: 75, card: '10 weeks', copy: '10 weeks out', sheet: '75', review: '10 weeks away' },
  { clock: '2026-11-20', race: '2026-12-06', days: 16, card: '2 weeks', copy: '2 weeks out', sheet: '16', review: '2 weeks away' },
  { clock: '2026-11-29', race: '2026-12-06', days: 7, card: '1 week', copy: '1 week out', sheet: '7', review: '1 week away' },
  { clock: '2026-11-30', race: '2026-12-06', days: 6, card: '6 days', copy: '6 days out', sheet: '6', review: '6 days away' },
  { clock: '2026-12-05', race: '2026-12-06', days: 1, card: '1 day', copy: '1 day out', sheet: '1', review: '1 day away' },
  { clock: '2026-12-06', race: '2026-12-06', days: 0, card: 'Race day', copy: 'race day', sheet: 'Race day', review: 'race day' },
  { clock: '2026-12-07', race: '2026-12-06', days: -1, card: 'Behind you', copy: 'behind you', sheet: 'Behind you', review: 'behind you' },
  { clock: '2026-12-20', race: '2026-12-06', days: -14, card: 'Behind you', copy: 'behind you', sheet: 'Behind you', review: 'behind you' },
  { clock: '2026-11-16', race: '2027-03-15', days: 119, card: '17 weeks', copy: '17 weeks out', sheet: '119', review: '17 weeks away' },   // spans the spring-forward
  { clock: '2027-03-08', race: '2027-03-15', days: 7, card: '1 week', copy: '1 week out', sheet: '7', review: '1 week away' },          // spans the spring-forward
  { clock: '2027-03-07', race: '2027-03-14', days: 7, card: '1 week', copy: '1 week out', sheet: '7', review: '1 week away' },          // race on the spring-forward day
  { clock: '2026-11-01', race: '2026-11-08', days: 7, card: '1 week', copy: '1 week out', sheet: '7', review: '1 week away' },          // the fall-back day
];
const ALIGN: [string, string, string, number][] = [['2026-11-16', '2027-03-15', 'run_half', 17], ['2027-03-08', '2027-03-15', 'run_5k', 1], ['2027-03-01', '2027-03-15', 'run_10k', 2],
  ['2027-02-15', '2027-03-15', 'run_half', 4], ['2026-11-16', '2027-03-14', 'run_marathon', 16], ['2026-09-22', '2026-12-06', 'run_half', 10], ['2026-10-25', '2026-11-08', 'run_half', 2]];

for (const [zone, tz, offsets] of [['New York', 'America/New_York', [300, 240]], ['UTC', 'UTC', [0, 0]]] satisfies [string, string, number[]][]) {
  describe('in ' + zone, () => {
    // The engine from core alone with its clock pin: the two tests here ask no page (the OPEN split, Post-v1.1.0).
    let C: { IA: App; pin: (iso: string) => number };
    beforeAll(() => { process.env.TZ = tz; const IA = loadCore(); C = { IA, pin: (iso: string) => pinClock(IA, X.localAt(iso)) }; });

    test('the zone is the one asked for, the clock pin reaches the app, and the hand date oracle agrees with itself and the ruling', () => {
      // Z0, Z1, Z2
      assert.deepEqual([new Date(2027, 2, 13, 12).getTimezoneOffset(), new Date(2027, 2, 15, 12).getTimezoneOffset()], offsets);
      for (const [iso, w] of Object.entries(WEEKDAY_TABLE)) {
        assert.equal(X.WD3[X.sakamoto(...X.ymd(iso))], w, iso);
        assert.equal(X.WD3[((X.civI(iso) % 7) + 11) % 7], w, iso + ' by day count');
        assert.equal(X.fromCiv(X.civI(iso)), iso);
      }
      for (const [a, b, n] of RULING_DAYS) assert.equal(X.daysBetween(a, b), n, a + ' to ' + b);
      for (const s of STATE) assert.equal(X.daysBetween(s.clock, s.race), s.days, s.clock + ' to ' + s.race);
      for (const [t, r, , w] of ALIGN) assert.equal(Math.floor(X.daysBetween(t, r) / 7), w);
      assert.equal(X.handDate('2026-12-06'), 'Sun, Dec 6, 2026');
      for (const s of ['2026-09-22', '2026-12-06', '2027-03-14']) {
        C.pin(s);
        assert.equal(C.IA.eval('(function(){ const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })()'), s);
      }
    });

    test('raceAlignment counts whole weeks out from rounded days, across the spring-forward, given today or reading the clock', () => {
      // R3
      const ra = C.IA.eval('raceAlignment');
      for (const [t, r, g, w] of ALIGN) assert.equal(ra(g, r, true, t).weeksOut, w, t + ' to ' + r);
      C.pin('2026-11-16');
      assert.equal(ra('run_half', '2027-03-15', true).weeksOut, 17);
    });
  });
}
