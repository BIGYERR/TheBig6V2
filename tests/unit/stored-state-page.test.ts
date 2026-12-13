// Stored state on the old page: the page's own callers of core's state files (its one use of the browser's storage,
// its names that hand core the store and the program in hand) and the lines of its script that call core.
// These tests stood in unit/stored-state.test.ts, whose other tests import core's state files and run with no page
// (the OPEN split, Post-v1.1.0, MIGRATION.md section 6, decisions 24 and 28). They boot the old page or read its
// script and go with it at the delete step; tests/measure/rn-migration_test-ledger.md names what stands in for them.
import assert from 'node:assert/strict';
import { test } from 'vitest';
import {
  _dayPlanCfg,
} from '@ia/core/engine/state-swaps.ts';
import { _progDayDate } from '@ia/core/engine/state-overlays.ts';
import type { Overlay } from '@ia/core/engine/state-overlays.ts';
import { appScript, fixtures, loadApp, pinClock } from '../support/app.ts';

test('the page names the browser\'s storage once, where its one store is made', () => {
  const code = appScript().replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  assert.deepEqual(code.match(/[^\n]*\blocalStorage\b[^\n]*/g), ['const iaStore=storageStore(()=>localStorage);']);
});

test('the page\'s store is the harness\'s storage: a write through one is read through the other', () => {
  const IA = loadApp();
  IA.eval("iaStore.set('ia_theme','night')");
  assert.equal(IA.localStorage.getItem('ia_theme'), 'night');
  IA.localStorage.setItem('ia_active', 'prog_7');
  assert.equal(IA.eval("iaStore.get('ia_active')"), 'prog_7');
  assert.deepEqual([...IA.eval('iaStore.keys()')], ['ia_theme', 'ia_active']);   // copied: the array is the page's own
  IA.eval("iaStore.remove('ia_theme')");
  assert.equal(IA.localStorage.getItem('ia_theme'), null);
});

test('the page logs a lift through core: one entryDay in the script, and logExerciseWeight writes what recordLift records', () => {
  const code = appScript();
  assert.equal(code.split('function entryDay(').length - 1, 1, 'moved, not copied');
  assert.equal(code.split('function recordLift(').length - 1, 1);
  const IA = loadApp();
  IA.eval("activeProgId='p9';currentWeek=4;currentDayKey='tue';logExerciseWeight('Barbell bench press',135,'3×5',0,[5,5,5],[],'');");
  const stored = JSON.parse(IA.localStorage.getItem('ia_exw_p9')!);
  assert.deepEqual(Object.keys(stored), ['barbell_bench_press']);
  const { ts, ...rest } = stored.barbell_bench_press.entries[0];
  assert.deepEqual(rest, { weight: 135, setsReps: '3×5', setsDone: [5, 5, 5], setsW: [], week: 4, day: 'tue' }, 'the week and the day are the page\'s own when none is passed');
  assert.equal(typeof ts, 'number');
});

test('the page reaches the day\'s log, completion and parts through core: each rule is in the script once', () => {
  const code = appScript();
  for (const name of ['restNorm', 'readDayLogs', 'recordSetDraft', 'runPartLogged', 'setDayStatus', 'settleDayParts', 'skipDayPart']) {
    assert.equal(code.split('function ' + name + '(').length - 1, 1, name + ' is in the page once');
  }
  assert.equal(code.split('CARDIO_PARK_FIELDS=').length - 1, 1, 'moved, not copied');
  for (const key of ["'ia_logs_'+", "'ia_comp_'+", "'ia_parts_'+"]) {
    // One reader and one writer in core; the freeze still reads ia_logs_ and ia_comp_ itself (the freeze slice's).
    assert.equal(code.split(key).length - 1, key === "'ia_parts_'+" ? 2 : 3, key + ' is built by its reader, its writer and, until its slice, the freeze');
  }
});

