// After I'm back, how much sooner does the long run meet the plan when a pain free answer lifts the step
// (docs/decisions/injury-overlays.md)?   cd tests && node --no-warnings measure/injury-overlays_pain-free.ts
// Four race plans, 8:00 mile, a lower back worked around 1, 2, 3, 4 and 6 weeks from every start week, the plan's long runs
// read off the built programs. The steps are worked out here by D370's rule, not by the engine. Now: the entry gate's step.
// x1.5 and x2: that step times 1.5 or 2 after each pain free long run from I'm back on. Jump: the plan in full from the
// second week back. Quarter: up to a quarter past the longest since the injury, or the gate's step when that is more.
// "Sore once": the quarter, with the second long run back answered Sore, which repeats the distance.
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], STEP: Record<string, number> = { run_5k: 0.5, run_10k: 1, run_half: 1, run_marathon: 1.5 };
const half = (x: number): number => Math.floor(x * 2 + 1e-9) / 2, med = (a: number[]): number => a.slice().sort((x, y) => x - y)[a.length >> 1]!, pc = (x: number): string => (x * 100).toFixed(0) + '%';
const planOf = (id: string): number[] => {
  const p: any = buildProgram({ name: 'M', primaryPath: 'event', cardioTypes: ['run'], cardioGoals: { run: { id, label: id, mileBestMins: '8', mileBestSecs: '00' } }, eventTargeted: true, liftingFocus: 'support_strength', experience: 'intermediate', ageBracket: '18-35', equipment: 'commercial', unit: 'lbs', restDays: ['wed'], days: ISO.filter((d) => d !== 'wed'), bench: 135, squat: 155, deadlift: 185, seed: 1013 } as never);
  const rec: number = ISO.map((d) => p.weeks[1][d]?.cardio).find((c) => /^Recovery/.test(c?.subtype)).dose.tgt;
  return Array.from({ length: Object.keys(p.weeks).length - 1 }, (_, i) => { const c = ISO.map((d) => p.weeks[i + 1][d]?.cardio).find((x) => /^Long Run/.test(x?.subtype)); return c.dose.k === 'dist' ? c.dose.mi : c.dose.mins * 60 / rec; });
};
const OPTS = ['now', 'x1.5', 'x2', 'quarter', 'jump', 'sore once'] as const;
/** The long runs, hurt from week s+1 for L weeks (0 based s), back in week s+L+1. */
export const runs = (id: string, plan: number[], s: number, L: number, opt: (typeof OPTS)[number]): number[] => {
  const run = plan.slice(), back = s + L; let far = Math.min(plan[s]!, Math.max(1, half(Math.max(...plan.slice(0, s)) * 0.75))); run[s] = far;
  for (let i = s + 1; i < plan.length; i++) {
    if (opt === 'jump' && i > back) { run[i] = plan[i]!; continue; }
    if (opt === 'sore once' && i === back + 2) { run[i] = Math.min(plan[i]!, run[i - 1]!); continue; }
    const quarter = i > back && (opt === 'quarter' || opt === 'sore once'), step = Math.max(STEP[id]! * (i > back ? (opt === 'x1.5' ? 1.5 : opt === 'x2' ? 2 : 1) : 1), quarter ? far / 4 : 0);
    const top = Math.min(far * 2, Math.max(far + step, far * plan[i]! / Math.max(...plan.slice(0, i))));
    run[i] = plan[i]! <= top + 0.01 ? plan[i]! : Math.max(far, half(top)); far = Math.max(far, run[i]!);
  }
  return run;
};
console.log('# A pain free answer after each long run\n\n8:00 mile, a lower back worked around. Weeks back: the first long run from which every one is the plan\'s, counted from I\'m back. Rise: a long run after I\'m back against the longest of the four weeks before it.\n\n| Plan | Cases | Option | Weeks back to the plan, median | worst | Longest run after, median (plan) | Cases that reach the plan\'s longest | Worst rise, median | worst |\n|---|---|---|---|---|---|---|---|---|');
for (const id of Object.keys(STEP)) { const plan = planOf(id);
  for (const opt of OPTS) { const wk: number[] = [], peak: number[] = [], due: number[] = [], rise: number[] = [];
    for (const L of [1, 2, 3, 4, 6]) for (let s = 1; s + L + 1 < plan.length; s++) { const r = runs(id, plan, s, L, opt), b = s + L; let last = b - 1; for (let i = b; i < plan.length; i++) if (r[i]! < plan[i]! - 0.01) last = i;
      wk.push(last - b + 2); peak.push(Math.max(...r.slice(b))); due.push(Math.max(...plan.slice(b))); rise.push(Math.max(...r.map((x, i) => (i > b ? x / Math.max(...r.slice(Math.max(0, i - 4), i)) - 1 : -1)))); }
    console.log('| ' + [id, wk.length, opt, med(wk), Math.max(...wk), med(peak).toFixed(1) + ' (' + med(due).toFixed(1) + ')', peak.filter((x, i) => x >= due[i]! - 0.01).length, pc(med(rise)), pc(Math.max(...rise))].join(' | ') + ' |'); } }
const h = planOf('run_half'); console.log('\n## The half, hurt in week 4, back in week 6\n\n| | ' + h.slice(5).map((_, i) => i + 6).join(' | ') + ' |\n|---|' + h.slice(5).map(() => '---|').join('') + '\n| plan | ' + h.slice(5).join(' | ') + ' |');
for (const o of OPTS) console.log('| ' + o + ' | ' + runs('run_half', h, 3, 2, o).slice(5).join(' | ') + ' |');
for (const id of Object.keys(STEP)) { const p = planOf(id); let w = 0; for (let i = 1; i < p.length; i++) w = Math.max(w, p[i]! / Math.max(...p.slice(Math.max(0, i - 4), i)) - 1); console.log((id === 'run_5k' ? '\nThe plan\'s own biggest rise: ' : '') + id + ' ' + pc(w)); }
