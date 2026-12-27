// The pace chart past its slowest row, a 12:00 mile: what every run goal prints, and what each fix would print instead.
// Read off programs the engine builds. The candidate fix is tried by adding a row to the engine's own chart in this
// process alone; no file of the app moves. Hand oracle: a run longer than a mile is never prescribed faster than the
// athlete's best mile (what a best mile means), and a longer race is never a faster pace.
//   cd tests && node --no-warnings measure/pace-chart_slow-miles.ts
import { PACE_CHART as MODULE_CHART } from '../../core/src/engine/cardio-progression.ts';
import { halfFromMilePace, mileFromRecoveryPace } from '../../core/src/engine/state-progress.ts';
import { loadCore, pinClock } from '../support/core-engine.ts';
const IA: any = loadCore(); pinClock(IA, '2026-08-03T09:00:00');
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const CHART: any[] = IA.eval('PACE_CHART'), LAST = { ...CHART[CHART.length - 1] };
if (CHART.length !== 15 || LAST.mile !== 720) throw new Error('the chart moved');
const mm = (s: number): string => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`, hm = (min: number): string => mm(min), sec = (t: string): number => { const [a, b] = t.split(':').map(Number); return a! * 60 + b!; };
const RACES: any = { '5K': ['run_5k', '2026-09-27'], '10K': ['run_10k', '2026-09-27'], Half: ['run_half', '2026-11-08'], Marathon: ['run_marathon', '2026-12-06'] };
const TESTS: any = { 'Pace goal (1.5 mi)': 'run_pace_goal', 'Base': 'run_base' };
const GOALS = [...Object.keys(RACES), ...Object.keys(TESTS)];
const cfg = (g: string, mile: number, o: any = {}): any => { const R = RACES[g]; const id = R ? R[0] : TESTS[g];
  return { name: 'SLOW', primaryPath: o.path ?? 'event', cardioTypes: ['run'], eventTargeted: !!R, ...(R ? { raceDate: R[1] } : {}), liftingFocus: o.focus ?? 'support_prevention', experience: o.exp ?? 'intermediate', ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs', restDays: o.rest ?? ['wed'], days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], bench: 135, squat: 155, deadlift: 185, seed: o.seed ?? 76308,
    cardioGoals: { run: { id, label: id, mileBestMins: String(Math.floor(mile / 60)), mileBestSecs: String(mile % 60), ...(id === 'run_pace_goal' ? { targetDist: '1.5', paceUnit: 'mi', targetMins: String(Math.floor((o.goal ?? mile * 1.5 * 0.97) / 60)), targetSecs: String(Math.round((o.goal ?? mile * 1.5 * 0.97) % 60)) } : {}) } } }; };
const runs = (p: any): any[] => { const out: any[] = []; for (let w = 1; w <= p.totalWeeks; w++) for (const d of ISO) for (const c of [p.weeks[w][d]?.cardio].flat()) if (c?.type === 'run') out.push({ ...c, w, d }); return out; };
const paces = (c: any): number[] => [...String(c.detail).matchAll(/(\d+:\d\d)\/mi/g)].map((m) => sec(m[1]!));
const strip = (p: any): string => JSON.stringify(p, (k, v) => (['id', 'created', '_swapUniverse', '_swapUniverseByKey'].includes(k) ? undefined : v));
const table = (h: string[], rows: (string | number)[][]): void => { console.log(`| ${h.join(' | ')} |\n|${h.map(() => '---').join('|')}|`); rows.forEach((r) => console.log(`| ${r.join(' | ')} |`)); };
const MILES = [660, 720, 780, 840, 900, 960, 1080, 1200, 1500];

/** Run cards naming a pace, and those naming one faster than the mile typed. The pace goal's own reps and tempo may be faster than today's mile, so its easy runs alone are judged. */
const faster = (g: string, m: number): string => { const cs = runs(IA.buildProgram(cfg(g, m))).filter((c) => paces(c).length && (g !== 'Pace goal (1.5 mi)' || /Slow Distance|Easy/.test(c.subtype))); return `${cs.filter((c) => paces(c).some((x) => x < m - 1)).length} of ${cs.length}`; };
const count = (t: string): void => { console.log(`\n${t}`); table(['Goal', ...MILES.map(mm)], GOALS.map((g) => [g, ...MILES.map((m) => faster(g, m))])); };
const COLS = ['fiveK', 'tenK', 'tempo', 'half', 'marathon', 'limit', 'recovery'] as const;
const row = (m: number): any => { const r = IA.eval(`paceChartLookup('mile',${m})`); return { ...r, limit: IA.eval(`steadyCapSec(paceChartLookup('mile',${m}))`) }; };
const chart = (): void => table(['Mile', '5K', '10K', 'Tempo', 'Half', 'Marathon', 'Easy limit', 'Easy'], MILES.map((m) => [mm(m), ...COLS.map((c) => mm(row(m)[c]))]));

console.log('## 1. Today: the row a mile reads\n'); chart();
console.log('\nThe mile past which each pace is faster than the athlete\'s own best mile: ' + COLS.map((c) => `${c} ${mm(row(720)[c])}`).join(', '));
count('## 2. Today: run cards that name a pace faster than the mile typed, of the run cards that name a pace');

console.log('\n## 3. The other readers of the chart, today');
const seed = (r: number): string => mm(mileFromRecoveryPace(r)!);
console.log('A mile worked back from logged easy runs: ' + ['14:30', '15:30', '16:30', '18:00', '20:00'].map((r) => `${r} a mile -> ${seed(sec(r))}`).join(', '));
console.log('A half finish projected from a mile: ' + [720, 780, 900, 1080].map((m) => `${mm(m)} -> ${hm(halfFromMilePace(m)! / 60)}`).join(', '));
const pg = (m: number, goal: number): string => { const p = IA.buildProgram(cfg('Pace goal (1.5 mi)', m, { goal })); const si = runs(p).filter((c) => /Short Interval/.test(c.subtype)); return `${mm(m)} mile, goal 1.5 mi in ${mm(goal)} (${mm(goal / 1.5)} a mile): first reps at ${mm(paces(si[0])[0]!)}, last at ${mm(paces(si[si.length - 1])[0]!)}; ${/already within/.test(si[0].note) ? 'SAYS THE GOAL IS ALREADY MET' : 'works toward it'}`; };
const PG: [number, number][] = [[720, 1080], [780, 1170], [900, 1260], [900, 1320], [1080, 1500]];
PG.forEach(([m, g]) => console.log(pg(m, g)));
{ const rp = (m: number): number => IA.eval(`rowPaceAt(paceChartLookup('mile',${m}),1.5)`); let m = 600; while (rp(m) < 720) m++; console.log(`The pace goal reads its weekly 1.5 mile pace on the mile column, so its easy runs meet the 12:00 end from a ${mm(m)} mile on`); }

console.log('\n## 4. What a slow athlete\'s easy pace could be: four ways to carry the chart on');
const vo2 = (v: number): number => -4.6 + 0.182258 * v + 0.000104 * v * v, share = (t: number): number => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t), vAt = (o: number): number => (-0.182258 + Math.sqrt(0.182258 ** 2 + 4 * 0.000104 * (o + 4.6))) / (2 * 0.000104);
const dg = (m: number): number => 1609.344 / vAt(vo2(1609.344 / (m / 60)) / share(m / 60) * 0.7) * 60, prev = CHART[13], r11 = CHART[10];
table(['Mile', 'Today', 'Last row\'s step', 'Last four rows\' slope', 'Last row\'s ratio', 'Daniels and Gilbert, 70%'], [720, 780, 840, 900, 960, 1080, 1200, 1500].map((m) => [mm(m), '14:30', ...[870 + (m - 720) / 30 * (870 - prev.recovery), 870 + (m - 720) / 120 * (870 - r11.recovery), 870 * m / 720, dg(m)].map((x) => `${mm(x)} (${Math.round((x / m - 1) * 100)}% over)`)]));
console.log('How far easy sits over the mile on the chart\'s own rows: ' + CHART.map((r) => `${mm(r.mile)} ${Math.round((r.recovery / r.mile - 1) * 100)}%`).join(', '));

console.log('\n## 5. Running 3 minutes and walking 1, the line the base plan prints today when easy is slower than 14:00');
const mix = 4 / (3 * 2.05 + 1 * 1.34) * 1609.344; console.log(`Running at 2.05 m/s (${mm(1609.344 / 2.05)} a mile, where people choose to run rather than walk) and walking at 1.34 m/s (${mm(1609.344 / 1.34)}) averages ${mm(mix)} a mile. The easy limit is that slow at a ${mm(mix / (row(720).limit / 720))} mile and slower past it, at the last row's ratio. An ordinary walk breaks the limit from a ${mm(1609.344 / 1.34 / (row(720).limit / 720))} mile on.`);

