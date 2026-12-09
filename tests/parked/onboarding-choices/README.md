# Onboarding choices: the parked prototype

`prototype.patch` is the engine side of D330 to D346 (`docs/decisions/onboarding-choices.md`) as measured on
2026-12-08, written against 0.263.0 (dev b12091a). It touches `core/src/engine/` only: the wizard's words (D, E, G, K)
were not prototyped. Mario: the build comes after the cutover.

It is a measure instrument, not the build:
- Apply it with `git apply --3way`; after the cutover the engine may have moved, so read each hunk against the code
  as it stands and rewrite what no longer fits.
- Every hunk carries a comment naming its letter (A to K, S1 to S4 for the swim rulings D342 to D345, and D346 on the age cap) for the build
  to find.
- Rebuilt on it, the page builds HALF_MANNY as 4765a277fef1e9d4 (`tests/measure/onboarding-choices_half-manny.md`) and
  the 19 samples as `tests/measure/onboarding-choices_grids.after.json`.
- The unit and integration tests run against it are listed below, by what the build must do with each.

## The tests the prototype turns red

Run on 2026-12-08, on the patch with and without S1 to S4 (the same files and counts both times): `cd tests &&
IA_APP=<the page built on the patch> npx vitest run unit integration`, 61 failed,
3,035 passed, 2 skipped (3,098), in 25 files. The counts below are vitest's 65 FAIL lines: the 61 tests and
4 errors at file level (`deload`, `native-store`, `native-this-week`, `stored-state`).

**Breaks the build closes** (the prototype breaks a standing rule; 5 tests, 2 files; not diagnosed):
- `integration/duplicate-movements.test.ts`, 4: a name twice on one card (Assisted pullups, 4 builds of 144); the
  lowback/protect pull day repeats its main (12 days; e.g. crossfit, Balanced, Neutral-grip chinups in Main and Pull
  superset A); a Delt finisher section deleted instead of re-drawn; a draw-site twin class on the wide lattice.
  Balanced is touched only by F and E here, so the suspects are F's floor filter in `_slot` (it may filter after the
  day's exclusions, or hand back the unfiltered pool and lose them) and E's trim (it may empty a section).
- `integration/adjacent-day-dedupe.test.ts`, 1: three renames land on a day whose calendar-previous card does not print
  the renamed name (D167). Same suspects.

**Golden values the rulings move** (regenerated or re-pointed under the ruling, each named in the build's blast radius):
- HALF_MANNY's digest and every program digest: `program-output`, `stored-state` (unit and integration), `engine-modules`,
  `engine-check` (6), `compound-tier` (2), `core-trunk`, `native-deck`, `native-deck-swap`, `native-session-sheet`,
  `native-store` (3), `native-this-week` (4), `swipe-deck` (3), `this-week-hero` (2).
- `leg-day-volume` (7): K retires the Strength Support template it reads; J replaces prevention's calf block.
- `runner-armor-circuit` (5) and `session-budget` (5): J's calf sections; source-surgery anchors the patch moved (the
  `_prehabHalf` line); the census meets the new class `Light pull` (I).
- `injury-plan-lens` (5): Mario's knee overlay week 5 holds 30 capped items, not 31, and its sheets changed. Its RPE 7
  checks pass: no capped card prints above RPE 7.
- `injury-overlays` (1): Fat Loss pairs the elbow plan's Chest volume pushups into a superset (C). The build checks the
  RPE 7 cap holds on the paired section.
- `equipment-tiers` (3): the 107-name universe; the front squat sample needs a program whose squat main is not pinned by
  A; the one-hand press sample under I.
- `supersets` (1): the D253 reporter's card moved (I's Tuesday row).
- `swaps` (1): G retires its fixture (a home_basic decline press); the test moves to another home_basic swap.
- `deload` (1): a source-surgery anchor on the line C changed (`capRegionalFatigue`).

The sweeps were not run on the prototype: the build runs every sweep before its release commit (CLAUDE.md, Snapshot
update).
