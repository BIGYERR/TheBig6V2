// The pill's words as ruled for the phase relook (docs/decisions/this-week.md, the entry that amends D355), read over
// the plans an athlete can hold, before any screen is edited. One argument a run, in parallel (about 20 s in all):
//   cd tests && for a in run_5k run_10k run_half run_marathon plain moved hurt dated; do npm run -s measure -- measure/this-week_phase-words.ts $a & done; wait
process.env['TZ'] = 'America/New_York';
import { isCardioCutbackWeek } from '@ia/core/engine/nsw-cardio.ts';
import { PROGRAMS, RUN, cfg } from '../support/programs.ts';
import { TestPhone } from '../support/test-phone.ts';
import { ISO, J, MONDAY, WEEKS, at, atInstant, boom, launch, open, plus } from '../support/race-opening.ts';
import { drawWeek } from '../../frontends/native/src/this-week/week-screen.ts';
import { commitGoalChange } from '../../frontends/native/src/program-list/list-writes.ts';
import { setProgRace } from '../../frontends/native/src/week-dates/week-dates.ts';

const cards = (p: any, w: number): any[] => ISO.map((d) => p.weeks[w]?.[d]).filter((d) => d && !d.rest && d.cardio).map((d) => d.cardio);
const mi = (c: any): number => !c.dose ? 0 : c.dose.k === 'dist' ? +c.dose.mi || 0 : (c.dose.mins || 0) * 60 / (c.dose.tgt || 600);
const longMi = (p: any, w: number): number => Math.max(0, ...cards(p, w).filter((c) => /^Long Run/.test(c.subtype)).map(mi));
const goals = (p: any): string[] => Object.values(p.cfg.cardioGoals || {}).map((g: any) => g && g.id).filter(Boolean);
const TEST = new Set(['run_pace_goal', 'run_mile_time', 'run_15_under10']);
/** The week each race plan's table holds its longest run in. */
const PEAK: Record<string, number> = { run_5k: 6, run_10k: 6, run_half: 11, run_marathon: 14 };
const raceOf = (p: any): string | undefined => { const r = p.cfg.cardioGoals?.run?.id; return r && PEAK[r] ? r : undefined; };

/** The week the peak ends on, and the race plan's first week less one. */
function peakOf(p: any): { peak: number; by: number; tapers: boolean } {
  const T = p.totalWeeks, race = raceOf(p);
  if (!race) return { peak: T - p.taperWeeks.length, by: 0, tapers: p.taperWeeks.length > 0 };
  const by = p.cfg._slide?.by || 0, plan = Math.min(T, by + PEAK[race]!);
  let peak = plan, top = 0;
  // A late or light starter's long run can still be climbing past the plan's own peak: a new longest before the engine's taper weeks is the peak.
  for (let w = Math.max(p.cfg._runOpen?.week || 1, by + 1); w < T; w++) { const m = longMi(p, w); if (m > top + 0.01) { top = m; if (w > plan && !p.taperWeeks.includes(w)) peak = w; } }
  return { peak, by, tapers: plan < T };
}
export function words(p: any): string[] {
  const T = p.totalWeeks, race = raceOf(p), test = goals(p).some((x) => TEST.has(x)), { peak, by, tapers } = peakOf(p);
  const own = (w: number): any[] => cards(p, w).filter((c) => !race || c.type === 'run');
  const light = (w: number): boolean => own(w).some((c) => /— Cutback$/.test(c.subtype))
    || (!race && isCardioCutbackWeek(w, T) && own(w).some((c) => c.type === 'swim' && /INT|CHI/.test(c.subtype)))
    || (p.liftRecoveryWeeks.includes(w) && (test || !goals(p).length));
  const out = Array.from({ length: T }, (_, i) => {
    const w = i + 1;
    if (w === T && (tapers || test)) return test || own(w).some((c) => /TIME TRIAL/.test(c.subtype)) ? 'Test Week' : 'Race Week';
    if (w > peak) return 'Taper';
    if (light(w)) return 'Deload';
    if (tapers && w >= (race ? by + PEAK[race]! : peak)) return 'Peak';
    // The length split reads the race plan's own weeks: before a moved plan opens, Base.
    const n = race ? T - by : T, k = race ? Math.max(1, w - by) : w;
    const f = n <= 8 ? Math.min(2, Math.floor((k - 1) / (n / 3))) : (k - 1) / n < 0.3 ? 0 : (k - 1) / n < 0.6 ? 1 : 2;
    return ['Base', 'Build', 'Peak'][f]!;
  });
  // A lighter week the taper follows has no more building after it.
  if (tapers) for (let i = out.indexOf('Taper') - 1; i >= 0 && out[i] === 'Deload'; i--) out[i] = 'Taper';
  return out;
}

