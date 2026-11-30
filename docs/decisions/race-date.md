# Race dates: decisions

A race date sets a race program's start: `raceAlignment` counts back from the race (Monday of race week minus the plan's
weeks less one), the wizard's name step prints that start in place of the date field (`wizardAlignment`), and
`_applyWizardStart` builds the program from it. The earlier rulings on race dates (D14a, D180, D182) are recorded in the
handoff and `tests/measure/v221_rulings/`, `tests/measure/v223_rulings/`. Code: `frontends/app/src/legacy/src/js/wizard.ts`
and the Angular `frontends/app/src/app/screens/wizard/wizard.ts`. Tests: `tests/integration/race-date.test.ts`.

## D242: the name step's summary row reads the start the field above it shows (v0.242.1)

- **Date:** reported and ruled 2026-10-24. **Ruled by:** Mario ("make them read the same source"). **Bump:** PATCH
  (Mario). **Shipped:** v0.242.1.
- **The report (Mario):** on wizard step 7 the summary row said "Start date Sat, Oct 24, 2026, short first week" while
  the start date field above it showed Mon, Oct 26.
- **The finding (measure, on v0.242.0, the clock Saturday 2026-10-24):** a half marathon with a race date aligns, so
  the field prints `raceAlignment`'s start, Monday 2026-10-26, and `_applyWizardStart` builds the program from that same
  date. The summary row read `resolveStartDate(WD.startDate)` instead: the wizard's default start, today, a Saturday,
  so a short first week. `startSummaryVal` has an aligned arm, but no caller ever handed it an aligned start, so it never
  printed. The same call sat in the legacy name step and in the Angular wizard's.
- **What changes:** the summary row's start comes from one helper, `wizardStartSummary`: with an alignment it is the
  aligned start (the existing aligned arm, "set by race date"), otherwise the resolver's start, as before. The legacy
  name step and the Angular wizard both call it.
- **What deliberately does not change:** the field, the sentence under it, the generate path and the program built.
  Without a race date the row reads exactly as before. The row's copy is not touched.
