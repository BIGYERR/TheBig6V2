#!/usr/bin/env node
// The Expo app's iOS builds. From the cutover (D347, docs/decisions/testflight.md) its bundle id is The Asylum's,
// com.bigyerr.ironasylum. The release signing it archives with is ./signing.mjs (moved here at the delete step, v1.3.0).
//
//   node scripts/ios.mjs build     expo prebuild (ios/, generated, never committed; CocoaPods), then an unsigned Release
//                                  build for the simulator with the JavaScript bundled in as Hermes bytecode: CI's
//                                  `native (Expo)` job. The built app must hold its widget extension and its Swift module.
//                                  `--prove-bundle` (CI passes it) then proves `bundle` on the app Xcode has just made:
//                                  the JavaScript bundled by hand is Xcode's own to the byte, and so is the config it
//                                  writes. A build that fails this is red, so CI never keeps an app `bundle` cannot redo.
//                                  `node scripts/ios.mjs prove-bundle` runs the proof alone, on the app already built.
//   node scripts/ios.mjs bundle    CI's warm path: the app a build made earlier (CI's cache, kept under `cache-key`)
//                                  given this checkout's JavaScript, as Hermes bytecode, and this checkout's version.
//                                  No prebuild, no CocoaPods, no Xcode: nothing the compiled app is made from has
//                                  changed, or the key would have. The same checks as `build` follow.
//   node scripts/ios.mjs cache-key the key CI keeps a built app under: everything the compiled app is made from
//                                  (scripts/prebuild-stamp.mjs, APP_KEY_INPUTS) and this Mac's Xcode. Not core's
//                                  version, which `bundle` writes, and not the JavaScript, which it bundles.
//   node scripts/ios.mjs sim       build, then install on the booted simulator and launch it. The simulator only.
//                                  This build alone is signed to run locally (ad hoc, no certificate and no profile),
//                                  so the simulator finds the app's entitlements: Health refuses an app that carries
//                                  no HealthKit entitlement, and an unsigned build carries none (D292).
//                                  `--fast` on build or sim skips prebuild and its pod install while ios/ is current:
//                                  no native input changed since the prebuild that made it (scripts/prebuild-stamp.mjs).
//                                  Otherwise it runs prebuild and says why. CI never passes it.
//   node scripts/ios.mjs archive   the release path without a signature: a clean prebuild with the lane's build number,
//                                  an unsigned Release archive for any iOS device, and the archive checked. A local
//                                  proof that the device build compiles; it uploads nothing.
//   node scripts/ios.mjs release   the beta's TestFlight release (D288, docs/decisions/testflight.md; the pipeline's
//                                  `next TestFlight (upload)` job): the same archive signed with the Apple Distribution
//                                  identity in the keychain and the App Store profiles in IOS_PROFILES (the app's and
//                                  the widget's), then uploaded with the API key in ASC_KEY_PATH, ASC_KEY_ID and
//                                  ASC_ISSUER_ID. `-- --no-upload` keeps an .ipa instead.
//
// The signing is scripts/signing.mjs (today's lane's own code until the delete step, moved here whole): plain
// signing, one profile per signed target, no EAS. The Xcode logs go to <repo>/temp/native-expo/ (CI uploads temp/).
// The products stay under ios/build, inside this checkout, so two worktrees never share them.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exportOptions, profileProblems, readProfile, signForRelease } from './signing.mjs';
import { STAMP, buildSourcesDigest, editedUnderBuild, nativeAppKey, nativeInputsDigest, prebuildDecision } from './prebuild-stamp.mjs';
import { NOTICE_TITLE, archiveProblems, buildLabel, currentBuild, healthkitProblem, nextRelease } from './testflight.mjs';

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = resolve(APP, '..', '..');
const LOG_DIR = join(REPO, 'temp', 'native-expo');
const DERIVED = join(APP, 'ios', 'build');
// Where a Release simulator build leaves its products, and where Xcode's bundling phase writes the plain JavaScript
// before Hermes compiles it. `bundle` writes there too: the bytecode names the file it was compiled from, so the same
// place gives the same bytes.
const PRODUCTS = join(DERIVED, 'Build', 'Products', 'Release-iphonesimulator');
const PLAIN_JS = join(PRODUCTS, 'main.jsbundle');
const HERMESC = join(APP, 'node_modules', 'hermes-compiler', 'hermesc', 'osx-bin', 'hermesc');
const WIDGET = 'RestTimerWidget';
const ENV = { ...process.env, LANG: 'en_US.UTF-8' };
const cmd = process.argv[2];
const has = (name) => process.argv.includes(`--${name}`);
// The simulator build a developer runs is signed to run locally (ad hoc: no certificate, no profile), so the simulator
// finds the app's entitlements; CI's `build` stays unsigned.
const LOCAL = cmd === 'sim';
if (!['build', 'sim', 'archive', 'release', 'bundle', 'prove-bundle', 'cache-key'].includes(cmd)) {
  console.error('usage: node scripts/ios.mjs build [--fast] [--prove-bundle] | sim [--fast] | bundle | prove-bundle | cache-key | archive | release [--no-upload]');
  process.exit(2);
}
if (has('fast') && !['build', 'sim'].includes(cmd)) {
  console.error('ios.mjs: --fast is for build and sim; an archive always starts from a clean prebuild');
  process.exit(2);
}

