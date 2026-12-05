# Watch import: what the beta needs to read a watch's run out of Apple Health (D292, measured 2026-11-29)

Read only, Post-v0.263.0, on `dev` c22ce5e, no build. D292 with its three amendments and the second look
(`docs/decisions/watch-import.md`) read against the beta as it stands (`frontends/native`, core). The counts on Mario's
backup come from a scratch copy of the simulator's store of IA Next (the beta's own copy of his backup, D289), read by a
script kept in the scratchpad; counts only, no name, date, note or load (CLAUDE.md, Security). The simulator's store was
copied aside first and only the copy was read; its hash did not change.

## A. What the beta has, and what the build adds

- **Has:** Expo 58.0.25, React Native 0.88.1, two local modules (`modules/ia-gps`, `modules/ia-spike`), the widget
  target, and Info.plist lines for the recorder (location while in use, Motion & Fitness, the location background mode).
  **No** HealthKit code, package, string or entitlement anywhere in `frontends/native` (0 mentions).
- **The package D292 picked** (`MIGRATION.md` phase 4): `@kingstinct/react-native-healthkit`, 16.2.0 on npm today, which
  asks for `react-native` 0.79 or later and `react-native-nitro-modules` 0.35 or later (0.37.2 on npm). Both fit the beta's
  React Native. Installed with `npm install --save-exact` in `frontends/native` (CLAUDE.md, Pipeline: the borrowed folder
  removed first).
- **Info.plist, one line:** `NSHealthShareUsageDescription`, the read string iOS shows on its sheet. Nothing is written to
  Health (Amendment 3: "We read runs only. Nothing is written to Health."), so no `NSHealthUpdateUsageDescription` and no
  write type is asked for. Proposed words, in the recorder's voice: "The Asylum reads the runs your watch saves to
  Health, so they fill your run cards. It stays on this phone." (The build's to settle; Copy rule.)
- **Entitlements, two:** `com.apple.developer.healthkit` (true) and `com.apple.developer.healthkit.background-delivery`
  (true), so HealthKit can wake the app for a new workout (Amendment 1, When it reads). Background delivery needs no
  `UIBackgroundModes` entry. These are the beta's first entitlements; the recorder's lines are Info.plist only.
- **The read types, three:** workouts, walking and running distance, and workout routes (Amendment 3, step 1). Routes are
  asked for now so iOS's sheet is shown once; nothing reads them until stage 3's map.
- **When it reads:** at launch, on coming back to the front, and on a background wake. The beta has no listener for
  coming back to the front outside the recorder (`AppState` is named in `run-recorder/RunRecorder.tsx` alone), so the
  build adds one where the app's shell launches the program. A background wake has no screen: the read launches the
  program as This Week does (`liveProgram`, `this-week/week-screen.ts`) before it places a run.

## B. What Mario does before the build (a profile that allows HealthKit still signs a build that does not ask for it)

1. developer.apple.com, Identifiers, the App ID `com.bigyerr.ironasylum.next` (not the RestTimerWidget one): tick
   **HealthKit**, Save. Its two boxes, Clinical Health Records and Background Delivery: Background Delivery only, if the
   page offers it apart (not confirmed which way the page shows it today).
2. Profiles: make `Asylum Next App Store` again, as `frontends/native/README.md` Part 4 steps 1 to 5 (the same
   certificate), and download it. The old one is shown as invalid once the App ID changes.
3. GitHub, Settings, Secrets and variables, Actions: replace `IOS_PROFILE_NEXT_APP` with the new file, as Part 5 step 1
   and 2 (`base64 -i ~/Downloads/Asylum_Next_App_Store.mobileprovision | pbcopy`, then Update secret).
4. The widget's profile (`IOS_PROFILE_NEXT_WIDGET`) and today's app's lane do not change (D288).

In that order it is safe at any time: the next merge's IA Next build signs under the new profile whether or not it asks
for HealthKit. The other order fails: a build that asks for HealthKit under the old profile does not sign, and the beta's
lane goes red on `main` (`tests/measure/native-phase4_pieces.md`).

## C. The one phone check D292 asks first

Amendment 2's second look proved the distance (a Walking + Running Distance entry from COROS), not the workout. The build
reads COROS's workouts and the distance inside each; if COROS writes no workout, the import moves to COROS's MCP and the
ruling goes back to coach. Seen before the build, it costs one screenshot instead of a build:

- **The screenshot:** the Health app, Browse, Activity, Workouts, Show All Data, the last run recorded on the watch alone,
  opened. It shows whether a workout from COROS is there at all, its source (COROS), its kind (Outdoor Run or Indoor
  Run: the indoor mark the import reads), and its distance. On the Health app after Mario's update, Browse has no
  Activity list: search Workouts, then Show All Data.
- **Answered 2026-11-29:** a workout from COROS, type Running, with its distance; its duration equals COROS's workout
  time. Health stays the route (`docs/decisions/watch-import.md`, the workout check). A paused run is still to be seen.

