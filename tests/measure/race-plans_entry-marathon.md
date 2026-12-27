# Race plans: a late or light start on the marathon

Post-v1.13.0, 2026-12-26, read only. How far D357 A6 gets a held marathon start with a step of 1, 1.5 or 2 miles, what the
bigger step costs, and which starts never reach 16 miles, the least longest run A3 allows. Rows read from the engine's text
at 1.13.0; the gate is arithmetic, the engine has none. 11.4 is the two hour run and 8.6 the 90 minute one, at an 8:00 mile.
Run: `node --no-warnings tests/measure/race-plans_entry-marathon.ts`

```
## 1. The tables' own steps: every rise to a new longest run, in miles
5K: 0.5, 0.5, 0.5, 0.5; the middle one 0.5
10K: 0.6, 0.7, 0.8, 0.8, 1; the middle one 0.8
HALF: 0.8, 1, 1, 1, 1, 1, 1, 1.5; the middle one 1
MARATHON: 0.8, 1, 1.2, 1.3, 1.5, 1.5, 1.7, 2, 2; the middle one 1.5

## 2. openings with no warning today, weeks 1 to 6 x 3/4/5/6/8/10 mi: the longest run before the race
| step | 3 | 4 | 5 | 6 | 8 | 10 | steepest rise over the longest so far | rises over 30% | never 16 mi |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 12 to 15 | 13 to 18 | 15 to 18 | 15 to 18 | 18 to 18 | 18 to 18 | 33% | 6 of 522 | 18 of 36 |
| 1.5 | 15 to 18 | 15.5 to 18 | 15.5 to 18 | 15.5 to 18 | 18 to 18 | 18 to 18 | 50% | 17 of 522 | 8 of 36 |
| 2 | 17 to 18 | 17 to 18 | 17 to 18 | 18 to 18 | 18 to 18 | 18 to 18 | 67% | 22 of 522 | 0 of 36 |

## 2. under the floor, weeks 7 to 12 x 3/4/5/6/8/10 mi: the longest run before the race
| step | 3 | 4 | 5 | 6 | 8 | 10 | steepest rise over the longest so far | rises over 30% | never 16 mi |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 9 to 12 | 10 to 12 | 10 to 13 | 11 to 15 | 12 to 15 | 13 to 18 | 33% | 6 of 306 | 34 of 36 |
| 1.5 | 10.5 to 15 | 11.5 to 15 | 12 to 15.5 | 12 to 15.5 | 12.5 to 15.5 | 14.5 to 18 | 50% | 18 of 306 | 33 of 36 |
| 2 | 12 to 17 | 12 to 17 | 12.5 to 17 | 12.5 to 17 | 14 to 18 | 15 to 18 | 67% | 35 of 306 | 19 of 36 |

## 3. Week by week, and the whole week in minutes (8:00 mile, four runs, the first two speed days eased)
opens week 1, longest 3 mi
  1: 4, 5, 6, 6.2, 7, 8, 7, 9, 10, 11, 12, 13.5, 8.6, 15, 15, 12, 10 | longest 15 | weeks 123, 133, 154, 144, 183, 201, 169, 221, 230, 254, 249, 256, 190, 274, 258, 236, 206 | steepest week 19%
  1.5: 4.5, 6, 7, 6.2, 8, 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18 | weeks 128, 143, 165, 144, 193, 215, 169, 242, 256, 258, 270, 282, 190, 305, 258, 236, 206 | steepest week 17%
  2: 5, 6.2, 7, 6.2, 8, 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18 | weeks 134, 145, 165, 144, 193, 215, 169, 242, 256, 258, 270, 282, 190, 305, 258, 236, 206 | steepest week 17%
opens week 6, longest 4 mi
  1: 5, 6, 7, 8, 9, 10, 11, 8.6, 12, 13, 12, 10 | longest 13 | weeks 159, 153, 200, 209, 233, 228, 230, 190, 242, 237, 236, 206 | steepest week 26%
  1.5: 5.5, 7, 8.5, 10, 11.4, 12.5, 14, 8.6, 15.5, 15, 12, 10 | longest 15.5 | weeks 164, 169, 215, 230, 258, 254, 261, 190, 279, 258, 236, 206 | steepest week 27%
  2: 6, 7, 9, 11, 11.4, 13, 15, 8.6, 17, 15, 12, 10 | longest 17 | weeks 169, 169, 221, 241, 258, 260, 272, 190, 295, 258, 236, 206 | steepest week 31%
opens week 6, longest 5 mi
  1: 6, 7, 8, 9, 10, 11, 12.5, 8.6, 14, 15, 12, 10 | longest 15 | weeks 169, 169, 210, 220, 243, 239, 245, 190, 263, 258, 236, 206 | steepest week 24%
  1.5: 6.5, 7, 8.5, 10, 11.4, 12.5, 14, 8.6, 15.5, 15, 12, 10 | longest 15.5 | weeks 174, 169, 215, 230, 258, 254, 261, 190, 279, 258, 236, 206 | steepest week 24%
  2: 7, 7, 9, 11, 11.4, 13, 15, 8.6, 17, 15, 12, 10 | longest 17 | weeks 180, 169, 221, 241, 258, 260, 272, 190, 295, 258, 236, 206 | steepest week 23%
opens week 6, longest 6 mi
  1: 7, 7, 8, 9, 10, 11, 12.5, 8.6, 14, 15, 12, 10 | longest 15 | weeks 180, 169, 210, 220, 243, 239, 245, 190, 263, 258, 236, 206 | steepest week 17%
  1.5: 7.5, 7, 9, 10.5, 11.4, 12.5, 14, 8.6, 15.5, 15, 12, 10 | longest 15.5 | weeks 185, 169, 221, 235, 258, 254, 261, 190, 279, 258, 236, 206 | steepest week 19%
  2: 8, 7, 10, 12, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18 | weeks 190, 169, 231, 251, 258, 270, 282, 190, 305, 258, 236, 206 | steepest week 22%
opens week 6, longest 8 mi
  1: 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18 | weeks 215, 169, 242, 256, 258, 270, 282, 190, 305, 258, 236, 206 | steepest week 13%
  1.5: 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18 | weeks 215, 169, 242, 256, 258, 270, 282, 190, 305, 258, 236, 206 | steepest week 13%
  2: 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18 | weeks 215, 169, 242, 256, 258, 270, 282, 190, 305, 258, 236, 206 | steepest week 13%
opens week 4, longest 5 mi
  1: 6, 7, 8, 7, 9, 10, 11, 12, 13.5, 8.6, 15, 15, 12, 10 | longest 15 | weeks 149, 169, 201, 169, 221, 230, 254, 249, 256, 190, 274, 258, 236, 206 | steepest week 19%
  1.5: 6.2, 7.5, 9, 7, 10.5, 12, 11.4, 13.5, 15, 8.6, 16.5, 15, 12, 10 | longest 16.5 | weeks 144, 174, 212, 169, 236, 251, 258, 265, 272, 190, 289, 258, 236, 206 | steepest week 22%
  2: 6.2, 8, 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18 | weeks 144, 193, 215, 169, 242, 256, 258, 270, 282, 190, 305, 258, 236, 206 | steepest week 34%
opens week 3, longest 4 mi
  1: 5, 6, 7, 8, 7, 9, 10, 11, 12, 13.5, 8.6, 15, 15, 12, 10 | longest 15 | weeks 144, 143, 183, 201, 169, 221, 230, 254, 249, 256, 190, 274, 258, 236, 206 | steepest week 27%
  1.5: 5.5, 6.2, 7.5, 9, 7, 10.5, 12, 11.4, 13.5, 15, 8.6, 16.5, 15, 12, 10 | longest 16.5 | weeks 149, 144, 188, 212, 169, 236, 251, 258, 265, 272, 190, 289, 258, 236, 206 | steepest week 26%
  2: 6, 6.2, 8, 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18 | weeks 154, 144, 193, 215, 169, 242, 256, 258, 270, 282, 190, 305, 258, 236, 206 | steepest week 25%
the plan itself: 134, 145, 165, 144, 193, 215, 169, 242, 256, 258, 270, 282, 190, 305, 258, 236, 206 | steepest week 17%

## 4. Pointing to the half: the least longest run in the past month that reaches 16 miles, by opening week
8:00 mile, step 1: week 1: 4, week 2: 5, week 3: 6, week 4: 7, week 5: 7, week 6: 8, week 7: 9.5, week 8: 9.5, week 9: 11, week 10: 12, week 11: 12, week 12: 13
8:00 mile, step 1.5: week 1: 1, week 2: 1.5, week 3: 2.5, week 4: 4, week 5: 5.5, week 6: 7, week 7: 8.5, week 8: 8.5, week 9: 10, week 10: 11.5, week 11: 11.5, week 12: 13
the slowest chart row, step 1: week 1: 4, week 2: 5, week 3: 6, week 4: 7, week 5: 7, week 6: 8, week 7: 9.5, week 8: 9.5, week 9: 11, week 10: 12.5, week 11: 12.5, week 12: 13.5
the slowest chart row, step 1.5: week 1: 1, week 2: 1.5, week 3: 2.5, week 4: 4, week 5: 5.5, week 6: 7, week 7: 8.5, week 8: 8.5, week 9: 10, week 10: 11.5, week 11: 11.5, week 12: 13

on schedule, step 1.5: moved 0 of 85; more than double 0
```
