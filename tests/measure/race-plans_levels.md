# Race plans at every fitness level: miles, time on feet, and the ends

Post-v1.13.0, 2026-12-26, read only. Who gets how many miles on the four race plans, how long a slow runner is out, and what a
very new and a very fit runner gets. Sections 1 to 3, 6 and 9 to 11 are read off programs the engine builds at 1.13.0. Sections
4, 5, 7 and 8 put D357 A6's long run gate on those rows by arithmetic: the engine has none. A speed day's miles are its whole
minutes at easy pace, so weekly miles read a little low. Section 8 is the gate as first written; A6 now has a one mile floor.
Run: `cd tests && node --no-warnings measure/race-plans_levels.ts`

```
## 1. By speed: the biggest week and the longest run, five running days where the plan takes them (rest Wednesday)
| Plan | mile time | easy pace | runs a week | week 1 mi | biggest week mi | biggest week h:mm | longest run mi | longest run h:mm |
|---|---|---|---|---|---|---|---|---|
| 5K | 4:30 | 7:00 | 5 | 13.6 | 21.1 | 2:28 | 4 | 0:28 |
| 5K | 5:00 | 7:00 | 5 | 13.6 | 21.1 | 2:28 | 4 | 0:28 |
| 5K | 6:00 | 8:10 | 5 | 11.9 | 18.7 | 2:33 | 4 | 0:33 |
| 5K | 7:00 | 9:20 | 5 | 10.7 | 16.9 | 2:37 | 4 | 0:37 |
| 5K | 8:00 | 10:30 | 5 | 9.7 | 15.4 | 2:42 | 4 | 0:42 |
| 5K | 9:00 | 11:35 | 5 | 9 | 14.4 | 2:46 | 4 | 0:46 |
| 5K | 10:00 | 12:45 | 5 | 8.4 | 13.4 | 2:51 | 4 | 0:51 |
| 5K | 11:00 | 13:45 | 5 | 7.9 | 12.7 | 2:55 | 4 | 0:55 |
| 5K | 12:00 | 14:30 | 5 | 7.6 | 12.3 | 2:58 | 4 | 0:58 |
| 5K | 15:00 | 14:30 | 5 | 7.6 | 12.3 | 2:58 | 4 | 0:58 |
| 10K | 4:30 | 7:00 | 5 | 16.7 | 29.6 | 3:27 | 7 | 0:49 |
| 10K | 5:00 | 7:00 | 5 | 16.7 | 29.6 | 3:27 | 7 | 0:49 |
| 10K | 6:00 | 8:10 | 5 | 14.7 | 26.3 | 3:35 | 7 | 0:57 |
| 10K | 7:00 | 9:20 | 5 | 13.3 | 23.9 | 3:43 | 7 | 1:05 |
| 10K | 8:00 | 10:30 | 5 | 12.1 | 22 | 3:52 | 7 | 1:14 |
| 10K | 9:00 | 11:35 | 5 | 11.3 | 20.6 | 3:59 | 7 | 1:21 |
| 10K | 10:00 | 12:45 | 5 | 10.6 | 19.4 | 4:07 | 7 | 1:29 |
| 10K | 11:00 | 13:45 | 5 | 10 | 18.5 | 4:14 | 7 | 1:36 |
| 10K | 12:00 | 14:30 | 5 | 9.7 | 17.9 | 4:20 | 7 | 1:42 |
| 10K | 15:00 | 14:30 | 5 | 9.7 | 17.9 | 4:20 | 7 | 1:42 |
| HALF | 4:30 | 7:00 | 5 | 18.1 | 32.4 | 3:47 | 12 | 1:24 |
| HALF | 5:00 | 7:00 | 5 | 18.1 | 32.4 | 3:47 | 12 | 1:24 |
| HALF | 6:00 | 8:10 | 5 | 16.1 | 29.5 | 4:01 | 12 | 1:38 |
| HALF | 7:00 | 9:20 | 5 | 14.5 | 27.3 | 4:15 | 12 | 1:52 |
| HALF | 8:00 | 10:30 | 5 | 13.3 | 25.6 | 4:29 | 12 | 2:06 |
| HALF | 9:00 | 11:35 | 5 | 12.4 | 24.3 | 4:42 | 12 | 2:19 |
| HALF | 10:00 | 12:45 | 5 | 11.6 | 23.2 | 4:56 | 12 | 2:33 |
| HALF | 11:00 | 13:45 | 5 | 11 | 22.4 | 5:08 | 12 | 2:45 |
| HALF | 12:00 | 14:30 | 5 | 10.7 | 21.9 | 5:17 | 12 | 2:54 |
| HALF | 15:00 | 14:30 | 5 | 10.7 | 21.9 | 5:17 | 12 | 2:54 |
| MARATHON | 4:30 | 7:00 | 5 | 19.4 | 41.1 | 4:48 | 18 | 2:06 |
| MARATHON | 5:00 | 7:00 | 5 | 19.4 | 41.1 | 4:48 | 18 | 2:06 |
| MARATHON | 6:00 | 8:10 | 5 | 17.4 | 35.9 | 4:53 | 18 | 2:27 |
| MARATHON | 7:00 | 9:20 | 5 | 15.8 | 33.6 | 5:14 | 18 | 2:48 |
| MARATHON | 8:00 | 10:30 | 5 | 14.6 | 31.9 | 5:35 | 18 | 3:09 |
| MARATHON | 9:00 | 11:35 | 5 | 13.7 | 30.6 | 5:55 | 18 | 3:29 |
| MARATHON | 10:00 | 12:45 | 5 | 12.9 | 27.5 | 5:50 | 16 | 3:24 |
| MARATHON | 11:00 | 13:45 | 5 | 12.3 | 26.6 | 6:06 | 16 | 3:40 |
| MARATHON | 12:00 | 14:30 | 5 | 12 | 26.1 | 6:18 | 16 | 3:52 |
| MARATHON | 15:00 | 14:30 | 5 | 12 | 26.1 | 6:18 | 16 | 3:52 |

## 2. By training days and experience, 8:00 mile: runs a week, biggest week in miles, longest run
| Plan | path | experience | 7 days | 6 | 5 | 4 | 3 |
|---|---|---|---|---|---|---|---|
| 5K | event | beginner | 5 runs, 15.4 mi, 4 | 5 runs, 15.4 mi, 4 | 4 runs, 13 mi, 4 | 4 runs, 13 mi, 4 | 3 runs, 10.7 mi, 4 |
| 5K | event | advanced | 5 runs, 15.4 mi, 4 | 5 runs, 15.4 mi, 4 | 4 runs, 13 mi, 4 | 4 runs, 13 mi, 4 | 3 runs, 10.7 mi, 4 |
| 5K | both | beginner | 4 runs, 13 mi, 4 | 4 runs, 13 mi, 4 | 4 runs, 13 mi, 4 | 4 runs, 13 mi, 4 | 3 runs, 10.7 mi, 4 |
| 5K | both | advanced | 4 runs, 13 mi, 4 | 4 runs, 13 mi, 4 | 4 runs, 13 mi, 4 | 4 runs, 13 mi, 4 | 3 runs, 10.7 mi, 4 |
| 10K | event | beginner | 5 runs, 22 mi, 7 | 5 runs, 22 mi, 7 | 4 runs, 18.7 mi, 7 | 4 runs, 18.7 mi, 7 | 3 runs, 15.4 mi, 7 |
| 10K | event | advanced | 5 runs, 22 mi, 7 | 5 runs, 22 mi, 7 | 4 runs, 18.6 mi, 7 | 4 runs, 18.6 mi, 7 | 3 runs, 15.4 mi, 7 |
| 10K | both | beginner | 4 runs, 18.7 mi, 7 | 4 runs, 18.7 mi, 7 | 4 runs, 18.7 mi, 7 | 4 runs, 18.7 mi, 7 | 3 runs, 15.4 mi, 7 |
| 10K | both | advanced | 4 runs, 18.6 mi, 7 | 4 runs, 18.6 mi, 7 | 4 runs, 18.6 mi, 7 | 4 runs, 18.6 mi, 7 | 3 runs, 15.4 mi, 7 |
| HALF | event | beginner | 5 runs, 25.6 mi, 12 | 5 runs, 25.6 mi, 12 | 4 runs, 22.8 mi, 12 | 4 runs, 22.8 mi, 12 | 3 runs, 19.9 mi, 12 |
| HALF | event | advanced | 5 runs, 26.2 mi, 12 | 5 runs, 26.2 mi, 12 | 4 runs, 23.3 mi, 12 | 4 runs, 23.3 mi, 12 | 3 runs, 19.9 mi, 12 |
| HALF | both | beginner | 4 runs, 22.8 mi, 12 | 4 runs, 22.8 mi, 12 | 4 runs, 22.8 mi, 12 | 4 runs, 22.8 mi, 12 | 3 runs, 19.9 mi, 12 |
| HALF | both | advanced | 4 runs, 23.3 mi, 12 | 4 runs, 23.3 mi, 12 | 4 runs, 23.3 mi, 12 | 4 runs, 23.3 mi, 12 | 3 runs, 19.9 mi, 12 |
| MARATHON | event | beginner | 5 runs, 31.9 mi, 18 | 5 runs, 31.9 mi, 18 | 4 runs, 29 mi, 18 | 4 runs, 29 mi, 18 | 3 runs, 25.7 mi, 18 |
| MARATHON | event | advanced | 5 runs, 31.9 mi, 18 | 5 runs, 31.9 mi, 18 | 4 runs, 29 mi, 18 | 4 runs, 29 mi, 18 | 3 runs, 25.7 mi, 18 |
| MARATHON | both | beginner | 4 runs, 29 mi, 18 | 4 runs, 29 mi, 18 | 4 runs, 29 mi, 18 | 4 runs, 29 mi, 18 | 3 runs, 25.7 mi, 18 |
| MARATHON | both | advanced | 4 runs, 29 mi, 18 | 4 runs, 29 mi, 18 | 4 runs, 29 mi, 18 | 4 runs, 29 mi, 18 | 3 runs, 25.7 mi, 18 |

## 3. No mile time typed: what the plan assumes
5K: easy pace 12:10, longest run 4 mi, 0:49
10K: easy pace 12:10, longest run 7 mi, 1:25
HALF: easy pace 12:10, longest run 12 mi, 2:26
MARATHON: easy pace 12:10, longest run 17 mi, 3:27

## 4. New runners on the gate, 8:00 and 12:00 mile: the longest run before the race, opening in week 1 and at the last week with no warning
| Plan | mile | opens | today first run | 0.5 mi | 1 mi | 2 mi | 3 mi | 4 mi | 6 mi |
|---|---|---|---|---|---|---|---|---|---|
| 5K | 8:00 | week 1 | 2 | 1 then up to 3.5 | 1.5 then up to 4 | 2 then up to 4 | 2 then up to 4 | 2 then up to 4 | 2 then up to 4 | of 4
| 5K | 8:00 | week 4 | 3 | 1 then up to 2.5 | 1.5 then up to 3 | 2.5 then up to 3.5 | 3 then up to 4 | 3 then up to 4 | 3 then up to 4 | of 4
| 5K | 12:00 | week 1 | 2 | 1 then up to 3.5 | 1.5 then up to 4 | 2 then up to 4 | 2 then up to 4 | 2 then up to 4 | 2 then up to 4 | of 4
| 5K | 12:00 | week 4 | 3 | 1 then up to 2.5 | 1.5 then up to 3 | 2.5 then up to 3.5 | 3 then up to 4 | 3 then up to 4 | 3 then up to 4 | of 4
| 10K | 8:00 | week 1 | 3.1 | 1 then up to 6.2 | 2 then up to 7 | 3 then up to 7 | 3.1 then up to 7 | 3.1 then up to 7 | 3.1 then up to 7 | of 7
| 10K | 8:00 | week 4 | 5.5 | 1 then up to 4 | 2 then up to 5 | 3 then up to 6 | 4 then up to 6.2 | 5 then up to 7 | 5.5 then up to 7 | of 7
| 10K | 12:00 | week 1 | 3.1 | 1 then up to 6.2 | 2 then up to 7 | 3 then up to 7 | 3.1 then up to 7 | 3.1 then up to 7 | 3.1 then up to 7 | of 7
| 10K | 12:00 | week 4 | 5.5 | 1 then up to 4 | 2 then up to 5 | 3 then up to 6 | 4 then up to 6.2 | 5 then up to 7 | 5.5 then up to 7 | of 7
| HALF | 8:00 | week 1 | 3.7 | 1 then up to 10 | 2 then up to 11 | 3 then up to 12 | 3.7 then up to 12 | 3.7 then up to 12 | 3.7 then up to 12 | of 12
| HALF | 8:00 | week 8 | 10 | 1 then up to 6 | 2 then up to 6 | 3 then up to 7 | 4 then up to 8 | 5 then up to 8 | 7 then up to 9 | of 12
| HALF | 12:00 | week 1 | 3.7 | 1 then up to 10 | 2 then up to 11 | 3 then up to 12 | 3.7 then up to 12 | 3.7 then up to 12 | 3.7 then up to 12 | of 12
| HALF | 12:00 | week 8 | 10 | 1 then up to 6 | 2 then up to 6 | 3 then up to 7 | 4 then up to 8 | 5 then up to 8 | 7 then up to 9 | of 12
| MARATHON | 8:00 | week 1 | 5 | 1 then up to 15.5 | 2 then up to 16.5 | 3.5 then up to 18 | 4.5 then up to 18 | 5 then up to 18 | 5 then up to 18 | of 18
| MARATHON | 8:00 | week 6 | 9.3 | 1 then up to 12.5 | 2 then up to 14 | 3.5 then up to 15 | 4.5 then up to 15 | 5.5 then up to 15.5 | 7.5 then up to 15.5 | of 18
| MARATHON | 12:00 | week 1 | 5 | 1 then up to 15.5 | 2 then up to 16 | 3.5 then up to 16 | 4.5 then up to 16 | 5 then up to 16 | 5 then up to 16 | of 16
| MARATHON | 12:00 | week 6 | 9.3 | 1 then up to 12.5 | 2 then up to 14 | 3.5 then up to 14 | 4.5 then up to 15 | 5.5 then up to 15 | 7.5 then up to 15 | of 16

## 5. Fit runners who start in week 1, 8:00 mile: weeks whose long run is shorter than what they ran this month, of the weeks before the taper's end
| Plan | longest | 4 mi | 6 mi | 8 mi | 10 mi | 13 mi | 16 mi | 20 mi |
|---|---|---|---|---|---|---|---|---|
| 5K | 4 | catches up in week 6 | never catches up | never catches up | never catches up | never catches up | never catches up | never catches up |
| 10K | 7 | catches up in week 3 | catches up in week 5 | never catches up | never catches up | never catches up | never catches up | never catches up |
| HALF | 12 | catches up in week 2 | catches up in week 4 | catches up in week 7 | catches up in week 8 | never catches up | never catches up | never catches up |
| MARATHON | 18 | catches up in week 1 | catches up in week 2 | catches up in week 5 | catches up in week 8 | catches up in week 11 | catches up in week 12 | never catches up |

## 6. The week by week miles, 8:00 mile
5K: 10, 10, 12, 13, 15, 15, 13
10K: 12, 14, 17, 18, 21, 22, 17
HALF: 13, 15, 17, 18, 18, 20, 21, 23, 24, 19, 26, 18, 16
MARATHON: 15, 16, 18, 16, 21, 23, 18, 26, 27, 27, 29, 30, 20, 32, 28, 25, 22

## 7. When the long run stays short of the race: every opening with no warning, longest run 0.5 to 6 miles by the half mile, 8:00 mile
| Plan | the line | of the race | starts under it | who |
|---|---|---|---|---|
| 10K | under 5 mi | 81% | 1 of 48 | week 4: 0.5 mi or less |
| HALF | under 8 mi | 61% | 9 of 96 | week 6: 0.5 mi or less; week 7: 1.5 mi or less; week 8: 2.5 mi or less |
| MARATHON | under 15 mi | 57% | 3 of 72 | week 5: 0.5 mi or less; week 6: 1 mi or less |
| MARATHON | under 16 mi | 61% | 36 of 72 | week 1: 0.5 mi or less; week 2: 1 mi or less; week 3: 2 mi or less; week 4: 3.5 mi or less; week 5: 5 mi or less; week 6: 6 mi or less |

## 8. Tiny answers on the gate as written: the first four long runs, week 1
5K: 0 mi -> 0, 0, 0, 0 | 0.1 mi -> 0, 0, 0, 0 | 0.2 mi -> 0, 0, 0, 0 | 0.5 mi -> 1, 1.5, 2, 2.5
10K: 0 mi -> 0, 0, 0, 0 | 0.1 mi -> 0, 0, 0, 0 | 0.2 mi -> 0, 0, 0, 0 | 0.5 mi -> 1, 2, 3, 4
HALF: 0 mi -> 0, 0, 0, 0 | 0.1 mi -> 0, 0, 0, 0 | 0.2 mi -> 0, 0, 0, 0 | 0.5 mi -> 1, 2, 3, 4
MARATHON: 0 mi -> 0, 0, 0, 0 | 0.1 mi -> 0, 0, 0, 0 | 0.2 mi -> 0, 0, 0, 0 | 0.5 mi -> 1, 2, 3.5, 5

## 9. The long run as a share of the week it is biggest in, 8:00 mile
5K: 5 runs 26%, 4 runs (with a lifting goal) 31%
10K: 5 runs 32%, 4 runs (with a lifting goal) 37%
HALF: 5 runs 47%, 4 runs (with a lifting goal) 53%
MARATHON: 5 runs 56%, 4 runs (with a lifting goal) 62%

## 10. The first week for a new runner, 12:00 mile
5K: Recovery Run 15 min [15 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sent] | Speed Run — Fartlek  [21:00 fartlek — 0:30 then 1:00 hard, easy twice as long] | Recovery Run 15 min [15 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sent] | Long Run 2 mi [2 Mile Run: 2 mile run, run as a progression. Start easy, finish a tou]
10K: Recovery Run 20 min [20 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sent] | Speed Run — Intervals  [8 × 1:00 at 5K Pace — 8:00 of work] | Recovery Run 25 min [25 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sent] | Long Run 3.1 mi [5K Run: 3.1 mile run, run as a progression. Start easy, finish a touch]
HALF: Recovery Run 20 min [20 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sent] | Speed Run — Fartlek  [21:00 fartlek — 0:30 building to 1:30 hard, easy twice as long] | Recovery Run 25 min [25 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sent] | Long Run 3.7 mi [6K Run: 3.7 mile run, run as a progression. Start easy, finish a touch]
MARATHON: Recovery Run 20 min [20 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sent] | Speed Run — Fartlek  [21:00 fartlek — 0:30 building to 1:30 hard, easy twice as long] | Recovery Run 25 min [25 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sent] | Long Run 5 mi [5 Mile Run: 5 mile run, run as a progression. Start easy, finish a tou]

## 11. Past the ends of the pace chart (5:00 and 12:00): the easy pace the plan prints against the mile typed
4:00 mile -> easy 7:00, 75% slower than their mile
5:00 mile -> easy 7:00, 40% slower than their mile
11:00 mile -> easy 13:45, 25% slower than their mile
12:00 mile -> easy 14:30, 21% slower than their mile
13:00 mile -> easy 14:30, 12% slower than their mile
14:00 mile -> easy 14:30, 4% slower than their mile
15:00 mile -> easy 14:30, FASTER than their mile
16:00 mile -> easy 14:30, FASTER than their mile
18:00 mile -> easy 14:30, FASTER than their mile
```
