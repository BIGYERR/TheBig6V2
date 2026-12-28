# Onboarding choices: decisions

What each choice in the setup wizard gives the athlete: the lifting focus on both paths, experience, age, equipment and
the rest days. The review that found these, with coach's reasoning and the research behind H and J, is
`tests/measure/onboarding-choices_review.md`. Mario walked coach's recommendations one by one on 2026-12-07 and
2026-12-08 and called each.

**Built after the cutover** (Mario, 2026-12-08: "this build is AFTER the cutover is complete"). Everything short of the
build is here: the rulings, the measures, and a prototype of the engine changes, parked at
`tests/parked/onboarding-choices/prototype.patch` against 0.263.0 (dev b12091a). The prototype is not the build: the
build chat applies it, checks it still fits the code as the cutover left it, rewrites what does not, and writes the
tests. The wizard's words (D, E, G, K) were not prototyped; their exact text is below. The bump is asked at build time
(a MINOR: what programs prescribe changes). The prototype turns 61 unit and integration tests red: five are breaks of a
standing rule the build must close (a movement twice on one card, the adjacent-day dedupe), the rest golden values the
rulings move. `tests/parked/onboarding-choices/README.md` lists each one.

**Measures** (all read-only, all on 0.263.0 against the prototype page):
- `tests/measure/onboarding-choices_grids.js`: 19 sample programs, one per choice the rulings touch. Reports
  `onboarding-choices_grids.before.json` and `onboarding-choices_grids.after.json` hold each program's digest, weekly
  sets by pattern, week 2's mains and cards, and the first deload or taper week's cards.
- `tests/measure/onboarding-choices_beginner-floors.js` (F), `onboarding-choices_age-sets.js` (E),
  `onboarding-choices_decline-press.js` (G), `onboarding-choices_rest-days.js` (D). Their printed reports are in
  `tests/measure/onboarding-choices_measures.out.md`.

**HALF_MANNY** (standing ruling 5): 147f083be4e04e34 on 0.263.0, **4765a277fef1e9d4** on the prototype (H, I, J and K
move it). Every changed card is printed before and after in `tests/measure/onboarding-choices_half-manny.md`. D327
P-COREHARDRUN (`docs/decisions/core-placement.md`) also moves HALF_MANNY and also builds after the cutover: whichever
of the two lands second re-prints the digest on top of the first, before its build.

**Mario's OK on the after picture** (2026-12-08): "concur", on the page of the twelve rulings with the four readings
kept as coach read them: I also applies to swim goals; Athletic Support loses Monday's jump most weeks (the twin finder
judges whether it now reads too close to Injury Prevention); Hybrid Fat Loss gets few finishers (about 2.9 minutes a
week); the age cap checks a 36-54 build against its 18-35 twin (the build may find a cheaper way to the same numbers).

**Order of the build** (Mario, 2026-12-08): two slices. First H, I, J and K (the Race / Event path). Then A, B, C, F
and L. D, E and G ride with either.

**Copy rule** for every word below: no dash between words, a label joins its parts with the middle dot, sentence case.

---

## D330 P-COMPMAINS: Strength's mains are the competition lifts (A)

- **Date:** 2026-12-07. **Ruled by:** coach. **Mario:** "go on A, conventional deadlift".
- **The finding:** Strength drew its three main lifts at random from each pattern's pool, so it was often a variation.
  Over 60 seeds the bench main was the barbell bench press 13 times, the squat main the back squat 7 (box, pin, paused
  and front the rest), the hinge main the Romanian deadlift most often (the review, finding 1).
- **What changes:** on Strength (the `strength` focus), the mains are fixed where the tier has them: the barbell bench
  press, the back squat, and the conventional deadlift (Mario picked conventional over sumo). A tier with no barbell
  deadlift takes the trap bar deadlift. The variations move to the secondary slot: Strength's light press day leads
  with a bench variation (close-grip or incline barbell press). A tier with no barbell keeps today's draw.
