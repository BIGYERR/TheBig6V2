// D306 P-CALENDARDAYS (docs/decisions/this-week.md): every week count goes by calendar date. Until v1.1.1 the readers
// counted the days from a program's first Monday as milliseconds over 86,400,000 with a floor; after a spring clock
// change a local midnight is an hour short of a whole day, so every Monday until the autumn change read as the week
// before. The readers here: the Expo app's This Week (week-readers.ts currentWeek), core's programWeekAt (Progress),
// weekOfDate (an injury's or a trip's weeks) and the launch's current week (state-refresh.ts, the freeze's cut). The
// page's two readers are in calendar-days-page.test.ts. Every expected week is typed from the calendar: a program whose
// first Monday is 2027-01-04, in New York, where the clocks go forward on Sunday 2027-03-14 and back on 2027-11-07;
// Monday 2027-03-15 is 70 days on, week 11.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { programWeekAt } from '@ia/core/engine/state-progress.ts';
import { weekOfDate } from '@ia/core/engine/state-overlays.ts';
import type { StoredProgram } from '@ia/core/engine/state-refresh.ts';
import { fixtures } from '../support/core-engine.ts';
import { currentWeek } from '../../frontends/native/src/this-week/week-readers.ts';
import { type ScreenProgram, liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';

const P = { startDate: '2027-01-04', totalWeeks: 18 };
const day = (y: number, m: number, d: number, h = 0) => new Date(y, m - 1, d, h);
// Sunday 14 March (the change), Monday 15, Tuesday 16, Monday 22 March, Monday 3 May; and the autumn side.
const DAYS: [Date, number][] = [
  [day(2027, 3, 14), 10], [day(2027, 3, 15), 11], [day(2027, 3, 16), 11], [day(2027, 3, 22), 12], [day(2027, 5, 3), 18],
  [day(2027, 3, 8), 10], [day(2027, 1, 4), 1], [day(2027, 1, 3), 1],
];

describe('every week count goes by calendar date (D306)', () => {
  test('This Week\'s current week in the Expo app: the Monday after the clocks go forward is its own week', () => {
    assert.deepStrictEqual(DAYS.map(([d]) => currentWeek(P, d)), DAYS.map(([, w]) => w));
  });

  test('Progress\'s week (programWeekAt): the same, at any hour of the day', () => {
    assert.deepStrictEqual(DAYS.map(([d]) => programWeekAt(P as never, d.getTime() + 13 * 3600e3)), DAYS.map(([d, w]) => (d < day(2027, 1, 4) ? 0 : w)));
  });

  test('the week a date falls in (weekOfDate, an injury or a trip): 15 March is week 11', () => {
    assert.deepStrictEqual(['2027-03-14', '2027-03-15', '2027-03-21', '2027-03-22', '2027-11-08'].map((d) => weekOfDate(P, d)), [10, 11, 11, 12, 45]);
  });

  test('a program started in summer time reads the autumn change right, as before: Monday 8 November 2027', () => {
    const S = { startDate: '2027-08-02', totalWeeks: 18 };
    assert.deepStrictEqual([currentWeek(S, day(2027, 11, 8)), programWeekAt(S as never, day(2027, 11, 8, 9).getTime())], [15, 15]);
  });

  test('the launch on that Monday: week 10 has gone by and stays as stored, week 11 is the current one and is rebuilt', () => {
    // HALF_MANNY stored with every day's title marked STALE, nothing trained: the freeze keeps the weeks gone by as
    // stored and rebuilds the current week on. On Sunday 14 March week 10 is current; on Monday 15 March it is 11.
    const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
    const p = JSON.parse(JSON.stringify(buildProgram(fixtures.HALF_MANNY))) as StoredProgram;
    for (const w of Object.keys(p.weeks)) for (const d of WEEK) (p.weeks[w]![d] as { title: string }).title = 'STALE';
    Object.assign(p, { id: 'p1', name: 'Mine', created: 5, startDate: '2027-01-04', overlays: [] });
    const quiet = { overlay: () => {}, freeze: () => {}, rebuild: () => {} };
    const at = (d: Date): string[] => {
      const live = liveProgram(memoryStore({ ia_active: 'p1', ia_programs: JSON.stringify([p]) }), d.getTime(), quiet) as ScreenProgram;
      return [9, 10, 11].map((w) => ((live.weeks[w]!['mon'] as { title: string }).title === 'STALE' ? 'stored' : 'rebuilt'));
    };
    assert.deepStrictEqual(at(day(2027, 3, 14, 12)), ['stored', 'rebuilt', 'rebuilt'], 'Sunday: week 10 is current');
    assert.deepStrictEqual(at(day(2027, 3, 15, 6)), ['stored', 'stored', 'rebuilt'], 'Monday: week 11 is current, week 10 gone by');
  });
});
