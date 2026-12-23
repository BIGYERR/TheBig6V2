# Explosive work: decisions

Where slams, swings, jumps, burpees and mountain climbers may land. The one list is `_EXPLOSIVE` and the hinge day's
rule is `explosiveHingeDayPass` (both `core/src/engine/power-accessory.ts`); an injury plan's is `noExplosive`
(`core/src/engine/injury.ts`). The power block itself is in [power-block.md](power-block.md), the injury plans in
[injury-overlays.md](injury-overlays.md). Tests: `tests/integration/explosive-work.test.ts`,
`tests/sweeps/explosive-work.test.ts`.

## D358 P-FRESHBACK: no explosive work on a day led by a hinge, nor on a hurt back

- **Date:** 2026-12-22. **Ruled by:** coach, on a report from the field; Mario concurred the same day and picked
  MINOR. **Released:** v1.7.0.
- **The report:** an Injury Prevention athlete's Monday read deadlift, barbell row with chinups, then dumbbell row with
  ball slams. That is loaded spinal flexion at speed on erectors that have just held a deadlift and two rows.
- **The finding** (`tests/measure/explosive-work_hinge-days.ts`, report beside it; 54 programs a focus):
  - Days led by a hinge that also held an explosive move: Injury Prevention 313 of 480, Strength Support 353 of 480,
    Athletic Support 291 of 480, Balanced 294 of 480, Fat Loss 302 of 480; Strength and Hypertrophy 0 of 540 each.
  - The slot is Pull superset B's second item, drawn from the conditioning pool. The power gate never judged it: burpees,
    mountain climbers and high knees carry no power price, and the draw did not ask what the day had led with.
  - All 14 injury plans printed explosive work in 108 of 108 programs. Protecting a lower back held 2,927 explosive
    items and 246 push presses, under a sheet that says nothing loads the spine.
- **What changes:**
  1. **The hinge day.** A day whose Main is a deadlift, a Romanian deadlift or a good morning holds nothing explosive.
     It is taken out of the built program, not moved to the front: power before a heavy hinge is a session of its own
     (the power day), and a slam is still flexion under speed on the day the back works hardest. Nothing replaces it. A
     row left alone is straight sets, labelled Pull.
  2. **The injury plans.** Every protect plan, and working around a lower back or a hip, prints no explosive work on any
     day, and the swap sheet offers none. A hinge slot, or a pull day's lead without a barbell,
     that would have drawn a swing draws the pool's first plain hinge.
     A medicine ball rotary toss becomes `Standing torso rotations (slow)`, so the core block keeps its count.
  3. **The lower back**, on both tiers, loses push presses too.
  4. **Injury Prevention's half dose** reads a pair that a plan has left with one lift as the pair it was: 2 sets, where
     the lone lift would have gone back up to 3. That also takes 3 sets to 2 on 35 days outside items 1 and 2 (23
     working around a lower back, 12 around an ankle), where a plan had already left one lift alone.
- **What does not change:** Strength and Hypertrophy; the power block on a day with no heavy hinge (`Power — explosive
  first`); working around a knee, ankle, calf, shoulder or elbow on days not led by a hinge; push presses outside the
  lower back plans; days already trained; the sheet's words, which already said this ("swings are out", "Nothing loads
  the spine").
- **An athlete mid program** gets both on the next launch, on the days not yet trained (`refreshStoredProgram`).
- **Why the pass and not the draw.** Taken out at the draw, the session budget gave the room to a second row on 102
  healthy days: more pulling on the day the rule makes lighter. The pass runs after the budget, before the adjacent-day
  dedupe (which must judge the day as it ships, D160, D167) and once more last, as the net.
- **Blast radius** (1,008 programs, 98,784 days: the 864 lattice and 144 more healthy ones): 723 programs and 7,246 days
  move. Healthy 1,179 days of 24,696, every one a hinge day losing its explosive move with nothing added. No movement on
  any day goes up in sets. No day loses its last movement.
- **The day after:** a swing on the next day (a leg day not led by a hinge) used to be renamed because the hinge day held
  one too. It repeats nothing now, so it keeps its name.
- **Caught by the deload sweep before release:** the first build left 36 days with the taper note alone and 216 with no
  lead lift. On minimal and basic home gear a protect plan's pull day could be led by a swing, and the filter took it.
  The pool now holds a plain hinge in its place. A count of sections had read those days as fine, since the note is one;
  the sweep reads each pull day's lead and its movements. The same hole stood on 1.6.0 for working around a hip.
- **Thinner days, said plainly:** protecting a lower back, days with one movement go from 786 to 1,179 of 7,560. Those
  were a safe lift paired with a slam or a swing; the safe lift stays.
- **HALF_MANNY moves:** `147f083be4e04e34` → `e8275e5b7d7804f4`, seven Mondays, each losing Pull superset B's second item:
  W1 and W2 ball slams, W3 broad jumps, W5 and W6 kettlebell swings, W7 burpees, W11 jump squats.
- **Before and after**, HALF_MANNY's program on seed 1003, W2 Monday:
  - Before: `Deadlift 3×12` / `Barbell row 2×6–10 | Chinups 2 sets` / `Dumbbell row 2×8–12 each | Ball slams 2×10`
  - After: `Deadlift 3×12` / `Barbell row 2×6–10 | Chinups 2 sets` / `Dumbbell row 2×8–12 each`
- **Seen and not ruled:** the HURT? sheet has a line of text on when to see a professional and never asks. A question
  there (a pop, numbness, weakness, bladder trouble) is a new screen, mocked up next, not part of this release.
