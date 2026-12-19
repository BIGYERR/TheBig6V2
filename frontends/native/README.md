# frontends/native: Iron Asylum in React Native

The Expo app the React Native migration built (`MIGRATION.md`). **From the cutover (1.0.0; D347,
`docs/decisions/testflight.md`) it is The Asylum**: its bundle id is **com.bigyerr.ironasylum**, the Cordova app's
(deleted at the delete step, v1.3.0), so it installs over that app as an update and keeps its container; its name and icon
are today's. The Cordova project in `frontends/app/` went at phase 5's delete step (v1.3.0). Before
the cutover this app was IA Next, `com.bigyerr.ironasylum.next`, beside today's. `tests/unit/native-shell.test.ts`
holds the id, the name and the icon.

**What the update does to a phone's data:** the store (`src/store/phone-store.ts`, SQLite) starts empty, so the
app opens Programs and the athlete loads a backup. The Cordova app's web view storage (`Library/WebKit`) stays in
the container; nothing here reads or clears it (`MIGRATION.md` section 6, decision 11). The recorder's raw runs
(`Application Support/ia-gps/`) cross by the update, since both apps write that folder.

**Today it holds three tabs.** **This Week** (phase 2 session 4, `src/this-week/`; D276, D278, D279 and D284 carried over,
`docs/decisions/this-week.md`): today's screen drawn from the stored state; drawing it writes nothing. `week-view-model.ts` and
`week-strip.ts` are copies of the Angular screen's own files, held equal to the byte by
`tests/unit/native-this-week.test.ts`: copy them again with `cp` when today's change, never edit them here.
`week-readers.ts` is the legacy page's readers the screen needs, line for line, held equal to the page's by
`tests/integration/native-this-week.test.ts`; its date readers are core's own (`state-overlays.ts`). `week-screen.ts`
joins them over core's store; `ThisWeek.tsx` and `marks.tsx` draw it. **Its grid is the launch's** (`week-screen.ts`,
`liveProgram`): core's `refreshStoredProgram`, called as today's page calls it, so the screen draws the program
today's app draws. The launch is handed the store itself and writes what today's launch writes (D289,
`docs/decisions/data-backup.md`): the active program's pointer put right (`pickActive`), the lift log's old keys
folded (`foldLiftLog`), then core's own two. `tests/support/native-launch.ts` holds its store equal to the page's
after every launch a test phone makes. One launch when the screen mounts and one on each
return to its tab, about 55 ms under Hermes on the simulator. A tap on a week title or a day works, and Start lift
and Start session open the swipe deck; every other control of the screen is drawn and does nothing yet.

**The swipe deck** (phase 3, its first screen, `src/deck/`; D275 and D283 carried over, `docs/decisions/swipe-deck.md`):
a day's lift work as today's deck of cards, opened from This Week over the tab bar, and it logs into this app's own
store (D289). `deck-model.ts` and `src/day-detail/session-sections-model.ts` (the session sheet's card model, which
the deck's model stands on) are copies of the Angular app's own files, held equal to the byte by
`tests/unit/native-deck.test.ts`: copy them again with `cp` when today's change, never edit them here.
`deck-readers.ts` is the legacy page's readers the cards need, line for line; `deck-screen.ts` joins them over
core's store and the launch's grid. **`set-fields.ts`** is what a move's fields hold between a typed set and Log,
with each of today's set handlers as a function from them to the next; **`deck-writes.ts`** is the page's code
around core's writers (a draft, Log, a change after Log, Done next one, Mark the day done, skip and put it back),
and the only file of the deck that writes. `Deck.tsx` draws it and calls those. `tests/integration/native-deck.test.ts`
holds every card equal to today's over whole histories, and `tests/integration/native-deck-logging.test.ts` holds
the two apps' stores equal, key for key, after every tap of whole histories (`tests/support/native-deck-logging.ts`).
Not here yet: swap, its put it back and remove (drawn, taking no press); the opening out of the card and the up and
down pager; the completion pop-up, in whose place Mark the day done raises "Done ✓". The beta writes none of the
pop-ups' keys.

**Progress** (phase 3, row 4, `src/progress/`; D11, D55, D57 to D59, D255, D6 and D26 carried over,
`docs/decisions/progress.md`): today's screen for one program at a time, read from the stored state. The program
chips and the archived program's bar (Restore, and Delete Forever behind its confirmation), the two empty states,
the weekly dot charts, the Lift Ledger's three cards, the Session Journal and the 1RM estimator are drawn. The run
cards are in the view, held equal to today's, and are not drawn yet (`progress-screen.ts`, `DRAWN`): their drawer is
the row's second session. `progress-model.ts`, `program-chips-model.ts` and the four files of `charts/` are copies
of the Angular screen's own, held equal to the byte by `tests/unit/native-progress.test.ts`: copy them again with
`cp` when today's change, never edit them here. `progress-readers.ts` is the page's own readers that are not in
core, line for line (the ledger's rows, the easy zone's runs, the short first week); `progress-screen.ts` joins them
over core's readers as the page's render does; `paint.ts` turns the web's colours and SVG attributes into
react-native-svg's. **It writes in three places only, all in `progress-writes.ts`:** the open's cleanup of the
viewed program's lift log (written only when a row changed), Restore, and Delete Forever (the program's row, then
its fifteen key families). `tests/integration/native-progress.test.ts` and the sweep of that name hold the screen
and every `ia_` key equal to today's page after every tap.

