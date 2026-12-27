// Race plans: a late or light start on the tables as they ship (D357 A2 to A5), and three gates for it. Today's column
// is read off programs the engine builds; the gates are arithmetic on those same rows, typed here from the ruling's
// words and never asked of the engine (it has none). An athlete is one number: the longest recent run, in miles.
//   cd tests && node --no-warnings measure/race-plans_entry-gate.ts <a copy of 1.7.0's nrc-race-bike-swim.ts>
import { loadCore, pinClock } from '../support/core-engine.ts';
import { createHash } from 'node:crypto';
import * as L from './race-plans_lib.mjs';
/** The weeks alone: the program carries its config, so a digest of the whole would move with the answer itself. */
const weeksHash = (p: any): string => createHash('sha256').update(JSON.stringify(p.weeks)).digest('hex').slice(0, 12);
const IA: any = loadCore();
pinClock(IA, '2026-08-03T09:00:00');
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const PLANS: Record<string, { id: string; tw: number; floor: number; race: string; bases: number[]; step: number; want: number[] }> = {
  // want: the long runs typed from the A2 and A3 grids (minutes as minutes), the race left out. The reader must match them.
  '5K': { id: 'run_5k', tw: 8, floor: 4, race: '2026-09-27', bases: [1, 2, 3], step: 0.5, want: [2, 2.5, 3, 3, 3.5, 4, 3.1] },
  '10K': { id: 'run_10k', tw: 8, floor: 4, race: '2026-09-27', bases: [2, 3, 4], step: 1, want: [3.1, 3.7, 4.5, 5.5, 6.2, 7, 6.2] },
  HALF: { id: 'run_half', tw: 14, floor: 6, race: '2026-11-08', bases: [3, 4, 5, 6], step: 1, want: [3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6] },
  MARATHON: { id: 'run_marathon', tw: 18, floor: 12, race: '2026-12-06', bases: [4, 6, 8, 10], step: 1.5, want: [5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120, 14, 16, 90, 18, 15, 12, 10] },
};
const cfg = (id: string, race: string, base: string, mile = 8): any => ({
  name: 'ENTRY', primaryPath: 'event', cardioTypes: ['run'], cardioGoals: { run: { id, label: id, mileBestMins: String(mile), mileBestSecs: '00', ...(base ? { baselineDist: base, baseline: base + 'mi' } : {}) } },
  eventTargeted: true, raceDate: race, liftingFocus: 'support_prevention', experience: 'intermediate', ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs', restDays: ['wed'], days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], bench: 135, squat: 155, deadlift: 185, seed: 76308,
});
type Row = { mi: number; speed: number; name: string; easy: number };
/** A plan's weeks as the engine prints them: long run in miles at the athlete's easy pace, the speed day's whole minutes, its headline. */
function weeks(id: string, race: string, mile: number): Row[] {
  const p = IA.buildProgram(cfg(id, race, '5', mile)); const out: Row[] = [];
  for (let w = 1; w <= p.totalWeeks; w++) {
    const c = ISO.map((d) => p.weeks[w][d]?.cardio).filter(Boolean);
    const l = c.find((x: any) => /^Long Run/.test(x.subtype)), s = c.find((x: any) => /^Speed Run/.test(x.subtype));
    out.push({ mi: l.dose.k === 'time' ? l.dose.mins / (l.dose.tgt / 60) : l.dose.mi, speed: s ? +(/Whole run about (\d+):/.exec(s.detail)?.[1] ?? NaN) : 0, name: s ? s.detail.split('\n')[0] : '', easy: l.dose.tgt / 60 });
  }
  return out;
}
const half = (x: number): number => Math.floor(x * 2 + 1e-9) / 2, pct = (x: number): string => (x > 0 ? '+' : '') + Math.round(x * 100) + '%', r1 = (x: number): number => Math.round(x * 10) / 10;
type Gate = (t: number[], open: number, base: number, step: number, cut: boolean[]) => number[];
/** The weeks the tables mark as cutbacks, typed from A2 and A3. */
const CUTS: Record<string, number[]> = { '5K': [], '10K': [], HALF: [10, 12], MARATHON: [4, 7, 13] };
const cutsOf = (p: string): boolean[] => Array.from({ length: PLANS[p]!.tw }, (_, i) => CUTS[p]!.includes(i + 1));
const none: Gate = (t, o) => t.slice(o - 1);
/** Call 8 as proposed, its climbing half (race-plans_entry.mjs's gate, read in miles): a step a week, two thirds on a cutback, the table for good once it is within a step. */
const call8: Gate = (t, o, base, step, cut) => { const s = Math.min(step, 1); const up = (x: number): number => Math.max(x + s, half(x * 1.1)); let built = base, last = base, met = false; const out: number[] = []; for (let i = o - 1; i < t.length; i++) { let v: number; if (cut[i]) v = met && last <= (t[i - 1] ?? 0) + 0.01 ? t[i]! : Math.min(Math.max(t[i]!, last > t[i]! ? half(last * 2 / 3) : 0), half(Math.max(last, built) * 2 / 3)); else { if (!met && t[i]! <= up(built) + 0.01) met = true; v = met ? t[i]! : up(built); built = i === o - 1 && base > v ? base : Math.max(met ? 0 : built, v); } out.push(v); last = v; } return out; };
/** The simple gate (A6): never more than double, nor more past the longest so far than a step, or the share the table itself rises that week. */
const simple: Gate = (t, o, base, s) => { let built = base; const out: number[] = []; for (let i = o - 1; i < t.length; i++) { const was = i ? Math.max(...t.slice(0, i)) : t[0]!; const top = Math.min(built * 2, Math.max(built + s, built * Math.max(1, t[i]! / was))); const v = t[i]! <= top + 0.01 ? t[i]! : half(top); built = Math.max(built, v); out.push(v); } return out; };
/** The steepest rise over the longest run of the four weeks before (the typed answer counts for the first four). */
const steepest = (g: number[], base: number): number => Math.max(...g.map((v, i) => v / Math.max(...g.slice(Math.max(0, i - 4), i), i < 4 ? base : 0) - 1));

