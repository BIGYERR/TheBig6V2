# TestFlight: decisions

The native app's road to the phone through App Store Connect: the TestFlight jobs in `.github/workflows/pipeline.yml`
after the deploy proof on `main`, `frontends/app/scripts/ios.mjs release` (the signed archive and the upload),
`scripts/testflight.mjs` (the gate and the wait) and the bundle `frontends/app/config.xml` describes. The setup is in
`frontends/app/README.md`, TestFlight from CI. Tests: `frontends/app/test/unit/testflight.test.ts` and
`release-signing.test.ts`. The beta app (the Expo app, `com.bigyerr.ironasylum.next`) has a lane of its own beside
it (D288): `frontends/native/scripts/`, its setup in `frontends/native/README.md`, its tests in
`tests/unit/native-testflight.test.ts`.

## D265: P-IPHONEONLY, the native app is iPhone only (v0.253.1)

- **Date:** 2026-10-31. **Ruled by:** Mario, choosing "iPhone only" over keeping iPad with a full-screen flag.
  **Bump:** PATCH (Mario). **Shipped:** v0.253.1.
- **The finding:** the first upload (pipeline run #45, 41166198014, on `main` at 1c1d89a, v0.252.0) signed and
  archived both targets, then App Store Connect refused the export: the bundle provided only portrait orientations
  (`UIInterfaceOrientationPortrait`, `UIInterfaceOrientationPortraitUpsideDown`), and an iPad-capable bundle must list
  all four to support iPad multitasking. Cordova's default device family is iPhone and iPad (`TARGETED_DEVICE_FAMILY`
  "1,2"), and `config.xml` sets `Orientation` portrait. Every secret Mario set was right: the certificate, its password
  and both profiles signed, and the upload reached Apple.
- **What changes:** `config.xml` adds `<preference name="target-device" value="handset" />` to the iOS platform, so
  Cordova writes `TARGETED_DEVICE_FAMILY` "1" and the app is iPhone only. Measured on a simulator build of the change:
  the app and the RestTimerWidget extension both carry `UIDeviceFamily` [1], so Apple's iPad orientation check no
  longer applies.
- **What deliberately does not change:** the app stays portrait only, and no screen, program or stored value changes;
  the page differs from v0.253.0 only in its version. The widget extension was already iPhone only (its hook sets
  `TARGETED_DEVICE_FAMILY` 1). An iPad can still run the app in iPhone mode.
- **Not chosen:** keeping iPad with `UIRequiresFullScreen`, which also passes the check but keeps an iPad build the app
  was never designed for, and would need iPad screenshots for a store listing.
- **Version:** 0.252.0 never reached App Store Connect, so the gate would have uploaded it again; Mario picked a PATCH
  so the first TestFlight build has a number of its own. The data backup build took 0.253.0 first, so this is 0.253.1.
- **Expected:** `testflight.test.ts` holds the preference in `config.xml`'s iOS platform with `Orientation` portrait
  (red on v0.253.0). The proof of the fix itself is the next TestFlight run on `main`: `testflight 0.253.1 processed`.

## D282: P-IOS15FLOOR, the native app runs on iOS 15 and later

- **Date:** 2026-11-10. **Ruled by:** Mario ("we need to shift from the floor being iOS 13 to iOS 15").
  **Bump:** PATCH (Mario). **Shipped:** v0.259.4. First written as D281 and v0.259.3; the swipe-deck
  chat landed its own D281 and 0.259.3 on `dev` first, so both were renumbered before any push.
- **The finding:** App Store Connect emails Mario after every TestFlight upload that the app's deployment target is
  too low: ITMS-90068, first seen on 0.254.0 (run 41222630185), the app targets iOS 13.0 and from April 2027 an upload
  must target 15.0 or later. `config.xml` never set `deployment-target`, so the App target inherits cordova-ios 8.1.1's template value:
  the generated `App.xcodeproj` (main checkout, before this change) carries `IPHONEOS_DEPLOYMENT_TARGET = 13.0` on both
  of the app's configurations and `16.2` on both of the RestTimerWidget extension's (set by the `ia-island` hook).
- **What changes:** `config.xml` adds `<preference name="deployment-target" value="15.0" />` to the iOS platform.
  Cordova's prepare writes it into every configuration; the `ia-island` after_prepare hook then sets the extension's
  own 16.2 again, as it already did for `TARGETED_DEVICE_FAMILY`. The app's minimum iOS becomes 15.0.
- **What deliberately does not change:** the widget extension stays at 16.2, and the Live Activity stays behind its
  `#available(iOS 16.2, *)` checks, so a phone on 15.0 to 16.1 runs the app without the island as before. The GPS
  plugin's `#available` checks for iOS 11 to 14 become always true and are left as written (a compiler note, not an
  error; no behaviour moves). No screen, program or stored value changes; the page differs from v0.259.3 only in its
  version. Phones on iOS 13 and 14 can no longer install new builds; Mario's phone is far past both.
- **Not chosen:** handoff §12 had parked the line to ride in the next release with its own reason to go up (a version
  goes up to TestFlight once). Mario chose a PATCH of its own: the warning arrives with every upload until it ships.
- **Expected:** `testflight.test.ts` holds the preference in `config.xml`'s iOS platform (red on v0.259.3). A local
  simulator build of the change shows `IPHONEOS_DEPLOYMENT_TARGET = 15.0` on the app's configurations and `16.2` on the
  extension's, and the built app's `MinimumOSVersion` is 15.0. The proof of the fix itself is the next upload from
  `main`: no deployment target email from App Store Connect.

## D288: P-NEXTLANE, the beta app has its own TestFlight lane, and a build goes up once

