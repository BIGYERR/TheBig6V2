# Onboarding choices review: what each choice really prescribes

> Kept as written on 2026-12-06 (the scratchpad it names is gone), with Mario's own program replaced by "the half
> marathon reference" and its date and mile time taken out. The rulings it led to: docs/decisions/onboarding-choices.md.
>
Post-v0.263.0, 2026-12-06. Measure and coach read, one context. Nothing in the repo is edited; nothing is ruled
until Mario says go. Every number below is one a script in this scratchpad printed.

## 1. In one paragraph

Most choices do what they say on volume (Size is the biggest dose, Beginner is lighter, 55+ trims, fewer days
scale down, leg work on a race plan falls as the long run grows). The defects are in what the cards promise and
in the rep ranges. Strength draws accessory variations as its main lifts and is not low reps. Fat Loss is
Balanced with 3×12 mains. The rest day step starts at seven training days. The About you hints promise rest,
volume and deload changes the engine does not make. Beginners get weighted chin-ups. On the Race / Event path the
three lifting options barely differ, every one presses far more than it pulls, calves get two or three sets a week,
and the main lifts run at 3×12 RPE 6.5, which the running research says does little for a runner.

## 2. How it was measured

- `index.html` 0.263.0 in the VM harness. One wizard choice moved at a time from a reference: Strength / Physique,
  Balanced, Intermediate, 18-35, Commercial, rest Sunday and Wednesday, no cardio. The event reference is a 10K
  with Injury Prevention. Each cell is the average of five seeds (11, 222, 3333, 44444, 76308).
- Sets per week count working sets outside core (all core is optional), mobility, primer and taper blocks.
- A half marathon reference program (Injury Prevention, intermediate, 18-35, CrossFit, rest Sunday and Wednesday,
  14 weeks) was built under all three event options, then over 20 seeds.
- Scripts and output in `/private/tmp/claude-501/s/926524272053/scratchpad/`: `onboard.js`, `drill.js`,
  `drill2.js`, `chestmain.js`, `block5.js`, `armor.js`, each with its `.out`. When the rulings land they are kept
  as `tests/measure/onboarding-choices_*.js`.

## 3. What each choice does

### Strength / Physique path (6 weeks for every focus, experience and age, no deload)

| Choice | Sets/wk | Main lift, week 2 | Note |
|---|---|---|---|
| Balanced | 62 | 4×6 RPE 8 | reference |
| Strength | 70 | 4×5 RPE 8.5, down to 4×2 RPE 9 by week 5 | more volume than Balanced; accessories the same 3×10–15 |
| Size | 79 | 4×10 RPE 7.5 | the biggest dose, as promised |
| Fat Loss | 62 | 3×12 RPE 7 | same days and blocks as Balanced; no circuits, no conditioning |

### About you

| Choice | Sets/wk | Main lift | Note |
|---|---|---|---|
| Beginner | 50 | 4×6 RPE 6.5 | 19% fewer sets, easier effort: true |
| Intermediate | 62 | 4×6 RPE 8 | |
| Advanced | 64 | 4×6 RPE 8 | 4% more, same effort, same rest |
| 18-35 | 62 | | |
| 36-54 | 64 | | MORE than 18-35 (Strength 74 against 70) |
| 55+ | 52 | heavy weeks clamped | 15% fewer; Size at 55+ is 81 (full dose, by design) |

### Equipment and days

| Choice | Sets/wk | Note |
|---|---|---|
| Bodyweight | 57 | legs on par with a gym (checked) |
| Home Basic | 59 | uses a bench its card does not list |
| Home Full / Commercial | 62 | |
| CrossFit | 69 | power work 9 sets a week against 3 |
| 7 training days (the default) | 77 | six lifting days and an active recovery day, no full rest |
| 5 / 4 / 3 days | 62 / 50 / 43 | scales sensibly |

### Race / Event lifting options, on the half marathon reference (20 seeds, weeks 1 to 12)

| Option | Sets/wk | Main lifts | What else |
|---|---|---|---|
| Injury Prevention | 42 | 3×12 RPE 6.5 | the only one with the Glute and Calf "armor" blocks |
| Strength Support | 42 | 4×5 RPE 7 | same days and accessories; no Glute or Calf block |
| Athletic Support | 52 | 4×5 RPE 8 | every accessory 3 sets instead of 2, a Saturday power block |