// These guard behaviour the move must not change: they pass on the release before it too.
test('the page\'s own names still answer as they did: the keys, the lens, a draft written and dropped, a status read', () => {
  const IA = loadApp();
  assert.deepEqual([IA.eval("logKey(3,'mon')"), IA.eval("completedKey(3,'mon')")], ['w3_mon', 'w3_mon']);
  IA.localStorage.setItem('ia_logs_p9', '{"w4_sun":{"rest_cardio":true,"rest_type":"bike","rest_mins":"40","week":4}}');
  IA.localStorage.setItem('ia_comp_p9', '{"w4_mon":{"title":"A","ts":1},"w4_wed":{"ts":3,"status":"skipped"}}');
  IA.eval("activeProgId='p9';currentWeek=4;currentDayKey='tue';");
  assert.equal(IA.eval('JSON.stringify(getLogs())'), '{"w4_sun":{"restLog":{"bike":{"mins":40}},"week":4}}');
  assert.equal(IA.eval("JSON.stringify(getLogsFor('p9'))"), '{"w4_sun":{"restLog":{"bike":{"mins":40}},"week":4}}');
  assert.deepEqual([IA.eval("statusOf(4,'mon')"), IA.eval("statusOf(4,'wed')"), IA.eval("statusOf(4,'thu')")], ['complete', 'skipped', null]);
  IA.eval("writeSetDraft('back_squat',['5'],['225'],'lb')");
  const stored = JSON.parse(IA.localStorage.getItem('ia_logs_p9')!);
  const { ts, ...rest } = stored.w4_tue;
  assert.deepEqual(rest, { week: 4, sets: { back_squat: { r: ['5'], w: ['225'], L: 'lb' } } }, 'the week and the day are the page\'s own');
  assert.equal(typeof ts, 'number');
  assert.deepEqual(stored.w4_sun, { restLog: { bike: { mins: 40 } }, week: 4 }, 'the old rest entry converts when a writer saves the map it read');
  assert.equal(IA.eval("JSON.stringify(readSetDraft('back_squat'))"), '{"r":["5"],"w":["225"],"L":"lb"}');
  IA.eval("clearSetDraft('back_squat')");
  assert.deepEqual(Object.keys(JSON.parse(IA.localStorage.getItem('ia_logs_p9')!).w4_tue), ['week', 'ts']);
  IA.eval("activeProgId='';writeSetDraft('back_squat',['5'],['225'],'lb')");
  assert.equal(IA.localStorage.getItem('ia_logs_'), null, 'with no active program a draft is not written');
});

test('the page reaches the day history through core: each rule is in the script once', () => {
  const code = appScript();
  for (const name of ['readDayHistory', 'writeDayHistory', 'recordDaySnapshot', 'refreshDaySnapshot']) {
    assert.equal(code.split('function ' + name + '(').length - 1, 1, name + ' is in the page once');
  }
  // One reader and one writer in core; the freeze still reads ia_hist_ itself, twice (the freeze slice's).
  assert.equal(code.split("'ia_hist_'+").length - 1, 4, 'the key is built by its reader, its writer and, until its slice, the freeze');
});

