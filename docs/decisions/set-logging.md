# Set logging: decisions

What an exercise card logs and how it labels it: the set rows, the load field, the reuse pill and its stale warning,
drawn by `buildExItem` (`frontends/app/src/legacy/src/js/set-logging.ts`) on the single-file page and by
`exItemView` (`frontends/app/src/app/screens/day-detail/session-sections-model.ts`) in the iOS app; the pill's text
after a log is rewritten in place by `day-detail.ts`. What a line logs is `parseRx` (`docs/decisions/supersets.md`,
D253). Tests: `tests/integration/session-sheet.test.ts`, `frontends/app/test/unit/session-sections.test.ts`, and
for what Log stores, `tests/integration/set-logging.test.ts`.

## D257: P-KBUNIT, a kettlebell weighs in the program's unit (v0.249.0)

- **Date:** reported and ruled 2026-10-26. **Ruled by:** the main session (a copy defect), Mario not objecting when it
  was put in the batch. **Bump:** MINOR, v0.249.0 (Mario, the batch). **Shipped:** v0.249.0.
- **The report (Mario's screenshots, two of them):** the Spanish squat hold (KB) and Kettlebell single-arm row cards
  read "LOAD … LB" and "25 lb earlier today" while every other loaded card reads "LBS".
- **The finding:** every kettlebell card on a pounds program prints "lb": the load field, each set's unit, the reuse
  pill, the fill pill and the stale warning (`buildExItem`, `exItemView`), and the pill rewritten after a log
  (`day-detail.ts`). A kilogram program prints "kg" either way.
- **What changes:** a kettlebell card prints the program's unit, as every other loaded card does: "lbs" or "kg".
- **What deliberately does not change:** the stored loads (always pounds), the kilogram display, the load steps, and
  `buildKBChips` (bell-size chips), which nothing calls.
- **Expected values:** Kettlebell single-arm row on a pounds program: `<span class="ex-wunit">lbs</span>` and no
  "lb" label; on a kilogram program, "kg"; the iOS app draws the same card; `exItemView` in pounds gives each set and
  the load field "lbs".
- **Tests:** `tests/integration/session-sheet.test.ts` (both builders, both units) and
  `frontends/app/test/unit/session-sections.test.ts`.

## D290: P-OWNROWS, Log stores a move's own sets and no other move's

- **Date:** found, measured and ruled 2026-11-14. **Ruled by:** the main session (a defect: no doctrine is in play,
  a move's entry holds that move's sets), built on Mario's word when it was put to him as a task of its own ("Do
  this task here"). **Bump:** PATCH, v0.262.3 (Mario, asked before the edit). **Shipped:** v0.262.3.
- **How it was found:** not reported. The React Native migration's measure of the swipe deck's logging
  (`tests/measure/native-deck-logging_writes.md`, section C) read how `saveExWeight` finds a move's rows, and counted
  the days where that reaches further than the move.
- **The finding (`tests/measure/set-logging_shared-rows.md`):** `saveExWeight` (`day-detail.ts`) read a move's rep
  rows with `input[id^="exset_<key>_"]`. A row's id is `exset_<key>_<set>`, so that also matches every row of a move
  whose key is `<key>_<more>`, and the session sheet and the swipe deck both hold every card of the day on the page
  at once. Proved at the seed, on the page, with every card's fields placed as the template draws them (the
  bodyweight run base program of `tests/support/programs.ts`, week 4, Monday, Legs): Split squat (3 sets, typed 8, 8,
  7) beside Split-squat heel-raise hold (2×30 sec each, typed 31, 32). Log on Split squat stored `setsDone
  [8,8,7,31,32]`, five sets for a move of three, and its card then read "8 / 8 / 7 / 31 / 32", Varied. The hold's own
  Log stored `[31,32]`: the longer key is nobody's start. A set stepped after Log goes the same way
  (`commitSetsLive` ends in `saveExWeight`).
- **How often:** on the shared lattice (864 programs over HALF_MANNY, 60,480 training days) 285 days in 85 programs
  hold such a pair, four pairs in all: Pike pushups beside Pike pushups (feet elevated) on 168 days, Split squat
  beside Split-squat heel-raise hold on 66, Single-leg hip thrust beside its shoulders on bed version on 29, Side
  plank beside Side plank (top leg raised) on 22. HALF_MANNY as built: 0 of 70 days. The ten seeded programs: 5 of
  551 days, all in the bodyweight run base program. A program as built holds no swap and no added move; either can
  make a pair on the phone that the build did not.
- **Who else reads the rows that way:** nobody. It is the only `[id^=` in `frontends/app/src`, `frontends/native/src`
  and `core/src`. `setRepVals`, `setWeightVals` and `rawSetVals` (`set-logging.ts`) walk `exset_<key>_<set>` one id
  at a time until none answers, so the draft and the summary were always the move's own. Readers of the stored
  sets: the card's summary and its Varied mark (all of them, so the line was wrong), the lift ledger on Progress,
  and the chart's "best set" line, which takes the largest stored number. The range nudge and the test-lift card
  read only the first sets the prescription names.
- **What changes:** `saveExWeight` reads the move's rep rows through `setRepVals`, one id at a time, with the same
  rule for a blank row (its placeholder, else 0). A move's entry holds as many sets as the move has rows.
