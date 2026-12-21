// Race plans: the review of D270 before it is built (Mario, 2026-12-21). NRC's tables, D270's and any third copy, side
// by side, read out of the engine's text by race-plans_lib.mjs, never through the engine. At an 8:00 mile.
//   1. week by week: the session printed on one speed day, its minutes at each pace, its longest unbroken hard effort,
//      and the last week with real race-pace work (4 minutes or more in one session, before race week and the race);
//   2. the marathon's minutes at marathon pace, on speed days and in the long runs;
//   3. load: weekly time on feet for 4 runs (one speed day) and 5 (two), its climb, and the long run against the longest
//      of the four weeks before it (Frandsen 2025's line is 10%);
//   4. overlap with the source: sessions, pairs, long runs and easy runs in the same week, and sessions held at all.
// The three copies: node tests/measure/race-plans_derive-tables.mjs <engine> <d270.ts>
//                   node tests/measure/race-plans_tables.mjs <engine> <new.ts>
//   node tests/measure/race-plans_review.mjs <source.ts> <d270.ts> <new.ts> [--weeks]
import * as L from './race-plans_lib.mjs';
const [, , fs, fd, fn] = process.argv;
const V = [['NRC', L.readTables(fs), false], ['D270', L.readTables(fd), false], ['NEW', L.readTables(fn), true]];
for (const [n, T] of V) { const c = L.check(T); if (c.bad.length) { console.error(n, c); process.exit(1); } console.log(`reader: ${n}, ${c.n} distinct sessions, each headline's stated work equals the minutes read`); }
const f1 = (x) => x.toFixed(1), NEAR = { '5K': ['fiveK'], '10K': ['tenK'], HALF: ['half', 'tempo'], MARATHON: ['marathon'] };
const ALL = ['mile', 'best', 'fiveK', 'tenK', 'tempo', 'half', 'marathon', 'feel'];
const weeks = process.argv.includes('--weeks');
const sess = (w, two, auth) => (two && w.speed.length > 1 ? w.speed : [two && w.speed.length === 1 ? w.speed[0] : L.printed(w, auth)]);

