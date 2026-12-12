// The Expo app's config. From the cutover (MIGRATION.md phase 5; D347, docs/decisions/testflight.md) it is The Asylum:
// today's bundle id, com.bigyerr.ironasylum (frontends/app/config.xml), so it installs over the Cordova app as an
// update, with today's name and icon. Its version is
// the release version in core/src/version.ts, read here and checked through tests/semver.js, so it never lags core.
// tests/unit/native-shell.test.ts holds both.
//
// The build number is the version too, except in the TestFlight lane (D288, docs/decisions/testflight.md):
// scripts/ios.mjs release hands in the lane's count as IA_NEXT_BUILD (scripts/testflight.mjs), because a build goes
// up once and the version does not move when only this app changes. The widget target carries the same two numbers
// (@bacons/apple-targets reads them from here), as App Store Connect asks of an extension.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const SV = require('../../tests/semver.js');

const BUNDLE_ID = 'com.bigyerr.ironasylum';
// What iOS shows on its Health sheet (D292 Amendment 3: we read runs only).
const HEALTH_READ = 'The Asylum reads the runs your watch saves to Health, so they fill your run cards. It stays on this phone.';
// App Store Connect refuses a build that links HealthKit and has no write string, whether or not the app writes
// (run 47442018885: "Missing purpose string"). iOS shows it only on a write ask, which this app never makes.
const HEALTH_WRITE = 'The Asylum does not write to Health. It only reads the runs your watch saves.';

function coreVersion() {
  const text = readFileSync(join(__dirname, '..', '..', 'core', 'src', 'version.ts'), 'utf8');
  const m = text.match(/export const VERSION = '([^']+)'/);
  if (!m) throw new Error('app.config.js: no VERSION in core/src/version.ts');
  return SV.str(SV.parse(m[1]));
}

/** The lane's build number when it hands one in: a positive whole number, or the config refuses to be read. */
function laneBuild() {
  const given = process.env.IA_NEXT_BUILD;
  if (given === undefined || given === '') return null;
  if (!/^[1-9][0-9]*$/.test(given)) throw new Error(`app.config.js: IA_NEXT_BUILD "${given}" is not a build number`);
  return given;
}

module.exports = () => {
  const version = coreVersion();
  return {
    name: 'The Asylum',
    slug: 'iron-asylum',
    version,
    // Today's icon, the repo root's apple-touch-icon.png byte for byte (D347; tests/unit/native-shell.test.ts).
    icon: './assets/icon.png',
    orientation: 'portrait',
    userInterfaceStyle: 'automatic',
    ios: {
      bundleIdentifier: BUNDLE_ID,
      buildNumber: laneBuild() ?? version,
      supportsTablet: false,
      // The export compliance answer, as today's app gives it in config.xml: no encryption of its own, so TestFlight
      // offers a processed build without a question.
      config: { usesNonExemptEncryption: false },
      // The Run recorder (modules/ia-gps), in today's words (frontends/app/plugins-src/ia-gps/plugin.xml): location
      // while the app is in use, Motion & Fitness for the steps and the climb (D296), and the location background
      // mode, so a run keeps recording with the screen locked under the blue pill. Each is a line of Info.plist.
      // None is a capability on the App ID or an entitlement, so the signing profiles do not change.
      infoPlist: {
        NSLocationWhenInUseUsageDescription: 'The Asylum records your route while you run. It stays on this phone.',
        NSMotionUsageDescription: 'The Asylum counts your steps and your climb while you record a run. It stays on this phone.',
        UIBackgroundModes: ['location'],
      },
    },
    // The widget target (targets/RestTimerWidget), added to the generated project on every prebuild.
    // The watch import (D292, docs/decisions/watch-import.md) reads runs out of Apple Health. The HealthKit package's
    // plugin writes the read string and two entitlements, the app's first: com.apple.developer.healthkit, and
    // background delivery, so Health can wake the app for a new workout. HealthKit is a capability on the App ID, so
    // the app's signing profile carries it (README, TestFlight from CI). Nothing is written to Health: the app asks
    // to share no type, and the write string is there because App Store Connect asks for one.
    plugins: [
      '@bacons/apple-targets',
      ['@kingstinct/react-native-healthkit', {
        NSHealthShareUsageDescription: HEALTH_READ,
        NSHealthUpdateUsageDescription: HEALTH_WRITE,
        background: true,
      }],
    ],
  };
};
module.exports.BUNDLE_ID = BUNDLE_ID;
module.exports.HEALTH_READ = HEALTH_READ;
module.exports.HEALTH_WRITE = HEALTH_WRITE;
