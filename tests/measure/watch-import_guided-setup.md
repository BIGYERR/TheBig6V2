# The watch import's guided setup, measured before its build (D292 Amendment 3)

Post-v0.263.0, 2026-12-05, `chat/watch-setup-brief`. Read only: no file of the app, core or the tests changed. Read
against `dev` f23af8b: D292 Amendment 3, its corrections of 2026-11-29 and the build cut in two
(`docs/decisions/watch-import.md`), the preview (`docs/design/watch-setup.html`), the read as built
(`frontends/native/src/watch-import/`, `bugs/Bugs.tsx`, `this-week/ThisWeek.tsx`, `App.tsx`) and its look
(`tests/measure/native-watch-import_look.md`). Nothing of Mario's backup or Health data was read.

Session start: `ia-version` 0.263.0 on disk, `dev`, `main` and live; the unit and integration run 133 files, 3,033
passing and 2 skipped; `node tools/claims.mjs`: next free D-code D330, highest version 0.263.0, nothing held ahead of
`origin/dev`.

## A. What the read already does, and what Amendment 3 adds

Built (the read, pull requests 93 and 94, IA Next 139): Health's sheet behind **Allow** on the Your watch block
(`YourWatch.tsx`), the day connected and the watch app read in `ia_watch` (`watch-store.ts`, `source` fixed at
`'COROS'` by `WATCH_SOURCE`, `core/src/watch/import.ts`), the read at launch, at each return to the front and on
Health's wake (`watch-read.ts`, `App.tsx`), the last five runs listed on the block, From your watch, Your run is in.

Amendment 3 adds, none of it built:

| # | Piece | Where | New or changed |
|---|---|---|---|
| 1 | **Run with your watch** card, **Set it up** / **Not now** (hides it for good) | This Week, above the day strip and its cards | new component, one added line in `ThisWeek.tsx` |
| 2 | Steps, the first time: the pick, then 1 Allow, 2 Send your runs to Health (COROS's taps), 3 the check with three answers | a cover over the whole screen, as the wizard and the recorder are | new |
| 3 | The Checklist, every visit after: three rows that tick themselves, **Check again**, **Done** | the same cover | new |
| 4 | The block's line gains **6 runs found. Checked just now.**; its button is **Set it up**, then **Open** (no Allow on the block) | `YourWatch.tsx`, `your-watch-model.ts` | changed |
| 5 | The check: running workouts in Health in the last 30 days, counted by app, and whether Health hands back anything at all | a new call on the bridge, a new model | new |
| 6 | The COROS's MCP route (Amendment 3 item 4) | not built: Amendment 2's second look ruled Health | out |

## B. What the check can know (Amendment 3's measure, against the bridge as built)

- **Found:** `HEALTH.runs(from, now)` already hands back every running workout with its app's name
  (`health-bridge.ts`, `nameOf`); counting the picked app's is the found count.
- **Readable but nothing from the watch's app:** iOS never says whether a read was refused. The phone itself writes
  Walking + Running Distance all day (its own steps), a type the app already reads, so one entry of it in the window,
  from any app, says Health is open to the app. A new bridge call asks for that with `limit: 1`; no new type is
  asked, so iOS's sheet, the profile and the entitlements do not change.
- **Nothing at all:** no running workout and no distance entry in 30 days: refused, or a phone that has never moved.
  The words cover both ("No runs in Health yet." and the Turned access off? line).
- **Health does not answer** (`null`, a locked phone): read as nothing at all, and the check runs again at the next
  return to the front.
- The check writes nothing: counts only, kept in the app's memory for the block's line and the Checklist.

## C. Two findings the build must carry

1. **Only COROS's name in Health is proved.** The read matches a workout to the watch by the name of the app that
   saved it (`watchReads`, core, case and spaces ignored). COROS saves as `COROS` (the workout check of 2026-11-29).
   Garmin Connect's name in Health is not seen (and its taps are from memory: Amendment 3 says checked on a Garmin
   phone first, or left out). An Apple Watch saves under the watch's own name, which each athlete sets, so no fixed
   name matches it. Another watch has no name to match. Building four choices means a matcher core does not have
   and nobody here can check. **This is the one call** (section G).
2. **Health lists the beta as IA Next, not The Asylum.** `app.config.js` names the beta `IA Next`; today's app is
   `The Asylum` (`config.xml`). The corrected line "Under Privacy, tap Apps, then The Asylum" sends the athlete to a
   row that is not there in the beta. Settled by the session: the tap path names the app by one constant that a
   test holds equal to `app.config.js`'s name (`IA Next` now, `The Asylum` after the cutover; no package reads the
   name at run time, and `expo-constants` is not installed); every other line keeps The Asylum, the product's voice.
   Recorded in the decision file as a reading his to overrule.

## D. Files the build touches

