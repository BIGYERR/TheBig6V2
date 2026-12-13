# The walkers' freeze: the measure before any test changes

MIGRATION.md section 6, decision 28 (Post-v1.1.0, `chat/walkers-freeze`, 2026-12-12). Read only: nothing was changed until Mario's go.

## The question

Of the 52 EXPO ON PAGE files, how many are walks that ask the page at every tap and how many only read the old app's files; how many comparisons each walk makes; how large a record of the page's side would be; how long a recording takes; and which walks would not repeat.

## How it was read

A scratch copy of the tree (`node tools/tree-at.mjs --working`) ran the 35 walk files and the two stored-state files (`integration/stored-state.test.ts` and its sweep, OPEN) under a Vitest setup file that wraps `assert.equal`, `strictEqual`, `deepEqual` and `deepStrictEqual` and the test phone's `launch`, `ev`, `dump` and `generate` (`support/stored-state.ts`). For every comparison it took the expected value as JSON: its size, whether that exact value had been seen in the file before, and a running digest of the whole sequence. The expected value of a walk's comparison is the page's; a file's hand typed comparisons are counted with them, so each figure is an upper bound. The instrument was shown to fire on one file before the whole run.

The run was made twice: as the Mac stands, then with `TZ=UTC` and the test process's own clock moved 40 days and 5 hours on. A walk whose sequence digest is the same in both makes a record that repeats in CI's zone and on another day.

The 17 unit files were run in a second copy with the old app removed as `test-ledger_page-gone.mjs` removes it: a test that fails there needs the old app.

## The counts