- **Date:** 2026-11-13. **Ruled by:** Mario (his brief: "a second TestFlight lane for com.bigyerr.ironasylum.next ...
  It runs beside today's lane and never touches it"; asked when the beta goes up, he chose "Once per change").
  **Bump:** none (Mario): today's app and the page do not change, `ia-version` stays 0.262.0.
  **Shipped:** Post-v0.262.0, the React Native migration's phase 2, session 3.
- **The finding:** today's rule, a version goes up to TestFlight once, would stall the beta. The Expo app's version is
  core's release version, and a phase 2 or 3 session changes the Expo app without moving it: sessions 1 and 2 were
  both Post-v0.262.0. Under today's rule the first upload would be the last until today's app is next released.
  App Store Connect asks only that a build number is new within its version.
- **What changes:** the pipeline gains three jobs on `main`, `next TestFlight (gate)`, `(upload)` and `(processed)`,
  for `com.bigyerr.ironasylum.next` with its `RestTimerWidget` extension
  (`frontends/native/scripts/testflight.mjs`, `scripts/ios.mjs release`).
  - **A build goes up once.** The beta's version stays core's. Its build number is a count: the commits in the
    checkout's history that changed `frontends/native`, `core` or `tests/semver.js`, what the app is built from.
    TestFlight shows `0.262.0 (101)`. A merge that changes none of them carries the count App Store Connect already
    holds and skips, green. A merge that changes any of them is the next build.
  - **The gate** skips, green, while any of its seven secrets is unset, before it counts or asks anything. Five are
    today's (the API key's three, the Apple Distribution certificate's two); two are the beta's own App Store
    profiles, `IOS_PROFILE_NEXT_APP` and `IOS_PROFILE_NEXT_WIDGET`.
  - **The signing is today's code**, imported and unchanged (`frontends/app/scripts/signing.mjs`): manual signing,
    one profile per signed target. No EAS.
  - **The archive is checked before it goes up:** the app and the widget must carry the beta's bundle ids, core's
    version and the build number, or the upload is refused.
  - **The app's config** takes the lane's build number as `IA_NEXT_BUILD` and answers the export compliance question
    (no non-exempt encryption). Any other build keeps the version as its build number, as before.
- **What deliberately does not change:** today's lane. Its three jobs, its scripts, its tests, its secrets and its
  rule (a version goes up once, a fix is the next PATCH) are untouched, and no file under `frontends/app` changes.
  The beta's jobs need none of today's and sit above them in the pipeline file, because today's test reads from its
  gate to the end of the file. Their names start with "next" and their notices are titled "TestFlight next", so
  today's leg, which reads jobs that start with "TestFlight" and notices titled "TestFlight", never reads them.
  Nothing installs over `com.bigyerr.ironasylum`; the beta keeps its own bundle id and its own store.
- **Not chosen:** once per version (the stall above); every merge to `main` (about twenty macOS minutes a merge, and
  TestFlight filling with identical builds on tests-only and docs merges); EAS Build (MIGRATION.md 4.1).
- **Expected:** `tests/unit/native-testflight.test.ts`. The gate's three decisions and their notices, typed by hand.
  The count checked against real git in a temp repository: 1 after a core commit, still 1 after a docs commit, 2 and
  3 after a `frontends/native` and a `tests/semver.js` commit, still 3 after a test, today's app and the page, 3 on
  `main` through a merge commit, still 3 after a merge that changes no input, 4 after one that changes the app; a
  shallow clone refused. The archive refused with today's bundle id or a widget at another version. The pipeline's
  wiring: the seven secrets, no `needs` on today's jobs, the whole history fetched, today's three jobs reading
  nothing of the beta's.
- **The native spike it carries** (MIGRATION.md 4.1, the plugin risk): the widget target is added on every
  `expo prebuild` by `@bacons/apple-targets` 5.0.0 from `frontends/native/targets/RestTimerWidget`, and the Swift
  module is a local Expo module, `frontends/native/modules/ia-spike`, found by Expo's autolinking. `ios/` is still
  generated and never committed; the fallback of a committed `ios/` folder was not needed. The widget is empty (one
  `EmptyWidgetConfiguration`) and keeps the name and bundle id phase 4 will use, so its App ID and profile are made
  once. The module does nothing: the app asks it one question when the bundle loads, and the Bugs screen says
  "Swift answers." or "Swift does not answer." (`tests/unit/native-shell.test.ts`).
- **Proved on:** the simulator (iPhone 17 Pro, iOS 26.5, Release, Hermes): the screen reads "Swift answers.", the
  built app holds `PlugIns/RestTimerWidget.appex` with the bundle id `com.bigyerr.ironasylum.next.RestTimerWidget`.
  An unsigned Release archive for a device (`npm run archive-ios`) carried `0.262.0 (99)` in the app and the widget.
  Today's signing function, run on the generated project, set both targets to manual signing, and Xcode resolved
  the app's identity to Apple Distribution for a device build.
- **Seen on `main`** (run 43546144149, merge 62ea4ca, 2026-11-13, after Mario's App Store Connect steps and his two
  profile secrets): the gate went (28 s), the upload job archived, signed and uploaded `0.262.0 (100)` (7 min 35 s),
  and the processed job read it back from App Store Connect as processed (1 min 41 s). The lane's leg reads
  `testflight next 0.262.0 (100) processed`. Today's lane on the same run: its gate skipped, since App Store Connect
  already held 0.262.0, and its upload and processed jobs did not run. The two lanes ran apart, as ruled.
- **Seen on `main`, the second run** (run 43554008703, merge 250e861, pull request 39, 2026-11-13 22:54 EST; the
  merge carried This Week in the Expo app, `docs/decisions/this-week.md`): the beta's gate went (9 s), the upload job
  archived, signed and uploaded `0.262.0 (101)` (581 s), and the processed job read it back as processed (101 s).
  The build number moved from 100 to 101 because the merge changed `frontends/native`: a build goes up once, and
  this was a new one. The leg reads `testflight next 0.262.0 (101) processed`. Today's lane on the same run: its
  gate went (11 s) and skipped the upload, since App Store Connect already held 0.262.0; its upload and processed
  jobs did not run. On `dev` before the merge (run 43552126510, 34a010e) every job was green: `native (Expo)` 799 s,
  unit and integration 776 s, e2e 385 s, `native (iOS simulator)` 224 s, app and backend 76 s.
- **Seen on `main`, the third run, the first with both lanes uploading** (run 43633436985, merge 0637ec8, pull
  request 40, 2026-11-14 14:41 EST; the merge carried v0.262.1 and the beta's icon): the two gates went together
  (12 s each). Today's lane uploaded `0.262.1` (169 s, done 14:45:06) and App Store Connect read it back as processed
  (132 s, done 14:47:20). The beta's lane archived, signed and uploaded `0.262.1 (103)` (731 s, done 14:54:30) and
  read it back as processed (103 s, done 14:56:15). The build number moved from 101 to 103 because two commits of the
  merge changed its inputs: 21f33ef (`core`, the overlay splice) and dc4551e (`frontends/native`, the icon). The legs
  read `testflight 0.262.1 processed` and `testflight next 0.262.1 (103) processed`. Neither lane waited on the other:
  today's was processed 7 min 10 s before the beta's upload ended.
- **On Mario's phone** (his report, 2026-11-14): builds 100 and 101 are installed from TestFlight, today's app
  (`com.bigyerr.ironasylum`) beside them and untouched.
- **On Mario's phone, build 103** (his report, 2026-11-14: "yes it says next but i dont see the widget extension"):
  the icon carries the NEXT band. No widget is offered, and none can be yet: the extension declares one
  `EmptyWidgetConfiguration` (`frontends/native/targets/RestTimerWidget/RestTimerWidget.swift`), which gives the
  widget gallery nothing to list. What shows the extension is in the build is the archive, not the phone: the upload
  job refuses an archive without `PlugIns/RestTimerWidget.appex` at the app's version, signs it with its own profile,
  and App Store Connect processed the result. The phone sees it in phase 4, when the widget gets its content
  (MIGRATION.md 4.1).
- **Seen on `main`, the fourth run, both lanes uploading again** (run 43654925719, merge f28435c, pull request 41,
  2026-11-14 18:46 EST; the merge carried v0.262.2, `refreshProgram` and the freeze in core): the two gates went
  together (10 s and 11 s). Today's lane uploaded `0.262.2` (264 s, done 18:52:16) and App Store Connect read it back
  as processed (101 s, done 18:54:00). The beta's lane archived, signed and uploaded `0.262.2 (104)` (711 s, done
  18:59:44) and read it back as processed (132 s, done 19:01:58). The build number moved from 103 to 104 because one
  commit of the merge changed its inputs: eef5517 (`core`, the launch). The two tests-only commits beside it changed
  neither `frontends/native`, `core` nor `tests/semver.js`, and did not count. The legs read `testflight 0.262.2
  processed` and `testflight next 0.262.2 (104) processed`. Today's lane was processed 5 min 44 s before the beta's
  upload ended.
- **On Mario's phone, today's app after the fourth run** (his two screenshots and his note, 2026-11-14 19:17: "i think
  the only thing atleast what i noticed is that no more tips from NSW on the rest day"): THE HALF MANNY, Week 12, 22
  days out, Race day Sun, Dec 6, Recovery Week; the strip REST, SPEED, RECOV, REST, LEGS, RECOV, LONG with Monday's
  cross and five checks; today's card Long Run, Skipped, Cutback · 60 min · 10:30/mi, "The long run steps back on
  purpose. Average no faster than 9:58/mi.", then Full Body Support, Pushups (slow tempo) + 1 more, closed out. The
  same words as his report of 09:37 that morning under 0.262.0, so nothing on This Week moved with the launch's lift
  into core. The screenshots do not show the build number, and he did not say whether the backup came first; a backup
  saved by 0.262.1 that day is on his Mac. **The tip:** his rest day screenshot is Wednesday the 11th, a past day, and
  the tip is drawn only on a rest day that is today (`week-view-model.ts`, `if (s.today) tip = d.restTip()`, since
  v0.258.0, D276). So it is the rule and not a change of 0.262.2; whether a past rest day should carry a tip is his
  to rule, and nothing was changed.
- **Seen on `main`, the fifth run, the beta's lane alone** (run 43662580379, merge 0c0d496, pull request 42,
  2026-11-14 20:20 EST; the merge carried no version: 6bfa503, the Expo screen's seam reading the lifted launch, and
  9995acd, a tests-only pass): the two gates went together (11 s and 13 s). Today's lane skipped its upload and its
  processed job, as the rule has it: App Store Connect already holds `0.262.2`, and a version goes up once. The beta's
  lane archived, signed and uploaded `0.262.2 (105)` (739 s, done 20:33:23) and read it back as processed (101 s, done
  20:35:06). The build number moved from 104 to 105 because one commit of the merge changed its inputs: 6bfa503
  (`frontends/native`, the seam). 9995acd changed neither `frontends/native`, `core` nor `tests/semver.js`, and did
  not count. The legs read `testflight 0.262.2 processed (uploaded before this run; a version goes up once, a fix is
  the next PATCH)` and `testflight next 0.262.2 (105) processed`. The run ended green, every job passed or skipped by
  rule. This is the first run where one lane went up and the other held, which is D288's point: neither waits on the
  other, and a merge that moves only the beta leaves today's app as it was.
- **Seen on `main`, the sixth run, the beta's lane alone again** (run 43673451809, merge 249af41, pull request 43,
  2026-11-14 22:41 EST; the merge carried no version: d106239, the dumbbell's fix, 67017d4, the swipe deck's cards
  read only, a8cf07e, docs, and 81beff7, rule wording): the two gates went together (10 s and 13 s). Today's lane
  skipped its upload and its processed job: App Store Connect already holds `0.262.2`. The beta's lane archived,
  signed and uploaded `0.262.2 (107)` (558 s, done 22:51:24) and read it back as processed (132 s, done 22:53:39).
  The build number moved from 105 to 107 because two commits of the merge changed its inputs, d106239 and 67017d4
  (both `frontends/native`); a8cf07e and 81beff7 changed neither `frontends/native`, `core` nor `tests/semver.js`,
  and did not count. There is no build 106: a number is a count of commits, and only a merge goes up. The legs read
  `testflight 0.262.2 processed (uploaded before this run; a version goes up once, a fix is the next PATCH)` and
  `testflight next 0.262.2 (107) processed`. The run ended green, every job passed or skipped by rule.
