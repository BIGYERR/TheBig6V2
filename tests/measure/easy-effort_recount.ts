// Run on 1.10.0, before the build: since v1.11.0 the engine holds these words itself.
// Easy effort (P-EASYEFFORT, docs/decisions/easy-effort.md): the ruling's counts on the engine as it stands, and what its
// new words would move. Read only. cd tests && node --no-warnings measure/easy-effort_recount.ts [--cards]
//
// The four race goals x 3 experience levels x 4 miles x 3 rest patterns x 2 foci x a race date or none, seed pinned.
// The words are the ruling's own of 2026-12-20, put into a copy of the engine's script; the race pace long runs, which it
// does not fit, keep theirs. Oracle: with only a card's words changed, everything else of a program is equal, byte for byte.
import { coreCopy, fixtures, loadCore, pinClock, progDigest } from '../support/core-engine.ts';
import { runWorkout } from '../../core/src/watch/run-steps.ts';

type Run = { type?: string; subtype?: string; detail?: string; note?: string; dose?: { k?: string; mi?: number; mins?: number; tgt?: number; cap?: number } };
type Prog = { totalWeeks: number; weeks: Record<string, Record<string, { cardio?: Run | Run[]; sections?: unknown }>> };
type Engine = { buildProgram(c: unknown): Prog };

const REC_WAS = 'at Recovery Pace (${paces.recovery}). 4–5/10 effort, easy enough to talk, laugh, or argue freely. ${_prog} Do not run';
const EASY = 'You can talk in full sentences. Slower is always fine. Start easy, finish a touch quicker. Do not run';
const words = coreCopy('easy-effort', [
  ['${_mi} mi ' + REC_WAS, '${_mi} mi easy, 4 to 5 out of 10. ' + EASY],
  ['min recovery run ' + REC_WAS, 'min recovery run. Easy, 4 to 5 out of 10. ' + EASY],
  ['Start slower than Recovery Pace, finish faster than it, and average Recovery Pace (${paces.recovery}) across the run. Comfortable the whole way.', 'Start easy, finish a touch quicker. A talking effort the whole way.'],
]);
const now = loadCore() as unknown as Engine, next = loadCore({ copy: words }) as unknown as Engine;
pinClock(now as never, '2026-08-03T09:00:00'); pinClock(next as never, '2026-08-03T09:00:00');

const kindOf = (c: Run): string => {
  const s = String(c.subtype);
  if (/RACE DAY|TIME TRIAL/.test(s)) return 'race';
  if (/^Speed Run/.test(s)) return 'speed';
  if (/^Long Run/.test(s)) return /then the last/.test(String(c.detail)) ? 'longRace' : 'long';
  return /^Recovery Run/.test(s) ? 'recovery' : 'other';
};
const runsOf = (p: Prog): Run[] => Object.values(p.weeks).flatMap((w) => Object.values(w)).flatMap((d) => (Array.isArray(d?.cardio) ? d.cardio : d?.cardio ? [d.cardio] : [])).filter((c) => c.type === 'run');
/** The program with its runs' words taken out: what must not move. */
const rest = (p: Prog): string => JSON.stringify(p, (k, v) => (k === 'id' || k === 'created' ? undefined : v && typeof v === 'object' && (v as Run).type === 'run' ? { ...v, detail: undefined } : v));