// ── the candidate: one more row at 25:00, the slowest mile the app accepts, every column at the last row's ratio ──
const snap: Record<string, string> = {}; const HOLD = [300, 480, 570, 690, 715, 720]; for (const g of GOALS) for (const m of HOLD) snap[g + m] = strip(IA.buildProgram(cfg(g, m)));
const pgEasy = (m: number): string => [...new Set(runs(IA.buildProgram(cfg('Pace goal (1.5 mi)', m))).filter((c) => /Slow Distance/.test(c.subtype)).map((c) => mm(paces(c)[0]!)))].join(', '); const pgWas = [715, 720].map(pgEasy);
const before: Record<string, any> = {}; const LIFT: any[] = [['event', 'support_prevention', ['wed']], ['both', 'strength', ['wed']], ['both', 'strength', ['mon', 'fri']]];
for (const g of GOALS) for (const m of [780, 900, 1080]) for (const [i, [path, focus, rest]] of LIFT.entries()) before[g + m + i] = IA.buildProgram(cfg(g, m, { path, focus, rest }));
{ const add: any = Object.fromEntries(Object.entries(LAST).map(([k, v]) => [k, Math.round((v as number) * 1500 / 720)])); CHART.push(add); MODULE_CHART.push(add); }
console.log('\n## 6. The candidate: the last row\'s ratio, held to a 25:00 mile\n'); chart();
count('Run cards that name a pace faster than the mile typed, with the candidate');
{ let same = 0, n = 0, moved = ''; for (const g of GOALS) for (const m of HOLD) { n++; if (strip(IA.buildProgram(cfg(g, m))) === snap[g + m]) same++; else moved += ` ${g} at ${mm(m)}`; } console.log(`\nPrograms at a 12:00 mile or faster that stay the same to the byte: ${same} of ${n}.${moved ? ' Moved:' + moved : ''}`); console.log('Their easy pace, week by week: ' + [715, 720].map((m, i) => `${mm(m)} was ${pgWas[i]}, now ${pgEasy(m)}`).join('; ')); }
console.log('A mile worked back from logged easy runs: ' + ['14:30', '15:30', '16:30', '18:00', '20:00'].map((r) => `${r} a mile -> ${seed(sec(r))}`).join(', '));
console.log('A half finish projected from a mile: ' + [720, 780, 900, 1080].map((m) => `${mm(m)} -> ${hm(halfFromMilePace(m)! / 60)}`).join(', '));
PG.forEach(([m, g]) => console.log(pg(m, g)));
{ let days = 0, n = 0, cut = 0; const by: string[] = []; for (const g of GOALS) { let gd = 0, gn = 0; for (const m of [780, 900, 1080]) for (const [i, [path, focus, rest]] of LIFT.entries()) { const b = before[g + m + i], a = IA.buildProgram(cfg(g, m, { path, focus, rest })); if (a.totalWeeks !== b.totalWeeks) throw new Error('length moved ' + g); for (let w = 1; w <= a.totalWeeks; w++) for (const d of ISO) { const s = (p: any): any[] => p.weeks[w][d]?.sections ?? []; if (!s(b).length && !s(a).length) continue; gn++; if (JSON.stringify(s(a)) !== JSON.stringify(s(b))) { gd++; if (JSON.stringify(s(a)).length < JSON.stringify(s(b)).length) cut++; } } } days += gd; n += gn; by.push(`${g} ${gd} of ${gn}`); } console.log(`Lifting days that move because an honest long run is longer on the clock, at 13:00, 15:00 and 18:00: ${days} of ${n}, ${cut} of them shorter (${by.join('; ')})`); }