- **What deliberately does not change:** what is stored for a move whose key starts no other's on the day, to the
  byte, so every golden record of stored state stays identical; the load, the top-set rule, the draft, the toast.
  **Entries already stored with another move's sets are left as they are**: nothing can tell an extra set from a
  set the athlete added by hand without the day's prescription, and the phone's data is the only copy. Such an
  entry keeps reading its long line on its day; a Log on that day rewrites that day's entry in place with the
  move's own sets (`recordLift` replaces the entry of the same week and day). Program output does not move.
- **In the Expo app (Post-v0.262.3):** the deck's logging is built to this rule from the start, under this D-code:
  a move's fields are its own (`frontends/native/src/deck/set-fields.ts`), so Log reads no other move's.
  `tests/unit/native-deck-logging.test.ts` types the pair by hand, and `tests/integration/native-deck-logging.test.ts`
  holds both apps equal on the pair's own day of the bodyweight program.
- **Expected values (typed by hand):** on that day, with 8, 8, 7 in Split squat's rows and 31, 32 in the hold's, Log
  on Split squat stores `setsDone [8,8,7]`; Log on the hold stores `[31,32]`; Split squat's card then reads
  "8 / 8 / 7".
- **As built (v0.262.3):** two lines of `saveExWeight` (`frontends/app/src/legacy/src/js/day-detail.ts`): `setsDone`
  is `setRepVals(exKey)`, and the "Nothing to log here" guard reads its length. `set-logging.ts` exports
  `setRepVals` to it. Nothing else moved.
- **Tests:** `tests/integration/set-logging.test.ts` (new, 5 tests, inside the 60-second check). Changed behaviour,
  two tests: each of the four pairs with typed numbers in both moves' rows, Log on the shorter key stores its own
  sets, then the longer key's Log stores its own and leaves the first alone; and a set changed after Log
  (`commitSetsLive`) rewrites the entry as `[9,8,7]`. Guards that pass on both releases on purpose, three tests: a
  blank row logs its placeholder and 0 where the placeholder is no number (`[10,7,0]`); a move with a load and no
  rows logs 135 with no sets; a move with neither says "Nothing to log here" and stores nothing.
- **Proof:** on the previous release (`IA_APP` on v0.262.2's page) the two changed tests fail, the first on "Split
  squat beside Split-squat heel-raise hold: its own 3 sets", and the three guards pass. The page's diff is three
  hunks: the version meta, the rows read, and the guard's count. `tests/snapshots/` has no diff: every golden record
  of stored state and every program output is identical, the sweeps included.
- **On Mario's phone** (2026-11-15, today's app 0.262.3, run 43720981347): asked for Log on a move. His report
  was of the beta's blank card and of two of today's rulings on This Week (`docs/decisions/swipe-deck.md`, the
  build 109 entry); it says nothing of Log on a move in today's app, so nothing is recorded as seen. Asked again.

## D328 P-YARDSREAD: the log reads `yards` as a distance, the same as `yd`

- **Date:** 2026-11-30. **Ruled by:** coach (the main session in the coach hat), on the item found by V163 and listed
  in the engine queue. **Mario:** "I concur with your fix", with the engine's two spellings tucked away for a copy
  review after the migration (handoff section 12). **Bump:** not asked; it rides the engine build after the cutover
  unless Mario asks for it sooner (it moves no program output, so it could ship alone as a PATCH).
- **The finding** (`tests/measure/engine-rulings_measure.ts`, its yards section; 0.263.0; 874 builds): the engine writes
  a carry two ways, `3×40 yd each` and `3×40 yards each, heavy`. `parseRx` (`frontends/app/src/legacy/src/js/week-view-sections.ts`,
  which the page and today's Angular screens read) takes a whole word `yd` as a distance, so `yards` falls through to
  reps: the log asks for `40/side` reps. 669 programs hold a `yards` prescription: 1,033 × `3×40 yards each, heavy`,
  1,019 × `2×30 yards` (Tiptoe walks), 567 × `3×40 yards, heavy`. HALF_MANNY holds both spellings (`Suitcase carry
  3×40 yards each, heavy` three times, `Suitcase carry 3×40 yd each` three times, `Farmer carry 3×40 yd` twice).
- **Coach's argument:** "A carry is a distance. Asking for reps on it is just wrong. Fix the reader, and leave the
  program's words alone."
- **What changes:** the strict rule's unit token reads `yd`, `yard` and `yards` as a distance (`kind:'dist'`,
  `unit:'yd'`), in `parseRx` and in the beta's copy (`frontends/native/src/deck/deck-readers.ts`), so both apps' logs
  and the add sheet's dose inheritance (`swaps-edits.ts`, which already returns null for a distance) agree.
- **What deliberately does not change:** the engine's words (both spellings stay until the post-migration copy review);
  program output (HALF_MANNY `147f083be4e04e34`); stored logs (a carry logged as 40 reads back as 40 yd).
- **Tests to write:** `3×40 yards each, heavy` parses to 3 sets, a distance of 40 yd a side; `2×30 yards` to 2 sets
  of 30 yd; `3×40 yd each` as today; a reps line (`3×12`) as today; in both apps' readers, each red on 0.263.0.
- **Which app:** today's page and Angular screens (one reader) and the beta's deck reader.
- **Released:** not yet (queued with the engine build after the cutover, or sooner on Mario's word).
