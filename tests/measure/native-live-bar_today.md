# The live bar and "Back to your run": what the Expo app holds before they are built

Measured 2026-12-04 on `chat/live-bar` (`dev` 19bbaa5 and one docs commit), `ia-version` 0.263.0, before any edit.
The questions are the ones the second recording screen session opens with (D272 P-RECORDRUN item 3 and Amendment
4, `docs/decisions/gps-recording.md`). Read off the code; nothing was run on a phone, and nothing of Mario's backup
was read.

## A. Where the bar reads the run's state and moving time from

- **Nothing in the app holds a minimized run.** Back on a run that is going is Minimize: `recordingBack` calls the
  screen's `closed`, the opening plays back into the card and the app takes the screen away. As the screen goes it
  closes the module's one event channel (`gps.quiet()`) and turns location off unless a run is recording, which
  keeps going in the module (`recorderGone`, `IAGps.swift` `cool`). The screen's state (`RecorderState`: the lines,
  the run's id, `live`) goes with it.
- **The module says whether a run goes.** `status()` answers `{recording, paused, id}`; `read(id)` answers the
  run's file, which the module writes every line of itself.
- **The state and the moving time are the marks' alone.** Core's `gpsSummary(lines, now)` takes `state` from the
  Start, Pause, Resume and Finish marks, and `movingS` from the same marks and `now`: the elapsed time from Start
  to `now`, less every closed pause, less the pause still open. No fix, step count or barometer reading enters
  either. The recording screen's clock is `formatClock(run.movingS)` over all the lines, so the bar's clock over
  the marks alone is the same clock to the second: M:SS, H:MM:SS past an hour, standing still while paused.
- **So the bar keeps the marks.** They reach the app two ways: handed over by the recording screen as it starts to
  close (it holds every line), and read back from the module (`status`, then `read`) where no screen was open to
  hand them over: as the shell is built, on each return to the front, and as the Bugs tab's test bench closes,
  which can pause or finish any run.
- **A run only lives as long as the app's process.** The module keeps the run's id in memory (`runId`). An app iOS
  ended has no run recording at its next launch; the kept day then opens the run as its summary (the first
  session's rule). "At launch with a run still going" is the shell built again over a live module: a backup loaded
  on Bugs, which builds the shell afresh.

## B. The run's day and name

- **The day** is `ia_run_day` in the beta's own store (`record-writes.ts`): `{id, prog, week, key}`, written once
  the module has named a recording run, removed at Save or Delete, settled at launch.
- **The name** is not stored. The card's title is `runName(day)` (`week-view-model.ts`): the session's own name
  (Recovery Run, Long Run, Speed Run), the race as Race Day, a shakeout as Shakeout Run. The bar reads the same
  function on the same day of the program, so it names the run as the card does.
- **The program** is This Week's own in hand while the app has one (the launch's, with its overlays and its frozen
  days), else the stored program of the kept id with the grid it was stored with.
- **The recorder the bar opens** needs what the card hands it (`ThisWeek.tsx` `record`): the day's when line, the
  title, the workout above the clock, the program and the day's cardio. All of it can be drawn from the store and
  the program by This Week's own model (`drawWeek` on the day's title and column). A day stands under one title:
  Monday to Saturday under its week's, Sunday as the next title's first column.

## C. What each tab leaves under its content for the tab bar

| Tab | Room under the content | Where |
|---|---|---|
| Programs | 96 and the home indicator's room | `Programs.tsx`, the list's scroll |
| This Week | 96 (`TAB_ROOM`) and the indicator's room | `ThisWeek.tsx`, the screen's scroll |
| Progress | 140 and the indicator's room | `Progress.tsx`, the body's scroll |
| Bugs | 137 (40 and 97) and the indicator's room | `Bugs.tsx`, the screen's scroll |

The tab bar stands 12 above the screen's foot, or on the indicator's room when that is more, and is 72 high: an
edge of 1, 6 inside, a tab of 58 (9, the mark's 22, 3, the label's 16, 8), 6 inside, an edge of 1. The amendment's
bar is 52 high with its foot 12 above the tab bar's top, so it takes 64 of each tab's room, as the amendment says.
The toast stands 96 and the indicator's room above the foot, 24 over the tab bar's top: with the bar there it would
lie across the bar.

## D. What stands over the bar's place

The shell draws, in this order: the tab's screen, the tab bar, then the deck, the recorder a card opened, the
session sheet, the test bench, the Programs tab's sheets, the wizard, Random Workout, the rest day sheet, the mile
pencil, Hurt? and Traveling?, the calendar, the toast, the deck's nudge, the mile nudge and the pop-up. Every one
after the tab bar fills the screen, with its own ground or a scrim. A bar drawn right after the tab bar is covered
by each of them exactly as the tab bar is, and dimmed with it under a sheet's scrim.

## E. The card's button, and Can't run?

- **Record run** is the run card's button where the build holds the recorder (`week-view-model.ts`, `act:
  'record'`); its tap goes through `recordDoor`, which opens the kept run again from its own day's card.
- **Can't run?** (D249) is built in neither app: no file under `frontends/app/src`, `frontends/native/src` or
  `core/src` holds the words. Item 3's "no Can't run? while it records" has nothing to take off the card.
- **The Skip pill** (D284) is drawn on the run card and takes no taps in the beta (it is a plain view, marked
  disabled).

## F. What the session sited, his to overrule (put to Mario with the measure, 2026-12-04: "Concur, build it")

1. Opened from the bar on another tab, the recorder has no run card to close into: it closes into the bar's
   place, where it opened. On This Week with the run's card on the screen it closes into the card, as ruled.
2. The toast rises by the bar's 64 while the bar shows.
3. A run the test bench started has no day and no name, and shows no bar: the bench's row on Bugs is its way back.
