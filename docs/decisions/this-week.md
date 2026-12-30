# This Week: decisions

The iOS app's This Week screen (the Angular `frontends/app/src/app/screens/week-view/`). Mario's redesign, written in
his own spec `docs/design/WEEK_SCREEN_REDESIGN.md` with its mockup `docs/design/week-screen-mockup.dc.html` (from his
redesign chat, 2026-11-06), wired to D272 on the canvas "The Half Manny mockup"
(https://claude.ai/artifact/1km7jKQuQTDrdVQ71roHaH, board THE MOCKUP). The run card, the lift card and the recorder are
D272's (`docs/decisions/gps-recording.md`, with Amendments 1 and 2); the deck behind Start lift is D275's
(`docs/decisions/swipe-deck.md`). Tests: `tests/unit/this-week-hero.test.ts`, `tests/integration/this-week-hero.test.ts`
and the app's `frontends/app/test/unit/week-view.test.ts`.

## D276 P-WEEKSCREEN: This Week as Mario redesigned it, the week title strip and two cards (Mario, 2026-11-08)

- **Date:** 2026-11-08, Post-v0.257.0. **Ruled by:** Mario. His spec ("Status: approved mockup, ready to build",
  2026-11-06) and THE MOCKUP; today, on the build's scope: "Screen now, rest next"; on the day strip's order: "sunday
  through saturday + race day title" (he had asked for race day to stand out on plans that have one: "i like the idea
  of highliting the race day for programs with a race day"). **Bump:** MINOR, v0.258.0 (Mario, 2026-11-08: a new
  screen and a new way into the deck and the recorder; no program output moves). **Shipped:** v0.258.0 (2026-11-08), with D277; "D276 as built", below.
- **Why (his spec):** today's screen says "Week 11" four times, cuts the day words to `RUN POSTE`, puts a big button
  on a session already closed out, shows a race date instead of a countdown, and drops a session's detail into a strip
  too small for it. The look stays (the Track look, D263); the structure changes.
- **The measure (2026-11-08, on v0.257.0):** `tests/measure/this-week_day-codes.js`, saved as
  `tests/measure/this-week_day-codes.md`, over the 864-config lattice and 33 other programs (62,091 training days).
  - **One word per day.** By the spec's rule (a run day wears its run's word, a lift only day its focus, a rest day
    REST) no word passes five letters, but two lift only titles fall to the title cut at five letters, the fault the
    spec names: `Posterior Chain` reads `POSTE` (2,298 days) and `Recovery Lift` reads `RECOV` (30), the Recovery
    Run's word. An injury plan's `Incline Walk` falls to the generic `RUN` (12,096 days).
  - **The last Sunday.** Sunday first moves each program week's Sunday into the next week's title, so the program's
    last Sunday needs a title of its own. It holds the race on 333 programs, training on 543 (the lattice's injury
    plans put an easy run or an incline walk on race day; three Sunday trained strength programs end on a lift) and a
    rest day on 21.
- **What changes (this build, the Angular screen only):**
  1. **The week title strip.** The program's name above it as today; then the week titles, `Week 1` to the last week,
     56 px, 800, sideways in a strip that snaps (each title 240 px wide, the strip full bleed, `padding-right` 150 px
     so the last one can sit at the left, no scrollbar), the week in view in full ink and the others barely there;
     a fade over its right end, under the Hurt? pill. Scrolling the strip picks the week where it settles; tapping a
     dim title picks it and scrolls to it. Only this strip swipes. It replaces the `Week N` headline and the
     `Wk 1 … Wk 14` chip row.
  2. **Sunday first, and a last title.** The day strip runs `S M T W T F S` on calendar dates: a week title's Sunday is
     the program week before it (rest on every week of HALF_MANNY but the race), its Monday to Saturday that program
     week's. After the last week the strip ends on one more title holding the program's last Sunday alone, its other
     six columns empty: **`Race Day`** on a race plan (the program is aligned to its race date, `progAlignment`), its
     Sunday the race, RACE in the accent; **`Last day`** on every other plan (the session's word, see below). Week 1's
     Sunday is before the program and is drawn empty.
  3. **The race row.** On a race plan, a flag, `{N} days out` (today to the race, unchanged by the strip) and `Race day
     Sun, Dec 6` under it; on race day `Race day today`, after it `Raced Sun, Dec 6`. Tapping it opens the date picker
     that sets the race date, as the Race Day box does today. Any other plan keeps its Program start box, in the same
     row. The phase pill sits on the right, its words and states as today's; the Race Day title reads `Race Day`.
  4. **The day strip** in one card, seven columns: the day's letter (the accent today, full ink when picked), a 36 px
     circle (a check once done; a filled circle with the date for a session to come; no fill and a dim date for rest
     or a past day not done; a ring on the picked day), and one word under it, never cut (below). **A tap picks the
     day** and loads it into the cards; it no longer opens the session sheet. When a week loads: the week holding
     today picks today's session, or the next one not done; a past week its Saturday; a week to come its Monday; the
     last title its Sunday.
  5. **The day card** (the run card on a run day): the when line (`Today · Thursday`, `Tomorrow · Friday`,
     `Yesterday · Wednesday`, else `Friday, Nov 13`), the title (the run's name on a run day, the lift's on a lift only
     day, `Rest` on a rest day), the meta line and one or two sentences under it. On a run day not yet logged:
     **Record run** (the iOS app with its GPS plugin, D272 item 6), which opens D267's recorder out of the run card
     (D272 Amendment 2's motion) with **Ran without the phone?** on it before Start (D272's open item, Mario's
     concurrence below), opening the hand log; elsewhere **Log the run**, which opens the day's hand log. Rides, swims
     and rows have no Record (D272 call 3): their button opens the hand log for that sport. The card's top (its when
     line and title, with a chevron) opens the day's session sheet, where the hand log, the review and the edits live
     (P-DECK answer 3).
  6. **The lift card**, on a day with a run and lift work: `Then lift` (`After the run` for the cool down), the lift's
     name, its first movement and how many more, and **Start lift** (`Start the cool down`), an outline button until
     the run is logged, then the accent button: one glow (D263). It opens the deck out of the lift card (D275 call 16,
     `DeckState.start`). A lift only day puts **Start session** on the day card instead.
  7. **Done rows.** A card whose work is done shows a check, what was done and its own **Reopen**: the run and the lift
     reopen apart (D272 Amendment 1). No orange button on a closed day. Reopen opens the day's session sheet, where a
     logged run is edited and a closed day is undone, as Open session did (D179).
  8. **Rest days** show `Rest`, today's words, any jog logged, and two links: Training anyway? and Log cardio (Edit
     cardio once one is logged), as today (D272 Amendment 1, item 3; D231's rule for a day whose session moved away).
  9. **Hurt?** is a pill over the strip's right end, no icon, the injured region's name while an injury is live, and
     opens today's injury sheet (the spec: "Hook into whatever Hurt? does today").
- **The day's word** (the measure's rule, with three words the spec did not have to name): a run day wears its run's:
  `SPEED`, `RECOV`, `LONG`, `SHAKE` (the shakeout), `RACE` (race day); a test plan's runs their chip as today (`SI`,
  `LI`, `STDY`, `EASY`, `TEST`, `LSD`, `INT`), an incline walk `WALK`; a ride `BIKE`, a swim `SWIM`. A lift only day
  wears its focus as today (`LEGS`, `PULL`, `PUSH`, `UPPER`, `LOWER`, `FULL`), `Posterior Chain` **`HINGE`** and
  `Recovery Lift` **`LIGHT`**. A rest day `REST`. Colours: the run's colour for a run, bike or swim day to come, the
  accent for a lift only day and for RACE, dim for rest and for a past day.
- **Kept below the cards, as today:** the Wildcard tag, the three tiles (Done, Miles, Day streak; Done and Miles now
  count the seven days the strip shows), the rest day's tip, and Random Workout and Traveling?. The mockup leaves them
  out; nothing else reaches Random Workout or Traveling?, so they stay until a ruling moves them.
