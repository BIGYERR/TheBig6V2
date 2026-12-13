// native-run-recorder: the tests of tests/unit/native-run-recorder.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';

process.env['TZ'] = 'America/New_York';
const require = createRequire(import.meta.url);
const NATIVE = join(REPO, 'frontends', 'native');
const TODAY = join(REPO, 'frontends', 'app');
const read = (...p: string[]): string => readFileSync(join(NATIVE, ...p), 'utf8');
const today = (...p: string[]): string => readFileSync(join(TODAY, ...p), 'utf8');
/** A Swift file's code: each line trimmed, the blank ones and the comments out. */
const code = (text: string): string[] => text.split('\n').map((l) => l.trim()).filter((l) => l !== '' && !l.startsWith('//'));

describe('native run recorder: the model is today\'s file', () => {
  test('run-recorder-model.ts in frontends/native is frontends/app\'s but for the one line that names core', () => {
    const mine = read('src', 'run-recorder', 'run-recorder-model.ts');
    const theirs = today('src', 'app', 'screens', 'run-recorder', 'run-recorder-model.ts');
    assert.ok(theirs.length > 5000);
    const from = "} from '../../../../../../core/src/gps/index.ts';";
    assert.equal(theirs.split(from).length, 2, 'today\'s names core once');
    assert.equal(mine, theirs.replace(from, "} from '@ia/core';"), 'the copy differs from today\'s: copy it again (cp) and change that one line, never edit the copy');
  });
});

