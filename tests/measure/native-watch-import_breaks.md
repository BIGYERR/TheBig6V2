# The Expo app's watch import: a break per rule, and the test files each turns red

Written by `node tests/measure/native-watch-import_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).

- The fast files, run on each break: `unit/watch-import.test.ts`, `unit/native-watch-import.test.ts`, `integration/native-watch-import.test.ts`, `unit/native-shell.test.ts`, `unit/native-run-recorder.test.ts`, `unit/native-testflight.test.ts`. Unbroken, they hold 230 tests and all pass.
- The import has no sweep: a run card is written through the hand log's own writer and a rest day as the rest sheet writes it, which the session sheet's, the cardio sheet's and the rest sheet's lists hold.

| # | File | The rule broken | Files red | Tests red | Which |
|---|---|---|---|---|---|
| 1 | `import.ts` | the date's month is counted from zero | **2** | 43 | integration/native-watch-import 38, unit/watch-import 5 |
| 2 | `import.ts` | the date's day is the weekday | **2** | 38 | integration/native-watch-import 33, unit/watch-import 5 |
| 3 | `import.ts` | a date is written without its zeros | **2** | 37 | integration/native-watch-import 36, unit/watch-import 1 |
| 4 | `import.ts` | a workout's date is UTC's | **1** | 2 | unit/watch-import 2 |
| 5 | `import.ts` | a date before the start has a day | **1** | 2 | unit/watch-import 2 |
| 6 | `import.ts` | the start's own day has none | **2** | 8 | integration/native-watch-import 3, unit/watch-import 5 |
| 7 | `import.ts` | a program with no start still finds a day | **1** | 1 | unit/watch-import 1 |
| 8 | `import.ts` | a week's Monday is found as if Sunday began it | **1** | 1 | unit/watch-import 1 |
| 9 | `import.ts` | a week's Monday is the day itself | **2** | 6 | integration/native-watch-import 2, unit/watch-import 4 |
| 10 | `import.ts` | the last week has no day | **2** | 5 | integration/native-watch-import 1, unit/watch-import 4 |
| 11 | `import.ts` | weeks are counted from zero | **2** | 41 | integration/native-watch-import 34, unit/watch-import 7 |
| 12 | `import.ts` | days are counted by milliseconds over a day | **1** | 3 | unit/watch-import 3 |
| 13 | `import.ts` | a week is six days | **2** | 8 | integration/native-watch-import 1, unit/watch-import 7 |
| 14 | `import.ts` | Saturday and Sunday change places | **2** | 9 | integration/native-watch-import 3, unit/watch-import 6 |
| 15 | `import.ts` | the week begins on Sunday | **2** | 39 | integration/native-watch-import 32, unit/watch-import 7 |
| 16 | `import.ts` | a date that is not one reads as a day | **1** | 1 | unit/watch-import 1 |
| 17 | `import.ts` | a Short Interval told by its name is filled | **1** | 1 | unit/watch-import 1 |
| 18 | `import.ts` | a Long Interval told by its name is filled | **1** | 1 | unit/watch-import 1 |
| 19 | `import.ts` | Continuous High Intensity told by its name is filled | **2** | 2 | unit/native-watch-import 1, unit/watch-import 1 |
| 20 | `import.ts` | a Benchmark Run told by its name is filled | **1** | 1 | unit/watch-import 1 |
| 21 | `import.ts` | a block's name is found anywhere in the session's | **1** | 1 | unit/watch-import 1 |
| 22 | `import.ts` | a run with no dose is not filled | **3** | 4 | integration/native-watch-import 2, unit/native-watch-import 1, unit/watch-import 1 |
| 23 | `import.ts` | a dose by reps is filled | **2** | 2 | unit/native-watch-import 1, unit/watch-import 1 |
| 24 | `import.ts` | a dose by distance is not filled | **2** | 3 | integration/native-watch-import 2, unit/watch-import 1 |
| 25 | `import.ts` | a dose by time is not filled | **3** | 34 | integration/native-watch-import 24, unit/native-watch-import 8, unit/watch-import 2 |
| 26 | `import.ts` | a Long Interval by its family is filled | **1** | 1 | unit/watch-import 1 |
| 27 | `import.ts` | a Benchmark Run by its family is filled | **1** | 1 | unit/watch-import 1 |
| 28 | `import.ts` | an interval by its family is filled | **1** | 1 | unit/watch-import 1 |
| 29 | `import.ts` | an easy run is not filled | **2** | 2 | integration/native-watch-import 1, unit/watch-import 1 |
| 30 | `import.ts` | a long run is not filled | **2** | 2 | integration/native-watch-import 1, unit/watch-import 1 |
| 31 | `import.ts` | the seconds of two runs are not added | **3** | 6 | integration/native-watch-import 3, unit/native-watch-import 2, unit/watch-import 1 |
| 32 | `import.ts` | the metres of two runs are not added | **3** | 6 | integration/native-watch-import 3, unit/native-watch-import 2, unit/watch-import 1 |
| 33 | `import.ts` | the watch's fields ignore the dose | **3** | 24 | integration/native-watch-import 16, unit/native-watch-import 4, unit/watch-import 4 |
| 34 | `import.ts` | the watch's fields are a time dose's on every run | **3** | 4 | integration/native-watch-import 2, unit/native-watch-import 1, unit/watch-import 1 |
| 35 | `import.ts` | a rest day's minutes are whole | **1** | 1 | unit/watch-import 1 |
| 36 | `import.ts` | a rest day's minutes are the seconds | **3** | 5 | integration/native-watch-import 3, unit/native-watch-import 1, unit/watch-import 1 |
| 37 | `import.ts` | a rest day's miles are to one place | **3** | 5 | integration/native-watch-import 3, unit/native-watch-import 1, unit/watch-import 1 |
| 38 | `import.ts` | a rest day's miles are kilometres | **3** | 5 | integration/native-watch-import 3, unit/native-watch-import 1, unit/watch-import 1 |
| 39 | `import.ts` | a rest day's record with no time is written | **2** | 2 | unit/native-watch-import 1, unit/watch-import 1 |
| 40 | `import.ts` | a rest day's record with no distance is written | **1** | 1 | unit/watch-import 1 |
| 41 | `import.ts` | another app whose name holds the watch's is read | **1** | 1 | unit/watch-import 1 |
| 42 | `import.ts` | every app's workouts are read | **2** | 3 | integration/native-watch-import 2, unit/watch-import 1 |
| 43 | `import.ts` | the app's name is matched by its case | **1** | 1 | unit/watch-import 1 |
| 44 | `import.ts` | the app's name is matched with its spaces | **1** | 1 | unit/watch-import 1 |
| 45 | `import.ts` | a run from before the day connected is read | **2** | 2 | unit/watch-import 1, integration/native-watch-import 1 |
| 46 | `import.ts` | a run on the day connected is not read | **2** | 38 | integration/native-watch-import 36, unit/watch-import 2 |
| 47 | `import.ts` | the watch read by default is another | **3** | 39 | integration/native-watch-import 37, unit/native-watch-import 1, unit/watch-import 1 |
| 48 | `watch-store.ts` | the key is another | **1** | 1 | unit/native-watch-import 1 |
| 49 | `watch-store.ts` | twenty imports are kept | **1** | 1 | unit/native-watch-import 1 |
| 50 | `watch-store.ts` | three hundred ids are kept | **1** | 1 | unit/native-watch-import 1 |
| 51 | `watch-store.ts` | a day connected that is not a date is kept | **1** | 1 | unit/native-watch-import 1 |
| 52 | `watch-store.ts` | a stored day connected is not read | **2** | 41 | integration/native-watch-import 39, unit/native-watch-import 2 |
| 53 | `watch-store.ts` | an empty watch app is kept | **1** | 1 | unit/native-watch-import 1 |
| 54 | `watch-store.ts` | a stored watch app is not read | **1** | 1 | unit/native-watch-import 1 |
| 55 | `watch-store.ts` | an empty last read is kept | **1** | 1 | unit/native-watch-import 1 |
| 56 | `watch-store.ts` | a stored last read is not read | **2** | 3 | integration/native-watch-import 2, unit/native-watch-import 1 |
| 57 | `watch-store.ts` | an id that is not a text is kept | **1** | 1 | unit/native-watch-import 1 |
| 58 | `watch-store.ts` | stored ids are not read | **2** | 7 | integration/native-watch-import 5, unit/native-watch-import 2 |
| 59 | `watch-store.ts` | an import that is not one is kept | **1** | 1 | unit/native-watch-import 1 |
| 60 | `watch-store.ts` | an import's told mark is kept as stored | **1** | 1 | unit/native-watch-import 1 |
| 61 | `watch-store.ts` | stored imports are not read | **2** | 23 | integration/native-watch-import 17, unit/native-watch-import 6 |
| 62 | `watch-store.ts` | an import that went nowhere known is kept | **1** | 1 | unit/native-watch-import 1 |
| 63 | `watch-store.ts` | an import of a rest day is not one | **2** | 3 | integration/native-watch-import 2, unit/native-watch-import 1 |
| 64 | `watch-store.ts` | an import that was not placed is not one | **1** | 5 | integration/native-watch-import 5 |
| 65 | `watch-store.ts` | a key that is not this app's reads as connected | **1** | 1 | unit/native-watch-import 1 |
| 66 | `watch-store.ts` | the oldest ids are kept | **1** | 1 | unit/native-watch-import 1 |
| 67 | `watch-store.ts` | every id is kept | **1** | 1 | unit/native-watch-import 1 |
| 68 | `watch-store.ts` | the oldest imports are kept | **1** | 1 | unit/native-watch-import 1 |
| 69 | `watch-store.ts` | every import is kept | **1** | 1 | unit/native-watch-import 1 |
| 70 | `watch-store.ts` | the last read is not stored | **2** | 3 | integration/native-watch-import 2, unit/native-watch-import 1 |
| 71 | `watch-store.ts` | the watch app is not stored | **1** | 1 | unit/native-watch-import 1 |
| 72 | `watch-store.ts` | a later answer moves the day connected | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 73 | `watch-store.ts` | the day connected is not stored | **2** | 40 | integration/native-watch-import 39, unit/native-watch-import 1 |
| 74 | `watch-store.ts` | an import of another kind counts as the day's | **2** | 3 | unit/native-watch-import 2, integration/native-watch-import 1 |
| 75 | `watch-store.ts` | an import of another program counts as the day's | **1** | 1 | unit/native-watch-import 1 |
| 76 | `watch-store.ts` | an import of another week counts as the day's | **1** | 1 | unit/native-watch-import 1 |
| 77 | `watch-store.ts` | an import of another day counts as the day's | **1** | 2 | unit/native-watch-import 2 |
| 78 | `watch-store.ts` | the oldest import of a day is the one read | **1** | 1 | unit/native-watch-import 1 |
| 79 | `watch-store.ts` | the miles are not compared | **2** | 7 | integration/native-watch-import 3, unit/native-watch-import 4 |
| 80 | `watch-store.ts` | the pace is not compared | **2** | 4 | integration/native-watch-import 3, unit/native-watch-import 1 |
| 81 | `watch-store.ts` | the minutes are not compared | **2** | 3 | integration/native-watch-import 2, unit/native-watch-import 1 |
| 82 | `watch-store.ts` | the reps are not compared | **1** | 2 | unit/native-watch-import 2 |
| 83 | `watch-store.ts` | the rep time is not compared | **1** | 1 | unit/native-watch-import 1 |
| 84 | `watch-store.ts` | one equal field makes an entry an import's | **2** | 10 | integration/native-watch-import 6, unit/native-watch-import 4 |
| 85 | `watch-store.ts` | an entry with nothing to compare is an import's | **1** | 1 | unit/native-watch-import 1 |
| 86 | `watch-store.ts` | no entry is an import's | **1** | 2 | unit/native-watch-import 2 |
| 87 | `watch-store.ts` | a field stored as nothing is not empty | **2** | 10 | integration/native-watch-import 9, unit/native-watch-import 1 |
| 88 | `watch-store.ts` | a rest record's minutes are not compared | **1** | 2 | unit/native-watch-import 2 |
| 89 | `watch-store.ts` | a rest record's miles are not compared | **1** | 1 | unit/native-watch-import 1 |
| 90 | `watch-store.ts` | a rest record is compared as stored, not as numbers | **1** | 1 | unit/native-watch-import 1 |
| 91 | `watch-store.ts` | no rest record is an import's | **1** | 1 | unit/native-watch-import 1 |
| 92 | `watch-store.ts` | From your watch shows after an edit | **2** | 5 | integration/native-watch-import 4, unit/native-watch-import 1 |
| 93 | `watch-store.ts` | From your watch shows on any entry equal to nothing | **1** | 3 | integration/native-watch-import 3 |
| 94 | `watch-store.ts` | From your watch reads a rest day's import | **2** | 8 | integration/native-watch-import 7, unit/native-watch-import 1 |
| 95 | `watch-store.ts` | the card's line reads another day's entry | **1** | 5 | integration/native-watch-import 5 |
| 96 | `watch-store.ts` | a told import waits to be told again | **2** | 4 | integration/native-watch-import 1, unit/native-watch-import 3 |
| 97 | `watch-store.ts` | a run not placed waits to be told | **1** | 1 | unit/native-watch-import 1 |
| 98 | `watch-store.ts` | telling marks nothing | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 99 | `watch-store.ts` | telling answers none | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 100 | `watch-rules.ts` | a date on no day is logged already | **1** | 1 | unit/native-watch-import 1 |
| 101 | `watch-rules.ts` | a rest day is read as a training day | **2** | 5 | integration/native-watch-import 4, unit/native-watch-import 1 |
| 102 | `watch-rules.ts` | a rest record of zero is a record | **1** | 2 | unit/native-watch-import 2 |
| 103 | `watch-rules.ts` | a rest record with a time alone is none | **1** | 2 | unit/native-watch-import 2 |
| 104 | `watch-rules.ts` | a rest record with a distance alone is none | **1** | 1 | unit/native-watch-import 1 |
| 105 | `watch-rules.ts` | a rest day reads its walk as its run | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 106 | `watch-rules.ts` | a rest day holding a run is written over | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 107 | `watch-rules.ts` | a rest day holding the watch's own run is not added to | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 108 | `watch-rules.ts` | a rest day adds to a card's import | **1** | 1 | unit/native-watch-import 1 |
| 109 | `watch-rules.ts` | a rest day adds to a record edited since | **1** | 1 | unit/native-watch-import 1 |
| 110 | `watch-rules.ts` | a rest day's second run replaces the first | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 111 | `watch-rules.ts` | a rest day's run with nothing to log is logged already | **1** | 1 | unit/native-watch-import 1 |
| 112 | `watch-rules.ts` | a rest day's record is the run's own, not the sum | **1** | 1 | unit/native-watch-import 1 |
| 113 | `watch-rules.ts` | a day with no cardio takes the run | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 114 | `watch-rules.ts` | a ride takes the run | **1** | 1 | unit/native-watch-import 1 |
| 115 | `watch-rules.ts` | the sport is read by its case | **1** | 1 | unit/native-watch-import 1 |
| 116 | `watch-rules.ts` | a run swapped to another sport takes the run | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 117 | `watch-rules.ts` | a day swapped back to the run has no card | **1** | 1 | unit/native-watch-import 1 |
| 118 | `watch-rules.ts` | a day never swapped has no card | **2** | 39 | integration/native-watch-import 29, unit/native-watch-import 10 |
| 119 | `watch-rules.ts` | a skipped run is written | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 120 | `watch-rules.ts` | a skipped run is named as logged | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 121 | `watch-rules.ts` | a run not skipped is named as skipped | **2** | 40 | integration/native-watch-import 29, unit/native-watch-import 11 |
| 122 | `watch-rules.ts` | a block session is written | **2** | 4 | integration/native-watch-import 1, unit/native-watch-import 3 |
| 123 | `watch-rules.ts` | a block session is named as logged | **2** | 4 | integration/native-watch-import 1, unit/native-watch-import 3 |
| 124 | `watch-rules.ts` | the session's name is not read | **1** | 1 | unit/native-watch-import 1 |
| 125 | `watch-rules.ts` | the dose is the grid's, not the hand log's | **1** | 1 | unit/native-watch-import 1 |
| 126 | `watch-rules.ts` | the splits are read before the skip | **1** | 1 | unit/native-watch-import 1 |
| 127 | `watch-rules.ts` | the skip is read before the swap | **1** | 1 | unit/native-watch-import 1 |
| 128 | `watch-rules.ts` | a typed run is written over | **2** | 11 | integration/native-watch-import 7, unit/native-watch-import 4 |
| 129 | `watch-rules.ts` | a logged ride counts as a logged run | **2** | 11 | integration/native-watch-import 7, unit/native-watch-import 4 |
| 130 | `watch-rules.ts` | the watch's own import is not added to | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 131 | `watch-rules.ts` | a card adds to a rest day's import | **1** | 1 | unit/native-watch-import 1 |
| 132 | `watch-rules.ts` | a card adds to an import edited since | **2** | 3 | integration/native-watch-import 2, unit/native-watch-import 1 |
| 133 | `watch-rules.ts` | a card's second run replaces the first | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 134 | `watch-rules.ts` | a run added to the watch's own is not marked so | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 135 | `watch-rules.ts` | a phone recording is never written over | **2** | 4 | integration/native-watch-import 3, unit/native-watch-import 1 |
| 136 | `watch-rules.ts` | an entry with no file id is taken for a recording | **1** | 1 | unit/native-watch-import 1 |
| 137 | `watch-rules.ts` | a recording edited since is written over | **2** | 3 | integration/native-watch-import 2, unit/native-watch-import 1 |
| 138 | `watch-rules.ts` | a typed run is written over, after the watch's and the phone's | **2** | 10 | integration/native-watch-import 6, unit/native-watch-import 4 |
| 139 | `watch-rules.ts` | a typed run is named as skipped | **2** | 10 | unit/native-watch-import 4, integration/native-watch-import 6 |
| 140 | `watch-rules.ts` | a card's fields are the run's own, not the sum | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 141 | `watch-rules.ts` | a card's fields ignore the dose | **2** | 20 | integration/native-watch-import 16, unit/native-watch-import 4 |
| 142 | `watch-rules.ts` | a card's record keeps the run's own seconds | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 143 | `watch-rules.ts` | a card's record keeps the run's own metres | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 144 | `watch-rules.ts` | a run with nothing to log is logged already | **1** | 1 | unit/native-watch-import 1 |
| 145 | `watch-writes.ts` | a date before the block opens has a day | **1** | 1 | integration/native-watch-import 1 |
| 146 | `watch-writes.ts` | every date is before the start | **1** | 34 | integration/native-watch-import 34 |
| 147 | `watch-writes.ts` | no program still finds a day | **1** | 1 | integration/native-watch-import 1 |
| 148 | `watch-writes.ts` | the program's length is not read | **1** | 1 | integration/native-watch-import 1 |
| 149 | `watch-writes.ts` | a day skipped whole is not skipped | **1** | 1 | integration/native-watch-import 1 |
| 150 | `watch-writes.ts` | a done day counts as skipped | **1** | 1 | integration/native-watch-import 1 |
| 151 | `watch-writes.ts` | a run skipped alone is not skipped | **1** | 1 | integration/native-watch-import 1 |
| 152 | `watch-writes.ts` | a lift skipped alone skips the run | **1** | 1 | integration/native-watch-import 1 |
| 153 | `watch-writes.ts` | a pass before the connect handles runs | **1** | 1 | integration/native-watch-import 1 |
| 154 | `watch-writes.ts` | another app's run is handled | **1** | 2 | integration/native-watch-import 2 |
| 155 | `watch-writes.ts` | a run handled before is handled again | **1** | 2 | integration/native-watch-import 2 |
| 156 | `watch-writes.ts` | a run of no seconds is handled | **1** | 1 | integration/native-watch-import 1 |
| 157 | `watch-writes.ts` | a run of no distance is handled | **1** | 1 | integration/native-watch-import 1 |
| 158 | `watch-writes.ts` | one workout handed over twice is two | **1** | 1 | integration/native-watch-import 1 |
| 159 | `watch-writes.ts` | the newest run is handled first | **1** | 2 | integration/native-watch-import 2 |
| 160 | `watch-writes.ts` | an indoor run asks for a phone's file | **1** | 1 | integration/native-watch-import 1 |
| 161 | `watch-writes.ts` | no phone file is asked for | **1** | 2 | integration/native-watch-import 2 |
| 162 | `watch-writes.ts` | the phone's files are asked for with no program | **1** | 1 | integration/native-watch-import 1 |
| 163 | `watch-writes.ts` | the watch writes an effort | **1** | 5 | integration/native-watch-import 5 |
| 164 | `watch-writes.ts` | the watch drops the day's note | **1** | 1 | integration/native-watch-import 1 |
| 165 | `watch-writes.ts` | the watch's fields go to the wrong nodes | **1** | 19 | integration/native-watch-import 19 |
| 166 | `watch-writes.ts` | the watch's write is a draft, not a log | **1** | 16 | integration/native-watch-import 16 |
| 167 | `watch-writes.ts` | the watch writes with no dose | **1** | 15 | integration/native-watch-import 15 |
| 168 | `watch-writes.ts` | what was written is recorded with its empty fields | **1** | 3 | integration/native-watch-import 3 |
| 169 | `watch-writes.ts` | what was written is not recorded | **1** | 9 | integration/native-watch-import 9 |
| 170 | `watch-writes.ts` | a rest day's other records are dropped | **1** | 1 | integration/native-watch-import 1 |
| 171 | `watch-writes.ts` | a rest day's effort is dropped | **1** | 1 | integration/native-watch-import 1 |
| 172 | `watch-writes.ts` | a rest day's run is written as a walk | **1** | 3 | integration/native-watch-import 3 |
| 173 | `watch-writes.ts` | a rest day's entry is not stamped | **1** | 1 | integration/native-watch-import 1 |
| 174 | `watch-writes.ts` | a rest day's entry carries no week | **1** | 1 | integration/native-watch-import 1 |
| 175 | `watch-writes.ts` | a rest day's write is not stored | **1** | 3 | integration/native-watch-import 3 |
| 176 | `watch-writes.ts` | a pass before the connect writes | **1** | 1 | integration/native-watch-import 1 |
| 177 | `watch-writes.ts` | a pass with nothing fresh keeps no last read | **1** | 1 | integration/native-watch-import 1 |
| 178 | `watch-writes.ts` | an indoor run is named as having no run | **1** | 2 | integration/native-watch-import 2 |
| 179 | `watch-writes.ts` | an indoor run is placed | **1** | 3 | integration/native-watch-import 3 |
| 180 | `watch-writes.ts` | an outdoor run is named as indoor | **1** | 20 | integration/native-watch-import 20 |
| 181 | `watch-writes.ts` | the last run of a date is the date's run | **1** | 1 | integration/native-watch-import 1 |
| 182 | `watch-writes.ts` | a date outside the program is named as logged | **1** | 3 | integration/native-watch-import 3 |
| 183 | `watch-writes.ts` | the day read is another week's | **1** | 1 | integration/native-watch-import 1 |
| 184 | `watch-writes.ts` | the entry read is another day's | **1** | 10 | integration/native-watch-import 10 |
| 185 | `watch-writes.ts` | a rest day reads a card's import as its own | **1** | 1 | integration/native-watch-import 1 |
| 186 | `watch-writes.ts` | a card reads a rest day's import as its own | **1** | 1 | integration/native-watch-import 1 |
| 187 | `watch-writes.ts` | the phone's file is found under another id | **1** | 3 | integration/native-watch-import 3 |
| 188 | `watch-writes.ts` | a skipped run is not read as skipped | **1** | 1 | integration/native-watch-import 1 |
| 189 | `watch-writes.ts` | the phone's recording is never handed to the rule | **1** | 3 | integration/native-watch-import 3 |
| 190 | `watch-writes.ts` | the phone's recording is read with no dose | **1** | 3 | integration/native-watch-import 3 |
| 191 | `watch-writes.ts` | the phone's recording is read with its numbers changed over | **1** | 3 | integration/native-watch-import 3 |
| 192 | `watch-writes.ts` | a run not placed carries no reason | **1** | 10 | integration/native-watch-import 10 |
| 193 | `watch-writes.ts` | a run not placed is written all the same | **1** | 8 | integration/native-watch-import 8 |
| 194 | `watch-writes.ts` | a run added to an earlier one keeps the earlier one's line | **1** | 2 | integration/native-watch-import 2 |
| 195 | `watch-writes.ts` | a run added to an earlier one drops the earlier one's ids | **1** | 2 | integration/native-watch-import 2 |
| 196 | `watch-writes.ts` | a run over a phone's Save takes the earlier ids | **1** | 1 | integration/native-watch-import 1 |
| 197 | `watch-writes.ts` | a card's run is written as a rest day's | **1** | 24 | integration/native-watch-import 24 |
| 198 | `watch-writes.ts` | a placed run's record keeps the run's own seconds | **1** | 1 | integration/native-watch-import 1 |
| 199 | `watch-writes.ts` | a placed run's record keeps the run's own metres | **1** | 1 | integration/native-watch-import 1 |
| 200 | `watch-writes.ts` | a placed run is recorded as not placed | **1** | 20 | integration/native-watch-import 20 |
| 201 | `watch-writes.ts` | a placed run's record holds nothing written | **1** | 11 | integration/native-watch-import 11 |
| 202 | `watch-writes.ts` | a placed run is marked told at once | **1** | 3 | integration/native-watch-import 3 |
| 203 | `watch-writes.ts` | a run not placed is recorded as untold | **1** | 5 | integration/native-watch-import 5 |
| 204 | `watch-writes.ts` | a record carries no program | **1** | 8 | integration/native-watch-import 8 |
| 205 | `watch-writes.ts` | a record carries no week | **1** | 8 | integration/native-watch-import 8 |
| 206 | `watch-writes.ts` | a record carries no day | **1** | 8 | integration/native-watch-import 8 |
| 207 | `watch-writes.ts` | a record carries no time read | **1** | 1 | integration/native-watch-import 1 |
| 208 | `watch-writes.ts` | the imports of a pass are kept oldest first | **1** | 1 | integration/native-watch-import 1 |
| 209 | `watch-writes.ts` | the last read is not kept after a pass | **1** | 2 | integration/native-watch-import 2 |
| 210 | `watch-writes.ts` | the ids handled before are forgotten | **1** | 2 | integration/native-watch-import 2 |
| 211 | `watch-writes.ts` | the ids of a pass are not kept | **1** | 5 | integration/native-watch-import 5 |
| 212 | `watch-writes.ts` | the imports kept before go first | **1** | 2 | integration/native-watch-import 2 |
| 213 | `watch-writes.ts` | the imports kept before are dropped | **1** | 3 | integration/native-watch-import 3 |
| 214 | `watch-writes.ts` | a pass counts every run as placed | **1** | 5 | integration/native-watch-import 5 |
| 215 | `watch-read.ts` | the toast's words are others | **2** | 4 | integration/native-watch-import 1, unit/native-watch-import 3 |
| 216 | `watch-read.ts` | a read asks twenty days back | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 217 | `watch-read.ts` | a read asks forty days back | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 218 | `watch-read.ts` | a read asks from before the day connected | **2** | 3 | integration/native-watch-import 2, unit/native-watch-import 1 |
| 219 | `watch-read.ts` | a read asks from the day connected every time | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 220 | `watch-read.ts` | the window is counted from the instant, not its midnight | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 221 | `watch-read.ts` | the window is counted in days of milliseconds | **1** | 1 | unit/native-watch-import 1 |
| 222 | `watch-read.ts` | the day connected is read a month late | **2** | 5 | unit/native-watch-import 1, integration/native-watch-import 4 |
| 223 | `watch-read.ts` | a file that fails to read stops the read | **1** | 1 | integration/native-watch-import 1 |
| 224 | `watch-read.ts` | a recording's totals are changed over | **1** | 1 | integration/native-watch-import 1 |
| 225 | `watch-read.ts` | the active program is taken to be the one in hand | **1** | 1 | integration/native-watch-import 1 |
| 226 | `watch-read.ts` | a program in hand that is not the active one is used | **1** | 1 | integration/native-watch-import 1 |
| 227 | `watch-read.ts` | the program in hand is never used | **1** | 1 | integration/native-watch-import 1 |
| 228 | `watch-read.ts` | a read before the connect asks Health | **1** | 1 | integration/native-watch-import 1 |
| 229 | `watch-read.ts` | a read asks Health from another instant's window | **1** | 1 | integration/native-watch-import 1 |
| 230 | `watch-read.ts` | a read Health does not answer still writes | **1** | 1 | integration/native-watch-import 1 |
| 231 | `watch-read.ts` | a read asks Health up to no instant | **1** | 4 | integration/native-watch-import 4 |
| 232 | `watch-read.ts` | a read never reads the phone's files | **1** | 1 | integration/native-watch-import 1 |
| 233 | `watch-read.ts` | a read stamps its writes with no time | **1** | 1 | integration/native-watch-import 1 |
| 234 | `watch-read.ts` | a read places on no program | **1** | 4 | integration/native-watch-import 4 |
| 235 | `watch-read.ts` | two reads run at once | **1** | 1 | integration/native-watch-import 1 |
| 236 | `watch-read.ts` | a read asked for meanwhile is dropped | **1** | 1 | integration/native-watch-import 1 |
| 237 | `watch-read.ts` | a read asked for meanwhile is never run | **1** | 1 | integration/native-watch-import 1 |
| 238 | `watch-read.ts` | a read runs again for ever | **1** | 1 | integration/native-watch-import 1 |
| 239 | `watch-read.ts` | a pass that placed nothing is told of | **1** | 1 | integration/native-watch-import 1 |
| 240 | `watch-read.ts` | a pass that placed a run is not told of | **1** | 1 | integration/native-watch-import 1 |
| 241 | `watch-read.ts` | a refused ask still connects | **1** | 1 | integration/native-watch-import 1 |
| 242 | `watch-read.ts` | Allow keeps no day | **1** | 1 | integration/native-watch-import 1 |
| 243 | `watch-read.ts` | Allow answers that Health refused | **1** | 1 | integration/native-watch-import 1 |
| 244 | `watch-read.ts` | the telling looks 300 ms on | **1** | 2 | unit/native-watch-import 2 |
| 245 | `watch-read.ts` | the telling waits with nothing to tell | **1** | 1 | unit/native-watch-import 1 |
| 246 | `watch-read.ts` | the telling speaks with the app behind | **1** | 1 | unit/native-watch-import 1 |
| 247 | `watch-read.ts` | the telling speaks over a pop-up | **1** | 1 | unit/native-watch-import 1 |
| 248 | `watch-read.ts` | the telling gives up under a pop-up | **1** | 1 | unit/native-watch-import 1 |
| 249 | `watch-read.ts` | the telling looks again at once under a pop-up | **1** | 1 | unit/native-watch-import 1 |
| 250 | `watch-read.ts` | the telling does not wait before it looks | **1** | 1 | unit/native-watch-import 1 |
| 251 | `watch-read.ts` | the telling says nothing | **1** | 3 | unit/native-watch-import 3 |
| 252 | `watch-read.ts` | the toast is said with nothing placed | **1** | 1 | integration/native-watch-import 1 |
| 253 | `watch-read.ts` | the toast is said again each time | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 254 | `watch-read.ts` | nothing is said of a placed run | **2** | 4 | integration/native-watch-import 1, unit/native-watch-import 3 |
| 255 | `health-bridge.ts` | workouts are not asked for | **1** | 3 | unit/native-watch-import 3 |
| 256 | `health-bridge.ts` | the distance is not asked for | **1** | 2 | unit/native-watch-import 2 |
| 257 | `health-bridge.ts` | routes are not asked for | **1** | 1 | unit/native-watch-import 1 |
| 258 | `health-bridge.ts` | walks are read as runs | **1** | 1 | unit/native-watch-import 1 |
| 259 | `health-bridge.ts` | iOS wanting to ask reads as asked | **1** | 1 | unit/native-watch-import 1 |
| 260 | `health-bridge.ts` | Health wakes the app hourly | **1** | 1 | unit/native-watch-import 1 |
| 261 | `health-bridge.ts` | the app's name is its bundle | **1** | 3 | unit/native-watch-import 3 |
| 262 | `health-bridge.ts` | a distance of nothing counts | **1** | 1 | unit/native-watch-import 1 |
| 263 | `health-bridge.ts` | the workout's own distance is not read first | **1** | 2 | unit/native-watch-import 2 |
| 264 | `health-bridge.ts` | the statistic is asked in kilometres | **1** | 1 | unit/native-watch-import 1 |
| 265 | `health-bridge.ts` | the statistic is asked for the workouts | **1** | 1 | unit/native-watch-import 1 |
| 266 | `health-bridge.ts` | the statistic is not read | **1** | 1 | unit/native-watch-import 1 |
| 267 | `health-bridge.ts` | a statistic that fails stops the distance | **1** | 1 | unit/native-watch-import 1 |
| 268 | `health-bridge.ts` | the entries asked for may reach outside the workout | **1** | 1 | unit/native-watch-import 1 |
| 269 | `health-bridge.ts` | the entries are asked for in no unit | **1** | 1 | unit/native-watch-import 1 |
| 270 | `health-bridge.ts` | only the first entry is asked for | **1** | 1 | unit/native-watch-import 1 |
| 271 | `health-bridge.ts` | the entries are asked for over no window | **1** | 1 | unit/native-watch-import 1 |
| 272 | `health-bridge.ts` | another app's entries are added | **1** | 1 | unit/native-watch-import 1 |
| 273 | `health-bridge.ts` | the entries are not added | **1** | 1 | unit/native-watch-import 1 |
| 274 | `health-bridge.ts` | entries that fail give a distance | **1** | 1 | unit/native-watch-import 1 |
| 275 | `health-bridge.ts` | a workout's id is its app | **1** | 1 | unit/native-watch-import 1 |
| 276 | `health-bridge.ts` | a workout's app is not read | **1** | 1 | unit/native-watch-import 1 |
| 277 | `health-bridge.ts` | a workout starts when it ends | **1** | 1 | unit/native-watch-import 1 |
| 278 | `health-bridge.ts` | a workout's length is its span | **1** | 2 | unit/native-watch-import 2 |
| 279 | `health-bridge.ts` | every workout is outdoor | **1** | 1 | unit/native-watch-import 1 |
| 280 | `health-bridge.ts` | every workout with metadata is indoor | **1** | 2 | unit/native-watch-import 2 |
| 281 | `health-bridge.ts` | a device with no Health has an import | **1** | 1 | unit/native-watch-import 1 |
| 282 | `health-bridge.ts` | a Health that throws has an import | **1** | 1 | unit/native-watch-import 1 |
| 283 | `health-bridge.ts` | asked is always true | **1** | 1 | unit/native-watch-import 1 |
| 284 | `health-bridge.ts` | a status that fails reads as asked | **1** | 1 | unit/native-watch-import 1 |
| 285 | `health-bridge.ts` | an ask that fails reads as allowed | **1** | 1 | unit/native-watch-import 1 |
| 286 | `health-bridge.ts` | the ask is never made | **1** | 2 | unit/native-watch-import 2 |
| 287 | `health-bridge.ts` | the app asks to write the workouts | **1** | 1 | unit/native-watch-import 1 |
| 288 | `health-bridge.ts` | every kind of workout is read | **1** | 1 | unit/native-watch-import 1 |
| 289 | `health-bridge.ts` | workouts are read over no window | **1** | 1 | unit/native-watch-import 1 |
| 290 | `health-bridge.ts` | only one workout is read | **1** | 1 | unit/native-watch-import 1 |
| 291 | `health-bridge.ts` | workouts are asked for newest first | **1** | 1 | unit/native-watch-import 1 |
| 292 | `health-bridge.ts` | a workout begun before the window is read | **1** | 1 | unit/native-watch-import 1 |
| 293 | `health-bridge.ts` | the runs come back as Health gave them | **1** | 1 | unit/native-watch-import 1 |
| 294 | `health-bridge.ts` | a read that fails reads as no runs | **1** | 1 | unit/native-watch-import 1 |
| 295 | `health-bridge.ts` | Health is not told to wake the app | **1** | 1 | unit/native-watch-import 1 |
| 296 | `health-bridge.ts` | Health wakes the app for the distance | **1** | 1 | unit/native-watch-import 1 |
| 297 | `health-bridge.ts` | the app listens for the distance | **1** | 1 | unit/native-watch-import 1 |
| 298 | `health-bridge.ts` | the listener is never let go | **1** | 1 | unit/native-watch-import 1 |
| 299 | `health-bridge.ts` | a build that cannot listen throws | **1** | 1 | unit/native-watch-import 1 |
| 300 | `your-watch-model.ts` | the block's label is another | **1** | 1 | unit/native-watch-import 1 |
| 301 | `your-watch-model.ts` | the line before Allow is another | **1** | 2 | unit/native-watch-import 2 |
| 302 | `your-watch-model.ts` | the button is Connect | **1** | 2 | unit/native-watch-import 2 |
| 303 | `your-watch-model.ts` | the route is not named | **1** | 2 | unit/native-watch-import 2 |
| 304 | `your-watch-model.ts` | the waiting line is another | **1** | 2 | unit/native-watch-import 2 |
| 305 | `your-watch-model.ts` | the refusal's words are others | **1** | 1 | unit/native-watch-import 1 |
| 306 | `your-watch-model.ts` | a card's words are others | **2** | 5 | integration/native-watch-import 2, unit/native-watch-import 3 |
| 307 | `your-watch-model.ts` | a rest day's words are others | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 308 | `your-watch-model.ts` | not placed is said another way | **2** | 7 | integration/native-watch-import 4, unit/native-watch-import 3 |
| 309 | `your-watch-model.ts` | the card's line is another | **1** | 1 | unit/native-watch-import 1 |
| 310 | `your-watch-model.ts` | logged already is said another way | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 311 | `your-watch-model.ts` | the splits are said another way | **1** | 2 | unit/native-watch-import 2 |
| 312 | `your-watch-model.ts` | no run is said another way | **2** | 4 | integration/native-watch-import 2, unit/native-watch-import 2 |
| 313 | `your-watch-model.ts` | skipped is said another way | **2** | 3 | integration/native-watch-import 1, unit/native-watch-import 2 |
| 314 | `your-watch-model.ts` | indoor is said another way | **1** | 4 | unit/native-watch-import 4 |
| 315 | `your-watch-model.ts` | four runs are listed | **1** | 1 | unit/native-watch-import 1 |
| 316 | `your-watch-model.ts` | the week's days begin on Monday | **1** | 2 | unit/native-watch-import 2 |
| 317 | `your-watch-model.ts` | the months begin a month late | **1** | 2 | unit/native-watch-import 2 |
| 318 | `your-watch-model.ts` | a run's day is written with no comma | **1** | 2 | unit/native-watch-import 2 |
| 319 | `your-watch-model.ts` | a run's day is read a month late | **1** | 2 | unit/native-watch-import 2 |
| 320 | `your-watch-model.ts` | a date that is not one is named Sunday | **1** | 1 | unit/native-watch-import 1 |
| 321 | `your-watch-model.ts` | a run's miles keep their zeros | **1** | 1 | unit/native-watch-import 1 |
| 322 | `your-watch-model.ts` | a run's miles are to one place | **1** | 2 | unit/native-watch-import 2 |
| 323 | `your-watch-model.ts` | a run's miles are kilometres | **1** | 2 | unit/native-watch-import 2 |
| 324 | `your-watch-model.ts` | a run's time is its minutes | **1** | 2 | unit/native-watch-import 2 |
| 325 | `your-watch-model.ts` | a run's line is joined by dashes | **1** | 2 | unit/native-watch-import 2 |
| 326 | `your-watch-model.ts` | a card's run reads as a rest day's | **2** | 4 | integration/native-watch-import 2, unit/native-watch-import 2 |
| 327 | `your-watch-model.ts` | a rest day's run reads as not placed | **2** | 2 | integration/native-watch-import 1, unit/native-watch-import 1 |
| 328 | `your-watch-model.ts` | a run not placed gives no reason | **2** | 6 | integration/native-watch-import 4, unit/native-watch-import 2 |
| 329 | `your-watch-model.ts` | a run not placed with no reason kept reads as logged | **1** | 1 | unit/native-watch-import 1 |
| 330 | `your-watch-model.ts` | the button reads Open before the watch is set up | **1** | 1 | unit/native-watch-import 1 |
| 331 | `your-watch-model.ts` | the block before the connect reads as waiting | **1** | 1 | unit/native-watch-import 1 |
| 332 | `your-watch-model.ts` | a store that says connected is believed though iOS has not asked | **1** | 1 | unit/native-watch-import 1 |
| 333 | `your-watch-model.ts` | a store never connected reads as connected once iOS has asked | **1** | 1 | unit/native-watch-import 1 |
| 334 | `your-watch-model.ts` | iOS reads as not having asked unless told | **2** | 7 | integration/native-watch-import 6, unit/native-watch-import 1 |
| 335 | `your-watch-model.ts` | the oldest runs are listed | **1** | 1 | unit/native-watch-import 1 |
| 336 | `your-watch-model.ts` | a listed run is keyed by its first id | **1** | 1 | unit/native-watch-import 1 |
| 337 | `your-watch-model.ts` | the button reads Set it up after the watch is set up | **1** | 1 | unit/native-watch-import 1 |
| 338 | `your-watch-model.ts` | waiting is said with runs listed | **1** | 1 | unit/native-watch-import 1 |
| 339 | `your-watch-model.ts` | waiting is never said | **1** | 1 | unit/native-watch-import 1 |
| 340 | `your-watch-model.ts` | the block names COROS whatever is read | **1** | 1 | unit/native-watch-import 1 |
| 341 | `your-watch-model.ts` | the block lists nothing | **2** | 7 | integration/native-watch-import 6, unit/native-watch-import 1 |
| 342 | `YourWatch.tsx` | the block reads another store | **1** | 2 | unit/native-watch-import 2 |
| 343 | `YourWatch.tsx` | the block does not hear that iOS has not asked | **1** | 2 | unit/native-watch-import 2 |
| 344 | `YourWatch.tsx` | the block is not told what the check found | **1** | 2 | unit/native-watch-import 2 |
| 345 | `YourWatch.tsx` | the block opens the setup as the card does | **1** | 1 | unit/native-watch-import 1 |
| 346 | `YourWatch.tsx` | the block's button opens nothing | **1** | 1 | unit/native-watch-import 1 |
| 347 | `YourWatch.tsx` | the block's button reads one word whatever the state | **1** | 1 | unit/native-watch-import 1 |
| 348 | `YourWatch.tsx` | the block draws no state line | **1** | 1 | unit/native-watch-import 1 |
| 349 | `YourWatch.tsx` | the block is labelled as another row | **1** | 1 | unit/native-watch-import 1 |
| 350 | `YourWatch.tsx` | a run's line is drawn as where it went | **1** | 1 | unit/native-watch-import 1 |
| 351 | `YourWatch.tsx` | where a run went is not drawn | **1** | 1 | unit/native-watch-import 1 |
| 352 | `YourWatch.tsx` | the block draws no button | **1** | 1 | unit/native-watch-import 1 |
| 353 | `YourWatch.tsx` | the block reads no setup from the shell | **1** | 1 | unit/native-watch-import 1 |
| 354 | `YourWatch.tsx` | the block's button is drawn as an outline, not in ink | **1** | 1 | unit/native-watch-import 1 |
| 355 | `FromWatch.tsx` | the line shows on every done run | **1** | 1 | unit/native-watch-import 1 |
| 356 | `FromWatch.tsx` | the line never shows | **1** | 1 | unit/native-watch-import 1 |
| 357 | `FromWatch.tsx` | the line asks the shell about another day | **1** | 1 | unit/native-watch-import 1 |
| 358 | `FromWatch.tsx` | with no shell every card shows the line | **1** | 1 | unit/native-watch-import 1 |
| 359 | `FromWatch.tsx` | the line is drawn in the loud colour | **1** | 1 | unit/native-watch-import 1 |
| 360 | `FromWatch.tsx` | the line draws other words | **1** | 1 | unit/native-watch-import 1 |
| 361 | `record-writes.ts` | Save writes the recording over the watch's numbers | **2** | 4 | integration/native-watch-import 3, unit/native-watch-import 1 |
| 362 | `record-writes.ts` | Save keeps whatever the entry held | **2** | 6 | integration/native-watch-import 5, unit/native-watch-import 1 |
| 363 | `record-writes.ts` | Save reads the watch's import of another week | **2** | 4 | unit/native-watch-import 1, integration/native-watch-import 3 |
| 364 | `record-writes.ts` | Save reads the watch's import against no entry | **2** | 4 | integration/native-watch-import 3, unit/native-watch-import 1 |
| 365 | `app.config.js` | the read string is another | **1** | 1 | unit/native-watch-import 1 |
| 366 | `app.config.js` | the write string is left out, which App Store Connect refuses | **1** | 1 | unit/native-watch-import 1 |
| 367 | `app.config.js` | the write string is left to the plugin | **1** | 1 | unit/native-watch-import 1 |
| 368 | `app.config.js` | background delivery is off | **1** | 1 | unit/native-watch-import 1 |
| 369 | `app.config.js` | the plugin is not HealthKit's | **2** | 2 | unit/native-shell 1, unit/native-watch-import 1 |
| 370 | `app.config.js` | the read string is not handed to the plugin | **1** | 1 | unit/native-watch-import 1 |
| 371 | `package.json` | the HealthKit package floats | **1** | 1 | unit/native-watch-import 1 |
| 372 | `package.json` | the nitro modules float | **1** | 1 | unit/native-watch-import 1 |
| 373 | `health.ts` | a build without the package fails as it loads | **1** | 1 | unit/native-watch-import 1 |
| 374 | `health.ts` | Health is never found | **1** | 1 | unit/native-watch-import 1 |
| 375 | `health.ts` | the package is asked for outside the try | **1** | 1 | unit/native-watch-import 1 |
| 376 | `ios.mjs` | the simulator build a developer runs is unsigned | **1** | 1 | unit/native-watch-import 1 |
| 377 | `ios.mjs` | CI's simulator build is signed | **1** | 1 | unit/native-watch-import 1 |
| 378 | `ios.mjs` | the developer's build is CI's | **1** | 1 | unit/native-watch-import 1 |
| 379 | `ios.mjs` | every simulator build is the developer's | **1** | 1 | unit/native-watch-import 1 |
| 380 | `ios.mjs` | the release archives under a profile that does not allow HealthKit | **1** | 1 | unit/native-testflight 1 |
| 381 | `ios.mjs` | the release checks the widget's profile for HealthKit | **1** | 1 | unit/native-testflight 1 |
| 382 | `ios.mjs` | the profile's text is not kept for the check | **1** | 1 | unit/native-testflight 1 |
| 383 | `testflight.mjs` | the entitlement checked is background delivery | **1** | 1 | unit/native-testflight 1 |
| 384 | `testflight.mjs` | an entitlement set false is allowed | **1** | 1 | unit/native-testflight 1 |
| 385 | `testflight.mjs` | every profile allows HealthKit | **1** | 1 | unit/native-testflight 1 |
| 386 | `testflight.mjs` | no profile allows HealthKit | **1** | 1 | unit/native-testflight 1 |
| 387 | `testflight.mjs` | the refusal does not name the secret | **1** | 1 | unit/native-testflight 1 |
| 388 | `App.tsx` | the app starts as never connected | **1** | 1 | unit/native-watch-import 1 |
| 389 | `App.tsx` | a pop-up does not cover the telling | **1** | 1 | unit/native-watch-import 1 |
| 390 | `App.tsx` | a toast does not cover the telling | **1** | 1 | unit/native-watch-import 1 |
| 391 | `App.tsx` | the telling is made with the app behind | **1** | 1 | unit/native-watch-import 1 |
| 392 | `App.tsx` | the telling never sees the screen covered | **1** | 1 | unit/native-watch-import 1 |
| 393 | `App.tsx` | the telling's timers are not the app's | **1** | 1 | unit/native-watch-import 1 |
| 394 | `App.tsx` | the read places on the program in hand whatever is active | **1** | 1 | unit/native-watch-import 1 |
| 395 | `App.tsx` | the read has no recorder to ask | **1** | 1 | unit/native-watch-import 1 |
| 396 | `App.tsx` | a placed run does not draw This Week again | **1** | 1 | unit/native-watch-import 1 |
| 397 | `App.tsx` | a placed run is not told of | **1** | 1 | unit/native-watch-import 1 |
| 398 | `App.tsx` | Health is read before the athlete connects | **1** | 1 | unit/native-watch-import 1 |
| 399 | `App.tsx` | Health is read before iOS has asked | **1** | 1 | unit/native-watch-import 1 |
| 400 | `App.tsx` | Health is read while iOS is still being asked | **1** | 1 | unit/native-watch-import 1 |
| 401 | `App.tsx` | iOS is never asked whether it has shown its sheet | **1** | 1 | unit/native-watch-import 1 |
| 402 | `App.tsx` | a failed ask of iOS reads as shown | **1** | 1 | unit/native-watch-import 1 |
| 403 | `App.tsx` | the app starts as though iOS had asked | **1** | 1 | unit/native-watch-import 1 |
| 404 | `App.tsx` | Allow does not mark iOS as having asked | **1** | 1 | unit/native-watch-import 1 |
| 405 | `App.tsx` | Bugs is not told that iOS has not asked | **1** | 1 | unit/native-watch-import 1 |
| 406 | `App.tsx` | Bugs offers Allow while iOS is still being asked | **1** | 1 | unit/native-watch-import 1 |
| 407 | `App.tsx` | Health is not read as the app launches | **1** | 1 | unit/native-watch-import 1 |
| 408 | `App.tsx` | a run placed while the app was shut is not told of | **1** | 1 | unit/native-watch-import 1 |
| 409 | `App.tsx` | Health does not wake the app | **1** | 1 | unit/native-watch-import 1 |
| 410 | `App.tsx` | Health is not read on the return to the front | **1** | 1 | unit/native-watch-import 1 |
| 411 | `App.tsx` | the return to the front tells of nothing | **1** | 1 | unit/native-watch-import 1 |
| 412 | `App.tsx` | Health is read as the app goes behind | **1** | 1 | unit/native-watch-import 1 |
| 413 | `App.tsx` | the listeners are never let go | **1** | 1 | unit/native-watch-import 1 |
| 414 | `App.tsx` | the read does not start when the athlete connects | **1** | 1 | unit/native-watch-import 1 |
| 415 | `App.tsx` | the read does not start when iOS answers | **1** | 1 | unit/native-watch-import 1 |
| 416 | `App.tsx` | Allow does not start the read | **1** | 1 | unit/native-watch-import 1 |
| 417 | `App.tsx` | Allow does not draw Bugs again | **1** | 1 | unit/native-watch-import 1 |
| 418 | `App.tsx` | a refusal starts the read | **1** | 1 | unit/native-watch-import 1 |
| 419 | `App.tsx` | Allow answers that Health opened whatever it did | **1** | 1 | unit/native-watch-import 1 |
| 420 | `App.tsx` | Allow in the shell keeps no day | **1** | 1 | unit/native-watch-import 1 |
| 421 | `App.tsx` | the card's line reads no program | **1** | 1 | unit/native-watch-import 1 |
| 422 | `App.tsx` | This Week is not told of the watch | **1** | 1 | unit/native-watch-import 1 |
| 423 | `App.tsx` | Bugs has no Your watch though the build holds Health | **1** | 2 | unit/native-watch-import 2 |
| 424 | `App.tsx` | Bugs offers Your watch with no Health | **1** | 2 | unit/native-watch-import 2 |
| 425 | `Bugs.tsx` | Bugs draws no Your watch | **1** | 2 | unit/native-watch-import 2 |
| 426 | `Bugs.tsx` | Your watch stands with no Health in the build | **1** | 1 | unit/native-watch-import 1 |
| 427 | `Bugs.tsx` | Your watch is told iOS has asked whatever it said | **1** | 2 | unit/native-watch-import 2 |
| 428 | `Bugs.tsx` | Your watch reads no store | **1** | 2 | unit/native-watch-import 2 |
| 429 | `ThisWeek.tsx` | the line shows on a lift card | **1** | 1 | unit/native-watch-import 1 |
| 430 | `ThisWeek.tsx` | the line shows on a run not done | **1** | 1 | unit/native-watch-import 1 |
| 431 | `ThisWeek.tsx` | This Week draws no line | **1** | 1 | unit/native-watch-import 1 |
| 432 | `ThisWeek.tsx` | the line asks about another day | **1** | 1 | unit/native-watch-import 1 |

- Breaks made: **432** of 432. Let through by every file: **0**.
