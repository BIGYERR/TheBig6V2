# The recording screen as D272 rules it: what the beta holds, and what the build needs

Measured 2026-11-28 on `dev` da04e9e (`ia-version` 0.263.0, IA Next 0.263.0 (133)), before anything is built
(`MIGRATION.md`, phase 4; section 6 decisions 18 and 19; D272 items 3 to 5 with Amendments 1 and 2 and Mario's
answers, D293 item 5, D296 and the entry "The Run recorder in the Expo app" in `docs/decisions/gps-recording.md`;
D219, the effort stored only once the slider is moved). Read only. No simulator was booted. No ruling and no build. Every
count below is one a command printed: the scripts ran from the scratchpad, on the code at da04e9e, on a fresh build
of HALF_MANNY, and on a scratch copy of the simulator's beta store (the copy of Mario's backup; counts only, the
programs named by their role).

## A. D272 items 3 to 5, line by line, against `frontends/native/src/run-recorder`

The recorder the beta holds is today's (D267, D293, D296): 826 lines in 6 files (`RunRecorder.tsx` 216,
`recorder-screen.ts` 217, `run-recorder-model.ts` 166, `RecordOpening.tsx` 121, `gps-bridge.ts` 87, `gps.ts` 19).

| D272 says | The beta today | What the build adds |
|---|---|---|
| Item 3: full screen from Record run | Yes, grown out of the run card (Amendment 2) | nothing |
| The state and the GPS accuracy at the top, D267's words | Yes (the GPS line: Waiting for GPS., `GPS ±N m`, Location is off) | the state pill (Waiting, Ready, ● Recording, Paused, Finished) |
| A ring round the time that fills toward the dose, the dose under it | No: a 56 pt clock alone | the ring; "of 45:00", "of 8 mi", "Totals only" with no dose |
| Miles and Avg pace | Yes, beside This mile | R2 sets them as two, with the guard card under |
| The pace guard, from `dose.cap` and `dose.tgt` only | No | the guard card (section C) |
| The splits, a mile a row, the mile in progress live | Splits, a row a mile, each with its climb (D296); no live row | the live row; the "vs" column when the session names a target |
| Pause, Resume, Finish | Yes | nothing |
| Minimize keeps recording | Back from a live run closes the screen and the run records on | Back reads Minimize while live |
| A live bar on This Week; Record run reads "Back to your run" with the time | No | both (section F) |
| Item 4: Finish shows time, miles, average pace, the splits | Yes, as today's finished state | the summary's layout, R3 |
| An Effort slider 1 to 10, untouched stores nothing (D219) | No | the slider |
| Save to the day | No | Save (section B) |
| Share (the GPX), Delete (D267's confirm) | Yes | nothing |
| Save writes through the hand log's writer | No | section B |
| The entry keeps the run's file id | No field anywhere: `gpsId`, `run_file`, `run_id` and the like are named 0 times in core, the beta and today's app | a field (section D) |
| Item 5: the gate | Nothing gates anything | none needed (section E) |
| Amendment 2: every way out closes into the run card; Save's done row and toast land after the close | Back and Ran without the phone? close into the card | Save and Delete close into it the same way |
| Amendment 2: the live bar opens the recorder from the bar, with no card copy | No | with the bar |

## B. What the hand log writes for a run, and the writer Save goes through

- **The writer:** the beta's cardio sheet logs a run with `logCardio` (`day-detail/cardio-log.ts`), which calls
  `persistLog(session, form, dose, true, now)` (`day-detail/sheet-writes.ts`), the page's `persistLogFields`: the day
  snapshotted, the day's entry written again from the form, then `doseDerived` fills `run_pace` (and on a rep session
  `run_dist`) where the form holds none, then `writeDayLogs` and `settleDayParts`. The effort is stored only once the
  slider was moved (D219), as the form's `touched`. Save is that call with a form the recorder fills.
- **The fields depend on the dose's kind** (`cardioFields`, `day-detail/cardio-fields-model.ts`):

