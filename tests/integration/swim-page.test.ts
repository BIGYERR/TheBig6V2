// Swim on the old page: the goal sheet carrying each current time, the required current time, the wizard's pace line
// and a stored program keeping its length.
// These tests stood in integration/swim.test.ts, whose other tests are the engine's and now run from core alone (the
// test ledger, Post-v1.1.0, MIGRATION.md section 6, decision 24). They boot the old page and go with it at the delete
// step; tests/measure/rn-migration_test-ledger.md names what stands in for them.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { loadApp, pinClock, progDigest } from '../support/app.ts';
import { matchSnapshot } from '../support/snapshot.ts';
import * as S from '../support/swim.ts';
import type { CardioGoal, Cfg, Day, Program } from '@ia/core';
const { clone } = S;

const NOON = new Date(2026, 9, 11, 12, 0, 0);
const IA = loadApp();
pinClock(IA, NOON);
const build = (cfg: Cfg): Program => IA.buildProgram(clone(cfg));
const fresh = () => { const A = loadApp(); pinClock(A, NOON); return A; };

// ── the goal sheet carries each current time to where it lives (D144) ──────────────────────────────────────────────
const SHEET = fresh();
const KEYS = ['swimUnit', 'baseMins', 'baseSecs', 'base500Mins', 'base500Secs'];
const pick = (g: object | null | undefined): Record<string, unknown> => { const o: Record<string, unknown> = {}; for (const k of KEYS) if (g && (g as Record<string, unknown>)[k] !== undefined) o[k] = (g as Record<string, unknown>)[k]; return o; };
function sheetChange(prev: CardioGoal, sel: string, tgt: [string, string]): { saved: Cfg | null; err: string } {
  const c = S.swimCfg({ goal: 'swim_500_time', exp: 'intermediate', age: '18-35', tgt: 570, unit: 'm', seed: 76308 });
  c.cardioGoals = { swim: clone(prev) };
  const pr = Object.assign(SHEET.buildProgram(clone(c)), { id: 'p_sheet', cfg: clone(c) });
  SHEET.localStorage.setItem('ia_programs', JSON.stringify([pr]));
  SHEET.eval("_goalDraft={progId:'p_sheet',sport:'swim',sel:'" + sel + "',inputs:{targetMins:'" + tgt[0] + "',targetSecs:'" + tgt[1] + "'}};");
  let err = ''; try { SHEET.eval('commitGoalChange()'); } catch (e) { err = String(e && (e as Error).message || e); }
  let saved: Cfg | null = null; try { saved = JSON.parse(SHEET.localStorage.getItem('ia_programs')!)[0].cfg; } catch (e) { /* no write */ }
  return { saved, err };
}
const B500 = { id: 'swim_500_time', label: 'Improve 500 Time', swimUnit: 'm', baseMins: '10', baseSecs: '16', targetMins: '9', targetSecs: '30' };
const C100 = { id: 'swim_100_time', label: 'Improve 100 Time', swimUnit: 'yd', baseMins: '1', baseSecs: '45', base500Mins: '9', base500Secs: '50', targetMins: '1', targetSecs: '30' };
const C100ONLY = { id: 'swim_100_time', label: 'Improve 100 Time', swimUnit: 'yd', baseMins: '1', baseSecs: '45', targetMins: '1', targetSecs: '30' };
const TRI = { id: 'swim_tri', label: 'Triathlon Swim', baselineDist: '1000', baseline: '1000m', swimUnit: 'm' };
// [case, previous goal, new goal, target, the keys the hand table carries]
const CASES: [string, CardioGoal, string, [string, string], Record<string, string>][] = [
  ['500->500 (swimmer B)', B500, 'swim_500_time', ['9', '0'], { swimUnit: 'm', baseMins: '10', baseSecs: '16' }],
  ['500->100', B500, 'swim_100_time', ['1', '50'], { swimUnit: 'm', base500Mins: '10', base500Secs: '16' }],
  ['100->500 with a 500 time', C100, 'swim_500_time', ['9', '0'], { swimUnit: 'yd', baseMins: '9', baseSecs: '50' }],
  ['100->500 current 100 only', C100ONLY, 'swim_500_time', ['9', '0'], { swimUnit: 'yd' }],
  ['100->100', C100, 'swim_100_time', ['1', '25'], { swimUnit: 'yd', baseMins: '1', baseSecs: '45', base500Mins: '9', base500Secs: '50' }],
  ['tri->500', TRI, 'swim_500_time', ['9', '0'], { swimUnit: 'm' }],
];
const SHEET_OUT: Record<string, { saved: Cfg | null; err: string }> = {};
for (const [lbl, prev, sel, tgt] of CASES) SHEET_OUT[lbl] = sheetChange(prev, sel, tgt);