console.log('\n## 7. The long run on the clock: the longest before race day, at the athlete\'s real easy pace (the last row\'s ratio)');
const easy = (m: number): number => 870 * Math.max(m, 720) / 720; const hf = (x: number): number => Math.floor(x * 2 + 1e-9) / 2;
const longs = (g: string, m: number): number[] => runs(IA.buildProgram(cfg(g, m))).filter((c) => /^Long Run/.test(c.subtype) && !/RACE DAY/.test(c.subtype) && c.dose.k === 'dist').map((c) => c.dose.mi);
table(['Mile', 'Easy', 'Marathon: 16 miles takes', '3:30 is', '3:52 is', 'Half: 12 miles takes', '3:52 is', 'Marathon race day', 'Half race day'], [720, 780, 840, 900, 960, 1080, 1200].map((m) => { const e = easy(m), r = row(m); const M = Math.max(...longs('Marathon', m)), H = Math.max(...longs('Half', m)); if (M !== 16 || H !== 12) throw new Error(`longest ${M} ${H}`); return [mm(m), mm(e), hm(16 * e / 60), hf(12600 / e) + ' mi', Math.min(16, hf(13920 / e)) + ' mi', hm(12 * e / 60), Math.min(12, hf(13920 / e)) + ' mi', hm(r.marathon * 26.2 / 60), hm(r.half * 13.1 / 60)]; }));
{ const at = (mi: number): string => { let m = 720; while (hf(13920 / easy(m)) >= mi) m++; return mm(m); }; console.log(`\nWith 3:52 as the end: the marathon's longest run drops under 15 miles from a ${at(15)} mile, and the half's under 12 from ${at(12)} and under 8 from ${at(8)}`); }
for (const m of [720, 900]) console.log(`Marathon long runs in miles at ${mm(m)}, in order (the runs given in minutes left out): today ${longs('Marathon', m).join(', ')}; with 3:52 as the end ${longs('Marathon', m).map((x) => Math.min(x, Math.max(16, x) && hf(13920 / easy(m)))).join(', ')}`);

console.log('\n## 8. Cards that would lose their number if effort took the place of pace past 12:00'); table(['Goal', 'run cards', 'name a pace', 'speed cards among them'], GOALS.map((g) => { const c = runs(IA.buildProgram(cfg(g, 900))); const p = c.filter((x) => paces(x).length); return [g, c.length, p.length, p.filter((x) => /^Speed Run|Interval|Steady/.test(x.subtype)).length]; }));