New, under `frontends/native/src/watch-import/`: `watch-setup-model.ts` (the words, the watch, the check's answers, the
Checklist's rows, when the card shows), `watch-check.ts` (the check over the bridge), `WatchSetup.tsx` (Steps and
the Checklist), `WatchInvite.tsx` (the card), `setup-context.ts` (how the card and the block open the cover).

Changed:
- `health-bridge.ts`: one call added (`moved(from, to)`, a distance entry in the window), additions only.
- `watch-store.ts`: one function added (`hideInvite`), the hide kept in a key of its own, `ia_watch_invite`, so the
  shape of `ia_watch` and its readers are not touched.
- `your-watch-model.ts`: `watchBlock` takes the check and hands back `button` in place of `allow`.
- `YourWatch.tsx`: the Allow button and its busy state go; one button opens the cover; `onAllow` and `say` leave its
  props.
- `bugs/Bugs.tsx`: its one Your watch line drops `onAllow={onWatch} say={say}`.
- `this-week/ThisWeek.tsx`: one import and one line added above `<CardContext.Provider value={cardShell}>`.
- `App.tsx`: additions only: the context's provider around the root, the cover's state and its element beside the
  wizard's, the check run beside each read. Its watch lines as they stand (`allowHealth`, `onWatch=`, the effect)
  are not edited.

Not touched: core (`core/src/watch/import.ts` keeps its matcher; `core/src/gps/track.ts` is the GPS chat's), the
native modules, `app.config.js`, the profile, today's app and the page. No version.

## E. Older tests and break lists that name those lines

Read with `grep` on the tests and the 17 break lists.

- **`tests/unit/native-watch-import.test.ts`:** four assertions hold `watchBlock`'s whole answer (lines 488, 490,
  491, 493) and five hold the block's wiring (565, 595, 597, 599, 600). They change with the block. The
  assertions on `.runs` (489, 496 and the integration file's six) do not.
- **`tests/measure/native-watch-import_breaks.mjs`** (432 breaks): 10 on `watchBlock`'s two lines (483 to 487,
  490 to 494), the 13 of `YourWatch.tsx` (497 to 509) and the 4 on Bugs' line (585 to 588) name text the build
  changes. Each is pointed at the code as it stands with its rule kept, or, where the rule is gone (Allow on the
  block), replaced in place by a break of the new rule. The four on This Week's From your watch line (589 to 592)
  and the App lines (`A_BUGS`, `A_ALLOWED`, `A_GUARD`) stay as they are, since those lines are not edited.
- **This Week** is named by 13 unit test files, 1 integration file and 12 break lists; **App.tsx** by 20 unit test files and 15 break
  lists; **Bugs.tsx** by 6 unit test files and 4 lists. The build adds lines beside theirs and edits one line of
  Bugs. Every list's `--check` and the whole of `tests/unit` and `tests/integration` run as soon as the first wiring
  compiles (CLAUDE.md, Engineering invariants).

## F. What the simulator can and cannot show

Can (a build signed to run locally, as `npm run sim-ios` makes it; the store saved aside before the first build):
- the card on This Week, Not now, and the card gone after a relaunch;
- Steps: the pick, Allow opening iOS's own sheet, COROS's taps, Back, the three marks;
- the check's three answers: **nothing at all** on a fresh simulator Health; **almost there** with a running workout
  added by hand in the simulator's Health app (its app is `Health`) while the store reads COROS; **found** with the
  store told to read `Health` (`tests/measure/native-watch-import_seed.ts --source Health`, as the read's look did);
- the Checklist in each state, Check again, the block's three lines, both palettes.

Cannot:
- COROS's app and its sync, a real watch run, Health waking the app: the phone;
- Health's own Apps row under Privacy (Mario's phone, 2026-11-29); whether the simulator's Health lets access be
  turned off is not known, so the warning row may only be read with no data at all;
- Garmin, an Apple Watch.

## G. The one call

**Build the setup for COROS alone, and add the other watches once each is checked on a phone?** Recommended: yes.
COROS is the one watch whose name in Health is proved, and the only one in use (the App Store is not yet intended,
2026-11-20). The pick screen keeps its title and its line, with COROS as its one choice, already picked, so the
other three come back as tiles with no new screen. Against: Amendment 3 shows four choices, and a runner with an
Apple Watch would find no way in until then.

**Mario, 2026-12-05: "Yes, COROS alone".** Recorded in `docs/decisions/watch-import.md` (D292 Amendment 3: COROS
alone for the first build). The build's prompt is section H.

## H. The build's prompt (for the Fable chat)

