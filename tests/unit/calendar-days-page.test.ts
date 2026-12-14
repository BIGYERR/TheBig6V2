// D306 P-CALENDARDAYS on the old page (docs/decisions/this-week.md): its two week readers, calcCurrentWeek
// (week-view-sections.ts, This Week's current week) and _goalCurWeek (programs.ts, a listed program's week), count
// calendar days. They go with the page; calendar-days.test.ts holds core's readers and the Expo app's. Each function
// is lifted out of the built page and run with the clock pinned; every week is typed from the calendar: a program
// whose first Monday is 2027-01-04, in New York, where the clocks go forward on Sunday 2027-03-14.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { getWeekMonday } from '@ia/core/engine/calendar.ts';
import { appFunction } from '../support/app.ts';

/** A Date whose `new Date()` is the instant given; any other construction is the host's own. */
function clockAt(y: number, m: number, d: number, h: number): DateConstructor {
  const T = new Date(y, m - 1, d, h).getTime();
  const At = class extends Date {
    constructor(...a: unknown[]) {
      if (a.length) super(...(a as [number])); else super(T);
    }
  };
  return At as unknown as DateConstructor;
}
const P = { startDate: '2027-01-04', totalWeeks: 18 };
const DAYS: [number, number, number, number][] = [[2027, 3, 14, 10], [2027, 3, 15, 11], [2027, 3, 16, 11], [2027, 3, 22, 12]];

describe('the page counts weeks by calendar date (D306)', () => {
  test('calcCurrentWeek: Sunday 14 March week 10, Monday 15 and Tuesday 16 week 11, Monday 22 week 12', () => {
    const got = DAYS.map(([y, m, d]) => appFunction<() => number>('calcCurrentWeek', { activeProg: P, getWeekMonday, Date: clockAt(y, m, d, 7) })());
    assert.deepStrictEqual(got, DAYS.map((x) => x[3]));
  });

  test('_goalCurWeek, a listed program\'s week: the same', () => {
    const got = DAYS.map(([y, m, d]) => appFunction<(p: unknown) => number>('_goalCurWeek', { getWeekMonday, Date: clockAt(y, m, d, 7) })(P));
    assert.deepStrictEqual(got, DAYS.map((x) => x[3]));
  });
});
