# Race plans: whole programs, the lifting in

Post-v1.6.0, 2026-12-21, read only. Source: the engine at 1.6.0; D270: race-plans_derive-tables.mjs; NEW: race-plans_tables.mjs (D357).
Run: `cd tests && IA_CORE_ENGINE=<folder> node --no-warnings measure/race-plans_load.ts <name>`

```
new     run_10k      | 12 programs | lifting deload weeks none; run cutbacks on one: 0 of 12 | tier A long runs 12 of 84 | hardest speed week is the longest run week: 0 of 12 | leg sets, week 1 27.7, longest run week 19.8; also the most leg sets of the plan: 1 of 12 | speed days with a hinge 92 of 112
new     run_5k       | 12 programs | lifting deload weeks none; run cutbacks on one: 0 of 12 | tier A long runs 0 of 84 | hardest speed week is the longest run week: 12 of 12 | leg sets, week 1 27.7, longest run week 24.8; also the most leg sets of the plan: 6 of 12 | speed days with a hinge 92 of 112
new     run_half     | 12 programs | lifting deload weeks 4/8/12; run cutbacks on one: 36 of 36 | tier A long runs 72 of 156 | hardest speed week is the longest run week: 0 of 12 | leg sets, week 1 27.7, longest run week 20.0; also the most leg sets of the plan: 1 of 12 | speed days with a hinge 168 of 200
new     run_marathon | 12 programs | lifting deload weeks 4/8/12/16; run cutbacks on one: 36 of 36 | tier A long runs 168 of 204 | hardest speed week is the longest run week: 0 of 12 | leg sets, week 1 24.6, longest run week 24.7; also the most leg sets of the plan: 5 of 12 | speed days with a hinge 216 of 216
d270    run_10k      | 12 programs | lifting deload weeks none; run cutbacks on one: 0 of 12 | tier A long runs 12 of 84 | hardest speed week is the longest run week: 12 of 12 | leg sets, week 1 27.7, longest run week 19.8; also the most leg sets of the plan: 1 of 12 | speed days with a hinge 104 of 124
d270    run_5k       | 12 programs | lifting deload weeks none; run cutbacks on one: 0 of 12 | tier A long runs 0 of 84 | hardest speed week is the longest run week: 12 of 12 | leg sets, week 1 27.7, longest run week 24.8; also the most leg sets of the plan: 6 of 12 | speed days with a hinge 104 of 124
d270    run_half     | 12 programs | lifting deload weeks 4/8/12; run cutbacks on one: 12 of 36 | tier A long runs 72 of 156 | hardest speed week is the longest run week: 0 of 12 | leg sets, week 1 27.7, longest run week 19.3; also the most leg sets of the plan: 1 of 12 | speed days with a hinge 188 of 220
d270    run_marathon | 12 programs | lifting deload weeks 4/8/12/16; run cutbacks on one: 36 of 36 | tier A long runs 168 of 204 | hardest speed week is the longest run week: 0 of 12 | leg sets, week 1 24.6, longest run week 24.7; also the most leg sets of the plan: 5 of 12 | speed days with a hinge 216 of 216
source  run_10k      | 12 programs | lifting deload weeks none; run cutbacks on one: 0 of 0 | tier A long runs 0 of 84 | hardest speed week is the longest run week: 0 of 12 | leg sets, week 1 27.7, longest run week 21.9; also the most leg sets of the plan: 5 of 12 | speed days with a hinge 104 of 124
source  run_5k       | 12 programs | lifting deload weeks none; run cutbacks on one: 0 of 0 | tier A long runs 0 of 84 | hardest speed week is the longest run week: 12 of 12 | leg sets, week 1 27.7, longest run week 24.8; also the most leg sets of the plan: 6 of 12 | speed days with a hinge 104 of 124
source  run_half     | 12 programs | lifting deload weeks 4/8/12; run cutbacks on one: 12 of 24 | tier A long runs 72 of 156 | hardest speed week is the longest run week: 0 of 12 | leg sets, week 1 27.7, longest run week 19.3; also the most leg sets of the plan: 1 of 12 | speed days with a hinge 188 of 220
source  run_marathon | 12 programs | lifting deload weeks 4/8/12/16; run cutbacks on one: 12 of 36 | tier A long runs 156 of 204 | hardest speed week is the longest run week: 0 of 12 | leg sets, week 1 24.6, longest run week 16.4; also the most leg sets of the plan: 1 of 12 | speed days with a hinge 216 of 216
d270 digests: half-manny 9f12fbf2112ab8bc, 5k beb4c2abe83a6871, 10k c9400c3ca61ff8c1, marathon 622f74ca6df2532d | lattice of 48
new digests: half-manny d2fdbff0186bbe81, 5k c434b3b120b5626e, 10k 9c61776e46638942, marathon 4163bb64a5431185 | lattice of 48
source digests: half-manny 147f083be4e04e34, 5k dd594b2ff2873fea, 10k 07a61b21dc381813, marathon a01b89a7f5dc45ff | lattice of 48

Loaded lower body sets (6 or more, jumps and holds left out) the day before a long run of 75 minutes or more, 576 programs (2 races, 3 experiences, 2 ages, 4 rest patterns, 4 focuses, 3 seeds, crossfit):
SOURCE
run_half support_prevention 60 of 432 tier A long runs have 6+ loaded leg sets the day before {"Full Body Support — Lower":60}
run_half support_athletic 108 of 432 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":108}
run_half strength 28 of 432 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":28}
run_half hypertrophy 28 of 432 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":28}
run_marathon support_prevention 120 of 936 tier A long runs have 6+ loaded leg sets the day before {"Full Body Support — Lower":120}
run_marathon support_athletic 204 of 936 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":204}
run_marathon strength 60 of 936 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":60}
run_marathon hypertrophy 60 of 936 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":60}
NEW
run_half support_prevention 72 of 432 tier A long runs have 6+ loaded leg sets the day before {"Full Body Support — Lower":72}
run_half support_athletic 116 of 432 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":116}
run_half strength 28 of 432 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":28}
run_half hypertrophy 28 of 432 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":28}
run_marathon support_prevention 128 of 1008 tier A long runs have 6+ loaded leg sets the day before {"Full Body Support — Lower":128}
run_marathon support_athletic 224 of 1008 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":224}
run_marathon strength 64 of 1008 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":64}
run_marathon hypertrophy 64 of 1008 tier A long runs have 6+ loaded leg sets the day before {"Full Body — Lower":64}
```
