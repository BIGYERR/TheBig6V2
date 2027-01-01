// The pace chart's 12:00 row: its marathon is under twice its half. What two corrections would print, at 12:00 and carried
// on past it (D364), who moves at 12:00 or faster, and what the releases since 1.13.0 put on the long run past 12:00.
// The candidates are tried on the engine's own chart in this process alone; no file of the app moves.
//   cd tests && node --no-warnings measure/pace-chart_corrected-row.ts
import { loadCore, pinClock } from '../support/core-engine.ts';
const IA: any = loadCore(); pinClock(IA, '2026-08-03T09:00:00');
const CHART: any[] = IA.eval('PACE_CHART'), L = CHART[14], WAS = { ...L };
if (CHART.length !== 15 || L.mile !== 720 || L.marathon !== 825) throw new Error('the chart moved');
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const mm = (s: number): string => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`, hm = (s: number): string => mm(s / 60);
const table = (h: string[], rows: (string | number)[][]): void => { console.log(`| ${h.join(' | ')} |\n|${h.map(() => '---').join('|')}|`); rows.forEach((r) => console.log(`| ${r.join(' | ')} |`)); };
const RACES: any = { '5K': ['run_5k', '2026-09-27'], '10K': ['run_10k', '2026-09-27'], Half: ['run_half', '2026-11-08'], Marathon: ['run_marathon', '2026-12-06'] };
const cfg = (g: string, mile: number, o: any = {}): any => { const [id, date] = RACES[g] ?? [g, null]; return { name: 'ROW', primaryPath: o.path ?? 'event', cardioTypes: ['run'], eventTargeted: !!date, ...(date ? { raceDate: date } : {}), liftingFocus: o.focus ?? 'support_prevention', experience: o.exp ?? 'intermediate', ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs', restDays: o.rest ?? ['wed'], days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], bench: 135, squat: 155, deadlift: 185, seed: 76308, ...(o.open ? { _runOpen: o.open } : {}),
  cardioGoals: { run: { id, label: id, mileBestMins: String(Math.floor(mile / 60)), mileBestSecs: String(mile % 60), ...(id === 'run_pace_goal' ? { targetDist: '1.5', paceUnit: 'mi', targetMins: String(Math.floor(mile * 1.455 / 60)), targetSecs: String(Math.round(mile * 1.455 % 60)) } : {}) } } }; };
const runs = (p: any): any[] => { const out: any[] = []; for (let w = 1; w <= p.totalWeeks; w++) for (const d of ISO) for (const c of [p.weeks[w][d]?.cardio].flat()) if (c?.type === 'run') out.push({ ...c, w, d }); return out; };
const build = (...a: Parameters<typeof cfg>): any => IA.buildProgram(cfg(...a));
const vo2 = (v: number): number => -4.6 + 0.182258 * v + 0.000104 * v * v, share = (t: number): number => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);
const dg = (mile: number, dist: number): number => { const v1 = vo2(1609.344 / (mile / 60)) / share(mile / 60); let lo = 1, hi = 900; for (let i = 0; i < 60; i++) { const t = (lo + hi) / 2; if (vo2(dist * 1609.344 / t) / share(t) > v1) lo = t; else hi = t; } return lo * 60; };
const set = (best: number, pace: number): void => { L.marBest = best; L.marathon = pace; };

console.log('## 1. The slow end of the chart as the source prints it\n');
table(['Mile', 'Half', 'Marathon', 'Marathon over half', 'Half pace', 'Marathon pace', 'Marathon by Daniels and Gilbert'], CHART.slice(8).map((r) => [mm(r.mile), hm(r.halfBest), hm(r.marBest), (r.marBest / r.halfBest).toFixed(3), mm(r.half), mm(r.marathon), `${hm(dg(r.mile, 26.219))}, ${mm(dg(r.mile, 26.219) / 26.219)}`]));
console.log('Rows whose marathon is under twice their half: ' + CHART.filter((r) => r.marBest < 2 * r.halfBest).map((r) => mm(r.mile)).join(', ') + '; exactly twice: ' + CHART.filter((r) => r.marBest === 2 * r.halfBest).map((r) => mm(r.mile)).join(', '));
const CAND: [string, number, number][] = [['As printed', 21600, 825], ['A: twice the half', 22200, 850], ['B: the chart\'s own 15:00 a row from 10:30', 22500, 860]];
console.log('\n## 2. Three rows at 12:00\n');
table(['', 'Marathon', 'over 26.219 miles', 'Pace, to the chart\'s 5 seconds', 'Over half pace', 'Step from 11:30'], CAND.map(([n, b, p]) => [n, hm(b), mm(b / 26.219), mm(p), `${p - 845} s`, `${p - 800} s`]));

const MILES = [690, 705, 720, 780, 900, 1080], keep: Record<string, string> = {}, GOALS = [...Object.keys(RACES), 'run_pace_goal', 'run_base'];
const strip = (p: any): string => JSON.stringify(p, (k, v) => (['id', 'created', '_swapUniverse', '_swapUniverseByKey'].includes(k) ? undefined : v));
const cards = (p: any): string[] => runs(p).map((c) => c.w + c.d + c.subtype + '|' + c.detail);
const HOLD = [480, 660, 690, 691, 705, 715, 720], was: Record<string, string[]> = {}; let shown = false;
for (const g of GOALS) for (const m of HOLD) { const p = build(g, m); keep[g + m] = strip(p); was[g + m] = cards(p); if (strip(build(g, m)) !== keep[g + m]) throw new Error('not itself'); }
const tempo5 = (g: string): string => runs(build(g, 720)).filter((c) => /23:00/.test(c.detail)).map((c) => c.detail.split('\n').filter((x: string) => /at .* Pace/.test(x) && !/progression/.test(x)).join('; ')).join(' // ');
const d31 = ['Half', 'Marathon'].map((g) => tempo5(g));
for (const [n, b, p] of CAND.slice(1)) {
  set(b, p); console.log(`\n## 3. ${n}: who moves at 12:00 or faster, with nothing else changed\n`);
  table(['Goal', ...HOLD.map(mm)], GOALS.map((g) => [g, ...HOLD.map((m) => { const q = build(g, m); if (strip(q) === keep[g + m]) return 'same'; const a = cards(q), k = a.filter((x, i) => x !== was[g + m]![i]).length; return `${k} of ${a.length} run cards`; })]));
  const now = ['Half', 'Marathon'].map((g) => tempo5(g)); if (!shown) { shown = true; console.log(`\nThe 23 minute progression at 12:00, half: was ${d31[0]}; now ${now[0]}\nMarathon: was ${d31[1]}; now ${now[1]}`); }
  { let k = 0, t = 0; for (const g of GOALS) for (const m of HOLD) { t++; const s = (x: string): string => JSON.stringify(Object.values(JSON.parse(x).weeks).map((w: any) => ISO.map((d) => w[d]?.sections))); if (s(strip(build(g, m))) !== s(keep[g + m]!)) k++; } console.log(`Programs whose lifting moves: ${k} of ${t}`); }
}
console.log('\n## 4. Carried on past 12:00 at the corrected row\'s own proportions (D364 call 1)');
const COLS = ['fiveK', 'tenK', 'tempo', 'half', 'marathon', 'recovery'] as const;
for (const [n, b, p] of CAND) {
  set(b, p); CHART.push(Object.fromEntries(Object.entries(L).map(([k, v]) => [k, Math.round((v as number) * 1500 / 720)]))); console.log(`\n${n}\n`);
  table(['Mile', '5K', '10K', 'Tempo', 'Half', 'Marathon', 'Easy', 'Half finish', 'Marathon finish'], MILES.map((m) => { const r = IA.eval(`paceChartLookup('mile',${m})`); return [mm(m), ...COLS.map((c) => mm(r[c])), hm(r.halfBest), hm(r.marBest)]; })); CHART.pop();
}

