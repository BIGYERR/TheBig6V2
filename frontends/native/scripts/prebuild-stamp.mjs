// When a simulator build may skip `expo prebuild` and its pod install (`node scripts/ios.mjs build|sim --fast`).
// ios/ is generated from the files named here. scripts/ios.mjs writes their digest into ios/ after every prebuild;
// a fast build skips prebuild only while that digest still matches, and otherwise runs it and says why. Plain Node,
// no package of the Expo app's, so tests/unit/native-shell.test.ts runs it where the app is not installed.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Where the digest of the last prebuild is kept, inside the generated folder, so it goes when ios/ goes. */
export const STAMP = join('ios', '.ia-prebuild');

/**
 * What prebuild and pod install read, from the app's folder: the config, the packages and their lockfile, the icon,
 * the widget target, the Swift modules, and core's version (the bundle's own). The JavaScript under src/ is not
 * here: Xcode bundles it on every build.
 */
export const NATIVE_INPUTS = [
  'app.config.js', 'package.json', 'package-lock.json', 'assets', 'targets', 'modules', join('..', '..', 'core', 'src', 'version.ts'),
];

/** Every file under a path, in a fixed order; a path that is not there gives none. */
function filesUnder(path) {
  if (!existsSync(path)) return [];
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).sort().filter((name) => name !== 'node_modules' && name !== '.DS_Store').flatMap((name) => filesUnder(join(path, name)));
}

/** The digest of the native inputs as they stand: each file's place and bytes, and the build number handed in. */
export function nativeInputsDigest(appDir, build = '') {
  const hash = createHash('sha256');
  for (const input of NATIVE_INPUTS) {
    for (const file of filesUnder(join(appDir, input))) {
      hash.update(relative(appDir, file)).update('\0').update(readFileSync(file)).update('\0');
    }
  }
  return hash.update(`build=${build}`).digest('hex');
}

/**
 * What the compiled simulator app is made from, for the key CI keeps a built app under (`node scripts/ios.mjs
 * cache-key`; the pipeline's `native (Expo)` job): the native inputs above and the two scripts that build it. Core's
 * version is not here, and neither is the JavaScript: `node scripts/ios.mjs bundle` writes both into a kept app.
 */
export const APP_KEY_INPUTS = [
  'app.config.js', 'package.json', 'package-lock.json', 'assets', 'targets', 'modules', join('scripts', 'ios.mjs'), join('scripts', 'prebuild-stamp.mjs'),
];

/** The key of a built app: each input's place and bytes, and the toolchain that compiled it (`xcodebuild -version`). */
export function nativeAppKey(appDir, toolchain) {
  if (typeof toolchain !== 'string' || !toolchain.trim()) throw new Error('nativeAppKey: no toolchain named');
  const hash = createHash('sha256');
  for (const input of APP_KEY_INPUTS) {
    for (const file of filesUnder(join(appDir, input))) {
      hash.update(relative(appDir, file)).update('\0').update(readFileSync(file)).update('\0');
    }
  }
  return hash.update(`toolchain=${toolchain.trim()}`).digest('hex');
}

/**
 * Everything a simulator build compiles or bundles, from the app's folder: the JavaScript (src/, the entry, core,
 * the version rule), and the native inputs. `node scripts/ios.mjs sim` reads their digest before it builds and again
 * before it installs: a file edited while the build ran may be in the bundle or not, so what the simulator would
 * show is not known to be the code (Post-v0.262.2: two helpers moved between files during a build, and the deck was
 * built and looked at once more).
 */
export const BUILD_SOURCES = [
  'src', 'index.ts', 'metro.config.js', 'tsconfig.json', 'app.config.js', 'package.json', 'package-lock.json', 'assets', 'targets', 'modules',
  join('..', '..', 'core', 'src'), join('..', '..', 'tests', 'semver.js'),
];

/** The digest of the build's sources as they stand: each file's place and bytes. */
export function buildSourcesDigest(appDir) {
  const hash = createHash('sha256');
  for (const input of BUILD_SOURCES) {
    for (const file of filesUnder(join(appDir, input))) {
      hash.update(relative(appDir, file)).update('\0').update(readFileSync(file)).update('\0');
    }
  }
  return hash.digest('hex');
}

/** What `sim` says when the sources changed under its build, or null when they did not. */
export function editedUnderBuild(before, after) {
  if (before === after) return null;
  return 'a file under frontends/native or core changed while the build ran: the bundle may hold either side of the edit, so what the simulator would show is not known to be the code. Nothing was installed. Build again (npm run sim-ios:fast)';
}

/** Whether this build runs prebuild, and the sentence it prints. `stamp` is the kept digest, or null when none is kept. */
export function prebuildDecision({ fast, hasIos, stamp, digest }) {
  if (!fast) return { run: true, why: 'a full build' };
  if (!hasIos) return { run: true, why: 'there is no ios/ here yet' };
  if (stamp === null) return { run: true, why: 'ios/ carries no record of its prebuild' };
  if (stamp !== digest) return { run: true, why: 'a native input changed since ios/ was made' };
  return { run: false, why: 'ios/ is current' };
}
