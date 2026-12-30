// this-week: how often does This Week's phase pill disagree with the plan it labels? (the running engine review, item
// 10). Read-only (measure). No ruling.
//
// The pill (frontends/native/src/this-week/week-view-model.ts, weekView): a race's last title, an injury, a travel
// week, a taper week (p.taperWeeks), a recovery week (p.liftRecoveryWeeks), else phaseLabel(week, totalWeeks, tapered),
// which cuts the program by its length alone. A fresh program holds no overlay, so the pill here is the taper, the
// recovery, else phaseLabel, the same order the model reads them in.
//
// The plan's own phases, read off what the engine prescribes: the sessions it names '… — Peak', '… — Cutback' and
// '… — Taper' (core/src/engine/nsw-cardio.ts, nrc-race-bike-swim.ts, cardio-progression.ts), its taper weeks, and the
// longest single cardio session of each week in minutes (a dose's minutes, or its miles at its own target pace, or
// its metres at a 2:00 per 100 swim pace; a session with no dose is not counted).
//
// The lattice: the ten seeded programs (tests/support/programs.ts), every run race plan raced 4 to 26 weeks after a
// start on Monday 2026-09-21 at three experiences, every other cardio goal the wizard offers at three experiences
// and two mile times, and a run and bike pair. Each config is built once with the clock pinned to the start.
//
// Usage: cd tests && npm run measure -- measure/this-week_phase-label.ts   (writes tests/measure/this-week_phase-label.md)
// TypeScript for the harness imports; node runs it with its types stripped. Not in the tests' type check.
process.env['TZ'] = 'America/New_York';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildProgram } from '@ia/core/engine/budget-engine-d.ts';
import { PROGRAMS, RUN, cfg } from '../support/programs.ts';

/** The label by length as 1.6.0 to 1.18.0 read it, kept here: D374 took it out of the app. */
function phaseLabel(week: number, totalWeeks: number, tapered: boolean): string {
  if (totalWeeks <= 6) return ['Phase 1 · Rebuild', 'Phase 2 · Load', 'Phase 3 · Peak'][Math.min(2, Math.floor((week - 1) / (totalWeeks / 3)))]!;
  if (totalWeeks <= 8) return ['Phase 1 · Base', 'Phase 2 · Build', 'Phase 3 · Peak'][Math.min(2, Math.floor((week - 1) / (totalWeeks / 3)))]!;
  const f = (week - 1) / totalWeeks;
  const p4 = tapered ? (totalWeeks > 12 ? 'Taper' : 'Race Prep') : 'Peak & Hold';
  return f < 0.3 ? 'Phase 1 · ' + (totalWeeks >= 16 ? 'Foundation' : 'Base') : f < 0.6 ? 'Phase 2 · Build' : f < 0.82 ? 'Phase 3 · Peak' : 'Phase 4 · ' + p4;
}

const HERE = dirname(fileURLToPath(import.meta.url));
const J = JSON.stringify;
const out: string[] = [];
const say = (s = ''): void => { out.push(s); };
const bump = (m: Record<string, number>, k: string, n = 1): void => { m[k] = (m[k] || 0) + n; };
const pct = (a: number, b: number): string => (b ? (100 * a / b).toFixed(1) + '%' : 'n/a');

/** The clock pinned to an instant while fn runs (a race plan's alignment reads today). */
function atInstant<T>(ms: number, fn: () => T): T {
  const Real = Date;
  class Pinned extends Real {
    constructor(...a: unknown[]) { if (a.length === 0) super(ms); else super(...(a as [number])); }
    static override now(): number { return ms; }
  }
  (globalThis as { Date: DateConstructor }).Date = Pinned as unknown as DateConstructor;
  try { return fn(); } finally { (globalThis as { Date: DateConstructor }).Date = Real; }
}

const START = '2026-09-21';
const NOW = new Date(START + 'T09:00:00').getTime();
const isoPlus = (iso: string, days: number): string => {
  const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + days);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

