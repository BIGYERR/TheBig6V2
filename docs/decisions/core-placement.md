# Core placement: decisions

The two optional core finishers a week carries (`injectDynamicCore`, `_coreTomorrowHot` and `getDynamicCoreBlock` in
`core/src/engine/core-legs.ts`; `CORE_SPEED_TYPES` in `core/src/engine/prehab.ts`). Earlier history lives in the
handoff (V193 D47, V206 D107 retracted, D141 queued). Tests: the build adds `tests/integration/core-placement.test.ts`.

## D327 P-COREHARDRUN: the first core slot goes on the speed-run day, back-friendly (amends D141, queued since V206)

- **Date:** 2026-11-30. **Ruled by:** coach (the main session in the coach hat). **Mario:** "I concur with coach",
  2026-11-30, then asked what it would break (answered below). **Bump:** not asked; it builds after the cutover, beside
  D270 (a MINOR when built).
- **The finding:** `injectDynamicCore`'s `isHardRun` and `_coreTomorrowHot` read `cardio.assignedType`, which nothing
  writes: the scheduler (`core/src/engine/cardio-progression.ts`) keeps the slot type in a local and sets `legLoad`
  from it. So slot 1 ("spine-protect the hard-run day", its own comment) never fires, `getDynamicCoreBlock`'s
  anti-extension branch for a hard-run day is never reached, and `CORE_SPEED_TYPES` is read by nothing live (standing
  ruling 3: wired, not deleted, because the claim is coach's). The cost of leaving it (P-BENCH m1, Post-v0.240.1):
  runners almost never draw anti-extension or dynamic bracing (0 of 252 half-marathon programs).
- **Coach's argument:** "Hard days hard. The speed day already taxes you, so the trunk work belongs there, and the easy
  day stays easy. On that day the block is back-friendly: bird dogs, dead bugs, superman, which protect the back after
  deadlifts rather than load it."
- **What changes:** the scheduler writes the session's slot type where the readers can see it (the measure used
  `session.__at = assignedType`, stripped from every comparison; the build may name it as it likes, and it is not a
  stored field the athlete's history reads), and both readers test `CORE_SPEED_TYPES` on it **for run sessions only**
  (`c.type==='run'`): `int`, `nrc_speed1`, `nrc_speed2`.
- **What deliberately does not change:** the second core slot's rule (furthest spread, light roles first); the pillars
  and their pools; `legLoad` and every reader of it; bike and swim sessions (the run scope; leaving it out moves one
  more seeded program); the session budget's rules, which trim the longer day as they trim any other.
- **Measure** (`tests/measure/engine-rulings_measure.ts`, candidates `at_run` and `at_any`, report
  `tests/measure/engine-rulings_measure.out.md`; 0.263.0; 874 builds): `at_run` moves 654 programs (lattice 648, seeded
  6), 7,854 days; `at_any` 655 and 7,866.
- **HALF_MANNY moves** (standing ruling 5): `147f083be4e04e34` → `4ce4c788e95e6c2e`. Every changed card, week by week:
  Tuesday's core block (Strength Support, Recovery Run) is removed and Monday (Posterior Chain, Speed Run) gains an
  anti-extension block: W1 `Bird dogs 3×20 alternating`; W2 `Superman 3×12`; W3 `Wall-press dead bug 3×8 each, slow`;
  W5 `Superman 3×12`; W6 `Wall-press dead bug 3×8 each, slow`; W7 `Bird dogs 3×20 alternating | Suitcase carry 3×40 yd
  each`; W9 `Wall-press dead bug 3×8 each, slow | Pallof press 3×12 each`; W10 `Bird dogs 3×20 alternating | Farmer
  carry 3×40 yd`; W11 `Superman 3×12`. Tuesday's blocks removed: W1 `Suitcase carry | Bird dogs`, W2 `Medicine ball
  rotary toss`, W3 `Side plank | Plank shoulder taps`, W5 `Pallof press | Dumbbell renegade rows`, W6 `Band woodchopper
  (door anchor) | Russian twist (heels down)`, W7 `Farmer carry | Suitcase carry`, W9 `Bird dogs | Side plank`, W10
  `Landmine rotations | Standing torso rotations (slow)`, W11 `Plank shoulder taps | Pallof press`. W2 Monday's Pull
  superset B loses `Ball slams 2×10` to the budget. Friday's block does not move. The build's regenerated digest must
  equal `4ce4c788e95e6c2e` if it lands alone; D324 also moves HALF_MANNY, so a joint build prints the digest of both.
- **What it does to a saved program (Mario's question):** trained days are frozen per day and stay as they were seen;
  untrained days take the new layout on the next launch; logs and history are untouched; a saved swap on a core move
  still applies. Golden files that will move: `tests/snapshots/program-output.json` (6 programs) and
  `tests/snapshots/program-output-lattice.json` (648 cells), and the sweeps' censuses that count core blocks; every
  sweep runs before the release commit, and the stored-state golden records are checked for a moved untrained day.
- **Tests to write:** HALF_MANNY's W1 Monday carries `Core — Anti-Extension` with `Bird dogs 3×20 alternating` and W1
  Tuesday no core block; a bike `int` session does not draw slot 1; a week with no speed run keeps today's placement;
  `CORE_SPEED_TYPES` has a live reader (grep count above its declaration).
- **Which app:** core's engine, so the beta after the cutover. Built after the cutover, beside D270.
- **Released:** not yet (queued for a Fable build after the cutover).
