// The page's half of the Expo app's Progress walk (tests/integration/native-progress.test.ts and the sweep of that
// name; MIGRATION.md phase 3, row 4): Progress on today's page, drawn through the Angular screen's own models handed
// the page's readers, as frontends/app/src/app/screens/progress/progress-screen.ts render() hands them, each tap made
// by today's own call.
//
// It goes with the old page (the walkers' freeze, MIGRATION.md section 6, decision 28). The Expo app's taps and the
// frozen walk are in support/native-progress.ts, which calls this through its ProgressPage only under
// UPDATE_WALKS=page, and compares what PageProgresses hands back on its tape. A walk not yet frozen takes runsLife
// from here.
import assert from 'node:assert/strict';
import { chartChunks, journalWeeks, viewedProgram, weeklySums } from '../../frontends/app/src/app/screens/progress/progress-model.ts';
import { chipsView } from '../../frontends/app/src/app/screens/progress/program-chips-model.ts';
import type { ProgressView } from '../../frontends/native/src/progress/progress-screen.ts';
import { iso } from './native-deck-swap.ts';
import { launchNow } from './native-this-week-page.ts';
import { Phone, at, firstWeek, life, training } from './stored-state.ts';

const J = JSON.stringify;
const plain = <T>(x: T): T => JSON.parse(J(x)) as T;

/**
 * Today's screen for the phone as it stands, as plain data: the Angular screen's render() without its write (the
 * page's own renderProgressScreen makes that, and the walker calls it first). The shape is the Expo app's ProgressView.
 */
export function pageProgress(P: Phone): ProgressView | null {
  const call = (name: string, ...a: unknown[]): any => (P.ev(name) as (...x: unknown[]) => unknown)(...a);
  const g = (name: string): any => P.ev(name);
  const all = call('getPrograms');
  if (!all.length) return null;
  const { prog } = viewedProgram(all as { id: string }[], g('progressViewId'), g('activeProgId'), !!g('activeProg'));
  if (!prog) return null;
  const vid = (prog as any).id as string;
  const icon = (n: string, s: number): string => call('asyIcon', n, s);
  const chips = chipsView(all, vid, { activeId: g('activeProgId'), confirmId: g('confirmProgId'), confirmTier: g('confirmTier'), warnsCrossProg: (id) => call('_purgeWarnsCrossProg', id), icon });
  const logs = call('getLogsFor', vid);
  const cfg = (prog as any).cfg || {};
  const tw = (prog as any).totalWeeks || 6;
  const sums = weeklySums(logs, call('getExWeightsFor', vid), tw);
  if (!Object.keys(logs).length) return plain({ vid, chips, empty: 'none', charts: [], journal: null, estimator: false });
  const hist = call('getDayHistFor', vid);
  const goalId = (cfg.cardioGoals && cfg.cardioGoals.run && cfg.cardioGoals.run.id) || '';
  const charts = chartChunks({
    logs, hist, sums, totalWeeks: tw, cfg, cardioTypes: cfg.cardioTypes || [], cut: call('_cutWeek', prog), skip1: call('_partialWeek1', prog),
    raceMi: (g('RACE_DIST_MI') as Record<string, number>)[goalId] || 0,
  }, {
    icon,
    ladderWeekly: (...a) => call('ladderWeekly', ...a), easyVsPrescribed: (...a) => call('easyVsPrescribed', ...a), runsByClass: (...a) => call('runsByClass', ...a),
    easyEffortWeekly: (...a) => call('easyEffortWeekly', ...a), recoveryPaceWeekly: (...a) => call('recoveryPaceWeekly', ...a), plannedVsLogged: (...a) => call('plannedVsLogged', ...a),
    exWeights: () => call('getExWeightsFor', vid), ledgerModel: (...a) => call('ledgerModel', ...a),
    run: {
      pace: (sec) => call('_fmtPaceShort', sec), icon, mileFromRecovery: (sec) => call('_mileFromRecoverySec', sec), halfFromMile: (sec) => call('_halfFromMileSec', sec),
      easyRpeLo: g('EASY_RPE_LO'), easyRpeHi: g('EASY_RPE_HI'), easyMinRuns: g('EASY_MIN_RUNS'), easyZoneMinRuns: g('EASY_ZONE_MIN_RUNS'),
    },
  });
  const labels = g('RPE_LABELS');
  const weeks = journalWeeks(call('getLogsFor', vid), { rpeLabel: (r) => labels[r], jogLines: (rl) => call('restLogLines', rl), icon });
  const journal = weeks.length ? weeks : null;
  const empty = !charts.some((c) => c.kind !== 'ledger' || c.view.mains || c.view.ladder || c.view.other) && !journal ? 'charts' : null;
  return plain({ vid, chips, empty, charts, journal, estimator: true }) as ProgressView;
}

