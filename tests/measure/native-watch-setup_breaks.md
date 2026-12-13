# The Expo app's guided watch setup: a break per rule, and the test files each turns red

Written by `node tests/measure/native-watch-setup_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).

- The fast files, run on each break: `unit/native-watch-setup.test.ts`, `integration/native-watch-setup.test.ts`, `unit/native-watch-import.test.ts`, `integration/native-watch-import.test.ts`, `unit/native-live-bar.test.ts`. Unbroken, they hold 195 tests and all pass.
- The setup has no sweep: it writes one key of its own (Not now) and the import's key as Allow always wrote it; the check writes nothing.

| # | File | The rule broken | Files red | Tests red | Which |
|---|---|---|---|---|---|
| 1 | `watch-setup-model.ts` | the tap path names the beta, not the app Health lists (D347) | **1** | 4 | unit/native-watch-setup 4 |
| 2 | `watch-setup-model.ts` | the tap path names a fixed app | **1** | 1 | unit/native-watch-setup 1 |
| 3 | `watch-setup-model.ts` | the tap path skips Privacy | **1** | 4 | unit/native-watch-setup 4 |
| 4 | `watch-setup-model.ts` | the watch is named another | **2** | 10 | integration/native-watch-setup 1, unit/native-watch-setup 9 |
| 5 | `watch-setup-model.ts` | the watch is read under another app's name | **1** | 2 | unit/native-watch-setup 2 |
| 6 | `watch-setup-model.ts` | the tile says another route | **1** | 1 | unit/native-watch-setup 1 |
| 7 | `watch-setup-model.ts` | one run reads as 1 runs | **1** | 4 | unit/native-watch-setup 4 |
| 8 | `watch-setup-model.ts` | two runs read as one run | **1** | 1 | unit/native-watch-setup 1 |
| 9 | `watch-setup-model.ts` | no runs read as one run | **1** | 1 | unit/native-watch-setup 1 |
| 10 | `watch-setup-model.ts` | a count of runs says run | **3** | 6 | integration/native-watch-setup 1, unit/native-watch-import 1, unit/native-watch-setup 4 |
| 11 | `watch-setup-model.ts` | the card's overline is another | **1** | 1 | unit/native-watch-setup 1 |
| 12 | `watch-setup-model.ts` | the card's title ends in a stop | **1** | 1 | unit/native-watch-setup 1 |
| 13 | `watch-setup-model.ts` | the card says five minutes | **1** | 1 | unit/native-watch-setup 1 |
| 14 | `watch-setup-model.ts` | Not now reads Later | **1** | 1 | unit/native-watch-setup 1 |
| 15 | `watch-setup-model.ts` | Back reads Close | **1** | 1 | unit/native-watch-setup 1 |
| 16 | `watch-setup-model.ts` | the pick asks another question | **1** | 1 | unit/native-watch-setup 1 |
| 17 | `watch-setup-model.ts` | the pick's button reads Continue | **1** | 1 | unit/native-watch-setup 1 |
| 18 | `watch-setup-model.ts` | step 1 names the app, not the product | **1** | 1 | unit/native-watch-setup 1 |
| 19 | `watch-setup-model.ts` | step 1 asks for two types | **1** | 2 | unit/native-watch-setup 2 |
| 20 | `watch-setup-model.ts` | step 1 lists its types in another order | **1** | 1 | unit/native-watch-setup 1 |
| 21 | `watch-setup-model.ts` | step 1 does not say nothing is written | **1** | 1 | unit/native-watch-setup 1 |
| 22 | `watch-setup-model.ts` | step 2 says Setting, as the app once read | **1** | 1 | unit/native-watch-setup 1 |
| 23 | `watch-setup-model.ts` | step 2 gives two taps in the wrong order | **1** | 1 | unit/native-watch-setup 1 |
| 24 | `watch-setup-model.ts` | step 2 drops a tap | **1** | 2 | unit/native-watch-setup 2 |
| 25 | `watch-setup-model.ts` | step 2 does not open the app first | **1** | 2 | unit/native-watch-setup 2 |
| 26 | `watch-setup-model.ts` | step 2 turns on routes too | **1** | 2 | unit/native-watch-setup 2 |
| 27 | `watch-setup-model.ts` | step 2 does not say to come back | **1** | 1 | unit/native-watch-setup 1 |
| 28 | `watch-setup-model.ts` | step 2's button reads Next | **1** | 1 | unit/native-watch-setup 1 |
| 29 | `watch-setup-model.ts` | step 2 says it happens in the watch | **1** | 1 | unit/native-watch-setup 1 |
| 30 | `watch-setup-model.ts` | found says sixty days | **2** | 3 | integration/native-watch-setup 1, unit/native-watch-setup 2 |
| 31 | `watch-setup-model.ts` | found names no watch | **2** | 3 | integration/native-watch-setup 1, unit/native-watch-setup 2 |
| 32 | `watch-setup-model.ts` | found says a fixed count | **1** | 2 | unit/native-watch-setup 2 |
| 33 | `watch-setup-model.ts` | found's title is another | **1** | 2 | unit/native-watch-setup 2 |
| 34 | `watch-setup-model.ts` | almost there says to sync on the watch | **1** | 2 | unit/native-watch-setup 2 |
| 35 | `watch-setup-model.ts` | nothing gives no way back | **1** | 2 | unit/native-watch-setup 2 |
| 36 | `watch-setup-model.ts` | the hint says each day | **1** | 3 | unit/native-watch-setup 3 |
| 37 | `watch-setup-model.ts` | Check again reads Retry | **1** | 5 | unit/native-watch-setup 5 |
| 38 | `watch-setup-model.ts` | Done for now reads Done | **1** | 3 | unit/native-watch-setup 3 |
| 39 | `watch-setup-model.ts` | the Checklist says two things | **1** | 5 | unit/native-watch-setup 5 |
| 40 | `watch-setup-model.ts` | the warning gives no way back | **1** | 2 | unit/native-watch-setup 2 |
| 41 | `watch-setup-model.ts` | the second row names no watch | **1** | 5 | unit/native-watch-setup 5 |
| 42 | `watch-setup-model.ts` | the second row counts another window | **1** | 2 | unit/native-watch-setup 2 |
| 43 | `watch-setup-model.ts` | How reads Show | **1** | 1 | unit/native-watch-setup 1 |
| 44 | `watch-setup-model.ts` | Hide reads Close | **1** | 1 | unit/native-watch-setup 1 |
| 45 | `watch-setup-model.ts` | the third row's tick says another line | **1** | 2 | unit/native-watch-setup 2 |
| 46 | `watch-setup-model.ts` | the foot says checked a while ago | **1** | 4 | unit/native-watch-setup 4 |
| 47 | `watch-setup-model.ts` | the foot before iOS has asked says another line | **1** | 2 | unit/native-watch-setup 2 |
| 48 | `watch-setup-model.ts` | a step is one of four | **1** | 1 | unit/native-watch-setup 1 |
| 49 | `watch-setup-model.ts` | a step is named one on | **1** | 1 | unit/native-watch-setup 1 |
| 50 | `watch-setup-model.ts` | set up needs no word from iOS | **3** | 5 | integration/native-watch-setup 1, unit/native-watch-import 1, unit/native-watch-setup 3 |
| 51 | `watch-setup-model.ts` | set up needs no day connected | **3** | 6 | integration/native-watch-setup 2, unit/native-watch-import 1, unit/native-watch-setup 3 |
| 52 | `watch-setup-model.ts` | set up is either of the two | **3** | 8 | integration/native-watch-setup 3, unit/native-watch-import 1, unit/native-watch-setup 4 |
| 53 | `watch-setup-model.ts` | no runs found reads as set | **1** | 2 | unit/native-watch-setup 2 |
| 54 | `watch-setup-model.ts` | one run found is not yet set | **1** | 1 | unit/native-watch-setup 1 |
| 55 | `watch-setup-model.ts` | found waits on Health being open | **1** | 1 | unit/native-watch-setup 1 |
| 56 | `watch-setup-model.ts` | found draws the clock | **1** | 1 | unit/native-watch-setup 1 |
| 57 | `watch-setup-model.ts` | found counts one more | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 58 | `watch-setup-model.ts` | found says we check again | **1** | 1 | unit/native-watch-setup 1 |
| 59 | `watch-setup-model.ts` | found offers Check again | **1** | 1 | unit/native-watch-setup 1 |
| 60 | `watch-setup-model.ts` | found closes with Done for now | **1** | 1 | unit/native-watch-setup 1 |
| 61 | `watch-setup-model.ts` | found says almost there's second line | **1** | 1 | unit/native-watch-setup 1 |
| 62 | `watch-setup-model.ts` | found reads as another kind | **1** | 1 | unit/native-watch-setup 1 |
| 63 | `watch-setup-model.ts` | waiting draws the tick | **1** | 2 | unit/native-watch-setup 2 |
| 64 | `watch-setup-model.ts` | waiting gives no hint | **1** | 2 | unit/native-watch-setup 2 |
| 65 | `watch-setup-model.ts` | waiting offers no Check again | **1** | 2 | unit/native-watch-setup 2 |
| 66 | `watch-setup-model.ts` | waiting closes with Done | **1** | 2 | unit/native-watch-setup 2 |
| 67 | `watch-setup-model.ts` | nothing at all reads as almost there | **1** | 1 | unit/native-watch-setup 1 |
| 68 | `watch-setup-model.ts` | Health open reads as nothing at all | **1** | 2 | unit/native-watch-setup 2 |
| 69 | `watch-setup-model.ts` | a check not yet made reads as almost there | **1** | 1 | unit/native-watch-setup 1 |
| 70 | `watch-setup-model.ts` | almost there carries nothing's title | **1** | 1 | unit/native-watch-setup 1 |
| 71 | `watch-setup-model.ts` | almost there carries nothing's line | **1** | 1 | unit/native-watch-setup 1 |
| 72 | `watch-setup-model.ts` | almost there carries the way back | **1** | 1 | unit/native-watch-setup 1 |
| 73 | `watch-setup-model.ts` | almost there reads as another kind | **1** | 1 | unit/native-watch-setup 1 |
| 74 | `watch-setup-model.ts` | nothing carries almost there's title | **1** | 1 | unit/native-watch-setup 1 |
| 75 | `watch-setup-model.ts` | nothing carries almost there's line | **1** | 1 | unit/native-watch-setup 1 |
| 76 | `watch-setup-model.ts` | nothing says to sync | **1** | 1 | unit/native-watch-setup 1 |
| 77 | `watch-setup-model.ts` | nothing reads as another kind | **1** | 1 | unit/native-watch-setup 1 |
| 78 | `watch-setup-model.ts` | runs count as found before iOS has asked | **1** | 1 | unit/native-watch-setup 1 |
| 79 | `watch-setup-model.ts` | the Checklist counts one more | **1** | 3 | unit/native-watch-setup 3 |
| 80 | `watch-setup-model.ts` | one run does not tick the Checklist | **1** | 1 | unit/native-watch-setup 1 |
| 81 | `watch-setup-model.ts` | runs found do not say Health is open | **1** | 1 | unit/native-watch-setup 1 |
| 82 | `watch-setup-model.ts` | only runs found say Health is open | **1** | 1 | unit/native-watch-setup 1 |
| 83 | `watch-setup-model.ts` | Health reads as open whatever the check says | **1** | 1 | unit/native-watch-setup 1 |
| 84 | `watch-setup-model.ts` | the first row before iOS has asked reads as a warning | **1** | 1 | unit/native-watch-setup 1 |
| 85 | `watch-setup-model.ts` | the first row before iOS has asked has no Allow | **1** | 1 | unit/native-watch-setup 1 |
| 86 | `watch-setup-model.ts` | the first row before iOS has asked says it can read | **1** | 1 | unit/native-watch-setup 1 |
| 87 | `watch-setup-model.ts` | the first row offers Allow once iOS has asked | **2** | 5 | integration/native-watch-setup 1, unit/native-watch-setup 4 |
| 88 | `watch-setup-model.ts` | the first row ticks with nothing at all | **1** | 1 | unit/native-watch-setup 1 |
| 89 | `watch-setup-model.ts` | the warning says it can read | **1** | 1 | unit/native-watch-setup 1 |
| 90 | `watch-setup-model.ts` | the warning offers Allow | **1** | 1 | unit/native-watch-setup 1 |
| 91 | `watch-setup-model.ts` | the first row warns though Health is open | **2** | 4 | integration/native-watch-setup 1, unit/native-watch-setup 3 |
| 92 | `watch-setup-model.ts` | the first row open reads as not yet | **2** | 3 | integration/native-watch-setup 1, unit/native-watch-setup 2 |
| 93 | `watch-setup-model.ts` | the first row open gives the way back | **1** | 2 | unit/native-watch-setup 2 |
| 94 | `watch-setup-model.ts` | the second row never ticks | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 95 | `watch-setup-model.ts` | the second row found reads as not yet | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 96 | `watch-setup-model.ts` | the second row counts one more | **1** | 1 | unit/native-watch-setup 1 |
| 97 | `watch-setup-model.ts` | the second row found still offers How | **1** | 1 | unit/native-watch-setup 1 |
| 98 | `watch-setup-model.ts` | the second row not yet reads as ticked | **1** | 3 | unit/native-watch-setup 3 |
| 99 | `watch-setup-model.ts` | the second row not yet offers no How | **1** | 3 | unit/native-watch-setup 3 |
| 100 | `watch-setup-model.ts` | the second row not yet offers Allow | **1** | 3 | unit/native-watch-setup 3 |
| 101 | `watch-setup-model.ts` | the second row not yet says another line | **1** | 3 | unit/native-watch-setup 3 |
| 102 | `watch-setup-model.ts` | the third row never ticks | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 103 | `watch-setup-model.ts` | the third row found reads as not yet | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 104 | `watch-setup-model.ts` | the third row found says it waits | **1** | 1 | unit/native-watch-setup 1 |
| 105 | `watch-setup-model.ts` | the third row waiting reads as ticked | **1** | 3 | unit/native-watch-setup 3 |
| 106 | `watch-setup-model.ts` | the third row waiting says it lands | **1** | 3 | unit/native-watch-setup 3 |
| 107 | `watch-setup-model.ts` | the third row waiting offers How | **1** | 3 | unit/native-watch-setup 3 |
| 108 | `watch-setup-model.ts` | the rows stand in another order | **1** | 4 | unit/native-watch-setup 4 |
| 109 | `watch-setup-model.ts` | the foot says checked before iOS has asked | **1** | 1 | unit/native-watch-setup 1 |
| 110 | `watch-setup-model.ts` | the foot says start once iOS has asked | **1** | 4 | unit/native-watch-setup 4 |
| 111 | `watch-setup-model.ts` | Check again stands before iOS has asked | **1** | 1 | unit/native-watch-setup 1 |
| 112 | `watch-setup-model.ts` | Check again stands with runs found | **1** | 1 | unit/native-watch-setup 1 |
| 113 | `watch-setup-model.ts` | Check again never stands | **1** | 2 | unit/native-watch-setup 2 |
| 114 | `watch-setup-model.ts` | Check again reads Done for now | **1** | 2 | unit/native-watch-setup 2 |
| 115 | `watch-setup-model.ts` | the Checklist closes with Done for now | **1** | 4 | unit/native-watch-setup 4 |
| 116 | `watch-setup-model.ts` | the Checklist's title is the card's | **1** | 4 | unit/native-watch-setup 4 |
| 117 | `watch-setup-model.ts` | the Checklist has no line | **1** | 4 | unit/native-watch-setup 4 |
| 118 | `watch-setup-model.ts` | the card stands on a build with no Health | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 119 | `watch-setup-model.ts` | the card stands once the watch is set up | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 120 | `watch-setup-model.ts` | the card stands after Not now | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 121 | `watch-setup-model.ts` | the card stands only once set up | **2** | 4 | integration/native-watch-setup 3, unit/native-watch-setup 1 |
| 122 | `watch-setup-model.ts` | the card goes on a day connected though iOS has not asked | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 123 | `watch-setup-model.ts` | the card stands only after Not now | **2** | 5 | integration/native-watch-setup 4, unit/native-watch-setup 1 |
| 124 | `watch-check.ts` | the window starts at this hour, not at midnight | **1** | 2 | unit/native-watch-setup 2 |
| 125 | `watch-check.ts` | the window is thirty one days | **2** | 3 | integration/native-watch-setup 1, unit/native-watch-setup 2 |
| 126 | `watch-check.ts` | the window is twenty nine days | **1** | 2 | unit/native-watch-setup 2 |
| 127 | `watch-check.ts` | the window runs forward | **2** | 5 | integration/native-watch-setup 3, unit/native-watch-setup 2 |
| 128 | `watch-check.ts` | the window is counted in hours | **1** | 1 | unit/native-watch-setup 1 |
| 129 | `watch-check.ts` | the window ends at midnight, not now | **1** | 2 | unit/native-watch-setup 2 |
| 130 | `watch-check.ts` | the window starts now | **2** | 5 | integration/native-watch-setup 3, unit/native-watch-setup 2 |
| 131 | `watch-check.ts` | the runs are asked for backwards | **2** | 4 | integration/native-watch-setup 3, unit/native-watch-setup 1 |
| 132 | `watch-check.ts` | a read Health does not answer says Health is open | **1** | 1 | unit/native-watch-setup 1 |
| 133 | `watch-check.ts` | a read Health does not answer finds a run | **1** | 1 | unit/native-watch-setup 1 |
| 134 | `watch-check.ts` | a read Health does not answer asks the entries | **1** | 1 | unit/native-watch-setup 1 |
| 135 | `watch-check.ts` | every app's runs count as the watch's | **2** | 5 | integration/native-watch-setup 3, unit/native-watch-setup 2 |
| 136 | `watch-check.ts` | the check counts COROS whatever the store reads | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 137 | `watch-check.ts` | the check counts by the name letter for letter | **1** | 1 | unit/native-watch-setup 1 |
| 138 | `watch-check.ts` | the check cuts the count at a day | **2** | 4 | integration/native-watch-setup 3, unit/native-watch-setup 1 |
| 139 | `watch-check.ts` | the check counts one more | **2** | 5 | integration/native-watch-setup 3, unit/native-watch-setup 2 |
| 140 | `watch-check.ts` | the entries are asked though a run came back | **1** | 1 | unit/native-watch-setup 1 |
| 141 | `watch-check.ts` | only the watch's runs say Health is open | **2** | 3 | integration/native-watch-setup 1, unit/native-watch-setup 2 |
| 142 | `watch-check.ts` | the entries are never asked | **1** | 1 | unit/native-watch-setup 1 |
| 143 | `watch-check.ts` | Health reads as open whatever came back | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 144 | `watch-check.ts` | the entries are asked for backwards | **1** | 1 | unit/native-watch-setup 1 |
| 145 | `watch-check.ts` | no entry says Health is open | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 146 | `health-bridge.ts` | moved asks for workouts | **1** | 1 | unit/native-watch-setup 1 |
| 147 | `health-bridge.ts` | moved asks for every entry | **1** | 1 | unit/native-watch-setup 1 |
| 148 | `health-bridge.ts` | moved asks in miles | **1** | 1 | unit/native-watch-setup 1 |
| 149 | `health-bridge.ts` | moved asks from the window's end | **1** | 1 | unit/native-watch-setup 1 |
| 150 | `health-bridge.ts` | moved asks with no window | **1** | 1 | unit/native-watch-setup 1 |
| 151 | `health-bridge.ts` | moved says yes with none handed back | **1** | 1 | unit/native-watch-setup 1 |
| 152 | `health-bridge.ts` | moved says no with one handed back | **1** | 1 | unit/native-watch-setup 1 |
| 153 | `health-bridge.ts` | a throw reads as an entry | **1** | 1 | unit/native-watch-setup 1 |
| 154 | `watch-store.ts` | the hide is kept under the import's key | **2** | 4 | integration/native-watch-setup 3, unit/native-watch-setup 1 |
| 155 | `watch-store.ts` | the hide is kept under a key no backup carries | **2** | 3 | integration/native-watch-setup 2, unit/native-watch-setup 1 |
| 156 | `watch-store.ts` | the hide writes another mark | **2** | 3 | integration/native-watch-setup 2, unit/native-watch-setup 1 |
| 157 | `watch-store.ts` | the hide writes the import's key | **2** | 3 | integration/native-watch-setup 2, unit/native-watch-setup 1 |
| 158 | `watch-store.ts` | the hide writes nothing | **2** | 3 | integration/native-watch-setup 2, unit/native-watch-setup 1 |
| 159 | `watch-store.ts` | any mark hides the card | **1** | 1 | unit/native-watch-setup 1 |
| 160 | `watch-store.ts` | the card is never hidden | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 161 | `watch-store.ts` | a connected watch reads as a hidden card | **1** | 1 | integration/native-watch-setup 1 |
| 162 | `your-watch-model.ts` | the counted line is said with none found | **1** | 2 | unit/native-watch-setup 2 |
| 163 | `your-watch-model.ts` | one run found is not counted on the line | **1** | 1 | unit/native-watch-setup 1 |
| 164 | `your-watch-model.ts` | the line counts one more | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 165 | `your-watch-model.ts` | runs listed hide the count | **1** | 1 | unit/native-watch-setup 1 |
| 166 | `your-watch-model.ts` | the count is never said | **2** | 2 | integration/native-watch-setup 1, unit/native-watch-setup 1 |
| 167 | `your-watch-model.ts` | the counted line does not say when | **3** | 4 | unit/native-watch-import 1, unit/native-watch-setup 2, integration/native-watch-setup 1 |
| 168 | `your-watch-model.ts` | the counted line says runs for one | **1** | 2 | unit/native-watch-setup 2 |
| 169 | `your-watch-model.ts` | the button after reads View | **3** | 6 | integration/native-watch-setup 1, unit/native-watch-import 2, unit/native-watch-setup 3 |
| 170 | `setup-context.ts` | with no shell the card is not hidden | **1** | 1 | unit/native-watch-setup 1 |
| 171 | `setup-context.ts` | with no shell the build holds Health | **1** | 1 | unit/native-watch-setup 1 |
| 172 | `setup-context.ts` | with no shell iOS has asked | **1** | 1 | unit/native-watch-setup 1 |
| 173 | `setup-context.ts` | with no shell a check is in hand | **1** | 1 | unit/native-watch-setup 1 |
| 174 | `WatchInvite.tsx` | the card stands whatever the model says | **1** | 1 | unit/native-watch-setup 1 |
| 175 | `WatchInvite.tsx` | the card stands only when the model says no | **1** | 1 | unit/native-watch-setup 1 |
| 176 | `WatchInvite.tsx` | the card is told the build holds Health | **1** | 1 | unit/native-watch-setup 1 |
| 177 | `WatchInvite.tsx` | the card reads no day connected | **1** | 1 | unit/native-watch-setup 1 |
| 178 | `WatchInvite.tsx` | the card is told iOS has asked | **1** | 1 | unit/native-watch-setup 1 |
| 179 | `WatchInvite.tsx` | the card does not hear it was sent away | **1** | 1 | unit/native-watch-setup 1 |
| 180 | `WatchInvite.tsx` | Set it up opens the setup as Bugs does | **1** | 1 | unit/native-watch-setup 1 |
| 181 | `WatchInvite.tsx` | Set it up hides the card | **1** | 1 | unit/native-watch-setup 1 |
| 182 | `WatchInvite.tsx` | Set it up does nothing | **1** | 1 | unit/native-watch-setup 1 |
| 183 | `WatchInvite.tsx` | Not now opens the setup | **1** | 1 | unit/native-watch-setup 1 |
| 184 | `WatchInvite.tsx` | Not now does nothing | **1** | 1 | unit/native-watch-setup 1 |
| 185 | `WatchInvite.tsx` | the card's title is its overline | **1** | 1 | unit/native-watch-setup 1 |
| 186 | `WatchInvite.tsx` | the card draws no line | **1** | 1 | unit/native-watch-setup 1 |
| 187 | `WatchInvite.tsx` | the card's overline is its title | **1** | 1 | unit/native-watch-setup 1 |
| 188 | `WatchInvite.tsx` | Set it up reads Not now | **1** | 1 | unit/native-watch-setup 1 |
| 189 | `WatchInvite.tsx` | Not now reads Set it up | **1** | 1 | unit/native-watch-setup 1 |
| 190 | `WatchSetup.tsx` | the cover opens on the Checklist before the watch is set up | **1** | 1 | unit/native-watch-setup 1 |
| 191 | `WatchSetup.tsx` | the cover opens on Steps every time | **1** | 1 | unit/native-watch-setup 1 |
| 192 | `WatchSetup.tsx` | the cover opens on the first step, past the pick | **1** | 1 | unit/native-watch-setup 1 |
| 193 | `WatchSetup.tsx` | the cover takes a day connected as set up though iOS has not asked | **1** | 1 | unit/native-watch-setup 1 |
| 194 | `WatchSetup.tsx` | the cover reads no day connected | **1** | 1 | unit/native-watch-setup 1 |
| 195 | `WatchSetup.tsx` | a second Allow asks again while the first is out | **1** | 1 | unit/native-watch-setup 1 |
| 196 | `WatchSetup.tsx` | a refusal says nothing | **1** | 1 | unit/native-watch-setup 1 |
| 197 | `WatchSetup.tsx` | a refusal goes on to the next step | **1** | 1 | unit/native-watch-setup 1 |
| 198 | `WatchSetup.tsx` | an answer says Health did not open | **1** | 1 | unit/native-watch-setup 1 |
| 199 | `WatchSetup.tsx` | the buttons stay dimmed after Allow | **1** | 1 | unit/native-watch-setup 1 |
| 200 | `WatchSetup.tsx` | a refusal says another line | **1** | 1 | unit/native-watch-setup 1 |
| 201 | `WatchSetup.tsx` | a second check asks while the first is out | **1** | 1 | unit/native-watch-setup 1 |
| 202 | `WatchSetup.tsx` | the next screen shows before the check is back | **1** | 1 | unit/native-watch-setup 1 |
| 203 | `WatchSetup.tsx` | the buttons stay dimmed after a check | **1** | 1 | unit/native-watch-setup 1 |
| 204 | `WatchSetup.tsx` | a check that is back shows nothing | **1** | 1 | unit/native-watch-setup 1 |
| 205 | `WatchSetup.tsx` | the step is drawn on the pick and the Checklist too | **1** | 1 | unit/native-watch-setup 1 |
| 206 | `WatchSetup.tsx` | every step reads Step 1 | **1** | 1 | unit/native-watch-setup 1 |
| 207 | `WatchSetup.tsx` | only the step's own bar is filled | **1** | 1 | unit/native-watch-setup 1 |
| 208 | `WatchSetup.tsx` | the step's own bar is not filled | **1** | 1 | unit/native-watch-setup 1 |
| 209 | `WatchSetup.tsx` | the bars after the step are the filled ones | **1** | 1 | unit/native-watch-setup 1 |
| 210 | `WatchSetup.tsx` | a step has four bars | **1** | 1 | unit/native-watch-setup 1 |
| 211 | `WatchSetup.tsx` | a button can be tapped while an ask is out | **1** | 1 | unit/native-watch-setup 1 |
| 212 | `WatchSetup.tsx` | a button does nothing | **1** | 1 | unit/native-watch-setup 1 |
| 213 | `WatchSetup.tsx` | the taps are numbered from nought | **1** | 1 | unit/native-watch-setup 1 |
| 214 | `WatchSetup.tsx` | the taps are drawn in another order | **1** | 1 | unit/native-watch-setup 1 |
| 215 | `WatchSetup.tsx` | the taps card turns on step 1's types | **1** | 1 | unit/native-watch-setup 1 |
| 216 | `WatchSetup.tsx` | the taps card does not say to come back | **1** | 1 | unit/native-watch-setup 1 |
| 217 | `WatchSetup.tsx` | Back on the pick goes to step 1 | **1** | 1 | unit/native-watch-setup 1 |
| 218 | `WatchSetup.tsx` | Next skips step 1 | **1** | 1 | unit/native-watch-setup 1 |
| 219 | `WatchSetup.tsx` | Next closes the cover | **1** | 1 | unit/native-watch-setup 1 |
| 220 | `WatchSetup.tsx` | Next reads Allow | **1** | 1 | unit/native-watch-setup 1 |
| 221 | `WatchSetup.tsx` | the pick's watch is drawn as not picked | **1** | 1 | unit/native-watch-setup 1 |
| 222 | `WatchSetup.tsx` | the pick names the route in place of the watch | **1** | 1 | unit/native-watch-setup 1 |
| 223 | `WatchSetup.tsx` | the pick draws no question | **1** | 1 | unit/native-watch-setup 1 |
| 224 | `WatchSetup.tsx` | Back on step 1 closes the cover | **1** | 1 | unit/native-watch-setup 1 |
| 225 | `WatchSetup.tsx` | step 1 is drawn as step 2 | **1** | 1 | unit/native-watch-setup 1 |
| 226 | `WatchSetup.tsx` | Allow goes on without asking iOS | **1** | 1 | unit/native-watch-setup 1 |
| 227 | `WatchSetup.tsx` | Allow goes to the check, past the taps | **1** | 1 | unit/native-watch-setup 1 |
| 228 | `WatchSetup.tsx` | Allow stays on step 1 once answered | **1** | 1 | unit/native-watch-setup 1 |
| 229 | `WatchSetup.tsx` | step 1 lists step 2's types | **1** | 1 | unit/native-watch-setup 1 |
| 230 | `WatchSetup.tsx` | Back on step 2 goes to the pick | **1** | 1 | unit/native-watch-setup 1 |
| 231 | `WatchSetup.tsx` | step 2 is drawn as step 3 | **1** | 1 | unit/native-watch-setup 1 |
| 232 | `WatchSetup.tsx` | I did it shows the answer without a check | **1** | 1 | unit/native-watch-setup 1 |
| 233 | `WatchSetup.tsx` | I did it checks and stays on the taps | **1** | 1 | unit/native-watch-setup 1 |
| 234 | `WatchSetup.tsx` | I did it asks iOS again | **1** | 1 | unit/native-watch-setup 1 |
| 235 | `WatchSetup.tsx` | I did it opens the Checklist | **1** | 1 | unit/native-watch-setup 1 |
| 236 | `WatchSetup.tsx` | Back on step 3 goes to step 1 | **1** | 1 | unit/native-watch-setup 1 |
| 237 | `WatchSetup.tsx` | step 3 answers with no check in hand | **1** | 1 | unit/native-watch-setup 1 |
| 238 | `WatchSetup.tsx` | step 3 draws the tick whatever the answer | **1** | 1 | unit/native-watch-setup 1 |
| 239 | `WatchSetup.tsx` | step 3 draws one mark whatever the answer | **1** | 1 | unit/native-watch-setup 1 |
| 240 | `WatchSetup.tsx` | step 3 draws its second line as its first | **1** | 1 | unit/native-watch-setup 1 |
| 241 | `WatchSetup.tsx` | step 3 draws no hint | **1** | 1 | unit/native-watch-setup 1 |
| 242 | `WatchSetup.tsx` | step 3's Check again stands with runs found | **1** | 1 | unit/native-watch-setup 1 |
| 243 | `WatchSetup.tsx` | step 3's Check again closes the cover | **1** | 1 | unit/native-watch-setup 1 |
| 244 | `WatchSetup.tsx` | step 3's Check again is drawn in ink | **1** | 1 | unit/native-watch-setup 1 |
| 245 | `WatchSetup.tsx` | step 3's Done checks again | **1** | 1 | unit/native-watch-setup 1 |
| 246 | `WatchSetup.tsx` | step 3's Done goes back to the taps | **1** | 1 | unit/native-watch-setup 1 |
| 247 | `WatchSetup.tsx` | the Checklist is told iOS has asked | **1** | 1 | unit/native-watch-setup 1 |
| 248 | `WatchSetup.tsx` | the Checklist is told no check | **1** | 1 | unit/native-watch-setup 1 |
| 249 | `WatchSetup.tsx` | Back on the Checklist goes to the pick | **1** | 1 | unit/native-watch-setup 1 |
| 250 | `WatchSetup.tsx` | the Checklist draws no foot | **1** | 1 | unit/native-watch-setup 1 |
| 251 | `WatchSetup.tsx` | the Checklist draws its first row three times | **1** | 1 | unit/native-watch-setup 1 |
| 252 | `WatchSetup.tsx` | a row's line is drawn as its title | **1** | 1 | unit/native-watch-setup 1 |
| 253 | `WatchSetup.tsx` | a ticked row is drawn as a warning | **1** | 1 | unit/native-watch-setup 1 |
| 254 | `WatchSetup.tsx` | a warning is drawn as not yet | **1** | 1 | unit/native-watch-setup 1 |
| 255 | `WatchSetup.tsx` | a ticked row draws no tick | **1** | 1 | unit/native-watch-setup 1 |
| 256 | `WatchSetup.tsx` | the taps show before How is tapped | **1** | 1 | unit/native-watch-setup 1 |
| 257 | `WatchSetup.tsx` | the taps show under every row | **1** | 1 | unit/native-watch-setup 1 |
| 258 | `WatchSetup.tsx` | the taps never show | **1** | 1 | unit/native-watch-setup 1 |
| 259 | `WatchSetup.tsx` | the Checklist's Allow goes on without a second guard | **1** | 1 | unit/native-watch-setup 1 |
| 260 | `WatchSetup.tsx` | the Checklist's Allow checks instead | **1** | 1 | unit/native-watch-setup 1 |
| 261 | `WatchSetup.tsx` | the Checklist's Allow stands on every row with a button | **1** | 1 | unit/native-watch-setup 1 |
| 262 | `WatchSetup.tsx` | How stands on every row | **1** | 1 | unit/native-watch-setup 1 |
| 263 | `WatchSetup.tsx` | How opens and never closes | **1** | 1 | unit/native-watch-setup 1 |
| 264 | `WatchSetup.tsx` | How does nothing | **1** | 1 | unit/native-watch-setup 1 |
| 265 | `WatchSetup.tsx` | How reads Hide while closed | **1** | 1 | unit/native-watch-setup 1 |
| 266 | `WatchSetup.tsx` | How is open as the Checklist opens | **1** | 1 | unit/native-watch-setup 1 |
| 267 | `WatchSetup.tsx` | the Checklist's Check again closes the cover | **1** | 1 | unit/native-watch-setup 1 |
| 268 | `WatchSetup.tsx` | the Checklist's Check again stands with runs found | **1** | 1 | unit/native-watch-setup 1 |
| 269 | `WatchSetup.tsx` | the Checklist's Done checks again | **1** | 1 | unit/native-watch-setup 1 |
| 270 | `WatchSetup.tsx` | a title is drawn with no words | **1** | 1 | unit/native-watch-setup 1 |
| 271 | `WatchSetup.tsx` | a hint is drawn with no words | **1** | 1 | unit/native-watch-setup 1 |
| 272 | `WatchSetup.tsx` | a quiet line is drawn as loud as the line | **1** | 1 | unit/native-watch-setup 1 |
| 273 | `WatchSetup.tsx` | a button draws no label | **1** | 1 | unit/native-watch-setup 1 |
| 274 | `WatchSetup.tsx` | the quiet button is drawn in ink | **1** | 1 | unit/native-watch-setup 1 |
| 275 | `WatchSetup.tsx` | Back draws no word | **1** | 1 | unit/native-watch-setup 1 |
| 276 | `WatchSetup.tsx` | Back goes nowhere | **1** | 1 | unit/native-watch-setup 1 |
| 277 | `WatchSetup.tsx` | a chip draws no word | **1** | 1 | unit/native-watch-setup 1 |
| 278 | `WatchSetup.tsx` | the pick draws no line | **1** | 1 | unit/native-watch-setup 1 |
| 279 | `WatchSetup.tsx` | step 1 draws no line | **1** | 1 | unit/native-watch-setup 1 |
| 280 | `WatchSetup.tsx` | the Checklist draws no line under its title | **1** | 1 | unit/native-watch-setup 1 |
| 281 | `WatchSetup.tsx` | the cover is not the whole screen | **1** | 1 | unit/native-watch-setup 1 |
| 282 | `WatchSetup.tsx` | what is under the cover can still be read out | **1** | 1 | unit/native-watch-setup 1 |
| 283 | `WatchSetup.tsx` | the cover does not name its door | **1** | 1 | unit/native-watch-setup 1 |
| 284 | `App.tsx` | the screens are handed no setup | **2** | 2 | unit/native-live-bar 1, unit/native-watch-setup 1 |
| 285 | `App.tsx` | the shell asks the check for COROS whatever the store reads | **1** | 1 | unit/native-watch-setup 1 |
| 286 | `App.tsx` | the check is not kept | **1** | 1 | unit/native-watch-setup 1 |
| 287 | `App.tsx` | the check reads a clock that stands still | **1** | 1 | unit/native-watch-setup 1 |
| 288 | `App.tsx` | the check runs before the athlete has connected | **1** | 1 | unit/native-watch-setup 1 |
| 289 | `App.tsx` | the check runs before iOS has asked | **1** | 1 | unit/native-watch-setup 1 |
| 290 | `App.tsx` | the check does not run as the shell is built | **1** | 1 | unit/native-watch-setup 1 |
| 291 | `App.tsx` | the check does not run on a return to the front | **1** | 1 | unit/native-watch-setup 1 |
| 292 | `App.tsx` | the check runs as the app leaves the front | **1** | 1 | unit/native-watch-setup 1 |
| 293 | `App.tsx` | the check's listener is never let go | **1** | 1 | unit/native-watch-setup 1 |
| 294 | `App.tsx` | the check starts with one in hand | **1** | 1 | unit/native-watch-setup 1 |
| 295 | `App.tsx` | Set it up opens nothing | **1** | 1 | unit/native-watch-setup 1 |
| 296 | `App.tsx` | the screens are told no check | **1** | 1 | unit/native-watch-setup 1 |
| 297 | `App.tsx` | the card is never told it was sent away | **1** | 1 | unit/native-watch-setup 1 |
| 298 | `App.tsx` | Not now is not kept past this launch | **1** | 1 | unit/native-watch-setup 1 |
| 299 | `App.tsx` | Not now leaves the card standing until the next launch | **1** | 1 | unit/native-watch-setup 1 |
| 300 | `App.tsx` | the shell says the build holds Health whatever it holds | **1** | 1 | unit/native-watch-setup 1 |
| 301 | `App.tsx` | the card waits for iOS to say it has asked | **1** | 1 | unit/native-watch-setup 1 |
| 302 | `App.tsx` | the screens are not told again when the check lands | **1** | 1 | unit/native-watch-setup 1 |
| 303 | `App.tsx` | a hidden card is forgotten at launch | **1** | 1 | unit/native-watch-setup 1 |
| 304 | `App.tsx` | the cover is always open | **1** | 1 | unit/native-watch-setup 1 |
| 305 | `App.tsx` | the cover is told iOS has asked | **1** | 1 | unit/native-watch-setup 1 |
| 306 | `App.tsx` | the cover is told no check | **1** | 1 | unit/native-watch-setup 1 |
| 307 | `App.tsx` | the cover names one door whatever opened it | **1** | 1 | unit/native-watch-setup 1 |
| 308 | `App.tsx` | the cover reads another store | **1** | 1 | unit/native-watch-setup 1 |
| 309 | `App.tsx` | the cover's Allow asks iOS nothing | **1** | 1 | unit/native-watch-setup 1 |
| 310 | `App.tsx` | the cover's check checks nothing | **1** | 1 | unit/native-watch-setup 1 |
| 311 | `App.tsx` | Done does not close the cover | **1** | 1 | unit/native-watch-setup 1 |
| 312 | `App.tsx` | a refusal in the cover is not said | **1** | 1 | unit/native-watch-setup 1 |
| 313 | `ThisWeek.tsx` | This Week draws no card | **1** | 1 | unit/native-watch-setup 1 |
| 314 | `ThisWeek.tsx` | the card stands under the day's cards | **2** | 2 | unit/native-live-bar 1, unit/native-watch-setup 1 |
| 315 | `ThisWeek.tsx` | the card reads no store | **1** | 1 | unit/native-watch-setup 1 |

- Breaks made: **315** of 315. Let through by every file: **0**.
