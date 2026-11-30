# The log's words: decisions

What the session log's cardio form says to the athlete: the label above the fields of each sport, the hint under a
speed session's label, and the labels of the readout that works out the third number. The form is drawn twice and
must say the same thing in both: by the page (`cardioFieldHTML` in `frontends/app/src/legacy/src/js/wheel-log.ts`,
`updateDoseDerived` in `frontends/app/src/legacy/src/js/log-entries.ts`) and by the iOS app's Angular screen
(`frontends/app/src/app/screens/day-detail/cardio-fields.ts`, whose readout is the same `updateDoseDerived`). What the
form asks for, per dose, is not this file's (`docs/decisions/lsd-pace.md`, the V148 dose grammar). Tests:
`tests/integration/log-copy.test.ts`.

## D271 P-LOGCOPY: the cardio log speaks without a dash

- **Date:** 2026-11-03. **Ruled by:** the main session in the coach hat, on Mario's "Yes, fix the copy" (2026-11-03)
  to "Fix the dashes in the app's run log copy as a small PATCH?". Copy, not doctrine: the copy rule (no mid-sentence
  hyphens or em-dashes in anything the athlete reads; short declarative sentences; the app sounds like a coach).
  **Bump:** PATCH, 0.255.2 (the same answer).
- **Finding:** found while matching the swipe deck's run cards to the app (P-DECK canvas, Version 65). Six strings in
  the cardio log join their words with an em-dash, each written in both builders where it is drawn there:

  | Where | Before | After |
  |---|---|---|
  | Run with no dose, the label (page and app) | Run — actual distance & pace | Log the run |
  | Speed session with no dose, the hint (page and app) | Whole session off the watch — warm up, efforts and recoveries all count. | Whole session off the watch. Warm up, efforts and recoveries all count. |
  | Swim, the label (page and app) | Swim — actual yardage | Log the swim |
  | Readout, a pace (`updateDoseDerived`) | Pace — derived | Your pace |
  | Readout, a rep dose with no rep time yet | Rep pace — derived | Your rep pace |
  | Readout, a rep dose's volume | Work volume — derived | Work done |

  The run and swim labels join the two the form already prints, `Log the run` on a dosed run and `Log the ride` on a
  bike; the wheel captions (`Miles`, `Pace / mile`) and the swim box's `yards` say what goes in. The readout row has
  no field, so `Your` marks it as the athlete's own number worked out, not one to type.
