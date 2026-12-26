# Race goals, calves, feet and hips: decisions

What a race goal's leg day (`run_5k`, `run_10k`, `run_half`, `run_marathon`) prints in its Hip stability and Foot & ankle
blocks. The blocks are `buildHipSection` and `buildFootAnkleSection` (`core/src/engine/prehab.ts`), their pools
[exercise-bench.md](exercise-bench.md), the maintenance day [leg-day-volume.md](leg-day-volume.md) (D273). Measure:
`tests/measure/race-calves_near-long-run.ts`, report beside it.

## D361 P-RACECALVES: a racer's calf work is on every leg day, and shrinks near a long run

- **Date:** 2026-12-26. **Ruled by:** coach, on a runner's strength reel Mario brought (16 movements, his physical
  therapist's routine). **Mario concurred 2026-12-26** ("God to go", race goals only). **Released:** v1.12.0 (MINOR, Mario
  2026-12-26), built with D362.
- **The finding** (1.10.0). Most of the reel is on the bench already; a racer gets it by a draw of 2 in 11, once a week.
  - 378 programs a race, seven focuses: five focuses print no calf raise block in any program (54 of 54 each). The bent
    knee (soleus) raise prints in 14 to 20% of weeks, the Copenhagen in 17 to 24%.
  - HALF_MANNY prints no bent knee raise from week 4 to week 10.
  - Every program has one leg day a week with these blocks. It falls within two days before a long run of 75 minutes or
    more on 0 of 7,056 leg days (5K), 670 of 7,056 (10K), 4,690 of 14,112 (half) and 10,564 of 18,816 (marathon).
- **What changes, race goals only.** "Near" is D273's own test: a long run `_longRunTier` reads as A, one or two days on.
  The taper weeks before race week read as near.
  1. **The first foot drill is the calf work.** Odd weeks `Single-leg bent-knee soleus raise`, even weeks
     `Single-leg calf raise off a step` (new, every tier, 2×12 each, slow).
  2. **The bent knee raise builds by reps, never load:** 2×12, then 2×15, then 2×20 each, one rung each time it prints
     clear of a long run. Near one it is 2×12 and the build waits: a near week is not a rung. 12 and 15 are the pool's own
     doses, 20 the wall tibialis raise's. The ladder is coach's call; no study sets it.
  3. **Near a long run the step raise gives way to `Split-squat heel-raise hold`,** 2×30 sec each. With bands (every tier
     but bodyweight) the arms work while the legs hold: row, press out, lift up, in turn, one movement with the arm on
     its dose. That folds the reel's three split stance holds, all done with the front heel up.
  4. **The step raise sits out where the card already prints a loaded standing or split-stance calf raise.** The slot
     is a normal draw that week. The hypertrophy and prevention calf blocks themselves do not change.
  5. **The second foot drill** turns by week: a tibialis raise, a balance drill, then a draw from the rest of the pool
     with no calf drill in it.
  6. **The first hip drill** turns by week: Copenhagen (bent knee), a hip flexor drill, `Cross chop step (band)` (new,
     banded tiers, 2×10 each: a band pulls from the side while one foot steps across, so the standing hip turns inward
     under control). Near a long run the Copenhagens and the cross chop step are out of the block and a draw takes the
     place; the hip flexor stays. The second hip drill never repeats the first one's family.
  7. **Bodyweight:** Copenhagen in its week, the pool's draw in the other two; the hold without a band.
  8. **An injury plan's drop comes first.** A dropped anchor is a normal draw. The cross chop step sits out wherever the
     Copenhagen does. A worked-around calf drops the step raise, soleus raise and hold.
- **What deliberately does not change:** test goals and every other goal, to the byte; the count of drills (two and one
  mobility, two foot drills) and so the session's length; race week's mobility pair (D8); the long run day (D18); D273's
  main lift and first block; the lifting deloads, on their own clock; every run.
