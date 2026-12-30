// The first speed day of a race plan start (D357 A7, the bullet concurred and not built, parts (a) and (b)): who gets one
// longer than anything they have run, and who joins late with the long run for it and gets that week's speed day in full.
// Read off whole programs, each opened on a Monday and on a Friday. The hard minutes are counted here from the cards' own
// lines, never taken from the engine's table of them.
//   cd tests && node --no-warnings measure/race-plans_first-speed-day.ts
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';

const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const PLANS = { run_5k: { name: '5K', weeks: 8, floor: 4 }, run_10k: { name: '10K', weeks: 8, floor: 4 }, run_half: { name: 'Half', weeks: 14, floor: 6 }, run_marathon: { name: 'Marathon', weeks: 18, floor: 12 } } as const;
type Id = keyof typeof PLANS;
const build = (id: string, mile: number, experience: string, restDays: string[], open?: object): any => buildProgram({ name: 'M', primaryPath: 'event', cardioTypes: ['run'],
  cardioGoals: { run: { id, label: id, mileBestMins: String(mile), mileBestSecs: '00' } }, eventTargeted: true, raceDate: '2027-03-14', liftingFocus: 'support_strength', experience, ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs',
  restDays, days: ISO, bench: 135, squat: 155, deadlift: 185, seed: 76308, ...(open ? { _runOpen: open } : {}) } as never);
const isSpeed = (c: any): boolean => /^Speed Run/.test(c?.subtype ?? ''), isLong = (c: any): boolean => /^Long Run/.test(c?.subtype ?? '');
const whole = (c: any): number => +/Whole run about (\d+)/.exec(c.detail)![1]!;
const sec = (t: string): number => { const [m, s] = t.split(':').map(Number); return m! * 60 + s!; };
/** The headline of a card is its key; the hard minutes of each are the headline's own number, or the efforts it names. */
function hard(c: any): number {
  const L: string[] = c.detail.split('\n'), head = L[0]!; let m;
  if ((m = / — (\d+:\d\d) of work/.exec(head))) return sec(m[1]!) / 60;
  if ((m = /^(\d+):00 (?:progression )?tempo/.exec(head))) return +m[1]!;
  if ((m = /^21:00 fartlek — 2:00 hard/.exec(head))) return 14;
  let t = 0, rounds = 1;
  for (const l of L.slice(1)) {
    if ((m = /^(\d+) rounds of/.exec(l))) { rounds = +m[1]!; continue; }
    if (/warm up|cool down|recovery between|between efforts|Whole run/.test(l)) continue;
    const inner = /^\s/.test(l);
    if ((m = /^\s*(?:(\d+) × )?(\d+:\d\d)[^→]*?(?:hard|at |uphill)/.exec(l))) { t += (+(m[1] || 1)) * sec(m[2]!) * (inner ? rounds : 1); const on = /→ (\d+:\d\d)/.exec(l); if (on) t += (+(m[1] || 1)) * sec(on[1]!) * (inner ? rounds : 1); }
  }
  return t / 60;
}
const out: string[] = ['# The first speed day of a start (D357 A7, parts (a) and (b))', '', 'Run: `cd tests && node --no-warnings measure/race-plans_first-speed-day.ts`, on v1.19.0: the picture before D357 A9.', ''];
const say = (...l: string[]): void => { out.push(...l); };
const n1 = (x: number): string => String(+x.toFixed(1));

