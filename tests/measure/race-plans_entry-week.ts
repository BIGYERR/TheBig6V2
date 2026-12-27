// Race plans: the rest of a late or light starter's week, once D357 A6 holds the long run. Is the speed day too much, are
// the easy runs, is the second speed day; and what four ways of easing them cost. The rows are read out of the engine's
// text (race-plans_lib.mjs), the long run is A6's rule typed again here; the engine is asked nothing but its text.
// A week is four runs: the speed day, the two longest easy runs, the long run (an advanced athlete: two speed days and one
// easy run). Minutes at the chart row of an 8:00 mile. "Held" = a start or a week whose long run A6 shortens.
//   node --no-warnings tests/measure/race-plans_entry-week.ts [--weeks]
import * as L from './race-plans_lib.mjs';
const T = L.readTables('core/src/engine/nrc-race-bike-swim.ts') as Record<string, any[]>, EASY = L.ROW8.recovery / 60;
const PL: Record<string, { floor: number; step: number; bases: number[] }> = { '5K': { floor: 4, step: 0.5, bases: [1, 2, 3] }, '10K': { floor: 4, step: 1, bases: [2, 3, 4] }, HALF: { floor: 6, step: 1, bases: [3, 4, 5, 6] }, MARATHON: { floor: 12, step: 1.5, bases: [4, 6, 8, 10] } };
type S = { name: string; hard: number; whole: number; race: number };
const half = (x: number): number => Math.floor(x * 2 + 1e-9) / 2, sum = (a: number[]): number => a.reduce((x, y) => x + y, 0), pct = (x: number): string => Math.round(x * 100) + '%', r0 = Math.round;
/** A hill day's no hill choices repeat the same efforts: the reader takes the hill's lines alone. */
const session = (s: any, plan: string): S => { const c = { ...s, detail: s.detail.split('\n').filter((l: string) => !/^(Flat ground|Treadmill|Short hill)/.test(l)).join('\n') }; const whole = +/Whole run about (\d+)/.exec(s.detail)![1]!; return { name: L.head(s), hard: L.workMin(c), whole, race: L.minutesAt(c, [(L.RACE as any)[plan]]) }; };
const R = Object.fromEntries(L.PLANS.map((p: string) => [p, T[p]!.map((w) => ({ mi: w.unit === 'min' ? w.val / EASY : w.val, sp: w.speed.map((s: any) => session(s, p)) as S[], taper: w.flags.some((f: string) => f === 'taper' || f === 'rehearsal'), easy: [...w.rec].map((r: any) => (typeof r === 'number' ? r : r.mi * EASY)).sort((a, b) => b - a) }))]));
// A6's long run.
const gate = (t: number[], o: number, base: number, step: number): number[] => { let far = base; const out: number[] = []; for (let i = o - 1; i < t.length; i++) { const top = Math.min(far * 2, Math.max(far + step, far * Math.max(1, t[i]! / Math.max(...t.slice(0, Math.max(1, i)))))); const v = t[i]! <= top + 0.01 ? t[i]! : half(top); far = Math.max(far, v); out.push(v); } return out; };
type Wk = { long: number; plan: number; speed: S[]; easy: number[]; held: boolean };
type Ease = 'plan' | 'fit row' | 'fewer reps' | 'ramp';
/** Easy runs in a held week: as the plan has them; never longer than the long run; or cut by the long run's share, to 5 minutes, never under 15. */
type Easy = 'plan' | 'no longer' | 'share';
/** One start, week by week. fit row: the session of the climbing row that long run belongs to. fewer reps: the day's own, cut by the long run's share. ramp: a start's first two speed days, while the long run is held and before the taper, are the plan's own first two when those hold less hard work; then the calendar's. */
function start(p: string, o: number, base: number, ease: Ease, adv: boolean, dropSecond: boolean, ez: Easy = 'plan'): Wk[] {
  const W = R[p]!, t = W.slice(0, -1).map((w) => w.mi), g = gate(t, o, base, PL[p]!.step);
  return g.map((v, n) => {
    const i = o - 1 + n, w = W[i]!, held = v < t[i]! - 0.01; let a = w.sp[0]!;
    if (held && ease === 'fit row') { let r = 0; for (let k = 0; k < i; k++) if (t[k]! <= v + 0.01 && t[k]! >= Math.max(0, ...t.slice(0, k)) - 0.01) r = k; a = W[r]!.sp[0]!; }
    if (held && ease === 'fewer reps') { const f = v / t[i]!; a = { name: a.name + ' x' + f.toFixed(2), hard: a.hard * f, race: a.race * f, whole: 15 + (a.whole - 15) * f }; }
    if (held && ease === 'ramp' && n < 2 && !w.taper && W[n]!.sp[0]!.hard < a.hard) a = W[n]!.sp[0]!;
    const second = adv && w.sp[1] && !(dropSecond && held) ? w.sp[1] : null;
    return { long: v, plan: t[i]!, held, speed: second ? [a, second] : [a], easy: w.easy.slice(0, second ? 1 : 2).map((m) => (!held || ez === 'plan' ? m : ez === 'no longer' ? Math.min(m, Math.max(15, Math.floor(v * EASY / 5) * 5)) : Math.max(15, Math.round(m * v / t[i]! / 5) * 5))) };
  });
}
const mins = (w: Wk): number => w.long * EASY + sum(w.speed.map((s) => s.whole)) + sum(w.easy), hard = (w: Wk): number => sum(w.speed.map((s) => s.hard));
const starts = (p: string): [number, number][] => { const t = R[p]!.slice(0, -1).map((w) => w.mi), out: [number, number][] = []; for (let o = 1; o < T[p]!.length; o++) for (const b of PL[p]!.bases) if (gate(t, o, b, PL[p]!.step)[0]! < t[o - 1]! - 0.01) out.push([o, b]); return out; };