test('the goal sheet saves every swim goal switch, carries the pool unit, and writes exactly the hand table\'s current times', () => {
  // SH0, SH1, SH2
  for (const [lbl, prev, sel, tgt, want] of CASES) {
    const { saved, err } = SHEET_OUT[lbl], g = saved && saved.cardioGoals && saved.cardioGoals.swim;
    assert.equal(err, '', lbl);
    assert.ok(g && g.id === sel && g.targetMins === tgt[0], lbl + ' reached the save');
    assert.equal(g.swimUnit, prev.swimUnit, lbl);
    assert.deepEqual(pick(g), want, lbl);
  }
});

test('a 100 goal switched to a 500 with no 500 on file prints the no current time line', () => {
  // SH3
  const c = SHEET_OUT['100->500 current 100 only'].saved!;
  const w1 = S.intCards(build(c)).find(x => x.w === 1)!;
  assert.equal(String(w1.c.note || '').indexOf(S.anchorLineOf('yd', 'intermediate')), 0);
});

test('swimmer B rebuilt after a sheet change to 9:00 prints 100m repeats at 2:01 on a 2:03 split, and its program matches the snapshot', () => {
  // SH4, SH5
  const p = build(SHEET_OUT['500->500 (swimmer B)'].saved!), w1 = S.intCards(p).find(x => x.w === 1)!, d = String(w1.c.detail || '');
  assert.match(d, /x 100m at 2:01\/100/);
  assert.match(d, /goal split of 2:03\/100/);
  matchSnapshot('swim', { swimmerBRebuilt: progDigest(p) });
});

test('the goal sheet carries a seconds-only current 100, both limbs as stored', () => {
  // SO2
  const SO: [string, CardioGoal, Record<string, string>][] = [['minutes box empty', { id: 'swim_100_time', label: 'x', swimUnit: 'yd', baseMins: '', baseSecs: '58', targetMins: '0', targetSecs: '55' }, { swimUnit: 'yd', baseMins: '', baseSecs: '58' }],
    ['no minutes key', { id: 'swim_100_time', label: 'x', swimUnit: 'yd', baseSecs: '58', targetMins: '0', targetSecs: '55' }, { swimUnit: 'yd', baseSecs: '58' }]];
  for (const [lbl, prev, want] of SO) {
    const { saved } = sheetChange(prev, 'swim_100_time', ['0', '54']);
    assert.deepEqual(pick(saved!.cardioGoals.swim), want, lbl);
  }
});

// ── a current time is required (M2) ─────────────────────────────────────────────────────────────────────────────────
const REAL = 'That is not a real time. Check the minutes and seconds.';
const REQ = (d: number, u: string) => 'Required. Enter your most recent timed ' + d + u + '.';
const FASTER = 'Your 500 pace is faster than your 100 time. Check both entries.';
const LINE = 'Your repeats key off your 500 pace. Your 100 time sets the goal.';

