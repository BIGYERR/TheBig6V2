// What the entry gate (D357 A6) moves in the lifting: a held long run is shorter, and the lifts around it read its
// length (D18, D273, D361 to D363). Each held start is built twice, with its stamp and without, and every training day
// from the opening week to the week before the race is compared: its lifts, and its rest. Run it from tests/:
//   node --no-warnings measure/race-plans_entry-lifting.ts
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';

const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], J = JSON.stringify;
const PLANS: Record<string, { name: string; weeks: number; floor: number }> = {
  run_5k: { name: '5K', weeks: 8, floor: 4 }, run_10k: { name: '10K', weeks: 8, floor: 4 }, run_half: { name: 'Half', weeks: 14, floor: 6 }, run_marathon: { name: 'Marathon', weeks: 18, floor: 12 } };
const out: string[] = ['# The lifting days a held long run moves (D357 A6)', '', 'Every start the app takes with no warning, with 1 to 12 miles as the longest run, three experiences, the three lifting focuses of the race path, one and two rest days. A start counts when the gate holds it. "Lifts" is the day\'s own movements and sets, whole.', '',
  '| Plan | Held starts | Training days in them | Lifts moved | Starts with a lift moved | Rest days moved | Lifting sets a week, plan | with the gate |', '|---|---|---|---|---|---|---|---|'];
const sets = (d: any): number => (d.sections || []).reduce((a: number, s: any) => a + (s.items || []).reduce((b: number, it: any) => b + (+(/^(\d+)×/.exec(it.detail || '')?.[1] ?? 0)), 0), 0);
let all = 0;
for (const [id, P] of Object.entries(PLANS)) {
  let held = 0, days = 0, moved = 0, starts = 0, rest = 0, before = 0, after = 0, weeks = 0;
  for (let open = 1; open <= P.weeks - P.floor; open++) for (const mi of [1, 2, 3, 4, 5, 6, 8, 10, 12]) for (const experience of ['beginner', 'intermediate', 'advanced']) for (const liftingFocus of ['support_prevention', 'support_strength', 'support_athletic']) for (const restDays of [['wed'], ['wed', 'sun']]) {
    const cfg: any = { name: 'L', primaryPath: 'event', cardioTypes: ['run'], cardioGoals: { run: { id, label: id, mileBestMins: '8', mileBestSecs: '00' } }, eventTargeted: true, raceDate: '2027-03-14', liftingFocus, experience, ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs', restDays, days: ISO.slice(), bench: 135, squat: 155, deadlift: 185, seed: 1013 };
    const plan = buildProgram({ ...cfg }) as any, gate = buildProgram({ ...cfg, _runOpen: { week: open, mi, ease: open } }) as any;
    if (J(plan.weeks) === J(gate.weeks)) continue;
    held++; let any = false;
    for (let w = open; w < P.weeks; w++) { weeks++; for (const d of ISO) {
      const a = plan.weeks[w][d], b = gate.weeks[w][d];
      if (!!a?.rest !== !!b?.rest) rest++;
      if (!a || a.rest) continue;
      days++; before += sets(a); after += sets(b);
      if (J(a.sections || []) !== J(b.sections || [])) { moved++; any = true; }
    } }
    if (any) starts++;
  }
  all += held;
  out.push(`| ${P.name} | ${held} | ${days} | ${moved} | ${starts} | ${rest} | ${(before / weeks).toFixed(1)} | ${(after / weeks).toFixed(1)} |`);
}
out.push('', `Held starts in all: ${all}. A day whose lifts move is one whose text differs anywhere: a set, a load, a movement or a note.`);
writeFileSync(fileURLToPath(new URL('./race-plans_entry-lifting.md', import.meta.url)), out.join('\n') + '\n');
console.log(out.join('\n'));
