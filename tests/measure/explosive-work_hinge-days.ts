// Where does explosive work land on a day led by a hinge, and what does each injury plan still print? Read only.
//   cd tests && node --no-warnings measure/explosive-work_hinge-days.ts
//   IA_CORE_ENGINE=<folder of an engine> runs it on another release (tests/support/core-engine.ts).
// Oracle: the two name lists below are typed by hand, never read off the engine.
import { createRequire } from 'node:module';
import type { Cfg } from '@ia/core';
import { loadCore, fixtures } from '../support/core-engine.ts';

const require = createRequire(import.meta.url);
const L = require('../lattice193.js') as { EQUIP: string[]; EXPER_FULL: string[]; SEEDS_WIDE: number[] };
const EXPLOSIVE = /slam|swing|jump|burpee|mountain climber|skater|bounds|pogo|high knees|thruster|\bclean\b|snatch|jerk|wall ball|plyo|rotary toss/i;
const HINGE = /deadlift|good morning/i;
const FOCI = ['strength', 'hypertrophy', 'fatloss', 'balanced', 'support_strength', 'support_athletic', 'support_prevention'];
const IA = loadCore();
const clean = (s: unknown) => String(s ?? '').replace(/<svg[\s\S]*?<\/svg>\s*/g, '').trim();
type Sec = { label?: string; items?: { name?: string }[] };
const days = (cfg: Record<string, unknown>) => {
  const p = IA.buildProgram(cfg as unknown as Cfg) as unknown as { weeks: Record<string, Record<string, { sections?: Sec[]; title?: string }>> };
  return Object.entries(p.weeks).flatMap(([w, wk]) => Object.entries(wk).map(([d, day]) => ({ w, d, title: day.title, secs: (day.sections ?? []).map((s) => ({ label: clean(s.label), names: (s.items ?? []).map((i) => clean(i.name)) })) })));
};
const grid = (focus: string, injury: unknown = null) => L.EQUIP.flatMap((equipment) => L.EXPER_FULL.flatMap((experience) => L.SEEDS_WIDE.map((seed) => ({ ...fixtures.HALF_MANNY, liftingFocus: focus, equipment, experience, seed, injury }))));
const top = (m: Record<string, number>) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([n, c]) => `${n} ${c}`).join(', ') || 'none';

console.log('A. healthy: days whose Main is a hinge, and those that also hold an explosive move (54 programs a focus)');
for (const f of FOCI) {
  let n = 0, hit = 0; const names: Record<string, number> = {};
  for (const c of grid(f)) for (const x of days(c)) {
    if (!x.secs.some((s) => /^Main/.test(s.label) && HINGE.test(s.names[0] ?? ''))) continue;
    n++; const e = x.secs.flatMap((s) => s.names).filter((k) => EXPLOSIVE.test(k));
    if (e.length) hit++; e.forEach((k) => { names[k] = (names[k] ?? 0) + 1; });
  }
  console.log(`  ${f}: ${hit}/${n} | ${top(names)}`);
}
console.log('B. each injury plan, Injury Prevention and Athletic Support (108 programs): programs and items still explosive, days left with no section');
for (const region of ['lowback', 'hip', 'knee', 'ankle', 'calf', 'shoulder', 'elbow']) for (const tier of ['protect', 'workaround']) {
  let p = 0, hit = 0, items = 0, press = 0, empty = 0, oneItem = 0, lift = 0; const names: Record<string, number> = {};
  for (const f of ['support_prevention', 'support_athletic']) for (const c of grid(f, { region, tier })) {
    p++; let h = 0;
    for (const x of days(c)) {
      const all = x.secs.flatMap((s) => s.names); if (x.title !== 'Rest') { lift++; if (!all.length) empty++; else if (all.length === 1) oneItem++; }
      for (const k of all) { if (EXPLOSIVE.test(k)) { h++; names[k] = (names[k] ?? 0) + 1; } if (/push press/i.test(k)) press++; }
    }
    items += h; if (h) hit++;
  }
  console.log(`  ${region}/${tier}: ${hit}/${p} programs, ${items} items, push press ${press}, empty days ${empty}/${lift}, one item ${oneItem} | ${top(names)}`);
}
