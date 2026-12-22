// D358 over the whole lattice: every focus, tier of gear and experience on three seeds, healthy (378 programs) and under
// each of the nine plans that hold no explosive work (3,402). A sample runs in tests/integration/explosive-work.test.ts.
// Oracle: the hand typed name lists of tests/support/explosive-work.ts.
import assert from 'node:assert/strict';
import { test } from 'vitest';
import * as E from '../support/explosive-work.ts';

test('378 healthy programs: no day led by a hinge holds explosive work', () => {
  const rows = E.healthy(E.SEEDS), bad: string[] = [];
  assert.equal(rows.length, 378);   // 7 focuses x 6 tiers x 3 experiences x 3 seeds
  let hinge = 0;
  for (const c of rows) for (const [k, day] of E.days(E.build(c.cfg))) {
    if (E.isHingeDay(day)) hinge++;
    E.onHingeDay(day).forEach((n) => bad.push(`${c.tag} ${k}: ${n}`));
  }
  assert.equal(hinge, 3480);   // two locked focuses at 540 and five at 480, as the measure counted them
  assert.deepStrictEqual(bad, []);
});

for (const [region, tier] of E.NO_EXPLOSIVE) {
  test(`378 programs, ${region} ${tier}: no explosive work on any day, and no push press on a lower back`, () => {
    const rows = E.injured(region, tier, E.SEEDS, E.ALL_FOCI), bad: string[] = [];
    assert.equal(rows.length, 378);
    for (const c of rows) for (const [k, day] of E.days(E.build(c.cfg))) for (const n of E.names(day)) {
      if (E.EXPLOSIVE.test(n) || (region === 'lowback' && /push press/i.test(n))) bad.push(`${c.tag} ${k}: ${n}`);
    }
    assert.deepStrictEqual(bad, []);
  });

  // Protecting a hip already drops every hinge, so its pull days have opened on the rows since before D358.
  if (region === 'hip' && tier === 'protect') continue;
  test(`378 programs, ${region} ${tier}: every pull day opens on a lead lift, and holds a movement`, () => {
    // On most plans this guards behaviour that must not change; around a hip, 1.6.0 lost the lead without a barbell.
    // A filter that takes a day's lead away leaves a card with nothing but words: read the lead, never a count of sections.
    const bad: string[] = [];
    let pulls = 0;
    for (const c of E.injured(region, tier, E.SEEDS, E.ALL_FOCI)) for (const [k, day] of E.days(E.build(c.cfg))) {
      if (!/^(Pull|Posterior Chain)$/.test(day.title ?? '')) continue;
      pulls++;
      if (!E.hasLead(day) || E.moves(day).length === 0) bad.push(`${c.tag} ${k}`);
    }
    assert.ok(pulls > 3000, 'pull days read: ' + pulls);
    assert.deepStrictEqual(bad, []);
  });
}
