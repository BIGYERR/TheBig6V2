# Wildcard: decisions

The Wildcard sheet (the Random Workout): the legacy page's `renderRand` (`frontends/app/src/legacy/src/js/random-wildcard.ts`)
and the native app's `randView` (`frontends/app/src/app/screens/random-workout/random-workout-model.ts`). Rulings on
editing a Wildcard's sections live in `docs/decisions/session-edits.md` (D250). Tests: `tests/integration/wildcard.test.ts`
and `frontends/app/test/unit/random-workout.test.ts`; the Expo app's are `tests/unit/native-random-workout.test.ts`,
`tests/integration/native-random-workout.test.ts` and the sweep of that name.

## D262 P-WILDTINT: the Wildcard badge draws the tint it was written with

- **Date:** 2026-10-28. **Ruled by:** Mario ("can you fix it now and lets roll it into this dev push"), on the defect
  the D261 build found and recommended fixing.
- **Finding:** the badge over a Wildcard's title ("Wildcard", or "Done Before ✓") is meant to sit on a faint tint of its
  program goal's colour: its style is `background:${color}22`, a hex colour with a `22` alpha (34/255). But since the
  colours became tokens the goal's colour is a `var(--…)` string, so the background reads `var(--lift)22`, which is not a
  colour: the declaration is dropped and the badge has had no fill, in the single-file page and, since its port, in the
  native app (whose test pinned `background:var(--lift)22` as the expected value). Its text colour always drew.
- **Changes:** the background is the goal colour's tint, `rgba(var(--<colour>-rgb), 0.133)` (34/255, the alpha the code
  was written with), so it follows the night palette like every other tint (D261). The goals keep their colours:
  strength and support strength the lift colour; hypertrophy and support prevention the mobility colour (`--hip`);
  fat loss and endurance the run colour; athletic and support athletic the bike colour; balanced the accent. The accent
  gains its tint token, `--accent-rgb` (day `24,23,18`, night `228,223,210`, the channels of `--accent` in each
  palette).
- **Does not change:** the badge's text colour, its words, its shape; which goal takes which colour; the sheet's other
  parts. A goal outside the nine still gets no colour (its style is now empty rather than two invalid declarations).
  No program output.
- **Expected values:** a strength program's badge reads `background:rgba(var(--lift-rgb),0.133);color:var(--lift)`; a
  balanced one `background:rgba(var(--accent-rgb),0.133);color:var(--accent)`; an endurance one
  `background:rgba(var(--run-rgb),0.133);color:var(--run)`; the same strings in both builds.
- **Released:** v0.251.1 (Patch, Mario 2026-10-28).

## D64, D71, D250 and D262 in the Expo app: Random Workout (Post-v0.263.0, the migration's phase 3, row 7, the first of two sessions)

- **Date:** 2026-11-27. **Ruled by:** no new ruling. Every word, number and behaviour is today's, carried into the
  Expo app unchanged, so each keeps its ruling: a Wildcard is a substitute and never a completion, stamped with the
  day the date gives and never the week being viewed, with its own pop-up that can never raise the season banner
  (V195 D64); a Wildcard rescues a skipped day's streak, and the tag names the session still on the board (V195
  D71); a swap or a minus on a Wildcard's card lives on the Wildcard's own working day and is never stored
  (v0.246.0 D250, `docs/decisions/session-edits.md`); the badge's tint (D262, above); the beta's own store (D289,
  `docs/decisions/data-backup.md`). **The cut** was put to Mario after the measure
  (`tests/measure/native-row7_today.md`): row 7 in two sessions, Random Workout first, then the Bugs tab built as
  today's (the Look row, the backup, the bug report), with the case for the Profile page he named on 2026-11-22
  said and set for phase 4; he took it ("Concur, build it", 2026-11-27). **Bump:** none, the page and core do not
  move (a Post-v0.263.0 pass, standing ruling 1). **Shipped:** Post-v0.263.0, no build of today's app; the beta's
  next build carries it.