console.log('## 1. What the plans ask on the speed day, by week: hard minutes (whole run). The build is in the first weeks');
for (const p of L.PLANS) console.log(`${p}: ` + R[p]!.slice(0, -1).map((w, i) => `${i + 1}: ${r0(w.sp[0]!.hard)} (${w.sp[0]!.whole})`).join(', '));

console.log('\n## 2. Held starts, the speed day left as the calendar has it');
console.log('| Plan | athlete | held starts | first speed day: hard minutes, held start | the plan\'s own first two weeks | hard share of the week: on schedule, most | held weeks, most | held weeks over it | speed day longer than that week\'s long run, held weeks | an easy run longer than the long run |\n|---|---|---|---|---|---|---|---|---|---|');
for (const p of L.PLANS) for (const adv of p === 'MARATHON' ? [false] : [false, true]) {
  const st = starts(p), all = st.map(([o, b]) => start(p, o, b, 'plan', adv, false)), wk = all.flatMap((x) => x.filter((w) => w.held));
  const on = Math.max(...start(p, 1, R[p]![0]!.mi, 'plan', adv, false).map((w) => hard(w) / mins(w))), sh = wk.map((w) => hard(w) / mins(w)), f = all.map((x) => hard(x[0]!)).sort((a, b) => a - b);
  console.log(`| ${p} | ${adv ? 'advanced, two speed days' : 'one speed day'} | ${st.length} | ${r0(f[0]!)} to ${r0(f.at(-1)!)}, middle ${r0(f[f.length >> 1]!)} | ${[0, 1].map((k) => r0(sum(R[p]![k]!.sp.slice(0, adv ? 2 : 1).map((s) => s.hard)))).join(', ')} | ${pct(on)} | ${pct(Math.max(...sh))} | ${sh.filter((x) => x > on + 0.001).length} of ${wk.length} | ${wk.filter((w) => Math.max(...w.speed.map((s) => s.whole)) > w.long * EASY).length} of ${wk.length} | ${wk.filter((w) => w.easy[0]! > w.long * EASY).length} of ${wk.length} |`);
}

console.log('\n## 3. Four ways to run the speed day of a held start, one speed day');
console.log('| Plan | way | first speed day, hard minutes: most | second: most | hard share of the week: most | weeks over the plan\'s own most | hard minutes before race week, against the calendar\'s | race pace minutes kept | same session two weeks running |\n|---|---|---|---|---|---|---|---|---|');
for (const p of L.PLANS) { const st = starts(p), on = Math.max(...start(p, 1, R[p]![0]!.mi, 'plan', false, false).map((w) => hard(w) / mins(w))); let base = 0, rbase = 0;
  for (const e of ['plan', 'fit row', 'fewer reps', 'ramp'] as Ease[]) { const all = st.map(([o, b]) => start(p, o, b, e, false, false)), H = sum(all.flat().map(hard)), RP = sum(all.flat().map((w) => sum(w.speed.map((s) => s.race)))); if (e === 'plan') { base = H; rbase = RP; }
    const sh = all.flat().map((w) => hard(w) / mins(w)); console.log(`| ${e === 'plan' ? p : ''} | ${e} | ${r0(Math.max(...all.map((x) => hard(x[0]!))))} | ${r0(Math.max(...all.map((x) => (x[1] ? hard(x[1]) : 0))))} | ${pct(Math.max(...sh))} | ${sh.filter((x) => x > on + 0.001).length} of ${sh.length} | ${pct(H / base)} | ${rbase ? pct(RP / rbase) : 'none'} | ${all.filter((x) => x.some((w, i) => i && w.speed[0]!.name === x[i - 1]!.speed[0]!.name)).length} of ${st.length} |`); } }

