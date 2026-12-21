# This Week's phase pill against the plan it labels (the running engine review, item 10): AFTER the rule coach proposes

The same lattice and the same counts, with the pill read by the rule coach proposes (`afterText` in the script: the engine's taper and recovery weeks as today, then the plan's named cutback, peak and taper weeks, then the length split, every title joined by the middle dot). Not the app's code.

Written by `cd tests && npm run measure -- measure/this-week_phase-label.ts --after` (read-only). Each config built once with the clock pinned to Monday 2026-09-21, 09:00, New York. A plan shape that repeats inside a family (the same length, taper, recovery weeks, named weeks and long session minutes) counts once; the ten seeded programs count each.

## The lattice

| Family | Programs | Weeks | Lengths |
|---|---|---|---|
| the ten seeded programs | 10 | 105 | 7, 8, 9, 10, 11, 14, 18 |
| 5K race | 1 | 8 | 8 |
| 10K race | 1 | 8 | 8 |
| half race | 1 | 14 | 14 |
| marathon race | 1 | 18 | 18 |
| run pace goal | 6 | 66 | 11 |
| run base | 1 | 9 | 9 |
| bike century | 3 | 50 | 13, 17, 20 |
| bike 50 | 3 | 35 | 9, 12, 14 |
| bike ftp | 2 | 19 | 7, 12 |
| bike cals | 2 | 17 | 7, 10 |
| bike base | 2 | 19 | 7, 12 |
| swim tri | 3 | 41 | 11, 12, 18 |
| swim mile | 3 | 38 | 9, 13, 16 |
| swim 100 | 3 | 29 | 9, 10 |
| swim 500 | 3 | 29 | 7, 10, 12 |
| swim base | 3 | 28 | 7, 9, 12 |
| run base and bike base | 4 | 42 | 9, 12 |
| **all** | 52 | 575 | |

## 1. The plan's own peak, and what the pill says that week

A week holding a session the engine names "… — Peak":

| The plan's peak week | Count | Share |
|---|---|---|
| the pill says Peak | 8 | 100.0% |
| **all** | 8 | |

A plan naming no peak: the week of its longest single session before any taper week:

| The longest session's week | Count | Share |
|---|---|---|
| the pill says Peak | 35 | 79.5% |
| the pill says "Base" | 5 | 11.4% |
| the pill says "Build" | 3 | 6.8% |
| the pill says "Recovery Week" | 1 | 2.3% |
| **all** | 44 | |

## 2. Weeks the pill calls Peak (phase 3's Peak, phase 4's Peak & Hold)

| What the plan holds that week | Count | Share |
|---|---|---|
| the plan names no peak; its longest session within 10% of the plan's longest | 83 | 53.2% |
| the plan names no peak; its longest session under 90% of the plan's longest | 63 | 40.4% |
| the plan names it its peak | 8 | 5.1% |
| before the plan's named peak, neither cutback nor taper | 2 | 1.3% |
| **all** | 156 | |

## 3. Weeks the plan names a cutback ("… — Cutback")

| What the pill says | Count | Share |
|---|---|---|
| the pill says Recovery Week | 28 | 100.0% |
| **all** | 28 | |

## 4. Weeks the pill calls a taper (phase 4's Taper or Race Prep) outside the engine's taper weeks

| What the plan holds that week | Count | Share |
|---|---|---|
| the plan names it a taper | 2 | 100.0% |
| **all** | 2 | |

## 5. Weeks the plan names a taper ("… — Taper")

| What the pill says | Count | Share |
|---|---|---|
| a taper week: the pill says Race Taper | 8 | 66.7% |
| the pill says "Taper" | 2 | 16.7% |
| the pill says Recovery Week | 2 | 16.7% |
| **all** | 12 | |

## 6. The dash

Weeks whose pill is a phase title: 473 of 575. Of those, a title with an em dash between its parts: 0 (0.0%).

## 7. Programs with at least one disagreement

A disagreement is any of: the plan's peak (named, or its longest session) under a pill that does not say Peak; a pill saying Peak on a week the plan names a cutback or a taper; a plan cutback under a phase title; a pill saying Taper or Race Prep on a week the plan does not taper; a plan taper week under a phase title other than Taper.

| Family | With a disagreement | Programs | Share |
|---|---|---|---|
| the ten seeded programs | 2 | 10 | 20.0% |
| 5K race | 0 | 1 | 0.0% |
| 10K race | 0 | 1 | 0.0% |
| half race | 0 | 1 | 0.0% |
| marathon race | 0 | 1 | 0.0% |
| run pace goal | 0 | 6 | 0.0% |
| run base | 1 | 1 | 100.0% |
| bike century | 0 | 3 | 0.0% |
| bike 50 | 0 | 3 | 0.0% |
| bike ftp | 0 | 2 | 0.0% |
| bike cals | 0 | 2 | 0.0% |
| bike base | 2 | 2 | 100.0% |
| swim tri | 0 | 3 | 0.0% |
| swim mile | 1 | 3 | 33.3% |
| swim 100 | 0 | 3 | 0.0% |
| swim 500 | 0 | 3 | 0.0% |
| swim base | 3 | 3 | 100.0% |
| run base and bike base | 0 | 4 | 0.0% |
| **all** | 9 | 52 | 17.3% |

## Three seeded programs whole (week, what the pill says, what the plan names)

- half-manny (Mario, NRC half, crossfit), 14 weeks: 1 Phase 1 · Base; 2 Phase 1 · Base; 3 Phase 1 · Base; 4 Recovery Week; 5 Phase 1 · Base; 6 Phase 2 · Build; 7 Phase 2 · Build; 8 Recovery Week; 9 Phase 2 · Build; 10 Phase 3 · Peak; 11 Phase 3 · Peak [plan: peak]; 12 Recovery Week [plan: cutback]; 13 Race Taper [plan: taper]; 14 Race Week
- 5k race, commercial, strength, beginner, 8 weeks: 1 Phase 1 · Base; 2 Phase 1 · Base; 3 Phase 1 · Base; 4 Phase 2 · Build; 5 Phase 2 · Build; 6 Phase 3 · Peak [plan: peak]; 7 Race Taper [plan: taper]; 8 Race Week
- marathon, crossfit, athletic support, 36-45, 18 weeks: 1 Phase 1 · Foundation; 2 Phase 1 · Foundation; 3 Phase 1 · Foundation; 4 Recovery Week [plan: cutback]; 5 Phase 1 · Foundation; 6 Phase 1 · Foundation; 7 Recovery Week [plan: cutback]; 8 Recovery Week; 9 Phase 2 · Build; 10 Phase 2 · Build; 11 Phase 2 · Build; 12 Recovery Week; 13 Recovery Week [plan: cutback]; 14 Phase 3 · Peak [plan: peak]; 15 Phase 4 · Taper [plan: taper]; 16 Recovery Week [plan: taper]; 17 Race Taper [plan: taper]; 18 Race Week
