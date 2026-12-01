# The bundle id move: what putting the beta on today's bundle id touches

Measured Post-v0.263.0 (2026-12-01, `chat/cutover-prep`), read-only. Read: `frontends/native/app.config.js`, its widget
target (`targets/RestTimerWidget/expo-target.config.js`), `frontends/native/scripts/{ios,testflight}.mjs`,
`frontends/app/config.xml`, `frontends/app/scripts/testflight.mjs`, `.github/workflows/pipeline.yml`, both READMEs
(`frontends/native/README.md`, TestFlight from CI; `frontends/app/README.md`, iOS), both `IAGps.swift`, and the store.
App Store Connect was not asked anything. Secrets are named, never read.

## 1. What stands today

| | Today's app | The beta |
|---|---|---|
| Bundle id | `com.bigyerr.ironasylum` (`config.xml` `widget id`) | `com.bigyerr.ironasylum.next` (`app.config.js` `BUNDLE_ID`) |
| Name on the phone, icon | The Asylum, `apple-touch-icon.png` | IA Next, the icon with an orange NEXT band |
| Widget extension | `com.bigyerr.ironasylum.RestTimerWidget`: the rest stopwatch's lock screen and island | `com.bigyerr.ironasylum.next.RestTimerWidget`: empty (`EmptyWidgetConfiguration`) |
| App group | none | none |
| Capabilities on the App ID | none ticked | none today; **HealthKit** before the watch import's read merges (decision 18) |
| Profiles (secret names) | `IOS_PROFILE_APP`, `IOS_PROFILE_WIDGET` | `IOS_PROFILE_NEXT_APP`, `IOS_PROFILE_NEXT_WIDGET` |
| Shared secrets | `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `IOS_DIST_CERT_P12`, `IOS_DIST_CERT_PASSWORD` (one certificate signs both lanes) | the same five |
| App Store Connect record | The Asylum | IA Next (SKU `ironasylum-next`) |
| Lane (pipeline jobs) | `TestFlight (gate)`, `(upload)`, `(processed)`; `frontends/app/scripts/testflight.mjs` | `next TestFlight (gate)`, `(upload)`, `(processed)`; `frontends/native/scripts/testflight.mjs` |
| Build number | the version itself (`0.263.0`); a version goes up once | a count of the commits that changed `frontends/native`, `core` or `tests/semver.js` (133 now) |
| iOS floor | 15 (D282) | 16.4 (Expo SDK 58) |
| Where it stores | the web view's `localStorage` under `Library/WebKit` | SQLite `iron-asylum-state` (expo-sqlite kv-store) |
| Recorder's raw runs | `Application Support/ia-gps/<id>.jsonl` | the same path in its own container |

Each lane reads its bundle id from its own config and finds its own record by it, so the lanes never touch each other
today (`testflight.mjs`, the release's `bundleId`; the widget is checked as `<bundleId>.RestTimerWidget`).

## 2. Two ways

**A. Move.** The Expo app takes `com.bigyerr.ironasylum`, its name The Asylum and today's icon, and installs over the
Cordova app as an update. Today's Cordova lane stops uploading; IA Next's record and lane are retired (or left idle).

**B. Keep both.** The Expo app is built twice from one source: as IA Next (`.next`) for work in progress, and as The
Asylum (the real id) for the daily app. Two signed lanes for one app, kept apart by a setting the build reads.

## 3. What each touches

| Piece | A. Move | B. Keep both |
|---|---|---|
| `app.config.js` | `BUNDLE_ID`, `name`, `slug`, `icon` change; the widget's id follows (`.RestTimerWidget`) | the same four read from a setting per lane |
| The widget extension | becomes `com.bigyerr.ironasylum.RestTimerWidget`, today's App ID and profile; empty, so the lock screen and island timer go | the same, plus the `.next` one kept |
| HealthKit (once the watch import lands) | **ticked again on `com.bigyerr.ironasylum`**, with background delivery, and `IOS_PROFILE_APP` made again (Mario's hands) | ticked on both App IDs; both app profiles kept current |
| Profiles | the Expo lane signs with `IOS_PROFILE_APP` and `IOS_PROFILE_WIDGET` (or the next lane's two secrets are replaced by profiles for the real ids) | all four kept; the yearly certificate renewal remakes four as today |
| Pipeline | the `next TestFlight` jobs point at the real record; the Cordova `TestFlight` jobs and the `native (iOS simulator)` job go with the Cordova project (phase 5's delete step) | a third lane, or the next lane run twice with two configs |
| Build numbers on the real record | today's record holds builds numbered as versions (`0.263.0`); the Expo lane numbers by count. A new version (1.0.0, decision 1) starts a fresh train, so the count is unique in it. Whether App Store Connect also asks a build number to rise across versions was not checked | as A on the real record |
| Code naming the beta's id | `frontends/native/app.config.js`, `package.json`, `scripts/ios.mjs` (line 161 refuses to install any other id on the simulator), `scripts/testflight.mjs`, `src/bugs/bugs-screen.ts` (`APP_ID` in the report's context), `targets/.../expo-target.config.js`, `README.md`, `.github/workflows/pipeline.yml`; tests `tests/unit/native-shell.test.ts`, `native-testflight.test.ts`, `native-bugs-tab.test.ts` | the same files, made to carry both |
| Store comments that say "never today's app's" | `src/store/phone-store.ts` | the same |
| The record IA Next | idle; its builds expire 90 days after upload | stays the test channel |

## 4. A phone's stored data on the update (A, or B's real lane)

The update keeps the app's container, as an update of any app does.

1. **Today's `ia_` keys** stay in `Library/WebKit`, untouched and unread by React Native (section 4.4). They are a
   second copy, as phase 5 step 3 says; decision 11 (90 days) is not answered.
2. **The Expo app's store** is a new, empty SQLite file. The first launch finds no program and opens the cold start
   (Bugs today, Programs after D298). Mario loads his backup: the beta loads today's kind (D297, item 3), checks every
   key against the file and refuses on any miss (D287).
3. **The recorder's raw runs cross by the update, not by the backup.** Both apps write `Application Support/ia-gps/`
   with the same Swift, so every run today's app recorded is in the new app's recorder list after the update. No
   backup holds them (a backup is the `ia_` keys alone). The beta's own runs, under `.next`, do not cross.
4. **Permissions** are kept per bundle id: Location and Motion as today's app was granted them. HealthKit was never
   asked under the real id, so the watch import asks again.
5. **A Live Activity** running at the update is ended with the app.
6. **The way back** (phase 5 step 4): an older Cordova build from TestFlight installs over the Expo app, and its web
   view finds its keys as they stood at the cutover. Logs made since live in the SQLite file and in the Expo app's
   backups, which today's app turns away (D297: the kind `asylum-next-backup`). Which kind the Expo app saves under
   from the cutover is that session's call (D297, the counter-argument).
7. **The iOS floor rises** from 15 to 16.4. TestFlight does not offer a build to a phone below its floor, so a phone on
   iOS 15 or 16.0 to 16.3 keeps the Cordova app. His phone and his tester's run the beta today, so both are at 16.4
   or later.

## 5. What a rehearsal can try on the simulator

`scripts/ios.mjs` refuses to install any id but `.next` (line 161). Risk 11's rehearsal (an install over the Cordova
build) needs that guard to take the real id on the simulator, for that run alone.
