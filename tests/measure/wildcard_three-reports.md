# The three Wildcard reports, measured on today's page (before any ruling)

Today's page in the VM harness, the ten seeded programs, the test phone of `tests/support/stored-state.ts`. The beta's Wildcard is the page's code line for line (`frontends/native/src/random-workout/random-writes.ts`, held equal by `tests/integration/native-random-workout.test.ts` and its sweep), so every count here is the beta's too.

## A. A Wildcard done before the program starts, or after it ends

`wildcardDayFor` reads today's date against the program's calendar. Off it (before week 1's Monday, on a day of week 1 before the start, after the last week) it hands back no day: `completeWildcard` stores `{week:null, dayKey:null}`, the counter goes up, and `wildcardDaySet` drops the record before any mark, tag or streak reads it (V195 D64, by design: "refuses to stamp any day at all rather than stamping the wrong one").

Where each program's first day falls (made on Saturday 2026-08-29):

| Program start | Count |
|---|---|
| start asked 10 days on: 10 days from the day it was made to its first day (Tuesday) | 6 |
| start asked 10 days on: 2 days from the day it was made to its first day (Monday) | 1 |
| start asked 10 days on: 23 days from the day it was made to its first day (Monday) | 1 |
| start asked 10 days on: 37 days from the day it was made to its first day (Monday) | 1 |
| start asked 10 days on: 58 days from the day it was made to its first day (Monday) | 1 |
| the wizard's own start: 0 days from the day it was made to its first day (Saturday) | 5 |
| the wizard's own start: 2 days from the day it was made to its first day (Monday) | 2 |
| the wizard's own start: 23 days from the day it was made to its first day (Monday) | 1 |
| the wizard's own start: 37 days from the day it was made to its first day (Monday) | 1 |
| the wizard's own start: 58 days from the day it was made to its first day (Monday) | 1 |

Complete on every day from the day the program was made up to its first day, each on a fresh copy, and once the day after its last week (322 days before the start, 302 of them off the calendar):

| The day: what the record holds | Count |
|---|---|
| 10 days on: a day of the program, counted | 10 |
| 10 days on: off the calendar, before week 1, so no cell stands for it, counted | 174 |
| 10 days on: off the calendar, but in week 1, so a before-start cell stands for it on the strip, counted | 6 |
| own start: a day of the program, counted | 10 |
| own start: off the calendar, before week 1, so no cell stands for it, counted | 122 |
| the day after the last week: off the calendar, counted | 10 |

| The day → what This Week draws for it | Count |
|---|---|
| 10 days on: a day of the program → mark, tag | 10 |
| 10 days on: off the calendar, before week 1, so no cell stands for it → no day | 174 |
| 10 days on: off the calendar, but in week 1, so a before-start cell stands for it on the strip → no day | 6 |
| own start: a day of the program → mark, tag | 10 |
| own start: off the calendar, before week 1, so no cell stands for it → no day | 122 |
| the day after the last week → no day | 10 |

What This Week draws before week 1 (the page shows week 1, `calcCurrentWeek` floors at 1): the strip's before-start cells show their dates with no codes and no tap (V174 D24), and the hero is week 1's first training day. A record with no day is read by the counter (`updateRandCounter`, by title) and the sheet's Done Before (by title), and by nothing on the calendar.

## B. One Wildcard cannot be undone

After Complete the sheet shows "✓ You've done this one before" and no button (`renderRand`, by title). The only way out is Reset, two taps, which empties the whole record (`resetWildcardCounter`). Complete writes one key, `ia_wild_<id>`, and nothing else (`tests/measure/native-row7_today.md`, section C, 10 of 10), so taking one Wildcard out is that record less one entry. Below: what one entry moves, on the ten phones on their third week, Complete on each day of that week, the entry then taken out by hand (`saveWildcardDone` without it), as an undo would.

| Day Complete landed on: what Complete and the undo moved | Count |
|---|---|
| a rest day: streak held by Complete, back after the undo; mark, tag → no mark, no tag; counter back; keys the undo changes: ia_wild_<id> | 18 |
| a training day skipped first: streak up by Complete, back after the undo; mark, tag → no mark, no tag; counter back; keys the undo changes: ia_wild_<id> | 52 |
| a training day: streak held by Complete, back after the undo; mark, tag → no mark, no tag; counter back; keys the undo changes: ia_wild_<id> | 10 |
| a training day: streak up by Complete, back after the undo; mark, tag → no mark, no tag; counter back; keys the undo changes: ia_wild_<id> | 42 |

A Wildcard is stored once per title (`completeWildcard` pushes only a title not yet in the record), and a title done once never offers Complete again: the same workout done on two days counts once and marks the first day alone. The ten programs' pools hold 299 workouts, 0 sharing a title.

## C. A Wildcard card's Log lands on a program day

`saveExWeight` stores the entry under `currentWeek` (the week This Week shows) and `currentDayKey` (the day last opened since the launch, blank when none was). Every reader of a lift entry's day goes through `entryDay`, which reads a blank day as the weekday of its time (the rule for entries made before V117). So with no day opened the entry is read as today's weekday of the week being viewed. Three readers then treat it as that day's own: the day's card of the same lift reads it as logged this day (`set-logging.ts` `thisDayEntry`, by week and `entryDay`); the freeze counts the day as touched (`state-refresh.ts`, V202 D108, which reads `ia_exw_` through `entryDay`); and with a day opened, `logExerciseWeight` snapshots that day (`snapshotDay`, `ia_hist_`), and a set changed before Log is kept as that day's draft (`ia_logs_`).

The ten third-week phones, Log on the first card of a draw (two sets typed):

| Where the Log was made → where its entry is read | Count |
|---|---|
| A later training day of this week opened first → week this one, read as a later day (a training day); a day with no record now touched, and snapshotted | 10 |
| No day opened, This Week moved to next week → week a later one, read as today's weekday (a rest day); a day with no record now touched | 3 |
| No day opened, This Week moved to next week → week a later one, read as today's weekday (a training day); a day with no record now touched | 7 |
| No day opened, This Week on this week → week this one, read as today's weekday (a rest day); a day with no record now touched | 3 |
| No day opened, This Week on this week → week this one, read as today's weekday (a training day); a day with no record now touched | 7 |

How often a Wildcard's lift is also on the program day its Log lands on (every workout of each program's pool against every training day of the third week, 52 days, 1555 pairs): the first card's lift on that day 29 of 1555 (1.9%); any card's lift 253 of 1555 (16.3%). In those, the day's own card of that lift reads the Wildcard's sets as logged this day.

