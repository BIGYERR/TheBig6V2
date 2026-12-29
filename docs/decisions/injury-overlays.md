# Injury overlays: decisions

The HURT? sheet's regions (`INJURY_REGIONS`) and what each plan does to a program (`injuryPlan`, `applyInjuryFilter`
and `injuryDayTitle` in `core/src/engine/injury.ts`; the pool overrides in `core/src/engine/engine-c.ts`; the run sweep
`injurySweepCardio` in `core/src/engine/engine-a-b-calendar.ts`). The sheet's effect copy is `_INJ_EFFECT` in
`frontends/app/src/legacy/src/js/overlays.ts` and `INJ_EFFECT` in the Angular
`frontends/app/src/app/screens/change-sheet/change-sheet-model.ts`. The earlier rulings (D43, D44, D52, D54, D154,
D193, D194, D197) are recorded in the handoff and `docs/test-migration/13-injury-overlays.md`. Tests:
`tests/integration/injury-overlays.test.ts`, `tests/sweeps/injury-overlays.test.ts` and the app's
`frontends/app/test/unit/change-sheet.test.ts`.

Which plans hold no explosive work, and why a lower back holds no push press: D358, [explosive-work.md](explosive-work.md).

## D245: a calf region on the HURT? sheet (v0.245.0)

- **Date:** ruled 2026-10-24. **Ruled by:** Mario (the brief); the name-level drops and the effect copy are the main
  session's, and Mario concurred with the copy on 2026-10-25 ("concur"). **Bump:** MINOR (Mario). **Shipped:** v0.245.0.
- **The report (Mario):** the athlete on the reported half has fried calves, and the sheet offers no calf.
- **What changes:**
  1. `calf` joins `INJURY_REGIONS` after the ankle, labelled `Calf` (the check-in line reads "how the calf feels").
  2. **Working around it:** jumps out (`noJumps`), every loaded calf raise out (the `calf_iso` pattern), and by name the
     three calf-loading drills the pattern classifier exempts as prehab (the soleus raise, the split-squat heel-raise
     hold, tiptoe walks), so the foot & ankle block draws without them and keeps its count. Every run goes easy and
     shorter (`cardioMode: 'reduce'`, the ankle workaround's sweep), which also takes the strides. The tibialis raises,
     banded dorsiflexion, knee-to-wall ankle rocks and the rest of the foot & ankle block stay. No squat or lunge cap:
     the brief asked for none, and a calf, unlike an ankle, is not loaded by the squat's range.
  3. **Protected:** the ankle protect plan line for line (drops, caps, names, `noimpact`), and one helper,
     `_ankleLike`, carries it to the ankle plan's other readers: the leg-day pool override, the foot & ankle block
     standing aside, and the `Posterior Chain` title.
  4. The sheet's effect copy, both frontends: working around it, "Calf raises and jumps are out. Tibialis raises and
     ankle mobility stay. Runs get shorter and stay easy."; protected, "Nothing stands on that calf under load. Leg day
     leans hip and hamstring. Runs become rides or swims, same slots, same clock." (the ankle's sentence, its noun
     swapped).
- **What deliberately does not change:** no session text, pace or table; the ankle, knee and every other region; a
  program with no calf injury (HALF_MANNY and both lattices are byte-identical).
- **Expected values (typed by hand from the ruling, on the reported half: intermediate, Home Full, Strength Support,
  rest Sunday and Wednesday, seed 1013):** working around a calf, no item anywhere in the block reads `calf_iso` or names
  a soleus raise, heel-raise hold or tiptoe walk, and none names a jump; every run is `Easy Run (protected)` with no leg
  load, and week 9 is Monday, Tuesday, Friday and Saturday protected easy runs, Thursday lift only; the foot & ankle
  block still prints a tibialis raise and a dorsiflexion or ankle-rock drill. A protected calf builds the protected
  ankle program week for week.
- **Proof:** the three D245 tests in `tests/integration/injury-overlays.test.ts` fail on v0.244.0 (no calf region
  there: the plan is null and the program is healthy) and pass; the app's change-sheet test holds the copy and the
  sheet's titles. The pool-chain oracle in `tests/support/injury-overlays.ts` reads `_ankleLike(_inj)` as the ankle's
  arm, since a protected calf runs the ankle's filter.
