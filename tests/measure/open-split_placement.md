# The OPEN split: where each test of the 21 OPEN files belongs

The measure before the split (MIGRATION.md section 6, decisions 24 and 28; Post-v1.1.0, `chat/open-split`, 2026-12-12).
Read only: nothing was changed until Mario's "Go". The placement of every test is in `open-split_placement.json`.

## The question

For each of the 21 files the test ledger left OPEN: how many tests are the engine's, how many are the stored state's,
how many are the old page's own, and how many could not be placed.

## How it was read

1. **By what ran.** A scratch copy of the tree booted a copy of the built page in which every top-level function of
   the page's own files and of core's state files notes its name the first time it runs (`open-split_instrument.mjs`:
   613 functions, with `buildProgram` as the engine's marker). `tests/support/app.ts` in the copy wrote, for each test,
   which of them ran inside it, with the document and store calls (`open-split_patch-app2.mjs`). Every file ran once
   whole and each test of the eleven mixed files ran once alone (`open-split_isolate.mjs`, 274 tests), so data a
   helper builds once and keeps is seen by the test that asks for it. The instrument was shown to fire before its
   silence was read: the stored state's golden walks ran dozens of page handlers each, and 97 of the 113 unit tests
   ran no page function at all.
2. **By what a test can reach.** A static reading (`open-split_static.mjs`) of each test's own text and of every
   helper and constant it names, through `tests/support`. It over-reads (every branch counts, and a helper that stubs
   a page name is read as reaching it), so it only places a test in which nothing ran.
3. **By hand.** 55 of the 408 tests of `tests/` were placed by reading the test or the data it stands on, where the
   two readings disagreed or the data was built before the test began (`open-split_place.mjs` holds each).

A test is the engine's when it ran no page function and no state function; the stored state's when it ran core's
state functions, reached through the page's thin callers or imported; the page's own when it ran the page's logic,
handlers or drawing, or reads its script.

## The counts (411 tests as the files declare them)

| File | Tests | Engine | State | Page | Not placed |
|---|---|---|---|---|---|
| unit/stored-state | 113 | 0 | 97 | 16 | 0 |
| integration/week-freeze | 9 | 2 | 7 | 0 | 0 |
| integration/test-length | 26 | 2 | 6 | 18 | 0 |
| integration/swaps | 39 | 6 | 2 | 30 | 1 |
| integration/run-session-class | 18 | 12 | 1 | 5 | 0 |
| integration/injury-overlays | 35 | 29 | 0 | 6 | 0 |
| integration/program-shape | 13 | 12 | 0 | 1 | 0 |
| integration/compound-tier | 10 | 5 | 0 | 4 | 1 |
| integration/supersets | 24 | 5 | 0 | 19 | 0 |
| integration/race-date | 14 | 3 | 0 | 11 | 0 |
| integration/mile-anchor | 22 | 2 | 0 | 19 | 1 |
| integration/injury-plan-lens | 12 | 0 | 0 | 12 | 0 |
| integration/stored-state | 25 | 0 | 0 | 25 | 0 |
| sweeps/injury-overlays | 10 | 4 | 0 | 6 | 0 |
| sweeps/run-session-class | 4 | 3 | 0 | 1 | 0 |
| sweeps/swaps | 18 | 0 | 0 | 18 | 0 |
| sweeps/test-length | 4 | 0 | 0 | 4 | 0 |
| sweeps/race-date | 2 | 0 | 0 | 2 | 0 |
| sweeps/stored-state | 3 | 0 | 0 | 3 | 0 |
| unit/tree-at | 7 | 0 | 0 | 0 | 7 |
| app: module-blocks | 3 | 0 | 0 | 0 | 3 |
| **Total** | **411** | **85** | **113** | **200** | **13** |

## What the split then decided for the three not placed

- `integration/swaps` "the four natively cued items sit on their days once each": its data is a booted program, so it
  stayed, on core's launch.
- `integration/compound-tier` "regional fatigue, the adjacent-day dedupe, the swap candidates and the add candidates
  decide the same with or without the clause": one test over both the engine and the page's lists on the engine
  without the clause. It moved whole with the page.
- `integration/mile-anchor` "no engine read sets a beginner's mile aside": a scan of the page's whole script anchored
  on the wizard's own line. It moved whole with the page.

The ten tests of two tools (`unit/tree-at`, the app's `module-blocks`) are neither: they stay OPEN for the delete step.

## To run it again

In a copy (`node tools/tree-at.mjs --working <scratch>/tree`, then one run of the tests there so the page is built):
`open-split_decls.mjs` (the name map), `open-split_instrument.mjs` (the page that notes its functions),
`open-split_patch-app2.mjs` (the recorder), the files run with `IA_APP=<that page> IA_PROBE_OUT=<lines>`,
`open-split_isolate.mjs`, then `open-split_static.mjs`, `open-split_hits.mjs`, `open-split_classify.mjs` and
`open-split_place.mjs`. The split itself was made with `open-split_split.mjs` (the named tests of a file moved whole
into its `-page` file), `open-split_prune.mjs`, `open-split_movers.mjs`, `open-split_drop.mjs`, and checked with
`open-split_counts.mjs` (the ledger's own static counts) and `open-split_names.mjs` (the same test names as run).
