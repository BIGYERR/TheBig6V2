# Race plans: late starts, and a program underway

Post-v1.6.0, 2026-12-21, read only. Source: the engine at 1.6.0; D270: race-plans_derive-tables.mjs; NEW: race-plans_tables.mjs (D357).
Run: `node tests/measure/race-plans_entry.mjs <source> <new>`

```
## Late starts: the opening long run against the longest recent run
Today the table is printed as it stands, with no warning above the floor.
5K       source openings 1 to 5 x bases 1/2/3: first long run over 30% past the longest recent run in 6 of 15; worst week 5, 1 mi athlete, 3.1 mi (+214%)
5K       new    openings 1 to 5 x bases 1/2/3: first long run over 30% past the longest recent run in 6 of 15; worst week 5, 1 mi athlete, 3.0 mi (+200%)
10K      source openings 1 to 5 x bases 2/3/4: first long run over 30% past the longest recent run in 9 of 15; worst week 5, 2 mi athlete, 6.2 mi (+210%)
10K      new    openings 1 to 5 x bases 2/3/4: first long run over 30% past the longest recent run in 12 of 15; worst week 5, 2 mi athlete, 7.0 mi (+250%)
HALF     source openings 1 to 9 x bases 3/4/5/6: first long run over 30% past the longest recent run in 22 of 36; worst week 8, 3 mi athlete, 10.0 mi (+233%)
HALF     new    openings 1 to 9 x bases 3/4/5/6: first long run over 30% past the longest recent run in 22 of 36; worst week 9, 3 mi athlete, 10.0 mi (+233%)
MARATHON source openings 1 to 7 x bases 4/6/8/10: first long run over 30% past the longest recent run in 9 of 28; worst week 6, 4 mi athlete, 10.0 mi (+150%)
MARATHON new    openings 1 to 7 x bases 4/6/8/10: first long run over 30% past the longest recent run in 12 of 28; worst week 7, 4 mi athlete, 11.0 mi (+175%)

## The gate, on the new tables (long runs from the opening week to the week before the race)
5K       opens week 1, longest recent run 1: 1.5, 2, 2.5, 2, 3, 3.5, 3
         table:                           1.5, 2, 2.5, 2, 3, 3.5, 3 | longest 3.5 of 3.5
5K       opens week 3, longest recent run 1: 1.5, 1, 2, 2.5, 3
         table:                           2.5, 2, 3, 3.5, 3 | longest 3 of 3.5
10K      opens week 1, longest recent run 2: 3, 4, 5, 3, 6, 7, 6
         table:                           4, 5, 6, 4, 7, 8, 6 | longest 7 of 8
10K      opens week 4, longest recent run 3: 2, 4, 5, 6
         table:                           4, 7, 8, 6 | longest 6 of 8
HALF     opens week 1, longest recent run 2: 3, 4, 5, 3, 6, 7, 8, 5, 9, 10, 11, 7, 7
         table:                           4, 5, 6, 4, 7, 8, 9, 6, 10, 11, 12, 9, 7 | longest 11 of 12
HALF     opens week 1, longest recent run 5: 4, 5, 6, 4, 7, 8, 9, 6, 10, 11, 12, 9, 7
         table:                           4, 5, 6, 4, 7, 8, 9, 6, 10, 11, 12, 9, 7 | longest 12 of 12
HALF     opens week 5, longest recent run 4: 5, 6, 7, 4.5, 8, 9, 10, 6.5, 7
         table:                           7, 8, 9, 6, 10, 11, 12, 9, 7 | longest 10 of 12
HALF     opens week 9, longest recent run 5: 6, 7, 8, 5, 7
         table:                           10, 11, 12, 9, 7 | longest 8 of 12
HALF     opens week 1, longest recent run 13.1: 4, 5, 8.5, 5.5, 8.5, 8.5, 9, 6, 10, 11, 12, 9, 7
         table:                              4, 5, 6, 4, 7, 8, 9, 6, 10, 11, 12, 9, 7 | longest 12 of 12
MARATHON opens week 1, longest recent run 4: 5, 6, 7, 4.5, 8, 9, 10, 6.5, 11, 12, 13, 8.5, 14, 15, 16.5, 14, 10
         table:                           6, 7, 8, 5.5, 9, 10, 11, 7.5, 12, 13, 15, 10, 16, 18, 20, 14, 10 | longest 16.5 of 20
MARATHON opens week 1, longest recent run 13.1: 6, 7, 8.5, 5.5, 9, 10, 11, 7.5, 12, 13, 15, 10, 16, 18, 20, 14, 10
         table:                              6, 7, 8, 5.5, 9, 10, 11, 7.5, 12, 13, 15, 10, 16, 18, 20, 14, 10 | longest 20 of 20
MARATHON opens week 7, longest recent run 6: 7, 4.5, 8, 9, 10, 6.5, 11, 12, 13, 14, 10
         table:                           11, 7.5, 12, 13, 15, 10, 16, 18, 20, 14, 10 | longest 14 of 20
MARATHON opens week 7, longest recent run 10: 11, 7.5, 12, 13, 15, 10, 16, 18, 20, 14, 10
         table:                            11, 7.5, 12, 13, 15, 10, 16, 18, 20, 14, 10 | longest 20 of 20

## A program underway: source weeks 1 to w-1 run, then the new table from week w
5K: step over the longest run of the four weeks before, staying → switching
  2: 1.4→2 (43%→100%); 3: 2.4→2.5 (67%→75%); 4: 2.9→2 (20%→-16%); 5: 3.1→3 (10%→5%); 6: 4.0→3.5 (27%→11%); 7: 3.1→3 (-22%→-25%)
  switch weeks more than 5 points steeper than staying, and over 10%: 2 of 6; steepest 100% at week 2 (staying 43%)
  longest run lost by switching at week: none
10K: step over the longest run of the four weeks before, staying → switching
  2: 3.1→5 (0%→61%); 3: 4.0→6 (29%→94%); 4: 5.0→4 (25%→0%); 5: 6.2→7 (24%→40%); 6: 7.0→8 (13%→29%); 7: 6.2→6 (-11%→-14%)
  switch weeks more than 5 points steeper than staying, and over 10%: 4 of 6; steepest 94% at week 3 (staying 29%)
  longest run lost by switching at week: 7 (7.0)
HALF: step over the longest run of the four weeks before, staying → switching
  2: 4.0→5 (29%→61%); 3: 5.0→6 (25%→50%); 4: 6.2→4 (24%→-20%); 5: 6.2→7 (0%→13%); 6: 8.0→8 (29%→29%); 7: 9.5→9 (19%→13%); 8: 10.0→6 (5%→-37%); 9: 10.0→10 (0%→0%); 10: 8.0→11 (-20%→10%); 11: 12.5→12 (25%→20%); 12: 5.7→9 (-54%→-28%); 13: 7.0→7 (-44%→-44%)
  switch weeks more than 5 points steeper than staying, and over 10%: 3 of 12; steepest 61% at week 2 (staying 29%)
  longest run lost by switching at week: none
MARATHON: step over the longest run of the four weeks before, staying → switching
  2: 6.2→7 (24%→40%); 3: 7.0→8 (13%→29%); 4: 6.2→5.5 (-11%→-21%); 5: 8.0→9 (14%→29%); 6: 10.0→10 (25%→25%); 7: 9.3→11 (-7%→10%); 8: 12.5→7.5 (25%→-25%); 9: 13.1→12 (5%→-4%); 10: 11.4→13 (-13%→-1%); 11: 14.0→15 (7%→15%); 12: 16.0→10 (14%→-29%); 13: 8.6→16 (-46%→0%); 14: 18.0→18 (13%→13%); 15: 15.0→20 (-17%→11%); 16: 12.0→14 (-33%→-22%); 17: 10.0→10 (-44%→-44%)
  switch weeks more than 5 points steeper than staying, and over 10%: 5 of 16; steepest 40% at week 2 (staying 24%)
  longest run lost by switching at week: 16 (18.0), 17 (18.0)

## The same switch under the gate: opened at week w from the longest long run of the four weeks before it
5K: first long run past both the plan's step and 10%: 0 of 6 switch weeks; longest run under the table's 3.5 when switching at week: 2 (3.0), 3 (3.0), 4 (3.4)
10K: first long run past both the plan's step and 10%: 0 of 6 switch weeks; longest run under the table's 8 when switching at week: 2 (7.1), 3 (6.1), 4 (6.0), 5 (7.0), 6 (7.2), 7 (7.0)
HALF: first long run past both the plan's step and 10%: 0 of 12 switch weeks; longest run under the table's 12 when switching at week: 2 (11.1), 3 (11.0), 4 (11.0), 6 (11.2), 11 (11.0)
MARATHON: first long run past both the plan's step and 10%: 0 of 16 switch weeks; longest run under the table's 20 when switching at week: 2 (16.5), 3 (17.0), 4 (16.5), 5 (16.5), 6 (16.5), 8 (16.5), 11 (18.5), 12 (18.0), 14 (19.0), 15 (19.5), 16 (18.0), 17 (18.0)
```