const RANK: Record<string, number> = { Base: 0, Build: 1, Peak: 2, Taper: 3, 'Race Week': 4, 'Test Week': 4 };
const bad: Record<string, string[]> = {}; let n = 0, weeks = 0;
const flag = (k: string, s: string): void => { (bad[k] ||= []).push(s); };
function check(name: string, p: any): void {
  n++; const W = words(p), T = W.length; weeks += T; let r = -1, tap = false;
  const line = `${name} | ${W.join(',')}`, race = raceOf(p);
  W.forEach((x, i) => { if (x === 'Deload') { if (tap) flag('deload after the taper starts', line); if (W[i + 1] === 'Taper' || /Week/.test(W[i + 1] || '')) flag('deload with no building after it', line); return; } if (x === 'Taper') tap = true; if (RANK[x]! < r) flag('backwards', line); r = Math.max(r, RANK[x]!); });
  if (!W.includes('Peak')) flag('no Peak week', line);
  if (!race && !p.taperWeeks.length && W.includes('Taper')) flag('Taper on a plan with none', line);
  if (race) {
    const from = Math.max(p.cfg._runOpen?.week || 1, (p.cfg._slide?.by || 0) + 1), L = W.map((_, i) => i + 1 === T && /Week/.test(W[i]!) ? 0 : longMi(p, i + 1)), seen = L.map((x, i) => i + 1 >= from ? x : 0), top = Math.max(...seen), last = seen.findIndex((x) => x > top - 0.01) + 1;
    if (W[last - 1] !== 'Peak') flag('the longest run is not under Peak', `${line} | w${last} longs ${L.map((x) => x.toFixed(1)).join(' ')}`);
    W.forEach((x, i) => { if (x === 'Taper' && i + 1 > from && L[i]! > Math.max(...seen.slice(0, i)) + 0.01) flag('Taper on a new longest run', `${line} | longs ${L.map((y) => y.toFixed(1)).join(' ')}`); });
  }
}
const today = (P: any, g: any, ms: number, w: number): string => drawWeek(P, g, new Date(ms), { shown: w, picked: 1 }, false).view.pill.html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim();
const START = '2026-09-21';
const plain = (g: any, o: any = {}): any => ({ ...cfg({ goals: g, focus: 'balanced', experience: 'intermediate', equipment: 'commercial', rest: ['sun', 'wed'], seed: 24865 }), startDate: START, ...o });
const ev = (days: number): any => ({ eventTargeted: true, primaryPath: 'event', raceDate: plus(START, days) });
const one = (sport: string, id: string, x: any = {}): any => ({ [sport]: { id, label: id, ...x } });
const SWIM500 = one('swim', 'swim_500_time', { targetMins: '9', targetSecs: '0', swimUnit: 'yd' });
const ONLY = process.argv[2] || '';

if (WEEKS[ONLY]) for (let wk = 1; wk < WEEKS[ONLY]!; wk++) for (const a of ['', '0', '1', '2', '3', '5', '8', '10', '13', '16', '20']) for (const m of ['', '10', '20', '35', '50']) check(`${ONLY} opened w${wk} longest ${a || '-'} miles ${m || '-'}`, open(ONLY, wk, a, {}, MONDAY, m).prog);

