# The 12:00 row corrected, and carried on

Post-v1.20.0, 2027-01-01, read only. Run on the tree of v1.20.0 (the script stops on a chart that has moved): `cd tests && node --no-warnings measure/pace-chart_corrected-row.ts`. The ruling: `docs/decisions/pace-chart.md` (D364 A1).
Not measured: how many athletes have a mile past 12:00, and the lifting days beside the shorter long runs.

## 1. The slow end of the chart as the source prints it

| Mile | Half | Marathon | Marathon over half | Half pace | Marathon pace | Marathon by Daniels and Gilbert |
|---|---|---|---|---|---|---|
| 9:00 | 2:20 | 4:45 | 2.036 | 10:40 | 10:50 | 4:45, 10:52 |
| 9:30 | 2:25 | 5:00 | 2.069 | 11:05 | 11:25 | 4:59, 11:25 |
| 10:00 | 2:35 | 5:15 | 2.032 | 11:45 | 12:00 | 5:13, 11:57 |
| 10:30 | 2:40 | 5:30 | 2.063 | 12:10 | 12:35 | 5:28, 12:30 |
| 11:00 | 2:50 | 5:40 | 2.000 | 12:55 | 13:00 | 5:42, 13:02 |
| 11:30 | 2:55 | 5:50 | 2.000 | 13:15 | 13:20 | 5:56, 13:34 |
| 12:00 | 3:05 | 6:00 | 1.946 | 14:05 | 13:45 | 6:10, 14:06 |
Rows whose marathon is under twice their half: 12:00; exactly twice: 11:00, 11:30

## 2. Three rows at 12:00

|  | Marathon | over 26.219 miles | Pace, to the chart's 5 seconds | Over half pace | Step from 11:30 |
|---|---|---|---|---|---|
| As printed | 6:00 | 13:44 | 13:45 | -20 s | 25 s |
| A: twice the half | 6:10 | 14:07 | 14:10 | 5 s | 50 s |
| B: the chart's own 15:00 a row from 10:30 | 6:15 | 14:18 | 14:20 | 15 s | 60 s |

## 3. A: twice the half: who moves at 12:00 or faster, with nothing else changed

| Goal | 8:00 | 11:00 | 11:30 | 11:31 | 11:45 | 11:55 | 12:00 |
|---|---|---|---|---|---|---|---|
| 5K | same | same | same | same | same | same | same |
| 10K | same | same | same | same | same | same | same |
| Half | same | same | same | 1 of 70 run cards | 1 of 70 run cards | 1 of 70 run cards | 1 of 70 run cards |
| Marathon | same | same | same | 3 of 90 run cards | 3 of 90 run cards | 3 of 90 run cards | 3 of 90 run cards |
| run_pace_goal | same | same | same | same | same | same | same |
| run_base | same | same | same | same | same | same | same |

The 23 minute progression at 12:00, half: was 12:00 at Marathon Pace (13:45/mi); 11:00 at 10K Pace (13:05/mi); now 8:00 at Marathon Pace (14:10/mi); 8:00 at Half Marathon Pace (14:05/mi); 7:00 at 10K Pace (13:05/mi)
Marathon: was 12:00 at Marathon Pace (13:45/mi); 11:00 at 10K Pace (13:05/mi); now 8:00 at Marathon Pace (14:10/mi); 8:00 at Half Marathon Pace (14:05/mi); 7:00 at 10K Pace (13:05/mi)
Programs whose lifting moves: 0 of 42

## 3. B: the chart's own 15:00 a row from 10:30: who moves at 12:00 or faster, with nothing else changed

| Goal | 8:00 | 11:00 | 11:30 | 11:31 | 11:45 | 11:55 | 12:00 |
|---|---|---|---|---|---|---|---|
| 5K | same | same | same | same | same | same | same |
| 10K | same | same | same | same | same | same | same |
| Half | same | same | same | 1 of 70 run cards | 1 of 70 run cards | 1 of 70 run cards | 1 of 70 run cards |
| Marathon | same | same | same | 3 of 90 run cards | 3 of 90 run cards | 3 of 90 run cards | 3 of 90 run cards |
| run_pace_goal | same | same | same | same | same | same | same |
| run_base | same | same | same | same | same | same | same |
Programs whose lifting moves: 0 of 42

## 4. Carried on past 12:00 at the corrected row's own proportions (D364 call 1)

As printed

| Mile | 5K | 10K | Tempo | Half | Marathon | Easy | Half finish | Marathon finish |
|---|---|---|---|---|---|---|---|---|
| 11:30 | 12:15 | 12:35 | 13:00 | 13:15 | 13:20 | 14:05 | 2:55 | 5:50 |
| 11:45 | 12:28 | 12:50 | 13:18 | 13:40 | 13:33 | 14:18 | 3:00 | 5:55 |
| 12:00 | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:30 | 3:05 | 6:00 |
| 13:00 | 13:43 | 14:10 | 14:43 | 15:15 | 14:54 | 15:43 | 3:20 | 6:30 |
| 15:00 | 15:50 | 16:21 | 16:59 | 17:36 | 17:11 | 18:08 | 3:51 | 7:30 |
| 18:00 | 19:00 | 19:37 | 20:23 | 21:07 | 20:38 | 21:45 | 4:38 | 9:00 |

