# Taper primer: decisions

The taper and race week strip a lifting day to one primer lift (`Primer — <lift>`, `buildSections` in
`core/src/engine/engine-c.ts`, the `inTaper(w)` branch), dosed by `scheme()` at RPE 5–6 with the note
`primer — light and crisp, well short of failure`. Earlier rulings on it live in the handoff (race week, V189 D37 and
D38). Tests: none of its own yet; the build adds `tests/integration/taper-primer.test.ts`.

## D324 P-PRIMERCUE: a hinge primer on a pull day says "one lighter set first"

- **Date:** 2026-11-30. **Ruled by:** Mario ("lets add the lighter set first dialogue in ther"), over coach's
  recommendation to leave it. **Bump:** not asked; it builds after the cutover, beside D270 (a MINOR when built: it
  changes what a program prints).
- **The finding** (seen 2026-11-08 by the swipe deck's read-ahead measure, handoff section 12; measured again on
  0.263.0, `tests/measure/engine-rulings_coldhinge.js` and `tests/measure/engine-rulings_primercue.ts`, reports beside
  them): in a taper week a pull day opens with its hinge as the only lift and no warm-up cue, while the main lifts
  carry `ramp up with 2–3 warmup sets` (V135). The Push (light) finishers' light hinges (10 items, off the lattice) were
  seen too and are not changed.
- **Coach's position, put to Mario:** leave both; a primer at RPE 5–6 is itself the specific warm-up the sources
  describe (one or two light sets of the main lift), and reviews find no performance difference between a general and a
  specific warm-up. **Mario's call, the counter-argument:** a tired runner pulling a barbell from the floor first thing is
  where backs get tweaked, and the cue costs nothing.
- **What changes:** on a pull day in the taper branch, when the primer's movement is a hinge
  (`/deadlift|romanian|good morning/i` on `ex.backMain`), its rest note gains `, one lighter set first`:
  `3×12 — RPE 5–6 (primer — light and crisp, well short of failure), 2–3 min rest, one lighter set first`.
- **What deliberately does not change:** primers that are not hinges (rows, chin-ups, glute bridges, squats, presses);
  the dose, the RPE and the primer note; the main lifts' warm-up clause; the Push (light) finishers; the session order.
- **Blast radius (874 builds: the 864 lattice and the ten seeded programs):** 508 programs move (lattice 504, seeded 4:
  HALF_MANNY, `5k race, commercial, strength, beginner`, `10k race, home basic, hypertrophy, advanced`, `marathon,
  crossfit, athletic support, 36-45`), 1,016 primer items: Sumo deadlift 326, Kettlebell single-leg deadlift 216,
  Barbell Romanian deadlift 216, Dumbbell Romanian deadlift 146, Trap bar deadlift 112.
- **HALF_MANNY moves** (standing ruling 5): digest `147f083be4e04e34` → `ddde2b0d68f5b9b1`. Every changed card:
  - W13 Monday: `Trap bar deadlift 3×12 — RPE 5–6 (primer — light and crisp, well short of failure), 2–3 min rest` →
    `… 2–3 min rest, one lighter set first`.
  - W14 Monday: `Trap bar deadlift 2×12 — RPE 5–6 (primer — light and crisp, well short of failure), 2–3 min rest` →
    `… 2–3 min rest, one lighter set first`.
  The build's regenerated HALF_MANNY digest must equal `ddde2b0d68f5b9b1` if it lands alone; with D322 and D323 (which
  leave HALF_MANNY alone) it is the same.
- **Golden files that will move:** `tests/snapshots/program-output.json` (4 programs), `tests/snapshots/program-output-lattice.json`
  (504 cells); the sweeps run whole before the release commit.
- **Tests to write:** HALF_MANNY's W13 and W14 Monday primers end `, one lighter set first`; a taper pull day whose
  primer is a row prints no such clause; a non-taper week's hinge keeps `ramp up with 2–3 warmup sets` and no new clause.
- **Which app:** core's engine, so the beta after the cutover. The clause reaches the deck and the session sheet through
  the item's detail, with no screen change.
- **Released:** not yet (queued for a Fable build after the cutover).
