# Easy effort: the ruling's counts on 1.10.0, and what its words would move

`cd tests && node --no-warnings measure/easy-effort_recount.ts [--cards]`, 2026-12-26. Read only. 576 programs: the four
race goals, 3 experience levels, 4 miles, 3 rest patterns, 2 foci, a race date or none; then the half with each injury.
The new words are the ruling's of 2026-12-20, put into a copy of the engine.

- Lifting and everything else of a program: 0 of 576 move. With an injury: 0 of 24.
- Recovery runs: 12,828 of 12,828 print a target pace today. In the new words the watch reads 0 of them: Send to watch
  finds them by "recovery run at Recovery Pace" (`core/src/watch/run-steps.ts`), so each would go as one step with no target.
- Long runs before race day: 5,832 of 5,832 print a target pace; reworded, the watch reads all 5,832, the same steps.
- Race pace long runs (new in 1.8.0): 144, in the half and marathon programs. Their card names no target for
  the easy miles already. Their dose holds the whole run's average, which the screens print as if it were a pace to hold.

```
builds 576 | equal to itself built twice 576 | anything but a run's words moved 0
   5832 long printing a target pace
   5832 long read for the watch in the new words
   5832 long read for the watch today
   5832 long reworded
   5832 long with a target in the dose
   5832 long
    144 longRace read for the watch in the new words
    144 longRace read for the watch today
    144 longRace with a target in the dose
    144 longRace
    432 race read for the watch in the new words
    432 race read for the watch today
    432 race with a target in the dose
    432 race
  12828 recovery printing a target pace
  12828 recovery read for the watch today
  12828 recovery reworded
  12828 recovery whose watch steps change
  12828 recovery with a target in the dose
  12828 recovery
  26700 runs
    480 speed printing a target pace
   7464 speed read for the watch in the new words
   7464 speed read for the watch today
   7464 speed

HALF_MANNY with each goal
run_5k        weeks 8 | recovery 16 | long, easy 7 | long, race pace 0 | of all runs 32 | digest 6a0a63821048dad4 -> 237b2409b11c7978
run_10k       weeks 8 | recovery 16 | long, easy 7 | long, race pace 0 | of all runs 32 | digest ed7632bb312f2076 -> e6851309f7c02c86
run_half      weeks 14 | recovery 28 | long, easy 12 | long, race pace 1 | of all runs 56 | digest fa7963b859ae2954 -> b29c1c138a685c0b
run_marathon  weeks 18 | recovery 36 | long, easy 16 | long, race pace 1 | of all runs 72 | digest 706b1b3c9e21b613 -> e2db16fce9dca8f4

The half with an injury on it: the sweep reads a card's words to tell a hard run from an easy one
knee      workaround  injured         | cardio easy      | runs the injury changes 28 of 56 | same but for the words
knee      workaround  first week back | cardio easy      | runs the injury changes 28 of 56 | same but for the words
knee      protect     injured         | cardio noimpact  | runs the injury changes 56 of 56 | same but for the words
knee      protect     first week back | cardio noimpact  | runs the injury changes 56 of 56 | same but for the words
ankle     workaround  injured         | cardio reduce    | runs the injury changes 56 of 56 | same but for the words
ankle     workaround  first week back | cardio reduce    | runs the injury changes 56 of 56 | same but for the words
ankle     protect     injured         | cardio noimpact  | runs the injury changes 56 of 56 | same but for the words
ankle     protect     first week back | cardio noimpact  | runs the injury changes 56 of 56 | same but for the words
hip       workaround  injured         | cardio easy      | runs the injury changes 28 of 56 | same but for the words
hip       workaround  first week back | cardio easy      | runs the injury changes 28 of 56 | same but for the words
hip       protect     injured         | cardio noimpact_swim | runs the injury changes 56 of 56 | same but for the words
hip       protect     first week back | cardio noimpact_swim | runs the injury changes 56 of 56 | same but for the words
lowback   workaround  injured         | cardio easy      | runs the injury changes 28 of 56 | same but for the words
lowback   workaround  first week back | cardio easy      | runs the injury changes 28 of 56 | same but for the words
lowback   protect     injured         | cardio noimpact_swim | runs the injury changes 56 of 56 | same but for the words
lowback   protect     first week back | cardio noimpact_swim | runs the injury changes 56 of 56 | same but for the words
shoulder  workaround  injured         | cardio swimout   | runs the injury changes  0 of 56 | same but for the words
shoulder  workaround  first week back | cardio swimout   | runs the injury changes  0 of 56 | same but for the words
shoulder  protect     injured         | cardio swimout   | runs the injury changes  0 of 56 | same but for the words
shoulder  protect     first week back | cardio swimout   | runs the injury changes  0 of 56 | same but for the words
elbow     workaround  injured         | cardio none      | runs the injury changes  0 of 56 | same but for the words
elbow     workaround  first week back | cardio none      | runs the injury changes  0 of 56 | same but for the words
elbow     protect     injured         | cardio none      | runs the injury changes  0 of 56 | same but for the words
elbow     protect     first week back | cardio none      | runs the injury changes  0 of 56 | same but for the words
```