A: twice the half

| Mile | 5K | 10K | Tempo | Half | Marathon | Easy | Half finish | Marathon finish |
|---|---|---|---|---|---|---|---|---|
| 11:30 | 12:15 | 12:35 | 13:00 | 13:15 | 13:20 | 14:05 | 2:55 | 5:50 |
| 11:45 | 12:28 | 12:50 | 13:18 | 13:40 | 13:45 | 14:18 | 3:00 | 6:00 |
| 12:00 | 12:40 | 13:05 | 13:35 | 14:05 | 14:10 | 14:30 | 3:05 | 6:10 |
| 13:00 | 13:43 | 14:10 | 14:43 | 15:15 | 15:21 | 15:43 | 3:20 | 6:41 |
| 15:00 | 15:50 | 16:21 | 16:59 | 17:36 | 17:43 | 18:08 | 3:51 | 7:43 |
| 18:00 | 19:00 | 19:37 | 20:23 | 21:07 | 21:15 | 21:45 | 4:38 | 9:15 |

B: the chart's own 15:00 a row from 10:30

| Mile | 5K | 10K | Tempo | Half | Marathon | Easy | Half finish | Marathon finish |
|---|---|---|---|---|---|---|---|---|
| 11:30 | 12:15 | 12:35 | 13:00 | 13:15 | 13:20 | 14:05 | 2:55 | 5:50 |
| 11:45 | 12:28 | 12:50 | 13:18 | 13:40 | 13:50 | 14:18 | 3:00 | 6:03 |
| 12:00 | 12:40 | 13:05 | 13:35 | 14:05 | 14:20 | 14:30 | 3:05 | 6:15 |
| 13:00 | 13:43 | 14:10 | 14:43 | 15:15 | 15:32 | 15:43 | 3:20 | 6:46 |
| 15:00 | 15:50 | 16:21 | 16:59 | 17:36 | 17:55 | 18:08 | 3:51 | 7:49 |
| 18:00 | 19:00 | 19:37 | 20:23 | 21:07 | 21:30 | 21:45 | 4:38 | 9:23 |

## 5. The 3:52 end (D364 call 4) on 1.20.0, with correction A and the longer chart

Today

|  | Mile | Long runs | Easy runs, weeks 1 to 3 |
|---|---|---|---|
| Marathon, no answer | 15:00 | 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 14, 16, 90 min, 16, 15, 12, 10 | 20, 25, 20, 25, 25, 20, 25, 30, 20 |
| Marathon, longest 16 | 15:00 | 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 14, 16, 90 min, 16, 15, 12, 10 | 20, 25, 20, 25, 25, 20, 25, 30, 20 |
| Marathon, longest 5 | 15:00 | 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 14, 16, 90 min, 16, 15, 12, 10 | 20, 25, 20, 25, 25, 20, 25, 30, 20 |
| Half, longest 10, 25 miles a week | 15:00 | 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | 60, 60, 45, 60, 60, 45, 60, 60, 45 |
| Half, longest 10, 25 miles a week, lifting goal | 15:00 | 5, 5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | 60, 60, 60, 60, 60, 60 |
| Half, no answer | 18:00 | 3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | 20, 25, 20, 20, 30, 20, 25, 30, 25 |

The longer chart alone

|  | Mile | Long runs | Easy runs, weeks 1 to 3 |
|---|---|---|---|
| Marathon, no answer | 15:00 | 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 14, 16, 90 min, 16, 15, 12, 10 | 20, 25, 20, 25, 25, 20, 25, 30, 20 |
| Marathon, longest 16 | 15:00 | 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 14, 16, 90 min, 16, 15, 12, 10 | 20, 25, 20, 25, 25, 20, 25, 30, 20 |
| Marathon, longest 5 | 15:00 | 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 14, 16, 90 min, 16, 15, 12, 10 | 20, 25, 20, 25, 25, 20, 25, 30, 20 |
| Half, longest 10, 25 miles a week | 15:00 | 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | 60, 60, 45, 60, 60, 45, 60, 60, 45 |
| Half, longest 10, 25 miles a week, lifting goal | 15:00 | 4, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | 60, 60, 60, 60, 60, 60 |
| Half, no answer | 18:00 | 3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | 20, 25, 20, 20, 30, 20, 25, 30, 25 |

The longer chart and the 3:52 end

