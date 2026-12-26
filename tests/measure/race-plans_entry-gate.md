# Race plans: a late or light start, and a gate for it

Post-v1.13.0, 2026-12-26, read only. The four tables are read off programs the engine builds at 1.13.0; the gates are
arithmetic on those rows (the engine has none). Call 8 is D357's proposed gate, its climbing half; "simple" is A6's.
An athlete is one number, the longest recent run in miles. Miles of a run given in minutes are at easy pace, 8:00 mile
unless a part says every chart row. A copy of 1.7.0's tables: `git show v1.7.0:core/src/engine/nrc-race-bike-swim.ts`.
Run: `cd tests && node --no-warnings measure/race-plans_entry-gate.ts <1.7.0's nrc-race-bike-swim.ts>`

```
## 0. The reader against the ruled grids, and whether a race plan reads the answer at all
5K: 7 long runs read as ruled; the weeks with the answer blank, 1, 5 and 12 mi: one and the same
10K: 7 long runs read as ruled; the weeks with the answer blank, 1, 5 and 12 mi: one and the same
HALF: 13 long runs read as ruled; the weeks with the answer blank, 1, 5 and 12 mi: one and the same
MARATHON: 17 long runs read as ruled; the weeks with the answer blank, 1, 5 and 12 mi: one and the same
the same answer on a base building goal (it must move): moves

## 1. The first long run against the longest recent run: openings the app takes with no warning
| Plan | openings x athletes | gate | over 10% | over 30% | more than double | steepest first run | steepest later | longest run: least, of the table's |
|---|---|---|---|---|---|---|---|---|
| 5K | weeks 1 to 4 x 1/2/3 mi = 12 | today | 7 | 6 | 3 | +200% (week 3, 1 mi athlete, 3 mi) | +200% | 4 of 4 |
|  |  | call 8 | 7 | 4 | 0 | +50% (week 1, 1 mi athlete, 1.5 mi) | +50% | 3 of 4 |
|  |  | simple | 7 | 4 | 0 | +50% (week 1, 1 mi athlete, 1.5 mi) | +50% | 3 of 4 |
| 10K | weeks 1 to 4 x 2/3/4 mi = 12 | today | 9 | 7 | 2 | +175% (week 4, 2 mi athlete, 5.5 mi) | +175% | 7 of 7 |
|  |  | call 8 | 9 | 6 | 0 | +50% (week 1, 2 mi athlete, 3 mi) | +50% | 6 of 7 |
|  |  | simple | 9 | 6 | 0 | +50% (week 1, 2 mi athlete, 3 mi) | +50% | 6 of 7 |
| HALF | weeks 1 to 8 x 3/4/5/6 mi = 32 | today | 23 | 18 | 7 | +233% (week 8, 3 mi athlete, 10 mi) | +233% | 12 of 12 |
|  |  | call 8 | 23 | 7 | 0 | +33% (week 2, 3 mi athlete, 4 mi) | +33% | 6 of 12 |
|  |  | simple | 23 | 7 | 0 | +33% (week 2, 3 mi athlete, 4 mi) | +33% | 8 of 12 |
| MARATHON | weeks 1 to 6 x 4/6/8/10 mi = 24 | today | 10 | 7 | 1 | +133% (week 6, 4 mi athlete, 9.3 mi) | +133% | 18 of 18 |
|  |  | call 8 | 9 | 0 | 0 | +25% (week 1, 4 mi athlete, 5 mi) | +25% | 12 of 18 |
|  |  | simple | 10 | 0 | 0 | +25% (week 1, 4 mi athlete, 5 mi) | +25% | 13 of 18 |

## 1. The first long run against the longest recent run: openings under the floor, warned today
| Plan | openings x athletes | gate | over 10% | over 30% | more than double | steepest first run | steepest later | longest run: least, of the table's |
|---|---|---|---|---|---|---|---|---|
| 5K | weeks 5 to 7 x 1/2/3 mi = 9 | today | 8 | 7 | 3 | +300% (week 6, 1 mi athlete, 4 mi) | +300% | 3.1 of 4 |
|  |  | call 8 | 8 | 3 | 0 | +50% (week 5, 1 mi athlete, 1.5 mi) | +50% | 1.5 of 4 |
|  |  | simple | 8 | 3 | 0 | +50% (week 5, 1 mi athlete, 1.5 mi) | +50% | 1.5 of 4 |
| 10K | weeks 5 to 7 x 2/3/4 mi = 9 | today | 9 | 9 | 6 | +250% (week 6, 2 mi athlete, 7 mi) | +250% | 6.2 of 7 |
|  |  | call 8 | 9 | 6 | 0 | +50% (week 5, 2 mi athlete, 3 mi) | +50% | 3 of 7 |
|  |  | simple | 9 | 6 | 0 | +50% (week 5, 2 mi athlete, 3 mi) | +50% | 3 of 7 |
| HALF | weeks 9 to 13 x 3/4/5/6 mi = 20 | today | 19 | 18 | 8 | +300% (week 11, 3 mi athlete, 12 mi) | +300% | 6 of 12 |
|  |  | call 8 | 11 | 3 | 0 | +33% (week 9, 3 mi athlete, 4 mi) | +33% | 4 of 12 |
|  |  | simple | 19 | 5 | 0 | +33% (week 9, 3 mi athlete, 4 mi) | +33% | 4 of 12 |
| MARATHON | weeks 7 to 17 x 4/6/8/10 mi = 44 | today | 38 | 33 | 16 | +350% (week 14, 4 mi athlete, 18 mi) | +350% | 10 of 18 |
|  |  | call 8 | 27 | 0 | 0 | +25% (week 8, 4 mi athlete, 5 mi) | +25% | 5 of 18 |
|  |  | simple | 31 | 0 | 0 | +25% (week 7, 4 mi athlete, 5 mi) | +25% | 5 of 18 |

## 2. The table's own steepest rise, for scale
5K: +25%; weeks over 10%: 4 of 7
10K: +22%; weeks over 10%: 5 of 7
HALF: +22%; weeks over 10%: 6 of 13
MARATHON: +24%; weeks over 10%: 9 of 17

## 3. The speed day of the opening week against the longest recent run, in minutes at easy pace (8:00 mile)
row = the speed day of the latest climbing row whose long run is no longer than the gated one
| Plan | openings x athletes | speed day over the longest run by 10%, today | by row | more than double, today | by row |
|---|---|---|---|---|---|
| 5K | 21 | 20 | 20 | 8 | 7 |
| 10K | 21 | 14 | 13 | 2 | 0 |
| HALF | 52 | 13 | 13 | 0 | 0 |
| MARATHON | 68 | 2 | 0 | 0 | 0 |

## 4. Whole plans under each gate
5K opens week 1, longest recent run 1
  today   2, 2.5, 3, 3, 3.5, 4, 3.1 | longest 4
  call 8  1.5, 2, 2.5, 3, 3.5, 4, 3.1 | longest 4
  simple  1.5, 2, 2.5, 3, 3.5, 4, 3.1 | longest 4
  rows    1, 1, 2, 4, 5, 6, 7  (a row twice running)
5K opens week 4, longest recent run 1
  today   3, 3.5, 4, 3.1 | longest 4
  call 8  1.5, 2, 2.5, 3 | longest 3
  simple  1.5, 2, 2.5, 3 | longest 3
  rows    1, 1, 2, 4  (a row twice running)
10K opens week 1, longest recent run 2
  today   3.1, 3.7, 4.5, 5.5, 6.2, 7, 6.2 | longest 7
  call 8  3, 3.7, 4.5, 5.5, 6.2, 7, 6.2 | longest 7
  simple  3, 3.7, 4.5, 5.5, 6.2, 7, 6.2 | longest 7
  rows    1, 2, 3, 4, 5, 6, 7
10K opens week 4, longest recent run 3
  today   5.5, 6.2, 7, 6.2 | longest 7
  call 8  4, 5, 6, 6.2 | longest 6.2
  simple  4, 5, 6, 6.2 | longest 6.2
  rows    2, 3, 4, 7
10K opens week 5, longest recent run 2
  today   6.2, 7, 6.2 | longest 7
  call 8  3, 4, 5 | longest 5
  simple  3, 4, 5 | longest 5
  rows    1, 2, 3
HALF opens week 1, longest recent run 2
  today   3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | longest 12
  call 8  3, 4, 5, 6, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | longest 12
  simple  3, 4, 5, 6, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | longest 12
  rows    1, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13  (a row twice running)
HALF opens week 1, longest recent run 5
  today   3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | longest 12
  call 8  3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | longest 12
  simple  3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | longest 12
  rows    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13
HALF opens week 5, longest recent run 4
  today   6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | longest 12
  call 8  5, 6, 7, 8, 9, 6, 10, 6.5, 6 | longest 10
  simple  5, 6, 7, 8, 9, 8, 10, 8, 6 | longest 10
  rows    2, 3, 5, 6, 7, 10, 8, 12, 13
HALF opens week 7, longest recent run 5
  today   9, 10, 11, 8, 12, 8, 6 | longest 12
  call 8  6, 7, 8, 5, 9, 6, 6 | longest 9
  simple  6, 7, 8, 8, 9, 8, 6 | longest 9
  rows    3, 5, 6, 10, 7, 12, 13
HALF opens week 8, longest recent run 3
  today   10, 11, 8, 12, 8, 6 | longest 12
  call 8  4, 5, 3, 6, 4, 6 | longest 6
  simple  4, 5, 6, 7, 8, 6 | longest 8
  rows    1, 2, 3, 5, 12, 13
HALF opens week 8, longest recent run 5
  today   10, 11, 8, 12, 8, 6 | longest 12
  call 8  6, 7, 4.5, 8, 5, 6 | longest 8
  simple  6, 7, 8, 9, 8, 6 | longest 9
  rows    3, 5, 10, 7, 12, 13
HALF opens week 9, longest recent run 3
  today   11, 8, 12, 8, 6 | longest 12
  call 8  4, 2.5, 5, 3, 6 | longest 6
  simple  4, 5, 6, 7, 6 | longest 7
  rows    1, 2, 3, 5, 13
HALF opens week 9, longest recent run 5
  today   11, 8, 12, 8, 6 | longest 12
  call 8  6, 4, 7, 4.5, 6 | longest 7
  simple  6, 7, 8, 8, 6 | longest 8
  rows    3, 5, 6, 12, 13
HALF opens week 11, longest recent run 5
  today   12, 8, 6 | longest 12
  call 8  6, 4, 6 | longest 6
  simple  6, 7, 6 | longest 7
  rows    3, 5, 13
MARATHON opens week 1, longest recent run 3
  today   5, 6.2, 7, 6.2, 8, 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  call 8  4, 5, 6, 4, 7, 8, 5, 9, 10, 11, 12, 13, 8.5, 14, 15, 12, 10 | longest 15
  simple  4, 5, 6, 6.2, 7, 8, 7, 9, 10, 11, 12, 13.5, 8.6, 15, 15, 12, 10 | longest 15
  rows    1, 1, 1, 4, 3, 5, 7, 5, 6, 8, 8, 9, 13, 11, 15, 16, 17  (a row twice running)
MARATHON opens week 1, longest recent run 4
  today   5, 6.2, 7, 6.2, 8, 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  call 8  5, 6.2, 7, 6.2, 8, 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  simple  5, 6.2, 7, 6.2, 8, 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  rows    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17
MARATHON opens week 5, longest recent run 5
  today   8, 9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  call 8  6, 7, 4.5, 8, 9, 10, 11, 12, 8, 13, 14, 12, 10 | longest 14
  simple  6, 7, 7, 8, 9, 10, 11, 12.5, 8.6, 14, 15, 12, 10 | longest 15
  rows    1, 3, 7, 5, 5, 6, 8, 9, 13, 11, 15, 16, 17  (a row twice running)
MARATHON opens week 6, longest recent run 6
  today   9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  call 8  7, 4.5, 8, 9, 10, 11, 12, 8, 13, 14, 12, 10 | longest 14
  simple  7, 7, 8, 9, 10, 11, 12.5, 8.6, 14, 15, 12, 10 | longest 15
  rows    3, 7, 5, 5, 6, 8, 9, 13, 11, 15, 16, 17  (a row twice running)
MARATHON opens week 6, longest recent run 10
  today   9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  call 8  9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  simple  9.3, 7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  rows    6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17
MARATHON opens week 7, longest recent run 4
  today   7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  call 8  2.5, 5, 6, 7, 8, 9, 6, 10, 11, 12, 10 | longest 12
  simple  5, 6, 7, 8, 9, 10, 8.6, 11, 12, 12, 10 | longest 12
  rows    1, 1, 3, 5, 5, 6, 13, 8, 8, 16, 17  (a row twice running)
MARATHON opens week 7, longest recent run 6
  today   7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  call 8  4, 7, 8, 9, 10, 11, 7, 12, 13, 12, 10 | longest 13
  simple  7, 8, 9, 10, 11, 12.5, 8.6, 14, 15, 12, 10 | longest 15
  rows    7, 5, 5, 6, 8, 9, 13, 11, 15, 16, 17  (a row twice running)
MARATHON opens week 7, longest recent run 10
  today   7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  call 8  6.5, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  simple  7, 11, 12.5, 11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  rows    7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17
MARATHON opens week 10, longest recent run 6
  today   11.4, 14, 16, 8.6, 18, 15, 12, 10 | longest 18
  call 8  7, 8, 9, 6, 10, 11, 12, 10 | longest 12
  simple  7, 8, 9, 8.6, 10, 11, 12, 10 | longest 12
  rows    3, 5, 5, 13, 6, 8, 16, 17  (a row twice running)
the simple gate changes 117 of 162 starts; a row runs twice in a row in 40 of 162

## 5. On the table at the start: does a gate leave an athlete on schedule alone, at every opening and chart row
call 8: moved 89 of 352
simple: moved 0 of 352

## 6. A program that switched from the 1.7.0 tables at week w: the first long run over the longest of the four weeks before, staying → switching
5K: 4 of 6 switch weeks steeper than staying and over 10%. week 2: 1 → 2.5 mi, +150% (staying +43%); week 3: 1.4 → 3 mi, +110% (staying +67%); week 4: 2.4 → 3 mi, +26% (staying +20%); week 5: 2.9 → 3.5 mi, +22% (staying +10%)
10K: 3 of 6 switch weeks steeper than staying and over 10%. week 2: 3.1 → 3.7 mi, +19% (staying 0%); week 3: 3.1 → 4.5 mi, +45% (staying +29%); week 4: 4 → 5.5 mi, +38% (staying +25%)
HALF: 3 of 12 switch weeks steeper than staying and over 10%. week 2: 3.1 → 4.5 mi, +45% (staying +29%); week 3: 4 → 5.5 mi, +38% (staying +25%); week 4: 5 → 6.5 mi, +30% (staying +24%)
MARATHON: 0 of 16 switch weeks steeper than staying and over 10%. 

## 7. The race date brought forward by n weeks from week w, on schedule until then: the next long run over the longest so far, today and under the simple gate
5K: over 30% in 9 of 15, more than double in 0; steepest +100% (week 2, 4 weeks sooner); under the gate +25%
10K: over 30% in 12 of 15, more than double in 1; steepest +126% (week 2, 4 weeks sooner); under the gate +29%
HALF: over 30% in 40 of 66, more than double in 11; steepest +224% (week 2, 9 weeks sooner); under the gate +22%
MARATHON: over 30% in 68 of 120, more than double in 20; steepest +260% (week 2, 12 weeks sooner); under the gate +20%

## 8. Every opening, every athlete, every chart row: the simple gate broken
93600 long runs: 0 past the rule or the table, 0 more than double
the "too late" line (the longest run stays under two thirds of the table's): 44 of 162 starts, 0 of them with no warning today. By plan: 5K 4 (0), 10K 3 (0), HALF 14 (0), MARATHON 23 (0)
```