console.log('## 0. The reader against the ruled grids, and whether a race plan reads the answer at all');
const T: Record<string, Row[]> = {};
for (const [p, P] of Object.entries(PLANS)) {
  const W = weeks(P.id, P.race, 8); T[p] = W;
  const got = W.slice(0, -1).map((x, i) => (P.want[i]! > 60 ? Math.round(x.mi * x.easy) : x.mi)); if (JSON.stringify(got) !== JSON.stringify(P.want)) throw new Error(p + ' reads ' + got);
  const d = ['', '1', '5', '12'].map((b) => weeksHash(IA.buildProgram(cfg(P.id, P.race, b)))); console.log(`${p}: ${got.length} long runs read as ruled; the weeks with the answer blank, 1, 5 and 12 mi: ${new Set(d).size === 1 ? 'one and the same' : d.join(' ')}`);
}
const nsw = ['1', '6'].map((b) => { const c = cfg('run_base', '', b); c.eventTargeted = false; return weeksHash(IA.buildProgram(c)); }); console.log('the same answer on a base building goal (it must move): ' + (nsw[0] === nsw[1] ? 'NO MOVE, instrument dead' : 'moves'));

// raceAlignment warns when the race is under the floor in whole weeks: from the Monday of week w to a Sunday race that is tw - w, so week tw - floor is the last with no warning.
for (const P of Object.values(PLANS)) for (const [w, want] of [[P.tw - P.floor, false], [P.tw - P.floor + 1, true]] as const) { const [y, m, d] = P.race.split('-').map(Number) as [number, number, number], at = new Date(Date.UTC(y, m - 1, d - 6 - 7 * (P.tw - w))).toISOString().slice(0, 10), al = IA.raceAlignment(P.id, P.race, true, at); if (al.openWeek !== w || al.underFloor !== want) throw new Error(`${P.id} week ${w}: ${al.openWeek} ${al.underFloor}`); }
const GATES: [string, Gate][] = [['today', none], ['call 8', call8], ['simple', simple]];
for (const [title, late] of [['openings the app takes with no warning', false], ['openings under the floor, warned today', true]] as const) {
  console.log(`\n## 1. The first long run against the longest recent run: ${title}\n| Plan | openings x athletes | gate | over 10% | over 30% | more than double | steepest first run | steepest later | longest run: least, of the table's |\n|---|---|---|---|---|---|---|---|---|`);
  for (const [p, P] of Object.entries(PLANS)) {
    const t = T[p]!.slice(0, -1).map((x) => x.mi), last = P.tw - P.floor, os: number[] = []; for (let o = 1; o < P.tw; o++) if (late ? o > last : o <= last) os.push(o);
    for (const [g, G] of GATES) {
      let n = 0, a = 0, b = 0, c = 0, top = [-1, 0, 0, 0], later = -1, least = 99;
      for (const o of os) for (const base of P.bases) { n++; const s = G(t, o, base, P.step, cutsOf(p)), j = s[0]! / base - 1; if (j > 0.1001) a++; if (j > 0.3001) b++; if (j > 1.0001) c++; if (j > top[0]!) top = [j, o, base, s[0]!]; if (s.length > 1) later = Math.max(later, steepest(s, base)); least = Math.min(least, Math.max(...s)); }
      console.log(`| ${g === 'today' ? p : ''} | ${g === 'today' ? `weeks ${os[0]} to ${os.at(-1)} x ${P.bases.join('/')} mi = ${n}` : ''} | ${g} | ${a} | ${b} | ${c} | ${pct(top[0]!)} (week ${top[1]}, ${top[2]} mi athlete, ${r1(top[3]!)} mi) | ${pct(later)} | ${r1(least)} of ${Math.max(...t)} |`);
    }
  }
}
console.log("\n## 2. The table's own steepest rise, for scale"); for (const [p, P] of Object.entries(PLANS)) { const t = T[p]!.slice(0, -1).map((x) => x.mi); const j = t.map((v, i) => (i ? v / Math.max(...t.slice(Math.max(0, i - 4), i)) - 1 : 0)); console.log(`${p}: ${pct(Math.max(...j))}; weeks over 10%: ${j.filter((x) => x > 0.1001).length} of ${t.length}`); void P; }