- **Flagged, then ruled as D247 (below):** the jump filter (`JUMPS` in `applyInjuryFilter`: jump, burpee, broad, bound, box jump, high
  knees, tuck) does not match `Pogo hops`, which the athletic power pool holds, so every no-jumps plan (knee, ankle,
  calf) could print it. None did on 96 sampled builds (three regions, both tiers, four tiers of gear, four seeds,
  Athletic Support). Recommendation: add `pogo` to `JUMPS`, a PATCH.

## D247: the jump filter catches pogo hops (v0.245.1)

- **Date:** found by D245 on 2026-10-24, ruled 2026-10-25. **Ruled by:** Mario ("yes" to the recommendation). **Bump:**
  PATCH (Mario). **Shipped:** v0.245.1.
- **The finding:** `JUMPS` in `applyInjuryFilter` (jump, burpee, broad, bound, box jump, high knees, tuck) does not match
  `Pogo hops`, which the athletic power pool holds, so a plan that sets `noJumps` (knee, ankle and calf, both tiers)
  would let it through.
- **What changes:** `pogo` joins `JUMPS`.
- **What it moves (source-surgery copy of v0.245.0, before the build):** nothing. 0 of 1,728 programs (the 864-cell
  injury lattice, and 864 knee, ankle and calf builds over the half, the pace goal and the base, both tiers, four foci,
  six tiers of gear and two seeds); none of them printed a pogo hop under a no-jumps plan before the fix. The fix is
  the filter's own claim made true: "kills jump/plyo conditioning".
- **Expected values (typed by hand):** a section holding `Pogo hops` and `Dumbbell row`, filtered under a calf,
  ankle or knee plan on either tier, keeps `Dumbbell row` alone; uninjured it keeps both.

## Hurt? and Traveling? in the Expo app: the sheet, the chips, I'm back and the check in (Post-v0.263.0, the migration's phase 3, row 5, the third of three sessions)

- **Date:** 2026-11-20. **Ruled by:** no new ruling. Every word, number and behaviour is today's, carried into the
  Expo app unchanged, so each keeps its ruling: an overlay stored on its program by its dates, the weeks derived
  (V96); travel as holding, and a full gym as an answer that stores nothing; the injury's two tiers and what each
  region's plan does (D43, D44, D52, D54, D154, D193, D194, D197, and D245 above for the calf); I'm back as one
  return week, and a second week, cardio only, where the injury took running away (V142 D1); the pop-up that
  promises only what the engine enforces, the pace clock spoken for the pace goal alone (V142 D2b); the check in
  two weeks on, on This Week until it is answered; one date grammar for every surface that names a span, `to` the
  last day covered (V175 D29); the beta's own store (D289, `docs/decisions/data-backup.md`). **The cut** was put to
  Mario after the measure (`tests/measure/native-injury-travel_today.md`) as one session for all of row 5's third
  part (this sheet, the chips, This Week's two dates in `docs/decisions/this-week.md`, the copy button in
  `docs/decisions/active-program.md`, and the two native packages), with the case against said (half again the rest
  sheet's session, and two packages' build risk; the other way was two sessions); he took it ("Concur, build it",
  2026-11-20). **Bump:** none, the page and core do not move (a Post-v0.263.0 pass, standing ruling 1).
  **Shipped:** Post-v0.263.0, no build of today's app; the beta's next build carries it.
- **Finding (the measure).** Today's iOS app opens each sheet by one door, both on This Week: the Hurt? pill beside
  the week titles, which reads the region in red while an injury is live, and Traveling? at the foot. The sheet has
  an Angular model (`change-sheet-model.ts`); the chips under the two buttons have none: the page writes them as
  markup (`overlays.ts` `renderOverlayChip`). Every write is `ia_programs` alone. A choice on the sheet writes
  nothing; Apply change, a chip's ✕ and I'm back store the list and rebuild the program; the check in's Same, More
  time and Worse store when it was last asked and rebuild nothing; a refusal says why and writes nothing.
- **What is built** (`frontends/native/src/change-sheet/`): `change-sheet-model.ts`, today's file, byte for byte;
  `overlay-readers.ts`, written from the page function for function (the date words and the span grammar, the
  chips and the check in as data, the draft kept for the app's life as the page keeps `_ovDraft`, what a From
  carries); `overlay-writes.ts` (Traveling?'s and Hurt?'s Apply change, the ✕, I'm back with its pop-up, the check
  in's three answers and the two buttons of Better's pop-up); `ChangeSheet.tsx`, the sheet, in the frame the goal
  sheet uses; `ChangeChips.tsx`, the chips, drawn by This Week at each draw. A date box opens the app's own
  calendar (`frontends/native/src/date-box/`, below).