- **On Mario's phone, build 107** (his report, 2026-11-14, asked for the dumbbell after Friday then Saturday in week
  12 and for the deck beside today's deck on the same day: "Both same"). No screenshot came with it, so the record
  is his words. The dumbbell's entry is in `docs/decisions/this-week.md`, the deck's in
  `docs/decisions/swipe-deck.md`.
- **Seen on `main`, the seventh run, both lanes uploading** (run 43720981347, merge 199c85d, pull request 44,
  2026-11-15 08:49 EST; the merge carried v0.262.3: a80424f, docs, 8e1c1dc, the release, f70ae7c, the deck's logging
  in the Expo app, and 4d25a23, rule wording): the two gates went together (10 s and 11 s). Today's lane archived,
  signed and uploaded `0.262.3` (294 s, done 08:55:10) and read it back as processed (101 s, done 08:56:54). The
  beta's lane archived, signed and uploaded `0.262.3 (109)` (715 s, done 09:02:12) and read it back as processed
  (162 s, done 09:04:56). The build number moved from 107 to 109 because two commits of the merge changed its inputs,
  8e1c1dc (`core`'s version) and f70ae7c (`frontends/native`); there is no build 108. The legs read
  `testflight 0.262.3 processed` and `testflight next 0.262.3 (109) processed`. The run ended green, every job passed
  or skipped by rule. Both lanes went up in one merge, each on its own jobs, as in the third and fourth runs.
- **On Mario's phone, build 109** (his report, 2026-11-15, four screenshots): the deck's card went blank after a
  swipe, the beta's own defect, proved on the simulator on his backup and fixed
  (`docs/decisions/swipe-deck.md`, the build 109 entry). The fix reaches his phone with the next merge that
  changes `frontends/native`, as build 110. Today's app 0.262.3 came down from this run too; his one remark on it
  is Reopen opening the session sheet, which is D278 item 4.
- **Seen on `main`, the eighth run, the beta's lane alone** (run 43768135478, merge 03d7498, pull request 45,
  2026-11-15 17:14 EST; the merge carried no version: 6e1aa75, the blank card fixed, 4373c5a, the swap sheet, and
  6eb096e, rule wording): the two gates went together (14 s and 12 s). Today's lane skipped its upload, as ruled:
  App Store Connect already holds `0.262.3`, and a version goes up once. The beta's lane archived, signed and
  uploaded `0.262.3 (111)` (447 s, done 17:22:40) and read it back as processed (162 s, done 17:25:24). The build
  number moved from 109 to 111 because two commits of the merge changed `frontends/native`, 6e1aa75 and 4373c5a;
  there is no build 110, so the blank card's fix reached the phone as build 111, not as the 110 the entry above
  expected. The legs read `testflight 0.262.3 processed (uploaded before this run; a version goes up once, a fix is
  the next PATCH)` and `testflight next 0.262.3 (111) processed`. The run ended green, every job passed or skipped
  by rule.
- **On Mario's phone, build 111** (his report, 2026-11-15, his words, no screenshot): Reopen does nothing on a done
  session, the lift marked done closed the run too, a double tap does not turn the deck up and down, and "the swipe
  feels off and less natural". One is the beta's own and is fixed (the cards jumped to their places when a swipe was
  let go, where today's ease there); two are parts not built yet (Reopen waits for the session sheet, the pager is
  D275's call 1); one is today's ruling (D276 item 7). `docs/decisions/swipe-deck.md`, the build 111 entry. The fix
  reaches his phone with the next merge that changes `frontends/native`. He did not report on the blank card, the
  swap sheet or today's app 0.262.3, so none is recorded as seen.
- **Seen on `main`, the ninth run, the beta's lane alone** (run 43786033465, merge b995321, pull request 46,
  2026-11-15 20:23 EST; the merge carried no version: ec4e357, the swipe's settle, 62d9d5d, the pop-ups, and two
  rule wording commits; read and recorded by the next session, the pager's): the two gates went together (15 s and
  11 s). Today's lane skipped its upload, as ruled: App Store Connect already holds `0.262.3`. The beta's lane
  archived, signed and uploaded `0.262.3 (113)` (425 s, done 20:32:12) and read it back as processed (164 s, done
  20:34:59). The build number moved from 111 to 113 because two commits of the merge changed `frontends/native`,
  ec4e357 and 62d9d5d; there is no build 112. The notices read `testflight 0.262.3 processed (uploaded before this
  run; a version goes up once, a fix is the next PATCH)` and `testflight next 0.262.3 (113) processed`. The run
  ended green: 6 jobs passed and 8 skipped by rule.
- **Seen on `main`, the tenth run, both lanes** (run 43790686756, merge 2b31923, pull request 47, 2026-11-15 21:11
  EST; the merge carried v0.262.4, D291 P-OWNITEMS: cd50eea its ruling, 62b9b7b the release, 407c274 rule wording):
  the two gates went together (16 s today's, 10 s the beta's). Today's lane archived, signed and uploaded `0.262.4`
  (301 s, done 21:18:18) and read it back as processed (100 s, done 21:20:00). The beta's lane archived, signed and
  uploaded `0.262.4 (114)` (307 s, done 21:18:17) and read it back as processed (135 s, done 21:20:34). The build
  number moved from 113 to 114 on one commit, 62b9b7b, which changed `core`. The legs read `testflight 0.262.4
  processed` and `testflight next 0.262.4 (114) processed`. The run ended green: 8 jobs passed and 6 skipped by
  rule. Both lanes went up in one merge, each on its own jobs.
- **On Mario's phone, build 114** (his report, 2026-11-15, one sentence, no screenshot): "All same as today's", to
  the list the pager's session asked about on IA Next build 114 beside today's app at 0.262.4
  (`docs/decisions/swipe-deck.md`, the build 114 entry). Nothing differed, so nothing was fixed from it.