say('## 0. The plans\' own first speed days: whole minutes, hard minutes', '', '| Plan | ' + Array.from({ length: 17 }, (_, i) => i + 1).join(' | ') + ' |', '|---' + '|---'.repeat(17) + '|');
const HARD: Record<string, number[]> = {}, WHOLE: Record<string, number[]> = {};
for (const [id, P] of Object.entries(PLANS)) {
  const p = build(id, 8, 'intermediate', ['wed']), row = Array.from({ length: P.weeks - 1 }, (_, i) => ISO.map((d) => p.weeks[i + 1][d]?.cardio).find(isSpeed));
  HARD[id] = row.map(hard); WHOLE[id] = row.map(whole);
  say(`| ${P.name} | ${row.map((c) => `${whole(c)}, ${n1(hard(c))}`).join(' | ')} |`);
}
/** Every day of a start in order, from its opening day: the first speed day, and the longest run before it in minutes. */
function start(id: Id, mile: number, exp: string, rest: string[], week: number, mi: number, friday: boolean): any {
  // A Friday opening has the week's early speed days behind it: the stamp's `ease` is then the next week.
  const plain = build(id, mile, exp, rest), at = friday ? 4 : 0, ahead = (w: number, is: (c: any) => boolean): boolean => ISO.some((d, i) => (w > week || i >= at) && is(plain.weeks[w][d]?.cardio));
  const first = (is: (c: any) => boolean): number => ahead(week, is) ? week : week + 1, open = first(isLong), ease = first(isSpeed);
  if (Math.max(open, ease) >= PLANS[id].weeks) return null;
  const p = build(id, mile, exp, rest, { week: open, mi, ease }), rec = nrcRec(p);
  let far = mi * rec / 60; const speeds: any[] = [];
  for (let w = week; w < PLANS[id].weeks; w++) ISO.forEach((d, i) => { if (w === week && i < at) return; const c = p.weeks[w][d]?.cardio;
    if (isSpeed(c)) speeds.push({ w, d, whole: whole(c), hard: hard(c), far, head: c.detail.split('\n')[0] });
    else if (isLong(c)) far = Math.max(far, c.dose.k === 'dist' ? c.dose.mi * rec / 60 : c.dose.mins); });
  const held = (w: number): boolean => { const a = ISO.map((d) => p.weeks[w][d]?.cardio).find(isLong), b = ISO.map((d) => plain.weeks[w][d]?.cardio).find(isLong); return !!a && !!b && a.detail !== b.detail; };
  return { p, plain, rec, speeds, held, ease };
}
const nrcRec = (p: any): number => { for (const w of Object.values(p.weeks) as any[]) for (const d of ISO) if (/^Recovery Run/.test(w[d]?.cardio?.subtype ?? '')) return w[d].cardio.dose.tgt; throw new Error('no recovery run'); };
const MI = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 13], MILES = [6, 8, 10, 12], EXP = ['beginner', 'intermediate', 'advanced'], RESTS = [['wed'], ['mon', 'fri'], ['sun']];

say('', '## 1. (a) A 5K start in week 1, by mile time and longest run: the longest run in minutes, against a first speed day of 36', '', '| Mile time | easy pace | ' + MI.slice(0, 9).join(' | ') + ' |', '|---|---' + '|---'.repeat(9) + '|');
for (const m of [5, 6, 7, 8, 9, 10, 12, 15]) { let r = 0; const cells = MI.slice(0, 9).map((mi) => { const s = start('run_5k', m, 'intermediate', ['wed'], 1, mi, false); r = s.rec; const f = s.speeds[0]; return n1(f.far) + (f.whole > f.far * 1.1 ? ' **over 10%**' : f.whole > f.far ? ' **over**' : ''); }); say(`| ${m}:00 | ${Math.floor(r / 60)}:${String(Math.round(r % 60)).padStart(2, '0')} | ${cells.join(' | ')} |`); }

say('', '## 1b. Every plan started in week 1 at an 8:00 mile, one speed day: each of the first three speed days as a multiple of the longest run before it, in minutes', '', '| Plan | Longest run, miles | 1st | 2nd | 3rd |', '|---|---|---|---|---|');
for (const id of Object.keys(PLANS) as Id[]) for (const mi of MI.slice(0, 8)) { const s = start(id, 8, 'intermediate', ['wed'], 1, mi, false); say(`| ${PLANS[id].name} | ${mi} | ${s.speeds.slice(0, 3).map((x: any) => (x.whole / x.far).toFixed(1) + (x.whole > 2 * x.far ? ' **double**' : '')).join(' | ')} |`); }

say('', '## 2. Every start: 4 mile times, 13 longest runs, 3 levels, 3 rest patterns, opened Monday and Friday', '',
  '| Plan | Window | Starts | First speed day longer than anything run | by over 10% | ... that session is week 1\'s | 2nd speed day longer | 3rd | more than double anything run: 1st, 2nd, 3rd | Advanced: a second speed day in the first week | ... longer than anything run |', '|---|---|---|---|---|---|---|---|---|---|---|');