- **What does not change:** Balanced and Size keep their rotation. The wave, the reps and the effort of the mains.
- **After** (sample `body strength · commercial`, week 2): mains Barbell bench press, Deadlift, Back squat (were
  Dumbbell bench press, Barbell Romanian deadlift, Front squat); Thursday leads with Close-grip bench press (was
  Machine chest press). Home gym · Basic unchanged.
- **Release:** not yet built.

## D331 P-STRSETS: Strength's accessories and weekly sets (B)

- **Date:** 2026-12-07. **Ruled by:** coach. **Mario:** "go on B, sets at Balanced's 62".
- **The finding:** Strength with no cardio is built as dense as Size (two curls, an arms finisher) and carried more
  weekly sets than Balanced; its compound accessories sat at 8 to 12 reps.
- **What changes:** Strength's compound accessories (squat, hinge, lunge, press, row, pull and hip extension patterns,
  outside the armor and prehab blocks) are 6 to 10 reps at RPE 7 to 8. Its biceps block is one curl, not two, and the
  full body day's arms finisher goes. Its weekly sets land at Balanced's.
- **What does not change:** isolation, core, carries and prehab stay at 10 to 15. The mains.
- **After** (the grids' counter, which counts every set the cards print, so it reads higher than the review's 62):
  Strength commercial 82.5 → 73.5 sets a week against Balanced's 73; Strength beginner 65.5 → 58.5 against Balanced
  beginner's 60.5; Strength home basic 72.2 → 67.5.
- **Release:** not yet built.

## D332 P-FATLOSS: Fat Loss lifts like Balanced and adds what its card promises (C)

- **Date:** 2026-12-07. **Ruled by:** coach. **Mario:** "go on C, finisher required".
- **The finding:** Fat Loss ran its own light wave (15 down to 8 reps) and had no required conditioning. Correction
  made in chat: it had an optional Friday light finisher and an optional conditioning block, not nothing.
