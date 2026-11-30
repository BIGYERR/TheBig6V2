# The copy pass: dashes and Title Case in what the athlete reads (Post-v0.263.0, chat/copy-rulings)

Read only. Nothing under `frontends/`, `core/` or the test folders was changed. The numbers come from
`tests/measure/copy_athlete-strings.mjs` (run from the repo root; its output is `copy_athlete-strings.out.md`, which
lists every text it counts with its file and line). A text is one string, template, JSX text or HTML text node as the
source holds it: one sentence split across two literals counts twice, and an Angular inline template is one text, so
the Angular column undercounts what its templates hold. Code as it stands on `origin/dev` 34fb724.

Which app draws what: the beta holds its own copy of every string it shows. Today's app is the page plus the Angular
screens; an Angular screen either holds its own copy (its model or template, counted in the Angular column) or calls
the page's function (`b.call(...)`) and draws the page's string. The rest day tip is the second kind
(`frontends/app/src/app/screens/week-view/week-view.ts:416` calls the page's `restDayTip`), so it has no Angular copy.

## 1. The four Progress sentences (handoff section 12, Post-v0.262.4), read again

All four are still there, in all three: the page, the Angular screens and the beta.

| Sentence | Page | Angular | Beta |
|---|---|---|---|
| This program is archived — history only. | js/progress-data.ts:130 | screens/progress/program-chips.ts:29 | progress/Progress.tsx:121 |
| Other programs are using these loads as starting points — those will go blank. | js/progress-data.ts:119 | screens/progress/program-chips.ts | progress/Progress.tsx:111 |
| Optional — estimate a one-rep max from any recent set, just for your own records. Your training still runs on RPE. | js/lift-ledger-progress-screen.ts:620 | screens/progress/progress-screen.ts:97 | progress/Progress.tsx:194 |
| Estimated &lt;lift&gt; 1RM: &lt;n&gt; &lt;unit&gt; — for your reference; the app coaches by RPE. | js/wizard.ts:397 | screens/progress/progress-screen.ts:103 | progress/progress-screen.ts:155 |

## 2. The rest day tips (section 12, Post-v0.255.2), read again

The two named are still there, and the pool holds more: **10 of the 20 stretch tips and 13 of the 20 nutrition tips**
join two clauses with an em-dash (23 of 40), the same 23 in the page (`js/week-view-sections.ts:61-104`) and the beta
(`this-week/week-tips.ts:5-48`). Every one is listed under "Rest day tips" in the generated file. The tip's source
line prints `— NSW Physical Fitness Guide` (an attribution dash, `week-view-sections.ts:632`); a rest day tip is drawn
on a rest day card of This Week, one tip a day.

## 3. Every dash between words, by screen

Distinct texts, by the generated file's section A (page / Angular / beta):

| Kind | Page | Angular | Beta | What it is |
|---|---|---|---|---|
| clause | 66 | 29 | 61 | two clauses joined by a dash: the copy rule's own case |
| cue clause | 14 | 0 | 14 | Random Workout's coaching cues ("Light and easy — just show up") |
| spec or label separator | 46 | 1 | 46 | Random Workout's and the add sheet's prescriptions ("8×3 @ RPE 7 — 45s rest", "Superset A — 4 rounds"): the copy rule's exempt case |
| label separator | 24 | 15 | 22 | a name and its value or code ("Phase 2 — Build", "Home Gym — Full", "RPE 7 — Working, three left") |
| not the athlete's | 3 | 2 | 2 | the bug report's e-mail subject and context line, the missing key note |
| not prose | 0 | 3 | 1 | a CSS value, the GPX file name |

The clauses, by screen (page / Angular / beta; the generated file has each one's words and place):
Progress 17 / 12 / 14 (the four sentences above and the run cards' footnotes and verdicts), Rest day tips 23 / 0 / 23,
Wizard 10 / 4 / 10, Session sheet 7 / 7 / 6 (the benchmark and retest notes, the round lines, the RPE legend), Bugs
4 / 4 / 4 (the intro and the three send results), and one each on the update banner (page, Angular), the pop-ups' Skip
toast, the Programs toast ("Race day … — plan starts …"), the RPE info sheet and the swap sheet's flow note.

## 4. The separators D271 left (section 12, v0.255.2), read again

All five are still drawn, now in the beta too:

| Separator | Page | Angular | Beta |
|---|---|---|---|
| Plan strip `Run — INT · Planned` | js/log-entries.ts:183 | screens/day-detail/cardio-fields-model.ts:142 | day-detail/cardio-fields-model.ts:142 |
| RPE readout `7 — Working, three left` | js/log-entries.ts:78, js/wheel-log.ts:354 | (the page's) | day-detail/session-log-model.ts:113, SessionSheet.tsx:353 |
| RPE label `How hard was it? — RPE` | js/wheel-log.ts:345 | screens/day-detail/session-log.ts:26 | day-detail/SessionSheet.tsx:427 |
| Section header `Main — Close-grip bench press` | the engine's label (`core/src/engine/engine-c.ts:952` and four more) | the engine's | the engine's |
| Cardio card label `Run — Recovery Run` | js/set-logging.ts:667 (`' — '+subtype`) | (the page's) | (the beta's sheet) |

The same kind elsewhere: `Phase 1 — Base` on This Week (7 labels, all three apps), `Home Gym — Full` and `Home Gym —
Basic` (wizard and Programs), two Progress titles (`Recovery Pace — Easy-Effort Trend`, `Mileage — Drift From Plan`)
and the chart's `Race — 13.1 mi`, the journal's `RPE 8 — …`, the RPE info sheet's scale (`Easy — can hold a full
conversation`), the baseline and retest notes (`3.1 mi in 28 min — 9:02/mi`, D109a's first instance), and the
skipped round's `<round> — 5 movements`. The section header is the engine's: its `Main —` is part of the program, so a
change to it moves program output and is the engine's queue, with the 122 of 157 section labels already held
(section 12, "The engine's own dashes").

## 5. Title Case (section 12, v0.252.0 D263), read again

D263 took the capitals out and left Title Case as its own question (`docs/decisions/app-look.md:52`). Distinct runs of
Title Case words, by the generated file's section B (page / beta; Angular holds 55 of its own):

| Kind | Page | Beta | Examples |
|---|---|---|---|
| Random Workout names | 149 | 149 | Fight Gone Bad, The Gauntlet, Deadlift PR Day: names, like a program's name |
| option labels | 27 | 26 | Half Marathon, Build Running Base, Fat Loss, Commercial Gym, Strength Support |
| chrome: headings, buttons, tabs | 23 | 36 | Your Programs, + Build New Program, Program Start, Race Day, Random Workout, This Week, Report a Bug, Send Bug Report, Generate Program, Mark Done, Set Active, Log This Session, Program Summary |
| Progress titles | 16 | 17 | Long Run Ladder, Is Your Easy Actually Easy?, Weekly Running Mileage, Lift Ledger, Session Journal, Main Lifts |
| week and phase labels | 8 | 6 | Peak Week, Test Week, Race Week, Recovery Week, Injury Week, Race Prep |
| RPE scale words | 6 | (in chrome) | Very Easy, Somewhat Hard, Very Hard, Max Effort, All Out |
| proper names or terms | 5 | 9 | The Asylum, NSW Physical Fitness Guide, CrossFit Box, IA Next, Rate of Perceived Exertion |

The beta's chrome count is higher because its tab bar and sheets hold their own words where the page's are in HTML
partials (Back to This Week, Go Back, Peak Week and Test Week fall in chrome there). The engine holds 72 Title Case
names of its own: the run titles (`Easy Run`, `Long Run`, `Recovery Run`, `Shakeout Run`, `5 Mile Run`), the day
labels and the rehab areas. Those are part of the program (D269 named the runs), so they are the engine's queue.

## 6. Hyphenated words (not in section 12; the copy rule names "mid-sentence hyphens")

In prose: page 50 distinct words and 99 uses, beta 46 and 94, Angular 25 and 35 (of which about half are CSS names in a
template), the engine 47 and 189. Nearly all are compound words of the exercise and coaching vocabulary (single-arm 14,
L-sit 11, single-leg 9, Close-grip 4, warm-up, cool-down, all-out, sub-max, one-rep). None stands between two clauses
the way a dash does. Precedent: D116 rewrote `re-pace` as `reset the pace of` under the same rule.

## 7. What is not asked here

The engine's own dashes (136 texts, 89 distinct: section labels, prescriptions, run titles, the session structures)
and its Title Case run names move program output; they stay with the engine queue (`chat/engine-rulings`) and coach's
before and after print.