- **Seen on `main`, the eleventh run, the beta's lane alone** (run 43870419495, merge 691253e, pull request 48,
  2026-11-16 07:51 EST; the merge carried no version: 575f6a1, the double tap and the pager, 75ae30a, the opening,
  and three docs and rule wording commits; read and recorded by the next session, the session sheet's): the two
  gates went together (12 s today's, 10 s the beta's). Today's lane skipped its upload, as ruled: App Store
  Connect already holds `0.262.4`, and a version goes up once. The beta's lane archived, signed and uploaded
  `0.262.4 (116)` (521 s, done 08:06:44) and read it back as processed (132 s, done 08:08:58). The build number
  moved from 114 to 116 because two commits of the merge changed `frontends/native`, 575f6a1 and 75ae30a; there
  is no build 115. The notices read `testflight 0.262.4 processed (uploaded before this run; a version goes up
  once, a fix is the next PATCH)` and `testflight next 0.262.4 (116) processed`. The run ended green: 6 jobs
  passed and 8 skipped by rule.
- **On Mario's phone, build 116** (his report, 2026-11-16, one sentence, no screenshot): "Yep all good, can't
  reopen though not sure if that's just because you didn't build it out", to the double tap, the up and down
  pager, the opening, the close and Done, next one. Reopen is not built yet: it opens the session sheet, which
  starts with this session (`docs/decisions/swipe-deck.md`, the build 116 entry). Nothing was fixed from it.