function fail(msg) {
  console.error(`ios.mjs: ${msg}`);
  process.exit(1);
}

function run(file, args, opts = {}) {
  const r = spawnSync(file, args, { cwd: APP, stdio: 'inherit', env: ENV, ...opts });
  if (r.status !== 0) fail(`${file} ${args.join(' ')} exited ${r.status}`);
}

const capture = (file, args) => execFileSync(file, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const plist = (file, key) => capture('/usr/libexec/PlistBuddy', ['-c', `Print :${key}`, file]).trim();

/** The generated workspace and its scheme, read from ios/. */
function generated() {
  const workspace = readdirSync(join(APP, 'ios')).find((f) => f.endsWith('.xcworkspace'));
  if (!workspace) fail('no .xcworkspace in ios/');
  return { workspace, scheme: workspace.replace(/\.xcworkspace$/, '') };
}

/**
 * expo prebuild; returns the generated workspace and its scheme. `clean` throws ios/ away first. The digest of what
 * it read is kept in ios/ afterwards, with the build number it was handed, so a later fast build knows ios/ is current.
 */
function prebuild({ clean = false, env = {} } = {}) {
  run('npx', ['expo', 'prebuild', '--platform', 'ios', ...(clean ? ['--clean'] : [])], { env: { ...ENV, ...env } });
  const made = generated();
  writeFileSync(join(APP, STAMP), nativeInputsDigest(APP, env.IA_NEXT_BUILD ?? ''));
  return made;
}

/** A simulator build's prebuild: always, unless `--fast` finds ios/ current. */
function prebuildUnlessCurrent() {
  const stampPath = join(APP, STAMP);
  const decision = prebuildDecision({
    fast: has('fast'),
    hasIos: existsSync(join(APP, 'ios')),
    stamp: existsSync(stampPath) ? readFileSync(stampPath, 'utf8') : null,
    digest: nativeInputsDigest(APP),
  });
  if (has('fast')) console.log(`ios.mjs: --fast: ${decision.run ? 'running prebuild' : 'prebuild and pod install skipped'}, ${decision.why}`);
  return decision.run ? prebuild() : generated();
}

/** One xcodebuild run, its output in temp/native-expo/<label>.log; on failure the log's last lines, then exit. */
function xcodebuild(label, args, what) {
  mkdirSync(LOG_DIR, { recursive: true });
  const logPath = join(LOG_DIR, `${label}.log`);
  const log = openSync(logPath, 'w');
  console.log(`ios.mjs: xcodebuild ${what}; log ${logPath}`);
  const xb = spawnSync('xcodebuild', args, { cwd: APP, stdio: ['ignore', log, log], env: ENV });
  if (xb.status !== 0) {
    console.error(`ios.mjs: xcodebuild exited ${xb.status}; the last lines of ${logPath}:`);
    spawnSync('tail', ['-40', logPath], { stdio: 'inherit' });
    process.exit(xb.status || 1);
  }
}

/** A built bundle's own id, version and build number, read from its Info.plist. */
function bundleFacts(path) {
  const info = join(path, 'Info.plist');
  return { id: plist(info, 'CFBundleIdentifier'), version: plist(info, 'CFBundleShortVersionString'), build: plist(info, 'CFBundleVersion') };
}

// ---------------------------------------------------------------------------------------------------- build, sim

function build() {
  const t0 = performance.now();
  const { workspace, scheme } = prebuildUnlessCurrent();
  xcodebuild('xcodebuild', [
    '-workspace', join('ios', workspace), '-scheme', scheme, '-configuration', 'Release',
    '-sdk', 'iphonesimulator', '-destination', 'generic/platform=iOS Simulator', '-derivedDataPath', DERIVED,
    ...(LOCAL ? ['CODE_SIGN_IDENTITY=-', 'CODE_SIGNING_REQUIRED=NO'] : ['CODE_SIGNING_ALLOWED=NO']), 'build',
  ], `${scheme}, Release, iphonesimulator, ${LOCAL ? 'signed to run locally' : 'unsigned'}`);

  const appPath = builtApp();
  const facts = checkApp(appPath, t0);
  if (has('prove-bundle')) proveBundle(appPath);
  return { appPath, id: facts.id };
}

/** The app a Release simulator build left in ios/build, or a failure naming what to run. */
function builtApp() {
  const app = existsSync(PRODUCTS) ? readdirSync(PRODUCTS).find((f) => f.endsWith('.app')) : null;
  if (!app) fail('no .app in ' + PRODUCTS + ': run `node scripts/ios.mjs build` first (in CI, the cache step restores it)');
  return join(PRODUCTS, app);
}

/** The Expo config as this checkout gives it: the version is core's, the build number the version (app.config.js). */
function expoConfig() {
  return createRequire(join(APP, 'package.json'))('./app.config.js')();
}

/**
 * What every simulator app must hold, built by Xcode or bundled into a kept app: this checkout's version, its
 * JavaScript, the widget extension and the two Swift modules. Returns the app's own facts.
 */
function checkApp(appPath, t0) {
  const facts = bundleFacts(appPath);
  console.log(`ios.mjs: built ${appPath}`);
  console.log(`ios.mjs: bundle id ${facts.id}, version ${facts.version} (${facts.build}), ${Math.round((performance.now() - t0) / 1000)} s`);
  const config = expoConfig();
  if (facts.version !== config.version || facts.build !== config.ios.buildNumber) {
    fail(`the app carries ${facts.version} (${facts.build}), not this checkout's ${config.version} (${config.ios.buildNumber})`);
  }
  const hbc = existsSync(join(appPath, 'main.jsbundle'));
  console.log(`ios.mjs: main.jsbundle ${hbc ? 'present' : 'MISSING'}`);
  if (!hbc) process.exit(1);

  // The native spike: the widget extension sits inside the app with its own bundle id, and the app's binary holds
  // the Swift module's symbols.
  const appex = join(appPath, 'PlugIns', `${WIDGET}.appex`);
  if (!existsSync(appex)) fail(`no ${WIDGET}.appex in ${join(appPath, 'PlugIns')}: the widget target was not built into the app`);
  const widget = bundleFacts(appex);
  console.log(`ios.mjs: widget ${widget.id}, version ${widget.version} (${widget.build})`);
  if (widget.id !== `${facts.id}.${WIDGET}`) fail(`the widget's bundle id is ${widget.id}, not ${facts.id}.${WIDGET}`);
  if (widget.version !== facts.version || widget.build !== facts.build) fail(`the widget carries ${widget.version} (${widget.build}), not the app's ${facts.version} (${facts.build})`);
  const binary = join(appPath, plist(join(appPath, 'Info.plist'), 'CFBundleExecutable'));
  const symbols = spawnSync('nm', ['-gU', binary], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  // Swift mangles the class IASpikeModule of the module IASpike as "7IASpike0A6Module" (the repeated word is a back
  // reference), so the module's own name is what a symbol carries, never the class name spelled out.
  // The GPS recorder (modules/ia-gps, phase 4) is checked the same way: IAGpsModule of the module IAGps is
  // "5IAGps0A6Module". Shown on a simulator build before it was trusted: 14 symbols, and none for a name that is
  // not there.
  for (const [name, mark] of [['IASpike', '7IASpike'], ['IAGps', '5IAGps']]) {
    const swift = (symbols.stdout || '').split('\n').filter((l) => l.includes(mark)).length;
    console.log(`ios.mjs: Swift module ${name} ${swift ? `present (${swift} symbols)` : 'MISSING'}`);
    if (!swift) fail(`the app binary holds no symbol of the ${name} module: the local Swift module was not built in`);
  }
  return facts;
}

// ---------------------------------------------------------------------------------------------------- bundle
// CI's warm path (the pipeline's `native (Expo)` job). Xcode's own bundling phase is two commands (React Native's
// scripts/react-native-xcode.sh): Expo's export:embed writes the plain JavaScript, and hermesc compiles it into the
// app. `bundle` runs the same two on an app a build made earlier, and writes this checkout's version where the build
// wrote its own. `build --prove-bundle` holds it to Xcode's output on every build CI keeps.

/** Expo's export:embed, with the arguments Xcode's bundling phase hands it: the plain JavaScript at `to`. */
function exportJs(to, assetsDest) {
  run('npx', ['expo', 'export:embed', '--platform', 'ios', '--dev', 'false', '--reset-cache', '--entry-file', join(APP, 'index.ts'),
    '--bundle-output', to, '--assets-dest', assetsDest, '--minify', 'false'], { stdio: ['ignore', 'ignore', 'inherit'] });
}

/** hermesc, with the arguments Xcode's bundling phase hands it: the plain JavaScript at `from` as bytecode at `to`. */
function hermes(from, to) {
  if (!existsSync(HERMESC)) fail(`no hermesc at ${HERMESC}: run npm ci here first`);
  const r = spawnSync(HERMESC, ['-emit-binary', '-max-diagnostic-width=80', '-O', '-out', to, from], { cwd: APP, stdio: ['ignore', 'ignore', 'ignore'], env: ENV });
  if (r.status !== 0) fail(`hermesc exited ${r.status} on ${from}`);
}

/** The public Expo config as the expo-constants build phase writes it (its own script), into `dir`. */
function writeAppConfig(dir) {
  run('node', [join(APP, 'node_modules', 'expo-constants', 'scripts', 'getAppConfig.js'), APP, dir, 'ios', 'false', 'production']);
}

/** This checkout's version and build number written into a built app: its Info.plist, its widget's, and the Expo config it carries. */
function stampVersion(appPath) {
  const config = expoConfig();
  for (const info of [join(appPath, 'Info.plist'), join(appPath, 'PlugIns', `${WIDGET}.appex`, 'Info.plist')]) {
    // An app that already carries this version is left as Xcode wrote it, to the byte.
    if (plist(info, 'CFBundleShortVersionString') === config.version && plist(info, 'CFBundleVersion') === config.ios.buildNumber) continue;
    capture('/usr/libexec/PlistBuddy', ['-c', `Set :CFBundleShortVersionString ${config.version}`, '-c', `Set :CFBundleVersion ${config.ios.buildNumber}`, info]);
    // PlistBuddy saves as XML; Xcode writes a built app's Info.plist as a binary list.
    capture('plutil', ['-convert', 'binary1', info]);
  }
  writeAppConfig(join(appPath, 'EXConstants.bundle'));
}

function bundle() {
  const t0 = performance.now();
  const appPath = builtApp();
  exportJs(PLAIN_JS, appPath);
  hermes(PLAIN_JS, join(appPath, 'main.jsbundle'));
  stampVersion(appPath);
  console.log('ios.mjs: bundled this checkout\'s JavaScript and version into the kept app (no prebuild, no CocoaPods, no Xcode)');
  checkApp(appPath, t0);
}

/**
 * `bundle` held to Xcode, on the app Xcode has just built: the plain JavaScript export:embed writes by hand is the
 * file Xcode's phase left, hermesc compiles that file to the bytes in the app, and the Expo config written by hand
 * is the one in the app. Any difference fails the build, so a kept app is always one `bundle` reproduces.
 */
function proveBundle(appPath) {
  const dir = join(DERIVED, 'prove-bundle');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, 'assets'), { recursive: true });
  if (!existsSync(PLAIN_JS)) fail(`Xcode left no plain JavaScript at ${PLAIN_JS}, so bundle cannot be held to it`);
  const same = (a, b) => readFileSync(a).equals(readFileSync(b));
  exportJs(join(dir, 'main.js'), join(dir, 'assets'));
  if (!same(join(dir, 'main.js'), PLAIN_JS)) fail(`the JavaScript bundled by hand (${join(dir, 'main.js')}) is not the file Xcode bundled (${PLAIN_JS})`);
  hermes(PLAIN_JS, join(dir, 'main.hbc'));
  if (!same(join(dir, 'main.hbc'), join(appPath, 'main.jsbundle'))) fail('hermesc run by hand does not give the bytecode Xcode put in the app');
  writeAppConfig(dir);
  if (!same(join(dir, 'app.config'), join(appPath, 'EXConstants.bundle', 'app.config'))) fail('the Expo config written by hand is not the one Xcode put in the app');
  console.log(`ios.mjs: bundle proved on this build: the JavaScript (${readFileSync(PLAIN_JS).length} bytes), its bytecode and the Expo config, each byte for byte Xcode's own`);
}

