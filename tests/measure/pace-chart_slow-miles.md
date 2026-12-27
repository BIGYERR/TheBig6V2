# The pace chart past a 12:00 mile

Post-v1.13.0, 2026-12-26, read only. Run: `cd tests && node --no-warnings measure/pace-chart_slow-miles.ts`. The ruling: `docs/decisions/pace-chart.md` (D364).
Not measured: how many athletes have a mile past 12:00 (the app reports nothing back), the new card words inside the engine, and the lifting days once the 3:52 end is in.

## 1. Today: the row a mile reads

| Mile | 5K | 10K | Tempo | Half | Marathon | Easy limit | Easy |
|---|---|---|---|---|---|---|---|
| 11:00 | 11:40 | 12:00 | 12:35 | 12:55 | 13:00 | 13:10 | 13:45 |
| 12:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:03 | 14:30 |
| 13:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:03 | 14:30 |
| 14:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:03 | 14:30 |
| 15:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:03 | 14:30 |
| 16:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:03 | 14:30 |
| 18:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:03 | 14:30 |
| 20:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:03 | 14:30 |
| 25:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:03 | 14:30 |

The mile past which each pace is faster than the athlete's own best mile: fiveK 12:40, tenK 13:05, tempo 13:35, half 14:05, marathon 13:45, limit 14:03, recovery 14:30

## 2. Today: run cards that name a pace faster than the mile typed, of the run cards that name a pace
| Goal | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 | 16:00 | 18:00 | 20:00 | 25:00 |
|---|---|---|---|---|---|---|---|---|---|
| 5K | 0 of 39 | 0 of 39 | 6 of 39 | 8 of 39 | 39 of 39 | 39 of 39 | 39 of 39 | 39 of 39 | 39 of 39 |
| 10K | 0 of 40 | 0 of 40 | 5 of 40 | 9 of 40 | 40 of 40 | 40 of 40 | 40 of 40 | 40 of 40 | 40 of 40 |
| Half | 0 of 68 | 0 of 68 | 6 of 68 | 11 of 68 | 68 of 68 | 68 of 68 | 68 of 68 | 68 of 68 | 68 of 68 |
| Marathon | 0 of 86 | 0 of 86 | 8 of 86 | 16 of 86 | 86 of 86 | 86 of 86 | 86 of 86 | 86 of 86 | 86 of 86 |
| Pace goal (1.5 mi) | 0 of 22 | 0 of 22 | 0 of 22 | 0 of 22 | 22 of 22 | 22 of 22 | 22 of 22 | 22 of 22 | 22 of 22 |
| Base | 0 of 38 | 0 of 38 | 0 of 38 | 0 of 38 | 38 of 38 | 38 of 38 | 38 of 38 | 38 of 38 | 38 of 38 |

## 3. The other readers of the chart, today
A mile worked back from logged easy runs: 14:30 a mile -> 12:00, 15:30 a mile -> 12:00, 16:30 a mile -> 12:00, 18:00 a mile -> 12:00, 20:00 a mile -> 12:00
A half finish projected from a mile: 12:00 -> 3:05, 13:00 -> 3:05, 15:00 -> 3:05, 18:00 -> 3:05
12:00 mile, goal 1.5 mi in 18:00 (12:00 a mile): first reps at 11:58, last at 11:44; works toward it
13:00 mile, goal 1.5 mi in 19:30 (13:00 a mile): first reps at 11:58, last at 11:58; SAYS THE GOAL IS ALREADY MET
15:00 mile, goal 1.5 mi in 21:00 (14:00 a mile): first reps at 11:58, last at 11:58; SAYS THE GOAL IS ALREADY MET
15:00 mile, goal 1.5 mi in 22:00 (14:40 a mile): first reps at 11:58, last at 11:58; SAYS THE GOAL IS ALREADY MET
18:00 mile, goal 1.5 mi in 25:00 (16:40 a mile): first reps at 11:58, last at 11:58; SAYS THE GOAL IS ALREADY MET
The pace goal reads its weekly 1.5 mile pace on the mile column, so its easy runs meet the 12:00 end from a 11:45 mile on

