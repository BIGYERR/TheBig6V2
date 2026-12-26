// Move a session here, on the rest sheet (D303 P-MOVEUNTOUCHED and D309 P-MOVEWARN, docs/decisions/rest-sheet.md;
// 1.6.0). Move offers only a session with nothing saved on it: no completion, no logged field, no set draft, no
// snapshot, no part skipped, no lift logged against its day. The spacing warning leaves out the day the session
// leaves, which becomes the rest.
//
// One test here guards behaviour that must not change: with nothing logged, Move offers what it did before 1.6.0.
// Every other test is red on 1.5.0.
//
// Every expected value is typed by hand from the rulings' Expected lines. The programs are the ten seeded ones, each
// made by the wizard's own build on 2026-08-29 (New York) and handed back by the app's own launch, as the rulings'
// measure made them (tests/measure/day-edits_native-recheck.ts).
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { PROGRAMS } from '../support/programs.ts';
import { ORDER, TestPhone as Phone } from '../support/test-phone.ts';
import { dayRegion, restMoveCollisions } from '../../frontends/native/src/rest-sheet/rest-sheet-model.ts';

const J = JSON.stringify;
const NAMES = Object.keys(PROGRAMS);

describe('Move offers only a session with nothing saved on it (D303)', () => {
  test('HALF_MANNY week 1, one lift logged on Monday and no status: Wednesday\'s Move offers tue, thu, fri, sat, not mon', () => {
    const P = new Phone(PROGRAMS[NAMES[0]!]);
    P.launch(P.at(1, 'mon', 18));
    assert.ok(P.logFirstLift(1, 'mon', P.at(1, 'mon', 18)));
    P.launch(P.at(1, 'wed', 9));
    assert.equal(P.prog.weeks[1].wed.rest, true, 'Wednesday is the week\'s rest day');
    assert.deepStrictEqual(P.move(1, 'wed').rows.map((r) => r.day), ['tue', 'thu', 'fri', 'sat']);
  });

  test('HALF_MANNY week 1 with nothing logged anywhere: Move offers mon, tue, thu, fri, sat, as before', () => {
    const P = new Phone(PROGRAMS[NAMES[0]!]);
    P.launch(P.at(1, 'wed', 9));
    assert.deepStrictEqual(P.move(1, 'wed').rows.map((r) => r.day), ['mon', 'tue', 'thu', 'fri', 'sat']);
  });
});

describe('the spacing warning leaves out the day the session leaves (D309)', () => {
  // The ruling's walk counted 703 moves on the page; the Expo app's own walk counts 719, 204 of them warned today and
  // 159 naming only the leaving day (tests/measure/day-edits_native-recheck.md, D309). 204 less 159 is 45.
  // D358 (v1.7.0) makes it 43: marathon week 11's deadlift Tuesday lost its jump, so it reads as the pull day it is and no
  // longer as a second leg day beside Friday's (read off both releases, move by move: two warnings go, none comes).
  // D362 (v1.12.0) makes it 715 and 41: the crossfit marathon's Saturdays of weeks 13 and 14, the day before a long run,
  // are one press and one row, which is no region (it takes two of one). Two moves a week go; one of each two had warned.
  test('every rest day of every week of the ten programs, against every training day of its week with a region: 715 moves, 41 warned, none naming the leaving day', () => {
    let moves = 0, warned = 0, leaving = 0;
    for (const c of Object.values(PROGRAMS)) {
      const P = new Phone(c);
      const g = P.launch(P.at(1, 'mon', 7));
      for (let w = 1; w <= g.totalWeeks; w++) {
        const wk = g.weeks[w];
        for (const rest of ORDER) {
          if (!wk[rest] || !wk[rest].rest) continue;
          for (const src of ORDER) {
            const d = wk[src];
            if (!d || d.rest || !dayRegion(d)) continue;
            moves++;
            const col = restMoveCollisions(g, w, rest, d, src).map((x) => x.day);
            if (col.length) warned++;
            if (col.includes(src)) leaving++;
          }
        }
      }
    }
    assert.deepStrictEqual({ moves, warned, leaving }, { moves: 715, warned: 41, leaving: 0 });
  });

  test('on the sheet: Tuesday\'s session picked onto HALF_MANNY\'s Wednesday names no Tuesday', () => {
    const P = new Phone(PROGRAMS[NAMES[0]!]);
    P.launch(P.at(1, 'wed', 9));
    const v = P.move(1, 'wed', 'tue');
    assert.ok(!v.warn || !/Tuesday/.test(v.warn.sub), J(v.warn));
  });
});
