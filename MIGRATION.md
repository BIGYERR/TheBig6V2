# Iron Asylum: the move to React Native

**Status: phase 1 is under way (Mario's GO, 2026-11-11). The golden records are done, and eight lift slices have
shipped (v0.261.2, v0.261.3, v0.261.4, v0.261.5, v0.261.6, v0.261.7, v0.261.8, v0.262.1) with no behaviour change. No React Native code is written.** The plan was written 2026-11-11 on `chat/rn-migration`, measured at v0.261.1.
Each phase starts only on Mario's GO, one phase step per session.

**Where phase 1 stands:**

- **Done, step 1: the golden records** (tests only, no build). `tests/support/stored-state.ts` drives whole histories
  through today's page by the app's own entry points and holds every `ia_` key by size and sha256:
  `tests/integration/stored-state.test.ts` (HALF_MANNY's history and 12 hostile cases, 14 tests),
  `tests/sweeps/stored-state.test.ts` (the 10 seeded programs, three time zones, 24 lattice configs) and
  `tests/sweeps/data-backup.test.ts` (one backup written by each of the 17 tagged releases since v0.253.0, each loaded
  on today's page). Each history run twice stores the same bytes. Twelve deliberate one line breaks of the page each
  turn the records red (`tests/measure/stored-state_red-on-break.md`). The first run of that check let two through
  and earned its keep: one led to a new hostile case (a logged day with no history, then an injury), the other to a
  finding (a term in the freeze that can never matter). The other open break, overwriting a day's first snapshot,
  was settled in the fourth slice: no tap can make it matter (below).
- **Found by the records, not fixed:** on every Monday after the clocks go forward, the app reads the week before
  (section 7). Mario's program is not touched by it (the clocks went back on 2026-11-01, and that direction reads
  right).
- **Mario, 2026-11-12:** decision 4 is yes, and **GO for phase 2** once the engine check ships. **The December 6 holds
  are lifted** ("dont worry about the december 6 race, lets get this moving"): the freeze slice, the phase 5 cutover
  and moving his real data no longer wait for the race. What stays: a backup saved before each install (phase 1's
  numbered steps), and his GO for each phase.
- **Done, step 2, the engine check (v0.262.0, D286, `docs/decisions/engine-check.md`):** an Engine row on the Bugs tab
  builds HALF_MANNY and the 864 lattice configs on the phone and prints how many digests match the ones CI pins.
  Measured first: a digest depends on neither the clock nor the time zone (24 runs, each 864 of 864), and the engine
  makes no storage call (1,728 builds, 0 calls). On the iOS simulator (iPhone 17 Pro, the app's web view, JavaScriptCore,
  the Mac busy with the e2e): **Lattice 864 of 864 match. Half Manny matches. Took 30 s.** And on two real iPhones, Mario's and his tester's, on the TestFlight build of v0.262.0 (JavaScriptCore), reported by Mario on
  2026-11-12: **Lattice 864 of 864 match. Half Manny matches.** Phase 2 runs the same core check under Hermes.
- **Done, the first lift slice (v0.261.2):** every storage call goes through one store. `core/src/engine/state-store.ts`
  holds the interface and its two makers; `storage.ts` makes the page's store, `iaStore`; the 59 direct calls are gone
  (the page names `localStorage` once). Every golden record identical, no golden file touched. The lifted code sits in
  `core/src/engine` for now, the one core folder today's page build reads, and moves to `core/src/app-state` at
  cutover (`docs/decisions/stored-state.md`).
- **Done, the second lift slice (v0.261.3):** the lift log (`ia_exw_`) lives in `core/src/engine/state-lift-log.ts`: one
  reader, one writer, `recordLift` (the rule for recording a lift) and the three pure functions the screens call.
  Every golden record identical. Narrowed from the plan's "`log-entries.ts` and the set logging rules": the cardio
  dose half and the set display rules read the page and move with the screens that use them.
- **Done, the third lift slice (v0.261.4):** the day's log, completion and skipped parts (`ia_logs_`, `ia_comp_`,
  `ia_parts_`) live in `core/src/engine/state-day-log.ts` and `state-day-status.ts`: a reader and a writer for each
  store, the read lens, the one day key, the set drafts, and the rules for what a status and a skipped part store.
  Every golden record identical. Narrowed: `persistLogFields`, the sport swap's parking and the rest day's log read
  the form and stay in the page until the cardio dose moves; the freeze's own read of these keys waits for its slice.
  The break check gained a break inside the moved rules (13 in all, all red) and found a gap: no history lets a
  day's parts write its completion, so no golden record holds that write. The skip pill's own tests and the new unit
  tests hold the rule (`tests/measure/stored-state_red-on-break.md`). Closed by a tests pass, Post-v0.261.4: the case
  "a day's parts settle its status" puts that write in the records, and its break is red (14 in all, 2 open).
- **Done, the fourth lift slice (v0.261.5):** the day history (`ia_hist_`) lives in
  `core/src/engine/state-day-history.ts`: one reader, one writer, the first touch's snapshot and the re-snapshot an
  edit makes. The page's five functions are thin callers; one of them, `saveDayHist`, has no caller left and goes with the next
  slice, under the rule written after this one (phase 1, step 3). Every golden record identical. Not narrowed. The freeze's
  own reads of the key and the purge wait for the freeze slice.
  - **The open break is settled: no tap can make it matter.** The guard (a day's first snapshot is never
    overwritten) decides only when a day is snapshotted again after it changed, and that does not happen: a launch
    gives every snapshotted day back from its snapshot, an edit is folded into the snapshot as it is made, and the one
    tap that changes a snapshotted day without its snapshot (the rest sheet's Move of a day with a logged lift) leaves
    a moved rest day nothing snapshots. Measured three ways: that history on a page with the guard removed stores the
    same bytes; the whole suite on a page that throws at such a call, none red of 1,863 tests; 180 random histories,
    0 of 4,481 repeat snapshots on a changed day (`tests/measure/stored-state_first-touch.md`,
    `stored-state_first-touch-walks.md`). The break stays listed as one no history can reach; the unit tests hold
    the rule.
  - **The break check found a gap, closed in the slice:** no history edited a day after its first touch, so a
    re-snapshot that did nothing changed no record. The case "a touched day edited, then its session moved" adds two
    records (256 lines, none changed), and that break is red (16 in all, 2 open).
  - **Found, not fixed:** a session moved off a day that has a logged lift comes back on that day (section 7).
- **Done, the fifth lift slice (v0.261.6):** the swaps, the swap counts and the day edits (`ia_swaps_`, `ia_swapct_`,
  `ia_edits_`) live in `core/src/engine/state-swaps.ts` and `state-day-edits.ts`, and what was left of `storage.ts`
  (`ia_programs`, `ia_active`, `ia_wild_`) in `state-programs.ts`. The page's 17 functions are thin callers; 9 with no
  caller left went with the move, `saveDayHist` among them. Every golden record identical. Not narrowed.
  `applySessionSwaps` and `applyDayEdits` stay with the freeze slice.
  - **The break check found the records blind to 8 of the 12 moved rules, closed in the slice:** the next launch
    prunes a touched week's edits before any record is taken, and no history undid a swap or reached the nudge. The
    case "a day's swaps and edits, made and undone, and the nudge" adds four records (285 lines, none changed).
  - **Found, not fixed:** the swap nudge counts taps, not sessions (section 7).
- **Done, the sixth lift slice (v0.261.7):** what Progress reads and computes from the stored state lives in
  `core/src/engine/state-progress.ts`: the wizard's seed and the delete bar's warning (each reads the store), the five
  readers the Progress screens hand the stored logs and history (recovery pace, longest run, runs by class, easy
  effort, planned and logged miles), the week Progress holds back, the run class, the pace and the two walks of the
  pace table. The run card's regime moved to `state-day-log.ts` and the nudge's preference write to
  `state-programs.ts`. The page's 14 functions are thin callers; 2 with no caller left went with the move. Every golden
  record identical. Narrowed: what draws stays, and so do the sport swap's parking and `persistLogFields` (v0.261.4's
  narrowing stands). Two orphans with no caller before the move stay as they were: V165's lift ledger and
  `toggleComplete`.
  - **The break check found the records blind to all 16 moved rules, closed in the slice:** Progress writes no key a
    record can show, and no history logged an easy pace, took the nudge or made a second program. The case "what
    Progress reads from three weeks of runs, the nudge taken, and a second program" records what the readers hand
    back (901 lines, none changed). The break check is at 45 breaks, all red, and 2 open as before.
- **Done, the seventh lift slice (v0.261.8):** the backup's snapshot, reader and loader live in
  `core/src/engine/state-backup.ts`: every `ia_` key in name order, the file with its release and its instant, the
  reader's checks, the program count, and the all or nothing load. The page's `backupSnapshot`, `readBackup` and
  `loadBackupData` are thin callers; `_backupKeys` and `_programCount`, with no caller left, went with the move. Every
  golden record identical, and every backup in the corpus loads to the same bytes. Narrowed: saving the file (the share
  sheet), reading the picked file, the Bugs page's line, the file's name and the block stay in the page.
  - **The break check found the records blind to 15 of 21 backup breaks, closed in the slice:** every backup they held
    was good and loaded onto an empty phone. The case "backups refused, a load refused, and a backup loaded over another program"
    adds its records (336 lines, none changed). The break check is at 64 breaks, all red, and 3 open: the two before, and a
    key with no value, which no store can hand the snapshot.
- **Done, the eighth lift slice (v0.262.1):** the overlay splice lives in `core/src/engine/state-overlays.ts`:
  `spliceOverlays` holds `applyOverlays`' rules (which overlays apply and in what order, the variant built per kind and
  patch, with the travel mark on a trip, the days a span takes, the stamp, the legal swaps kept by overlay key, a
  failure reported and passed over). The page's `applyOverlays` is a thin caller that hands it `overlayWeekRange`,
  `_progDayDate` and the failure toast. It names no `ia_` key. Every golden record identical, and every sweep green
  locally. Narrowed: `overlayWeekRange`, `weekOfDate` and `_progDayDate` stay in the page until `refreshProgram`
  moves, which calls them too; the overlay sheet, the chip and the injury flow stay.
  - **The measure found the records blind to 5 of the 21 rules, closed in the slice:** no history booked a mini gym,
    asked the swap sheet about a trip day, held an overlay that fails or a program with no stored length. The case "a
    mini gym trip, a swap on a trip day, an overlay that fails, and no stored length" adds its records (579 lines, none
    changed). The break check is at 87 breaks, all red, and 4 open: the three before, and the variant cache, which
    changes nothing a record could hold (`tests/measure/stored-state_overlays-gaps.md`).
- **Done, the ninth and last lift slice (v0.262.2):** what a launch hands back for a stored program lives in
  `core/src/engine/state-refresh.ts`: `refreshStoredProgram` holds `refreshProgram`'s rules (the seed put back, the
  test week pinned, the rebuild, the overlays spliced, the freeze by day, the moves, swaps and edits laid back), with
  the store, the instant and the failure reports passed in. The page's `refreshProgram` is a thin caller. The eleven
  page functions it reached moved with it, each under its own name (Mario, 2026-11-14, "All 11 move"): the date
  readers, the pace clock and the overlay a day came from to `state-overlays.ts`, the replays to `state-swaps.ts` and
  `state-day-edits.ts`, the dated test pin and the rest day moves to `state-refresh.ts`. `applyOverlays` and
  `pruneDayEdits` lost their only caller and are deleted. Every golden record identical, every sweep green locally,
  and every moved function its old text on the built page (`tests/measure/stored-state_freeze-moved.md`).
  - **The measure found the records blind to 59 of 90 breaks, closed before the slice (Post-v0.262.1):** every
    history's stored grid equalled its rebuild, every touched day came back from its snapshot, and none held an older
    program or a dated pace test. Five cases add their records (2,701 lines, none changed), written on v0.262.1's page
    in a commit of their own. 52 of the 59 are red with them; 7 can never show
    (`tests/measure/stored-state_freeze-gaps.md`).
- **Phase 1's lifts are done.** What the page still holds of the stored state is drawing: the sheets, the cards, the
  Progress screen's own readers (`lift-ledger-progress-screen.ts`, `progress-charts.ts`), which move with that screen,
  and the backup's saving and reading of a file, with the Bugs screen.
- **Done, the Expo screen's seam (Post-v0.262.2, no build):** `liveProgram` (`frontends/native/src/this-week/week-screen.ts`)
  returns what core's `refreshStoredProgram` hands back, called as the page's `refreshProgram` calls it, through a
  store that dropped writes until the deck logged (D287; the store is the real one since Post-v0.262.3, D289). The Expo
  app's copies of the date readers are gone; `week-readers.ts` imports core's. Measured before the edit: the seam's
  program is the page's on every launch of every history, 0 of 3,745 days where the stored grid read 806
  (`tests/measure/native-this-week_launch.md`); 54 to 58 ms a launch under Hermes on the simulator. Every launch of the
  stored-state histories is now a launch of the seam too (`tests/support/native-launch.ts`). The record is
  `docs/decisions/this-week.md`, its last entry.
- **Done, phase 2's exit gate (Mario, 2026-11-14):** his side by side, IA Next build 105 beside today's app on Week 12
  of THE HALF MANNY: "looks the same to me!", every word and number today's. One mark differed, the Then lift
  dumbbell drawn broken after a day whose lift was skipped; proved on a copy of his backup in the simulator, fixed
  (`marks.tsx`, a whole half is handed an identity transform) and tested (`docs/decisions/this-week.md`, its last
  entry). He closed the gate on that fix and gave the GO for phase 3 the same evening. The fix reaches his phone in
  the next IA Next build.
- **Done, phase 3's first session, the swipe deck read only (Post-v0.262.2, no build):** the deck's cards drawn in
  the Expo app from the launch's grid and the stored state, opened from This Week's Start lift and Start session
  (`frontends/native/src/deck/`; D275 and D283 carried over, `docs/decisions/swipe-deck.md`, its last entry). The
  deck's model and the session sheet's card model are today's own files, copied and held equal; 26 page readers
  behind the cards are ported line for line (`tests/measure/native-deck_reads.md`). Every card is held equal to
  today's on every training day of every launch of the histories (`tests/support/native-deck.ts`): 350 days for
  HALF_MANNY inside the 60-second check, 2,755 across the ten programs in CI. Nothing writes. Found on the way: the
  page's launch folds the lift log's old keys and stores it, a launch write outside `refreshStoredProgram`; the
  deck folds a copy as it reads, and the beta's launch makes that write when it writes (D289).
- **Done, phase 3's second session, the deck logs (Post-v0.262.3, no build; D289 built):** the beta's store is the
  real one and its launch makes today's launch writes (the active program's pointer put right, the lift log's old
  keys folded, then core's own). The deck logs through nine of core's writers: set drafts, Log, changes after Log,
  Done next one with its motion, Call it, skip and put it back with the punch; the toast and the Bugs line. What
  the page does around core's writers is ported line for line (`frontends/native/src/deck/set-fields.ts`,
  `deck-writes.ts`; measured first, `tests/measure/native-deck-logging_writes.md`). Held equal to today's page key
  for key after every tap of whole histories and after every launch (`tests/support/native-deck-logging.ts`,
  `native-launch.ts`): 1,246 taps for HALF_MANNY inside the 60-second check, 11,818 across the ten programs in CI.
  The one difference then, on purpose: the beta wrote none of the pop-ups' keys, since neither pop-up was built
  (closed in the fourth session, below).