All three: push 17.5 to 20 sets a week against pull 7 to 10 (Tuesday and Friday both press, pull is Monday only);
calf and soleus 2 to 3 sets a week.

### Leg work against the run (the half marathon reference): well built

Leg sets about 22 a week in weeks 1 to 3, 16 in the week 4 deload, about 22 in weeks 5 to 7, 12 to 14 in weeks 9
to 12 as the long run grows from 3 to 12.5 miles. Saturday lifting goes from 8 sets to 4, then to mobility only from
week 6. Thursday's leg day carries no run; Monday's hinge pairs with the intervals. Deloads in weeks 4, 8 and 12.
No lifting in race weeks 13 and 14.

## 4. Findings, worst first

1. **Strength draws its main lifts at random, often a variation.** Over 60 seeds: bench main is the barbell bench
   13/60, squat main is the back squat 7/60 (box, pin, paused, front the rest), hinge main is the Romanian deadlift
   18/60 and the deadlift 12/60. The main is locked for six weeks, run down to 4×2 at RPE 9, then a heavy test set.
   An RDL or box squat at doubles is a back risk and a meaningless test.
2. **Event main lifts run at 3×12 RPE 6.5** (Injury Prevention, the half marathon reference). The research says light
   lifting does little for running economy (section 5).
3. **Strength is not low reps.** Accessories stay 3×10–15 at RPE 8 and total sets are 13% above Balanced; only 15%
   of its sets are five reps or fewer, against Balanced's 19%.
4. **Fat Loss is Balanced with 3×12 mains.** It has no circuits or conditioning, and light mains are the wrong dose
   in a calorie deficit.
5. **The rest day step starts at seven training days.** Tapping Continue gives 77 sets a week with no full rest.
6. **Event programs press about 2.5 times what they pull.** Both the NSW guide and coaching say push and pull balance.
7. **Calf and soleus get 2 to 3 sets a week on a run plan,** the Calf block in 4 weeks of 12.
8. **The About you hints promise what the engine does not do.** Rest text is the same for everyone, so "longer"
   (Beginner), "shorter" (Advanced) and "slightly more" (36-54) rest are untrue. 36-54 gets more sets, not fewer
   (its 3-set cap never bites a 3-set item, and its joint-friendly picks add a delt exercise). 55+ gets no extra
   deloads. Advanced is 4% more sets at the same effort.
9. **The event options barely differ.** Injury Prevention and Strength Support build the same days and accessories
   and differ in the main lift's reps and two armor blocks.
10. **Beginners get lifts most cannot do yet.** Only two names carry an experience floor. Across 30 beginner
    programs: Weighted chinups 92 times, Pendlay row 44, Power clean 16, Paused back squat 12.
11. **Card copy.** Home Gym Basic leaves out the bench it uses. Strength Support says "low intensity" and is the
    heavier of the two. Athletic Support does not say what it does. Dashes between words break the copy rule
    ("Home Gym — Full", "Some training background — can run ~2 miles", "posterior chain — keep you healthy",
    the step's subtitle "your cardio goal — it should not compete").

Checked and fine: Size, Beginner, 55+ volume, Bodyweight legs, CrossFit power, the day count scaling, and leg work
against the run.

## 5. Mario's question: no more than 8 reps for a runner or cyclist?

**The app's doctrine does not back it.** The NRC plans prescribe no lifting. The NSW Physical Training Guide (2020,
pages 6 and 7) says the weight and the reps are not critical: mostly 8 to 12, sometimes 4 to 6, sometimes 15 to 20,
one set to failure, push and pull balanced, lifting about twice a week. It is written for passing selection
(general strength and injury resistance), not for running faster, and the app already departs from it (several
sets by RPE, four or five days).

**The research backs it for the big lifts.** A 2024 meta-analysis (31 studies, 652 runners) found high load
training, 80% of 1RM or more, improved running economy, most at faster speeds, while submaximal and isometric
work showed no clear benefit over control. A companion meta-analysis found high load training improved time trial
and time to exhaustion results (evidence rated very low to moderate). A review of running and cycling found heavy
or explosive training improves running economy and found the clearest additive effect on cycling with heavy
training. 80% of 1RM is about an 8 rep max, so Mario's line sits on the research's threshold.

**Where it goes too far.** The evidence says light lifting does not help running performance, not that it hurts.
Calf, tibialis, hip stability, rotator cuff and core work is normally 8 to 15 slow reps, and NSW names the rotator
cuff and hamstrings as injury muscles. A bodyweight athlete cannot go heavy. Nothing was found for swimming.

