// The Expo app in frontends/native (MIGRATION.md phase 2): what keeps it beside today's app instead of over it, its
// version in step with core's, its pinned SDK, and its engine check being core's own code, run as it is.
// Expected values are typed from MIGRATION.md (phase 2: Expo SDK 58, React Native 0.88, the bundle id
// com.bigyerr.ironasylum.next) and docs/decisions/engine-check.md (D286), never read from the app.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, test } from 'vitest';
import { VERSION, semver } from '@ia/core';
import { REPO } from '../support/core-engine.ts';
import { SWIFT_WORD, swiftLine } from '../../frontends/native/src/spike-line.ts';

const require = createRequire(import.meta.url);
const NATIVE = join(REPO, 'frontends', 'native');

interface ExpoConfig { name: string; version: string; icon?: string; ios: { bundleIdentifier: string; buildNumber: string }; plugins?: string[] }
const config = (require(join(NATIVE, 'app.config.js')) as () => ExpoConfig)();
const pkg = JSON.parse(readFileSync(join(NATIVE, 'package.json'), 'utf8')) as {
  dependencies: Record<string, string>; devDependencies: Record<string, string>;
};

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sources(join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [join(dir, e.name)] : []);
}

// The cutover (D347 P-REALID, docs/decisions/testflight.md): the Expo app is The Asylum. Typed by hand from the ruling.
describe('native shell: the Expo app is The Asylum, and installs over the Cordova app as an update', () => {
  test('the Expo app\'s bundle id is com.bigyerr.ironasylum, and its name The Asylum', () => {
    assert.equal(config.ios.bundleIdentifier, 'com.bigyerr.ironasylum');
    assert.equal(config.name, 'The Asylum');
  });

  test('its widget\'s id is the app\'s with .RestTimerWidget, today\'s widget\'s', () => {
    const target = readFileSync(join(NATIVE, 'targets', 'RestTimerWidget', 'expo-target.config.js'), 'utf8');
    assert.ok(target.includes("bundleIdentifier: '.RestTimerWidget',"));
    assert.ok(target.includes("name: 'RestTimerWidget',"));
  });

  test('the simulator build installs that id and refuses any other', () => {
    const ios = readFileSync(join(NATIVE, 'scripts', 'ios.mjs'), 'utf8');
    assert.ok(ios.includes("const SIM_ID = 'com.bigyerr.ironasylum';"));
    assert.ok(ios.includes("if (id !== SIM_ID) fail('refusing to install a bundle id that is not the Expo app\\'s');"));
  });

  test('no code of the app or its scripts names the beta\'s id, and none reads or clears the web view\'s storage (decision 11)', () => {
    const files = [...sources(join(NATIVE, 'src')), join(NATIVE, 'app.config.js'), join(NATIVE, 'package.json'),
      join(NATIVE, 'scripts', 'ios.mjs'), join(NATIVE, 'scripts', 'testflight.mjs'), join(NATIVE, 'targets', 'RestTimerWidget', 'expo-target.config.js')];
    assert.ok(files.length > 100, String(files.length));
    for (const f of files) {
      const text = readFileSync(f, 'utf8');
      assert.doesNotMatch(text, /ironasylum\.next|iron-asylum-next|IOS_PROFILE_NEXT/, f);
      const code = text.split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).join('\n');
      assert.doesNotMatch(code, /WebKit|WebsiteData|localStorage/, f);
    }
  });
});

describe('native shell: version and pins', () => {
  // Outside the TestFlight lane, which hands in its own count (D288; tests/unit/native-testflight.test.ts).
  test('its version and build number are core\'s release version', () => {
    assert.equal(semver.cmp(config.version, VERSION), 0);
    assert.equal(semver.cmp(config.ios.buildNumber, VERSION), 0);
  });

  test('Expo SDK 58, React Native 0.88 and React 19.3, pinned exactly', () => {
    assert.equal(pkg.dependencies['expo'], '58.0.25');
    assert.equal(pkg.dependencies['react-native'], '0.88.1');
    assert.equal(pkg.dependencies['react'], '19.3.0');
  });

  test('core is the repo\'s own, linked, never a copy', () => {
    assert.equal(pkg.dependencies['@ia/core'], 'file:../../core');
  });

  // The versions Expo SDK 58.0.25 names for them (its bundledNativeModules.json, read 2026-11-13), pinned exactly.
  test('the store and the file packages are SDK 58\'s own, pinned exactly', () => {
    assert.equal(pkg.dependencies['expo-sqlite'], '58.0.17');
    assert.equal(pkg.dependencies['expo-document-picker'], '58.0.5');
    assert.equal(pkg.dependencies['expo-file-system'], '58.0.13');
  });
});

