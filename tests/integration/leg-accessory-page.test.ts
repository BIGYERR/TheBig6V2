// The leg accessory slot on the old page's render surfaces (D88, D94, D95): what the page's own card builders drew of
// a Leg isolation section. These two tests stood in integration/leg-accessory.test.ts, whose other tests are the
// engine's and now run from core alone (the test ledger, Post-v1.1.0, MIGRATION.md section 6, decision 24). They boot
// the page and go with it at the delete step; tests/measure/rn-migration_test-ledger.md names what stands in for them.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { loadApp, pinClock } from '../support/app.ts';
import * as LA from '../support/leg-accessory.ts';
import type { Day, Section } from '@ia/core';
import { CLOCK } from '../support/session-budget.ts';

const { clone, SECTION } = LA;

// ── the render surfaces ──────────────────────────────────────────────────────────────────────────────────────────
// Per tier, the first config in lattice order that opens a Leg isolation section, and the first that opens a core
// section (14 days).
const R = loadApp({ dom: true });
pinClock(R, CLOCK);
const renderDays: { tier: string; sec: Section; day: Day }[] = [];
{
  const seen: Record<string, number> = {};
  for (const c of LA.fullLattice()) {
    if (renderDays.length >= LA.TIERS_PLUS.length * 2) break;
    if (seen[c.tier] && seen['core_' + c.tier]) continue;
    const p = R.buildProgram(clone(c.cfg));
    for (const cell of LA.trainingDays(p)) {
      for (const s of cell.day.sections || []) {
        if ((s.label || '') === SECTION && !seen[c.tier]) { seen[c.tier] = 1; renderDays.push({ tier: c.tier, sec: s, day: cell.day }); }
      }
      if (!seen['core_' + c.tier] && (cell.day.sections || []).some((s) => s.core)) {
        seen['core_' + c.tier] = 1;
        renderDays.push({ tier: c.tier + ' (core day)', sec: cell.day.sections.filter((s) => s.core)[0], day: cell.day });
      }
    }
  }
}
// buildExItem writes one name slot per item: ex-name for a live row, ex-skipped-name for a struck one.
const slotText = (h: unknown): string[] => [...String(h).matchAll(/<span class="ex-(?:skipped-)?name">([\s\S]*?)<\/span>/g)].map((m) => m[1].replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim());
const sectionsHTML = (sec: Section): string => { R.ctx.__SEC = [sec]; return String(R.eval('buildSectionsHTML(__SEC,0)')); };

test('on the four render surfaces every item reaches the card as its own row with a name, and the 25-second hold prints', () => {
  // C1, C3 (and a throw on any surface fails the test)
  assert.equal(renderDays.length, 14);
  let rows = 0, items = 0, blank = 0, dose = 0;
  for (const rd of renderDays) {
    R.ctx.__DAY = rd.day;
    for (const code of ['sessionLogProgress(__DAY)', 'sessionTimeEst(__DAY)', 'buildHeroPreview(__DAY)']) R.eval(code);
    const h = sectionsHTML(rd.sec);
    assert.ok(!/undefined/i.test(h), rd.tier + ' prints "undefined"');
    if (/wall sit/i.test(h) && new RegExp(LA.HOLD_DOSE_SEC + '\\s*sec', 'i').test(h)) dose++;
    const names = slotText(h);
    rows += names.length; items += (rd.sec.items || []).length; blank += names.filter((n) => !n).length;
  }
  assert.ok(rows > 0);
  assert.equal(rows, items);
  assert.equal(blank, 0);
  assert.ok(dose > 0);
});

test('the blank-row detector is not blind: a nameless second item renders as a blank row', () => {
  // C2
  const rd = renderDays.find((d) => d.sec && (d.sec.items || []).length > 0)!;
  const probe = Object.assign({}, rd.sec, { items: (rd.sec.items || []).slice(0, 1).concat([{ name: undefined as unknown as string, detail: '3×12' }]) });
  const got = slotText(sectionsHTML(probe));
  assert.equal(got.length, 2);
  assert.equal(got.filter((n) => !n).length, 1);
});