console.log('\n## 5. The 3:52 end (D364 call 4) on 1.20.0, with correction A and the longer chart');
set(22200, 850); CHART.push(Object.fromEntries(Object.entries(L).map(([k, v]) => [k, Math.round((v as number) * 1500 / 720)])));
const old = IA.eval('nrcLongMiles'), open = (mi: number, o: any = {}): any => ({ week: 1, mi, ease: 1, ...o });
const longs = (g: string, m: number, o: any): string => runs(build(g, m, o)).filter((c) => /^Long Run/.test(c.subtype) && !/RACE DAY/.test(c.subtype)).map((c) => (c.dose.k === 'dist' ? c.dose.mi : c.dose.mins + ' min')).join(', ');
const easy = (g: string, m: number, o: any): string => runs(build(g, m, o)).filter((c) => /Recovery/.test(c.subtype) && c.w <= 3).map((c) => (c.dose.k === 'dist' ? c.dose.mi + ' mi' : c.dose.mins)).join(', ');
const CASES: [string, string, number, any][] = [['Marathon', 'no answer', 900, {}], ['Marathon', 'longest 16', 900, { open: open(16) }], ['Marathon', 'longest 5', 900, { open: open(5) }], ['Half', 'longest 10, 25 miles a week', 900, { open: open(10, { weekly: 25 }) }], ['Half', 'longest 10, 25 miles a week, lifting goal', 900, { path: 'both', focus: 'strength', open: open(10, { weekly: 25 }) }], ['Half', 'no answer', 1080, {}]];
const show = (t: string): void => { console.log(`\n${t}\n`); table(['', 'Mile', 'Long runs', 'Easy runs, weeks 1 to 3'], CASES.map(([g, n, m, o]) => [`${g}, ${n}`, mm(m), longs(g, m, o), easy(g, m, o)])); };
CHART.pop(); show('Today'); CHART.push(Object.fromEntries(Object.entries(L).map(([k, v]) => [k, Math.round((v as number) * 1500 / 720)]))); show('The longer chart alone');
IA.eval('nrcLongMiles = function(g, L, r){ return L.unit === "mi" && r > 870 ? Math.min(L.val, Math.floor(13920 / r * 2 + 1e-9) / 2) : L.unit === "mi" && g === "run_marathon" ? Math.min(L.val, Math.max(16, Math.floor(12600 / r * 2) / 2)) : L.val; }');
if (IA.eval('nrcLongMiles') === old) throw new Error('the try did not take'); show('The longer chart and the 3:52 end');
console.log('\nThe card under the race date offers the half when the held plan stops under 15 miles and under the plan\'s own longest (longRunReach):');
table(['Marathon, mile', 'Longest typed', 'The held plan reaches', 'The plan\'s own longest', 'Offers the half'], [720, 780, 900, 1080].flatMap((m) => [5, 16].map((mi) => { const g = IA.eval(`runGate('run_marathon', {week:1, mi:${mi}}, 'intermediate', ${m})`); return [mm(m), mi, g ? g.longest : 'not held', g ? g.planLongest : '', g && g.longest < g.planLongest - 0.01 && g.longest < 14.99 ? 'yes' : 'no']; })));
{ const o = [{ path: 'event', focus: 'support_prevention', rest: ['wed'] }, { path: 'both', focus: 'strength', rest: ['mon', 'fri'] }]; let bad = 0, n = 0; for (const g of Object.keys(RACES)) for (const m of [721, 780, 900, 1080, 1500]) for (const x of o) for (const op of [null, open(3), open(10, { weekly: 25 })]) for (const c of runs(build(g, m, { ...x, open: op }))) if (/^Long Run/.test(c.subtype) && !/RACE DAY|TIME TRIAL/.test(c.subtype) && c.dose.k === 'dist') { n++; if (c.dose.mi * 870 * m / 720 > 13920 + 5) bad++; } console.log(`\nLong runs past 3:52 at the athlete's easy pace, 12:01 to 25:00, any answers: ${bad} of ${n}`); }