/** The estimator's line as the page's own runCalc writes it, its markup taken off, or '' when it writes none. */
function pageEstimate(P: Phone, weight: string, reps: string): string {
  P.type('calc_weight', weight);
  P.type('calc_reps', reps);
  P.type('calc_result', '');
  const res = P.ev(`document.getElementById('calc_result')`) as { innerHTML?: string; textContent?: string | null };
  res.innerHTML = ''; res.textContent = null;
  P.ev('runCalc()');
  return res.textContent === '' ? '' : String(res.innerHTML || '').replace(/<[^>]+>/g, '');
}

/** Progress on today's page: what support/native-progress.ts TwoProgress drives through its PageProgress. Each tap hands back the toasts the page raised. */
export class PageProgresses {
  private readonly P: Phone;
  constructor(P: Phone) { this.P = P; }
  /** One tap: today's call. The toasts it raised. */
  private tap(code: string): string[] {
    const t0 = this.P.toasts.length;
    this.P.ev(code);
    return this.P.toasts.slice(t0);
  }
  /** What stands after a tap: the screen, and the four values the page keeps between draws. */
  shown(): unknown {
    const P = this.P;
    return plain({ view: pageProgress(P), kept: [P.ev('progressViewId'), P.ev('confirmProgId'), P.ev('confirmTier'), P.ev('calcLift')] });
  }
  open(): string[] { return this.tap('showProgressScreen()'); }
  chip(id: string): string[] { return this.tap(`setProgressView(${J(id)})`); }
  trash(id: string): string[] { return this.tap(`askPurgeFromProgress(${J(id)})`); }
  cancel(): string[] { return this.tap('cancelProgressConfirm()'); }
  restore(id: string): string[] { return this.tap(`unarchiveProg(${J(id)});renderProgressScreen()`); }
  deleteForever(id: string): string[] { return this.tap(`deleteProg(${J(id)},true)`); }
  calcLift(lift: string): string[] { return this.tap(`setCalcLift(${J(lift)})`); }
  /** The estimator's line for two typed numbers, as the page's own runCalc writes it. */
  estimate(weight: string, reps: string): string { return pageEstimate(this.P, weight, reps); }
  /** The program list's Archive, made on the page (Progress in the beta does not archive). */
  archive(id: string): void { this.P.ev(`archiveProg(${J(id)})`); }
}
/** Progress on the page of a test phone (ProgressPage.pageProgresses). */
export function pageProgresses(P: Phone): PageProgresses { return new PageProgresses(P); }

// ── The phones a walk is made on ─────────────────────────────────────────────────────────────────────────────────
/** A second phone on the first one's keys, launched at its instant: the walk's taps leave the history's own phone as it was. */
export function twin(P: Phone): Phone {
  const Q = new Phone();
  for (const [k, v] of Object.entries(P.dump())) Q.damage(k, v);
  return Q.launch(iso(launchNow(P)));
}

const D7 = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

/**
 * Three weeks of runs logged with a distance, a pace and an effort, which the standard history never stores: easy
 * and recovery runs at RPE 3, the others at 7, one easy run credited to the bike, and a jog written on the first
 * rest day (the rest sheet's own writer is not this walk's subject; the journal reads the stored jog whoever wrote
 * it). `weeks` logs fewer weeks than three: one week of runs is too few for the zone chart and the trend, so the
 * easy bands and the easy effort's empty state draw instead. Returns the phone launched on the fourth week's
 * Wednesday, and how many runs it logged.
 */
export function runsLife(cfg: unknown, createdAt: string, weeks = 3, short = false): { phone: Phone; runs: number; shortRuns: number } {
  const P = new Phone().launch(createdAt);
  P.generate(cfg as never);
  const { first, start } = firstWeek(P, createdAt);
  let n = 0, bikeDone = false, jogDone = false, shortRuns = 0;
  const made = createdAt.slice(0, 10);
  // With `short`, the week the program was made in comes first: its days from the day it was made (a short first week, D26).
  for (const w of (short && first > 1 ? [first - 1] : []).concat([first, first + 1, first + 2].slice(0, weeks))) {
    for (const d of training(P.launch(w < first ? createdAt : at(start, 7 * (w - 1), '06:30')), w)) {
      const day = P.day(w, d);
      if (!day.cardio || String(day.cardio.type).toLowerCase() !== 'run') continue;
      const when = at(start, 7 * (w - 1) + D7.indexOf(d as never));
      if (w < first) { if (when.slice(0, 10) < made) continue; shortRuns++; }
      P.launch(when);
      P.open(w, d);
      const sub = String(day.cardio.subtype), easy = /recovery|easy/i.test(sub);
      const bike = !bikeDone && w === first + 1 && easy;   // never in the short week
      const pace = (easy ? 600 : 480) + 7 * n, dist = +(3 + 0.4 * n).toFixed(1);
      P.type('cardioSwapWrap', '');
      P.ev(`(function(){var x=document.getElementById('cardioSwapWrap').dataset;x.planned='run';x.active=${J(bike ? 'bike' : 'run')};})()`);
      P.type('log_run_dist', dist.toFixed(1));
      P.type('log_run_pace', Math.floor(pace / 60) + ':' + String(pace % 60).padStart(2, '0') + '/mi');
      P.type('log_run_mins', String(Math.round(dist * pace / 60)));
      if (bike) P.type('log_bike_mins', '45');
      P.type('log_rpe', String(easy ? 3 : 7), true);
      P.type('log_notes', n === 1 ? 'Legs heavy & slow <on the hill>' : '');
      P.mark(d as never, 'complete');
      if (bike) bikeDone = true;
      n++;
    }
    if (!jogDone) {
      const r = D7.find((d) => { const x = P.day(w, d as never); return x && x.rest; });
      if (r) { P.ev(`(function(){var L=getLogs();var k='w${w}_${r}';L[k]=L[k]||{};L[k].restLog={run:{mins:'20',dist:'2.0',rpe:'3'}};L[k].ts=Date.now();saveLogs(L);})()`); jogDone = true; }
    }
  }
  P.launch(at(start, 7 * (first + 2) + 2, '08:00'));
  return { phone: P, runs: n, shortRuns };
}