describe('native run recorder: the Swift is today\'s, its Cordova plumbing replaced', () => {
  const theirs = code(today('plugins-src', 'ia-gps', 'src', 'ios', 'IAGps.swift'));
  const mine = code(read('modules', 'ia-gps', 'ios', 'IAGps.swift'));
  /** Cordova's own: its types, its command and its callback, and the braces and bare returns a count cannot tell apart. */
  const plumbing = /CDV|Cordova|command|@objc|listener|setKeepCallbackAs|^#(if|endif)|^return$|^\}$/;

  test('every line of today\'s recorder that is not Cordova\'s stands in the module, in today\'s order', () => {
    const kept = theirs.filter((l) => !plumbing.test(l));
    // 299 lines of code in today's file; 118 name Cordova's plumbing or are a brace or a bare return.
    assert.equal(theirs.length, 299);
    assert.equal(kept.length, 181);
    let at = -1;
    for (const line of kept) {
      const next = mine.indexOf(line, at + 1);
      assert.ok(next > at, 'the module lacks, or holds out of order: ' + line);
      at = next;
    }
  });

  test('what the module adds is the plumbing that replaces Cordova\'s, line for line', () => {
    const had = new Map<string, number>();
    for (const l of theirs) had.set(l, (had.get(l) || 0) + 1);
    const added = mine.filter((l) => {
      if (l === '}' || l === 'return') return false;
      const n = had.get(l) || 0;
      if (n > 0) { had.set(l, n - 1); return false; }
      return true;
    });
    assert.deepStrictEqual(added, [
      'final class IAGps: NSObject, CLLocationManagerDelegate {',
      'private let emit: ([String: Any]) -> Void',
      'init(emit: @escaping ([String: Any]) -> Void) {',
      'self.emit = emit',
      'super.init()',
      'func listen() {',
      'func warm() {',
      'func cool() {',
      'func start() {',
      'func pause() {',
      'func resume() {',
      'func finish() -> [String: Any] {',
      'return fail("no run is recording")',
      'return ["ok": true, "id": id]',
      'func status() -> [String: Any] {',
      'return state',
      'func list() -> [[String: Any]] {',
      'return runs',
      'func read(_ id: String) -> [String: Any] {',
      'guard let url = runFile(id), let text = try? String(contentsOf: url, encoding: .utf8) else {',
      'return fail("no such run")',
      'return ["ok": true, "text": text]',
      'func remove(_ id: String) -> [String: Any] {',
      'guard let url = runFile(id), url.deletingPathExtension().lastPathComponent != runId else {',
      'return fail("that run cannot be deleted")',
      'return ["ok": true]',
      'return fail(error.localizedDescription)',
      'private func runFile(_ id: String) -> URL? {',
      'guard id.hasPrefix("run-"),',
      'emit(event)',
      'private func fail(_ message: String) -> [String: Any] {',
      '["ok": false, "why": message]',
    ]);
  });

  test('the module names today\'s eleven calls, each on the main queue, and the one event', () => {
    const mod = read('modules', 'ia-gps', 'ios', 'IAGpsModule.swift');
    assert.match(mod, /public class IAGpsModule: Module \{/);
    assert.match(mod, /Name\("IAGps"\)/);
    assert.match(mod, /Events\("onGps"\)/);
    assert.match(mod, /self\?\.sendEvent\("onGps", event\)/);
    const named = [...mod.matchAll(/AsyncFunction\("(\w+)"\) \{ \(([^)]*)\) -> (.+?) in\n\s+self\.gps\.(\w+)\((\w*)\)\n\s+\}\.runOnQueue\(\.main\)/g)]
      .map((m) => [m[1], m[4], m[2] === 'id: String' && m[5] === 'id' ? 'id' : m[2] === '' && m[5] === '' ? '' : '?', m[3]]);
    assert.deepStrictEqual(named, [
      ['listen', 'listen', '', 'Void'], ['warm', 'warm', '', 'Void'], ['cool', 'cool', '', 'Void'], ['start', 'start', '', 'Void'], ['pause', 'pause', '', 'Void'],
      ['resume', 'resume', '', 'Void'], ['finish', 'finish', '', '[String: Any]'], ['status', 'status', '', '[String: Any]'], ['list', 'list', '', '[[String: Any]]'],
      ['read', 'read', 'id', '[String: Any]'], ['remove', 'remove', 'id', '[String: Any]'],
    ]);
    assert.equal(mod.match(/AsyncFunction\(/g)?.length, 11);
    assert.equal(mod.match(/\.runOnQueue\(\.main\)/g)?.length, 11);
    assert.equal(mod.replace(/AsyncFunction\(/g, '').includes('Function('), false, 'no call runs off the main queue');
    // The eleven of today's plugin (www/gps.js), by name.
    const theirsJs = today('plugins-src', 'ia-gps', 'www', 'gps.js');
    assert.deepStrictEqual([...theirsJs.matchAll(/^    (\w+): function/gm)].map((m) => m[1]), named.map((n) => n[0]));
  });

  test('the app asks iOS in today\'s words, with the location background mode and nothing that signing holds', () => {
    const config = (require(join(NATIVE, 'app.config.js')) as () => { ios: { infoPlist: Record<string, unknown>; entitlements?: unknown } })();
    assert.deepStrictEqual(config.ios.infoPlist, {
      NSLocationWhenInUseUsageDescription: 'The Asylum records your route while you run. It stays on this phone.',
      NSMotionUsageDescription: 'The Asylum counts your steps and your climb while you record a run. It stays on this phone.',
      UIBackgroundModes: ['location'],
    });
    assert.equal(config.ios.entitlements, undefined, 'no entitlement of the recorder\'s: the config sets none itself');
    // The app's only entitlements are HealthKit's two, which the watch import's plugin writes (D292;
    // tests/unit/native-watch-import.test.ts). The recorder asks for nothing that signing holds.
    assert.doesNotMatch(read('app.config.js'), /associatedDomains|usesAppleSignIn|NSLocationAlways/);
    // Today's plugin still says the same (a guard: this passes on the release before too).
    const xml = today('plugins-src', 'ia-gps', 'plugin.xml');
    assert.ok(xml.includes('<string>The Asylum records your route while you run. It stays on this phone.</string>'));
    assert.ok(xml.includes('<string>The Asylum counts your steps and your climb while you record a run. It stays on this phone.</string>'));
    assert.ok(xml.includes('parent="UIBackgroundModes">\n      <array>\n        <string>location</string>\n      </array>'));
  });
});

describe('native run recorder: the screen, top to bottom, as today\'s', () => {
  const rec = read('src', 'run-recorder', 'RunRecorder.tsx');
  test('the parts stand in today\'s order', () => {
    const order = ['testID="rec-header"', 'testID="rec-back"', '‹ Back', 'testID="rec-over"', 'testID="rec-title"', 'testID="rec-scroll"', '<Note id="rec-gps"', 'testID="rec-time"',
      'big.map(', 'small.map(', '<Seg id="rec-buttons">', '<Note id="rec-message"', '<Row id="rec-splits" label={W.splits}', '<Row id="rec-past" label={W.past}'];
    const at = order.map((o) => rec.indexOf(o));
    at.forEach((i, n) => assert.ok(i > 0, 'the screen draws ' + order[n]));
    assert.deepStrictEqual([...at].sort((a, b) => a - b), at, 'in today\'s order');
    // The run's workout and Ran without the phone? are drawn by the screen a run card opens (RecordingScreen.tsx,
    // tests/unit/native-recording-screen.test.ts): the Bugs tab's row is the test bench and has no day.
    for (const gone of ['rec-workout', 'rec-nophone', 'onHandLog', 'offersHandLog']) assert.ok(!rec.includes(gone), 'the test bench draws no ' + gone);
    // Today's template, part for part (a guard: this passes on the release before too).
    const theirs = today('src', 'app', 'screens', 'run-recorder', 'run-recorder.ts');
    const theirOrder = ['class="back-btn"', 'class="detail-day-name"', 'class="detail-day-title"', 'class="rec-workout"', '{{ view().gps }}', '{{ view().time }}', '>Miles<', '>Avg pace<', '>This mile<', '>Climb<', '>Cadence<', '>Steps<',
      '@for (b of view().buttons; track b)', 'class="rec-nophone"', '@if (message())', '>Splits<', '>Past runs<'];
    const theirAt = theirOrder.map((o) => theirs.indexOf(o));
    theirAt.forEach((i, n) => assert.ok(i > 0, 'today\'s screen draws ' + theirOrder[n]));
    assert.deepStrictEqual([...theirAt].sort((a, b) => a - b), theirAt);
  });
});

describe('native run recorder: Record run opens it out of the run card (D272 item 6, Amendment 2; D294 ends)', () => {
  const week = read('src', 'this-week', 'ThisWeek.tsx'), app = read('src', 'App.tsx');

  test('Record run is offered only where the build holds the recorder, as today\'s page offers it only with its plugin', () => {
    assert.ok(app.includes('onRecord={GPS ? (rec, from) => recordDoor(phoneStore, GPS!, { prog: rec.prog.id, week: rec.week, key: rec.key }, () => setRecord({ rec, from }), say) : null}'));
    assert.ok(week.includes('const screen = prog ? drawWeek(store, prog, now, { shown: shownNow, picked: picks.current.get(shownNow) ?? null }, !!onRecord) : null;'));
    assert.ok(week.includes('  onRecord: ((rec: RecordFrom, from: DeckFrom | null) => void) | null;'));
    // Today's: the model is handed whether window.iaGps is there (a guard: this passes on the release before too).
    const theirs = today('src', 'app', 'screens', 'week-view', 'week-view.ts');
    assert.ok(theirs.includes('private readonly gps = recorderAvailable(window as { iaGps?: unknown });') && theirs.includes('      gps: this.gps,'));
  });

  test('the run it records carries its day, its words, its workout as the session sheet draws it, and the way to its own hand log', () => {
    assert.ok(week.includes("  const record = (week: number, key: string, head: CardioOnly, from: DeckFrom | null): void => {\n    if (!prog || !onRecord) return;\n"));
    assert.ok(week.includes('    const day = weeks && weeks[week] ? weeks[week]![key] : null;\n'
      + '    onRecord({ week, key, over: head.over, title: head.title, workout: recordWorkout(day), handLog: () => openSheet(week, key, head), prog: prog as unknown as DeckProgram, cardio: (day && day.cardio) || null }, from);'));
    // And, for Save to the day (D272 item 4), the program in hand and the day's own cardio.
    const rules = read('src', 'run-recorder', 'recorder-screen.ts');
    assert.ok(rules.includes('export interface RecordFrom {\n  week: number; key: string; over: string; title: string; workout: CardioCardView | null; handLog: () => void;\n  prog: DeckProgram;\n  cardio: CardioDay | null;\n}'));
    // Today's record() and its openDay (a guard: this passes on the release before too).
    const theirs = today('src', 'app', 'screens', 'week-view', 'week-view.ts');
    assert.ok(theirs.includes('const from: RecordFrom = { week: k.week, key: k.key, over: when, title: k.title, workout: recordWorkout(day) };'));
    assert.ok(theirs.includes('this.recorder.openDay = (r) => this.openCardio(r.week, r.key, { over: r.over, title: r.title });'));
  });
});

describe('native run recorder: the Bugs tab\'s row', () => {
  const bugs = read('src', 'bugs', 'Bugs.tsx'), rec = read('src', 'run-recorder', 'RunRecorder.tsx');
  test('the row is today\'s: its name, its note and Open, after Engine and before the build\'s label', () => {
    assert.ok(rec.includes('    <Row id="recorder-row" label={RECORDER_COPY.row} palette={p}>\n      <Note palette={p}>{RECORDER_COPY.rowNote}</Note>\n      <Seg>\n        <Opt id="recorder-open" label="Open" palette={p} onPress={onOpen} />'));
    const at = ['<EngineCheck palette={p} state={engine} />', '{onRecorder && <RecorderRow palette={p} onOpen={onRecorder} />}', '<Text testID="bug-version"'].map((o) => bugs.indexOf(o));
    assert.ok(at[0]! > 0 && at[0]! < at[1]! && at[1]! < at[2]!);
    // Today's row (a guard: this passes on the release before too).
    const theirs = today('src', 'app', 'screens', 'bug-report', 'bug-report.ts');
    assert.ok(theirs.includes('<button class="look-opt" id="runRecorderOpen" (click)="recorderOpen.set(true)">Open</button>'));
    assert.ok(theirs.indexOf('id="engineCheckMsg"') < theirs.indexOf('@if (recorder) {') && theirs.indexOf('@if (recorder) {') < theirs.indexOf('id="bugVersion"'));
  });
});