console.log('\n## 6. The cards that move at 12:00, and race pace against the easy limit');
CHART.pop(); IA.eval('nrcLongMiles = function(g, L, r){ return g === "run_marathon" && L.unit === "mi" ? Math.min(L.val, Math.max(16, Math.floor(12600 / r * 2) / 2)) : L.val; }');
for (const [n, b, p] of CAND) {
  set(b, p); const over = (k: string): string => { for (let m = 300; m <= 720; m++) { const r = IA.eval(`paceChartLookup('mile',${m})`); if (r[k] >= IA.eval(`steadyCapSec(paceChartLookup('mile',${m}))`)) return mm(m); } return 'never'; };
  console.log(`${n}: race pace is no faster than the easy limit from, half ${over('half')}, marathon ${over('marathon')}`);
}
console.log('Easy limit minus marathon pace, as printed, seconds: ' + CHART.map((r) => { const w = r === L ? WAS : r; return `${mm(w.mile)} ${Math.round((w.tempo + w.recovery) / 2) - w.marathon}`; }).join(', '));
for (const g of ['Half', 'Marathon']) { set(WAS.marBest, WAS.marathon); const a = runs(build(g, 720)); set(22200, 850); const z = runs(build(g, 720)); a.forEach((c, i) => { if (c.detail !== z[i].detail) console.log(`\n${g}, week ${c.w}, ${c.subtype}\n  was ${c.detail.replace(/\n/g, ' / ')}\n  A   ${z[i].detail.replace(/\n/g, ' / ')}`); }); const f = z.filter((c: any) => /then the last/.test(c.detail)); f.forEach((c: any) => console.log(`\n${g}, week ${c.w}, the finish card with A: ${c.detail}`)); }
