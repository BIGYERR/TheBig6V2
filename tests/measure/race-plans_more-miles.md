# Race plans: more miles for an athlete who already runs more than the plan

Post-v1.13.0, 2026-12-26, read only. How far the four race plans fall short of what a fit athlete already runs, what each way of
giving more miles gives back, and what it costs the lifting. Every row is read off programs built at 1.13.0; an option is a week
table handed to an engine copy, so it goes through the real scheduler and the real lifting passes. The entry gate (D357 A6)
is in section 9 alone, its long run step laid on the table here, since the engine has none. An athlete is two answers: miles a week, and the longest run, both over the past month.
Run: `cd tests && node --no-warnings measure/race-plans_more-miles.ts`

**What it found**
- Today a build week averages 17 miles on the half and 21 on the marathon with a lifting goal, 8:00 mile, whatever they ran before (section 1).
- Longer easy runs alone cost no lifting, 0 exercises in 96 programs, but leave the first weeks short, because an easy run is held to the long run's length (sections 2, 3, 8).
- A longer early long run fills those weeks. At 75 minutes or more it takes lifting with it: 336 exercises to 293 on the half. Kept under 75 minutes it is 331, and the marathon loses none (section 3).
- The rule tried (E for 5 runs, H with a lifting goal) never goes past what the athlete runs unless today's plan already does: 0 of 55,440 weeks (section 5).
- The plans still have a ceiling: about 22 to 26 miles in an average build week with a lifting goal and 28 to 36 without, at an 8:00 mile (section 6). Four runs an hour long hold no more.
- With the entry gate on a late opening (section 9) the order matters. The gate last leaves 209 easy runs longer than the long run it holds. The long run, then the gate, then the easy runs leaves 0. Either way no week passes what they run, and the gate holds no run this rule raised (1,760 programs).

**Not measured:** the rule inside the engine, the gate's easing of the speed days beside it, a race date that moves, a day that has both leg work and an hour's run.

