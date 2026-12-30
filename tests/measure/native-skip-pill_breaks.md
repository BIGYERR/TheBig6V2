# v1.1.1: the Skip pill in the Expo app, D307 and D306: a break per rule, and the test files each turns red

Written by `node tests/measure/native-skip-pill_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).

- The fast files, run on each break: `unit/native-skip-pill.test.ts`, `unit/calendar-days.test.ts`, `unit/mile-nudge-model.test.ts`, `unit/native-this-week.test.ts`, `unit/native-live-bar.test.ts`, `unit/native-deck.test.ts`, `unit/week-view-model.test.ts`, `integration/lift-done.test.ts`, `integration/wildcard-before-start.test.ts`, `integration/phase-pill.test.ts`, `integration/day-edits.test.ts`. Unbroken, they hold 222 tests and all pass.
- What the pill writes is held key for key in the fast files; no sweep reads it.

| # | File | The rule broken | Files red | Tests red | Which |
|---|---|---|---|---|---|
| 1 | `week-screen.ts` | the tap takes no snapshot of the day | **2** | 3 | unit/native-skip-pill 2, unit/native-this-week 1 |
| 2 | `week-screen.ts` | a part the day lacks is not ignored | **1** | 1 | unit/native-skip-pill 1 |
| 3 | `week-screen.ts` | a failed snapshot stops the tap | **1** | 1 | unit/native-skip-pill 1 |
| 4 | `week-screen.ts` | a failed snapshot is not said | **1** | 1 | unit/native-skip-pill 1 |
| 5 | `week-screen.ts` | every tap skips the run | **2** | 5 | integration/lift-done 1, unit/native-skip-pill 4 |
| 6 | `ThisWeek.tsx` | the screen is not drawn again after the tap | **1** | 1 | unit/native-skip-pill 1 |
| 7 | `ThisWeek.tsx` | the pill presses and does nothing | **1** | 1 | unit/native-skip-pill 1 |
| 8 | `ThisWeek.tsx` | the pill is still drawn disabled | **1** | 1 | unit/native-skip-pill 1 |
| 9 | `ThisWeek.tsx` | a copy of the card skips | **1** | 1 | unit/native-skip-pill 1 |
| 10 | `ThisWeek.tsx` | reduce motion still plays the motion | **1** | 1 | unit/native-skip-pill 1 |
| 11 | `ThisWeek.tsx` | a tap during the press is not ignored | **1** | 1 | unit/native-skip-pill 1 |
| 12 | `ThisWeek.tsx` | the write waits for no timer | **1** | 1 | unit/native-skip-pill 1 |
| 13 | `ThisWeek.tsx` | the run card's dumbbell snaps too | **1** | 1 | unit/native-skip-pill 1 |
| 14 | `ThisWeek.tsx` | a motion turned round takes its whole time again | **1** | 2 | unit/native-skip-pill 2 |
| 15 | `ThisWeek.tsx` | the card's work dims to 30% | **1** | 1 | unit/native-skip-pill 1 |
| 16 | `ThisWeek.tsx` | the card's ground runs to its own colour | **1** | 1 | unit/native-skip-pill 1 |
| 17 | `ThisWeek.tsx` | the cards are handed no tap | **1** | 1 | unit/native-skip-pill 1 |
| 18 | `skip-motion.ts` | the card fades at normal speed, not three times as slow | **1** | 1 | unit/native-skip-pill 1 |
| 19 | `skip-motion.ts` | the snap takes 500 ms, not 520 | **1** | 1 | unit/native-skip-pill 1 |
| 20 | `skip-motion.ts` | the busy time drops its last 150 ms | **1** | 1 | unit/native-skip-pill 1 |
| 21 | `skip-motion.ts` | the press shrinks to 75%, not 70% | **1** | 1 | unit/native-skip-pill 1 |
| 22 | `skip-motion.ts` | the fall turns to 28 degrees, not 30 | **1** | 2 | unit/native-skip-pill 2 |
| 23 | `skip-motion.ts` | the ease is the clock | **1** | 2 | unit/native-skip-pill 2 |
| 24 | `skip-motion.ts` | the left half turns the wrong way | **1** | 1 | unit/native-skip-pill 1 |
| 25 | `skip-motion.ts` | a half jumps to the next step | **1** | 1 | unit/native-skip-pill 1 |
| 26 | `marks.tsx` | the dumbbell takes no pose part way | **1** | 1 | unit/native-skip-pill 1 |
| 27 | `marks.tsx` | the whole dumbbell droops | **1** | 1 | unit/native-this-week 1 |
| 28 | `mile-nudge-model.ts` | a day skipped by hand counts | **1** | 3 | unit/mile-nudge-model 3 |
| 29 | `mile-nudge-model.ts` | a run skipped on its own counts | **1** | 2 | unit/mile-nudge-model 2 |
| 30 | `mile-nudge-model.ts` | a lift skipped alone passes the run over | **1** | 2 | unit/mile-nudge-model 2 |
| 31 | `nudge-screen.ts` | the screen hands the judge no part skips | **1** | 1 | unit/mile-nudge-model 1 |
| 32 | `week-readers.ts` | This Week floors the days again | **1** | 1 | unit/calendar-days 1 |
| 33 | `state-progress.ts` | Progress floors the days again | **1** | 1 | unit/calendar-days 1 |
| 34 | `state-overlays.ts` | weekOfDate floors the days again | **1** | 1 | unit/calendar-days 1 |
| 35 | `state-refresh.ts` | the launch floors the days again | **1** | 1 | unit/calendar-days 1 |
| 36 | `ThisWeek.tsx` | the fade runs on the JavaScript thread | **1** | 1 | unit/native-skip-pill 1 |
| 37 | `ThisWeek.tsx` | the fade runs on the clock, not ease-out | **1** | 1 | unit/native-skip-pill 1 |
| 38 | `ThisWeek.tsx` | the ground under an undo is the lit one | **1** | 1 | unit/native-skip-pill 1 |
| 39 | `ThisWeek.tsx` | the dumbbell does not move | **1** | 1 | unit/native-skip-pill 1 |
| 40 | `ThisWeek.tsx` | the still dumbbell is always whole | **1** | 1 | unit/native-skip-pill 1 |
| 41 | `ThisWeek.tsx` | the run card's dumbbell moves | **1** | 1 | unit/native-skip-pill 1 |
| 42 | `ThisWeek.tsx` | a button's change plays under reduce motion | **1** | 1 | unit/native-skip-pill 1 |
| 43 | `ThisWeek.tsx` | a button's change plays on another day | **1** | 1 | unit/native-skip-pill 1 |
| 44 | `ThisWeek.tsx` | every look change plays, a skip or not | **1** | 1 | unit/native-skip-pill 1 |
| 45 | `ThisWeek.tsx` | the buttons change at the pop's speed | **1** | 1 | unit/native-skip-pill 1 |
| 46 | `ThisWeek.tsx` | the button's height runs on the clock | **1** | 1 | unit/native-skip-pill 1 |
| 47 | `ThisWeek.tsx` | the colours run on MOVE | **1** | 1 | unit/native-skip-pill 1 |
| 48 | `ThisWeek.tsx` | the height runs from the new look | **1** | 1 | unit/native-skip-pill 1 |
| 49 | `ThisWeek.tsx` | the look it had does not stay under the one coming in | **1** | 1 | unit/native-skip-pill 1 |
| 50 | `ThisWeek.tsx` | the button keeps its own ground while it moves | **1** | 1 | unit/native-skip-pill 1 |
| 51 | `ThisWeek.tsx` | the mark takes its new ink at once | **1** | 1 | unit/native-skip-pill 1 |
| 52 | `ThisWeek.tsx` | the words keep the colour they had | **1** | 1 | unit/native-skip-pill 1 |
| 53 | `ThisWeek.tsx` | the words take their new colour at once | **1** | 1 | unit/native-skip-pill 1 |
| 54 | `ThisWeek.tsx` | the mark keeps its old ink | **1** | 1 | unit/native-skip-pill 1 |
| 55 | `ThisWeek.tsx` | the screen marks no moment | **1** | 1 | unit/native-skip-pill 1 |
| 56 | `ThisWeek.tsx` | the cards are handed no moment | **1** | 1 | unit/native-skip-pill 1 |
| 57 | `skip-motion.ts` | a turn round starts over | **1** | 1 | unit/native-skip-pill 1 |
| 58 | `skip-motion.ts` | forward again starts over | **1** | 1 | unit/native-skip-pill 1 |
| 59 | `skip-motion.ts` | a look no skip changed still moves | **1** | 1 | unit/native-skip-pill 1 |
| 60 | `skip-motion.ts` | the lead is 48 tall | **1** | 1 | unit/native-skip-pill 1 |
| 61 | `skip-motion.ts` | MOVE eases out late | **1** | 1 | unit/native-skip-pill 1 |
| 62 | `skip-motion.ts` | EASE starts at 0.3 | **1** | 1 | unit/native-skip-pill 1 |
| 63 | `skip-motion.ts` | a curve's points are the clock | **1** | 1 | unit/native-skip-pill 1 |
| 64 | `skip-motion.ts` | the window is three seconds | **1** | 1 | unit/native-skip-pill 1 |
| 65 | `marks.tsx` | the halves turn about their middles | **1** | 1 | unit/native-skip-pill 1 |
| 66 | `marks.tsx` | both halves turn the same way | **1** | 1 | unit/native-skip-pill 1 |
| 67 | `marks.tsx` | the halves move in the 24 box's units at full size | **1** | 1 | unit/native-skip-pill 1 |
| 68 | `week-screen.ts` | Reopen on the lift's own mark leaves the mark | **2** | 2 | integration/lift-done 1, unit/native-this-week 1 |
| 69 | `week-screen.ts` | Reopen on the lift's own mark takes no snapshot | **1** | 1 | unit/native-this-week 1 |
| 70 | `week-view-model.ts` | a Wildcard before the start draws no W | **1** | 1 | integration/wildcard-before-start 1 |
| 71 | `week-view-model.ts` | a Wildcard before the start says nothing on today's card | **1** | 2 | integration/wildcard-before-start 2 |
| 72 | `phase-words.ts` | a moved race's plan is read by the program's weeks | **1** | 1 | integration/phase-pill 1 |
| 73 | `phase-words.ts` | a late starter's climb past the plan's peak is a taper | **1** | 1 | integration/phase-pill 1 |
| 74 | `phase-words.ts` | another sport's lighter week names a race plan's | **1** | 1 | integration/phase-pill 1 |
| 75 | `phase-words.ts` | a swim plan's lighter week is not seen | **1** | 1 | integration/phase-pill 1 |
| 76 | `phase-words.ts` | a cardio goal shows its lifting deloads | **2** | 7 | integration/phase-pill 6, unit/week-view-model 1 |
| 77 | `phase-words.ts` | the plan's peak week reads the split | **1** | 3 | integration/phase-pill 3 |
| 78 | `phase-words.ts` | a lighter week right before the taper is a Deload | **1** | 1 | unit/week-view-model 1 |
| 79 | `week-view-model.ts` | a deload loses its arrow | **2** | 11 | integration/phase-pill 9, unit/week-view-model 2 |
| 80 | `state-refresh.ts` | an added move goes at the next launch | **1** | 5 | integration/day-edits 5 |
| 81 | `state-refresh.ts` | a swap on an added move goes at the next launch | **1** | 1 | integration/day-edits 1 |
| 82 | `state-day-edits.ts` | an added move's skip is not kept | **1** | 1 | integration/day-edits 1 |

- Breaks made: **82** of 82. Let through by every file: **0**.
