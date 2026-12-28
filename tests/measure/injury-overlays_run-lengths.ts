// What an injury does to a run's length, its card, race day and the weeks after (docs/decisions/injury-overlays.md).
//   cd tests && node --no-warnings measure/injury-overlays_run-lengths.ts
// The healthy program is the oracle: the same cfg built with no injury says what each run was. Its length is the card's own
// ("Whole run about N:00"), its dose's minutes, or its miles at its own target pace. Nothing is asked of the sweep.
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { runMeta } from '../../frontends/native/src/this-week/week-view-model.ts';

const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const RACES = ['run_5k', 'run_10k', 'run_half', 'run_marathon'], TESTS = ['run_pace_goal', 'run_mile', 'run_base'];
const build = (id: string, mile: string, rest: string[], experience: string, injury?: object): any => buildProgram({ name: 'M', primaryPath: 'event', cardioTypes: ['run'],
  cardioGoals: { run: { id, label: id, mileBestMins: mile, mileBestSecs: '00', baselineDist: '3', goalDist: '1', goalMins: '7', goalSecs: '00' } }, eventTargeted: RACES.includes(id), raceDate: RACES.includes(id) ? '2027-03-14' : null,
  liftingFocus: 'support_strength', experience, ageBracket: '18-35', equipment: 'commercial', unit: 'lbs', restDays: rest, days: ISO, bench: 135, squat: 155, deadlift: 185, seed: 1013, ...(injury ? { injury } : {}) } as never);
const planned = (c: any): number | null => { const w = /Whole run about (\d+):00/.exec(c.detail || ''), d = c.dose; if (w) return +w[1]!; if (!d) return null;
  return d.k === 'dist' && d.tgt ? d.mi * d.tgt / 60 : d.k === 'time' ? d.mins : null; };
const kind = (c: any): string => (/RACE DAY|TIME TRIAL/.test(c.subtype) ? 'race' : /^Speed Run/.test(c.subtype) ? 'speed' : /^Long Run/.test(c.subtype) ? 'long' : /^Recovery/.test(c.subtype) ? 'recovery' : 'test goal: ' + c.subtype);
const asked = (c: any): number | null => { const m = /(\d+) minutes/.exec(c.detail || ''); return m ? +m[1]! : null; };
const MODES: [string, object, number][] = [['easy (lower back, knee, hip, worked around)', { region: 'lowback', tier: 'workaround' }, 1], ['reduce (ankle, calf, worked around)', { region: 'ankle', tier: 'workaround' }, 0.6], ['no impact (protected)', { region: 'lowback', tier: 'protect' }, 1]];
const cfgs = [...RACES, ...TESTS].flatMap((id) => ['8', '11'].flatMap((mile) => [['wed'], ['mon', 'fri']].flatMap((rest) => ['intermediate', 'advanced'].map((exp) => [id, mile, rest, exp] as const))));
const days = (p: any): [number, string, any][] => Object.keys(p.weeks).flatMap((w) => ISO.map((d) => [+w, d, p.weeks[w][d]?.cardio] as [number, string, any])).filter((x) => x[2]?.type === 'run');
const pct = (a: number, b: number): string => a + ' of ' + b + (b ? ' (' + (100 * a / b).toFixed(0) + '%)' : '');
const healthy = new Map(cfgs.map((c) => [c, build(...c)]));
const twice = JSON.stringify(build(...cfgs[0]!).weeks) === JSON.stringify(healthy.get(cfgs[0]!).weeks);
console.log('# What an injury does to the runs\n\n' + cfgs.length + ' programs, healthy and under each injury. The same program built twice is equal: ' + twice + '\n');

