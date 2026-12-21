// Race plans: the pace chart (PACE_CHART, core/src/engine/cardio-progression.ts) against two published formulas, from the
// same input, the athlete's mile. Read only; it rules nothing.
//   Riegel (1981): T2 = T1 * (D2 / D1) ^ k. k = 1.06 is the common value; Vickers and Vertosick 2016 (BMC Sports Sci Med
//     Rehabil 8:26, 2,303 recreational runners) ran 1.07 and found it calibrated to the half and about ten minutes fast
//     or worse for half of the marathon runners.
//   Daniels and Gilbert (Oxygen Power, 1979): VO2(v) = -4.60 + 0.182258 v + 0.000104 v^2, v in metres a minute, and the
//     share of VO2max a race of t minutes is run at, 0.8 + 0.1894393 e^(-0.012778 t) + 0.2989558 e^(-0.1932605 t).
//   node tests/measure/race-plans_pace-chart.mjs
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../core/src/engine/cardio-progression.ts', import.meta.url), 'utf8');
const body = src.split('const PACE_CHART: PaceRow[] = [')[1].split('\n];')[0];
export const CHART = [...body.matchAll(/^\s*\{(mile:.*)\},/gm)].map((m) => Object.fromEntries(m[1].split(',').map((x) => x.split(':').map((y) => y.trim())).map(([k, v]) => [k, +v])));
if (CHART.length !== 15) throw new Error('chart rows ' + CHART.length);
const KM = 1.609344, MI = { mile: 1, fiveK: 5 / KM, tenK: 10 / KM, half: 21.0975 / KM, marathon: 42.195 / KM };
export const riegel = (mile, d, k) => mile * d ** (k - 1);                      // seconds a mile
const vo2 = (v) => -4.6 + 0.182258 * v + 0.000104 * v * v;
const share = (t) => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);
const vAt = (o) => (-0.182258 + Math.sqrt(0.182258 ** 2 + 4 * 0.000104 * (o + 4.6))) / (2 * 0.000104);
export const vdot = (mile) => vo2(1609.344 / (mile / 60)) / share(mile / 60);
const race = (vd, miles) => { let lo = 1, hi = 900; const m = miles * 1609.344; for (let i = 0; i < 60; i++) { const t = (lo + hi) / 2; if (vo2(m / t) / share(t) > vd) lo = t; else hi = t; } return lo * 60 / miles; };
const at = (vd, f) => 1609.344 / vAt(vd * f) * 60;
const mm = (s) => Math.floor(Math.round(s) / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');
if (process.argv[1].endsWith('race-plans_pace-chart.mjs')) {
  const cols = ['fiveK', 'tenK', 'half', 'marathon'];
  for (const [name, f] of [['Riegel 1.06', (r, c) => riegel(r.mile, MI[c], 1.06)], ['Riegel 1.07', (r, c) => riegel(r.mile, MI[c], 1.07)], ['Daniels-Gilbert', (r, c) => race(vdot(r.mile), MI[c])]]) {
    console.log(`\n${name}: chart minus formula, seconds a mile`);
    console.log('mile  ' + cols.map((c) => c.padStart(9)).join(''));
    const sum = cols.map(() => 0);
    for (const r of CHART) console.log(mm(r.mile).padEnd(6) + cols.map((c, i) => { const d = r[c] - f(r, c); sum[i] += Math.abs(d); return d.toFixed(0).padStart(9); }).join(''));
    console.log('mean |d|' + sum.map((s) => (s / CHART.length).toFixed(1).padStart(8)).join(' '));
  }
  console.log('\nTempo, the easy limit and recovery against the same athlete, seconds a mile');
  console.log('mile  tempo  half | T at 88% | 1 hour race | limit now | easy 74% | easy 70% | recovery now | easy 65%');
  for (const r of CHART) {
    const vd = vdot(r.mile); let lo = 1, hi = 30; for (let i = 0; i < 60; i++) { const d = (lo + hi) / 2; if (race(vd, d) * d < 3600) lo = d; else hi = d; }
    console.log([mm(r.mile), mm(r.tempo), mm(r.half), mm(at(vd, 0.88)), mm(race(vd, lo)), mm((r.tempo + r.recovery) / 2), mm(at(vd, 0.74)), mm(at(vd, 0.70)), mm(r.recovery), mm(at(vd, 0.65))].join('  '));
  }
  // D357's own chart (call 6): race paces from Daniels-Gilbert; tempo the slower of the 88% line and halfway from 10K to
  // half pace (a slow runner's 10K is longer than an hour, so the 88% line alone would beat their 10K pace); the easy
  // limit the 74% line; the easy target the 70% line.
  console.log('\nThe chart D357 proposes (today in brackets)\nmile | 5K | 10K | tempo | half | marathon | easy limit | easy target');
  let bad = 0; const mv = {}; const col = ['fiveK', 'tenK', 'tempo', 'half', 'marathon', 'limit', 'recovery'];
  for (const r of CHART) {
    const vd = vdot(r.mile), n = { fiveK: race(vd, MI.fiveK), tenK: race(vd, MI.tenK), half: race(vd, MI.half), marathon: race(vd, MI.marathon), limit: at(vd, 0.74), recovery: at(vd, 0.70) };
    n.tempo = Math.max(at(vd, 0.88), (n.tenK + n.half) / 2);
    const o = { ...r, limit: (r.tempo + r.recovery) / 2 }; const seq = [r.mile, ...col.map((c) => n[c])]; if (seq.some((x, i) => i && x <= seq[i - 1])) { bad++; console.log('  out of order at ' + mm(r.mile)); }
    col.forEach((c) => { (mv[c] ??= []).push(n[c] - o[c]); });
    console.log('| ' + mm(r.mile) + ' | ' + col.map((c) => `${mm(n[c])} (${mm(o[c])})`).join(' | ') + ' |');
  }
  console.log('rows out of order: ' + bad + ' of ' + CHART.length + '; moves, seconds a mile, least to most: ' + col.map((c) => `${c} ${Math.min(...mv[c]).toFixed(0)} to ${Math.max(...mv[c]).toFixed(0)}`).join(', '));
  console.log('\nRow defects: half slower than marathon at ' + CHART.filter((r) => r.half > r.marathon).map((r) => mm(r.mile)).join(', ')
    + '; tempo at or slower than half at ' + CHART.filter((r) => r.tempo >= r.half).map((r) => mm(r.mile)).join(', '));
}