- **52 EXPO ON PAGE files: 35 walks** (20 integration, 15 sweeps), each of which boots the old page through a test phone, **and 17 unit files** that read the old app's files and boot nothing. No walk file imports the old app itself; their 15 helpers under `tests/support/native-*.ts` do (37 import lines of the Angular models), with the page's taps and the Expo app's in the same functions.
- **One recording of all 37 files takes 124 s** on this Mac (383 tests passed, 0 failed, 1 skipped; 817 file seconds, run in parallel).
- **2,158,053 comparisons**, 127,015 reads of the page's whole store, 3,495,155 calls into the page, 9,790 launches of it.
- **A record of every expected value as written would be 6781.1 MB. Each distinct value held once: 989.3 MB** (95,557 distinct values, 82,773 of them over 64 bytes). **Each distinct value as a 24 byte digest, the small ones in full: 2296 KB.**
- The page also hands the Expo side what it starts from: its clock, the keys it stored (a whole store is up to 318 KB; the backup corpus holds a whole phone in about 8 KB compressed), the draws of a seeded sequence, and which rows a sheet has.
- **35 of the 37 files repeat** in another zone and 40 days on. **The two wizard files do not** (44 of their tests): run alone, the integration file repeats with the clock moved and differs under `TZ=UTC`, so its record is keyed by the zone, and the walk has to pin one as the stored-state walks do.
- Every draw is seeded on both apps (`seedBoth`, the phone's pinned `Math.random`), and every clock a walk reads is the page's pinned one (`P.ev('Date.now()')`).
- Five EXPO ON PAGE files have no break in `test-ledger_breaks.json`: `integration/native-live-bar`, `native-profile`, `native-watch-import`, `native-watch-setup` and `unit/native-testflight`.

## Every walk file

| File | Tests as run | Seconds | Comparisons | Store reads | Calls into the page | Launches | Distinct values | As written MB | Distinct MB | Digests KB | Programs generated | Repeats |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `integration/native-bugs-tab` | 4 | 4.2 | 7286 | 1134 | 1234 | 60 | 163 | 51.9 | 3.2 | 4 | 2 | yes |
| `integration/native-cardio-sheet` | 3 | 3.3 | 29949 | 1058 | 11619 | 23 | 2043 | 110.2 | 9.2 | 50 | 2 | yes |
| `integration/native-change-sheet` | 9 | 4.7 | 1594 | 466 | 4926 | 51 | 194 | 8.0 | 4.1 | 4 | 6 | yes |
| `integration/native-deck-logging` | 6 | 8.3 | 94153 | 2220 | 29964 | 62 | 2777 | 251.4 | 12.5 | 66 | 4 | yes |
| `integration/native-deck-swap` | 4 | 9 | 26471 | 806 | 38036 | 56 | 2104 | 98.5 | 21.7 | 51 | 1 | yes |
| `integration/native-deck` | 4 | 5.6 | 1147 | 24 | 62217 | 32 | 543 | 8.3 | 4.6 | 13 | 2 | yes |
| `integration/native-live-bar` | 17 | 2.1 | 387 | 180 | 836 | 60 | 66 | 10.6 | 0.5 | 1 | 2 | yes |
| `integration/native-pop-ups` | 3 | 3.5 | 2687 | 195 | 2440 | 68 | 508 | 27.3 | 3.6 | 13 | 1 | yes |
| `integration/native-profile` | 5 | 0.5 | 107 | 35 | 63 | 12 | 34 | 2.7 | 1.1 | 1 | 3 | yes |
| `integration/native-program-list` | 13 | 5.5 | 2118 | 505 | 5410 | 94 | 314 | 36.3 | 9.1 | 7 | 9 | yes |
| `integration/native-progress` | 8 | 7.2 | 11492 | 364 | 4489 | 132 | 195 | 30.1 | 7.3 | 4 | 5 | yes |
| `integration/native-random-workout` | 5 | 7.6 | 21495 | 1230 | 45607 | 70 | 1434 | 75.5 | 5.1 | 35 | 2 | yes |
| `integration/native-recording-screen` | 13 | 1.8 | 304 | 143 | 766 | 49 | 64 | 8.1 | 0.9 | 1 | 5 | yes |
| `integration/native-rest-sheet` | 6 | 1.7 | 2119 | 350 | 3783 | 35 | 267 | 39.9 | 5.6 | 6 | 1 | yes |
| `integration/native-session-sheet` | 7 | 8.1 | 33491 | 1232 | 91064 | 52 | 2123 | 115.6 | 19.3 | 51 | 2 | yes |
| `integration/native-store` | 30 | 9.6 | 688 | 112 | 1623 | 218 | 180 | 2.6 | 1.1 | 4 | 3 | yes |
| `integration/native-this-week` | 30 | 11.9 | 1527 | 548 | 43913 | 207 | 792 | 31.4 | 12.2 | 18 | 3 | yes |
| `integration/native-watch-import` | 46 | 6.2 | 1107 | 486 | 1438 | 162 | 118 | 27.0 | 0.6 | 3 | 3 | yes |
| `integration/native-watch-setup` | 8 | 0.8 | 165 | 72 | 152 | 24 | 25 | 4.1 | 0.3 | 0 | 1 | yes |
| `integration/native-wizard` | 12 | 1.9 | 12535 | 1603 | 42472 | 41 | 81 | 0.2 | 0.1 | 1 | 1 | NO |
| `integration/stored-state` | 25 | 7.4 | 158 | 109 | 1405 | 193 | 106 | 0.6 | 0.5 | 2 | 3 | yes |
| `sweeps/native-bugs-tab` | 1 | 9.2 | 15693 | 2190 | 2752 | 184 | 271 | 90.3 | 8.2 | 7 | 10 | yes |
| `sweeps/native-cardio-sheet` | 1 | 24.8 | 282155 | 9193 | 121771 | 164 | 11997 | 780.9 | 69.0 | 298 | 10 | yes |
| `sweeps/native-change-sheet` | 14 | 87 | 25337 | 7611 | 74392 | 775 | 1612 | 111.4 | 34.9 | 38 | 13 | yes |
| `sweeps/native-deck-logging` | 1 | 31.7 | 532307 | 13684 | 188780 | 214 | 15048 | 1032.8 | 69.7 | 363 | 10 | yes |
| `sweeps/native-deck-swap` | 1 | 56.3 | 226491 | 6630 | 332595 | 214 | 15662 | 671.8 | 167.3 | 377 | 10 | yes |
| `sweeps/native-deck` | 1 | 21.9 | 5562 | 150 | 307680 | 114 | 3165 | 45.5 | 29.1 | 74 | 10 | yes |
| `sweeps/native-pop-ups` | 1 | 16.3 | 12694 | 1198 | 5765 | 393 | 2074 | 141.3 | 14.2 | 52 | 10 | yes |
| `sweeps/native-program-list` | 11 | 42 | 16978 | 3400 | 44688 | 420 | 1376 | 256.7 | 58.0 | 32 | 10 | yes |
| `sweeps/native-progress` | 21 | 22.6 | 39250 | 1734 | 25732 | 507 | 569 | 122.9 | 25.3 | 13 | 10 | yes |
| `sweeps/native-random-workout` | 1 | 25.2 | 119205 | 7265 | 251492 | 224 | 4718 | 319.3 | 23.0 | 114 | 10 | yes |
| `sweeps/native-rest-sheet` | 11 | 105.9 | 44249 | 12020 | 109709 | 1393 | 4967 | 1216.7 | 159.7 | 116 | 10 | yes |
| `sweeps/native-session-sheet` | 2 | 54.3 | 330635 | 11562 | 726468 | 278 | 15192 | 875.3 | 142.2 | 367 | 10 | yes |
| `sweeps/native-store` | 6 | 50.8 | 214 | 102 | 7614 | 874 | 66 | 5.1 | 3.7 | 1 | 34 | yes |
| `sweeps/native-this-week` | 5 | 77 | 8141 | 2076 | 308568 | 954 | 4162 | 159.0 | 57.1 | 97 | 34 | yes |
| `sweeps/native-wizard` | 46 | 33.1 | 248120 | 35260 | 586146 | 541 | 506 | 8.5 | 1.7 | 11 | 10 | NO |
| `sweeps/stored-state` | 3 | 48.4 | 42 | 68 | 7546 | 840 | 41 | 3.4 | 3.4 | 1 | 34 | yes |

`integration/native-store` and `integration/native-this-week` import the stored-state test file and run its 25 tests under their own check, so they count 30 tests each; `sweeps/native-store` runs only what it imports.

## The 17 unit files, with the old app gone

| File | Tests as run | Need the old app |
|---|---|---|
| `unit/native-bugs-tab` | 40 | 3 |
| `unit/native-cardio-sheet` | 32 | 2 |
| `unit/native-change-sheet` | 64 | 2 |
| `unit/native-deck-swap` | 18 | 1 |
| `unit/native-deck` | 45 | 2 |
| `unit/native-look` | 21 | 6 |
| `unit/native-pop-ups` | 25 | 2 |
| `unit/native-program-list` | 61 | 5 |
| `unit/native-progress` | did not load | reads the old app while it loads |
| `unit/native-random-workout` | 36 | 3 |
| `unit/native-rest-sheet` | 68 | 3 |
| `unit/native-run-recorder` | did not load | reads the old app while it loads |
| `unit/native-session-sheet` | 93 | 6 |
| `unit/native-shell` | 31 | 1 |
| `unit/native-testflight` | did not load | reads the old app while it loads |
| `unit/native-this-week` | 50 | 3 |
| `unit/native-wizard` | did not load | reads the old app while it loads |

13 files load: 39 of their 584 tests need the old app and 545 stay. 4 files read the old app while they load, so their tests are placed at the split.
