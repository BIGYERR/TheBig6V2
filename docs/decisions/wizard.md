# The wizard: decisions

Build New Program walks the wizard: a path, the profile, the equipment, the cardio goals (not on the strength path), the
lifting focus, the rest days and the name, then Generate. Its race date rulings are in `docs/decisions/race-date.md`,
its build in the Angular screens and the Expo app in `docs/decisions/angular-screens.md`. Code: the page's
`frontends/app/src/legacy/src/js/wizard.ts` and `wizard-generate.ts`, the Angular `frontends/app/src/app/screens/wizard/`
and the Expo app's `frontends/native/src/wizard/`. Measures: `tests/measure/native-wizard_today.md`,
`tests/measure/native-wizard_cardio-goals.md` and `tests/measure/wizard_six-reports.md`.

## D312 P-SEEDDROP: Generate leaves the seed reader's answer out of the stored config (both apps)

- **Date:** 2026-11-29. **Ruled by:** Mario ("Yes, both apps"), on the measure below and the recommendation put to him.
- **Finding** (`tests/measure/wizard_six-reports.md`, section 3; first found in `tests/measure/native-wizard_cardio-goals.md`
  sections F and I): the cardio goals step reads the athlete's earlier runs once per wizard when a run goal is drawn
  (`seedFromPriorPrograms`) and keeps the answer on the draft as `_seed`, with `_seedApplied` after Use this data and
  `_seedDismissed` after Start fresh. `buildProgram` copies the whole draft into `prog.cfg`, and `doGenerate` deletes
  `startDate` alone (`_applyWizardStart`), so all three are stored. On a phone with three weeks of runs logged, 30 of
  30 programs built by taps store `_seed`, and every one names the earlier program (`_seed` holds `avgRecSec`,
  `latest`, `maxDist`, `mileSec`, `n`, `progId`, `progName`). Nothing reads any of the three after Generate: 0 of the
  engine's 6 files that build or refresh a program, and outside the wizard's own files no file of either app. They
  reach every backup with the program. CLAUDE.md, Architecture invariants: anything computed for one build is
  deleted before the cfg is stored.