**There is no floating rest timer** (D295, `docs/decisions/rest-timer.md`): the one built with the cardio sheet was
taken out again, and the rest timer comes back on the Dynamic Island in phase 4. The page keeps its own.

**Profile** (`src/bugs/`; D298 P-PROFILE, `docs/decisions/profile-page.md`): the fourth tab reads Profile to the
athlete, with the person mark, and keeps the name bugs in code (its key, its file, its test ids). It holds two pages.
**Profile**: The Asylum over Profile with a round Settings button; **Your watch** first, a card
(`src/watch-import/YourWatch.tsx`); then the bug report under a small label, Report a bug. **Settings**, opened by
the button, with a back pill: Look, Your data, then under **For testing** Engine, the Run recorder and the build's
label. Which page is open is the tab's state, kept while another tab is open, and a tap on the open tab leaves it
standing. With no program the app opens on Programs, at a cold start and after a backup is loaded alike. The words
are `PROFILE_WORDS` (`src/bugs/bugs-screen.ts`), the new parts `src/bugs/profile-parts.tsx`. The rows themselves
are the Bugs tab's, as they were built:

**Bugs** (`src/bugs/`), drawn as today's Bugs screen, top to bottom: the bug report (today's model, a copy held to the
byte; its context names this app, iOS, the engine and whether Swift answered); **Look** (D261,
`docs/decisions/night-mode.md`): Auto, Day or Night, stored under `ia_theme` and read by the app to pick its palette;
**Your data** (D264, `docs/decisions/data-backup.md`): Save a backup, which writes one file into the app's own cache
and hands it to the share sheet, under today's kind, `asylum-backup` (D348: a file this app saves loads in the
Cordova app too; before the cutover it saved `asylum-next-backup`, D297);
and Load a backup, which reads both kinds, asks before it replaces anything, loads all or nothing with
every key checked against the file (D287), and starts the app afresh. Under its note, D289's line: what is logged in
this app stays in this app, and loading a backup replaces it. Then **Engine** (D286,
`docs/decisions/engine-check.md`), core's `core/src/engine/engine-check.ts` run as it is, with `buildProgram` as the
engine, under Hermes, which reads and writes no stored key (`src/EngineCheck.tsx` over `src/engine-check-state.ts`);
and the build's label. The Run recorder's row is phase 4's. What the tab holds while another tab is open (a report
half typed, a file waiting on its question, a check still running) is the app's to keep, as today's screen stays in
the page; a backup loaded starts the app afresh, and these with it.

**The store** (`src/store/`): core's `StateStore` on expo-sqlite/kv-store (`sqlite-store.ts`, which imports nothing of
Expo's, so the tests in `tests/` run it on SQLite under `node:sqlite`), the phone's one database `iron-asylum-state`
(`phone-store.ts`), and the import (`backup-import.ts`). `docs/decisions/stored-state.md` has how the golden records
are held through it.

