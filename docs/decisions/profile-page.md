# Profile page: the beta's Bugs tab becomes Profile, with Your watch first and a settings button

## D298 P-PROFILE: the Profile page (ruled by Mario 2026-11-29)

- **Date:** 2026-11-29, Post-v0.263.0. **Ruled by:** Mario, one call at a time, on the measure
  (`tests/measure/profile-page_rows.md`) and the mockup (`docs/design/profile-page.html`, published at
  https://claude.ai/artifact/NPTSPjrUyyfsBam49GN4dM). **Amends:** nothing; it builds Mario's word of 2026-11-22 (the
  Bugs page becomes the Profile page with a settings button, Your watch first, above Engine and Backup) and the cut of
  2026-11-29 (`docs/decisions/watch-import.md`, the build cut in two; `MIGRATION.md` section 6 decision 18). Only the
  Expo app (`frontends/native`) changes: today's app keeps its Bugs tab, and the page does not move. **Shipped:**
  Post-v0.263.0, built in the Expo app with no version, 2026-12-05 (`chat/profile-page`; the last entry of this file).
- **The measure, in short.** The beta's Bugs page draws 7 rows today: the bug report (tester), Look and Your data
  (athlete), Engine (developer), the Run recorder (tester), the build's label; Your watch is the eighth, to come. By
  the stylesheet's arithmetic the report fills the first screen and Your data's buttons fall under the tab bar. With no
  program, a cold start opens Bugs, a rule from before the beta could build a program. The icon set already holds
  **user** and **sliders**. Amendment 3's taps hold on Mario's phone after the iOS update: Health's picture, then Apps
  under Privacy; COROS's Profile, **Settings** (not Setting), 3rd Party Apps, Data Sync, Apple Health.

### Call 1: the athlete's own numbers stay off Profile (Mario, 2026-11-29)

- **Asked:** whether Profile should hold the athlete's own numbers that every program reads (bodyweight, mile time,
  lifts). Recommended: leave them off in this build. Each program keeps the mile time its wizard was given, and
  `buildProgram` reads it from that program's cfg; a second copy on Profile could disagree with it, so either old
  programs ignore Profile or they change under the athlete and the frozen weeks break. The lifts already come from
  what is logged (`ia_exw_`). Numbers that feed programs are new behaviour and need a measure and a ruling of their
  own; phase 4 builds what today's app does, and Your watch. Against: a Profile page with no stats on it can feel
  thin.
- **Mario:** "leave them off". **Ruled:** the Profile page holds no bodyweight, mile time, lift or other number a
  program reads, and nothing it holds changes what a program prescribes. Stats on Profile, if ever, are a ruling of
  their own after the migration.

### Call 2: the layout, A, Gear for settings (Mario, 2026-11-29)

- **Asked:** one of three layouts on the mockup. A (recommended): Profile holds Your watch and the bug report, a
  settings button holds Look and Your data, then the test tools under For testing. B: Profile holds everything an
  athlete changes, the button only the test tools. C: Profile holds Your watch and a Report a bug row that opens the
  form as a sheet. For A: Your watch and the report both on the first screen, athlete settings and test tools apart,
  nothing a tester uses more than one tap away, and the shape of COROS's own Profile (Settings one tap in). Against:
  the report fills half the page for an athlete who never sends one.
- **Mario:** "A". **Ruled.**

### What changes (the Expo app only)

1. **The tab.** The fourth tab reads **Profile** with the icon set's **user** mark (`core/src/engine/icons.ts`), in
   place of **Bugs** and the bug mark. Its place in the bar does not move.