- **Changes, in both apps (the page, today's Angular screens and the Expo beta):** Generate stores the program's
  config without `_seed`, `_seedApplied` and `_seedDismissed`, as it stores it without `startDate`. The draft keeps
  them while the wizard is open, so the offer, its applied line and Start fresh read as they do today.
- **Does not change:** the offer, its words and when it is drawn; what Use this data writes into the run goal
  (`baseline`, `mileBestMins`, `mileBestSecs`, `mileBestSrc` with the earlier program's name and its count of runs,
  `baselineDist`), which the mile's source line reads; the program built (the engine reads none of the three); every
  program already stored keeps what it holds (nothing rewrites a stored config). No golden file under
  `tests/snapshots/` holds `_seed` (0 of them).
- **Expected values:** on the measure's phone, its day 2026-09-23, Hybrid, Build Running Base, Use this data, then
  Generate: the stored config holds none of `_seed`, `_seedApplied`, `_seedDismissed`; the run goal holds `id`,
  `label`, `baseline`, `mileBestMins`, `mileBestSecs`, `mileBestSrc`, `baselineDist` as today; the program's weeks are
  the same to the byte as the same walk's today.
- **Released:** not yet (queued for a Fable build).

## D313 P-STEPCOUNT: the strength path counts its six steps in order, and its bar fills in six even steps (both apps)

- **Date:** 2026-11-29. **Ruled by:** Mario ("Yes, both apps"), on the measure below and the recommendation put to him.
- **Finding** (Mario's phone, IA Next 127, 2026-11-26: "from your equipment to lifting focus it goes from 2/6 to
  4/6"; `tests/measure/wizard_six-reports.md` section 4, `tests/measure/native-wizard_today.md` section A): the
  Strength / Physique path walks six of the seven steps, skipping the cardio goals. The count's line
  (`const displayStep = WD.primaryPath === 'body' && wizardStep > 1 ? wizardStep : wizardStep + 1;` in the page,
  the same in the Angular and Expo `wizardShell`) takes one off from the equipment step on, where the step skipped
  is the one after it, so the count reads 1/6 2/6 2/6 4/6 5/6 6/6. The bar fills by sevenths of the whole list on
  every path: 14% 29% 43% 71% 86% 100% on the strength path, a jump past 57%.
- **Changes, in both apps (the page, today's Angular screens and the Expo beta):** on the strength path the count
  reads 1/6 2/6 3/6 4/6 5/6 6/6 and the bar fills 17% 33% 50% 67% 83% 100% (the step's place among the six, over six).
- **Does not change:** the Race / Event and Hybrid paths (1/7 to 7/7, 14% to 100% by sevenths, as today); which steps
  each path walks; Back; the buttons' words.
- **Expected values:** Build New Program, Strength / Physique, then Continue to the name step: the count at each step
  1/6, 2/6, 3/6, 4/6, 5/6, 6/6; the bar 16.7%, 33.3%, 50%, 66.7%, 83.3%, 100% (to the nearest whole, 17 33 50 67 83
  100). Race / Event and Hybrid: 1/7 to 7/7, and 14 29 43 57 71 86 100 to the nearest whole.
- **Released:** not yet (queued for a Fable build).

## D315 P-NOADVISORY: the rest day step's advisory box is deleted (both apps)

- **Date:** 2026-11-29. **Ruled by:** Mario ("Yes, delete it"), on the measure below and the recommendation put to him.
- **Finding** (`tests/measure/wizard_six-reports.md` section 6; `tests/measure/native-wizard_today.md` section G,
  run again on this tree the same to the byte): the rest day step draws `getDayAdvisories` only while the count of
  training days is above the floor the step locks (`getMinTrainDays`), and each of its three advisories (lifting days
  under `MIN_TRAIN_DAYS`, a cardio goal's days under `GOAL_RECOMMENDED_DAYS`, under 3 days for a speed goal's
  intervals) asks for a count no higher than that floor. Over every set of goals a path offers, each lifting focus and
  each count of training days, 18,112 states: the advisories come back in 8,648, the count is above the floor in
  8,392, and never both, so 0 states draw the box. All 3 of its texts carry a mid-sentence em-dash (the copy rule).
  The Expo app's model keeps the branch, and no walk of taps draws it.
- **Changes, in both apps (the page, today's Angular screens and the Expo beta):** the advisory box and
  `getDayAdvisories` are deleted, with whatever only they read: `MIN_TRAIN_DAYS` and `GOAL_RECOMMENDED_DAYS` go once a
  grep of both apps and core, comments stripped, shows no other reader (today the page's `wizard.ts`, which also
  exports the second, and the Expo app's `wizard-readers.ts`). `isSpeedGoal`, `sportDayTargets` and `goalLabel` stay:
  the engine and other screens read them.
- **Does not change:** what the rest day step draws on any state (the box drew on none); the floor, its toast and the
  rest day toggle; every program built. A ruling that deletes: no other line of the step goes.
- **Expected values:** over the 18,112 states the step draws the same markup before and after; no file of either app
  names `getDayAdvisories`.
- **Released:** not yet (queued for a Fable build).

## D366 P-LANDTODAY: after Generate, This Week opens on the week holding today (CONCURRED by Mario, 2026-12-26, PATCH)

- **Date:** 2026-12-26. **Ruled by:** the main session, measuring, then in the coach hat; concurred by Mario the same day, as PATCH.
- **Finding** (`tests/measure/wizard_landing.md`, on 1.14.0): after Generate the app always shows week 1. An athlete who
  joins a race plan late has nothing in week 1, so the first thing their new plan says is "No sessions. This week has no
  scheduled training." That is 2,072 of 2,100 late race starts, on all four plans. Today's own week is never the empty one,
  and the app opens on it the next time it is launched. A start date set in the past does the same in 1,113 of 1,176.
  The rule is the old page's (`landingTitle`), carried over on purpose when the wizard moved to the Expo app.
- **Why it is wrong for the athlete:** the plan is judged in its first ten seconds. The session they should do today is
  there, seven weeks to the right, behind a screen that says there is no training.
- **Changes:** after Generate, This Week opens exactly as it does on a launch: the title holding today, today picked. The
  week it holds as its own is today's too, so a Random Workout opened from there keeps its sets under the right week, and a
  bug report names it. The landing's own rule is deleted, not adjusted, so the two can never disagree again.
- **Does not change:** a program that has not begun opens on week 1; so does one that begins this week (on a Sunday, its
  Sunday's own title, as today). The program built, every stored key, the toast, the quiet reminder after Generate, the
  title after a date is changed on This Week (`titleAfterDate`), a launch.
- **Expected values:** today Monday 2026-08-31. A half on Sunday 2026-10-18 is week 8 of 14: opens on Week 8, Monday, where
  1.14.0 shows Week 1 and "No sessions". The same half made on Sunday 2026-09-06 opens on Week 9, whose strip begins with
  that Sunday. A half on 2027-01-31 has not begun: Week 1. Strength, start blank: Week 1. Strength, start 2026-08-10: Week 4.
- **Recommendation:** ship it, as PATCH: it is a bug fix, and no program or stored key moves. **Strongest counter:** week 1 shows a
  late starter the plan from its beginning. But those weeks are empty for them, and the strip still swipes back.
- **As built:** `landingTitle` (`wizard-screen.ts`) and the `land` it handed over (`WeekHand`, `ThisWeek.tsx`, `App.tsx`) are deleted, and nothing takes their place.
- **Proof:** `tests/integration/generate-landing.test.ts`: that no landing is handed over is red on 1.14.0; its nine dated rows guard the launch's own title, which the app now shows here too. The wiring tests in
  `tests/unit/native-wizard.test.ts` and `native-change-sheet.test.ts` are red there as well. The wizard's two walk records are pinned again: 27 of 88,886 comparisons moved, every one "This Week after it" on a race plan already weeks in.
- **Seen in the simulator** (iPhone 17, 2026-12-26): a half six weeks out, Generate, and This Week stands on Week 8 with today's session up, with no relaunch. A program that has not begun was not looked at there. Not seen on a phone.
- **Released:** v1.14.1.