```
Instrument: the same table builds the same weeks; a changed one does not.

## 1. Today: the plan against what the athlete already runs, 8:00 mile
| Plan | runs | miles a week, longest run | week 1 | biggest week | average build week | of what they run |
|---|---|---|---|---|---|---|
| 5K | 5 runs | 20, 8 | 9.7 | 15.4 | 12.5 | 62% |
| 5K | 5 runs | 30, 12 | 9.7 | 15.4 | 12.5 | 42% |
| 5K | 5 runs | 40, 16 | 9.7 | 15.4 | 12.5 | 31% |
| 5K | 4 runs, lifting goal | 20, 8 | 8.3 | 13 | 10.6 | 53% |
| 5K | 4 runs, lifting goal | 30, 12 | 8.3 | 13 | 10.6 | 35% |
| 5K | 4 runs, lifting goal | 40, 16 | 8.3 | 13 | 10.6 | 26% |
| 10K | 5 runs | 20, 8 | 12.1 | 22 | 17.4 | 87% |
| 10K | 5 runs | 30, 12 | 12.1 | 22 | 17.4 | 58% |
| 10K | 5 runs | 40, 16 | 12.1 | 22 | 17.4 | 43% |
| 10K | 4 runs, lifting goal | 20, 8 | 10.2 | 18.7 | 14.6 | 73% |
| 10K | 4 runs, lifting goal | 30, 12 | 10.2 | 18.7 | 14.6 | 49% |
| 10K | 4 runs, lifting goal | 40, 16 | 10.2 | 18.7 | 14.6 | 37% |
| HALF | 5 runs | 20, 8 | 13.3 | 25.6 | 19.5 | 97% |
| HALF | 5 runs | 30, 12 | 13.3 | 25.6 | 19.5 | 65% |
| HALF | 5 runs | 40, 16 | 13.3 | 25.6 | 19.5 | 49% |
| HALF | 4 runs, lifting goal | 20, 8 | 11.4 | 22.8 | 17 | 85% |
| HALF | 4 runs, lifting goal | 30, 12 | 11.4 | 22.8 | 17 | 57% |
| HALF | 4 runs, lifting goal | 40, 16 | 11.4 | 22.8 | 17 | 43% |
| MARATHON | 5 runs | 20, 8 | 14.6 | 31.9 | 23.8 | 119% |
| MARATHON | 5 runs | 30, 12 | 14.6 | 31.9 | 23.8 | 79% |
| MARATHON | 5 runs | 40, 16 | 14.6 | 31.9 | 23.8 | 60% |
| MARATHON | 4 runs, lifting goal | 20, 8 | 12.7 | 29 | 21.3 | 107% |
| MARATHON | 4 runs, lifting goal | 30, 12 | 12.7 | 29 | 21.3 | 71% |
| MARATHON | 4 runs, lifting goal | 40, 16 | 12.7 | 29 | 21.3 | 53% |

## 2. Each option, 8:00 mile, all seven athletes (15 to 50 miles a week): average build week as a share of what they run; then the athlete at 25 miles and a 10 mile long run
| Plan | runs | option | average share, all seven | build weeks under 90% of theirs | at 25 and 10: week 1 | biggest week | average build week | longest easy run | biggest rise week to week |
|---|---|---|---|---|---|---|---|---|---|
| 5K | 5 runs | Today | 47% | 40 of 42 | 9.7 | 15.4 | 12.5 | 30 min | 20% |
| 5K | 5 runs | A. longer long run only, 3/4 of their longest | 59% | 38 of 42 | 14.7 | 18.4 | 16.5 | 30 min | 10% |
| 5K | 5 runs | B. longer easy runs only, to 45 min | 56% | 37 of 42 | 11.1 | 19.2 | 15.1 | 40 min | 20% |
| 5K | 5 runs | C. longer easy runs only, to 60 min | 56% | 37 of 42 | 11.1 | 19.2 | 15.1 | 40 min | 20% |
| 5K | 5 runs | D. both, easy to 45 min | 77% | 24 of 42 | 23.3 | 24 | 23.4 | 45 min | 3% |
| 5K | 5 runs | E. both, easy to 60 min | 85% | 18 of 42 | 24.7 | 25 | 24.7 | 55 min | 1% |
| 5K | 5 runs | F. both, easy to the source plan's longest | 71% | 30 of 42 | 20.4 | 21.2 | 20.5 | 35 min | 4% |
| 5K | 5 runs | G. both, long run at all of their longest, easy to 60 | 85% | 18 of 42 | 24.7 | 25 | 24.7 | 55 min | 1% |
| 5K | 5 runs | H. as E, the early long run kept under 75 min | 85% | 18 of 42 | 24.7 | 25 | 24.7 | 55 min | 1% |
| 5K | 4 runs, lifting goal | Today | 40% | 42 of 42 | 8.3 | 13 | 10.6 | 30 min | 18% |
| 5K | 4 runs, lifting goal | A. longer long run only, 3/4 of their longest | 52% | 41 of 42 | 13.3 | 16 | 14.6 | 30 min | 8% |
| 5K | 4 runs, lifting goal | B. longer easy runs only, to 45 min | 46% | 40 of 42 | 9.2 | 15.4 | 12.2 | 40 min | 20% |
| 5K | 4 runs, lifting goal | C. longer easy runs only, to 60 min | 46% | 40 of 42 | 9.2 | 15.4 | 12.2 | 40 min | 20% |
| 5K | 4 runs, lifting goal | D. both, easy to 45 min | 67% | 31 of 42 | 19 | 19.8 | 19.1 | 45 min | 4% |
| 5K | 4 runs, lifting goal | E. both, easy to 60 min | 74% | 29 of 42 | 21.9 | 22.6 | 22 | 60 min | 3% |
| 5K | 4 runs, lifting goal | F. both, easy to the source plan's longest | 62% | 36 of 42 | 17.1 | 17.9 | 17.2 | 35 min | 4% |
| 5K | 4 runs, lifting goal | G. both, long run at all of their longest, easy to 60 | 74% | 29 of 42 | 21.9 | 22.6 | 22 | 60 min | 3% |
| 5K | 4 runs, lifting goal | H. as E, the early long run kept under 75 min | 74% | 29 of 42 | 21.9 | 22.6 | 22 | 60 min | 3% |
| 10K | 5 runs | Today | 62% | 34 of 42 | 12.1 | 22 | 17.4 | 40 min | 18% |
| 10K | 5 runs | A. longer long run only, 3/4 of their longest | 68% | 32 of 42 | 16 | 22 | 19.4 | 40 min | 10% |
| 10K | 5 runs | B. longer easy runs only, to 45 min | 70% | 30 of 42 | 14.5 | 24.4 | 20.5 | 45 min | 24% |
| 10K | 5 runs | C. longer easy runs only, to 60 min | 74% | 27 of 42 | 14.5 | 24.9 | 21.2 | 55 min | 24% |
| 10K | 5 runs | D. both, easy to 45 min | 78% | 24 of 42 | 22.7 | 24.4 | 23.7 | 45 min | 3% |
| 10K | 5 runs | E. both, easy to 60 min | 85% | 18 of 42 | 24.6 | 24.9 | 24.7 | 55 min | 1% |
| 10K | 5 runs | F. both, easy to the source plan's longest | 81% | 24 of 42 | 24.1 | 24.9 | 24.6 | 50 min | 2% |
| 10K | 5 runs | G. both, long run at all of their longest, easy to 60 | 85% | 18 of 42 | 24.6 | 24.9 | 24.7 | 55 min | 1% |
| 10K | 5 runs | H. as E, the early long run kept under 75 min | 85% | 18 of 42 | 24.6 | 24.9 | 24.7 | 55 min | 1% |
| 10K | 4 runs, lifting goal | Today | 54% | 37 of 42 | 10.2 | 18.7 | 14.6 | 40 min | 18% |
| 10K | 4 runs, lifting goal | A. longer long run only, 3/4 of their longest | 59% | 37 of 42 | 14.1 | 18.7 | 16.6 | 40 min | 9% |
| 10K | 4 runs, lifting goal | B. longer easy runs only, to 45 min | 60% | 35 of 42 | 11.7 | 20.1 | 16.6 | 45 min | 22% |
| 10K | 4 runs, lifting goal | C. longer easy runs only, to 60 min | 63% | 33 of 42 | 11.7 | 23 | 17.9 | 60 min | 22% |
| 10K | 4 runs, lifting goal | D. both, easy to 45 min | 68% | 31 of 42 | 18.4 | 20.1 | 19.4 | 45 min | 3% |
| 10K | 4 runs, lifting goal | E. both, easy to 60 min | 75% | 28 of 42 | 21.3 | 23 | 22.2 | 60 min | 3% |
| 10K | 4 runs, lifting goal | F. both, easy to the source plan's longest | 71% | 30 of 42 | 19.4 | 21.1 | 20.3 | 50 min | 3% |
| 10K | 4 runs, lifting goal | G. both, long run at all of their longest, easy to 60 | 75% | 28 of 42 | 21.3 | 23 | 22.2 | 60 min | 3% |
| 10K | 4 runs, lifting goal | H. as E, the early long run kept under 75 min | 75% | 28 of 42 | 21.3 | 23 | 22.2 | 60 min | 3% |
| HALF | 5 runs | Today | 68% | 53 of 70 | 13.3 | 25.6 | 19.5 | 35 min | 13% |
| HALF | 5 runs | A. longer long run only, 3/4 of their longest | 73% | 52 of 70 | 17.1 | 25.6 | 20.6 | 35 min | 9% |
| HALF | 5 runs | B. longer easy runs only, to 45 min | 78% | 41 of 70 | 17.1 | 25.6 | 23 | 45 min | 21% |
| HALF | 5 runs | C. longer easy runs only, to 60 min | 83% | 33 of 70 | 17.1 | 25.6 | 23.7 | 55 min | 21% |
| HALF | 5 runs | D. both, easy to 45 min | 84% | 37 of 70 | 23.8 | 25.6 | 24.3 | 45 min | 3% |
| HALF | 5 runs | E. both, easy to 60 min | 91% | 27 of 70 | 24.7 | 25.6 | 24.8 | 50 min | 3% |
| HALF | 5 runs | F. both, easy to the source plan's longest | 91% | 27 of 70 | 24.7 | 25.6 | 24.8 | 50 min | 3% |
| HALF | 5 runs | G. both, long run at all of their longest, easy to 60 | 91% | 20 of 70 | 24.9 | 25.6 | 24.9 | 40 min | 3% |
| HALF | 5 runs | H. as E, the early long run kept under 75 min | 87% | 27 of 70 | 24.7 | 25.6 | 24.8 | 50 min | 3% |
| HALF | 4 runs, lifting goal | Today | 61% | 57 of 70 | 11.4 | 22.8 | 17 | 35 min | 13% |
| HALF | 4 runs, lifting goal | A. longer long run only, 3/4 of their longest | 67% | 57 of 70 | 15.2 | 22.8 | 18.1 | 35 min | 13% |
| HALF | 4 runs, lifting goal | B. longer easy runs only, to 45 min | 69% | 50 of 70 | 13.8 | 24.7 | 19.8 | 45 min | 20% |
| HALF | 4 runs, lifting goal | C. longer easy runs only, to 60 min | 73% | 47 of 70 | 13.8 | 24.9 | 21.4 | 60 min | 20% |
| HALF | 4 runs, lifting goal | D. both, easy to 45 min | 75% | 47 of 70 | 19.5 | 24.7 | 21.1 | 45 min | 10% |
| HALF | 4 runs, lifting goal | E. both, easy to 60 min | 81% | 43 of 70 | 22.4 | 24.9 | 23.4 | 60 min | 9% |
| HALF | 4 runs, lifting goal | F. both, easy to the source plan's longest | 81% | 43 of 70 | 22.4 | 24.9 | 23.4 | 60 min | 9% |
| HALF | 4 runs, lifting goal | G. both, long run at all of their longest, easy to 60 | 84% | 34 of 70 | 24.9 | 24.9 | 24.8 | 60 min | 0% |
| HALF | 4 runs, lifting goal | H. as E, the early long run kept under 75 min | 78% | 45 of 70 | 21.9 | 24.9 | 23.1 | 60 min | 12% |
| MARATHON | 5 runs | Today | 77% | 45 of 77 | 14.6 | 31.9 | 23.8 | 45 min | 18% |
| MARATHON | 5 runs | A. longer long run only, 3/4 of their longest | 80% | 45 of 77 | 17.1 | 31.9 | 24.2 | 45 min | 15% |
| MARATHON | 5 runs | B. longer easy runs only, to 45 min | 84% | 38 of 77 | 21.3 | 31.9 | 26 | 45 min | 7% |
| MARATHON | 5 runs | C. longer easy runs only, to 60 min | 89% | 27 of 77 | 22.7 | 31.9 | 26.6 | 55 min | 9% |
| MARATHON | 5 runs | D. both, easy to 45 min | 87% | 36 of 77 | 23.8 | 31.9 | 26.4 | 45 min | 7% |
| MARATHON | 5 runs | E. both, easy to 60 min | 92% | 25 of 77 | 24.7 | 31.9 | 26.7 | 50 min | 7% |
| MARATHON | 5 runs | F. both, easy to the source plan's longest | 97% | 11 of 77 | 24.7 | 31.9 | 26.7 | 50 min | 7% |
| MARATHON | 5 runs | G. both, long run at all of their longest, easy to 60 | 95% | 11 of 77 | 24.9 | 31.9 | 26.8 | 45 min | 7% |
| MARATHON | 5 runs | H. as E, the early long run kept under 75 min | 90% | 25 of 77 | 24.7 | 31.9 | 26.7 | 55 min | 7% |
| MARATHON | 4 runs, lifting goal | Today | 71% | 52 of 77 | 12.7 | 29 | 21.3 | 45 min | 17% |
| MARATHON | 4 runs, lifting goal | A. longer long run only, 3/4 of their longest | 74% | 52 of 77 | 15.2 | 29 | 21.7 | 45 min | 14% |
| MARATHON | 4 runs, lifting goal | B. longer easy runs only, to 45 min | 76% | 49 of 77 | 17 | 29 | 22.9 | 45 min | 9% |
| MARATHON | 4 runs, lifting goal | C. longer easy runs only, to 60 min | 81% | 42 of 77 | 18 | 29 | 24.1 | 60 min | 14% |
| MARATHON | 4 runs, lifting goal | D. both, easy to 45 min | 79% | 48 of 77 | 19.5 | 29 | 23.3 | 45 min | 8% |
| MARATHON | 4 runs, lifting goal | E. both, easy to 60 min | 84% | 41 of 77 | 22.4 | 29 | 24.6 | 60 min | 8% |
| MARATHON | 4 runs, lifting goal | F. both, easy to the source plan's longest | 90% | 28 of 77 | 24.7 | 29 | 25.4 | 75 min | 8% |
| MARATHON | 4 runs, lifting goal | G. both, long run at all of their longest, easy to 60 | 89% | 35 of 77 | 24.9 | 29 | 25.4 | 60 min | 8% |
| MARATHON | 4 runs, lifting goal | H. as E, the early long run kept under 75 min | 82% | 41 of 77 | 21.9 | 29 | 24.5 | 60 min | 8% |

## 3. What it costs the lifting: 4 runs and a strength goal, 8:00 mile, summed before race week
| Plan | athlete | option | exercises | leg exercises | lifting days | long runs of 75 min or more |
|---|---|---|---|---|---|---|
| 5K | anyone | Today | 233 | 62 | 42 | 0 of 7 |
| 5K | 25, 10 | C. longer easy runs only, to 60 min | 233 | 62 | 42 | 0 of 7 |
| 5K | 25, 10 | E. both, easy to 60 min | 206 | 56 | 42 | 0 of 7 |
| 5K | 25, 10 | H. as E, the early long run kept under 75 min | 206 | 56 | 42 | 0 of 7 |
| 5K | 40, 16 | C. longer easy runs only, to 60 min | 233 | 62 | 42 | 0 of 7 |
| 5K | 40, 16 | E. both, easy to 60 min | 206 | 56 | 42 | 0 of 7 |
| 5K | 40, 16 | H. as E, the early long run kept under 75 min | 206 | 56 | 42 | 0 of 7 |
| 10K | anyone | Today | 216 | 58 | 42 | 0 of 7 |
| 10K | 25, 10 | C. longer easy runs only, to 60 min | 216 | 58 | 42 | 0 of 7 |
| 10K | 25, 10 | E. both, easy to 60 min | 206 | 56 | 42 | 0 of 7 |
| 10K | 25, 10 | H. as E, the early long run kept under 75 min | 206 | 56 | 42 | 0 of 7 |
| 10K | 40, 16 | C. longer easy runs only, to 60 min | 216 | 58 | 42 | 0 of 7 |
| 10K | 40, 16 | E. both, easy to 60 min | 206 | 56 | 42 | 0 of 7 |
| 10K | 40, 16 | H. as E, the early long run kept under 75 min | 206 | 56 | 42 | 0 of 7 |
| HALF | anyone | Today | 336 | 83 | 71 | 7 of 13 |
| HALF | 25, 10 | C. longer easy runs only, to 60 min | 336 | 83 | 71 | 7 of 13 |
| HALF | 25, 10 | E. both, easy to 60 min | 293 | 64 | 66 | 12 of 13 |
| HALF | 25, 10 | H. as E, the early long run kept under 75 min | 331 | 82 | 71 | 7 of 13 |
| HALF | 40, 16 | C. longer easy runs only, to 60 min | 336 | 83 | 71 | 7 of 13 |
| HALF | 40, 16 | E. both, easy to 60 min | 293 | 64 | 66 | 12 of 13 |
| HALF | 40, 16 | H. as E, the early long run kept under 75 min | 331 | 82 | 71 | 7 of 13 |
| MARATHON | anyone | Today | 423 | 103 | 91 | 12 of 17 |
| MARATHON | 25, 10 | C. longer easy runs only, to 60 min | 423 | 103 | 91 | 12 of 17 |
| MARATHON | 25, 10 | E. both, easy to 60 min | 399 | 92 | 88 | 15 of 17 |
| MARATHON | 25, 10 | H. as E, the early long run kept under 75 min | 423 | 103 | 91 | 12 of 17 |
| MARATHON | 40, 16 | C. longer easy runs only, to 60 min | 423 | 103 | 91 | 12 of 17 |
| MARATHON | 40, 16 | E. both, easy to 60 min | 399 | 92 | 88 | 15 of 17 |
| MARATHON | 40, 16 | H. as E, the early long run kept under 75 min | 423 | 103 | 91 | 12 of 17 |

## 4. The weeks, today and with more miles (E for 5 runs, H with a lifting goal), 8:00 mile: long run / easy runs / miles
5K, 4 runs, lifting goal, runs 20 a week, longest 8
  today 1: 2 / 15+15 / 8 | 2: 2.5 / 15+20 / 9 | 3: 3 / 20+20 / 10 | 4: 3 / 20+25 / 11 | 5: 3.5 / 25+25 / 12 | 6: 4 / 25+30 / 13 | 7: 3.1 / 25+25 / 11
  more  1: 6 / 55+55 / 20 | 2: 6 / 60+55 / 20 | 3: 6 / 55+55 / 20 | 4: 6 / 55+55 / 20 | 5: 6 / 50+50 / 20 | 6: 6 / 55+50 / 20 | 7: 3.1 / 30+30 / 12
10K, 4 runs, lifting goal, runs 25 a week, longest 10
  today 1: 3.1 / 20+25 / 10 | 2: 3.7 / 25+25 / 12 | 3: 4.5 / 30+30 / 14 | 4: 5.5 / 30+35 / 16 | 5: 6.2 / 35+35 / 17 | 6: 7 / 35+40 / 19 | 7: 6.2 / 30+30 / 16
  more  1: 7 / 60+60 / 21 | 2: 7 / 60+60 / 22 | 3: 7 / 60+60 / 22 | 4: 7 / 60+60 / 22 | 5: 7 / 60+60 / 23 | 6: 7 / 60+60 / 23 | 7: 6.2 / 50+45 / 19
HALF, 4 runs, lifting goal, runs 25 a week, longest 10
  today 1: 3.7 / 20+25 / 11 | 2: 4.5 / 20+30 / 13 | 3: 5.5 / 25+30 / 14 | 4: 6.5 / 25+30 / 16 | 5: 6.5 / 25+30 / 15 | 6: 7.5 / 30+35 / 17 | 7: 9 / 25+35 / 19 | 8: 10 / 30+35 / 21 | 9: 11 / 30+35 / 21 | 10: 8 / 20+30 / 17 | 11: 12 / 30+35 / 23 | 12: 8 / 20+25 / 16 | 13: 6 / 20+25 / 14
  more  1: 7 / 60+60 / 22 | 2: 7 / 60+60 / 22 | 3: 7 / 60+60 / 22 | 4: 7 / 60+60 / 22 | 5: 7 / 60+60 / 22 | 6: 7.5 / 60+60 / 22 | 7: 9 / 60+60 / 25 | 8: 10 / 55+55 / 25 | 9: 11 / 50+50 / 25 | 10: 8 / 40+35 / 19 | 11: 12 / 45+40 / 25 | 12: 8 / 30+30 / 17 | 13: 6 / 30+25 / 15
HALF, 5 runs, runs 25 a week, longest 10
  today 1: 3.7 / 20+25+20 / 13 | 2: 4.5 / 20+30+20 / 15 | 3: 5.5 / 25+30+25 / 17 | 4: 6.5 / 25+30+25 / 18 | 5: 6.5 / 25+30+25 / 18 | 6: 7.5 / 30+35+30 / 20 | 7: 9 / 25+35+25 / 21 | 8: 10 / 30+35+30 / 23 | 9: 11 / 30+35+30 / 24 | 10: 8 / 20+30+20 / 19 | 11: 12 / 30+35+30 / 26 | 12: 8 / 20+25+20 / 18 | 13: 6 / 20+25+20 / 16
  more  1: 7.5 / 50+50+45 / 25 | 2: 7.5 / 50+50+45 / 25 | 3: 7.5 / 50+50+45 / 25 | 4: 7.5 / 50+45+45 / 25 | 5: 7.5 / 50+50+45 / 25 | 6: 7.5 / 50+50+45 / 25 | 7: 9 / 40+40+40 / 25 | 8: 10 / 40+35+35 / 25 | 9: 11 / 35+35+30 / 25 | 10: 8 / 20+30+20 / 19 | 11: 12 / 30+35+30 / 26 | 12: 8 / 20+25+20 / 18 | 13: 6 / 20+25+20 / 16
HALF, 5 runs, runs 35 a week, longest 13
  today 1: 3.7 / 20+25+20 / 13 | 2: 4.5 / 20+30+20 / 15 | 3: 5.5 / 25+30+25 / 17 | 4: 6.5 / 25+30+25 / 18 | 5: 6.5 / 25+30+25 / 18 | 6: 7.5 / 30+35+30 / 20 | 7: 9 / 25+35+25 / 21 | 8: 10 / 30+35+30 / 23 | 9: 11 / 30+35+30 / 24 | 10: 8 / 20+30+20 / 19 | 11: 12 / 30+35+30 / 26 | 12: 8 / 20+25+20 / 18 | 13: 6 / 20+25+20 / 16
  more  1: 9.5 / 60+60+60 / 30 | 2: 9.5 / 60+60+60 / 30 | 3: 9.5 / 60+60+60 / 30 | 4: 9.5 / 60+60+60 / 30 | 5: 9.5 / 60+60+60 / 30 | 6: 9.5 / 60+60+60 / 30 | 7: 9.5 / 60+60+60 / 31 | 8: 10 / 60+60+60 / 32 | 9: 11 / 60+60+60 / 32 | 10: 8 / 45+45+45 / 25 | 11: 12 / 60+60+60 / 34 | 12: 8 / 40+40+40 / 23 | 13: 6 / 40+40+35 / 20
MARATHON, 4 runs, lifting goal, runs 30 a week, longest 12
  today 1: 5 / 20+25 / 13 | 2: 6.2 / 25+25 / 14 | 3: 7 / 25+30 / 16 | 4: 6.2 / 25+25 / 14 | 5: 8 / 30+35 / 18 | 6: 9.3 / 35+35 / 20 | 7: 7 / 30+30 / 16 | 8: 11 / 40+40 / 23 | 9: 12.5 / 45+40 / 24 | 10: 11.4 / 45+45 / 25 | 11: 14 / 45+40 / 26 | 12: 16 / 45+35 / 27 | 13: 8.6 / 30+35 / 18 | 14: 18 / 45+35 / 29 | 15: 15 / 35+35 / 25 | 16: 12 / 40+35 / 22 | 17: 10 / 35+30 / 20
  more  1: 7 / 60+60 / 22 | 2: 7 / 60+60 / 21 | 3: 7 / 60+60 / 22 | 4: 6.2 / 55+50 / 19 | 5: 8 / 60+60 / 24 | 6: 9.3 / 60+60 / 25 | 7: 7 / 50+45 / 19 | 8: 11 / 60+60 / 27 | 9: 12.5 / 60+60 / 28 | 10: 11.4 / 60+60 / 27 | 11: 14 / 60+60 / 29 | 12: 16 / 55+55 / 30 | 13: 8.6 / 45+40 / 20 | 14: 18 / 45+45 / 30 | 15: 15 / 40+35 / 25 | 16: 12 / 40+40 / 23 | 17: 10 / 35+35 / 20
MARATHON, 5 runs, runs 30 a week, longest 12
  today 1: 5 / 20+25+20 / 15 | 2: 6.2 / 25+25+20 / 16 | 3: 7 / 25+30+20 / 18 | 4: 6.2 / 25+25+20 / 16 | 5: 8 / 30+35+25 / 21 | 6: 9.3 / 35+35+25 / 23 | 7: 7 / 30+30+20 / 18 | 8: 11 / 40+40+30 / 26 | 9: 12.5 / 45+40+30 / 27 | 10: 11.4 / 45+45+30 / 27 | 11: 14 / 45+40+30 / 29 | 12: 16 / 45+35+30 / 30 | 13: 8.6 / 30+35+25 / 20 | 14: 18 / 45+35+30 / 32 | 15: 15 / 35+35+30 / 27 | 16: 12 / 40+35+25 / 25 | 17: 10 / 35+30+25 / 22
  more  1: 9 / 60+60+60 / 30 | 2: 9 / 60+60+60 / 29 | 3: 9 / 60+60+60 / 30 | 4: 6.2 / 60+60+60 / 26 | 5: 9 / 60+60+55 / 30 | 6: 9.3 / 60+55+55 / 30 | 7: 7 / 45+45+45 / 23 | 8: 11 / 50+50+50 / 30 | 9: 12.5 / 50+45+45 / 30 | 10: 11.4 / 50+50+45 / 30 | 11: 14 / 45+45+40 / 30 | 12: 16 / 45+35+30 / 30 | 13: 8.6 / 30+35+25 / 20 | 14: 18 / 45+35+30 / 32 | 15: 15 / 35+35+30 / 27 | 16: 12 / 40+35+25 / 25 | 17: 10 / 35+30+25 / 22
MARATHON, 5 runs, runs 45 a week, longest 16
  today 1: 5 / 20+25+20 / 15 | 2: 6.2 / 25+25+20 / 16 | 3: 7 / 25+30+20 / 18 | 4: 6.2 / 25+25+20 / 16 | 5: 8 / 30+35+25 / 21 | 6: 9.3 / 35+35+25 / 23 | 7: 7 / 30+30+20 / 18 | 8: 11 / 40+40+30 / 26 | 9: 12.5 / 45+40+30 / 27 | 10: 11.4 / 45+45+30 / 27 | 11: 14 / 45+40+30 / 29 | 12: 16 / 45+35+30 / 30 | 13: 8.6 / 30+35+25 / 20 | 14: 18 / 45+35+30 / 32 | 15: 15 / 35+35+30 / 27 | 16: 12 / 40+35+25 / 25 | 17: 10 / 35+30+25 / 22
  more  1: 12 / 60+60+60 / 33 | 2: 12 / 60+60+60 / 32 | 3: 12 / 60+60+60 / 33 | 4: 6.2 / 60+60+60 / 26 | 5: 12 / 60+60+60 / 33 | 6: 12 / 60+60+60 / 34 | 7: 7 / 55+55+55 / 26 | 8: 12 / 60+60+60 / 34 | 9: 12.5 / 60+60+60 / 33 | 10: 12 / 60+60+60 / 34 | 11: 14 / 60+60+60 / 35 | 12: 16 / 60+60+60 / 36 | 13: 8.6 / 45+45+45 / 25 | 14: 18 / 60+60+60 / 39 | 15: 15 / 55+55+50 / 33 | 16: 12 / 50+50+50 / 30 | 17: 10 / 45+45+45 / 26

## 5. Safety, E for 5 runs and H with a lifting goal: 4 plans, 5 mile times, intermediate and advanced (two speed days), both run counts, 9 weekly miles (10 to 50), 7 longest runs (3 to 20)
5040 programs, 55440 weeks: past what they run and past the plan 0; long run past their longest and past the plan 0; under today's plan 0; an easy or taper week's long run moved 0; an easy run longer than the long run 72 (today 252).
Programs that change at all: 4462 of 5040. The long run's largest share of a week: 69% (today 69%).

## 6. Who changes, E for 5 runs and H with a lifting goal, 8:00 mile: the average build week, today then with it, by miles a week (longest run 40% of it)
| Plan | runs | today | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 50 |
|---|---|---|---|---|---|---|---|---|---|---|
| 5K | 5 runs | 12.5 | 12.5 | 14.8 | 19.8 | 24.7 | 27.7 | 27.7 | 27.7 | 27.7 |
| 5K | 4 runs, lifting goal | 10.6 | 11 | 14.8 | 19.8 | 22 | 22 | 22 | 22 | 22 |
| 10K | 5 runs | 17.4 | 17.4 | 17.9 | 20.3 | 24.7 | 28 | 28 | 28 | 28 |
| 10K | 4 runs, lifting goal | 14.6 | 14.6 | 16 | 19.8 | 22.2 | 22.2 | 22.2 | 22.2 | 22.2 |
| HALF | 5 runs | 19.5 | 19.5 | 19.6 | 21.4 | 24.8 | 29.6 | 31.7 | 33 | 33 |
| HALF | 4 runs, lifting goal | 17 | 17 | 17.6 | 20.3 | 23.1 | 23.7 | 23.7 | 23.7 | 23.7 |
| MARATHON | 5 runs | 23.8 | 23.8 | 23.8 | 24.9 | 26.7 | 29.9 | 32.7 | 34 | 36.3 |
| MARATHON | 4 runs, lifting goal | 21.3 | 21.3 | 21.6 | 23 | 24.5 | 25.9 | 26.2 | 26.2 | 26.2 |

## 7. Without the weekly question: the miles guessed from the longest run (2.5 times it) against athletes who run less or more than that, HALF, 4 runs, 8:00 mile
| longest | really runs | guessed | week 1 on the guess | of what they really run |
|---|---|---|---|---|
| 8 | 12 | 20 | 19.9 | 166% |
| 8 | 20 | 20 | 19.9 | 100% |
| 8 | 30 | 20 | 19.9 | 66% |
| 10 | 15 | 25 | 21.9 | 146% |
| 10 | 25 | 25 | 21.9 | 87% |
| 10 | 35 | 25 | 21.9 | 62% |

## 8. The lifting cost, wider: 25 miles a week and a 10 mile long run, three mile times, four rest patterns, two lifting goals (24 programs a plan): exercises lost against today
| Plan | C, easy runs only | E | H | long runs of 75 min or more: today | E | H |
|---|---|---|---|---|---|---|
| 5K | 0% | 10.9% | 10.9% | 0 of 168 | 0 | 0 |
| 10K | 0% | 7.5% | 4.4% | 24 of 168 | 56 | 24 |
| HALF | 0% | 5.1% | 1.3% | 168 of 312 | 232 | 168 |
| MARATHON | 0% | 1.5% | 0% | 312 of 408 | 344 | 312 |

## 9. A late opening with the entry gate after this rule (D357 A6, its long run step laid on the table here): every opening the app takes with no warning, 8:00 and 10:00 mile, both run counts, 15 to 45 miles a week, longest run 3 to 16
The gate last, after the easy runs are topped up: 1760 programs, 16560 weeks. Long runs the gate holds: 2048; of those, runs this rule had raised: 0. Weeks past what they run and past the plan: 0. Long runs more than double the longest so far: 0. A lengthened easy run longer than its long run: 209. Build weeks under 90% of theirs: 6310.
The long run, then the gate, then the easy runs: 1760 programs, 16560 weeks. Long runs the gate holds: 2048; of those, runs this rule had raised: 0. Weeks past what they run and past the plan: 0. Long runs more than double the longest so far: 0. A lengthened easy run longer than its long run: 0. Build weeks under 90% of theirs: 6213.
HALF, 4 runs, lifting goal, opens week 8, runs 20 a week, longest 5
  gate alone 1: 6 / 30+35 / 17 | 2: 7 / 30+35 / 17 | 3: 8 / 20+30 / 17 | 4: 9 / 30+35 / 20 | 5: 8 / 20+25 / 16 | 6: 6 / 20+25 / 14
  both       1: 6 / 50+50 / 20 | 2: 7 / 45+45 / 20 | 3: 8 / 20+30 / 17 | 4: 9 / 30+35 / 20 | 5: 8 / 20+25 / 16 | 6: 6 / 20+25 / 14
HALF, 4 runs, lifting goal, opens week 5, runs 25 a week, longest 10
  gate alone 1: 6.5 / 25+30 / 15 | 2: 7.5 / 30+35 / 17 | 3: 9 / 25+35 / 19 | 4: 10 / 30+35 / 21 | 5: 11 / 30+35 / 21 | 6: 8 / 20+30 / 17 | 7: 12 / 30+35 / 23 | 8: 8 / 20+25 / 16 | 9: 6 / 20+25 / 14
  both       1: 7 / 60+60 / 22 | 2: 7.5 / 60+60 / 22 | 3: 9 / 60+60 / 25 | 4: 10 / 55+55 / 25 | 5: 11 / 50+50 / 25 | 6: 8 / 40+35 / 19 | 7: 12 / 45+40 / 25 | 8: 8 / 30+30 / 17 | 9: 6 / 30+25 / 15
MARATHON, 4 runs, lifting goal, opens week 6, runs 30 a week, longest 6
  gate alone 1: 7.5 / 35+35 / 19 | 2: 7 / 30+30 / 16 | 3: 9 / 40+40 / 21 | 4: 10.5 / 45+40 / 22 | 5: 11.4 / 45+45 / 25 | 6: 12.5 / 45+40 / 24 | 7: 14 / 45+35 / 25 | 8: 8.6 / 30+35 / 18 | 9: 15.5 / 45+35 / 27 | 10: 15 / 35+35 / 25 | 11: 12 / 40+35 / 22 | 12: 10 / 35+30 / 20
  both       1: 7.5 / 60+60 / 23 | 2: 7 / 40+40 / 18 | 3: 9 / 60+60 / 25 | 4: 10.5 / 60+60 / 26 | 5: 11.4 / 60+60 / 27 | 6: 12.5 / 60+60 / 28 | 7: 14 / 60+60 / 29 | 8: 8.6 / 40+35 / 19 | 9: 15.5 / 60+55 / 30 | 10: 15 / 40+35 / 25 | 11: 12 / 40+40 / 23 | 12: 10 / 35+35 / 20
MARATHON, 4 runs, lifting goal, opens week 6, runs 35 a week, longest 12
  gate alone 1: 9.3 / 35+35 / 20 | 2: 7 / 30+30 / 16 | 3: 11 / 40+40 / 23 | 4: 12.5 / 45+40 / 24 | 5: 11.4 / 45+45 / 25 | 6: 14 / 45+40 / 26 | 7: 16 / 45+35 / 27 | 8: 8.6 / 30+35 / 18 | 9: 18 / 45+35 / 29 | 10: 15 / 35+35 / 25 | 11: 12 / 40+35 / 22 | 12: 10 / 35+30 / 20
  both       1: 9.3 / 60+60 / 25 | 2: 7 / 50+45 / 19 | 3: 11 / 60+60 / 27 | 4: 12.5 / 60+60 / 28 | 5: 11.4 / 60+60 / 27 | 6: 14 / 60+60 / 29 | 7: 16 / 60+60 / 31 | 8: 8.6 / 45+45 / 20 | 9: 18 / 60+60 / 33 | 10: 15 / 50+50 / 27 | 11: 12 / 55+50 / 25 | 12: 10 / 45+45 / 22
```
