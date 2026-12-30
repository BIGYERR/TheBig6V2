# The first speed day of a start (D357 A7, parts (a) and (b))

Run: `cd tests && node --no-warnings measure/race-plans_first-speed-day.ts`, on v1.19.0: the picture before D357 A9.

## 0. The plans' own first speed days: whole minutes, hard minutes

| Plan | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5K | 36, 7 | 30, 8 | 36, 10.5 | 36, 18 | 44, 20 | 40, 25 | 38, 15.5 |
| 10K | 30, 8 | 36, 18 | 40, 15.5 | 40, 25 | 46, 20 | 48, 25 | 38, 15.5 |
| Half | 36, 7 | 36, 18 | 36, 15 | 40, 25 | 38, 23 | 34, 6.8 | 46, 22 | 46, 20 | 45, 30 | 44, 22 | 48, 25 | 35, 14 | 36, 18 |
| Marathon | 36, 7 | 30, 8 | 36, 18 | 29, 5 | 44, 22 | 47, 15 | 35, 20 | 46, 22 | 40, 25 | 48, 25 | 38, 23 | 34, 6.8 | 35, 14 | 36, 14 | 30, 8 | 35, 20 | 36, 9 |

## 1. (a) A 5K start in week 1, by mile time and longest run: the longest run in minutes, against a first speed day of 36

| Mile time | easy pace | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 5 |
|---|---|---|---|---|---|---|---|---|---|---|
| 5:00 | 7:00 | 3.5 **over 10%** | 7 **over 10%** | 10.5 **over 10%** | 14 **over 10%** | 17.5 **over 10%** | 21 **over 10%** | 24.5 **over 10%** | 28 **over 10%** | 35 **over** |
| 6:00 | 8:10 | 4.1 **over 10%** | 8.2 **over 10%** | 12.3 **over 10%** | 16.3 **over 10%** | 20.4 **over 10%** | 24.5 **over 10%** | 28.6 **over 10%** | 32.7 **over 10%** | 40.8 |
| 7:00 | 9:20 | 4.7 **over 10%** | 9.3 **over 10%** | 14 **over 10%** | 18.7 **over 10%** | 23.3 **over 10%** | 28 **over 10%** | 32.7 **over 10%** | 37.3 | 46.7 |
| 8:00 | 10:30 | 5.3 **over 10%** | 10.5 **over 10%** | 15.8 **over 10%** | 21 **over 10%** | 26.3 **over 10%** | 31.5 **over 10%** | 36.8 | 42 | 52.5 |
| 9:00 | 11:35 | 5.8 **over 10%** | 11.6 **over 10%** | 17.4 **over 10%** | 23.2 **over 10%** | 29 **over 10%** | 34.8 **over** | 40.5 | 46.3 | 57.9 |
| 10:00 | 12:45 | 6.4 **over 10%** | 12.8 **over 10%** | 19.1 **over 10%** | 25.5 **over 10%** | 31.9 **over 10%** | 38.3 | 44.6 | 51 | 63.8 |
| 12:00 | 14:30 | 7.3 **over 10%** | 14.5 **over 10%** | 21.8 **over 10%** | 29 **over 10%** | 36.3 | 43.5 | 50.8 | 58 | 72.5 |
| 15:00 | 14:30 | 7.3 **over 10%** | 14.5 **over 10%** | 21.8 **over 10%** | 29 **over 10%** | 36.3 | 43.5 | 50.8 | 58 | 72.5 |

## 1b. Every plan started in week 1 at an 8:00 mile, one speed day: each of the first three speed days as a multiple of the longest run before it, in minutes

