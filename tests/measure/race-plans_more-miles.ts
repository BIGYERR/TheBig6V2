// Race plans for an athlete who already runs more than the plan asks: how short today's plans fall, what each way of
// giving more miles gives back, and what it costs the lifting. Every row is read off programs the engine builds: an
// engine copy takes its week table from here (one replacement, below), so today's plan and each option go through the
// same scheduler, the same lifting passes and the same reader.
//   cd tests && node --no-warnings measure/race-plans_more-miles.ts
// Miles: a run given in minutes, and a whole speed day, count at the athlete's easy pace, so a speed day reads about a
// third of a mile low.
import { coreCopy, loadCore, pinClock } from '../support/core-engine.ts';
const ANCHOR = 'const table = {run_5k:NRC_5K_TABLE, run_10k:NRC_10K_TABLE, run_half:NRC_HALF_TABLE, run_marathon:NRC_MARATHON_TABLE}[goalId] || NRC_HALF_TABLE;';
const IA: any = loadCore({ copy: coreCopy('more-miles', [[ANCHOR, ANCHOR.replace('const table = ', 'const table = globalThis.__T || ')]]) });
pinClock(IA, '2026-08-03T09:00:00');
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const PLANS: Record<string, { id: string; race: string; tw: number; table: string; own: number }> = {
  '5K': { id: 'run_5k', race: '2026-09-27', tw: 8, table: 'NRC_5K_TABLE', own: 35 }, '10K': { id: 'run_10k', race: '2026-09-27', tw: 8, table: 'NRC_10K_TABLE', own: 50 },
  HALF: { id: 'run_half', race: '2026-11-08', tw: 14, table: 'NRC_HALF_TABLE', own: 60 }, MARATHON: { id: 'run_marathon', race: '2026-12-06', tw: 18, table: 'NRC_MARATHON_TABLE', own: 80 } };
