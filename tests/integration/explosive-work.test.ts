// Explosive work and a tired or hurt back (D358, P-FRESHBACK; docs/decisions/explosive-work.md).
//   The hinge day: nothing explosive on a day led by a deadlift, and nothing comes back in its place.
//   The injury plans: every protect plan, and working around a lower back or a hip, print no explosive work.
//   An athlete already mid program gets both on the next launch.
// The whole lattice runs in tests/sweeps/explosive-work.test.ts.
//
// Oracles: the names are typed in tests/support/explosive-work.ts and the cards here, by hand from the ruling's grid. The
// engine's own list (_isExplosive) is never asked. Seeds are pinned.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { _swapInjuryOK } from '@ia/core/engine/swap-prefs.ts';
import type { StoredProgram } from '@ia/core/engine/state-refresh.ts';
import { liveProgram } from '../../frontends/native/src/this-week/week-screen.ts';
import { fixtures } from '../support/core-engine.ts';
import * as E from '../support/explosive-work.ts';

const HM = fixtures.HALF_MANNY;
const card = (over: Record<string, unknown>, w: number, d: string) => E.lines(E.build({ ...HM, ...over }).weeks[w]![d]!);

test('the oracle fires: a deadlift day ending in slams is caught, the same slams on a press day are not', () => {
  const day = (main: string) => ({ sections: [{ label: 'Main — ' + main, items: [{ name: main, detail: '' }] }, { label: 'Pull', items: [{ name: 'Ball slams', detail: '' }] }] });
  assert.deepStrictEqual(E.onHingeDay(day('Deadlift')), ['Ball slams']);
  assert.deepStrictEqual(E.onHingeDay(day('Kettlebell single-leg deadlift')), ['Ball slams']);
  assert.deepStrictEqual(E.onHingeDay(day('Dumbbell bench press')), []);
});

describe('a day led by a hinge holds no explosive work', () => {
  test('the shape that was reported: deadlift, barbell row with chinups, dumbbell row, and no ball slams after them', () => {
    assert.deepStrictEqual(card({ seed: 1003 }, 2, 'mon'), [
      'Main — Deadlift: Deadlift 3×12 — RPE 6.5 (leave ~4 reps in reserve), ramp up with 2–3 warmup sets, 3 min rest',
      'Pull superset A (superset): Barbell row 2×6–10 @ RPE 7 | Chinups 2 sets — RPE 7 (leave 3 or more in reserve)',
      'Pull: Dumbbell row 2×8–12 each @ RPE 7',
    ]);
  });

  test('every focus, every tier of gear, every experience: no hinge day of the program holds one', () => {
    let hingeDays = 0;
    const bad: string[] = [];
    for (const c of E.healthy([1013])) for (const [k, day] of E.days(E.build(c.cfg))) {
      if (!E.isHingeDay(day)) continue;
      hingeDays++;
      E.onHingeDay(day).forEach((n) => bad.push(`${c.tag} ${k}: ${n}`));
    }
    assert.ok(hingeDays > 1000, 'hinge days read: ' + hingeDays);
    assert.deepStrictEqual(bad, []);
  });

  test('nothing comes back in its place: where the budget had cut the row to keep the jump, the row stays cut', () => {
    // minimal, beginner's gear, intermediate, seed 1013, week 11 Monday: taken out at the draw, a dumbbell row came back.
    const names = card({ equipment: 'minimal', seed: 1013 }, 11, 'mon').join(' ');
    assert.doesNotMatch(names, /Jump squats|Dumbbell row/);
    assert.match(names, /^Main — /);
  });

  test('guards behaviour that must not change: power work still leads a day with no heavy hinge', () => {
    // An 8:00 mile: week 1's 6K (D357) is 3.7 x 10:30 = 39 minutes, under the 45 where a long run's day drops its power work
    // (D18). At his own 10:30 it is 49.
    const run = { ...HM.cardioGoals!.run, mileBestMins: '8', mileBestSecs: '00' };
    assert.deepStrictEqual(card({ cardioGoals: { ...HM.cardioGoals, run } }, 1, 'sat')[0], 'Power — explosive first: Kettlebell swing 4×10 — fast and crisp, 60s rest');
  });
});