- **The date box.** Today's app asks WebKit for a date: a calendar with Reset and a check, a change at each day
  picked, a blank value after Reset. React Native has no such field, so the beta draws its own over the iOS calendar
  (`@react-native-community/datetimepicker` 9.2.1, the version Expo SDK 58 names): a day picked is written at once
  and the box stays until the check or a tap outside; Reset writes a blank, the box stays and its calendar goes back
  to today; every day is offered. What it hands back is what WebKit's field hands the page (`date-box.ts`), so every
  kind stays reachable: From and Through reading Set date, the trip that runs onward, Pick both dates, a Through
  before From. Its look follows WebKit's box and is judged on his phone.
- **Carried as today's, not ruled and not fixed (found by the measure and by the walks):**
  - Hurt? applied while an injury is live stores a second injury beside the first: two chips, and the pill names
    the first.
  - The week after a return week is stored as an injury with an end, so its chip offers I'm back, Hurt? opens on
    its region, and I'm back on it leaves another return week.
  - A change that has ended stays stored; nothing prunes the list.
  - After I'm back the pace clock counts only what is still stored, which is the return week: an injury of any
    length reads "about 1 more week" on a pace goal. Six weeks injured and one day injured say the same.
  - Changes stored in one launch of the page share an id only where its clock is pinned (the tests); on a phone two
    taps are milliseconds apart.
- **Proof.** After every tap the draft, every byte of the sheet's markup while it is open (the Expo app's view
  printed as the page's markup), every byte of the chips, each toast, each pop-up whole, whether the sheet closed,
  the program in hand whole, This Week under it and every `ia_` key equal today's page: on The Half Manny, a
  program with a start date and a phone with two programs stored in the 60-second check
  (`tests/integration/native-change-sheet.test.ts`, 9 tests)
  and on the ten seeded programs through the standard history, with a dated test goal, a pace goal with an event
  and no date, and a lifter beside them
  (`tests/sweeps/native-change-sheet.test.ts`, 14 tests). Each kind the screens can draw, say or write has a
  floor, read off the builders; the kinds no seeded program draws by itself are made by a walk of their own (the
  check in at fourteen days, asked three times; Better answered each way; a second I'm back on the week after; a
  second injury; a trip of every span; the changes no tap stores: Less time, Suspended, a kind and a gear with no
  name, a trip with no end, an injury in a region with no name; a program with no start date). Each rule by a hand
  table: `tests/unit/native-change-sheet.test.ts` (64 tests). A break per rule:
  `tests/measure/native-change-sheet_breaks.md` (411 breaks, every one red: 401 on the fast files and 10 on the sweep). The whole of `tests/unit` and `tests/integration`:
  118 files, 2,522 passed and 2 skipped. None of the three new files loads on the commit before (`git cat-file -e` fails on
  `frontends/native/src/change-sheet/overlay-readers.ts` there), so each fails there by construction.
- **Not reachable from the screen, held by a hand table alone:** That date didn't resolve (a race date the calendar
  hands over always reads); a region the app has no name for; the guards behind a button the sheet does not draw.
- **The look, measured beside today's own.** Today's installed app on the simulator holds no injury and no trip,
  so today's sheets and chips were drawn by WebKit itself: the Expo app's views printed as the page's markup (the
  strings the walks hold equal to the page's, byte for byte), inside the page's frame and under today's
  stylesheets, opened in the simulator's Safari at the phone's width. Hurt? top and foot, Traveling?, and the chips
  with the check in: every text band of the final build within a point of today's (read from the pixels of both
  screenshots). Three gaps showed first and are fixed: a tier's second line stood 1.7 short (WebKit lays a card's
  line at 16), the date box's value 1.0 high, and the effect's lines drifted to 1.5 low by the third. The check in
  is drawn as any chip: `week-view.css` gives `.reassess-card` a red edge and `.change-chip`, later in the sheet,
  takes it back, as WebKit's own draw showed. A test holds each measured value
  (`tests/unit/native-change-sheet.test.ts`, the look).
- **Today's date field, tried in the same Safari** on a field set as the Angular screens set theirs (its value as a
  property, an earliest day on it): a day picked is written at once and the box stays; Reset writes a blank and the
  box stays, its calendar back on today; the earliest day is not enforced, a day before it is picked and written.
  The beta's box does each of the three, so a Through before From is still answered by the page's own refusal.