## Versions

Expo SDK 58.0.25, React Native 0.88.1, React 19.3.0, Hermes V1 (React Native's default), pinned exactly until cutover
(`MIGRATION.md`, risk 10). The app's version is core's release version: `app.config.js` reads `core/src/version.ts`.
The iOS floor is Expo 58's default, 16.4.

## Run it

```bash
npm ci
npm run typecheck
npm run build-ios     # expo prebuild (ios/ is generated, never committed) and an unsigned Release build for the simulator
npm run sim-ios       # the same, then install on the booted simulator and launch
npm run sim-ios:fast  # the same, skipping prebuild and pod install while ios/ is current
npm run archive-ios   # the release path without a signature: an unsigned Release archive for a device, checked
```

`build-ios` needs Xcode and CocoaPods (`brew install cocoapods`). Its Xcode log is `temp/native-expo/xcodebuild.log`
at the repo root. The build fails unless the app holds its widget extension and its Swift module.

CI's `native (Expo)` check runs the type check, then gets a simulator app one of two ways on each of its two Macs
(`.github/workflows/pipeline.yml`, the `native flows` jobs; `tests/measure/ci-speed_before.md` has the numbers):

- **No app is kept for this key**: `npm run build-ios -- --prove-bundle`, the full build, 16 minutes of Xcode. The
  proof then holds `bundle` (below) to Xcode on the app it has just made: the JavaScript bundled by hand is the file
  Xcode's phase wrote, `hermesc` compiles it to the bytes in the app, and the Expo config written by hand is the one
  in the app. A build that fails the proof is red and is not kept. `node scripts/ios.mjs prove-bundle` runs the proof
  alone on a build already made.
- **An app is kept**: `node scripts/ios.mjs bundle`, about ten seconds. It bundles this checkout's JavaScript into the
  kept app as Hermes bytecode, at the path Xcode uses, and writes this checkout's version into the app's and the
  widget's `Info.plist` and into the Expo config the app carries. No prebuild, no CocoaPods, no Xcode. Measured on
  a fresh local build: after `bundle`, every one of the app's 158 files is the same to the byte.

The key an app is kept under is `node scripts/ios.mjs cache-key`: every file the compiled app is made from
(`scripts/prebuild-stamp.mjs`, `APP_KEY_INPUTS`: the config, the packages and their lockfile, the icon, the widget
target, the Swift modules, and the two scripts that build it) and the Mac's Xcode. Core's version and the JavaScript
are not in it, since `bundle` writes both. A new native input that the build reads goes into `APP_KEY_INPUTS`, or a
kept app goes stale. To drop every kept app, raise `CACHE_EPOCH` in the pipeline file.

**The fast build** (`--fast` on `build` or `sim`; `scripts/prebuild-stamp.mjs`). Every prebuild leaves the digest of
what it read in `ios/.ia-prebuild`: the config, the packages and their lockfile, the icon, `targets/`, `modules/` and
core's version. A fast build skips prebuild and its pod install only while that digest still matches, and Xcode then
builds only what changed; the JavaScript under `src/` is bundled on every build either way. When anything prebuild
reads has changed, or `ios/` is missing, it runs prebuild and says why. CI and the archive never use it.

**The icon** is `assets/icon.png`: today's icon, the repo root's `apple-touch-icon.png` byte for byte (D347). Copy
it again with `cp` when today's icon changes; `tests/unit/native-shell.test.ts` is red while the two differ.

## Native code (the spike, phase 2 session 3)

`ios/` is generated by `expo prebuild` on every build and never committed. What is native and ours lives outside it:

- **The widget target**, `targets/RestTimerWidget/`: added to the generated project on every prebuild by
  `@bacons/apple-targets` 5.0.0 (`plugins` in `app.config.js`). Its bundle id is
  `com.bigyerr.ironasylum.RestTimerWidget` (the app's id with `.RestTimerWidget`; today's widget's App ID and
  profile, D347). It is empty on purpose (one `EmptyWidgetConfiguration`): the rest timer is built after the
  migration (`MIGRATION.md` section 6, decision 19). It takes the app's version and build number.
- **The Swift module**, `modules/ia-spike/`: a local Expo module found by Expo's autolinking. It does nothing. The
  app asks it one question when the bundle loads (`src/native-spike.ts`), and every bug report says "Swift answers."
  or "Swift does not answer." in its context (`src/spike-line.ts`, `src/bugs/Bugs.tsx`).
- **The GPS recorder**, `modules/ia-gps/` (phase 4): today's `IAGps.swift` with its Cordova plumbing replaced
  (`ios/IAGps.swift`) behind an Expo module of today's eleven calls and one event (`ios/IAGpsModule.swift`). The
  app's side is `src/run-recorder/`: `gps.ts` finds the module, `gps-bridge.ts` hands the screen today's
  `window.iaGps` shape. Its two permission strings and the location background mode are `ios.infoPlist` in
  `app.config.js`: Info.plist lines, no capability and no entitlement, so the signing profiles are unchanged. A
  run is one raw file in this app's own `Application Support/ia-gps/`. The simulator moves with
  `xcrun simctl location booted run "City Run"`; it has no step counter and no barometer. The build's binary check
  names this module beside the spike's. `tests/unit/native-run-recorder.test.ts` holds it.

- **Apple Health** (phase 4, the watch import, D292, `docs/decisions/watch-import.md`): the package
  `@kingstinct/react-native-healthkit` 16.2.0 on `react-native-nitro-modules` 0.37.2, with its config plugin in
  `app.config.js`. The plugin writes two Info.plist lines and the app's two entitlements, `com.apple.developer.healthkit` and
  `com.apple.developer.healthkit.background-delivery`. The lines are the read string iOS shows on its Health sheet and
  a write string: App Store Connect refuses a build that links HealthKit without one ("Missing purpose string",
  pipeline run 47442018885), whether or not the app writes. The app asks to share no type, so iOS never shows it: it
  reads runs and writes nothing to Health. The app's
  side is `src/watch-import/`: `health.ts` is the one file that names the package, `health-bridge.ts` is the
  import's own five calls over it. HealthKit is a capability, so the App ID and the app's profile carry it (below).
  `npm run sim-ios` signs its build to run locally, so the simulator finds the entitlements; an unsigned build
  (`npm run build-ios`, CI's) is refused by Health with "Missing com.apple.developer.healthkit entitlement", and
  Your watch then says Health did not open. The simulator's Health app adds a run by hand (Browse, Activity,
  Workouts, the plus): it is saved by "Health", and `tests/measure/native-watch-import_seed.ts --source Health`
  makes the import read it. `tests/unit/native-watch-import.test.ts` holds it.

`tests/unit/native-shell.test.ts` holds both.

## TestFlight from CI

After each merge into `main`, the pipeline's three `next TestFlight` jobs archive this app with its widget, upload it
to App Store Connect and wait until it is processed (D288, `docs/decisions/testflight.md`). **From the cutover
(D347) the lane uploads The Asylum:** it signs `com.bigyerr.ironasylum` and its widget with the seven secrets
today's lane read (`IOS_PROFILE_APP` and `IOS_PROFILE_WIDGET` are the two profiles), and goes up to The Asylum's
record. Today's lane ended there, and its jobs went at the delete step (v1.3.0). The job names keep
`next`, as the deploy picture reads them. Until the seven secrets are set, the gate skips and stays green.

**Mario's hands at the cutover, once** (never paste a secret or a profile's contents into a chat, an issue or a
commit):