- **Not in this build (each its own build, in this order, Mario 2026-11-08):** Can't run? (D249, which writes the week
  and needs its good, careful and bad rule measured first); the recorder screen as D272 draws it (R2 over R3) with Save
  behind the track test, the live bar and "Back to your run"; Bugs off the tab bar and the timer edge tab off This Week
  (the spec's section 8, outside this screen). The mockup's Hurt? sheet (swap the run for an easy 2 mi, make it a rest
  day, flag an injury) changes what a day prescribes and needs a coach ruling before it is built.
- **Does not change:** what any program prescribes (HALF_MANNY digest `147f083be4e04e34`); the stores (the week strip
  sets the legacy `currentWeek` as the chips did); the session sheet, the deck, the rest sheet and the injury sheet;
  the page Pages serves, whose This Week stays as it is (the iOS app is the product).

## D276 as built (v0.258.0, 2026-11-08)

- **Where:** the iOS app's Angular screens. `frontends/app/src/app/screens/week-view/` (`week-view-model.ts` the logic,
  `week-view.ts` the screen, `week-view.css` its styles, global in `angular.json` beside the deck's); Record run's host
  `screens/run-recorder/record-host.ts`; the grow out of a card, moved out of the deck unchanged into
  `screens/deck/grow-motion.ts` so the deck and the recorder open with the same numbers. The page Pages serves changes
  only by its version.
- **Mario saw it first:** the build itself, served on the Mac with HALF_MANNY loaded (weeks 1 to 10 done) and a simulated
  GPS plugin, clicked through in the browser pane at 375 px: "looks right!" (2026-11-08). D277 (swipe back) followed.
- **Decisions the build made (siting and form, recorded here):**
  1. The legacy `currentWeek` follows what the screen shows or opens: the title's own week, and the week before for a
     Sunday. A value the screen did not write (a boot, a program loaded, the wizard) moves the strip to the title holding
     today when it is today's week.
  2. A tap on a week title, or a scroll that settles, picks the week; each title keeps the day picked in it until the
     program changes. With no pick, the ruling's default (item 4).
  3. The day card's top carries a chevron that opens the day's session sheet (the hand log, review and edits); Reopen on
     a done row opens it too, where a closed day is undone (D179). Log the run (no GPS plugin) opens it as well.
  4. A day is done for the lift card when it is marked complete or partial; the run card is done once the run is logged
     for the sport it is credited to (D213) or the day is marked; a skipped day shows Skipped on both.
  5. The run card's words come from the engine's session: the name (the subtype's head; the race as Race Day, the
     shakeout as Shakeout Run), the meta (the kind, the dose or a speed session's work, the target pace), the coaching
     line (the note's first sentence without its label, then the ceiling sentence the detail names).
  6. On a program where lifting is the priority, a day with both puts the lift card first and the run second ("Then
     run"), as the session sheet orders it (`liftsFirst`).
  7. The race row reads `{N} days out` and `Race day Sun, Dec 6`, `1 day out` the day before, `Race day today` on the
     day and `Raced` after; tapping it opens the race date picker.
  8. The tiles count the seven days the strip shows, the week before's Sunday jog included.
  9. Record run's recorder sits beside the deck, outside This Week's screen, since the screen's shrink under an overlay
     holds anything fixed inside it. Ran without the phone? closes the recorder into the card, then opens the hand log.
  10. Mouse drags move the week strip in a browser, as fingers do on the phone (the dev server and the pane).
- **The e2e:** the journeys reach every shared sheet by each build's own path (`tests/e2e/flow.ts`: `tapDay`, `tapToday`,
  `weekBtn`), since the page keeps its own This Week.
- **Tests:** `tests/unit/this-week-hero.test.ts` (the titles, the live title and the Sunday column, the day words, the
  run card's words from the engine's text, the race row, Record run's grow), `tests/integration/this-week-hero.test.ts`
  (HALF_MANNY's strips and cards through the legacy helpers), `frontends/app/test/unit/week-view.test.ts` (the screen's
  assembly on stubs), `frontends/app/test/unit/run-recorder.test.ts` (Ran without the phone?). Each fails on v0.257.0
  but the phase label test, carried over unchanged to guard what does not change.

## D278 P-CARDIOSHEET: the run card carries its own workout, and the chevron goes (Mario, 2026-11-08)

- **Date:** 2026-11-08, Post-v0.258.0. **Ruled by:** Mario, on the mile nudge's mockup inside the new This Week: "the
  button for record the run should have the workout in it, since we got rid of the cardio cards, and we dont need the
  arrow button that pulls up the whole workout now that we split it ... we gotta probably fix it for all the cardio
  cards". His three picks the same hour, each asked with a recommendation: a cardio's button opens just that cardio
  ("Just that cardio"); the workout sits above the clock on the recorder ("Above the clock", against the recommendation
  of under it); the chevron goes and the whole day is reached from Reopen only ("Yes, drop it"). He tapped the build
  through (served on the Mac, his Saturday seeded, a stand-in GPS plugin): "Looks right". **Amends** D276 items 5 and 7
  and D276 as built, decision 3; D272 Amendment 2's recorder gains the workout. **Bump:** PATCH, v0.258.1 (Mario,
  2026-11-08). **Shipped:** v0.258.1 (2026-11-08).
- **Finding:** on v0.258.0 the run card's chevron and its Log the run both opened the whole session sheet (the lift
  sections, the run's cardio card, the log, the day's Done and Skip), and Record run opened the recorder with a clock,
  miles and pace and no workout. Once This Week split the day into a run card and a lift card, the run's workout (its
  steps, its paces, the coaching note: the session sheet's cardio card) was no longer on the screen you run with, only
  behind the whole day.
- **What changes (the iOS app's screens only):**
  1. **No chevron.** A card's top no longer opens the day.
  2. **Record run carries the workout.** The recorder draws the run's cardio card (the session sheet's own: the sport and
     session, the detail, the note) above the GPS line and the clock.
  3. **The cardio's own sheet.** Log the run, Log the ride, Log the swim, and the recorder's Ran without the phone? open the
     session sheet for that cardio alone: the day's when line and the cardio's name over its cardio card and its hand log
     (RPE, the wheels, Log, notes). No lift sections, no add button, no logged counter, no tags, and no Done and Skip on a
     day that also holds lift work.
  4. **Reopen splits.** A done run, ride or swim card reopens its own sheet, where the log is edited; a done lift card
     reopens the whole day, where a closed day is undone (D179).
- **Decisions the build made (siting and form):**
  1. A day that is only cardio keeps the day's Done and Skip on its cardio's sheet: with the chevron gone it is the one
     place left to skip or undo that day.
  2. The cardio sheet's over line and the recorder's are the day's when line (`Today · Saturday`), on a second run card
     too (it read `Then run` on the recorder before).
  3. The recorder's workout is the session sheet's CardioCard component, without the benchmark strip.
- **Does not change:** what any program prescribes (HALF_MANNY digest `147f083be4e04e34`); the stores; the deck; the lift
  card and its Start lift; the rest day; the session sheet opened any other way; the page Pages serves (its version only).
- **The strongest counter-argument, for Mario:** on a day with lift work, skipping the whole day, adding an exercise or
  writing the day's notes before training now has no door (the deck still swaps and skips each lift, and Reopen opens
  the whole day once a card is done). Mario: drop it.
- **Where (as built, v0.258.1):** the routes, the sheet's frame and the recorder's workout are
  `frontends/app/src/app/screens/day-detail/cardio-sheet-model.ts`; `day-detail/sheet-mode.ts` carries a card's ask to
  the next open of the session sheet (`day-detail.ts`); This Week taps through `cardRoute` (`week-view.ts`, the chevron
  and its style gone); the recorder takes `workout` (`run-recorder.ts`, `record-host.ts`). The page Pages serves changes
  only by its version (`tools/same-script.mjs`: the same 172,655 script tokens).
- **The e2e:** a card no longer opens a day's whole session sheet before it is done, so in the app the journeys pick the
  day by a tap and open its whole sheet through the legacy `openDayKey` the chevron called (`tests/e2e/flow.ts`,
  `openPicked`); the relaunch journey reopens the done lift card.
- **Tests:** `frontends/app/test/unit/cardio-sheet.test.ts` (the routes for each button and each Reopen, the sheet for one
  cardio alone and its foot, lift work by a section with a movement, the recorder's workout, and the three templates that
  draw them, read as text). Its seven model tests cannot load on v0.258.0 (`cardio-sheet-model.ts` is not there); its
  four template tests, run on v0.258.0's sources, each fail.

## D279 P-WEEKSNAP: the week strip lands on the week in view, with a long glide when the app opens (Mario, 2026-11-08)

- **Date:** 2026-11-08, Post-v0.259.0. **Ruled by:** Mario, on v0.258.1 from TestFlight (his screenshot at 21:05:
  `Week 1` and the edge of `Week 2` both dim, the cards on today): "when the Ios app loads it doesnt load on the current
  week or atleast it doesnt show it its like showing this weird in between thing, and im cool with adding the scrolly
  animation we had before on the weeks". Asked with a prototype of four presets on his phone
  (https://claude.ai/artifact/GnEY7dRhqMrMfvTYMsftoc, kept as `docs/design/week-scoot-prototype.html`), he picked
  **Long glide** (against the recommendation of As before, the page's old numbers). **Amends** D276 item 1 and D276 as
  built, decision 1. **Bump:** PATCH (Mario, 2026-11-08: "PATCH v0.258.2", which becomes v0.259.1 if the mile nudge
  lands first; v0.259.0 reached `origin/dev` before this was built, so it is **v0.259.1**). **Shipped:** v0.259.1 (2026-11-08).
- **The measure (2026-11-08, on v0.258.1, then v0.259.0's identical This Week):** HALF_MANNY seeded at today's clock
  (start Mon Aug 31, week 10 of 14, today Sunday Nov 8, so the title in view is `Week 11`), the iOS app's web bundle
  served to Safari on the iPhone 17 Pro simulator (iOS 26.5), with a probe on the strip's `scrollLeft`.
  - Mario's screen came back on the first, uncached load: the cards on Sunday Nov 8 to Saturday Nov 14 (`Week 11`), the
    strip at `Week 1`, no title in full ink. Five warm loads after it landed on `Week 11`, and so did a late web font
    forced 1.5 s after boot.
  - **With only the app's stylesheet held back 1.5 s it comes back on demand,** and the probe shows why: the first draw
    writes `scrollLeft = 2400` at 275 ms into a strip that is not yet a scroller (`overflow-x: visible`, `scrollWidth` =
    `clientWidth` = 386 px, the stylesheet not loaded), and WebKit clamps it to 0. The stylesheet lands at 1.5 s, the
    strip becomes a scroller (`scrollWidth` 3,750 px) still at 0, no scroll event fires, so nothing settles: `Week 11`
    stays the title in view, scrolled out of sight.
  - **Root cause:** `WeekView.render` places the strip with one write, in the same task as the first draw, and counts it
    placed whenever the strip has a width, never checking that the write took. WebKit runs the app's module scripts
    before its stylesheet has applied (Chrome holds them, which is why the browser pane and the e2e never showed it); on
    the phone a cold launch can lose the same race. Other readers of the placement: none. `toTitle`, `settle` and
    `dragUp` act on a strip the athlete is touching, by then a scroller.
- **What changes (the iOS app's This Week only):**
  1. **The strip is placed once it can scroll.** It is placed only when it is wider inside than its box (its stylesheet
     in), and counts as placed only when its scroll position is where it was sent; until then it tries again on each
     frame, for up to 10 seconds. A hidden screen still waits for the first draw it shows on.
  2. **The glide when the app opens.** Once per launch, on the first placement, the strip starts at `Week 1`, waits
     **300 ms**, then travels to the title in view in **1,200 ms**: accelerating from rest (ease in and out, cubic) to a
     peak **16 px** past the title in view (at most 5% of the distance, never past the strip's end) over the first 76% of
     the time, then easing back onto it. The title at the strip's left edge is lit as it passes, counting up, never past
     the title in view, which is lit at the end. The page's old scoot (V146, V147) had the same curve and split, with
     260 ms, 550 ms and 12 px. Nothing glides when the title in view is `Week 1`, or when the phone asks for reduced
     motion: the strip is placed at once.
  3. **A touch ends the glide.** A touch on the strip during the glide puts it on the title in view at once, and the
     swipe goes on from there. A scroll the glide makes never picks a week.
  4. **Every later placement is instant,** as today: a program loaded, the week set from outside.
- **Expected values (by hand, from the numbers above):** HALF_MANNY on Nov 8 on a 402 px strip: 15 titles, so
  `scrollWidth` 15 × 240 + 150 = 3,750, the end 3,750 − 402 = 3,348; the target (11 − 1) × 240 = 2,400; the peak
  2,400 + min(16, 120) = 2,416. Into the travel: 228 ms (p = 0.19) at 151 px, `Week 2` lit; 456 ms (p = 0.38) at
  1,208 px, `Week 6` lit; 912 ms (p = 0.76) at the peak 2,416, `Week 11` lit; 1,056 ms (p = 0.88) at 2,408; 1,200 ms
  at 2,400. `Race Day` in view: the target 14 × 240 = 3,360 is past the end, so 3,348, and the peak is the end (no
  overshoot). `Week 2` in view: target 240, peak 240 + min(16, 12) = 252.
- **Does not change:** what any program prescribes (HALF_MANNY digest `147f083be4e04e34`); the stores; which title is in
  view (D276 as built, decision 1); taps, swipes and the settle rule; the page Pages serves, whose This Week keeps its
  own scoot (its version only).

## D279 as built (v0.259.1, 2026-11-08)

- **Where:** the iOS app's Angular This Week. `frontends/app/src/app/screens/week-view/week-strip.ts` (the placer and the
  glide, framework free: the strip and the clock are passed in); `week-view.ts` places through it on a draw that has not
  placed the strip, lights the glide's title (`isOn`, the `lit` signal), ignores the glide's scrolls (`scrolled`) and
  stops it on a touch (`dragDown`); `week-view.css` drops the title's colour fade while it glides (`.tw-strip.gliding`).
  The page Pages serves changes only by its version.
- **Decisions the build made (siting and form):**
  1. The glide's title is lit by its own signal, and `aria-current` stays on the title in view throughout, so whatever
     reads the week in view reads `aria-current`, never the ink.
  2. A touch ends a glide only: a placement still waiting for the stylesheet keeps waiting.
  3. A glide that ends off its title (WebKit refusing the last write) falls back to the instant placement and its checks.
  4. The glide turns the strip's snapping off while it runs and back on at the end, as a mouse drag already did.
- **The e2e:** the journeys read the title in view by `aria-current` (`tests/e2e/flow.ts`, `openPicked` and `tapDay`),
  since during the launch's glide the lit title is the one passing.
- **Proof on WebKit (the iPhone 17 Pro simulator, iOS 26.5, Safari, HALF_MANNY seeded at Nov 8, the app's stylesheet held
  back 1.5 s):** v0.259.0 left the strip on `Week 1` with no title lit; this build writes nothing while the strip cannot
  scroll, starts at `Week 1` when the stylesheet lands (1,562 ms), travels from 1,881 ms to 3,079 ms (1,200 ms) and
  ends at 2,400 px on `Week 11`, still there at 4 s.
- **Tests:** `frontends/app/test/unit/week-strip.test.ts` (12: the curve's values and lit titles, the strip's end, ready,
  the placement after the stylesheet lands, a write that does not hold, the 10 second limit, the glide frame by frame,
  later placements, reduced motion and Week 1, a touch mid glide, a touch before the stylesheet, and the screen's wiring
  read as text). The file cannot load on v0.259.0: `week-strip.ts` is not there (`git cat-file -e` on it fails).

## D284 P-SKIPPILL: a Skip pill on each card, so the run or the lift can be skipped alone (Mario, 2026-11-11)

- **Date:** 2026-11-10 and 11, Post-v0.260.0. **Ruled by:** Mario, on the Skip the Day mockup
  (`docs/design/card-skip.html`, published as https://claude.ai/artifact/M9MRfQ8Xg3CNqkA49nhQ47), in his words:
  "we need a skip button for the day"; "lets do the pill in the top corner and place it on both the cardio block on the
  hero page and the lifting block so that way a user can skip just the cardio or just the lift. and when you hit the
  button do a shrinking animation for the button and have it pop back out with it skipped"; "the pill goes dark and the
  button for record run or start lift just gets depressed and unclickable but dont change the words on it"; "make the
  block that got skipped dimmer"; "i like the fade and dim settings ... the skip button you click stays the normal speed
  and the block goes dark with the settings above but lets go slow motion x3"; "the little dumbell next to the then
  lift have it break in half when you hit skip, then come back together if you undo"; "when you undo skip its just
  pressing the skip button again ... make sure the undo animation is the same timing and everything as the skip
  animation just in reverse". His one doctrine call, asked with a recommendation: a day with one part skipped and the
  other done "Counts as done" for the streak. **Amends** D276 item 7 (a skipped day drew a Skipped row on both cards)
  and answers D278's counter-argument (a day with lift work had no door to skip before training). It is not D249
  P-CARDIOSKIP (moving a run), which stays open. **Bump:** MINOR, v0.261.0 (Mario, 2026-11-11). **Shipped:** v0.261.0 (2026-11-11).
- **Finding (measure on v0.260.0, by reading the code; nothing in a program moves):**
  1. A day's status lives in `ia_comp_<program>`, one record per day keyed `w<N>_<day>`, `complete` or `skipped`. A
     record with no status reads as complete (`statusOf`, `completedCount`), so a part skip cannot sit there alone.
  2. The run log cannot carry it either: `persistLogFields` rebuilds the day's `ia_logs_` entry from the form on every
     write and keeps only `sets`, `parked` and `restLog`.
  3. On This Week a day with lift work has no way to skip before training: the run card's button opens the cardio's own
     sheet with no Done or Skip (D278), the lift card's opens the deck, which skips one movement at a time. A day that
     is only cardio keeps Skip on its sheet; a day that is only lift work has none.
  4. The status's readers: the streak (`computeStreak`: complete counts, a Wildcard counts, skipped breaks, pending is
     passed over), `completedCount` and `skippedCount` (the pop-ups' numbers), the day-after reminder (any status ends
     its walk), This Week's strip mark, Done tile and cards, the deck (`dayDone`), the mile nudge (a skipped day's run
     never counts), the session sheet's foot. The backup copies every `ia_` key; deleting a program purges each key
     family by name (`purgeProgData`).
- **What changes (the iOS app's This Week, and one store):**
  1. **The pill.** Top right of every card whose part is not done: `Skip run` on the run card (`Skip ride`, `Skip swim`
     for those sports), `Skip lift` on the lift card, `Skip stretch` on the cool down card (After the run). A day that
     is only run or only lift has one card and one pill. No pill on a rest day, or on a card that is done (it keeps its
     done row and Reopen).
  2. **The press (Pop), always at this speed.** The pill shrinks to 70% over 150 ms, turns dark while small (ink,
     `✕ Skipped`), and comes back out over 320 ms, passing 112% at 55% of the way.
  3. **The card goes dark in slow motion, ×3.** Everything on the card but the pill fades to 50% (Dim) over 1,050 ms,
     ease-out (Fade, 350 ms, at ×3), and the card's ground goes a shade darker (`#E4E4E0` by day, `#090909` at night).
     Its button keeps its words, sinks (grey, pressed in, 1 pt down at 98.5%) over the same 1,050 ms and takes no taps
     (Sunken). The one orange (D263) moves to the next card not skipped at the same pace. The pill stays lit: it is the
     switch.
  4. **The dumbbell snaps (Snap).** The icon beside Then lift or After the run splits at the middle of the bar: each half
     cracks to 7°, back to 2°, droops past 30° and settles at 22° in a V, 2 units apart, over 520 ms, starting as the
     pill turns dark. It stays broken while the card is skipped.
  5. **Undo is the same pill.** Tap the dark pill: the pill presses the same way, and the card, its button and the
     dumbbell each play their skip backwards at the same speed (the same frames, the same time, each curve reversed).
     A tap part way through turns the motion around where it is.
  6. **The day follows its parts.** Every part skipped: the day is skipped (the strip's ✕, the streak breaks), as a
     skipped day is today. One part skipped and every other part done: the day counts as done (Mario's call), so the
     streak holds. One part skipped and another still to do: the day stays pending, as an untouched day is.
  7. **A day skipped any other way** (the reminder's Skip, a cardio-only day's sheet) draws every card skipped, and its
     pills undo one part at a time.
- **The store:** `ia_parts_<program>`, keyed `w<N>_<day>`, holds the parts skipped (`{"run":1}`, `{"lift":1}`). One
  writer in the legacy script toggles a part and settles the day: all parts skipped writes `skipped`; every part not
  skipped done (the run logged for the sport it is credited to, D213) writes `complete`; otherwise no record. A record
  the parts wrote carries `parts:1` and is rewritten or removed as the parts change; a status the athlete set (Done,
  the deck, the reminder) is never overwritten, except that undoing one part of a plain skipped day turns it into part
  skips first. Saving the run's log settles the day again, so skipping the lift and then logging the run closes the
  day, and clearing that run opens it again (no latch). Deleting the program purges `ia_parts_`; the backup carries it
  with every other `ia_` key.
- **Expected values (the day's status, by hand):**

  | Run | Lift | Status |
  |---|---|---|
  | skipped | still to do | none (pending) |
  | skipped | done in the deck | `complete`, the deck's own |
  | still to do | skipped | none (pending) |
  | logged | skipped | `complete`, `parts:1` |
  | skipped | skipped | `skipped`, `parts:1` |
  | logged, then cleared | skipped | none again |

  One part on a one card day: its pill skips the day (`skipped`, `parts:1`), and tapping it again leaves no record.
- **Does not change:** what any program prescribes (HALF_MANNY digest `147f083be4e04e34`); the streak's rules, the
  reminder, the pop-ups' counts and the Wildcard's rescue (they read the status as before); the deck, which still skips
  one movement at a time; the session sheet and a cardio-only day's Done and Skip; the progress charts (a skipped run
  is an unlogged run, as before); the page Pages serves, whose This Week has no pills (its script gains the writer and
  the settle on a saved log, which find no parts there and do nothing).
- **The strongest counter-argument, for Mario:** a one tap skip on the main screen invites a stray tap. The dark pill
  undoes it in place, and the slow fade makes the change plain before anything is lost.

## D284 as built (v0.261.0, 2026-11-11)

- **Where:** the iOS app's Angular This Week and the shared script. `frontends/app/src/app/screens/week-view/skip-motion.ts`
  (the motion, framework free: every number above, the frames, the reversed curves, and `playCard`, which turns a
  running motion round instead of starting a new one); `week-view-model.ts` (each card's `skip` pill and its button's
  `sunk`, the glow passing skipped cards, a skipped part never done); `week-view.ts` (the pill on the card outside the
  `.tw-lit` wrapper that dims, the two-half dumbbell, the tap: the press, then on a 150 ms timer the write through the
  legacy `skipPart`, the redraw and the card's motion); `week-view.css` (the pill, `.off`, `.sunk`, the slow transition
  while a skip plays, the broken pose). The store and its writer are the legacy script's, so the web page carries them
  unused: `storage.ts` (`getPartSkips`, `savePartSkips`), `day-status.ts` (`dayPartsOf`, `partRunLogged`, `settleParts`,
  `skipPart`, `clearPartSkips`; `persistLogFields` settles after every save; `handleDayStatus` reads the status before
  the save and clears the day's parts), `popups-streaks-reminders.ts` (the reminder clears them), `program-manage.ts`
  (the purge), `base.css` (`--card-off`, `--sink-a`, day and both night blocks).
- **Decisions the build made (siting and form):**
  1. The run card's word follows its sport: `Skip run`, `Skip ride`, `Skip swim`, and `Skip it` for any other.
  2. The deck closing a day (`markDayComplete`) keeps the day's parts, so a run skipped before the lift still shows
     skipped; the session sheet's Done and Skip and the reminder's answer clear them, since each states the whole day.
  3. A day the parts close raises no completion pop up: only Done and the deck raise it, as before.
  4. While a skip plays, every button in the day takes the card's 1,050 ms on that way's curve (`.tw-days.skipping`),
     so the orange passes at the same pace; at any other time the buttons keep their own quick press (D266).
  5. A tap during the press (its first 620 ms) is ignored; after it, a tap turns the card's motion round where it is.
- **Proof:** the 60-second check passed (29.1 s). On v0.260.0: `tests/integration/skip-pill.test.ts` fails all 9 tests
  (no `skipPart`, no `ia_parts_`); `frontends/app/test/unit/skip-pill.test.ts` cannot load (`skip-motion.ts` is not
  there, `git cat-file -e` fails); on v0.260.0's own sources `frontends/app/test/unit/week-view.test.ts` fails exactly its
  two changed tests (the new card fields); `tests/integration/this-week-hero.test.ts` fails there since its wiring reads
  `getPartSkips`. Program output does not move (the snapshot files are untouched). The page's diff is the version, the
  two tokens, the store, its writer and settle, the two status writers that clear parts, and the purge.
- **Tests:** `tests/integration/skip-pill.test.ts` (9: the day's parts read as This Week reads them; the ruling's status
  table; a logged run closing a day whose lift is skipped and clearing it opening the day again; the athlete's status
  never overwritten; an old style skipped day turning into part skips; a one card day; the reminder and the sheet taking
  the day whole, with the sheet's undo tap; the run logged only for its credited sport and never at zero; the purge).
  `frontends/app/test/unit/skip-pill.test.ts` (14: the pills and their words; a skipped run and a skipped lift; a day
  skipped any way; a skipped part beside a done one either way round; the press, the slow fade, the snap, the reversed
  curves and the turn round, by their numbers; the template, the write and the styles read as text). The changed
  expectations in `tests/integration/this-week-hero.test.ts` (a skipped day draws sunk cards under dark pills, D276 item
  7 amended) and `frontends/app/test/unit/week-view.test.ts` (the new fields).
- **Not yet seen:** the motion on the phone. The pane runs no animation while hidden, so the feel is Mario's to judge.


## D276, D278, D279 and D284 in the Expo app: This Week, read only (Post-v0.262.0, the migration's phase 2, session 4)

- **Date:** 2026-11-13. **Ruled by:** the session (siting and form, the session's to decide). No new D-code: the week
  titles, the day strip, the race row, the cards, their Skip pills, the words and the order are D276's, D278's,
  D279's and D284's, and D272's cards (`docs/decisions/gps-recording.md`), unchanged; Mario's brief: "The same words
  and behaviour as today's screen keep their D-codes". **Bump:** none (his brief: "I expect none: today's app does
  not change"): today's app, `index.html` and core are untouched, `ia-version` stays 0.262.0. **Mario's word on the
  cut:** told the measure below and asked go or no, he answered with his phone's engine check and backup import and
  no objection; the session went ahead on its recommendation, his to stop. **Shipped:** Post-v0.262.0, no build
  (`frontends/native`; the beta's next TestFlight build, D288).
- **The finding (measured, `tests/measure/native-this-week_reads.md`):**
  1. Today's Angular screen reaches the legacy page in 38 places, 41 names: 29 it draws from, 12 a tap's action.
     Of the 29, 4 are in core by name and 6 more are the page's one line callers of core's readers. 16 readers are
     still the page's alone, about 300 lines, all pure or reads of the store. The screen's own model
     (`week-view-model.ts`) and its strip placer (`week-strip.ts`) are plain TypeScript with no Angular in them.
  2. **The grid is not stored as drawn.** The screen draws what `refreshProgram` hands back: the program rebuilt, the
     overlays applied, the trained weeks frozen, the moved rest days, the swaps and the edits laid over it. That is
     318 lines across 20 page names (`program-manage.ts`, `overlays.ts`, `swaps-edits.ts`), phase 1's last two slices.
     Over 50 launches of the standard history on the ten seeded programs, the stored grid differs from it on 806 of
     3,745 days, and on 127 of 350 days in the week holding today. On a program nothing has touched since it was
     stored (every backup of the corpus, 0 of 98 days) the two are the same.
- **What changes (the Expo app only, `frontends/native/src/this-week/`):**
  - **The screen's model and its strip placer are today's own files**, copied, and held equal to the byte by a test:
    a change to today's turns it red until the copy is made again. So what the screen shows for a given input is
    today's by construction.
  - **The 16 readers are the page's, line for line** (`week-readers.ts`, the tips in `week-tips.ts`), with the page's
    globals (the active program, its id, the store, the clock) taken as arguments. The page keeps its own until the
    cutover deletes it. A test holds every one equal to the page's over whole histories.
  - **`week-screen.ts` joins them** over core's store: the same inputs as the Angular screen's `render()`, each
    helper called as that screen calls its legacy one. Its grid is the active program as `ia_programs` stores it
    (`liveProgram`), the one seam to change when `refreshProgram` is in core.
  - **`ThisWeek.tsx` draws it** with the Track tokens, day and night by the phone's setting: every size, weight, gap,
    radius and colour read off today's screen's computed styles at 402 wide. The launch's glide (D279) runs on
    today's own placer and numbers. Two tabs, This Week and Bugs, in today's floating tab bar; the app opens on This
    Week when its store holds a program, and on Bugs until a backup is loaded.
  - **Record run** is offered on a run card, as on today's iOS app (D272 item 6), the phone the beta is checked
    beside. The recorder itself is phase 4's.
  - Two packages, the versions Expo SDK 58.0.25 names: `react-native-svg` 15.16.0 (the marks, the glow, the fade)
    and `react-native-safe-area-context` 5.11.1 (the notch and the home indicator).
- **What works, and what is drawn and does nothing yet:** a tap on a week title, a swipe of the titles and a tap on
  a day work: they change what is shown, never what is stored. Drawn as today's and inert until their own screens
  exist: the cards' buttons (the recorder, the deck, the hand log), the Skip pills (shown as stored, dark when
  skipped), Reopen, the rest card's two links, Hurt?, the race date and the start date, Random Workout, Traveling?.
- **Not drawn yet:** Random Workout's counter (it counts against the Wildcard pool, which is the page's still); the
  chips under Traveling? for an overlay in force; the Skip pill's motion (D284's Pop, Dim, Sunken and the dumbbell
  breaking play on a tap, and no tap skips here: a skipped card is drawn in its settled state).
- **What deliberately does not change:** today's app (`frontends/app` untouched), its TestFlight lane, `index.html`,
  core and the engine, every program and golden record, every `ia_` key. The screen writes nothing: no file under
  `src/this-week` calls a store write, and the tests draw every screen from a store that is compared to the phone's
  keys afterwards.
- **Expected values:**
  - `tests/unit/native-this-week.test.ts`, typed by hand: the two copies byte for byte; each reader's rule from the
    ruling it carries (D103a's chips, D229's rest lines, D71's Wildcard and streak, V174's before-start days, V190's
    set counts, the session's minutes worked through); a whole screen from a small hand built store, drawn through a
    store that throws on any write; the pill's markup split for React Native; the package pins.
  - `tests/integration/native-this-week.test.ts`: HALF_MANNY through the standard history, and at each of its five
    launches every one of the 15 titles with the launch's own pick and with each of the seven columns picked, with
    and without the recorder: 675 draws, each whole screen equal to today's (the Angular model fed by the page's own
    functions). The same from the SQLite store. The stores unchanged after. The tips the page's, word for word.
  - `tests/sweeps/native-this-week.test.ts`: the same over the ten seeded programs, 50 launches (CI).
  - Eight breaks made in the readers one at a time (a focus word, a set's minutes, the start's edge, the streak's
    skip, travel, a rest line's dash, the summary's count, the week's cap): each turned a test file red.
  - Each new test file fails on the previous release by construction: `git cat-file -e` finds no
    `frontends/native/src/this-week/week-screen.ts`, `week-readers.ts` or `tests/support/native-this-week.ts` in
    d6223c3. `tests/support/stored-state.ts` gained a callback after each record: wiring only, no assertion changed.
  - Run where the Expo app's packages are not installed (`node tools/tree-at.mjs --working`): 5 files, 90 tests, and
    the tests' type check, green.
- **Seen on the simulator** (iPhone 17 Pro, iOS 26.5, `npm run sim-ios`: the Release build under Hermes, the
  v0.261.0 corpus backup in the app's store from session 2), beside today's Angular build served locally
  (`npm run pwa-local`) at 402 wide with the same backup in its storage: the launch glides to **Week 11** and reads
  THE HALF MANNY, **23 days out**, Race day Sun, Dec 6, **Phase 3 — Peak**, the strip 8 to 14 with Friday the 13th
  picked, **Recovery Run**, 45 min · 13:20/mi, "Just as important as the hard days. Do not run faster than
  12:40/mi.", Record run, then **Recovery Lift**, Dumbbell incline press + 5 more, Start lift, and the tiles 0/5, 0
  and 2: today's words and numbers, element for element, in day and in night. A tap picked Monday (Speed Run,
  Intervals · 25:00 of work, Posterior Chain), Tuesday, and Sunday's rest card with its two links; a swipe of the
  titles settled on Week 9 and its Saturday (Long Run, 10 mi, then Stretch and roll). Afterwards the Bugs tab read
  **Holds 8 keys.**, each key's hash the backup file's: nothing was written.
- **Found on the way:** asked for weight 800, iOS answers Helvetica Neue with Condensed Black, where WebKit draws
  today's 600 and 800 with Bold: every 600 and 800 of today's CSS is 700 here. A child placed absolutely in a padded
  box sat below the padding, so the header's glow sits in a box of its own with the padding inside it. Today's page
  has no rubber band (`overscroll-behavior: none`), so the screen's scroll does not bounce. The tab bar has no blur
  behind it yet (today's has `backdrop-filter`), so a card's words show faintly through it.
- **In TestFlight** (run 43554008703 on `main`, merge 250e861, pull request 39, 2026-11-13): IA Next `0.262.0 (101)`
  carries this screen, uploaded in 581 s and processed in 101 s (`docs/decisions/testflight.md`, D288's second run).
  `native (Expo)` was green on `dev` before the merge (run 43552126510, 34a010e, 799 s).
- **Seen on Mario's phone** (his report of his screenshots, 2026-11-14 09:37, recorded as given): IA Next
  `0.262.0 (101)` from TestFlight beside today's app 0.262.0, THE HALF MANNY, Week 12, Saturday the 14th.
  - **The same in both:** the overline, Week 12, Hurt?, 22 days out, Race day Sun, Dec 6, the Recovery Week pill, the
    strip's dates and marks (Monday's cross, the checks on Tuesday, Thursday and Friday, today's ring) and five of its
    seven words, Today · Saturday, Skip run, Long Run, Record run, Then lift, Skip lift, Full Body Support, Start
    lift, the tab bar.
  - **Three differences, each in the grid**, in the fields the measure named (title, cardio, sections;
    `tests/measure/native-this-week_reads.md`): Tuesday reads LEGS where today's app reads RECOV, and Thursday SPEED
    where today's reads LEGS; the run card reads Cutback · 60 min and "The long run steps back on purpose.", without
    today's · 10:30/mi and "Average no faster than 9:58/mi."; the lift card reads Kettlebell swing + 2 more where
    today's reads Pushups (slow tempo) + 1 more. Which rule of `refreshProgram` made each is not read off a
    screenshot. They are what the screen was said to show until `refreshProgram` is in core and `liveProgram` reads
    it: the stored grid, not the one today's app draws.
  - **Two open in the look, for the session that wires the seam:** the Recovery Week pill's arrow is thinner than
    today's, and the week title sits a few points higher.

## D276, D278, D279 and D284 in the Expo app: the grid is the launch's (Post-v0.262.2, the migration's phase 2, the last build session)

- **Date:** 2026-11-14. **Ruled by:** Mario's brief for the session ("the Expo screen's seam reads the lifted launch":
  `liveProgram` calls `refreshStoredProgram` with the SQLite store, `Date.now()` and a report; the Expo app's copies of
  the date readers give way to core's; then the two look items). No new D-code: the words and the behaviour are
  today's, and after this the grid is too. **Bump:** none, the page and core do not move (a Post-v0.262.2 pass,
  standing ruling 1). **Shipped:** Post-v0.262.2, no build of today's app; the beta's next build carries it once Mario
  merges it.
- **The finding (measured before any edit, `tests/measure/native-this-week_launch.ts`, its report beside it):** run
  as the seam would call it, over the Expo app's SQLite store and at the page's own instant, core's launch hands back
  the program today's page holds, whole, every field:
  - the ten seeded programs through the standard history, every launch: 104 of 104, 0 of 7,854 days differ;
  - the 50 records the earlier report counted: 50 of 50 against a second phone launched on the same keys, and 0 of
    3,745 days against the grid the page holds in session, 0 of 350 in the week holding today. The control, the same
    comparison with the stored grid in the seam's place: 806 of 3,745 and 127 of 350, the earlier report's numbers;
  - the 25 cases of `tests/integration/stored-state.test.ts`: 149 of 149 launches, 0 of 13,880 days;
  - the 17 corpus backups: 17 of 17; and Mario's own backup of 2026-11-14, read from his Desktop and never copied
    into the repo: 1 of 1, 0 of 98 days.
  - **What it writes:** `ia_edits_` on 15 launches and `ia_programs` on 4, each time leaving the key as the page's own
    launch leaves it (19 of 19). On Mario's backup: nothing today, and nothing with the same copy opened 1, 2, 7, 14,
    21 or 28 days on. Through a store that drops every write the grid is the writing store's on all 329 launches.
  - **Cost under Hermes** (the simulator, the Release build, Mario's program, a probe never committed): 54.3 to 57.6
    ms a launch over seven runs, of which one `buildProgram` is 52.6 to 55.1 ms; reading the three stored programs,
    1.7 to 3.1 ms. He has no overlay, so no variant was built; each distinct overlay kind in range adds about 53 ms.
  - **The failure report:** the Expo app made none (nothing called the launch). Today's page toasts "A plan change
    failed to apply. Flag it in Bugs." for an overlay that fails and logs the freeze and the rebuild to the console.
  - **Two things the measure met and this does not change:** a stored config whose sports are not a list stops the
    page's launch at its program list, where the seam's launch hands back the stored program (the finding not yet
    ruled); and in one case ("a day's swaps and edits made and undone before the next launch") the page's grid in
    session differs on 1 of 98 days from its own next launch, which the seam equals.
- **What changes (the Expo app only):**
  1. **The seam.** `liveProgram(store, now, failed)` (`frontends/native/src/this-week/week-screen.ts`) hands the
     active program as stored to core's `refreshStoredProgram` and returns what it hands back. `storedProgram(store)`
     is the old reader (no launch), which the shell asks which tab to open on. `launch(store, now)` is the screen's
     one call: the program, and the failures counted and logged in the page's own console words. The screen makes one
     launch when it mounts and one on each return to its tab (`useMemo` on the store and the visit count), at
     `Date.now()`.
  2. **The launch is handed a store that drops writes** (`frontends/native/src/store/read-only-store.ts`). The
     session's recommendation, put to Mario with the alternative (let the beta write its own copy) on 2026-11-14; he
     sent his phone report and chose neither, so the one that keeps D287 as ruled ("Writes nothing back.") was built.
     His to overturn: it is one line of `liveProgram`. Why: the beta's copy is a backup loaded read only, the Bugs
     row shows each key's hash against the file, and the grid is the same either way. Against: at cutover the app
     must write, so the tests also hold core's launch through a writing store, each key left as the page leaves it.
  3. **The failure words.** While the launch in hand reported an overlay that failed, This Week draws today's words,
     "A plan change failed to apply. Flag it in Bugs.", as a standing line under the race row (the app has no toast
     yet; the form is the session's, the words are today's). The freeze and the rebuild are logged, as on the page.
  4. **The date readers.** `week-readers.ts` no longer declares `weekOfDate`, `overlayWeekRange`, `progDayDate` or
     `dayOverlayInfo`: it imports core's (`state-overlays.ts`), the ones the launch and the page call.
  5. **The two look items** (Mario's phone, 2026-11-14 09:37). The Recovery Week pill's arrow: Helvetica Neue holds
     none, the web draws it from the system font at the pill's weight and React Native picked a thin one, so the
     arrow is drawn in the system font at 700 (`pillArrow`). The week title: the web centres the font's 65.2 line in
     the 56 of `line-height: 1` (baseline 48.7 down) and iOS stands the letters on the line's foot (44.1 down), so the
     title sat 4.6 high; it is moved down 4.6 and the header's height is as it was.
- **What deliberately does not change:** today's app, its page, core, what a program prescribes, every golden record
  of stored state, the backup import and its row, the store's keys (the beta still writes none of them). Logging, the
  overlay sheet and every tap that writes stay out, as before.
- **Expected values** (typed by hand): a stored grid whose every day is marked STALE comes back from the launch with
  a trained Monday still STALE and the six days after it rebuilt, on the Tuesday of week 1; on the Wednesday of week
  3 with nothing trained, weeks 1 and 2 STALE and week 3 on rebuilt; an older program whose seed is beside its
  config launches through a store that throws on any write, with nothing thrown and nothing changed, where core's own
  launch on the same keys stores seed 4242; an overlay whose rest days are not a list counts one overlay failure and
  logs `overlay apply failed`, `bad`; a config whose sports are not a list counts one rebuild failure and comes back
  as stored; `↓ Recovery Week` splits into the arrow with its space and `Recovery Week`.
- **Proof:**
  - `tests/support/native-launch.ts` (new): imported first, it makes every launch of every test phone a launch of
    the seam too, over the keys as they stood before the page launched, in SQLite: the same program as the page's,
    whole; nothing written; core's launch through a writing store equal too, each key it changed left as the page
    left it; an overlay failure reported as often as the page's toast.
  - `tests/integration/native-this-week.test.ts` imports it and then `stored-state.test.ts`, so that file's 25 tests
    and every one of their launches run under the check (at least 149 with a program, 43 with none, 8 that wrote, one
    failed overlay). HALF_MANNY's five launches: the Expo app's own grid equal to the page's, the stored grid stale
    on four of the five, 675 draws on the Expo app's own grid, the same from SQLite, and from the store alone on the
    stale last launch; the stores unchanged after. 30 tests.
  - `tests/sweeps/native-this-week.test.ts`: the same over the ten programs' 50 launches, with the stored-state
    sweeps (the ten programs, three time zones, the lattice sample) under the launch check. Run locally: 5 tests, 65 s.
  - `tests/unit/native-this-week.test.ts`: the launch's four tests above, the pill's arrow, the folder holding no
    copy of the four readers, the seam handed the read only store. 46 tests.
  - **Red on the commit before** (`tools/tree-at.mjs HEAD`, the changed test files over 1a1c619's tree): the unit
    file 8 red of 46 (five by assertion; `pillArrow`, `launch` and `storedProgram` are new functions, red by
    construction), the 38 others green, among them the readers' tables, which hold behaviour that must not change;
    the integration file 29 red of 30, each stored-state test at its first launch ("the program the seam hands back
    is not the one the page holds"), the tips test green; the sweep file 5 red of 5, at its first launch; `tests/unit/native-shell.test.ts`'s date test
    red (its one other red there is the copy's own: `tools/tree-at.mjs` copies no `.github`, and that test reads
    the workflow).
  - **The readers' replacement fires** (`tests/measure/native-this-week_readers-break.mjs`, its report beside it):
    each of core's four readers broken in a copy of the tree turns the unit file red, 3, 3, 4 and 1 tests, each
    break through one of the screen's own readers at least (`liveInjuryOverlay`, `dayBeforeStart`, `scheduledDays`,
    `dayIsTravel`).
  - Every golden record identical: `tests/snapshots/` has no diff, and the stored-state integration file and its
    sweeps pass under the check. Core and the page are not touched, so no other sweep can move.
  - Where the Expo app's packages are not installed (`node tools/tree-at.mjs --working`): the unit and integration
    files, 76 tests, and the tests' type check, green. The Expo app's own type check green. The 60-second check
    green (42.8 s).
  - `tests/unit/native-shell.test.ts`: its ban on `Date.now()` anywhere in the Expo app was the engine check's rule
    for a timed slice; it now holds `EngineCheck.tsx` to it and names the app's one read of the date, the launch's.
- **Seen on the simulator** (iPhone 17 Pro, iOS 26.5, `npm run sim-ios` earlier in the session and `npm run
  sim-ios:fast` on the final code: the Release build under Hermes), with a copy of Mario's backup of 2026-11-14
  written into the app's database file: Week 12, 22 days out, the pill's arrow bold, Tuesday RECOV and Thursday LEGS,
  Long Run, **Cutback · 60 min · 10:30/mi**, "The long run steps back on purpose. Average no faster than 9:58/mi.",
  Full Body Support, **Pushups (slow tempo) + 1 more**: his phone's screenshot of today's app at 19:17, element for
  element, the three differences of build 101 gone. The title's middle sits 114.7 points down against today's 115.
  Before the seam the same store drew Tuesday LEGS, Thursday SPEED, Cutback · 60 min and Kettlebell swing + 2 more.
  After the launch and two taps the database held the file's 36 keys, each equal to the file's.
- **Not seen yet:** Mario's phone. The side by side on the next IA Next build closes phase 2's gate. Its steps, as
  given to him:
  1. After the merge, TestFlight offers a new IA Next (0.262.2, a build number above 104). Install it. Today's app is
     not touched.
  2. In today's app, Bugs: save a backup.
  3. In IA Next, Bugs: Load a backup, pick that file. It should read "Loaded 36 of 36 keys. Every hash matches the
     file." (the count is whatever today's app holds).
  4. Open This Week in both, on the same week.
  5. Compare, top to bottom: the week title and where it sits beside Hurt?; the race row and the pill with its arrow;
     the strip's seven words and marks; then tap each of the seven days in both and read each card's title, its line
     under the title, its blurb and the lift's summary. Swipe to one other week and do two days there.
  6. Back in IA Next, Bugs: it still reads "Holds 36 keys." Nothing was written.
  7. Send "same", or a screenshot of each app for anything that differs.
- **On Mario's phone, IA Next build 105 beside today's app** (his two screenshots and "looks the same to me!",
  2026-11-14 20:50; run 43662580379 on `main`, `docs/decisions/testflight.md`): THE HALF MANNY, Week 12, 22 days out,
  Race day Sun, Dec 6, Recovery Week with its arrow; the strip 8, a cross, a check, 11 and three checks over REST,
  SPEED, RECOV, REST, LEGS, RECOV, LONG, Saturday ringed; Today · Saturday, Skipped, Long Run, Cutback · 60 min ·
  10:30/mi, "The long run steps back on purpose. Average no faster than 9:58/mi.", Record run sunk; Then lift, Full
  Body Support, Pushups (slow tempo) + 1 more, closed out with Reopen; This week. Every word and number is today's.
  Each element sits 2 to 8 pixels of 2000 higher than today's (the title 969 against 977), the native text's own
  metrics. The tab bar holds two tabs against today's four, and today's rest clock pill at the right edge is not the
  beta's yet: both as built.
  - **One mark differed: the dumbbell beside Then lift was broken in IA Next and whole in today's app.** Both apps
    break it by one rule, a skipped lift (D284). Proved on his data, the copy of his backup in the simulator's store:
    `ia_parts` holds `w12_fri: { lift: 1 }` and `w12_sat: { run: 1 }`, so Friday's lift is skipped and Saturday's is
    not. Step 5 has him tap each day; after Friday, Saturday's dumbbell stayed broken. On the simulator (iPhone 17
    Pro, iOS 26.5, `npm run sim-ios`, the Release build under Hermes): the launch draws Saturday's dumbbell whole;
    a tap on Friday breaks it, as it should; a tap back on Saturday leaves it broken, his screenshot exactly.
  - **Root cause:** `marks.tsx` handed each half `transform={broken ? '…' : undefined}`. The lift card is one view
    kept across the days (its key is its kind), and react-native-svg 15.16.0 leaves a group as it last stood when its
    transform is taken away. The model was right throughout: `skip.on` is false for Saturday's lift, and the card was
    neither dimmed nor marked Skipped. The dumbbell is the only mark in the app that is handed a transform.
  - **Fix (Post-v0.262.2, no build of today's app, no new D-code: D284's mark drawn as D284 rules it):** a whole half
    is handed `translate(0 0) rotate(0 12 12)`, never none. Seen on the simulator with `npm run sim-ios:fast`: the
    same three taps, Saturday's dumbbell whole after Friday's broken one. The store held its 36 keys afterwards,
    `ia_parts` as the file's. **Test:** `tests/unit/native-this-week.test.ts`, "a mark that turns is handed a
    transform in each case, never none": red on the commit before (1 failed of 47, naming the expression), green
    here. It reads the source, since no test here draws a native view; the simulator is what saw the mark.
  - **Seen on his phone, IA Next build 107** (run 43673451809 on `main`, merge 249af41; his report, 2026-11-14,
    asked for the dumbbell with Friday tapped and then Saturday in week 12: "Both same", the other half being the
    deck). The dumbbell beside Then lift is whole after a skipped lift's day, as in today's app. No screenshot came
    with it, so the record is his words.

## D276, D278, D279 and D284 in the Expo app: the launch writes what today's writes (Post-v0.262.3, D289)

- **Date:** 2026-11-14. **Ruled by:** D289 (`docs/decisions/data-backup.md`); no ruling of This Week's changes.
  **Bump:** none. **Shipped:** Post-v0.262.3, with the swipe deck's logging.
- **What changes:** `liveProgram` is handed the store itself, and before core's launch it makes the page's own two
  launch writes: the pick (`pickActive`: the pointer's program unless archived or gone, else the first not archived,
  written to `ia_active`; a pointer that leads nowhere removed) and the fold of the lift log's old keys
  (`foldLiftLog`). `storedProgram` reads the same pick and writes nothing. `store/read-only-store.ts` is gone.
- **What deliberately does not change:** what the screen draws. Drawing writes nothing, and the folder's only
  writes are those three (`tests/unit/native-this-week.test.ts`). This Week draws again from the store when the
  deck closes, so a day marked done shows done.
- **Not here:** the day-after reminder, which today's app shows 600 ms after a launch and which stores
  `ia_remind_last_` and `ia_reminded_` (54 of 118 launches measured). It waits with the pop-ups.
- **Proof:** `tests/support/native-launch.ts`: at every launch a test phone makes, the beta's store after its own
  launch equals the page's, every key. Red on the commit before.

## D294 P-HANDLOGDOOR: in the Expo app, Record run opens the run's hand log until the recorder is built (Mario, 2026-11-17)

- **Date:** 2026-11-17. **D-code:** D294 (`node tools/claims.mjs` at the time of writing: D292 held on
  `chat/coros-import`, D293 on `chat/gps-smoothing`, neither landed). **Ruled by:** Mario, on the measure's
  proposal for the migration's phase 3, row 3 ("Concur, build it", to the cut that named it). **Amends, in the Expo
  app only and until the recorder is built there:** D272 item 6 and D278 item 2 (Record run opens the recorder).
  Today's app is not changed. **Bump:** none, the page and core do not move (a Post-v0.262.4 pass).
- **The finding (measured, `tests/measure/native-cardio-sheet_today.md`):** on the iOS app a run card's button is
  Record run, which opens the GPS recorder, and the run's hand log is reached from the recorder (Ran without the
  phone?, D272's open item). That is the button of 316 of the 382 days with a run, ride or swim in the ten seeded
  programs, and of all 56 of The Half Manny's. The recorder is the migration's phase 4. Without it, a run that is not
  done has no door to its hand log in the Expo app: only a ride's or a swim's Log button and a done run's Reopen
  reach the cardio sheet.
- **What changes, in the Expo app:** Record run keeps its words and its mark, and opens the run's own sheet, the one
  Ran without the phone? opens from the recorder today (the when line, the run's name, its workout and its hand log;
  D278 item 3). `frontends/native/src/this-week/ThisWeek.tsx`, the card's `tap`.
- **What deliberately does not:** the button's words (Record run, Record the race), which rides and swims read
  (Log the ride, Log the swim), a done run's Reopen, today's app, the page, core, what a program prescribes.
- **The recommendation Mario took, and its counter-argument:** recommended, because otherwise a run cannot be logged
  in the beta until phase 4. Against it: the button says Record run and opens a log, which differs from today's app
  until the recorder lands.
- **Retires:** when the recorder is built in the Expo app (phase 4), Record run opens it, and the hand log is reached
  from it as today. This entry gets that release's line then.
- **Expected values:** a run card with a button whose act is `record` routes to the cardio sheet under
  `{ over: <the day's when line>, title: <the card's title> }`, the same sheet `cardRoute` gives a `log` button
  (`tests/unit/native-cardio-sheet.test.ts`, This Week routes a card's button).
- **Release:** Post-v0.262.4, no build of today's app. In the Expo app with the cardio sheet
  (`docs/decisions/session-sheet.md`, the cardio sheet's entry); on the phone with the next IA Next build once merged.

## This Week in the Expo app: Hurt?, Traveling?, the chips, the race date and Program Start take their taps (Post-v0.263.0, the migration's phase 3, row 5, the third of three sessions)

- **Date:** 2026-11-20. **Ruled by:** no new ruling. The screen is D276's as carried above; what its controls do is
  today's, each under its own ruling: the race date lays the plan back from the race and keeps the weeks behind
  (V188 D14a); Program Start goes through the one resolver the wizard and the start box share (V174 D21: a short
  first week from any day, D24; a short week with no training day left moves to the next Monday, D25; unless it
  holds the test of a dated test goal, D184 c), and a dated test goal pins its test week again from the new
  start (V207 D106a); the beta's own store (D289). Mario took the cut with Hurt? and Traveling?
  (`docs/decisions/injury-overlays.md`, the Expo entry: "Concur, build it", 2026-11-20). **Bump:** none.
  **Shipped:** Post-v0.263.0, no build of today's app; the beta's next build carries it.
- **Finding (the measure, `tests/measure/native-injury-travel_today.md`).** The row under the week titles shows the
  race date on a program laid back from a race (4 of the ten seeded programs) and Program Start on every other (a
  dated test goal among them). The race date accepts any day and always rebuilds. A start date is stored with no
  rebuild, except on a dated test goal. Both write `ia_programs` alone, and a cleared box does nothing. After
  either, the page's current week is the week holding today, set from outside the screen, so today's screen goes
  back to the title holding today and places its strip anew, unless that is the week the screen itself last wrote
  (a title picked, a day opened).
- **What is built:** `frontends/native/src/week-dates/week-dates.ts`, the page's `setProgRace`, `setProgStart`,
  `_rsRace` and `resolveStartDate` line for line, in a folder of its own because This Week's folder writes nothing,
  with `titleAfterDate`, the rule above. The resolver is the wizard's too; the wizard reads it from here once it is
  built in this app (row 6). `ThisWeek.tsx` hands every tap up as an ask (Hurt?, Traveling?, a chip's I'm back and
  ✕, the check in's answer, the row's date) and keeps the program in hand and the week it last wrote where the app
  reads them, so a second date picked in an open calendar writes on the program the first one handed back. The app
  (`App.tsx`) answers each ask, in today's order: the program in hand, This Week drawn, the toast or the pop-up.
  Random Workout still takes no press (row 7).
- **Carried as today's, not ruled and not fixed:** the race date accepts any day, a past one included, and a race
  two days out moves the start into the past; the toast `Race day <day> — plan starts <day> ✓` keeps today's dash.
- **Proof.** After every date the toast, the program in hand whole, This Week and every `ia_` key equal today's
  page, and the week the screen holds as its own is the page's current week: on the ten seeded programs at three
  stretches of the standard history and on a dated test goal made for the purpose
  (`tests/sweeps/native-change-sheet.test.ts`: the date it holds, a week on, a week back, three days on, a blank
  box, and for a start date each day of the week holding today, so the short week, the moved start and the week
  that holds the test are each said), and on a stored program with no start date, whose row reads Set date. The
  resolver, the test date it is given, the refusals and the title rule by hand tables
  (`tests/unit/native-change-sheet.test.ts`). The breaks are `tests/measure/native-change-sheet_breaks.md`.

## On Mario's phone, IA Next build 126 (2026-11-20): the race date

- Put to him: the race date moved in the calendar and put back. **His report:** "All good" (no screenshot).
  Nothing differed and no motion was named, so nothing was fixed from it. Program Start was not put to him: his
  active program's row is the race date.

## D302 P-LIFTDONE: the deck's finish closes the lift, not an open run (Mario, 2026-11-29)

- **Recorded first:** pull request 83 on `main` (run 46316970271, merge cc75dab) carried docs commits alone; both
  TestFlight lanes held, IA Next stays at 133.
- **Raised by Mario** on IA Next 109 and 111 ("i logged the weightlift and it logged the run too for some reason").
- **Finding** (`tests/measure/day-edits_this-week-calls.md`, section 1): the deck's finish writes the day `complete`
  (`deck.ts` and the beta's `deck-writes.ts`, markDay), and This Week's model (both apps, line for line) reads the run
  done when it is logged **or the day is closed**. So the run card reads "Closed out" with no run logged. 368 of the
  541 training days of the ten seeded programs carry a run and a lift (68.0%). The store holds a day's status and a
  part's skip (`ia_parts_`), never a part's done.
- **Ruled by Mario, "yes, both apps"**, on the recommendation:
  1. On a day with a run and a lift, Mark the day done on the deck, while the run is neither logged nor skipped,
     marks **the lift done** and does not close the day. The lift card reads done with its Reopen, as today.
  2. The run card stays open: its Log button and its Skip pill, its glow (the first card neither done nor skipped).
  3. The day closes, `complete`, once the run is logged or skipped (D284's rule, Mario's "one part skipped and the rest
     done counts as done"). The streak, the done tile, the strip's check and the completion pop-up read it then, not
     before. A run put back after a skip opens the day again; the lift stays done.
  4. The lift's done mark is stored apart from the skip marks, so no reader takes it for a skip (a key or a field
     no older reader reads as `ia_parts_` reads its values), and a day's record the parts write carries `parts:1` as
     today, so it is rewritten or removed as the parts change.
  5. The deck's finish on a day whose run is already logged or skipped, on a lift only day and on a day with no run
     closes the day as today. The session sheet's Done and Skip take the day whole, as today (`clearDayParts`).
- **What does not change:** what a program prescribes, the lift log, the run's hand log, the recorder, Reopen's
  doors (call 2), D276 item 7's words.
- **Both apps:** the rule is core's (`state-day-status.ts`), and the two This Week models and decks are held equal.
  Today's app stores a new mark, so its build is a MINOR (Mario picks the bump at build time).
- **Expected:** on HALF_MANNY week 1 Monday (a run and a lift), one lift logged and the deck's finish tapped: the
  day has no `complete` record, the lift card reads done, the run card reads Log the run with Skip run; the run
  logged, the day reads `complete`; instead the run skipped, the day reads `complete`.
- **Released:** 1.6.0 (MINOR, Mario 2026-12-20), built on Opus in chat/wildcard-this-week.

## D302 Amendment 1: the lift's done mark, how it is stored and how it comes off (Mario, 2026-12-20)

- **Found at the build** (re-measured in `tests/measure/day-edits_native-recheck.md`: 374 of 551 training days carry a
  run and a lift, 67.9%): D302 adds a mark nothing took back. The session sheet's undo takes the day's record away but
  would leave the mark, so a day undone after its run closed it would read open with both cards done; a day skipped
  whole and put back would bring the lift back done; a lift marked by mistake had no way back but the whole day.
- **Ruled by Mario, "yes build it"**, on the recommendation walked through step by step:
  1. **The mark's key:** `ia_partdone_<program>`, `Record<'w<N>_<day>', { lift: 1 }>`, keyed like `ia_comp_` and
     `ia_parts_`. A new key: nothing already stored changes. The backup takes it whole (it takes every `ia_` key); a
     program's purge removes it (`PURGE_FAMILIES`).
  2. **Reopen on a done lift, on a day not closed,** takes the mark off in one tap: the lift card reads Start again,
     the sets logged stay, and the deck's finish puts the mark back. On a closed day Reopen opens the session sheet,
     as D278 item 4 rules.
  3. **A status set by hand takes the mark with the day:** the session sheet's Done, Skip and undo and the reminder's
     answer clear it as they clear the part skips (`clearDayParts`). An undo leaves the day wholly open.
  4. **A lift skipped takes its mark off, and a lift marked takes its skip off:** a part is skipped or done, never both.
- **What does not change:** D302's items 1 to 5, the run's card, what a program prescribes, D278 item 4 on a closed day.
- **Release:** 1.6.0 (MINOR, Mario 2026-12-20).

## D278 item 4 stands: Reopen on a done lift opens the session sheet (Mario, 2026-11-29)

- **Raised by Mario** on IA Next 109: Reopen on a done lift opens "the old display", the session sheet.
- **Read again** (`tests/measure/day-edits_this-week-calls.md`, section 2): the sheet is the one door, in both apps,
  to undo a closed day (D179), add a move and remove an added one; the deck on a done day reads "Day done" and closes.
  The beta's Reopen was built as today's and seen on IA Next 117 ("all same as todays").
- **Ruled by Mario, "yes, keep it":** no change in either app. No new D-code: D278 item 4 is kept as written.
- **Release:** nothing to build.

## D306 P-CALENDARDAYS: every week count goes by calendar date (Mario, 2026-11-29)

- **Finding** (found by the golden records, 2026-11-11, `MIGRATION.md` section 7 and decision 12; measured in
  `tests/measure/day-edits_this-week-calls.md` section 6): seven readers count the days from a program's first Monday
  as milliseconds over 86,400,000 with `Math.floor`. After a spring clock change a local midnight is an hour short of a
  whole day, so every Monday from then until the autumn change reads as the week before; Tuesday to Sunday read right,
  and a start in summer time is not touched. The readers: core's `state-refresh.ts:173` (the launch's current week: the
  freeze cut and which weeks pierce), `state-progress.ts:134` (`programWeekAt`), `state-overlays.ts:55`
  (`weekOfDate`, an injury's or a trip's weeks); today's page `week-view-sections.ts:53` (`calcCurrentWeek`) and
  `programs.ts:211` (a listed program's week); the beta's `week-readers.ts:75`. The two This Week models already round
  (`week-view-model.ts:227`), so on that Monday the strip and the current week disagree. A 14 week program started on
  each Monday of 2026 and 2027: in New York 25 of 104 programs read a Monday a week low (178 of 1,456 program Mondays,
  up to 13 in one program); Los Angeles the same, London, Sydney and Auckland 26 of 104, Phoenix 0. Mario's active
  program has no Monday after a spring change inside it.
- **Put to Mario** with the arithmetic ("doesnt it just go off the time the phone is on?": it does; the gap between
  two midnights is an hour short of whole days, and the floor drops a day). **Ruled by Mario, "Yep go"**, on the
  recommendation:
  1. Every reader that turns two local dates into a count of days counts calendar days (the two dates' year, month
     and day, or the gap rounded, as the This Week models and `random-wildcard.ts` already do), never a floor of
     milliseconds.
  2. The seven readers above, in core and in both apps; any other reader of the same kind found at build time goes the
     same way and is named in the build's report.
  3. The golden record that holds the misread week (`tests/integration/stored-state.test.ts`, New York, Monday
     2027-03-15: week two for three) is regenerated under this ruling, and every other record stays the same to the
     byte. The Auckland Monday 2026-10-05 reads week six.
- **What does not change:** what a program prescribes, the autumn direction, the week a program starts in, the
  freeze's per day rule, every reader that already rounds.
- **Both apps:** core and both apps' current week. This decides `MIGRATION.md` section 6 decision 12.
- **Expected:** New York, a program whose first Monday is 2027-01-04: on Monday 2027-03-15 the current week is 11, on
  Tuesday 2027-03-16 it is 11, on Sunday 2027-03-14 it is 10. The measure's six zones read 0 Mondays low.
- **Release:** v1.1.1 (2026-12-13), built on Opus with the Skip pill (Mario, "Yes!"); see "D284 in the Expo app taps,
  and D306 as built" at the end of this file.

## D317 P-TIPCOPY: the rest day tips speak without a dash (both apps)

- **Date:** 2026-11-30. **Ruled by:** Mario ("Yes, all 23, both apps"), on the measure below and the recommendation
  put to him. Copy, not doctrine: the copy rule (no mid-sentence dash in anything the athlete reads; short declarative
  sentences). Each tip keeps its facts and numbers, paraphrased from the NSW guide as before.
- **Finding** (`tests/measure/copy_dashes-and-title-case.md` section 2; handoff section 12, Post-v0.255.2): the rest
  day card of This Week draws one tip a day from two pools of 20; 10 of `STRETCH_TIPS` and 13 of `NUTRITION_TIPS` join
  two clauses with an em-dash. The page (`js/week-view-sections.ts`) and the beta (`this-week/week-tips.ts`) hold the
  same 40; today's Angular This Week calls the page's `restDayTip`, so it has no copy of its own.
- **Changes, in the page and the beta (today's Angular screen follows the page), word for word:** each of the 23 is
  split at its dash into short sentences.

  | Pool | After |
  |---|---|
  | Stretch | Strength and flexibility are interdependent. Every muscle you train hard should get stretched, and the reverse holds too. |
  | Stretch | The most effective stretches are slow and held 15–30 seconds. That is long enough for the muscle to stop resisting and actually lengthen. |
  | Stretch | Static stretching is your cool-down tool. Slow, held positions ease post-exercise spasm, fatigue, and soreness. |
  | Stretch | Save dynamic stretching for before training. Controlled leg and arm swings prime the muscles for what's coming. |
  | Stretch | Cold muscles don't stretch. Warm up with a few minutes of easy movement first, then stretch. Otherwise you're inviting a tear. |
  | Stretch | Take a stretch to mild tightness and hold. Never take it to pain. Balanced with strength work, the injury risk is negligible. |
  | Stretch | Tight calves and Achilles change your stride and load your knees. Give them dedicated time on a rest day. |
  | Stretch | Keep PNF to three to five sessions a week at most. Like lifting, it needs recovery. |
  | Stretch | Flexibility is range of motion you can control. It widens the zone where you can actually put out power. |
  | Stretch | Signals from a held stretch slow down as the muscle adapts. That's why patience, not force, earns new range. |
  | Nutrition | Carbohydrate refills the muscle glycogen you burned. Make it the backbone of recovery-day meals. |
  | Nutrition | Protein need tops out around 0.6–0.8 g per pound of bodyweight a day. More won't build extra muscle. It just taxes your kidneys. |
  | Nutrition | For a 175-lb operator that's roughly 105–140 g of protein a day. A 6-oz can of tuna already brings 48. |
  | Nutrition | Thirst is a poor hydration gauge. By the time you feel it you're already behind. Drink at regular intervals. |
  | Nutrition | On any effort past 90 minutes, take in about 8 oz of fluid every 30 minutes. Heat makes it matter more. |
  | Nutrition | Under load, aim for one to two cups of fluid every 30 minutes. Performance collapses fast once you're dry. |
  | Nutrition | Training in heat, you can lose 8–10 liters of sweat in a day. Replace it steadily, but no more than about 5 cups an hour. |
  | Nutrition | Frequent water breaks beat occasional big gulps. Steady intake is what keeps heat stroke off the table. |
  | Nutrition | Aerobic fitness speeds heat acclimation. It's a head start, not a substitute for training in the heat. |
  | Nutrition | In the cold, shivering burns glycogen fast. Carbs are your refuel. Hydrate even when you're not thirsty. |
  | Nutrition | Dry, cold, and high-altitude air pull water out through your breath. Hydrate on a schedule. Thirst won't warn you. |
  | Nutrition | As you acclimate to heat, sweat turns more dilute to spare electrolytes. You still need to replace salt and fluid. |
  | Nutrition | Don't out-eat your kidneys. Protein beyond ~0.8 g/lb isn't stored as muscle. It's filtered out as waste. |

  Each After replaces the one tip of the same pool whose words before the dash it begins with; the order of the
  pools does not change, so the tip a day draws does not change.
- **Does not change:** the 17 tips with no dash; which tip a day draws (`restDayTip`, the day's index into a pool of
  20); the card's label and its source line `— NSW Physical Fitness Guide` (an attribution, not a dash inside a
  sentence); anything stored. No program output moves. The hyphenated words (recovery-day, 175-lb, 6-oz, cool-down,
  post-exercise, high-altitude, out-eat) stay as they are unless the hyphen call, the last of the copy pass, rules
  otherwise.
- **Expected values:** the 23 After texts, word for word, in both pools of the page and of the beta, each at the
  index its Before held; 40 tips in each app; no em-dash in any tip.
- **Released:** not yet (queued for a Fable build).

## D284 in the Expo app taps, and D306 as built (v1.1.1, 2026-12-13)

- **Found** by the Maestro flows chat (`chat/maestro-flows`, cf9acf3): This Week drew each card's Skip pill as stored
  and gave it no tap, though the cutover's gap list called it done; nothing in the Expo app called core's
  `skipDayPart`. Its "life happens" flow skipped a deck card instead. Parity with today's page under D284, so no new
  ruling. Mario, 2026-12-13: "Yes!" to the pill with D307 and D306 in one PATCH, D308 and D303 held; PATCH 1.1.1.
- **Measured first** (`tests/measure/skip-pill_tap-writes.md`, today's page on HALF_MANNY week 11): a tap writes the
  day's snapshot on its first touch (`ia_hist_`), the part (`ia_parts_`), and `{status:'skipped', parts:1}` in
  `ia_comp_` once every part is skipped; the same tap undoes it; a rest day writes nothing.
- **Where:** `frontends/native/src/this-week/week-screen.ts` `skipPart` (the page's skipPart: the snapshot, whose fault
  never stops the tap, then core's `skipDayPart`); `ThisWeek.tsx` (the pill presses: This Week's `skipTap` writes and
  draws again, handed to the cards through the card context beside the run's marks; each card plays D284's motion);
  `skip-motion.ts` (D284's numbers, as today's app carries them: the press at 70% over 150 ms and out through 112% over
  320 ms, the write on the 150 ms timer, the card's work to 50% and its ground to the off colour over 1,050 ms, the
  dumbbell's break over 520 ms through its five steps, a tap in the first 620 ms ignored, a later one turning the motion
  round where it stands, reduce motion writing with no motion); `marks.tsx` (the dumbbell drawn part way). The button
  sinks as the card redraws, not over the fade: the beta's motion is not held to today's frame for frame (MIGRATION.md
  section 6, decision 14). Nothing stored changes shape.
- **D306 where:** core's `state-refresh.ts` (the launch's current week), `state-progress.ts` (`programWeekAt`),
  `state-overlays.ts` (`weekOfDate`); today's page `week-view-sections.ts` (`calcCurrentWeek`) and `programs.ts`
  (`_goalCurWeek`); the beta's `week-readers.ts` (`currentWeek`): each count of days is the gap rounded. No other reader
  of the kind was found: the rest already round, and the floors left (a tip's day, a draft's age) count from an instant,
  not between two local dates. Measured first (`tests/measure/skip-pill-fixes_bugs.md`, part c): 90 programs started on
  each day from 2026-12-14 to 2027-03-13, 18 weeks each, read a wrong week on 984 of 10,983 days, every one a Monday.
- **Tests:** `tests/unit/native-skip-pill.test.ts` (the writes key for key, a one part day, a rest day, an old style
  skip, a failed snapshot, This Week drawn after; the pill's wiring and motion read as text; the numbers held to
  today's module); `tests/unit/calendar-days.test.ts` (the beta's and core's readers and the launch on Monday
  2027-03-15) and `tests/unit/calendar-days-page.test.ts` (the page's two); the golden record "the week the clocks go
  forward" regenerated under D306 (`mondayReads` 2 to 3, every stored key the same); the changed wiring of
  `tests/unit/native-this-week.test.ts` (the folder, its writes, the dumbbell's transforms); the Maestro flow
  `life-happens` taps the pill on Thursday's lift and brings it back.
- **Released:** v1.1.1, merged to `main` 4d126dd and tagged; The Asylum 1.1.1 (145) processed in TestFlight.

## D284 in the Expo app: the motion as today plays it (v1.1.2, 2026-12-14)

- **Found** by Mario on The Asylum 1.1.1 (145): "The animation is deff off from what the old one was, less polished
  deff not exactly the same but it works". Mario, 2026-12-14: "Let's fix it here", to matching it frame for frame as
  the next PATCH, 1.1.2. Parity with today's app under D284, so no new ruling; it amends the 1.1.1 entry's "not held to
  today's frame for frame".
- **Measured first** (`tests/measure/skip-pill_motion.py`, simulator recordings of both apps doing the same skips, cut to
  60 frames a second): today's app changes the cards on every frame for about 1.2 s, and its buttons move with them
  (the run's orange sinking, the lift taking it, over the card's 1,050 ms). 1.1.1 snapped each button in one frame,
  pushing the card below, and held still for 3 to 17 frames inside each skip's motion: the fade and the dumbbell ran on
  the JavaScript thread, the dumbbell drawn again by a state change on every frame.
- **What changes** (The Asylum only; the page and today's app are untouched): the card's fade and ground and the
  dumbbell's snap run on the native driver, on linear time eased through the curve's points (`sampled`); the moving
  dumbbell is two halves turned about their inner plates (`DumbbellMoving`, marks.tsx); a button whose look a skip just
  changed (`buttonTurn`, skip-motion.ts: within 300 ms of the write, on the card's own day, reduce motion off) moves
  over the card's 1,050 ms as today's `.tw-days.skipping` transitions move it: its height between 48 and 56 on MOVE,
  its ground, border and glow on EASE (the look it had under the look it has, coming in), its words' colour turning on
  EASE, its mark's new ink laid over the old; turned round part way, it plays back from where it stands. The words
  dip mid turn where their ink crosses the ground's colour, as today's do (both recorded).
- **What does not change:** what a tap writes, the press's pop, the timings and steps D284 set, reduce motion, a copy
  of the card. Nothing stored changes shape.
- **Proof:** `tests/unit/native-skip-pill.test.ts` (9 new or changed tests, each red on 1.1.1's tree; 18 in all);
  the break list `tests/measure/native-skip-pill_breaks.mjs` (breaks 37 to 67 new, all 67 turned a test red, 0 let
  through); the simulator's frames, before and after.
- **Released:** v1.1.2 (this commit).

## D284 at the delete step: the Skip pill's motion numbers typed by hand (v1.3.0, 2026-12-14)

- **What changed:** `tests/unit/native-skip-pill.test.ts` held two tests' motion numbers (the heights, MOVE and EASE,
  the press, the fade and the snap) equal to today's app's module (`frontends/app/src/app/screens/week-view/skip-motion.ts`,
  imported as `today`), so the file could not load with the old app gone. They are typed by hand from D284 and the
  1.1.2 entry above, beside the ones already typed, and the import is gone: the file reads core and the Expo app alone
  (the test ledger's row, EXPO OWN). The values themselves are unchanged.
- **What does not change:** The Asylum's Skip pill, what a tap writes, its motion; nothing a program prescribes.
- **Released:** v1.3.0 (the delete step).

## D355 P-PHASEPLAN: the week's phase pill reads the weeks the plan names (proposed 2026-12-19, concurred by Mario 2026-12-20 with two changes)

- **Raised by** the running engine review, item 10 (handoff section 12, folded 2026-12-13): `phaseLabel`
  (`frontends/native/src/this-week/week-view-model.ts:199`) cuts a program into phases by its length alone and reads
  only whether it tapers, so its Peak can sit away from the plan's real peak and on its cutbacks; and every title it
  returns joins its parts with an em dash, against the copy rule.
- **Measured** (`tests/measure/this-week_phase-label.md`, from `this-week_phase-label.ts`; read-only): 52 plan shapes,
  575 weeks (the ten seeded programs, the four run race plans, the run pace and base goals, every bike and swim goal,
  a run and bike pair, each at three experiences). The pill is the engine's taper week, its lifting recovery week,
  else `phaseLabel`. The plan's own phases are the sessions the engine itself names "… — Peak", "… — Cutback" and
  "… — Taper". Before:
  - the week the plan names its peak reads Peak 4 of 8 times; the other 4 read Build (the 5K and 10K plans, both
    seeded and raced: week 6 of 8, "Long Run — Peak", under "Phase 2 — Build");
  - a week the plan names a cutback reads a phase title 4 of 28 times (2 Build, 2 Peak: the marathon's weeks 7 and 13);
  - a week the plan names a taper reads "Peak" 2 of 12 times (the marathon's week 15, "Long Run — Taper");
  - the pill says Peak on 156 weeks: 8 the plan's named peak or the run up to it, 4 a named cutback or taper, and 146
    on plans that name no peak at all (NSW, bike, swim), where nothing in the plan says otherwise;
  - 477 of 477 phase titles carry an em dash; 15 of 52 plans hold at least one disagreement.
- **Ruled by coach** (Mario's concur asked):
  1. The engine's taper weeks, then its lifting recovery weeks, read as today ("Race Taper", "Race Week", "↓ Recovery
     Week").
  2. Then the weeks the plan names, before the length split: a week holding a session named "… — Cutback" reads
     "↓ Recovery Week" (the same pill, the same class); one named "… — Peak" reads "Phase 3 · Peak"; one named
     "… — Taper" reads phase 4's taper words ("Phase 4 · Taper" past 12 weeks, "Phase 4 · Race Prep" up to 12).
  3. Every other week reads the length split as today, its words unchanged.
  4. Every phase title joins its parts with the middle dot (D319): "Phase 2 · Build".
- **Coaching argument:** the pill should say what the athlete is doing that week. Where the plan names a week, the
  name is the plan's own word for it and the length guess is not: a cutback week is a recovery week for the runner,
  and the week of the longest run is the peak. Where the plan names nothing (NSW, bike, swim), the length split
  stands: nothing in the plan is better evidence, and inventing a volume threshold to place a peak is a constant
  coach will not invent.
- **What does not change:** what any program prescribes (the pill reads the grid and writes nothing); the taper,
  recovery, injury, travel and Race Day pills and their order; the length split's cut points and its words; the
  week titles; HALF_MANNY's pill on every week but the dash (its week 10, the Dress Rehearsal, stays Peak: the plan
  names no week there, and a peak block holding a race rehearsal before the peak run is a peak block). Not touched:
  the sentence case of "Recovery Week", "Race Taper" and the other pills (the copy review's).
- **Before and after** (the seeded marathon, 18 weeks; [the plan's name]):

  | Week | Before | After |
  |---|---|---|
  | 7 [cutback] | Phase 2 — Build | ↓ Recovery Week |
  | 13 [cutback] | Phase 3 — Peak | ↓ Recovery Week |
  | 14 [peak] | Phase 3 — Peak | Phase 3 · Peak |
  | 15 [taper] | Phase 3 — Peak | Phase 4 · Taper |
  | 1, 9 | Phase 1 — Foundation, Phase 2 — Build | Phase 1 · Foundation, Phase 2 · Build |

  The 5K (8 weeks): week 6 [peak] "Phase 2 — Build" becomes "Phase 3 · Peak". After the rule
  (`this-week_phase-label-after.md`): the named peak reads Peak 8 of 8, a named cutback reads Recovery Week 28 of 28,
  no Peak on a named cutback or taper, 0 dashes, 9 of 52 plans left with a disagreement, all 9 on plans that name no
  peak (their longest session under Base, Build or a recovery week).
- **Tests:** HALF_MANNY's 14 pills typed by hand (above, the dash gone); the seeded marathon's weeks 7, 13, 14 and 15
  and the 5K's week 6 as in the table; a week the plan names a cutback inside the engine's taper weeks reads the
  taper pill; no phase title holds "—".
- **Recommendation:** ship it with the This Week builds: the pill stops contradicting the plan on the weeks the plan
  names, and loses its dash. **Counter:** "Recovery Week" on a run cutback that is not a lifting deload (the
  marathon's 7 and 13) may read to a lifter as a lighter lifting week, which it is not; and the marathon then shows
  two recovery weeks running (7, a run cutback, then 8, the lifting deload), which is the plan's own stagger made
  visible rather than a new one.
- **Mario, 2026-12-20: concurred, with two changes.**
  1. **A cardio goal shows the cardio phase.** On a run, bike or swim goal (race goals and the other cardio goals), a
     week where only the lifting deloads no longer reads "↓ Recovery Week": it reads that week's cardio phase.
     "↓ Recovery Week" stays on a week the plan names a cardio cutback. Measured on the ten seeded programs: 13 lifting
     deload weeks outside a taper, 11 lifting only, 2 where the run cuts back too (HALF_MANNY weeks 4 and 8 read their
     phase, week 12 stays Recovery Week; the marathon's 8, 12 and 16 read their phase, its 4 stays; swim 500's 4 and 8
     read their phase). The exact words are typed by hand into the tests at the build.
  2. **Test goals keep today's pill**, the dash gone. A PRT or PST is that plan's race day, and test goals get their
     own phases in a separate ruling (parked below).
- **Parked, two questions for their own rulings:** (a) how a cardio goal's plan shows its lifting deloads now that the
  pill states the cardio phase (Mario: "make note of it and we will attack that later"); (b) test goals' own phases,
  built around the test day. Both are for the next This Week chat after 1.6.0 is on Mario's phone, measured first.
- **Released:** 1.6.0 (MINOR, Mario 2026-12-20), built on Opus in chat/wildcard-this-week.

## D302 and D355 as built (1.6.0, 2026-12-20)

- **D302:** the mark is `ia_partdone_<program>`, `{ "w<N>_<day>": {lift: 1} }`, keyed like `ia_comp_`; it joins the
  purge families. When the deck's finish leaves the day open, no completion pop-up fires (the day did not close); the
  run logged or skipped later closes it through the parts, as a part skip does today, with no pop-up. Mario concurred
  that this stays (2026-12-21): the late close raises no pop-up.
- **D355:** a test goal is a run pace goal (`run_pace_goal`, `run_mile_time`, `run_15_under10`), the plans whose last
  day the engine calls "Test Day"; it keeps today's pill. Any other cardio goal (race, base, bike, swim) reads by
  Mario's change 1. A program with no cardio goal keeps its lifting deload's "↓ Recovery Week". A named cutback inside
  the engine's taper weeks reads the taper pill.
- **Proof:** `tests/integration/lift-done.test.ts`, `tests/integration/phase-pill.test.ts` (HALF_MANNY's 14 pills, the
  marathon's weeks, the 5K, swim 500, both 1.5 mile test goals, no dash on any week of the ten programs) and the
  view model's unit tests; the This Week, wizard, change sheet, rest sheet and deck walks repinned for the pill's dot
  and the lift's mark.

## D372 P-LASTTITLE: the last title is the race's only when the race is that Sunday (CONCURRED by Mario, 2026-12-27; built, v1.17.0)

- **Ruled by:** the main session as coach. Mario: "Go on 1 and 3." **Amends** D276 item 2.
- **The finding:** the strip runs Sunday first, so each week's Sunday sits under the next title and the program's last Sunday has a title of its own. It was ruled `Race Day`, "its Sunday the race". On the six other race days the race is under its own week's title, and the last one read `Race Day` over a rest day: 696 of 812 programs.
- **The ruling:** the last title and its pill read `Race Day` when the race is that Sunday. Otherwise the title reads `Last day`, the word every other plan has there, and the pill reads its week's own, `Race Week`. No new words. Sunday races, HALF_MANNY among them, do not change.
- **With it, the copy rule (Mario, 2026-12-28: "Fix?"):** moving a race said `Race day Thu, Jan 28 — plan starts Mon, Oct 26 ✓`, a dash mid sentence. It says `Race day Thu, Jan 28. Your plan starts Mon, Oct 26.`, the form its other cases already had.
- **Rejected:** dropping the title, since that Sunday would have no place on the screen; moving `Race Day` to the race's own week, since the day already says RACE and the title would lose its number.
- **Strongest counter:** it is cosmetic, and `Last day` over a rest day after the race says little.
- **Proof:** a unit test in `week-view-model.test.ts`, a race on each of Monday to Saturday, red on v1.15.0. The change sheet's and the wizard's walks are repinned, two in the integration suite and two in the sweeps: with this change off, all four files pass on their old records.
- **Released:** v1.17.0.

## D373 P-INJURYPILL: the pill says Injury Week and nothing more (Mario, 2026-12-29; built, v1.17.0)

- **Ruled by:** Mario, on the before and after picture: "just say injury week", then "Yessir !".
- **The finding:** the pill repeated the injury the button beside the week title already names. With the longest name, `Injury Week · Ankle / Foot / Shin`, the race row beside it was cut to `17 da…` over `Race day…`.
- **The ruling:** the pill reads `Injury Week` for every injury. The button keeps the name. When the pill shows, its color, and the screen's wash do not change.
- **Rejected:** a shorter name for each region, a second list of names to keep; shrinking the text, which reads as a smaller warning.
- **Strongest counter:** the pill no longer says which injury by itself.
- **Proof:** the injury row of `tests/unit/week-view-model.test.ts`, red before; the walks that draw a hurt week are repinned for the pill alone. The injury journey (`tests/maestro/flows/life-happens.yaml`) looks for the new words.
- **Released:** v1.17.0.

## D374 P-PHASEWORDS: the pill says Base, Build, Peak, Deload, Taper and Race Week (Mario, 2026-12-29; ruled, not built)

- **Ruled by:** Mario. On 1.6.0 on his phone (2026-12-21): "week 12 is recovery week and then rolls into taper right
  after that then race week? which is also a taper? shit if im confused its not intuitive". "i want simple shit, base,
  build, peak, deload and taper then race day". On the tables below (2026-12-29): "yeah i liek them". **Amends** D355
  (its items 1 to 3, and its change 2: a test goal now reads these words too). Closes D355's parked question (b).
- **The words.** One each, with no "Phase 2 ·" in front:
  - **Base, Build, Peak.** Peak runs up to and including the longest run.
  - **Deload:** a lighter week with more building after it.
  - **Taper:** every week after the longest run until race week.
  - **Race Week**, or **Test Week** when the last week is a test or a time trial.
  - **Race Day, Injury Week, Maintenance Week** stay as they are (D372, D373).
  - Gone: Foundation, Rebuild, Load, Race Prep, Peak & Hold, Recovery Week, Race Taper.
- **How a week reads, first match wins:** Race Day; Injury Week; Maintenance Week; then
  1. the last week of a plan that tapers, or of a test goal: Race Week or Test Week;
  2. after the peak: Taper. On a race plan the peak is its table's longest run (5K and 10K week 6, half 11, marathon 14),
     or a later week when a late starter sets a new longest run before the engine's taper weeks. On any other plan it is
     the week before the engine's taper weeks;
  3. a lighter week: Deload. On a race plan, a run the plan names a cutback. On another cardio goal, any session it names
     one, or a swim plan's fourth week. On a test goal or with no cardio goal, the lifting's deload. A lighter week right
     before the taper has no building after it, so it reads Taper;
  4. the peak week itself: Peak;
  5. the length split: Base under 0.30 of the plan, Build under 0.60, then Peak; in thirds up to eight weeks.
- **A race moved mid plan** reads the plan's own weeks. The weeks before the new plan opens read Base (or Deload), because
  that athlete goes back to the plan's first weeks. A week they trained as Build can then read Base, so the order never
  goes backwards.
- **A second sport:** with a race goal on, only its runs name the weeks. A bike cutback on a half does not say Deload.
- **What stands:** on a cardio goal a week where only the lifting deloads reads the cardio phase (Mario, 2026-12-20). The
  arrow stays on Deload and the flag on Taper and the last week. No workout changes, and nothing is stored.
- **Before and after:**

  | Plan | Before (1.18.0) | After |
  |---|---|---|
  | Half, 14 weeks | 1–5 Phase 1 · Base, 6–9 Phase 2 · Build, 10 Recovery Week, 11–12 Phase 3 · Peak, 13 Race Taper, 14 Race Week | 1–5 Base, 6–9 Build, 10 Deload, 11 Peak, 12–13 Taper, 14 Race Week |
  | Marathon, 18 weeks | 1–3 Foundation, 4 Recovery Week, 5–6 Foundation, 7 Recovery Week, 8–11 Build, 12 Peak, 13 Recovery Week, 14 Peak, 15–16 Phase 4 · Taper, 17 Race Taper, 18 Race Week | 1–3 Base, 4 Deload, 5–6 Base, 7 Deload, 8–11 Build, 12 Peak, 13 Deload, 14 Peak, 15–17 Taper, 18 Race Week |
  | 5K and 10K, 8 weeks | 1–3 Base, 4–5 Build, 6 Peak, 7 Race Taper, 8 Race Week | 1–3 Base, 4–5 Build, 6 Peak, 7 Taper, 8 Race Week (Test Week with no date) |
  | 1.5 mile test, 11 weeks | 1–3 Base, 4 Recovery Week, 5–7 Build, 8 Recovery Week, 9–10 Peak, 11 Peak & Hold | 1–3 Base, 4 Deload, 5–7 Build, 8 Deload, 9–10 Peak, 11 Test Week |
  | Swim 500, 12 weeks | 1–4 Base, 5–8 Build, 9–10 Peak, 11–12 Peak & Hold | 1–3 Base, 4 Deload, 5–7 Build, 8 Deload, 9–12 Peak |
  | Bike century, 17 weeks | Foundation, Build, Peak, Peak & Hold, Recovery Week in 4, 8, 12 and 16 | 1–3 Base, 4 Deload, 5–6 Base, 7 Build, 8 Deload, 9–11 Build, 12 Deload, 13–15 Peak, 16 Deload, 17 Peak |
  | Lifting only, 6 weeks | 1–2 Rebuild, 3–4 Load, 5–6 Peak | 1–2 Base, 3–4 Build, 5–6 Peak |

- **Measured** (`tests/measure/this-week_phase-words.md`): 3,544 programs, 49,063 weeks. The order goes backwards 0
  times, a Deload follows the taper's start 0, no plan lacks a Peak. In 361 the long run still creeps up in a Taper week,
  all from short starts, moves or a healed injury.
- **Coaching argument:** these are the words runners and their plans use, and each one tells the athlete what to do with
  the week. The half's week 12 is 8 miles after the longest run of 12: that is the taper, not a recovery week.
- **Strongest counter:** the half gets one Peak week, and week 9 says Build at 11 miles. Mario was offered Peak from week 9
  and took the tables as they are.
- **Tests:** every pill typed by hand in `tests/integration/phase-pill.test.ts`.
- **As built:** `frontends/native/src/this-week/phase-words.ts phaseWords`; core's `racePlanPeak` gives the plan's own peak
  week. Ten walk records are repinned; with the pill blanked, the old and the new code recorded the ten alike.
- **Released:** v1.19.0 (Minor, Mario 2026-12-29).