| Plan | Longest run, miles | 1st | 2nd | 3rd |
|---|---|---|---|---|
| 5K | 0.5 | 6.9 **double** | 2.9 **double** | 2.3 **double** |
| 5K | 1 | 3.4 **double** | 1.9 | 1.7 |
| 5K | 1.5 | 2.3 **double** | 1.4 | 1.4 |
| 5K | 2 | 1.7 | 1.4 | 1.4 |
| 5K | 2.5 | 1.4 | 1.1 | 1.4 |
| 5K | 3 | 1.1 | 1.0 | 1.1 |
| 5K | 3.5 | 1.0 | 0.8 | 1.0 |
| 5K | 4 | 0.9 | 0.7 | 0.9 |
| 10K | 0.5 | 5.7 **double** | 3.4 **double** | 1.9 |
| 10K | 1 | 2.9 **double** | 1.7 | 1.3 |
| 10K | 1.5 | 1.9 | 1.4 | 1.1 |
| 10K | 2 | 1.4 | 1.1 | 1.0 |
| 10K | 2.5 | 1.1 | 1.1 | 1.0 |
| 10K | 3 | 1.0 | 1.1 | 1.0 |
| 10K | 3.5 | 0.8 | 1.0 | 1.0 |
| 10K | 4 | 0.7 | 0.9 | 1.0 |
| Half | 0.5 | 6.9 **double** | 3.4 **double** | 1.7 |
| Half | 1 | 3.4 **double** | 1.7 | 1.1 |
| Half | 1.5 | 2.3 **double** | 1.4 | 1.0 |
| Half | 2 | 1.7 | 1.1 | 0.9 |
| Half | 2.5 | 1.4 | 1.0 | 0.8 |
| Half | 3 | 1.1 | 0.9 | 0.8 |
| Half | 3.5 | 1.0 | 0.9 | 0.8 |
| Half | 4 | 0.9 | 0.9 | 0.8 |
| Marathon | 0.5 | 6.9 **double** | 2.9 **double** | 1.7 |
| Marathon | 1 | 3.4 **double** | 1.4 | 1.0 |
| Marathon | 1.5 | 2.3 **double** | 1.0 | 0.8 |
| Marathon | 2 | 1.7 | 0.8 | 0.7 |
| Marathon | 2.5 | 1.4 | 0.7 | 0.6 |
| Marathon | 3 | 1.1 | 0.6 | 0.6 |
| Marathon | 3.5 | 1.0 | 0.6 | 0.6 |
| Marathon | 4 | 0.9 | 0.6 | 0.6 |

## 2. Every start: 4 mile times, 13 longest runs, 3 levels, 3 rest patterns, opened Monday and Friday

| Plan | Window | Starts | First speed day longer than anything run | by over 10% | ... that session is week 1's | 2nd speed day longer | 3rd | more than double anything run: 1st, 2nd, 3rd | Advanced: a second speed day in the first week | ... longer than anything run |
|---|---|---|---|---|---|---|---|---|---|---|
| 5K | no warning | 3744 | 1620 | 1539 | 1026 | 1575 | 1557 | 630, 216, 207 | 948 | 165 |
| 5K | under the floor | 2340 | 1089 | 999 | 513 | 549 | 171 | 423, 135, 27 | 276 | 6 |
| 10K | no warning | 3744 | 1323 | 1152 | 1098 | 1107 | 936 | 468, 216, 54 | 720 | 87 |
| 10K | under the floor | 2340 | 855 | 756 | 468 | 387 | 90 | 342, 99, 9 | 156 | 0 |
| Half | no warning | 7488 | 2754 | 2700 | 2358 | 1674 | 1404 | 1152, 432, 108 | 888 | 9 |
| Half | under the floor | 4212 | 1575 | 1539 | 891 | 756 | 351 | 675, 207, 36 | 48 | 0 |
| Marathon | no warning | 5616 | 1827 | 1809 | 1575 | 792 | 513 | 819, 207, 72 | 0 | 0 |
| Marathon | under the floor | 9828 | 3312 | 3204 | 2097 | 1359 | 603 | 1512, 414, 81 | 0 | 0 |

## 3. (b) Joining after week 1 with a long run the plan does not hold: the first speed day today

| Plan | Window | Late starts | Long run not held | First speed day harder than week 1's | hard minutes, least to most | week 1's | in the taper or the rehearsal week | hard minutes left, given up by one day: middle, most | by two days: middle, most | with a second speed day that week (advanced) |
|---|---|---|---|---|---|---|---|---|---|---|
| 5K | no warning | 3276 | 2448 | 2448 | 8 to 20 | 7 | 0 | 4%, 21% | 15%, 50% | 816 |
| 5K | under the floor | 2340 | 1440 | 1440 | 20 to 25 | 7 | 612 | 44%, 44% | 44%, 50% | 276 |
| 10K | no warning | 3276 | 1836 | 1836 | 15.5 to 25 | 8 | 0 | 8%, 20% | 14%, 31% | 612 |
| 10K | under the floor | 2340 | 792 | 792 | 20 to 25 | 8 | 324 | 42%, 42% | 42%, 42% | 156 |
| Half | no warning | 7020 | 2376 | 2124 | 15 to 30 | 7 | 0 | 9%, 21% | 9%, 25% | 708 |
| Half | under the floor | 4212 | 1044 | 1044 | 22 to 30 | 7 | 648 | 19%, 32% | 28%, 32% | 48 |
| Marathon | no warning | 5148 | 1872 | 1440 | 8 to 22 | 7 | 0 | 4%, 7% | 4%, 14% | 0 |
| Marathon | under the floor | 9828 | 1278 | 1251 | 14 to 25 | 7 | 324 | 11%, 17% | 20%, 28% | 0 |