- **Seen on the simulator** (iPhone 17 Pro, iOS 26.5; `npm run sim-ios` with the two packages' pods, then
  `sim-ios:fast` on the final code). On a copy of Mario's backup: Traveling? applied (the toast, the day built under
  travel, the chip); Hurt? applied (the pill in red, the injury week, the chip with I'm back); the race date moved
  in the calendar (written at the pick with its toast, the box staying; Reset back on today with the date kept; the
  check closing it; the title back on the week holding today); I'm back (Two weeks to full send, the return week's
  chip and the week after's); a chip's ✕; and the copy button (the toast, and 10 lines on the simulator's
  clipboard). On a test phone's keys, since the copy of his backup holds no injury two weeks old: the check in
  under its chip, Better, the pop-up's two buttons, More time and its toast. The store was put back after:
  `278ba57f3f6a382b`, the hash the session began on. The new build's first launch had raised the day after reminder
  and written its marks (3 of the 36 keys differed, counted, never read), so the file put back is the copy made
  before any build. **Not yet seen:** Mario's phone.

## On Mario's phone, IA Next build 126 (2026-11-20)

- Put to him: Hurt? on a region and a tier, its chip, I'm back and its pop-up, the return week's chips and their ✕;
  Traveling? with its dates in the calendar, and its chip. **His report:** "All good" (no screenshot). Nothing
  differed and no motion was named, so nothing was fixed from it. The check in was not put to him: it is drawn
  only on an injury 14 days old, and it stays not yet seen on his phone.

## The date box's Reset goes back to the day it opened on (Post-v0.263.0, the wizard's session)

- Seen again in the simulator's Safari with the wizard's start date (`docs/decisions/angular-screens.md`, the wizard
  in the Expo app): WebKit's Reset blanks the field and its calendar shows the day the box opened on, which is today
  only for a blank field. `DateBox.tsx` keeps that day (`opened`) and Reset sets the calendar to it. What Reset
  writes is unchanged: a blank. `tests/unit/native-change-sheet.test.ts` holds the line, and the three breaks of
  `tests/measure/native-change-sheet_breaks.mjs` that name it are pointed at it.

## The date box: a field drawn with its value as an attribute, and a pressed look (Post-v0.263.0, the cardio goals' session)

- **Seen in the simulator's Safari on 2026-11-26** on a field set as the wizard sets its race date (its value an
  attribute, `min` today, read on `input`): a day picked is handed on at once and the calendar stays; `min` is not
  enforced, a day before today is picked and handed on; **Reset does not blank this field**: it goes back to the
  day it was drawn with, hands that day to its handler, and the calendar goes back to that day and stays. A field
  whose value is a property (the start date, the change sheet's dates, This Week's two) was tried again the same
  day: Reset fires its change with a blank and the calendar keeps a day circled, as recorded above.
- **Built:** a `DateAsk` may name `reset`, the day the field was drawn with; `resetWrites` and `resetDay`
  (`date-box.ts`) hand that day on and put the calendar on it, and with none Reset writes a blank as before. The
  wizard's race date is the one ask that names it.