describe('the injury plans that hold no explosive work', () => {
  for (const [region, tier] of E.NO_EXPLOSIVE) {
    test(`${region}, ${tier}: none on any day of the program`, () => {
      let items = 0;
      const bad: string[] = [];
      for (const c of E.injured(region, tier, [1013])) for (const [k, day] of E.days(E.build(c.cfg))) for (const n of E.names(day)) {
        items++;
        if (E.EXPLOSIVE.test(n)) bad.push(`${c.tag} ${k}: ${n}`);
      }
      assert.ok(items > 5000, 'items read: ' + items);
      assert.deepStrictEqual(bad, []);
    });
  }

  test('without a barbell the pull day keeps its lead: a plain hinge stands where the swing led', () => {
    // minimal gear, shoulder protect, seed 76308: a swing led the pull days, and the race week Monday was its primer alone.
    const over = { equipment: 'minimal', experience: 'beginner', seed: 76308, injury: { region: 'shoulder', tier: 'protect' } };
    assert.match(card(over, 14, 'mon')[0]!, /^Primer — Kettlebell single-leg deadlift: Kettlebell single-leg deadlift 2 sets/);
  });

  test('a lower back prints no push press on either setting, and a healthy program still does', () => {
    const presses = (over: Record<string, unknown>) => E.days(E.build({ ...HM, ...over })).flatMap(([, d]) => E.names(d)).filter((n) => /push press/i.test(n)).length;
    assert.ok(presses({}) > 0, 'the healthy control');
    assert.equal(presses({ injury: { region: 'lowback', tier: 'protect' } }), 0);
    assert.equal(presses({ injury: { region: 'lowback', tier: 'workaround' } }), 0);
  });

  test('a medicine ball throw becomes the slow rotation, so the core block keeps its two moves', () => {
    const core = card({ equipment: 'commercial', experience: 'beginner', seed: 1013, injury: { region: 'shoulder', tier: 'protect' } }, 1, 'mon').at(-1);
    assert.equal(core, ': Standing torso rotations (slow) 2×6–10 each @ RPE 6–7 | Cable woodchoppers 3×12 each');
  });

  test('a row left alone when its jump leaves keeps the two sets of Injury Prevention, not three', () => {
    assert.ok(card({ equipment: 'minimal', seed: 1013, injury: { region: 'elbow', tier: 'protect' } }, 1, 'mon')
      .includes('Pull: Kettlebell single-arm row 2×10 each — hold RPE 7, three in the tank'));
  });

  test('guards behaviour that must not change: working around a knee keeps the kettlebell swing, which lands nothing', () => {
    const p = E.build({ ...HM, injury: { region: 'knee', tier: 'workaround' } });
    assert.ok(E.days(p).some(([, d]) => E.names(d).includes('Kettlebell swing')));
  });
});

describe('the swap sheet cannot bring one back (_swapInjuryOK, the injury test every offer passes)', () => {
  const MOVES = ['Ball slams', 'Kettlebell swing', 'Broad jumps', 'Burpees', 'Mountain climbers', 'Jump squats'];
  const allowed = (injury: object | null) => MOVES.filter((n) => _swapInjuryOK(n, { ...HM, injury } as never));

  test('refused under every plan that holds no explosive work; a healthy athlete is refused none', () => {
    assert.deepStrictEqual(allowed(null), MOVES);
    for (const [region, tier] of E.NO_EXPLOSIVE) assert.deepStrictEqual(allowed({ region, tier }), [], region + ' ' + tier);
  });

  test('a push press is refused for a lower back, and offered to a healthy athlete', () => {
    const ok = (injury: object | null) => _swapInjuryOK('Barbell push press', { ...HM, injury } as never);
    assert.deepStrictEqual([ok(null), ok({ region: 'lowback', tier: 'protect' }), ok({ region: 'lowback', tier: 'workaround' })], [true, false, false]);
  });
});

describe('an athlete already mid program', () => {
  // The program as an older release stored it: ball slams at the end of the weeks 2 and 3 Mondays. Today is the Tuesday
  // of week 2, whose Monday is trained.
  const stored = (): StoredProgram => {
    const p = JSON.parse(JSON.stringify(E.build({ ...HM, seed: 1003 }))) as StoredProgram;
    for (const w of [2, 3]) (p.weeks[w]!['mon'] as unknown as E.Day).sections!.push({ label: 'Old', items: [{ name: 'Ball slams', detail: '2×10' }] });
    return Object.assign(p, { id: 'p1', name: 'Mine', created: 5, startDate: '2027-01-04', overlays: [] });
  };
  const quiet = { overlay: () => {}, freeze: () => {}, rebuild: () => {} };
  const launch = (p: StoredProgram, extra: Record<string, string> = {}) =>
    liveProgram(memoryStore({ ia_active: 'p1', ia_programs: JSON.stringify([p]), ...extra }), new Date(2027, 0, 12, 9).getTime(), quiet) as unknown as E.Prog;

  test('the next launch takes the slams off the Monday ahead', () => {
    assert.deepStrictEqual(E.onHingeDay(stored().weeks[3]!['mon'] as unknown as E.Day), ['Ball slams'], 'stored with them');
    assert.deepStrictEqual(E.onHingeDay(launch(stored()).weeks[3]!['mon']!), []);
  });

  test('guards behaviour that must not change: a Monday already trained stays as it was trained', () => {
    const p = stored();
    const live = launch(p, { ia_hist_p1: JSON.stringify({ w2_mon: p.weeks[2]!['mon'] }) });
    assert.deepStrictEqual(E.onHingeDay(live.weeks[2]!['mon']!), ['Ball slams']);
  });

  test('a lower back marked today takes them off the week ahead too, on both settings', () => {
    for (const tier of ['protect', 'workaround']) {
      const p = stored();
      p.overlays = [{ id: 'o1', type: 'injury', patch: { injury: { region: 'lowback', tier } }, from: '2027-01-12', to: null, created: new Date(2027, 0, 12, 8).getTime() }] as never;
      const live = launch(p);
      const ahead = Object.values(live.weeks[3]!).flatMap((d) => E.names(d));
      assert.ok(ahead.length > 20, 'week 3 is read');
      assert.deepStrictEqual(ahead.filter((n) => E.EXPLOSIVE.test(n) || /push press|^Deadlift$/i.test(n)), [], tier);
    }
  });
});