/** The one bundle id `sim` installs on the simulator: The Asylum's (D347). */
const SIM_ID = 'com.bigyerr.ironasylum';

function sim() {
  // The sources are read before the build and again before the install: an edit made between the two is refused.
  const before = buildSourcesDigest(APP);
  const { appPath, id } = build();
  const edited = editedUnderBuild(before, buildSourcesDigest(APP));
  if (edited) fail(edited);
  if (id !== SIM_ID) fail('refusing to install a bundle id that is not the Expo app\'s');
  run('xcrun', ['simctl', 'install', 'booted', appPath]);
  run('xcrun', ['simctl', 'launch', 'booted', id]);
}

// ---------------------------------------------------------------------------------------------------- release
// installProfiles, checkIdentity and uploadAuth: the release's signing files installed, checked and handed to Xcode.

/** Where Xcode looks for installed profiles: the folder Xcode 16 and later reads, and the one before it. */
const PROFILE_DIRS = [
  join(homedir(), 'Library', 'Developer', 'Xcode', 'UserData', 'Provisioning Profiles'),
  join(homedir(), 'Library', 'MobileDevice', 'Provisioning Profiles'),
];

const inActions = process.env.GITHUB_ACTIONS === 'true';

function warn(msg) {
  console.log(inActions ? `::warning title=${NOTICE_TITLE}::${msg}` : `ios.mjs: warning: ${msg}`);
}

