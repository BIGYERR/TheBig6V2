# Explosive work on hinge days, and under each injury plan

`tests/measure/explosive-work_hinge-days.ts`, 2026-12-22, for D358 (`docs/decisions/explosive-work.md`). Lattice programs only.

## Before (1.6.0)

```
A. healthy: days whose Main is a hinge, and those that also hold an explosive move (54 programs a focus)
  strength: 0/540 | none
  hypertrophy: 0/540 | none
  fatloss: 302/480 | Broad jumps 110, Burpees 48, Jump squats 48, Ball slams 45, Kettlebell swing 36, Mountain climbers 15
  balanced: 294/480 | Broad jumps 110, Jump squats 48, Ball slams 45, Burpees 44, Kettlebell swing 36, Mountain climbers 11
  support_strength: 353/480 | Broad jumps 114, Jump squats 69, Kettlebell swing 62, Burpees 48, Ball slams 45, Mountain climbers 15
  support_athletic: 291/480 | Broad jumps 114, Jump squats 48, Ball slams 45, Burpees 37, Kettlebell swing 36, Mountain climbers 11
  support_prevention: 313/480 | Broad jumps 114, Jump squats 55, Burpees 48, Ball slams 45, Kettlebell swing 36, Mountain climbers 15
B. each injury plan, Injury Prevention and Athletic Support (108 programs): programs and items still explosive, days left with no section
  lowback/protect: 108/108 programs, 2927 items, push press 246, empty days 0/7560, one item 786 | Burpees 744, Broad jumps 610, Mountain climbers 569, Jump squats 479, Ball slams 252, High knees 147, Medicine ball rotary toss 90
  lowback/workaround: 108/108 programs, 3563 items, push press 246, empty days 0/7560, one item 0 | Broad jumps 660, Plyo pushups 600, Burpees 590, Jump squats 483, Ball slams 473, Mountain climbers 430, High knees 111
  hip/protect: 108/108 programs, 2905 items, push press 198, empty days 0/7560, one item 192 | Burpees 740, Broad jumps 595, Mountain climbers 566, Jump squats 483, Ball slams 249, High knees 147, Medicine ball rotary toss 90
  hip/workaround: 108/108 programs, 3549 items, push press 198, empty days 0/7560, one item 36 | Broad jumps 653, Plyo pushups 600, Burpees 587, Jump squats 483, Ball slams 470, Mountain climbers 430, High knees 111
  knee/protect: 108/108 programs, 1657 items, push press 198, empty days 0/7560, one item 12 | Mountain climbers 663, Kettlebell swing 567, Ball slams 337, Medicine ball rotary toss 90
  knee/workaround: 108/108 programs, 3107 items, push press 198, empty days 0/7560, one item 12 | Kettlebell swing 1355, Plyo pushups 600, Ball slams 499, Mountain climbers 479, Medicine ball rotary toss 90, Wall ball shots 84
  ankle/protect: 108/108 programs, 1560 items, push press 198, empty days 0/7560, one item 12 | Mountain climbers 618, Kettlebell swing 569, Ball slams 283, Medicine ball rotary toss 90
  ankle/workaround: 108/108 programs, 3107 items, push press 198, empty days 0/7560, one item 12 | Kettlebell swing 1355, Plyo pushups 600, Ball slams 499, Mountain climbers 479, Medicine ball rotary toss 90, Wall ball shots 84
  calf/protect: 108/108 programs, 1560 items, push press 198, empty days 0/7560, one item 12 | Mountain climbers 618, Kettlebell swing 569, Ball slams 283, Medicine ball rotary toss 90
  calf/workaround: 108/108 programs, 3094 items, push press 198, empty days 0/7560, one item 12 | Kettlebell swing 1342, Plyo pushups 600, Ball slams 499, Mountain climbers 479, Medicine ball rotary toss 90, Wall ball shots 84
  shoulder/protect: 108/108 programs, 1231 items, push press 0, empty days 216/7560, one item 72 | Kettlebell swing 392, Broad jumps 250, Burpees 174, Jump squats 135, Mountain climbers 102, Ball slams 74, Medicine ball rotary toss 62
  shoulder/workaround: 108/108 programs, 3090 items, push press 0, empty days 216/7560, one item 248 | Broad jumps 687, Kettlebell swing 649, Jump squats 456, Burpees 415, Ball slams 342, Mountain climbers 296, Medicine ball rotary toss 123
  elbow/protect: 108/108 programs, 1211 items, push press 0, empty days 216/7560, one item 216 | Kettlebell swing 391, Broad jumps 254, Burpees 158, Jump squats 135, Mountain climbers 96, Ball slams 74, Medicine ball rotary toss 61
  elbow/workaround: 108/108 programs, 2853 items, push press 198, empty days 216/7560, one item 30 | Broad jumps 647, Kettlebell swing 597, Jump squats 448, Burpees 370, Ball slams 290, Mountain climbers 268, Medicine ball rotary toss 119
```

