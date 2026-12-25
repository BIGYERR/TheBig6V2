// Send to watch: which runs the app would have to turn into watch steps, and whether each program fits a COROS plan.
// Read only. cd tests && node measure/send-to-watch_run-steps.ts [--lines]
//
// The four race goals and the three pace and base goals, x 3 experience levels x 3 miles x 3 rest patterns, the race
// goals with and without a race date, seed pinned.
// COROS's limits are its tool's own words (createTrainingPlan): 4 to 16 weeks, a repeat set never inside another.
import { loadCore, fixtures } from '../support/core-engine.ts';

const IA = loadCore() as unknown as { buildProgram(c: unknown): { totalWeeks: number; weeks: Record<string, Record<string, { cardio?: unknown }>> } };
const GOALS = ['run_5k', 'run_10k', 'run_half', 'run_marathon', 'run_pace_goal', 'run_dist', 'run_base'];
const REST = [['sun', 'wed'], ['sun'], ['fri', 'sun', 'tue']];
type Run = { type?: string; subtype?: string; detail?: string; dose?: Record<string, unknown> };

let builds = 0, failed = 0, nested = 0, noDose = 0, runs = 0, twoRuns = 0;
const lines = new Map<string, number>(), subs = new Map<string, number>(), errs = new Map<string, number>();
const per = new Map<string, { weeks: Set<number>; runs: number; texts: Set<string>; over: number; builds: number }>();
const bump = (m: Map<string, number>, k: string): void => { m.set(k, (m.get(k) ?? 0) + 1); };

for (const goal of GOALS) for (const experience of ['beginner', 'intermediate', 'advanced']) for (const mile of [360, 480, 720]) for (const rest of REST) for (const race of [false, true]) {
  if (race && !['run_5k', 'run_10k', 'run_half', 'run_marathon'].includes(goal)) continue;
  const cfg = JSON.parse(JSON.stringify(fixtures.HALF_MANNY));
  cfg.experience = experience; cfg.cardioGoals.run.id = goal; cfg.cardioGoals.run.label = goal;
  cfg.restDays = rest;
  if (race) cfg.raceDate = '2027-06-20'; else { delete cfg.raceDate; cfg.eventTargeted = false; }
  cfg.cardioGoals.run.mileBestMins = String(mile / 60); cfg.cardioGoals.run.mileBestSecs = '0';
  let p;
  try { p = IA.buildProgram(cfg); } catch (e) { failed++; bump(errs, String(e).slice(0, 90)); continue; }
  builds++;
  const g = per.get(goal + (race ? ' + race' : '')) ?? { weeks: new Set<number>(), runs: 0, texts: new Set<string>(), over: 0, builds: 0 };
  per.set(goal + (race ? ' + race' : ''), g); g.weeks.add(Object.keys(p.weeks).length); g.builds++; if (Object.keys(p.weeks).length > 16) g.over++;
  for (const wk of Object.values(p.weeks)) for (const day of Object.values(wk)) {
    const c = (Array.isArray(day?.cardio) ? day.cardio : day?.cardio ? [day.cardio] : []) as Run[];
    const rs = c.filter((x) => x.type === 'run');
    if (rs.length > 1) twoRuns++;
    for (const r of rs) {
      runs++; g.runs++; bump(subs, goal + ' | ' + String(r.subtype)); if (!r.dose) noDose++;
      const text = String(r.detail ?? ''); g.texts.add(text);
      if (/rounds of:[^]*\n\s+\d+\s*×/.test(text)) nested++;
      for (const l of text.split('\n')) bump(lines, l.replace(/\d+(:\d\d)?(\.\d+)?/g, '#'));
    }
  }
}
console.log('builds', builds, 'failed', failed, [...errs]);
console.log('runs', runs, '| with no dose', noDose, '| days with two runs', twoRuns, '| a set inside a round', nested);
for (const [g, v] of per) console.log(g.padEnd(20), 'weeks', [...v.weeks].sort((a, b) => a - b).join(','), '| over 16 weeks', v.over + '/' + v.builds, '| runs', v.runs, '| different cards', v.texts.size);
console.log('kinds of run', subs.size, '| kinds of line', lines.size);
for (const [k, n] of [...subs].sort()) console.log('  ', n, k);
if (process.argv.includes('--lines')) for (const [k, n] of [...lines].sort((a, b) => b[1] - a[1])) console.log(String(n).padStart(6), k.slice(0, 170));