- **Done, phase 3's third session, the swap sheet (Post-v0.262.3, no build):** first, a card left blank after a
  swipe on IA Next build 109, proved on the simulator on Mario's backup and fixed (the words carry no opacity; the
  cards behind wear a cover). Then the sheet, opened from a single lift's card and from a move's row, a pick and put
  it back, through three more of core's writers (twelve now). The sheet's model is today's file; its list and the
  two handlers are the page's code, line for line (`deck-swaps.ts`, `deck-writes.ts`; measured first,
  `tests/measure/native-deck-swap_writes.md`). Held equal to today's: 12,131 sheets across the ten programs, and
  4,677 taps with every key equal after each. Out of the cut, by the measure: remove and add (today's deck reaches
  neither), and the nudge, which waits for the pop-ups.
- **Done, phase 3's fourth session, the swipe's settle and the pop-ups (Post-v0.262.3, no build):** first, Mario's
  phone on IA Next build 111: the swipe felt off because the beta's cards jumped to their places where today's ease
  there, fixed (`poseOf`, `travelOf`); the pager and Reopen he also missed are parts not built. Then the three
  pop-ups: the completion pop-up with its streak and season tiers, the day-after reminder and its answer, and the
  nudge with Make the change, through three more of core's writers (fifteen now). The pop-ups' code is the page's,
  line for line (`pop-up/pop-ups.ts`, measured first, `tests/measure/native-deck-popups_raises.md`); the two models
  are today's files. Held equal to today's over whole programs: 383 launches and 484 pop-ups across the ten, and
  every `ia_` key equal after every tap with no family left out. Found by the proof, core's: the engine shared
  item objects between days and builds (`tests/measure/day-edits_shared-items.md`). Fixed on Mario's word in the
  same chat as v0.262.4 (D291 P-OWNITEMS, `docs/decisions/session-edits.md`): the core block hands back copies, no
  program's output moved, and the walks run on the launch's own grid again.
- **Done, phase 3's fifth session, the pager and the opening (Post-v0.262.4, no build):** first, Mario's phone on
  IA Next build 114, "All same as today's" to the whole list. Then D275's call 1 and call 16 in the Expo app, with
  today's numbers: two taps inside 320 ms turn the deck between sideways and an up and down pager (no fan, a slide
  of 290 ms past 80 points, the dots in a column, Done, next one up and away over 760 ms), and the deck opens out
  of the card that started it and closes back into it (lift 168 ms, open 420, close 357). Found by reading and
  fixed: a deck of two cards pulled to the right jumped as it was let go. Found by the simulator and fixed: a
  lift that never showed, and a dot after a slide that left the card before on the screen. Nothing built writes;
  87 breaks, none let through. The deck's four ledger rows are filled (`docs/decisions/swipe-deck.md`, the entry of
  that name).
- **Seen on Mario's phone, IA Next build 116** (2026-11-16; the fifth session, merged that day as `main` 691253e,
  uploaded by run 43870419495 and read back as processed, `docs/decisions/testflight.md`): "Yep all good, can't
  reopen though not sure if that's just because you didn't build it out". The double tap, the pager, the opening,
  the close and Done, next one stand; Reopen waits for the session sheet (`docs/decisions/swipe-deck.md`, the build
  116 entry).
- **Done, phase 3's sixth session, the session sheet's first (Post-v0.262.4, no build):** today's sheet measured
  (`tests/measure/native-session-sheet_today.md`), the cut put to Mario and taken ("Concur build"), then built:
  Reopen on a done lift, and Start where the day opens no deck, open the day's session sheet in the Expo app
  (`frontends/native/src/day-detail/`; `docs/decisions/session-sheet.md`). The header, the run's workout as words,
  every exercise card with every set (the cards' taps are the deck's own writers), the range nudge and the never
  marked nudge, the effort slider and the notes saved as they change, Done and Skip with each one's undo, the
  completion pop-up after Done. The view is today's own six models, copied and held to the byte; the page's
  `persistLogFields` and `handleDayStatus` are ported line for line over a model of the log's form. Held equal to
  today's page: 2,755 sheets across the ten programs drawn the same, whole, and every `ia_` key equal after each of
  1,331 sheet taps. Nothing is written but to the beta's own store.
- **Seen on Mario's phone, IA Next build 117** (2026-11-16; the sixth session, merged that day as `main` 612d762,
  uploaded by run 43978885142 and read back as processed, `docs/decisions/testflight.md`): "1. yes its slides up 2.
  yes 3. yes 4. yes 5. yes all same as todays", to Reopen, the sheet and its cards, the slider and notes, Done and
  its undo, Skip. Nothing fixed from it (`docs/decisions/session-sheet.md`, the build 117 entry).
- **Done, phase 3's seventh session, the session sheet's second (Post-v0.262.4, no build):** today's add sheet,
  remove, the Wildcard tag, the jog, the 1RM card and the day's note measured
  (`tests/measure/native-sheet-add_today.md`), the cut put to Mario and taken whole ("Yeah"), then built
  (`docs/decisions/session-sheet.md`, the entry of that name). The header's add button opens the add sheet
  (`frontends/native/src/add-sheet/`, over today's own model; its list is the page's `addCandidates` and
  `addedDetailFor`, line for line, `day-detail/sheet-adds.ts`); a pick and an added move's remove are the page's
  `applyAddChoice` and `removeAddedExercise`; the 1RM card saves through the Angular card's `save()`; the jog, the
  Wildcard tag and the note are drawn. Three more of core's writers (`addAddEdit`, `dropAddEdit`, `writePrograms`).
  Held equal to today's page: 2,755 add sheets across the ten programs, and every `ia_` key equal
  after each of 1,812 sheet taps. The sheet's ledger rows are filled. Carried, today's behaviour: a move added to a
  day touched in no other way is gone once its week has passed (the launch drops the record and no snapshot holds
  it). The jog's Edit cardio takes no press until the rest sheet is built.
- **Done, phase 3's eighth session, row 3 (Post-v0.262.4, no build):** his phone on IA Next build 118 ("yep all
  good", the add button, the add sheet, a pick and remove). Then today's run card, cardio sheet and rest timer
  measured (`tests/measure/native-cardio-sheet_today.md`), the cut put to Mario and taken whole ("Concur, build
  it"), and built in one session (`docs/decisions/session-sheet.md`, the cardio sheet's entry;
  `docs/decisions/rest-timer.md`). A card's Log button and a done run's Reopen open that cardio alone (D278); the
  log's wheels, reps stepper, readout, Log and sport picker are the page's own rules, line for line
  (`day-detail/wheels.ts`, `cardio-log.ts`); the rest timer floats over the app with no Live Activity yet. One
  ruling of its own: until the recorder is built, Record run opens the run's hand log (D294 P-HANDLOGDOOR,
  `docs/decisions/this-week.md`). No new writer of core. Held equal to today's page: every `ia_` key after each of
  3,906 taps of the cardio log across the ten programs. The row's ledger rows are filled.