test('_swimEntryState answers the hand table: the 500 prompt first, the 100 prompt, faster than, not a real time, ok', () => {
  // M2a, M2f
  const s5 = (m: string, s: string) => ({ base500Mins: m, base500Secs: s }), s1 = (m: string, s: string) => ({ baseMins: m, baseSecs: s });
  const G5 = (u: string, x?: Partial<CardioGoal>) => Object.assign({ id: 'swim_500_time', label: 'x', swimUnit: u, targetMins: '9', targetSecs: '0' }, x || {});
  const G1 = (u: string, x?: Partial<CardioGoal>) => Object.assign({ id: 'swim_100_time', label: 'x', swimUnit: u, targetMins: '1', targetSecs: '20' }, x || {});
  const OK = { ok: true, blank: false, msg: '' };
  const T: [string, CardioGoal | null, { ok: boolean; blank: boolean; msg: string }][] = [
    ['500 goal, blank, yd', G5('yd'), { ok: false, blank: true, msg: REQ(500, 'yd') }],
    ['500 goal, blank, m', G5('m'), { ok: false, blank: true, msg: REQ(500, 'm') }],
    ['500 goal, 0:00', G5('yd', s1('0', '0')), { ok: false, blank: true, msg: REQ(500, 'yd') }],
    ['100 goal, 100 entered, 500 blank', G1('m', s1('1', '30')), { ok: false, blank: true, msg: REQ(500, 'm') }],
    ['100 goal, both blank (500 rule first)', G1('yd'), { ok: false, blank: true, msg: REQ(500, 'yd') }],
    ['100 goal, 500 entered, 100 blank', G1('yd', s5('10', '0')), { ok: false, blank: true, msg: REQ(100, 'yd') }],
    ['100 goal, 500 entered, 100 0:00', G1('yd', Object.assign(s5('10', '0'), s1('0', '0'))), { ok: false, blank: true, msg: REQ(100, 'yd') }],
    ['100 goal, 500 600 s, 100 130 s', G1('yd', Object.assign(s5('10', '0'), s1('2', '10'))), { ok: false, blank: false, msg: FASTER }],
    ['100 goal, 500 616 s, 100 90 s', G1('yd', Object.assign(s5('10', '16'), s1('1', '30'))), OK],
    ['100 goal, 500 600 s, 100 120 s (equal pace)', G1('yd', Object.assign(s5('10', '0'), s1('2', '0'))), OK],
    ['100 goal, 500 350 s, 100 0:58', G1('m', Object.assign(s5('5', '50'), s1('0', '58'))), OK],
    ['500 goal, 616 s', G5('yd', s1('10', '16')), OK],
    ['swim_tri', { id: 'swim_tri', label: 'x', baselineDist: '1000', baseline: '1000m' }, OK],
    ['swim_mile', { id: 'swim_mile', label: 'x' }, OK],
    ['swim_base', { id: 'swim_base', label: 'x' }, OK],
    ['no swim goal', null, OK],
    ['500 goal, minutes "abc"', G5('yd', s1('abc', '10')), { ok: false, blank: false, msg: REAL }],
    ['500 goal, seconds 60', G5('yd', s1('10', '60')), { ok: false, blank: false, msg: REAL }],
    ['100 goal, 500 seconds 75', G1('yd', Object.assign(s5('10', '75'), s1('1', '30'))), { ok: false, blank: false, msg: REAL }],
    ['100 goal, minutes Infinity', G1('yd', Object.assign(s5('10', '0'), s1('Infinity', '0'))), { ok: false, blank: false, msg: REAL }],
    ['100 goal, seconds 61 with the 500 blank (not real ahead of blank)', G1('yd', s1('1', '61')), { ok: false, blank: false, msg: REAL }],
  ];
  assert.equal(IA.eval('typeof _swimEntryState'), 'function');
  const msgs = new Set<string>();
  for (const [lbl, g, want] of T) {
    const got = JSON.parse(IA.eval('JSON.stringify(_swimEntryState(' + JSON.stringify(g) + '))'));
    if (got.msg) msgs.add(got.msg);
    assert.deepEqual({ ok: got.ok, blank: !!got.blank, msg: got.msg || '' }, want, lbl);
  }
  const copy = [...msgs, LINE, 'Your most recent timed 500yd', 'Your most recent timed 100m'];
  assert.ok(copy.length >= 7);
  for (const t of copy) assert.ok(!S.DASH(t), t);
});

test('doGenerate checks the swim entry before it shows the generate screen, and base500 has three write sites', () => {
  // M2b, M2c
  const src = IA.html, a = src.indexOf('function doGenerate(){'), e = a >= 0 ? src.indexOf('\n}\n', a) : -1, dg = src.slice(a, e);
  assert.ok(a >= 0 && e > a);
  const iS = dg.indexOf('_swimEntryState('), iR = dg.indexOf('if(!_sv.ok){ showToast(_sv.msg);'), iG = dg.indexOf("showScreen('screenGenerate')");
  assert.ok(iS >= 0 && iR > iS && iG > iR, [iS, iR, iG].join(' '));
  const lit = src.match(/base500(Mins|Secs)\s*=(?!=)/g) || [];
  assert.equal(lit.length, 2);
  assert.ok(lit.some(x => /Mins/.test(x)) && lit.some(x => /Secs/.test(x)));
  assert.equal(src.split("_put('base500',").length - 1, 1);
});

