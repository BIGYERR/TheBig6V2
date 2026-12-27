// Race plans at every fitness level: who gets how many miles, how long a slow runner is out, what a very new and a very
// fit runner gets. Sections 1 to 3 are read off programs the engine builds. Sections 4 and 5 are D357 A6's long run gate,
// which is arithmetic here: the engine has none.
//   cd tests && node --no-warnings measure/race-plans_levels.ts
import { loadCore, pinClock } from '../support/core-engine.ts';
const IA: any = loadCore();
pinClock(IA, '2026-08-03T09:00:00');
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const PLANS = { '5K': { id: 'run_5k', race: '2026-09-27', tw: 8, last: 4, step: 0.5 }, '10K': { id: 'run_10k', race: '2026-09-27', tw: 8, last: 4, step: 1 }, HALF: { id: 'run_half', race: '2026-11-08', tw: 14, last: 8, step: 1 }, MARATHON: { id: 'run_marathon', race: '2026-12-06', tw: 18, last: 6, step: 1.5 } } as const;
const r1 = (x: number): number => Math.round(x * 10) / 10, clock = (m: number): string => `${Math.floor(m / 60)}:${String(Math.round(m % 60)).padStart(2, '0')}`, pace = (m: number): string => clock(m * 60), half = (x: number): number => Math.floor(x * 2 + 1e-9) / 2;
type O = { mile?: string; sec?: string; rest?: string[]; exp?: string; path?: string; focus?: string };
const cfg = (P: any, o: O): any => ({ name: 'LEVELS', primaryPath: o.path ?? 'event', cardioTypes: ['run'], cardioGoals: { run: { id: P.id, label: P.id, ...(o.mile ? { mileBestMins: o.mile, mileBestSecs: o.sec ?? '00' } : {}) } }, eventTargeted: true, raceDate: P.race, liftingFocus: o.focus ?? 'support_prevention', experience: o.exp ?? 'intermediate', ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs', restDays: o.rest ?? ['wed'], days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], bench: 135, squat: 155, deadlift: 185, seed: 76308 });
type Wk = { runs: number; mi: number; min: number; long: number; longMin: number; easy: number };
/** A plan's weeks before race week: runs, miles, minutes, the long run. A speed day's miles are its whole minutes at easy pace, so they read a little low. */
function weeks(P: any, o: O): Wk[] {
  const p = IA.buildProgram(cfg(P, o)), out: Wk[] = [];
  if (p.totalWeeks !== P.tw) throw new Error(`${P.id} built ${p.totalWeeks} weeks`);
  for (let w = 1; w < p.totalWeeks; w++) {
    const c = ISO.map((d) => p.weeks[w][d]?.cardio).filter((x: any) => x && /Run/.test(x.subtype ?? '')), L = c.find((x: any) => /^Long Run/.test(x.subtype)); if (!L) throw new Error(`${P.id} week ${w} has no long run: ` + c.map((x: any) => x.subtype));
    const easy = L.dose.tgt / 60; let min = 0;
    for (const x of c) { const m = /^Speed Run/.test(x.subtype) ? +(/Whole run about (\d+)/.exec(x.detail)?.[1] ?? NaN) : x.dose.k === 'dist' ? x.dose.mi * easy : x.dose.mins; if (!(m > 0)) throw new Error(`unread ${x.subtype} ${JSON.stringify(x.dose)}`); min += m; }
    const long = L.dose.k === 'dist' ? L.dose.mi : L.dose.mins / easy; out.push({ runs: c.length, min, mi: min / easy, long, longMin: long * easy, easy });
  }
  return out;
}
const top = (w: Wk[], k: keyof Wk): number => Math.max(...w.map((x) => x[k]));
console.log('## 1. By speed: the biggest week and the longest run, five running days where the plan takes them (rest Wednesday)\n| Plan | mile time | easy pace | runs a week | week 1 mi | biggest week mi | biggest week h:mm | longest run mi | longest run h:mm |\n|---|---|---|---|---|---|---|---|---|');
for (const [n, P] of Object.entries(PLANS)) for (const m of ['4', '5', '6', '7', '8', '9', '10', '11', '12', '15']) { const w = weeks(P, { mile: m, ...(m === '4' ? { sec: '30' } : {}) }); console.log(`| ${n} | ${m}:${m === '4' ? '30' : '00'} | ${pace(w[0]!.easy)} | ${[...new Set(w.map((x) => x.runs))].join('/')} | ${r1(w[0]!.mi)} | ${r1(top(w, 'mi'))} | ${clock(top(w, 'min'))} | ${r1(top(w, 'long'))} | ${clock(top(w, 'longMin'))} |`); }
console.log('\n## 2. By training days and experience, 8:00 mile: runs a week, biggest week in miles, longest run\n| Plan | path | experience | 7 days | 6 | 5 | 4 | 3 |\n|---|---|---|---|---|---|---|---|');
const RESTS = [[], ['wed'], ['mon', 'fri'], ['mon', 'wed', 'fri'], ['mon', 'wed', 'fri', 'sun']];
for (const [n, P] of Object.entries(PLANS)) for (const [path, focus] of [['event', 'support_prevention'], ['both', 'strength']]) for (const exp of ['beginner', 'advanced']) console.log(`| ${n} | ${path} | ${exp} | ` + RESTS.map((rest) => { try { const w = weeks(P, { mile: '8', rest, exp, path, focus }); return `${[...new Set(w.map((x) => x.runs))].join('/')} runs, ${r1(top(w, 'mi'))} mi, ${r1(top(w, 'long'))}`; } catch (e) { return String((e as Error).message).slice(0, 70); } }).join(' | ') + ' |');
console.log('\n## 3. No mile time typed: what the plan assumes'); for (const [n, P] of Object.entries(PLANS)) { const w = weeks(P, {}); console.log(`${n}: easy pace ${pace(w[0]!.easy)}, longest run ${r1(top(w, 'long'))} mi, ${clock(top(w, 'longMin'))}`); }
const gate = (t: number[], o: number, base: number, step: number): number[] => { let far = base; const out: number[] = []; for (let i = o - 1; i < t.length; i++) { const cap = Math.min(far * 2, Math.max(far + step, far * Math.max(1, t[i]! / Math.max(...t.slice(0, Math.max(1, i)))))); const v = t[i]! <= cap + 0.01 ? t[i]! : half(cap); far = Math.max(far, v); out.push(v); } return out; };
const NEW = [0.5, 1, 2, 3, 4, 6]; 
console.log('\n## 4. New runners on the gate, 8:00 and 12:00 mile: the longest run before the race, opening in week 1 and at the last week with no warning\n| Plan | mile | opens | today first run | ' + NEW.map((b) => b + ' mi').join(' | ') + ' |\n|---|---|---|---|' + NEW.map(() => '---|').join(''));
for (const [n, P] of Object.entries(PLANS)) for (const m of ['8', '12']) { const t = weeks(P, { mile: m }).map((x) => x.long); for (const o of [1, P.last]) console.log(`| ${n} | ${m}:00 | week ${o} | ${r1(t[o - 1]!)} | ` + NEW.map((b) => { const g = gate(t, o, b, P.step); return `${r1(g[0]!)} then up to ${r1(Math.max(...g))}`; }).join(' | ') + ` | of ${r1(Math.max(...t))}`); }
const FIT = [4, 6, 8, 10, 13, 16, 20];
console.log('\n## 5. Fit runners who start in week 1, 8:00 mile: weeks whose long run is shorter than what they ran this month, of the weeks before the taper\'s end\n| Plan | longest | ' + FIT.map((b) => b + ' mi').join(' | ') + ' |\n|---|---|' + FIT.map(() => '---|').join(''));
for (const [n, P] of Object.entries(PLANS)) { const w = weeks(P, { mile: '8' }), t = w.map((x) => x.long); console.log(`| ${n} | ${r1(Math.max(...t))} | ` + FIT.map((b) => { const up = t.findIndex((v) => v >= b - 0.01); return up < 0 ? 'never catches up' : `catches up in week ${up + 1}`; }).join(' | ') + ' |'); }
console.log('\n## 6. The week by week miles, 8:00 mile'); for (const [n, P] of Object.entries(PLANS)) console.log(`${n}: ${weeks(P, { mile: '8' }).map((x) => Math.round(x.mi)).join(', ')}`);

console.log('\n## 7. When the long run stays short of the race: every opening with no warning, longest run 0.5 to 6 miles by the half mile, 8:00 mile\n| Plan | the line | of the race | starts under it | who |\n|---|---|---|---|---|');
for (const [n, line, race] of [['10K', 5, 6.2], ['HALF', 8, 13.1], ['MARATHON', 15, 26.2], ['MARATHON', 16, 26.2]] as const) { const P = PLANS[n], t = weeks(P, { mile: '8' }).map((x) => x.long); let all = 0; const hit: Record<number, number[]> = {}; let c = 0; for (let o = 1; o <= P.last; o++) for (let b = 0.5; b <= 6; b += 0.5) { all++; if (Math.max(...gate(t, o, b, P.step)) < line - 0.01) { c++; (hit[o] ??= []).push(b); } } console.log(`| ${n} | under ${line} mi | ${Math.round(line / race * 100)}% | ${c} of ${all} | ${Object.entries(hit).map(([o, b]) => `week ${o}: ${Math.max(...b)} mi or less`).join('; ') || 'nobody'} |`); }
console.log('\n## 8. Tiny answers on the gate as written: the first four long runs, week 1'); for (const [n, P] of Object.entries(PLANS)) { const t = weeks(P, { mile: '8' }).map((x) => x.long); console.log(`${n}: ` + [0, 0.1, 0.2, 0.5].map((b) => `${b} mi -> ${gate(t, 1, b, P.step).slice(0, 4).join(', ')}`).join(' | ')); }
console.log('\n## 9. The long run as a share of the week it is biggest in, 8:00 mile'); for (const [n, P] of Object.entries(PLANS)) console.log(`${n}: ` + ([['5 runs', ['wed'], 'event'], ['4 runs (with a lifting goal)', ['wed'], 'both']] as const).map(([l, rest, path]) => { const w = weeks(P, { mile: '8', rest: [...rest], path, focus: path === 'both' ? 'strength' : 'support_prevention' }), m = w.reduce((a, b) => (b.long > a.long ? b : a)); return `${l} ${Math.round(m.long / m.mi * 100)}%`; }).join(', '));
console.log('\n## 10. The first week for a new runner, 12:00 mile'); { for (const [n, P] of Object.entries(PLANS)) { const p = IA.buildProgram(cfg(P, { mile: '12', exp: 'beginner', path: 'both', focus: 'strength' })); console.log(`${n}: ` + ISO.map((d) => p.weeks[1][d]?.cardio).filter(Boolean).map((x: any) => `${x.subtype} ${x.dose ? (x.dose.k === 'dist' ? x.dose.mi + ' mi' : x.dose.mins + ' min') : ''} [${x.detail.split('\n')[0].slice(0, 70)}]`).join(' | ')); } }

console.log('\n## 11. Past the ends of the pace chart (5:00 and 12:00): the easy pace the plan prints against the mile typed'); for (const m of ['4', '5', '11', '12', '13', '14', '15', '16', '18']) { const w = weeks(PLANS['5K'], { mile: m }); console.log(`${m}:00 mile -> easy ${pace(w[0]!.easy)}, ${w[0]!.easy < +m ? 'FASTER than their mile' : Math.round((w[0]!.easy / +m - 1) * 100) + '% slower than their mile'}`); }