console.log('\n## 3. The speed day of the opening week against the longest recent run, in minutes at easy pace (8:00 mile)\nrow = the speed day of the latest climbing row whose long run is no longer than the gated one\n| Plan | openings x athletes | speed day over the longest run by 10%, today | by row | more than double, today | by row |\n|---|---|---|---|---|---|');
/** The row that fits a long run of v miles in week w: the table's own when the long run is the table's, else the latest climbing row at or under it. */
const rowFor = (t: number[], w: number, v: number): number => { if (v >= t[w - 1]! - 0.01) return w; let r = 1; for (let i = 0; i < w; i++) if (t[i]! <= v + 0.01 && t[i]! >= Math.max(...t.slice(0, i), 0) - 0.01) r = i + 1; return r; };
for (const [p, P] of Object.entries(PLANS)) {
  const W = T[p]!, t = W.slice(0, -1).map((x) => x.mi); let n = 0, a = 0, a2 = 0, c = 0, c2 = 0;
  for (let o = 1; o < P.tw; o++) for (const base of P.bases) { n++; const m = base * W[0]!.easy, v = simple(t, o, base, P.step, [])[0]!, x = W[o - 1]!.speed, y = W[rowFor(t, o, v) - 1]!.speed; if (x > m * 1.1) a++; if (y > m * 1.1) a2++; if (x > m * 2) c++; if (y > m * 2) c2++; }
  console.log(`| ${p} | ${n} | ${a} | ${a2} | ${c} | ${c2} |`);
}

console.log('\n## 4. Whole plans under each gate');
for (const [p, o, base] of [['5K', 1, 1], ['5K', 4, 1], ['10K', 1, 2], ['10K', 4, 3], ['10K', 5, 2], ['HALF', 1, 2], ['HALF', 1, 5], ['HALF', 5, 4], ['HALF', 7, 5], ['HALF', 8, 3], ['HALF', 8, 5], ['HALF', 9, 3], ['HALF', 9, 5], ['HALF', 11, 5], ['MARATHON', 1, 3], ['MARATHON', 1, 4], ['MARATHON', 5, 5], ['MARATHON', 6, 6], ['MARATHON', 6, 10], ['MARATHON', 7, 4], ['MARATHON', 7, 6], ['MARATHON', 7, 10], ['MARATHON', 10, 6]] as const) {
  const P = PLANS[p]!, W = T[p]!, t = W.slice(0, -1).map((x) => x.mi); console.log(`${p} opens week ${o}, longest recent run ${base}`);
  for (const [g, G] of GATES) { const s = G(t, o, base, P.step, cutsOf(p)); console.log(`  ${g.padEnd(7)} ${s.map(r1).join(', ')} | longest ${r1(Math.max(...s))}`); }
  const s = simple(t, o, base, P.step, []), rows = s.map((v, i) => rowFor(t, o + i, v)); console.log(`  rows    ${rows.join(', ')}${rows.some((r, i) => i && r === rows[i - 1]) ? '  (a row twice running)' : ''}`);
  if (process.argv.includes('--speed')) rows.forEach((r, i) => console.log(`     week ${o + i}: ${W[r - 1]!.name}`));
}
let twice = 0, all = 0, bites = 0; for (const [p, P] of Object.entries(PLANS)) { const t = T[p]!.slice(0, -1).map((x) => x.mi); for (let o = 1; o < P.tw; o++) for (const b of P.bases) { all++; const s = simple(t, o, b, P.step, []); if (s.some((v, i) => v < t[o - 1 + i]! - 0.01)) bites++; const r = s.map((v, i) => rowFor(t, o + i, v)); if (r.some((x, i) => i && x === r[i - 1])) twice++; } } console.log(`the simple gate changes ${bites} of ${all} starts; a row runs twice in a row in ${twice} of ${all}`);