// These guard behaviour the move must not change: they pass on the release before it too.
test('the page\'s own names still answer as they did: a first touch, a second, an edit, the two reads, and the taps that write nothing', () => {
  const IA = loadApp();
  const stored = () => IA.localStorage.getItem('ia_hist_p9');
  IA.eval("activeProgId='p9';activeProg={id:'p9',weeks:{2:{tue:{title:'A',sections:[]},wed:{title:'W',sections:[]}}}};");
  IA.eval("snapshotDay(2,'tue')");
  assert.equal(stored(), '{"w2_tue":{"title":"A","sections":[]}}');
  IA.eval("activeProg.weeks[2].tue.title='B';snapshotDay(2,'tue')");
  assert.equal(stored(), '{"w2_tue":{"title":"A","sections":[]}}', 'first touch wins');
  IA.eval("resnapshotDayEdit(2,'wed')");
  assert.equal(stored(), '{"w2_tue":{"title":"A","sections":[]}}', 'an edit to a day never touched snapshots nothing');
  IA.eval("resnapshotDayEdit(2,'tue')");
  assert.equal(stored(), '{"w2_tue":{"title":"B","sections":[]}}', 'the athlete\'s edit is folded into the snapshot');
  assert.equal(IA.eval('JSON.stringify(getDayHist())'), '{"w2_tue":{"title":"B","sections":[]}}');
  assert.equal(IA.eval("JSON.stringify(getDayHistFor('p9'))"), '{"w2_tue":{"title":"B","sections":[]}}');
  assert.equal(IA.eval("JSON.stringify(getDayHistFor('nobody'))"), '{}');
  // Nothing is written for week 0, an empty day, a day the week does not hold, or a week the program does not hold.
  IA.eval("snapshotDay(0,'wed');snapshotDay(2,'');snapshotDay(2,'fri');snapshotDay(9,'wed');resnapshotDayEdit(0,'tue');resnapshotDayEdit(2,'');");
  assert.equal(stored(), '{"w2_tue":{"title":"B","sections":[]}}');
  // A stored null is a fault inside the snapshot: it is logged and the tap goes on, the store as it was.
  IA.localStorage.setItem('ia_hist_p9', 'null');
  const err = console.error; const said: unknown[][] = []; console.error = (...a: unknown[]) => { said.push(a); };
  try { IA.eval("snapshotDay(2,'wed');resnapshotDayEdit(2,'wed');"); } finally { console.error = err; }
  assert.equal(stored(), 'null');
  assert.deepEqual(said.map((a) => a[0]), ['day snapshot failed', 'day edit re-snapshot failed']);
  IA.eval("activeProg=null;snapshotDay(2,'wed');resnapshotDayEdit(2,'wed');");
  assert.equal(stored(), 'null', 'with no active program nothing is read or written');
});

test('the page reaches the swaps, the counts, the edits and the program list through core: each rule is in the script once', () => {
  const code = appScript();
  for (const name of ['readSwaps', 'addSwapRecord', 'dropSwapRecord', 'countSwap', 'markSwapNudged', 'readDayEdits', 'addSkipEdit',
    'dropSkipEdit', 'addAddEdit', 'dropAddEdit', 'pruneDayEditsBefore', 'readPrograms', 'readActiveProgramId', 'readWildcardDone']) {
    assert.equal(code.split('function ' + name + '(').length - 1, 1, name + ' is in the page once');
  }
  // One reader and one writer in core. The purge names each key's prefix in its list, without the +.
  for (const key of ["'ia_swaps_'+", "'ia_swapct_'+", "'ia_edits_'+", "'ia_wild_'+"]) {
    assert.equal(code.split(key).length - 1, 2, key + ' is built by its reader and its writer');
  }
  // The moved helpers and the writer the fourth slice left with no caller are gone, not kept as callers of nothing.
  for (const name of ['editStoreKey', 'saveDayEdits', '_editEntry', 'swapStoreKey', 'saveSwaps', 'swapCountKey', 'getSwapCounts', 'saveSwapCounts', 'saveDayHist']) {
    assert.equal(code.split(name + '(').length - 1, 0, name + ' is gone');
  }
});