- **Expected values (typed by hand, the clock Saturday 2026-10-24, rest days Sunday and Wednesday):** a half marathon
  racing Sunday 2027-01-31 (14 weeks; race week's Monday 2027-01-25, less 13 weeks, is Monday 2026-10-26): the field
  prints `Mon, Oct 26, 2026` and the summary row `Mon, Oct 26, 2026 — set by race date` (before: `Sat, Oct 24, 2026 —
  short first week`). With no race date and the start left on today, the row stays `Sat, Oct 24, 2026 — short first
  week`.
- **Flagged, not ruled (copy, Mario's call):** both arms of the row join with an em-dash, which the copy rule keeps out
  of what the athlete reads. Recommendation: a comma, `Mon, Oct 26, 2026, set by race date`.
  Ruled as D246 (below).

## D246: the summary row joins with a comma (v0.245.1)

- **Date:** found by D242 on 2026-10-24, ruled 2026-10-25. **Ruled by:** Mario ("yes" to the recommendation). **Bump:**
  PATCH (Mario). **Shipped:** v0.245.1.
- **The finding:** both arms of `startSummaryVal` joined the date and its note with an em-dash, which the copy rule
  keeps out of what the athlete reads.
- **What changes:** a comma: `Mon, Oct 26, 2026, set by race date` and `Sat, Oct 24, 2026, short first week`. The
  plain start (no note) is unchanged.
- **What deliberately does not change:** which start the row prints (D242), every other wizard line, and the program.

## D242 and D246 in the Expo app (Post-v0.263.0, the migration's phase 3, row 6, the first of two sessions)

- Carried unchanged into the Expo app's name step (`frontends/native/src/wizard/wizard-readers.ts` `wizardStartSummary`
  and `startSummaryVal`): the summary's start row reads the start the field above it shows, a race plan's start with
  ", set by race date" and a short first week with ", short first week". Held equal to today's page on every
  draft of `tests/sweeps/native-wizard.test.ts` and by hand tables in `tests/unit/native-wizard.test.ts`. The whole
  entry is `docs/decisions/angular-screens.md`, the wizard in the Expo app.
- **Release:** Post-v0.263.0, no build of today's app. On the phone with the next IA Next build.

## D182, D183, D184 and D14a in the Expo app's cardio goals (Post-v0.263.0, the migration's phase 3, row 6, the second of two sessions)

- Carried unchanged into the Expo app's cardio goals step (`frontends/native/src/wizard/wizard-readers.ts`
  `raceFeedback`, the page's `updateRaceDateFeedback` line for line): one countdown for the card and the weeks it
  writes (D182); a dated test's rows, never red, with the reach sentence only where the test week is set, and the
  pace frame only where no race date owns the pace's words (D183); a week that holds the test, and a test past the
  test block (D184); a race plan counting back from its race, with the shorter plan's link under its floor (D14a).
  Same words, same colours, same numbers: held equal to today's page after every tap, 17 kinds of card each with a
  floor (`tests/sweeps/native-wizard.test.ts`). The link takes a press in the card and under a start set by a race
  date. The build's entry is `docs/decisions/angular-screens.md`, the wizard's cardio goals step in the Expo app.
- **Found by its measure, not ruled** (`tests/measure/native-wizard_cardio-goals.md`, section I): Hit a Pace / Time
  Goal with no race date picked is dated today by the step, as the 5K and the 10K are on the hybrid path, and
  builds its test week alone. The beta is held equal to it.
- **Release:** Post-v0.263.0, no build of today's app.

## D310 P-HYBRIDUNDATED: the Hybrid path carries no race date (both apps)

- **Date:** 2026-11-29. **Ruled by:** Mario ("Yes, both apps"), on the measure below and the recommendation put to him.
- **Finding** (`tests/measure/wizard_six-reports.md`, section 1; first found in `tests/measure/native-wizard_today.md`
  section G and `tests/measure/native-wizard_cardio-goals.md` section I): every draft opens with `eventTargeted` true,
  and the cardio goals step writes today into a blank race date while it is on (`renderWizardStep`; the Angular and
  Expo `prepareCardioDraft`). The Hybrid path draws no race date control, so nothing there turns either off. By taps
  on Saturday 2026-08-29, all 4 of the Hybrid path's run goals are built from a race date of today: Run a 5K and Run
  a 10K build 8 weeks from Mon 2026-07-06 and open in week 8, on race day; Hit a Pace / Time Goal builds 1 week
  (`_testWeek` 1); Build Running Base stores the date, so its program card reads "Race day". The 5K and the 10K also
  show This Week's race date control afterwards (`progAlignment`). The Hybrid card on the first step says "no
  race-day taper".
- **Changes, in both apps (the page, today's Angular screens and the Expo beta):** on the Hybrid path the draft carries
  no race date. It reaches Generate with `eventTargeted` false, `raceDate` blank and `raceDateWeeks` null, whatever
  an earlier visit to the race path left in it, so every reader of the draft and of the stored config reads it as
  the race path's Just building fitness: `wizardAlignment`, `_applyWizardStart`, `_rsRace` and `progTestPin`,
  `calcProgramLength`'s `_eventTargeted`, the engine's taper reads, the program card and This Week's race date
  control.
- **Does not change:** the race path (its default race date is the next call); the Hybrid path's goal list and its
  length line; the engine's own rules; every program already stored (nothing rewrites a stored config).
- **Expected values,** the measure's rows with no race date, built on Saturday 2026-08-29: Hybrid, Run a 5K: 8 weeks
  from 2026-08-29, no stored race date, no race date control, no race on the card. Run a 10K: the same, 8 weeks.
  Hit a Pace / Time Goal (its six fields typed): 11 weeks from 2026-08-29, no `_testWeek`. Build Running Base: 10
  weeks from 2026-08-29, no race on the card.
- **Released:** not yet (queued for a Fable build).

## D311 P-RACECHOOSE: the race date starts blank, and Continue asks for a day or Just building fitness (both apps)

- **Date:** 2026-11-29. **Ruled by:** Mario ("Yes, both apps"), on his own counter to the recommendation put to him.
  The recommendation was a blank race date read as Just building fitness; asked which length a half and a marathon
  then build (11 and 14 weeks as Just building fitness, against 14 and 18 as the full table from today), he said:
  "a pop up should make you choose a date or another button that lets you choose "just to build a base" so you dont
  leave onboarding with ambuguity". The pop-up below was put to him in those words, and he concurred.
- **Finding** (`tests/measure/wizard_six-reports.md`, section 1): on the race path all 6 run goals, the race date left
  as the step draws it, are built from a race date of today: Run a 5K and Run a 10K 8 weeks from Mon 2026-07-06,
  Half Marathon 14 from 2026-05-25, Full Marathon 18 from 2026-04-27, each opening in its last week on race day; Hit a
  Pace / Time Goal 1 week (`_testWeek` 1); Build Running Base stores the date, and its program card reads "Race day".
  The field and its card are on the screen, but the day is one the athlete never picked. A blank date with "I have a
  race date" still on is not Just building fitness either: built on 2026-08-29 (a scratch run of this session) a half
  is 14 weeks against 11 and a marathon 18 against 14.
- **Changes, in both apps (the page, today's Angular screens and the Expo beta):**
  1. The race date starts blank. Nothing writes today into it: not the cardio goals step's draw (`renderWizardStep`;
     the Angular and Expo `prepareCardioDraft`), not the "I have a race date" button (the page's inline handler; the
     Angular screen's and the Expo `raceDate`). The field draws empty and its card under it draws nothing until a
     day is picked. Its `min` (today) stays.
  2. On the race path, with a run goal picked, "I have a race date" on and no day picked, Continue from the cardio
     goals step does not move on. It opens a pop-up:
     - Title: **When is your race?**
     - Body: **Pick your race day. No race yet? Train for fitness and pick one later.**
     - **Pick a date**: closes the pop-up; the wizard stays on the cardio goals step, at the race date field.
     - **Just building fitness**: turns the race date off as the step's own button does (`eventTargeted` false, no
       date, no week count) and goes on to the next step.
  3. With a day picked, or with Just building fitness chosen, Continue moves on as before. Back never asks.
- **Does not change:** the Hybrid path (D310: it carries no race date and never asks); a day once picked, and every
  reader of a picked day (D182, D183, D184, D14a); the race path's goal list, its card's words and its shorter plan
  link; every program already stored.
- **Expected values,** built on Saturday 2026-08-29 after Just building fitness (the measure's rows with no race date):
  Run a 5K and Run a 10K 8 weeks from 2026-08-29, ending in a time trial; Half Marathon 11 weeks; Full Marathon 14
  weeks; Hit a Pace / Time Goal 11 weeks, no `_testWeek`; Build Running Base 10 weeks; none stores a race date, none
  shows This Week's race date control or a race on its card. After a day picked 56 days out, the walk builds as it
  does today with that day.
- **Released:** not yet (queued for a Fable build).
