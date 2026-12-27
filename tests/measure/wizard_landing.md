# Where This Week opens right after Generate (`wizard_landing.ts`, measured on 1.14.0, 2026-12-26)

Each start is the wizard's own Generate over an empty store, 8:00 mile, one rest day, on each weekday of one week. Race
dates run from today to six weeks past the plan's length. The title holding today is counted off the calendar, Sunday
first. "No sessions" is the card This Week draws for a day with nothing in it.

| Start | starts | opens away from today | of those, on "No sessions" | the week holding today on "No sessions" | furthest, weeks | relaunch away from today | not begun | not begun, today past title 1 |
|---|---|---|---|---|---|---|---|---|
| 5K, race date, joined after week 1 | 329 | 322 | 322 | 0 | 8 | 0 | 0 | 0 |
| 5K, race date, joined in week 1 | 42 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5K, race date, begins later | 322 | 0 | 0 | 0 | 0 | 0 | 322 | 0 |
| 10K, race date, joined after week 1 | 329 | 322 | 322 | 0 | 8 | 0 | 0 | 0 |
| 10K, race date, joined in week 1 | 42 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 10K, race date, begins later | 322 | 0 | 0 | 0 | 0 | 0 | 322 | 0 |
| half, race date, joined after week 1 | 623 | 616 | 616 | 0 | 14 | 0 | 0 | 0 |
| half, race date, joined in week 1 | 42 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| half, race date, begins later | 322 | 0 | 0 | 0 | 0 | 0 | 322 | 0 |
| marathon, race date, joined after week 1 | 819 | 812 | 812 | 0 | 18 | 0 | 0 | 0 |
| marathon, race date, joined in week 1 | 42 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| marathon, race date, begins later | 322 | 0 | 0 | 0 | 0 | 0 | 322 | 0 |
| strength path, start blank | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| strength path, start today to 4 weeks out | 203 | 0 | 0 | 0 | 0 | 0 | 196 | 0 |
| strength path, start 1 day to 8 weeks back | 392 | 371 | 56 | 0 | 6 | 0 | 0 | 0 |
| running base, start blank | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| running base, start today to 4 weeks out | 203 | 0 | 0 | 0 | 0 | 0 | 196 | 0 |
| running base, start 1 day to 8 weeks back | 392 | 371 | 56 | 0 | 6 | 0 | 0 | 0 |
| half, no race date, start blank | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| half, no race date, start today to 4 weeks out | 203 | 0 | 0 | 0 | 0 | 0 | 196 | 0 |
| half, no race date, start 1 day to 8 weeks back | 392 | 371 | 56 | 0 | 9 | 0 | 0 | 0 |

- Race plans joined after week 1: 2,072 of 2,100 open away from today, and all 2,072 on "No sessions". The other 28 are
  the Sunday after week 1, which the old rule counted as week 1.
- The week holding today is never empty in any of these starts (0 of 2,072), and a relaunch is on it every time.
- A start date set in the past, which the wizard's date box takes, opens away from today in 1,113 of 1,176, and 168 of
  those are on "No sessions".
- A program that has not begun (1,876 starts) opens on week 1 today, and so does a relaunch.
- Second reader, by reading and not by count: the week the screen holds as its own is set to 1 too. Random Workout
  (`App.tsx`, `asked`) writes its sets under that week, and the bug report names it.
- Not measured: the phone's strip as it moves to the week.
