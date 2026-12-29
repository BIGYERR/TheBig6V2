// What does I'm back do to a pace goal's paces, and is its pop-up true (docs/decisions/injury-overlays.md)?
//   cd tests && npm run measure -- measure/injury-overlays_pace-clock.ts
// Pace goals and race plans, an 8:00 mile, hurt from the Monday of every start week for 1, 2, 4 and 6 weeks, I'm back
// tapped through the app's own write. The right answer never asks the pace clock about the light week's `was`: it is the
// same program with the injury left on the list and ended the day before the tap, and the weeks by hand are the weeks hurt
// and the light week.
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { paceShiftMap } from '@ia/core/engine/state-overlays.ts';
import { refreshStoredProgram } from '@ia/core/engine/state-refresh.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import { imBackFromInjury } from '../../frontends/native/src/change-sheet/overlay-writes.ts';
type Any = any;
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], RACES = ['run_5k', 'run_10k', 'run_half', 'run_marathon'];
const cfg = (id: string, x: object, more: object = {}): Any => ({ name: 'M', primaryPath: 'event', cardioTypes: ['run'], cardioGoals: { run: { id, label: id, mileBestMins: '8', mileBestSecs: '00', ...x } }, eventTargeted: RACES.includes(id), liftingFocus: 'support_strength', experience: 'intermediate', ageBracket: '18-35', equipment: 'commercial', unit: 'lbs', restDays: ['wed'], days: ISO.filter((d) => d !== 'wed'), bench: 135, squat: 155, deadlift: 185, seed: 1013, ...more });
const iso = (n: number): string => new Date(Date.UTC(2026, 8, 7 + n)).toISOString().slice(0, 10), noon = (n: number): number => new Date(2026, 8, 7 + n, 12).getTime();
const loud = { overlay: (_: unknown, e: unknown) => { throw e; }, freeze: (e: unknown) => { throw e; }, rebuild: (e: unknown) => { throw e; } } as Any;
const med = (a: number[]): number => a.slice().sort((x, y) => x - y)[a.length >> 1] ?? NaN;
const runs = (p: Any, w: number): Any[] => ISO.map((d) => p.weeks[w]?.[d]?.cardio).filter((c) => c?.type === 'run');
const pace = (p: Any, w: number): string => runs(p, w).filter((c) => !c.hurt).map((c) => c.subtype + ' ' + (c.dose?.tgt ?? '')).join(' | ');
const clock = (s: number): string => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
const hurt = (tier: string, region: string, at: number, to: number | null = null): object => ({ id: 'a', type: 'injury', from: iso(at), to: to === null ? null : iso(to), patch: { injury: { region, tier } }, created: 1 });

const GOALS: [string, object][] = [['1 mi in 7:00', { targetDist: '1', targetMins: '7', targetSecs: '00' }], ['1.5 mi in 10:30', { targetDist: '1.5', targetMins: '10', targetSecs: '30' }], ['3 mi in 21:30', { targetDist: '3', targetMins: '21', targetSecs: '30' }]];
const by: Record<number, { n: number; before: number[]; after: number[]; right: number[]; wks: number; off: number; fast: number[] }> = {};
let missed = 0, cases = 0;
for (const [, g] of GOALS) for (const experience of ['beginner', 'intermediate', 'advanced']) {
  const c = cfg('run_pace_goal', g, { experience }), base = buildProgram(structuredClone(c)) as Any, tw: number = base.totalWeeks;
  const make = (overlays: object[]): Any => ({ ...structuredClone(base), id: 'p1', startDate: iso(0), overlays });
  for (const [region, tier] of [['lowback', 'workaround'], ['ankle', 'protect']] as const) for (const L of [1, 2, 4, 6]) for (let s = 1; s + L + 2 < tw; s++) {
    const at = s * 7, tap = at + L * 7, S = { store: memoryStore(), prog: make([hurt(tier, region, at)]) };
    const was = paceShiftMap(S.prog, noon(tap - 1))![tw]!;
    imBackFromInjury(S as Any, 'a', noon(tap), loud);
    const light = S.prog.overlays, now = refreshStoredProgram(memoryStore(), make(light), noon(tap), loud) as Any;
    const truth = make([hurt(tier, region, at, tap - 1), ...light.map(({ was: _, ...o }: Any) => o)]), want = refreshStoredProgram(memoryStore(), truth, noon(tap), loud) as Any;
    const b = (by[L] ??= { n: 0, before: [], after: [], right: [], wks: 0, off: 0, fast: [] }); cases++; b.n++;
    b.before.push(was); b.after.push(paceShiftMap(make(light), noon(tap))![tw]!); b.right.push(paceShiftMap(truth, noon(tap))![tw]!);
    if (paceShiftMap(truth, noon(tap))![tw] !== L + 1) missed++;
    for (let w = s + L + 2; w <= tw; w++) { b.wks++; if (pace(now, w) !== pace(want, w)) b.off++; runs(now, w).forEach((r, i) => { const o = runs(want, w)[i]; if (r.dose?.tgt && o?.dose?.tgt && /Interval/.test(r.subtype)) b.fast.push(o.dose.tgt - r.dose.tgt); }); }
  }
}
console.log('# The pace clock at I\'m back\n\n' + cases + ' cases: three pace goals, three levels, a lower back worked around and an ankle protected. Held: the weeks the clock stands still by the last week. The right answer against the weeks by hand (weeks hurt and the light week): ' + missed + ' wrong of ' + cases + '.\n\n| Weeks hurt | Cases | Held the day before the tap | Held the day after | Should be | Weeks after the light week whose paces are wrong | An interval asks for this much too fast, s/mi, median | worst |\n|---|---|---|---|---|---|---|---|');
for (const L of [1, 2, 4, 6]) { const b = by[L]!; console.log('| ' + [L, b.n, med(b.before), med(b.after), med(b.right), b.off + ' of ' + b.wks, med(b.fast), Math.max(...b.fast)].join(' | ') + ' |'); }

