// Race goals, the calf and hip plan (read only): how often the leg day lands within two days before a long run of 75
// minutes or more, what each dose of the bent knee raise would then reach, and which days put loaded leg sets on the
// one or two days before such a run. One race a process, so the four run side by side:
//   cd tests && node --no-warnings measure/race-calves_near-long-run.ts <run_5k|run_10k|run_half|run_marathon>
import { fixtures, loadCore, pinClock } from '../support/core-engine.ts';
const goal = process.argv[2]!, WEEKS: any = { run_5k: 8, run_10k: 8, run_half: 14, run_marathon: 18 };
if (!WEEKS[goal]) throw new Error('name a race');
const FOCI = ['strength', 'hypertrophy', 'fatloss', 'balanced', 'support_strength', 'support_athletic', 'support_prevention'];
const TIERS = ['bodyweight', 'minimal', 'home_basic', 'home_full', 'commercial', 'crossfit'];
const EXP = ['beginner', 'intermediate', 'advanced'], MILE = [['7', '00'], ['8', '30'], ['10', '30']];
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
// every one-day and two-day rest pattern, 28 of them; experience and mile time turn over by program
const CAL = ISO.flatMap((a, i) => [[a], ...ISO.slice(i + 1).map((b) => [a, b])]);
const IA: any = loadCore();
const race = new Date(2026, 11, 6), start = new Date(race); start.setDate(start.getDate() - WEEKS[goal] * 7 + 1); pinClock(IA, start);
const lab = (s: any): string => String(s.label ?? '').replace(/<[^>]*>/g, '').trim();
const mins = (c: any): number => { const d = c?.dose; if (!d || !/^long run/i.test(c.subtype || '') || /race day|time trial/i.test(c.subtype)) return 0; return /rehearsal/i.test(c.detail || '') ? 999 : d.k === 'time' ? +d.mins : +d.mi * +d.tgt / 60; };
const sets = (i: any): number => +(/^(\d+)\s*[×x]/.exec(i.detail || '')?.[1] ?? /(\d+)\s*sets?\b/.exec(i.detail || '')?.[1] ?? 0);
// loaded lower body, typed by hand; jumps, swings, holds, prehab and calves left out
const LEG = /squat|deadlift|lunge|hip thrust|step-?(up|down)|leg press|good morning|leg curl|leg extension|nordic/i, NOT = /hold|jump|wall sit|heel-raise/i;
const legSets = (d: any): number => (d.sections ?? []).filter((s: any) => !s.hip && !s.core && !s.coreHeader).reduce((a: number, s: any) => a + (s.items ?? []).filter((i: any) => LEG.test(i.name) && !NOT.test(i.name)).reduce((b: number, i: any) => b + sets(i), 0), 0);
const inc = (o: any, k: string, by = 1): void => { o[k] = (o[k] ?? 0) + by; };
const t0 = Date.now(); let n = 0, longA = 0; const wkNear: any = {}, wkAll: any = {}, dose: any = {}, alt: any = {}, eve: any = {}, eveFocus: any = {}, perMile: any = {}, days2: any = {}; let hipDays = 0, ex = '';
let ex2 = ''; const eveAny: any = {}, eveRest: any = {}, eveLeg: any = {}, eveSets: any = {}; let none = 0; const top = { r20: 0, r15: 0, step: 0 };
FOCI.forEach((f, fi) => TIERS.forEach((eq, ti) => CAL.forEach((cal, ci) => {
  const x = EXP[(fi + ti + ci) % 3]!, [m, s] = MILE[(fi + 2 * ti + Math.floor(ci / 3)) % 3]! as [string, string];
  const p = IA.buildProgram({ ...fixtures.HALF_MANNY, liftingFocus: f, equipment: eq, experience: x, restDays: cal, seed: 1013 + n * 37, primaryPath: f.startsWith('support_') ? 'event' : 'body', cardioGoals: { run: { ...(fixtures.HALF_MANNY as any).cardioGoals.run, id: goal, mileBestMins: m, mileBestSecs: s } } });
  n++; const flat: any[] = []; for (let w = 1; w <= p.totalWeeks; w++) ISO.forEach((d) => flat.push({ w, d, day: p.weeks[w][d] }));
  let came = 0, best = 0, step = 0; const perWeek: any = {};
  flat.forEach((o, i) => {
    const A = (k: number): boolean => !!flat[i + k] && !flat[i + k].day?.rest && mins(flat[i + k].day?.cardio) >= 75;
    if (mins(o.day?.cardio) >= 75) { longA++;
      for (const k of [1, 2]) { const b = flat[i - k]; if (b?.day && !b.day.rest) { const L = legSets(b.day); if (k === 1) { const c = /Lower/.test(b.day.title) ? 'Lower' : /Upper/.test(b.day.title) ? 'Upper' : lab({ label: b.day.title }); inc(eveAny, `${c}: ${L ? 'leg sets' : 'none'}`); if (c === 'Full Body' && L && !ex2) ex2 = b.day.sections.map((q: any) => `${lab(q)} [${(q.items ?? []).map((t: any) => t.name + ' ' + t.detail).join('; ')}]`).join(' | '); } if (L >= 6) { inc(eve, `${k} day${k > 1 ? 's' : ''} before | ${lab({ label: b.day.title })}`); if (k === 1) { inc(eveFocus, f); inc(eveRest, cal.length + ' rest day' + (cal.length > 1 ? 's' : '')); const mon = Math.floor((i - k) / 7) * 7, wk = flat.slice(mon, mon + 7).filter((z) => z !== b && z.day && !z.day.rest); inc(eveLeg, wk.some((z) => /^(Legs|Leg Strength)/.test(lab({ label: z.day.title })) || (z.day.sections ?? []).some((q: any) => /^Hip stability/.test(lab(q)))) ? 'the week also holds its own leg day' : 'no other leg day'); inc(eveSets, String(L)); } if (k === 1 && !ex && /Lower/i.test(b.day.title)) ex = `${f} ${eq} ${x} rest ${cal} mile ${m}:${s} W${b.w} ${b.d} ${b.day.title}: ` + b.day.sections.map((q: any) => `${lab(q)} [${(q.items ?? []).map((t: any) => t.name + ' ' + t.detail).join('; ')}]`).join(' | '); } } } }
    if (!(o.day?.sections ?? []).some((q: any) => /^Hip stability/.test(lab(q)))) return;
    hipDays++; inc(perWeek, o.w); const near = A(1) || A(2); inc(wkAll, o.w); if (near) inc(wkNear, o.w); inc(perMile, `${m}:${s} ${near ? 'near' : 'clear'}`);
    if (o.w % 2) { if (!near) came++; const r = near || came === 1 ? 12 : came === 2 ? 15 : 20; // near a long run is no rung: the build waits
      inc(dose, '2x' + r); best = Math.max(best, r); }
    else { inc(alt, near ? 'heel raise hold' : 'step raise'); if (!near) step++; }
  });
  if (!Object.keys(perWeek).length) none++;
  Object.values(perWeek).forEach((c: any) => inc(days2, c + ' a week'));
  if (best === 20) top.r20++; if (best >= 15) top.r15++; if (step) top.step++;
})));
console.log(`## ${goal}: ${n} programs (${none} with no hip block), ${longA} long runs of 75 minutes or more, ${hipDays} leg days with the hip block (${JSON.stringify(days2)}), ${Date.now() - t0} ms`);
console.log('leg days within two days before one, by week: ' + Object.keys(wkAll).map((w) => `W${w} ${wkNear[w] ?? 0}/${wkAll[w]}`).join(', '));
console.log('by mile time: ' + JSON.stringify(perMile));
console.log(`odd weeks, the bent knee raise prints ${JSON.stringify(dose)}; even weeks ${JSON.stringify(alt)}`);
console.log(`programs that ever reach 2x20: ${top.r20}/${n}; 2x15 or more: ${top.r15}/${n}; ever get the step raise: ${top.step}/${n}`);
console.log('6 or more loaded leg sets:'); Object.entries(eve).sort().forEach(([k, v]) => console.log(`  ${k}: ${v} of ${longA}`));
console.log('  the day before, by focus: ' + JSON.stringify(eveFocus) + ' | ' + JSON.stringify(eveRest) + ' | ' + JSON.stringify(eveLeg) + ' | sets ' + JSON.stringify(eveSets)); console.log('  the day before, any loaded leg set, by card: ' + JSON.stringify(eveAny)); if (ex) console.log('  e.g. ' + ex); if (ex2) console.log('  e.g. Full Body: ' + ex2);
if (goal === 'run_half') { const p = IA.buildProgram(structuredClone(fixtures.HALF_MANNY)); const flat: any[] = []; for (let w = 1; w <= p.totalWeeks; w++) ISO.forEach((d) => flat.push({ w, d, day: p.weeks[w][d] }));
  console.log('HALF_MANNY leg days: ' + flat.map((o, i) => (o.day?.sections ?? []).some((q: any) => q.hip) ? `W${o.w} ${o.d} ${mins(flat[i + 1]?.day?.cardio) >= 75 || mins(flat[i + 2]?.day?.cardio) >= 75 ? 'near' : 'clear'}${(o.day.sections as any[]).some((q) => /^Calf/.test(lab(q))) ? ' + calf block' : ''}` : '').filter(Boolean).join(', '));
  console.log('HALF_MANNY, loaded leg sets the day before a long run of 75 minutes or more: ' + flat.map((o, i) => mins(o.day?.cardio) >= 75 ? `W${o.w} ${flat[i - 1]?.day ? legSets(flat[i - 1].day) : 0}` : '').filter(Boolean).join(', ')); }