// The native spike (MIGRATION.md phase 2 and 4.1): a widget target and a Swift module of the app's own, both added to
// the project expo prebuild generates, so ios/ is still never committed. Expected values are typed from the plan
// (the widget keeps today's name, RestTimerWidget, under the Expo app's bundle id) and from the Swift file's one word.
describe('native shell: the native spike, a widget target and a Swift module with ios/ still generated', () => {
  const read = (...path: string[]): string => readFileSync(join(NATIVE, ...path), 'utf8');
  const files = sources(join(NATIVE, 'src'));
  const all = files.map((f) => readFileSync(f, 'utf8')).join('\n');

  // @bacons/apple-targets 5.0.0 (2026-07-17, the newest; its peer is expo >=52), read from the registry 2026-11-13.
  // The watch import (D292) added the config's second plugin, HealthKit's; tests/unit/native-watch-import.test.ts
  // holds its package's pin and what it writes.
  test('the widget plugin is pinned exactly, and the config\'s plugins are it and HealthKit\'s', () => {
    assert.equal(pkg.dependencies['@bacons/apple-targets'], '5.0.0');
    assert.deepEqual((config.plugins || []).map((p: unknown) => (Array.isArray(p) ? p[0] : p)), ['@bacons/apple-targets', '@kingstinct/react-native-healthkit']);
  });

  // The release reads and writes the generated project with it (scripts/ios.mjs release), so it is the app's own
  // dependency, never one that happens to arrive under Expo's: 4.0.0, the version Expo SDK 58's config plugins install.
  test('the project file reader the release signs with is pinned exactly', () => {
    assert.equal(pkg.devDependencies['xcode'], '4.0.0');
  });

  test('the widget target is RestTimerWidget, under the Expo app\'s bundle id, with no entitlement to register', () => {
    const target = require(join(NATIVE, 'targets', 'RestTimerWidget', 'expo-target.config.js')) as Record<string, unknown>;
    assert.deepEqual(target, { type: 'widget', name: 'RestTimerWidget', bundleIdentifier: '.RestTimerWidget', deploymentTarget: '16.4', entitlements: {} });
    assert.match(read('targets', 'RestTimerWidget', 'Info.plist'), /<key>NSExtensionPointIdentifier<\/key>\s*<string>com\.apple\.widgetkit-extension<\/string>/);
  });

  test('the widget extension is empty: one widget, with nothing in it', () => {
    const swift = read('targets', 'RestTimerWidget', 'RestTimerWidget.swift');
    assert.match(swift, /@main\s+struct RestTimerWidgetBundle: WidgetBundle/);
    assert.equal(swift.match(/WidgetConfiguration \{\s*EmptyWidgetConfiguration\(\)\s*\}/g)?.length, 1);
    assert.doesNotMatch(swift, /StaticConfiguration|ActivityConfiguration|AppIntentConfiguration/);
  });

  // A guard: it passes on the release before the spike too. The spike must not change it (MIGRATION.md 4.1: a
  // committed ios/ folder is the fallback this session did not need).
  test('ios/ is generated on every build and never committed', () => {
    assert.match(read('.gitignore'), /^\/ios\/$/m);
  });

  test('the Swift module is the app\'s own local module, IASpike, and answers with one word', () => {
    assert.deepEqual(JSON.parse(read('modules', 'ia-spike', 'expo-module.config.json')), { platforms: ['apple'], apple: { modules: ['IASpikeModule'] } });
    const swift = read('modules', 'ia-spike', 'ios', 'IASpikeModule.swift');
    assert.match(swift, /public class IASpikeModule: Module/);
    assert.match(swift, /Name\("IASpike"\)/);
    assert.match(swift, /Function\("answer"\) \{ \(\) -> String in\s+"swift"\s+\}/);
    assert.match(read('modules', 'ia-spike', 'ios', 'IASpike.podspec'), /s\.dependency 'ExpoModulesCore'/);
  });

  test('the app asks Swift once, when the bundle loads, and a build without the module is no answer, not a crash', () => {
    const spike = read('src', 'native-spike.ts');
    assert.match(spike, /requireOptionalNativeModule<Spike>\('IASpike'\)\?\.answer\(\) \?\? null/);
    assert.match(spike, /catch \{\s*return null;\s*\}/);
    assert.match(spike, /export const SWIFT_ANSWER: string \| null = ask\(\);/);
    assert.equal(all.match(/\.answer\(/g)?.length, 1, 'one call site');
    assert.equal(all.match(/\bask\(\)/g)?.length, 2, 'ask is declared once and called once');
  });

  test('the bug report says whether Swift answered, in a sentence', () => {
    assert.equal(SWIFT_WORD, 'swift');
    assert.equal(swiftLine('swift'), 'Swift answers.');
    assert.equal(swiftLine(null), 'Swift does not answer.');
    assert.equal(swiftLine(''), 'Swift does not answer.');
    assert.equal(swiftLine('Swift'), 'Swift does not answer.');
    // The line stood on the old Bugs screen; on today's screen it rides in the report's context (bugs/Bugs.tsx).
    assert.match(all, /swift: swiftLine\(SWIFT_ANSWER\)/);
    assert.equal(all.match(/swiftLine\(SWIFT_ANSWER\)/g)?.length, 1, 'one place reads the answer');
  });
});

describe('native shell: a backup is loaded by core\'s own code and checked (D287), and saved as one file (D297)', () => {
  const files = sources(join(NATIVE, 'src'));
  const all = files.map((f) => readFileSync(f, 'utf8')).join('\n');

  test('the import reads and loads with core\'s backup code, and checks with core\'s SHA-256', () => {
    assert.match(all, /import \{ backupKeys, loadBackupInto, readBackupText \} from '@ia\/core\/engine\/state-backup\.ts'/);
    assert.match(all, /import \{ sha256Hex \} from '@ia\/core\/engine\/engine-check\.ts'/);
    assert.doesNotMatch(all, /JSON\.parse\([^)]*\)\.data/, 'no reader of its own');
  });

  test('the app stores through expo-sqlite/kv-store alone, in one database of its own', () => {
    const stores = files.filter((f) => /from 'expo-sqlite/.test(readFileSync(f, 'utf8')));
    assert.deepStrictEqual(stores.map((f) => f.slice(NATIVE.length + 1)), [join('src', 'store', 'phone-store.ts')]);
    assert.match(readFileSync(stores[0]!, 'utf8'), /from 'expo-sqlite\/kv-store'/);
    assert.doesNotMatch(all, /localStorage|AsyncStorage|openDatabase/);
  });

  test('the app writes two kinds of file into its own cache, the backup it saves and a run\'s GPX; it shares those and deletes none', () => {
    const rel = (f: string): string => f.slice(NATIVE.length + 1);
    const bugs = join('src', 'bugs', 'Bugs.tsx');
    const usesFile = files.filter((f) => /new File\(/.test(readFileSync(f, 'utf8'))).map(rel);
    // A run's GPX is shared from two screens: the Bugs tab's test bench, and the recording screen a run card opens.
    const recorder = join('src', 'run-recorder', 'RunRecorder.tsx'), recording = join('src', 'run-recorder', 'RecordingScreen.tsx');
    assert.deepStrictEqual(usesFile, [bugs, recording, recorder], 'three files of the app open a file');
    const text = readFileSync(join(NATIVE, bugs), 'utf8');
    assert.deepStrictEqual(text.match(/new File\([^)]*\)/g), ['new File(Paths.cache, r.name)', 'new File(got.assets[0].uri)'], 'the saved backup in the cache, and the picked copy, which is only read');
    assert.equal(all.match(/\.write\(/g)?.length, 3, 'three writes in the app');
    for (const screen of [recorder, recording]) {
      const rec = readFileSync(join(NATIVE, screen), 'utf8');
      assert.deepStrictEqual(rec.match(/new File\([^)]*\)/g), ['new File(Paths.cache, fileName)'], 'the shared run in the cache: ' + screen);
      assert.match(rec, /await file\.write\(text\);\n\s+await SystemShare\.share\(\{ url: file\.uri \}\);/, 'it hands the share sheet that file and nothing else: ' + screen);
    }
    assert.match(text, /await file\.write\(r\.text\);/);
    assert.deepStrictEqual(files.filter((f) => /Share\.share\(/.test(readFileSync(f, 'utf8'))).map(rel), [bugs, recording, recorder]);
    assert.match(text, /await Share\.share\(\{ url: file\.uri \}\);/, 'the share sheet is handed that file and nothing else');
    assert.doesNotMatch(all, /\.(delete|move|copy)\(|writeAsString|expo-sharing|Sharing\./);
    assert.match(all, /copyToCacheDirectory: true/, 'the picker hands over a copy');
  });
});

describe('native shell: the engine check is core\'s, as it is', () => {
  const files = sources(join(NATIVE, 'src'));
  const all = files.map((f) => readFileSync(f, 'utf8')).join('\n');

  test('the screen imports the check and the engine from core', () => {
    assert.match(all, /from '@ia\/core\/engine\/engine-check\.ts'/);
    assert.match(all, /from '@ia\/core\/engine\/budget-engine-d\.ts'/);
  });

  test('no file in the app carries its own SHA-256, digest or HALF_MANNY digest', () => {
    assert.doesNotMatch(all, /0x428a2f98/);                // SHA-256's first round constant
    assert.doesNotMatch(all, /fa7963b859ae2954/);          // HALF_MANNY's pinned digest (D286)
    assert.doesNotMatch(all, /function\s+\w*[Dd]igest/);
  });

  test('the row carries D286\'s words', () => {
    assert.match(all, /label=\{'Engine'\}/);
    assert.match(all, /Builds the tested programs on this phone\. Each one must match\./);
    assert.match(all, /'Run the check'/);
    assert.match(all, /'Checking'/);
  });

  test('it times its slices on performance.now(), never the date', () => {
    const check = readFileSync(join(NATIVE, 'src', 'engine-check-state.ts'), 'utf8');
    assert.match(check, /performance\.now\(\)/);
    assert.doesNotMatch(check, /Date\.now\(\)/);
    // The app reads the date to say what day it is and to stamp what it stores, never to time anything: the instant
    // This Week's launch is handed (core's refreshStoredProgram, as today's page hands it Date.now()), the instant a
    // deck is drawn, which says how old a logged load is (the page's recencyBucket reads the same clock), and the
    // instant of each write the deck makes (the page stamps a draft, a lift and a day's status with Date.now()), and
    // the instant the reminder's answer is stored at (App.tsx: the page's resolveReminder stamps the day's status).
    // The session sheet reads it as the deck does: to draw the day, and to stamp each write. Progress reads it at each
    // draw to know which week is in progress, the one its sums hold back (the page's _cutWeek reads the same clock).
    // The Programs tab reads it at each draw (the race's countdown, the week a program is in) and hands it to each
    // switch and rebuild, as its goal sheet and its mile pencil do (the page's refreshProgram and _goalCurWeek).
    // The rest day sheet stamps a move and a jog with it (the page's applyRestMove and applyRestCardio).
    // Hurt? and Traveling? stamp a change with it, which is also its id (the page's applyInjuryDraft and applyOverlayDraft).
    // The wizard hands it to the build's switch and rebuild (the page's doGenerate and loadActiveProgram).
    // Random Workout reads it as the session sheet does: to draw its cards, and to stamp each write.
    // The Run recorder's clock is the one exception to never timing by it, and is today's: a run's lines carry the
    // wall clock's stamps, which the module wrote, so the clock over them is the wall clock's too (run-recorder.ts,
    // its now signal). The span itself is taken in core (gpsSummary), from the stamps. The recording screen a run
    // card opens reads it the same way, and stamps Save to the day with it, as the hand log stamps its Log. The live
    // bar and the run card's Back to your run read the same clock over the same marks, once a second (LiveBar.tsx).
    // The COROS account (coros-phone.ts, D354) reads it to know when COROS's token ends: COROS sets that end by the wall
    // clock, so it is read against the wall clock. Send to watch (send-context.ts, P-SENDTOWATCH) reads it to know
    // what day it is: a day before today is never sent.
    const dated = files.filter((f) => /Date\.now\(\)/.test(readFileSync(f, 'utf8'))).map((f) => f.slice(NATIVE.length + 1)).sort();
    assert.deepStrictEqual(dated, [join('src', 'App.tsx'), join('src', 'change-sheet', 'ChangeSheet.tsx'), join('src', 'day-detail', 'SessionSheet.tsx'), join('src', 'deck', 'Deck.tsx'), join('src', 'goal-sheet', 'GoalSheet.tsx'), join('src', 'mile-sheet', 'MileSheet.tsx'), join('src', 'program-list', 'Programs.tsx'), join('src', 'progress', 'Progress.tsx'), join('src', 'random-workout', 'RandomWorkout.tsx'), join('src', 'rest-sheet', 'RestSheet.tsx'), join('src', 'run-recorder', 'LiveBar.tsx'), join('src', 'run-recorder', 'RecordingScreen.tsx'), join('src', 'run-recorder', 'RunRecorder.tsx'), join('src', 'this-week', 'ThisWeek.tsx'), join('src', 'watch-import', 'coros-phone.ts'), join('src', 'watch-import', 'send-context.ts'), join('src', 'wizard', 'Wizard.tsx')]);
    assert.doesNotMatch(all, /Date\.now\(\)\s*-|-\s*Date\.now\(\)/, 'no span of time is taken from the date');
  });
});

// The icon (D347): today's icon, the repo root's apple-touch-icon.png, with no band. Expected values typed by hand: Apple asks for 1024 square with no alpha; a PNG says so in
// its header (width and height at bytes 16 and 20, colour type 2, truecolour with no alpha, at byte 25).
describe('native shell: the app\'s icon is today\'s', () => {
  test('the config names assets/icon.png', () => {
    assert.equal(config.icon, './assets/icon.png');
  });

  test('it is a PNG, 1024 square, with no alpha', () => {
    const png = readFileSync(join(NATIVE, 'assets', 'icon.png'));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(png.subarray(12, 16).toString('latin1'), 'IHDR');
    assert.equal(png.readUInt32BE(16), 1024);
    assert.equal(png.readUInt32BE(20), 1024);
    assert.equal(png.readUInt8(25), 2);
  });

  test('it is today\'s icon, byte for byte', () => {
    const sha = (path: string): string => createHash('sha256').update(readFileSync(path)).digest('hex');
    assert.equal(sha(join(NATIVE, 'assets', 'icon.png')), sha(join(REPO, 'apple-touch-icon.png')));
  });
});

// A fast simulator build (Mario, 2026-11-14): `--fast` skips expo prebuild and its pod install only while ios/ is
// current. The rule is typed by hand: prebuild runs on a full build, with no ios/, with no record of the last prebuild,
// and when anything prebuild reads has changed; it is skipped only when all four are otherwise.
interface Stamp {
  STAMP: string;
  NATIVE_INPUTS: string[];
  nativeInputsDigest(appDir: string, build?: string): string;
  APP_KEY_INPUTS: string[];
  nativeAppKey(appDir: string, toolchain: string): string;
  BUILD_SOURCES: string[];
  buildSourcesDigest(appDir: string): string;
  editedUnderBuild(before: string, after: string): string | null;
  prebuildDecision(q: { fast: boolean; hasIos: boolean; stamp: string | null; digest: string }): { run: boolean; why: string };
}
const P = (await import(pathToFileURL(join(NATIVE, 'scripts', 'prebuild-stamp.mjs')).href)) as Stamp;

describe('native shell: a fast simulator build skips prebuild only while ios/ is current', () => {
  test('prebuild runs on a full build, with no ios/, with no record, and after a change; it is skipped otherwise', () => {
    assert.deepEqual(P.prebuildDecision({ fast: false, hasIos: true, stamp: 'a', digest: 'a' }), { run: true, why: 'a full build' });
    assert.deepEqual(P.prebuildDecision({ fast: true, hasIos: false, stamp: 'a', digest: 'a' }), { run: true, why: 'there is no ios/ here yet' });
    assert.deepEqual(P.prebuildDecision({ fast: true, hasIos: true, stamp: null, digest: 'a' }), { run: true, why: 'ios/ carries no record of its prebuild' });
    assert.deepEqual(P.prebuildDecision({ fast: true, hasIos: true, stamp: 'a', digest: 'b' }), { run: true, why: 'a native input changed since ios/ was made' });
    assert.deepEqual(P.prebuildDecision({ fast: true, hasIos: true, stamp: 'a', digest: 'a' }), { run: false, why: 'ios/ is current' });
  });

  test('the record lives inside ios/, so it goes when ios/ goes', () => {
    assert.equal(P.STAMP, join('ios', '.ia-prebuild'));
  });

  test('the digest moves with each thing prebuild reads, and with nothing else', () => {
    const root = mkdtempSync(join(tmpdir(), 'ia-prebuild-'));
    const app = join(root, 'frontends', 'native');
    const put = (path: string, text: string): void => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    };
    try {
      const inputs = [
        join(app, 'app.config.js'), join(app, 'package.json'), join(app, 'package-lock.json'), join(app, 'assets', 'icon.png'),
        join(app, 'targets', 'RestTimerWidget', 'RestTimerWidget.swift'), join(app, 'modules', 'ia-spike', 'ios', 'IASpikeModule.swift'),
        join(root, 'core', 'src', 'version.ts'),
      ];
      for (const path of inputs) put(path, 'one');
      put(join(app, 'src', 'Bugs.tsx'), 'one');
      const start = P.nativeInputsDigest(app);
      assert.match(start, /^[0-9a-f]{64}$/);
      assert.equal(P.nativeInputsDigest(app), start, 'the same files, the same digest');

      // The JavaScript, a package folder inside a module, and the generated folder are not prebuild's to read.
      put(join(app, 'src', 'Bugs.tsx'), 'two');
      put(join(app, 'modules', 'ia-spike', 'node_modules', 'x', 'index.js'), 'one');
      put(join(app, 'ios', 'Podfile'), 'one');
      assert.equal(P.nativeInputsDigest(app), start);

      let last = start;
      for (const path of inputs) {
        put(path, 'two');
        const now = P.nativeInputsDigest(app);
        assert.notEqual(now, last, `${path} changed and the digest did not`);
        last = now;
      }
      put(join(app, 'targets', 'RestTimerWidget', 'Assets.swift'), '');
      assert.notEqual(P.nativeInputsDigest(app), last, 'a file added to the widget target');
      assert.notEqual(P.nativeInputsDigest(app, '102'), P.nativeInputsDigest(app), 'the lane\'s build number');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  // CI keeps the app Xcode built and bundles each commit's JavaScript into it (the pipeline's native flows job;
  // tests/measure/ci-speed_before.md). The key is the rule: everything the compiled app is made from, and the Xcode
  // that compiled it. What `bundle` writes itself (the JavaScript, core's version) is not in it.
  test('the kept app\'s key moves with each thing the app is compiled from and with Xcode, and with nothing bundle writes', () => {
    const root = mkdtempSync(join(tmpdir(), 'ia-appkey-'));
    const app = join(root, 'frontends', 'native');
    const put = (path: string, text: string): void => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    };
    const XCODE = 'Xcode 26.6\nBuild version 17F113\n';
    try {
      const inputs = [
        join(app, 'app.config.js'), join(app, 'package.json'), join(app, 'package-lock.json'), join(app, 'assets', 'icon.png'),
        join(app, 'targets', 'RestTimerWidget', 'RestTimerWidget.swift'), join(app, 'modules', 'ia-gps', 'ios', 'IAGps.swift'),
        join(app, 'scripts', 'ios.mjs'), join(app, 'scripts', 'prebuild-stamp.mjs'),
      ];
      for (const path of inputs) put(path, 'one');
      const written = [join(root, 'core', 'src', 'version.ts'), join(app, 'src', 'Bugs.tsx'), join(app, 'index.ts'), join(root, 'core', 'src', 'engine', 'engine-c.ts')];
      for (const path of written) put(path, 'one');
      const start = P.nativeAppKey(app, XCODE);
      assert.match(start, /^[0-9a-f]{64}$/);
      assert.equal(P.nativeAppKey(app, XCODE), start, 'the same files and Xcode, the same key');
      assert.equal(P.nativeAppKey(app, 'Xcode 26.6\nBuild version 17F113'), start, 'a trailing line break is not another Xcode');

      for (const path of written) put(path, 'two');
      put(join(app, 'ios', 'Podfile'), 'one');
      assert.equal(P.nativeAppKey(app, XCODE), start, 'the version, the JavaScript and the generated folder: bundle writes them, the key ignores them');

      let last = start;
      for (const path of inputs) {
        put(path, 'two');
        const now = P.nativeAppKey(app, XCODE);
        assert.notEqual(now, last, `${path} changed and the key did not`);
        last = now;
      }
      assert.notEqual(P.nativeAppKey(app, 'Xcode 26.7\nBuild version 17G20\n'), last, 'another Xcode');
      assert.throws(() => P.nativeAppKey(app, ''), /toolchain/);
      assert.throws(() => P.nativeAppKey(app, '  \n'), /toolchain/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
    // The key holds every native input but the version, and the two scripts that build the app.
    assert.deepEqual([...P.APP_KEY_INPUTS].sort(),
      [...P.NATIVE_INPUTS.filter((i) => !i.endsWith('version.ts')), join('scripts', 'ios.mjs'), join('scripts', 'prebuild-stamp.mjs')].sort());
  });

  test('bundle writes where Xcode writes, checks what a build checks, and a build proves it only when asked', () => {
    const ios = readFileSync(join(NATIVE, 'scripts', 'ios.mjs'), 'utf8');
    // The bytecode names the file it was compiled from: the same path gives Xcode's own bytes (ci-speed_before.md).
    assert.ok(ios.includes("const PRODUCTS = join(DERIVED, 'Build', 'Products', 'Release-iphonesimulator');"));
    assert.ok(ios.includes("const PLAIN_JS = join(PRODUCTS, 'main.jsbundle');"));
    assert.match(ios, /function bundle\(\) \{\s+const t0 = performance\.now\(\);\s+const appPath = builtApp\(\);\s+exportJs\(PLAIN_JS, appPath\);\s+hermes\(PLAIN_JS, join\(appPath, 'main\.jsbundle'\)\);\s+stampVersion\(appPath\);[^}]+checkApp\(appPath, t0\);\s+\}/);
    assert.match(ios, /const appPath = builtApp\(\);\s+const facts = checkApp\(appPath, t0\);\s+if \(has\('prove-bundle'\)\) proveBundle\(appPath\);/);
    // Xcode's own arguments (react-native-xcode.sh), typed from that script.
    assert.ok(ios.includes("'export:embed', '--platform', 'ios', '--dev', 'false', '--reset-cache', '--entry-file', join(APP, 'index.ts'),"));
    assert.ok(ios.includes("'--minify', 'false']"));
    assert.ok(ios.includes("['-emit-binary', '-max-diagnostic-width=80', '-O', '-out', to, from]"));
    // A kept app with another checkout's version is refused by the check both paths share.
    assert.ok(ios.includes("if (facts.version !== config.version || facts.build !== config.ios.buildNumber) {"));
  });

  test('a simulator build asks before it prebuilds, an archive always starts clean, and CI never asks for fast', () => {
    const ios = readFileSync(join(NATIVE, 'scripts', 'ios.mjs'), 'utf8');
    assert.match(ios, /function build\(\) \{\s+const t0 = performance\.now\(\);\s+const \{ workspace, scheme \} = prebuildUnlessCurrent\(\);/);
    assert.match(ios, /function archive\(signing\) \{[\s\S]*?prebuild\(\{ clean: true, env: \{ IA_NEXT_BUILD: build \} \}\);/);
    assert.match(ios, /if \(has\('fast'\) && !\['build', 'sim'\]\.includes\(cmd\)\) \{\s+console\.error\([^\n]+\);\s+process\.exit\(2\);/);
    const scripts = (JSON.parse(readFileSync(join(NATIVE, 'package.json'), 'utf8')) as { scripts: Record<string, string> }).scripts;
    assert.equal(scripts['sim-ios:fast'], 'node scripts/ios.mjs sim --fast');
    assert.equal(scripts['build-ios'], 'node scripts/ios.mjs build');
    assert.equal(scripts['archive-ios'], 'node scripts/ios.mjs archive');
    assert.equal(scripts['release-ios'], 'node scripts/ios.mjs release');
    assert.doesNotMatch(readFileSync(join(REPO, '.github', 'workflows', 'pipeline.yml'), 'utf8'), /--fast|sim-ios/);
  });
});

describe('native shell: a simulator build refuses an edit made while it ran', () => {
  // Post-v0.262.2: two helpers moved between files during a build, the bundle could hold either side, and the deck
  // was built and looked at once more. The rule asked a session to remember not to edit; the build now reads it.
  test('the digest of the build\'s sources moves with the JavaScript, core and the native inputs, and with nothing else', () => {
    const root = mkdtempSync(join(tmpdir(), 'ia-sources-'));
    const app = join(root, 'frontends', 'native');
    const put = (path: string, text: string): void => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    };
    try {
      const sources = [
        join(app, 'src', 'deck', 'Deck.tsx'), join(app, 'index.ts'), join(app, 'metro.config.js'), join(app, 'tsconfig.json'), join(app, 'app.config.js'),
        join(app, 'package.json'), join(app, 'package-lock.json'), join(app, 'assets', 'icon.png'), join(app, 'targets', 'RestTimerWidget', 'W.swift'),
        join(app, 'modules', 'ia-gps', 'ios', 'IAGps.swift'), join(root, 'core', 'src', 'engine', 'engine-c.ts'), join(root, 'core', 'src', 'version.ts'),
        join(root, 'tests', 'semver.js'),
      ];
      for (const path of sources) put(path, 'one');
      const others = [join(app, 'README.md'), join(app, 'ios', 'Podfile'), join(app, 'node_modules', 'expo', 'index.js'), join(app, 'scripts', 'ios.mjs'),
        join(root, 'tests', 'unit', 'x.test.ts'), join(root, 'core', 'README.md')];
      for (const path of others) put(path, 'one');
      const start = P.buildSourcesDigest(app);
      assert.match(start, /^[0-9a-f]{64}$/);
      assert.equal(P.buildSourcesDigest(app), start, 'read twice with nothing edited, the same digest');
      for (const path of sources) {
        put(path, 'two');
        assert.notEqual(P.buildSourcesDigest(app), start, path + ' is edited: the digest moves');
        put(path, 'one');
        assert.equal(P.buildSourcesDigest(app), start, path + ' is put back: the digest is back');
      }
      for (const path of others) {
        put(path, 'two');
        assert.equal(P.buildSourcesDigest(app), start, path + ' is not a source of the build');
      }
      put(join(app, 'src', 'deck', 'New.tsx'), 'a file added under the build');
      assert.notEqual(P.buildSourcesDigest(app), start, 'a file added is an edit too');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('the same digest twice says nothing; a moved one refuses the install and says to build again', () => {
    assert.equal(P.editedUnderBuild('a', 'a'), null);
    assert.equal(P.editedUnderBuild('a', 'b'),
      'a file under frontends/native or core changed while the build ran: the bundle may hold either side of the edit, so what the simulator would show is not known to be the code. Nothing was installed. Build again (npm run sim-ios:fast)');
  });

  test('sim reads the sources before the build and again before it installs', () => {
    const ios = readFileSync(join(NATIVE, 'scripts', 'ios.mjs'), 'utf8');
    const sim = ios.slice(ios.indexOf('function sim() {'));
    const before = sim.indexOf('const before = buildSourcesDigest(APP);');
    const build = sim.indexOf('const { appPath, id } = build();');
    const after = sim.indexOf('const edited = editedUnderBuild(before, buildSourcesDigest(APP));');
    const install = sim.indexOf("run('xcrun', ['simctl', 'install', 'booted', appPath]);");
    assert.ok(before > 0 && before < build && build < after && after < install, 'read, build, read again, refuse, and only then install');
    assert.ok(sim.includes('if (edited) fail(edited);'));
  });
});