// ── The lattice ────────────────────────────────────────────────────────────────────────────────────────────────────
interface Cell { family: string; c: any }
const cells: Cell[] = [];
for (const [name, c] of Object.entries(PROGRAMS)) cells.push({ family: 'seeded: ' + name, c: { ...JSON.parse(J(c)), startDate: START } });
const EXP = ['beginner', 'intermediate', 'advanced'] as const;
const RACES: [string, any][] = [['5K race', RUN.k5], ['10K race', RUN.k10], ['half race', { id: 'run_half', label: 'Half', mileBestMins: '8', mileBestSecs: '30', baselineDist: '5', baseline: '5mi' }], ['marathon race', RUN.marathon]];
for (const [fam, g] of RACES) for (let wk = 4; wk <= 26; wk++) for (const e of EXP) {
  const c: any = cfg({ goals: { run: g }, race: isoPlus(START, wk * 7 - 1), focus: 'support_athletic', experience: e, equipment: 'commercial', rest: ['sun'], seed: 1013 });
  c.startDate = START;
  cells.push({ family: fam, c });
}
const OTHER: [string, Record<string, any>][] = [
  ['run pace goal', { run: RUN.pace }], ['run base', { run: RUN.base }],
  ['bike century', { bike: { id: 'bike_century', label: 'Century' } }], ['bike 50', { bike: { id: 'bike_50', label: '50' } }],
  ['bike ftp', { bike: { id: 'bike_ftp', label: 'FTP', ftp: '200' } }], ['bike cals', { bike: { id: 'bike_cals', label: 'Cals' } }], ['bike base', { bike: { id: 'bike_base', label: 'Base' } }],
  ['swim tri', { swim: { id: 'swim_tri', label: 'Tri' } }], ['swim mile', { swim: { id: 'swim_mile', label: 'Mile' } }],
  ['swim 100', { swim: { id: 'swim_100_time', label: '100', targetMins: '1', targetSecs: '30', swimUnit: 'yd' } }],
  ['swim 500', { swim: { id: 'swim_500_time', label: '500', targetMins: '9', targetSecs: '0', swimUnit: 'yd' } }],
  ['swim base', { swim: { id: 'swim_base', label: 'Base' } }],
  ['run base and bike base', { run: RUN.base, bike: { id: 'bike_base', label: 'Base' } }],
];
for (const [fam, goals] of OTHER) for (const e of EXP) for (const mile of [['8', '15'], ['12', '0']]) {
  const g = JSON.parse(J(goals));
  if (g.run) { g.run.mileBestMins = mile[0]; g.run.mileBestSecs = mile[1]; }
  const c: any = cfg({ goals: g, focus: 'balanced', experience: e, equipment: 'commercial', rest: ['sun', 'wed'], seed: 24865 });
  c.startDate = START;
  cells.push({ family: fam, c });
}

