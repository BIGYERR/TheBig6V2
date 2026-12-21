# The rest sheet: decisions

The sheet a rest day opens (`openRestSheet` in `frontends/app/src/legacy/src/js/rest-day-shell.ts`): the menu, "Training
anyway?" (move a session here) and the cardio log (`restLog[type]` on the day's `ia_logs_` entry, D223), with the rest
hero on This Week, the journal line and the session card of a double day that read the same record, and the rule that
every sheet takes touches only while it is open. Tests: `tests/integration/rest-sheet.test.ts`,
`tests/integration/sheet-close.test.ts`, the rest-day tests in `tests/integration/logging.test.ts`, and the app's
`frontends/app/test/unit/week-view.test.ts` and `day-detail.test.ts`.

## D228 to D232: P-RESTWHEEL widened and P-SHEETCLOSE (v0.240.0)

- **Date:** ruled 2026-10-09 by coach on the V238 tree, on measures m3, m4 and m5; re-checked and built 2026-10-13.
  **Ruled by:** coach; Mario answered the four items 2026-10-13: P-RESTEDIT (D228) yes, replace; P-RESTDIST (D229) yes,
  show the distance; P-DOUBLEEDIT (D231) yes, show and edit on the card; P-RPEWORDS queued. **Bump:** MINOR (Mario).
  **Shipped:** v0.240.0.
- **The ruling, whole:** `tests/measure/v0.240.0_rulings/v0.240.0_ruling_d228_d232.md` (each D-code's finding, coaching
  ground, what changes, what deliberately does not, the after-sheet as text, the stored entries before and after, and
  the claims), with Mario's answers at its foot. Measures: `tests/measure/v0.240.0_rulings/measure_restsheet_m5.md`,
  `tests/measure/v0.240.0_restsheet_m5.*`.