for (const p of L.PLANS) {
  console.log(`\n## ${p}`);
  for (const [n, T, auth] of V) for (const two of p === 'MARATHON' ? [false] : [false, true]) {
    const rows = T[p], N = rows.length, near = NEAR[p];
    const third = Math.floor((N * 2) / 3); // the last third: the weeks after it
    let last = 0, inThird = 0, early = 0, tot = 0; const by = Object.fromEntries(ALL.map((k) => [k, 0]));
    rows.forEach((w, i) => {
      const S = sess(w, two, auth), blk = w.block && near.includes(w.block.pace) ? w.block.mi * L.ROW8[w.block.pace] / 60 : 0;
      const r = S.reduce((a, s) => a + L.minutesAt(s, near), 0) + blk;
      ALL.forEach((k) => { by[k] += S.reduce((a, s) => a + L.minutesAt(s, [k]), 0); });
      if (w.block) by[w.block.pace] += w.block.mi * L.ROW8[w.block.pace] / 60;
      tot += S.reduce((a, s) => a + L.workMin(s), 0) + blk;
      if (i < N - 1) { if (i >= third) inThird += r; else early += r; if (r >= 4) last = i + 1; }
      if (weeks && !two) console.log(`  ${n} wk ${i + 1} | ${S.map(L.head).join(' + ')} | work ${f1(S.reduce((a, s) => a + L.workMin(s), 0))} | ${ALL.map((k) => [k, S.reduce((a, s) => a + L.minutesAt(s, [k]), 0)]).filter((x) => x[1]).map((x) => x[0] + ' ' + f1(x[1])).join(', ')} | unbroken ${f1(Math.max(...S.map((s) => L.longest(s))))}${w.block ? ` | long run block ${w.block.mi} mi at ${w.block.pace}, ${f1(blk || w.block.mi * L.ROW8[w.block.pace] / 60)} min` : ''}`);
    });
    console.log(`${n.padEnd(4)} ${two ? 'two speed days' : 'one speed day '} | race pace (${near.join('+')}) weeks 1-${third}: ${f1(early)}, weeks ${third + 1}-${N - 1}: ${f1(inThird)}, last at week ${last || 'never'} of ${N} | hard ${f1(tot)}: ${ALL.filter((k) => by[k]).map((k) => k + ' ' + f1(by[k])).join(', ')}`);
  }
}
console.log('\n## Load (8:00 mile; easy at 10:30): minutes a week');
for (const p of L.PLANS) for (const [n, T, auth] of V) for (const two of p === 'MARATHON' ? [false] : [false, true]) {
  const rows = T[p], nEasy = 2;
  const t = rows.map((w) => { const S = sess(w, two, auth); const easyN = nEasy + (two && w.speed.length === 1 ? 1 : 0); return L.longMin(w) + S.reduce((a, s) => a + L.sessionMin(s), 0) + L.easyRuns(w, easyN).reduce((a, x) => a + x, 0); });
  const train = t.slice(0, -1); let rise = [0, 0], spike = [0, 0], over = 0;
  train.forEach((x, i) => { if (i && x / train[i - 1] - 1 > rise[0] && !rows[i - 1].flags.includes('cutback')) rise = [x / train[i - 1] - 1, i + 1]; });
  rows.slice(0, -1).forEach((w, i) => { if (!i) return; const m = Math.max(...rows.slice(Math.max(0, i - 4), i).map((x) => L.longMin(x))); const s = L.longMin(w) / m - 1; if (s > 0.1001) over++; if (s > spike[0]) spike = [s, i + 1]; });
  const hardest = rows.slice(0, -1).map((w, i) => [sess(w, two, auth).reduce((a, s) => a + L.workMin(s), 0) + (w.block ? w.block.mi * L.ROW8[w.block.pace] / 60 : 0), i + 1]).sort((a, b) => b[0] - a[0])[0];
  const longest = rows.slice(0, -1).map((w, i) => [L.longMin(w), i + 1]).sort((a, b) => b[0] - a[0])[0];
  console.log(`${p.padEnd(8)} ${n.padEnd(4)} ${two ? '5 runs, two speed' : '4 runs, one speed'} | week 1 ${f1(train[0])}, biggest ${f1(Math.max(...train))} (wk ${train.indexOf(Math.max(...train)) + 1}), all ${Math.round(train.reduce((a, b) => a + b))} | biggest rise ${Math.round(rise[0] * 100)}% into wk ${rise[1]} | long run steps over 10%: ${over}, biggest ${Math.round(spike[0] * 100)}% at wk ${spike[1]} | hardest speed week ${hardest[1]} (${f1(hardest[0])} min), longest run week ${longest[1]} (${f1(longest[0])} min)`);
}
console.log('\n## Overlap with the source');
const S0 = V[0][1], all0 = new Set(L.PLANS.flatMap((p) => S0[p].flatMap((w) => w.speed.map(L.head)))), body = (s) => L.efforts(s).map((e) => e.min.toFixed(2) + e.pace).join();
const bodies = new Set(L.PLANS.flatMap((p) => S0[p].flatMap((w) => w.speed.map(body))));
const key = (w) => w.speed.map(body).sort().join(' + ');
for (const [n, T] of V.slice(1)) {
  const lib = new Map(L.PLANS.flatMap((p) => T[p].flatMap((w) => w.speed.map((s) => [body(s), L.head(s)]))));
  const kept = [...lib].filter(([b]) => bodies.has(b));
  console.log(`${n}: ${lib.size} distinct sessions, ${kept.length} with the same efforts as a source session${kept.length < 12 ? ': ' + kept.map((x) => x[1]).join('; ') : ''}`);
  for (const p of L.PLANS) {
    const R = T[p], Q = S0[p]; let slots = 0, same = 0, pairs = [];
    const src = new Map(Q.filter((w) => w.speed.length > 1).map((w) => [key(w), Q.indexOf(w) + 1]));
    R.forEach((w, i) => { slots += w.speed.length; w.speed.forEach((s) => { if (Q[i].speed.some((z) => body(z) === body(s))) same++; }); if (w.speed.length > 1 && src.has(key(w))) pairs.push(`${i + 1}=${src.get(key(w))}`); });
    const longs = R.slice(0, -1).filter((w, i) => w.unit === Q[i].unit && w.val === Q[i].val).length;
    const recKey = (w) => w.rec.map((r) => (typeof r === 'number' ? r : r.mi + 'mi')).join('/'); const recs = R.filter((w, i) => recKey(w) === recKey(Q[i])).length;
    console.log(`  ${p.padEnd(8)} same session same week ${same} of ${slots}; same pair in any week ${pairs.length ? pairs.join(', ') : 'none'}; same long run same week ${longs} of ${R.length - 1}; same easy runs same week ${recs} of ${R.length}`);
  }
}