// These guard behaviour the move must not change: they pass on the release before it too.
test('the page\'s own names still answer as they did: a swap, its undo, the count and the nudge, a skip and an add put back, the prune, the program list, the active id, the Wildcard', () => {
  const IA = loadApp();
  pinClock(IA, 1_800_000_000_000);
  const get = (k: string) => IA.localStorage.getItem(k);
  assert.equal(IA.eval("JSON.stringify(recordSwap('p9',2,'mon','A','B',[{s:0,i:1,d:'4×5'}]))"), '{"w2_mon":[{"from":"A","to":"B","ts":1800000000000,"rx":[{"s":0,"i":1,"d":"4×5"}]}]}');
  assert.equal(get('ia_swaps_p9'), '{"w2_mon":[{"from":"A","to":"B","ts":1800000000000,"rx":[{"s":0,"i":1,"d":"4×5"}]}]}');
  assert.equal(IA.eval("JSON.stringify(getSwaps('p9'))"), get('ia_swaps_p9'));
  IA.eval("clearSwap('p9',2,'mon','A')");
  assert.equal(get('ia_swaps_p9'), '{}');
  assert.deepEqual([IA.eval("bumpSwapCount('p9','A','B')"), IA.eval("bumpSwapCount('p9','A','B')")], [null, null]);
  assert.equal(IA.eval("JSON.stringify(bumpSwapCount('p9','A','B'))"), '{"to":"B","n":3,"offered":false}');
  IA.eval("markSwapOffered('p9','A')");
  assert.equal(get('ia_swapct_p9'), '{"A":{"to":"B","n":3,"offered":true}}');
  IA.eval("recordSkip('p9',2,'mon','Curl');recordAdd('p9',2,'mon','Hip thrust','3×10');recordSkip('p9',4,'tue','Row');");
  assert.equal(get('ia_edits_p9'), '{"w2_mon":{"add":[{"name":"Hip thrust","detail":"3×10","ts":1800000000000}],"skip":["Curl"]},"w4_tue":{"add":[],"skip":["Row"]}}');
  assert.equal(IA.eval("JSON.stringify(getDayEdits('p9'))"), get('ia_edits_p9'));
  IA.eval("clearSkip('p9',2,'mon','Curl');clearAdd('p9',2,'mon','Hip thrust');");
  assert.equal(get('ia_edits_p9'), '{"w4_tue":{"add":[],"skip":["Row"]}}');
  // The launch calls core's prune itself since v0.262.2, and the page's one line caller went with its only caller.
  IA.eval("pruneDayEditsBefore(iaStore,'p9',5)");
  assert.equal(get('ia_edits_p9'), '{}');
  IA.eval("savePrograms([{id:'p9',name:'X'}]);setActiveProgId('p9');activeProgId='p9';saveWildcardDone([{title:'Ruck',ts:1,week:null,dayKey:null}]);");
  assert.deepEqual([get('ia_programs'), get('ia_active'), get('ia_wild_p9')], ['[{"id":"p9","name":"X"}]', 'p9', '[{"title":"Ruck","ts":1,"week":null,"dayKey":null}]']);
  assert.deepEqual([IA.eval('JSON.stringify(getPrograms())'), IA.eval('getActiveProgId()'), IA.eval('JSON.stringify(getWildcardDone())')],
    ['[{"id":"p9","name":"X"}]', 'p9', '[{"title":"Ruck","ts":1,"week":null,"dayKey":null}]']);
});

// ── What Progress reads and computes from the stored state (core/src/engine/state-progress.ts, v0.261.7), the run card's
// regime (state-day-log.ts) and the nudge's preference (state-programs.ts). Every value is typed from the ruling and
// PACE_CHART's rows. ──
const DAY = 86_400_000;
const runDay = (subtype: string, dose?: Record<string, unknown>, type = 'run') => ({ cardio: { type, subtype, ...(dose ? { dose } : {}) } });