2. **The Profile page**, top to bottom:
   - the top bar as today's (**The Asylum** over the screen's name), the name **Profile**, and at its right a round
     button with the **sliders** mark, labelled **Settings** for VoiceOver, which opens the Settings page;
   - **Your watch**, first, as the read session builds it and the guided setup completes it (D292 Amendment 3, the
     preview's look: a card, its label, its state line, **Set it up** or **Open**);
   - the bug report as today draws it, words and behaviour unchanged, under a small label **Report a bug**.
3. **The Settings page**, opened by the button, with a back button **Profile**, the name **Settings**, then the rows
   as the beta draws them today, unchanged in words and behaviour: **Look**, **Your data** (with D289's line until the
   cutover), then a small group label **For testing** over **Engine**, the **Run recorder** (where the build holds the
   GPS module, as today) and the build's label at the foot.
4. **The cold start.** With no program, the app opens on **Programs**, as today's app does, in place of this tab
   (`firstTab` and `firstScreen`): the beta builds programs since row 6, and Load a backup stays three taps away
   (Profile, Settings, Load a backup). After a backup is loaded it opens as it does now. A program still opens This
   Week.
5. **What the tab keeps.** The page and Settings keep what the Bugs tab keeps today while another tab is open (the
   report being typed, the file waiting on its question, the engine check running). Which of the two pages was open
   is kept too, so a visit to another tab comes back to Settings if it was left there.

### Does not change

- Today's app (`frontends/app`) and the page: their Bugs tab, its words and its rows.
- Every row's words and behaviour (the report, Look, Your data, Engine, the Run recorder, the label), D261, D264,
  D286, D289, D297 and D267 as ruled. Nothing writes a key it does not write today.
- What a program prescribes (call 1): the page holds no number a program reads.

### Expected values (for the build's tests, typed from this ruling)

- The bar's four labels in order: **Programs**, **This Week**, **Progress**, **Profile**.
- Profile's order: top bar with **Profile** and the Settings button, **Your watch**, **Report a bug**. Nothing else.
- Settings' order: **Look**, **Your data**, **For testing**, **Engine**, **Run recorder** (with the GPS module only),
  the build's label.
- `firstTab` with no program at a cold start: **home** (Programs); after a backup loaded: **home**; with a program:
  **week**.

### The case against

- The report fills half the page for an athlete who never sends one; C would have kept the page to Your watch.
- Settings is one more page to build and test, with its own back button and its own kept state.

### Build order

After the watch import's read (which puts the plain Your watch block on the Bugs page) and its guided setup
(Amendment 3 whole), as its own session (`MIGRATION.md` section 6 decision 18, amended 2026-11-29).

## D298: the card keeps today's words, and the build measured and briefed (Mario, 2026-12-05)

- **Date:** 2026-12-05, Post-v0.263.0, `chat/profile-brief`. **Ruled by:** Mario, on the session's recommendation.
  No new D-code. **Amends:** item 2's Your watch (the card's words). **Measure:** `tests/measure/profile-page_build.md`
  (the build's prompt is its section H). **Shipped:** Post-v0.263.0, built with the page, 2026-12-05 (the next entry).
- **The finding.** D298 names Your watch as "a card, its label, its state line, Set it up or Open". The mockup's card
  adds a title (**Run with your watch**) when not set up, and a green dot before **COROS through Apple Health** with the
  count on a line of its own when set up. The beta draws the block as a row with one state line (D292 Amendment 3's
  words, seen on his phone on IA Next 140).
- **Asked:** "Your watch on Profile becomes a card. Keep today's one line of words in it, or add the mockup's title
  (Run with your watch) and green dot?" Recommended: today's words. **Mario:** "Today's words".
- **What changes.** The row becomes the mockup's card: the surface ground, 22 round, 16 inside, the label in small
  capitals, the state line, the runs listed as today, one ink pill at the left (**Set it up**, then **Open**).
- **Does not change:** the card's words and `watchBlock` (`your-watch-model.ts`): no title, no dot, the line not split.
- **Readings, his to overrule** (the session's, from the measure):
  - The beta's toast "A plan change failed to apply. Flag it in Bugs." names a tab the beta no longer has. It reads
    **"A plan change failed to apply. Flag it in Profile."** in the beta; today's app and the page keep theirs.
  - A tap on the Profile tab while it is open keeps the page that stands (iOS's own tabs go back to the root).
  - Names in code stay: the tab's key `'bugs'`, the `bugs-*` test ids, `Bugs.tsx`, `BugsState`. The athlete reads
    Profile.
- **The build's shape.** Settings is drawn inside the tab, so nothing is added at the shell's root and its first and
  last lines stay as they stand (four assertions hold them). 9 older assertions and 3 rows of a table change, and 11
  older breaks are pointed at the new code.

## D298: the Profile page built in the Expo app (2026-12-05)

- **Date:** 2026-12-05, Post-v0.263.0, `chat/profile-page`. **Ruled by:** nobody anew: the build of D298 (layout A)
  and of "the card keeps today's words", from the measure's brief (`tests/measure/profile-page_build.md`, section H).
  No new D-code, no version: `index.html` and `ia-version` do not move, and only the Expo app (`frontends/native`)
  changes. **Shipped:** Post-v0.263.0, the Expo app's next build.
- **What is built.**
  - **The tab.** The bar reads Programs, This Week, Progress, **Profile**, the fourth drawn with the icon set's
    **user** (`this-week/marks.tsx` `User`; the bug mark is gone).
  - **Profile.** The Asylum over **Profile**, with a round **Settings** button at the right (42 round on the surface
    ground, the **sliders** mark, named Settings for VoiceOver). **Your watch** first, a card: the surface ground, 22
    round, the label in small capitals, today's one state line, the runs listed as today, one ink pill at the left
    (**Set it up**, then **Open**). Then the report as today, under a small label **Report a bug**.
  - **Settings.** A back pill **Profile** (the **chevronLeft** mark), the name **Settings**, then Look and Your data as
    today, a small group label **For testing**, Engine, the Run recorder (where the build holds the GPS module) and
    the build's label.
  - **The cold start.** `firstTab` answers This Week with a program to open and Programs with none, at a cold start
    and after a backup is loaded alike. The start still clears a pointer that leads to no program, as today's init.
  - **What the tab keeps.** `BugsState` holds `page`, made Profile; the button and the back pill write it and the
    screen draws again; the screen keeps no page of its own. The one scroll is keyed by the page, so each page opens
    at its top. The report being typed, the file waiting on its question and the engine check are kept as before.
  - **The words** are `PROFILE_WORDS` (`bugs/bugs-screen.ts`): Profile, Settings, Profile (the back pill), Report a
    bug, For testing. `BUGS_WORDS` holds no title: nothing reads **Report a Bug** once the top bar says Profile.
- **Does not change:** the card's words and `watchBlock`; the setup, the check and the card on This Week; every
  row's words and behaviour; what any key holds; core; the native modules; today's app and the page.
- **Readings, his to overrule** (the measure's, built as written):
  - A tap on the Profile tab while it is open keeps the page that stands (iOS's own tabs go back to the root).
  - The beta's toast reads **"A plan change failed to apply. Flag it in Profile."** Today's app and the page keep
    "Flag it in Bugs."
  - Names in code stay: the tab's key `'bugs'`, `tab-bugs`, the `bugs-*` test ids, `Bugs.tsx`, `BugsState`,
    `SetupFrom 'bugs'`. The athlete reads Profile.
  - One the build added: turning the page takes the report's field out of focus, since the field leaves the screen
    with its page.
- **The tests.** New: `tests/unit/native-profile.test.ts` (26 tests: the words, the tab and its three marks, the
  first screen, what the tab keeps, the two pages top to bottom, the new parts' shapes, the card) and
  `tests/integration/native-profile.test.ts` (5: the beta's start on a phone with nothing on it and on three test
  phones with their program, with it archived, and with a pointer left to the archived one; and a failed plan change
  told in the page's words by today's launch and in Profile's by the beta's, on the same keys). Changed, as the
  measure counted: 9 assertions and 3 rows of a table, in `tests/unit/native-bugs-tab.test.ts`,
  `native-watch-import.test.ts`, `native-this-week.test.ts` and `native-program-list.test.ts`. The four assertions
  on the shell's first and last lines did not move: nothing was added at the root.
- **The proof.** 137 files of `tests/unit` and `tests/integration`, 3,113 passing and 2 skipped. On the commit
  before (`node tools/tree-at.mjs HEAD`): each of the 26 new unit tests and of the 5 new integration tests is red,
  and so are the 8 older tests that hold the changed assertions and rows. A break per rule
  (`tests/measure/native-profile_breaks.mjs`, its report beside it): 167 of 167 red, one part of 42 first, alone, then
  three parts at once. 14 older breaks pointed at the new code with their rule kept, or replaced in place where the
  rule is gone (7 of the Bugs tab's list, 7 of the watch import's), and run again, all red. The measure counted 11:
  four breaks, not two, share the first tab's line, and one more, on the start's write, had come to change nothing
  though its text still stood (every start with no program now answers the same tab). All 19 lists read clean
  (`--check`). The new files pass where only the tests' packages are installed (`tools/tree-at.mjs --working`).
- **The look** (`tests/measure/native-profile_look.md`): two simulator builds. Every screen was read against the
  mockup drawn by WebKit before a setting was changed, and three differences were fixed in one build: the card's
  pill 2 short, Settings' name 1.3 high, For testing's line 1.3 short. On the second build every new part stands
  within a third of a point. Shown: the bar; both pages at the top and the end, by night and by day; the card not
  set up and set up; the button and the back; Settings kept across This Week and on a tap of its own tab; the Run
  recorder opened from Settings and closed back onto it; a typed report kept; the cold start on Programs. The
  simulator's store was saved aside and put back, the same hash; no run was added to its Health.
- **Seen on his phone** on IA Next 0.263.0 (141), 2026-12-06 (pull request 100, main 9b76876, pipeline run
  47612920765): "All good". The cold start with no program is the simulator's alone.
