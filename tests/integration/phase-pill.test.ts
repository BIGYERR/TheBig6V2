// This Week's phase pill reads the weeks the plan names (D355 P-PHASEPLAN, docs/decisions/this-week.md; 1.6.0, with
// Mario's two changes of 2026-12-20). On a cardio goal: a week the plan names a cutback reads "↓ Recovery Week", one it
// names its peak "Phase 3 · Peak", one it names a taper phase 4's taper words; a week where only the lifting deloads
// reads its cardio phase. A test goal keeps today's pill. Every phase title joins its parts with the middle dot.
//
// Every pill is typed by hand: the ruling's after grid (tests/measure/this-week_phase-label-after.md) with Mario's
// changes, the length split's arithmetic written beside each week it decides. The programs are the ten seeded ones on
// a test phone (support/test-phone.ts).
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { PROGRAMS } from '../support/programs.ts';
import { TestPhone } from '../support/test-phone.ts';
import { drawWeek } from '../../frontends/native/src/this-week/week-screen.ts';

const byName = (start: string) => Object.entries(PROGRAMS).find(([n]) => n.startsWith(start))![1];
/** Every week's pill on a program, its words as the athlete reads them (the race flag's icon left out). */
const pills = (cfg: unknown): string[] => {
  const P = new TestPhone(cfg);
  const g = P.launch(P.at(1, 'mon', 7));
  const out: string[] = [];
  for (let w = 1; w <= g.totalWeeks; w++) out.push(drawWeek(P.store, g, new Date(P.at(1, 'mon', 7)), { shown: w, picked: 1 }, false).view.pill.html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim());
  return out;
};
const B = 'Phase 1 · Base', BU = 'Phase 2 · Build', PK = 'Phase 3 · Peak', REC = '↓ Recovery Week';

describe('the phase pill reads the weeks the plan names (D355)', () => {
  test('HALF_MANNY\'s 14 weeks: the lifting deloads of weeks 4 and 8 read their phase, the named cutback of week 10 reads Recovery Week', () => {
    // 14 weeks: (w − 1)/14 under 0.30 is Base (weeks 1 to 5), under 0.60 Build (6 to 9), under 0.82 Peak (10 to 12).
    // D357 swaps weeks 10 and 12: the cutback is week 10, and week 12 is the dress rehearsal, which reads its phase.
    assert.deepStrictEqual(pills(byName('half-manny')), [B, B, B, B, B, BU, BU, BU, BU, REC, PK, PK, 'Race Taper', 'Race Week']);
  });

  test('the seeded marathon: weeks 4, 7, 8, 12, 13, 14, 15 and 16 as ruled', () => {
    const p = pills(byName('marathon'));
    // 18 weeks: week 8 is 7/18 = 0.39, Build; week 12 is 11/18 = 0.61, Peak.
    assert.deepStrictEqual([4, 7, 8, 12, 13, 14, 15, 16].map((w) => [w, p[w - 1]]), [
      [4, REC], [7, REC], [8, BU], [12, PK], [13, REC], [14, PK], [15, 'Phase 4 · Taper'], [16, 'Phase 4 · Taper'],
    ]);
    assert.deepStrictEqual([1, 9].map((w) => p[w - 1]), ['Phase 1 · Foundation', BU]);
  });

  test('the 5K\'s week 6, the plan\'s named peak, reads Peak', () => {
    assert.deepStrictEqual(pills(byName('5k race')), [B, B, B, BU, BU, PK, 'Race Taper', 'Race Week']);
  });

  test('swim 500, a cardio goal: the lifting deloads of weeks 4 and 8 read their phase', () => {
    const p = pills(byName('swim 500'));
    // 12 weeks, no taper: week 4 is 3/12 = 0.25, Base; week 8 is 7/12 = 0.58, Build.
    assert.deepStrictEqual([p[3], p[7]], [B, BU]);
  });

  test('a test goal keeps today\'s pill, the dash gone: the 1.5 mile test goal\'s deloads read Recovery Week', () => {
    // 11 weeks, no taper: Base to week 4 (3/11 = 0.27), Build to week 7 (6/11 = 0.55), Peak to week 10 (9/11 = 0.818,
    // under 0.82), and week 11 (10/11 = 0.91) Peak & Hold.
    for (const name of ['1.5 mile test goal, minimal', '1.5 mile test goal, commercial']) {
      assert.deepStrictEqual(pills(byName(name)), [B, B, B, REC, BU, BU, BU, REC, PK, PK, 'Phase 4 · Peak & Hold'], name);
    }
  });

  test('no pill on any week of the ten programs holds a dash', () => {
    for (const cfg of Object.values(PROGRAMS)) for (const t of pills(cfg)) assert.ok(!/—/.test(t), t);
  });
});
