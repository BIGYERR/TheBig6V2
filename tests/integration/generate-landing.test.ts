// Where This Week opens after Generate (D366 P-LANDTODAY, docs/decisions/wizard.md): the week holding today, as on a
// launch, and week 1 for a program that has not begun. Every row is dated by hand off the calendar: a race plan's last
// week is the week of its race, and a title runs Sunday to Saturday.
//
// The programs are the wizard's own Generate over a store on a pinned day, and the screen is drawn as the app draws it
// after it: a launch of what was stored, with no title picked. The first test, that the app hands the screen none, is
// red on 1.14.0, which handed it week 1; the rows guard behaviour that must not change, the launch's own title, which
// the app now shows there too.
process.env['TZ'] = 'America/New_York';
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { currentWeek } from '../../frontends/native/src/this-week/week-readers.ts';
import { drawWeek, launch, midnight } from '../../frontends/native/src/this-week/week-screen.ts';
import { type Draft, newDraft } from '../../frontends/native/src/wizard/wizard-readers.ts';
import { beginGenerate, finishGenerate } from '../../frontends/native/src/wizard/wizard-writes.ts';

const boom = { overlay: () => assert.fail('an overlay failed'), freeze: () => assert.fail('the freeze failed'), rebuild: () => assert.fail('the rebuild failed') };
const at = (iso: string): Date => { const [y, m, d] = iso.split('-').map(Number); return new Date(y!, m! - 1, d!, 9); };
function atInstant<T>(ms: number, fn: () => T): T {
  const Real = Date;
  class Pinned extends Real {
    constructor(...a: unknown[]) { if (a.length === 0) super(ms); else super(...(a as [number])); }
    static override now(): number { return ms; }
  }
  (globalThis as { Date: DateConstructor }).Date = Pinned as unknown as DateConstructor;
  try { return fn(); } finally { (globalThis as { Date: DateConstructor }).Date = Real; }
}
/** Generate on a day, then This Week as the app first draws it: the title in view, whether its day is empty, and the week in hand. */
function made(today: string, over: Partial<Draft>): { title: string; empty: boolean; week: number } {
  const now = at(today), store = memoryStore();
  const d = { ...newDraft(now), name: 'LANDING', restDays: ['wed'], bench: 135, squat: 155, deadlift: 185, seed: 1013, ...over } as Draft;
  return atInstant(now.getTime(), () => {
    beginGenerate(d, now);
    finishGenerate(store, d, now.getTime(), boom);
    const prog = launch(store, now.getTime(), () => assert.fail('the launch reported a failure')).prog!;
    const { view } = drawWeek(store, prog, now, { shown: null, picked: null }, true);
    const on = view.titles.filter((t) => t.active);
    assert.equal(on.length, 1, 'one title is lit');
    return { title: on[0]!.title, empty: !view.days!.cards.length && !view.days!.rest, week: currentWeek(prog, midnight(now)) };
  });
}
const race = (id: string, raceDate: string): Partial<Draft> => ({ primaryPath: 'event', liftingFocus: 'support_strength', cardioTypes: ['run'], eventTargeted: true, raceDate,
  cardioGoals: { run: { id, label: id, mileBestMins: '8', mileBestSecs: '00', baseline: '5 mi', baselineDist: '5' } } });
const strength = (startDate: string): Partial<Draft> => ({ primaryPath: 'body', liftingFocus: 'strength', cardioTypes: [], cardioGoals: {}, startDate });

test('after Generate the app hands This Week no week of its own, so the title is the launch\'s', () => {
  for (const f of ['App.tsx', 'this-week/ThisWeek.tsx', 'wizard/wizard-screen.ts']) {
    const text = readFileSync(new URL('../../frontends/native/src/' + f, import.meta.url), 'utf8');
    assert.ok(text.length > 1000, f + ' was read');
    assert.doesNotMatch(text, /landingTitle|hand\.land\b|\bland\?:/, f);
  }
});

describe('This Week after Generate, by the calendar', () => {
  // 2026-08-31 is a Monday. The 5K and 10K plans are 8 weeks, the half 14, the marathon 18.
  const ROWS: [string, string, Partial<Draft>, string, number][] = [
    ['a half six weeks out is joined in week 8', '2026-08-31', race('run_half', '2026-10-18'), 'Week 8', 8],
    ['a 5K four weeks out is joined in week 5', '2026-08-31', race('run_5k', '2026-09-27'), 'Week 5', 5],
    ['a 10K joined on the Friday of the same week', '2026-09-04', race('run_10k', '2026-09-27'), 'Week 5', 5],
    ['a marathon twelve weeks out is joined in week 7', '2026-08-31', race('run_marathon', '2026-11-22'), 'Week 7', 7],
    ['the half made on the Sunday that ends week 8: the title that Sunday begins', '2026-09-06', race('run_half', '2026-10-18'), 'Week 9', 8],
    ['a start date three weeks back', '2026-08-31', strength('2026-08-10'), 'Week 4', 4],
    ['a start left blank', '2026-08-31', strength(''), 'Week 1', 1],
    ['a half whose plan has not begun', '2026-08-31', race('run_half', '2027-01-31'), 'Week 1', 1],
    ['a start two weeks out', '2026-08-31', strength('2026-09-14'), 'Week 1', 1],
  ];
  for (const [what, today, draft, title, week] of ROWS) test(`${what}: ${title}`, () => {
    const got = made(today, draft);
    assert.deepEqual([got.title, got.week], [title, week]);
    if (week > 1) assert.equal(got.empty, false, 'the day in view holds a session or a rest day, never "No sessions"');
  });
});