- **Does not change:** what any form asks for, its wheels, captions, plan strip, stepper or sport chips; the readout's
  values and notes (`assuming planned 15 min`, the pace gap of D40); anything stored. Seen and left, each a separator
  between a value or code and its name, not a clause joined by a dash: the plan strip's session code (`Run — INT ·
  Planned`, `runSessionCode`), the RPE readout (`7 — working, three left`), and the log's RPE label (`How hard was it? —
  RPE`), which heads every day's log, lifting days too, outside the cardio form this ruling covers. Seen in the
  dev app too, outside the form: the sheet's section headers (`Main — Close-grip bench press`) and the cardio card label
  (`Run — Recovery Run`). Listed to Mario with the release.
- **Expected values:** the After column, word for word, in both builders; none of the six Before strings, and no
  em-dash, in any text the cardio form or its readout prints for a run with no dose (speed and not), a time dose, a
  distance dose, a reps by distance dose (volume and pace), a ride and a swim. The Angular template prints the same
  three label and hint strings as the page. No program output moves.
- **Release:** v0.255.2 (2026-11-03).

## D319 P-MIDDOT: a label's separator is the middle dot, never a dash (amends D271; both apps)

- **Date:** 2026-11-30. **Ruled by:** Mario ("Yes, use · in both apps"), on the measure below and the recommendation
  put to him. Copy, not doctrine. **Amends D271**, which judged these separators structural and left them.
- **Finding** (`tests/measure/copy_dashes-and-title-case.md` section 4): the five separators D271 left are still drawn,
  now in the beta too, and the same kind (a name and its value, code or gloss joined by a dash) stands in 24 more texts
  of the page and 22 of the beta. The plan strip already joins its last part with the middle dot, so one line holds
  both marks (`Run — INT · Planned`).
- **Changes, in the page, today's Angular screens and the Expo beta, wherever each is held, word for word:**

  | Where | Before | After |
  |---|---|---|
  | Plan strip (`log-entries.ts:183`, `cardio-fields-model.ts:142` in both frontends) | Run — INT · Planned | Run · INT · Planned |
  | RPE readout (`log-entries.ts:78`, `wheel-log.ts:354`; the beta's `session-log-model.ts:113`, `SessionSheet.tsx:353`) | 7 — Working, three left | 7 · Working, three left |
  | RPE label (`wheel-log.ts:345`, the Angular `session-log.ts`, the beta's `SessionSheet.tsx:427`) | How hard was it? — RPE | How hard was it? (RPE) |
  | Run card label (`set-logging.ts:667` and its ports) | Run — Recovery Run | Run · Recovery Run |
  | Journal entry (`lift-ledger-progress-screen.ts:593` and its ports) | RPE 8 — <label> | RPE 8 · <label> |
  | This Week's phase (`week-view-sections.ts:407-419`, `week-view-model.ts:200-204` in both frontends) | Phase 1 — Rebuild, Phase 2 — Load, Phase 3 — Peak, Phase 1 — Base, Phase 2 — Build, Phase 1 — Foundation, Phase 4 — <name> | Phase 1 · Rebuild, Phase 2 · Load, Phase 3 · Peak, Phase 1 · Base, Phase 2 · Build, Phase 1 · Foundation, Phase 4 · <name> |
  | Gym labels (wizard and Programs: `wizard.ts:878-879`, `programs.ts:68`, `wizard-model.ts:91-92`, `list-readers.ts:24`) | Home Gym — Full, Home Gym — Basic | Home Gym · Full, Home Gym · Basic |
  | Progress titles (`lift-ledger-progress-screen.ts:510`, `progress-charts.ts:268` and their ports) | Recovery Pace — Easy-Effort Trend, Mileage — Drift From Plan | Recovery Pace · Easy-Effort Trend, Mileage · Drift From Plan |
  | Long Run Ladder's race line (`progress-charts.ts:46`, `run-charts-model.ts:43`) | Race — 13.1 mi | Race · 13.1 mi |
  | Benchmark notes (`set-logging.ts:646,656`, `sheet-marks-model.ts:48,56`) | 3.1 mi in 28 min — 9:02/mi; Retest: 3.1 mi — 8:50/mi | 3.1 mi in 28 min · 9:02/mi; Retest: 3.1 mi · 8:50/mi |
  | A skipped round (`week-view-sections.ts:746` and its ports) | Leg circuit — 5 movements | Leg circuit · 5 movements |
  | RPE info sheet (`overlays.html:60-66`, the Angular `rpe-info.ts`, the beta's `sheet-screen.ts:189-191`) | RPE — Rate of Perceived Exertion; Easy — can hold a full conversation; Moderate — short sentences only; Hard — a few words at a time; Max — can't talk, all-out | RPE · Rate of Perceived Exertion; Easy · can hold a full conversation; Moderate · short sentences only; Hard · a few words at a time; Max · can't talk, all-out |
  | Random Workout's finish button (`random-wildcard.ts:242`, `random-workout.ts:125`, `random-screen.ts:124`) | Complete — Mark Done | Complete · Mark Done |
  | Copy program selections (`programs.ts:458`, `list-readers.ts:135`) | THE ASYLUM — Program selections | THE ASYLUM · Program selections |

  The capitals of these labels are the Title Case call of this pass, a ruling of its own; this one moves the separator
  alone. The middle dot keeps a space either side, as the app's other separators do.
- **Does not change:** the engine's own labels (the sheet's section header `Main — Close-grip bench press`, the run
  titles, the session codes): they are part of the program, and wait for the engine queue (`chat/engine-rulings`) with
  coach's before and after print, so the session sheet shows both marks until then; Random Workout's and the add sheet's
  prescription lines (`8×3 @ RPE 7 — 45s rest`, `3×10 — RPE 7`), the copy rule's exempt case; a dash standing alone
  for an empty value (`—`); the tip's attribution (`— NSW Physical Fitness Guide`, D317); anything stored. No program
  output moves.
- **Expected values:** every After above, word for word, in each place named, in all three apps where each is held;
  no ` — ` between a label and its value in those places.
- **Released:** not yet (queued for a Fable build).