/** The App Store profiles in IOS_PROFILES, .mobileprovision paths joined by commas (the app's, the widget's): each read, checked and installed where Xcode finds it. */
function installProfiles() {
  const paths = (process.env.IOS_PROFILES || '').split(',').map((p) => p.trim()).filter(Boolean);
  if (!paths.length) fail(`no App Store profiles: set IOS_PROFILES to the .mobileprovision files, joined by commas (the app, ${WIDGET})`);
  const now = new Date();
  const profiles = paths.map((path) => {
    if (!existsSync(path)) fail(`no profile at ${path}`);
    let text = '';
    try {
      text = capture('security', ['cms', '-D', '-i', path]);
    } catch {
      fail(`${path} is not a provisioning profile (security cms could not decode it)`);
    }
    const profile = readProfile(text);
    const { errors, warnings } = profileProblems(profile, now);
    if (errors.length) fail(`${basename(path)}: ${errors.join('; ')}`);
    warnings.forEach(warn);
    return { ...profile, path, text };
  });
  // The app asks for HealthKit (the watch import, D292): a profile made before the capability was ticked cannot sign it.
  const health = profiles.filter((p) => p.bundleId === nextRelease().bundleId).map((p) => healthkitProblem(p)).find(Boolean);
  if (health) fail(health);
  const teams = [...new Set(profiles.map((p) => p.team))];
  if (teams.length !== 1) fail(`the profiles belong to ${teams.length} teams (${teams.join(', ')}); they must share one`);
  for (const dir of PROFILE_DIRS) {
    mkdirSync(dir, { recursive: true });
    for (const p of profiles) copyFileSync(p.path, join(dir, `${p.uuid}.mobileprovision`));
  }
  for (const p of profiles) console.log(`ios.mjs: profile "${p.name}" for ${p.bundleId}, expires ${p.expires?.toISOString().slice(0, 10)}`);
  return { team: teams[0], profiles };
}