- **What changes:** Fat Loss lifts its mains on Balanced's wave. Two neighbouring straight-set accessories pair into
  one short-rest superset. Each of the three main lift days (push, pull, legs) ends with a required 8 minute
  conditioning finisher: two of the week's four conditioning moves, 4 rounds of 40 seconds on and 20 off, each day its
  own pair. The finisher is added after the day's caps, so it never pushes lifting off the card, and costs nothing in
  the session budget (it is minutes, not sets). It stays off on a recovery or taper week, and on any day next to or
  carrying a hard or long run (the rule that keeps it off Hybrid's run days). The optional finisher on those days goes.
- **What does not change:** Size, Balanced, Strength. The Thursday and Friday optional finishers.
- **After:** Fat Loss commercial mains week 2 4×6 RPE 8 (were 3×12 RPE 7); 24 minutes of finisher a week, on Monday,
  Tuesday and Wednesday. Hybrid with a half marathon: 2.9 minutes a week on average, since most of its lift days sit
  next to a run. Weekly lifting sets 73.5 → 73.
- **For the build:** the pairing rarely fires on today's cards (most accessories already sit in supersets); the card's
  rest line for a Fat Loss superset says 60 seconds between rounds, which the prototype does not print.
- **Release:** not yet built.

## D333 P-RESTDEFAULT: the rest days step starts on a default by path (D)

- **Date:** 2026-12-07. **Ruled by:** coach, re-ruled on Mario's word. **Mario:** "start with Sunday and Saturday aka
  the weekend as baseline rest days", then "I concur with Coach" on the split.
- **The finding** (`onboarding-choices_rest-days.js`, 0.263.0, 5 seeds, every run race goal): with Saturday and Sunday
  as rest, every long run lands on Friday (Race / Event 220 of 220, Hybrid 135 of 135; the other 20 are race days on
  Sunday); with Wednesday and Sunday it lands on Saturday.
- **What changes:** the rest days step starts with Saturday and Sunday marked for Strength / Physique, and with
  Wednesday and Sunday for Race / Event and for Hybrid with a run or bike goal. The athlete can still change them.
  Both apps.
- **What does not change:** the engine; a program already saved.
- **Release:** not yet built.

## D334 P-AGEHINTS: the About you hints say what the engine does (E)

- **Date:** 2026-12-07. **Ruled by:** coach. **Mario:** "concur yeah bring it up later to bring up the age thing for
  its own measure" (age based deloads and rest: a later measure, not this ruling).
- **The words** (both apps):
  - Beginner: "Fewer sets and simpler lifts. Build the habit first."
  - Intermediate: "The standard program."
  - Advanced: "A few more sets and harder power work."
  - 18-35: "The standard program."
  - 36-54: "Joint friendly picks. Never more than three sets of a lift."
  - 55+: "Fewer sets. Lighter loads with more reps. Joint friendly picks and gentle power work."
- **The finding** (`onboarding-choices_age-sets.js`, 210 program pairs, 1,980 weeks): an athlete aged 36-54 got more
  lifting sets in a week than the same program at 18-35 in 56 weeks (Strength commercial seed 11: 81 against 84; the
  day's budget kept a second delt item at 36-54 that 18-35 lost).
- **What changes in the engine:** a 36-54 build is capped, week by week, at its 18-35 twin's sets: the latest
  accessory items go, from the day furthest over. Mains, power, prehab, armor, core and the finisher are never cut.
  After: 0 of 1,980 weeks. (The prototype builds the twin in `buildProgram`; the build may find a cheaper way to the
  same rule.)
- **Release:** not yet built. Ships with F.

## D335 P-EXPFLOOR: three movements floored at intermediate, in every pool (F)

- **Date:** 2026-12-07. **Ruled by:** coach. **Mario:** "go on F".
- **What changes:** Weighted chinups, L-sit chinups and Power clean (light & explosive) are intermediate and up. The
  experience floor (`EX_MIN_EXP`, `_expOK`) reaches every pool the week's draw uses and the power pool (it reached the
  hinge pool and prehab only), and never empties a pool.
- **What does not change:** Pendlay row and Paused back squat stay open to beginners. Intermediate and advanced
  programs are byte-identical (the 19 samples: only the three beginner programs moved).
- **After** (`onboarding-choices_beginner-floors.js`, 105 beginner programs): 105 of 105 handed out a floored movement
  (Weighted chinups 330 times, L-sit chinups 246, Power clean 26); after, 0. Pendlay row 240 → 570, Paused back squat
  114 → 48.
- **Release:** not yet built.

## D336 P-GEARCARDS: the equipment cards, and no decline press on Home gym · Basic (G)

- **Date:** 2026-12-07. **Ruled by:** coach. **Mario:** "go on G does that include the engine fix?" (yes), then the
  adjustable bench: "use adjustable bench and in any case they only have a flat bench they should be able to swap".
- **The words** (both apps): labels "Home gym · Full", "Home gym · Basic", "Commercial gym", "CrossFit box". Home gym ·
  Basic: "Dumbbells, kettlebells, an adjustable bench, pull-up bar, bands. No barbell." Commercial gym: "Full gym.
  Cables, machines, barbells, everything." Beginner: "Some training background. Can run about 2 miles." The lifting
  step's subtitle on Race / Event: "Lifting supports your cardio goal. It never competes with it."
- **What changes in the engine:** Home gym · Basic's gear lens refuses a decline press, so it leaves the draw and the
  swap list together. Two pools skipped the gear lens and now pass it: the no-barbell chest main and the chest
  accessory pool.
- **What does not change:** the incline lifts. A flat bench athlete swaps: the incline press offers Dumbbell bench press
  (tier 2), the incline curl offers Dumbbell curl (tier 1), verified on home_basic.
- **After** (`onboarding-choices_decline-press.js`, 105 home basic programs): decline press on 560 cards and in the swap
  universe of 105 programs; after, 0 and 0. Incline lifts 927 → 969 cards.
- **Release:** not yet built.

## D337 P-RACEHEAVY: Race / Event with a run or bike goal lifts heavy and short (H)

- **Date:** 2026-12-07. **Ruled by:** coach, from research (sources in `tests/measure/onboarding-choices_review.md`).
  **Mario:** "go on H, keep Hybrid out".
- **The finding:** today Injury Prevention lifts 12 down to 8 reps capped near RPE 7 (V154 D1), Strength Support 6 down
  to 2 reps capped near RPE 7, Athletic Support 6 down to 2 climbing to RPE 9.5. The research favours heavy, short
  lifting for a runner's economy and none of these is it. (Corrected in chat on 2026-12-08: Injury Prevention is the
  lightest of the three, not "normal lifting".)