test('the page reaches what Progress reads, the run card\'s regime and the nudge\'s write through core: each rule is in the script once', () => {
  const code = appScript();
  for (const name of ['seedFromStoredPrograms', 'liftLogFeedsOthers', 'recoveryPaceEntry', 'recoveryPaceByWeek', 'longestRunByWeek', 'runPacesByClass',
    'easyPaceByWeek', 'plannedAndLoggedMiles', 'programWeekAt', 'progressCutWeek', 'runClassOf', 'paceSeconds', 'mileFromRecoveryPace',
    'halfFromMilePace', 'cardioEntryLogged', 'recordSwapPreference']) {
    assert.equal(code.split('function ' + name + '(').length - 1, 1, name + ' is in the page once');
  }
  for (const rule of ['SEED_WINDOW_DAYS*86400000', "if(/\\(LI\\)|long interval/i.test(s)) return 'Tempo';", 'p.cfg.exSwapPrefs[from]=to;', 'return !!e&&(CARDIO_PARK_FIELDS[sport]||[]).some(']) {
    assert.equal(code.split(rule).length - 1, 1, rule + ' is in the page once');
  }
  // The two the move left with no caller are gone, not kept as callers of nothing.
  for (const name of ['_recoveryPaceEntry', '_progWeekNow']) assert.equal(code.split(name + '(').length - 1, 0, name + ' is gone');
});

// These guard behaviour the move must not change: they pass on the release before it too.
test('the page\'s own names still answer as they did: the seed, the warning, the five readers, the week held back, the class, the pace and the table, the run card', () => {
  const IA = loadApp();
  const now = pinClock(IA, new Date(2026, 8, 23, 12));
  const set = (k: string, v: unknown) => IA.localStorage.setItem(k, JSON.stringify(v));
  set('ia_programs', [{ id: 'p1', name: 'Block', totalWeeks: 14, startDate: '2026-08-31' }, { id: 'p2', totalWeeks: 8 }]);
  set('ia_logs_p1', { w1_tue: { run_pace: '10:10/mi', run_dist: '3', rpe: '3', ts: now - 8 * DAY }, w1_fri: { run_pace: '10:30/mi', run_dist: '3.5', rpe: '4', ts: now - 5 * DAY },
    w2_tue: { run_pace: '10:50/mi', run_dist: '4', rpe: '3', ts: now - DAY } });
  set('ia_hist_p1', { w1_tue: runDay('Recovery Run', { k: 'time', tgt: 800 }), w1_fri: runDay('Recovery Run', { k: 'dist', mi: 3, tgt: 800 }), w2_tue: runDay('Recovery Run', { k: 'time', tgt: 770 }) });
  set('ia_exw_p1', { back_squat: { name: 'Back squat', entries: [] } });
  const J = (code: string) => JSON.parse(IA.eval('JSON.stringify(' + code + ')'));
  assert.deepEqual(J('seedFromPriorPrograms(' + now + ')'), { progId: 'p1', progName: 'Block', latest: now - DAY, n: 3, avgRecSec: 630, mileSec: 480, maxDist: 4 });
  assert.deepEqual(J('seedFromPriorPrograms()'), J('seedFromPriorPrograms(' + now + ')'), 'no instant reads the clock');
  assert.deepEqual([IA.eval("_purgeWarnsCrossProg('p1')"), IA.eval("_purgeWarnsCrossProg('p2')")], [true, false]);
  const L = "getLogsFor('p1')", H = "getDayHistFor('p1')";
  assert.deepEqual(J(`recoveryPaceWeekly(${L},${H},14)`), { weekly: { 1: 620, 2: 650 }, tgt: 790, nWeeks: 2 });
  assert.deepEqual(J(`ladderWeekly(${L},14,2,false)`), { 1: 3.5 });
  assert.deepEqual(J(`runsByClass(${L},${H},14)`).Recovery, [{ w: 1, sec: 610 }, { w: 1, sec: 630 }, { w: 2, sec: 650 }]);
  assert.deepEqual(J(`easyEffortWeekly(${L},${H},14)`), { weekly: { 1: 620, 2: 650 }, nRuns: 3, nWeeks: 2 });
  assert.deepEqual(J(`plannedVsLogged(${L},${H},14,0,false)`), { 1: { presc: 3, act: 3.5 } });
  assert.equal(IA.eval('_cutWeek(getPrograms()[0])'), 4);
  assert.deepEqual([IA.eval("_runClass('Easy Run — Long')"), IA.eval("_paceStrToSec('10:26/mi')"), IA.eval('_mileFromRecoverySec(630)'), IA.eval('_halfFromMileSec(315)')],
    ['Long', 626, 480, 4890]);
  assert.deepEqual([IA.eval("cardioEntryLive({run_dist:'0.00'},'run')"), IA.eval("cardioEntryLive({bike_mins:'40'},'run')")], [true, false]);
});

