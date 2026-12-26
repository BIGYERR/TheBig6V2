// The Maestro flows' own code (MIGRATION.md section 3.3, decision 23): the seed every seeded flow starts from
// (maestro/seed.ts), the line each flow names its start on (maestro/flow-start.mjs) and which failures the runner tries
// again (maestro/driver-fault.mjs). The flows themselves run on the
// simulator, in CI's Expo job (maestro/run.mjs); this file holds what they lean on, in a few milliseconds.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { appPid, jsThread, threadsLine } from '../maestro/app-threads.mjs';
import { driverFault } from '../maestro/driver-fault.mjs';
import { reasonOf, twice, warningOf } from '../maestro/second-try.mjs';
import { startOf } from '../maestro/flow-start.mjs';
import { shardOf } from '../maestro/shard.mjs';
import { SEED_DRAFT, madeAt, seedStore } from '../maestro/seed.ts';
import { sqliteTestStore } from '../support/sqlite-kv.ts';

const FLOWS = join(import.meta.dirname, '..', 'maestro', 'flows');
const pad = (n: number): string => String(n).padStart(2, '0');
const local = (d: Date): string => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());

describe('the seed', () => {
  test('the program is made on the Monday on or before a week back, five minutes after midnight', () => {
    // Typed from the calendar: 2026-12-13 is a Sunday, 2026-12-14 a Monday, 2026-12-19 a Saturday.
    assert.equal(local(madeAt(new Date('2026-12-13T20:00:00'))), '2026-11-30T00:05');
    assert.equal(local(madeAt(new Date('2026-12-14T08:00:00'))), '2026-12-07T00:05');
    assert.equal(local(madeAt(new Date('2026-12-14T00:01:00'))), '2026-12-07T00:05');
    assert.equal(local(madeAt(new Date('2026-12-19T23:59:00'))), '2026-12-07T00:05');
    assert.equal(local(madeAt(new Date('2027-01-04T12:00:00'))), '2026-12-28T00:05');
  });

  test('on any day, the strip\'s Sunday is inside the program and not after today', () => {
    // This Week's strip runs Sunday to Saturday and holds today; life-happens moves a session onto its Sunday, which
    // the rest sheet allows only on a day already reached.
    for (let i = 0; i < 70; i++) {
      const now = new Date(2026, 11, 1 + i, 7, 30);
      const made = madeAt(now);
      const sunday = new Date(now);
      sunday.setDate(now.getDate() - now.getDay());
      sunday.setHours(0, 0, 0, 0);
      assert.equal(made.getDay(), 1, local(now) + ': made on a Monday');
      assert.ok(made.getTime() < sunday.getTime(), local(now) + ': the strip\'s Sunday falls after the program begins');
      assert.ok(sunday.getTime() <= now.getTime(), local(now) + ': the strip\'s Sunday is not ahead');
      const days = (now.getTime() - made.getTime()) / 86400000;
      assert.ok(days >= 6 && days < 14, local(now) + ': ' + days + ' days in');
    }
  });

  test('the store holds the one program the wizard\'s writer made, and nothing else', () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), 'ia-maestro-seed-')));
    try {
      const path = join(dir, 'SQLite', 'iron-asylum-state');
      mkdirSync(join(dir, 'SQLite'));
      const first = sqliteTestStore(path);
      first.set('ia_stale', 'left from a run before');
      const made = new Date('2026-12-07T00:05:00');
      const r = seedStore(path, made);
      const store = sqliteTestStore(path);
      assert.deepEqual(store.keys().sort(), ['ia_active', 'ia_programs']);
      assert.equal(r.keys, 2);
      assert.equal(store.get('ia_active'), r.id);
      const programs = JSON.parse(store.get('ia_programs')!) as { id: string; name: string; startDate: string; totalWeeks: number }[];
      assert.equal(programs.length, 1);
      assert.equal(programs[0]!.id, r.id);
      assert.equal(programs[0]!.name, 'THE HALF MANNY');
      assert.equal(programs[0]!.startDate, '2026-12-07');
      assert.equal(programs[0]!.totalWeeks, r.weeks);
      assert.equal(SEED_DRAFT.eventTargeted, false, 'no race date pins the seed');
      assert.deepEqual(SEED_DRAFT.restDays, ['sun', 'wed']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('the flows', () => {
  test('a flow names its start on its first line', () => {
    assert.equal(startOf('# start: empty\n# First program\nappId: x'), 'empty');
    assert.equal(startOf('# start: seeded\nappId: x'), 'seeded');
    assert.throws(() => startOf('appId: x\n# start: seeded'), /first line/);
    assert.throws(() => startOf('# start: cleared\n'), /first line/);
    assert.throws(() => startOf(''), /first line/);
  });

  test('the four journeys of section 3.3 are there, each naming its start', () => {
    const files = readdirSync(FLOWS).filter((f) => f.endsWith('.yaml')).sort();
    assert.deepEqual(files, ['first-program.yaml', 'life-happens.yaml', 'lift-day.yaml', 'run-day.yaml']);
    const starts = Object.fromEntries(files.map((f) => [f, startOf(readFileSync(join(FLOWS, f), 'utf8'))]));
    assert.deepEqual(starts, { 'first-program.yaml': 'empty', 'life-happens.yaml': 'seeded', 'lift-day.yaml': 'seeded', 'run-day.yaml': 'seeded' });
  });
});

describe('the flows on two Macs', () => {
  const FOUR = ['first-program', 'life-happens', 'lift-day', 'run-day'];

  test('CI\'s two halves, typed by hand: the wizard with the lift day, the injury with the run day', () => {
    assert.deepEqual(shardOf(FOUR, '1/2'), ['first-program', 'lift-day']);
    assert.deepEqual(shardOf(FOUR, '2/2'), ['life-happens', 'run-day']);
    assert.deepEqual(shardOf(['run-day', 'lift-day', 'first-program', 'life-happens'], '1/2'), ['first-program', 'lift-day'], 'whatever order they are listed in');
  });

  test('however many Macs, every flow on disk runs on exactly one of them', () => {
    const files = readdirSync(FLOWS).filter((f) => f.endsWith('.yaml')).map((f) => f.slice(0, -5));
    for (const n of [1, 2, 3, 4]) {
      const dealt = Array.from({ length: n }, (_, i) => shardOf(files, (i + 1) + '/' + n)).flat();
      assert.deepEqual([...dealt].sort(), [...files].sort(), n + ' Macs');
    }
    assert.deepEqual(shardOf([...FOUR, 'a-fifth'], '1/2'), ['a-fifth', 'life-happens', 'run-day'], 'a flow added later lands on one Mac with no list to edit');
    assert.deepEqual(shardOf([...FOUR, 'a-fifth'], '2/2'), ['first-program', 'lift-day']);
  });

  test('a shard that does not exist, or that would run nothing, is refused', () => {
    for (const spec of ['0/2', '3/2', '1', 'one/two', '1/0', '-1/2', '1/2/3', '']) assert.throws(() => shardOf(FOUR, spec), /shard/, spec);
    assert.throws(() => shardOf(FOUR, '5/5'), /holds no flow/);
  });

  test('the runner deals the flows out with it, and waits for the warm run before it starts the driver itself', () => {
    const run = readFileSync(join(import.meta.dirname, '..', 'maestro', 'run.mjs'), 'utf8');
    assert.ok(run.includes("const names = args.length ? args : shard ? shardOf(all, shard) : all;"));
    assert.ok(run.includes('if (!(awaitWarm && awaitWarmRun())) warmDriver();'));
    assert.ok(run.includes("return w.driver === true && w.device === device;"), 'a warm run on another device, or one whose driver did not start, counts as none');
  });
});

describe('a flow run again', () => {
  // The failure lines are as Maestro 2.13.0 wrote them: a step that found nothing on a break run on this Mac, and the
  // driver's two errors on CI's fresh Mac (pipeline run 49206424893), cut to the lines that name them.
  const result = (failure: string): string => '<testsuites><testsuite tests="1" failures="1"><testcase id="f" status="ERROR"><failure>' + failure + '</failure></testcase></testsuite></testsuites>';

  test('a step that failed is not the driver: the driver is not started again for it', () => {
    assert.equal(driverFault(result('Assertion is false: "Card 1, Logged", id: deck-dot-0 is visible')), false);
    assert.equal(driverFault(result('Element not found: Text matching regex: Logged ✓')), false);
  });

  // The second try (Mario, Post-v1.4.1). The failure line is run 50433117955's, where the simulator froze for 24.4 s
  // with "Name your program" drawn.
  const FROZEN = 'Assertion is false: "Name your program" is visible';
  const tries = (answers: boolean[]): { run: (n: number) => { ok: boolean; reason: string }; ran: number[] } => {
    const ran: number[] = [];
    return { ran, run: (n) => { ran.push(n); const ok = answers[n - 1] as boolean; return { ok, reason: ok ? '' : FROZEN }; } };
  };

  test('a flow that passes runs once, with nothing said', () => {
    const t = tries([true]);
    let between = 0;
    assert.deepEqual(twice(t.run, () => { between++; }), { ok: true, tries: 1, first: null });
    assert.deepEqual(t.ran, [1]);
    assert.equal(between, 0);
  });

  test('a flow that fails once and passes its second try is green, and its first failure is kept to be said', () => {
    const t = tries([false, true]);
    const seen: string[] = [];
    assert.deepEqual(twice(t.run, (first) => { seen.push(first.reason); }), { ok: true, tries: 2, first: FROZEN });
    assert.deepEqual(t.ran, [1, 2]);
    assert.deepEqual(seen, [FROZEN], 'the step between the tries runs once, after the first and before the second');
  });

  test('a flow that fails both tries is red, and there is no third', () => {
    const t = tries([false, false, true]);
    assert.deepEqual(twice(t.run), { ok: false, tries: 2, first: FROZEN });
    assert.deepEqual(t.ran, [1, 2]);
  });

  test("why a try failed is read from Maestro's result, on one line", () => {
    assert.equal(reasonOf(result(FROZEN)), FROZEN);
    assert.equal(reasonOf(result('Assertion is false: &quot;Su · We&quot; is visible\n  at step 31')), 'Assertion is false: "Su · We" is visible at step 31');
    assert.equal(reasonOf(null), 'Maestro wrote no result');
    assert.equal(reasonOf('<testsuites><testsuite tests="1" failures="0"/></testsuites>'), 'the result names no failure');
  });

  test('a second try is said aloud: one warning line GitHub puts on the run', () => {
    assert.equal(warningOf('first-program', FROZEN),
      '::warning title=A Maestro flow needed its second try::first-program failed its first try and passed its second. First try: ' + FROZEN);
    assert.equal(warningOf('a', '100%\nnext').includes('\n'), false, 'a workflow command ends at its line');
    assert.ok(warningOf('a', '100%\nnext').endsWith('First try: 100%25%0Anext'));
  });

  test('the runner gives every failed flow that one try, keeps the first result and prints the warning', () => {
    const run = readFileSync(join(import.meta.dirname, '..', 'maestro', 'run.mjs'), 'utf8');
    assert.equal(run.split('= runFlow(file, tag, start);').length - 1, 1, 'the flow is run from one place, inside the two tries');
    assert.ok(run.includes('const r = twice('));
    assert.ok(run.includes("renameSync(join(out, tag + '.xml'), join(out, tag + '.first-try.xml'))"));
    assert.ok(run.includes('if (driver) warmDriver();'), 'the driver is started again only when the failure was its own');
    assert.ok(run.includes('else if (r.tries === 2) secondTries.push(warningOf(tag, r.first));'));
    assert.ok(run.includes('for (const w of secondTries) {\n  console.log(w);'));
  });

  test('a flow whose driver did not start, or went away under it, has the driver started again before its second try', () => {
    assert.equal(driverFault(null), true);
    assert.equal(driverFault(result('maestro.DeviceUnreachableException: Device became unreachable during deviceInfo')), true);
    assert.equal(driverFault(result('xcuitest.installer.LocalXCTestInstaller$IOSDriverTimeoutException: iOS driver not ready in time')), true);
    assert.equal(driverFault(result('Caused by: maestro.utils.network.XCUITestServerError$Unreachable: Transport unreachable while processing deviceInfo')), true);
  });
});

describe('a failed flow\'s app, read while it is stuck', () => {
  // Typed from two `sample` reports of the app on the simulator: a thread is a header line and its frames, each
  // deeper frame two columns further in, a second branch back at the column it parted from.
  const report = (js: string[]): string => [
    'Call graph:',
    '    1751 Thread_1   DispatchQueue_1: com.apple.main-thread  (serial)',
    '    + 1751 start  (in dyld) + 6992  [0x1030f3e00]',
    '    +   1751 mach_msg2_trap  (in libsystem_kernel.dylib) + 8  [0x103474b70]',
    '    1751 Thread_2: com.facebook.react.runtime.JavaScript',
    ...js,
    '    1751 Thread_3: hades',
    '    + 1751 thread_start  (in libsystem_pthread.dylib) + 8  [0x1034e1a34]',
  ].join('\n');

  test('a JavaScript thread that waits for work in every sample is idle', () => {
    assert.deepEqual(jsThread(report([
      '    + 1751 +[RCTJSThreadManager runRunLoop]  (in React) + 252  [0x105cd5674]',
      '    +   1751 __CFRunLoopRun  (in CoreFoundation) + 1128  [0x180421978]',
      '    +     1751 __CFRunLoopServiceMachPort  (in CoreFoundation) + 156  [0x1804227c0]',
      '    +       1751 mach_msg2_trap  (in libsystem_kernel.dylib) + 8  [0x103474b70]',
    ])), { state: 'idle', at: null });
  });

  test('a thread held on a lock is named by its innermost frame', () => {
    assert.deepEqual(jsThread(report([
      '    + 1751 __CFRunLoopRun  (in CoreFoundation) + 840  [0x180421978]',
      '    +   1751 facebook::react::ShadowTree::commit(x) const  (in React) + 88  [0x105cd5674]',
      '    +     1751 __psynch_mutexwait  (in libsystem_kernel.dylib) + 8  [0x103474b70]',
    ])), { state: 'in', at: '__psynch_mutexwait (libsystem_kernel.dylib), 1751 of 1751 samples' });
  });

  test('a thread busy part of the time is not idle, and its busiest stack is the one named', () => {
    assert.deepEqual(jsThread(report([
      '    + 1751 __CFRunLoopRun  (in CoreFoundation) + 840  [0x180421978]',
      '    +   1200 hermes::vm::Interpreter::run()  (in hermes) + 88  [0x105cd5674]',
      '    +   551 __CFRunLoopServiceMachPort  (in CoreFoundation) + 156  [0x1804227c0]',
      '    +     551 mach_msg2_trap  (in libsystem_kernel.dylib) + 8  [0x103474b70]',
    ])), { state: 'in', at: 'hermes::vm::Interpreter::run() (hermes), 1200 of 1751 samples' });
  });

  test('a report without the thread says so, and is never read as idle', () => {
    assert.deepEqual(jsThread(''), { state: 'missing', at: null });
    assert.deepEqual(jsThread(report([]).replace('com.facebook.react.runtime.JavaScript', 'other')), { state: 'missing', at: null });
  });

  test('the app read is the one on the flow\'s own simulator', () => {
    const at = (udid: string, bin: string): string => '/Users/x/Library/Developer/CoreSimulator/Devices/' + udid + '/data/Containers/Bundle/Application/A-1/TheAsylum.app/' + bin;
    const ps = ['  11 ' + at('AAAA-1', 'TheAsylum'), '  12 ' + at('BBBB-2', 'PlugIns/RestTimerWidget.appex/RestTimerWidget'), '  13 grep ' + at('BBBB-2', 'TheAsylum'), ' 14 ' + at('BBBB-2', 'TheAsylum')].join('\n');
    assert.equal(appPid(ps, 'AAAA-1'), 11);
    assert.equal(appPid(ps, 'BBBB-2'), 14);
    assert.equal(appPid(ps, 'CCCC-3'), null);
  });

  test('one line says what the thread was doing at each read', () => {
    assert.equal(threadsLine('first-program, first try', [{ state: 'idle', at: null }, { state: 'idle', at: null }]),
      'maestro: first-program, first try: the JavaScript thread was idle, then idle');
    assert.equal(threadsLine('f, second try', [{ state: 'in', at: 'x (React), 3 of 3 samples' }, { state: 'missing', at: null }]),
      'maestro: f, second try: the JavaScript thread was in x (React), 3 of 3 samples, then not in the report');
    assert.equal(threadsLine('f, first try', []), 'maestro: f, first try: the app was not running, its threads were not read');
  });

  test('the runner reads them on a failed try alone, before the app is started afresh', () => {
    const src = readFileSync(join(import.meta.dirname, '..', 'maestro', 'run.mjs'), 'utf8');
    assert.match(src, /const ok = runFlow\(file, tag, start\);\n[^\n]*\n\s+if \(!ok\) readThreads\(\{ device, out, tag, which: n === 1 \? 'first' : 'second' \}\);/);
    assert.equal(src.split('readThreads(').length - 1, 1);
  });
});