- **Done, phase 3's ninth session, row 4's first of two (Post-v0.262.4, no build):** his phone on IA Next build
  119 ("All good"), and in the same line his ruling that the beta's floating rest timer comes out and returns on
  the Dynamic Island in phase 4 (D295 P-ISLANDONLY, decision 15), built at once. Then today's Progress measured
  (`tests/measure/native-progress_today.md`), the cut put to Mario and taken as two sessions ("Two sessions"), and
  the first built (`docs/decisions/progress.md`, the Expo app's entry): a Progress tab, the program chips and the
  archived bar with Restore and Delete Forever, the empty states, the weekly dot charts, the Lift Ledger, the
  Session Journal and the 1RM estimator, from today's six model files and the page's readers ported line for line
  (`frontends/native/src/progress/`). The run cards are in the view, held equal to today's, and not drawn yet. No
  new reader or writer of core. Held equal to today's page: the whole view and every `ia_` key after each of 250,
  150 and 120 taps across the ten programs (the standard history, runs logged with a pace, a second program
  archived, restored and deleted). 213 breaks, none let through. The row's ledger rows are filled.
- **Done, phase 3's tenth session, row 4's second of two (Post-v0.262.4, no build):** his phone on IA Next build
  120 ("All good!": Progress, and no rest timer on any tab). Then today's run cards measured
  (`tests/measure/native-run-cards_today.md`: two tags and seven style properties in their markup, and pictures the
  beta already draws), the cut put to Mario as one session and taken ("Concur, build it"), and built
  (`docs/decisions/progress.md`, the run cards' entry): a reader of the page's markup (`card-markup.ts`), a drawer
  for the card's title, head, picture, body and footer, the app's face on a text that names none, and room past
  the edge for a picture laid the full width. `'card'` joins `DRAWN`; the view does not change. Every run card
  of every walk is read as the drawer reads it, and the view and every `ia_` key stay equal to today's page. 265 breaks, none let through. Row 4's ledger rows are filled and its screen reads are in.
- **Done, phase 3's eleventh session, row 5's first of three (Post-v0.262.4, no build):** his phone on IA Next build
  121 ("All good": the four run cards his data draws). Then today's program list and its sheets measured
  (`tests/measure/native-program-list_today.md`: three taps switch the active program, a goal or a mile on the
  active one rebuilds, and neither the rest sheet nor the injury chip has an Angular model), the cut put to Mario as
  three sessions and taken ("Concur, build it"), and the first built (`docs/decisions/active-program.md`, the
  program list's entry): a Programs tab, the first of four, with the list, a card's detail, the rename, Set Active,
  Archive, Delete Forever, the goal sheet and the mile pencil with its lock, and the tab bar's refusal with no
  active program. Every screen, the grid in hand after a switch or a rebuild and every `ia_` key stay equal to
  today's page. 180 breaks, none let through. The ledger rows of the list, the goal sheet and the mile pencil are filled.
- **Done, phase 3's twelfth session, row 5's second of three (Post-v0.263.0, no build):** his phone on IA Next
  build 123 ("Fonts looks different and the copy button doesn't work"): the copy button is the third session's;
  the look was proved on the simulator and fixed (no weight Helvetica Neue lacks, the Track look's layer on the
  Programs tab, WebKit's line heights; `docs/decisions/active-program.md`, the build 123 entry;
  `tests/unit/native-look.test.ts`). Then today's rest day sheet and the mile nudge measured
  (`tests/measure/native-rest-sheet_today.md`: two doors in today's iOS app, a menu it never opens, and Move meets
  the carried item below), the cut put to Mario as one session and taken ("Concur, build it"), and built
  (`docs/decisions/rest-sheet.md` and `docs/decisions/mile-anchor.md`, each ruling's Expo entry): the rest day
  sheet's two views (Move a session here; Log cardio with Clear), opened from This Week's rest card and from the
  session sheet's Edit cardio, and the coach's mile nudge, judged after each cardio Log and rising over This Week,
  whose Update mile time opens the mile pencil on the offer. The sheet's every byte as the page writes it, the
  grid in hand, This Week under the sheet and every `ia_` key stay equal to today's page. 272 breaks, none let through.
  The sheet's look was measured beside today's own markup drawn by the simulator's Safari, and three gaps fixed
  (a wheel's caption at 12, a sheet's Back, WebKit's whole-point lines).
  The ledger rows of the rest sheet and the nudge are filled.
- **Done, phase 3's thirteenth session, row 5's third of three (Post-v0.263.0, no build):** his phone on IA Next
  build 125 ("All good": the Programs tab's look beside today's, Training anyway? and Log cardio on a rest day, a
  session moved, a jog logged, edited and cleared). Then today's Hurt? and Traveling? measured
  (`tests/measure/native-injury-travel_today.md`: one door each, both on This Week; the chips written by the page
  as markup; every write `ia_programs` alone), the cut put to Mario as one session and taken ("Concur, build it"),
  and built (`docs/decisions/injury-overlays.md`, `docs/decisions/this-week.md` and
  `docs/decisions/active-program.md`, each an Expo entry): the two sheets, the chips with I'm back and the check
  in and their pop-ups, This Week's race date and Program Start, the app's own date box over the iOS calendar, and
  the copy button, with the two native packages (`@react-native-community/datetimepicker` 9.2.1 and
  `expo-clipboard` 58.0.4, the versions Expo SDK 58 names). The draft, every byte of the sheet and of the chips as
  the page writes them, each toast and pop-up, the program in hand whole, This Week under it and every `ia_` key
  stay equal to today's page. 411 breaks, every one red: 401 on the fast files and 10 on the sweep.
  The look was measured beside today's own markup drawn by the simulator's Safari, every line within a point,
  and today's date field tried there: its Reset blanks the field and stays, and it enforces no earliest day.
  The ledger row of the change sheet's model is filled. **Row 5 is built.**
- **Done, phase 3's fourteenth session, row 6's first of two (Post-v0.263.0, no build):** his phone on IA Next
  build 126 ("All good": Hurt? on a region and a tier, its chip, I'm back and its pop-up, the return week's chips
  and their ✕, Traveling? with its dates and chip, the race date moved and put back, the copy button and a paste).
  Then today's wizard measured (`tests/measure/native-wizard_today.md`: one door, 7 steps and 6 on the strength
  path, two Angular models, nothing stored before Generate, which writes `ia_programs` and `ia_active` alone), the
  cut put to Mario as above and taken ("Concur, build it"), and built (`docs/decisions/angular-screens.md` and
  `docs/decisions/race-date.md`, each an Expo entry): Build New Program on the Programs tab, the wizard over the
  whole screen, its bar, the path, About you, the equipment, the cardio goals as far as the sports and their goals,
  the lifting focus with the strength path's add-on, the rest days with their floor and its toast, the name step
  with the start date in the app's calendar or set by a race date, the length's pop-up, the refusals, the
  generating screen, the program stored and made active, and This Week on its first week. The step, the draft,
  the bar, every word, attribute and tag of each step as the page writes it, the toast and every `ia_` key stay
  equal to today's page after every tap; after Generate the pop-up, the lines, the program in hand whole, every
  `ia_` key and This Week do, on the ten seeded programs on an empty phone and as a second program. 382 breaks, every one red, 7 of them on the sweep alone; the first part alone had let 4 of 96 through and the first whole run 1 of 382, each closed by a test before the whole set ran again.
  The look was measured beside today's own markup drawn by the simulator's Safari, every line within a point, and
  today's date and text fields tried there. The ledger rows of the wizard's two models are filled.
  Found by the measure, not ruled: Hybrid with Run a 5K or Run a 10K builds a race plan whose race is today; the
  rest day step's advisory box is drawn in no state (the handoff's section 12).
- **Done, phase 3's fifteenth session, row 6's second of two (Post-v0.263.0, no build):** his phone on IA Next
  build 127 (good but two things, both today's own and not ruled: the strength path's count reads 2/6 twice, and
  Reset on a date leaves a day chosen and the field blank; section 12 of the handoff). Then today's cardio goals
  step measured by taps (`tests/measure/native-wizard_cardio-goals.md`) and built on his "Concur, build it"
  (`docs/decisions/angular-screens.md`, `race-date.md` and `injury-overlays.md`, each an Expo entry): a goal
  takes a press and draws its form; number fields that keep and hand back what WebKit's do; the seed offer; the
  race date in the app's calendar, Reset back to the day it was drawn with; the card under it; the shorter plan's
  link; the start a race sets and the pop-up's race paths, now reached by taps. The seven lines the page repaints
  in place are held as they stand after every tap, a stale one included. 512 breaks, every one red. The look
  within a point beside today's own page in the simulator's Safari. Fixed on the way: the wizard was built again
  on its first step when a calendar closed (the root's keys). The ledger row of the page's cardio goal step test
  is filled. **Row 6 is built.**
- **Seen on his phone, IA Next 128** (2026-11-27, run 46008968268): "All good in IA 128". Row 6 is done.
- **Done, phase 3's sixteenth session, row 7's first of two (Post-v0.263.0, no build):** what is left of row 7
  measured on today's page (`tests/measure/native-row7_today.md`: of the row the beta already held the swap sheet,
  the add sheet, the toast and eight of nine pop-up callers; Random Workout's pools are the page's own, 149
  workouts and 668 cards, the session sheet's own with their log; only Complete, the reset and a card's Log store
  anything), the cut put to Mario as two sessions with the Bugs tab built as today's, and taken ("Concur, build
  it"). Built (`docs/decisions/wildcard.md`, the Expo entry): This Week's button with its counter, the sheet over
  the whole screen (the two filters, the two tap reset, the badge and title, the cardio block, the cards, the
  note, Complete or the done block), a swap, a minus and each put back on a Wildcard's own working day, a card's
  Log and drafts where today's go, Complete with its toast, This Week drawn again and the Wildcard's own pop-up 380
  ms on. What a day's open leaves behind on the page (the day last opened, the unit, the stale warning) is kept
  for the app's life, since a Wildcard's cards read it. After every tap the stores, the toasts, the counter, every
  field and, after every draw, the sheet whole stay equal to today's page: on The Half Manny and on the ten seeded
  programs (1,579 taps, 908 draws, every workout of See All shown on both). 137 breaks, every one red; the first whole run let 3 of 136 through, each closed before the whole set ran again.
  The look was measured beside today's own page in the simulator's Safari, every piece within a point. The ledger
  rows of the Wildcard's tests and of today's model test are filled. Found by the measure, today's own, not ruled:
  a Wildcard card is drawn and logged under the day last opened (the handoff's section 12).
- **Merged 2026-11-27** (pull request 69, main 4d13ee7, pipeline run 46051140015, IA Next 129 uploading when read).
  **Fixed in the same chat, from Mario's phone on build 128:** he could not put the keyboard away after typing a
  mile time in the wizard. The number fields' return key now says done and a drag on the wizard's page closes the
  keys (`docs/decisions/angular-screens.md`, the cardio goals entry); one test, three breaks, seen on the
  simulator. It goes up with the beta's next build.
- **Seen on his phone, IA Next 129** (2026-11-27, run 46051140015): "Good push!", after three reports on Random
  Workout that were each today's own and not ruled (no check for a Wildcard, D64; no mark before the program
  starts; no undo of one Wildcard; `docs/decisions/wildcard.md`). Row 7's first session is done.
- **Seen on his phone, IA Next 130** (2026-11-27, run 46062522849): "All good!" (the wizard's keyboard closes by
  the blue check and by a drag).
- **Done, phase 3's seventeenth session, row 7's second of two (Post-v0.263.0, no build):** today's Bugs tab
  measured piece by piece (`tests/measure/native-bugs-tab_today.md`), and one question put to Mario before Save a
  backup was built: a file the beta saves in today's format was loaded by today's page on 10 of 10 phones, every key
  replaced. His answer, "Yes, its own kind" (D297 P-NEXTKIND, `docs/decisions/data-backup.md`): the beta saves under
  `asylum-next-backup`, which today's app turns away, and loads both kinds. Built (`frontends/native/src/bugs/`): the
  screen as today's, top to bottom: the bug report (today's model, a copy held to the byte), the Look row (D261;
  the app draws by the stored look), Your data (Save a backup through the share sheet; Load a backup with its
  question, then the app started afresh, as today's reload), the Engine row in today's form, and the build's label.
  D287's check still runs under every load. After every tap the stores, the toasts, the look, the block and the
  report stay equal to today's page, on The Half Manny and on the ten seeded programs. 197 breaks of the tab's rules, every one red on the final code (`tests/measure/native-bugs-tab_breaks.md`). On the way: the first part of the first list, run alone, let none of 45 through; that list's whole set let 3 of 178 through, each a break that changed nothing (it took out half of a rule the code keeps twice), and each was made a real break; then 19 breaks were added for what the tab keeps while another tab is open and the whole set ran again, which let 1 of 197 through, a break whose own replacement had gone stale with that change; it was put right and run again alone.
  The look was measured beside today's own app on the simulator, every line of the first screen within a point.
  The ledger rows of the backup's, the look's and the bug report's tests are filled. The form takes a report from the beta
  (settled on his phone, IA Next 131, below). **Row 7 is built, and with it every row of phase 3.**
- **Seen on his phone, IA Next 131** (2026-11-27, run 46096340908): "All good on 131, got Sent ✓" (the Bugs tab
  as today's, and the bug form takes a report from the beta). **Phase 3 is done:** all seven rows built and seen
  on his phone.
- **Phase 4 measured and cut, and his GO given (Post-v0.263.0, no build):** what today's app holds, what the beta
  holds and what each piece needs, piece by piece (`tests/measure/native-phase4_pieces.md`), with a cut into five
  sessions put to him: the rest timer on the Dynamic Island; the recorder as today's; the recording screen as D272
  rules it; the watch import's read; the Profile page with Your watch and the guided setup. His answer, 2026-11-27:
  "Go, island first" (section 6, decision 18). Nothing built in that session.
- **Seen on `main`, pull requests 73 and 74** (2026-11-28, runs 46111488110 and 46154862677, merges e9fdd0c and
  fa88061): docs commits alone, so both TestFlight lanes were held on both runs and nothing new reached his phone
  (`docs/decisions/testflight.md`). IA Next stays at 131.
- **The rest timer put off until after the migration (Post-v0.263.0, no build; 2026-11-28):** phase 4's first
  build session measured today's rest stopwatch and its island (`tests/measure/native-rest-island_today.md`) and
  put D295's open call to him with a mockup. His answers: the timer on the island and the lock screen and nowhere
  else; then, once the simulator showed that iOS hides an app's own island while the app is in front, "we will
  build it later after the migration" (section 6, decision 19). Nothing built. Phase 4 is four sessions.
- **Seen on `main`, pull request 75** (2026-11-28, run 46168564029, merge 861d06b): four docs commits alone, so
  both TestFlight lanes were held and nothing new reached his phone (`docs/decisions/testflight.md`). IA Next stays
  at 131. Its push landed on his word without a green 60-second check: the check hit its limit four times with no
  test red while another chat used the simulator.
- **The recorder measured (Post-v0.263.0, no build; 2026-11-28):** today's recorder, call by call and state by
  state, and what the beta holds (`tests/measure/native-run-recorder_today.md`). The build needs no capability,
  no entitlement and no profile change: two permission strings and the location background mode, Info.plist
  lines all. The cut put to him: one session or two, one recommended, built in two steps. His answer, 2026-11-28: "One session".
- **The recorder built as today's (Post-v0.263.0, no version; 2026-11-28, `chat/run-recorder`):** phase 4's first
  build session, in two steps on his "One session". Today's `IAGps.swift` is a local Expo module, its Cordova
  plumbing replaced and every other line kept (`modules/ia-gps`); the app's side hands the screen today's eleven
  calls and one event; the screen draws today's rows and states with the second row and each split's climb; the
  Bugs tab has its Run recorder row; Record run opens the recorder out of the run card, with the workout above the
  clock and Ran without the phone?, so D294's door ends. The permission strings and the location background mode
  are Info.plist lines in `app.config.js`: no capability, no entitlement, no profile change. Seen on the simulator
  with a moving location, every line within 0.7 of a point of today's markup in WebKit
  (`tests/measure/native-run-recorder_look.md`; `docs/decisions/gps-recording.md`). Merged 2026-11-28 (pull request
  76, `main` d8bc8b0, run 46182443209): IA Next 0.263.0 (133) processed, under the profiles as they stood. His phone on
  133, 2026-11-28: "All good". Three sessions of phase 4 are
  left: the recording screen as D272 rules it, the watch import's read, the Profile page.
- **The recording screen measured and cut in two (Post-v0.263.0, no build; 2026-11-28, `chat/recording-screen`):**
  D272 items 3 to 5 read line by line against the beta's recorder (`tests/measure/native-recording-screen_today.md`).
  The gate is met (D293 item 5), so Save shows from the first build; Save goes through the hand log's writer
  (`persistLog`); the entry needs a field for the run's file id; core needs the guard's kind and the log fields;
  THE MOCKUP draws no live bar. Two coaching calls are open, kinds D272 did not measure: a target with no ceiling,
  and Save on a run with no time field, both answered as recommended (D272 Amendment 3). His answer to the cut, 2026-11-28: "Two sessions". First the screen,
  the summary and Save; then the live bar and "Back to your run", its look picked on a mockup first. Phase 4 is
  five sessions: four left.
- **Seen on `main`, pull request 77** (2026-11-28, run 46194296328, merge c724e4f): docs commits alone, so both
  TestFlight lanes were held and nothing new reached his phone. IA Next stays at 133.
- **Seen on `main`, pull request 78** (2026-11-28, run 46226019841, merge 8ddcee1): the measure and D272 Amendment 3,
  docs commits alone, so both TestFlight lanes were held. IA Next stays at 133.
- **The live bar's look picked (Post-v0.263.0, no build; 2026-11-29, `chat/live-bar`):** THE MOCKUP drew four places
  and two looks, live; Mario picked Above tabs and Quiet (D272 Amendment 4, `docs/decisions/gps-recording.md`). The
  second recording screen session now has its board. Phase 4 is five sessions: four left, as before.
- **The watch import's read measured and cut in two (Post-v0.263.0, no build; 2026-11-29,
  `chat/watch-import-measure`):** what the beta needs for Apple Health, Mario's three profile steps, the one phone
  check, the writer and the day (`tests/measure/watch-import_beta-read.md`). One coaching call, answered against
  the recommendation: the watch's numbers win over the phone's recording (D292 Amendment 4, "the watch should
  override"). His answer to the cut: "I concur with two session": the read, then the guided setup, then the
  Profile page. Phase 4 is six sessions: five left.
- **The recording screen's first session built (Post-v0.263.0, no version; 2026-12-03, `chat/recording-save`):**
  R2 over R3 out of the run card, the summary and Save to the day, as D272 items 3 to 5 with Amendments 1 to 3 rule
  them (`docs/decisions/gps-recording.md`, the entry at its end). Core holds the guard's kind and the log fields
  (`core/src/gps/run-log.ts`); the entry keeps the run's file id (`run_gps`); the day a run belongs to is kept under
  `ia_run_day` in the beta's own store. The Bugs row stays the test bench. Seen on the simulator beside THE MOCKUP
  drawn by WebKit. Merged 2026-12-03 (pull request 91, main a291b67, pipeline run 47256062677, IA Next 136
  processed); his phone on 136, 2026-12-04: "All good!".
- **The recording screen's second session built (Post-v0.263.0, no version; 2026-12-04, `chat/live-bar`):** the
  live bar and "Back to your run", as D272 item 3 with Amendments 2 and 4 rule them (`docs/decisions/gps-recording.md`,
  the entry at its end). A pill over the tab bar on every tab while a run is recording or paused with the recorder
  minimized; the card's button reads Back to your run with the bar's own time; a tap opens the recorder out of the
  bar and Minimize closes it into the run card; each tab's room grows by 64. Nothing under `core/` is edited and
  the bar stores nothing. Seen on the simulator beside the board's bar drawn by WebKit, on one build with no
  setting changed (`tests/measure/native-live-bar_look.md`); pushed to `dev` 2026-12-04. Merged 2026-12-04 (pull request 92, main eef11f6, pipeline run 47401571054, IA Next 137
  processed); his phone on 137, 2026-12-04: "All good on 137!". Phase 4: three of its six sessions built, three left (the watch import's read and its guided setup,
  the Profile page), then its exit gate.
- **The watch import's read built (Post-v0.263.0, no version; 2026-12-04, `chat/watch-read`):** a run a watch
  saves to Apple Health fills its run card or its rest day with nothing tapped, as D292 with Amendments 1, 2 and 4
  rule it (`docs/decisions/watch-import.md`, the read built). The HealthKit package with its read string and two
  entitlements, the app's first; the rule in core (`core/src/watch/import.ts`); the writes through the hand log's own
  writer; the watch's numbers over a phone's Save and a hand log over both; one key of its own, `ia_watch`; From your
  watch on the run card and Your run is in.; a plain Your watch block first on Bugs, whose Allow opens iOS's Health
  sheet. Seen on the simulator, a run read out of Health itself end to end (`tests/measure/native-watch-import_look.md`);
  merged 2026-12-04 (pull request 93, main 3ca590c, pipeline run 47442018885). That run's upload was refused: App
  Store Connect asks for a Health write string of any build that links HealthKit. The plugin is handed one now
  (pull request 94, main fc0ddfd, pipeline run 47461229672, IA Next 139 processed). His phone on 139, 2026-12-05:
  the read works and the distance matches COROS's own. **Known bug, parked by him for after the migration:** a run he
  paused comes in with the pause counted in its time, since COROS hands Health the total time alone
  (`docs/decisions/watch-import.md`, the paused run seen). His three HealthKit profile steps
  (`frontends/native/README.md`, HealthKit on the App ID) are done, 2026-12-04: the app's profile secret is replaced and
  the profile names HealthKit.
- **The watch import's guided setup built (Post-v0.263.0, no version; 2026-12-05, `chat/watch-setup`):** D292
  Amendment 3 with its corrections of 2026-11-29, for COROS alone (`docs/decisions/watch-import.md`, the guided
  setup built). A card on This Week while no watch is set up (Set it up, Not now, which hides it for good under a
  key of its own, `ia_watch_invite`); a cover over the whole screen with Steps the first time (the pick, Allow, the
  six taps in the COROS app, what the check found) and the Checklist after (three rows that tick themselves); the
  check, which counts the watch app's runs in Health over thirty days and writes nothing; and Your watch on Bugs
  with one button, Set it up and then Open. Seen on the simulator against the preview drawn by WebKit, each of the
  three answers read through HealthKit itself (`tests/measure/native-watch-setup_look.md`). Pushed to `dev` on his
  word and merged 2026-12-05 (pull request 97, main abd580b, pipeline run 47598828557; IA Next 140 processed); his
  phone on 140, the same day: "all good". Phase 4: five of its six sessions built, one left (the Profile page), then its
  exit gate.
- **The Profile page built (Post-v0.263.0, no version; 2026-12-05, `chat/profile-page`):** phase 4's last
  session, D298 P-PROFILE, layout A, the card keeping today's words (`docs/decisions/profile-page.md`, the Profile
  page built). The fourth tab reads Profile with the person mark; Profile holds Your watch, a card, and the bug
  report under a small label; a round Settings button opens Settings, with a back pill, which holds Look, Your
  data and, under For testing, Engine, the Run recorder and the build's label. Which page is open is kept while
  another tab is open. With no program the app opens on Programs. The names in code stay `bugs`. Seen on the
  simulator against the mockup drawn by WebKit (`tests/measure/native-profile_look.md`). Committed on the branch
  (c790f95) and pushed to `dev` on his word, 2026-12-05; merged 2026-12-06 (pull request 100, main 9b76876, pipeline run
  47612920765; IA Next 141 processed). His phone on 141, the same day: "All good". Phase 4: all six of its sessions are built. What is left of the phase is
  its exit gate, on his phone. The record merged 2026-12-06 as pull request 101 (main 88af958, pipeline run
  47617704514, docs only, no build).
- **Done, phase 4's exit gate (Post-v0.263.0, `chat/phase4-gate`), on Mario's phone, IA Next 141 from TestFlight.**
  One run did both halves, on his pick ("One run"). **The recorder:** IA Next's recorder beside the COROS Pace 4, read
  by `tests/measure/gps-recording_first-run.mjs` and the connector's records as today's app's run was: distance -0.16%
  against the watch (today's app +0.02%), each mile within 1.1 s of the watch's lap (today's 12.7 s), one fix a second,
  steps -1.40% (today's -0.36%). Both apps' Swift asks iOS for the same thing and both count with `core/src/gps`, so
  the columns differ by run, not by app: no worse, met (`tests/measure/gps-recording_gate-run.md`;
  `docs/decisions/gps-recording.md`, the exit gate). `gps-recording_watch-compare.js` was not run: it needs the
  watch's FIT file, and the connector's records answer the same question. **The watch import:** the phone's file was
  shared and deleted with no Save, and the watch's run then filled the run card with nothing tapped, From your watch
  under it, a time dose's two fields, its miles the watch's to the hundredth and its time 2 s over the watch's workout
  time (Health's total time): met (`docs/decisions/watch-import.md`, a run card filled by the watch). **Phase 4 is
  done.** The record merged 2026-12-11 as pull request 103 (main 399eb2c, pipeline run 48897140347, docs only, no
  build: both TestFlight lanes skipped, IA Next stays 0.263.0 (141)).
- **Phase 5's entry gate, read 2026-12-11 (`chat/cutover`):** phase 4's six sessions merged and its exit gate met
  (above); a start with no program opens Programs (D298, `tests/unit/native-profile.test.ts`, green); IA Next
  0.263.0 (141) processed. Met. The gap list read again against what phase 4 landed
  (`tests/measure/cutover_gap-list.md`): row 2 (the cold start) is built, row 14 is the Profile page with Settings
  behind its button, and the pieces it named as owed to the beta are all built and seen on his phone. One thing it
  could not count: the beta now stores three keys today's app never wrote (`ia_watch`, `ia_watch_invite`,
  `ia_run_day`) and a log entry's `run_gps`, so from the cutover every backup the Expo app saves under today's kind
  holds them, and decision 22's test loads them into today's page beside the two it names.
- **Phase 5, the cutover's build and its rehearsal (v1.0.0, `chat/cutover`, 2026-12-12), not yet merged.** Built
  as decisions 1, 20, 21 and 22 rule (D347, D348, D349): the Expo app is `com.bigyerr.ironasylum`, The Asylum, with
  today's icon; the Expo lane uploads to The Asylum's record with today's seven secrets; today's lane skips on
  every run; the app saves today's kind of backup. Decision 22's test is written and was red first. **Step 1, the
  rehearsal, on his backup** (`tests/measure/cutover_rehearsal-run.md`): 252 steps of every walker, 0 differences
  between the apps; on the simulator the Expo build installed over the Cordova build with the web view's storage
  untouched, 36 of 36 keys loaded and saved back equal, the recorder's list holding the Cordova app's runs. Two
  faults found and fixed (a walker's skip step; the title cut to "Race…"). The build number question (decision
  20's measure left it open): Apple's TN2420 says an iOS build number is unique inside one version's train only.
  **Mario's hands, done 2026-12-12:** HealthKit ticked on the App ID `com.bigyerr.ironasylum`; the profile Asylum
  App Store made again (his own Terminal check read the HealthKit key true in it); the secret `IOS_PROFILE_APP`
  updated (GitHub dates it 2026-12-12 15:45 UTC; only its name and date were read); the testers of today's app
  already stand on its record's list (the record is named Deepseat in App Store Connect).
  **Step 2, the engine check, met 2026-12-12:** on his phone, IA Next 0.263.0 (141) from TestFlight, Profile,
  Settings, Engine: his word, "yep passes" (a pass reads Lattice 864 of 864 match. Half Manny matches.). Core's
  engine is the same code in 1.0.0: the release changes `core/src/version.ts` alone in core.
  **Step 3, the real move, done 2026-12-12.** His second GO ("GO, backup saved, push it"); pushed by `land.mjs`
  (dev 52e2179); merged 2026-12-12 as pull request 104 (main a520fa7, pipeline run 49000532579), tagged `v1.0.0`. The run ended
  green: the Expo lane signed and uploaded The Asylum 1.0.0 (143) to the real record and it was processed, today's
  lane skipped, live 1.0.0. On his phone: the update installed over the Cordova app, the backup loaded ("loaded,
  all good"), the recorder's list held his runs ("runs are there"). The backup he loaded was that morning's, handed
  back from the worktree's `temp/`: he had kept no copy on the phone, and had updated before a fresh one was saved.
  The old web view's storage stays in the app's container, untouched: until **2027-03-12** (90 days from the
  install, decision 11), then deleted only on his word.
  **Step 4 and the exit gate, closed 2026-12-12 on his word:** he dropped the seven days the same day ("yeah close
  it today"). 0.263.0 stays in TestFlight's previous builds while Apple keeps it; IA Next's record is idle. The
  session's copy of his backup was deleted from the worktree's `temp/`.
- **Next:** features, in the Expo app alone, as he brings them up: first the liquid tab bar (decision 27), then
  the four ruled builds (decision 26). The delete step still waits for decision 24's session (the ledger) and
  decision 23's (the Maestro flows and the numbers check). The Monday after the clocks go forward (decision 12) is
  ruled D306 and built in v1.1.1; a session moved off a day that already has a logged lift (section 7) is ruled D303,
  not built. Still not ruled: a stored config whose sports or rest days are not a list, which
  stops the page's launch where the Expo seam hands back the stored program. Ruled 2026-11-14 (D289 P-NATIVEWRITES,
  `docs/decisions/data-backup.md`) and built in phase 3's second session: the beta writes to its own copy, its
  launch included.

**Decided (Mario, 2026-11-11):** React Native, not SwiftUI. iPhone only. The end goal is an App Store release, and the
first public build is the React Native one. The Cordova build never ships publicly, so the only data that ever moves is
Mario's. **Why (Mario, 2026-11-11):** React Native is the platform the product has to be on. A public app has to be a real
iPhone app, and what comes next (app blocking through Screen Time, NFC unlock) is native work. The tab bar and viewport
bugs (D256, D280, D285) set it off; they are not the reason, and fixing them would not change the decision.

**Out of scope (Mario, 2026-11-11):** the tab bar and every other web view bug. No more work goes into them; they end
when the app leaves WebKit. Today's app is changed only for the migration itself (the phase 1 lift) or to protect
Mario's data and training before cutover. Everything else found along the way is carried in this file and fixed
inside the migration, in the code that replaces it.

**What cannot break (Mario's six):**

1. The engine in `core/` stays unchanged. The 864 config lattice and the HALF_MANNY digest stay green at every step, and
   before cutover they pass on the phone itself.
2. The stored program grid comes across byte for byte (V202: 9 of 9 logged runs flipped off target when it did not).
3. Mario's logs. Everything under the `ia_` keys is the only copy. Today's app keeps working until cutover, and his
   real data moves to the new app only on his GO, behind a backup he saved first (the date hold was lifted, Mario
   2026-11-12, section 6 decision 13).
4. Every backup file the current app has ever written loads in the new app.
5. No test is deleted until its replacement passes and has been shown to go red when the code is broken on purpose.
6. No redesign. The Track look carries over as it is.

**How to read the numbers.** A number marked *measured* came from a command run on 2026-11-11 (the script, or the run,
is named). A number marked *estimate* is the session's judgment and nothing more. Web facts carry their source in
section 7.

---

## 1. The inventory (measured)

`node tests/measure/rn-migration_inventory.mjs` wrote `tests/measure/rn-migration_inventory.md` (the full tables) and
`tests/measure/rn-migration_test-ledger.md` (one row per test file). Static counts over the tree at v0.261.1. Run it
again at the start of every phase: the numbers move as the app does.

### 1.1 Code

| Area | Files | Lines | Size | In the move |
|---|---|---|---|---|
| The engine, `core/src/engine` | 18 | 8,784 | 661 KB | stays, unchanged |
| The rest of `core/src` (domain types, format, gps, semver, version) | 14 | 1,438 | 58 KB | stays |
| The legacy script, `frontends/app/src/legacy/src/js` | 25 | 10,423 | 696 KB | its logic lifts into core (phase 1), its screens are rewritten |
| The legacy CSS | 10 | 1,115 | 105 KB | becomes React Native styles, the Track tokens carried over |
| The legacy HTML | 5 | 382 | 22 KB | rewritten as components |
| The Angular app, TypeScript | 87 | 11,759 | 583 KB | screens rewritten, pure models reused |
| Native plugins, Swift (`IAGps`, `IAIsland`, `RestTimerWidget`, `RestTimerAttributes`) | 4 | 616 | 24 KB | reused |
| The widget hook (`add-widget-target.js`) | 1 | 349 | 16 KB | replaced by a config plugin |

### 1.2 Screens

- **The legacy page:** 6 screens (`screenHome`, `screenWeek`, `screenProgress`, `screenBugs`, `screenWizard`,
  `screenGenerate`), 12 sheets and pop-ups, 4 tabs. The wizard has 7 steps.
- **The Angular app** (what the iOS build draws): **23 screen folders, 41 components.** They reach into the legacy
  script in **406 places** (the "bridge calls" column in the inventory). Each one is logic that has to exist in core,
  or in the new screen, before that screen can be rewritten. The heaviest: the session sheet (97), the wizard (64),
  This Week (38), Progress (34), the swipe deck (31), the program list (27).
- **A reading, not a count:** about 25 surfaces to rebuild. 4 tabs, the wizard and its generating screen, 3 full layers
  (session sheet, swipe deck, run recorder), 8 sheets, 4 pop-ups, and the chrome (tab bar, toast, update banner, rest
  timer).

### 1.3 Storage

- **59 direct `localStorage` calls** (29 reads, 22 writes, 6 removes, 2 scans), **all in 8 legacy files.** The engine,
  the rest of core and the Angular screens make none. `storage.ts` holds 18 of them.
- **17 `ia_` key families:** `ia_programs`, `ia_active`, `ia_logs_`, `ia_hist_`, `ia_comp_`, `ia_parts_`, `ia_exw_`,
  `ia_edits_`, `ia_swaps_`, `ia_swapct_`, `ia_moves_`, `ia_wild_`, `ia_pop_`, `ia_remind_`, `ia_reminded_`,
  `ia_season_`, `ia_theme`.
- **One backup format.** `BACKUP_FORMAT = 1` (`data-backup.ts`, D264, v0.253.0): `{kind, format, version, made, data}`
  where `data` is every `ia_` key exactly as stored, as strings. 17 releases have written it (v0.253.0 to v0.261.0, by
  tag). There is no older format to support.
- **Where the logic to lift lives:** `storage.ts` (27 functions: programs, logs, history, completion, parts, drafts),
  `program-manage.ts` (`refreshProgram` and the freeze), `overlays.ts` (`applyOverlays`: injury and travel, mixed with
  its sheet), `swaps-edits.ts`, `log-entries.ts`, `data-backup.ts`, `progress-data.ts`, `day-status.ts`,
  `popups-streaks-reminders.ts`. `exStoreKey` and `EX_KEY_ALIAS` are already in the engine (`exercise-library.ts`).

### 1.4 Tests

(The baseline before phase 1. `tests/measure/rn-migration_inventory.md` and the ledger are regenerated as phases
land, so their totals run ahead of this table.)

| Suite | Runner | Files | Tests (static) | Assertions (static) | Tests at run time |
|---|---|---|---|---|---|
| `tests/unit` | Vitest | 23 | 262 | 786 | 1,561 with integration (1,559 pass, 2 skipped) |
| `tests/integration` | Vitest | 63 | 1,084 | 3,789 | counted above |
| `tests/sweeps` | Vitest, CI only | 29 | 208 | 709 | 247 pass, 263 s on this Mac |
| `frontends/app/test/unit` | node:test | 41 | 323 | 980 | 342 pass |
| `frontends/app/test/integration` | node:test | 8 | 58 | 149 | 68 pass |
| `backend/test` | node:test | 11 | 86 | 312 | not run today |
| **Total** | | **175** | **2,021** | **6,725** | |

Static counts read `test(`/`it(` and `assert…(`/`expect(` calls, so a loop counts once. Plus 16 golden files in
`tests/snapshots/` (527 KB) and the Docker e2e: **5 app journeys, 59 steps**, each photographed in both builds and
compared, plus the website's and the admin's (9 step ids in `pages.ts`).

**The baseline every phase is held to (measured on v0.261.1):** HALF_MANNY digest `147f083be4e04e34`; the lattice
golden file holds 864 entries; all 29 sweeps green.

**What drives what.** Almost every test in `tests/` boots the legacy page in the VM harness, most through a helper in
`tests/support/`. Followed through, the first pass by rule reads:

| Plan | Meaning | Files | Tests | Assertions |
|---|---|---|---|---|
| KEEP | engine and core tests, pure models, the server, repo tools | 62 | 513 | 1,714 |
| RE-POINT | same assertions, the program built by `@ia/core`, no page booted | 43 | 523 | 1,677 |
| REPLACE | a React Native screen test takes its place; logic assertions move with the logic | 61 | 878 | 3,044 |
| RETIRE | what it tests is gone at cutover (the web view, a stylesheet, Cordova tooling) | 9 | 107 | 290 |

The rule over-reads REPLACE: a file lands there when it or a helper touches the page's elements at all. Phase 1 will
move much of that (logging, history, the freeze) into RE-POINT, because the logic leaves the page. Every row is
confirmed by hand in the phase that touches it.

### 1.5 What the app asks of the device

`iaIsland` (the rest timer's Live Activity) in 7 places, `iaGps` (the run recorder) in 7, `navigator.share` in 4 (the
backup), one file input (loading a backup), `fetch` in 3 (the update check, the bug report). No notifications, no
audio, no wake lock, no canvas. 46 inline SVGs, 155 `innerHTML` writes and 137 handlers written into markup: all of
that is drawing, and it is rewritten, not ported.

---

## 2. The phases

Mario's order is kept. Three changes, each with its reason:

- **Phase 1 gains one step and one hold.** An engine check on today's app (2.1, step 2), because the phone's
  JavaScript engine has never been run against the lattice, and the answer is the baseline for everything after. And
  the freeze lift waited until after 2026-12-06, because it rewrites the code that reads Mario's stored grid while he
  is still training on it (lifted by Mario on 2026-11-12, section 6 decision 13).
- **Phase 2 gains a native spike:** an empty widget target and one Swift module that build, sign and upload from CI.
  Whether today's Swift drops into an Expo project and signs with two profiles is the largest unknown in "Expo or
  bare". Finding out in phase 4, fifteen sessions in, is too late.
- **The race plans ruling (D270, proposed, not built) sits between phase 5 and phase 6.** It changes engine output, so
  it cannot run inside the migration, and the plans as they stand cannot go public (section 5, risk 3).

**Total size: 32 to 41 sessions (estimate; the watch import added two to phase 4, section 6 decisions 17 and 18).** At one
phase step per session, with Mario's phone checks between.
Phase 6's 2 to 3 are in that figure and are parked (section 6 decision 16): the migration ends at phase 5.

### Phase 1: golden records, then the logic into core (6 to 7 sessions)

**Entry gate:** Mario's GO. v0.261.1 or later on `dev`, the 60 second check and the sweeps green.

1. **Golden records first (1 session).** A capture tool drives today's page in the VM harness through whole
   histories (build, log lifts and runs, skip, swap, add, move a rest day, flag an injury, travel, finish weeks, let
   weeks pass unopened, edit a past day, save and load a backup) and writes every `ia_` key as stored, plus the grid
   `refreshProgram` hands back. One golden file per scenario in `tests/snapshots/`, reviewed as a diff. The spread:
   the 10 seeded programs of `program-output.json`, a sample of the lattice, and the hostile ones: a program eight
   weeks stale, a race date in the past, the clock moved across a daylight saving change and a year end, three time
   zones (`TZ=America/New_York`, `Pacific/Auckland`, `UTC`), logs for a day the grid no longer holds, old `ia_exw_`
   slugs that only `EX_KEY_ALIAS` resolves, an older program missing newer fields, a key holding broken JSON, storage
   that refuses a write, an emoji in a note. Also one backup made by each of the 17 tagged releases since v0.253.0
   (`tools/app-at.mjs <tag>`), kept as a corpus: the answer to "every backup ever written".
2. **The engine check in today's app (same session, Mario's call, section 6).** A line on the Bugs tab that runs the
   lattice and HALF_MANNY on the phone and prints how many digests match. It tells us whether the phone already
   prescribes what CI pins.
3. **The lift, a slice a session (4 to 5 sessions).** A storage interface in `core/` (`get`, `set`, `remove`, `keys`,
   all synchronous, strings in and out) with two implementations: the browser's `localStorage`, and a plain map for
   tests. Then, in this order: `storage.ts` (programs, logs, history, completion, parts); `log-entries.ts` and the
   set logging rules; `swaps-edits.ts`; `progress-data.ts` and `day-status.ts`; `data-backup.ts` (snapshot, read,
   load); then (no longer held for 2026-12-06, decision 13) `overlays.ts` (`applyOverlays` only, its sheet stays) and last
   `program-manage.ts` (`refreshProgram` and the freeze). `applyOverlays` moved behind the race (Mario,
   Post-v0.261.6): `refreshProgram` runs it on every launch, before the freeze, so it rewrites the grid the way
   `applySessionSwaps` and `applyDayEdits` do, and those wait for the freeze slice. Each slice is plain TypeScript in `core/src/app-state/`, the legacy file keeps
   a thin caller, and it ships as the next PATCH (the migration bump policy, Mario 2026-10-12). A page function a move
   leaves with no caller (legacy, Angular through the bridge, tests) is deleted with the move, not kept as a caller of
   nothing (Mario, Post-v0.261.5). A core function only the tests call is listed in `tests/harness.js` `EXPORT_NAMES`:
   the module blocks export only what a page file or that list names, so deleting its last page caller drops it from
   core's exports and the tests that import it stop loading (Mario, Post-v0.261.6: `writeDayHistory`, when
   `saveDayHist` went).

**Exit gate:** every golden record reproduced byte for byte by the lifted code, under V8 in CI. The 59 direct storage
calls down to the one browser implementation. Every re-pointed test green and red on its named break (section 3.4).
The lattice, HALF_MANNY and all sweeps unchanged. Nothing visible changes except the engine check line.

**Deleted:** the legacy bodies of the lifted functions, as each slice ships. No test.

**Mario by hand, before installing any phase 1 build:**
1. Open the app, tap the Bugs tab, tap **Save a backup**.
2. In the share sheet choose **Save to Files**, then **iCloud Drive**, then **Save**.
3. Install the new build from TestFlight.
4. If anything looks wrong: open TestFlight, tap Iron Asylum, tap **Previous Builds**, install the one before. Then
   Bugs tab, **Load a backup**, pick the file from step 2. (The Previous Builds step is from memory of TestFlight, not
   checked today.)

### Phase 2: the shell, one screen, and the engine on the phone (4 to 5 sessions)

**Entry gate:** phase 1's exit gate, except the freeze slice may still be waiting for December 7. Mario's GO.

- An Expo app (SDK 58, React Native 0.88, Hermes) in `frontends/native/`, beside today's `frontends/app/`, which is
  not touched. **Its own bundle id** (for example `com.bigyerr.ironasylum.next`), so both apps sit on the phone side
  by side and today's app is never replaced before cutover.
- The storage interface's third implementation, on SQLite (`expo-sqlite/kv-store`, synchronous).
- Load a backup, read only: the new app takes a backup file and shows it. It writes nothing back to the old app.
- **One screen end to end: This Week**, the screen Mario opens every day, drawn from the lifted logic with the Track
  tokens.
- **The engine on the device:** the same engine check as phase 1, in the new app. On the phone, under Hermes.
- **The native spike:** an empty widget target and a no-op Swift module, built, signed and uploaded by CI.
- CI: a `native (Expo)` job beside today's `native (iOS simulator)`, and a second TestFlight lane for the beta app.

**Where it stands (session 1, Post-v0.262.0, `docs/decisions/engine-check.md`):** the Expo app is in
`frontends/native/` (SDK 58.0.25, React Native 0.88.1, Hermes V1, `com.bigyerr.ironasylum.next`), its one screen the
engine check, and the `native (Expo)` job builds it. On the simulator under Hermes: Lattice 864 of 864 match. Half
Manny matches. Took 133 s, against 30 s under JavaScriptCore. Found on the way, for later sessions: the generated
project uses CocoaPods (installed on the Mac with Homebrew; CI's runner has it), and Expo 58's iOS floor is 16.4,
above today's 15 (D282), which matters at cutover, not for the beta.

**Session 2 (Post-v0.262.0, D287 P-NATIVEIMPORT, `docs/decisions/data-backup.md` and `docs/decisions/stored-state.md`):**
the storage interface's third implementation, core's `StateStore` on expo-sqlite/kv-store 58.0.17
(`frontends/native/src/store/`), and the Backup row: a backup file loaded read only into it with core's reader and
loader, every `ia_` key then checked against the file by value and by sha256, refused and kept nothing on any miss.
Every stored-state golden record, the sweeps' too, comes out the same with every test phone's storage on SQLite under
`node:sqlite` with the kv-store's own statements (`tests/integration/native-store.test.ts`). On the simulator under
Hermes the v0.261.0 corpus backup loaded 8 of 8 keys, every hash matching, and the app's database file read off the
simulator held each value byte for byte. Found on the way: SQLite stores text as UTF-8, so a lone surrogate comes back
as U+FFFD with the same sha256; the import compares the values themselves too. What is left of the exit gate: Mario's
phone (a copy of his backup, the lattice under Hermes there), This Week, the spike, the second TestFlight lane.

**Session 3 (Post-v0.262.0, D288 P-NEXTLANE, `docs/decisions/testflight.md`):** the native spike and the second
TestFlight lane. `@bacons/apple-targets` 5.0.0 adds an empty `RestTimerWidget` target
(`frontends/native/targets/RestTimerWidget`, bundle id `com.bigyerr.ironasylum.next.RestTimerWidget`) on every
`expo prebuild`, and a no-op Swift module (`frontends/native/modules/ia-spike`) is found by Expo's autolinking; `ios/`
stays generated and uncommitted, so 4.1's fallback was not needed. On the simulator the Bugs screen reads "Swift
answers." and the built app holds the widget extension. The lane is three `next TestFlight` jobs on `main`, signed by
today's signing code, no EAS, beside today's lane and apart from it. A build goes up once: the version stays core's
and the build number counts the commits that changed `frontends/native`, `core` or `tests/semver.js`. The gate skips,
green, until Mario's two profile secrets are set (`frontends/native/README.md`, TestFlight from CI, has his browser
steps). Found on the way: the plugin writes the widget's `Info.plist` into `targets/`, which is committed; an
unsigned device archive (`npm run archive-ios`) proves the release path up to the signature, and the signed archive
first runs on `main`. What is left of the exit gate: Mario's steps and the first upload, his phone (a copy of his
backup, the lattice under Hermes there), This Week.

**Session 4 (Post-v0.262.0, `docs/decisions/this-week.md`, D276, D278, D279 and D284 in the Expo app):** the first
upload ran on `main` (run 43546144149: `0.262.0 (100)`, signed, processed), and Mario's phone read **Lattice 864 of
864 match. Half Manny matches. Took 92 s.** and, for a backup saved by today's app, **Loaded 36 of 36 keys. Every hash
matches the file.** This Week is drawn in the Expo app, read only (`frontends/native/src/this-week/`): today's own
model and strip placer, copied and held equal to the byte; the 16 page readers the screen needs, line for line, held
equal to the page's over whole histories; core's readers of the stored state under them. **Measured first
(`tests/measure/native-this-week_reads.md`): the grid the screen draws is `refreshProgram`'s, which is still in the
page, and the stored grid differs from it on 127 of 350 days in the week holding today.** So the Expo screen's grid is
the stored one behind one seam (`liveProgram`), right wherever nothing has touched a day since it was stored, and the
side by side on Mario's phone is only the gate's proof once phase 1's last two slices (`applyOverlays`, shipped in v0.262.1, then
`refreshProgram` and the freeze, shipped in v0.262.2) are in core and the seam reads them. What is left of the exit gate: the
seam, and Mario's side by side. **Mario's phone, 2026-11-14** (build 101 beside today's app, Week 12 of THE
HALF MANNY): the frame, the strip's marks and both cards' names match; three differences, each in the grid (two
strip words, the run card's pace and note, the lift card's first movement), as measured
(`docs/decisions/this-week.md`).

**Exit gate:** on Mario's phone, with a copy of his real backup loaded: the lattice at 864 of 864 and HALF_MANNY at
`147f083be4e04e34` under Hermes; every `ia_` key's sha256 equal to the backup's after import (the app refuses the
import otherwise); This Week showing the same week, day, cards and numbers as today's app, checked side by side by
Mario; the spike in TestFlight.

**Deleted:** nothing.

**Mario by hand** (full numbered steps come with the phase, they depend on what App Store Connect shows that day):
register the second bundle id and its App Store Connect record, make its two profiles, enter its secrets in GitHub.
All in the browser. No Xcode.

### Phase 3: the remaining screens, most used first (13 to 17 sessions)

**Entry gate:** phase 2's exit gate. The freeze slice shipped. Mario's GO.

The order is the session's reading of what Mario uses daily (no usage numbers exist):

| # | Screens | Sessions (estimate) |
|---|---|---|
| 1 | The swipe deck: cards, set logging, Call it | 2 |
| 2 | The session sheet and its log (wheels, set rows, the RPE card, the 1RM card) | 3 |
| 3 | The run card, the cardio sheet, the rest timer (no Live Activity yet; the floating timer taken out again, decision 15) | 1 to 2 (taken in 1) |
| 4 | Progress: journal, charts, ledger, estimator | 2 to 3 (taken in 2: the run cards' drawing second) |
| 5 | The program list and its sheets (goal, mile, mile lock, injury and travel, rest day) | 2 to 3 (taken in 3: the list with the goal sheet and the mile pencil; the rest day sheet with the mile nudge; injury and travel) |
| 6 | The wizard and generating | 2 |
| 7 | Swap, add, Random Workout, pop-ups, the toast, the Bugs tab, backup, theme | 1 to 2 (taken in 2: Random Workout; then the Bugs tab with the Look row, the backup and the bug report) |

The session sheet is taken in two sessions, not three (Mario, 2026-11-16, "Concur build", on the measure's
proposal): its log's run fields and wheels move to row 3 with the cardio sheet, which is the same piece.

Row 5 is taken in three sessions (Mario, 2026-11-18, "Concur, build it", on the measure's proposal): the
Programs tab with the goal sheet and the mile pencil; the rest day sheet with the coach's mile nudge; Hurt? and
Traveling? with their chip and check in. The rest day sheet and the injury chip are written by the page as markup,
with no Angular model to copy, and the third session adds two native packages (a date box, the clipboard).

Row 6 is taken in two sessions (Mario, 2026-11-20, "Concur, build it", on the measure's proposal): the bar, the
five card steps, the name step with its start date and Generate first, which makes a program end to end on the
strength path; then the cardio goals step's goals, their forms and number fields, the seed offer, the race date
and the card under it, and the shorter plan's link. In the first, the cardio goals step opens and shuts its sports
and lists their goals, and a goal takes no press.

Row 7 is taken in two sessions (Mario, 2026-11-27, "Concur, build it", on the measure's proposal): the swap sheet,
the add sheet, the toast and eight of the nine pop-up callers were already built with the screens they belong to,
so what was left is Random Workout, taken first with the ninth pop-up, and the Bugs tab as today draws it (the bug
report, the Look row, Save a backup and Load a backup with its question). The Bugs tab is built as today's; the
Profile page Mario named on 2026-11-22 is set for phase 4, when Your watch has something to show on it.

Each screen: built from the lifted logic and the Angular screen's pure model where one exists, its tests written from
the ledger, then **checked against the old build** on the same backup (section 3.3).

**Motion is not held to today's (Mario, 2026-11-16, section 6 decision 14).** A screen's words, numbers and behaviour
are today's, and its proof is as before. Its motion is built once and judged on his phone: no frame by frame
recording, no break and no test is owed for how a thing moves, and a motion he names is fixed.

**Exit gate, per screen:** its ledger rows filled (replacement named, counts after, red on its break). Its numbers
match the old build's on the rehearsal backup and on the 10 seeded programs. Mario has used it on the phone.

**Deleted:** nothing from the old app. It is still the daily driver.

### Phase 4: GPS, the Live Activity, the widget and the watch import (6 sessions, the import cut in two 2026-11-29; cut 2026-11-27, section 6 decision 18; the Live Activity put off until after the migration, 2026-11-28, decision 19)

**Entry gate:** phase 3's run card done. Mario's GO. (The floating rest timer is out of the Expo app, section 6
decision 15. The rest timer is not built here: decision 19 puts it after the migration.)

`IAGps.swift` and `IAIsland.swift` become two local Expo modules, the Swift kept, the Cordova plumbing replaced.
`RestTimerWidget.swift` and `RestTimerAttributes.swift` move unchanged into the widget target the spike proved.
(Decision 19, 2026-11-28: the island's three files do not move in phase 4. `IAGps.swift` alone becomes a module,
the widget target stays empty and `NSSupportsLiveActivities` is not set.)
Background location, its permission strings and its App Store wording are set here. So is Motion & Fitness
(`NSMotionUsageDescription`, today's words in `ia-gps/plugin.xml`): from v0.263.0 the recorder also reads the step
counter and the barometer (D296, `docs/decisions/gps-recording.md`). That Swift is in `IAGps.swift`, so it moves with the
module; the distance (D293's 10 m rule) and the steps, cadence and climb are counted in `core/src/gps`, which stays, and
the Expo screen draws the second row (Climb, Cadence, Steps) and each split's climb as today's does. Save to the day
(D272 items 3 to 5: the recording screen as R2 over R3, Save behind the gate, the live bar and "Back to your run") is
built here once, in the Expo app, and never in today's app (Mario, 2026-11-22, "Phase 4, once").

**The watch import** (D292 with its three amendments, `docs/decisions/watch-import.md`; section 6 decision 17), one
session of its own and new to the beta, since today's app has none: a run the watch records fills its run card by
itself. It reads Apple Health, where the COROS app writes each run (the route Mario's own run settled on 2026-11-22);
no server and no COROS sign in. HealthKit comes in as an Expo module (`@kingstinct/react-native-healthkit` with
`react-native-nitro-modules`, measured 2026-11-15), with its read permission strings and the background delivery
entitlement. HealthKit is a capability, so Mario ticks it on the App ID `com.bigyerr.ironasylum.next` and makes its
App Store profile again (`IOS_PROFILE_NEXT_APP`); the widget's profile does not change. The setup is Amendment 3's:
the one-time card on This Week, Steps the first time, and the Checklist behind the Your watch block on the Bugs page.
The session's first step on the phone confirms COROS writes each run as a workout as well as its distance; if it
does not, the import reads COROS's MCP instead and the ruling goes back to coach.

**Exit gate:** a real run by Mario with the phone recording beside the COROS Pace 4, compared by
`tests/measure/gps-recording_watch-compare.js`, no worse than today's app on the same route. (The rest timer's
Live Activity left this gate with decision 19.) A run Mario records on the watch alone
fills its run card with nothing tapped, its fields as D292 rules. All through TestFlight, not a cable. **Met**
(Post-v0.263.0, IA Next 141, one run for both halves; `tests/measure/gps-recording_gate-run.md`, and phase 4's entry
under "Where phase 1 stands", Done, phase 4's exit gate).

**Deleted:** nothing.

### Phase 5: cutover (2 to 3 sessions)

**Entry gate:** phases 1 to 4 done. Mario's GO for the rehearsal, and a second GO for the real move. (It no longer waits
for 2026-12-06: Mario lifted that hold on 2026-11-12, section 6 decision 13. A fresh backup before each install stays.)

1. **Rehearsal.** Mario saves a backup and sends it to the Mac (AirDrop into `temp/`, never the repo). The session
   loads that copy into the new app on the simulator and into today's page, and compares every screen's numbers
   (section 3.3): every week, every day, every logged set and run, Progress, the ledger, streaks. Zero differences, or
   each one explained and ruled.
2. **The engine check** on the phone again, on the release build.
3. **The real move.** The React Native app takes the real bundle id, `com.bigyerr.ironasylum`, and installs over the
   Cordova app as an update. Mario loads his backup. The old web view's storage stays in the app's container,
   untouched, as a second copy.
4. **Seven days of holding.** Mario trains on the new app. The old build stays in TestFlight's previous builds.

**Exit gate:** seven days with no data fault, and Mario's word. **Met 2026-12-12, on his word, the seven days dropped
by him** ("can we just cutover today and then work on stuff as i bring them up?", then "yeah close it today"), on
the session's recommendation: what protects his data does not hang on the week (the old web view's storage kept
to 2027-03-12, 0.263.0 in TestFlight's previous builds, the new app's backups loading in the old build), and the
delete step cannot come before decision 24's and decision 23's sessions anyway. **Phase 5 is done but for its
delete step; the migration's building is finished.**

**Before anything is deleted (the test ledger's session, 2026-12-12):** the walks are frozen (section 6, decision 28)
and the Maestro flows are built (decision 23; both done 2026-12-13). The OPEN rows of the ledger were split on 2026-12-12 (the OPEN split,
decision 24): the 4 that are left wait for the freeze (the stored state's golden walks) or for the step itself (two
tools' tests). The ledger's head (`tests/measure/rn-migration_test-ledger.md`) lists what the step may and may not
remove.

**Deleted, only after the exit gate:** the Cordova project (`config.xml`, the plugin JavaScript and hook, `ios.mjs`),
the Angular app, the legacy script, CSS and HTML, `build-index` and the VM harness, the RETIRE rows of the ledger, the
app's Docker journeys and the parity collage, and the Engine row on the Bugs screen (D286, both apps): from then on
CI's Hermes job proves the engine on every push, so the athlete never needs the button. The root `index.html` and Pages go only if Mario retires the web app
(section 6).

**Done at v1.3.0 (2026-12-14, `chat/delete-step`), but for the Engine row.** All of `frontends/app` went (the
Cordova project, the Angular app, the legacy source and its builder), with `tests/harness.js`, the 141 REPLACE and
RETIRE files of the ledger and the support files only they reached, the old app's Docker journeys, its parity and
its band of the collage (the e2e is the website and the admin, as the backend serves them), the tools that read the
page (`app-at`, `same-script`, `engine-move`, `ts-expect`, `ts-narrow`, `deploy-check`), and from the pipeline the
Cordova compile proof, the Pages build, the deploy proof and today's TestFlight lane. The ledger's check reads 181
files, every one agreeing, and 141 rows of files that went, none still there. The release signing moved to
`frontends/native/scripts/signing.mjs`; the version lives in `core/src/version.ts` alone; the backend's `/app/` copies
the root `index.html`, frozen at 1.1.2. **The Engine row stays on The Asylum's Profile** (Mario, 2026-12-14, "Keep
it for now", `docs/decisions/engine-check.md`): no CI job runs the check under Hermes (the Expo job compiles the
engine to bytecode and does not run it), so the row is the one run where the phone runs the engine. It goes once a
CI step runs the check on the simulator.

**Brought back down, at the same time:** the tests job's time limit in `.github/workflows/pipeline.yml`. It was raised
from 25 to 40 minutes on 2026-11-17 for the migration only (Mario: "i dont think it needs to be that long after"):
the files that hold the Expo app equal to the page were 494 s of the job's 2,148 s of test time then, and go with the
page. Measure the job on a slow and a fast runner once they are gone, and set the limit from the slowest. **Set to 25
at v1.3.0:** the whole suite ran 236 s on Mario's Mac with the page gone; the first CI runs of `dev` are the slow and
fast runners' numbers, read before it moves again.

### Between 5 and 6: the race plans (D270), its own ruled release

The engine is free to change again once cutover holds. D270 P-OWNPLANS (proposed, `docs/decisions/race-plans.md`)
replaces the transcribed plans, moves HALF_MANNY to a new printed digest and regenerates the goldens, by the normal
ruling path. It is the entry gate to phase 6, not part of the migration.

### Phase 6: App Store submission (2 to 3 sessions, plus review time). Parked by Mario, 2026-11-20

**Parked (section 6 decision 16):** not part of the migration, not counted in its progress, started only on his
word. The text below is kept as it was written.

**Entry gate:** phase 5's exit gate. D270 shipped. Mario's GO.

The store page, screenshots, the privacy answers and the privacy manifest, the location wording, an attribution line
for the NSW guide, no SEAL or trident marks, a support address, the age rating, export compliance (already declared).
Built with the SDK Apple requires that month. An external TestFlight group first.

**Exit gate:** approved and live.

**Deleted:** nothing.

---

## 3. The test plan

### 3.1 The ledger

`tests/measure/rn-migration_test-ledger.md` has one row for each of the 175 test files: its tests and assertions
today, what it drives, and its plan. The phase that touches a file confirms its row by hand, then fills in the
replacement and the counts after. Rules:

- **A retired test carries a written reason in its row.** "What it tests is gone" names the thing.
- **Assertion counts are compared before and after, per row and in total.** A replacement with fewer assertions says
  why in its row. The total today: 2,021 tests, 6,725 assertions.
- **No row's file is deleted before cutover holds,** and never before its replacement is green and has been red on
  its named break.

**From the test ledger's session (2026-12-12, decision 24):** the ledger is written by
`node tests/measure/test-ledger_write.mjs` from the decisions (`tests/measure/test-ledger_rows.json`) and the tree,
and `--check` refuses a row whose plan disagrees with what the file reaches by its imports
(`tests/measure/test-ledger_page-reach.mjs`). Its plans: KEEP, RE-POINTED, SPLIT, CARRIED, NEW and EXPO OWN stay;
REPLACE and RETIRE go with the old app; OPEN and EXPO ON PAGE are held. Its head lists what the delete step may and
may not remove. The breaks are `tests/measure/test-ledger_breaks.mjs` (one a stand-in, `--check`, in parts), and
`tests/measure/test-ledger_page-gone.mjs` runs every staying file with the old app's folder removed in a copy.

### 3.2 Which runner runs what

| Kind | Runner | Where |
|---|---|---|
| The engine, the lifted logic, formats, semver | Vitest, as today | `tests/` on `@ia/core`, in CI on Linux and in the 60 second check |
| The golden records and the lattice | Vitest, as today | `tests/sweeps`, CI |
| The same engine suite under Hermes | the engine check in the Expo app | the simulator (checked in phase 2, session 1: React Native 0.88.1's `hermes-compiler` package carries `hermesc` for Linux, macOS and Windows but no Hermes VM, so no CI step can run the lattice under Hermes without building Hermes from source; `tests/measure/engine-check_hermes.mjs` compiles the engine with `hermesc`) |
| React Native screens | Jest with `jest-expo` and React Native Testing Library | `frontends/native/`, CI on Linux and the 60 second check |
| Journeys | Maestro on the iOS simulator | the macOS job |
| The engine on the phone | the engine check screen | by Mario, at the phase 2 and phase 5 gates |
| The server, the website, the admin | as today | unchanged |

### 3.3 The journeys worth rebuilding, and what replaces the parity collage

Five journeys exist today, 59 steps. Rebuild four as Maestro flows, shorter, because screen tests now carry the detail:

1. **First program:** the wizard to a built program on This Week.
2. **A lift day:** open the deck, log sets, swap one move, Call it, see it on This Week and Progress.
3. **A run day:** open the run card, log a run by hand, see its pace on Progress.
4. **Life happens:** flag an injury, move a rest day, skip a part, undo it.

Dropped as journeys, kept as screen tests: the goal and mile sheets, Random Workout, the rest timer's drag.

**The parity collage becomes a numbers check.** Pixels cannot match between a web view and native text, so the diff
changes from pictures to content. One seeded state is loaded into both apps. For every screen the old build's visible
text is read (the page, in the harness) and the new build's (the simulator's accessibility tree, through Maestro), and
the numbers and labels are compared as lists: zero differences or a named, ruled one. A side by side picture of each
screen pair is still laid out on one board, for Mario's eye, not for a machine.

### 3.4 How a break covers the new tests

**What the repo says today:** the sabotage suite was deleted on purpose (test migration phase 3), and Mario questioned
bug injection as a standing practice. The rule that replaced it is "each test fails on the previous release". That
rule has nothing to say about a rewrite: on the previous release the new screen does not exist, so its test fails for
the wrong reason.

**The proposal (Mario's approval needed, section 6):** a one time break per replacement, not a standing suite. When a
test replaces a ledger row, the row names one deliberate break of the code under test, as a small patch ("the week
index off by one", "the freeze skips Sunday"). `tools/red-check.mjs` applies the patch to a scratch copy of the tree,
runs the test, and passes only if the test goes red. The patch is kept beside the ledger, the result is written in the
row, and nothing broken ever touches the working tree.

---

## 4. The four questions

### 4.1 Expo or bare React Native?

**Expo.** SDK 58 (released 2026-10-15, React Native 0.88), with the native project generated on every build and never
committed, which is the rule this repo already lives by for Cordova's `platforms/`.

- **The Swift we have** goes in as local Expo modules (`IAGps`, `IAIsland`): the Expo Modules API is Swift first.
- **The widget and Live Activity** keep their Swift, in a widget target added by a config plugin
  (`@bacons/apple-targets`). Not `expo-widgets`: that library has widgets written in TSX with Expo UI, which would
  mean rewriting a widget that works.
- **App blocking later:** `react-native-device-activity` wraps FamilyControls, ManagedSettings and DeviceActivity and
  ships an Expo plugin. The hard part is not Expo: Apple must approve the Family Controls entitlement for the app and
  for each of its extensions, separately. Ask early.
- **NFC later:** `react-native-nfc-manager` ships an Expo config plugin and needs a development build, which we have.
- **Builds stay on GitHub Actions** with the signing scripts already written (`scripts/signing.mjs`, seven secrets),
  not EAS Build. (EAS pricing was not checked.)

**The strongest argument against:** `@bacons/apple-targets` calls itself experimental, and extension targets are
where Expo is thinnest. Today that is one target; with app blocking it becomes three or four. If the plugin fails us,
the fallback is to commit the generated `ios/` folder and keep everything else. That is a step back, not a rewrite,
and phase 2's spike finds out before any screen depends on it. **The spike's answer (phase 2, session 3):** 5.0.0, the
newest, was released before SDK 58 and still generated one widget target on SDK 58.0.25 with nothing committed under
`ios/`; it built for the simulator and archived for a device. One target is proved, not three or four.

### 4.2 Where can the phone's JavaScript engine change a result?

Grepped across the engine, the rest of core, the legacy script and the Angular app (inventory, section 5). CI runs V8,
today's phone runs JavaScriptCore, the new app runs Hermes.

**In the engine, three places:**

1. **Every random draw rides on `Math.sin`.** `seededRand(seed)` is the fraction of `Math.sin(seed + 1) * 10000`
   (`exercise-library.ts:307`). `Math.sin` is not required to be bit exact across engines. Hermes calls the
   platform's `std::sin` (read in its source); V8 carries its own. A last bit difference only matters when a draw
   lands on a boundary, so it is rare, but it would move a program. **Caught by:** a table of `Math.sin` for every
   seed the lattice uses, compared bit for bit across V8, the phone today and Hermes; then the lattice itself on the
   phone.
2. **One sort depends on the phone's language.** `core-legs.ts:460` breaks a tie between two exercise names with
   `a.localeCompare(b)` and no locale. On a phone set to another language the tie can fall the other way: the same
   seed, a different program. This is true in today's app too, and it matters most for a public release. **Caught
   by:** the engine check with the phone's language changed. **Not fixed here:** the engine stays unchanged in this
   migration. It needs coach's ruling (measure how many lattice programs it can touch first).
3. **`Math.log` (4 calls, one interpolation in `cardio-progression.ts`) and `Math.pow` (1 call, the long run's
   growth in `nrc-race-bike-swim.ts`).** Same class as `Math.sin`. Whether a last bit survives the rounding that
   follows was not traced. **Caught by:** the lattice on the phone.

**Dates in the engine are safe:** `calendar.ts` builds every date from numbers (`new Date(y, m - 1, d)`), never from a
string. No `Date.parse`, no `Intl`, no `toLocale…` in the engine. `Math.random` appears nowhere in it. It has no bare
sort: 14 sorts, each with its own comparator (the tie-break above is inside one), and Hermes's sort is stable (read
in its source).

**In the logic to lift:** `swaps-edits.ts` has 2 `localeCompare` calls and 1 bare `.sort()`, `data-backup.ts` 1 bare
`.sort()` (bare sorts are by code unit, the same everywhere). They are read by hand in their slice, and the golden
records run under three time zones.

**On screens (rewritten, so rules for the new code):** 4 places build a date from a string
(`new Date(iso + 'T00:00:00')`), which the specification reads as local time; Hermes's handling was not confirmed in
its docs. 10 `toLocaleDateString` or `toLocaleString` calls pinned to `'en-US'`, and 4 `toLocaleString()` calls with no locale, which print
`1,234` or `1.234` by the phone's region. The rule for the new app: dates only through core's `_parseLocalDate`, and
every number and date an athlete reads printed by formatters in `core/src/format` that take no locale from the phone.
The numbers check (3.3) catches a slip.

### 4.3 What do CI and the checks become, and what do Mac runners cost?

| Today | Becomes |
|---|---|
| `unit and integration tests` (Linux, 11 min) | the same, plus the Jest screen tests and the engine under Hermes |
| `app and backend` (Linux, 1 min) | the server as today; the app half becomes type check, lint and Jest for `frontends/native` |
| `e2e` (Docker, 5 min) | the website and admin stay in Docker; the app's journeys move to Maestro in the macOS job |
| `native (iOS simulator)` (macOS, 3 min) | `expo prebuild`, an Xcode build for the simulator, the Maestro journeys, the boot marker |
| `TestFlight` gate, upload (macOS, 4 min), processed | the same three jobs calling the Expo build; a second lane for the beta app until cutover |
| The 60 second check's build lane | today's page build stays until the web app is retired; it gains the native app's type check and Jest. A Metro bundle is added only if it fits in 60 seconds (not measured) |

Both builds run in CI from phase 2 to cutover. Durations are from run 43035392583 (`dev`) and 42972111032 (`main`).

**Mac runner cost: nothing today.** The repository is public (read from the API), and standard GitHub runners are free
for public repositories. **If the repo goes private** (a decision already held, handoff §12): macOS is $0.062 a
minute against $0.006 for Linux, and the Free plan includes $12 a month. Today's Mac use is 3 minutes a push and 4 a
release. A React Native build with journeys is 15 to 25 minutes (estimate, not measured). At this month's pace, 99
pipeline runs in 31 days, that is roughly $90 to $155 a month if every push built it. The fix if it comes to that: run
the macOS job only when the native app's files change.

### 4.4 Can the new app pull the old `ia_` keys from the web view by itself?

**Not during the beta, and it does not need to.** Web view storage lives in the app's own container, keyed by bundle
id. The beta has a different bundle id (it must, so today's app keeps working), so it cannot see it.

**At cutover, probably yes:** the new app takes the real bundle id and installs as an update, so the old storage is
still on disk. A small Swift module could open a hidden web view on the old address (`app://localhost`) and read the
keys out. That is about a session of work and was not tried.

**The pick: use the backup file.** It already is every `ia_` key exactly as stored, its reader is tested, Mario is the
only person moving, and it leaves a file he holds. The web view's copy stays where it is as a second copy.

---

## 5. Risks, worst first

| # | Risk | How it gets caught |
|---|---|---|
| 1 | **A phase 1 slice misreads or damages Mario's live logs while he is training.** The lifted code runs on the only copy. | Golden records byte for byte before any slice ships. A backup saved before each install (the numbered steps in phase 1). The previous TestFlight build as the way back. (The freeze slice's hold until 2026-12-06 was lifted on 2026-11-12, decision 13.) |
| 2 | **The stored grid is not identical after the move** and logged runs flip off target (V202). | sha256 of every key at import, and the import refused on a mismatch. The rehearsal on a copy. The numbers check on every screen. |
| 3 | **The public build carries plans it may not carry.** The four race plans are another publisher's weeks in order, and its terms allow personal use only (handoff §12, D270 proposed). | It is the entry gate to phase 6: D270 shipped, or Mario rules otherwise. Named here so it is not found at review. |
| 4 | **The engine prescribes something else on the phone** (`Math.sin`, the language dependent sort, `Math.log`, `Math.pow`). | The engine check on today's app in phase 1 and on the new app in phases 2 and 5: 864 of 864 and HALF_MANNY's digest, once more with the phone's language changed. The `Math.sin` table. |
| 5 | **Coverage quietly lost in the rewrite.** 61 files and 3,044 assertions touch the page's elements. | The ledger with counts before and after. No deletion before cutover holds. A named break for every replacement. |
| 6 | **The native pieces do not survive the move:** the Live Activity, the widget, background GPS, three signed targets in CI. | The phase 2 spike. A real run and a real rest timer through TestFlight in phase 4. |
| 7 | **Dates shift in the lifted freeze:** week boundaries across daylight saving, a time zone change, a year end. **One instance is confirmed** (section 7: the Monday after the clocks go forward). | Golden records under three time zones and across those dates, in place since phase 1 step 1. The freeze slice last, with the most scenarios. |
| 8 | **Numbers and dates print differently** (the phone's region, Hermes's formatting). | Formatters in core that take nothing from the phone. The numbers check. |
| 9 | **Two apps to maintain for months.** Every feature built on the old app is built twice. | Mario's decision on a feature freeze (section 6). |
| 10 | **The ground moves:** an Expo SDK every two to four months, Hermes V1 new this year, Apple's yearly SDK deadline. | Pin SDK 58 until cutover. One upgrade, on purpose, before phase 6. |
| 11 | **The cutover update is refused or loses the container** (version order, the bundle id handover). | The first real build is 1.0.0, above every 0.x. The backup file is the data path, so the container is a bonus, not a need. Rehearsed on the simulator with an install over the Cordova build. |
| 12 | **The side by side beta needs Apple setup only Mario can do.** | Numbered browser steps at phase 2. No secret passes through a session. |
| 13 | **CI gets slow or, if the repo goes private, costly.** | Section 4.3. The macOS job run only when native files change. |
| 14 | **The engine is slower under Hermes.** Measured in phase 2 session 1 on the simulator: 133 s for the 865 builds against 30 s under JavaScriptCore, about 155 ms a build. `refreshProgram` rebuilds the program on every launch. | The engine check's time on Mario's phone at the phase 2 gate, and a launch timed when This Week arrives. |

---

## 6. Mario's decisions

Each with the session's pick first.

1. **When is 1.0.0?** **Answered 2026-12-01: at cutover ("Concur"), the first Expo build on the real bundle id
   (decision 20).** Pick: the first React Native build that takes the real bundle id, at cutover. By this repo's own
   rule a MAJOR is stored data that needs a migration, and that is the day it happens. Against: the App Store launch
   is the public milestone, and 1.0.0 could wait for it.
2. **The web app: freeze or retire?** **Answered 2026-12-01: keep it, frozen ("Yeah keep it frozen").** The Pages
   page stays up, at the last page built before phase 5's delete step, and is not taken down at the App Store launch:
   a free link to show the app, older than his. The Cordova build still retires when cutover holds (decision 20).
   Nothing is built for the page after the delete step, and the page's source and harness go as phase 5 says; the
   root `index.html` stays as served. At the delete step the version lines' check stops asking `index.html` to move
   with the app, and the deploy proof (`tools/deploy-check.mjs`) leaves the pipeline, which also ends its stuck Pages
   failures. A backup still crosses both ways (decision 22). Pick was freeze, then take Pages down at the App Store
   launch. Against keeping it: whoever opens it sees an older app.
   The pick as first written: freeze it on 2026-12-07 (fixes only), retire the Cordova build when
   cutover holds, and take the Pages page down at the App Store launch. Against: Pages is free and is a way to show
   the app without TestFlight.
3. **May phase 1 slices reach your phone before the race?** **Answered 2026-11-11: yes ("ok"), for v0.261.2, each
   install behind a backup saved first (phase 1's numbered steps). The freeze slice still waits for 2026-12-07.** Pick: yes for the small ones, each behind a backup you
   save first, and the freeze slice only after 2026-12-06. Against: any change under your logs three weeks from a
   race is a risk you do not need; holding all of phase 1 off `main` until December 7 costs about two weeks.
4. **The engine check on today's app.** **Answered 2026-11-12: yes, one line on the Bugs tab that runs the lattice and
   HALF_MANNY on the phone and prints how many digests match (D286, `docs/decisions/engine-check.md`). With it, GO for
   phase 2 once it ships.** Pick: yes, one line on the Bugs tab. It is the only way to learn what the
   phone prescribes today. Against: it is a visible change in a phase that promised none.
5. **Your real backup on the Mac for the rehearsal.** Pick: yes, in `temp/` (gitignored), deleted after. It never
   enters the repo or leaves the Mac.
6. **A feature freeze on the old app.** Pick: from December 7, bug fixes only. Can't run? (D249) and the recorder
   stages are built once, in the new app. Against: phase 3 is long, and you train on the old app the whole time.
7. **The race plans before the App Store (D270), and whether the repo goes private.** Pick: concur D270 and ship it
   after cutover; leave the repo public until then, since private costs the Mac minutes in 4.3.
8. **The language dependent sort in the engine.** Pick: coach measures it and rules after cutover, with D270. It is
   wrong today in the same way, and the engine does not change during the migration.
9. **The break rule for replacement tests (3.4).** Pick: approve it as written, as a rule for this migration only.
10. **The Family Controls entitlement.** Pick: ask Apple now for the main app. It is one form, approval can take
    weeks, and the bundle id will not change.
11. **The old web view storage after cutover.** **Answered 2026-12-01: yes ("Yessir").** The web view's `ia_` keys
    under `Library/WebKit` stay untouched for 90 days from the cutover build's install, a second copy nothing reads,
    and are deleted only on Mario's word after that. Pick: leave it untouched for 90 days, then delete on your word.
12. **The clocks-forward defect (section 7).** Pick: rule it and fix it inside phase 1's freeze slice, after
    2026-12-06, as its own D-code: that slice rewrites those lines anyway, and nothing reads wrong for you before
    2027-03-14. Against: it is a real defect in the app today, and a southern hemisphere athlete would meet it in
    October; but there is no such athlete until the public build.
13. **The December 6 holds.** **Answered 2026-11-12: lifted** ("dont worry about the december 6 race, lets get this
    moving"). The freeze slice (phase 1 step 3), the cutover (phase 5) and moving Mario's real data no longer wait for
    2026-12-07. A backup saved before each install still guards his logs, and each phase still starts on his GO.
    Decision 3's "the freeze slice still waits" and decision 12's "after 2026-12-06" are superseded by this one.
14. **What may be cut to shorten the rest.** **Answered 2026-11-16: one cut, motion** ("just kill number one for
    motion matches, and we'll keep the rest of the stuff"). Asked after the deck's fifth session, which was all motion,
    with about 16 to 21 sessions left to cutover by this plan's estimates. Five cuts were put to him. Taken: the
    beta's motion is no longer held to today's (phase 3, above). Words, numbers and behaviour stay today's. Kept as
    they were: a break per rule for every screen (decision 9), the wizard and the whole of Progress before cutover,
    the GPS recorder in phase 4, Random Workout. The session's reading, his to overrule: a number a ruling set for a
    motion (D275 call 16's 420 ms) is still carried where a screen has one, since it costs nothing, and nothing is
    owed to prove it. Motion already built and tested (the deck's swipe, pager and opening) stays as it is.
15. **The rest timer in the new app.** **Answered 2026-11-17, unasked** ("I'm good with taking out the rest timer
    entirely, we'll be shifting to the Dynamic Island later, keep it in the PWA though since we can't use Dynamic
    Island on that one"), in his phone report on IA Next build 119, where the floating timer of row 3 was all
    good. The Expo app's floating rest timer comes out, and phase 4 builds its rest timer on the Dynamic Island.
    The page keeps its own (D295 P-ISLANDONLY, `docs/decisions/rest-timer.md`). Open for phase 4: what on a screen
    starts a rest once no floating tab is there.
16. **Phase 6, the App Store.** **Answered 2026-11-20: parked** ("i dont intend on submitting it to the app store yet
    i just wanna do this migration and keep working on the app", then "Concur, park phase 6"), after the merge of
    pull request 59, when he asked what the last step of the progress notes meant. The migration ends at phase 5,
    cutover: the Expo app replaces today's on his phone through TestFlight, which is the private channel to his
    phone and no part of the App Store. Phase 6 stays written below as it was and is not counted: no progress note
    lists it as owed, no session steers toward store requirements, and it starts only on his word. One line of it
    still binds whenever that is: the race plans as they stand cannot go public, so D270 comes before any public
    release (section 5, risk 3). The 2026-11-11 decision that an App Store release is the end goal is not withdrawn;
    it has no date.
17. **The watch import.** **Answered 2026-11-25: phase 4** ("yeah lets cook this into phase 4"). D292
    (`docs/decisions/watch-import.md`) is built once, in the new app, as one more session of phase 4 beside the
    recorder's move, and its exit gate gains a run recorded on the watch alone that fills its card. Pick was phase 4:
    its HealthKit module, permission strings and signing profile are the kind of work phase 4 already does, and its
    exit gate already runs with the watch. Against: phase 4 grows by a session, and building it after cutover would
    have kept the migration to what today's app holds.
18. **Phase 4's cut and its GO.** **Answered 2026-11-27: "Go, island first"**, on the measure of phase 4 piece by
    piece (`tests/measure/native-phase4_pieces.md`). Five sessions, in this order: (1) the rest timer on the Dynamic
    Island, with D295's open call, what on a screen starts a rest; (2) the recorder as today's (the module, the
    screen, the Bugs row, Record run opening it); (3) the recording screen as D272 items 3 to 5 rule it, which may
    take two sessions; (4) the watch import's read (D292), before which he ticks HealthKit on the App ID
    `com.bigyerr.ironasylum.next`, makes its App Store profile again and replaces `IOS_PROFILE_NEXT_APP`; (5) the
    Profile page, Your watch and the guided setup, its shape picked from a mockup first. Then the exit gate. Pick
    was the island first: the smallest Swift, seen whole on the simulator, and the first real code through the
    beta's lane. Against: the recorder first would have given him more runs on the beta before cutover.
    Amended by decision 19: session (1) is put off until after the migration, and four are left.
    Amended 2026-11-29 ("I concur with two session"): session (4) is two, the read with a plain Your watch
    block on the Bugs page, then the guided setup behind it; the Profile page follows as its own session
    (`docs/decisions/watch-import.md`, the build cut in two). With the recording screen's two, phase 4 is six.
    The Profile page's shape picked 2026-11-29 on a mockup ("A"): Your watch and the bug report on Profile, a
    settings button for Look, Your data and the test tools, the cold start with no program on Programs
    (D298 P-PROFILE, `docs/decisions/profile-page.md`).
19. **The rest timer waits until after the migration.** **Answered 2026-11-28**, in phase 4's first build
    session, after the measure of today's rest stopwatch (`tests/measure/native-rest-island_today.md`) and D295's
    open call put to him. On a mockup of a rest button in the beta's deck: "i only want the timer on the dynamic
    island. nowhere else and it should be on the lock screen too". The simulator then showed that iOS hides an
    app's own island while that app is in front, so the open beta would show no clock and hold no way to start a
    rest; its buttons would have to stand on the lock screen and on the island held open. His answer: the timer
    waits, "we will build it later after the migration". Phase 4 loses its first session and is four: the
    recorder as today's, the recording screen as D272 rules it, the watch import's read, the Profile page. The
    island's Swift does not move, the widget target stays empty, `NSSupportsLiveActivities` is not set, and
    phase 4's exit gate loses its Live Activity line. **What follows, his to overrule:** the Expo app has no rest
    timer at cutover, so from cutover until it is built his phone has none (today's app has the floating timer
    and the island; the page keeps its own, D295). Phase 5 settles what becomes of the rest timer's tests when
    today's app goes: cannot break 5 asks for a replacement, and there will be none yet. Open for when it is
    built: what starts a rest, with the iOS rule in hand (`docs/decisions/rest-timer.md`). Amends decisions 15
    and 18 and D295's "Phase 4 builds its rest timer on the Dynamic Island".
20. **The bundle id at cutover: move or keep both.** **Answered 2026-12-01: move** ("yeah move it"), on the cutover's
    measure (`tests/measure/cutover_bundle-move.md`). The Expo app takes `com.bigyerr.ironasylum`, the name The
    Asylum and today's icon, and installs over the Cordova app as an update; its widget becomes
    `com.bigyerr.ironasylum.RestTimerWidget`. The Cordova lane stops uploading, and IA Next's record and lane are
    retired. What follows: once the watch import lands, HealthKit (with background delivery) is ticked again on the
    real App ID and `IOS_PROFILE_APP` is made again, by Mario's hands; the next lane signs the real ids; the code
    that names `.next` changes with it (the measure's section 3), and `scripts/ios.mjs` takes the real id on the
    simulator for the rehearsal's install over the Cordova build. Written 2026-12-11 as D347 P-REALID
    (`docs/decisions/testflight.md`). Pick was move: one app, one lane, one record.
    Against: IA Next would have stayed a place to try a build without touching his real data.
21. **The edge swipe back (D277) in the Expo app.** **Answered 2026-12-01: drop it** ("Drop it"), on the cutover's
    gap list (`tests/measure/cutover_gap-list.md`, finding 1). The Expo app has no edge swipe: every page closes by
    its own Back, and from the cutover his phone has none. Today's swipe back goes with the Angular app at phase 5's
    delete step, and its tests (`frontends/app/test/unit/swipe-back.test.ts`) retire with it for this reason. The
    rehearsal sees it as absent and nothing else. Written 2026-12-11 as D349 P-NOEDGESWIPE
    (`docs/decisions/swipe-back.md`). Pick was build it before cutover: he uses it today and asked for
    it. Against: a session before the cutover, and decision 14 already cut the motion.
22. **The kind of backup the Expo app saves from the cutover (D297's open question).** **Answered 2026-12-01: today's
    kind** ("Today's kind, just make a note we need to test the new wildcard logging"). From the cutover build the
    Expo app saves `asylum-backup`, format 1, as today's app does, so a backup made in the new app loads into the old
    build on the way back (phase 5 step 4); it still loads both kinds (D297 item 3). Until the cutover the beta keeps
    `asylum-next-backup`, as D297 rules. **Owed by the cutover, a test:** a file the Expo app saves holding the
    Wildcard's log (`ia_wildlog_<program>`, D301) and the done mark D302 stores, loaded into the last Cordova build,
    and what that build then shows and keeps; red first on a break. Written 2026-12-11 as D348 P-ONEKIND
    (`docs/decisions/data-backup.md`). Pick was today's kind: the way back can load the
    new app's backups. Against: the old app loads keys it may never have written, and that was untested.
23. **Section 3.3's Maestro journeys and numbers check: build them, or let the walkers stand in.** **Answered
    2026-12-01: build them too** ("Build maestro too!"), on the cutover's gap list (finding 3). Section 3.3 stands as
    written: the four Maestro flows (first program, a lift day, a run day, life happens) drive the Expo app on the
    simulator, and the numbers check compares the old build's visible text (the page, in the harness) to the Expo
    app's accessibility tree, through Maestro, on one seeded state, every screen, zero differences or a named, ruled
    one, with the side by side board for Mario's eye. The walkers (`tests/support/native-*.ts`) stay as well. They
    are built before phase 5's delete step and each is red first on a break (cannot break 5), so the app's Docker
    journeys and the parity collage go only after them. The swipe back (decision 21) and the rest timer (decision
    19) are not in them. Pick was the walkers alone: they already hold every screen and key equal. Against: nothing
    would drive the real app end to end on the simulator.
    **Built 2026-12-13 (`chat/maestro-flows`, no build).** The four flows are `tests/maestro/flows/*.yaml`, run by
    `tests/maestro/run.mjs` on an empty store or on the seed (`tests/maestro/seed.ts`, HALF_MANNY's choices with no
    race date, written through the Expo app's wizard writer), and in CI's Expo job on the simulator build it makes.
    Each went red on its own break and a control stayed green (`tests/measure/maestro-flows_breaks.md`). Where they
    depart from section 3.3: the run day reads its pace on This Week, since Progress draws no pace for one run; life
    happens skips a deck card and puts it back, since This Week's Skip pill in the Expo app is drawn and inert. The
    numbers check read the old app in the simulator's Safari, through the same Maestro reader, instead of the page in
    the harness: one instrument on both sides. No number differs on any of five screens
    (`tests/measure/maestro-numbers.md`); the board is https://claude.ai/artifact/EPHca27SWCg3UTPUoAze3M.
24. **When the ledger's tests are re-pointed at core.** **Answered 2026-12-01: its own session, after the cutover's
    seven days on his phone and before the delete step** ("Concur with you"), on the cutover's gap list (finding 2:
    44 REPLACE and 41 RE-POINT rows of `tests/measure/rn-migration_test-ledger.md` name no replacement). That session
    regenerates the ledger, re-points every test that boots the page only to reach the engine, names a replacement
    or a written reason for every row, and proves each replacement red on a break (cannot break 5); the delete step
    follows it. The cutover session itself does not touch them. Pick was its own session: the cutover stays small.
    Against: one more session, and the old app's code stays in the repo longer.
    **Ran 2026-12-12 (`chat/test-ledger`).** The engine's tests run from core alone (`tests/support/core-engine.ts`):
    40 files re-pointed and 6 split, the same tests; 32 files carry the Angular app's model tests onto the Expo copies; every row of the
    ledger is decided (285 files: 111 stay, 101 go with a stand-in or a reason, 73 are held). It did not clear the way by
    itself: 21 files are OPEN (engine or stored state tests still inside a page file) and decision 28 follows.
    **The OPEN split ran 2026-12-12 (`chat/open-split`, on Mario's "Go" after the measure).** Of the 411 tests those 21
    files declare, 85 were the engine's, 113 the stored state's, 200 the page's own and 13 not placed
    (`tests/measure/open-split_placement.md`). Thirteen files were split or re-pointed: the engine's tests run from
    core, the stored state's on core's state files imported with a store in memory, and the page's own moved whole
    into `<name>-page.test.ts`; four whole-page files were re-planned. The same tests and counts, file for file; 113
    staying files green with the old app gone; 90 of 90 breaks red. The ledger is 297 files: 124 stay, 117 go with a
    stand-in or a reason, 56 are held (52 walks, 4 OPEN). None of the 4 OPEN holds an engine or state test beside
    page tests: two are the stored state's golden walks, which decision 28's freeze records, and two test tools the
    delete step changes. So the freeze and decision 23 are what stand before the delete step.
25. **The rest timer's tests at the delete step (decision 19 left them to phase 5).** **Answered 2026-12-01: retire
    them** ("Concur"), with the reason written in the ledger's row for each: no rest timer until after the
    migration, and that timer is a new build with its own rules (what starts a rest), so it gets its own tests. They
    go with the Angular app and the island plugin at the delete step, after decision 24's session. Pick was retire.
    Against: they hold timing rules (keeping the time through a background) the new timer might want back; the code
    stays in git's history.
26. **The four ruled builds and the cutover's place in the Fable queue.** **Answered 2026-12-01: the Expo app only,
    after the cutover** ("yeah thats fine"). The order: phase 4's five sessions, then the cutover (whose rehearsal
    compares two apps that match), then the Wildcard build (D299 to D301), the This Week build (D302 to D309), the
    wizard build (D310 to D315) and the copy build (D316 to D320), each in the Expo app alone. Amends every one of
    those rulings that reads "both apps": today's app is not changed for them. So decision 22's test loads into the
    last Cordova build a file holding keys that build never wrote (`ia_wildlog_`, D302's mark). Pick was this order:
    no build into code about to be deleted, and he reaches the new app sooner. Against: the This Week fixes reach
    his phone a week or two later.
27. **The liquid tab bar (D266) in the Expo app.** **Answered 2026-12-12: right after the move** ("right after"),
    raised by Mario in the cutover's chat ("IA NEXT doesnt have our sweet bubble animation"). Today's tab highlight
    stretches and glides to the tab tapped, can be grabbed and dragged, and every press sinks and springs back
    (D266 P-LIQUIDTAB, v0.254.0, his "Fluid"; `docs/decisions/tab-bar.md`). The Expo app's highlight jumps, takes
    no drag and shows no press: it went with decision 14's cut of motion, and the cutover's gap list did not name
    it beside the edge swipe, which it should have. It is built in the Expo app to D266's own numbers as the first
    build after the cutover's merge, ahead of the four ruled builds (decision 26), and goes up as the next build
    with no version of its own. Pick was after the move: the rehearsal passed on this code, and the tab bar is in
    the app's shell, which many tests name line for line. Against: he touches that bar on every screen, so for a
    few days the new app feels flatter than the one it replaces.
28. **The walkers' freeze.** **Answered 2026-12-12: its own session, before the delete step** ("go"), on the test
    ledger's measure: 35 of the Expo app's 59 test files boot the old page as their reference (the walks, 218 tests
    and 955 assertions) and 17 more read the old app's files, so the stand-ins the ledger names would go down with
    the harness. Each walk's page side is recorded once into a golden file while the two apps are equal, then the
    walk runs on the Expo side alone; when a ruling moves a program the record is regenerated on purpose and its
    diff reviewed, as program output's is. Until then the old page's boot (`tests/harness.js`, `tests/support/app.ts`,
    the page's build) may not be removed, and decision 23's "the walkers stay" reads: they stay, frozen. Pick was
    its own session: the ledger's 185 rows and the freeze in one chat risk a wrong call on either. Against: keeping
    the harness and the frozen `index.html` as the reference is cheaper and the walks run unchanged; but the first
    engine ruling (D270) makes core's programs differ from the frozen page's, and every walk goes red at once.
    **Cut into four slices by its measure (2026-12-12, Mario's "Go" on the first):** 35 walks and 17 unit files
    stand on the page, 2,158,053 comparisons whose values are 6.8 GB written out, so a record holds a digest for
    what is compared and the value only for what a walk starts from (`tests/measure/walkers-freeze_measure.md`,
    `tests/support/walk-tape.ts`). Slice 1 froze this week's launch walk, its sweep and the store, recorded the
    stored state's golden walks and split 15 unit files. Slice 2 (2026-12-13) froze the deck's family: the deck,
    the pop-ups, the deck's logging, its swaps, the session sheet and the cardio sheet, six helpers cut in two and
    twelve walk files (15 FROZEN, 21 still on the page). Slice 3 (2026-12-13) froze the sheets and the lists:
    Random Workout, the change sheet, the rest sheet with the mile nudge, the Programs tab, Progress and the Bugs
    tab, six more helpers and twelve walk files (27 FROZEN, 9 still on the page). Slice 4 (2026-12-13) froze the
    wizard and the five small walks (the live bar, the recording screen, the watch import, its guided setup and
    Profile) and took out the last of the live walk: 34 FROZEN, and one file left on the page,
    `unit/native-testflight.test.ts`, which the delete step decides. The freeze is done.

---

## 7. Found along the way, and sources

**Found by the golden records (2026-11-11), not ruled and not fixed:**

- **The Monday after the clocks go forward reads as the week before.** `calcCurrentWeek` and `refreshProgram` count
  days as milliseconds over 86,400,000. After a spring change a local midnight is an hour short of a whole day, so
  from then on every Monday reads as the previous week; Tuesday to Sunday read right. Shown twice: New York on Monday
  2027-03-15 (the app reads week two, the calendar says three), and Auckland on Monday 2026-10-05 (week five for six).
  The autumn direction reads right, which is Mario's case this year. The golden record holds today's behaviour, so the
  move into core reproduces it; the fix is its own ruling (decision 12).
- **A seeded test config the wizard refuses.** The swim 500 config carries no timed 500, which the wizard has required
  since it asked for one. The sweep gives it one. Nothing in the app is wrong.

**Found by the fourth lift slice's measure (2026-11-11), not ruled and not fixed:**

- **A session moved off a day that already has a logged lift comes back on that day.** The rest sheet's Move offers
  any day with no completion and no logged field. A logged lift, a set draft and a part skipped alone are none of
  those, though each snapshots the day. Move such a day's session onto a rest day and train it there, and both days
  hold a snapshot; the next launch restores both and reads the move as already applied, so the session shows on the
  old day (open, with its logged lift) and on the new one (trained). Shown on HALF_MANNY, week 1: Monday with one
  lift logged, moved to Wednesday (`tests/measure/stored-state_first-touch.md`). Nothing stored is lost or
  rewritten: both snapshots, the lift log and the move are as written. The golden case "a touched day edited, then
  its session moved" holds today's bytes, so the freeze slice reproduces them and a fix shows as a reviewed diff.
  **The Expo app's rest sheet carries it as it stands (2026-11-20):** written from the page line for line, its Move
  offers the same sessions and writes the same bytes (`tests/measure/native-rest-sheet_today.md`, section D: at
  the end of the first trained week Move still offers 32 sessions across the ten seeded programs, 2 of them holding
  a snapshot; on the copy of Mario's backup, 1 of the 3 offered this week).
- **The mile nudge's judge never reads a card as skipped** (found reading today's code for the Expo app's copy,
  2026-11-20; not ruled, not fixed). D274 passes over a skipped card, and the judge tests the day's mark against
  the word `skipped`; the mark is a record (its status inside it), so the test never holds. A skipped easy card
  that still carries a logged distance and time counts as one of the two runs. The Expo app reads the same marks
  the same way (`frontends/native/src/mile-nudge/nudge-screen.ts`), so the two apps agree.
  The fix is its own ruling and belongs with the freeze slice (it touches the freeze, the move and what the rest
  sheet offers). Until then: a session with anything logged on it is better finished where it is than moved.

**Found by the fifth lift slice's break check (2026-11-11), not ruled and not fixed:**

- **The swap nudge counts taps, not sessions.** Its comment says three sessions running of one lift traded for one
  replacement make a preference, and the app should offer to make it standing. The count goes up on every swap tap,
  and an undo does not take one off: swap a lift, undo it, and swap it again, three times on one day, and the nudge
  comes up. Shown on HALF_MANNY, week 1 Monday (the golden case "a day's swaps and edits, made and undone, and the
  nudge", its `nudged` record). Nothing stored is lost or wrong; the nudge only asks, and turning it down marks the
  pair offered for good. The golden record holds today's count, so a fix shows as a reviewed diff. The fix is its own
  ruling (coach: what counts as a session), after cutover or on Mario's word.

**Where the repo and the request differed:**

- **"How sabotage covers the new tests":** there is no sabotage suite. It was deleted on purpose. Section 3.4
  proposes a one time break per replacement in its place.
- **"Every backup file the current app has ever written":** there is one format, written by 17 releases. The corpus
  in phase 1 covers each.
- **"The logic lifts out of the legacy page":** `exStoreKey` is already in the engine. Everything else named is in the
  legacy script.
- **The tab bar fix (v0.261.1, D285):** on the simulator's Safari a tap on a button already takes focus off a field.
  The part of the fix with a measured effect is the swipe deck's (`tests/measure/tab-bar_sheet-focus.md`).

**Sources (read 2026-11-11):**

- Expo releases: [changelog](https://expo.dev/changelog), [SDK 58](https://expo.dev/changelog/sdk-58),
  [SDK 55](https://expo.dev/changelog/sdk-55) (the New Architecture only), [SDK 56](https://expo.dev/changelog/sdk-56.md)
  (Hermes V1 by default).
- Widgets and Live Activities: [expo-widgets](https://docs.expo.dev/versions/latest/sdk/widgets/),
  [expo-apple-targets](https://github.com/EvanBacon/expo-apple-targets),
  [Expo's post](https://expo.dev/blog/home-screen-widgets-and-live-activities-in-expo.md).
- Screen Time: [react-native-device-activity](https://socket.dev/npm/package/react-native-device-activity), Apple's
  forum threads on the entitlement ([779449](https://developer.apple.com/forums/thread/779449),
  [781828](https://developer.apple.com/forums/thread/781828)).
- NFC: [react-native-nfc-manager](https://www.pkgstats.com/pkg:react-native-nfc-manager).
- Hermes: [Intl on iOS](https://raw.githubusercontent.com/facebook/hermes/main/doc/IntlAPIs.md),
  [the Math table](https://raw.githubusercontent.com/facebook/hermes/main/lib/VM/JSLib/MathStdFunctions.def)
  (`std::sin`, `std::log`), [the sort](https://raw.githubusercontent.com/facebook/hermes/main/lib/VM/JSLib/Sorting.cpp)
  (stable), [date parsing reports](https://dev.to/osamaqarem/parsing-custom-dates-in-js-3kl8).
- Storage: [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) (the synchronous key value store).
- CI: [runner prices](https://docs.github.com/en/billing/reference/actions-runner-pricing),
  [billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) (public repositories free),
  [Maestro on iOS](https://docs.maestro.dev/cloud/ci-integration/github-actions/maestro-github-action-for-ios),
  [Expo's e2e guide](https://docs.expo.dev/tutorial/cicd/e2e-tests.md).
- The web view's storage: [Apple forum 773434](https://developer.apple.com/forums/thread/773434),
  [a Cordova migration plugin](https://github.com/danicholls/cordova-plugin-migrate-localstorage).
- App Store: [upcoming requirements](https://www.developer.apple.com/news/upcoming-requirements/) (Xcode 26 and its
  SDKs since 2026-04-28). The privacy manifest and location review rules were not checked today.

**Not checked, said so above:** EAS pricing, a Hermes binary for Linux, Hermes's reading of a date string with no time
zone, TestFlight's Previous Builds wording, the time a Metro bundle takes, how long a React Native build takes on a
GitHub Mac runner.
