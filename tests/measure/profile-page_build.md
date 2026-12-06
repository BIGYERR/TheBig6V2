# The Profile page, measured before its build (D298 P-PROFILE, layout A)

Post-v0.263.0, 2026-12-05, `chat/profile-brief`. Read only: no file of the app, core or the tests changed. Read
against `dev` 8204a45: D298 (`docs/decisions/profile-page.md`), the mockup (`docs/design/profile-page.html`, layout
A), the first measure (`tests/measure/profile-page_rows.md`), and the beta as the guided setup left it
(`frontends/native/src/App.tsx`, `bugs/`, `watch-import/YourWatch.tsx`, `setup-context.ts`, `WatchSetup.tsx`,
`WatchInvite.tsx`). Nothing of Mario's backup or Health data was read.

Session start: `ia-version` 0.263.0 on disk, `dev`, `main` and live; pull request 97 (main abd580b, run 47598828557,
IA Next 140 processed) and his word on 140 ("all good") are on `dev` (8204a45, 984ba59, handoff section 12); the unit
and integration run 135 files, 3,082 passing and 2 skipped; `node tools/claims.mjs`: next free D-code D330, highest
version 0.263.0, nothing held ahead of `origin/dev`.

## A. D298 piece by piece against the code

| # | D298 | The beta today | What the build does |
|---|---|---|---|
| 1 | The tab reads **Profile** with the **user** mark | `App.tsx` 442: `label="Bugs"`, `<Bug color={c} />` (a hand drawn Svg in `this-week/marks.tsx` 116) | that one line: the label and the mark; `User` added to `marks.tsx` from `icons.ts`'s `user` path |
| 2 | Profile: top bar, **The Asylum** over **Profile**, a round **Settings** button with the **sliders** mark | `Bugs.tsx` 132 to 136: **The Asylum** over `W.title` (**Report a Bug**), no button | the name from a new word; the button added beside, `Sliders` added to `marks.tsx` |
| 3 | **Your watch** first | `Bugs.tsx` 150: after the report, above Look | the line moves above the report, its text unchanged |
| 4 | The report as today, under a small label **Report a bug** | `Bugs.tsx` 139 to 148, no label | a label added above the intro; the report's lines unchanged |
| 5 | Settings: back button **Profile**, the name **Settings**, Look, Your data, **For testing**, Engine, the Run recorder, the label | all on the one page today (151 to 176) | the same lines, unchanged, drawn on the second page; a back pill, the name and the group label added; `ChevronLeft` added to `marks.tsx` |
| 6 | Cold start with no program opens **Programs** | `bugs-screen.ts` 119 `firstTab`: `storedProgram ? 'week' : afresh ? 'home' : 'bugs'`; `firstScreen` (`bugs-writes.ts` 44) reads it | `firstTab` hands back `storedProgram ? 'week' : 'home'`; `firstScreen` and `App.tsx` 117 unchanged |
| 7 | The page and Settings keep what Bugs keeps; which of the two was open is kept | `BugsState` (`Bugs.tsx` 39 to 40): the report, the file waiting, the engine check, held by the shell for its life (`App.tsx` 112) | `BugsState` gains `page: 'profile' \| 'settings'`, made `'profile'`; a load starts the shell afresh and the page with it, as the rest |

Read with it:
- **Which page a tap on the Profile tab shows.** D298 keeps the page across a visit to another tab. A tap on the tab
  while it is open is not ruled: the build keeps the page as it stands (no line of `go` in `App.tsx` changes). iOS's
  own tabs go back to the root on that tap; a reading his to overrule.
- **The Run recorder** opens over the whole screen from Settings (`bench`, `App.tsx` 124) and closes back onto Settings,
  since the page is kept.