/** An Apple Distribution identity in the keychain that every profile was made with; fails naming what does not match. */
function checkIdentity(team, profiles) {
  const found = capture('security', ['find-identity', '-v', '-p', 'codesigning'])
    .split('\n')
    .map((line) => /\)\s+([0-9A-F]{40})\s+"(Apple Distribution: [^"]*\((\w+)\))"/.exec(line))
    .filter((m) => m && m[3] === team)
    .map((m) => ({ hash: m[1], name: m[2] }));
  if (!found.length) fail(`no Apple Distribution identity for team ${team} in the keychain (in the pipeline, the IOS_DIST_CERT_P12 secret holds it)`);
  const identity = found.find((id) => profiles.every((p) => p.certs.includes(id.hash)));
  if (!identity) {
    const stray = profiles.filter((p) => !found.some((id) => p.certs.includes(id.hash))).map((p) => `"${p.name}"`);
    fail(
      `${stray.length ? stray.join(' and ') : 'the profiles'} not made with the Apple Distribution certificate in the ` +
        `keychain (${found.map((id) => id.name).join(', ')}); make both profiles with the certificate today's lane uses`,
    );
  }
  console.log(`ios.mjs: signing as ${identity.name}`);
}

/** The API key xcodebuild uploads with: ASC_KEY_PATH, ASC_KEY_ID and ASC_ISSUER_ID together, or none of them. */
function uploadAuth() {
  const { ASC_KEY_PATH: path, ASC_KEY_ID: id, ASC_ISSUER_ID: issuer } = process.env;
  const given = [path, id, issuer].filter(Boolean).length;
  if (given === 0) {
    console.log('ios.mjs: no ASC_KEY_PATH; uploading with the Apple ID Xcode is signed in with');
    return [];
  }
  if (given !== 3) fail('ASC_KEY_PATH, ASC_KEY_ID and ASC_ISSUER_ID go together; set all three or none');
  if (!existsSync(path)) fail(`no API key file at ${path}`);
  return ['-authenticationKeyPath', path, '-authenticationKeyID', id, '-authenticationKeyIssuerID', issuer];
}