- **Mario's phone on IA Next 127 (2026-11-26): "the reset button doesnt click".** On a field already on today, Reset
  writes its blank and nothing on the screen moves, on today's app as on the beta. Reset and the check now dim
  under the finger (`PRESSED_DIM`), as WebKit's own buttons do. What Reset writes is unchanged. Still today's, and
  not ruled: Reset leaves a day chosen in the calendar and the field blank (the handoff's section 12).
- `tests/unit/native-change-sheet.test.ts` holds each; the three Reset breaks of
  `tests/measure/native-change-sheet_breaks.mjs` are pointed at the line as it stands, and the wizard's list holds
  five more (`tests/measure/native-wizard_breaks.mjs`).

## D314 P-RESETBACK: Reset on a date puts back the day the field was drawn with, never a blank (both apps)

- **Date:** 2026-11-29. **Ruled by:** Mario ("Yes, both apps"), on the measure below and the recommendation put to him.
- **Finding** (Mario's phone, IA Next 127, 2026-11-26: "the reset button button doesnt clear it from the calender pop
  up then makes the start date text block blank"; `tests/measure/wizard_six-reports.md` section 5, and the two
  entries above): WebKit's Reset on a date field whose value is set as a property hands its handler a blank and keeps
  a day circled in its calendar; on a field whose value is an attribute it goes back to that day, hands it on, and
  the calendar goes back to it. The page (the PWA) writes its wizard and change sheet fields as attributes (5 of its
  7 date fields; This Week's two are written by script). Today's Angular screens bind 4 of their 5 as a property
  (`[value]`: the wizard's start date, the change sheet's From and Through, This Week's start date and race date),
  and only the wizard's race date as an attribute (`[attr.value]`). The beta's date box writes a blank on Reset unless
  its ask names `reset`, which only the wizard's race date does. After a blank, the wizard's Summary reads today's
  start (a blank start is today, `resolveStartDate`) while the field reads blank; This Week's `setProgStart` and
  `setProgRace` ignore a blank, so the field reads blank over an unchanged program.
- **Changes, in both apps (today's Angular screens and the Expo beta; the page already does this on its wizard and
  change sheet):** every date field's Reset puts back the day the field was drawn with, hands that day to its
  handler, and puts the calendar on it. In the Angular screens each date field binds its value as an attribute
  (`[attr.value]`), as the race date's already does; in the beta each date ask names `reset`, the day the field was
  drawn with (`resetWrites`, `date-box.ts`). This Week's two fields on the page are given the same, their value
  written as an attribute.
- **Does not change:** a day picked (still handed on at once, the calendar staying); the check and a tap outside;
  `min`, still not enforced by the calendar, and the refusals each handler already makes (Through before From); the
  race date field (already so); the date box's look and its pressed dim.
- **Expected values:** the wizard's start date drawn on today, a day picked, then Reset: the field and the Summary
  read today and the calendar shows today. The change sheet opened with From 2026-11-30, Through 2026-12-06, Through
  picked as 2026-12-10, then Reset: Through reads 2026-12-06 again and the draft holds it. This Week's start date,
  Reset: the field reads the program's start and the program does not change.
- **Before the build:** the binding is tried in the simulator's Safari first (CLAUDE.md, Native: a control the beta
  stands in for is tried before it is built), on a field bound as the Angular screen will bind it, Reset made and
  read after a pick; a value written as an attribute after the field was drawn may be what WebKit's Reset goes back to.
- **Released:** not yet (queued for a Fable build).

## D370 P-HURTRUNS: a hurt athlete's runs keep their real length, the long run steps back up, and race day stays the race (v1.16.0)

- **Who:** Mario, working around a lower back on the half: what does "protected" mean, and does the change reach the
  watch. The main session measured and wrote this in the coach hat. **Concurred by Mario
  2026-12-28** with the version ("MINOR, 1.16.0"), call 7 in his own form. **Shipped:** v1.16.0.
- **Finding** (`tests/measure/injury-overlays_run-lengths.md`, 56 programs, healthy against hurt;
  `tests/measure/injury-overlays_return-options.md`; code: `injurySweepCardio`, `core/src/engine/engine-a-b-calendar.ts`):
  1. *35 minutes is a fallback, not a prescription.* The sweep reads a run's length from the words "N min" on its card. A
     race plan's speed day ends on "Whole run about 40:00" and its long run is in miles, so all 472 speed days and 336 of
     352 long runs print 35 minutes. The long runs were 91 minutes on average. Test goals' long slow distance: 96 of 96.
  2. *Race day is swapped too,* 32 of 32, in every plan that changes running. A half marathon prints "Easy 35 minutes".
  3. *The card says two things.* The swapped run keeps the old dose, so This Week shows the old miles ("5.5 mi") over
     "Easy 35 minutes" on 336 of 352 long runs. The log reads the same dose.
  4. *The long run comes back all at once.* The second week back prints the plan's long run in full. After four weeks
     hurt that is a median 170% over the last four weeks' longest on the half (6 of 7 starts double) and 227% on the
     marathon (11 of 11). The plans' own rises reach 22%.
  5. *The second week back does not cut a race plan's speed day.* 456 of 472 print whole, with a note to do about half.
     The pop-up promises reduced volume.
  6. *Some easy runs are swapped as hard:* 32 recovery runs in a second speed day's place, by their leg load flag.
- **What changes:**
  1. **Length comes from the run, never from its words:** the speed day's whole length, the dose's minutes, or the miles
     at the easy pace. The ankle and calf plans keep their 60% of it. A protected region's bike, swim or walk takes it too,
     up to 75 minutes. No swapped run is under 15 minutes, the ankle plan's own floor.
  2. **The long run drops once, then steps.** The first hurt week is three quarters of the longest long run before the
     injury (A7's own start for an early long run), never past the plan's. Each week after rises by the entry gate's step
     (D357 A6: half a mile on the 5K, a mile on the 10K and half, a mile and a half on the marathon, or the plan's own
     rise when that is more), hurt or not, until it meets the plan. I'm back does not make it jump. Protected, the steps
     start the first week running returns.
  3. **Race day is never swapped.** The race card stays, with the bandage of call 7 and no line of its own.
  4. **The card carries its own dose,** so This Week, the log, the recorder, the lifting beside it and the watch all read
     the run that is printed.
  5. **The second week back runs the plan's own week 1 speed session** when it holds less hard work (A6's easing in), in
     place of the whole session and a note, and it is that week's one speed day. Test goals keep their halved reps.
  6. **A recovery run is left alone** by the easy plans, whatever day it sits on.
  7. **The word "protected" leaves the run's name.** It is also the name of the other choice on the sheet. The run reads
     `Easy Run` or `Long Run`, with a small bandage beside the name and no words (Mario, 2026-12-28: "I don't want to add
     more words to the page"). Not red letters: burnt orange is the app's one live colour, and red beside it reads as an
     error. VoiceOver says "Injury" (race day wears the mark and is not eased). On the watch the run is `Easy Run`; a name there holds no symbol. Days
     already saved keep their old name, and are still read.
- **What does not change:** the lifting plans of every region; which runs are parked; the light first week back; shoulder and
  elbow plans; a program with no injury (it must be equal to the byte); days already trained.
- **Before and after, the half, 8:00 mile, hurt in week 4:**

  | Week | 3 | 4 hurt | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|
  | Plan, miles | 5.5 | 6.5 | 6.5 | 7.5 | 9 | 10 | 11 | 8 | 12 | 8 | 6 | race |
  | Today, still hurt | 5.5 | 35 min | 35 min | 35 min | 35 min | 35 min | 35 min | 35 min | 35 min | 35 min | 35 min | 35 min |
  | Ruled | 5.5 | 4 | 5 | 6 | 7 | 8 | 9 | 8 | 10 | 8 | 6 | race |

- **Options measured, the half, four weeks hurt** (worst rise after, median; longest run reached of 12): A today, 170%, 12.
  B full length kept easy, 9%, 12, but a fresh sprain runs its plan's longest runs. C three quarters until I'm back, then steps, 22%, 7.5.
  **D as ruled, 13%, 9.5.** No option but A doubles a run on any plan.
- **Tests at build time (hand values):** the grid above; a 40:00 tempo is 40 easy minutes; race day prints the race under
  every region and tier; no swapped card's dose differs from its words; no long run after an injury is over double the
  longest of the four weeks before; an uninjured program does not move.
- **How sure:** the step rests on one observational study (Frandsen 2025, read in A6). Three quarters is A7's number,
  carried here by judgement. No study read tests a return from a sprain.
- **Counter:** the long run keeps rising while the athlete is still hurt, and the app does not know if it is healing. The
  card's "Pain free the whole way or you shut it down" and the two week check in are the only brakes.
- **As built:**
  - `hurtRuns` (`state-overlays.ts`) reads the span off the overlays at every launch, `cfg._hurtRuns` carries it to the base
    build and every variant, and it is gone before the cfg is stored. `hurtGate` (`nrc-race-bike-swim.ts`) holds the long run.
  - I'm back takes the injury off the program, so the light week now keeps the day it began (`was: {from, tier}`, stored only
    where running was off or eased). A light week stored before v1.16.0 has none and steps up from its own first day.
  - Two injuries at once are one span; a slid race plan (`_slide`) reads the span on its own weeks.
  - The mile nudge does not judge a run an injury changed.
- **The lifting beside it** (6,384 race plan days a plan, v1.15.0 against this): with the long run known again, the leg day
  before it goes from 432 of 1,296 leg days to 0 under every worked around plan; lifting days off the healthy plan's from
  4,437 to 1,872 (2,424 on an ankle); race week is the healthy plan's again, where race day and the days off before it had lifts. A long
  run of 75 minutes brings its Post-Run Mobility, which now goes through the injury filter: a hurt ankle or calf is not stretched.
- **What moved** (the 864 program lattice): 540 of 540 programs with running hurt, 0 of 324 healthy, shoulder or elbow. HALF_MANNY does not move.
- **Tests:** `tests/integration/hurt-runs.test.ts`.
- **Found, not fixed here (A1 below):** the pace clock (D2b) forgets the hurt weeks at I'm back: four weeks held the day before, one the day
  after, while the pop-up says the paces resume where they were left. Pace goals only. `was` now holds what a fix needs.

### D370 A1: I'm back keeps the weeks the pace clock stood still, and its pop-up says what is still short (v1.17.1)

- **Who:** found building D370; Mario picked the version (PATCH, 1.17.1, after the race follow-ups' v1.17.0) and the pop-up's line ("Say what's still short"), and
  took in changes 3 and 4 ("we need to fix thoze leftovers"), 2026-12-28.
- **Finding** (`tests/measure/injury-overlays_pace-clock.md`):
  1. *Every pace goal, every time:* 390 of 390 cases. I'm back takes the injury off the list the pace clock counts, so only the light week
     is held. Every week after it is wrong (1,998 of 1,998): the intervals ask for a median 3 s/mi too fast after one week hurt, 6 after
     two, 12 after four and 18 after six (20 at worst).
  2. *The pop-up's "Full prescription the week after"* is not true of a race plan's long run in 108 of 160 cases that week. No other
     run is short that week, 0 of 160.
- **What changes:**
  1. The pace clock counts the days from the day the injury began to I'm back, read off the light week's `was`, by D2b's own rule. The
     days hurt and the light week hold it; the second week back does not.
  2. Where a race plan's long run is still under the plan from two weeks after I'm back on, the pop-up reads "Everything but the long run
     is back in full the week after. The long run builds back in steps." in place of "Full prescription the week after."
  3. ✕ on the return week ends it yesterday, where it was taken off the list: the days left are the plan's, as they were, and the weeks hurt
     still count for the pace clock and the long run's steps. ✕ on the injury itself still takes it away whole: that is an injury marked by mistake.
  4. The return week's chip reads "One light week, then one to ease back in." where the second week follows it. A shoulder, an elbow or a
     return week whose second week was taken off keeps "then full send."
- **What does not change:** the paces while still hurt; race plans' paces; a light week stored before v1.16.0, which has no `was`; every
  pop-up where the long run is the plan's; the pop-up's head.
- **Before and after, 1.5 miles in 10:30, 8:00 mile, hurt weeks 3 to 5, back in week 6, the interval pace:**

  | Week | 3 | 4 | 5 | 6 light | 7 | 8 | 9 | 10 | 11 |
  |---|---|---|---|---|---|---|---|---|---|
  | No injury | 7:52 | 7:52 | 7:46 | 7:43 | 7:40 | 7:40 | 7:34 | 7:31 | 7:28 |
  | v1.16.0 | hurt | hurt | hurt | light | 7:43 | 7:43 | 7:37 | 7:34 | 7:31 |
  | Ruled | hurt | hurt | hurt | light | 7:52 | 7:52 | 7:46 | 7:43 | 7:40 |

- **Counter:** an athlete who kept their fitness through a short injury is handed slower intervals than they could run. That is D2b's
  ruling, already in force the day before I'm back; this only stops the tap from undoing it.
- **What moved:** `HALF_MANNY` and every program output record, nothing. Two walk records, 1,045 of 13,064 steps, each read against v1.17.0's:
  1,009 the chip's line alone, 16 the pop-up, 20 the I'm back tap (the list of held weeks, and a pace goal's paces). That list moves on every
  program with running hurt; only a pace goal reads it, so the base, bike, swim and race programs read (84 cases) are the same day for day.
- **Found, not fixed:** the second week's own chip says "Back to normal" the day after it, where a race plan's long run may still be short.
- **Tests:** `tests/integration/hurt-runs.test.ts`, `tests/unit/stored-state.test.ts`, `tests/unit/native-change-sheet.test.ts`.

## D371 P-PAINFREE: after a hurt athlete's long run, one question sets the next one (concurred 2026-12-28, not built)

Built in v1.18.0: "D371 as built", below.

- **Who:** Mario, on D370's climb: "if you heal quicker would what be an intuitive way to get them back on track?" He was given
  three ways and picked the question after each long run: "I like A let's do that". **Concurred by
  Mario 2026-12-28:** "Yes to the quarter rule and asking while hurt". MINOR proposed; he picks the version before the build.
- **Finding** (`tests/measure/injury-overlays_pain-free.md`, 118 cases: four race plans, a lower back worked around 1 to 6 weeks from every start):
  1. D370's climb is as steep as the plan's own, so the long run is the plan's for good a median 4 weeks after I'm back on
     the half (10 at worst) and 5 on the marathon (13), and the half's 12 miles are reached in 5 cases of 39.
  2. The 1.5 mile step he was shown is the wrong rule: the same median on the half, nothing on the 5K, and a worst jump of
     35% on the half and 45% on the 10K. The plans' own biggest is 22 to 25%.
  3. **Up to a quarter past the longest since the injury**, the plans' own biggest rise: 25% at worst on the half and marathon,
     the 12 miles reached in 20 of 39, the marathon back in 3 weeks (6 at worst). The 5K does not move and the 10K barely does.
- **What changes:**
  1. After a hurt or returning athlete's long run is logged, by hand, from the recorder or from the watch, the coach's sheet
     asks "Any pain on that run?": **Pain free** or **Sore**. It is the mile nudge's sheet. Asked once a run, never of a skipped
     one, and never again once the long run is the plan's.
  2. **Pain free**, once I'm back is tapped: the next long run is up to a quarter longer, or D370's step when that is more, never past the plan.
  3. **Sore:** the next one repeats the distance, still hurt or back. This is the brake D370 lacked.
  4. **No answer**, or pain free while still hurt: D370's step.
  5. What it did is said after the answer, never before it: "Next long run 7.5 mi. Full plan by week 9." Shown first, the miles a
     sore answer costs would buy a pain free one.
- **What does not change:** I'm back and its two weeks; speed days; lifting; race day; test goals; a program with no injury.
- **Before and after, the half, 8:00 mile, hurt in week 4, back in week 6:**

  | Week | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
  |---|---|---|---|---|---|---|---|---|
  | Plan | 7.5 | 9 | 10 | 11 | 8 | 12 | 8 | 6 |
  | D370, and no answer | 6 | 7 | 8 | 9 | 8 | 10 | 8 | 6 |
  | Pain free every time | 6 | 7.5 | 9 | 11 | 8 | 12 | 8 | 6 |
  | Sore once, week 7 | 6 | 7.5 | 7.5 | 9 | 8 | 11 | 8 | 6 |

- **How sure:** the quarter is judgement, held to what the plans already ask. Frandsen 2025 puts a 10 to 30% rise in one risk band; D370's
  step is in it too. No study read tests a pain free answer after a sprain.
- **Counter:** one pain free run does not prove a back has healed, and athletes round up.
- **Found beside it:** I'm back's pop-up said "Full prescription the week after", untrue of a race plan's long run since D370. Fixed in v1.17.1 (D370 A1).

## D371 as built (2026-12-29, v1.18.0, MINOR: Mario picked it)

- **Where it stands:** the answer is kept on the program by the run's day (`longRunSaid`, `w6_sun`: `free` or `sore`), and rides along when the
  program in hand is rebuilt. `hurtRuns` hands the days to the engine on the injury they belong to; `hurtGate` sets the miles. The four rows of the ruling's grid come
  out to the number.
- **Read into the ruling, the main session's:**
  1. It is asked only where the two answers give two different next long runs, and only while the next one is still ahead. So it is not
     asked in a week whose next long run is the plan's short one anyway, nor of the last long run before the race.
  2. A pain free run counts for the quarter from the day of I'm back on. One run while still hurt does not carry over.
  3. A hurt ankle or calf runs 60%. Sore repeats the miles the card printed, not the whole run it was cut from.
  4. The two buttons are drawn alike. A lit Pain free would be the app's answer, not the athlete's.
  5. A run that gets this question is not judged for the mile nudge as well: one sheet a run.
  6. Where the next long run and all after it are the plan's, the line ends "Back on the full plan." Still hurt, it names no week.
- **Also in it:** the second week's chip, "Back to normal Mon Oct 26.", adds "all but the long run" where the long run is still on its steps (found in D370 A1).
- **Not covered:** the quarter counts from the miles the card asked for, not the miles logged, as D370's step does. An athlete who cut the run short and answers Pain free
  gets the step of the whole run.
- **What moved:** two walk records, all of it the chip's words: 4 of 1,138 steps in the integration walk and 47 of 8,055 in the sweep walk. With those words switched off both
  walks match the old records exactly. `HALF_MANNY` and every program output record, nothing: no answer, no change.
- **Tests:** `tests/integration/hurt-runs.test.ts`, `tests/unit/native-pain-question.test.ts`.
