# Day edits: the 2026-11-29 This Week rulings measured again on The Asylum (D302, D303, D304, D305, D308, D309)

Written by `cd tests && npm run measure -- measure/day-edits_native-recheck.ts` (read-only). The Expo app's own code over its own SQLite store: each program made by the wizard's build on 2026-08-29T09:00:00 (New York), each launch the app's, each tap its own writer. The rulings' measures ran on today's page, which the delete step took away; each section below names the earlier count beside today's.

## D302 P-LIFTDONE: the deck's finish closes the run

| Program | Training days | Days with a run and a lift | Share |
|---|---|---|---|
| half-manny (Mario, NRC half, crossfit) | 70 | 54 | 77.1% |
| 5k race, commercial, strength, beginner | 48 | 30 | 62.5% |
| 10k race, home basic, hypertrophy, advanced | 40 | 30 | 75.0% |
| marathon, crossfit, athletic support, 36-45 | 89 | 70 | 78.7% |
| 1.5 mile test goal, minimal, fat loss, beginner | 55 | 44 | 80.0% |
| 1.5 mile test goal, commercial, balanced | 66 | 44 | 66.7% |
| run base, bodyweight, balanced | 36 | 27 | 75.0% |
| bike ftp, home full, strength support, advanced | 42 | 21 | 50.0% |
| swim 500, commercial, prevention support | 60 | 36 | 60.0% |
| run base and bike base, crossfit, balanced | 45 | 18 | 40.0% |
| **all ten** | 551 | 374 | 67.9% |

HALF_MANNY week 1 Monday (a run and a lift): Barbell Romanian deadlift logged on the deck, then Mark the day done. The day's status: `complete`. Run fields in its log: **none**. This Week's cards that day: run: done, "Closed out"; lift: done, "Closed out". The earlier measure: 368 of 541 days (68.0%), and the run card "Closed out" with no run logged.

## D303 P-MOVEUNTOUCHED: a session with a lift logged is offered to Move, and comes back on its old day

HALF_MANNY week 1: Barbell Romanian deadlift logged on Monday, no status. On Wednesday's rest sheet Move offers mon, tue, thu, fri, sat (mon **offered**; Monday's snapshot held). Moved onto Wednesday, a lift logged there and the day marked done, then a launch on Thursday: Monday reads **Posterior Chain, a training day again**, Wednesday reads Posterior Chain. Snapshots: mon yes, wed yes. The earlier measure: mon offered, and Monday read Posterior Chain again.

## D304 P-EDITSKEEP: a skip or an added move on a day not yet trained, lost at the next launch

| Before the edit | The edit, on the week's last training day | In the session | After a launch the same evening | `ia_edits_` after |
|---|---|---|---|---|
| no day of week 1 trained | skip Inverted rows (rings), on sat | kept | kept | holds it |
| no day of week 1 trained | add Barbell Romanian deadlift, on sat | kept | kept | holds it |
| week 1, mon trained and done | skip Inverted rows (rings), on sat | kept | **gone** | `{}` |
| week 1, mon trained and done | add Barbell Romanian deadlift, on sat | kept | **gone** | `{}` |

The earlier measure: kept, kept when no day was trained; **gone** and `ia_edits_` `{}` when Monday was trained and done.

## D305 P-ADDEDLIKEANY: an added move, skipped or swapped, and the next launch

| The tap on the added move | In the session | The next morning |
|---|---|---|
| none (Deadlift added) | there | there |
| skip | skipped | **there, not skipped** |
| swap to Sumo deadlift | Sumo deadlift in its place | **Deadlift back, not swapped** |

HALF_MANNY's first training day. The earlier measure (Deadlift added): skip there, not skipped the next morning; swapped to Sumo deadlift, Deadlift back.

## D308 P-SWAPSESSIONS: the swap nudge counts taps, not sessions

HALF_MANNY week 1 Monday, Barbell Romanian deadlift to Deadlift, swapped and put back twice, then swapped a third time, all on one day: the count reads 1, 2, 3; the nudge raised 1 time. `ia_swapct_` after: `{"Barbell Romanian deadlift":{"to":"Deadlift","n":3,"offered":false}}`. The earlier measure: 1, 2, 3, and the nudge once.

## D309 P-MOVEWARN: the spacing warning names the day the session leaves

| Program | Moves offered | Warned | Warned about the leaving day alone | The leaving day beside a real one |
|---|---|---|---|---|
| half-manny (Mario, NRC half, crossfit) | 96 | 36 | 24 | 0 |
| 5k race, commercial, strength, beginner | 36 | 12 | 6 | 0 |
| 10k race, home basic, hypertrophy, advanced | 48 | 0 | 0 | 0 |
| marathon, crossfit, athletic support, 36-45 | 114 | 59 | 48 | 0 |
| 1.5 mile test goal, minimal, fat loss, beginner | 88 | 22 | 22 | 0 |
| 1.5 mile test goal, commercial, balanced | 49 | 10 | 5 | 0 |
| run base, bodyweight, balanced | 81 | 27 | 27 | 0 |
| bike ftp, home full, strength support, advanced | 35 | 14 | 7 | 0 |
| swim 500, commercial, prevention support | 96 | 0 | 0 | 0 |
| run base and bike base, crossfit, balanced | 76 | 24 | 20 | 0 |
| **all ten** | 719 | 204 | 159 (77.9% of warnings) | 0 |

Warnings naming only real neighbours: 45. The earlier measure: 703 moves, 204 warned, 159 naming only the leaving day (77.9%), 0 beside a real one, 45 real.
