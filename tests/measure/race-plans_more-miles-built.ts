// More miles as the engine builds them (D357 A7), read off whole programs: what they cost the lifting on the race path's
// three focuses and beside a lifting goal, and that no week passes what the athlete runs, on every opening week beside
// the entry gate. The option was measured on tables before it was ruled (race-plans_more-miles.ts); this is the build.
//   cd tests && node --no-warnings measure/race-plans_more-miles-built.ts
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';

const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], J = JSON.stringify;
const PLANS: Record<string, { name: string; weeks: number; floor: number }> = {
  run_5k: { name: '5K', weeks: 8, floor: 4 }, run_10k: { name: '10K', weeks: 8, floor: 4 }, run_half: { name: 'Half', weeks: 14, floor: 6 }, run_marathon: { name: 'Marathon', weeks: 18, floor: 12 } };
const LEG = /squat|deadlift|lunge|step-?up|leg press|hip thrust|romanian|\brdl\b|split/i;
const build = (id: string, mile: string, focus: string, experience: string, restDays: string[], open?: object): any => buildProgram({ name: 'M', primaryPath: focus.startsWith('support') ? 'event' : 'both', cardioTypes: ['run'],
  cardioGoals: { run: { id, label: id, mileBestMins: mile, mileBestSecs: '00' } }, eventTargeted: true, raceDate: '2027-03-14', liftingFocus: focus, experience, ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs', restDays, days: ISO, bench: 135, squat: 155, deadlift: 185, seed: 76308, ...(open ? { _runOpen: open } : {}) } as never) as any;
const runs = (wk: any): any[] => ISO.map((d) => wk[d]?.cardio).filter((c) => c?.type === 'run');
const items = (d: any): any[] => (d?.sections ?? []).filter((s: any) => !/warm|mobility|prehab|cool|finisher|condition/i.test(s.label ?? '')).flatMap((s: any) => s.items ?? []);
const isEasy = (c: any): boolean => /^Recovery/.test(c?.subtype ?? ''), isLong = (c: any): boolean => /^Long/.test(c?.subtype ?? '');
const minsOf = (c: any, sec: number): number => (/^Speed/.test(c.subtype) ? +/Whole run about (\d+)/.exec(c.detail)![1]! : c.dose.k === 'dist' ? c.dose.mi * sec / 60 : c.dose.mins);
const out: string[] = ['# More miles as the engine builds them (D357 A7)', '', 'Run: `cd tests && node --no-warnings measure/race-plans_more-miles-built.ts`', '',
  '## 1. What it costs the lifting', 'Three mile times (7, 8 and 10 minutes), two athletes (25 miles a week with a longest of 10, 40 with 16), four rest patterns, intermediate and advanced, week 1 to the week before the race: 48 programs a row, each against the same program with no answer.', '',
  '| Plan | Lifting | Miles a week, plan | with it | Exercises, plan | with it | lost | Leg exercises lost | Days with a lift: plan | with it | Long runs of 75 min or more: plan | with it | Easy runs over 45 min on the leg day: plan | with it | Easy runs the day before the long run, longer than the plan\'s |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
const RESTS = [[], ['wed'], ['mon', 'fri'], ['mon', 'wed', 'fri']];
for (const [id, P] of Object.entries(PLANS)) for (const focus of ['support_prevention', 'support_strength', 'support_athletic', 'strength', 'hypertrophy']) {
  const t = [0, 1].map(() => ({ mi: 0, items: 0, legs: 0, days: 0, long: 0, share: 0, eve: 0, weeks: 0 }));
  for (const mile of ['7', '8', '10']) for (const [W, L] of [[25, 10], [40, 16]] as const) for (const rest of RESTS) for (const exp of ['intermediate', 'advanced']) {
    const pair = [build(id, mile, focus, exp, rest), build(id, mile, focus, exp, rest, { week: 1, mi: L, ease: 1, weekly: W })];
    pair.forEach((p, k) => { const x = t[k]!;
      for (let w = 1; w < P.weeks; w++) { x.weeks++; const c = runs(p.weeks[w]), sec = c.find(isEasy)?.dose.tgt ?? c.find(isLong).dose.tgt; x.mi += c.reduce((a, r) => a + minsOf(r, sec), 0) * 60 / sec;
        for (const d of ISO) { const day = p.weeks[w][d], n = items(day), legs = n.filter((i) => LEG.test(i.name ?? '')).length; x.items += n.length; x.legs += legs; if (n.length) x.days++;
          if (isLong(day?.cardio) && minsOf(day.cardio, sec) >= 75) x.long++; if (isEasy(day?.cardio) && /^Leg/.test(day.title) && minsOf(day.cardio, sec) > 45) x.share++;
          if (isEasy(day?.cardio) && isLong(p.weeks[w][ISO[(ISO.indexOf(d) + 1) % 7]!]?.cardio) && minsOf(day.cardio, sec) > minsOf(pair[0].weeks[w][d].cardio, sec)) x.eve++; } } });
  }
  const [a, b] = t as [typeof t[0], typeof t[0]], lost = (x: number, y: number): string => ((1 - y / x) * 100).toFixed(1) + '%';
  out.push(`| ${P.name} | ${focus.replace('support_', 'race path, ')} | ${(a.mi / a.weeks).toFixed(1)} | ${(b.mi / b.weeks).toFixed(1)} | ${a.items} | ${b.items} | ${lost(a.items, b.items)} | ${lost(a.legs, b.legs)} | ${a.days} | ${b.days} | ${a.long} | ${b.long} | ${a.share} | ${b.share} | ${b.eve} |`);
}
let progs = 0, weeks = 0, over = 0, double = 0, longEasy = 0, held = 0, raised = 0, low = 0, gateMoved = 0, race = 0;
for (const [id, P] of Object.entries(PLANS)) for (const mile of ['7', '10']) for (const focus of ['support_strength', 'strength']) for (const exp of ['intermediate', 'advanced']) { const plan = build(id, mile, focus, exp, ['wed']), sec = runs(plan.weeks[1]).find(isEasy).dose.tgt;
  for (let open = 1; open <= P.weeks - P.floor; open += id === 'run_marathon' || id === 'run_half' ? 2 : 1) for (const L of [3, 5, 8, 12, 16]) { const gate = build(id, mile, focus, exp, ['wed'], { week: open, mi: L, ease: open });
    for (const W of [15, 25, 40]) { const p = build(id, mile, focus, exp, ['wed'], { week: open, mi: L, ease: open, weekly: W }); progs++; let far = L;
      if (J(ISO.map((d) => p.weeks[P.weeks][d]?.cardio)) !== J(ISO.map((d) => plan.weeks[P.weeks][d]?.cardio))) race++;
      for (let w = open; w < P.weeks; w++) { weeks++; const c = runs(p.weeks[w]), t = runs(plan.weeks[w]), g = runs(gate.weeks[w]), sum = (x: any[]): number => x.reduce((a, r) => a + minsOf(r, sec), 0) * 60 / sec, lm = (x: any[]): number => minsOf(x.find(isLong), sec);
        if (sum(c) > Math.max(W, sum(t), sum(g)) + 0.05) over++; if (lm(c) * 60 / sec > Math.max(1, far * 2) + 0.05) double++; far = Math.max(far, lm(c) * 60 / sec);
        if (lm(c) > lm(t) + 0.01) raised++; if (lm(g) < lm(t) - 0.01) { held++; if (Math.abs(lm(c) - lm(g)) > 0.01) gateMoved++; }
        if (sum(c) < sum(g) - 0.05) low++; const e = Math.max(...c.filter(isEasy).map((r) => minsOf(r, sec))), was = Math.max(...g.filter(isEasy).map((r) => minsOf(r, sec))); if (e > lm(c) + 0.05 && e > was + 0.05) longEasy++; } } } }
out.push('', '## 2. Beside the entry gate, on every opening', `${progs} programs, ${weeks} weeks: 7 and 10 minute miles, the race path and a strength goal, one speed day and two, five longest runs (3 to 16), 15, 25 and 40 miles a week.`, '',
  `- Long runs the gate holds: ${held}. Of those, moved by this rule: ${gateMoved}.`, `- Long runs this rule raised: ${raised}.`, `- Weeks past what they run, past the plan and past the gate's own week: ${over}.`, `- Weeks under what the gate alone gives: ${low}.`,
  `- Long runs more than double the longest so far: ${double}.`, `- An easy run made longer than its long run: ${longEasy}.`, `- Race weeks moved: ${race} of ${progs}.`);
writeFileSync(fileURLToPath(new URL('./race-plans_more-miles-built.md', import.meta.url)), out.join('\n') + '\n');
console.log(out.join('\n'));