## After (D358)

```
A. healthy: days whose Main is a hinge, and those that also hold an explosive move (54 programs a focus)
  strength: 0/540 | none
  hypertrophy: 0/540 | none
  fatloss: 0/480 | none
  balanced: 0/480 | none
  support_strength: 0/480 | none
  support_athletic: 0/480 | none
  support_prevention: 0/480 | none
B. each injury plan, Injury Prevention and Athletic Support (108 programs): programs and items still explosive, days left with no section
  lowback/protect: 0/108 programs, 0 items, push press 0, empty days 0/7560, one item 1179 | none
  lowback/workaround: 0/108 programs, 0 items, push press 0, empty days 0/7560, one item 3 | none
  hip/protect: 0/108 programs, 0 items, push press 198, empty days 0/7560, one item 192 | none
  hip/workaround: 0/108 programs, 0 items, push press 198, empty days 0/7560, one item 12 | none
  knee/protect: 0/108 programs, 0 items, push press 198, empty days 0/7560, one item 12 | none
  knee/workaround: 108/108 programs, 2877 items, push press 198, empty days 0/7560, one item 12 | Kettlebell swing 1245, Plyo pushups 600, Mountain climbers 449, Ball slams 409, Medicine ball rotary toss 90, Wall ball shots 84
  ankle/protect: 0/108 programs, 0 items, push press 198, empty days 0/7560, one item 12 | none
  ankle/workaround: 108/108 programs, 2877 items, push press 198, empty days 0/7560, one item 12 | Kettlebell swing 1245, Plyo pushups 600, Mountain climbers 449, Ball slams 409, Medicine ball rotary toss 90, Wall ball shots 84
  calf/protect: 0/108 programs, 0 items, push press 198, empty days 0/7560, one item 12 | none
  calf/workaround: 108/108 programs, 2864 items, push press 198, empty days 0/7560, one item 12 | Kettlebell swing 1232, Plyo pushups 600, Mountain climbers 449, Ball slams 409, Medicine ball rotary toss 90, Wall ball shots 84
  shoulder/protect: 0/108 programs, 0 items, push press 0, empty days 216/7560, one item 72 | none
  shoulder/workaround: 108/108 programs, 2486 items, push press 0, empty days 216/7560, one item 248 | Kettlebell swing 577, Broad jumps 459, Jump squats 353, Burpees 330, Mountain climbers 270, Ball slams 252, Medicine ball rotary toss 123
  elbow/protect: 0/108 programs, 0 items, push press 0, empty days 216/7560, one item 216 | none
  elbow/workaround: 108/108 programs, 2249 items, push press 198, empty days 216/7560, one item 30 | Kettlebell swing 525, Broad jumps 419, Jump squats 345, Burpees 285, Mountain climbers 242, Ball slams 200, Medicine ball rotary toss 119
```