- **What changes:** on the Race / Event path with a run or bike goal, every lifting focus lifts its mains on a wave of
  its own: 6 down to 3 reps, RPE 7 to 8, never past 8; three sets, Athletic Support four, a beginner two. The compound
  accessories (squat, hinge, lunge, press, row, pull) go to 4 to 6 reps at RPE 7 to 8. A recovery week drops a set and
  adds reps (deloads lighter). This amends V154 D1 (prevention's RPE 7 ceiling) for run and bike goals.
- **What does not change:** armor and prehab blocks (8 to 15, slow); Friday's light day; swim goals, Hybrid and
  Strength / Physique; the taper; the hinge clamp before a hard run (V153 F2).
- **After** (HALF_MANNY week 2): Romanian deadlift, close-grip bench and front squat 3×12 RPE 6.5 → 3×5 RPE 7.5;
  Barbell row and Weighted chinups 2×6–10 RPE 7 → 2×4–6 RPE 7–8. Weekly sets near where they are (HALF_MANNY 41.4 →
  42.1, Injury Prevention half 42.4 → 43.6).
- **Release:** not yet built.

## D338 P-PRESSPULL: the Race / Event week pulls as much as it presses (I)

- **Date:** 2026-12-07. **Ruled by:** coach, re-ruled under D36. **Mario:** "go on I".
- **The finding:** the event week pressed about 2.5 times what it pulled (Tuesday and Friday both press, the pull day
  is Monday alone). Correction made in chat: Friday cannot become a pull day, since D36 keeps the pull and legs roles
  off the long run's eve.
- **What changes:** on the Race / Event path, Friday (the light upper day) presses once and then pulls twice: a row and
  a face pull or rear delt fly, light. Tuesday's accessory press becomes a row. Both rows are drawn apart from the pull
  day's own.
- **What does not change:** D36 (no hinge, no legs on the eve). Monday's pull day.
- **After** (grids' counter, sets a week): HALF_MANNY press 13.9 → 8.2, pull 5.3 → 10.3; Injury Prevention half 12.9 →
  7.8 and 6.3 → 11.4; Athletic Support half 15.9 → 11.1 and 9 → 14.1. (The review's "press 13, pull 14" was read on
  Mario's own program with another counter; what holds is the balance.)
- **Release:** not yet built.

## D339 P-CALF: calf work for run goals (J)

- **Date:** 2026-12-08. **Ruled by:** coach, revised on the fatigue research. **Mario:** "go on the revised J, run
  goals only".
- **What changes:** on the Race / Event path with a run goal, the hinge day (after the speed run) ends with a heavy,
  slow calf raise, 3×8–12 at RPE 8, standing one week and bent knee the next. The leg day carries bent-knee calf
  holds, 5 sets of 4 holds of 3 seconds (the 14 week plantarflexor protocol), replacing prevention's calf raise. No
  heavy calf work within 48 hours before the long run or a quality run: that day gets the holds instead. A recovery
  week: 2 sets of the raise, 3 of the holds. The day's budget keeps both, as it keeps hip prehab.
- **What does not change:** bike, swim, Hybrid and Strength / Physique. The foot and ankle block.
- **After:** calf sets a week HALF_MANNY 0.4 → 3.6, Injury Prevention half 0.6 → 4.2, Strength Support and Athletic
  Support half 0 → 4.2.
- **Seen in the prototype, for coach at build time:** on Athletic Support the hinge day's jump (in Pull superset B)
  gives way to the raise most weeks, and when it does the superset keeps one item under a superset heading. The build
  names the movement 'Bent-knee calf hold' in the library (swap sheet, pattern, injury plans).
- **Release:** not yet built.

## D340 P-ONECARD: Strength Support is not offered with a run or bike goal (K)

- **Date:** 2026-12-08. **Ruled by:** coach. **Mario:** "i concur with you" (run and bike goals only).
- **The finding:** after H, Strength Support with a run or bike goal is Injury Prevention without the armor.
- **What changes:** with a run or bike goal the lifting step shows two cards: Injury Prevention ("Heavy, short strength
  work plus armor for the calves, hips and core. Built around your runs.") and Athletic Support ("More sets, harder
  efforts and a power block. For speed and spring on top of your race."). The Race / Event path card's line becomes
  "lifting stays short so it supports, never competes." A saved Strength Support program with a run or bike goal
  builds as Injury Prevention (untrained days only, the freeze keeps the rest; the stored cfg is not touched).
- **What does not change:** a swim only goal keeps all three cards as today (none fits a swimmer well; swim lifting is
  its own measure later).
- **After:** the Strength Support half sample builds as the Injury Prevention half sample (43.6 sets a week each).
- **Release:** not yet built.

## D341 P-PROMISES: a promise table and the twin finder (L)

- **Date:** 2026-12-08. **Ruled by:** coach. **Mario:** "go on L with the twin finder".
- **What changes:** a hand-typed table of what each onboarding card promises (its reps, effort, sets, blocks, gear) and
  a sweep that checks every config on the lattice against it; built with A, B, C and F. Then the twin finder: every
  combo built, each choice compared with its neighbours under the same other answers; near-identical pairs and broken
  promises are flagged, and each comes back to Mario as its own call. It runs after A to K land, on the new engine.
- **Release:** not yet built.

## Age and recovery: no engine change (follows D334)

- **Date:** 2026-12-08. **Ruled by:** coach. **Mario:** "yes" (no engine change). No D-code: nothing changes.
- **The question** (Mario, 2026-12-07, at E): should age or experience change rest and deloads? Measured early, on the
  parked prototype, so it need not wait for the build.
- **The finding** (`tests/measure/age-recovery_rest-deloads.js`, report `age-recovery_rest-deloads.out.md`): the only
  rest a card prints is "3 min rest" on the main lifts, the same at every age and experience. Strength / Physique
  programs run 6 weeks and never deload (the deload needs 10 weeks or more); race and Hybrid programs deload every 4th
  week at any age.
- **The research:** no trial sets rest or deload frequency by age. In healthy older adults 60 to 120 seconds between
  sets works, with no clear gain from longer rest (Borde 2015, pubmed 25294666); masters and younger athletes recovered
  alike from interval work (Frontiers in Physiology 2021, 10.3389/fphys.2021.665204). Coaching sources space hard
  sessions further apart for masters athletes, without trial data.
- **What does not change:** rest, the deload cadence, the taper. E's hints already say only what the engine does. A
  55+ deload every 3rd week was weighed and left out: unproven, and it moves every race plan's alignment.
- **Release:** none; re-run the measure on the build after the cutover.

---

## Swim lifting (D342 to D345)

Mario, 2026-12-08, at K: "does strength support make sense on a swim only goal?" Saved as its own measure, then measured
early on the parked prototype ("build the new rules in some sort of box"), and ruled: "go". The four entries build with
the Race / Event slice (H to K) after the cutover; their engine side is in the same parked patch, each hunk marked S1 to
S4. Measures: `tests/measure/swim-lifting_cards.js` (6 swim goals × 3 seeds × 3 cards, report
`swim-lifting_cards.out.md`) and `tests/measure/swim-lifting_week.js` (Swim a Mile, Injury Prevention, week 2, card by
card, report `swim-lifting_week.md`). HALF_MANNY does not move (4765a277fef1e9d4 with or without them); of the 19
samples only the swim sample moves.

**The research** (the review's references, `tests/measure/onboarding-choices_review.md`, gain these):
- Dry-land rotator cuff strengthening raises the strength and the internal to external balance behind swimmer's
  shoulder; programs of five or fewer out-of-water exercises did best (systematic review 2022, pubmed 35735465;
  Batalha 2020; an elastic band program, 2023, PMC10679734). Scapular evidence is thinner (youth swimmers review).
- Low volume, high force or high velocity resistance work transfers to swimming best (Crowley 2017, Sports Medicine);
  power and combined pool and dry-land training raise speed through upper limb strength (Jin 2024 meta-analysis, 13
  studies, 267 swimmers; network meta-analysis 2025, PMC12423047).
- No study tests these exact numbers; the studies are small.

**The finding, on the prototype before these four:** a swimmer's shoulder care is 1.6 to 2.4 sets a week, all of it
I's face pull or rear delt fly; no card gives rotator cuff rotation; the week presses 11 sets to 8 to 9 pulled; the
mains stay 3×12 at RPE 6.5 on Injury Prevention, since H was run and bike only. On 0.263.0: 0 to 0.6 sets of shoulder
care, press 15.6 against pull 4.9.

### D342 P-SWIMARMOR: swim armor (S1)

- **Ruled by:** coach. **Mario:** "go", 2026-12-08.
- **What changes:** on the Race / Event path with a swim goal, every card carries "Shoulder — swim armor", a superset
  of a cuff external rotation and a shoulder blade move, 2 rounds, on the pull day and on Friday's light day. The
  external rotation alternates the band (arm at side) and the side-lying dumbbell; bodyweight takes the side-lying
  bodyweight rotation. The shoulder blade move alternates the prone Y raise and the serratus wall slide. Band and
  bodyweight moves print open sets at an effort, as every unloadable accessory does (V137, the no-load doctrine); the
  dumbbell rotation prints 2×12–15 each, slow. The session budget keeps it, as it keeps J's calf work. The taper's
  primer weeks carry none, as they carry no accessory.
- **What does not change:** the runner armor (run goals); the shoulder injury plans' rehab block.
- **After:** shoulder care 1.6 → 6.5 sets a week (Athletic Support 2.4 → 7.3), in 150 of 186 weeks: every week but the
  taper's two.
- **For the build:** the band is assumed on every tier, as the rehab block assumes it.
- **Release:** not yet built.

### D343 P-SWIMHEAVY: H reaches swim goals (S2, amends D337)

- **Ruled by:** coach. **Mario:** "go", 2026-12-08.
- **What changes:** D337's wave (6 down to 3 reps, RPE 7 to 8, never past 8) and its accessory compounds (4 to 6 at RPE
  7 to 8) apply to a swim goal as to run and bike.
- **After:** Swim a Mile week 2 mains 3×12 RPE 6.5 → 3×5 RPE 7.5.
- **Release:** not yet built.

### D344 P-SWIMPULL: the swim week pulls more than it presses (S3)

- **Ruled by:** coach (coaching reasoning: swimming is a pulling sport; no study sets the ratio). **Mario:** "go",
  2026-12-08.
- **What changes:** on the Race / Event path with a swim goal, Friday's light day leads with a light pulldown
  (straight-arm pulldown, else lat pulldown, else a row) in place of I's light press, 3×12 at RPE 6 to 7.
- **After:** press 11 → 8.6 sets a week, pull 8.4 → 10.5 (Injury Prevention).
- **Release:** not yet built.

### D345 P-SWIMCARDS: two cards with a swim goal (S4, amends D340)

- **Ruled by:** coach. **Mario:** "go", 2026-12-08.
- **What changes:** with D342 and D343 in, Strength Support with a swim goal is Injury Prevention without the armor, so
  K covers swim too: every Race / Event goal shows Injury Prevention and Athletic Support, and a saved Strength Support
  program with a swim goal builds as Injury Prevention. Athletic Support keeps its power block (starts and turns).
- **After:** the swim Strength Support sample builds as Injury Prevention (56.4 sets a week each).
- **Release:** not yet built.

---

## D346 P-AGEHONEST: 55+ never out-sets 36-54, and two age hints say what the engine does (amends D334; L's first finding)

- **Date:** 2026-12-08. **Ruled by:** coach. **Mario:** "yes yes" to both parts.
- **How it was found:** the twin finder (D341), run early on the parked prototype with D330 to D345
  (`tests/measure/onboarding-choices_twins.js`, report `onboarding-choices_twins.md`: 990 programs, each compared with
  every neighbour that differs in one answer). No two choices build the same program; no two lifting cards are twins
  (Athletic Support against Injury Prevention: mean dose distance 0.119, no pair close). It flagged age on the Race /
  Event path: 36-54 and 55+ are twins in 69% of pairs.
- **The finding, part 1** (`tests/measure/onboarding-choices_age-sets-55.js`, 210 program pairs, 1,980 weeks): 55+
  gets more lifting sets in a week than 36-54 in 168 weeks on 0.263.0 and 496 on the prototype (E's cap trimmed 36-54
  and widened the gap): 484 on Injury Prevention (242 programs, half of them saved Strength Support programs that K
  builds as Prevention) and 12 on Size. The extra sets are power moves the budget keeps at 55+ (kettlebell swing, ball
  slams, broad jumps, plyo pushups). The 55+ hint says "Fewer sets."
- **The finding, part 2** (`core/src/engine/engine-c.ts`, `vsets` and `ageAdjustWaveEntry`): 36-54's cap of three
  sets reaches accessories only; the mains come from the wave (4×6 on Balanced, Strength and Fat Loss). 55+'s lighter
  load with more reps fires only on a wave entry above 82%, which the Race / Event wave (D337, at most 74%) never
  reaches.
- **What changes, engine:** E's cap chains: a 55+ build is capped week by week at its 36-54 twin's sets, and the
  36-54 twin at its 18-35 twin. When only protected work is over, a power item the younger twin's same day does not
  carry goes, from a power section that keeps at least one item. No cut takes a day's last lifting section: the first
  prototype emptied a marathon Size program's tier B long-run day, and `integration/long-run-day.test.ts` turned red
  until the guard went in. After: 55+ over 36-54 in 0 of 1,980 weeks; 36-54 over 18-35 still 0. HALF_MANNY does not move
  (4765a277fef1e9d4). Cost: a 55+ build runs three times; the build may find a cheaper way to the same rule.
- **What changes, words** (both apps; the rest of D334's words stand):
  - 36-54: "Joint friendly picks. Accessories stop at three sets."
  - 55+: "Fewer sets and joint friendly picks. The heaviest weeks trade load for reps. Gentle power work."
- **What does not change:** the waves and the mains at every age (the research supports heavy lifting for older
  adults; Age and recovery above); 18-35.
- **Seen, no action:** on the Race / Event path the three full gyms build nearly alike (home full against CrossFit, 76%
  twins), since race lifting uses basic gear; Hybrid Fat Loss is the closest pair of cards (97% of lifts in common, 16%
  close), the reading Mario kept at C.
- **Release:** not yet built.

## Raised by Mario, 2026-12-27, for the onboarding session: a cardio goal with no lifting (not ruled, not built)

- **Mario:** "i just realized we dont have an option for people to not lift if they have a cardio goal, right now only
  strength or size goals have an option for no cardio".
- **Checked in the wizard:** so it is. Strength / Physique lets the athlete leave every cardio sport off and says
  "Lift only". Race / Event asks for a lifting focus and offers the support cards alone, and Hybrid lifts by its name.
  Nobody can build a program that only runs, rides or swims.
- **To settle there:** the words and place of a "No lifting" choice on Race / Event; what fills the days with no run
  (rest, or mobility); whether the injury prevention work stays as a choice; and the race plans' miles, since a runner
  who does not lift has a day free for one more run and no leg day to protect (D357 A7).
- **It touches** D337 and D340, which rule the Race / Event lifting cards. Measure first.
