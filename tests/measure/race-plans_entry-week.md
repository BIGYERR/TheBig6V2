# Race plans: the rest of a late or light starter's week

Post-v1.13.0, 2026-12-26, read only. Once D357 A6 holds the long run, are the speed day, the second speed day and the easy
runs too much, and what does easing them cost? Rows read from the engine's text at 1.13.0; the ways of easing are
arithmetic, the engine has none. Four runs a week, 8:00 mile. The week lines at the end read long run miles / hard
minutes / whole week minutes.
Run: `node --no-warnings tests/measure/race-plans_entry-week.ts --weeks`

```
## 1. What the plans ask on the speed day, by week: hard minutes (whole run). The build is in the first weeks
5K: 1: 7 (36), 2: 8 (30), 3: 11 (36), 4: 18 (36), 5: 20 (44), 6: 25 (40), 7: 16 (38)
10K: 1: 8 (30), 2: 18 (36), 3: 16 (40), 4: 25 (40), 5: 20 (46), 6: 25 (48), 7: 16 (38)
HALF: 1: 7 (36), 2: 18 (36), 3: 15 (36), 4: 25 (40), 5: 23 (38), 6: 7 (34), 7: 22 (46), 8: 20 (46), 9: 30 (45), 10: 22 (44), 11: 25 (48), 12: 14 (35), 13: 18 (36)
MARATHON: 1: 7 (36), 2: 8 (30), 3: 18 (36), 4: 5 (29), 5: 22 (44), 6: 15 (47), 7: 20 (35), 8: 22 (46), 9: 25 (40), 10: 25 (48), 11: 23 (38), 12: 7 (34), 13: 14 (35), 14: 14 (36), 15: 8 (30), 16: 20 (35), 17: 9 (36)

## 2. Held starts, the speed day left as the calendar has it
| Plan | athlete | held starts | first speed day: hard minutes, held start | the plan's own first two weeks | hard share of the week: on schedule, most | held weeks, most | held weeks over it | speed day longer than that week's long run, held weeks | an easy run longer than the long run |
|---|---|---|---|---|---|---|---|---|---|
| 5K | one speed day | 13 | 7 to 25, middle 18 | 7, 8 | 18% | 23% | 10 of 32 | 32 of 32 | 12 of 32 |
| 5K | advanced, two speed days | 13 | 14 to 31, middle 25 | 17, 14 | 23% | 28% | 11 of 32 | 32 of 32 | 12 of 32 |
| 10K | one speed day | 16 | 8 to 25, middle 20 | 8, 18 | 15% | 18% | 7 of 38 | 10 of 38 | 3 of 38 |
| 10K | advanced, two speed days | 16 | 16 to 47, middle 31 | 18, 27 | 27% | 31% | 6 of 38 | 13 of 38 | 3 of 38 |
| HALF | one speed day | 39 | 7 to 30, middle 22 | 7, 18 | 15% | 20% | 25 of 133 | 5 of 133 | 0 of 133 |
| HALF | advanced, two speed days | 39 | 14 to 48, middle 28 | 15, 27 | 23% | 29% | 20 of 133 | 7 of 133 | 0 of 133 |
| MARATHON | one speed day | 43 | 5 to 25, middle 18 | 7, 8 | 12% | 14% | 10 of 166 | 0 of 166 | 0 of 166 |

## 3. Four ways to run the speed day of a held start, one speed day
| Plan | way | first speed day, hard minutes: most | second: most | hard share of the week: most | weeks over the plan's own most | hard minutes before race week, against the calendar's | race pace minutes kept | same session two weeks running |
|---|---|---|---|---|---|---|---|---|
| 5K | plan | 25 | 25 | 23% | 10 of 45 | 100% | 100% | 0 of 13 |
|  | fit row | 20 | 18 | 18% | 0 of 45 | 71% | 83% | 6 of 13 |
|  | fewer reps | 22 | 19 | 18% | 0 of 45 | 79% | 78% | 0 of 13 |
|  | ramp | 16 | 18 | 21% | 4 of 45 | 78% | 77% | 0 of 13 |
| 10K | plan | 25 | 25 | 18% | 7 of 53 | 100% | 100% | 0 of 16 |
|  | fit row | 18 | 25 | 15% | 0 of 53 | 89% | 51% | 0 of 16 |
|  | fewer reps | 23 | 23 | 15% | 0 of 53 | 83% | 82% | 0 of 16 |
|  | ramp | 16 | 18 | 16% | 1 of 53 | 81% | 66% | 0 of 16 |
| HALF | plan | 30 | 30 | 20% | 25 of 233 | 100% | 100% | 0 of 39 |
|  | fit row | 23 | 23 | 15% | 0 of 233 | 86% | 116% | 0 of 39 |
|  | fewer reps | 23 | 23 | 15% | 0 of 233 | 83% | 97% | 0 of 39 |
|  | ramp | 18 | 23 | 17% | 7 of 233 | 87% | 95% | 0 of 39 |
| MARATHON | plan | 25 | 25 | 14% | 10 of 297 | 100% | 100% | 0 of 43 |
|  | fit row | 22 | 25 | 12% | 0 of 297 | 112% | 100% | 0 of 43 |
|  | fewer reps | 23 | 25 | 12% | 0 of 297 | 86% | 79% | 0 of 43 |
|  | ramp | 20 | 25 | 12% | 0 of 297 | 88% | 68% | 2 of 43 |

## 4. The advanced athlete's second speed day while the long run is held: kept, or an easy run instead
5K kept: hard minutes in a held week, most 31, average 18; hard share, most 26% (on schedule, most 23%); held weeks over it 4 of 32
5K easy run instead: hard minutes in a held week, most 25, average 12; hard share, most 21% (on schedule, most 23%); held weeks over it 0 of 32
10K kept: hard minutes in a held week, most 47, average 24; hard share, most 27% (on schedule, most 27%); held weeks over it 1 of 38
10K easy run instead: hard minutes in a held week, most 25, average 15; hard share, most 16% (on schedule, most 27%); held weeks over it 0 of 38
HALF kept: hard minutes in a held week, most 48, average 29; hard share, most 26% (on schedule, most 23%); held weeks over it 5 of 133
HALF easy run instead: hard minutes in a held week, most 30, average 17; hard share, most 17% (on schedule, most 23%); held weeks over it 0 of 133

## 5. Whole weeks in minutes, the ramp on: the opening week against the plan's own week for a long run that size, and each later week over the most of the four before
| Plan | easy runs | opening week over 20% more | most | later weeks rising over 20% | most (the plan's own most) | minutes before race week, against the plan's easy runs |
|---|---|---|---|---|---|---|
| 5K | plan | 4 of 13 | 28% | 2 of 32 | 25% (18%) | 100% |
|  | no longer | 3 of 13 | 25% | 4 of 32 | 32% (18%) | 97% |
|  | share | 0 of 13 | 14% | 6 of 32 | 35% (18%) | 93% |
| 10K | plan | 3 of 16 | 27% | 1 of 37 | 27% (18%) | 100% |
|  | no longer | 1 of 16 | 20% | 3 of 37 | 27% (18%) | 100% |
|  | share | 0 of 16 | 0% | 12 of 37 | 34% (18%) | 93% |
| HALF | plan | 0 of 39 | 19% | 3 of 194 | 23% (13%) | 100% |
|  | no longer | 0 of 39 | 19% | 3 of 194 | 23% (13%) | 100% |
|  | share | 0 of 39 | 7% | 5 of 194 | 24% (13%) | 95% |
| MARATHON | plan | 11 of 43 | 38% | 7 of 254 | 28% (17%) | 100% |
|  | no longer | 11 of 43 | 38% | 7 of 254 | 28% (17%) | 100% |
|  | share | 0 of 43 | 9% | 27 of 254 | 40% (17%) | 95% |

## 6. The ramp by itself: starts it touches, and the sessions it moves, on openings with no warning and under the floor
5K no warning: 6 held starts; one session moves in 1, two in 4; hard minutes kept 88%, race pace minutes kept 82%
5K under the floor: 7 held starts; one session moves in 3, two in 2; hard minutes kept 58%, race pace minutes kept 65%
10K no warning: 7 held starts; one session moves in 1, two in 5; hard minutes kept 86%, race pace minutes kept 95%
10K under the floor: 9 held starts; one session moves in 3, two in 3; hard minutes kept 69%, race pace minutes kept 32%
HALF no warning: 21 held starts; one session moves in 9, two in 12; hard minutes kept 91%, race pace minutes kept 91%
HALF under the floor: 18 held starts; one session moves in 5, two in 7; hard minutes kept 77%, race pace minutes kept 100%
MARATHON no warning: 7 held starts; one session moves in 5, two in 2; hard minutes kept 95%, race pace minutes kept 100%
MARATHON under the floor: 36 held starts; one session moves in 10, two in 12; hard minutes kept 84%, race pace minutes kept 53%

HALF opens week 4, longest 3 mi
  plan       4/25h/137m  5/23h/146m  6/7h/162m  7/22h/180m  8/20h/195m  9/30h/205m  8/22h/178m  10/25h/218m  8/14h/164m  6/18h/144m
  ramp       4/7h/133m  5/18h/144m  6/7h/162m  7/22h/180m  8/20h/195m  9/30h/205m  8/22h/178m  10/25h/218m  8/14h/164m  6/18h/144m
  fewer reps 4/15h/127m  5/18h/140m  6/5h/158m  7/17h/173m  8/16h/189m  9/25h/199m  8/22h/178m  10/21h/213m  8/14h/164m  6/18h/144m
  fit row    4/7h/133m  5/18h/144m  6/15h/164m  7/23h/172m  8/7h/183m  9/22h/206m  8/22h/178m  10/20h/216m  8/14h/164m  6/18h/144m

HALF opens week 4, longest 4 mi
  plan       5/25h/148m  6/23h/156m  7/7h/173m  8/22h/190m  9/20h/206m  10/30h/215m  8/22h/178m  11/25h/229m  8/14h/164m  6/18h/144m
  ramp       5/7h/144m  6/18h/154m  7/7h/173m  8/22h/190m  9/20h/206m  10/30h/215m  8/22h/178m  11/25h/229m  8/14h/164m  6/18h/144m
  fewer reps 5/19h/142m  6/21h/154m  7/6h/171m  8/20h/187m  9/18h/202m  10/27h/212m  8/22h/178m  11/23h/226m  8/14h/164m  6/18h/144m
  fit row    5/18h/144m  6/15h/154m  7/23h/177m  8/7h/178m  9/22h/206m  10/20h/216m  8/22h/178m  11/30h/226m  8/14h/164m  6/18h/144m

HALF opens week 4, longest 5 mi
  plan       6/25h/158m  6.5/23h/161m  7.5/7h/178m  9/22h/201m  10/20h/216m  11/30h/226m  8/22h/178m  12/25h/239m  8/14h/164m  6/18h/144m
  ramp       6/7h/154m  6.5/23h/161m  7.5/7h/178m  9/22h/201m  10/20h/216m  11/30h/226m  8/22h/178m  12/25h/239m  8/14h/164m  6/18h/144m
  fewer reps 6/23h/156m  6.5/23h/161m  7.5/7h/178m  9/22h/201m  10/20h/216m  11/30h/226m  8/22h/178m  12/25h/239m  8/14h/164m  6/18h/144m
  fit row    6/15h/154m  6.5/23h/161m  7.5/7h/178m  9/22h/201m  10/20h/216m  11/30h/226m  8/22h/178m  12/25h/239m  8/14h/164m  6/18h/144m

HALF opens week 8, longest 5 mi
  plan       6/20h/174m  7/30h/184m  8/22h/178m  9/25h/208m  8/14h/164m  6/18h/144m
  ramp       6/7h/164m  7/18h/175m  8/22h/178m  9/25h/208m  8/14h/164m  6/18h/144m
  fewer reps 6/12h/162m  7/19h/173m  8/22h/178m  9/19h/199m  8/14h/164m  6/18h/144m
  fit row    6/15h/164m  7/23h/177m  8/22h/178m  9/22h/206m  8/14h/164m  6/18h/144m

HALF opens week 8, longest 3 mi
  plan       4/20h/153m  5/30h/163m  6/22h/157m  7/25h/187m  8/14h/164m  6/18h/144m
  ramp       4/7h/143m  5/18h/154m  6/22h/157m  7/25h/187m  8/14h/164m  6/18h/144m
  fewer reps 4/8h/134m  5/14h/146m  6/17h/150m  7/15h/173m  8/14h/164m  6/18h/144m
  fit row    4/7h/143m  5/18h/154m  6/15h/149m  7/23h/177m  8/14h/164m  6/18h/144m

10K opens week 4, longest 3 mi
  plan       4/25h/147m  5/20h/169m  6/25h/186m  6.2/16h/163m
  ramp       4/8h/137m  5/18h/159m  6/25h/186m  6.2/16h/163m
  fewer reps 4/18h/140m  5/16h/163m  6/21h/181m  6.2/16h/163m
  fit row    4/18h/143m  5/16h/163m  6/25h/178m  6.2/16h/163m

5K opens week 4, longest 1 mi
  plan       1.5/18h/97m  2/20h/115m  2.5/25h/121m  3/16h/120m
  ramp       1.5/7h/97m  2/8h/101m  2.5/25h/121m  3/16h/120m
  fewer reps 1.5/9h/86m  2/11h/103m  2.5/16h/112m  3/15h/119m
  fit row    1.5/7h/97m  2/7h/107m  2.5/8h/111m  3/18h/118m

MARATHON opens week 6, longest 6 mi
  plan       7.5/15h/196m  7/20h/169m  9/22h/221m  10.5/25h/235m  11.4/25h/258m  12.5/23h/254m  14/7h/261m  8.6/14h/190m  15.5/14h/279m  15/8h/258m  12/20h/236m  10/9h/206m
  ramp       7.5/7h/185m  7/20h/169m  9/22h/221m  10.5/25h/235m  11.4/25h/258m  12.5/23h/254m  14/7h/261m  8.6/14h/190m  15.5/14h/279m  15/8h/258m  12/20h/236m  10/9h/206m
  fewer reps 7.5/12h/190m  7/20h/169m  9/18h/215m  10.5/21h/231m  11.4/25h/258m  12.5/21h/252m  14/6h/259m  8.6/14h/190m  15.5/12h/276m  15/8h/258m  12/20h/236m  10/9h/206m
  fit row    7.5/18h/185m  7/20h/169m  9/22h/219m  10.5/15h/242m  11.4/25h/258m  12.5/25h/256m  14/23h/265m  8.6/14h/190m  15.5/23h/281m  15/8h/258m  12/20h/236m  10/9h/206m
```