- **The engine check** runs on while Profile is shown: its state lives in `BugsState.engine`, not in the screen.
- **Names in code stay** (the session's call, recorded): the tab's key `'bugs'`, `tab-bugs`, `bugs-*` test ids,
  `Bugs.tsx`, `BugsState`, `SetupFrom 'bugs'` and `tabRefused`'s `'bugs'`. The athlete reads Profile; 6 unit test files,
  4 break lists and a support file name those ids, and none of it is read on the screen. A comment at the tab says so.
- **One word outside the page names the tab.** `this-week/week-screen.ts` 99, `PLAN_CHANGE_FAILED`: "A plan change
  failed to apply. Flag it in Bugs." This Week, the deck, the session sheet and the program list say it in the beta.
  With no Bugs tab it points nowhere. The session's reading, his to overrule: **"A plan change failed to apply. Flag it
  in Profile."** in the beta, one word changed; today's app and the page keep theirs (`program-manage.ts` 22).
- No other word the beta draws names Bugs (grep over `frontends/native/src` and `core/src`, comments left out).

## B. Your watch: the Bugs row today, the card D298 asks for

Today (`YourWatch.tsx`, the guided setup's): a row of `bugs/rows.tsx` (a rule above, the 13 point label **Your
watch**, the one state line at 12, the runs listed, a full width outline pill **Set it up** or **Open**).
`watchBlock` (`your-watch-model.ts`) hands back `{ note, button, runs }`; `note` is the state in one line: "Not set
up. Runs from your watch can fill your run cards by themselves." or "COROS through Apple Health." then " 6 runs
found. Checked just now." or " Waiting for your first run.".

D298 item 2: "Your watch, first, as the read session builds it and the guided setup completes it (the preview's look:
a card, its label, its state line, Set it up or Open)". The mockup's card (`profile-page.html` `.card`): the surface
ground, 22 at the corners, 16 inside, 8 between; the label in small capitals (11, bold, 0.07em, as `WatchInvite.tsx`'s
`over`); the line at 13 on 1.45; an ink pill (12 by 18 inside, 15 bold) at the left, not full width.

**What the mockup adds that the ruling's words do not name** (the one call, section G):
- not set up: a title **Run with your watch** (18, 800) above the line;
- set up: a green dot before **COROS through Apple Health** (14, 600, ink, no full stop), and the count on a line of
  its own under it (**6 runs found. Checked just now.**);
- no runs listed (the mockup draws none; the block lists up to five).

What changes either way: the row becomes the card (`YourWatch.tsx`'s return and styles), the button an ink pill.
What does not: the runs listed and where each went (`r.head`, `r.where` lines kept as they are), one button that opens
the setup (`setup.open('bugs')`), `const b = watchBlock(readWatch(store), asked, setup.check);`, the setup, the check,
the card on This Week, `ia_watch` and `ia_watch_invite`.

If the words stay as today (recommended): `watchBlock` does not change, and no model test moves. If the mockup's
extras are built: `watchBlock` hands back a title and a state line apart from the count, and 14 assertions move
(`tests/unit/native-watch-import.test.ts` 493, 495, 498 and 501; `tests/unit/native-watch-setup.test.ts` 234 to 257,
9 lines; `tests/integration/native-watch-setup.test.ts` 125), with 9 breaks on the model's words
(`native-watch-import_breaks.mjs` 457 to 460, 487, 494, 495; `native-watch-setup_breaks.mjs` 305 to 310).

## C. Files the build touches

New: `frontends/native/src/bugs/profile-parts.tsx` (the Settings button, the back pill and the group label, so few
lines are added to `Bugs.tsx`).

Changed:
- `App.tsx`: **two lines edited**, line 75 (`import { Bars, Bug, Calendar, Home }` becomes `Bars, Calendar, Home,
  User`) and line 442 (the tab: `label="Profile"`, `<User color={c} />`, its `id="tab-bugs"`, `on`, `onPress` as they
  are), and the comment at 113 that says a cold start opens Bugs. **Nothing is added at the root**: Settings lives
  inside the tab, so the shell's first and last lines (`return (` `<SetupContext.Provider value={setupShell}>`
  `<LiveContext.Provider value={shell}>`, and `onClose={() => setPop(null)} />}` `</View>` `</LiveContext.Provider>`
  `</SetupContext.Provider>` `);`) stay as they stand. The `<Bugs ... />` element (433 to 436) is not edited.
- `bugs/Bugs.tsx`: **lines edited**: 39 to 40 (`BugsState` and `newBugsState` gain `page`), 135 (`{W.title}` becomes
  the Profile word), the `<ScrollView` line (130) gains `key={state.page}` at its end, after
  `automaticallyAdjustKeyboardInsets`, so each page opens at its top and the text the tests read stays whole; the
  comment at 149 and the line at 150 move above the intro, their text and their 8 spaces unchanged. **Added beside**:
  the page's choice around the top bar (the Profile top, `testID="bugs-top"`, then the Settings top,
  `testID="settings-top"` with its own `onLayout` for the glow) and around the body's parts (`{state.page ===
  'profile' ? (<>` … `</>) : (<>` … `</>)}`), the Settings button in the Profile top (absolutely placed, 20 from the
  right, 18 from the foot), the **Report a bug** label, and the **For testing** label between Your data's `</Row>` and
  `<EngineCheck`. Every other line (the report 139 to 148, Look and Your data 151 to 173, Engine, the recorder and the
  label 174 to 176, `BarSpace`, the styles) keeps its text and its indent: the break lists read them with their
  leading spaces. The Profile branch comes first in the file, so today's order of the parts in the source holds.
- `bugs/bugs-screen.ts`: `firstTab` (119 to 121) and its comment (113 to 118); `PROFILE_WORDS` added; `title: 'Report a
  Bug'` leaves `BUGS_WORDS` (nothing reads it once the top bar says Profile; standing ruling 3).