| The dose | The hand log's fields | What derives | D272 item 4 fits |
|---|---|---|---|
| `time` | Time (`run_mins`), Miles (`run_dist`) | `run_pace`, `M:SS/mi` | yes |
| `dist` | Miles, Time | `run_pace` | yes |
| `reps_dist` | the reps stepper (`run_reps`), Typical rep (`run_rep_time`) | `run_dist` from reps by metres, `run_pace` from the rep time | **no**: a recorder knows the whole run, not the reps |
| `reps_time` | the reps stepper, Miles | `run_pace` over the work minutes | **no**, the same |
| none (a Speed Run) | Miles, Pace / mile (`run_pace`, typed `M:SS`) | nothing (`doseDerived(null)` is null) | **no**: there is no time field to write, and nothing derives |

- **Why it matters:** `persistLog` writes the entry again from the form's nodes on every later edit, so a field the
  card's form does not show is written back as '' on the next tap of the hand log. A `run_mins` saved onto a Speed
  Run is lost on its first edit, and so would be the file id (section D).
- **On the copy of his backup:** 47 entries hold a run field (15, 21 and 11 in the three programs): 24 a derived pace
  (`M:SS/mi`), 21 a typed one (20 `M:SS`, 1 in another form), 2 none.
- **The done row** a saved run shows (week-view-model.ts, its miles, time and pace) reads `run_dist`, `run_mins` and
  `run_pace`, so a recorded entry draws as a typed one does.

## C. What the pace guard reads, kind by kind

The guard reads `dose.cap` and `dose.tgt` (D272 item 3 and its correction), and the session's kind tells a mile
ceiling from an average one (D272's test: the same dose gives the average guard on a Long Run). The beta's own
`Dose` type (`cardio-fields-model.ts`) has no `cap`; core's `CardioDose` (`core/src/domain/program.ts`) has it, and
Progress already reads it (`progress-readers.ts`).

**HALF_MANNY, built fresh: 56 runs, as D272 measured.** 28 Recovery Runs carry both (26 by time, 2 by distance), 13
Long Runs carry both and run as a progression (12 by distance, 1 by time), Race Day carries `tgt` alone, 14 Speed
Runs carry no dose.

**The copy of his backup, on the grid the beta's launch draws** (core's `refreshStoredProgram`, as `liveProgram`
calls it; no failure on any program): 127 runs.

| Program | Runs | `cap` and `tgt` | `tgt` only | neither | no dose |
|---|---|---|---|---|---|
| The active one (a race plan) | 55 | 16 (Recovery 11, Long 5) | 11 (Recovery 7, Long 3, Race Day 1) | 5 (Long) | 23 (Speed) |
| A live one beside it (a test plan) | 36 | 0 | 4 | 0 | 32 |
| An archived one (a test plan) | 36 | 0 | 36 (steady by distance 18, tempo by time 9, intervals by reps 9) | 0 | 0 |

- **The stored grid alone carries `cap` on 0 runs.** The active program's grid was built before the engine wrote the
  ceiling into the dose; the launch's rebuild gives it to the days the freeze does not hold (16), and the trained days
  keep the grid they had (the per day freeze), so 10 Recovery and Long Runs there name a target and no ceiling.
- **The test plans (NSW) carry no ceiling on any run.** In the engine a ceiling is written for the base plan's easy
  runs only (`nsw-cardio.ts`, the two `cap:_steadySec` doses, `run_base`); a test plan's steady runs, tempo runs and
  intervals carry the target alone.