## D. The root causes, and every reader of the same value, in both apps

Read from the sources. The beta's files are the page's, line for line, so each cause is in both.

- **A, no mark before the start.** `wildcardDayFor` hands back no day off the calendar, and the record is kept with none. Readers of a record: the counter and Done Before read its title; the W mark, both day tags and the streak read its day, so they never see it. Today: `random-wildcard.ts` (`wildcardDayFor`, `completeWildcard`, `wildcardDaySet`, `wildcardTagHTML`, `updateRandCounter`, `renderRand`), `week-view-sections.ts` (the strip), `day-detail.ts` (the sheet's tag), `popups-streaks-reminders.ts` (`computeStreak`). The beta: `random-workout/random-writes.ts`, `random-screen.ts`, `random-workout-model.ts`, `this-week/week-readers.ts` (`wildcardDaySet`, `wildcardOn`, `computeStreak`), `this-week/week-screen.ts`, `day-detail/sheet-screen.ts`. The record already holds the time it was made (`ts`), which no reader reads.
- **B, no undo.** Nothing removes one entry: Done Before hides Complete by title, and the one writer that takes entries out is Reset, which takes all of them. Today: `renderRand`, `resetWildcardCounter`, the Angular `random-workout.ts`. The beta: `randView`, `RandomWorkout.tsx`, `resetWildcards`. One entry feeds the counter, Done Before, the W mark, the tag and the streak (section B); the undo is the same write as Complete, backwards, on one key.
- **C, the card's Log.** The Wildcard's cards are the session sheet's, and their Log is the session sheet's writer, which takes the week in view and the day last opened (`day-detail.ts saveExWeight` → `log-entries.ts logExerciseWeight`, which also snapshots the day; `set-logging.ts` for the draft). v0.246.0 D250 gave a swap and a minus their own Wildcard day, and left the Log out. Readers of the entry's day: `entryDay` (`core/src/engine/state-lift-log.ts`), the freeze (`core/src/engine/state-refresh.ts`), the day's card (`set-logging.ts` `thisDayEntry`; the beta's `day-detail/sheet-readers.ts` and `deck/deck-screen.ts`). The beta: `deck/deck-writes.ts` with `deck-screen.ts DayInHand`. Also from the same cause (`tests/measure/native-row7_today.md`, section G): pounds on the cards until a day is opened, and a kilogram program's toast saying kg over loads stored as the pounds shown.

