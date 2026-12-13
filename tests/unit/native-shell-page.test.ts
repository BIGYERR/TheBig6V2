// native-shell: the tests of tests/unit/native-shell.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';

const require = createRequire(import.meta.url);
const NATIVE = join(REPO, 'frontends', 'native');

interface ExpoConfig { name: string; version: string; icon?: string; ios: { bundleIdentifier: string; buildNumber: string }; plugins?: string[] }
const config = (require(join(NATIVE, 'app.config.js')) as () => ExpoConfig)();

// The cutover (D347 P-REALID, docs/decisions/testflight.md): the Expo app is The Asylum. Typed by hand from the ruling.
describe('native shell: the Expo app is The Asylum, and installs over the Cordova app as an update', () => {

  test('its bundle id and its name are the Cordova app\'s, so the update keeps the app\'s container', () => {
    const xml = readFileSync(join(REPO, 'frontends', 'app', 'config.xml'), 'utf8');
    const today = /<widget id="([^"]+)"/.exec(xml)?.[1];
    assert.equal(today, 'com.bigyerr.ironasylum');
    assert.equal(config.ios.bundleIdentifier, today);
    assert.equal(/<name>([^<]+)<\/name>/.exec(xml)?.[1], 'The Asylum');
  });
});

// A fast simulator build (Mario, 2026-11-14): `--fast` skips expo prebuild and its pod install only while ios/ is
// current. The rule is typed by hand: prebuild runs on a full build, with no ios/, with no record of the last prebuild,
// and when anything prebuild reads has changed; it is skipped only when all four are otherwise.
interface Stamp {
  STAMP: string;
  NATIVE_INPUTS: string[];
  nativeInputsDigest(appDir: string, build?: string): string;
  prebuildDecision(q: { fast: boolean; hasIos: boolean; stamp: string | null; digest: string }): { run: boolean; why: string };
}