1. developer.apple.com/account/resources/identifiers/list, the App ID `com.bigyerr.ironasylum` (not the
   RestTimerWidget one): tick **HealthKit**, Save. Of its two boxes, Background Delivery only, where the page
   offers them apart; never Clinical Health Records.
2. Profiles: `Asylum App Store` now reads Invalid. Make it again (Distribution, App Store Connect, that App ID, the
   same Apple Distribution certificate, the same name) and download it.
3. In Terminal: `base64 -i ~/Downloads/Asylum_App_Store.mobileprovision | pbcopy`. On GitHub, Settings > Secrets
   and variables > Actions, open `IOS_PROFILE_APP`, **Update**, paste, save.
4. appstoreconnect.apple.com/apps, **Deepseat**, TestFlight: add whoever tested IA Next to its group. Deepseat is
   the name the record of `com.bigyerr.ironasylum` was given when it was made (Mario, 2026-12-12); the phone shows
   The Asylum. The lane finds the record by its bundle id, so the name changes nothing for a build.

The widget's profile (`IOS_PROFILE_WIDGET`) does not change. Until step 3 is done the upload job stops before it
archives and names these steps. `IOS_PROFILE_NEXT_APP` and `IOS_PROFILE_NEXT_WIDGET` are read by nothing now, and
IA Next's record is left idle.