console.log('\n## 4. The advanced athlete\'s second speed day while the long run is held: kept, or an easy run instead');
for (const p of ['5K', '10K', 'HALF']) { const st = starts(p), on = Math.max(...start(p, 1, R[p]![0]!.mi, 'plan', true, false).map((w) => hard(w) / mins(w))); for (const d of [false, true]) { const wk = st.flatMap(([o, b]) => start(p, o, b, 'ramp', true, d)), h = wk.filter((w) => w.held); console.log(`${p} ${d ? 'easy run instead' : 'kept'}: hard minutes in a held week, most ${r0(Math.max(...h.map(hard)))}, average ${r0(sum(h.map(hard)) / h.length)}; hard share, most ${pct(Math.max(...h.map((w) => hard(w) / mins(w))))} (on schedule, most ${pct(on)}); held weeks over it ${h.filter((w) => hard(w) / mins(w) > on + 0.001).length} of ${h.length}`); } }

console.log("\n## 5. Whole weeks in minutes, the ramp on: the opening week against the plan's own week for a long run that size, and each later week over the most of the four before\n| Plan | easy runs | opening week over 20% more | most | later weeks rising over 20% | most (the plan's own most) | minutes before race week, against the plan's easy runs |\n|---|---|---|---|---|---|---|");
for (const p of L.PLANS) { const st = starts(p), t = R[p]!.slice(0, -1).map((w) => w.mi); const rises = (x: Wk[]): number[] => x.slice(1).map((w, i) => mins(w) / Math.max(...x.slice(Math.max(0, i - 3), i + 1).map(mins)) - 1); const own = Math.max(...rises(start(p, 1, t[0]!, 'plan', false, false))); let base = 0;
  for (const ez of ['plan', 'no longer', 'share'] as Easy[]) { let over = 0, top = 0, tot = 0; const js: number[] = []; for (const [o, b] of st) { const x = start(p, o, b, 'ramp', false, false, ez), m = mins(x[0]!); let r = 0; t.forEach((v, k) => { if (v <= x[0]!.long + 0.01 && v >= Math.max(0, ...t.slice(0, k)) - 0.01) r = k; }); const q = t[r]! * EASY + R[p]![r]!.sp[0]!.whole + sum(R[p]![r]!.easy.slice(0, 2)); if (m > q * 1.2) over++; top = Math.max(top, m / q - 1); js.push(...rises(x)); tot += sum(x.map(mins)); } if (ez === 'plan') base = tot; console.log(`| ${ez === 'plan' ? p : ''} | ${ez} | ${over} of ${st.length} | ${pct(top)} | ${js.filter((x) => x > 0.2001).length} of ${js.length} | ${pct(Math.max(...js))} (${pct(own)}) | ${pct(tot / base)} |`); } }
console.log('\n## 6. The ramp by itself: starts it touches, and the sessions it moves, on openings with no warning and under the floor');
for (const p of L.PLANS) for (const late of [false, true]) { const st = starts(p).filter(([o]) => (o > T[p]!.length - PL[p]!.floor) === late); let one = 0, two = 0, h = 0, h0 = 0, rp = 0, rp0 = 0; for (const [o, b] of st) { const a = start(p, o, b, 'plan', false, false), x = start(p, o, b, 'ramp', false, false), k = x.filter((w, i) => w.speed[0]!.name !== a[i]!.speed[0]!.name).length; if (k === 1) one++; if (k === 2) two++; h += sum(x.map(hard)); h0 += sum(a.map(hard)); rp += sum(x.map((w) => w.speed[0]!.race)); rp0 += sum(a.map((w) => w.speed[0]!.race)); } console.log(`${p} ${late ? 'under the floor' : 'no warning'}: ${st.length} held starts; one session moves in ${one}, two in ${two}; hard minutes kept ${pct(h / h0)}, race pace minutes kept ${rp0 ? pct(rp / rp0) : 'none asked'}`); }
if (process.argv.includes('--weeks')) for (const [p, o, b] of [['HALF', 4, 3], ['HALF', 4, 4], ['HALF', 4, 5], ['HALF', 8, 5], ['HALF', 8, 3], ['10K', 4, 3], ['5K', 4, 1], ['MARATHON', 6, 6]] as const) { console.log(`\n${p} opens week ${o}, longest ${b} mi`); for (const e of ['plan', 'ramp', 'fewer reps', 'fit row'] as Ease[]) console.log(`  ${e.padEnd(11)}` + start(p, o, b, e, false, false).map((w) => `${Math.round(w.long * 10) / 10}/${r0(hard(w))}h/${r0(mins(w))}m`).join('  ')); }