- **Finding (the measure).** Of row 7 the beta already held the swap sheet and the add sheet on a program's day,
  the pop-up card with eight of today's nine callers, the toast, the Engine row and a backup loaded and checked key
  by key. Left were Random Workout and the Bugs tab as today draws it. Random Workout has one door, This Week's
  button, which carries a counter. Its pools are the page's own table: 149 workouts in 5 pools, 668 cards. The
  cards are the session sheet's own, log included. Ten phones, each tap: a draw, a filter, a swap, a minus and each
  put back store nothing; Complete and the reset store `ia_wild_<id>` alone; a card's Log stores the lift history.
- **What is built** (`frontends/native/src/random-workout/`): `random-pools.ts`, the page's table, its 159 lines as
  the page holds them; `random-workout-model.ts`, today's file byte for byte; `random-screen.ts` (the draw, the
  working day, the cards read off it, the counter); `random-writes.ts` (Complete, its pop-up's call, the reset: the
  one writer of the Wildcard's record, through core's); and `RandomWorkout.tsx`, the screen, in the frame the goal
  sheet uses, drawing its cards with the session sheet's own component. The deck's writes take the Wildcard's
  working day as today's handlers take the source `wild` (`deck-writes.ts`: a swap, its put back, a minus, a
  round's minus), and the swap sheet lists for it (`deck-swaps.ts swapSheetOn`). This Week's button takes a press
  and carries the counter; Complete draws This Week again and raises the pop-up 380 ms on.
- **What a day's open leaves behind** (`deck-screen.ts DayInHand`). On the page three globals outlive the sheet
  that set them: the day last opened, the unit its cards were drawn in, and the stale load warning's two marks. A
  Wildcard's cards read all three, so the beta keeps them for the app's life: a deck and each draw of a session
  sheet set them, a program made active clears the day, and Random Workout only reads.