**What follows is the record of how IA Next's lane was set up on 2026-11-13**, kept whole for the day a new app
id is needed. Its ids, names and secrets are IA Next's, not The Asylum's.

**A build goes up once.** The version is core's release version. The build number counts the commits that changed
`frontends/native`, `core` or `tests/semver.js` (`node scripts/testflight.mjs build` prints it), so TestFlight shows
`1.0.0 (143)`. A merge that changes none of them skips. A merge that changes any of them is the next build.

The signing is `scripts/signing.mjs` (today's lane's own code, moved here at the delete step), plain: the one Apple Distribution
certificate today's lane already holds, and one App Store profile for each signed target. No EAS. Five of the seven
secrets are today's and already set: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `IOS_DIST_CERT_P12`,
`IOS_DIST_CERT_PASSWORD`. Mario makes the rest in the browser, once.

These steps were done once, on 2026-11-13. They are kept whole for the day they are needed again. You need a Mac,
a browser and Terminal, about 20 minutes, and no Xcode. Do the parts in order: each one needs the one before. Never
paste a secret or a profile's contents into a chat, an issue or a commit.

### Part 1. Sign the agreements (2 minutes)

1. Open developer.apple.com/account and sign in with the Apple ID that owns the developer account.
2. If a banner at the top names the Apple Developer Program License Agreement, click **Review Agreement**, tick the
   box at the bottom and click **I Agree**.