/** A phone at the end of the standard history of a program (support/stored-state.ts life). */
export function lifePhoneAtEnd(cfg: unknown, createdAt: string): Phone { return life(cfg as never, createdAt).phone; }

/**
 * A second program beside the phone's own, made a week after its last launch, its first training day logged with
 * one lift (so its own lift log and history hold a row), then launched the day after: the phone, and the two
 * programs' ids.
 */
export function secondLogged(P: Phone, second: unknown, what: string): { phone: Phone; first: string; other: string } {
  const Q = twin(P);
  const first: string = Q.ev('activeProgId');
  Q.launch(iso(new Date(launchNow(Q).getTime() + 7 * 86400000)));
  Q.generate(second as never);
  const other: string = Q.ev('activeProgId');
  assert.notEqual(other, first, what + ': a second program was made');
  // The second program's first training day logged with one lift, so its own lift log and history hold a row.
  const w: number = Q.ev('calcCurrentWeek()');
  const d = training(Q, w)[0];
  if (d) {
    Q.open(w, d);
    const it = ((Q.day(w, d).sections || []) as { items?: { name?: string; detail?: string }[] }[]).flatMap((s) => s.items || []).find((x) => x && x.name && /\d\s*[×x]\s*\d/.test(String(x.detail || '')));
    if (it) Q.logLift(it.name!, it.detail!, [8, 8], [95, 95]);
    Q.type('log_rpe', '6', true);
    Q.mark(d, 'complete');
  }
  Q.launch(iso(new Date(launchNow(Q).getTime() + 86400000)));
  return { phone: Q, first, other };
}

/**
 * A phone whose first program's lift log needs the open's cleanup: a second program made active (so no launch folds
 * the first one's log before Progress shows it), then, in the first one's log, an old exercise key and today's key
 * each holding an entry of one day (folding makes a same day pair, which the cleanup then drops), and a same day pair
 * pushed onto another row. Hands back the phone, the first program's id, the old key, today's key for it, that
 * row's name and how many entries it then holds.
 */
export function logToClean(cfg: unknown, second: unknown, createdAt: string): { phone: Phone; first: string; old: string; now: string; rowName: string; pairs: number } {
  const P = life(cfg as never, createdAt).phone;
  const first: string = P.ev('activeProgId');
  const Q = twin(P);
  Q.launch('2026-10-12T09:00:00');
  Q.generate(second as never);
  const exw = JSON.parse(Q.dump()['ia_exw_' + first]!) as Record<string, { name: string; entries: { week: number; day?: string; weight: number; ts: number }[] }>;
  const alias = Q.ev('EX_KEY_ALIAS') as Record<string, string>;
  const old = Object.keys(alias).find((k) => alias[k] !== k && !exw[k] && !exw[alias[k]!])!;
  assert.ok(old, 'an old key the log does not hold');
  exw[old] = { name: 'An old name', entries: [{ week: 1, day: 'mon', weight: 100, ts: 5 }] };
  exw[alias[old]!] = { name: 'An old name', entries: [{ week: 1, day: 'mon', weight: 105, ts: 6 }] };
  const row = Object.values(exw).find((r) => r.entries.length && r.name !== 'An old name')!;
  row.entries.push({ ...row.entries[0]!, weight: 999, ts: row.entries[0]!.ts + 1 });
  const pairs = row.entries.length;
  Q.damage('ia_exw_' + first, JSON.stringify(exw));
  Q.launch('2026-10-13T09:00:00');
  return { phone: Q, first, old, now: alias[old]!, rowName: row.name, pairs };
}