let builds = 0, moved = 0, same = 0;
const tally = new Map<string, number>(), add = (k: string, n = 1): void => { tally.set(k, (tally.get(k) ?? 0) + n); };
for (const goal of ['run_5k', 'run_10k', 'run_half', 'run_marathon']) for (const experience of ['beginner', 'intermediate', 'advanced']) for (const mile of [360, 480, 630, 780])
  for (const restDays of [['sun', 'wed'], ['wed'], ['fri', 'sun', 'tue']]) for (const liftingFocus of ['support_prevention', 'balanced']) for (const race of [true, false]) {
    const cfg = JSON.parse(JSON.stringify(fixtures.HALF_MANNY));
    Object.assign(cfg, { experience, restDays, liftingFocus });
    Object.assign(cfg.cardioGoals.run, { id: goal, label: goal, mileBestMins: String(Math.floor(mile / 60)), mileBestSecs: String(mile % 60) });
    if (!race) { delete cfg.raceDate; cfg.eventTargeted = false; }
    const a = now.buildProgram(structuredClone(cfg)), b = next.buildProgram(structuredClone(cfg));
    if (rest(a) !== rest(b)) moved++;
    if (rest(a) === rest(now.buildProgram(structuredClone(cfg)))) same++;
    builds++;
    const ra = runsOf(a), rb = runsOf(b);
    ra.forEach((c, i) => {
      const k = kindOf(c), n = rb[i]!;
      add('runs'); add(k);
      if (c.dose?.tgt) add(k + ' with a target in the dose');
      if (/Recovery Pace \(\d/.test(String(c.detail))) add(k + ' printing a target pace');
      if (n.detail !== c.detail) add(k + ' reworded');
      if (runWorkout(c)?.read) add(k + ' read for the watch today');
      const w = runWorkout(n), v = runWorkout(c);
      if (w?.read) add(k + ' read for the watch in the new words');
      if (JSON.stringify(w?.parts) !== JSON.stringify(v?.parts)) add(k + ' whose watch steps change');
    });
  }
console.log('builds', builds, '| equal to itself built twice', same, '| anything but a run\'s words moved', moved);
for (const [k, n] of [...tally].sort()) console.log(String(n).padStart(7), k);

console.log('\nHALF_MANNY with each goal');
for (const goal of ['run_5k', 'run_10k', 'run_half', 'run_marathon']) {
  const cfg = JSON.parse(JSON.stringify(fixtures.HALF_MANNY)); cfg.cardioGoals.run.id = goal;
  const p = now.buildProgram(structuredClone(cfg)), rs = runsOf(p), n = (k: string): number => rs.filter((c) => kindOf(c) === k).length;
  console.log(goal.padEnd(13), 'weeks', Object.keys(p.weeks).length, '| recovery', n('recovery'), '| long, easy', n('long'), '| long, race pace', n('longRace'), '| of all runs', rs.length, '| digest', progDigest(p), '->', progDigest(next.buildProgram(structuredClone(cfg))));
}
console.log('\nThe half with an injury on it: the sweep reads a card\'s words to tell a hard run from an easy one');
const well = runsOf(now.buildProgram(structuredClone(fixtures.HALF_MANNY)));
const plan = now as unknown as { eval(code: string): (c: unknown) => { cardioMode?: string } | null };
for (const region of ['knee', 'ankle', 'hip', 'lowback', 'shoulder', 'elbow']) for (const tier of ['workaround', 'protect']) for (const bridge of [false, true]) {
  const cfg = { ...structuredClone(fixtures.HALF_MANNY), injury: { region, tier, ...(bridge ? { bridge } : {}) } };
  const a = now.buildProgram(structuredClone(cfg)), b = next.buildProgram(structuredClone(cfg)), ra = runsOf(a);
  const hit = ra.filter((c, i) => c.subtype !== well[i]?.subtype || c.note !== well[i]?.note).length;
  console.log(region.padEnd(9), tier.padEnd(11), bridge ? 'first week back' : 'injured        ', '| cardio', String(plan.eval('injuryPlan')(cfg)?.cardioMode ?? 'none').padEnd(9), '| runs the injury changes', String(hit).padStart(2), 'of', ra.length, '|', rest(a) === rest(b) ? 'same but for the words' : 'DIFFERS');
}
if (process.argv.includes('--cards')) {
  const p = now.buildProgram(structuredClone(fixtures.HALF_MANNY)), q = next.buildProgram(structuredClone(fixtures.HALF_MANNY));
  for (const w of Object.keys(p.weeks)) for (const d of Object.keys(p.weeks[w]!)) {
    const c = p.weeks[w]![d]?.cardio as Run | undefined, n = q.weeks[w]![d]?.cardio as Run | undefined;
    if (c?.type === 'run' && kindOf(c) !== 'speed') console.log(`\nW${w} ${d} ${c.subtype} ${JSON.stringify(c.dose)}\n  now  ${c.detail}\n  next ${n!.detail}`);
  }
}