- **Carried as today's, not ruled (the handoff's section 12):** a Wildcard card is drawn, and its Log stored,
  under the week This Week holds and the day last opened, blank when none was opened since the launch. With a day
  opened, a set changed on a Wildcard card is kept as a draft in that day's log and the day is snapshotted. The
  cards read pounds until a day has been opened, whatever the program's unit; on a kilogram program with none
  opened, a card's Log turns the load field by the program's unit and its toast says kg, while each set's load is
  stored as the pounds the card shows (found by the walk, which the beta's first cut failed). The stale load warning speaks once,
  and no later draw speaks it again until a day is opened. A goal with no pool of its own draws from `balanced`
  (the two endurance programs of the ten; known since V195, D66).
- **Not built:** the update banner (the page fetching itself; the beta's updates come through TestFlight). The Bugs
  tab, the backup, the Look row and the bug report are the row's second session.
- **Proof.** After every tap the two stores hold each `ia_` key equal, the toasts are the same, what a day's open
  left behind is the same, the counter is the same and every field of every card holds the same value; after every
  draw the head, every section and card and the working day are the same; Complete raises the same pop-up, whole,
  and This Week under it is the same screen: on The Half Manny in the 60-second check
  (`tests/integration/native-random-workout.test.ts`: 5 tests, the five stretches each with no day opened and with
  one opened first, every workout of See All shown on both on two phones, Complete on eight days, a kilogram
  program) and on the ten seeded programs (`tests/sweeps/native-random-workout.test.ts`: 1,579 taps, 908 draws, 100
  Completes, every workout of See All on each program's third week, 1,490 shown). The hand-typed values are
  `tests/unit/native-random-workout.test.ts` (36 tests). Each new file imports modules the release before does not
  hold, so each fails there by construction (`git cat-file -e` on `frontends/native/src/random-workout/random-screen.ts`
  at 8f68d74 fails). 137 breaks, every one red on the fast files (`tests/measure/native-random-workout_breaks.md`). One part run first let none of its 34 through; the first whole run let 3 of 136 through, each read before anything was written: the counter's read of the program in hand got its test; a kilogram program's Log got a sharper walk, which found the beta's first cut turning a load in the wrong unit, fixed; and one changed nothing a card draws and left the list. The whole set then ran again, 137 of 137 red. Twelve breaks of six older lists whose text this session's edits moved were pointed at the code as it stands and run again on their lists' fast files, each red; nine assertions of six older test files that read the app's wiring were pointed at the code as it stands, and on a copy of the commit before (`tools/tree-at.mjs`) those nine tests are red and the files' other 339 pass.
- **The look**, measured in the simulator beside today's own page drawn by its Safari (the build of this checkout,
  a program made by its own Generate, the same workout handed to both): the header, the badge and title, the
  cardio block, the note, Complete and the done block, the space between two sections and This Week's button each
  within a point. Fixed on the way: the badge and title sat 2 to 4 low, a Wildcard's sections stood 13 apart where today's stand 27,
  and This Week's button kept its words on one line where today's stands them on two with the counter at the
  right. Complete, its toast, the pop-up, This Week's tag and counter and the two tap reset were made by hand on
  the simulator, on a copy of Mario's backup, and the simulator's store put back after (sha256 278ba57f before and
  after).
- **Released:** Post-v0.263.0 (no build of today's app).
- **On Mario's phone, build 129** (2026-11-27; run 46051140015, `docs/decisions/testflight.md`). Three reports,
  each read before anything was changed, none a fault of the build. **"hit done and no complete check in the
  calender":** made on the simulator on a copy of his backup, where Complete on a rest day drew the Wildcard mark
  in today's circle, the Wildcard done tag under the hero and the counter at 1/30, and no check: D64, a Wildcard is
  a substitute and never a completion (the other Done, the reminder's, drew its check on the day it settled).
  **"it does not show the W":** his screenshot of This Week showed a program in its first week whose calendar
  starts ten days on, so today is off the program's calendar, where today's `wildcardDayFor` hands back no day
  and the record is stored with none: the Wildcard counts and no mark is drawn, in today's app as in the beta
  (`random-writes.ts wildcardDayFor`, the page's own; held equal by the walks). **"you cant undo a done at the
  bottom of the wildacard workout":** today's own; a workout done before reads "You've done this one before" and
  nothing more, and only Reset clears it, with the whole counter. **Not ruled, carried (the handoff's section
  12):** whether a Wildcard done before a program starts should show anywhere, and whether one Wildcard can be
  undone. Either would change today's app and the page too. The simulator's store was put back after each look
  (sha256 278ba57f before and after).
  **His word on the rest of build 129:** "Good push!" (2026-11-27). Random Workout is seen on his phone.

## The three Wildcard reports (Post-v0.263.0, 2026-11-29): the measure

- **Recorded first:** pull request 82 (main c0ae755, run 46294727393), docs alone; both TestFlight lanes held,
  today's 0.263.0 and IA Next 0.263.0 (133) uploaded before that run.
- **The measure** (`tests/measure/wildcard_three-reports.md`, from `wildcard_three-reports.ts`): today's page on the
  ten seeded programs. The beta's Wildcard is the page's code line for line, so each count is the beta's too.
  **A:** a Wildcard done off the program's calendar is counted and stored with no day, and nothing on the calendar
  draws it: 122 of the 132 days from a program's making to its first day on the wizard's own start, 180 of 190 with
  the start asked 10 days on (as on Mario's phone, IA Next 129); 6 of those 180 have a before-start cell on the
  strip; the day after the last week, 10 of 10. **B:** Complete writes `ia_wild_<id>` alone, and taking its one entry
  out puts the counter, the W mark, the tag and the streak back as they were, 122 of 122 (a rest day 18, a training
  day 52, a skipped training day 52). **C:** a Wildcard card's Log is stored on a program day the athlete did not
  train, 50 of 50: with no day opened under the week in view and, read through `entryDay`, today's weekday; with a
  later day opened first under that day, which is then snapshotted. Each time a day with no record becomes touched,
  so the freeze keeps it. A Wildcard's lift is on the day its Log lands on in 253 of 1,555 pairs (16.3%), where the
  day's own card reads the Wildcard's sets as logged this day.

## D299 P-WILDBEFORE: a Wildcard done before the program starts shows on This Week (the beta only)

- **Date:** 2026-11-29. **Ruled by:** Mario ("yes"), on the measure above and the recommendation put to him.
- **Finding:** report A above. V195 D64 stores a Wildcard off the calendar with no day, on purpose, so that it never
  stamps the wrong one; every calendar reader then drops it. Mario's first program in the beta started ten days
  after the Wildcard he did, and he saw no W.
- **Changes, in the beta only (the Expo app):** on the day a Wildcard is done off the program's calendar before the
  program starts, This Week draws the Wildcard done tag under the hero, with the sub line "Before your program
  starts. The streak sits this one out." The day is read from the time the record already holds (`ts`), the date it
  was done. When that date has a before-start cell on the strip (a day of week 1 before the start), the cell draws
  the W mark.
- **Does not change:** the record and its writer (no new field, nothing stamped: `week` and `dayKey` stay null);
  the counter and Done Before; the streak, which counts no day before the start; no completion and no check (D64);
  a Wildcard after the program's last week (it still draws nothing); today's app, the page and core.
- **Expected values:** on a program whose first day is 10 days on, Complete today: This Week's tag reads "Wildcard
  done" over "Before your program starts. The streak sits this one out."; the next day no tag; the counter 1 more;
  the streak as before. On a program starting on a Tuesday, Complete on the Monday of week 1: the Monday cell draws
  the W, before and after that day; the tag on that Monday only.
- **The walks:** the beta's walks hold it equal to today's page, which draws nothing here, so the build names this
  case as the beta's own in them.
- **Released:** 1.6.0 (MINOR, Mario 2026-12-20), built on Opus in chat/wildcard-this-week.

## D300 P-WILDUNDO: one Wildcard can be taken back (the beta only)

- **Date:** 2026-11-29. **Ruled by:** Mario ("yes"), on the measure above and the recommendation put to him.
- **Finding:** report B above. A Wildcard done reads "✓ You've done this one before" and nothing more; only Reset
  takes it out, with every other Wildcard of the program. One entry is the whole of what Complete wrote.
- **Changes, in the beta only (the Expo app):** the done block carries an Undo, two taps as Reset has: the first
  reads "Tap again" in red for 3 s, the second takes that one title's entry out of `ia_wild_<id>`, whatever day it
  was done on, through core's writer. Then the toast "Wildcard taken back ✓", the counter one less, the sheet drawn
  again with the badge "Wildcard" and Complete offered, and This Week drawn again (its W and tag gone, the streak
  read afresh). No pop-up.
- **Does not change:** Complete, Reset and its words; the record's shape; every other entry; a skip or a completion
  on that day; today's app, the page and core.
- **Expected values:** after Complete on a training day skipped first, the streak one more; after the Undo, the
  streak, the counter, the W and the tag as before Complete, and `ia_wild_<id>` equal to its text before Complete
  (the measure's 122 of 122). One tap and 3 s with no second: nothing stored, the button back to "Undo".
- **The walks:** today's page has no Undo, so the build names this tap as the beta's own in them.
- **Released:** 1.6.0 (MINOR, Mario 2026-12-20), built on Opus in chat/wildcard-this-week.

## D301 P-WILDLOG: a Wildcard card's Log goes to a Wildcard tracker of its own (both apps)

- **Date:** 2026-11-29. **Ruled by:** Mario. Put to him: drop the Log from a Wildcard's cards (the phase E
  recommendation). His counter: "could we just save them inside the wild card pages and thats it? like a seperate
  wildcard tracker for them", and "the wildcard workouts are typcially logner supersets so the weight used might be
  different than what a user normally uses"; then "yes" to a tracker shown only on that workout's page, in both apps.
- **Finding:** report C above, and `tests/measure/native-row7_today.md` section G. The cards are the session
  sheet's, and so is their Log: it writes the program's lift history (`ia_exw_<id>`) under the week in view and the
  day last opened, a set changed first is kept as that day's draft (`ia_logs_<id>`), and the day is snapshotted
  (`ia_hist_<id>`). The day is then touched and frozen, and its own card of the same lift reads the Wildcard's sets
  as logged. On a kilogram program with no day opened the loads are stored as the pounds the card shows.
- **Coaching rationale (Mario's):** a Wildcard is mostly long supersets, so its loads are not the loads of the
  program's own sessions. They are kept apart, so a light superset day never moves a program number.
- **Changes, in both apps (today's page and its Angular screens, and the Expo beta):**
  1. A Log on a Wildcard card writes one record and nothing else: the Wildcard tracker, a key of its own,
     `ia_wildlog_<program>` (core's writer, beside `ia_wild_`), holding for each workout title its logs, newest
     last, each with its time, its date and, per move, the sets' reps, the sets' loads and the unit they were typed
     in. No `ia_exw_`, no `ia_logs_`, no `ia_hist_`, no program day, on any day, whether or not a day was opened.
  2. A set changed on a Wildcard card before Log is kept on the sheet only, as with no day opened today: no draft
     is stored anywhere.
  3. A Wildcard's cards are drawn in the program's own unit, and the toast says that unit.
  4. On a Wildcard card, under the prescription, the last log of that move in that workout: "Last time: 5, 5 at
     100 lbs" (the reps of each set, comma joined, then the top load and its unit; reps alone on a move with no
     load). Shown only on the Wildcard's own sheet.
- **Does not change:** Complete and the Wildcard's record (`ia_wild_`), the counter, Done Before, the streak and
  D64; Reset, which still empties `ia_wild_` alone and leaves the tracker; D300's Undo, which leaves the tracker; a
  swap or a minus on a Wildcard card (D250, still on the Wildcard's own working day, never stored); the program's
  lift history and every reader of it (Progress, the "last time" load on a program card, the e1RM, the reuse pill,
  the freeze, the day's card); no program output. Entries a Wildcard Log wrote into `ia_exw_` before the build
  stay where they are: nothing tells them apart from a program day's.
- **Readers of the new key:** the Wildcard's sheet alone, and the backup and the program's purge (the key joins the
  purge families of both apps). Nothing else reads it.
- **Expected values:** on any of the ten seeded programs, a day opened first or none, Log on a Wildcard card with
  sets 5 and 5 at 100: `ia_exw_<id>`, `ia_logs_<id>` and `ia_hist_<id>` byte for byte as before the Log, and
  `ia_wildlog_<id>` holding that workout's title with one log of that move, reps [5, 5], loads [100, 100], unit
  the program's. The same workout drawn again: its card reads "Last time: 5, 5 at 100 lbs" (kg on a kilogram
  program). Report C's 50 of 50 becomes 0 of 50.
- **Bump:** today's app moves and gains a stored key, so the build asks Mario for the bump (a MINOR is the likely
  class: a new stored record). The beta carries the same ruling under this D-code.
- **Released:** 1.6.0 (MINOR, Mario 2026-12-20), built on Opus in chat/wildcard-this-week.

## D299, D300 and D301 as built (1.6.0, 2026-12-20)

- **D301's tracker** is `ia_wildlog_<program>`: for each workout title, a list of logs, newest last, each
  `{ts, date, moves}` with `moves[name] = {reps, loads, unit}`. One log a date: a second Log the same day joins that
  day's log, and a second Log of the same move replaces its sets. A card with one load field and no set loads takes it
  for every set. The cards are drawn in the program's unit whatever day was opened last; a step or a typed set stays
  on the sheet and is stored nowhere; Log with nothing typed says "Nothing to log here" and writes nothing.
- The key joins the program's purge families (17 since this build) and the backup, which takes every `ia_` key.
- **Proof:** `tests/integration/wildcard-tracker.test.ts` (the ten seeded programs and HALF_MANNY in kilograms, a day
  opened first or none: 22 cases), `tests/integration/wildcard-before-start.test.ts` (D299),
  `tests/integration/wildcard-undo.test.ts` (D300), the Random Workout walk repinned under D301.

## D356 P-WILDALONE: a Wildcard's cards read nothing of the program's log (Mario, 2026-12-21)

- **Ruled by:** Mario, asked whether a Wildcard card should keep showing "logged" for a move logged on the day last
  opened: "no a wildcard should be its own thing, a stadnalone workout not counted by anything else". He took the
  recommendation (the cards read their own tracker alone) over leaving 1.5.0's read as it was.
- **Finding:** D301 moved what a Wildcard card writes, not what it reads. `random-screen.ts wildSections` still takes
  the deck's reads (`deckReads`) of the day last opened: the program's lift log (the "logged" check and its sets), the
  day's set draft, and the last load, another program's included. Seen on the simulator: Kettlebell swing logged in a
  week 1 lift read "logged" on a Wildcard that never logged it.
- **Changes, in the Expo app:** a Wildcard card reads the Wildcard tracker (`ia_wildlog_`) alone. "Logged" means this
  Wildcard's own Log; no sets, draft or load come from a program day. "Last time" stays as D301 item 4 rules it.
- **Does not change:** what a Log writes (D301), Undo (D300), Reset, the counter, no program output.
- **The streak stays (Mario, 2026-12-21):** asked whether "not counted by anything else" ends the streak's day, he said
  "nah a completion of a wildcard workout adds to a streK! YOU SHOWED UP AND YOU DID THE WORK!". The recommendation to
  end it is rejected. V195 D71 stands: a Wildcard done on a training day not done counts that day
  (`week-readers.ts computeStreak`).
- **A rest day counts too (Mario, 2026-12-21: "yes, a wildcard on a rest day adds to the streak too"; amends V195
  D71):** a Wildcard done on a rest day inside the program adds one to the streak. Today `computeStreak` walks the
  scheduled training days alone, so it adds nothing. The words that say otherwise change with it: "Rest day. The streak
  sits this one out." on This Week and "Streak holds." on the pop-up. A rest day with no Wildcard still neither adds nor
  breaks, and a skipped training day with no Wildcard still breaks the streak. Not asked and not changed: before the
  program starts, a Wildcard still adds nothing (D299).
- **The button reads "Complete" (Mario, 2026-12-21, from 1.6.0 on his phone: "take out the \"- mark done\" extra shit
  man we dont need that"):** it read "Complete — Mark Done", which also broke the copy rule on dashes. Its check icon
  stays. Written on `chat/wildcard-this-week`, waiting for this build to ship.
- **Settled in the build (2026-12-29, the main session):** a card reads "logged" for the rest of the local date it was
  logged on, the tracker's own rule (one log a date, D301). Reopened that evening it still holds its sets; the next day it
  is open again and offers that load to reuse. The counter argument, the same sheet only: a workout closed by accident
  would then read as never logged.
- **The words:** on a rest day This Week and the session sheet say "Rest day. It adds to your streak.", and the pop-up
  says "Streak: N.". "Streak holds." is left for a Wildcard off the program's calendar.
- **Measured** (the ten seeded programs' walk, `tests/sweeps/native-random-workout.test.ts`): on 1.18.0, of 10,474
  Wildcard cards 24 read logged off the program and 1,085 offered a program's load; now 0 and 0.
- **As built:** `random-screen.ts wildSections` answers every log read from the workout's own `ia_wildlog_` entries (kept
  as typed; kilograms read back to two decimals), takes no day in hand, and asks no "still good?" of an old load. The
  streak walks rest days too, and one counts only with a Wildcard on it (`week-readers.ts computeStreak`).
- **Tests:** `tests/integration/wildcard-alone.test.ts`; the two Random Workout walk records are repinned.
- **Released:** v1.19.0 (Minor, Mario 2026-12-29).