/** The generated project's Release configuration signed by hand: the app and its widget, each with its own profile. */
function signProject(scheme, team, profiles) {
  const pbxPath = join(APP, 'ios', `${scheme}.xcodeproj`, 'project.pbxproj');
  const xcode = createRequire(join(APP, 'package.json'))('xcode');
  const project = xcode.project(pbxPath);
  project.parseSync();
  let signed = [];
  try {
    signed = signForRelease(project.hash.project.objects, team, profiles);
  } catch (err) {
    fail(err.message);
  }
  writeFileSync(pbxPath, project.writeSync());
  for (const s of signed) console.log(`ios.mjs: ${s.target} (${s.bundleId}) signs with "${s.profile}"`);
}

/**
 * A Release archive for any iOS device, with the lane's build number in the app and its widget. Unsigned unless
 * `signing` names a team and its profiles. The archive is checked before anything is done with it: the app and the
 * widget carry the Expo app's bundle ids, core's version and this build number, or nothing goes further.
 */
function archive(signing) {
  const { bundleId, version } = nextRelease();
  const build = currentBuild();
  const label = buildLabel(version, build);
  const { workspace, scheme } = prebuild({ clean: true, env: { IA_NEXT_BUILD: build } });
  if (signing) signProject(scheme, signing.team, signing.profiles);

  const out = join(DERIVED, 'release');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const archivePath = join(out, `${scheme}.xcarchive`);
  xcodebuild('xcodebuild-archive', [
    '-workspace', join('ios', workspace), '-scheme', scheme, '-configuration', 'Release',
    '-destination', 'generic/platform=iOS', '-derivedDataPath', DERIVED, '-archivePath', archivePath,
    ...(signing ? [] : ['CODE_SIGNING_ALLOWED=NO']), 'archive',
  ], `archive of The Asylum ${label}, Release, any iOS device, ${signing ? 'signed' : 'unsigned'}`);

  const apps = join(archivePath, 'Products', 'Applications');
  const app = readdirSync(apps).find((f) => f.endsWith('.app'));
  if (!app) fail('no .app in ' + apps);
  const appex = join(apps, app, 'PlugIns', `${WIDGET}.appex`);
  if (!existsSync(appex)) fail(`no ${WIDGET}.appex in the archive: the widget target was not built into the app`);
  const facts = { app: bundleFacts(join(apps, app)), widget: bundleFacts(appex) };
  console.log(`ios.mjs: archived ${facts.app.id} ${buildLabel(facts.app.version, facts.app.build)} with ${facts.widget.id} ${buildLabel(facts.widget.version, facts.widget.build)}`);
  const problems = archiveProblems({ bundleId, widget: WIDGET, version, build }, facts);
  if (problems.length) fail(`the archive is not the release: ${problems.join('; ')}`);
  return { out, archivePath, label };
}