// ── What each week shows, and what the plan holds ───────────────────────────────────────────────────────────────────
type Pill = 'taper' | 'recovery' | 'label';
interface Wk { w: number; pill: Pill; text: string; peak: boolean; cutback: boolean; taper: boolean; race: boolean; longMin: number }
function sessionMinutes(c: any): number {
  const d = c && c.dose;
  if (!d) {
    // A swim carries no dose: its yards (or metres) read off its words, at 2:00 per 100.
    if (c && c.type === 'swim') {
      const n = [...String(c.detail || '').matchAll(/(\d{3,5})\s*(?:yd|yards|m\b|meters|metres)/g)].map((m) => +m[1]!);
      return n.length ? Math.max(...n) / 100 * 2 : 0;
    }
    return 0;
  }
  if (typeof d.mins === 'number') return d.mins * (typeof d.reps === 'number' ? d.reps : 1);
  if (typeof d.mi === 'number') return d.mi * (d.tgt || 600) / 60;
  if (typeof d.m === 'number' && typeof d.reps === 'number') return d.reps * d.m / 100 * 2;
  return 0;
}
function weeksOf(p: any): Wk[] {
  const T = p.totalWeeks, tapered = !!(p.taperWeeks && p.taperWeeks.length > 0);
  const rows: Wk[] = [];
  for (let w = 1; w <= T; w++) {
    const days = Object.values(p.weeks[w] || {}) as any[];
    const subs = days.filter((d) => d && !d.rest && d.cardio).map((d) => String(d.cardio.subtype || ''));
    const isTaper = p.taperWeeks.includes(w), isRecov = p.liftRecoveryWeeks.includes(w);
    const pill: Pill = isTaper ? 'taper' : isRecov ? 'recovery' : 'label';
    const text = isTaper ? (w === T ? 'Race Week' : 'Race Taper') : isRecov ? 'Recovery Week' : phaseLabel(w, T, tapered);
    rows.push({
      w, pill, text,
      peak: subs.some((s) => /— Peak$/.test(s)),
      cutback: subs.some((s) => /— Cutback$/.test(s)),
      taper: subs.some((s) => /— Taper$/.test(s)),
      race: subs.some((s) => /RACE DAY/.test(s)),
      longMin: Math.max(0, ...days.filter((d) => d && !d.rest && d.cardio && !/RACE DAY/.test(String(d.cardio.subtype))).map((d) => sessionMinutes(d.cardio))),
    });
  }
  return rows;
}
/**
 * The rule coach proposes (item 10), measured here before any ruling, never the app's code: the engine's taper and
 * recovery weeks first, as today; then a week the plan names a cutback reads the recovery pill; a week it names its
 * peak reads Peak; a week it names a taper reads phase 4's taper words; any other week the length split, as today.
 * Each title joins its parts with the middle dot (D319), the words otherwise as today.
 */
function afterText(x: Wk, ws: Wk[], T: number, tapered: boolean): string {
  if (x.pill !== 'label') return x.text;
  void ws;
  const p4 = 'Phase 4 · ' + (T > 12 ? 'Taper' : 'Race Prep');
  if (x.cutback) return 'Recovery Week';
  if (x.peak) return 'Phase 3 · Peak';
  if (x.taper) return p4;
  return phaseLabel(x.w, T, tapered).replace(' — ', ' · ');
}
const saysPeak = (t: string): boolean => /Peak/.test(t);
const saysTaper = (t: string): boolean => /Taper|Race Prep/.test(t);