### The openings, an 8:00 mile, one speed day: the least longest run that is not held there, and the speed days today

| Plan | Joins in week | Longest run, miles | First three speed days today (hard minutes) |
|---|---|---|---|
| 5K | 2 | 2 | 8 × 1:00 at 5K Pace — 8:00 of work (8); 3 rounds of 5K, Mile and two Fast bursts — 10:30 of work (10.5); 3 × 6:00 at Tempo Pace — 18:00 of work (18) |
| 5K | 3 | 2.5 | 3 rounds of 5K, Mile and two Fast bursts — 10:30 of work (10.5); 3 × 6:00 at Tempo Pace — 18:00 of work (18); 5 × 4:00 at 5K Pace — 20:00 of work (20) |
| 5K | 4 | 2.5 | 3 × 6:00 at Tempo Pace — 18:00 of work (18); 5 × 4:00 at 5K Pace — 20:00 of work (20); 25:00 tempo at 9:25/mi (25) |
| 10K | 2 | 3 | 3 × 6:00 at Tempo Pace — 18:00 of work (18); Descending ladder 10K → 5K → Mile → Fast — 15:30 of work, 7 efforts (15.5); 25:00 tempo at 9:25/mi (25) |
| 10K | 3 | 3.5 | Descending ladder 10K → 5K → Mile → Fast — 15:30 of work, 7 efforts (15.5); 25:00 tempo at 9:25/mi (25); 10 × 2:00 at 5K Pace — 20:00 of work (20) |
| 10K | 4 | 5 | 25:00 tempo at 9:25/mi (25); 10 × 2:00 at 5K Pace — 20:00 of work (20); 5 × 5:00 at 10K Pace — 25:00 of work (25) |
| Half | 2 | 3.5 | 3 × 6:00 at Tempo Pace — 18:00 of work (18); 5 × 3:00 at 5K Pace — 15:00 of work (15); 25:00 tempo at 9:25/mi (25) |
| Half | 3 | 5 | 5 × 3:00 at 5K Pace — 15:00 of work (15); 25:00 tempo at 9:25/mi (25); 23:00 progression tempo — Marathon Pace to 10K Pace (23) |
| Half | 4 | 6 | 25:00 tempo at 9:25/mi (25); 23:00 progression tempo — Marathon Pace to 10K Pace (23); Hill workout — 3 rounds of 10K, 5K and Mile efforts (6.8) |
| Half | 5 | 6 | 23:00 progression tempo — Marathon Pace to 10K Pace (23); Hill workout — 3 rounds of 10K, 5K and Mile efforts (6.8); 10:00 at 10K Pace, 5K Pace either side — 22:00 of work (22) |
| Half | 6 | 8 | Hill workout — 3 rounds of 10K, 5K and Mile efforts (6.8); 10:00 at 10K Pace, 5K Pace either side — 22:00 of work (22); 10 × 2:00 at 5K Pace — 20:00 of work (20) |
| Half | 7 | 8 | 10:00 at 10K Pace, 5K Pace either side — 22:00 of work (22); 10 × 2:00 at 5K Pace — 20:00 of work (20); 30:00 tempo at 9:25/mi (30) |
| Half | 8 | 10 | 10 × 2:00 at 5K Pace — 20:00 of work (20); 30:00 tempo at 9:25/mi (30); 10:00 tempo between 3:00 and 1:30 reps at 5K Pace — 22:00 of work (22) |
| Marathon | 2 | 5 | 8 × 1:00 at 5K Pace — 8:00 of work (8); 3 × 6:00 at Tempo Pace — 18:00 of work (18); Hill workout — 5 rounds of 10K effort into Fast effort (5) |
| Marathon | 3 | 6 | 3 × 6:00 at Tempo Pace — 18:00 of work (18); Hill workout — 5 rounds of 10K effort into Fast effort (5); 5K reps around a 10:00 tempo — 22:00 of work (22) |
| Marathon | 4 | 5 | Hill workout — 5 rounds of 10K effort into Fast effort (5); 8 × 1:00 at 5K Pace — 8:00 of work (8); 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work (15) |
| Marathon | 5 | 8 | 5K reps around a 10:00 tempo — 22:00 of work (22); 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work (15); 20:00 tempo at 9:25/mi (20) |
| Marathon | 6 | 8 | 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work (15); 20:00 tempo at 9:25/mi (20); 10:00 at 10K Pace, 5K Pace either side — 22:00 of work (22) |
