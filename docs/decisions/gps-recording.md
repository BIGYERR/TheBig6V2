# GPS recording: the iOS app records a run, checked against the watch

## D267: P-GPSTEST, the iOS app records a test run by GPS, and a script checks it against the watch (v0.255.0)

- **Date:** ruled 2026-10-31. **Ruled by:** the main session in the coach hat; Mario concurred 2026-10-31 ("Concur"),
  with the plugin in its own folder and CLAUDE.md's Native line reworded to match ("Approve the wording").
  **Bump:** MINOR, v0.255.0 (Mario). **Shipped:** v0.255.0.
- **The ask (Mario):** "integrate some GPS tracking so we are rocking nice like strava" (2026-10-27); "i use a coros
  pace 4 to track my runs and want to record the run on my phone to compare while we do testing, unless we can build it
  super accurate first time up ... one day id like to be able to sync with coros and other watchs" (2026-10-28);
  "Start stage 1" (2026-10-31).
- **The measure** (`tests/measure/gps-recording_seams.md`, read 2026-10-31 on v0.254.0):
  - The app has no location code (0 files mention `geolocation`, `CLLocation` or `watchPosition`).
  - The iOS app's Bugs tab is the Angular `ia-bug-report` component; the page on Pages draws its own. A row on the
    component reaches the iOS app only, and `index.html` does not change.
  - `ia-island` already opens the share sheet for a file the page makes (D264).
  - Background location is two Info.plist keys, no capability on the signing profile, so TestFlight's secrets stay as
    they are. A run Live Activity would change the RestTimerWidget extension.
  - One raw fix is 127 bytes as a JSON line, 457,200 bytes an hour at one fix a second. Every log lives in
    localStorage today.
  - The repo is public. A track shows where a run starts and ends.
  - The watch's laps carry each effort's distance and pace (Monday's tempo: six reps 8:31 to 8:46 per mile, the tempo
    9:25 per mile). The Pace 4's FIT record rate is not read yet.
- **The coaching argument.** The log captures the free dimension and the pace derives from it. A recorder that is 3%
  long writes a pace 3% too fast into every chart that reads the log, the next program's seed included. So stage 1
  records beside the log, never into it. It earns its way onto the run card by matching a known distance, and the
  watch is the second opinion, not the truth: a 400 m track is the truth. And no number is guessed: a filter the
  recorder needs is set from measured runs, so stage 1 ships with none beyond what iOS itself flags.

- **What changes (the iOS app only):**
  1. **The recorder** (a new plugin, `plugins-src/ia-gps`, Swift). Start asks for location while the app is in use,
     then records every fix iOS delivers: best accuracy, no distance filter, activity type fitness, never paused by
     iOS. It keeps recording with the screen locked or the app in the background, under the blue location pill. Each
     fix is written to a file the moment it arrives (Application Support), so a crash or iOS closing the app keeps the
     run up to that second. Pause and Resume are marks in the same file. Finish closes it.
  2. **Record raw, judge later.** The file keeps what iOS reports, unfiltered: time, latitude, longitude, altitude,
     horizontal and vertical accuracy, speed and its accuracy, course and its accuracy. Every judgement runs in
     TypeScript in `core/src/gps/` over the raw file, so a filter retuned later reruns on every run already recorded.
  3. **The math** (`core/src/gps/`). Distance by haversine on the IUGG mean Earth radius, 6,371,008.8 m. A fix iOS marks
     invalid (negative horizontal accuracy) is dropped. Time between Pause and Resume counts toward elapsed time, not
     moving time, and the gap a pause spans adds no distance. A mile split falls at 1,609.344 m, its time interpolated
     between the two fixes either side. Nothing else in stage 1: no accuracy cut, no speed ceiling, no smoothing.
  4. **The test screen, Run recorder** (a row on the Bugs tab, iOS only). It shows the GPS state with the accuracy iOS
     reports, then time, distance in miles to two places, average pace, the pace of the mile in progress, and the
     splits so far. Buttons: Start, Pause, Resume, Finish. After Finish: the summary, the splits, Share (a GPX file
     through the share sheet) and Delete. Past test runs list newest first. No current pace: a current pace needs a
     smoothing window, and the comparison sets that window.
  5. **The comparison** (`tests/measure/gps-recording_watch-compare.js`, run on the Mac). It reads the phone's GPX and
     the watch's FIT file of the same run and prints each one's distance and the difference, the mile splits side by
     side, and how far apart the tracks sit (median and worst, each phone fix against the watch's position at the same
     second). The reference run: four laps of a 400 m track in lane 1, 1,600 m, where both devices are judged against
     the known distance.
  6. **A FIT reader** (`core/src/gps/fit.ts`) for the comparison: the file header, definition and data messages, and
     the record messages' time, position (semicircles), distance and speed. The app reuses it when it reads watch runs.

- **Copy (the athlete reads it).** Bugs tab row: **Run recorder**, note "Test GPS against your watch. Runs stay on this
  phone." Screen: "Waiting for GPS." until the first fix, then "GPS ±8 m" with iOS's accuracy. Buttons Start, Pause,
  Resume, Finish, Share, Delete; the delete asks "Delete this run? It cannot come back." The location prompt: "The
  Asylum records your route while you run. It stays on this phone."
- **What deliberately does not change:** the run card, the log (`ia_logs_` and every other localStorage key),
  Progress and the program. A test run is not a logged run; typed entry stays the record. HALF_MANNY and the lattice do
  not move. `index.html` changes only in its version meta. The rest timer's Live Activity and its widget extension
  stay as they are: no run Live Activity in stage 1. No COROS sign in, no Apple Health, no audio cues. **No track ever
  enters the repo:** phone exports and watch files live in the scratchpad or the gitignored `temp/`, and the comparison
  prints distances and times, never a coordinate.
- **Blast radius:** the iOS app only: one row on the Bugs tab, one new screen, one new plugin and its two Info.plist
  keys. Every goal, focus and calendar prescribes what it did.
