# Race goals: the calf and hip plan against the long run

Post-v1.10.0, 2026-12-26, read only. Source: the engine at 1.10.0. 1,176 programs a race: 28 rest patterns (every one-day and
two-day pattern), 7 focuses, 6 tiers; experience and mile time (7:00, 8:30, 10:30) turn over by program.
Run: `cd tests && node --no-warnings measure/race-calves_near-long-run.ts <race>`. The timing on each heading varies by run.

```
## run_5k: 1176 programs (0 with no hip block), 0 long runs of 75 minutes or more, 7056 leg days with the hip block ({"1 a week":7056}), 5725 ms
leg days within two days before one, by week: W1 0/1176, W2 0/1176, W3 0/1176, W4 0/1176, W5 0/1176, W6 0/1176
by mile time: {"7:00 clear":2352,"8:30 clear":2352,"10:30 clear":2352}
odd weeks, the bent knee raise prints {"2x12":1176,"2x15":1176,"2x20":1176}; even weeks {"step raise":3528}
programs that ever reach 2x20: 1176/1176; 2x15 or more: 1176/1176; ever get the step raise: 1176/1176
6 or more loaded leg sets:
  the day before, by focus: {} | {} | {} | sets {}
  the day before, any loaded leg set, by card: {}

## run_10k: 1176 programs (0 with no hip block), 1568 long runs of 75 minutes or more, 7056 leg days with the hip block ({"1 a week":7056}), 5808 ms
leg days within two days before one, by week: W1 0/1176, W2 0/1176, W3 0/1176, W4 0/1176, W5 222/1176, W6 448/1176
by mile time: {"7:00 clear":2352,"8:30 clear":2126,"8:30 near":226,"10:30 clear":1908,"10:30 near":444}
odd weeks, the bent knee raise prints {"2x12":1398,"2x15":1176,"2x20":954}; even weeks {"step raise":3080,"heel raise hold":448}
programs that ever reach 2x20: 954/1176; 2x15 or more: 1176/1176; ever get the step raise: 1176/1176
6 or more loaded leg sets:
  1 day before | Full Body Support — Lower: 21 of 1568
  1 day before | Full Body — Lower: 135 of 1568
  1 day before | Full Body: 8 of 1568
  2 days before | Leg Strength + Mobility: 77 of 1568
  2 days before | Legs: 450 of 1568
  the day before, by focus: {"strength":23,"hypertrophy":28,"fatloss":26,"balanced":25,"support_strength":16,"support_athletic":25,"support_prevention":21} | {"1 rest day":156,"2 rest days":8} | {"the week also holds its own leg day":164} | sets {"6":83,"8":40,"9":25,"12":16}
  the day before, any loaded leg set, by card: {"Full Body: none":191,"Push (light): none":288,"Lower: leg sets":210,"Lower: none":70,"Push: none":272,"Full Body: leg sets":17,"Full Body Support: none":38,"Recovery Lift: none":48,"Strength Support: none":42}
  e.g. strength bodyweight intermediate rest tue mile 10:30 W5 sat Full Body — Lower: Lower strength [Reverse lunge 3 sets — RPE 8 (stop 2 reps short of failure); Bodyweight back extension 3 sets — RPE 8 (stop 2 reps short of failure)] | Hip extension + push [Nordic hamstring curl (anchored) 3 sets — RPE 8 (stop 2 reps short of failure); Pushups (slow 3s eccentric) 3 sets — RPE 7 (leave 3 or more in reserve)] | Explosive finisher [Broad jumps 3×12; Wall sit 3×30 sec]
  e.g. Full Body: Lower strength [Dumbbell goblet side lunge 2×8–10 each @ RPE 7; Single-leg hip thrust 2×8–10 @ RPE 7] | Upper superset [Dips 2 sets — RPE 7 (leave 3 or more in reserve); Kettlebell single-arm row 2×8–10 @ RPE 7] | Arms finisher [Dumbbell hammer curl 2×10–12 @ RPE 7; Overhead dumbbell extension 2×10–12 @ RPE 7]

## run_half: 1176 programs (0 with no hip block), 8624 long runs of 75 minutes or more, 14112 leg days with the hip block ({"1 a week":14112}), 9184 ms
leg days within two days before one, by week: W1 0/1176, W2 0/1176, W3 0/1176, W4 222/1176, W5 222/1176, W6 448/1176, W7 670/1176, W8 670/1176, W9 670/1176, W10 448/1176, W11 670/1176, W12 670/1176
by mile time: {"7:00 clear":3594,"7:00 near":1110,"8:30 clear":3122,"8:30 near":1582,"10:30 clear":2706,"10:30 near":1998}
odd weeks, the bent knee raise prints {"2x12":3408,"2x15":1176,"2x20":2472}; even weeks {"step raise":4598,"heel raise hold":2458}
programs that ever reach 2x20: 954/1176; 2x15 or more: 1176/1176; ever get the step raise: 1176/1176
6 or more loaded leg sets:
  1 day before | Full Body Support — Lower: 118 of 8624
  1 day before | Full Body — Lower: 887 of 8624
  1 day before | Full Body: 66 of 8624
  2 days before | Leg Strength + Mobility: 515 of 8624
  2 days before | Legs: 2931 of 8624
  the day before, by focus: {"strength":171,"hypertrophy":193,"fatloss":159,"balanced":163,"support_strength":122,"support_athletic":145,"support_prevention":118} | {"1 rest day":1005,"2 rest days":66} | {"the week also holds its own leg day":1071} | sets {"6":500,"8":280,"9":181,"12":110}
  the day before, any loaded leg set, by card: {"Lower: leg sets":1470,"Full Body: none":1019,"Push (light): none":1584,"Lower: none":70,"Push: none":1496,"Full Body: leg sets":125,"Full Body Support: none":191,"Recovery Lift: none":264,"Strength Support: none":244,"Full Body Support: leg sets":5}
  e.g. strength bodyweight beginner rest mon mile 7:00 W7 sat Full Body — Lower: Lower strength [Step-ups (chair) 2 sets — RPE 8 (stop 2 reps short of failure); Single-leg Romanian deadlift (bodyweight) 2 sets — RPE 7 (leave 3 or more in reserve)] | Hip extension + push [Single-leg hip thrust (shoulders on bed) 2 sets — RPE 8 (stop 2 reps short of failure); Pushups (slow 3s eccentric) 2 sets — RPE 7 (leave 3 or more in reserve)] | Explosive finisher [Broad jumps 2×12; Wall sit 2×30 sec]
  e.g. Full Body: Lower strength [Walking lunge (KB) 3×8–10 each @ RPE 7; Dumbbell split-stance deadlift 3×8–10 @ RPE 7] | Upper superset [Dips 3 sets — RPE 7 (leave 3 or more in reserve); Dumbbell row 3×8–10 @ RPE 7] | Arms finisher [Dumbbell curl 3×10–12 @ RPE 7; Bench dips 3×10–12 @ RPE 7]
HALF_MANNY leg days: W1 thu clear + calf block, W2 thu clear + calf block, W3 thu clear + calf block, W4 thu near, W5 thu near, W6 thu near, W7 thu near, W8 thu near, W9 thu near, W10 thu near, W11 thu near, W12 thu near, W13 thu near, W14 thu clear
HALF_MANNY, loaded leg sets the day before a long run of 75 minutes or more: W4 0, W5 0, W6 0, W7 0, W8 0, W9 0, W10 0, W11 0, W12 0, W13 0

## run_marathon: 1176 programs (0 with no hip block), 16072 long runs of 75 minutes or more, 18816 leg days with the hip block ({"1 a week":18816}), 11409 ms
leg days within two days before one, by week: W1 0/1176, W2 278/1176, W3 556/1176, W4 278/1176, W5 556/1176, W6 834/1176, W7 556/1176, W8 834/1176, W9 834/1176, W10 834/1176, W11 834/1176, W12 834/1176, W13 834/1176, W14 834/1176, W15 834/1176, W16 834/1176
by mile time: {"7:00 clear":3492,"7:00 near":2780,"8:30 clear":2658,"8:30 near":3614,"10:30 clear":2102,"10:30 near":4170}
odd weeks, the bent knee raise prints {"2x12":6180,"2x15":620,"2x20":2608}; even weeks {"step raise":3848,"heel raise hold":5560}
programs that ever reach 2x20: 620/1176; 2x15 or more: 620/1176; ever get the step raise: 898/1176
6 or more loaded leg sets:
  1 day before | Full Body Support — Lower: 214 of 16072
  1 day before | Full Body — Lower: 1565 of 16072
  1 day before | Full Body: 113 of 16072
  2 days before | Leg Strength + Mobility: 1155 of 16072
  2 days before | Legs: 7055 of 16072
  the day before, by focus: {"strength":317,"hypertrophy":335,"fatloss":284,"balanced":282,"support_strength":226,"support_athletic":234,"support_prevention":214} | {"1 rest day":1779,"2 rest days":113} | {"the week also holds its own leg day":1892} | sets {"6":889,"8":472,"9":319,"12":212}
  the day before, any loaded leg set, by card: {"Lower: leg sets":2656,"Lower: none":214,"Full Body: none":1770,"Push (light): none":2952,"Push: none":2952,"Full Body: leg sets":198,"Full Body Support: none":316,"Recovery Lift: none":492,"Strength Support: none":492,"Full Body Support: leg sets":12}
  e.g. strength bodyweight beginner rest mon mile 7:00 W6 sat Full Body — Lower: Lower strength [Step-ups (chair) 2 sets — RPE 8 (stop 2 reps short of failure); Single-leg Romanian deadlift (bodyweight) 2 sets — RPE 7 (leave 3 or more in reserve)] | Hip extension + push [Single-leg hip thrust (shoulders on bed) 2 sets — RPE 8 (stop 2 reps short of failure); Pushups (slow 3s eccentric) 2 sets — RPE 7 (leave 3 or more in reserve)] | Explosive finisher [Broad jumps 2×12; Wall sit 2×30 sec]
  e.g. Full Body: Lower strength [Walking lunge (KB) 3×8–10 each @ RPE 7; Dumbbell split-stance deadlift 3×8–10 @ RPE 7] | Upper superset [Dips 3 sets — RPE 7 (leave 3 or more in reserve); Dumbbell row 3×8–10 @ RPE 7] | Arms finisher [Dumbbell curl 3×10–12 @ RPE 7; Bench dips 3×10–12 @ RPE 7]

```

## After the build (v1.12.0)

The same run on the built engine: loaded leg sets the day before a long run of 75 minutes or more, any at all, went from
4,693 of 26,264 to 0. The leg days, the weeks near a long run and what each rung reaches read as above.