test('doGenerate refuses a 500 goal with no current time, saving nothing and toasting the prompt; with 10:16 it saves one program', () => {
  // M2d (both rows)
  const A = fresh();
  const gen = (goal: CardioGoal) => {
    const c = S.swimCfg({ goal: 'swim_500_time', exp: 'intermediate', age: '18-35', tgt: 540, unit: 'yd', seed: 76308 });
    c.cardioGoals = { swim: goal };
    A.localStorage.setItem('ia_programs', '[]'); A.eval('WD=' + JSON.stringify(c) + ';');
    A.eval('var __toasts=[]; showToast=function(m){__toasts.push(String(m))};');
    let err = ''; try { A.eval('doGenerate()'); } catch (e) { err = String((e as Error).message); }
    A.flushTimers(50);
    return { n: JSON.parse(A.localStorage.getItem('ia_programs') || '[]').length, toast: JSON.parse(A.eval('JSON.stringify(__toasts)')), err };
  };
  const blank = gen({ id: 'swim_500_time', label: 'x', swimUnit: 'yd', targetMins: '9', targetSecs: '0' });
  assert.deepEqual([blank.n, blank.toast[0], blank.err], [0, REQ(500, 'yd'), '']);
  const ok = gen({ id: 'swim_500_time', label: 'x', swimUnit: 'yd', targetMins: '9', targetSecs: '0', baseMins: '10', baseSecs: '16' });
  assert.deepEqual([ok.n, ok.err], [1, '']);
});

test('the swim label is "Your most recent timed <dist><unit>", and the 100 goal\'s 500 label and coach\'s line appear once', () => {
  // M2e
  const cnt = (t: string) => IA.html.split(t).length - 1;
  assert.equal(cnt("Your most recent timed ${SWIM_GOAL_DIST[g.id]}${g.swimUnit||'yd'}</div>"), 1);
  assert.equal(cnt("Your most recent timed 500${g.swimUnit||'yd'}</div>"), 1);
  assert.equal(cnt(LINE), 1);
  assert.equal(cnt('Your current ${SWIM_GOAL_DIST[g.id]}'), 0);
});

// ── the wizard's pace line reads the total (D157, D183) ─────────────────────────────────────────────────────────────
const lenEq = (a: S.Sized, b: S.Sized) => a.weeks === b.weeks && a.warning === b.warning;
const WZ = S.wizardApp(loadApp());
pinClock(WZ, NOON);
const WLEN = S.sizer(WZ);

test('the pace line and the step\'s first render show a seconds-only target as its m:ss twin, by hand: "<t> is <pace> per 100 <unit>."', () => {
  // LB1, LB2
  const PT: Record<string, number[]> = { swim_100_time: [30, 45, 55, 59, 60, 65, 75, 90, 119, 120, 150], swim_500_time: [240, 300, 330, 420, 540, 599, 600, 660, 900] };
  let twins = 0, forms = 0;
  for (const goal of Object.keys(PT)) for (const unit of ['yd', 'm']) for (const t of PT[goal]) {
    const mk = (form: string) => S.put(Object.assign({ id: goal, label: goal, swimUnit: unit }, S.LABEL_CURRENT[goal]), 'target', t, form);
    const tw: Record<string, { disp: string; txt: string }> = { W: S.paceLine(WZ, mk('mss')), R: S.paceLineRendered(WZ, mk('mss')) }, want = S.paceLineText(t, goal, unit);
    for (const k of ['W', 'R']) { twins++; assert.deepEqual([tw[k].disp, tw[k].txt], ['block', want], `${k} ${goal} ${unit} ${t}`); }
    twins++; assert.ok(String(WLEN(mk('mss'), 'intermediate', '18-35').warning).includes(S.warningLabel(t, goal, unit)), `sizer ${goal} ${unit} ${t}`);
    for (const form of ['undef', 'empty']) for (const k of ['W', 'R']) {
      forms++;
      const x = (k === 'W' ? S.paceLine : S.paceLineRendered)(WZ, mk(form));
      assert.deepEqual([x.disp, x.txt], [tw[k].disp, tw[k].txt], `${k} ${goal} ${unit} ${t} ${form}`);
    }
  }
  assert.deepEqual([forms, twins], [160, 120]);
});

test('odd typed targets print their total at all three sites: 01:15, 00:55, 1.5:00, 1:30.5, 1:75', () => {
  // OT1
  let n = 0;
  for (const goal of ['swim_100_time', 'swim_500_time']) for (const [m, s] of [['01', '15'], ['00', '55'], ['1.5', '0'], ['1', '30.5'], ['1', '75']]) {
    const g = Object.assign({ id: goal, label: goal, swimUnit: 'yd', targetMins: m, targetSecs: s }, S.LABEL_CURRENT[goal]);
    const total = (+m || 0) * 60 + (+s || 0), want = S.paceLineText(total, goal, 'yd');
    for (const x of [S.paceLine(WZ, g), S.paceLineRendered(WZ, g)]) { n++; assert.deepEqual([x.disp, x.txt], ['block', want], goal + ' ' + m + ':' + s); }
    n++; assert.ok(String(WLEN(g, 'intermediate', '18-35').warning).includes(S.warningLabel(total, goal, 'yd')), goal + ' ' + m + ':' + s);
  }
  assert.equal(n, 30);
});