## 6. Recommendations (coach)

Program output, both apps through core:

- **A. Strength mains are the competition lifts where the gear allows:** barbell bench press, back squat, deadlift
  (trap bar where it is the tier's deadlift). Close-grip, incline, box, pin, paused and RDL move to the secondary
  slot. Balanced and Size keep today's rotation.
- **B. Strength accessories go to 6 to 10 reps, and Strength's weekly sets come down to Balanced's or below.**
- **C. Fat Loss keeps Balanced's mains and adds what it promises:** accessories in short rest supersets and a short
  conditioning finisher on three lift days. Counter: fat loss is mostly diet, so rewriting the card is cheaper. I
  would still build it.
- **F. Experience floors:** Weighted chinups, L-sit chinups and Power clean become intermediate and up.
- **H. Race / Event path, any run or bike goal, all three options:** squat, hinge, lunge, press and row at 3 to 6
  reps, RPE 7 to 8, 2 to 4 sets, never to failure; deload weeks lighter. Armor and prehab blocks (calf, tibialis,
  hips, core, shoulder) stay at 8 to 15 slow reps. Swim goals, Hybrid and Strength / Physique stay as they are (on
  those the athlete picked Size or Fat Loss on purpose). Counter: it rules from research, not from the repo's
  doctrine, so it needs Mario's word.
- **I. The event options' Friday pressing day becomes a pull or balanced upper day,** so pull sets at least match push.
- **J. A heavy, slow calf or soleus raise on every leg day** of the event options.
- **K. Strength Support folds into Injury Prevention** once H lands (they would differ only in the armor blocks).
  Athletic Support stays and its card says what it does: more sets, harder effort, a power block. Counter:
  existing Strength Support programs keep their name and need a note.

Copy and defaults, both apps:

- **D. The rest day step starts with Wednesday and Sunday marked as rest.** The athlete can still clear them.
- **E. The About you hints say only what the engine does,** and 36-54 never gets more sets than 18-35 at one seed
  (the added delt item goes). The rest and deload promises come out of the copy rather than new constants going
  into the engine.
- **G. Card copy:** Home Gym Basic names the bench (and drops the decline press from that tier), Strength Support's
  card stops saying "low intensity" (or goes, with K), Athletic Support's card says what it does, and every dash
  between words becomes a sentence or a middle dot.

## 7. What moves, and what does not

- **HALF_MANNY moves** under H, I, J and K (it is Injury Prevention) and the half marathon reference. Under standing ruling 5,
  coach prints the new digest and every changed card from a source surgery copy before the build.
- A, B, C and F move the golden files of the Strength / Physique and Hybrid lattice cells they touch; HALF_MANNY is
  untouched by them.
- D, E and G change no program the engine builds for a given config; D changes what a new user builds by default.
- Every sweep runs before the release commit; the bump is Mario's, asked before the first edit (MINOR fits: rulings
  that change what a program prescribes).

## 8. Order of work, once Mario says go

1. Write each ruling (the next D-codes, read from `node tools/claims.mjs` at the time) into its decision file with
   before and after grids: the Strength and Fat Loss grids on the body reference, H to K on the half marathon reference and HALF_MANNY.
2. Mario concurs on the grids.
3. Build in two slices: event lifting (H, I, J, K) first, since it moves his own program; then A, B, C, F; copy and
   defaults (D, E, G) ride with either.

## 9. Decisions for Mario

1. Go or no on H (heavy event lifting for run and bike goals), with HALF_MANNY moving. Hybrid kept out (recommended).
2. Go or no on the rest as a package: A to G, I to K. Name any letter to hold; C is the one most worth a second look.

## Sources

- Llanos-Lagos et al. 2024, high load training and running economy: https://pmc.ncbi.nlm.nih.gov/articles/PMC11052887
- Llanos-Lagos et al. 2024, running performance: https://repository.essex.ac.uk/37960/1/s40279-024-02018-z.pdf
- Rønnestad and Mujika 2014, strength training for running and cycling: https://pubmed.ncbi.nlm.nih.gov/23914932/
- Heavy resistance against plyometric training, 2022 meta-analysis: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9653533/
- NSW Physical Training Guide 2020, pages 6 and 7: `doctrine/physicaltrainingguide2020.txt`