## 4. What a slow athlete's easy pace could be: four ways to carry the chart on
| Mile | Today | Last row's step | Last four rows' slope | Last row's ratio | Daniels and Gilbert, 70% |
|---|---|---|---|---|---|
| 12:00 | 14:30 | 14:30 (21% over) | 14:30 (21% over) | 14:30 (21% over) | 15:35 (30% over) |
| 13:00 | 14:30 | 15:20 (18% over) | 15:23 (18% over) | 15:43 (21% over) | 16:43 (29% over) |
| 14:00 | 14:30 | 16:10 (15% over) | 16:15 (16% over) | 16:55 (21% over) | 17:51 (27% over) |
| 15:00 | 14:30 | 17:00 (13% over) | 17:08 (14% over) | 18:08 (21% over) | 18:57 (26% over) |
| 16:00 | 14:30 | 17:50 (11% over) | 18:00 (13% over) | 19:20 (21% over) | 20:04 (25% over) |
| 18:00 | 14:30 | 19:30 (8% over) | 19:45 (10% over) | 21:45 (21% over) | 22:14 (24% over) |
| 20:00 | 14:30 | 21:10 (6% over) | 21:30 (7% over) | 24:10 (21% over) | 24:22 (22% over) |
| 25:00 | 14:30 | 25:20 (1% over) | 25:53 (3% over) | 30:13 (21% over) | 29:33 (18% over) |
How far easy sits over the mile on the chart's own rows: 5:00 40%, 5:30 38%, 6:00 36%, 6:30 35%, 7:00 33%, 7:30 32%, 8:00 31%, 8:30 29%, 9:00 29%, 9:30 28%, 10:00 27%, 10:30 27%, 11:00 25%, 11:30 22%, 12:00 21%

## 5. Running 3 minutes and walking 1, the line the base plan prints today when easy is slower than 14:00
Running at 2.05 m/s (13:05 a mile, where people choose to run rather than walk) and walking at 1.34 m/s (20:01) averages 14:19 a mile. The easy limit is that slow at a 12:14 mile and slower past it, at the last row's ratio. An ordinary walk breaks the limit from a 17:06 mile on.

## 6. The candidate: the last row's ratio, held to a 25:00 mile

| Mile | 5K | 10K | Tempo | Half | Marathon | Easy limit | Easy |
|---|---|---|---|---|---|---|---|
| 11:00 | 11:40 | 12:00 | 12:35 | 12:55 | 13:00 | 13:10 | 13:45 |
| 12:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:03 | 14:30 |
| 13:00 | 13:43 | 14:10 | 14:43 | 15:15 | 14:54 | 15:13 | 15:43 |
| 14:00 | 14:47 | 15:16 | 15:51 | 16:26 | 16:03 | 16:23 | 16:55 |
| 15:00 | 15:50 | 16:21 | 16:59 | 17:36 | 17:11 | 17:34 | 18:08 |
| 16:00 | 16:53 | 17:27 | 18:07 | 18:47 | 18:20 | 18:44 | 19:20 |
| 18:00 | 19:00 | 19:37 | 20:23 | 21:07 | 20:38 | 21:04 | 21:45 |
| 20:00 | 21:06 | 21:48 | 22:38 | 23:28 | 22:55 | 23:24 | 24:10 |
| 25:00 | 26:23 | 27:15 | 28:18 | 29:20 | 28:39 | 29:16 | 30:13 |

Run cards that name a pace faster than the mile typed, with the candidate
| Goal | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 | 16:00 | 18:00 | 20:00 | 25:00 |
|---|---|---|---|---|---|---|---|---|---|
| 5K | 0 of 39 | 0 of 39 | 0 of 39 | 0 of 39 | 0 of 39 | 0 of 39 | 0 of 39 | 0 of 39 | 0 of 39 |
| 10K | 0 of 40 | 0 of 40 | 0 of 40 | 0 of 40 | 0 of 40 | 0 of 40 | 0 of 40 | 0 of 40 | 0 of 40 |
| Half | 0 of 68 | 0 of 68 | 0 of 68 | 0 of 68 | 0 of 68 | 0 of 68 | 0 of 68 | 0 of 68 | 0 of 68 |
| Marathon | 0 of 86 | 0 of 86 | 0 of 86 | 0 of 86 | 0 of 86 | 0 of 86 | 0 of 86 | 0 of 86 | 0 of 86 |
| Pace goal (1.5 mi) | 0 of 22 | 0 of 22 | 0 of 22 | 0 of 22 | 0 of 22 | 0 of 22 | 0 of 22 | 0 of 22 | 0 of 22 |
| Base | 0 of 38 | 0 of 38 | 0 of 38 | 0 of 38 | 0 of 38 | 0 of 38 | 0 of 38 | 0 of 38 | 0 of 38 |