test('a zero-total target hides the pace line and the first render, and sizes as no target with no warning', () => {
  // Z2
  let n = 0;
  for (const goal of ['swim_100_time', 'swim_500_time']) for (const unit of ['yd', 'm']) for (const z of S.ZERO_TARGETS) {
    const absent = Object.assign({ id: goal, label: goal, swimUnit: unit }, S.LABEL_CURRENT[goal]), g = Object.assign({}, absent, z);
    assert.equal(S.paceLine(WZ, g).disp, 'none');
    assert.equal(S.paceLineRendered(WZ, g).disp, 'none');
    const lz = WLEN(g, 'advanced', '18-35'), la = WLEN(absent, 'advanced', '18-35');
    assert.ok(lenEq(lz, la));
    assert.equal(lz.warning, null);
    n++;
  }
  assert.equal(n, 20);
});

// ── a stored program keeps its length (D157) ────────────────────────────────────────────────────────────────────────
test('a stored seconds-only program pinned at 7 weeks boots at 7 with every trained day as its ia_hist_ snapshot; a fresh generate sizes 8', () => {
  // ST1. The stored record is the unit entry generated today with the pin and the 7-week grid the app stored before
  // D157 (cfg._raceDateCappedWeeks 7); weeks 1, 2 and week 3's Monday and Tuesday are trained.
  const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const WD = { primaryPath: 'goal', cardioTypes: ['swim'], experience: 'advanced', ageBracket: '18-35', eventTargeted: false, liftingFocus: 'support_prevention',
    equipment: 'crossfit', restDays: ['sun', 'wed'], unit: 'lbs', seed: 76308, name: 'S', bench: 135, squat: 155, deadlift: 185, cardioGoals: { swim: clone(S.UNIT) } };
  const G = S.wizardApp(loadApp()); pinClock(G, new Date(2026, 8, 7, 9, 0, 0));
  G.localStorage._map.clear(); G.eval('activeProg=null');
  G.window.__W = WD; G.eval('WD=JSON.parse(JSON.stringify(__W))');
  G.eval('doGenerate()'); G.flushTimers(Infinity);
  assert.equal(G.eval('activeProg').totalWeeks, 8, 'a fresh generate sizes 8');
  const store = new Map(G.localStorage._map), rec = JSON.parse(store.get('ia_programs')!)[0];
  rec.cfg._raceDateCappedWeeks = 7;
  const p7 = G.buildProgram(clone(rec.cfg)); rec.weeks = p7.weeks; rec.totalWeeks = p7.totalWeeks;
  assert.equal(rec.totalWeeks, 7);
  store.set('ia_programs', JSON.stringify([rec]));
  const hist: Record<string, Day> = {}, comp: Record<string, string> = {};
  for (const w of [1, 2, 3]) for (const d of WEEK) {
    if (w === 3 && !['mon', 'tue'].includes(d)) continue;
    const day = rec.weeks[w] && rec.weeks[w][d]; if (!day || day.rest) continue;
    hist['w' + w + '_' + d] = clone(day); comp['w' + w + '_' + d] = 'done';
  }
  store.set('ia_hist_' + rec.id, JSON.stringify(hist)); store.set('ia_comp_' + rec.id, JSON.stringify(comp));
  const B = S.wizardApp(loadApp()); pinClock(B, new Date(2026, 8, 24, 9, 0, 0));
  B.localStorage._map.clear(); for (const [k, v] of store) B.localStorage._map.set(k, v);
  B.eval('activeProg=null; activeProgId=null; init()'); B.flushTimers(50);
  const p = B.eval('activeProg');
  assert.equal(p.totalWeeks, 7);
  assert.equal(JSON.parse(B.localStorage.getItem('ia_programs')!)[0].totalWeeks, 7);
  assert.equal(B.eval('currentWeek'), 3, 'the clock took');
  const keys = Object.keys(hist);
  assert.ok(keys.length > 0);
  for (const k of keys) { const [w, d] = k.slice(1).split('_'); assert.equal(JSON.stringify(p.weeks[w] && p.weeks[w][d]), JSON.stringify(hist[k]), k); }
});