3. Open appstoreconnect.apple.com with the same Apple ID and click **Business** (on some accounts, "Agreements, Tax,
   and Banking").
4. The row Free Apps Agreement should say Active. If any row offers "View and Agree to Terms" or "Review", open it
   and accept.

Done when no banner is left and the Free Apps Agreement says Active. While one is unsigned, App Store Connect answers
every lane 403, "A required agreement is missing or has expired", today's lane included.

### Part 2. Register two App IDs (4 minutes)

An App ID is Apple's record that a bundle id is yours. The app needs one and its widget needs one.

1. Open developer.apple.com/account/resources/identifiers/list and click the **+** beside Identifiers.
2. Choose **App IDs**, Continue, then **App**, Continue.
3. Description `IA Next`. Bundle ID **Explicit**, exactly `com.bigyerr.ironasylum.next`.
4. Tick no capability. Continue, then Register.
5. Click **+** again and repeat steps 2 to 4 with description `IA Next Widget` and Bundle ID
   `com.bigyerr.ironasylum.next.RestTimerWidget`.

Done when the list shows both. If Apple says an identifier is not available, it is already registered: find it in the
list and go on.

### Part 3. Create the app in App Store Connect (3 minutes)

1. Open appstoreconnect.apple.com/apps, click the **+** beside Apps, then **New App**.
2. Platform iOS only. Name `IA Next` (if taken, `IA Next Beta`; the name does not matter to the build). Primary
   language English (U.S.).
3. Bundle ID: pick the one ending in `com.bigyerr.ironasylum.next`. If it is not listed yet, wait a minute and reload.
4. SKU `ironasylum-next`. User Access Full Access. Click **Create**.

Stop there. TestFlight needs no screenshots, price or description.

### Part 4. Make two profiles (5 minutes)

A profile is a small file that says this certificate may sign this app.

1. Open developer.apple.com/account/resources/profiles/list and click the **+** beside Profiles.
2. Under Distribution choose **App Store Connect**, Continue.
3. App ID: the one ending in `com.bigyerr.ironasylum.next`, not the RestTimerWidget one. Continue.
4. Certificate: the **Apple Distribution** one. If there are several, pick the one with the expiry date of today's
   profile "Asylum App Store". Continue.
5. Name `Asylum Next App Store`. Generate, then Download.
6. Click **+** again and repeat steps 2 to 5 with the App ID ending in
   `com.bigyerr.ironasylum.next.RestTimerWidget`, the same certificate, and the name `Asylum Next Widget App Store`.

Done when Downloads holds `Asylum_Next_App_Store.mobileprovision` and `Asylum_Next_Widget_App_Store.mobileprovision`.
Do not open them. A wrong certificate breaks nothing: the upload job fails naming the mismatch, and both profiles are
made again.

### Part 5. Put them in GitHub as secrets (4 minutes)

GitHub stores text, so Terminal turns each file into text and copies it.

1. In Terminal: `base64 -i ~/Downloads/Asylum_Next_App_Store.mobileprovision | pbcopy`. Nothing prints; the text is on
   the clipboard.
2. Open the repo on GitHub > Settings > Secrets and variables > Actions > **New repository secret**. Name
   `IOS_PROFILE_NEXT_APP`, paste into Secret, **Add secret**.
3. In Terminal: `base64 -i ~/Downloads/Asylum_Next_Widget_App_Store.mobileprovision | pbcopy`.
4. **New repository secret** again. Name `IOS_PROFILE_NEXT_WIDGET`, paste, **Add secret**.

Done when the list shows both beside the five older ones. If Terminal says "No such file", the file in Downloads has
another name. Afterwards the two downloaded files can go to the Trash.

### Part 6. Add yourself as a tester (2 minutes)

1. Open appstoreconnect.apple.com/apps, click **IA Next**, then the **TestFlight** tab.
2. Beside Internal Testing click **+**. Name the group, leave automatic distribution on, **Create**.
3. In the group, beside Testers click **+**, tick your own name, **Add**.

It is fine that there is no build yet.

### HealthKit on the App ID (2026-12, the watch import)

The app asks for HealthKit from the watch import on (D292). A profile made before the capability was ticked cannot
sign it: the upload job stops before it archives and names these steps. Done in this order they are safe at any time,
since a profile that allows HealthKit still signs a build that does not ask for it.

1. developer.apple.com/account/resources/identifiers/list, the App ID `com.bigyerr.ironasylum.next` (not the
   RestTimerWidget one): tick **HealthKit**, Save. Of its two boxes, Background Delivery only, where the page offers
   them apart; never Clinical Health Records.
2. Profiles: the old `Asylum Next App Store` now reads Invalid. Make it again as Part 4, steps 1 to 5, with the same
   certificate, and download it.
3. Replace the secret `IOS_PROFILE_NEXT_APP` with the new file, as Part 5, steps 1 and 2 (on an existing secret the
   button reads Update).

The widget's profile (`IOS_PROFILE_NEXT_WIDGET`) and today's lane do not change.

### After

The first build goes up with the next merge into `main` that changes this app, or from Actions > pipeline > Run
workflow on `main`. The run's notice says what happened: `testflight next 0.262.0 (101) processed`, or why it skipped.
About 20 to 30 minutes later TestFlight on the iPhone offers IA Next, beside The Asylum. Nothing in these steps
changes The Asylum (`com.bigyerr.ironasylum`) or its data.

**Once a year** the certificate expires and all four profiles with it (today's two and these two); the upload warns
within 30 days. Then parts 4 and 5 are done again with the new certificate, and today's lane's own two profiles
beside them (their steps were in `frontends/app/README.md`, deleted at v1.3.0: `git show 3432ea1:frontends/app/README.md`). `node scripts/testflight.mjs leg` reads the newest run on `main` for the deploy picture.

## Core

`@ia/core` is a `file:` dependency, a link to `../../core`. `metro.config.js` watches that folder and resolves
whatever a core file asks for (Babel's runtime helpers) from this app's `node_modules`. Core's files bundle as they
are, their `.ts` import paths included (`tests/measure/engine-check_hermes.mjs`).
