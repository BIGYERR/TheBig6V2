// Carried from frontends/app/test/unit/sheet-marks.test.ts (the test ledger, Post-v1.1.0, MIGRATION.md section 6, decision 24):
// the same assertions, run on the Expo app's copy of the model (frontends/native/src/day-detail/sheet-marks-model.ts),
// which tests/unit/native-*.test.ts hold equal to the Angular file to the byte while that file is in the repo.
// The session sheet's small marks (src/app/screens/day-detail/sheet-marks-model.ts, architecture phase E), against the
// legacy modTagsHTML, wildcardTagHTML and _benchStripHTML they replace. Every expected value is typed here from the
// legacy builders.
import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { benchNotes, modTags, wildcardSub } from '../../frontends/native/src/day-detail/sheet-marks-model.ts';

describe('the session sheet\'s marks', () => {
  it('colors each tag from its palette, names it from its label, leaves rest out, and falls back for a tag with no color', () => {
    const pal = { run: ['var(--run)', 'rgba(var(--run-rgb),0.15)'] as const };
    const meta = { run: { label: 'Run' }, test: { label: 'Test Week' } };
    assert.deepEqual(modTags(['run', 'rest', 'test', 'odd'], pal, meta), [
      { label: 'Run', color: 'var(--run)', bg: 'rgba(var(--run-rgb),0.15)' },
      { label: 'Test Week', color: 'var(--mark)', bg: 'rgba(var(--mark-rgb),0.12)' },
      { label: 'odd', color: 'var(--mark)', bg: 'rgba(var(--mark-rgb),0.12)' },
    ]);
    assert.deepEqual(modTags(undefined, pal, meta), []);
  });

  it('says the session is still on the board under a Wildcard, or that it adds to the streak on a rest day, and nothing without one', () => {
    assert.equal(wildcardSub(true, { title: 'Push' }), 'Push is still on the board.');
    assert.equal(wildcardSub(true, null), 'Your session is still on the board.');
    assert.equal(wildcardSub({ title: 'x' }, { rest: true, title: 'Rest' }), 'Rest day. It adds to your streak.');
    assert.equal(wildcardSub(null, { title: 'Push' }), null);
  });

  it('strips nothing on a session that is not a retest, says when week 1 was never logged, and reads the change at the same effort', () => {
    const clock = (s: number) => `<${Math.round(s)}>`;
    assert.deepEqual(benchNotes({ subtype: 'Long Run' }, () => null, clock), []);
    assert.deepEqual(benchNotes({ subtype: 'Benchmark Run — Retest', week: 6 }, () => null, clock), [
      { lead: null, text: 'No week 1 benchmark was logged — today’s result becomes your baseline for the next block. Run it exactly as written.' },
    ]);
    const base = { dist: 2.5, mins: 20, sec: 480 };
    const at = (now: { dist: number; mins: number; sec: number } | null) => (w: number | undefined) => (w === 1 ? base : w === 6 ? now : null);
    const baseNote = { lead: 'Week 1 baseline:', text: ' 2.5 mi in 20 min — <480>/mi. Same even effort today; the distance difference is your gain.' };
    assert.deepEqual(benchNotes({ subtype: 'Benchmark Run — Retest', week: 6 }, at(null), clock), [baseNote]);
    // 480 − 452 = 28 s/mi faster; 480 − 484 = −4, within 5 of even; 480 − 500 = 20 s/mi slower.
    assert.deepEqual(benchNotes({ subtype: 'Benchmark Run — Retest', week: 6 }, at({ dist: 2.65, mins: 20, sec: 452 }), clock)[1],
      { lead: 'Retest:', text: ' 2.65 mi — <452>/mi. 28 sec/mi FASTER at the same effort. The aerobic engine grew — the block worked.' });
    assert.match(benchNotes({ subtype: 'Benchmark Run — Retest', week: 6 }, at({ dist: 2.48, mins: 20, sec: 484 }), clock)[1]!.text, / Even with week 1 — fitness held/);
    assert.match(benchNotes({ subtype: 'Benchmark Run — Retest', week: 6 }, at({ dist: 2.4, mins: 20, sec: 500 }), clock)[1]!.text, /20 sec\/mi slower at the same effort\. An off day happens/);
  });
});