function release() {
  const upload = !has('no-upload');
  const { team, profiles } = installProfiles();
  checkIdentity(team, profiles);
  const auth = upload ? uploadAuth() : [];
  const { out, archivePath, label } = archive({ team, profiles });

  const options = join(out, 'ExportOptions.plist');
  writeFileSync(options, exportOptions({ team, profiles, upload }));
  // -allowProvisioningUpdates lets xcodebuild reach App Store Connect with the API key; for manually signed targets it
  // only fetches a profile that is missing, and both are installed.
  xcodebuild(upload ? 'xcodebuild-upload' : 'xcodebuild-export', [
    '-exportArchive', '-archivePath', archivePath, '-exportOptionsPlist', options, '-exportPath', join(out, 'export'),
    ...(auth.length ? ['-allowProvisioningUpdates', ...auth] : []),
  ], upload ? `upload of The Asylum ${label} to App Store Connect` : `export of The Asylum ${label} as an .ipa`);
  if (!upload) return console.log(`ios.mjs: The Asylum ${label} exported: ${join(out, 'export')}`);
  console.log(`ios.mjs: The Asylum ${label} uploaded to App Store Connect; TestFlight offers it once processing ends.`);
  if (inActions) console.log(`::notice title=${NOTICE_TITLE}::testflight next ${label} uploaded`);
}

if (cmd === 'build') build();
else if (cmd === 'bundle') bundle();
else if (cmd === 'prove-bundle') proveBundle(builtApp());
else if (cmd === 'cache-key') console.log(nativeAppKey(APP, capture('xcodebuild', ['-version'])));
else if (cmd === 'sim') sim();
else if (cmd === 'archive') {
  const { archivePath, label } = archive(null);
  console.log(`ios.mjs: The Asylum ${label} archived unsigned: ${archivePath}`);
} else release();