if (ONLY === 'plain') {
  const L: [string, any][] = [
    ['10K no date', plain({ run: RUN.k10 })], ['half no date', plain(one('run', 'run_half', { mileBestMins: '8', mileBestSecs: '00' }))], ['marathon no date', plain(one('run', 'run_marathon', { mileBestMins: '8', mileBestSecs: '00' }))],
    ['test goal', plain({ run: RUN.pace })], ['test goal dated 16w', plain({ run: RUN.pace }, ev(111))], ['run base', plain({ run: RUN.base })],
    ['swim tri', plain(one('swim', 'swim_tri'))], ['swim mile', plain(one('swim', 'swim_mile'))], ['swim 500', plain(SWIM500)], ['swim base', plain(one('swim', 'swim_base'))],
    ['bike century', plain(one('bike', 'bike_century'))], ['bike base', plain(one('bike', 'bike_base'))], ['bike ftp', plain(one('bike', 'bike_ftp', { ftp: '200' }))],
    ['half and a bike century', plain({ ...one('run', 'run_half', { mileBestMins: '8', mileBestSecs: '00' }), ...one('bike', 'bike_century') }, ev(97))],
    ['marathon and a tri swim', plain({ ...one('run', 'run_marathon', { mileBestMins: '8', mileBestSecs: '00' }), ...one('swim', 'swim_tri') }, ev(125))],
    ['lifting only', plain({}, { cardioTypes: [], primaryPath: 'lifting', liftingFocus: 'strength' })],
    ...Object.entries(PROGRAMS).map(([k, v]) => ['seeded ' + k, v] as [string, any]),
  ];
  for (const [name, c] of L) {
    const P = new TestPhone(JSON.parse(J(c))), ms = P.at(1, 'mon', 7), g: any = P.launch(ms), W = words(g); check(name, g);
    console.log(`\n## ${name}: ${g.totalWeeks} weeks, taper ${J(g.taperWeeks)}, lifting deload ${J(g.liftRecoveryWeeks)}`);
    W.forEach((x, i) => console.log(String(i + 1).padStart(2), today(P.store, g, ms, i + 1).padEnd(24), x));
  }
}
// Bike and swim events by every date a plan can be built to, and with no date at all.
if (ONLY === 'dated') for (const [s, id] of [['bike', 'bike_century'], ['bike', 'bike_50'], ['bike', 'bike_ftp'], ['swim', 'swim_tri'], ['swim', 'swim_mile'], ['swim', 'swim_500_time'], ['swim', 'swim_100_time'], ['run', 'run_pace_goal'], ['run', 'run_mile_time'], ['run', 'run_15_under10']] as const) for (let w = 4; w <= 26; w++) {
  const g = id === 'run_pace_goal' ? { run: RUN.pace } : id === 'swim_500_time' ? SWIM500 : one(s, id, { ftp: '200', targetMins: '1', targetSecs: '30', swimUnit: 'yd', mileBestMins: '8', mileBestSecs: '00' });
  try { const P = new TestPhone(plain(g, ev(w * 7 - 1))); check(`${id} in ${w} weeks, ${P.prog.totalWeeks} long`, P.launch(P.at(1, 'mon', 7))); } catch (e) { flag('did not build', `${id} ${w} ${(e as Error).message.slice(0, 90)}`); }
}
const trained = (goal: string, k: number, answer = ''): any => {
  const { store, prog } = open(goal, 1, answer), comp: any = {};
  for (let w = 1; w <= k; w++) for (const d of ISO) if (!prog.weeks[w][d].rest) comp[`w${w}_${d}`] = { ts: at(plus(MONDAY, (w - 1) * 7 + ISO.indexOf(d))), status: 'complete' };
  if (k) store.set('ia_comp_' + prog.id, J(comp));
  const day = plus(MONDAY, k * 7);
  return { store, day, now: at(day), race: prog.cfg.raceDate, id: prog.id };
};
if (ONLY === 'moved') for (const goal of Object.keys(WEEKS)) for (const k of [1, 3, 6, 9, 12]) for (const a of ['', '6']) {
  if (k >= WEEKS[goal]! - 1) continue;
  for (const days of [-28, -14, -7, -3, 1, 3, 7, 14, 28, 42, 56, 140]) { const t = trained(goal, k, a), r = atInstant(t.now, () => setProgRace(t.store, launch(t.store, t.day), plus(t.race, days), t.now, boom)) as any; if (r?.set) { check(`${goal} moved ${days} days after ${k} weeks`, r.prog); if (k === 6 && !a && [-14, 14, 56].includes(days)) console.log(`${goal} moved ${days} days after 6 weeks: ${words(r.prog).join(', ')}`); } }
  for (const to of Object.keys(WEEKS)) if (to !== goal) { const t = trained(goal, k, a), r = atInstant(t.now, () => commitGoalChange(t.store, { progId: t.id, sport: 'run', sel: to, inputs: {} } as any, t.id, t.now, boom)) as any; if (r?.prog) check(`${goal} to ${to} after ${k} weeks`, r.prog); }
}
if (ONLY === 'hurt') for (const goal of Object.keys(WEEKS)) for (const region of ['knee', 'ankle', 'hip', 'lowback', 'shoulder']) for (const tier of ['workaround', 'protect']) for (let from = 2; from < WEEKS[goal]!; from += 2) for (const long of [1, 3]) {
  // Hurt on the Monday of week `from`, healed `long` weeks later, looked at the week after: an overlay with its last day behind it.
  const { store } = open(goal, 1, '8'), [p] = JSON.parse(store.get('ia_programs')!);
  p.overlays = [{ id: 'a', type: 'injury', from: plus(MONDAY, (from - 1) * 7), to: plus(MONDAY, (from - 1 + long) * 7 - 1), patch: { injury: { region, tier } }, created: 1 }];
  store.set('ia_programs', J([p])); check(`${goal} ${region} ${tier} w${from} for ${long}`, launch(store, plus(MONDAY, Math.min(WEEKS[goal]! - 1, from + long - 1) * 7)));
}
console.log(`\n${ONLY}: ${n} programs, ${weeks} weeks`);
for (const [k, v] of Object.entries(bad)) { console.log(`!! ${k}: ${v.length}`); v.slice(0, 5).forEach((x) => console.log('    ' + x)); }