Programs at a 12:00 mile or faster that stay the same to the byte: 34 of 36. Moved: Pace goal (1.5 mi) at 11:55 Pace goal (1.5 mi) at 12:00
Their easy pace, week by week: 11:55 was 14:30, 14:28, 14:26, 14:23, 14:18, 14:16, 14:13, now 14:42, 14:38, 14:34, 14:28, 14:26, 14:23, 14:18, 14:16, 14:13; 12:00 was 14:30, 14:29, 14:27, 14:22, 14:19, 14:17, now 14:47, 14:44, 14:40, 14:33, 14:29, 14:27, 14:22, 14:19, 14:17
A mile worked back from logged easy runs: 14:30 a mile -> 12:00, 15:30 a mile -> 12:50, 16:30 a mile -> 13:39, 18:00 a mile -> 14:54, 20:00 a mile -> 16:33
A half finish projected from a mile: 12:00 -> 3:05, 13:00 -> 3:20, 15:00 -> 3:51, 18:00 -> 4:38
12:00 mile, goal 1.5 mi in 18:00 (12:00 a mile): first reps at 11:58, last at 11:44; works toward it
13:00 mile, goal 1.5 mi in 19:30 (13:00 a mile): first reps at 12:59, last at 12:44; works toward it
15:00 mile, goal 1.5 mi in 21:00 (14:00 a mile): first reps at 15:02, last at 14:32; works toward it
15:00 mile, goal 1.5 mi in 22:00 (14:40 a mile): first reps at 15:02, last at 14:32; works toward it
18:00 mile, goal 1.5 mi in 25:00 (16:40 a mile): first reps at 18:06, last at 17:36; works toward it
Lifting days that move because an honest long run is longer on the clock, at 13:00, 15:00 and 18:00: 175 of 3399, 106 of them shorter (5K 40 of 378; 10K 33 of 378; Half 24 of 684; Marathon 24 of 888; Pace goal (1.5 mi) 45 of 561; Base 9 of 510)

## 7. The long run on the clock: the longest before race day, at the athlete's real easy pace (the last row's ratio)
| Mile | Easy | Marathon: 16 miles takes | 3:30 is | 3:52 is | Half: 12 miles takes | 3:52 is | Marathon race day | Half race day |
|---|---|---|---|---|---|---|---|---|
| 12:00 | 14:30 | 3:52 | 14 mi | 16 mi | 2:54 | 12 mi | 6:00 | 3:04 |
| 13:00 | 15:43 | 4:11 | 13 mi | 14.5 mi | 3:09 | 12 mi | 6:30 | 3:20 |
| 14:00 | 16:55 | 4:31 | 12 mi | 13.5 mi | 3:23 | 12 mi | 7:01 | 3:35 |
| 15:00 | 18:08 | 4:50 | 11.5 mi | 12.5 mi | 3:38 | 12 mi | 7:30 | 3:51 |
| 16:00 | 19:20 | 5:09 | 10.5 mi | 12 mi | 3:52 | 12 mi | 8:00 | 4:06 |
| 18:00 | 21:45 | 5:48 | 9.5 mi | 10.5 mi | 4:21 | 10.5 mi | 9:01 | 4:37 |
| 20:00 | 24:10 | 6:27 | 8.5 mi | 9.5 mi | 4:50 | 9.5 mi | 10:00 | 5:07 |

With 3:52 as the end: the marathon's longest run drops under 15 miles from a 12:49 mile, and the half's under 12 from 16:01 and under 8 from 24:01
Marathon long runs in miles at 12:00, in order (the runs given in minutes left out): today 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 14, 16, 16, 15, 12, 10; with 3:52 as the end 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 14, 16, 16, 15, 12, 10
Marathon long runs in miles at 15:00, in order (the runs given in minutes left out): today 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 14, 16, 16, 15, 12, 10; with 3:52 as the end 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 12.5, 12.5, 12.5, 12.5, 12, 10

## 8. Cards that would lose their number if effort took the place of pace past 12:00
| Goal | run cards | name a pace | speed cards among them |
|---|---|---|---|
| 5K | 40 | 39 | 7 |
| 10K | 40 | 40 | 8 |
| Half | 70 | 68 | 12 |
| Marathon | 90 | 86 | 14 |
| Pace goal (1.5 mi) | 44 | 44 | 22 |
| Base | 40 | 38 | 8 |