- `watch-import/YourWatch.tsx`: the row becomes the card (section B); `Note`, `Opt`, `Row`, `Seg` imports go.
- `this-week/marks.tsx`: `User`, `Sliders`, `ChevronLeft` added (Svg, stroke 2, the paths of `core/src/engine/icons.ts`
  `user`, `sliders`, `chevronLeft`); `Bug` removed (nothing draws it; no test names it).
- `this-week/week-screen.ts` 99: one word (section A).

Not touched: `your-watch-model.ts` (if the words stay), `setup-context.ts`, `WatchSetup.tsx`, `WatchInvite.tsx`,
`bugs-writes.ts`, `rows.tsx`, `EngineCheck.tsx`, `RunRecorder.tsx`, `program-list/`, core, the native modules,
`app.config.js`, today's app (`frontends/app`) and the page. No version.

## D. Older tests and break lists that name those lines

Counted by grep over `tests/unit`, `tests/integration`, `tests/support`, `tests/sweeps` and the 18 lists under
`tests/measure` (`*_breaks.mjs`). `App.tsx` is named by 20 unit test files and 15 lists, `Bugs.tsx` by 6 unit test files
and 4 lists (`native-bugs-tab`, `native-live-bar`, `native-run-recorder`, `native-watch-import`).

**The shell's first and last lines** (the guided setup's brief missed two of these): 4 assertions, none moves, since
nothing is added at the root. `tests/unit/native-live-bar.test.ts` 195 and 196 hold the return's first three lines and
its last five; `tests/unit/native-watch-setup.test.ts` 383 and 384 hold the two providers' first and last lines. Two
breaks name the providers' lines (`native-live-bar_breaks.mjs` 385, `native-watch-setup_breaks.mjs` 435) and stay. A
build that added anything at the root would turn all four red.

