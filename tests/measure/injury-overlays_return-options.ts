// Four ways to run the long run through an injury and back, on the four race plans (docs/decisions/injury-overlays.md).
//   cd tests && node --no-warnings measure/injury-overlays_return-options.ts
// Every start week and 1 to 6 weeks hurt, then the light first week back. The long runs are read off the built plans; the
// options are worked out here by hand rules, not by the engine: A today (35 minutes, then the plan in full), B the plan's
// full length kept easy, C three quarters of the longest before the injury (A7's early start), never past the plan, then
// the entry gate's step (A6) from the longest of the last four weeks until the plan is met,
// D the same drop in the first hurt week alone, then the gate's step every week from there, hurt or not, until the plan is met.
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], STEP: Record<string, number> = { run_5k: 0.5, run_10k: 1, run_half: 1, run_marathon: 1.5 };
const half = (x: number): number => Math.floor(x * 2 + 1e-9) / 2, pc = (x: number): string => (x * 100).toFixed(0) + '%', med = (a: number[]): number => a.slice().sort((x, y) => x - y)[a.length >> 1]!;
console.log('# The long run through an injury and back\n\n8:00 mile, one athlete a plan, every start week that leaves the second week back before race week. Rise: a long run after the injury against the longest of the four weeks before it.\n\n| Plan | Weeks hurt | Cases | Option | Longest while hurt, mean mi | Worst rise after, median | worst | Cases that double | Longest run reached after, median (plan) |\n|---|---|---|---|---|---|---|---|---|');
for (const id of Object.keys(STEP)) {
  const p: any = buildProgram({ name: 'M', primaryPath: 'event', cardioTypes: ['run'], cardioGoals: { run: { id, label: id, mileBestMins: '8', mileBestSecs: '00' } }, eventTargeted: true, raceDate: '2027-03-14', liftingFocus: 'support_strength', experience: 'intermediate', ageBracket: '18-35', equipment: 'commercial', unit: 'lbs', restDays: ['wed'], days: ISO, bench: 135, squat: 155, deadlift: 185, seed: 1013 } as never);
  const N = Object.keys(p.weeks).length, rec: number = ISO.map((d) => p.weeks[1][d]?.cardio).find((c) => /^Recovery/.test(c?.subtype)).dose.tgt;
  const plan = Array.from({ length: N - 1 }, (_, i) => { const c = ISO.map((d) => p.weeks[i + 1][d]?.cardio).find((x) => /^Long Run/.test(x?.subtype)); return c.dose.k === 'dist' ? c.dose.mi : c.dose.mins * 60 / rec; });
  for (const L of [1, 2, 4, 6]) for (const opt of ['A', 'B', 'C', 'D']) { const hurt: number[] = [], rises: number[] = [], peak: number[] = [], due: number[] = [];
    for (let s = 1; s + L + 1 < plan.length; s++) { const run = plan.slice(), back = s + L + 1, before = Math.max(...plan.slice(0, s));
      for (let i = s; i < back; i++) { run[i] = opt === 'A' ? 35 * 60 / rec : opt === 'B' ? plan[i] : Math.min(plan[i], Math.max(1, half(before * 0.75))); hurt.push(run[i]); }
      if (opt === 'C' || opt === 'D') { let far = opt === 'D' ? run[s] : Math.max(...run.slice(Math.max(0, back - 4), back));
        for (let i = opt === 'D' ? s + 1 : back; i < plan.length; i++) { const top = Math.min(far * 2, Math.max(far + STEP[id]!, far * plan[i] / Math.max(...plan.slice(0, i)))); run[i] = plan[i] <= top + 0.01 ? plan[i] : half(top); far = Math.max(far, run[i]); } if (opt === 'D') for (let i = s; i < back; i++) hurt[hurt.length - back + i] = run[i]; }
      let worst = -1; for (let i = back; i < plan.length; i++) worst = Math.max(worst, run[i] / Math.max(...run.slice(Math.max(0, i - 4), i)) - 1);
      rises.push(worst); peak.push(Math.max(...run.slice(back))); due.push(Math.max(...plan.slice(back))); }
    if (rises.length) console.log('| ' + [id, L, rises.length, opt, (hurt.reduce((a, b) => a + b, 0) / hurt.length).toFixed(1), pc(med(rises)), pc(Math.max(...rises)), rises.filter((x) => x >= 1).length, med(peak).toFixed(1) + ' (' + med(due).toFixed(1) + ')'].join(' | ') + ' |'); }
}

const h: any = buildProgram({ name: 'M', primaryPath: 'event', cardioTypes: ['run'], cardioGoals: { run: { id: 'run_half', label: 'h', mileBestMins: '8', mileBestSecs: '00' } }, eventTargeted: true, raceDate: '2027-03-14', liftingFocus: 'support_strength', experience: 'intermediate', ageBracket: '18-35', equipment: 'commercial', unit: 'lbs', restDays: ['wed'], days: ISO, bench: 135, squat: 155, deadlift: 185, seed: 1013 } as never);
const hp = Array.from({ length: 13 }, (_, i) => ISO.map((d) => h.weeks[i + 1][d]?.cardio).find((x) => /^Long Run/.test(x?.subtype)).dose).map((d) => (d.k === 'dist' ? d.mi : d.mins * 60 / 630));
console.log('\n## The half, hurt in week 4\n\nPlan: ' + hp.map((x) => x.toFixed(1)).join(', '));
{ const run = hp.slice(); run[3] = half(5.5 * 0.75); let far = run[3]; for (let i = 4; i < 13; i++) { const top = Math.min(far * 2, Math.max(far + 1, far * hp[i] / Math.max(...hp.slice(0, i)))); run[i] = hp[i] <= top + 0.01 ? hp[i] : half(top); far = Math.max(far, run[i]); } console.log('D: ' + run.map((x) => x.toFixed(1)).join(', ')); }