const r1 = (x: number): number => Math.round(x * 10) / 10, half = (x: number): number => Math.floor(x * 2 + 1e-9) / 2, pct = (a: number, b: number): string => `${Math.round(a / b * 100)}%`;
type Who = { mile: string; lift: boolean; exp?: string; rest?: string[]; focus?: string };
const cfg = (P: any, o: Who): any => ({ name: 'MORE', primaryPath: o.lift ? 'both' : 'event', cardioTypes: ['run'], cardioGoals: { run: { id: P.id, label: P.id, mileBestMins: o.mile.split(':')[0], mileBestSecs: o.mile.split(':')[1] } }, eventTargeted: true, raceDate: P.race, liftingFocus: o.focus ?? (o.lift ? 'strength' : 'support_prevention'), experience: o.exp ?? 'intermediate', ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs', restDays: o.rest ?? ['wed'], days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], bench: 135, squat: 155, deadlift: 185, seed: 76308 });
type Wk = { mi: number; long: number; longMin: number; speedMin: number; easy: number[]; pace: number; soft: boolean; items: number; liftDays: number; legs: number };
const LEG = /squat|deadlift|lunge|step-?up|leg press|hip thrust|romanian|\brdl\b|split/i;
function read(P: any, o: Who, T: any): Wk[] {
  IA.window.__T = T ?? undefined;
  const p = IA.buildProgram(cfg(P, o)), row = IA.eval(P.table), out: Wk[] = []; IA.window.__T = undefined;
  if (p.totalWeeks !== P.tw) throw new Error(`${P.id} built ${p.totalWeeks} weeks`);
  for (let w = 1; w < p.totalWeeks; w++) {
    const days = ISO.map((d) => p.weeks[w][d]), c = days.map((d: any) => d?.cardio).filter((x: any) => x && /Run/.test(x.subtype ?? '')), L = c.find((x: any) => /^Long Run/.test(x.subtype));
    const pace = IA.eval(`paceChartLookup('mile', ${+o.mile.split(':')[0]! * 60 + +o.mile.split(':')[1]!}).recovery`) / 60, mins = (x: any): number => (x.dose.k === 'dist' ? x.dose.mi * pace : x.dose.mins);
    const speed = c.filter((x: any) => /^Speed Run/.test(x.subtype)), easy = c.filter((x: any) => /^Recovery/.test(x.subtype)).map(mins); if (!L || speed.length + easy.length + 1 !== c.length) throw new Error(`${P.id} week ${w}: ${c.map((x: any) => x.subtype)}`);
    const sm = speed.reduce((a: number, x: any) => a + +(/Whole run about (\d+)/.exec(x.detail)?.[1] ?? NaN), 0), all = mins(L) + sm + easy.reduce((a: number, b: number) => a + b, 0); if (!(all > 0)) throw new Error('unread week');
    const f = row[w - 1].long; let items = 0, liftDays = 0, legs = 0;
    for (const d of days) { const n = (d?.sections ?? []).filter((s: any) => !/warm|mobility|prehab|cool|finisher|condition/i.test(s.label ?? '')).flatMap((s: any) => s.items ?? []); items += n.length; if (n.length) liftDays++; legs += n.filter((i: any) => LEG.test(i.name ?? '')).length; }
    out.push({ mi: all / pace, long: mins(L) / pace, longMin: mins(L), speedMin: sm, easy, pace, soft: !!(f.cutback || f.taper || f.rehearsal), items, liftDays, legs });
  }
  return out;
}
/** The option: what the athlete ran this past month (miles a week, longest run) laid over today's weeks. */
type Opt = { floor?: number; easy?: boolean; cap?: number | 'own'; under75?: boolean };
function more(P: any, base: Wk[], W: number, L: number, opt: Opt, from = 1, held?: number[]): any {
  const T = IA.eval(`JSON.parse(JSON.stringify(${P.table}))`), pace = base[0]!.pace, peak = Math.max(...base.map((b) => b.long)), short = P.tw === 8;
  const line = half(74.9 / pace), top = opt.under75 ? line : short ? Math.max(peak, line) : peak;   // 75 minutes is where the long run day drops its lifting
  let most = 0, mostNew = 0;
  base.forEach((b, i) => {
    if (i < from - 1) return;   // a late opening: the weeks before it are not run
    const row = T[i]; most = Math.max(most, b.mi);
    let long = b.long;
    if (opt.floor && !b.soft) { const f = Math.min(half(L * opt.floor), top, half(W - (b.mi - b.long)));   // never past the miles they run
      if (f > long + 0.01) { long = f; row.long = { val: f, unit: 'mi', label: `${f} Mile Run`, ...(row.long.peak ? { peak: true } : {}) }; } }
    if (held && Math.abs(held[i]! - long) > 0.01) { long = held[i]!; row.long = { val: long, unit: 'mi', label: `${long} Mile Run` }; }   // the gate's long run, before the easy runs are topped up
    const easy = b.easy.slice();
    if (opt.easy) {
      const want = b.soft ? Math.min(W, mostNew) * b.mi / most : W, cap = Math.min(opt.cap === 'own' ? P.own : opt.cap ?? 60, Math.max(long * pace, ...easy));
      let left = want * pace - long * pace - b.speedMin - easy.reduce((x, y) => x + y, 0);
      while (left >= 5) { let k = -1; easy.forEach((e, j) => { if (e + 5 <= cap + 0.01 && (k < 0 || e < easy[k]!)) k = j; }); if (k < 0) break; easy[k]! += 5; left -= 5; }
    }
    row.recovery = easy; mostNew = Math.max(mostNew, long + (b.speedMin + easy.reduce((x, y) => x + y, 0)) / pace);
  });
  return T;
}
const FIT: [number, number][] = [[15, 6], [20, 8], [25, 10], [30, 12], [35, 13], [40, 16], [50, 18]];
const OPTS: [string, Opt][] = [
  ['A. longer long run only, 3/4 of their longest', { floor: 0.75 }], ['B. longer easy runs only, to 45 min', { easy: true, cap: 45 }], ['C. longer easy runs only, to 60 min', { easy: true, cap: 60 }],
  ['D. both, easy to 45 min', { floor: 0.75, easy: true, cap: 45 }], ['E. both, easy to 60 min', { floor: 0.75, easy: true, cap: 60 }], ['F. both, easy to the source plan\'s longest', { floor: 0.75, easy: true, cap: 'own' }], ['G. both, long run at all of their longest, easy to 60', { floor: 1, easy: true, cap: 60 }],
  ['H. as E, the early long run kept under 75 min', { floor: 0.75, easy: true, cap: 60, under75: true }]];
const E = OPTS[4]![1], H = OPTS[7]![1], PICK = (lift: boolean): Opt => (lift ? H : E);   // the ruling's: the 75 minute line for a lifting goal alone
const sum = (a: number[]): number => a.reduce((x, y) => x + y, 0), avg = (a: number[]): number => sum(a) / a.length;
const build = (w: Wk[]): Wk[] => w.filter((x) => !x.soft);
const who = (o: Who): string => (o.lift ? '4 runs, lifting goal' : '5 runs');
{ // the instrument: a table handed back unchanged builds today's program, and a changed one does not
  const P = PLANS['HALF']!, o = { mile: '8:00', lift: true }, a = JSON.stringify(read(P, o, null)), b = JSON.stringify(read(P, o, IA.eval('JSON.parse(JSON.stringify(NRC_HALF_TABLE))'))), base = read(P, o, null), c = JSON.stringify(read(P, o, more(P, base, 30, 12, { floor: 0.75, easy: true })));
  if (a !== b || a === c) throw new Error('the instrument does not fire'); console.log('Instrument: the same table builds the same weeks; a changed one does not.\n');
}
console.log('## 1. Today: the plan against what the athlete already runs, 8:00 mile\n| Plan | runs | miles a week, longest run | week 1 | biggest week | average build week | of what they run |\n|---|---|---|---|---|---|---|');
for (const [n, P] of Object.entries(PLANS)) for (const lift of [false, true]) { const w = read(P, { mile: '8:00', lift }, null); for (const [W, L] of FIT) if ([20, 30, 40].includes(W)) console.log(`| ${n} | ${who({ mile: '', lift })} | ${W}, ${L} | ${r1(w[0]!.mi)} | ${r1(Math.max(...w.map((x) => x.mi)))} | ${r1(avg(build(w).map((x) => x.mi)))} | ${pct(avg(build(w).map((x) => x.mi)), W)} |`); }
console.log('\n## 2. Each option, 8:00 mile, all seven athletes (15 to 50 miles a week): average build week as a share of what they run; then the athlete at 25 miles and a 10 mile long run\n| Plan | runs | option | average share, all seven | build weeks under 90% of theirs | at 25 and 10: week 1 | biggest week | average build week | longest easy run | biggest rise week to week |\n|---|---|---|---|---|---|---|---|---|---|');
const rise = (w: Wk[]): number => Math.max(...w.slice(1).map((x, i) => x.mi / Math.max(...w.slice(Math.max(0, i - 3), i + 1).map((y) => y.mi)) - 1));
for (const [n, P] of Object.entries(PLANS)) for (const lift of [false, true]) { const o = { mile: '8:00', lift }, b = read(P, o, null);
  for (const [name, opt] of [['Today', null], ...OPTS] as [string, Opt | null][]) { let low = 0, all = 0; const shares: number[] = []; let x: Wk[] = b;
    for (const [W, L] of FIT) { const w = opt ? read(P, o, more(P, b, W, L, opt)) : b, m = build(w); shares.push(avg(m.map((y) => Math.min(1, y.mi / W)))); low += m.filter((y) => y.mi < W * 0.9).length; all += m.length; if (W === 25) x = w; }
    console.log(`| ${n} | ${who(o)} | ${name} | ${Math.round(avg(shares) * 100)}% | ${low} of ${all} | ${r1(x[0]!.mi)} | ${r1(Math.max(...x.map((y) => y.mi)))} | ${r1(avg(build(x).map((y) => y.mi)))} | ${Math.max(...x.flatMap((y) => y.easy)).toFixed(0)} min | ${Math.round(rise(x) * 100)}% |`); } }
console.log('\n## 3. What it costs the lifting: 4 runs and a strength goal, 8:00 mile, summed before race week\n| Plan | athlete | option | exercises | leg exercises | lifting days | long runs of 75 min or more |\n|---|---|---|---|---|---|---|');
for (const [n, P] of Object.entries(PLANS)) { const o = { mile: '8:00', lift: true }, b = read(P, o, null), say = (a: string, name: string, w: Wk[]): void => console.log(`| ${n} | ${a} | ${name} | ${sum(w.map((x) => x.items))} | ${sum(w.map((x) => x.legs))} | ${sum(w.map((x) => x.liftDays))} | ${w.filter((x) => x.longMin >= 75).length} of ${w.length} |`);
  say('anyone', 'Today', b); for (const [W, L] of [[25, 10], [40, 16]] as const) for (const k of [2, 4, 7]) say(`${W}, ${L}`, OPTS[k]![0], read(P, o, more(P, b, W, L, OPTS[k]![1]))); }
console.log('\n## 4. The weeks, today and with more miles (E for 5 runs, H with a lifting goal), 8:00 mile: long run / easy runs / miles');
const show = (w: Wk[]): string => w.map((x, i) => `${i + 1}: ${r1(x.long)} / ${x.easy.map((e) => Math.round(e)).join('+')} / ${Math.round(x.mi)}`).join(' | ');
for (const [n, W, L, lift] of [['5K', 20, 8, true], ['10K', 25, 10, true], ['HALF', 25, 10, true], ['HALF', 25, 10, false], ['HALF', 35, 13, false], ['MARATHON', 30, 12, true], ['MARATHON', 30, 12, false], ['MARATHON', 45, 16, false]] as const) { const P = PLANS[n]!, o = { mile: '8:00', lift }, b = read(P, o, null); console.log(`${n}, ${who(o)}, runs ${W} a week, longest ${L}\n  today ${show(b)}\n  more  ${show(read(P, o, more(P, b, W, L, PICK(lift))))}`); }
console.log('\n## 5. Safety, E for 5 runs and H with a lifting goal: 4 plans, 5 mile times, intermediate and advanced (two speed days), both run counts, 9 weekly miles (10 to 50), 7 longest runs (3 to 20)');
{ let progs = 0, weeks = 0, overW = 0, overL = 0, less = 0, moved = 0, softLong = 0, longest = 0, not = 0, share = 0, shareT = 0;
  for (const P of Object.values(PLANS)) for (const mile of ['6:00', '7:00', '8:00', '10:00', '12:00']) for (const exp of ['intermediate', 'advanced']) for (const lift of [false, true]) { const o = { mile, lift, exp }, b = read(P, o, null); for (let W = 10; W <= 50; W += 5) for (const L of [3, 5, 8, 10, 13, 16, 20]) { const w = read(P, o, more(P, b, W, L, PICK(lift))); progs++; let any = false;
    w.forEach((x, i) => { const t = b[i]!; weeks++; if (x.mi > Math.max(W, t.mi) + 0.05) overW++; if (x.long > Math.max(L, t.long) + 0.05) overL++; if (x.mi < t.mi - 0.05) less++; if (x.mi > t.mi + 0.05) any = true; if (t.soft && Math.abs(x.long - t.long) > 0.05) softLong++; if (Math.max(...x.easy) > x.longMin + 0.05) longest++; if (Math.max(...t.easy) > t.longMin + 0.05) not++; share = Math.max(share, x.long / x.mi); shareT = Math.max(shareT, t.long / t.mi); }); if (any) moved++; } }
  console.log(`${progs} programs, ${weeks} weeks: past what they run and past the plan ${overW}; long run past their longest and past the plan ${overL}; under today's plan ${less}; an easy or taper week's long run moved ${softLong}; an easy run longer than the long run ${longest} (today ${not}).\nPrograms that change at all: ${moved} of ${progs}. The long run's largest share of a week: ${pct(share, 1)} (today ${pct(shareT, 1)}).`); }
console.log('\n## 6. Who changes, E for 5 runs and H with a lifting goal, 8:00 mile: the average build week, today then with it, by miles a week (longest run 40% of it)\n| Plan | runs | today | ' + [10, 15, 20, 25, 30, 35, 40, 50].join(' | ') + ' |\n|---|---|---|' + '---|'.repeat(8));
for (const [n, P] of Object.entries(PLANS)) for (const lift of [false, true]) { const o = { mile: '8:00', lift }, b = read(P, o, null); console.log(`| ${n} | ${who(o)} | ${r1(avg(build(b).map((x) => x.mi)))} | ` + [10, 15, 20, 25, 30, 35, 40, 50].map((W) => r1(avg(build(read(P, o, more(P, b, W, W * 0.4, PICK(lift)))).map((x) => x.mi)))).join(' | ') + ' |'); }
console.log('\n## 7. Without the weekly question: the miles guessed from the longest run (2.5 times it) against athletes who run less or more than that, HALF, 4 runs, 8:00 mile\n| longest | really runs | guessed | week 1 on the guess | of what they really run |\n|---|---|---|---|---|');
{ const P = PLANS['HALF']!, o = { mile: '8:00', lift: true }, b = read(P, o, null); for (const [L, W] of [[8, 12], [8, 20], [8, 30], [10, 15], [10, 25], [10, 35]] as const) { const w = read(P, o, more(P, b, L * 2.5, L, H)); console.log(`| ${L} | ${W} | ${L * 2.5} | ${r1(w[0]!.mi)} | ${pct(w[0]!.mi, W)} |`); } }
console.log('\n## 8. The lifting cost, wider: 25 miles a week and a 10 mile long run, three mile times, four rest patterns, two lifting goals (24 programs a plan): exercises lost against today\n| Plan | C, easy runs only | E | H | long runs of 75 min or more: today | E | H |\n|---|---|---|---|---|---|---|');
for (const [n, P] of Object.entries(PLANS)) { const t = { b: 0, C: 0, E: 0, H: 0, lb: 0, lE: 0, lH: 0, all: 0 }; for (const mile of ['7:00', '8:00', '10:00']) for (const rest of [[], ['wed'], ['mon', 'fri'], ['mon', 'wed', 'fri']]) for (const focus of ['strength', 'hypertrophy']) { const o = { mile, lift: true, rest, focus }, b = read(P, o, null), it = (w: Wk[]): number => sum(w.map((x) => x.items)), lg = (w: Wk[]): number => w.filter((x) => x.longMin >= 75).length, e = read(P, o, more(P, b, 25, 10, E)), h = read(P, o, more(P, b, 25, 10, H));
  t.b += it(b); t.C += it(read(P, o, more(P, b, 25, 10, OPTS[2]![1]))); t.E += it(e); t.H += it(h); t.lb += lg(b); t.lE += lg(e); t.lH += lg(h); t.all += b.length; }
  const lost = (x: number): string => `${r1((1 - x / t.b) * 100)}%`; console.log(`| ${n} | ${lost(t.C)} | ${lost(t.E)} | ${lost(t.H)} | ${t.lb} of ${t.all} | ${t.lE} | ${t.lH} |`); }
console.log('\n## 9. A late opening with the entry gate after this rule (D357 A6, its long run step laid on the table here): every opening the app takes with no warning, 8:00 and 10:00 mile, both run counts, 15 to 45 miles a week, longest run 3 to 16');
{ const STEP: Record<string, [number, number]> = { '5K': [0.5, 4], '10K': [1, 4], HALF: [1, 8], MARATHON: [1.5, 6] };
  /** A6 call 1: one step past the longest so far, or the plan's own rise that week; never double, never under a mile, down to the half mile. */
  const gate = (t: number[], want: number[], from: number, L: number, step: number): number[] => { let far = L; return want.map((v, i) => { if (i < from - 1) return v; const cap = Math.min(far * 2, Math.max(far + step, far * Math.max(1, t[i]! / Math.max(...t.slice(0, Math.max(1, i)))))), out = v <= cap + 0.01 ? v : Math.max(1, half(cap)); far = Math.max(far, out); return out; }); };
  const both = (P: any, n: string, o: Who, b: Wk[], W: number, L: number, from: number, rule: boolean, last = false): Wk[] => { const T = rule ? more(P, b, W, L, PICK(o.lift), from) : IA.eval(`JSON.parse(JSON.stringify(${P.table}))`), t = b.map((x) => x.long), want = t.map((v, i) => (T[i].long.val !== IA.eval(P.table)[i].long.val ? T[i].long.val : v)), g = gate(t, want, from, L, STEP[n]![0]);
    g.forEach((v, i) => { if (v < want[i]! - 0.01) { T[i].long = { val: v, unit: 'mi', label: `${v} Mile Run` }; held++; if (want[i]! > t[i]! + 0.01) clash++; } }); return read(P, o, rule && !last ? more(P, b, W, L, PICK(o.lift), from, g) : T).slice(from - 1); };
  let held = 0, clash = 0;
  for (const last of [true, false]) { held = 0; clash = 0; let progs = 0, weeks = 0, overW = 0, dbl = 0, longEasy = 0, short = 0;
  for (const [n, P] of Object.entries(PLANS)) for (const mile of ['8:00', '10:00']) for (const lift of [false, true]) { const o = { mile, lift }, b = read(P, o, null); for (let from = 1; from <= STEP[n]![1]; from++) for (const W of [15, 25, 35, 45]) for (const L of [3, 5, 8, 12, 16]) { const w = both(P, n, o, b, W, L, from, true, last); progs++; let far = L;
    w.forEach((x, i) => { weeks++; const t = b[from - 1 + i]!; if (x.mi > Math.max(W, t.mi) + 0.05) overW++; if (x.long > far * 2 + 0.05) dbl++; far = Math.max(far, x.long); if (Math.max(...x.easy) > x.longMin + 0.05 && Math.max(...x.easy) > Math.max(...t.easy) + 0.05) longEasy++; if (!t.soft && x.mi < W * 0.9) short++; }); } }
  console.log(`${last ? 'The gate last, after the easy runs are topped up' : 'The long run, then the gate, then the easy runs'}: ${progs} programs, ${weeks} weeks. Long runs the gate holds: ${held}; of those, runs this rule had raised: ${clash}. Weeks past what they run and past the plan: ${overW}. Long runs more than double the longest so far: ${dbl}. A lengthened easy run longer than its long run: ${longEasy}. Build weeks under 90% of theirs: ${short}.`); }
  for (const [n, from, W, L] of [['HALF', 8, 20, 5], ['HALF', 5, 25, 10], ['MARATHON', 6, 30, 6], ['MARATHON', 6, 35, 12]] as const) { const P = PLANS[n]!, o = { mile: '8:00', lift: true }, b = read(P, o, null); console.log(`${n}, 4 runs, lifting goal, opens week ${from}, runs ${W} a week, longest ${L}\n  gate alone ${show(both(P, n, o, b, W, L, from, false))}\n  both       ${show(both(P, n, o, b, W, L, from, true))}`); } }
