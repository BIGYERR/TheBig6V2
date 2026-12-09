# Onboarding choices: measure reports

Printed by the scripts named, on 0.263.0 (base_v0.263.0.html, dev b12091a) and on the prototype
(proto.html: 0.263.0 with tests/parked/onboarding-choices/prototype.patch applied). Rulings:
docs/decisions/onboarding-choices.md.

## F: node tests/measure/onboarding-choices_beginner-floors.js <base> <proto>
```
base_v0.263.0.html: 105 beginner programs, 105 hand out a floored movement
    330  Weighted chinups  (floored by F)
    246  L-sit chinups  (floored by F)
     26  Power clean (light & explosive)  (floored by F)
    240  Pendlay row  (stays open)
    114  Paused back squat  (stays open)
proto.html: 105 beginner programs, 0 hand out a floored movement
      0  Weighted chinups  (floored by F)
      0  L-sit chinups  (floored by F)
      0  Power clean (light & explosive)  (floored by F)
    570  Pendlay row  (stays open)
     48  Paused back squat  (stays open)
```

## E: node tests/measure/onboarding-choices_age-sets.js <base> <proto>
```
base_v0.263.0.html: 210 program pairs, 1980 weeks; 36-54 has more sets than 18-35 in 56 weeks
  body strength commercial seed 11 week 1: 81 > 84 sets; only at 36-54: mon Dumbbell decline press, mon Pec deck
  body strength commercial seed 11 week 2: 81 > 84 sets; only at 36-54: mon Dumbbell decline press, mon Pec deck
  body strength commercial seed 11 week 3: 81 > 84 sets; only at 36-54: mon Dumbbell decline press, mon Pec deck
  body strength commercial seed 11 week 4: 81 > 84 sets; only at 36-54: mon Dumbbell decline press, mon Pec deck
  body strength commercial seed 11 week 5: 79 > 82 sets; only at 36-54: mon Dumbbell decline press, mon Pec deck
  body strength commercial seed 11 week 6: 72 > 75 sets; only at 36-54: mon Pec deck, mon Cable pushdown
proto.html: 210 program pairs, 1980 weeks; 36-54 has more sets than 18-35 in 0 weeks
```

## G: node tests/measure/onboarding-choices_decline-press.js <base> <proto>
```
base_v0.263.0.html: 105 home basic programs; decline press on 560 cards, in the swap universe of 105 programs; incline lifts on 927 cards
proto.html: 105 home basic programs; decline press on 0 cards, in the swap universe of 0 programs; incline lifts on 969 cards
```

## D: node tests/measure/onboarding-choices_rest-days.js <base>
```
Race / Event, rest wed + sun: 240 long runs; by day {"sat":220,"sun":20}
Race / Event, rest sat + sun: 240 long runs; by day {"fri":220,"sun":20}
Hybrid, rest wed + sun: 135 long runs; by day {"sat":135}
Hybrid, rest sat + sun: 135 long runs; by day {"fri":135}
```

## The 19 samples: node tests/measure/onboarding-choices_grids.js, base against prototype
```
MOVED HALF_MANNY                                         sets/wk 41.4>42.1  [arms 0.3>0, calf 0.4>3.6, delts 1.1>0.9, hinge 4.4>4.3, knee 8.1>8, other 5.3>4.7, power 2.7>2.1, press 13.9>8.2, pull 5.3>10.3]
MOVED event run half · prevention                        sets/wk 42.4>43.6  [arms 1.1>0, calf 0.6>4.2, hinge 4.8>4.7, knee 7.3>7.4, other 5.7>5.4, power 2.8>1.6, press 12.9>7.8, pull 6.3>11.4]
MOVED event run half · strength support                  sets/wk 43.1>43.6  [arms 1.1>0, hinge 5.4>4.7, knee 7>7.4, power 2.6>1.6, press 14.4>7.8, pull 6.1>11.4, calf 0>4.2]
MOVED event run half · athletic                          sets/wk 52.9>51.7  [arms 1.7>0, hinge 6.1>5.2, knee 9.2>9.1, other 6.1>5.7, power 3.4>0.9, press 15.9>11.1, pull 9>14.1, calf 0>4.2]
MOVED event run 5K · prevention · beginner · home basic  sets/wk 40.8>41.3  [calf 1.5>6, delts 2.8>1.8, hinge 5.5>4.8, knee 5.4>4.5, power 2.1>2, press 13>7.3, pull 5>9.5]
MOVED event bike · prevention                            sets/wk 44.5>42.5  [arms 1.3>0, delts 1.2>1.1, knee 7.6>7.7, other 5.3>5.1, power 2.6>2.1, press 14.7>9.6, pull 7.6>12.8]
MOVED event swim · strength support                      sets/wk 47.2>45.5  [arms 1.1>0, other 5.4>5.1, power 2.9>2.3, press 15.8>11, pull 7.1>12.2]
same  hybrid run half · balanced                         sets/wk 62.9
MOVED hybrid run half · fat loss                         sets/wk 59.1>60.5  [hinge 6.2>6.6, knee 10.4>10.8, press 17.5>18]
MOVED body strength · commercial                         sets/wk 82.5>73.5  [arms 15>6, press 15.8>18.8, pull 18>15]
MOVED body strength · home basic                         sets/wk 72.2>67.5  [arms 3>0, delts 3.3>0.8, press 23.5>24.3]
MOVED body strength · beginner                           sets/wk 65.5>58.5  [arms 12>5, press 12.8>14.8, pull 13>11]
same  body size · commercial                             sets/wk 90
MOVED body fat loss · commercial                         sets/wk 73.5>73  [arms 7>6.5, hinge 7.8>8.3, knee 10.5>11, power 3.5>3, pull 16.5>16]
same  body balanced · commercial                         sets/wk 73
same  body balanced · 36-54                              sets/wk 73
same  body balanced · 55+                                sets/wk 60.5
MOVED body balanced · beginner                           sets/wk 60.5>58.5  [arms 6.3>4.3]
MOVED body balanced · home basic                         sets/wk 74.3>74.7  [delts 5.3>4.8, press 21.8>22.7]
```