|  | Mile | Long runs | Easy runs, weeks 1 to 3 |
|---|---|---|---|
| Marathon, no answer | 15:00 | 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 12.5, 12.5, 90 min, 12.5, 12.5, 12, 10 | 20, 25, 20, 25, 25, 20, 25, 30, 20 |
| Marathon, longest 16 | 15:00 | 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 12.5, 12.5, 90 min, 12.5, 12.5, 12, 10 | 20, 25, 20, 25, 25, 20, 25, 30, 20 |
| Marathon, longest 5 | 15:00 | 5, 6.2, 7, 6.2, 8, 9.32, 7, 11, 12.5, 120 min, 12.5, 12.5, 90 min, 12.5, 12.5, 12, 10 | 20, 25, 20, 25, 25, 20, 25, 30, 20 |
| Half, longest 10, 25 miles a week | 15:00 | 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | 60, 60, 45, 60, 60, 45, 60, 60, 45 |
| Half, longest 10, 25 miles a week, lifting goal | 15:00 | 4, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | 60, 60, 60, 60, 60, 60 |
| Half, no answer | 18:00 | 3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 10.5, 8, 10.5, 8, 6 | 20, 25, 20, 20, 30, 20, 25, 30, 25 |

The card under the race date offers the half when the held plan stops under 15 miles and under the plan's own longest (longRunReach):
| Marathon, mile | Longest typed | The held plan reaches | The plan's own longest | Offers the half |
|---|---|---|---|---|
| 12:00 | 5 | not held |  | no |
| 12:00 | 16 | not held |  | no |
| 13:00 | 5 | not held |  | no |
| 13:00 | 16 | not held |  | no |
| 15:00 | 5 | not held |  | no |
| 15:00 | 16 | not held |  | no |
| 18:00 | 5 | not held |  | no |
| 18:00 | 16 | not held |  | no |

Long runs past 3:52 at the athlete's easy pace, 12:01 to 25:00, any answers: 0 of 1263

## 6. The cards that move at 12:00, and race pace against the easy limit
As printed: race pace is no faster than the easy limit from, half 11:57, marathon never
A: twice the half: race pace is no faster than the easy limit from, half 11:57, marathon 11:49
B: the chart's own 15:00 a row from 10:30: race pace is no faster than the easy limit from, half 11:57, marathon 11:43
Easy limit minus marathon pace, as printed, seconds: 5:00 18, 5:30 15, 6:00 13, 6:30 13, 7:00 13, 7:30 13, 8:00 13, 8:30 13, 9:00 13, 9:30 10, 10:00 10, 10:30 5, 11:00 10, 11:30 13, 12:00 18

Half, week 5, Speed Run — Tempo
  was 23:00 progression tempo — Marathon Pace to 10K Pace / 10:00 easy warm up / Run the next 23:00 as one continuous progression: / 12:00 at Marathon Pace (13:45/mi) / 11:00 at 10K Pace (13:05/mi) / 5:00 easy cool down / Whole run about 38:00
  A   23:00 progression tempo — Marathon Pace to 10K Pace / 10:00 easy warm up / Run the next 23:00 as one continuous progression: / 8:00 at Marathon Pace (14:10/mi) / 8:00 at Half Marathon Pace (14:05/mi) / 7:00 at 10K Pace (13:05/mi) / 5:00 easy cool down / Whole run about 38:00

Half, week 12, the finish card with A: 8 Mile Dress Rehearsal: 6 miles easy, then the last 2 at Half Marathon Pace (14:05/mi). Easy means you can talk in full sentences, no faster than 14:03/mi. At race pace you can still speak a short sentence. If you cannot, slow down.

Marathon, week 11, Speed Run — Tempo
  was 23:00 progression tempo — Marathon Pace to 10K Pace / 10:00 easy warm up / Run the next 23:00 as one continuous progression: / 12:00 at Marathon Pace (13:45/mi) / 11:00 at 10K Pace (13:05/mi) / 5:00 easy cool down / Whole run about 38:00
  A   23:00 progression tempo — Marathon Pace to 10K Pace / 10:00 easy warm up / Run the next 23:00 as one continuous progression: / 8:00 at Marathon Pace (14:10/mi) / 8:00 at Half Marathon Pace (14:05/mi) / 7:00 at 10K Pace (13:05/mi) / 5:00 easy cool down / Whole run about 38:00

Marathon, week 15, Long Run — Taper
  was 15 Mile Run: 13 miles easy, then the last 2 at Marathon Pace (13:45/mi). Easy means you can talk in full sentences, no faster than 14:03/mi. At race pace you can still speak a short sentence. If you cannot, slow down.
  A   15 Mile Run: 13 miles easy, then the last 2 at Marathon Pace (14:10/mi). Easy means you can talk in full sentences, no faster than 14:03/mi. At race pace you can still speak a short sentence. If you cannot, slow down.

Marathon, week 18, Long Run — RACE DAY
  was 26.2 miles. Marathon race day. Target pace 13:45/mi. Trust your training, start controlled, finish strong.
  A   26.2 miles. Marathon race day. Target pace 14:10/mi. Trust your training, start controlled, finish strong.

Marathon, week 15, the finish card with A: 15 Mile Run: 13 miles easy, then the last 2 at Marathon Pace (14:10/mi). Easy means you can talk in full sentences, no faster than 14:03/mi. At race pace you can still speak a short sentence. If you cannot, slow down.