- **Tests (each fails on v0.254.0, where none of this exists):**
  - `tests/unit/gps-recording.test.ts` (`@ia/core`): two fixes one degree of latitude apart on a meridian are
    111,195.08 m apart (6,371,008.8 × π ÷ 180); a fix with negative horizontal accuracy adds no distance; time between
    Pause and Resume counts in elapsed time and not moving time, and the pause's gap adds no distance; on a straight
    meridian track at a constant speed the first mile split lands at 1,609.344 m ÷ that speed; the GPX holds one
    `trkpt` per valid fix with its time and a new `trkseg` after each pause.
  - `tests/unit/fit-file.test.ts` (`@ia/core`): a FIT file built byte by byte from the FIT protocol (header, one
    definition for the record message, two records) reads back as the typed time, position, distance and speed; a
    file whose CRC is wrong is refused.
  - `frontends/app/test/unit/run-recorder.test.ts`: the Bugs tab shows the Run recorder row only when the plugin is
    present; the screen walks waiting, recording, paused and finished with the buttons each state shows; distance
    prints in miles to two places and pace as m:ss per mile.
  - The native compile is CI's `native (iOS simulator)` job. On the simulator a route played by `xcrun simctl
    location` records and prints its splits (seen, reported, not a test).
- **Recommendation.** Ship it as stage 1, by itself: it is the instrument the later stages are tuned with. The
  strongest case against: a test screen is plumbing on a tab the athlete sees. It is one row, iOS only, and the app has
  one athlete; it moves onto the run card in stage 2.
- **Later, not ruled (no D-codes):** stage 2 the run card (Start on the card fills miles and time; a run Live Activity;
  a chime at the prescribed time or distance; a warning past "Do not run faster than"); stage 3 the map and splits on
  the day and Progress; stage 4 speed sessions effort by effort, after D258; stage 5 COROS: watch runs into the card,
  the day's run onto the watch; Apple Health for other watches.
- **Built (v0.255.0), the form the ruling left open:** the Bugs tab row reads **Run recorder**, its note, and one
  **Open** button. The screen opens over the tab bar with **‹ Back**; Back from a finished run returns to the start, and
  Back from the start or from a live run closes the screen (a live run keeps recording). The screen turns location on
  when it opens, so the GPS line reads iOS's accuracy before Start, and off again when it closes unless a run is
  recording. Its numbers read **Miles**, **Avg pace** and **This mile** (the pace of the mile in progress), and the
  splits list under **Splits**; past runs list under **Past runs** in the phone's own short date and time, "Nov 1 at 12:26 AM · 0.25 mi · 1:42" on iOS 26. Fixes iOS
  delivers during a pause are written raw like every other and count for nothing, so the GPX leaves them out. A run iOS
  ended without a finish mark reads as finished at its last line. The plugin skips iOS's "location unknown" error,
  which is iOS still looking. Shared files are named `asylum-run-<local date>-<hhmm>.gpx`.
- **Proved (v0.255.0):** the FIT reader read the Pace 4's file of one tempo run (93,169 bytes, 2,185 records, one a second
  but for one 20 s gap) and matched COROS's own summary: session 5,640.39 m, timer 36:24, 15 laps, the first 1,028.58 m
  in 420 s. The comparison, fed the watch's own track as the phone, read the tracks 0.0 m apart and the splits within
  1.3 s. On the simulator (iPhone 17 Pro, iOS 26.5, the debug build), a straight route played north at 4 m/s recorded
  through a screen lock: 84 fixes one a second, 4 m each, 4.006 m/s; the screen read the file back on unlock, finished at 1:42 and 0.25 mi, and shared `asylum-run-2026-11-01-0026.gpx` (101 points). Early in a run the average pace reads slow (85 s in, 6:51 against 6:42 played): the second before the first fix and the second since the last one count with no distance yet. The first runs against the watch decide whether that needs a ruling.

## D272 P-RECORDRUN: This Week records the run, and the deck holds no run cards (ruled 2026-11-08, Mario's answers at the end)

- **Date:** 2026-11-05. **Ruled by:** the main session in the coach hat, on Mario's picks the same day: hero draft A
  ("i like A lets try that one out"), the recording screen as R2 with R3's splits underneath ("i concur"), and "we dont
  need any cardio cards if we are going with A since the cardio and lift blocks are seperate and we are placing the
  record button on it". Awaiting Mario on the calls at the end. **Bump:** Mario picks at the build (MINOR recommended:
  a new capability, no program output moves). **Shipped:** items 1, 2, 6 and 7 as Amendments 1 and 2 left them in v0.258.0 (2026-11-08, with D276: the run card and the lift card, Record run opening D267's recorder); items 3 to 5 (R2 over R3, Save, the gate) are built in the Expo app alone (Post-v0.263.0, 2026-12-03, its first session's entry near this file's end), and the live bar and "Back to your run" in its second session (Post-v0.263.0, 2026-12-04, the entry at this file's end). This is D267's stage 2.
- **The designs:** the canvas "This Week hero drafts" (https://claude.ai/artifact/1km7jKQuQTDrdVQ71roHaH), board A
  (clickable, the recorder inside it) and boards R2 and R3; week 10 Friday of HALF_MANNY.
- **The measure (2026-11-05, on v0.255.2):**
  - D267 is on `main` since v0.255.0. No phone run against the watch is saved yet: `tests/measure/` holds the
    comparison script and no report, so the track test D267 names has not been recorded.
  - A run's log entry is the three fields the hand log writes: `run_mins`, `run_dist` and `run_pace`
    (`log-entries.ts`: `doseFromCardio` reads the dose and its target, `doseDerived` derives the pace; the prescription
    owns the fixed dimension, the log captures the free one).
  - HALF_MANNY's 56 runs: 28 Recovery Runs name a target pace and a mile ceiling ("Do not run faster than"), 26 dosed by
    time and 2 by distance; 13 of the 14 Long Runs name an average ceiling ("Average no faster than") and run as a
    progression; 14 Speed Runs (10 intervals, 3 tempo, 1 fartlek) name
    several zones, no one ceiling and no dose; Race Day has a target and no ceiling. Every Recovery Run and Long Run
    carries its target and ceiling in the dose the engine emits (`dose.tgt` 800 s and `dose.cap` 760 s on HALF_MANNY).
  - The agreed deck (P-DECK, `docs/decisions/swipe-deck.md`) carries three things on its run card: run first (call 9),
    the hand log (call 11) and Can't run? (call 12, which ruled D249). The cool down after the run (call 14) is its own
    card.
- **The coaching argument.** The run is a different job from the lift: outside, on a clock, the phone in a pocket. One
  block that owns the run and the button that records it keeps the run whole; a run card inside a lift deck splits the
  run from its record. D267's argument still holds: a recorder that reads long writes a pace too fast into every chart
  that reads the log, the next program's seed included. So a recorded run reaches the log only after the recorder has
  matched a known distance.
- **What changes:**
  1. **This Week's hero splits the day (draft A).** A training day with a run shows a run block and a lift block in one
     card, in the day's order (`_liftFirst`: on a race plan the run first, "Run first" and "Then lift"). The run block
     prints the run's name, its dose and target as chips, the ceiling line from the session text, and **Record run**.
     The lift block prints the lift's name, its first movement and the count, and **Start lift**, which opens the deck
     (P-DECK answer 3). One button glows (D263): Record run until the run is saved, then Start lift. A saved run shows
     a check with its miles, time and pace; the day closes when both are done. A lift only day shows the lift block
     alone, a run only day the run block alone. A rest day keeps its hero (D224).
  2. **Two quiet links sit under Record run:** Log by hand, which opens the run's log as call 11 has it (the plan strip,
     the Time and Miles wheels, the pace against the target, Did a different activity?, Log), and Can't run?, which
     opens call 12's sheet (move it to a later day marked good, careful or bad, or skip it; D249 as ruled).
  3. **The recording screen is R2 over R3.** Full screen from Record run: the state and the GPS accuracy at the top
     (D267's words); a ring around the time that fills toward the dose (time for a time dose, miles for a distance
     dose) with the dose under it; Miles and Avg pace; the pace guard; the splits table, one row a mile, the mile in
     progress live; Pause, Resume and Finish. **The pace guard reads only what the session names:** a mile ceiling and
     a target (the 28 Recovery Runs) put the pace of the mile in progress against both; an average ceiling (the 13 Long
     Runs) puts the average against it and the target; Race Day shows its target only; a Speed Run, which has no dose, shows
     no guard. The guard reads `dose.cap` and `dose.tgt`, never the session text. The splits table's
     "vs" column shows only when the session names a target. Minimize keeps recording, puts a live bar on This Week, and
     Record run reads "Back to your run" with the time.
  4. **Finish shows the summary:** time, miles, average pace, the splits, an Effort slider 1 to 10 (untouched stores
     nothing, D219), Save to the day, Share (the GPX, D267) and Delete (D267's confirm). **Save writes the run's log
     entry through the writer the hand log uses:** `run_mins` the moving time in minutes to two places, `run_dist` the
     miles to two places, `run_pace` derived as the hand log derives it. A recorded entry is edited like a typed one.
     The track stays a file on the phone (D267); the entry keeps the run's file id, so a later stage can draw its splits
     and its map.
  5. **The gate.** Save to the day appears once the recorder has passed the track test D267 set: four laps of a 400 m
     track in lane 1, the phone within 2% of 1,600 m (32 m), and one road run whose phone distance is within 2% of the
     watch's. Until then the summary offers Share and Delete and says the run is kept for the comparison, and Log by
     hand stays the log. The result is written to `tests/measure/gps-recording_track-test.md`.
  6. **Where Record shows:** the iOS app only, when the `ia-gps` plugin is present (D267's rule for its row); the page on
     Pages keeps Log by hand. Runs only: a ride, a swim or a row block shows Log by hand and no Record.
  7. **The deck holds no cardio cards (amends P-DECK).** Calls 9, 11 and 12 move from the deck's run card to the hero's
     run block, as items 1 and 2 say. Call 14's cool down stays a deck card, so a run day whose only lift work is the
     cool down opens a deck of that one card. The day sheet (P-DECK answer 3) keeps the run's log for review and edits.
- **Does not change:** what any program prescribes (HALF_MANNY and the lattice do not move); the log's fields and their
  format (a recorded run is an entry the hand log could have written); D267's recorder math, and the Run recorder row on
  the Bugs tab, which stays the test bench until the gate passes; the rest day hero and its jog log (D223, D224); the
  deck's lift cards, rounds, rest day card and journal.
- **Not in this stage (later, no D-codes):** a run Live Activity on the lock screen; a chime at the dose and a warning
  past the ceiling; the map (stage 3); effort by effort on speed sessions (stage 4, after D258).
- **Tests (each fails on v0.255.2, where none of this exists):**
  - `tests/unit/gps-recording.test.ts` (`@ia/core`): the guard's kind from hand typed doses: `{k:'time', mins:45, tgt:800, cap:760}` gives the
    mile guard at 760 and 800, `{k:'dist', mi:8, tgt:800, cap:760}` on a Long Run the average guard, no dose none; the log fields for 2,700 s moving over 3.379 mi are `run_mins` 45.00 and `run_dist` 3.38, with the pace the
    hand log derives for them.
  - `tests/integration/this-week-hero.test.ts`: on HALF_MANNY week 10 Friday the hero prints a run block with Record run
    before a lift block with Start lift; Thursday prints no Record; a saved run moves the glow to Start lift; with no
    plugin there is no Record and Log by hand remains.
  - `frontends/app/test/unit/run-recorder.test.ts`: the guard shows for a mile ceiling, the average for an average
    ceiling and nothing for a Speed Run; Save stays hidden until the gate passes; an untouched Effort stores nothing.
  - The deck's own tests when it is built: a run and lift day's deck holds no cardio card.
- **Order:** builds after the deck (P-DECK), or in one release with it, since item 7 changes the deck. The gate's test
  run can happen any time before; stage 1 is already on the phone.
- **Calls for Mario:** (1) the gate in item 5, at 2%; (2) Speed Runs record whole run totals with no guard until stage
  4; (3) rides, swims and rows keep Log by hand with no Record.
- **Correction (2026-11-05, before Mario's answer):** the measure first said the Long Runs carry no target, read off
  `doseFromCardio`'s parse of the session text. The doses the engine emits carry `tgt` and `cap` on all 28 Recovery
  Runs and 13 of the 14 Long Runs, and Race Day carries `tgt` alone, so the guard reads the dose, and the test of a
  text reader became a test of the guard's kind. Found while building the full week prototype.

## D272 Amendment 1: two cards on This Week, and no Log by hand under Record (Mario, 2026-11-06)

- **Date:** 2026-11-06. **Ruled by:** Mario, on the canvas board "Your design, wired" (his This Week redesign from another
  chat, `week-screen-mockup.dc.html` with `WEEK_SCREEN_REDESIGN.md`, wired to D272): "we are splitting the cardio from
  the run on the hero page lets make sure we do that, and take out the "log by hand" under the record"; and earlier the
  same day, of the rest day's two actions, "Keep them as links". No new D-code. **Shipped:** v0.258.0 (2026-11-08), but Can't run? (D249), which builds next.
- **What changes in D272:**
  1. **Item 1: the run and the lift are two cards**, not two blocks in one card. The run card comes first: the day,
     the run's name, its dose and pace, the coaching line, Record run. The lift card follows: "Then lift" (or "After the
     run" for the cool down), the lift's name, its first movement and the count, and Start lift, an outline button until
     the run is saved and the accent button after it (one glow, D263). A lift only day and a run only day show one card.
     A card that is done shows a done row with its own Reopen, so the run and the lift reopen apart.
  2. **Item 2: Log by hand comes off the hero.** Can't run? stays, alone, under Record run. The hand log keeps its home
     on the day sheet (P-DECK answer 3), for review and edits; item 5's "Log by hand stays the log" until the gate passes
     now means that log.
  3. **Rest days keep Training anyway? and Log cardio** as two small links under the rest card, where the redesign's
     spec had no button.
  4. A ride, a swim or a row has no Record (call 3 of D272), so its card's button opens the hand log for that sport.
- **Open:** where a run done without the phone (a treadmill, the watch alone) is logged from This Week now that Log by
  hand is off the run card. The main session recommends a quiet "Ran without the phone?" link on the recorder before
  Start, which opens the same hand log.

## D272 Amendment 2: Record run opens out of the run card, Lift first at 420 ms (Mario, 2026-11-08)

- **Date:** 2026-11-08. **Ruled by:** Mario, on the canvas's THE MOCKUP (Version 54, four styles at four speeds, with
  Record run growing out of its card beside Start lift): "i like the lift first at 420 ms". No new D-code.
  **Shipped:** v0.258.0 (2026-11-08), but the live bar, which comes with R2 over R3.
- **What changes in D272:** the recorder no longer appears at once. Record run opens it out of the run card with the
  same motion as the deck, P-DECK call 16 (`docs/decisions/swipe-deck.md`), whose numbers are the ones to build: drawn
  at the card first under a copy of it, the card lifts for 168 ms, opens over 420 ms (588 ms in all), closes over
  357 ms, and reduced motion opens and closes at once. Here the copy is the run card's top: the day, the run's name in
  the card's own size, and its dose line; the recorder's ground is the screen's ground.
- **Every way out closes into the run card:** Minimize and Back, Save, Keep for the test, and Delete (its confirm sheet
  goes first, then the recorder closes). Save's done row and its toast land after the close, so the card the recorder
  shrinks into is the card the run was saved to.
- **The live bar** (a run still going, the recorder minimized) opens the recorder the same way from the bar itself,
  with no card copy.
- **Does not change:** the recorder's screens, D267's track test gate, and D272's three open calls.

## D272: Mario's answers to the three calls and the open item (2026-11-08)

- **Date:** 2026-11-08, Post-v0.257.0. **Ruled by:** Mario, "Concur with all four", each the main session's
  recommendation, after he asked for them in plain words. No new D-code. D272 is ruled with these answers.
- **Call 1, the gate:** Save to the day appears only once the recorder has passed D267's track test at 2%: four laps of
  a 400 m track in lane 1 within 32 m of 1,600 m, and one road run within 2% of the watch. Until then a recorded run is
  kept on the phone and shared as a GPX file, and the run is logged by hand on the day sheet. (The case against: until
  the track test is run, Record run cannot fill in the log.)
- **Call 2, Speed Runs:** the recorder records a Speed Run's whole run (time, miles, average pace, mile splits) and shows
  no pace guard until stage 4 (effort by effort, after D258). (The case against: interval paces are not checked live.)
- **Call 3, rides, swims and rows:** no Record; their card's button opens the hand log for that sport (Amendment 1,
  item 4). (The case against: a GPS ride could work, but only running has been checked.)
- **The open item of Amendment 1, a run done without the phone:** a quiet **Ran without the phone?** link on the recorder
  before Start, which opens the day's hand log. The day card's top also opens the day sheet (`docs/decisions/this-week.md`,
  D276). (The case against: one tap more than a link on the run card.)
- **How it builds:** v0.258.0 (D276, `docs/decisions/this-week.md`) puts the run card, the lift card and Record run on
  This Week; Record run opens D267's recorder out of the run card with Ran without the phone? on it. The recording
  screen as R2 over R3, Save behind the gate, the live bar and "Back to your run" build next, then Can't run? (D249),
  in their own releases (Mario, 2026-11-08, "Screen now, rest next").
- **Where items 3 to 5 build (Mario, 2026-11-22, "Phase 4, once"):** the recording screen as R2 over R3, Save behind
  the gate, the live bar and "Back to your run" are built once, in the Expo app, in the migration's phase 4
  (`MIGRATION.md`), and never in today's app. The session recommended it after the first run on v0.263.0: built now,
  they would be built twice, and the climb (D296) is not settled. The case against: until phase 4 a recorded run does
  not fill the day's log, so runs are logged by hand. No new D-code: the items and their words are unchanged, only
  where they are built.

## D272 Amendment 3: the two kinds of run D272 did not measure (Mario, 2026-11-28)

- **Date:** 2026-11-28, Post-v0.263.0. **Ruled by:** Mario, each on the main session's recommendation in the coach
  hat, put to him one at a time after the recording screen's measure (`tests/measure/native-recording-screen_today.md`,
  sections B and C). No new D-code: D272's guard and Save keep their words for the kinds it named.
- **The finding.** D272 measured HALF_MANNY and ruled four kinds of guard. On the copy of Mario's backup, on the grid
  the beta's launch draws, 16 of 127 runs carry a ceiling, all on the active race plan. A test plan (NSW) carries a
  target and no ceiling on every steady and tempo run (the engine writes a ceiling for the base plan's easy runs only),
  and a race plan's trained days keep a grid built before the engine wrote the ceiling. 40 runs on the copy name a
  target and no ceiling outside Race Day.
- **Call 1, the guard on a run with a target and no ceiling:** **"Yes, target only".** The guard shows the target
  only, against the average pace, as Race Day's does, with no "Too fast": there is no ceiling to be too fast against.
  (The case against: on an easy run a target
  shown as one to hold may pull the pace up.)
- **Call 2, Save on a run whose hand log has no time field:** **"Yes, as recommended".** A run with no dose (the
  Speed Runs, 23 on the active race plan) saves Miles (`run_dist`) and its average pace as the hand log's own two
  fields (`run_pace` typed `M:SS`, as that log stores it), and no time: `persistLog` writes the entry again from the
  form, so a `run_mins` the form does not show would be written back as '' on the first edit. A run dosed by reps
  (`reps_dist`, `reps_time`; 10 on the copy, the test plans' intervals) shows no guard and offers no Save, and its
  summary says to log the reps by hand, until stage 4 (effort by effort, D272 call 2). (The case against: a Speed
  Run's whole time does not reach the log, and an interval run cannot be saved from the recorder.)
- **Does not change:** D272's four kinds (a mile ceiling and a target, an average ceiling and a target, Race Day's
  target, no dose no guard), Save's fields on a run dosed by time or distance (`run_mins` and `run_dist` to two
  places, `run_pace` derived as the hand log derives it), and every program.
- **Tests (when built, hand oracles in `tests/unit/gps-recording.test.ts`):** `{k:'dist', mi:3, tgt:800}` on a steady
  run gives the target guard at 800 with no ceiling; `{k:'reps_dist', reps:6, m:400, tgt:500}` gives no guard and no
  Save; no dose gives no guard and log fields of `run_dist` and a `M:SS` `run_pace` with no `run_mins`.
- **Shipped:** built in the Expo app, Post-v0.263.0 (2026-12-03, the recording screen's first build session, the entry at this file's end); merged as pull request 91 (main a291b67), IA Next 136.

## D272 Amendment 4: the live bar's look, above the tab bar and quiet (Mario, 2026-11-29)

- **Date:** 2026-11-29, Post-v0.263.0. **Ruled by:** Mario, on THE MOCKUP (Version 57: four places, None, Above tabs,
  In tab bar and Top, two looks, Quiet and Signal, and a Live bar demo that records, minimizes, pauses, resumes and
  opens the recorder from the bar), choosing the main session's recommendation, Above tabs and Quiet, by a screenshot
  of the board. No new D-code: item 3's bar and Amendment 2's opening keep their words, and this sets the look.
- **A correction to the measure.** `tests/measure/native-recording-screen_today.md` section F said the board drew no
  live bar. It drew a draft, a pill above the tab bar ("Recording · Sat · 12:34 · Open", `showLive`), which the
  search missed under another name. Version 57 reworked that draft into the four places.
- **Place:** the bar floats above the tab bar, its sides in line with the tab bar's (12 from the screen's edges in
  the beta) and its foot 12 above the tab bar's top. It shows on every tab while a run is recording or paused with the
  recorder minimized, and nowhere else. The case against, as put: it covers the foot of the last card, so This Week's
  room under the cards (`TAB_ROOM`, 96) grows by 64 while it shows (the bar's 52 and the 12 above the tab bar); the other tabs take
  the same room.
- **Size:** 52 high, corners 26, padding 18 on the left and 14 on the right, 12 between its two halves. Left: the dot
  (9 across) or, paused, a pause mark (two bars 3 by 11, 3 apart), then 10 on, the state word at 15 bold, then 10 on,
  the run's name at 15 semibold, cut with an ellipsis when long. Right: the moving time at 17 heavy, tabular figures,
  then 6 on, a chevron 8 by 13 at a stroke of 2.
- **Words:** "Recording" or "Paused", the run's name as the card shows it (Recovery Run), and the moving time as the
  recorder's own (M:SS, H:MM:SS past an hour; it stops while paused). No other words: no "Open", no day. Its
  accessibility label: "Back to your run. Recording, 12:34." The whole bar is the button.
- **Colours (Quiet, in the Track look, D263):** the bar takes the tab bar's own ground, edge and shadow (`nav`,
  `navEdge`, `0 10px 30px rgba(0,0,0,0.18)`), so it reads as the tab bar's sibling by day and by night (the board,
  drawn at night, used #262626 on #0B0B0B). The dot is `signal`, the only orange on the bar. The state word and the time are
  `text`; the run's name, the chevron and the pause mark are `muted`. Paused changes only the dot to the pause mark.
- **Motion:** the bar comes in once the recorder's close has ended: 240 ms, from 8 below and clear to in place,
  easing cubic-bezier(.05,.7,.1,1). The dot pulses to 35% and back every 1.2 s. A press scales it to 0.98. A tap opens
  the recorder out of the bar with Amendment 2's numbers (lifts 168 ms, opens 420 ms) and no card copy; the bar is gone
  while the recorder is open, and Minimize closes the recorder into the run card (Amendment 2) and brings the bar in
  again. Reduced motion: no entry motion, no pulse, and the recorder opens and closes at once.
- **Does not change:** item 3's card button, "Back to your run · 12:34" on the card whose run is going, and no
  Can't run? while it records; the recorder's screens; Amendments 2 and 3; every program.
- **Tests (when built, hand oracles):** the bar shows for `recording` and `paused` with the recorder minimized and for
  no other state; its words for a run named Recovery Run at 754 s are "Recording", "Recovery Run", "12:34", and paused
  "Paused" with the same time; 3,725 s reads "1:02:05"; the room under This Week's cards is 96 with no bar and 160 with it.
- **Shipped:** built in the Expo app, Post-v0.263.0 (2026-12-04, the recording screen's second build session, the entry at this file's end); merged as pull request 92 (main eef11f6), IA Next 137.

## D293 P-GPSSMOOTH: the recorder counts a fix only once it stands 10 m from the last one kept (proposed 2026-11-17, revised the same day, concurred 2026-11-18)

- **Date:** 2026-11-17 and 2026-11-18, Post-v0.262.4. **Ruled by:** the main session in the coach hat, on the two test
  runs Mario ran for D272's gate. First proposed as a 9 fix mean with no distance under 0.5 m/s; revised the same day,
  before Mario concurred, when he asked whether speed matters and the measure showed the mean depends on it. Mario
  concurred with the revised rule on 2026-11-18, his one condition that the code names the rule in its own words.
  **Bump:** MINOR, v0.263.0, with D296 (Mario: "MINOR 0.263.0, both"). **Shipped:** v0.263.0.
- **The ask (Mario):** "damn i didnt do the 400m track thing but here is what the app got, STRAVA got and you can look up
  what my COROS watch got that day" (2026-11-15, the road run); "think we need anything else to make sure the phone is
  accurate or what?"; the track run; "yeah write it up"; then "hmm does speed matter at all? like would it
  work for cycling and things like that?" and "do you not have any other running apps or code that have solved this
  problem already? this cant be a new problem".
- **The measure** (`tests/measure/gps-recording_track-test.md` and `tests/measure/gps-recording_speed.md`, their
  scripts beside them; the runs' GPX and FIT files are not committed):
  - **The track (4 laps of lane 1, 1,600 m).** As the recorder counts today, the phone read 1665.9 m for the whole
    recording (+4.12%) and 1641.8 m for the run alone (+2.61%). Lap by lap: 407, 407, 409 and 409 m. Standing, it
    counted 13.2 m in the 37 s before the run and 10.9 m in the 68 s after. The watch read 1613.0 m over the run
    (+0.81%) and logged positions only while moving.
  - **The road run.** Over the 3,596 s both recorded, the phone read 9182.1 m against the watch's 9034.0 m
    (+1.64%).
  - **The signal was good.** iOS's accuracy on the track: median 2.2 m, worst 7.4 m.
  - **The first proposal, withdrawn.** Each fix the mean of 9, no distance under 0.5 m/s: 1613.4 m (+0.84%) on the
    track and -0.96% against the watch on the road. But 9 fixes are 9 seconds, so the mean cuts every bend by more the
    faster the athlete goes: on a clean track it reads 1.25% short at the track test's pace, 3.92% at 5:58 a mile and
    11.91% at 9 m/s; on the two runs with every 3rd or 4th fix kept (the same ground 3 or 4 times as fast, the phone's
    own noise) it reads 5.29% and 9.56% short on the track. Its +0.84% was the corner it cut cancelling the noise it
    removed, at one pace only.
  - **The 10 m rule.** A fix kept only once it is 10 m from the last kept fix, iOS accuracy 50 m or better: 1622.0 m on
    the track (+1.38%, 22.0 m over against the 32 m allowed) and -0.09% against the watch on the road. With every 2nd,
    3rd or 4th fix kept it reads between +0.76% and +1.53% on the track and between -0.74% and -0.09% on the road; on
    the clean courses it stays within 0.82% of the true path at every speed from a walk to 12 m/s, but a 9 m/s ride on a
    running track's bends (-1.55%). 5 m reads 1632.4 m (+2.03%, over the gate) and +0.57%; 15 m 1609.8 m (+0.61%) and
    -0.77%.
- **The finding.** The recorder is long for two reasons, both in how it counts and neither in the signal. Running, it
  joins one fix a second, each a little to one side of the true path, into a slight zig-zag. Standing, it counts the
  fixes' drift as distance. A cure that averages a fixed number of fixes averages a fixed time, so it trades the
  zig-zag for corners cut in proportion to speed. A minimum step does not depend on speed: standing drift never stands
  10 m from the last kept fix, a 2 m wobble adds little to a 10 m step, and at a ride's speed every fix is kept and no
  bend is averaged away.
- **The coaching argument.** D267's still holds: a recorder that reads long writes a pace too fast into every chart that
  reads the log. One that reads short on bends writes a pace too slow, and worst where it matters, the athlete's speed
  work on a track. The rule has to hold at every pace the program prescribes, and the program also prescribes rides
  (its cycling goals). The 10 m rule holds within the watch's own reach on the known distance at every speed tried.
- **What changes (`core/src/gps/`, the math every run is counted by):**
  1. **The 10 m rule.** In each stretch (D267: the fixes between Start, a pause and Finish) the first valid fix with an
     iOS accuracy of 50 m or better is kept. After it, such a fix is kept only when it stands 10 m or more from the
     last kept fix, and that distance is added. A fix with an accuracy worse than 50 m is never kept. Nothing after a
     stretch's last kept fix is added (less than 10 m a stretch).
  2. **Splits.** A mile split falls between the two kept fixes either side of it, its moving time interpolated between
     them as before.
  3. **What reads it.** The distance, the average pace, the mile splits and the pace of the mile in progress. While a
     run records, the distance moves in steps of 10 m or more.
  4. **Every run is counted again.** The raw files do not change, so every run on the phone shows its new count the
     next time it is opened.
  5. **The gate is met on the runs already recorded.** D272's track test judges the recorder, and the plugin does not
     change for the count, so the build proves the gate by running the two runs' raw fixes through the new math (the
     track measure's row "The recorder's own count"). Save to the day (D272 items 3 to 5) may then build, in its own
     release.
- **Where the numbers come from.** 10 m and 50 m are the minimum step and the accuracy limit open source run and ride
  trackers use, measured here on Mario's runs rather than taken on trust: 10 m sits between 5 m, which fails the track
  half of the gate by 0.4 m, and 15 m, which reads closer on the track and further on the road and moves the live
  distance about every 7 seconds at his pace. 50 m changes nothing on his runs (worst 7.4 m); it keeps a wild fix, such
  as the first seconds of a cold GPS, out of the count.
- **What deliberately does not change:** the plugin and the raw file it writes (D267 item 2: record raw, judge later);
  the GPX, which keeps every valid fix, so the comparison sees what the phone saw (the 50 m limit and the 10 m rule are
  the count's, not the file's); the run card, the log and the program; the time, which was never wrong. iOS's speed
  reading is not used for distance, and no speed cut is needed. A step has no upper limit: after the GPS is lost the
  next kept fix counts as the straight line from the last.
- **Blast radius:** the iOS app's Run recorder (the Angular screen and `core/src/gps/`); every recorded run's distance,
  pace and splits on its screen. The page on Pages, the Expo beta (no recorder yet) and every program are untouched.
- **Tests (`tests/unit/gps-recording.test.ts`, hand oracles; each new one fails on v0.262.4):** a track north at 3 m/s
  whose fixes alternate 2 m east and west reads 5 m a second as every fix joined, 200 m over 40 s, and 120 m under the
  rule (the kept fixes are every 4th, 12 m apart on the line: the 3rd stands √(81 + 16) ≈ 9.85 m off); fixes wandering
  inside 4.3 m for a minute add nothing; a fix 100 m off with an accuracy of 60 m is never kept while one of 50 m is;
  a run north at 4 m/s that stops 4 m past its last kept fix counts 12 m, not 16. The D267 tests (the meridian degree,
  an invalid fix, a pause's gap, a straight track's splits, the GPX) keep their oracles: on a straight line at a steady
  speed the kept fixes lie on the line.
- **Mario's calls, answered:** (1) the revised rule, concurred 2026-11-18; (2) MINOR v0.263.0 with D296, his pick.
- **The first run on v0.263.0** (Post-v0.263.0, `tests/measure/gps-recording_first-run.md`): one road run of about 56
  minutes with the watch, one fix a second, none worse than 10 m. The recorder read 7619.2 m against the watch's
  7617.46 m (its lap data), +0.02%; every fix joined would have read +2.16%. Mile by mile the two part by up to 9.9 s
  against the watch's laps and come back together, mile 4 ending 1.0 s apart. The rule holds, and nothing changes.

## D296 P-STEPCLIMB: the recorder counts the steps and the climb (ruled 2026-11-18)

- **Date:** 2026-11-18, Post-v0.262.4. **Ruled by:** the main session in the coach hat, put to Mario on 2026-11-17 as
  the first of four ways to bring the phone's motion sensors in; Mario: "build step 1 and park 2 and 3 we will talk
  about it later, and yeah throw away 4 thats too much". **Bump:** MINOR, v0.263.0, with D293 (Mario). **Shipped:**
  v0.263.0.
- **The ask (Mario):** "also i see strava has elevation changes and stuff in their run records how do we get that?";
  "so you dont want to try the mixing of motion sensor thing you were talking about for max accuracy? whats the lift on
  that".
- **The measure** (`tests/measure/gps-recording_watch-climb.md`, its scripts beside it; no run file is committed):
  - **The phone's GPS altitude cannot give the climb.** Summed, it read 603 m of climb on the flat road run against the
    watch's 18 m, and 132 m with each altitude the mean of 9; 133 m on the track against the watch's 4 m.
  - **The watch counts climb with a 2 m turn band.** Its own altitude track, counted as below, gives its own session
    totals: 11 m of climb on the road (the session says 11 m), 18 m of descent (17 m), and nothing on the track (0 m).
    Every change counted gives 18 m and 25 m; a dead band of 2 m gives 6 m and 12 m.
  - **The watch's cadence** averaged 150.5 steps a minute on the road and 139.3 on the track.
- **The finding.** The climb a run's record shows comes from air pressure, as on the watch, not from GPS. The iPhone has
  a barometer and a step counter (Core Motion); the recorder reads neither today.
- **What changes:**
  1. **The plugin records two more kinds of line, raw, beside the fixes:** from the step counter, the steps since Start
     (`steps`), and where iOS gives them its distance from steps (`sd`, metres) and its current cadence (`cad`, steps a
     second); from the barometer, the altitude relative to its first reading (`ralt`, metres) and the pressure (`kpa`).
     Each line carries the time it arrived (`t`). As D267: nothing is filtered on the phone, and every judgement runs
     in core over the raw lines, so a rule tuned later reruns on the runs already recorded.
  2. **One permission, Motion & Fitness**, asked when the recorder opens, beside Location: "The Asylum counts your steps
     and your climb while you record a run. It stays on this phone." Refused, or on a phone without the sensors, the run
     records by GPS as before and the new figures read as blank.
  3. **Steps and cadence.** The steps a run counts are the rise in the step total between two readings of one stretch,
     the total standing at 0 at Start, so the steps between the last reading before a pause and the first after it
     count for nothing. The cadence is those steps over the moving minutes, in steps a minute,
     the watch's unit.
  4. **Climb.** The barometer's altitude in each stretch, counted as the watch counts its own (a turn band of 2 m): the
     altitude last counted is the mark, the stretch's first reading to begin with; a reading above the mark counts as
     climb when the last change counted was a climb or when it stands 2 m or more above the mark, a reading below the
     mark counts as descent the same way, and either way the mark moves to it. The climb shows in feet.
  5. **A split's climb.** Each mile split carries the net change of the barometer's altitude across the mile, from the
     last reading at or before its start to the last at or before its end, in feet with its sign.
  6. **The screen.** Under Miles, Avg pace and This mile, a second row: Climb ("59 ft"), Cadence ("152 spm") and Steps
     ("8,412"); a blank where there is no reading. Each split row adds its climb ("+10 ft").
  7. **The GPX** gives each point the step total and the barometer's altitude last read at or before its time, as the
     extensions `ia:steps` and `ia:ralt`, which other GPX readers ignore, so the comparison on the Mac reads them. Its
     `ele` stays iOS's GPS altitude.
- **Where the numbers come from.** The 2 m band is read off the watch: 1.5 m and 2 m both give the watch's totals on
  both runs, and 2 m, the larger, gives a phone in a pocket, whose air pressure moves with every stride and gust, the
  wider margin before a wobble counts as a hill. Steps a minute is the watch's own unit.
- **Parked and dropped (Mario, 2026-11-18).** Parked, to talk about later: steps that carry the distance through a GPS
  loss (the second way), and Apple's own workout session on the iPhone, iOS 26 and later (the third). Dropped: a fusion
  of our own of the motion sensors with GPS (the fourth), weeks of work that the references at hand could not prove.
- **What deliberately does not change:** the distance (D293 counts it; the step counter's distance is recorded, never
  counted); the GPX's `ele`; the run card, the log and every program; the page on Pages and the Expo beta (the recorder
  is the iOS app's alone).
- **Blast radius:** the iOS app: the ia-gps plugin (Core Motion, and one Info.plist key, a usage text and not a signing
  capability, so the TestFlight secrets do not change), the Run recorder screen and `core/src/gps/`.
- **Not yet seen:** whether iOS keeps the barometer and the step counter reporting with the screen locked. The step
  total counts from Start whatever the gaps; a gap in the barometer would lose the climb it spans. The next run with the
  watch shows it, and its measure (steps, cadence and climb against the watch's) is written when that run is in.
- **Tests (hand oracles; each new one fails on v0.262.4):** `tests/unit/gps-recording.test.ts`: the two new lines parse
  and a fix still parses as before; step totals of 0 and 100, a pause, then 150 and 250 count 200 steps, the 50 between
  the last reading before the pause and the first after it dropped; the cadence is those steps over the moving minutes; the
  altitudes 0, 1, 1.9, 0.5, 2.5, 3.5, 2, 1.4 and 2 count 3.5 m of climb and 2.1 m of descent; the band starts again
  after a pause; a split carries the barometer's net change across its mile; the GPX points carry the step total and
  the barometer's altitude last read. `frontends/app/test/unit/run-recorder.test.ts`: the second row reads "33 ft",
  "150 spm" and "1,500"; a run with no readings reads blank; a split row reads "+10 ft" and "−7 ft".
- **The first run on v0.263.0** (Post-v0.263.0, `tests/measure/gps-recording_first-run.md`): 8340 steps against the
  watch's 150 steps a minute over 55:48 (8342 to 8398), 0.36% under the middle; cadence 149.3 against 150. The step
  counter gave a new total at least every 5 s and the barometer a new reading at least every 7 s, the whole run through
  (the file does not say whether the screen was locked). The climb read 23.3 m up and 12.7 m down against the watch's
  15 and 10: the barometer drifted 10.2 m up over the run where GPS altitude stood 1.1 m up, and the drift counted as
  climb. Neither a wider band (4 m: 16.3 up, 5.7 down) nor the barometer held to GPS altitude (over 5 min: 18.3 up,
  16.1 down) reads the watch's totals. In the coach hat: the 2 m band was read off the watch's altitude, and this is the
  first time the phone's barometer has been measured against it; one run cannot pick the fix. The climb stays as built,
  the next runs with the watch are measured by the same script, and a ruling follows when they agree on a cause.
- **A map of ground height, tried on the same run** (Post-v0.263.0, `tests/measure/gps-recording_terrain.md`, on
  Mario's yes to one 32 MB download of a public Copernicus 30 m tile, not committed): the map cannot count the climb
  itself (it holds the tops of trees and roofs: 112.9 m up on the band), but as a slow reference it agrees with GPS
  altitude that the barometer drifted about 11 to 12 m an hour. Taking a straight line of drift out of the barometer
  reads 13.6 m up and 14.2 m down against GPS altitude, 14.3 and 13.7 against the map, the watch's laps 9.6 and 9.8 m
  off in all against 13.3 as built. GPS altitude does it as well as the map, so the leading candidate needs no map.
  The watch itself reads the run's end 5 m above its start, where the map and GPS read about level. Not ruled: a run
  with a real hill decides it.

## The Run recorder in the Expo app, as today's (D267, D293, D296, and D272 items 6 and 7 with Amendment 2 and its open item, carried unchanged; 2026-11-28)

- **Date:** 2026-11-28, Post-v0.263.0, phase 4 of the React Native migration (`MIGRATION.md`), its first build
  session. **Ruled by:** nothing new is ruled. Each ruling above is carried into the Expo app (IA Next) with its
  words and its behaviour, so each keeps its D-code. Mario's one call was the cut, put to him on the measure
  (`tests/measure/native-run-recorder_today.md`): **"One session"**, built in two steps (the module, the screen and
  the Bugs row; then Record run's door). **Bump:** none: `index.html` and `ia-version` do not move.
- **What is built:**
  1. **The module** (`frontends/native/modules/ia-gps`): today's `IAGps.swift` with its Cordova plumbing replaced
     and every other line kept (181 of its 299 lines of code are not Cordova's, and each stands in the module in
     today's order), behind an Expo module of today's eleven calls and one event, each call on the main queue. A
     call that can fail answers `{ok, why}` in today's words. A run is one raw file in the beta's own
     `Application Support/ia-gps/`. The runs today's app recorded stay in today's app's container.
  2. **The app's side** (`src/run-recorder/gps-bridge.ts`, `gps.ts`): today's `window.iaGps` shape over the
     module, so the screen's rules are today's line for line. A build without the module has no recorder: no Bugs
     row and no Record run, as today's page has neither in a browser.
  3. **The model** (`run-recorder-model.ts`): today's file, but for the one line that names core.
  4. **The screen** (`recorder-screen.ts`, `RunRecorder.tsx`): today's rows and states (D267), the second row and
     each split's climb (D296), the miles by the 10 m rule (D293, core's, not edited). The app coming to the front
     stands in for the page becoming visible. Share writes the GPX into the app's cache and hands it to the share
     sheet. Delete asks the system's own question first.
  5. **The Bugs tab's Run recorder row** (D267), after Engine.
  6. **Record run opens the recorder out of the run card** (D272 item 6, Amendment 2), with the run's workout
     above the clock (D278 item 2) and **Ran without the phone?** before Start (D272's open item), which closes
     the recorder and opens the run's own hand log. D294's door to the hand log ends
     (`docs/decisions/session-sheet.md`).
  7. **What the app asks of iOS** (`app.config.js`): today's two permission strings, word for word, and the
     location background mode. Info.plist lines all: no capability, no entitlement, no profile change.
- **Where the beta cannot be today's to the letter, and what it does:**
  - *A run's start.* iOS writes **12:35 PM** with a narrow space that WebKit draws and React Native's text does
    not. The screen draws a plain space there; the GPX's name is left as iOS wrote it.
  - *Delete's question.* Today's is the page's `confirm()`. The beta raises the system's alert with the same
    words, Cancel and OK, under the app's name, **IA Next**.
  - *The permission words* still name **The Asylum**, as today's do, and so does the line that says location is
    off. Mario may want **IA Next** there before cutover; not asked in this session.
- **Does not change:** today's app and the page; `core/src/gps`, which is read and not edited; any stored state
  (the recorder reads and writes none); the signing profiles and the secrets. Save to the day, the recording
  screen as R2 over R3, the live bar and "Back to your run" (D272 items 3 to 5) are the next session's.
- **Two things that are today's own, seen in this session, not ruled and not changed**
  (`tests/measure/native-run-recorder_look.md`): by day, Back on the recorder is a white pill with white words,
  and the beta draws it so; and on the simulator today's Delete (0.255.2) raised no question and deleted nothing.
- **The look:** measured beside today's markup drawn by WebKit in the simulator's Safari. Every line stands within
  0.7 of a point of today's.
- **Tests:** `tests/unit/native-run-recorder.test.ts` (new; it cannot load on the release before, whose tree has no
  `frontends/native/src/run-recorder`), with changed assertions in `tests/unit/native-cardio-sheet.test.ts`,
  `tests/unit/native-shell.test.ts` and `tests/unit/native-bugs-tab.test.ts`. A break per rule:
  `tests/measure/native-run-recorder_breaks.md`.
- **Not yet seen:** the phone. The simulator has no step counter and no barometer, and does not lock: Climb,
  Cadence and Steps on a live run, and a run with the screen locked, are his phone's to show.
- **Proof:** the unit and integration run holds 126 files and 2,748 tests, all passing. On the release before
  (`dev` 5977e7e, a copy of its tree): the three files the new test file imports are not there, so it cannot load;
  and the 7 tests whose assertions changed in the six older files are red, the other 279 green. A break per rule:
  286 breaks. One part first, alone (72 breaks): 1 let through, a read that handed the module another run's id,
  closed by a test that reads the module's calls. Then the whole set in four copies: 1 let through, the title's own
  line, which the root view's label also named; closed, and that file's 66 breaks run again, all red. As it stands:
  286 of 286 red. Five breaks of four older lists whose text the door moved were pointed at the code as it stands
  and run again alone: 5 red. `npm run archive-ios` passed: IA Next 0.263.0 (132), unsigned, for a device, its
  Info.plist carrying the three lines, its entitlements file empty, and the module in it (137 of its symbols in the
  archive's dSYM, none for a wrong name).
- **The simulator's store:** saved aside before the first build (sha256 `278ba57f3f6a…575af3`), `66e8fad91cd0…580263`
  after the session's launches and one tap on the day after reminder, and put back: `278ba57f3f6a…575af3` again.
  The two runs the session recorded there and the made-up one were deleted, and the beta's location and motion
  permissions on the simulator reset. Nothing of Mario's was read: the recorder holds no stored state.
- **Release:** IA Next 0.263.0 (133), uploaded and processed by run 46182443209 on `main` (merge d8bc8b0, pull
  request 76, 2026-11-28; `docs/decisions/testflight.md`). No version moved.
- **On Mario's phone, build 133** (his report, 2026-11-28, one line, no screenshot): **"All good"**. He was asked
  five steps: the Bugs row's Open with iOS's two questions and the GPS line; Start and a few minutes on foot, with the clock, the miles, both paces and Climb, Cadence and Steps; the phone locked for a minute mid run; Pause, Resume, Finish, Share and Delete; Record run on a run card, Back into the card, and Ran without the phone?. He named nothing to fix, so nothing was changed from it. What the simulator could not show (the step
  counter, the barometer, a locked screen) was his phone's to show, and he reported no fault in it.

## The recording screen in the Expo app, its first session: R2 over R3, and Save to the day (D272 items 3 to 5 with Amendments 1 to 3, D293 item 5, D296, D219, D278 item 2 and D274, carried; 2026-12-03)

- **Date:** 2026-12-03, Post-v0.263.0, phase 4 of the React Native migration (`MIGRATION.md`), the recording
  screen's first of two build sessions (Mario, 2026-11-28, "Two sessions"). **Ruled by:** nothing new is ruled, and
  no D-code is issued. D272 items 3 to 5, its Amendments 1 to 3 and Mario's answers are built as ruled; D296's
  figures, D278's workout above the clock, D219's effort and D274's mile nudge are carried into the new screen and
  keep their D-codes. What the rulings left to the session (siting, form, the words of a state the board does not
  draw) is listed below, each the session's own call, his to overrule. **Bump:** none: `index.html` and
  `ia-version` do not move.
- **What is built:**
  1. **Core** (`core/src/gps/run-log.ts`, beside `track.ts`, which is not edited): `runGuard`, the guard's kind
     from the session's kind and its dose; `runSaves` and `runLogFields`, the hand log's own fields from the moving
     seconds, the metres and the dose. `LogEntry` gains the optional `run_gps`, the id of the run's file, with its
     shape.
  2. **The screen** (`frontends/native/src/run-recorder/RecordingScreen.tsx`, its words `recording-model.ts`):
     Record run on a run card opens R2 over R3 as THE MOCKUP draws it: Back, reading Minimize while the run goes,
     and the state pill (Waiting, Ready, ● Recording, Paused, Finished); the when line, the run's name and the GPS
     chip in D267's words; the ring round the moving time, filling toward the dose, with "of 45:00", "of 8 mi" or
     "Totals only" under it; Miles and Avg pace; the pace guard by D272's four kinds and Amendment 3's two; the
     splits, a mile a row, the mile in progress live with its dot and its bar, and the "vs" column when the session
     names a target; Pause, Resume and Finish.
  3. **The summary:** Finished, the splits with the last part of a mile as a quiet row, the Effort slider reading
     "Not set" until it is moved (D219: untouched stores nothing), Save to the day, Share and Delete.
  4. **Save to the day** (`record-writes.ts` `saveRun`) goes through `persistLog` as `logCardio` does, by Amendment
     3's kinds: a run dosed by time or distance saves `run_mins` and `run_dist` to two places and the pace the hand
     log derives; a run with no dose saves `run_dist` and a typed `run_pace` and no time; a run dosed by reps
     offers no Save. The entry keeps `run_gps`; `persistLog` keeps it through a later edit; a sport swap parks it
     with the run's fields and brings it back (`sheet-writes.ts`).
  5. **Every way out closes into the run card** (Amendment 2): Back and Minimize, Save, and Delete after its
     question. Save's done row and its toast, and Delete's toast, land after the close.
  6. **The day a run belongs to** is kept in the beta's own store under **`ia_run_day`** (`{id, prog, week, key}`),
     written once the module has named a recording run, removed at Save or Delete, and read at launch.
- **What the session sited, and why:**
  - *Two screens.* The Bugs tab's row keeps today's screen (`RunRecorder.tsx`), untouched but for the run card's
    pieces it no longer needs: D272 says the row "stays the test bench", and the open GPS chat records its
    comparison runs there. It offers no Save: a run opened from it has no day.
  - *What the board predates.* The run's workout stands above the clock (D278 item 2), between the name and the
    ring. Climb, Cadence and Steps (D296) are a card under the splits, and a mile's row carries its climb beside
    its time. Ran without the phone? (D272's open item) stands under Start.
  - *Start waits for the first fix,* as the board draws it: sunk while the pill reads Waiting, glowing once it
    reads Ready. The test bench's Start does not wait.
  - *A summary that saves has no Back,* as the board draws it: its ways out are Save, Share and Delete. A summary
    with no Save (a run by reps) keeps Back, which closes into the card and lets the run go of its day; its file
    stays on the phone, in the Bugs row's Past runs.
  - *Delete asks the system's question* (D267's confirm, as carried into the beta on 2026-11-28), not the board's
    own sheet.
  - *The kept run.* `ia_run_day` names one run: the last one a card started. Record run on that day's card opens
    it again: still recording, or, when iOS ended the app or the summary was left unsaved, as its summary with
    Save. A run kept for another day that is still recording stays that day's: Record run on any other card says
    whose run is going and opens nothing (the board's own words, below). At launch a kept run whose program is
    gone, or whose file the module no longer lists, is let go. The key rides the beta's backup with the other
    `ia_` keys; on another phone it names a file that is not there and is let go at the first launch.
  - *Nothing to log.* A finished run with no hundredth of a mile, or no whole second, saves nothing and says the
    hand log's own "Nothing to log yet.": saved, the hand log's writer would have filled the planned miles in.
  - *Too fast is judged on the whole second the screen shows,* so a pace that reads as the ceiling is never called
    too fast.
  - *A finished run on a mile ceiling judges its last part of a mile with its full miles,* where the board judges
    the full miles alone and so praised a run with none.
  - *The mile nudge (D274) is judged on a saved run as on a logged one:* its rule is "after the log is saved".
  - *The done row's pace is the hand log's* (item 4: "derived as the hand log derives it"), from the two fields as
    stored. On a run of a tenth of a mile it can read ten seconds off the summary's average; on a run of miles
    they agree to a second or two.
  - *The look* is the board's sizes in the app's own face and tokens (Helvetica Neue at 700, the Track look by day
    and by night, the glowing button's words in the app's ink on signal).
- **The words that are new, each from the board unless marked:** Minimize; Waiting, Ready, ● Recording, Paused,
  Finished; "of 45:00", "of 8 mi", Totals only, "A speed session records the whole run. Effort by effort comes
  later."; "This mile · Mile 2", Your average, Too fast, Faster, Easy; "Your pace shows here once you start.",
  "Easy, right where it should be. Keep talking.", "Too fast. Ease back toward 13:20.", "Start slower, finish
  faster. Average 13:20.", "Hold 13:20. Run your own race." on Race Day and **"Hold 13:20."** on any other run with
  a target and no ceiling (Amendment 3, call 1), "Paused. The clock waits for you."; "Every mile slower than 12:40.
  Easy, done right.", "A mile ran faster than 12:40. Ease off next time.", "Averaged slower than 12:40.
  Comfortable, as planned.", "Averaged faster than 12:40. Hold back next time.", "Your average against the 13:20
  target."; Split, Time, "vs 13:20", "Splits land here, one row a mile.", "13:05 pace"; Effort, Not set, 1 easy, 10
  all out; "Start when you are ready.", "That is the dose. Finish when you are ready.", "Save it to Saturday. The
  miles and the time fill in for you." (**"the pace"** on a run with no dose, the session's, since no time is
  saved there), "Save to Saturday", "Saved to Saturday.", "Run deleted.", "Saturday’s run is still going.". The
  session's own: **"Kept on this phone. Log the reps by hand for now."** on a summary with no Save (Amendment 3,
  call 2: "its summary says to log the reps by hand"), after the board's "Kept for the watch comparison. Log the
  run by hand for now.".
- **Does not change:** today's app and the page (`index.html` is the build of its sources, unmoved);
  `core/src/gps/track.ts` and `tests/measure/gps-recording_*`, which the open GPS chat holds; every golden record of
  stored state (the new field and the new key are written only by the recorder, which no history makes); the hand
  log, held equal to today's page key for key as before; the Bugs row's recorder; the signing profiles and the
  secrets. The live bar and "Back to your run" (D272 Amendment 4) are the second session's.
- **Not built, as ruled:** THE MOCKUP's other arm (Keep for the test): the gate is met (D293 item 5), so Save shows
  on every finished run a card opened, but one dosed by reps.
- **Tests:** `tests/unit/gps-recording.test.ts` (D272's oracles and Amendment 3's, typed by hand);
  `tests/unit/native-recording-screen.test.ts` and `tests/integration/native-recording-screen.test.ts` (new; Save's
  entry is typed by hand and held equal to the hand log's own write of the same numbers on a second copy of the
  phone, every key but the file id); `tests/integration/program-shape.test.ts` (the field's shape); changed
  assertions in `tests/unit/native-run-recorder.test.ts`, `native-shell.test.ts` and `native-pop-ups.test.ts`. A
  break per rule: `tests/measure/native-recording-screen_breaks.md`.
- **The look:** `tests/measure/native-recording-screen_look.md`. Every state was read beside the board drawn by
  WebKit before a setting was changed; the differences were fixed in one build and the last in a third. Every line
  stands within 0.7 of a point of the board's.
- **Not yet seen:** the phone. The simulator has no step counter and no barometer, does not lock, and does not end
  the app during a long run.
- **Proof:** the unit and integration run holds 128 files and 2,844 tests, 2,842 passing and 2 skipped. On the
  commit before (`dev` 83fd1c9, a copy of its tree): the two new test files cannot load (`record-writes.ts`,
  `recording-model.ts` and `recording-rules.ts` are not there, nor is `core/src/gps/run-log.ts`); the 14 tests added
  to `tests/unit/gps-recording.test.ts` and the one added to `tests/integration/program-shape.test.ts` are red, the
  other 55 of those two files green; and the 10 tests whose assertions changed in `native-run-recorder.test.ts` (7),
  `native-shell.test.ts` (2) and `native-pop-ups.test.ts` (1) are red, the other 92 green. Two tests of
  `native-run-recorder.test.ts` only lost lines (the hand log link's sizes, which moved with it) and pass on both.
  A break per rule (`tests/measure/native-recording-screen_breaks.md`): 325 breaks. One part first, alone (81): 0 let through. Then the other three parts in three copies at once (243) and the one row appended to the first part: 1 let through, too fast judged on a part of a second, closed by a test of a pace that reads as the ceiling; that file's 135 breaks run again, all red. As it stands: 325 of 325 red. The test bench's list (`native-run-recorder_breaks.mjs`), whose files this session changed: `--check` named 25 breaks whose text was gone. 18 were pointed at the code as it stands; 7 left the list (6 are the run card's pieces, whose rules the new list holds, and 1 can no longer be made, since the test bench takes no heading). The list's 279 breaks then ran whole in four copies: 279 of 279 red.
- **The simulator's store:** saved aside before the first build (sha256 `278ba57f3f6a…575af3`); the session ran on
  his copy for one run (a Long Run recorded and saved, to see Save end to end), then on a test phone's keys (a
  fresh HALF_MANNY) for the guard, the summary, Delete, the kept run and a Speed Run; `829603b2c1e6…219678` after
  them, and put back: `278ba57f3f6a…575af3` again. The three run files the session left were deleted and the beta's
  location and motion permissions on the simulator reset. Nothing of his reached a tracked file.
- **Release:** pushed to `dev` on Mario's word (2026-12-03, "resolve friction and push"); merged 2026-12-03 as pull request 91 (main a291b67, pipeline run 47256062677). No version moves; the merge uploaded IA Next 0.263.0 (136), processed. Mario's word on 136 on his phone, 2026-12-04: "All good!".

## The recording screen in the Expo app, its second session: the live bar and "Back to your run" (D272 item 3 with Amendments 2 and 4, carried; 2026-12-04)

- **Date:** 2026-12-04, Post-v0.263.0, phase 4 of the React Native migration (`MIGRATION.md`), the recording
  screen's second of two build sessions. **Ruled by:** nothing new is ruled, and no D-code is issued. D272 item 3's
  bar and card button, Amendment 2's opening and Amendment 4's look are built as ruled. What the rulings left to the
  session is listed below, each the session's own call, put to Mario with the measure
  (`tests/measure/native-live-bar_today.md`) and his to overrule: "Concur, build it". **Bump:** none: `index.html`
  and `ia-version` do not move.
- **What is built:**
  1. **The live bar** (`frontends/native/src/run-recorder/LiveBar.tsx`, its rules `live-run.ts`): a pill over the
     tab bar, Quiet, on every tab while a run is recording or paused with the recorder minimized, and nowhere else.
     52 high with corners of 26, its sides in line with the tab bar's and its foot 12 above the tab bar's top; the
     dot, or paused the pause mark, the state word, the run's name cut with an ellipsis when long, the moving time
     and a chevron, in the amendment's sizes; the tab bar's own ground, edge and shadow, the dot the only signal.
     It comes in over 240 ms from 8 below and clear once the recorder's close has ended, the dot pulses to 35% and
     back every 1.2 s, a press scales it to 0.98, and under Reduce Motion it does neither. Its label: "Back to your
     run. Recording, 12:34."
  2. **The card's button** on the day whose run is going reads **"Back to your run · 12:34"**, the time the bar's
     own second. Every other card keeps its own words. Can't run? (D249) is built in neither app, so there is
     nothing to take off the card while it records.
  3. **A tap opens the recorder out of the bar** (`BarOpening.tsx`) with Amendment 2's numbers and no card copy:
     the bar's own box, on the bar's ground and corners, lifts for 168 ms and opens over 420 ms. **Minimize closes
     it into the run card** where This Week shows that card, under a copy of it, and the bar comes in again.
  4. **The room under each tab grows by 64 while the bar shows:** This Week's 96 becomes 160, and Programs,
     Progress and Bugs take the same 64 at the foot of their scrolls.
  5. **How the app learns a run is going.** The recording screen tells the app as it starts to close: Minimize
     hands over the run's lines, Back from any other screen, Save and Delete hand over none. Where no screen was
     open to tell it, the module is asked (`status`, then the run's file): as the shell is built, which is the
     launch with a run still going, on each return to the front, and as the Bugs tab's test bench closes. The bar
     keeps the file's Start, Pause and Resume marks alone: core takes the run's state and its moving time from the
     marks and the clock, so the bar's clock is the recorder's own.
- **What the session sited, and why:**
  - *Opened from the bar with no card to close into* (another tab, another day or week of This Week, the card
    scrolled off the screen), the recorder closes where it opened, into the bar's place. The amendment's words are
    for the card This Week shows.
  - *The toast rises by the bar's 64* while the bar shows, so it stands over the bar and not across it.
  - *A run the test bench started shows no bar.* It has no day and no name; the bench's row on Bugs is its way
    back. The bar is the kept run's (`ia_run_day`), and only while the module records that run.
  - *The recorder a card opens is left as it was built* (`RecordOpening.tsx`): it opens out of its card and closes
    into it. The bar's recorder has an opening of its own, the same motion line for line.
  - *The run's name is read, not stored:* the card's own title for the kept day (`runName`), off the program in
    hand, or the stored program of the kept id when another is in hand.
  - *A run kept on a day This Week draws no card for* (a start date moved after the run began) still opens, under
    its name, with no when line.
  - *The bar's ground lets a little through,* as the tab bar's does: both are the token `nav`.
- **Does not change:** today's app and the page (`index.html` is the build of its sources, unmoved);
  `core/` (nothing under it is edited; `core/src/gps/track.ts` and `tests/measure/gps-recording_*` are the open GPS
  chat's); every golden record of stored state (the bar stores nothing); the recorder's screens, its rules and its
  writes; the recorder a card opens; the Bugs row's test bench; the signing profiles and the secrets.
- **The words that are new:** Recording and Paused on the bar (the recorder's own pill words, without its dot),
  "Back to your run · 12:34" on the card's button, and the bar's label "Back to your run. Recording, 12:34." (or
  "Paused"). All three are the board's and the amendment's.
- **Tests:** `tests/unit/native-live-bar.test.ts` and `tests/integration/native-live-bar.test.ts` (new; the
  amendment's oracles typed by hand: Recovery Run at 754 s, the same paused, 3,725 s as 1:02:05, the room 96 and
  160; the bar's and the card's name held equal on real programs through the beta's own launch); one changed
  assertion in `tests/unit/native-shell.test.ts` (the files that read the date now count `LiveBar.tsx`, whose
  clock is the recorder's own). A break per rule: `tests/measure/native-live-bar_breaks.md`.
- **The look:** `tests/measure/native-live-bar_look.md`. Every state was read beside the board's bar drawn by
  WebKit before a setting was changed, and none was: one build. The bar's box is the board's exactly, and every
  part stands within 0.7 of a point of the board's, by day and by night.
- **Not yet seen:** the phone. The simulator has no switch for Reduce Motion, and does not lock.
- **Proof:** the unit and integration run holds 130 files and 2,909 tests, 2,907 passing and 2 skipped; the two
  new files hold 48 and 17. On the commit before (564d422, a copy of its tree): the two new files cannot load
  (`live-run.ts` and `LiveBar.tsx` are not there), and the one assertion changed in `tests/unit/native-shell.test.ts`
  is red, the file's other 27 tests green. Where the Expo app's packages are not installed (a copy of the tree with
  the tests' packages alone) the three files pass, 93 tests, and the type check is clean. A break per rule
  (`tests/measure/native-live-bar_breaks.md`): 280 breaks. One part first, alone (70): 1 let through, any stored
  program naming the run, closed by a test with two programs stored and red when run again alone. Then the other
  three parts in three copies at once (210): 2 let through, both of what the module answers (a run it names and no
  longer records; another run it records while the kept run's file is still on the phone), closed by two more
  cases of one test that reads `live-run.ts` alone; that file's 121 breaks run again, 121 red. As it stands: 280 of
  280 red. Every older list of the app's breaks reads clean against the code (`--check`: 15 lists, 0 texts lost).
- **The simulator's store:** saved aside before the build (sha256 `278ba57f3f6a…575af3`); the session ran on test
  phones' keys alone (a fresh HALF_MANNY, then a test plan whose run is named Long Slow Distance (LSD));
  `fa3acb894f44…da9ee6` after them, and put back: `278ba57f3f6a…575af3` again. Both test runs were deleted in the
  app, no run file was left, and the beta's location and motion permissions on the simulator were reset. Nothing of
  Mario's was read.
- **Release:** pushed to `dev` on Mario's word (2026-12-04, "Resolve friction and push"); merged 2026-12-04 as pull request 92 (main eef11f6, pipeline run 47401571054); the merge uploaded IA Next 0.263.0 (137), processed. Mario's word on 137 on his phone, 2026-12-04: "All good on 137!". The push to `dev` ran as 47392377304: GitHub cancelled its native (iOS simulator) job for want of a macOS runner, and the job passed when run again. No version moves.

## Phase 4's exit gate: IA Next's recorder beside the Pace 4 on Mario's phone (measure, Post-v0.263.0, `chat/phase4-gate`)

- **Finding.** One road run of about 25 minutes, no pause, on IA Next 0.263.0 (141), the recorder opened by Record run
  on a run card and the COROS Pace 4 run with it (`tests/measure/gps-recording_gate-run.md`, by
  `gps-recording_first-run.mjs` and the connector's records, the way today's app's run was read). One fix a second,
  none missed, median 2.6 m, worst 4.7 m. Distance by the 10 m rule -0.16% against the watch (today's app's run,
  +0.02%); each mile ended within 1.1 s of the watch's lap (today's, 12.7 s). Steps -1.40% against the middle of the
  watch's range (today's, -0.36%). Climb 3.3 m up, 7.8 m down against the watch's 2 and 9, on a flat run.
- **Read: no worse than today's app, so this half of the gate is met.** Both apps' `IAGps.swift` ask iOS for the same
  fixes, steps and pressure, and both count with `core/src/gps`: the columns differ by run, not by app. The climb's
  drift (D296) is not settled by a flat run and stays held for more runs, as before.
- **What changes:** nothing. No D-code. The run's file stays out of the repo; its date and its place are not recorded.
- **Release:** none; the gate's record (MIGRATION.md, phase 4).
