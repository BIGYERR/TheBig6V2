// Race plans: (1) a plan opened late or by an athlete whose longest recent run is not the table's (item 2 of the running
// engine review), today and under D357's gate; (2) a program underway when the tables change, at every week it could
// change. Read out of the engine's text (race-plans_lib.mjs) and the gate as the ruling writes it, never the engine.
//   node tests/measure/race-plans_entry.mjs <source.ts> <new.ts>
import * as L from './race-plans_lib.mjs';
const [, , fs, fn] = process.argv, SRC = L.readTables(fs), NEW = L.readTables(fn);
const FLOOR = { '5K': 4, '10K': 4, HALF: 6, MARATHON: 12 }, STEP = { '5K': 0.5, '10K': 1, HALF: 1, MARATHON: 1 };
const half = (x) => Math.floor(x * 2 + 1e-9) / 2, mi = (w) => (w.unit === 'min' ? w.val / 10.5 : w.val), pct = (x) => Math.round(x * 100) + '%';
/** D357's gate: the long runs of a plan opened at week `open` by an athlete whose longest recent run is `base` miles. */
export function gate(rows, plan, open, base) {
  const s = STEP[plan], peakAt = rows.findIndex((w) => w.flags.includes('peak')), top = rows[peakAt].val;
  const step = (x) => Math.max(x + s, half(x * 1.1)), keep = Math.min(half((base * 2) / 3), top), out = [];
  let built = base, last = base, met = false; // built: the longest the athlete has reached; met: the table has taken over
  for (let i = open - 1; i < rows.length - 1; i++) {
    const w = rows[i], n = i - (open - 1); let v;
    if (w.flags.includes('cutback')) v = met && last <= (rows[i - 1]?.val ?? 0) ? w.val : Math.min(Math.max(w.val, last > w.val ? half((last * 2) / 3) : 0), half(Math.max(last, built) * (2 / 3)));
    else {
      if (!met && w.val <= step(built)) met = true;
      v = met ? w.val : step(built);
      if (i < peakAt && n >= 2) v = Math.max(v, keep);
      built = n === 0 && base > v ? base : Math.max(met ? 0 : built, v);
    }
    out.push(v); last = v;
  }
  return out;
}
console.log('## Late starts: the opening long run against the longest recent run\nToday the table is printed as it stands, with no warning above the floor.');
for (const p of L.PLANS) {
  const R = NEW[p], N = R.length, S = SRC[p]; const latest = N - FLOOR[p] + 1;
  for (const [t, T] of [['source', S], ['new', R]]) {
    let big = 0, n = 0, worst = [0]; const bases = { '5K': [1, 2, 3], '10K': [2, 3, 4], HALF: [3, 4, 5, 6], MARATHON: [4, 6, 8, 10] }[p];
    for (let o = 1; o <= latest; o++) for (const b of bases) { n++; const r = mi(T[o - 1]) / b - 1; if (r > 0.3) big++; if (r > worst[0]) worst = [r, o, b, mi(T[o - 1])]; }
    console.log(`${p.padEnd(8)} ${t.padEnd(6)} openings 1 to ${latest} x bases ${bases.join('/')}: first long run over 30% past the longest recent run in ${big} of ${n}; worst week ${worst[1]}, ${worst[2]} mi athlete, ${(+worst[3]).toFixed(1)} mi (+${pct(worst[0])})`);
  }
}
console.log('\n## The gate, on the new tables (long runs from the opening week to the week before the race)');
for (const [p, o, b] of [['5K', 1, 1], ['5K', 3, 1], ['10K', 1, 2], ['10K', 4, 3], ['HALF', 1, 2], ['HALF', 1, 5], ['HALF', 5, 4], ['HALF', 9, 5], ['HALF', 1, 13.1], ['MARATHON', 1, 4], ['MARATHON', 1, 13.1], ['MARATHON', 7, 6], ['MARATHON', 7, 10]]) {
  const R = NEW[p], g = gate(R, p, o, b), pk = Math.max(...g), top = Math.max(...R.slice(0, -1).map((w) => w.val));
  console.log(`${p.padEnd(8)} opens week ${o}, longest recent run ${b}: ${g.join(', ')}\n${' '.repeat(9)}table:${' '.repeat(29 + String(b).length - 4)} ${R.slice(o - 1, -1).map((w) => w.val).join(', ')} | longest ${pk} of ${top}${pk < (top * 2) / 3 ? ' : UNDER TWO THIRDS, warned' : ''}`);
}
console.log('\n## A program underway: source weeks 1 to w-1 run, then the new table from week w');
for (const p of L.PLANS) {
  const S = SRC[p], R = NEW[p], N = S.length; let line = [], over = 0, worst = [-1];
  for (let w = 2; w < N; w++) {
    const m = Math.max(...S.slice(Math.max(0, w - 5), w - 1).map(mi)), stay = mi(S[w - 1]) / m - 1, sw = R[w - 1].val / m - 1;
    if (sw > 0.1001 && sw > stay + 0.05) over++;
    if (sw > worst[0]) worst = [sw, w, stay]; line.push(`${w}: ${mi(S[w - 1]).toFixed(1)}→${R[w - 1].val} (${pct(stay)}→${pct(sw)})`);
  }
  console.log(`${p}: step over the longest run of the four weeks before, staying → switching\n  ${line.join('; ')}\n  switch weeks more than 5 points steeper than staying, and over 10%: ${over} of ${N - 2}; steepest ${pct(worst[0])} at week ${worst[1]} (staying ${pct(worst[2])})`);
  const miss = []; for (let w = 2; w < N; w++) { const pk = Math.max(...S.slice(0, w - 1).map(mi), ...R.slice(w - 1, -1).map((x) => x.val)); if (pk < Math.max(...R.slice(0, -1).map((x) => x.val)) - 0.01) miss.push(`${w} (${pk.toFixed(1)})`); }
  console.log(`  longest run lost by switching at week: ${miss.join(', ') || 'none'}`);
}
console.log('\n## The same switch under the gate: opened at week w from the longest long run of the four weeks before it');
for (const p of L.PLANS) {
  const S = SRC[p], R = NEW[p], N = S.length; let steep = 0, low = []; const full = Math.max(...R.slice(0, -1).map((x) => x.val));
  for (let w = 2; w < N; w++) {
    const m = Math.max(...S.slice(Math.max(0, w - 5), w - 1).map(mi)), g = gate(R, p, w, m), d = g[0] - m;
    if (d > STEP[p] + 0.01 && g[0] / m > 1.1001) steep++;
    const pk = Math.max(...S.slice(0, w - 1).map(mi), ...g); if (pk < full - 0.01) low.push(`${w} (${pk.toFixed(1)})`);
  }
  console.log(`${p}: first long run past both the plan's step and 10%: ${steep} of ${N - 2} switch weeks; longest run under the table's ${full} when switching at week: ${low.join(', ') || 'none'}`);
}