test('the page reaches the backup\'s snapshot, reader and loader through core: each rule is in the script once', () => {
  const code = appScript();
  for (const name of ['backupKeys', 'takeBackup', 'backupProgramCount', 'readBackupText', 'loadBackupInto']) {
    assert.equal(code.split('function ' + name + '(').length - 1, 1, name + ' is in the page once');
  }
  for (const rule of ["const BACKUP_KIND='asylum-backup';", "if(typeof f.format==='number'&&f.format>BACKUP_FORMAT) return {ok:false,why:'newer'};", "keys.forEach(k=>store.remove(k));"]) {
    assert.equal(code.split(rule).length - 1, 1, rule + ' is in the page once');
  }
  // The two the move left with no caller are gone, not kept as callers of nothing.
  for (const name of ['_backupKeys', '_programCount']) assert.equal(code.split(name + '(').length - 1, 0, name + ' is gone');
});

// This guards behaviour the move must not change: it passes on the release before it too.
test('the page\'s own names still answer as they did: the snapshot, the reader, the loader', () => {
  const IA = loadApp();
  pinClock(IA, '2026-11-11T10:00:00Z');
  IA.localStorage.clear();
  IA.localStorage.setItem('ia_programs', '[{"id":"a"}]');
  IA.localStorage.setItem('keep', 'x');
  IA.localStorage.setItem('ia_active', 'a');
  const text = IA.eval('JSON.stringify(backupSnapshot())');
  assert.equal(text, '{"kind":"asylum-backup","format":1,"version":"' + IA.eval('String(IA_VERSION)') + '","made":"2026-11-11T10:00:00.000Z","data":{"ia_active":"a","ia_programs":"[{\\"id\\":\\"a\\"}]"}}');
  IA.ctx['__text'] = text;
  assert.equal(IA.eval('JSON.stringify(readBackup(__text))'), '{"ok":true,"data":{"ia_active":"a","ia_programs":"[{\\"id\\":\\"a\\"}]"},"programs":1,"made":"2026-11-11T10:00:00.000Z"}');
  assert.equal(IA.eval('readBackup("{}").why'), 'bad');
  assert.equal(IA.eval('loadBackupData({ia_active:"b",ia_programs:"[]"})'), true);
  assert.deepEqual([IA.localStorage.getItem('ia_active'), IA.localStorage.getItem('ia_programs'), IA.localStorage.getItem('keep')], ['b', '[]', 'x']);
});
const OV_HALF = fixtures.HALF_MANNY;
const TRIP_PATCH = { equipment: 'home_basic' } as const;
const TRIP_KEY = '["substitute",{"equipment":"home_basic"}]';
const trip = (o: Partial<Overlay> = {}): Overlay => ({ id: 'trip', type: 'substitute', from: '2026-09-01', to: '2026-09-04', patch: TRIP_PATCH, created: 2, ...o });

test('the page reaches the overlay splice through core: each rule is in the script once, and the launch hands it the two date readers and its report', () => {
  const code = appScript();
  assert.equal(code.split('function spliceOverlays(').length - 1, 1, 'spliceOverlays is in the page once');
  for (const rule of [
    "if(!ov || (ov.type!=='substitute' && ov.type!=='injury') || !ov.patch) return;",
    'const range = weekRange(prog, ov, totalWeeks);',
    'const dt = dayDate(prog, w, d); if(!dt) return;',
    'if(dt < _from || (_to && dt > _to)) return;',
    'rebuilt.weeks[w][d] = Object.assign({}, vd, {_ovKey: ck});',
    'spliceOverlays(prog, rebuilt, overlayWeekRange, _progDayDate, failed.overlay);',
  ]) assert.equal(code.split(rule).length - 1, 1, rule + ' is in the page once');
  assert.equal(code.split('function applyOverlays(').length - 1, 0, 'the page\'s applyOverlays went with its only caller (v0.262.2)');
  assert.equal(code.split('_travel:true').length - 1, 1, 'the travel mark is set in one place');
});

