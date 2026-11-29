# The Profile page: what the Bugs page holds, who each row is for, and what a settings button would hold

Post-v0.263.0, 2026-11-29, read only, on `chat/profile-mockup` at dev ff96c99. No build, no simulator. Rules it:
Mario's word of 2026-11-22 (the Bugs page becomes the Profile page with a settings button, Your watch first, above
Engine and Backup), D292 Amendment 3 and its answer on where it lives, the guided setup preview
(`docs/design/watch-setup.html`), and the cut of 2026-11-29 (`docs/decisions/watch-import.md`, the build cut in two;
`MIGRATION.md` section 6 decision 18 as amended).

## A. Every row on the beta's Bugs page today (`frontends/native/src/bugs/Bugs.tsx`)

Read in the order the page draws them. "For" names who the row serves: the athlete (anyone running a program),
the tester (Mario, reporting what the beta does) or the developer (proof that the build is sound).

| # | Row | What it does | Ruled by | For |
|---|-----|--------------|----------|-----|
| 1 | Top bar, **The Asylum** over **Report a Bug** | The screen's name | today's screen | (the page) |
| 2 | The bug report: a line, a field, **Send Bug Report**, its status, **Your device and app context is attached automatically** | Sends a report through Web3Forms with eight lines of context | today's screen | tester |
| 3 | **Look**: Auto, Day, Night | The palette | D261 | athlete |
| 4 | **Your data**: a line, D289's own-copy line, **Save a backup**, **Load a backup**, then Load it or Cancel | Saves every `ia_` key to a file and loads one back | D264, D289, D297 | athlete |
| 5 | **Engine**: **Run the check** | Builds the tested programs on this phone, each must match | D286 | developer |
| 6 | **Run recorder**: **Open** (only where the build holds the GPS module) | The GPS test bench: record against the watch, runs stay on the phone | D267, D293, D296 | tester |
| 7 | **Build 0.263.0** | The build's label | today's screen | tester, developer |
| (8) | **Your watch** (not built; the read session adds it) | The watch's state, Set it up or Open | D292 Amendment 3, the cut | athlete |

Counts: 7 rows drawn today, 1 to come. Athlete 2 today (Look, Your data) and 3 with Your watch; tester 3 (the
report, the recorder, the label); developer 2 (Engine, the label).

Where the rows stand on Mario's phone (402 by 874 points): by the arithmetic of the page's stylesheet, not seen on
the simulator, the bug report fills the first screen to about 550 points, Look ends near 670, and Your data's
buttons fall under the tab bar. Engine and the recorder are always a scroll away. Your watch put first, above the
report, takes the top of the screen; put after the report, it is a scroll away too.

## B. What reads the tab's place in code (what a rename touches)

- `frontends/native/src/App.tsx`: the `Tab` type (`'bugs'`), the tab button (`tab-bugs`, label **Bugs**, the `Bug`
  mark), and the open of the Run recorder from its row.
- `frontends/native/src/bugs/bugs-screen.ts` `firstTab` and `bugs-writes.ts` `firstScreen`: with no program at a cold
  start the app opens **Bugs**, where a backup is loaded. That rule is from before the beta could build a program
  (its comment says so). Today's app opens its home screen (Programs) with no program, and the beta has had the
  wizard since row 6.
- `frontends/native/src/program-list/list-screen.ts` `tabRefused`: Bugs is one of the two tabs that open with no
  program.
- Tests that name the tab or its words: `tests/unit/native-bugs-tab.test.ts`, `tests/support/native-bugs-tab.ts`,
  `tests/unit/native-shell.test.ts`, `tests/unit/native-progress.test.ts`, `tests/unit/native-deck-logging.test.ts`;
  the break lists `tests/measure/native-bugs-tab_breaks.mjs` and `native-run-recorder_breaks.mjs` (5 test files,
  1 support file, 2 break lists).
- Today's app keeps its Bugs tab and screen (`frontends/app`, the page's `screenBugs`): nothing there moves.

## C. The tab bar's label and icon

Today and the beta: **Bugs**, the Lucide bug at 22 points. The app's icon set (`core/src/engine/icons.ts`, 51 marks)
already holds **user** (a head and shoulders) and **sliders** (three sliders), so the Profile tab and its settings
button need no new mark. **Profile** is 7 letters against **Bugs**' 4, at 12 points in a quarter of the bar: it fits
as **This Week** (9) and **Programs** (8) already do.

## D. What a settings button would hold

What changes how the app behaves for the athlete, and what proves the build:
- athlete settings: Look (D261), Your data (D264, with D289's line until the cutover);
- tester and developer: Engine (D286), Run recorder (D267), the build's label.

What stays on the Profile page itself: Your watch (first, Mario's word), and the bug report, which is how Mario
reports what the beta does (his phone sent one from IA Next 131, "Sent ✓").

One tap away, by the rules as they stand: Your watch (first on the page); the bug report (Mario's channel through
phase 4 and 5); Load a backup at a cold start with no program, which is the reason Bugs opens first today. If the
cold start opens Programs as today's app does, the backup can sit behind the settings button with nothing lost:
a fresh install loads a backup in three taps (Profile, the button, Load a backup) instead of one.

## E. Amendment 3's steps, read again against Mario's phone after the iOS update

- **Health, "Turned access off?"** (two screenshots, 2026-11-29): tapping the picture opens his page (Health Details,
  Medical ID; Features; Labs; then **Privacy** with **Apps**, Research Studies, Devices). **Apps** stands under
  Privacy, below the first screen. The path holds: picture, then Apps, then the app. The words gain where it is:
  **Open Health. Tap your picture. Under Privacy, tap Apps, then The Asylum. Turn on Workouts.**
- **Health, the browse path for the workout check** (D292 Amendment 1 and 2: Browse, Activity, Workouts, Show All
  Data): Mario reports Browse holds no Activity list now and search finds Workouts. That path is the session's own
  check, not words the athlete reads; the guided setup does not use it. Any later check is written as **Search,
  Workouts, Show All Data**.
- **COROS** (one screenshot, 2026-11-29): Mario's word, "Technically it's Settings but yeah all those steps check".
  The row reads **Settings**, not **Setting**. The 3rd Party Apps page lists **Apple Health** with a green tick and
  **Last Sync** under it when it is on (another app in the list is ticked the same way). The guide's words become Profile,
  Settings, 3rd Party Apps, Data Sync, Apple Health. Section E's recording confirms Data Sync's place.
- **Garmin**: not checked (no Garmin phone). Its taps stay as Amendment 3 left them: from memory, checked on a phone
  before the guided setup is built, or the button left out and the taps not shown.

- **COROS, the whole path** (a screen recording, 2026-11-29, cut into ten frames in the scratchpad, none kept): the
  **Profile** tab (the last of four in COROS's bar), **Settings** (the last row of its list), **3rd Party Apps** (under
  Account & Security, a scroll down), **Data Sync** ("Sync data to and from third party apps like Strava,
  TrainingPeaks, and more", above Regional Features), then the list of apps with **Apple Health**. Amendment 3's order
  holds; only Setting becomes **Settings**. Both pages after Settings are titled 3rd Party Apps, which is why one
  screenshot showed the apps straight under that title.
- **A design note from the same recording:** COROS's own Profile tab holds the athlete's things as rows and puts
  **Settings** as the last row of that list, which opens the app's settings as a page. It is the shape of layout A's
  gear, drawn as a row.