for (const [name, injury, share] of MODES) {
  const t = new Map<string, { n: number; plan: number; got: number; off: number; fell: number; known: number; card: number }>(); let races = 0, raceDays = 0;
  for (const c of cfgs) { const hurt = build(...c, injury);
    for (const [w, d, was] of days(healthy.get(c))) { const now = hurt.weeks[w][d]?.cardio, k = kind(was); if (!now) continue;
      if (k === 'race') { raceDays++; if (now.subtype !== was.subtype) races++; }
      if (now.subtype === was.subtype) continue;
      const r = t.get(k) || { n: 0, plan: 0, got: 0, off: 0, fell: 0, known: 0, card: 0 }; t.set(k, r); r.n++;
      const p = planned(was), g = asked(now); if (p !== null && g !== null) { r.known++; r.plan += p; r.got += g; if (Math.abs(g - Math.max(15, p * share)) > 2.5) r.off++; }
      if (g === Math.max(15, Math.round(35 * share))) r.fell++;
      const meta = runMeta(now), mi = /([\d.]+) mi\b/.exec(meta); if (mi || /\d:\d\d\/mi/.test(meta)) r.card++; } }
  console.log('## ' + name + '\n\n| Run | Changed | Minutes planned, mean | Minutes printed, mean | Not the planned length' + (share < 1 ? ' × ' + share : '') + ' (over 2.5 min) | On the fallback length | This Week still shows the old miles or pace |\n|---|---|---|---|---|---|---|');
  for (const [k, r] of t) console.log('| ' + [k, r.n, r.known ? (r.plan / r.known).toFixed(0) : 'not on the card', r.known ? (r.got / r.known).toFixed(0) : '', pct(r.off, r.known), pct(r.fell, r.n), pct(r.card, r.n)].join(' | ') + ' |');
  console.log('\nRace days swapped: ' + pct(races, raceDays) + '\n');
}

let speeds = 0, whole = 0, longs = 0;
for (const c of cfgs.filter((x) => RACES.includes(x[0]))) { const back = build(...c, { region: 'lowback', tier: 'workaround', halfstep: true });
  for (const [w, d, was] of days(healthy.get(c))) { const now = back.weeks[w][d]?.cardio; if (kind(was) === 'speed') { speeds++; if (now.detail === was.detail) whole++; } if (kind(was) === 'long' && now.detail === was.detail) longs++; } }
console.log('## The second week back, on the race plans\n\nSpeed runs whose steps are not cut (the note alone says to halve them): ' + pct(whole, speeds) + '. Long runs at full plan length: ' + longs + '.\n');

console.log('## The first full long run after an injury\n\nThe hurt weeks and the first week back print the swapped run; the second week back prints the plan\'s long run. Against the longest run printed in the four weeks before it, an 8:00 mile, race left out:\n\n| Plan | Weeks hurt | Starts | Rise, median | Rise, worst | Over 10% | Double or more |\n|---|---|---|---|---|---|---|');
for (const id of RACES) { const p = build(id, '8', ['wed'], 'intermediate'), easy = days(p).find((x) => kind(x[2]) === 'recovery')![2].dose.tgt;
  const long: number[] = [], other: number[] = [], N = Object.keys(p.weeks).length;
  for (const [w, , c] of days(p)) { const mi = (planned(c) || 0) * 60 / easy; if (kind(c) === 'long') long[w] = mi; else if (kind(c) === 'recovery') other[w] = Math.max(other[w] || 0, mi); }
  for (const L of [0, 1, 2, 4, 6]) { const rise: number[] = [];
    for (let s = 2; s + L + 1 < N; s++) { const at = s + L + 1; if (long[at] === undefined) continue; let best = 0;
      for (let w = Math.max(1, at - 4); w < at; w++) best = Math.max(best, L && w >= s ? Math.max(35 * 60 / easy, other[w] || 0) : long[w] || 0);
      rise.push(long[at]! / best - 1); }
    if (!rise.length) continue; rise.sort((a, b) => a - b); const f = (x: number): string => (x * 100).toFixed(0) + '%';
    console.log('| ' + [id, L || 'none (control)', rise.length, f(rise[rise.length >> 1]!), f(rise[rise.length - 1]!), rise.filter((x) => x > 0.1).length, rise.filter((x) => x >= 1).length].join(' | ') + ' |'); } }