- **Seen on `main`, the twelfth run, neither lane** (run 43958618007, merge 27a68d4, pull request 49, 2026-11-16
  16:17 EST; the merge carried one docs commit, 9c4707a, the migration's motion cut; read and recorded by the
  session sheet's second session): the two gates went together (12 s each). Both lanes skipped their uploads, as
  ruled: App Store Connect already holds `0.262.4`, and no commit of the merge changed `frontends/native`, `core`
  or `tests/semver.js`, so the beta's build stayed 116. The notices read `testflight 0.262.4 processed (uploaded
  before this run; a version goes up once, a fix is the next PATCH)` and `testflight next 0.262.4 (116) processed
  (uploaded before this run; a build goes up once, the next change to the app is the next build)`. The run ended
  green: 4 jobs passed and 10 skipped by rule.
- **Seen on `main`, the thirteenth run, the beta's lane alone** (run 43978885142, merge 612d762, pull request 50,
  2026-11-16 18:23 EST; the merge carried no version: 3b60455, Reopen opens the day's session sheet in the Expo
  app, and three docs and rule wording commits; read and recorded by the next session, the sheet's second. Run
  43978883963, named in that session's brief, is the Pages build of the same merge): the two gates went together
  (11 s today's, 12 s the beta's). Today's lane skipped its upload, as ruled. The beta's lane archived, signed and
  uploaded `0.262.4 (117)` (695 s, done 18:36:21) and read it back as processed (224 s, done 18:40:08). The build
  number moved from 116 to 117 on one commit, 3b60455, which changed `frontends/native`. The notices read
  `testflight 0.262.4 processed (uploaded before this run; a version goes up once, a fix is the next PATCH)` and
  `testflight next 0.262.4 (117) processed`. The run ended green: 6 jobs passed and 8 skipped by rule.
- **On Mario's phone, build 117** (his report, 2026-11-16, no screenshot): "1. yes its slides up 2. yes 3. yes 4.
  yes 5. yes all same as todays", to five steps on IA Next build 117: Reopen on a done lift, the sheet with its
  cards and set rows, the slider and the notes kept over Back and Reopen, Done and its undo with the pop-up, Skip
  and its undo. Nothing differed and no motion was named, so nothing was fixed from it
  (`docs/decisions/session-sheet.md`, the build 117 entry).
- **Seen on `main`, the fourteenth run, the beta's lane alone** (run 44185429056, merge 6e9b9bf, pull request 51,
  2026-11-17 16:59 EST; the merge carried no version: 272488b, the add sheet, remove, the Wildcard tag, the jog,
  the 1RM card and the day's note in the Expo app's session sheet, and three docs and rule wording commits; read
  and recorded by the next session, the cardio sheet's, which found the run still uploading and waited for it):
  the two gates went together (13 s today's, 14 s the beta's). Today's lane skipped its upload, as ruled. The
  beta's lane archived, signed and uploaded `0.262.4 (118)` (472 s, done 17:08:05) and read it back as processed
  (104 s, done 17:09:51). The build number moved from 117 to 118 on one commit, 272488b, which changed
  `frontends/native`. The notices read `testflight 0.262.4 processed (uploaded before this run; a version goes up
  once, a fix is the next PATCH)` and `testflight next 0.262.4 (118) processed`. The run ended green: 6 jobs
  passed and 8 skipped by rule.
- **On Mario's phone, build 118** (his report, 2026-11-17, no screenshot): "yep all good", to five steps on IA Next
  build 118: Reopen on a done lift, the add button beside the tags, the add sheet and a pick, the toast and the
  added card with its remove, the remove and its toast. Nothing differed and no motion was named, so nothing was
  fixed from it (`docs/decisions/session-sheet.md`, the build 118 entry).
- **Seen on `main`, the fifteenth run, the beta's lane alone** (run 44227254025, merge c54d41b, pull request 52,
  2026-11-17 22:00 EST; the merge carried no version: 95ea5f4, the run card's taps, the cardio sheet and the rest
  timer in the Expo app, and four docs and rule wording commits; read and recorded by the next session, Progress's,
  which found the run still uploading and waited for it): the two gates went together (10 s today's, 13 s the
  beta's). Today's lane skipped its upload, as ruled. The beta's lane archived, signed and uploaded `0.262.4 (119)`
  (525 s, done 22:10:19) and read it back as processed (134 s, done 22:12:36). The build number moved from 118 to
  119 on one commit, 95ea5f4, which changed `frontends/native`. The notices read `testflight 0.262.4 processed
  (uploaded before this run; a version goes up once, a fix is the next PATCH)` and `testflight next 0.262.4 (119)
  processed`. The run ended green: 6 jobs passed and 8 skipped by rule.
- **On Mario's phone, build 119** (his report, 2026-11-17, no screenshot): "All good, also I'm good with taking out the rest timer entirely, we'll be shifting to the Dynamic Island later, keep it in the PWA though since we can't use Dynamic Island on that one", to five steps
  on IA Next build 119: Record run on a run card, the wheels with Log and its toast, the sport picker and back, a
  done run's Reopen, the rest timer. Nothing differed and no motion was named, so nothing was fixed from it
  (`docs/decisions/session-sheet.md`, the build 119 entry). The rest of his line is D295
  (`docs/decisions/rest-timer.md`).
- **Seen on `main`, the sixteenth run, the beta's lane alone** (run 44299743222, merge b2e01ca, pull request 53,
  2026-11-18 07:00 EST; the merge carried no version: a3a5528, Progress in the Expo app with the floating rest
  timer out, and six tests, docs and rule wording commits; read and recorded by the next session, the run cards',
  which found the run still uploading and waited for it): the two gates went together (13 s today's, 12 s the
  beta's). Today's lane skipped its upload, as ruled. The beta's lane archived, signed and uploaded `0.262.4 (120)`
  (651 s, done 07:12:17) and read it back as processed (135 s, done 07:14:35). The build number moved from 119 to
  120 on one commit, a3a5528, which changed `frontends/native`. The notices read `testflight 0.262.4 processed
  (uploaded before this run; a version goes up once, a fix is the next PATCH)` and `testflight next 0.262.4 (120)
  processed`. The run ended green: 6 jobs passed and 8 skipped by rule.
- **On Mario's phone, build 120** (his report, 2026-11-18, no screenshot): "All good!", to eight things on IA Next
  build 120: the Progress tab, a chip for each of his three programs, the dot charts, Main Lifts with the Deadlift line, the Range Ladder, the journal's weeks folding, the estimator with the number pad over it, the archived program's bar with its trash and Cancel, and no rest timer on any tab. Nothing differed and no motion was named, so nothing was fixed from it
  (`docs/decisions/progress.md`, the build 120 entry).
- **Seen on `main`, the seventeenth run, the beta's lane alone** (run 44421421140, merge c632cd9, pull request 54,
  2026-11-18 18:31 EST; the merge carried no version: 95e66bc, the run cards drawn on the Expo app's Progress, and
  four tests, docs and rule wording commits; read and recorded by the next session, the program list's, which found
  the run still uploading and waited for it): the two gates went together (17 s today's, 13 s the beta's). Today's
  lane skipped its upload, as ruled. The beta's lane archived, signed and uploaded `0.262.4 (121)` (653 s, done
  18:43:13) and read it back as processed (103 s, done 18:44:58). The build number moved from 120 to 121 on one
  commit, 95e66bc, which changed `frontends/native`. The notices read `testflight 0.262.4 processed (uploaded
  before this run; a version goes up once, a fix is the next PATCH)` and `testflight next 0.262.4 (121) processed`.
  The run ended green: 6 jobs passed and 8 skipped by rule.
- **On Mario's phone, build 121** (his report, 2026-11-18, no screenshot): "All good", to the run cards on IA Next
  build 121: the four run cards his data draws (Long Run Ladder, Is Your Easy Actually Easy?, the recovery pace trend, the drift from plan), each title in its colour, the bold numbers in their colours, each chart whole to its edges, and Main Lifts' line charts where they were. Nothing differed and no motion was named, so nothing was fixed from it
  (`docs/decisions/progress.md`, the build 121 entry).
- **Seen on `main`, the eighteenth run, both lanes** (run 44427205622, merge 4009134, v0.263.0, the GPS chat's
  release, 2026-11-18 19:13 EST; not recorded here by the session that shipped it, so read from the run's own page
  by the rest sheet's session on 2026-11-19): the two gates went together (11 s today's, 20 s the beta's). Today's
  lane uploaded `0.263.0` (4m39s) and read it back as processed (1m50s). The beta's lane uploaded `0.263.0 (122)`
  (12m0s) and read it back as processed (2m45s). The gates' notices read `testflight 0.263.0 is not in App Store
  Connect yet; uploading` and `testflight next 0.263.0 (122) is not in App Store Connect yet; uploading`.
- **Seen on `main`, the nineteenth run, the beta's lane alone** (run 44658737804, merge c9407ed, pull request 56,
  2026-11-19 21:09 EST; the merge carried no version: dc08115, the program list in the Expo app, and ten tests and
  docs commits; read and recorded by the next session, the rest sheet's, which found the run still uploading and
  waited for it): the two gates went together (10 s today's, 12 s the beta's). Today's lane skipped its upload, as
  ruled. The beta's lane archived, signed and uploaded `0.263.0 (123)` (339 s, done 21:15:59) and read it back as
  processed (132 s, done 21:18:13). The build number moved from 122 to 123 on one commit, dc08115, which changed
  `frontends/native`. The notices read `testflight 0.263.0 processed (uploaded before this run; a version goes up
  once, a fix is the next PATCH)` and `testflight next 0.263.0 (123) processed`. The run ended green: 6 jobs passed
  and 8 skipped by rule.
- **On Mario's phone, build 123** (his report, 2026-11-19, two screenshots: today's 0.263.0 and IA Next 123 on the
  Programs tab): "Fonts looks different and the copy button doesn't work not sure if you just didn't build it in".
  The copy button is not built yet (drawn, no press; the row's third session). The look differed and was proved on
  the simulator before any change: the screen's name in a condensed face, square buttons, no glow, Build New
  Program under the last card. Fixed in the beta and measured against his own screenshot of today's, every line
  within a point (`docs/decisions/active-program.md`, the build 123 entry). On the phone with the next IA Next
  build.
- **Seen on `main`, the twentieth run, the beta's lane alone** (run 44762973071, merge aae4361, pull request 57,
  2026-11-20 10:24 EST; the merge carried no version: 89d067c, the Programs tab's look in the Expo app, and three
  tests and docs commits; read and recorded by the next session, the injury and travel one): the two gates went
  together (13 s today's, 11 s the beta's). Today's lane skipped its upload, as ruled. The beta's lane archived,
  signed and uploaded `0.263.0 (124)` (309 s, done 10:31:13) and read it back as processed (136 s, done 10:33:32).
  The build number moved from 123 to 124 on one commit, 89d067c, which changed `frontends/native`. The notices read
  `testflight 0.263.0 processed (uploaded before this run; a version goes up once, a fix is the next PATCH)` and
  `testflight next 0.263.0 (124) processed`. The run ended green: 6 jobs passed and 8 skipped by rule.
- **Seen on `main`, the twenty-first run, the beta's lane alone** (run 44768817087, merge 00cf155, pull request 58,
  2026-11-20 10:59 EST, 35 minutes after the twentieth; the merge carried no version: 66edde5, the rest day sheet and
  the mile nudge in the Expo app, and a docs commit; found still uploading by the injury and travel session, which
  waited for it): the two gates went together (11 s today's, 13 s the beta's). Today's lane skipped its upload, as
  ruled. The beta's upload job waited 5 minutes for a macOS runner (queued 11:00:54, started 11:05:56; GitHub's notice:
  "Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times"), then
  archived, signed and uploaded `0.263.0 (125)` (707 s, done 11:17:43) and read it back as processed (134 s, done
  11:20:00). The build number moved from 124 to 125 on one commit, 66edde5, which changed `frontends/native`. Both
  `testflight.mjs leg` lines, read after the run ended: `testflight 0.263.0 processed (uploaded before this run; a
  version goes up once, a fix is the next PATCH) (run 44768817087, 00cf155)` and `testflight next 0.263.0 (125)
  processed (run 44768817087, 00cf155)`. The run ended green: 6 jobs passed and 8 skipped by rule.
- **On Mario's phone, build 125** (his report, 2026-11-20, no screenshot): "All good", to four things on IA Next
  build 125: the Programs tab's look beside today's; on a rest day, Training anyway? and Log cardio; a session moved;
  a jog logged, edited and cleared. Nothing differed and no motion was named, so nothing was fixed from it
  (`docs/decisions/active-program.md` and `docs/decisions/rest-sheet.md`, the build 125 entries).
- **Seen on `main`, the twenty-second run, the beta's lane alone** (run 44861762294, merge c3d35dd, pull request 59,
  2026-11-20 22:33 EST; the merge carried no version: a13966a, Hurt? and Traveling? in the Expo app, and four tests
  and docs commits; read and recorded by the next session, the wizard's, after the run had ended): the two gates went
  together (10 s today's, 17 s the beta's). Today's lane skipped its upload, as ruled. The beta's lane archived,
  signed and uploaded `0.263.0 (126)` (582 s, done 22:44:44) and read it back as processed (132 s, done 22:46:59);
  its upload job started 3 s after its gate, with no wait for a runner. The build number moved from 125 to 126 on
  one commit, a13966a, which changed `frontends/native`. Both `testflight.mjs leg` lines, read at the wizard
  session's start: `testflight 0.263.0 processed (uploaded before this run; a version goes up once, a fix is the
  next PATCH) (run 44861762294, c3d35dd)` and `testflight next 0.263.0 (126) processed (run 44861762294, c3d35dd)`.
  The run ended green: 6 jobs passed and 8 skipped by rule.
- **On Mario's phone, build 126** (his report, 2026-11-20, no screenshot): "All good", to what the wizard's session
  put to him on IA Next build 126: Hurt? on a region and a tier, its chip, I'm back and its pop-up, the return
  week's chips and their ✕; Traveling? with its dates in the calendar, and its chip; the race date moved and put
  back; the copy button and a paste. Nothing differed and no motion was named, so nothing was fixed from it
  (`docs/decisions/injury-overlays.md`, `docs/decisions/this-week.md` and `docs/decisions/active-program.md`, the
  build 126 entries).
- **Seen on `main`, the twenty-third run, the beta's lane alone** (run 44946737852, merge ebbc374, pull request 60,
  2026-11-21 15:31 EST; the merge carried no version: 9b5e165, the wizard and Generate in the Expo app, and four
  tests and docs commits; read and recorded by the next session, the cardio goals step's, after the run had ended):
  the two gates went together (10 s today's, 12 s the beta's). Today's lane skipped its upload, as ruled. The beta's
  lane archived, signed and uploaded `0.263.0 (127)` (734 s, done 15:45:03) and read it back as processed (102 s,
  done 15:46:47); its upload job started 3 s after its gate, with no wait for a runner. The build number moved from
  126 to 127 on one commit, 9b5e165, which changed `frontends/native`. The run ended green: 6 jobs passed and 8
  skipped by rule. Six merges followed it before that session began (pull requests 61 to 66, runs 45525634337,
  45536449002, 45542355976, 45736787059, 45739735100 and 45744024374): none carried a commit that changed
  `frontends/native`, `core` or `tests/semver.js` (`git log ebbc374..origin/main` on those paths prints none), and
  each skipped both uploads, so 127 stayed the beta's newest build. Both `testflight.mjs leg` lines, read at the
  cardio goals session's start: `testflight 0.263.0 processed (uploaded before this run; a version goes up once, a
  fix is the next PATCH) (run 45744024374, f702836)` and `testflight next 0.263.0 (127) processed (uploaded before
  this run; a build goes up once, the next change to the app is the next build) (run 45744024374, f702836)`.
- **On Mario's phone, build 127** (his report, 2026-11-26, no screenshot; `docs/decisions/angular-screens.md`, the
  wizard's build 127 entry). First: "i cant click specifics events for the cardio goals and the reset button doesnt
  click". A goal takes no press on 127, as that session left it. Reset was tried on the simulator with 127's code
  and in the simulator's Safari on a field set as today's: it presses on both, and with the day already today
  nothing on the screen changes on either. He was then given eight checks with what each should show, and
  answered: "from your equipment to lifting focus it goes from 2/6 to 4/6 and the reset button button doesnt clear
  it from the calender pop up then makes the start date text block blank, the rest is good besides what i just
  said". Both are today's app's own behaviour, held equal by the beta, and neither is ruled or fixed. The rest (the
  door, Continue and Back, the rest days' floor and its toast, the name, the pick, Generate and its figure, This
  Week on the new program, the race path's sports opening and shutting) is good, and he named no jump back to the
  first step after a calendar pick.
- **Seen on `main`, pull request 67's run, the beta's lane alone** (run 46008968268, merge b927039, 2026-11-27
  08:39 EST; the merge carried no version: 6c6da29, the wizard's cardio goals step in the Expo app, and four tests
  and docs commits; read in the session that built it, after the run had ended): the two gates went together (12 s
  today's, 10 s the beta's). Today's lane skipped its upload, as ruled. The beta's lane archived, signed and
  uploaded `0.263.0 (128)` (360 s, done 08:46:31) and read it back as processed (129 s, done 08:48:42); its upload
  job started 2 s after its gate. The build number moved from 127 to 128 on one commit, 6c6da29, the only one of
  the merge that changed `frontends/native`, `core` or `tests/semver.js` (`git log f702836..b927039` on those paths
  prints it alone). The run ended green: 6 jobs passed and 8 skipped by rule. Both `testflight.mjs leg` lines, read
  after the merge: `testflight 0.263.0 processed (uploaded before this run; a version goes up once, a fix is the
  next PATCH) (run 46008968268, b927039)` and `testflight next 0.263.0 (128) processed (run 46008968268, b927039)`.
- **On Mario's phone, build 128** (his report, 2026-11-27, no screenshot; `docs/decisions/angular-screens.md`, the
  cardio goals step's entry): "All good in IA 128". He was asked to start a new program, pick Race / Event, press a
  goal, type its fields, open the race date, pick a day, press Reset, then Continue and Generate. He named nothing
  to fix. His question before it, on being handed the next chat's prompt ahead of the check ("What's the point of
  me doing this on my phone when you give me the next prompt already? I feel like that's bad workflow"), is now a
  rule (CLAUDE.md, Session rhythm step 6: the prompt waits for his word on a build the merge uploaded).
- **Seen on `main`, pull request 68's run** (run 46028068491, merge d1fa083, 2026-11-27 10:47 EST; the merge carried
  no version and one docs commit, 8f68d74): both lanes skipped their uploads as held, `0.263.0` and `0.263.0 (128)`.
  The run ended green: 4 jobs passed and 10 skipped by rule.
- **Seen on `main`, pull request 69's run, the beta's lane alone** (run 46051140015, merge 4d13ee7, 2026-11-27
  13:39 EST; the merge carried no version: 08726ce, Random Workout in the Expo app, and two tests and docs commits;
  read in the session that built it, while it ran and after it had ended). Today's lane skipped its upload, as
  ruled. The beta's lane archived, signed and uploaded `0.263.0 (129)` (done 13:55:20) and read it back as
  processed (done 13:57:33). The build number moved from 128 to 129 on one commit, 08726ce, the only one of the
  merge that changed `frontends/native`, `core` or `tests/semver.js` (`git rev-list --count` on those paths at
  4d13ee7 prints 129). The run ended green: 6 jobs passed and 8 skipped by rule. Both `testflight.mjs leg` lines,
  read after it ended: `testflight 0.263.0 processed (uploaded before this run; a version goes up once, a fix is
  the next PATCH) (run 46051140015, 4d13ee7)` and `testflight next 0.263.0 (129) processed (run 46051140015,
  4d13ee7)`.
- **On Mario's phone, builds 128 and 129** (2026-11-27, two screenshots; `docs/decisions/angular-screens.md`, the
  cardio goals entry, and `docs/decisions/wildcard.md`, the Expo entry). On 128, given after the merge: he could
  not put the keyboard away after typing a mile time in the wizard; fixed in the chat that built it, for the
  beta's next build. On 129, Random Workout, three things, none a fault of the build: Complete draws no check on
  the calendar (D64: a Wildcard is never a completion); the calendar showed no Wildcard mark, on a program that
  starts ten days on (today's own: off the program's calendar a Wildcard counts and stamps no day); and a
  Wildcard marked done cannot be undone (today's own: only Reset, which clears the whole counter). His word on the
  rest of build 129, once each was read to him: "Good push!" (2026-11-27). Random Workout is seen on his phone,
  and the keyboard fix was pushed on that word.
- **Seen on `main`, pull request 70's run, the beta's lane alone** (run 46062522849, merge 93cd85f, 2026-11-27
  15:16 EST; the merge carried no version: e5d89aa, the wizard's keys in the Expo app, and three docs commits; read
  by the next session, after it had ended). Today's lane skipped its upload, as ruled. The beta's lane archived,
  signed and uploaded `0.263.0 (130)` (done 15:27:14) and read it back as processed (done 15:30:31). The build
  number moved from 129 to 130 on one commit, e5d89aa, the only one of the merge that changed `frontends/native`,
  `core` or `tests/semver.js` (`git rev-list --count` on those paths at 93cd85f prints 130). The run ended green:
  6 jobs passed and 8 skipped by rule. Both `testflight.mjs leg` lines, read after it ended: `testflight 0.263.0
  processed (uploaded before this run; a version goes up once, a fix is the next PATCH) (run 46062522849,
  93cd85f)` and `testflight next 0.263.0 (130) processed (run 46062522849, 93cd85f)`.
- **On Mario's phone, build 130** (his report, 2026-11-27, no screenshot; `docs/decisions/angular-screens.md`, the
  cardio goals step's entry): "All good!". The wizard's keyboard closes by the blue check and by a drag. He named
  nothing to fix.
- **Seen on `main`, pull request 72's run, the beta's lane alone** (run 46096340908, merge b48f1c4, 2026-11-27
  21:05 EST; the merge carried no version: cd307ce, the Bugs tab in the Expo app, and five docs and tests commits;
  read by the next session, after it had ended). Today's lane skipped its upload, as ruled. The beta's lane archived,
  signed and uploaded `0.263.0 (131)` (done 21:17:45) and read it back as processed (done 21:19:59). The build
  number moved from 130 to 131 on one commit, cd307ce, the only one of the merge that changed `frontends/native`,
  `core` or `tests/semver.js` (`git rev-list --count` on those paths at b48f1c4 prints 131). The run ended green:
  6 jobs passed and 8 skipped by rule. Both `testflight.mjs leg` lines, read after it ended: `testflight 0.263.0
  processed (uploaded before this run; a version goes up once, a fix is the next PATCH) (run 46096340908,
  b48f1c4)` and `testflight next 0.263.0 (131) processed (run 46096340908, b48f1c4)`.
- **On Mario's phone, build 131** (his report, 2026-11-27, no screenshot; `docs/decisions/data-backup.md` and
  `docs/decisions/angular-screens.md`, the Bugs tab's entries): "All good on 131, got Sent ✓". The Bugs tab as
  today's: Look, Save a backup, Load a backup with its question, Load it, the report kept across tabs, the engine
  check. The bug form takes a report from the beta. He named nothing to fix.
- **Seen on `main`, pull requests 73 and 74, both lanes held** (read 2026-11-28 by the rest island's session, after
  both runs had ended). Pull request 73 (run 46111488110, merge e9fdd0c, 2026-11-28 00:18 EST) carried docs
  commits alone: phase 4's measure and cut, and Mario's GO. Pull request 74 (run 46154862677, merge fa88061,
  2026-11-28 09:28 EST) carried the two rule wording commits, 6830317 and 1600ad9. No version moved and nothing
  under `frontends/native`, `core` or `tests/semver.js` changed, so each run's two gates passed and its four upload
  and processed jobs were skipped, as ruled: nothing new reached the phone. Both runs ended green. Both
  `testflight.mjs leg` lines, read after the second: `testflight 0.263.0 processed (uploaded before this run; a
  version goes up once, a fix is the next PATCH) (run 46154862677, fa88061)` and `testflight next 0.263.0 (131)
  processed (uploaded before this run; a build goes up once, the next change to the app is the next build) (run
  46154862677, fa88061)`. The session's prompt named run 46111488110 and one commit on `dev` ahead of `main`;
  pull request 74 had merged since, and `dev` held nothing ahead of `main` at session start.
- **Seen on `main`, pull request 75, both lanes held** (read 2026-11-28 by the run recorder's session, after the
  run had ended). Pull request 75 (run 46168564029, merge 861d06b, 2026-11-28 12:05 EST) carried four docs commits
  alone, 3e481a9, eafb125, a99617a and 5977e7e: the rest island's measure, the rest timer put off until after the
  migration (D295 amended) and one rule wording. No version moved and nothing under `frontends/native`, `core` or
  `tests/semver.js` changed, so the run's two gates passed and its four upload and processed jobs were skipped, as
  ruled: nothing new reached the phone. The run ended green: 4 jobs passed and 10 skipped by rule. Both
  `testflight.mjs leg` lines, read after it: `testflight 0.263.0 processed (uploaded before this run; a version
  goes up once, a fix is the next PATCH) (run 46168564029, 861d06b)` and `testflight next 0.263.0 (131) processed
  (uploaded before this run; a build goes up once, the next change to the app is the next build) (run 46168564029,
  861d06b)`. **Its push landed without a green 60-second check, on Mario's word:** the check hit its limit four
  times with no test red while another chat used the simulator (his prompt to this session, 2026-11-28). The
  branch held docs alone. CI's run on that push and this run on `main` are the proof it has.
- **Seen on `main`, pull request 76: IA Next 0.263.0 (133), the first build with Swift of its own that does
  something** (read 2026-11-28 by the run recorder's session, after the run had ended). Pull request 76 (run
  46182443209, merge d8bc8b0, 2026-11-28 14:40 EST) carried the Run recorder in the Expo app: the `ia-gps` module,
  two permission strings and the location background mode in the app's Info.plist (`docs/decisions/gps-recording.md`).
  The build number is the lane's count: 133 commits changed `frontends/native`, `core` or `tests/semver.js`. The run
  ended green: 6 jobs passed and 8 skipped by rule. Today's lane was held (the version did not move). The beta's
  lane archived, signed, uploaded and was read back as processed **under the two profiles and five secrets as they
  stood**: the Info.plist lines asked nothing of signing, as measured. Both `testflight.mjs leg` lines, read after
  it: `testflight 0.263.0 processed (uploaded before this run; a version goes up once, a fix is the next PATCH)
  (run 46182443209, d8bc8b0)` and `testflight next 0.263.0 (133) processed (run 46182443209, d8bc8b0)`.
- **On Mario's phone, build 133** (his report, 2026-11-28, no screenshot; `docs/decisions/gps-recording.md`):
  "All good". The Run recorder as today's, from the Bugs row and from a run card. He named nothing to fix.
- **Seen on `main`, pull request 77** (read 2026-11-28 by the recording screen's measure): run 46194296328, merge
  c724e4f, docs commits alone. Both lanes held: `testflight 0.263.0 processed (uploaded before this run; a version
  goes up once, a fix is the next PATCH) (run 46194296328, c724e4f)` and `testflight next 0.263.0 (133) processed
  (uploaded before this run; a build goes up once, the next change to the app is the next build) (run 46194296328,
  c724e4f)`. IA Next stays at 133.
- **Seen on `main`, pull request 78** (read 2026-11-28 by the live bar's mockup session): run 46226019841, merge
  8ddcee1, docs commits alone (the recording screen's measure and D272 Amendment 3). Both lanes held: `testflight
  0.263.0 processed (uploaded before this run; a version goes up once, a fix is the next PATCH) (run 46226019841,
  8ddcee1)` and `testflight next 0.263.0 (133) processed (uploaded before this run; a build goes up once, the next
  change to the app is the next build) (run 46226019841, 8ddcee1)`. IA Next stays at 133.

## D347 P-REALID: the Expo app takes The Asylum's bundle id and its lane, and today's lane ends (the cutover)

- **Date:** written 2026-12-11 (`chat/cutover`). **Ruled by:** Mario, 2026-12-01, on the cutover's measures
  (`tests/measure/cutover_bundle-move.md`): "yeah move it" (`MIGRATION.md` section 6, decision 20), and "Concur" to
  1.0.0 at the cutover (decision 1). **Amends:** D288 (the beta's own lane and record) and D282 (the iOS 15 floor).
  **Bump:** MAJOR, 1.0.0 (decision 1; asked again 2026-12-12, "MAJOR, 1.0.0"). **Shipped:** v1.0.0,
  merged 2026-12-12 as pull request 104 (main a520fa7, pipeline run 49000532579), tagged `v1.0.0`; The Asylum 1.0.0 (143) processed, on his phone the same day.
- **The finding (measured 2026-12-01, read again 2026-12-11):** two apps, two bundle ids, two records, two lanes.
  The update keeps an app's container only under one bundle id, so the Expo app reaches his phone as The Asylum only
  by taking `com.bigyerr.ironasylum`. Until phase 5's delete step core's version, the `ia-version` meta and
  `config.xml` still move together (decision 2), so a Cordova lane left on would upload a Cordova 1.0.0 to the record
  the Expo app now uses. **Build numbers (asked 2026-12-11, Apple's Technical Note TN2420, Version Numbers and Build
  Numbers):** for an iOS app a build number must be unique, and rise, inside one version's train only, and may be
  used again in another. The record's earlier builds are numbered as versions (`0.263.0`), each in its own train;
  1.0.0 starts a new train, so the Expo lane's count is taken there. App Store Connect itself was not asked: the
  first upload is the proof.
- **What changes:**
  1. **The Expo app is The Asylum.** Its bundle id is `com.bigyerr.ironasylum`, its name The Asylum, its icon
     today's (no NEXT band), its widget `com.bigyerr.ironasylum.RestTimerWidget` (still empty, decision 19). Where
     the app names itself to the athlete it says The Asylum: the Health steps of the watch setup, the Run recorder's
     ask, and the bug report's context line, whose `url` is the real bundle id.
  2. **The Expo lane uploads to The Asylum's record,** signed with `IOS_PROFILE_APP` and `IOS_PROFILE_WIDGET` (and
     the five shared secrets). **A build goes up once** (D288) is from now The Asylum's rule: the build number is
     still the count of commits that changed `frontends/native`, `core` or `tests/semver.js`, and TestFlight shows
     `1.0.0 (<count>)`. The lane's job names (`next TestFlight (gate)`, `(upload)`, `(processed)`) and its notice
     title (`TestFlight next`) stay until the delete step, so nothing is renamed in the pipeline or the deploy
     picture in the same commit that moves the id.
  3. **Today's lane ends.** Its gate skips on every run, before it reads a secret or asks App Store Connect
     anything, with the notice `testflight skipped: today's lane ended at the cutover (D347); The Asylum goes up from
     the Expo lane`. Its upload and processed jobs stay in the file, never reached, and go with the Cordova project
     at the delete step. The last Cordova build is 0.263.0, which stays in TestFlight's previous builds: the way
     back (phase 5 step 4). **A version goes up once** (Post-v0.251.1) ends with the lane; `config.xml` still
     carries core's version, and nothing uploads it.
  4. **The simulator.** `frontends/native/scripts/ios.mjs` installs `com.bigyerr.ironasylum` and refuses any other
     id, as it refused any but the beta's.
  5. **Mario's hands, before the merge:** HealthKit with background delivery ticked on the App ID
     `com.bigyerr.ironasylum` and `IOS_PROFILE_APP` made again (the Expo app asks for HealthKit, which today's
     profile does not allow); whoever tests IA Next added to The Asylum's TestFlight group.
  6. **The floor rises** from iOS 15 (D282) to 16.4 (Expo SDK 58) for The Asylum. A phone below it keeps 0.263.0.
  7. **IA Next's record is left idle.** Its builds expire 90 days after upload. `IOS_PROFILE_NEXT_APP` and
     `IOS_PROFILE_NEXT_WIDGET` are read by nothing; deleting them is Mario's, any time.
- **What deliberately does not change:** nothing is deleted (the Cordova project, its `native (iOS simulator)` job,
  the Angular app and the page all stay until the delete step); the page and what Pages serves; what any program
  prescribes; the Expo app's screens and its store's format; the permission strings; the widget's emptiness; the
  certificate and the API key. The web view's storage under `Library/WebKit` is neither read nor cleared (decision
  11). No rest timer (decision 19) and no edge swipe back (D349, `swipe-back.md`).
- **What a phone's data does on the update** (`cutover_bundle-move.md` section 4): the Expo app's store starts
  empty and opens Programs; the athlete loads a backup; the recorder's raw runs cross by the update, not by the
  backup; Location and Motion stay granted; Health is asked again; a running rest timer ends with the app.
- **Expected values** (typed by hand): the bundle id `com.bigyerr.ironasylum`; the widget's
  `com.bigyerr.ironasylum.RestTimerWidget`; the name `The Asylum`; the Expo lane's secrets the five shared and
  `IOS_PROFILE_APP`, `IOS_PROFILE_WIDGET`; today's gate: no upload, the notice above, with every secret set and
  with none; the bug report's context ending `url: com.bigyerr.ironasylum`.

## D347 as built (v1.0.0, 2026-12-12)

- **Where:** `frontends/native/app.config.js` (the id, the name, the slug `iron-asylum`, the icon, which is the repo
  root's `apple-touch-icon.png` byte for byte; `scripts/make-icon.py`, which drew the NEXT band, is gone);
  `scripts/ios.mjs` (`SIM_ID`); `scripts/testflight.mjs` (`NEXT_SECRETS` is today's seven; the HealthKit refusal names
  the real App ID and `IOS_PROFILE_APP`); `.github/workflows/pipeline.yml` (the three `next TestFlight` jobs read
  `IOS_PROFILE_APP` and `IOS_PROFILE_WIDGET`; no line names `IOS_PROFILE_NEXT_`); `frontends/app/scripts/testflight.mjs`
  (`LANE_ENDED`, `ENDED_NOTICE`; the gate asks nothing while it is true); `src/bugs/bugs-screen.ts` (`APP_ID`, the
  context's `ua`), `src/watch-import/watch-setup-model.ts` (`APP_NAME`), `src/run-recorder/RunRecorder.tsx`
  (`ASK_TITLE`); `frontends/native/README.md` (the cutover's steps for Mario's hands); CLAUDE.md (Versioning, Native,
  rhythm step 7).
- **The record's name in App Store Connect is Deepseat** (Mario, 2026-12-12: "deepseat is what i called the first
  version of the app"). "The Asylum's record" in this file is that record, of `com.bigyerr.ironasylum`; the lane
  finds it by bundle id.
- **Decisions the build made:** the Xcode project is named from the app's name, `TheAsylum`; the lane's job names and
  notice title keep `next`; `IA_NEXT_BUILD` keeps its name (it is the lane's own variable).
- **Seen on the simulator** (`tests/measure/cutover_rehearsal-run.md`, section 2): the Expo build installed over the
  Cordova build as an update, the web view's storage and the raw runs untouched, the widget
  `com.bigyerr.ironasylum.RestTimerWidget` built in. **Not seen:** the signed archive and the upload, which first run
  on `main`; the counted build number on The Asylum's record (Apple's TN2420 says it is taken).
- **Tests:** `tests/unit/native-shell.test.ts` (the id, the name, the Cordova app's id and name, the widget, the
  simulator's guard, no code naming the beta's id or the web view's storage, the icon), `tests/unit/native-testflight.test.ts`
  (the seven secrets, the archive's ids, the HealthKit refusal), `frontends/app/test/unit/testflight.test.ts` (the
  ended lane), `tests/unit/native-bugs-tab.test.ts`, `native-watch-setup.test.ts`, `native-run-recorder.test.ts` (the
  words). Each changed assertion is red on 0.263.0's tree.

## Seen on `main`, pull request 104: The Asylum 1.0.0 (143), the first build of the Expo app on the real record (2026-12-12)

- Pipeline run 49000532579, merge a520fa7 (2026-12-12 11:55 EST), ended green: Pages, the deploy proof, both gates,
  the Expo lane's upload and its processed job passed; the PR jobs and today's upload and processed jobs were
  skipped by rule. Both `testflight.mjs leg` lines, read after it: `testflight skipped: today's lane ended at the
  cutover (D347); The Asylum goes up from the Expo lane (run 49000532579, a520fa7)` and `testflight next 1.0.0 (143)
  processed (run 49000532579, a520fa7)`. Live read 1.0.0, Pages built a520fa7.
- **The signed archive and the upload ran for the first time under the real id** with the profile Mario made again
  that morning (`IOS_PROFILE_APP`, HealthKit ticked on the App ID) and today's widget profile as it stood.
- **The build number question is answered by the upload:** App Store Connect took the counted build number 143 under
  1.0.0 on a record whose earlier builds are numbered as versions, as Apple's TN2420 says.
- **On Mario's phone, the same day** (his words, no screenshot): the update installed over the old app from
  TestFlight; the backup he saved that morning loaded ("loaded, all good"); the recorder's list held his past runs
  ("runs are there"). He had kept no copy of the backup on the phone: the file was handed back to him from the
  worktree's `temp/` and loaded from Files. The seven days of phase 5 step 4 run from 2026-12-12.

## D347 at the delete step: today's lane leaves the pipeline (v1.3.0, 2026-12-14)

- **What changed:** today's three TestFlight jobs (`TestFlight (gate)`, `(upload)`, `(processed)`), the Cordova
  compile proof (`native (iOS simulator)`), the Pages build and the deploy proof (`deploy proof (Pages)`) are gone from
  `.github/workflows/pipeline.yml`, with the Cordova project and `frontends/app/scripts/testflight.mjs`. The Expo lane's
  gate no longer waits on the deploy proof. Its script stopped importing the old app's: the App Store Connect token
  and the processing verdict it read from there are its own (`frontends/native/scripts/testflight.mjs`, `ascToken`,
  `processingVerdict`), and the release signing it archives with moved to `frontends/native/scripts/signing.mjs`
  (`tests/unit/native-signing.test.ts`, the 14 tests of the old app's release signing).
- **What does not change:** the Expo lane's job names (`next TestFlight ...`) and notice title (`TestFlight next`),
  which the deploy picture's leg reads; the seven secrets; a build goes up once (D288). Renaming them is left for a
  session of its own, since the leg reads the newest run on `main` by name.
- **Mario's hands:** the branch protection of `main` names `native (iOS simulator)` among its required checks. That job
  is gone, so a pull request waits on it until he takes it off the list (GitHub, Settings, Branches).
- **Released:** v1.3.0 (the delete step).