- **What the ladder reaches** (1,176 programs a race, every one-day and two-day rest pattern):

  | Race | reach 2×20 | never pass 2×12 | ever print the step raise* |
  |---|---|---|---|
  | 5K | 1,176 | 0 | 1,176 |
  | 10K | 954 | 0 | 1,176 |
  | Half | 954 | 0 | 1,176 |
  | Marathon | 620 | 556 | 898 |

  *Before item 4, which the measure does not model. The long runs decide it, as Mario ruled ("the lifting shrinks with
  the run lengths", 2026-12-24).
- **Before and after, HALF_MANNY** (its Thursday leg day is two days before the long run from week 4). Before is
  printed by the engine, digest `fa7963b859ae2954`; after is typed from the ruling, `draw` where the seed picks.

  | Week | Before: hip · foot | After: first hip drill · foot |
  |---|---|---|
  | 1 | Seated banded hip flexion, Hip airplane · soleus raise 2×12, ankle CARs | Copenhagen · soleus raise 2×12, tibialis |
  | 2 | Band hip abduction, Hip airplane · soleus raise 2×12, ankle rocks | hip flexor · step raise 2×12, balance |
  | 3 | Monster walks, Band hip abduction · balance, soleus raise 2×12 | cross chop step · soleus raise 2×15, draw |
  | 4 | Side steps, Monster walks · dorsiflexion, towel scrunches | draw · hold with band row, tibialis |
  | 5 | Side steps, Bridge hold · ankle CARs, dorsiflexion | hip flexor · soleus raise 2×12, balance |
  | 8 | Clamshells, Copenhagen · ankle CARs, ankle rocks | hip flexor · hold with band, balance |
  | 9 | Clamshells, Monster walks · dorsiflexion, hold | draw · soleus raise 2×12, draw |
  | 13 | (no hip block) · hold, KB tibialis raise | (no hip block) · soleus raise 2×12, tibialis |

  Its calf work goes from absent in weeks 4 to 8 and 10 to every week until race week. Its ladder stops at 2×15 in week 3.
- **Tests to write:** the HALF_MANNY rows above by hand; a 5K program's soleus raise 2×12, 2×15, 2×20 in weeks 1, 3, 5; a
  near week holds no Copenhagen, cross chop step or step raise; a clear week after a near one takes the next rung, not
  two; bodyweight prints no band; a card with a standing calf raise prints no step raise; a worked-around calf prints
  none of the three; a test goal's program is unchanged. The new HALF_MANNY digest is printed before the snapshots move.
- **As built:** the runs are placed before the lifting is written, so `engineD_synthesis` reads near, the rung and the
  bands off the run schedule and hands them to `buildHipSection` and `buildFootAnkleSection` (`RacePrep`, `prehab.ts`). `_pattern`, the region caps, the session budget's half price and the
  swap sheet each read these names: `row`, `step` and `chop` must not file a drill as training volume.
- **The reel's other movements:** already in: wall tibialis raise, supine bridge, hip flexor pulls, band stepping,
  lateral lunge, bent knee calf raise, single-leg balance, Copenhagen. Out: the plantar roll (self-massage) and the
  Bosu lunge and step over (the small-gear step), both in exercise-bench.md's Parked table. Its schedule (about 50
  minutes, twice a week) is not copied: a racer already lifts and runs.
- **Counter:** one runner's routine is not evidence that it prevents injury, and the calves are trimmed in the weeks
  they work hardest. The strength is built before those weeks. The cross chop step is the first to go if one must.
- **Golden files moved under this ruling and D362:** the program files, the deload, leg accessory, trim order and session
  budget censuses, the engine check's digests and the walk records. The trim order's `overCap` rises 5,567 to 5,820 on
  that test's own older cost rule, which prices a raise in full; in the app's budget the drills cost 0.016 of a set a
  day more, and their count is the same.
- **Released, v1.12.0.** HALF_MANNY `b29c1c138a685c0b` (1.11.0) to `603a918357e7dac5`: thirteen Thursdays, their hip and foot
  blocks and nothing else. Of the ten seeded programs the four races move and the six others do not. A hand-typed walk of
  its thirteen weeks is `tests/integration/race-calves.test.ts`. Four things the build found:
  - A hurt knee's plan swaps the runs for the bike, so no week is near and the step raise prints on every even week.
  - The two names cost half in the session budget, like the rest of the pool. On 3 of 28,248 days that room gave a
    bodyweight, hypertrophy leg day back one item the budget had cut.
  - A trip set to the Minimal kit has bands too, as the drill pools already print them there, so its drills carry them.
  - A race goal no longer draws `Tiptoe walks`: the week's calf drill has its place. Every other runner still does.