// ── Counting ────────────────────────────────────────────────────────────────────────────────────────────────────────
const AFTER = process.argv.includes('--after');
const seen = new Set<string>();
let programs = 0, weeks = 0, labelWeeks = 0, dashWeeks = 0;
const byFamily: Record<string, { programs: number; weeks: number; lengths: Set<number> }> = {};
const T1: Record<string, number> = {}; // the plan's named peak: what the pill says
const T1b: Record<string, number> = {}; // no named peak: the longest session's week, what the pill says
const T2: Record<string, number> = {}; // weeks the pill calls Peak: what the plan holds
const T3: Record<string, number> = {}; // weeks the plan names a cutback: what the pill says
const T4: Record<string, number> = {}; // weeks the pill calls Taper or Race Prep: what the plan holds
const T5: Record<string, number> = {}; // weeks the plan names a taper: what the pill says
let progWithDisagree = 0;
const examples: string[] = [];
const famDis: Record<string, [number, number]> = {};
for (const cell of cells) {
  const p: any = atInstant(NOW, () => buildProgram(JSON.parse(J(cell.c))));
  const wsBefore = weeksOf(p);
  const ws = AFTER ? wsBefore.map((x) => ({ ...x, text: afterText(x, wsBefore, p.totalWeeks, p.taperWeeks.length > 0), pill: (x.pill === 'label' && x.cutback ? 'recovery' : x.pill) as Pill })) : wsBefore;
  const sig = J([p.totalWeeks, p.taperWeeks, p.liftRecoveryWeeks, ws.map((x) => [x.peak, x.cutback, x.taper, x.race, Math.round(x.longMin)])]);
  const key = cell.family.replace(/^seeded: .*/, 'seeded') + '|' + sig;
  if (!cell.family.startsWith('seeded') && seen.has(key)) continue; // the same plan shape twice counts once
  seen.add(key);
  programs++;
  const fam = cell.family.startsWith('seeded') ? 'the ten seeded programs' : cell.family;
  const F = (byFamily[fam] ||= { programs: 0, weeks: 0, lengths: new Set() });
  F.programs++; F.weeks += ws.length; F.lengths.add(p.totalWeeks);
  weeks += ws.length;
  let dis = false;
  const named = ws.filter((x) => x.peak);
  if (named.length) {
    for (const x of named) {
      const k = x.pill === 'label' ? (saysPeak(x.text) ? 'the pill says Peak' : 'the pill says ' + x.text.replace(/^Phase \d [—·] /, '').replace(/^/, '"') + '"') : 'the pill says ' + x.text;
      bump(T1, k);
      if (!saysPeak(x.text)) dis = true;
    }
  } else {
    const pre = ws.filter((x) => !p.taperWeeks.includes(x.w));
    const top = pre.reduce((a, b) => (b.longMin > a.longMin ? b : a), pre[0]!);
    if (top && top.longMin > 0) {
      const k = saysPeak(top.text) ? 'the pill says Peak' : 'the pill says "' + top.text.replace(/^Phase \d [—·] /, '') + '"';
      bump(T1b, k);
      if (!saysPeak(top.text)) dis = true;
    } else bump(T1b, 'no cardio session with a dose');
  }
  const peakWeek = named.length ? named[named.length - 1]!.w : null;
  const maxLong = Math.max(0, ...ws.filter((x) => !p.taperWeeks.includes(x.w)).map((x) => x.longMin));
  for (const x of ws) {
    if (x.pill === 'label') { labelWeeks++; if (/—/.test(x.text)) dashWeeks++; }
    if (saysPeak(x.text)) {
      const what = x.cutback ? 'the plan names it a cutback' : x.taper ? 'the plan names it a taper' : x.peak ? 'the plan names it its peak'
        : peakWeek !== null && x.w > peakWeek ? 'after the plan\'s named peak, neither cutback nor taper' : peakWeek !== null ? 'before the plan\'s named peak, neither cutback nor taper'
        : maxLong <= 0 ? 'the plan names no peak; no session with a size' : x.longMin >= 0.9 * maxLong ? 'the plan names no peak; its longest session within 10% of the plan\'s longest' : 'the plan names no peak; its longest session under 90% of the plan\'s longest';
      bump(T2, what);
      if (x.cutback || x.taper) dis = true;
    }
    if (x.cutback) { bump(T3, x.pill === 'recovery' ? 'the pill says Recovery Week' : x.pill === 'taper' ? 'the pill says ' + x.text : 'the pill says "' + x.text.replace(/^Phase \d [—·] /, '') + '"'); if (x.pill === 'label') dis = true; }
    if (x.pill === 'label' && saysTaper(x.text)) { bump(T4, x.taper ? 'the plan names it a taper' : x.race ? 'race week' : x.peak ? 'the plan names it its peak' : x.cutback ? 'the plan names it a cutback' : 'the plan names nothing'); if (!x.taper) dis = true; }
    if (x.taper) { bump(T5, x.pill === 'taper' ? 'a taper week: the pill says ' + x.text : x.pill === 'recovery' ? 'the pill says Recovery Week' : 'the pill says "' + x.text.replace(/^Phase \d [—·] /, '') + '"'); if (x.pill === 'label' && !saysTaper(x.text)) dis = true; }
  }
  const fd = (famDis[fam] ||= [0, 0]); fd[1]++;
  if (cell.family.startsWith('seeded') && /half-manny|5k race|marathon/.test(cell.family)) examples.push(cell.family.replace('seeded: ', '') + ', ' + p.totalWeeks + ' weeks: ' + ws.map((x) => x.w + ' ' + x.text + (x.peak ? ' [plan: peak]' : x.cutback ? ' [plan: cutback]' : x.taper ? ' [plan: taper]' : '')).join('; '));
  if (dis) { progWithDisagree++; fd[0]++; if (false) examples.push(fam + ', ' + p.totalWeeks + ' weeks: ' + ws.map((x) => x.w + ' ' + x.text + (x.peak ? ' [plan: peak]' : x.cutback ? ' [plan: cutback]' : x.taper ? ' [plan: taper]' : '')).join('; ')); }
}