## D. Which run card fields the import fills, and through which writer

- **The writer** is the hand log's: `persistLog(session, form, dose, true, now)` (`day-detail/sheet-writes.ts`), the
  page's `persistLogFields`, as the recording screen's Save will be (`tests/measure/native-recording-screen_today.md`,
  section B). It snapshots the day, writes the entry again from the form, derives what the dose derives, writes, and
  settles the day's parts. It needs a session (the store, the launched program, the week, the day) and a form; the form
  is the day's own as a draw leaves it (`formOf`: the stored effort and notes carried, untouched), with the nodes of the
  dose's kind set from the watch.
- **By the dose's kind** (`doseFromCardio`, `day-detail/sheet-readers.ts`; `cardioFields`):

| The dose | Nodes the import sets | What the writer adds |
|---|---|---|
| `time` | `log_run_mins`, `log_run_dist` | `run_pace` derived, `M:SS/mi` |
| `dist` | `log_run_dist`, `log_run_mins` | `run_pace` derived, `M:SS/mi` |
| none (a race plan's Speed Run) | `log_run_dist`, `log_run_pace` (typed `M:SS`) | nothing |

- **A correction to D292's expected values, not to its rule.** D292 types "no `run_pace`" for a time dose, and the same
  for its two runs on one date. The hand log's writer derives the pace on every live write (`doseDerived`: 2,700 s over
  4.66 mi is 579.40 s, "9:39/mi"), and D292 rules that the import writes through that writer and that an imported entry
  is one the hand log could have written. So the entry holds `run_pace` "9:39/mi" as a typed one does, and the build's
  expected values carry it. D292's read back pace (9:39) is that same value.
- **A rest day** writes through the rest sheet's writer (`applyRestCardio`, `rest-sheet/rest-writes.ts`): `restLog.run`
  with `mins` and `dist` as numbers, the day's other records kept, no effort.
- **What the import keeps beside the log.** The ids of the workouts it has handled (D292 item 4, Amendment 1 item 4) are
  a key of their own, not a field on the entry: `LogEntry` has 16 fields and its shape check reports any other
  (`core/src/domain/log.ts`, `shape.ts`), and `persistLog` would drop one on the next edit. The same key can hold what
  each import wrote, so **From your watch** shows while the entry's run fields still equal it, and an edit drops the line
  by itself (D292 item 5) with no field added. The key is an `ia_` key, so the beta's backup carries it (D297); it holds
  ids and numbers, no token (the Health route has none).
- **Words D292 lists no reason for:** a skipped run (15 on the active program of the copy, below). D292's Not placed
  reasons are three; a skipped day needs a fourth, such as **You skipped this run.**

## E. Which day a Health workout lands on

- The workout's `startDate`, as the phone's local date, is the day; its week and weekday are the inverse of core's
  `_progDayDate` (`state-overlays.ts`): calendar days from the Monday of the start's week, by `setDate`. A date before
  the start (`dayBeforeStart`) or after the last week is on no card (D292's expected values: a start of 2026-09-09 puts
  2026-11-20 on `w11_fri`).
- **Not by This Week's week count.** `currentWeek` (`this-week/week-readers.ts`, the page's `calcCurrentWeek`) divides
  milliseconds by a day. Across the clocks going forward a day is 23 hours, and the floor puts the day in the week
  before. On a 12 week program started the Monday two weeks before the clocks go forward (America/New_York), **10 of 84
  dates** fall in another week by the millisecond count than by the calendar, and **all 10 are Mondays**: every Monday
  after the change. An import that used it would write a Monday's run a week back. This is the open item of section 6
  decision 12 (the Monday after the clocks go forward); the import's finder counts calendar days and does not wait on it.
  Across the clocks going back the floor holds: on the copy, 0 of 98, 0 of 84 and 0 of 35 dates disagree on the three
  programs, one of which spans the change.

## F. On the copy of Mario's backup (three programs, counts only)

| | The active one (a race plan, 14 weeks) | A live one beside it (a test plan, 12 weeks) | An archived one (5 weeks) |
|---|---|---|---|
| Runs | 55 | 36 | 36 |
| D292 fills: a whole outing | 32 (by time 17, by distance 15) | 24 (by distance 20, by time 4) | 18 (by distance) |
| D292 fills: a race plan's Speed Run (miles and pace) | 23 | 0 | 0 |
| Not filled: a dose by reps | 0 | 10 | 9 |
| Not filled: a Long Interval | 0 | 1 | 3 |
| Not filled: Continuous High Intensity (no key) | 0 | 1 | 6 |
| Of the fillable runs: a run field already held | 21 | 8 | 5 |
| skipped | 15 | 3 | 2 |
| Done tapped with no run field | 8 | 4 | 0 |
| swapped to another sport | 1 | 3 | 0 |
| Rest days | 28 (1 holds `restLog.run`) | 24 (2 hold it) | 18 (1 holds it) |