Assertions that change, with the words staying: 9, and 3 rows of a table:
- `tests/unit/native-bugs-tab.test.ts`: the first tab table (296 to 298, 3 rows read `'bugs'` and become `'home'`);
  311 (`afresh ? 'home' : 'bugs'` becomes `'home'`); 338 (`newBugsState`'s line); 47 (the typed `BUGS_WORDS`, `title`
  out); 461 (today's order of the parts, which held Look to the label after the report: split into Profile's order
  and Settings').
- `tests/unit/native-watch-import.test.ts`: 600 (Your watch after the report and above Look becomes above the
  report), 603 (the row and its note) and 606 (the outline pill in its `Seg`) become the card's.
- `tests/unit/native-this-week.test.ts` 89 and `tests/unit/native-program-list.test.ts` 302: the toast's word.

Assertions that stay because the build keeps their text: `native-bugs-tab` 326 (`firstScreen` in the shell), 335 to
340 but 338, the order of scroll, top and body (475), the one scroll, every style line; `native-live-bar` 180 (the
tab's room); `native-run-recorder` 831 and 832 (Engine, the recorder, the label in order); `native-deck-logging` 434;
`native-progress` 552 (`id="tab-bugs"` last in the bar); `native-shell` 159 to 165; `native-watch-import` 570, 604,
609 and 610.

Breaks whose text the build changes (11), each pointed at the code with its rule kept, or replaced in place where the
rule is gone, and run with `--only`:
- `native-bugs-tab_breaks.mjs`: 152 and 153 (`FIRST`, line 56: 153's rule, a cold start after a load opens Bugs, is
  gone and is replaced in place by "a cold start with no program opens Bugs"), 189 (the title word, now
  `PROFILE_WORDS`), 278 (`newBugsState`).
- `native-watch-import_breaks.mjs`: the 7 on the row and its pill (503 to 507, 510, 512). The 6 on `Y_READ`, the run
  lines and the context (500 to 502, 508, 509, 511) and the 4 on Bugs' Your watch line (588 to 591, `B_BLOCK`, its 8
  spaces kept) stay.
- Stay: `native-bugs-tab` 230 (Engine above Look), 242, 243, 270, 274 to 277; `native-run-recorder` 310, 311;
  `native-live-bar` 411 (`BarSpace`); `native-program-list` 119 and 125.

The whole of `tests/unit` and `tests/integration` and `--check` on every older list run as soon as the first wiring
compiles (CLAUDE.md, Engineering invariants); the counts above are what that run should find.

## E. What the simulator can and cannot show

Can (a build signed to run locally, `npm run sim-ios`; the store saved aside before the first build):
- the bar: four tabs, **Profile** with the user mark, on and off, both palettes;
- Profile at its top and its end: the top bar with the Settings button, the card in both states (not set up on a
  fresh store; set up with the store told to read Health, `tests/measure/native-watch-import_seed.ts --source Health`,
  as the read's look did), **Report a bug**, the report;
- Settings: the back pill, the name, Look, Your data, **For testing**, Engine, the Run recorder (the simulator's build
  holds the GPS module), the label; the button and the back each way; Settings kept across a visit to This Week; the
  recorder opened from Settings and closed back onto it;
- the cold start on Programs: the store moved aside, the app launched on none, the saved store put back (both hashes);
- the toast's word is a test's, not the simulator's (it needs an overlay that fails).

Cannot: Health on his phone, COROS, VoiceOver's reading of the button (a test holds `accessibilityLabel`), his own
programs.

**The reference for the look.** Today's app has no Profile, so the new parts are read beside the mockup drawn by
WebKit: `docs/design/profile-page.html`, layout A, its chrome taken away, the beta's faces, at the phone's width in the
simulator's Safari (as `tests/measure/native-watch-setup_reference.py` did for the setup). The mockup's phone puts the
top 62 down; the beta reads the inset. The unchanged parts (the report, the rows, the label) keep today's sizes, which
their tests hold; the mockup's report row (8 between its parts) is drawn for the layout, not for its sizes. Lines are
read with `native-watch-setup_bands.py`; the top bar's name and button, and the back pill's mark and word, stand side
by side and are read with `native-live-bar_parts.py`.

## F. The values the build carries

- Words (`PROFILE_WORDS`, `bugs-screen.ts`): `title: 'Profile'`, `settings: 'Settings'` (the page's name and the
  button's VoiceOver label), `back: 'Profile'`, `report: 'Report a bug'`, `testing: 'For testing'`. The tab's label
  `Profile` in `App.tsx`, as the other three.
- The Settings button (`.gear`): 42 by 42, 21 round, the surface ground, the sliders mark at 20 in ink;
  `accessibilityRole="button"`, `accessibilityLabel` the settings word.
- The back pill (`.backb`): the surface ground, round, 8 above and below, 8 at the left, 14 at the right, the
  chevron at 20 and **Profile** at 14 bold in ink, 2 between, at the top inset.
- Settings' name (`sub`): the screen's face at 34 on 38, 10 above, 16 under, the glow behind it as on Profile.
- **For testing** (`.group`): 11, bold, in capitals, 0.07em apart, muted, 18 above it besides the body's gap.
- **Report a bug** (`.row .rl` with `padding-top: 4px`): the rows' label (13, bold, muted), 4 above, 8 to the intro.
- The card: section B.

## G. The one call

**Should the Your watch card on Profile keep today's words, one line, or add the mockup's title and green dot?**
Recommended: keep today's words. D298 names the card as "a card, its label, its state line, Set it up or Open", and
the line is D292 Amendment 3's, tested and seen on his phone on 140. The card on This Week already says **Run with your
watch**, so the title would say it twice for an athlete who has not set it up. Keeping it costs no model change and
moves no model test. Against: the mockup he picked layout A on shows the title and the dot, so the phone will read a
little plainer than the mockup.

**Mario, 2026-12-05: "Today's words".** Recorded in `docs/decisions/profile-page.md` (D298: the card keeps
today's words). `watchBlock` and `your-watch-model.ts` do not change. The build's prompt is section H.

## H. The build's prompt (for the Fable chat)

```
Model: Fable 5.2, high effort. This chat builds; the measure and the ruling are done.

The React Native migration, phase 4's last session: the Profile page (D298 P-PROFILE, layout A, with "the card keeps today's words", docs/decisions/profile-page.md). The measure is tests/measure/profile-page_build.md: read sections A to F, do not measure again. Record nothing first; ask me for no phone report.

0. Session start in your own worktree on chat/profile-page. node tools/claims.mjs. No version, no bump: index.html does not move.

1. Build, in frontends/native/src unless named. Names in code stay: the tab's key 'bugs', tab-bugs, the bugs-* test ids, Bugs.tsx, BugsState, SetupFrom 'bugs'. The athlete reads Profile.
- App.tsx, two lines and one comment: line 75 imports Bars, Calendar, Home, User (Bug goes); line 442 the tab reads label="Profile" with <User color={c} />, its id, on and onPress as they are; the comment at 113 says a cold start with no program opens Programs. Nothing is added at the root, and the <Bugs ... /> element is not edited.
- bugs/bugs-screen.ts: PROFILE_WORDS added; title leaves BUGS_WORDS; firstTab(store, afresh) returns storedProgram(store) ? 'week' : 'home', typed 'week' | 'home', its comment to match. firstScreen and bugs-writes.ts are not edited.
- bugs/Bugs.tsx: BugsState gains page: 'profile' | 'settings', newBugsState makes 'profile'. The <ScrollView testID="bugs-scroll" ...> line gains key={state.page} at its end. The top bar: the Profile top (testID="bugs-top", the Profile word in place of {W.title}, the Settings button added, absolutely placed 20 from the right and 18 from the foot) or the Settings top (testID="settings-top", its own onLayout for the glow, the back pill at the top inset, then the Settings name). The body: {state.page === 'profile' ? (<> ... </>) : (<> ... </>)} inside <View testID="bugs-body" style={s.body}> and after its Glow. Profile: the Your watch comment and line (their text and 8 spaces unchanged), the Report a bug label, then the report's lines 139 to 148 as they are. Settings: Look and Your data (151 to 173) as they are, the For testing label, then Engine, the recorder and the label (174 to 176) as they are. The Profile branch comes first in the file. Every line not named here keeps its text and its indent: the break lists read them with their leading spaces. The button sets state.page = 'settings' and draws; the back sets 'profile' and draws; the page is read from the state, never kept by the screen.
- bugs/profile-parts.tsx, new: SettingsButton, BackPill, Group (section F's shapes).
- this-week/marks.tsx: User, Sliders, ChevronLeft added (Svg, stroke 2, the paths of core/src/engine/icons.ts user, sliders, chevronLeft); Bug removed.
- watch-import/YourWatch.tsx: the row becomes the card (section B): <View testID="watch-row"> on the surface ground, 22 round, 16 inside, 8 between; the label in small capitals as WatchInvite.tsx's over; <Text testID="watch-note"> with {b.note} at 13 on a line WebKit lays at 18, muted; the runs' two lines as they are; one ink pill, <Pressable testID="watch-open"> with {b.button}, onPress setup.open('bugs'), 12 above and below and 18 at the sides, 15 bold, at the left. const b = watchBlock(readWatch(store), asked, setup.check); and the context line stay as they are. Note, Opt, Row and Seg leave its imports.
- this-week/week-screen.ts line 99: PLAN_CHANGE_FAILED = 'A plan change failed to apply. Flag it in Profile.'
Out: your-watch-model.ts and watchBlock (the words stay, section G); the setup, the check, the card on This Week; a tap on the open Profile tab going back to Profile (the page is kept on every tap); core; the native modules; app.config.js; today's app and the page. core/src/gps/track.ts and tests/measure/gps-recording_* belong to chat/gps-field-tests.

2. The words, typed out:
- The tab: "Programs", "This Week", "Progress", "Profile", in that order.
- PROFILE_WORDS: title "Profile"; settings "Settings" (the Settings page's name and the button's accessibilityLabel, accessibilityRole "button"); back "Profile" (the back pill's word, accessibilityRole "button"); report "Report a bug"; testing "For testing".
- The Profile top: "The Asylum" over "Profile". The Settings top: the back pill "Profile", then "Settings".
- Your watch, as today: label "Your watch"; the line "Not set up. Runs from your watch can fill your run cards by themselves." until set up, then "COROS through Apple Health." with " 6 runs found. Checked just now." ({n}, "1 run"), or " Waiting for your first run." with no run listed; the button "Set it up", then "Open".
- Every other word on both pages as today (BUGS_WORDS, OWN_COPY, the Engine and recorder rows, the label).

3. Tests (CLAUDE.md Test layout, Proof for new work), every oracle typed by hand:
- tests/unit/native-profile.test.ts: PROFILE_WORDS as one typed object, and BUGS_WORDS holds no title; the bar's four labels in order and the fourth drawn with <User color={c} />, with no Bug left in App.tsx or marks.tsx; the three marks' paths typed from icons.ts; firstTab over a table (a program, either start: 'week'; none at a cold start: 'home'; none after a load: 'home'; a pointer to an archived program: 'home'), the read writing nothing; firstScreen clearing a pointer that leads to none on both starts and answering 'home'; newBugsState().page 'profile', and two makes share nothing; Profile's order in the source (bugs-top, the Profile word, the Settings button, Your watch, Report a bug, the intro, the field, Send, the status line, the context note) and Settings' order (settings-top, the back pill, Settings, Look, Your data, For testing, Engine, the recorder, the label), each branch holding none of the other's parts; the button and the back setting state.page and drawing; no useState of a page in Bugs.tsx; the scroll keyed by the page; the card's shapes and wiring (section B and the words above), no Row and no Opt in YourWatch.tsx; section F's values; PLAN_CHANGE_FAILED's words.
- tests/integration/native-profile.test.ts: test phones (tests/support/stored-state.ts, Phone) through the beta's start: firstScreen on a fresh store and on each phone with its program archived answers 'home' at a cold start and after a load, a phone with a program answers 'week', and every key stays byte equal but a pointer to no program, cleared as today; the program list's report, told an overlay failed, says the new words once.
- Changed, each to the new rule: tests/unit/native-bugs-tab.test.ts, the first tab table's 3 rows (296 to 298), 311, 338, 47 and 461 (split into Profile's order and Settings'); tests/unit/native-watch-import.test.ts 600, 603 and 606; tests/unit/native-this-week.test.ts 89; tests/unit/native-program-list.test.ts 302. The four assertions of the shell's first and last lines (native-live-bar 195 and 196, native-watch-setup 383 and 384) do not change: if one goes red, the build added something at the root, and that is undone.
- Previous release: the new files read source files, so each of their tests runs on the previous tree (node tools/tree-at.mjs <previous> <scratch>/prev <the two files>) and must be red there; each changed assertion is red there too. Name both counts.

4. The look, on the simulator (CLAUDE.md Native): save the store aside before the first npm run sim-ios. The reference is docs/design/profile-page.html, layout A, its chrome taken away (as tests/measure/native-watch-setup_reference.py did for the setup), the card's words today's (section G), the beta's faces, at the phone's width in the simulator's Safari: write tests/measure/native-profile_reference.py. Read the new parts against it (the bar, the Profile top and its button, the card, Report a bug, the back pill, Settings' name, For testing) with native-watch-setup_bands.py, and the parts side by side (the name and the button, the chevron and Profile) with native-live-bar_parts.py. The unchanged parts keep today's sizes, which their tests hold. Read every screen before the first change, fix in one build, look at each at its top and its end, in both palettes. Show: the card not set up on a fresh store and set up with the store told to read Health (tests/measure/native-watch-import_seed.ts --source Health); the button and the back; Settings kept across a visit to This Week; the Run recorder opened from Settings and closed back onto it; the cold start on Programs with the store moved aside. Put the store back and name both hashes. Delete any run added to the simulator's Health. Write the look to tests/measure/native-profile_look.md. Shut the simulator down before the 60-second check.

5. Breaks, after the look: tests/measure/native-profile_breaks.mjs on native-watch-import_breaks.mjs's runner (--check, --only, --file, --part k/n --json, --merge), a break per rule of the new and changed lines. Before it runs: the whole of tests/unit and tests/integration, and --check on every older list. The 11 older breaks whose text the build changes (section D: native-bugs-tab 152, 153, 189, 278; native-watch-import 503 to 507, 510, 512) are pointed at the code with their rule kept, or replaced in place where the rule is gone (153), and run with --only; count them in the report. New list: --part 0/4 alone first, close what it lets through, then the other three parts in three copies at once, no simulator build beside. A break that turns nothing red is read before a test is written for it.

6. The decision file: the build's entry under D298 in docs/decisions/profile-page.md (what is built, the readings his to overrule: the page kept on a tap of the open tab, Flag it in Profile, the names in code; the tests, the proof, the look; not yet seen: the phone). MIGRATION.md: phase 4's last session built. The handoff's section 12 line. Commit on the branch, docs and code together. Push only when I say.

Rules: no subagents. What is read off my backup or my Health data reaches a tracked file as counts only. No secret is handled or asked for in chat. Ask me one thing at a time, in one plain sentence. I read on my phone: keep every message short and plain, and put the one ask last.
```