```
Model: Fable 5.2, high effort. This chat builds; the measure and the ruling are done.

The React Native migration, phase 4: the watch import's guided setup (D292 Amendment 3 with its corrections of 2026-11-29 and "COROS alone for the first build", docs/decisions/watch-import.md). The measure is tests/measure/watch-import_guided-setup.md: read sections C to F, do not measure again. Record nothing first; ask me for no phone report.

0. Session start in your own worktree on chat/watch-setup. node tools/claims.mjs. No version, no bump: index.html does not move.

1. Build, in frontends/native/src/watch-import/ unless named:
- watch-setup-model.ts: every word below as typed; APP_NAME = 'IA Next'; the watch, COROS alone (name 'COROS', the store's WATCH_SOURCE); answerOf(check), checklist(asked, check), inviteShows(health, since, asked, hidden).
- watch-check.ts: checkWatch(health, source, now) -> { found, any }. Window: the phone's midnight WATCH_WINDOW_DAYS before now, to now, not bounded by the day connected. found = health.runs() matched with core's watchReads(run, source, ''). any = found runs of any app, else health.moved(). runs() null = { found: 0, any: false }. Writes nothing.
- health-bridge.ts, additions only: moved(from, to): queryQuantitySamples(distance, { filter: { date: { startDate, endDate } }, unit: 'm', limit: 1 }), true when it hands one back, false on a throw.
- watch-store.ts, additions only: hideInvite / inviteHidden on a key of its own, ia_watch_invite = '1'. ia_watch is not touched.
- setup-context.ts: open(from: 'week' | 'bugs'), check, hidden, hide. App provides it.
- WatchInvite.tsx: the card. ThisWeek.tsx gains one import and one line above <CardContext.Provider value={cardShell}>.
- WatchSetup.tsx: a cover over the whole screen (absoluteFill, accessibilityViewIsModal, as Wizard.tsx). Opens on Steps until set up (since and iOS asked), else on the Checklist. Step 1's Allow and the Checklist's Allow call App's allowHealth; refused says "Health did not open. Try again." (WATCH_COPY.refused). I did it runs the check, then shows Step 3. Done closes.
- your-watch-model.ts and YourWatch.tsx: the Allow button and its busy state go; one Opt, "Set it up" until set up, then "Open", which calls open('bugs'). watchBlock(state, asked, check) hands back { note, button, runs }. onAllow and say leave YourWatch's props; Bugs.tsx's one Your watch line drops them.
- App.tsx, additions only: the provider around the root, the cover's state and element beside the wizard's, the check run beside each readHealth() call and on Check again, kept in memory. Its watch lines as they stand are not edited.
Out: Garmin, Apple Watch, Another watch; any Open the COROS app or Open Health button; core; the native modules; app.config.js. core/src/gps/track.ts and tests/measure/gps-recording_* belong to chat/gps-field-tests.

2. The words (Amendment 3, its corrections, the preview; {n} singular "1 run"):
- Card: overline "Your watch"; "Run with your watch"; "Your runs can fill in here by themselves. Set it up once. It takes two minutes."; "Set it up"; "Not now" (hides it for good).
- Pick: "Run with your watch."; "Record the run on your watch. It fills its run card here by itself."; "Which watch?"; one tile "COROS", small "Through Apple Health", picked; "Next".
- Top bar of each step: "Back", "Step 1 of 3" (2, 3), three bars, the step's and those before it filled.
- Step 1: "Let The Asylum read your runs."; "iOS asks you once. Turn on all three, then tap Allow."; chips "Workouts", "Walking + Running Distance", "Workout Routes"; "We read runs only. Nothing is written to Health."; "Allow".
- Step 2: "Send your runs to Health."; "This part happens in the COROS app."; numbered rows "Open the COROS app", "Profile", "Settings", "3rd Party Apps", "Data Sync", "Apple Health"; "Turn on" with chips "Workouts", "Walking + Running Distance"; "Then tap Allow. Come back here when you are done."; "I did it".
- Step 3, found > 0: mark ok; "You're set."; "Found {n} runs from COROS in the last 30 days."; "Your next run fills its run card by itself."; "Done".
- Step 3, found 0 and any: mark wait; "Almost there."; "Health is open to us. Nothing from COROS is in it yet."; "Sync your watch in the COROS app. Your next run shows up after that."; "We check again each time you open the app."; "Check again", "Done for now".
- Step 3, nothing: mark wait; "No runs in Health yet."; "Run once with your watch and let it sync. Then check again."; "Turned access off? Open Health. Tap your picture. Under Privacy, tap Apps, then IA Next. Turn on Workouts." (APP_NAME); the same hint and buttons.
- Checklist: "Your watch"; "Three things, once. Each one ticks itself."
  Row "The Asylum can read Health": not asked: "iOS asks you once." with an "Allow" pill; asked, nothing: warn, "We asked. We see no runs at all. Turned access off? Open Health. Tap your picture. Under Privacy, tap Apps, then IA Next. Turn on Workouts."; else ok, "Runs from your phone and your watch."
  Row "COROS sends runs to Health": found: ok, "{n} runs found in the last 30 days."; else "Not yet. It takes a minute in the COROS app." with a "How" pill ("Hide" when open) that shows Step 2's rows and chips.
  Row "Runs fill their cards": found: ok, "Your next run lands on its run card."; else "Once the two above are done."
  Foot: asked "Checked just now. We check each time you open the app."; not asked "Start with the first one." Buttons: "Check again" when asked and not found; "Done".
- Block line: not set up "Not set up. Runs from your watch can fill your run cards by themselves."; set up "COROS through Apple Health." then " {n} runs found. Checked just now." when the check found some, else " Waiting for your first run." when no run is listed, else nothing. The listed runs stay as built.

3. Tests (CLAUDE.md Test layout, Proof for new work), every oracle typed by hand:
- tests/unit/native-watch-setup.test.ts: the words of section 2 as one typed object; APP_NAME equals app.config.js's name; answerOf for { 6, true }, { 1, true } ("Found 1 run from COROS in the last 30 days."), { 0, true }, { 0, false }, and a null read; the Checklist's three rows, foot and buttons for not asked, asked with nothing, almost, found 6; watchBlock for never connected, connected but iOS not asked, set up with nothing, a found check of 6 and of 1 with runs listed, a check of 0 with runs listed; inviteShows over (health, since, asked, hidden) with no Health, set up, hidden and shown; hideInvite writes ia_watch_invite '1' and no other key; checkWatch with a stand-in Health at new Date(2026, 11, 5, 14, 0): it asks from new Date(2026, 10, 5) to that instant, counts a 'coros ' workout as COROS and a 'Health' one as not, asks moved() only when no run came back, and writes nothing; moved() asks the distance type with limit 1 in the window and answers false on a throw; the wiring as source regexes.
- tests/integration/native-watch-setup.test.ts: a test phone (tests/support/stored-state.ts, Phone) through the beta's launch: the card shows on a fresh store, is gone after Not now and a relaunch, and is gone once allowWatch has run with a stand-in Health; the setup's own calls (allowWatch, checkWatch, hideInvite) with a stand-in Health that answers found 6 write ia_watch as allowWatch does, ia_watch_invite only on Not now, and leave every other key byte equal.
- Changed: tests/unit/native-watch-import.test.ts, the four watchBlock assertions (lines 488, 490, 491, 493) and the five wiring assertions (565, 595, 597, 599, 600), each to the new block. The integration file's .runs assertions stay.
- Previous release: the two new files cannot load there (git cat-file -e on watch-setup-model.ts); each changed assertion is red on the previous tree (tools/tree-at.mjs).

4. The look, on the simulator (CLAUDE.md Native): save the store aside before the first npm run sim-ios. The reference is docs/design/watch-setup.html, its words corrected by section 2: open it in the simulator's Safari at the phone's width and read both screenshots' text bands. Palette tokens map one to one (surface, surface2, accent and onInk for ink, muted, border, signal for warn, run for ok); the beta's own faces. Shapes from the preview's CSS: cards radius 22, padding 16; title 28/800; line 15, muted 14; buttons full width, pill, 16/700; step bars 22 x 4; numbered circles 24; chips 13/600; checklist rows 15/700 over 13 muted, status circle 26. Read every screen against it before the first change, fix in one build, look at each at its top and at its end, in both palettes. The three answers: nothing on a fresh Health; almost with a running workout added by hand in the simulator's Health app while the store reads COROS; found with the store told to read Health (tests/measure/native-watch-import_seed.ts --source Health). Put the store back and name both hashes. Write the look to tests/measure/native-watch-setup_look.md.

5. Breaks, after the look: tests/measure/native-watch-setup_breaks.mjs on native-watch-import_breaks.mjs's runner (--check, --only, --file, --part k/n --json, --merge), a break per rule of the new files and the added lines. Before it runs: the whole of tests/unit and tests/integration, and --check on every older list. In native-watch-import_breaks.mjs, the 27 breaks on watchBlock's two lines, YourWatch.tsx and Bugs' line are pointed at the code with their rule kept, or replaced in place where the rule is gone, and run with --only; count them in the report. New list: --part 0/4 alone first, close what it lets through, then the other three parts in three copies at once, no simulator build beside. A break that turns nothing red is read before a test is written for it.

6. The decision file: the build's entry under D292 (what is built, the readings his to overrule, the tests, the proof, the look, not yet seen: the phone). The handoff's section 12 line. Commit on the branch, docs and code together. Push only when I say.

Rules: no subagents. What is read off my backup or my Health data reaches a tracked file as counts only. No secret is handled or asked for in chat. Ask me one thing at a time, in one plain sentence. I read on my phone: keep every message short and plain, and put the one ask last.
```