test('the page reaches the launch through core: each moved function is in the script once, its own refreshProgram only hands it on, and the two callers left with nothing to call are gone', () => {
  const code = appScript();
  for (const name of ['refreshStoredProgram', 'progTestPin', 'applyRestDayMoves', 'applySessionSwaps', '_dayPlanCfg', 'applyDayEdits', 'ssSkipToken', 'weekOfDate', 'overlayWeekRange',
    '_progDayDate', 'dayOverlayInfo', 'paceShiftMap', 'refreshProgram']) {
    assert.equal(code.split('function ' + name + '(').length - 1, 1, name + ' is in the page once');
  }
  for (const rule of [
    'return refreshStoredProgram(iaStore, prog, Date.now(), {',
    'spliceOverlays(prog, rebuilt, overlayWeekRange, _progDayDate, failed.overlay);',
    'const _cut = Math.max(_dateCut, _maxTouched + 1);',
    'if(_snap){ _merged[d] = _snap; _histRestored.add(k); return; }',
    "if(typeof _swapCut==='number') pruneDayEditsBefore(store,prog.id,_swapCut);",
    "try{ showToast('A plan change failed to apply. Flag it in Bugs.'); }catch(_e){}",
  ]) assert.equal(code.split(rule).length - 1, 1, rule + ' is in the page once');
  // The launch reads the store it is handed: the page's own store is named in its thin caller, not in the rules.
  const a = code.indexOf('function refreshStoredProgram('), b = code.indexOf('\n}\n', a);
  assert.deepEqual([code.slice(a, b).includes('iaStore'), code.slice(a, b).includes('console.'), code.slice(a, b).includes('new Date()')], [false, false, false]);
  for (const name of ['applyOverlays', 'pruneDayEdits']) assert.equal(code.split(name + '(').length - 1, 0, name + ' is gone');
});

// This guards behaviour the move must not change: it passes on the release before it too.
test('the page\'s own refreshProgram still answers as it did: the trip\'s days, and a failed overlay told to the athlete', () => {
  const IA = loadApp();
  pinClock(IA, '2026-08-31T07:00:00');
  IA.ctx['__cfg'] = JSON.parse(JSON.stringify(OV_HALF));
  IA.ctx['__said'] = [];
  IA.eval('showToast=function(m){__said.push(String(m));};');
  const stamps = (overlays: unknown[]): (string | null)[] => {
    IA.ctx['__ovs'] = JSON.parse(JSON.stringify(overlays));
    return JSON.parse(IA.eval("(function(){var p=buildProgram(__cfg);p.id='p1';p.startDate='2026-08-31';p.overlays=__ovs;var r=refreshProgram(p);return JSON.stringify(['mon','tue','wed','thu','fri','sat','sun'].map(function(d){return r.weeks[1][d]._ovKey||null;}));})()"));
  };
  assert.deepEqual(stamps([trip()]), [null, TRIP_KEY, null, TRIP_KEY, TRIP_KEY, null, null]);
  assert.deepEqual([...IA.ctx['__said']], []);
  assert.deepEqual(stamps([trip(), { id: 'bad', type: 'injury', from: '2026-09-01', to: '2026-09-04', patch: { restDays: 7 }, created: 1 }]), [null, TRIP_KEY, null, TRIP_KEY, TRIP_KEY, null, null]);
  assert.deepEqual([...IA.ctx['__said']], ['A plan change failed to apply. Flag it in Bugs.']);
});