- **Continuous High Intensity** is the older grid's name for the Long Interval's block (the engine names it so for a
  ride and a swim today, `nrc-race-bike-swim.ts`; the run's block is `Long Interval (LI)` with dose key `chi`). Its run
  doses on the copy carry no key, so the build excludes by key and, where a stored grid carries none, by the name. It
  never meets the import on the copy: it is on the two programs that are not active.
- **The import reaches none of these runs.** It reads only the active program and never a day before the day it is
  connected (D292 item 2). On the copy, at most one run of the active program is left ahead of this measure. Mario's
  phone may hold a newer program than the simulator's copy (his report on IA Next 129 named one that starts later), so
  the exit gate's run on the watch alone lands on whatever program is active on his phone then.
- **The recording screen's Save is not built** (the next session, D272 items 3 to 5), so no entry on the copy, or
  anywhere, comes from a phone recording.

## G. When the same run was recorded twice, or logged by hand

- **Logged by hand first:** the day holds a run field, and the import writes nothing: **Not placed. You logged this run
  already.** (D292 items 3 and 4). A rest day holding `restLog.run` the same.
- **Logged by hand after the import:** the hand log rewrites the entry (`persistLog`), and From your watch goes once the
  fields differ (section D). The workout's id stays handled, so the import never writes it again.
- **Recorded on the phone, Saved first:** the day holds the phone's fields, and the import writes nothing, as a hand log.
- **Recorded on the phone, the watch lands first.** Health holds a COROS run about 15 s after it ends (Amendment 2's
  second look), and HealthKit can wake the app for it, so the watch can fill the card while the recorder's summary is
  still open. D292 and D272 do not say what Save does then: write over the watch's numbers, or keep them. **A coaching
  call** (section H).

## H. What this opens for Mario

1. **The phone recorded the run and the watch filled its card first: does Save put the phone's numbers in?**
   Recommended: yes, Save writes over an import (never over a hand log, which D272 rules for). The athlete chose to
   record the run and to keep it, the phone's entry carries the run's file (its map and splits, the next session's file
   id), and the end is the same whichever arrives first. Against: the watch is the reference the gate measures the
   phone against (D292 call 3; the track: watch +0.96%, phone +1.38%), so its numbers are the better ones.
   **Answered 2026-11-29:** the watch's numbers win, whichever arrives first (D292 Amendment 4).
2. **The cut:** the read alone, or with the guided setup, and where the setup card and Your watch go, with the Profile
   page after.

## I. Read again against the code as it stands (2026-12-04, `dev` c5e9f4a, before the read was built)

Read only. Since this report was written the recording screen was built in two sessions (pull requests 91 and 92).

- **Section A, when it reads:** the shell now listens for the return to the front (`App.tsx`, the live bar's
  `readLive`), so the import's read joins a listener that exists. No screen reads on a background wake, as before.
- **Section D, the writer:** `persistLog` carries a recording's file id (`run_gps`) through every rewrite, and
  `parkSport` parks it with the run's fields. An import over a phone's Save therefore keeps the file with no code of
  its own.
- **Section F, last line:** Save is built (`run-recorder/record-writes.ts` `saveRun`). The kept run is `ia_run_day`,
  held from the moment the module names the run until it is saved or deleted.
- **Section G and Amendment 4, what the entry does not hold.** The entry carries the file's id, not the recording's
  numbers. "An entry with a file id and fields equal to the recording's" is told by reading the run's file back
  through the recorder's module (`GpsBridge.read`, core's `gpsSummary`) and deriving the fields as Save derives them
  (`runLogFields`). A file that is gone, or a build with no recorder, leaves the entry the athlete's.
- **Amendment 4, the watch first:** `saveRun` writes the recording's numbers into the form's nodes whatever the entry
  holds, so Save needs one branch: on a card the watch filled, the nodes go back to the ones drawn from the entry.
- **Two runs on one date, handed over one at a time.** Health wakes the app about 15 s after each run ends, so the
  second run of a date can land after the first is written. D292 item 3 lists "an earlier import" among what is not
  written, and rules that two runs on one date are one run. Read together, the second is added to the first while
  the entry is still what the first import wrote (`docs/decisions/watch-import.md`, the read built).
- **The package:** `@kingstinct/react-native-healthkit` is 16.2.0 on npm and `react-native-nitro-modules` 0.37.2, as
  section A read them. Its plugin takes `NSHealthUpdateUsageDescription: false`, which leaves the write string out. **Refuted by the first
  upload (pipeline run 47442018885):** App Store Connect refuses a build that links HealthKit and has no write string,
  so the plugin is handed one that says nothing is written; section A's "no `NSHealthUpdateUsageDescription`" falls
  with it. The app still asks to share no type.
- **Asked of Mario:** whether the three steps of section B are done. The build does not wait on the answer; the merge
  does.