- **What D272 rules for, and what it does not.** D272 measured HALF_MANNY and ruled four kinds: a mile ceiling and a
  target, an average ceiling and a target, Race Day's target, and no guard with no dose. Two kinds on his own
  programs fall outside them: **a target with no ceiling on a run that is not Race Day** (40 on the copy: 10 on the
  race plan's trained days, 30 the test plans' steady and tempo runs), and **a dose by reps** (10 on the copy,
  the test plans' intervals). These are coaching calls, the next two questions (section H).
- **THE MOCKUP draws three kinds** (`guard: 'mile'`, `'avg'`, `'tgt'` and `null`, by the session's kind on
  HALF_MANNY's days): the mile guard on a Recovery Run, the average on a Long Run, the target alone on
  Race Day ("Hold" and the target, "Run your own race."). With no ceiling its band has no orange end and its word reads "Faster", not "Too fast".

## D. Where the entry keeps the run's file id

- **The id is the module's** (`run-<ms since 1970>`, the file `Application Support/ia-gps/run-<ms>.jsonl`). A bare
  id is what `read` and `remove` take.
- **No field holds it today.** `LogEntry` (`core/src/domain/log.ts`) lists 16 fields, and its shape check
  (`core/src/domain/shape.ts`) reports any other key as "not a field of logEntry". It is run by
  `tests/integration/program-shape.test.ts` only, not by the app.
- **What the build needs:** one optional field on `LogEntry` and its shape (a name the build picks, such as
  `run_gps`); `persistLog` carrying it through a later edit as it carries `sets`, `parked` and `restLog`; and, on a
  sport swap (Did a different activity?), parked with the run's fields (`CARDIO_PARK_FIELDS`), so a run swapped
  away and back keeps its file.
- **What does not move:** every golden record of stored state (the field is written only by a Save, which no
  history makes), today's app and the page (the beta writes its own copy, D289; its backup is its own kind, D297).

## E. The gate (D272 item 5): met, so Save shows from the first build

- D272's gate: four laps of lane 1 within 32 m of 1,600 m, and one road run within 2% of the watch.
- `tests/measure/gps-recording_track-test.md`, the row "The recorder's own count (core's gpsSummary)": **1622.0 m,
  +1.38%** on the track (22.0 m over, against 32 allowed) and **-0.09%** against the watch on the road. The note under
  it: "D272's gate is met on the recorder as built." D293 item 5 says the same.
- The first run on v0.263.0 (`gps-recording_first-run.md`): 7619.2 m against the watch's 7617.46 m, +0.02%.
- The beta counts with the same core (`core/src/gps`, not edited by the last session) over the same Swift (today's
  `IAGps.swift`, its Cordova plumbing replaced, every other line kept). So the gate holds for the beta's count, and
  the build carries no gate in code: Save shows on every finished run opened from a run card. THE MOCKUP's other
  arm (Keep for the test, "Kept for the watch comparison. Log the run by hand for now.") is not built.
- Not the same thing: phase 4's exit gate, a real run with the beta beside the watch, compared by
  `gps-recording_watch-compare.js`. That is still to come, on his phone.

## F. The live bar and "Back to your run"

- **Ruled:** item 3, a live bar on This Week while a minimized run records, and Record run reading "Back to your run"
  with the time; Amendment 2, the bar opens the recorder the same way, with no card copy.
- **THE MOCKUP draws** the run card's button as "Back to your run · 12:34" on the card whose run is going
  (`activeHere`), Record run on every other, and no Can't run? while live. **It draws no live bar:** no element of
  the board is one (`liveBar` and the like 0 times). The bar has no reference to be measured against, so its look is
  picked on a mockup before it is built (the feel prototype rule).
  **Corrected 2026-11-29:** the board did draw a draft bar, a pill above the tab bar under the name `showLive`,
  which this search missed. Version 57 reworked it into four places and two looks, and Mario picked Above tabs and
  Quiet (D272 Amendment 4, `docs/decisions/gps-recording.md`).
- **Which day a live run belongs to.** The beta reopens a live run on any Record run (it reads the module's `status`
  and the file back), and the file names no day. Save, "Back to your run" and the bar need the day the run was
  started from, and iOS can end the app during a long run. Today nothing keeps it. The build keeps it in the beta's
  own store beside the run's id (a new `ia_` key the build names), read at launch, removed at Save or Delete: a
  siting call, the session's.

## G. The Bugs row, core, and what the simulator shows

- **The Bugs row stays the test bench.** D272: "the Run recorder row on the Bugs tab, which stays the test bench
  until the gate passes". Nothing rules it away after. The open GPS chat (`chat/gps-field-tests`) records runs for its
  comparisons, and the row's Past runs and Share are how a GPX leaves the phone. A run opened from the row has no day,
  so its summary offers Share and Delete and no Save, as today's does. Bugs becoming Profile moves it later.
- **What core needs.** D272's tests name the guard's kind and the log fields in `@ia/core`
  (`tests/unit/gps-recording.test.ts`): `core/src/gps` has neither today (its exports: the fix and line types,
  `parseRecording`, `gpsSummary`, `pacePerMile`, the GPX, the FIT reader and seven formatters). Two new functions:
  the guard's kind from the session's kind and its dose, and the log fields from the moving seconds, the metres and the
  dose (`run_mins` 45.00 and `run_dist` 3.38 for 2,700 s over 3.379 mi, D272's oracle). They go in a new file of
  their own beside `track.ts`, which the open GPS chat may edit for the climb, so the two chats never touch one file.
  Plus the `LogEntry` field and its shape (section D).
- **What the simulator can show:** a moving location (`xcrun simctl location`), so the ring, Miles, Avg pace, the
  guard moving, the splits and the live row, Pause, Minimize and the bar, Back to your run, the summary, the Effort
  slider, Save (its entry read back from the store, the done row, the toast after the close), Share and Delete. The
  look is measured against THE MOCKUP's markup drawn by WebKit: today's app has no such screen to hold it to.
- **What it cannot show:** the step counter and the barometer (Climb, Cadence, Steps blank), the screen locked, a
  long run iOS ends in the background, and the watch beside it. Those are his phone's, and the exit gate's.
- **The store is saved aside before the first simulator build** and put back after (the rule for a piece his copy
  has no day for: a Save writes to it).

## H. What is open before the build, and the cut

**Two coaching calls, one at a time, after the cut** (the main session's recommendation in the coach hat, his to
overrule). **Both answered 2026-11-28, as recommended ("Yes, target only"; "Yes, as recommended"): D272
Amendment 3, `docs/decisions/gps-recording.md`.**

1. **The guard on a run with a target and no ceiling** (40 runs on the copy). Recommended: the target only, on the
   average, as Race Day's ("Hold 13:20." on a 13:20 target), with no "Too fast": there is no ceiling to be too fast against. Against:
   on an easy run a target shown as one to hold may pull the pace up.
2. **Save on a run whose hand log has no time field** (no dose, the Speed Runs, 23 on the active program; by reps,
   10). Recommended: a run with no dose saves Miles and its average pace as the hand log's own two fields (`run_pace`
   typed `M:SS`), and no time; a run by reps offers no Save, and its summary says to log the reps by hand, until
   stage 4. Against: a Speed Run's whole run time is lost from the log.

**The cut, put to Mario: one build session or two.** Recommended: **two.** **His answer, 2026-11-28: "Two
sessions".**

- **First:** core's two functions and the field, the screen as R2 over R3 (the ring, the guard, the splits' live row
  and "vs" column), the summary (Effort, Save to the day, Share, Delete), Save through `persistLog` with the file id,
  Save and Delete closing into the card, Minimize, and the run's day kept. Seen on the simulator against THE MOCKUP.
  A minimized run is reached again by the card's Record run, which reopens it.
- **Second:** the live bar and "Back to your run", with the bar's look picked on a mockup first.
- **Why two:** the first writes the log, the first stored write since the logging session, and is the size of the
  last session (core, a screen, a writer, a break list, the simulator). The bar has no board yet, and a pick on a
  mockup in the middle of a build session stops it. His phone checks Save on its own.
- **The case against:** one more merge, one more IA Next build and one more phone check, and until the second a
  minimized run shows nothing on This Week.