- **The line (Mario):** a prefill is a placeholder, never a stored value; nothing saves unless he rolled or typed it.
- **What changes:**
  - **D228:** the sheet opens on the day's record (the first type holding one, its chip checked `Run ✓`), its time,
    distance and RPE on the controls, `Your run on Wednesday`; with no record it opens empty (zero faces, no chip; the
    30 min and RPE 5 prefills are gone). The button is a regime: `Logged ✓` while the face is the record (a tap closes
    and writes nothing), `Log it` once anything differs. Log writes the face over the type's record (D226's same-type
    sum is amended away; another type keeps its own key); a face of nothing writes nothing and says what to add, and a
    record rolled to zero says `To remove it, use Clear.` Clear takes two taps and removes the type, then `restLog`
    when it empties, then the day key when nothing but `week` and `ts` is left; anything else on the entry stays byte
    for byte. No ceiling attribute: the time wheel's face is the ceiling. The rest hero reads `Edit cardio` once a jog
    line prints.
  - **D229:** a distance alone is a record. Run and bike log on the time and miles wheels, row on the time wheel and a
    meters box, swim on the time wheel and the yards box (step 25), walk on the time wheel; the sheet's own hidden ids
    (`rest_mins`, `rest_dist`), never the card's. The sentence (`restLogLines`, the hero, the journal, the toast)
    names what each record holds: `30 min run logged · 3.1 mi · RPE 5`, `3.1 mi run logged · RPE —`, whole minutes.
  - **D230:** a sheet takes touches only while it is open: `pointer-events:none` on `.overlay` and `.rand-overlay`,
    `auto` on `.open`, not in the transition, so a closing sheet stops taking them the moment `open` goes. All nine
    sheets.
  - **D231:** a future rest day answers `That rest day has not come around yet` instead of silence; a day whose session
    moved away takes a jog and never a move (no "Training anyway?", the strip opens the cardio view); a session card on
    a day that also holds a jog prints `ALSO ON WEDNESDAY`, the sentences and `Edit cardio`, and re-renders after the
    sheet's Log or Clear.
  - **D232:** the move sheet says `Already logged here` with the day's jog lines and `Move a session in and Wednesday is
    a double day. Your call.`
- **Where it is built (the session's siting, Post-v0.239.44 tree):** the sheet, its writers, the sentence, the strip
  tap, the legacy hero and the legacy session card in the legacy source (both the live page and the Angular build run
  it); This Week's hero and the session card's block also in the Angular components that draw them
  (`week-view-model.ts`, `day-detail-model.ts`), the same markup. Two completions the ruling implied: a type holding a
  record always has its chip (ahead of walk), and the armed Clear also resets on a modality change.
- **Does not change:** `buildProgram`, `prog.weeks`, HALF_MANNY's digest (no program output moves), `restNorm`,
  `restMoveCandidates`, `applyRestDayMoves`, the MILES, Progress, seed and ladder arithmetic, the seven session keys,
  `_IAW_SPEC` and the card's forms, `handleDayStatus`, every close function, the chips' words and numbers (P-RPEWORDS
  is queued), walk's no distance, the strip cell, the today hero on a double day.
- **Tests:** `rest-sheet.test.ts` (15, one per claim of the ruling: no prefill, log nothing, the record's face, Log
  replaces and a second Log is inert, the RPE rules, Clear, the legacy ceiling, distance alone, the sentence table,
  controls by type, units stored, the future toast, the moved-from day, the double day, the move sheet), all failing
  on v0.239.44 (nine on their claims, six because Clear, the per-type chip or the sheet's input path did not exist);
  `sheet-close.test.ts` (2: the CSS rule, failing on v0.239.44; the nine sheets' classes, a guard); four
  `logging.test.ts` tests restated to the ruling's values (D224 hero and journal, D226 Log more), failing on
  v0.239.44; the app's This Week hero (`Edit cardio`, and the moved-from day) and the session card's block order.
- **The look, checked:** the sheet drawn at 375 px on the built page, a real wheel roll switching `Logged ✓` to
  `Log it`, Log storing `{mins: 35, dist: 3.1, rpe: 5}` with its toast, and a second tap during the slide-out landing on
  the week view underneath. The Angular build against the page in eight states (the hero empty, with a jog, with a
  distance only, moved-from; the double day's card; the sheet empty, with a record, the move sheet): the same DOM,
  store and open sheets in all eight. The wheels on the sheet draw 69 to 96 pixels of anti-aliasing differently in the
  Angular build (the same boxes, scroll positions, fonts and styles; the page against itself is 0): the browser
  compositing the same text in a different layer tree, recorded, not a layout difference.
- **The page's diff, every hunk classified (30):** the version meta (1); C1 the sheet's markup and copy, C2 its writers
  and the `_restDraft` defaults, C8 the wheels' wiring (`rest-day-shell`, 17 hunks, including the removed TIME box with
  its `max="600"` and the removed same-type sum); C3 eligibility (`restJogEligible`, `openRestSheet`'s view, `openDayKey`,
  3); C4 the shared sentence (`REST_WORD`, `REST_UNIT`, `restDist`, `restLogHead`, `restLogLines`, 2); C5 and D231 item 3
  the hero's buttons (2); C6 the session card's block (`restAlsoHTML` and its call, 2); C7 the closed-sheet CSS (3);
  the Clear button's and the block's styles (2). No hunk outside the ruling's classes, and nothing removed that the
  ruling did not retire.

## D223 to D232 in the Expo app: the rest day sheet (Post-v0.263.0, the migration's phase 3, row 5, the second of three sessions)

- **Date:** 2026-11-20. **Ruled by:** no new ruling. Every word, number and behaviour is today's, carried into the
  Expo app unchanged, so each keeps its ruling: the jog as its own record on the day (V238 D223, D226); no defaults
  on the face, the face from the record, Logged ✓ while the face is the record, a selected effort deselecting,
  nothing written for an empty face, Clear in two taps (D228, above); the controls by sport and each sport's unit
  (D229); the sheet on every day a jog may land, and no Training anyway? on a day a session left (D231); Already
  logged here (D232); what counts as logged for a move (V236 D219 item 2, V238 D225); a day before the start (V174
  D24); the beta's own store (D289, `docs/decisions/data-backup.md`). **The cut** was put to Mario after the measure
  (`tests/measure/native-rest-sheet_today.md`) as one session, with the case against leaving the menu out said; he
  took it ("Concur, build it", 2026-11-20). **Bump:** none, the page and core do not move (a Post-v0.263.0 pass,
  standing ruling 1). **Shipped:** Post-v0.263.0, no build of today's app; the beta's next build carries it.
- **Finding (the measure).** Today's iOS app opens the sheet by two doors: This Week's rest card (Training anyway?
  on Move; Log cardio, or Edit cardio once a jog line prints, on Log cardio) and the session sheet's Edit cardio on
  a day that holds a session and a jog. The sheet's third view, the menu (Not resting?), is opened by the page's own
  week list alone, so today's iOS app never draws it. The sheet has no Angular model: the page writes its body as
  markup (`rest-day-shell.ts`).
- **What is built** (`frontends/native/src/rest-sheet/`): `rest-sheet-model.ts`, written from the page function for
  function (where the sheet opens, what Move offers, the spacing warning, the face and the record, and the two
  views as data: every word the page prints, in the page's order); `rest-writes.ts` (Move it here: the move under
  the day moved onto in `ia_moves_`, core's `applyRestDayMoves` on the grid in hand, the grid into `ia_programs`,
  no rebuild; Log it: `restLog[sport]` in the day's `ia_logs_` entry; Clear); and `RestSheet.tsx`, the screen, in
  the frame the goal sheet uses, with the cardio sheet's wheels. This Week's two links and the session sheet's Edit
  cardio open it; a write draws This Week, and the session sheet under it, again.
- **What deliberately is not built:** the menu (no door of today's iOS app leads to it; a later row that opens a
  rest day by a tap on the day would build it then).
- **Carried as today's, not ruled (MIGRATION.md section 7):** Move still offers a session whose day holds a
  snapshot (a logged lift, a set draft, a part skipped alone), and such a move shows the session on both days after
  the next launch. The beta offers the same sessions and writes the same bytes. On the copy of Mario's backup 1 of
  the 3 sessions Move offers this week is in that state.
- **Proof.** After every tap the page's draft, every byte of the sheet's markup (the Expo app's view printed as the
  page's markup, the wheels included), each toast, whether the sheet closed, the grid in hand, This Week under the
  sheet and every `ia_` key equal today's page: on The Half Manny in the 60-second check
  (`tests/integration/native-rest-sheet.test.ts`) and on the ten seeded programs through the standard history
  (`tests/sweeps/native-rest-sheet.test.ts`: the doors asked 2,028 times, 270 moves each on a phone of its own and
  read at the next launch, every sport's Log cardio at three stretches). Each kind the sheet can draw, say or write
  has a floor, read off the model's builders; the kinds no seeded program draws by itself are made by a walk of
  their own (the warning that names both neighbours, a record of a sport the program does not train, a record above
  the dial, a day that holds a session and a jog, with the session trained). Each rule by a hand table:
  `tests/unit/native-rest-sheet.test.ts` (68 tests); the look: `tests/unit/native-look.test.ts`. A break per rule:
  `tests/measure/native-rest-sheet_breaks.md` (272 breaks, every one red on the fast files). The whole of `tests/unit` and
  `tests/integration`: 116 files, 2,448 passed and 2 skipped. None of the new files loads on the commit before (`git cat-file -e` fails on
  `frontends/native/src/rest-sheet/rest-sheet-model.ts` there), so each fails there by construction.
- **The look, measured beside today's own sheet.** Today's installed app on the simulator holds no rest day, so
  today's sheet was drawn by WebKit itself: the Expo app's view printed as the page's markup (the string the walks
  hold equal to the page's, byte for byte), inside the page's frame and under today's stylesheets, opened in the
  simulator's Safari at the phone's width. Three gaps showed and are fixed: a wheel's caption drew at 10 where
  `look.css` draws 12 (the component sheet's size, the look layer left off; the cardio card's wheels drew the same
  10 and are 12 now too); a sheet's Back stood 2 short (iOS's own line where WebKit's is 19 at 14; the goal sheet
  and the mile pencil share that frame); and WebKit lays a line whose height the CSS sets at whole points (13 at
  1.5 is drawn 19, not 19.5). After: every line of Log cardio, of its efforts with Noted, and of Move's rows and
  button within a point of today's (the text bands read from the pixels of both screenshots).
- **Seen on the simulator** (iPhone 17 Pro, a copy of Mario's backup; its store saved aside first and put back,
  `278ba57f3f6a382b` before and after): the rest card's two links; Log cardio with a walk rolled, an effort, Log it,
  the line and Edit cardio on the card, Logged ✓, Clear in two taps; Move with a row picked and moved, the session
  on the rest day and its old day resting. **Not yet seen:** Mario's phone.

## On Mario's phone, IA Next build 125 (2026-11-20)

- Put to him: on a rest day, Training anyway? and Log cardio; a session moved; a jog logged, edited and cleared.
  **His report:** "All good" (no screenshot). Nothing differed and no motion was named, so nothing was fixed from
  it. The coach's mile nudge was not put to him: it rises only after two easy runs in a row off the plan
  (`docs/decisions/mile-anchor.md`), and it stays not yet seen on his phone.

## D303 P-MOVEUNTOUCHED: Move offers only a session with nothing saved on it (Mario, 2026-11-29)

- **Finding** (found v0.261.5; `tests/measure/stored-state_first-touch.md`, `tests/measure/native-rest-sheet_today.md`
  section D, read again in `tests/measure/day-edits_this-week-calls.md` section 3): Move offers any day of the week
  with no completion and no logged field (`restMoveCandidates`, today's `rest-day-shell.ts`; the beta's
  `rest-sheet-model.ts`). A logged lift, a set draft and a part skipped alone are none of those, though each
  snapshots the day. Move such a session onto a rest day and train it there: at the next launch the freeze restores
  both snapshots, so the session shows on its old day (open, with its logged lift) and on the new one. HALF_MANNY week
  1: one lift logged on Monday, moved to Wednesday, trained there, a launch: Monday reads Posterior Chain again. At the
  end of the first trained week Move offers 32 sessions across the ten seeded programs, 2 holding a snapshot; on the
  copy of Mario's backup 1 of the 3 offered that week. Nothing stored is lost.
- **Ruled by Mario, "Yep"**, on the recommendation (put to him with the walk above in four steps):
  1. Move leaves out every session whose day holds a snapshot (`ia_hist_`), a lift logged against it (`ia_exw_`, by
     `entryDay`), a set draft or a part skip (`ia_parts_`), besides the completion and the logged fields it leaves
     out today: the freeze's own test of a touched day.
  2. When that leaves nothing, the sheet says what it says today ("Nothing left to move", Log cardio instead).
  3. Moves already stored stay as they are, and the launch is not changed.
- **What does not change:** what a program prescribes, the rest sheet's words, Training anyway?, Log cardio, the
  spacing warning (call 9 rules it), `ia_moves_`'s shape.
- **Both apps:** today's rest sheet and the beta's, held equal. Today's app changes no stored format (a fix).
- **Expected:** HALF_MANNY week 1, one lift logged on Monday and no status: on Wednesday's rest sheet Move offers
  tue, thu, fri, sat, not mon. With nothing logged anywhere it offers mon, tue, thu, fri, sat, as today.
- **Released:** 1.6.0 (MINOR, Mario 2026-12-20), built on Opus in chat/wildcard-this-week.

## D309 P-MOVEWARN: the spacing warning leaves out the day the session leaves (Mario, 2026-11-29)

- **Finding** (found Post-v0.255.2; measured in `tests/measure/day-edits_this-week-calls.md` section 9):
  `restMoveCollisions` (today's `rest-day-shell.ts:258`, the beta's `rest-sheet-model.ts:168`, line for line) reads
  both neighbours of the rest day for the moved session's region, the day the session leaves included. Move
  Thursday's legs onto a Wednesday rest day and it says "That's legs on top of legs" about Thursday, which becomes the
  rest. Every rest day of every week of the ten seeded programs against every training day of its week with a region:
  703 moves, 204 warned, **159 naming only the leaving day** (77.9% of warnings), 0 naming it beside a real neighbour,
  45 naming only real neighbours.
- **Ruled by Mario, "Yep, both apps"**, on the recommendation: the check leaves out the day the session leaves. A
  warning that named only that day is not shown; the 45 real warnings read as today.
- **What does not change:** the warning's words, the region rule (`_dayRegion`), that it warns and never blocks,
  Move's offer (D303), what a program prescribes. Not ruled (not asked): the check does not read past the week's edges
  (a Sunday's next Monday, a Monday's Sunday before).
- **Both apps:** today's rest sheet and the beta's, held equal.
- **Expected:** on the measure's walk, 45 warnings of 703 moves, none naming the leaving day.
- **Released:** 1.6.0 (MINOR, Mario 2026-12-20), built on Opus in chat/wildcard-this-week.

## D303 and D309 as built (1.6.0, 2026-12-20)

- **D303:** a set draft is a day log's `sets` holding any move; a lift logged against a day is an `ia_exw_` entry of
  that week whose day (`entryDay`: its stamped day, else its time's weekday) is that day. The rest sheet reads them
  through `touchedDays` (`rest-writes.ts`), reads only.
- **D309:** on the Expo app's own walk the ten programs offer 719 moves, not the page's 703; 204 warned before, 45 after,
  none naming the leaving day.
- **Proof:** `tests/integration/rest-move.test.ts` and the rest sheet's unit tests; the rest sheet walk repinned (Tuesday
  moved onto Wednesday no longer warns about Tuesday).
