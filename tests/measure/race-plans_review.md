# Race plans: the review of D270, week by week, race pace, load, overlap

Post-v1.6.0, 2026-12-21, read only. Source: the engine at 1.6.0; D270: race-plans_derive-tables.mjs; NEW: race-plans_tables.mjs (D357).
Run: `node tests/measure/race-plans_review.mjs <source> <d270> <new> --weeks`

```
reader: NRC, 39 distinct sessions, each headline's stated work equals the minutes read
reader: D270, 39 distinct sessions, each headline's stated work equals the minutes read
reader: NEW, 35 distinct sessions, each headline's stated work equals the minutes read

## 5K
  NRC wk 1 | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | work 10.0 | mile 2.3, best 0.8, fiveK 3.0, tenK 4.0 | unbroken 2.0
  NRC wk 2 | Descending Mile reps with 10K floats — 8:00 of work, 9 efforts | work 8.0 | mile 5.5, best 0.5, tenK 2.0 | unbroken 2.0
  NRC wk 3 | 15:00 fartlek — 1:00 hard, 1:00 easy | work 8.0 | feel 8.0 | unbroken 1.0
  NRC wk 4 | 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | work 10.5 | mile 3.0, best 1.5, fiveK 6.0 | unbroken 2.0
  NRC wk 5 | Out strong, back fast — 23:00 tempo | work 23.0 | tempo 23.0 | unbroken 23.0
  NRC wk 6 | 25:00 tempo | work 25.0 | tempo 25.0 | unbroken 25.0
  NRC wk 7 | 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts | work 15.5 | mile 3.0, best 0.5, fiveK 4.0, tenK 8.0 | unbroken 5.0
  NRC wk 8 | 15:00 progression tempo — Recovery Pace down to Best | work 10.0 | mile 2.0, best 1.0, fiveK 3.0, tenK 4.0 | unbroken 10.0
NRC  one speed day  | race pace (fiveK) weeks 1-5: 9.0, weeks 6-7: 4.0, last at week 7 of 8 | hard 110.0: mile 15.8, best 4.3, fiveK 16.0, tenK 18.0, tempo 48.0, feel 8.0
NRC  two speed days | race pace (fiveK) weeks 1-5: 46.0, weeks 6-7: 4.0, last at week 7 of 8 | hard 172.5: mile 25.8, best 8.0, fiveK 53.0, tenK 29.8, tempo 48.0, feel 8.0
  D270 wk 1 | 8 × 1:00 at 5K Pace — 8:00 of work | work 8.0 | fiveK 8.0 | unbroken 1.0
  D270 wk 2 | 15:00 fartlek — 1:00 hard, 1:00 easy | work 8.0 | feel 8.0 | unbroken 1.0
  D270 wk 3 | 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | work 10.5 | mile 3.0, best 1.5, fiveK 6.0 | unbroken 2.0
  D270 wk 4 | 20:00 tempo | work 20.0 | tempo 20.0 | unbroken 20.0
  D270 wk 5 | 5 × 4:00 at 5K Pace — 20:00 of work | work 20.0 | fiveK 20.0 | unbroken 4.0
  D270 wk 6 | 25:00 tempo | work 25.0 | tempo 25.0 | unbroken 25.0
  D270 wk 7 | 5K bursts around a 3:00 10K rep — 8:00 of work, 11 efforts | work 8.0 | mile 1.0, fiveK 4.0, tenK 3.0 | unbroken 3.0
  D270 wk 8 | Mile to 10K, then 7:00 easy — 9:00 of work | work 9.0 | mile 1.0, fiveK 3.0, tenK 5.0 | unbroken 5.0
D270 one speed day  | race pace (fiveK) weeks 1-5: 34.0, weeks 6-7: 4.0, last at week 7 of 8 | hard 108.5: mile 5.0, best 1.5, fiveK 41.0, tenK 8.0, tempo 45.0, feel 8.0
D270 two speed days | race pace (fiveK) weeks 1-5: 59.0, weeks 6-7: 25.0, last at week 7 of 8 | hard 184.0: mile 19.5, best 5.8, fiveK 87.0, tenK 18.8, tempo 45.0, feel 8.0
  NEW wk 1 | 6 × 1:30 at 5K Pace — 9:00 of work | work 9.0 | fiveK 9.0 | unbroken 1.5
  NEW wk 2 | 2 × 6:00 at Tempo Pace — 12:00 of work | work 12.0 | tempo 12.0 | unbroken 6.0
  NEW wk 3 | 6 × 2:00 at 5K Pace — 12:00 of work | work 12.0 | fiveK 12.0 | unbroken 2.0
  NEW wk 4 | Hill workout — 6 × 0:45 uphill | work 4.5 | fiveK 4.5 | unbroken 0.8
  NEW wk 5 | 5 × 3:00 at 5K Pace — 15:00 of work | work 15.0 | fiveK 15.0 | unbroken 3.0
  NEW wk 6 | 5 × 4:00 at 5K Pace — 20:00 of work | work 20.0 | fiveK 20.0 | unbroken 4.0
  NEW wk 7 | 3 × 3:00 at 5K Pace — 9:00 of work | work 9.0 | fiveK 9.0 | unbroken 3.0
  NEW wk 8 | 4 × 1:00 at 5K Pace — 4:00 of work | work 4.0 | fiveK 4.0 | unbroken 1.0
NEW  one speed day  | race pace (fiveK) weeks 1-5: 40.5, weeks 6-7: 29.0, last at week 7 of 8 | hard 85.5: fiveK 73.5, tempo 12.0
NEW  two speed days | race pace (fiveK) weeks 1-5: 46.5, weeks 6-7: 29.0, last at week 7 of 8 | hard 127.5: fiveK 79.5, tempo 40.0, feel 8.0

## 10K
  NRC wk 1 | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | work 10.0 | mile 2.3, best 0.8, fiveK 3.0, tenK 4.0 | unbroken 2.0
  NRC wk 2 | 10 × 2:00 at 5K Pace — 20:00 of work | work 20.0 | fiveK 20.0 | unbroken 2.0
  NRC wk 3 | Descending ladder 10K → 5K → Mile → Best — 15:30 of work, 7 efforts | work 15.5 | mile 3.0, best 0.5, fiveK 5.0, tenK 7.0 | unbroken 3.5
  NRC wk 4 | 25:00 tempo | work 25.0 | tempo 25.0 | unbroken 25.0
  NRC wk 5 | Out strong, back fast — 23:00 tempo | work 23.0 | tempo 23.0 | unbroken 23.0
  NRC wk 6 | 20:00 tempo | work 20.0 | tempo 20.0 | unbroken 20.0
  NRC wk 7 | 3 × 7:00 at 5K Pace — 21:00 of work | work 21.0 | fiveK 21.0 | unbroken 7.0
  NRC wk 8 | 15:00 progression tempo — Recovery Pace down to Best | work 10.0 | mile 2.0, best 1.0, fiveK 3.0, tenK 4.0 | unbroken 10.0
NRC  one speed day  | race pace (tenK) weeks 1-5: 11.0, weeks 6-7: 0.0, last at week 3 of 8 | hard 144.5: mile 7.3, best 2.3, fiveK 52.0, tenK 15.0, tempo 68.0
NRC  two speed days | race pace (tenK) weeks 1-5: 19.0, weeks 6-7: 11.0, last at week 7 of 8 | hard 225.5: mile 17.8, best 5.5, fiveK 90.3, tenK 34.0, tempo 78.0
  D270 wk 1 | 21:00 fartlek — 1:00 hard, 2:00 easy | work 7.0 | feel 7.0 | unbroken 1.0
  D270 wk 2 | 20:00 tempo | work 20.0 | tempo 20.0 | unbroken 20.0
  D270 wk 3 | 5 × 5:00 at 10K Pace — 25:00 of work | work 25.0 | tenK 25.0 | unbroken 5.0
  D270 wk 4 | Out strong, back fast — 23:00 tempo | work 23.0 | tempo 23.0 | unbroken 23.0
  D270 wk 5 | 5K reps around a 10:00 tempo — 22:00 of work | work 22.0 | fiveK 12.0, tempo 10.0 | unbroken 10.0
  D270 wk 6 | 8K tempo, bookended by 2K easy | work 46.8 | tempo 46.8 | unbroken 46.8
  D270 wk 7 | 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts | work 15.5 | mile 3.0, best 0.5, fiveK 4.0, tenK 8.0 | unbroken 5.0
  D270 wk 8 | 15:00 progression tempo — Recovery Pace down to Best | work 10.0 | mile 2.0, best 1.0, fiveK 3.0, tenK 4.0 | unbroken 10.0
D270 one speed day  | race pace (tenK) weeks 1-5: 25.0, weeks 6-7: 8.0, last at week 7 of 8 | hard 169.3: mile 5.0, best 1.5, fiveK 19.0, tenK 37.0, tempo 99.8, feel 7.0
D270 two speed days | race pace (tenK) weeks 1-5: 42.0, weeks 6-7: 8.0, last at week 7 of 8 | hard 250.6: mile 32.8, best 2.8, fiveK 54.3, tenK 54.0, tempo 99.8, feel 7.0
  NEW wk 1 | 6 × 2:00 at 10K Pace — 12:00 of work | work 12.0 | tenK 12.0 | unbroken 2.0
  NEW wk 2 | 5 × 3:00 at 5K Pace — 15:00 of work | work 15.0 | fiveK 15.0 | unbroken 3.0
  NEW wk 3 | 2 × 12:00 at Tempo Pace — 24:00 of work | work 24.0 | tempo 24.0 | unbroken 12.0
  NEW wk 4 | Hill workout — 8 × 0:45 uphill | work 6.0 | fiveK 6.0 | unbroken 0.8
  NEW wk 5 | 5 × 4:00 at 5K Pace — 20:00 of work | work 20.0 | fiveK 20.0 | unbroken 4.0
  NEW wk 6 | 3 × 8:00 at 10K Pace — 24:00 of work | work 24.0 | tenK 24.0 | unbroken 8.0
  NEW wk 7 | 3 × 5:00 at 10K Pace — 15:00 of work | work 15.0 | tenK 15.0 | unbroken 5.0
  NEW wk 8 | 4 × 2:00 at 10K Pace — 8:00 of work | work 8.0 | tenK 8.0 | unbroken 2.0
NEW  one speed day  | race pace (tenK) weeks 1-5: 12.0, weeks 6-7: 39.0, last at week 7 of 8 | hard 124.0: fiveK 41.0, tenK 59.0, tempo 24.0
NEW  two speed days | race pace (tenK) weeks 1-5: 12.0, weeks 6-7: 39.0, last at week 7 of 8 | hard 180.0: fiveK 53.0, tenK 59.0, tempo 60.0, feel 8.0

## HALF
  NRC wk 1 | 21:00 fartlek — 1:00 hard, 2:00 easy | work 7.0 | feel 7.0 | unbroken 1.0
  NRC wk 2 | 5K reps with a Mile-pace kicker — 15:00 of work, 10 efforts | work 15.0 | mile 3.0, fiveK 12.0 | unbroken 1.5
  NRC wk 3 | 3 × 7:00 at 5K Pace — 21:00 of work | work 21.0 | fiveK 21.0 | unbroken 7.0
  NRC wk 4 | 25:00 tempo | work 25.0 | tempo 25.0 | unbroken 25.0
  NRC wk 5 | 23:00 progression tempo — Marathon Pace to 10K Pace | work 23.0 | tenK 7.0, half 8.0, marathon 8.0 | unbroken 23.0
  NRC wk 6 | 20 × 0:30 at Mile Pace — 10:00 of work | work 10.0 | mile 10.0 | unbroken 0.5
  NRC wk 7 | Power pyramid — 22:00 of work, Mile to 10K and back | work 22.0 | mile 2.0, fiveK 10.0, tenK 10.0 | unbroken 10.0
  NRC wk 8 | 10 × 2:00 at 5K Pace — 20:00 of work | work 20.0 | fiveK 20.0 | unbroken 2.0
  NRC wk 9 | 8K tempo, bookended by 2K easy | work 46.8 | tempo 46.8 | unbroken 46.8
  NRC wk 10 | 5K reps around a 10:00 tempo — 22:00 of work | work 22.0 | fiveK 12.0, tempo 10.0 | unbroken 10.0
  NRC wk 11 | 5 × 5:00 at 10K Pace — 25:00 of work | work 25.0 | tenK 25.0 | unbroken 5.0
  NRC wk 12 | 3 rounds of 10K → 5K → Mile — 42:00 of work | work 42.0 | mile 6.0, fiveK 12.0, tenK 24.0 | unbroken 8.0
  NRC wk 13 | 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work | work 15.0 | mile 6.0, fiveK 9.0 | unbroken 3.0
  NRC wk 14 | Race-week sharpener — 11:00 of work around 5:00 at race pace | work 11.0 | fiveK 2.0, tenK 4.0, half 5.0 | unbroken 5.0
NRC  one speed day  | race pace (half+tempo) weeks 1-9: 79.8, weeks 10-13: 10.0, last at week 10 of 14 | hard 304.8: mile 27.0, fiveK 98.0, tenK 70.0, tempo 81.8, half 13.0, marathon 8.0, feel 7.0
NRC  two speed days | race pace (half+tempo) weeks 1-9: 79.8, weeks 10-13: 10.0, last at week 10 of 14 | hard 445.3: mile 56.8, best 4.3, fiveK 146.3, tenK 106.3, tempo 81.8, half 13.0, marathon 8.0, feel 29.0
  D270 wk 1 | 21:00 fartlek — 1:00 hard, 2:00 easy | work 7.0 | feel 7.0 | unbroken 1.0
  D270 wk 2 | 20:00 tempo | work 20.0 | tempo 20.0 | unbroken 20.0
  D270 wk 3 | 10 × 2:00 at 5K Pace — 20:00 of work | work 20.0 | fiveK 20.0 | unbroken 2.0
  D270 wk 4 | 25:00 tempo | work 25.0 | tempo 25.0 | unbroken 25.0
  D270 wk 5 | Four blocks, each shifting straight into Mile Pace — 14:00 of work | work 10.0 | mile 4.0, best 1.0, fiveK 2.0, tenK 3.0 | unbroken 4.0
  D270 wk 6 | 5 × 5:00 at 10K Pace — 25:00 of work | work 25.0 | tenK 25.0 | unbroken 5.0
  D270 wk 7 | Out strong, back fast — 23:00 tempo | work 23.0 | tempo 23.0 | unbroken 23.0
  D270 wk 8 | 8K tempo, bookended by 2K easy | work 46.8 | tempo 46.8 | unbroken 46.8
  D270 wk 9 | 21:00 fartlek — 2:00 hard, 1:00 easy | work 14.0 | feel 14.0 | unbroken 2.0
  D270 wk 10 | 3 rounds of 10K → 5K → Mile — 42:00 of work | work 42.0 | mile 6.0, fiveK 12.0, tenK 24.0 | unbroken 8.0
  D270 wk 11 | Pyramid from 10K to Best and back — 18:00 of work, 8 efforts | work 18.0 | mile 2.0, best 1.0, fiveK 5.0, tenK 10.0 | unbroken 5.0
  D270 wk 12 | 15:00 progression tempo — Recovery Pace down to Best | work 10.0 | mile 2.0, best 1.0, fiveK 3.0, tenK 4.0 | unbroken 10.0
  D270 wk 13 | 3 rounds of a 5K rep and three Mile-pace bursts — 11:15 of work | work 11.3 | mile 6.8, fiveK 4.5 | unbroken 1.5
  D270 wk 14 | Race-week sharpener — 11:00 of work around 5:00 at race pace | work 11.0 | fiveK 2.0, tenK 4.0, half 5.0 | unbroken 5.0
D270 one speed day  | race pace (half+tempo) weeks 1-9: 114.8, weeks 10-13: 0.0, last at week 8 of 14 | hard 283.1: mile 20.8, best 3.0, fiveK 48.5, tenK 70.0, tempo 114.8, half 5.0, feel 21.0
D270 two speed days | race pace (half+tempo) weeks 1-9: 122.8, weeks 10-13: 10.0, last at week 10 of 14 | hard 467.6: mile 53.0, best 6.3, fiveK 131.3, tenK 110.3, tempo 124.8, half 13.0, marathon 8.0, feel 21.0
  NEW wk 1 | 3 × 6:00 at Tempo Pace — 18:00 of work | work 18.0 | tempo 18.0 | unbroken 6.0
  NEW wk 2 | 5 × 3:00 at 5K Pace — 15:00 of work | work 15.0 | fiveK 15.0 | unbroken 3.0
  NEW wk 3 | 3 × 8:00 at Tempo Pace — 24:00 of work | work 24.0 | tempo 24.0 | unbroken 8.0
  NEW wk 4 | Hill workout — 8 × 0:45 uphill | work 6.0 | fiveK 6.0 | unbroken 0.8
  NEW wk 5 | 5 × 4:00 at 5K Pace — 20:00 of work | work 20.0 | fiveK 20.0 | unbroken 4.0
  NEW wk 6 | 2 × 15:00 at Tempo Pace — 30:00 of work | work 30.0 | tempo 30.0 | unbroken 15.0
  NEW wk 7 | 3 × 7:00 at 5K Pace — 21:00 of work | work 21.0 | fiveK 21.0 | unbroken 7.0
  NEW wk 8 | 20:00 fartlek — 1:00 hard, 1:00 easy | work 10.0 | feel 10.0 | unbroken 1.0
  NEW wk 9 | 3 × 12:00 at Half Marathon Pace — 36:00 of work | work 36.0 | half 36.0 | unbroken 12.0
  NEW wk 10 | 2 × 20:00 at Half Marathon Pace — 40:00 of work | work 40.0 | half 40.0 | unbroken 20.0
  NEW wk 11 | 4 × 5:00 at 10K Pace — 20:00 of work | work 20.0 | tenK 20.0 | unbroken 5.0
  NEW wk 12 | 5 × 2:00 at 10K Pace — 10:00 of work | work 10.0 | tenK 10.0 | unbroken 2.0 | long run block 3 mi at half, 28.5 min
  NEW wk 13 | 3 × 6:00 at Half Marathon Pace — 18:00 of work | work 18.0 | half 18.0 | unbroken 6.0
  NEW wk 14 | 3 × 4:00 at Half Marathon Pace — 12:00 of work | work 12.0 | half 12.0 | unbroken 4.0
NEW  one speed day  | race pace (half+tempo) weeks 1-9: 108.0, weeks 10-13: 86.5, last at week 13 of 14 | hard 308.5: fiveK 62.0, tenK 30.0, tempo 72.0, half 134.5, feel 10.0
NEW  two speed days | race pace (half+tempo) weeks 1-9: 164.0, weeks 10-13: 86.5, last at week 13 of 14 | hard 414.5: fiveK 104.0, tenK 30.0, tempo 128.0, half 134.5, feel 18.0

## MARATHON
  NRC wk 1 | 8 × 1:00 at 5K Pace — 8:00 of work | work 8.0 | fiveK 8.0 | unbroken 1.0
  NRC wk 2 | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | work 10.0 | mile 2.3, best 0.8, fiveK 3.0, tenK 4.0 | unbroken 2.0
  NRC wk 3 | 21:00 fartlek — 1:00 hard, 2:00 easy | work 7.0 | feel 7.0 | unbroken 1.0
  NRC wk 4 | Hill workout — 5 rounds of 10K effort into Best effort | work 5.0 | best 1.3, tenK 3.8 | unbroken 0.8
  NRC wk 5 | 5K reps around a 10:00 tempo — 22:00 of work | work 22.0 | fiveK 12.0, tempo 10.0 | unbroken 10.0
  NRC wk 6 | 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work | work 15.0 | mile 6.0, fiveK 9.0 | unbroken 3.0
  NRC wk 7 | 20:00 tempo | work 20.0 | tempo 20.0 | unbroken 20.0
  NRC wk 8 | 3 × 7:00 at 5K Pace — 21:00 of work | work 21.0 | fiveK 21.0 | unbroken 7.0
  NRC wk 9 | 25:00 tempo | work 25.0 | tempo 25.0 | unbroken 25.0
  NRC wk 10 | 5 × 5:00 at 10K Pace — 25:00 of work | work 25.0 | tenK 25.0 | unbroken 5.0
  NRC wk 11 | Out strong, back fast — 23:00 tempo | work 23.0 | tempo 23.0 | unbroken 23.0
  NRC wk 12 | Hill workout — 3 rounds of 10K, 5K and Mile efforts | work 6.8 | mile 1.5, fiveK 2.3, tenK 3.0 | unbroken 1.0
  NRC wk 13 | 3 rounds of 10K → 5K → Mile — 42:00 of work | work 42.0 | mile 6.0, fiveK 12.0, tenK 24.0 | unbroken 8.0
  NRC wk 14 | 21:00 fartlek — 2:00 hard, 1:00 easy | work 14.0 | feel 14.0 | unbroken 2.0
  NRC wk 15 | Power pyramid — 22:00 of work, Mile to 10K and back | work 22.0 | mile 2.0, fiveK 10.0, tenK 10.0 | unbroken 10.0
  NRC wk 16 | 8K tempo, bookended by 2K easy | work 46.8 | tempo 46.8 | unbroken 46.8
  NRC wk 17 | Mile to 10K, then 7:00 easy — 9:00 of work | work 9.0 | mile 1.0, fiveK 3.0, tenK 5.0 | unbroken 5.0
  NRC wk 18 | 15:00 progression tempo — Recovery Pace down to Best | work 10.0 | mile 2.0, best 1.0, fiveK 3.0, tenK 4.0 | unbroken 10.0
NRC  one speed day  | race pace (marathon) weeks 1-12: 0.0, weeks 13-17: 0.0, last at week never of 18 | hard 331.6: mile 20.8, best 3.0, fiveK 83.3, tenK 78.8, tempo 124.8, feel 21.0
  D270 wk 1 | 15:00 fartlek — 1:00 hard, 1:00 easy | work 8.0 | feel 8.0 | unbroken 1.0
  D270 wk 2 | 8 × 1:00 at 5K Pace — 8:00 of work | work 8.0 | fiveK 8.0 | unbroken 1.0
  D270 wk 3 | 20:00 tempo | work 20.0 | tempo 20.0 | unbroken 20.0
  D270 wk 4 | Hill workout — 5 rounds of 10K effort into Best effort | work 5.0 | best 1.3, tenK 3.8 | unbroken 0.8
  D270 wk 5 | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | work 10.0 | mile 2.3, best 0.8, fiveK 3.0, tenK 4.0 | unbroken 2.0
  D270 wk 6 | 25:00 tempo | work 25.0 | tempo 25.0 | unbroken 25.0
  D270 wk 7 | 5 × 5:00 at 10K Pace — 25:00 of work | work 25.0 | tenK 25.0 | unbroken 5.0
  D270 wk 8 | 21:00 fartlek — 1:00 hard, 2:00 easy | work 7.0 | feel 7.0 | unbroken 1.0
  D270 wk 9 | 5K reps around a 10:00 tempo — 22:00 of work | work 22.0 | fiveK 12.0, tempo 10.0 | unbroken 10.0
  D270 wk 10 | 8K tempo, bookended by 2K easy | work 46.8 | tempo 46.8 | unbroken 46.8
  D270 wk 11 | 3 × 7:00 at 5K Pace — 21:00 of work | work 21.0 | fiveK 21.0 | unbroken 7.0
  D270 wk 12 | Hill workout — 3 rounds of 10K, 5K and Mile efforts | work 6.8 | mile 1.5, fiveK 2.3, tenK 3.0 | unbroken 1.0
  D270 wk 13 | 23:00 progression tempo — Marathon Pace to 10K Pace | work 23.0 | tenK 7.0, half 8.0, marathon 8.0 | unbroken 23.0
  D270 wk 14 | Out strong, back fast — 23:00 tempo | work 23.0 | tempo 23.0 | unbroken 23.0
  D270 wk 15 | Power pyramid — 22:00 of work, Mile to 10K and back | work 22.0 | mile 2.0, fiveK 10.0, tenK 10.0 | unbroken 10.0
  D270 wk 16 | 21:00 fartlek — 2:00 hard, 1:00 easy | work 14.0 | feel 14.0 | unbroken 2.0
  D270 wk 17 | Mile to 10K, then 7:00 easy — 9:00 of work | work 9.0 | mile 1.0, fiveK 3.0, tenK 5.0 | unbroken 5.0
  D270 wk 18 | Mixed-pace ladder — 9:00 of work, 5 efforts | work 9.0 | mile 2.0, fiveK 4.0, tenK 3.0 | unbroken 3.0
D270 one speed day  | race pace (marathon) weeks 1-12: 0.0, weeks 13-17: 8.0, last at week 13 of 18 | hard 304.6: mile 8.8, best 2.0, fiveK 63.3, tenK 60.8, tempo 124.8, half 8.0, marathon 8.0, feel 29.0
  NEW wk 1 | 3 × 6:00 at Tempo Pace — 18:00 of work | work 18.0 | tempo 18.0 | unbroken 6.0
  NEW wk 2 | 5 × 3:00 at 5K Pace — 15:00 of work | work 15.0 | fiveK 15.0 | unbroken 3.0
  NEW wk 3 | 3 × 8:00 at Tempo Pace — 24:00 of work | work 24.0 | tempo 24.0 | unbroken 8.0
  NEW wk 4 | Hill workout — 8 × 0:45 uphill | work 6.0 | fiveK 6.0 | unbroken 0.8
  NEW wk 5 | 5 × 4:00 at 5K Pace — 20:00 of work | work 20.0 | fiveK 20.0 | unbroken 4.0
  NEW wk 6 | 2 × 15:00 at Tempo Pace — 30:00 of work | work 30.0 | tempo 30.0 | unbroken 15.0
  NEW wk 7 | 4 × 6:00 at 10K Pace — 24:00 of work | work 24.0 | tenK 24.0 | unbroken 6.0
  NEW wk 8 | 20:00 fartlek — 1:00 hard, 1:00 easy | work 10.0 | feel 10.0 | unbroken 1.0
  NEW wk 9 | 3 × 12:00 at Tempo Pace — 36:00 of work | work 36.0 | tempo 36.0 | unbroken 12.0
  NEW wk 10 | 4 × 5:00 at 10K Pace — 20:00 of work | work 20.0 | tenK 20.0 | unbroken 5.0 | long run block 4 mi at marathon, 39.0 min
  NEW wk 11 | 2 × 20:00 at Tempo Pace — 40:00 of work | work 40.0 | tempo 40.0 | unbroken 20.0
  NEW wk 12 | Hill workout — 10 × 0:45 uphill | work 7.5 | fiveK 7.5 | unbroken 0.8
  NEW wk 13 | 5 × 3:00 at 5K Pace — 15:00 of work | work 15.0 | fiveK 15.0 | unbroken 3.0 | long run block 6 mi at marathon, 58.5 min
  NEW wk 14 | 2 × 15:00 at Marathon Pace — 30:00 of work | work 30.0 | marathon 30.0 | unbroken 15.0
  NEW wk 15 | 3 × 6:00 at Tempo Pace — 18:00 of work | work 18.0 | tempo 18.0 | unbroken 6.0
  NEW wk 16 | 5 × 2:00 at 10K Pace — 10:00 of work | work 10.0 | tenK 10.0 | unbroken 2.0 | long run block 6 mi at marathon, 58.5 min
  NEW wk 17 | 3 × 8:00 at Marathon Pace — 24:00 of work | work 24.0 | marathon 24.0 | unbroken 8.0
  NEW wk 18 | 3 × 5:00 at Marathon Pace — 15:00 of work | work 15.0 | marathon 15.0 | unbroken 5.0
NEW  one speed day  | race pace (marathon) weeks 1-12: 39.0, weeks 13-17: 171.0, last at week 17 of 18 | hard 518.5: fiveK 63.5, tenK 54.0, tempo 166.0, marathon 225.0, feel 10.0

## Load (8:00 mile; easy at 10:30): minutes a week
5K       NRC  4 runs, one speed | week 1 46.5, biggest 135.0 (wk 6), all 647 | biggest rise 59% into wk 3 | long run steps over 10%: 4, biggest 67% at wk 3 | hardest speed week 6 (25.0 min), longest run week 6 (42.0 min)
5K       NRC  5 runs, two speed | week 1 66.5, biggest 149.8 (wk 6), all 787 | biggest rise 50% into wk 3 | long run steps over 10%: 4, biggest 67% at wk 3 | hardest speed week 5 (43.0 min), longest run week 6 (42.0 min)
5K       D270 4 runs, one speed | week 1 57.8, biggest 113.8 (wk 6), all 594 | biggest rise 28% into wk 3 | long run steps over 10%: 4, biggest 33% at wk 2 | hardest speed week 6 (25.0 min), longest run week 6 (36.8 min)
5K       D270 5 runs, two speed | week 1 73.3, biggest 144.8 (wk 6), all 746 | biggest rise 24% into wk 3 | long run steps over 10%: 4, biggest 33% at wk 2 | hardest speed week 6 (46.0 min), longest run week 6 (36.8 min)
5K       NEW  4 runs, one speed | week 1 66.8, biggest 124.8 (wk 6), all 640 | biggest rise 22% into wk 3 | long run steps over 10%: 4, biggest 33% at wk 2 | hardest speed week 6 (20.0 min), longest run week 6 (36.8 min)
5K       NEW  5 runs, two speed | week 1 95.3, biggest 140.5 (wk 5), all 804 | biggest rise 16% into wk 3 | long run steps over 10%: 4, biggest 33% at wk 2 | hardest speed week 5 (31.0 min), longest run week 6 (36.8 min)
10K      NRC  4 runs, one speed | week 1 102.5, biggest 181.5 (wk 6), all 1028 | biggest rise 30% into wk 3 | long run steps over 10%: 4, biggest 29% at wk 3 | hardest speed week 4 (25.0 min), longest run week 6 (73.5 min)
10K      NRC  5 runs, two speed | week 1 122.5, biggest 205.8 (wk 6), all 1210 | biggest rise 22% into wk 4 | long run steps over 10%: 4, biggest 29% at wk 3 | hardest speed week 4 (47.0 min), longest run week 6 (73.5 min)
10K      D270 4 runs, one speed | week 1 118.0, biggest 226.9 (wk 6), all 1089 | biggest rise 30% into wk 6 | long run steps over 10%: 4, biggest 25% at wk 2 | hardest speed week 6 (46.8 min), longest run week 6 (84.0 min)
10K      D270 5 runs, two speed | week 1 142.0, biggest 263.9 (wk 6), all 1283 | biggest rise 29% into wk 6 | long run steps over 10%: 4, biggest 25% at wk 2 | hardest speed week 6 (61.8 min), longest run week 6 (84.0 min)
10K      NEW  4 runs, one speed | week 1 124.0, biggest 199.0 (wk 6), all 1088 | biggest rise 16% into wk 2 | long run steps over 10%: 4, biggest 25% at wk 2 | hardest speed week 3 (24.0 min), longest run week 6 (84.0 min)
10K      NEW  5 runs, two speed | week 1 157.0, biggest 224.0 (wk 6), all 1286 | biggest rise 13% into wk 3 | long run steps over 10%: 4, biggest 25% at wk 2 | hardest speed week 5 (40.0 min), longest run week 6 (84.0 min)
HALF     NRC  4 runs, one speed | week 1 98.5, biggest 229.3 (wk 11), all 2183 | biggest rise 29% into wk 6 | long run steps over 10%: 6, biggest 29% at wk 2 | hardest speed week 9 (46.8 min), longest run week 11 (131.3 min)
HALF     NRC  5 runs, two speed | week 1 118.5, biggest 260.4 (wk 9), all 2507 | biggest rise 28% into wk 4 | long run steps over 10%: 6, biggest 29% at wk 2 | hardest speed week 9 (64.8 min), longest run week 11 (131.3 min)
HALF     D270 4 runs, one speed | week 1 123.0, biggest 266.5 (wk 10), all 2397 | biggest rise 31% into wk 8 | long run steps over 10%: 6, biggest 25% at wk 2 | hardest speed week 8 (46.8 min), longest run week 11 (126.0 min)
HALF     D270 5 runs, two speed | week 1 157.0, biggest 302.5 (wk 10), all 2768 | biggest rise 24% into wk 8 | long run steps over 10%: 6, biggest 25% at wk 2 | hardest speed week 8 (67.8 min), longest run week 11 (126.0 min)
HALF     NEW  4 runs, one speed | week 1 133.0, biggest 259.5 (wk 10), all 2458 | biggest rise 19% into wk 3 | long run steps over 10%: 6, biggest 25% at wk 2 | hardest speed week 10 (40.0 min), longest run week 11 (126.0 min)
HALF     NEW  5 runs, two speed | week 1 164.0, biggest 295.5 (wk 10), all 2871 | biggest rise 15% into wk 3 | long run steps over 10%: 6, biggest 25% at wk 2 | hardest speed week 10 (55.0 min), longest run week 11 (126.0 min)
MARATHON NRC  4 runs, one speed | week 1 103.5, biggest 320.0 (wk 14), all 3884 | biggest rise 29% into wk 2 | long run steps over 10%: 7, biggest 25% at wk 6 | hardest speed week 16 (46.8 min), longest run week 14 (189.0 min)
MARATHON D270 4 runs, one speed | week 1 138.0, biggest 350.5 (wk 15), all 3935 | biggest rise 20% into wk 10 | long run steps over 10%: 7, biggest 20% at wk 7 | hardest speed week 10 (46.8 min), longest run week 15 (210.0 min)
MARATHON NEW  4 runs, one speed | week 1 154.0, biggest 351.0 (wk 15), all 4031 | biggest rise 16% into wk 11 | long run steps over 10%: 7, biggest 18% at wk 11 | hardest speed week 13 (73.5 min), longest run week 15 (210.0 min)

## Overlap with the source
D270: 39 distinct sessions, 39 with the same efforts as a source session
  5K       same session same week 5 of 15; same pair in any week none; same long run same week 0 of 7; same easy runs same week 0 of 8
  10K      same session same week 3 of 15; same pair in any week none; same long run same week 0 of 7; same easy runs same week 0 of 8
  HALF     same session same week 9 of 27; same pair in any week 4=4; same long run same week 3 of 13; same easy runs same week 0 of 14
  MARATHON same session same week 4 of 18; same pair in any week none; same long run same week 3 of 17; same easy runs same week 0 of 18
NEW: 35 distinct sessions, 3 with the same efforts as a source session: 16:00 fartlek — 1:00 hard, 1:00 easy; 5 × 4:00 at 5K Pace — 20:00 of work; 3 × 7:00 at 5K Pace — 21:00 of work
  5K       same session same week 0 of 12; same pair in any week none; same long run same week 0 of 7; same easy runs same week 0 of 8
  10K      same session same week 0 of 12; same pair in any week none; same long run same week 0 of 7; same easy runs same week 0 of 8
  HALF     same session same week 0 of 22; same pair in any week none; same long run same week 3 of 13; same easy runs same week 0 of 14
  MARATHON same session same week 0 of 18; same pair in any week none; same long run same week 3 of 17; same easy runs same week 0 of 18
```
