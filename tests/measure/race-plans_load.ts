// Race plans: what a whole program does with a set of race tables, the lifting in. Built by the engine from core, on
// whichever engine folder IA_CORE_ENGINE names (the source as it stands, or a copy holding D270's or D357's tables), so
// one run is one column of the comparison. Half, marathon, 5K and 10K; three experiences; two rest patterns; two foci.
//   cd tests && [IA_CORE_ENGINE=<folder>] node --no-warnings measure/race-plans_load.ts <name> [--grid]
import { createRequire } from 'node:module';
import { loadCore, pinClock } from '../support/core-engine.ts';
import { PROGRAMS } from '../support/programs.ts';
const require = createRequire(import.meta.url);
const { fixtures, progDigest } = require('../program-print.js');
const IA: any = loadCore();
pinClock(IA, '2026-08-03T09:00:00');
const name = process.argv[2] || 'source';
const ISO = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const GOAL: any = { run_5k: '3', run_10k: '4', run_half: '5', run_marathon: '8' };
const sets = (sec: any[]): number => sec.reduce((a, s) => a + (s.items || []).reduce((b: number, i: any) => { const m = /^(\d+)\s*[×x]/.exec(i.detail || '') || /(\d+)\s*sets?\b/.exec(i.detail || ''); return b + (m ? +m[1]! : 0); }, 0), 0);
const isLeg = (s: any): boolean => !s.hip && !s.core && !s.coreHeader && (s.items || []).some((i: any) => /squat|deadlift|lunge|hip thrust|step-?up|leg press|good morning/i.test(i.name));
const HINGE = /deadlift|good morning|hip thrust|swing/i;
const cfg = (g: string, exp: string, rest: string[], focus: string): any => ({
  name: 'LOAD', primaryPath: 'event', cardioTypes: ['run'], cardioGoals: { run: { id: g, label: g, mileBestMins: '8', mileBestSecs: '00', baselineDist: GOAL[g], baseline: GOAL[g] + 'mi' } },
  eventTargeted: true, raceDate: '2026-12-13', liftingFocus: focus, experience: exp, ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs', restDays: rest, days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], bench: 135, squat: 155, deadlift: 185, seed: 76308,
});
let n = 0;
for (const g of Object.keys(GOAL)) {
  let progs = 0, deloads = '', cutOnDeload = 0, cuts = 0, tierA = 0, longs = 0, sameWk = 0, legWk = 0, hingeOnSpeed = 0, speedDays = 0, legBefore: number[] = [], legSetsPeak: number[] = [], legSetsWk1: number[] = [];
  for (const exp of ['beginner', 'intermediate', 'advanced']) for (const rest of [['sun', 'wed'], ['wed']]) for (const focus of ['support_prevention', 'support_athletic']) {
    const p = IA.buildProgram(cfg(g, exp, rest, focus)); progs++; n++;
    deloads = p.liftRecoveryWeeks.join('/') || 'none';
    const W: any[] = [];
    for (let w = 1; w <= p.totalWeeks; w++) {
      const days = ISO.map((d) => p.weeks[w][d]);
      const li = days.findIndex((d) => d?.cardio && /^long run/i.test(d.cardio.subtype || ''));
      const L = days[li]?.cardio; const race = /RACE DAY/.test(L?.subtype || '');
      const min = L ? (L.dose.k === 'time' ? L.dose.mins : L.dose.mi * L.dose.tgt / 60) : 0;
      if (L && !race) { longs++; if (min >= 75) tierA++; if (/Cutback|Rehearsal/.test(L.subtype)) { cuts++; if (p.liftRecoveryWeeks.includes(w)) cutOnDeload++; } }
      const leg = days.reduce((a, d) => a + (d?.sections ? sets(d.sections.filter(isLeg)) : 0), 0);
      let work = 0;
      days.forEach((d) => { if (/^Speed Run/.test(d?.cardio?.subtype || '')) { speedDays++; const h = d.cardio.detail.split('\n')[0]; const m = h.match(/(\d+):(\d\d) (?:of work|tempo|progression tempo)/) || h.match(/(\d+):(\d\d) fartlek/); work = Math.max(work, m ? +m[1] + +m[2] / 60 : /8K tempo/.test(h) ? 47 : 6); if ((d.sections || []).some((s: any) => (s.items || []).some((i: any) => HINGE.test(i.name)))) hingeOnSpeed++; } });
      if (!race) W.push({ w, min, work, leg });
    }
    const top = (k: string): number => W.reduce((a, b) => (b[k] > a[k] ? b : a)).w;
    const pk = W.reduce((a, b) => (b.min > a.min ? b : a));
    if (top('work') === pk.w) sameWk++;
    legSetsPeak.push(pk.leg); legSetsWk1.push(W[0].leg); if (pk.leg >= Math.max(...W.map((x) => x.leg))) legWk++;
  }
  const av = (a: number[]): string => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  console.log(`${name.padEnd(7)} ${g.padEnd(12)} | ${progs} programs | lifting deload weeks ${deloads}; run cutbacks on one: ${cutOnDeload} of ${cuts} | tier A long runs ${tierA} of ${longs} | hardest speed week is the longest run week: ${sameWk} of ${progs} | leg sets, week 1 ${av(legSetsWk1)}, longest run week ${av(legSetsPeak)}; also the most leg sets of the plan: ${legWk} of ${progs} | speed days with a hinge ${hingeOnSpeed} of ${speedDays}`);
}
console.log(name, 'digests:', ['half-manny (Mario, NRC half, crossfit)', '5k race, commercial, strength, beginner', '10k race, home basic, hypertrophy, advanced', 'marathon, crossfit, athletic support, 36-45'].map((k) => { const c = (PROGRAMS as any)[k]; const a = progDigest(IA.buildProgram(structuredClone(c))), b = progDigest(IA.buildProgram(structuredClone(c))); if (a !== b) throw new Error('not self stable: ' + k); return k.split(' ')[0].replace(',', '') + ' ' + a; }).join(', '), '| lattice of', n);
if (process.argv.includes('--grid')) {
  for (const k of Object.keys(PROGRAMS).slice(0, 4)) {
    const p = IA.buildProgram(structuredClone((PROGRAMS as any)[k])); console.log('\n### ' + k);
    for (let w = 1; w <= p.totalWeeks; w++) console.log(`| ${w} | ` + ISO.map((d) => { const c = p.weeks[w][d]?.cardio; return c ? `${d}: ${c.detail.split('\n')[0].split(/: |\. /)[0]}` : ''; }).filter(Boolean).join(' | ') + ' |');
  }
}
void fixtures;