const late: any[] = [];
for (const id of Object.keys(PLANS) as Id[]) for (const under of [false, true]) {
  const P = PLANS[id], c = { n: 0, over: 0, over10: 0, wk1: 0, s2: 0, s3: 0, d: [0, 0, 0], adv: 0, advOver: 0 };
  for (let week = 1; week < P.weeks; week++) { if ((P.weeks - week < P.floor) !== under) continue;
    for (const mile of MILES) for (const mi of MI) for (const exp of EXP) for (const rest of RESTS) for (const fri of [false, true]) {
      const s = start(id, mile, exp, rest, week, mi, fri); if (!s || !s.speeds.length) continue;
      const f = s.speeds[0], byWeek = [...new Set(s.speeds.map((x: any) => x.w))].map((w) => s.speeds.find((x: any) => x.w === w)); c.n++;
      if (f.whole > f.far + 0.01) { c.over++; if (f.whole > f.far * 1.1) c.over10++; if (f.hard === HARD[id]![0] && f.whole === WHOLE[id]![0]) c.wk1++; }
      if (byWeek[1] && byWeek[1].whole > byWeek[1].far + 0.01) c.s2++; if (byWeek[2] && byWeek[2].whole > byWeek[2].far + 0.01) c.s3++;
      byWeek.slice(0, 3).forEach((x: any, k) => { if (x.whole > 2 * x.far + 0.01) c.d[k]!++; });
      const two = s.speeds.filter((x: any) => x.w === f.w); if (two.length > 1) { c.adv++; if (two[1].whole > two[1].far + 0.01) c.advOver++; }
      if (week > 1 || f.w > 1) late.push({ id, under, week, mile, mi, exp, fri, rest, f, held: s.held(f.w), adv: two.length > 1, two, speeds: byWeek });
    } }
  say(`| ${P.name} | ${under ? 'under the floor' : 'no warning'} | ${c.n} | ${c.over} | ${c.over10} | ${c.wk1} | ${c.s2} | ${c.s3} | ${c.d.join(', ')} | ${c.adv} | ${c.advOver} |`);
}

say('', '## 3. (b) Joining after week 1 with a long run the plan does not hold: the first speed day today', '',
  '| Plan | Window | Late starts | Long run not held | First speed day harder than week 1\'s | hard minutes, least to most | week 1\'s | in the taper or the rehearsal week | hard minutes left, given up by one day: middle, most | by two days: middle, most | with a second speed day that week (advanced) |', '|---|---|---|---|---|---|---|---|---|---|---|');
const mid = (a: number[]): number => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0, pc = (x: number): string => (x * 100).toFixed(0) + '%';
for (const id of Object.keys(PLANS) as Id[]) for (const under of [false, true]) {
  const all = late.filter((x) => x.id === id && x.under === under), free = all.filter((x) => !x.held);
  const plain = build(id, 8, 'intermediate', ['wed']), soft = (w: number): boolean => /Taper|Rehearsal/.test(ISO.map((d) => plain.weeks[w][d]?.cardio).find(isLong)?.subtype ?? '');
  const hit = free.filter((x) => x.f.hard > HARD[id]![0]!), ok = hit.filter((x) => !soft(x.f.w));
  const lost = (k: number): number[] => ok.map((x) => { const left = HARD[id]!.slice(x.f.w - 1).reduce((a, b) => a + b, 0); let g = 0; for (let j = 0; j < k; j++) { const w = x.f.w + j; if (w < PLANS[id].weeks && !soft(w)) g += Math.max(0, HARD[id]![w - 1]! - HARD[id]![j]!); } return g / left; });
  const h = ok.map((x) => x.f.hard), one = lost(1), both = lost(2);
  say(`| ${PLANS[id].name} | ${under ? 'under the floor' : 'no warning'} | ${all.length} | ${free.length} | ${hit.length} | ${ok.length ? n1(Math.min(...h)) + ' to ' + n1(Math.max(...h)) : ''} | ${n1(HARD[id]![0]!)} | ${hit.length - ok.length} | ${ok.length ? pc(mid(one)) + ', ' + pc(Math.max(...one)) : ''} | ${ok.length ? pc(mid(both)) + ', ' + pc(Math.max(...both)) : ''} | ${ok.filter((x) => x.adv).length} |`);
}
say('', '### The openings, an 8:00 mile, one speed day: the least longest run that is not held there, and the speed days today', '', '| Plan | Joins in week | Longest run, miles | First three speed days today (hard minutes) |', '|---|---|---|---|');
for (const id of Object.keys(PLANS) as Id[]) for (let week = 2; week <= PLANS[id].weeks - PLANS[id].floor; week++) {
  const x = late.find((y) => y.id === id && y.week === week && y.mile === 8 && y.exp === 'intermediate' && !y.fri && y.rest[0] === 'wed' && !y.held);
  say(`| ${PLANS[id].name} | ${week} | ${x ? x.mi : 'none'} | ${x ? x.speeds.slice(0, 3).map((s: any) => `${s.head} (${n1(s.hard)})`).join('; ') : ''} |`);
}
writeFileSync(fileURLToPath(new URL('./race-plans_first-speed-day.md', import.meta.url)), out.join('\n') + '\n');
console.log(out.join('\n'));