console.log('\n## 5. On the table at the start: does a gate leave an athlete on schedule alone, at every opening and chart row');
for (const [g, G] of GATES.slice(1)) { let n = 0, off = 0; for (const [p, P] of Object.entries(PLANS)) for (let m = 5; m <= 12; m++) { const t = weeks(P.id, P.race, m).slice(0, -1).map((x) => x.mi); for (let o = 1; o < P.tw; o++) { n++; const base = o === 1 ? t[0]! : Math.max(...t.slice(0, o - 1)); if (G(t, o, base, P.step, cutsOf(p)).some((v, i) => Math.abs(v - t[o - 1 + i]!) > 0.01)) off++; } } console.log(`${g}: moved ${off} of ${n}`); }

console.log('\n## 6. A program that switched from the 1.7.0 tables at week w: the first long run over the longest of the four weeks before, staying → switching');
const OLD = L.readTables(process.argv[2]!);
for (const [p] of Object.entries(PLANS)) {
  const t = T[p]!.slice(0, -1).map((x) => x.mi), s = OLD[p]!.map((w: any) => (w.unit === 'min' ? w.val / 10.5 : w.val)); const line: string[] = []; let over = 0;
  for (let w = 2; w <= t.length; w++) { const m = Math.max(...s.slice(Math.max(0, w - 5), w - 1)), a = s[w - 1] / m - 1, b = t[w - 1]! / m - 1; if (b > 0.1001 && b > a + 0.05) { over++; line.push(`week ${w}: ${r1(m)} → ${r1(t[w - 1]!)} mi, ${pct(b)} (staying ${pct(a)})`); } }
  console.log(`${p}: ${over} of ${t.length - 1} switch weeks steeper than staying and over 10%. ${line.join('; ')}`);
}
console.log('\n## 7. The race date brought forward by n weeks from week w, on schedule until then: the next long run over the longest so far, today and under the simple gate');
for (const [p, P] of Object.entries(PLANS)) { const t = T[p]!.slice(0, -1).map((x) => x.mi); let n = 0, a = 0, c = 0, w0 = [-1, 0, 0], g = -1; for (let w = 2; w < P.tw - 1; w++) for (let k = 1; w + k < P.tw; k++) { n++; const m = Math.max(...t.slice(0, w - 1)), j = t[w + k - 1]! / m - 1; if (j > 0.3) a++; if (j > 1) c++; if (j > w0[0]!) w0 = [j, w, k]; g = Math.max(g, simple(t, w + k, m, P.step, [])[0]! / m - 1); } console.log(`${p}: over 30% in ${a} of ${n}, more than double in ${c}; steepest ${pct(w0[0]!)} (week ${w0[1]}, ${w0[2]} weeks sooner); under the gate ${pct(g)}`); }
console.log('\n## 8. Every opening, every athlete, every chart row: the simple gate broken');
{ let n = 0, bad = 0, dbl = 0, low = 0, lowNew = 0, starts = 0; const by: Record<string, string> = {}; for (const [p, P] of Object.entries(PLANS)) { let pl = 0, pn = 0; for (let m = 5; m <= 12; m++) { const t = weeks(P.id, P.race, m).slice(0, -1).map((x) => x.mi), top = Math.max(...t); for (let o = 1; o < P.tw; o++) for (let b = 1; b <= 20; b += 0.5) { let built = b; const s = simple(t, o, b, P.step, []); s.forEach((v, i) => { n++; const was = Math.max(...t.slice(0, Math.max(1, o - 1 + i))); if (v > t[o - 1 + i]! + 0.01 || v > Math.max(built + P.step, built * t[o - 1 + i]! / was) + 0.011) bad++; if (v > built * 2 + 0.01) dbl++; built = Math.max(built, v); }); if (m === 8 && P.bases.includes(b)) { starts++; const l = Math.max(...s) < top * 2 / 3 - 0.01 && Math.max(...s, b) < top * 2 / 3 - 0.01; if (l) { low++; pl++; if (o <= P.tw - P.floor) { lowNew++; pn++; } } } } } by[p] = `${pl} (${pn})`; } console.log(`${n} long runs: ${bad} past the rule or the table, ${dbl} more than double`); console.log(`the "too late" line (the longest run stays under two thirds of the table's): ${low} of ${starts} starts, ${lowNew} of them with no warning today. By plan: ${Object.entries(by).map((x) => x.join(' ')).join(', ')}`); }