const c = cfg('run_pace_goal', GOALS[1]![1]), base = buildProgram(structuredClone(c)) as Any, mk = (o: object[]): Any => ({ ...structuredClone(base), id: 'p1', startDate: iso(0), overlays: o });
const S = { store: memoryStore(), prog: mk([hurt('workaround', 'lowback', 14)]) }, pop = (imBackFromInjury(S as Any, 'a', noon(35), loud) as Any).pop.opts.sub, light = S.prog.overlays;
const row = (p: Any): string => Array.from({ length: base.totalWeeks }, (_, i) => { const r = runs(p, i + 1).find((x) => /Interval/.test(x.subtype) && !x.hurt); return r?.dose?.tgt ? clock(r.dose.tgt) : ''; }).join(' | ');
console.log('\n## 1.5 mi in 10:30, 8:00 mile, hurt weeks 3 to 5, back in week 6: the interval pace\n\n| | ' + Array.from({ length: base.totalWeeks }, (_, i) => i + 1).join(' | ') + ' |\n|---|' + '---|'.repeat(base.totalWeeks) + '\n| no injury | ' + row(refreshStoredProgram(memoryStore(), mk([]), noon(35), loud)) + ' |\n| after the tap | ' + row(refreshStoredProgram(memoryStore(), mk(light), noon(35), loud)) + ' |\n| should be | ' + row(refreshStoredProgram(memoryStore(), mk([hurt('workaround', 'lowback', 14, 34), ...light.map(({ was: _, ...o }: Any) => o)]), noon(35), loud)) + ' |\n\nThe pop-up: ' + pop);

console.log('\n## "Full prescription the week after", race plans\n\n| Plan | Cases | Long run below the plan that week | Weeks until it is the plan\'s, median | worst | Another run below the plan that week |\n|---|---|---|---|---|---|');
for (const id of RACES) { const p = buildProgram(cfg(id, {})) as Any, tw: number = p.totalWeeks, mkR = (o: object[]): Any => ({ ...structuredClone(p), id: 'p1', startDate: iso(0), overlays: o }), plan = refreshStoredProgram(memoryStore(), mkR([]), noon(0), loud) as Any;
  const long = (q: Any, w: number): number => { const d = runs(q, w).find((x) => /^Long Run/.test(x.subtype))?.dose; return d ? d.mi ?? d.mins : 0; }, rest = (q: Any, w: number): string => runs(q, w).filter((x) => !/^Long Run/.test(x.subtype)).map((x) => x.subtype + JSON.stringify(x.dose)).join();
  let n = 0, low = 0, other = 0; const wk: number[] = [];
  for (const tier of ['workaround', 'protect']) for (const L of [1, 2, 4, 6]) for (let s = 1; s + L + 3 < tw; s++) { const Q = { store: memoryStore(), prog: mkR([hurt(tier, 'lowback', s * 7)]) }; imBackFromInjury(Q as Any, 'a', noon((s + L) * 7), loud);
    const q = refreshStoredProgram(memoryStore(), mkR(Q.prog.overlays), noon((s + L) * 7), loud) as Any, w0 = s + L + 3; n++; if (long(q, w0) < long(plan, w0) - 0.01) low++; if (rest(q, w0) !== rest(plan, w0)) other++;
    let last = s + L; for (let w = s + L + 1; w < tw; w++) if (long(q, w) < long(plan, w) - 0.01) last = w; wk.push(last - (s + L)); }
  console.log('| ' + [id, n, low, med(wk), Math.max(...wk), other].join(' | ') + ' |'); }