const table = (head: string, m: Record<string, number>): void => {
  const tot = Object.values(m).reduce((a, b) => a + b, 0);
  say('| ' + head + ' | Count | Share |'); say('|---|---|---|');
  for (const [k, v] of Object.entries(m).sort((a, b) => b[1] - a[1])) say('| ' + k + ' | ' + v + ' | ' + pct(v, tot) + ' |');
  say('| **all** | ' + tot + ' | |'); say();
};

say('# This Week\'s phase pill against the plan it labels (the running engine review, item 10)' + (AFTER ? ': AFTER the rule coach proposes' : ''));
if (AFTER) { say(); say('The same lattice and the same counts, with the pill read by the rule coach proposes (`afterText` in the script: the engine\'s taper and recovery weeks as today, then the plan\'s named cutback, peak and taper weeks, then the length split, every title joined by the middle dot). Not the app\'s code.'); }
say();
say('Written by `cd tests && npm run measure -- measure/this-week_phase-label.ts' + (AFTER ? ' --after' : '') + '` (read-only). Each config built once with the clock pinned to Monday ' + START + ', 09:00, New York. A plan shape that repeats inside a family (the same length, taper, recovery weeks, named weeks and long session minutes) counts once; the ten seeded programs count each.');
say();
say('## The lattice');
say();
say('| Family | Programs | Weeks | Lengths |'); say('|---|---|---|---|');
for (const [f, v] of Object.entries(byFamily)) say('| ' + f + ' | ' + v.programs + ' | ' + v.weeks + ' | ' + [...v.lengths].sort((a, b) => a - b).join(', ') + ' |');
say('| **all** | ' + programs + ' | ' + weeks + ' | |');
say();
say('## 1. The plan\'s own peak, and what the pill says that week');
say();
say('A week holding a session the engine names "… — Peak":');
say();
table('The plan\'s peak week', T1);
say('A plan naming no peak: the week of its longest single session before any taper week:');
say();
table('The longest session\'s week', T1b);
say('## 2. Weeks the pill calls Peak (phase 3\'s Peak, phase 4\'s Peak & Hold)');
say();
table('What the plan holds that week', T2);
say('## 3. Weeks the plan names a cutback ("… — Cutback")');
say();
table('What the pill says', T3);
say('## 4. Weeks the pill calls a taper (phase 4\'s Taper or Race Prep) outside the engine\'s taper weeks');
say();
table('What the plan holds that week', T4);
say('## 5. Weeks the plan names a taper ("… — Taper")');
say();
table('What the pill says', T5);
say('## 6. The dash');
say();
say('Weeks whose pill is a phase title: ' + labelWeeks + ' of ' + weeks + '. Of those, a title with an em dash between its parts: ' + dashWeeks + ' (' + pct(dashWeeks, labelWeeks) + ').' + (AFTER ? '' : ' Every title phaseLabel can return carries one.'));
say();
say('## 7. Programs with at least one disagreement');
say();
say('A disagreement is any of: the plan\'s peak (named, or its longest session) under a pill that does not say Peak; a pill saying Peak on a week the plan names a cutback or a taper; a plan cutback under a phase title; a pill saying Taper or Race Prep on a week the plan does not taper; a plan taper week under a phase title other than Taper.');
say();
say('| Family | With a disagreement | Programs | Share |'); say('|---|---|---|---|');
for (const [f, [a, b]] of Object.entries(famDis)) say('| ' + f + ' | ' + a + ' | ' + b + ' | ' + pct(a, b) + ' |');
say('| **all** | ' + progWithDisagree + ' | ' + programs + ' | ' + pct(progWithDisagree, programs) + ' |');
say();
say('## Three seeded programs whole (week, what the pill says, what the plan names)');
say();
for (const e of examples) say('- ' + e);
say();
writeFileSync(join(HERE, AFTER ? 'this-week_phase-label-after.md' : 'this-week_phase-label.md'), out.join('\n'));
console.log(out.join('\n'));
