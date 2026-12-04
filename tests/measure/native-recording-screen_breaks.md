# The Expo app's recording screen: a break per rule, and the test files each turns red

Written by `node tests/measure/native-recording-screen_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).

- The fast files, run on each break: `unit/native-recording-screen.test.ts`, `integration/native-recording-screen.test.ts`, `unit/gps-recording.test.ts`, `unit/native-run-recorder.test.ts`, `unit/native-shell.test.ts`, `unit/native-session-sheet.test.ts`, `unit/native-pop-ups.test.ts`, `integration/program-shape.test.ts`. Unbroken, they hold 344 tests and all pass.
- The screen has no sweep: Save to the day is one write, held against the hand log's on real programs in the integration file.

| # | File | The rule broken | Files red | Tests red | Which |
|---|---|---|---|---|---|
| 1 | `run-log.ts` | a dose by reps gets a guard | **2** | 3 | unit/gps-recording 1, unit/native-recording-screen 2 |
| 2 | `run-log.ts` | a dose that names no target gets a guard | **2** | 2 | unit/gps-recording 1, unit/native-recording-screen 1 |
| 3 | `run-log.ts` | a target with no ceiling gets no guard | **2** | 4 | unit/gps-recording 2, unit/native-recording-screen 2 |
| 4 | `run-log.ts` | a target with no ceiling is called a mile guard | **2** | 4 | unit/gps-recording 2, unit/native-recording-screen 2 |
| 5 | `run-log.ts` | a Long Run gets the mile guard | **2** | 3 | unit/gps-recording 1, unit/native-recording-screen 2 |
| 6 | `run-log.ts` | every run with a ceiling gets the average guard | **3** | 10 | integration/native-recording-screen 1, unit/gps-recording 3, unit/native-recording-screen 6 |
| 7 | `run-log.ts` | the guard's two kinds are swapped | **3** | 13 | integration/native-recording-screen 1, unit/gps-recording 4, unit/native-recording-screen 8 |
| 8 | `run-log.ts` | a Long Run with a phase tag is not a Long Run | **1** | 1 | unit/gps-recording 1 |
| 9 | `run-log.ts` | any run with Long in its name is a Long Run | **1** | 1 | unit/gps-recording 1 |
| 10 | `run-log.ts` | the guard's target is the ceiling | **3** | 12 | integration/native-recording-screen 1, unit/gps-recording 4, unit/native-recording-screen 7 |
| 11 | `run-log.ts` | a dose by reps of time is not by reps | **2** | 3 | unit/gps-recording 2, unit/native-recording-screen 1 |
| 12 | `run-log.ts` | a dose by reps of distance is not by reps | **3** | 6 | integration/native-recording-screen 1, unit/gps-recording 2, unit/native-recording-screen 3 |
| 13 | `run-log.ts` | a run with no dose is not saved | **3** | 6 | integration/native-recording-screen 1, unit/gps-recording 4, unit/native-recording-screen 1 |
| 14 | `run-log.ts` | a run by reps is saved | **3** | 3 | integration/native-recording-screen 1, unit/gps-recording 1, unit/native-recording-screen 1 |
| 15 | `run-log.ts` | the fields are made for a run by reps | **2** | 2 | unit/gps-recording 1, integration/native-recording-screen 1 |
| 16 | `run-log.ts` | the moving time is not counted in whole seconds | **1** | 2 | unit/gps-recording 2 |
| 17 | `run-log.ts` | the moving time is cut to whole seconds | **1** | 2 | unit/gps-recording 2 |
| 18 | `run-log.ts` | the miles are saved to one place | **2** | 15 | integration/native-recording-screen 10, unit/gps-recording 5 |
| 19 | `run-log.ts` | the miles are saved as metres | **2** | 17 | integration/native-recording-screen 11, unit/gps-recording 6 |
| 20 | `run-log.ts` | a run with no second is logged | **2** | 2 | integration/native-recording-screen 1, unit/gps-recording 1 |
| 21 | `run-log.ts` | a run with no hundredth of a mile is logged | **2** | 3 | integration/native-recording-screen 2, unit/gps-recording 1 |
| 22 | `run-log.ts` | a run with no dose saves its time | **1** | 1 | unit/gps-recording 1 |
| 23 | `run-log.ts` | a run with no dose saves a derived pace | **2** | 3 | integration/native-recording-screen 1, unit/gps-recording 2 |
| 24 | `run-log.ts` | a run with no dose saves no pace | **2** | 3 | integration/native-recording-screen 1, unit/gps-recording 2 |
| 25 | `run-log.ts` | a dosed run's minutes are saved to one place | **2** | 15 | integration/native-recording-screen 10, unit/gps-recording 5 |
| 26 | `run-log.ts` | a dosed run's time is saved in seconds | **2** | 15 | integration/native-recording-screen 10, unit/gps-recording 5 |
| 27 | `run-log.ts` | a dosed run's pace is typed, not derived | **2** | 6 | integration/native-recording-screen 2, unit/gps-recording 4 |
| 28 | `run-log.ts` | a dosed run's pace is taken from the run, not from the fields as stored | **2** | 2 | integration/native-recording-screen 1, unit/gps-recording 1 |
| 29 | `run-log.ts` | a dosed run saves no time | **2** | 14 | integration/native-recording-screen 10, unit/gps-recording 4 |
| 30 | `run-log.ts` | a pace is cut to whole seconds | **2** | 3 | integration/native-recording-screen 1, unit/gps-recording 2 |
| 31 | `run-log.ts` | a pace's seconds are not padded | **2** | 3 | integration/native-recording-screen 1, unit/gps-recording 2 |
| 32 | `shape.ts` | the run's file id is not a field of the entry | **1** | 1 | integration/program-shape 1 |
| 33 | `shape.ts` | the run's file id is a number | **1** | 1 | integration/program-shape 1 |
| 34 | `recording-model.ts` | a live run with no line yet reads as waiting | **1** | 1 | unit/native-recording-screen 1 |
| 35 | `recording-model.ts` | it is ready with no fix | **1** | 2 | unit/native-recording-screen 2 |
| 36 | `recording-model.ts` | it is ready on a fix iOS marks invalid | **1** | 1 | unit/native-recording-screen 1 |
| 37 | `recording-model.ts` | it is ready with location off | **1** | 1 | unit/native-recording-screen 1 |
| 38 | `recording-model.ts` | a run that is not the live one is not over | **1** | 2 | unit/native-recording-screen 2 |
| 39 | `recording-model.ts` | a paused run reads as recording | **1** | 3 | unit/native-recording-screen 3 |
| 40 | `recording-model.ts` | the pill's words: Waiting | **1** | 2 | unit/native-recording-screen 2 |
| 41 | `recording-model.ts` | the pill's words: Ready | **1** | 2 | unit/native-recording-screen 2 |
| 42 | `recording-model.ts` | the pill's words: Recording has no dot | **1** | 2 | unit/native-recording-screen 2 |
| 43 | `recording-model.ts` | the pill's words: Paused | **1** | 2 | unit/native-recording-screen 2 |
| 44 | `recording-model.ts` | the pill's words: Finished | **1** | 2 | unit/native-recording-screen 2 |
| 45 | `recording-model.ts` | Back reads Back while the run goes | **1** | 2 | unit/native-recording-screen 2 |
| 46 | `recording-model.ts` | a summary that saves offers Back | **1** | 1 | unit/native-recording-screen 1 |
| 47 | `recording-model.ts` | a summary with no Save offers no Back | **1** | 1 | unit/native-recording-screen 1 |
| 48 | `recording-model.ts` | before Start there is no Back | **1** | 1 | unit/native-recording-screen 1 |
| 49 | `recording-model.ts` | the chip stays with location off | **1** | 1 | unit/native-recording-screen 1 |
| 50 | `recording-model.ts` | location off is not said in full | **1** | 1 | unit/native-recording-screen 1 |
| 51 | `recording-model.ts` | the chip reads the run's last fix before the newest | **1** | 1 | unit/native-recording-screen 1 |
| 52 | `recording-model.ts` | the clock is the elapsed time | **1** | 1 | unit/native-recording-screen 1 |
| 53 | `recording-model.ts` | the clock does not dim when paused | **1** | 1 | unit/native-recording-screen 1 |
| 54 | `recording-model.ts` | the clock dims while recording | **1** | 1 | unit/native-recording-screen 1 |
| 55 | `recording-model.ts` | a time dose fills by the elapsed time | **1** | 1 | unit/native-recording-screen 1 |
| 56 | `recording-model.ts` | a time dose is counted in minutes | **1** | 5 | unit/native-recording-screen 5 |
| 57 | `recording-model.ts` | a time dose's line reads its minutes | **1** | 3 | unit/native-recording-screen 3 |
| 58 | `recording-model.ts` | a distance dose fills by metres | **1** | 2 | unit/native-recording-screen 2 |
| 59 | `recording-model.ts` | a distance dose's line has no unit | **1** | 2 | unit/native-recording-screen 2 |
| 60 | `recording-model.ts` | a dose by reps of time fills the ring | **1** | 1 | unit/native-recording-screen 1 |
| 61 | `recording-model.ts` | a time dose has no ring | **1** | 5 | unit/native-recording-screen 5 |
| 62 | `recording-model.ts` | a distance dose has no ring | **1** | 2 | unit/native-recording-screen 2 |
| 63 | `recording-model.ts` | the ring runs past full | **1** | 1 | unit/native-recording-screen 1 |
| 64 | `recording-model.ts` | with nothing to fill toward the line is blank | **1** | 1 | unit/native-recording-screen 1 |
| 65 | `recording-model.ts` | the miles read to one place | **1** | 5 | unit/native-recording-screen 5 |
| 66 | `recording-model.ts` | the average shows before a twentieth of a mile | **1** | 1 | unit/native-recording-screen 1 |
| 67 | `recording-model.ts` | the average is taken over the elapsed time | **1** | 1 | unit/native-recording-screen 1 |
| 68 | `recording-model.ts` | the average with no pace reads nothing | **1** | 2 | unit/native-recording-screen 2 |
| 69 | `recording-model.ts` | the guard reads a dose parsed from the text | **1** | 1 | unit/native-recording-screen 1 |
| 70 | `recording-model.ts` | the guard ignores the session's kind | **1** | 2 | unit/native-recording-screen 2 |
| 71 | `recording-model.ts` | a mile guard holds the average while the run goes | **1** | 1 | unit/native-recording-screen 1 |
| 72 | `recording-model.ts` | an average guard holds the mile in progress | **1** | 1 | unit/native-recording-screen 1 |
| 73 | `recording-model.ts` | a finished run's guard holds its last part of a mile | **1** | 3 | unit/native-recording-screen 3 |
| 74 | `recording-model.ts` | the average guard shows from a twentieth of a mile | **1** | 1 | unit/native-recording-screen 1 |
| 75 | `recording-model.ts` | a pace shows from a hundredth of a mile | **1** | 4 | unit/native-recording-screen 4 |
| 76 | `recording-model.ts` | a pace waits for a tenth of a mile | **1** | 1 | unit/native-recording-screen 1 |
| 77 | `recording-model.ts` | the guard's part pace is taken over the whole run's time | **1** | 1 | unit/native-recording-screen 1 |
| 78 | `recording-model.ts` | a pace at the ceiling is too fast | **1** | 1 | unit/native-recording-screen 1 |
| 79 | `recording-model.ts` | too fast is judged against the target | **1** | 1 | unit/native-recording-screen 1 |
| 80 | `recording-model.ts` | too fast is judged on the part of a second | **1** | 1 | unit/native-recording-screen 1 |
| 81 | `recording-model.ts` | a finished run with no pace still gets a line | **1** | 1 | unit/native-recording-screen 1 |
| 82 | `recording-model.ts` | a finished mile guard judges the full miles alone | **1** | 1 | unit/native-recording-screen 1 |
| 83 | `recording-model.ts` | a finished mile guard judges the last part alone | **1** | 1 | unit/native-recording-screen 1 |
| 84 | `recording-model.ts` | a finished mile guard passes on any easy mile | **1** | 1 | unit/native-recording-screen 1 |
| 85 | `recording-model.ts` | the finished mile guard's two lines are swapped | **1** | 2 | unit/native-recording-screen 2 |
| 86 | `recording-model.ts` | the finished mile guard's easy line | **1** | 2 | unit/native-recording-screen 2 |
| 87 | `recording-model.ts` | the finished mile guard's fast line | **1** | 1 | unit/native-recording-screen 1 |
| 88 | `recording-model.ts` | the finished average guard's two lines are swapped | **1** | 1 | unit/native-recording-screen 1 |
| 89 | `recording-model.ts` | the finished average guard's easy line | **1** | 1 | unit/native-recording-screen 1 |
| 90 | `recording-model.ts` | the finished average guard's fast line | **1** | 1 | unit/native-recording-screen 1 |
| 91 | `recording-model.ts` | the finished target guard's line | **1** | 1 | unit/native-recording-screen 1 |
| 92 | `recording-model.ts` | the finished lines name the target, not the ceiling | **1** | 1 | unit/native-recording-screen 1 |
| 93 | `recording-model.ts` | a paused guard keeps its pace line | **1** | 1 | unit/native-recording-screen 1 |
| 94 | `recording-model.ts` | a guard with no pace says it is easy | **1** | 2 | unit/native-recording-screen 2 |
| 95 | `recording-model.ts` | too fast is not said | **1** | 2 | unit/native-recording-screen 2 |
| 96 | `recording-model.ts` | the too fast line names no target | **1** | 2 | unit/native-recording-screen 2 |
| 97 | `recording-model.ts` | the average guard's line | **1** | 1 | unit/native-recording-screen 1 |
| 98 | `recording-model.ts` | an average guard reads the mile guard's line | **1** | 1 | unit/native-recording-screen 1 |
| 99 | `recording-model.ts` | every target guard is told to run its own race | **1** | 1 | unit/native-recording-screen 1 |
| 100 | `recording-model.ts` | Race Day gets no second sentence | **1** | 1 | unit/native-recording-screen 1 |
| 101 | `recording-model.ts` | a target guard reads the mile guard's line | **1** | 1 | unit/native-recording-screen 1 |
| 102 | `recording-model.ts` | the guard's label is always the average | **1** | 3 | unit/native-recording-screen 3 |
| 103 | `recording-model.ts` | a finished mile guard keeps the mile's label | **1** | 1 | unit/native-recording-screen 1 |
| 104 | `recording-model.ts` | the mile guard's label names the last full mile | **1** | 3 | unit/native-recording-screen 3 |
| 105 | `recording-model.ts` | a guard with no pace reads nothing | **1** | 3 | unit/native-recording-screen 3 |
| 106 | `recording-model.ts` | a guard with no pace still places its mark | **1** | 2 | unit/native-recording-screen 2 |
| 107 | `recording-model.ts` | the target's place is the ceiling's | **1** | 1 | unit/native-recording-screen 1 |
| 108 | `recording-model.ts` | a guard with no ceiling still places one | **1** | 1 | unit/native-recording-screen 1 |
| 109 | `recording-model.ts` | the ceiling's pace is not shown | **1** | 1 | unit/native-recording-screen 1 |
| 110 | `recording-model.ts` | with no ceiling the fast end still reads Too fast | **1** | 1 | unit/native-recording-screen 1 |
| 111 | `recording-model.ts` | with a ceiling the fast end reads Faster | **1** | 2 | unit/native-recording-screen 2 |
| 112 | `recording-model.ts` | the easy end's word | **1** | 1 | unit/native-recording-screen 1 |
| 113 | `recording-model.ts` | the band's low end is 0 | **1** | 2 | unit/native-recording-screen 2 |
| 114 | `recording-model.ts` | the band's high end is 100 | **1** | 1 | unit/native-recording-screen 1 |
| 115 | `recording-model.ts` | the band's place is not rounded | **1** | 3 | unit/native-recording-screen 3 |
| 116 | `recording-model.ts` | the band runs a minute either side | **1** | 3 | unit/native-recording-screen 3 |
| 117 | `recording-model.ts` | a pace over the target reads minus | **1** | 2 | unit/native-recording-screen 2 |
| 118 | `recording-model.ts` | a pace against the target has unpadded seconds | **1** | 1 | unit/native-recording-screen 1 |
| 119 | `recording-model.ts` | a pace under the target reads with a hyphen | **1** | 2 | unit/native-recording-screen 2 |
| 120 | `recording-model.ts` | a pace on the target reads plus nothing | **1** | 3 | unit/native-recording-screen 3 |
| 121 | `recording-model.ts` | a pace against the target is not rounded | **1** | 4 | unit/native-recording-screen 4 |
| 122 | `recording-model.ts` | Totals only shows beside a ring | **1** | 2 | unit/native-recording-screen 2 |
| 123 | `recording-model.ts` | Totals only never shows | **1** | 1 | unit/native-recording-screen 1 |
| 124 | `recording-model.ts` | the vs heading shows with no target | **1** | 3 | unit/native-recording-screen 3 |
| 125 | `recording-model.ts` | the vs heading names the ceiling | **1** | 1 | unit/native-recording-screen 1 |
| 126 | `recording-model.ts` | a split's name has no number | **1** | 3 | unit/native-recording-screen 3 |
| 127 | `recording-model.ts` | a split's time is its mile | **1** | 4 | unit/native-recording-screen 4 |
| 128 | `recording-model.ts` | a split carries no climb | **1** | 1 | unit/native-recording-screen 1 |
| 129 | `recording-model.ts` | a split reads against the target with no target | **1** | 1 | unit/native-recording-screen 1 |
| 130 | `recording-model.ts` | a split is never marked fast | **1** | 2 | unit/native-recording-screen 2 |
| 131 | `recording-model.ts` | a split at the ceiling is marked fast | **1** | 1 | unit/native-recording-screen 1 |
| 132 | `recording-model.ts` | the live row shows on a finished run | **1** | 1 | unit/native-recording-screen 1 |
| 133 | `recording-model.ts` | the live row goes while paused | **1** | 1 | unit/native-recording-screen 1 |
| 134 | `recording-model.ts` | the live row shows from the first metre | **1** | 1 | unit/native-recording-screen 1 |
| 135 | `recording-model.ts` | the live row names the last full mile | **1** | 2 | unit/native-recording-screen 2 |
| 136 | `recording-model.ts` | the live row's miles have no unit | **1** | 2 | unit/native-recording-screen 2 |
| 137 | `recording-model.ts` | the live row never says Paused | **1** | 1 | unit/native-recording-screen 1 |
| 138 | `recording-model.ts` | the live row's pace has no word | **1** | 1 | unit/native-recording-screen 1 |
| 139 | `recording-model.ts` | the live row is not marked live | **1** | 2 | unit/native-recording-screen 2 |
| 140 | `recording-model.ts` | the live row's progress is not its share of the mile | **1** | 2 | unit/native-recording-screen 2 |
| 141 | `recording-model.ts` | a finished run has no last part row | **1** | 4 | unit/native-recording-screen 4 |
| 142 | `recording-model.ts` | the last part row shows while the run goes | **1** | 2 | unit/native-recording-screen 2 |
| 143 | `recording-model.ts` | the last part row is named as a mile | **1** | 1 | unit/native-recording-screen 1 |
| 144 | `recording-model.ts` | the last part row is not quiet | **1** | 1 | unit/native-recording-screen 1 |
| 145 | `recording-model.ts` | the climb is not read | **1** | 1 | unit/native-recording-screen 1 |
| 146 | `recording-model.ts` | the cadence is not read | **1** | 1 | unit/native-recording-screen 1 |
| 147 | `recording-model.ts` | the steps are not read | **1** | 1 | unit/native-recording-screen 1 |
| 148 | `recording-model.ts` | a summary with no Save tells the athlete to save | **1** | 1 | unit/native-recording-screen 1 |
| 149 | `recording-model.ts` | a run with no dose is told its time fills in | **1** | 1 | unit/native-recording-screen 1 |
| 150 | `recording-model.ts` | the dose is never said to be done | **1** | 1 | unit/native-recording-screen 1 |
| 151 | `recording-model.ts` | the dose is said to be done from the start | **1** | 1 | unit/native-recording-screen 1 |
| 152 | `recording-model.ts` | before Start the coach is quiet | **1** | 1 | unit/native-recording-screen 1 |
| 153 | `recording-model.ts` | a run by reps is offered Save | **1** | 1 | unit/native-recording-screen 1 |
| 154 | `recording-model.ts` | Start is never off | **1** | 2 | unit/native-recording-screen 2 |
| 155 | `recording-model.ts` | Start is off when ready | **1** | 1 | unit/native-recording-screen 1 |
| 156 | `recording-model.ts` | the summary is not marked finished | **1** | 1 | unit/native-recording-screen 1 |
| 157 | `recording-model.ts` | Save names no day | **1** | 2 | unit/native-recording-screen 2 |
| 158 | `recording-model.ts` | while recording Finish comes first | **1** | 1 | unit/native-recording-screen 1 |
| 159 | `recording-model.ts` | while paused Resume comes first | **1** | 1 | unit/native-recording-screen 1 |
| 160 | `recording-model.ts` | the summary's Save comes first | **2** | 6 | integration/native-recording-screen 1, unit/native-recording-screen 5 |
| 161 | `recording-model.ts` | the summary has no Share | **2** | 6 | integration/native-recording-screen 1, unit/native-recording-screen 5 |
| 162 | `recording-model.ts` | the words: Totals only's note | **1** | 1 | unit/native-recording-screen 1 |
| 163 | `recording-model.ts` | the words: the splits' empty line | **1** | 1 | unit/native-recording-screen 1 |
| 164 | `recording-model.ts` | the words: Effort, not set | **1** | 1 | unit/native-recording-screen 1 |
| 165 | `recording-model.ts` | the words: the slider's ends | **1** | 1 | unit/native-recording-screen 1 |
| 166 | `recording-model.ts` | the words: the slider's label | **1** | 1 | unit/native-recording-screen 1 |
| 167 | `recording-model.ts` | the words: a button's label | **1** | 1 | unit/native-recording-screen 1 |
| 168 | `recording-model.ts` | the words: a day's name | **1** | 2 | unit/native-recording-screen 2 |
| 169 | `record-writes.ts` | the key's name | **1** | 4 | unit/native-recording-screen 4 |
| 170 | `record-writes.ts` | a kept run with no id reads as one | **1** | 1 | unit/native-recording-screen 1 |
| 171 | `record-writes.ts` | a kept run whose id is not text reads as one | **1** | 1 | unit/native-recording-screen 1 |
| 172 | `record-writes.ts` | a kept run with no program reads as one | **1** | 1 | unit/native-recording-screen 1 |
| 173 | `record-writes.ts` | a kept run whose week is text reads as one | **1** | 1 | unit/native-recording-screen 1 |
| 174 | `record-writes.ts` | a kept run with no day reads as one | **1** | 1 | unit/native-recording-screen 1 |
| 175 | `record-writes.ts` | keeping the same run writes again | **1** | 1 | unit/native-recording-screen 1 |
| 176 | `record-writes.ts` | another run on the same day is not kept | **1** | 2 | unit/native-recording-screen 2 |
| 177 | `record-writes.ts` | the same run in another program is not kept | **1** | 1 | unit/native-recording-screen 1 |
| 178 | `record-writes.ts` | the same run in another week is not kept | **1** | 1 | unit/native-recording-screen 1 |
| 179 | `record-writes.ts` | the same run on another day is not kept | **1** | 1 | unit/native-recording-screen 1 |
| 180 | `record-writes.ts` | what is kept has no day | **2** | 14 | integration/native-recording-screen 1, unit/native-recording-screen 13 |
| 181 | `record-writes.ts` | clearing nothing writes a removal | **1** | 1 | unit/native-recording-screen 1 |
| 182 | `record-writes.ts` | clearing removes nothing | **2** | 6 | integration/native-recording-screen 1, unit/native-recording-screen 5 |
| 183 | `record-writes.ts` | a kept run is every program's | **1** | 1 | unit/native-recording-screen 1 |
| 184 | `record-writes.ts` | a kept run is every week's | **1** | 1 | unit/native-recording-screen 1 |
| 185 | `record-writes.ts` | a kept run is every day's | **1** | 2 | unit/native-recording-screen 2 |
| 186 | `record-writes.ts` | at launch junk is left in the store | **1** | 1 | unit/native-recording-screen 1 |
| 187 | `record-writes.ts` | at launch a run whose program is gone stays kept | **1** | 1 | unit/native-recording-screen 1 |
| 188 | `record-writes.ts` | at launch a run whose file is gone stays kept | **1** | 1 | unit/native-recording-screen 1 |
| 189 | `record-writes.ts` | at launch a late answer lets go of a newer run | **1** | 1 | unit/native-recording-screen 1 |
| 190 | `record-writes.ts` | at launch every kept run is let go | **1** | 2 | unit/native-recording-screen 2 |
| 191 | `record-writes.ts` | Save reads the engine's dose alone, not the hand log's | **1** | 1 | integration/native-recording-screen 1 |
| 192 | `record-writes.ts` | Save writes a run with nothing to log | **1** | 2 | integration/native-recording-screen 2 |
| 193 | `record-writes.ts` | Save leaves a swapped day on its other sport | **1** | 1 | integration/native-recording-screen 1 |
| 194 | `record-writes.ts` | Save leaves the form's fields as they were | **1** | 11 | integration/native-recording-screen 11 |
| 195 | `record-writes.ts` | Save stores the slider's start as the effort | **1** | 3 | integration/native-recording-screen 3 |
| 196 | `record-writes.ts` | Save never stores the effort | **1** | 2 | integration/native-recording-screen 2 |
| 197 | `record-writes.ts` | Save stores another effort than the one set | **1** | 2 | integration/native-recording-screen 2 |
| 198 | `record-writes.ts` | Save drops the day's note | **1** | 1 | integration/native-recording-screen 1 |
| 199 | `record-writes.ts` | Save credits the run to another sport | **1** | 6 | integration/native-recording-screen 6 |
| 200 | `record-writes.ts` | Save is a draft, not a commit | **1** | 11 | integration/native-recording-screen 11 |
| 201 | `record-writes.ts` | Save derives nothing | **1** | 6 | integration/native-recording-screen 6 |
| 202 | `record-writes.ts` | Save does not name the run's file | **1** | 9 | integration/native-recording-screen 9 |
| 203 | `sheet-writes.ts` | the run's file id is not kept through a later edit | **1** | 2 | integration/native-recording-screen 2 |
| 204 | `sheet-writes.ts` | Save's file id is not written | **1** | 9 | integration/native-recording-screen 9 |
| 205 | `sheet-writes.ts` | an older id wins over the one Save names | **1** | 1 | integration/native-recording-screen 1 |
| 206 | `sheet-writes.ts` | the file id never reaches the entry | **1** | 9 | integration/native-recording-screen 9 |
| 207 | `sheet-writes.ts` | a swap leaves the file id on the entry | **1** | 1 | integration/native-recording-screen 1 |
| 208 | `sheet-writes.ts` | a swap drops the file id | **1** | 1 | integration/native-recording-screen 1 |
| 209 | `sheet-writes.ts` | a swap does not park the file id | **1** | 1 | integration/native-recording-screen 1 |
| 210 | `sheet-writes.ts` | the swap back does not bring the file id home | **1** | 1 | integration/native-recording-screen 1 |
| 211 | `recording-rules.ts` | a kept run is read while the module records | **1** | 1 | unit/native-recording-screen 1 |
| 212 | `recording-rules.ts` | a kept run for another day is opened | **1** | 1 | unit/native-recording-screen 1 |
| 213 | `recording-rules.ts` | a kept run is opened with no id on the screen | **1** | 4 | unit/native-recording-screen 4 |
| 214 | `recording-rules.ts` | a kept run is opened with no lines | **1** | 1 | unit/native-recording-screen 1 |
| 215 | `recording-rules.ts` | a kept run is opened under an old message | **1** | 1 | unit/native-recording-screen 1 |
| 216 | `recording-rules.ts` | a kept run whose file is gone stays kept | **1** | 1 | unit/native-recording-screen 1 |
| 217 | `recording-rules.ts` | the card's screen does not open the recorder | **1** | 4 | unit/native-recording-screen 4 |
| 218 | `recording-rules.ts` | a live run is kept before the module names it | **1** | 1 | unit/native-recording-screen 1 |
| 219 | `recording-rules.ts` | a finished run on the screen is kept again | **1** | 1 | unit/native-recording-screen 1 |
| 220 | `recording-rules.ts` | a live run is never kept | **1** | 2 | unit/native-recording-screen 2 |
| 221 | `recording-rules.ts` | a run is kept under the wrong week | **2** | 8 | integration/native-recording-screen 1, unit/native-recording-screen 7 |
| 222 | `recording-rules.ts` | Minimize lets the run go of its day | **1** | 1 | unit/native-recording-screen 1 |
| 223 | `recording-rules.ts` | Back from a summary keeps the run on its day | **1** | 1 | unit/native-recording-screen 1 |
| 224 | `recording-rules.ts` | Back does not close | **1** | 2 | unit/native-recording-screen 2 |
| 225 | `recording-rules.ts` | Save saves a run still going | **1** | 1 | unit/native-recording-screen 1 |
| 226 | `recording-rules.ts` | Save with nothing to log says nothing | **1** | 1 | integration/native-recording-screen 1 |
| 227 | `recording-rules.ts` | Save with nothing to log closes | **1** | 1 | integration/native-recording-screen 1 |
| 228 | `recording-rules.ts` | Save with nothing to log does not draw | **1** | 1 | integration/native-recording-screen 1 |
| 229 | `recording-rules.ts` | Save takes the elapsed time | **1** | 1 | integration/native-recording-screen 1 |
| 230 | `recording-rules.ts` | Save drops the effort | **1** | 1 | integration/native-recording-screen 1 |
| 231 | `recording-rules.ts` | a saved run stays kept | **1** | 1 | integration/native-recording-screen 1 |
| 232 | `recording-rules.ts` | Save does not close | **1** | 1 | integration/native-recording-screen 1 |
| 233 | `recording-rules.ts` | Save's toast names no day | **1** | 1 | integration/native-recording-screen 1 |
| 234 | `recording-rules.ts` | Save does not say which day was logged | **1** | 1 | integration/native-recording-screen 1 |
| 235 | `recording-rules.ts` | a deleted run stays kept | **1** | 1 | unit/native-recording-screen 1 |
| 236 | `recording-rules.ts` | Delete does not close | **1** | 1 | unit/native-recording-screen 1 |
| 237 | `recording-rules.ts` | Delete is judged as a logged run | **1** | 1 | unit/native-recording-screen 1 |
| 238 | `recording-rules.ts` | Delete does not ask | **1** | 2 | unit/native-recording-screen 2 |
| 239 | `recorder-screen.ts` | the recorder does not tell the screen a run was deleted | **1** | 1 | unit/native-recording-screen 1 |
| 240 | `recording-rules.ts` | the door: the same day's kept run asks the module | **1** | 1 | unit/native-recording-screen 1 |
| 241 | `recording-rules.ts` | the door: another program's day is the same day | **1** | 1 | unit/native-recording-screen 1 |
| 242 | `recording-rules.ts` | the door: another week's day is the same day | **1** | 1 | unit/native-recording-screen 1 |
| 243 | `recording-rules.ts` | the door: another day of the week is the same day | **1** | 1 | unit/native-recording-screen 1 |
| 244 | `recording-rules.ts` | the door: any recording run blocks it | **1** | 1 | unit/native-recording-screen 1 |
| 245 | `recording-rules.ts` | the door: a kept run that is over blocks it | **1** | 1 | unit/native-recording-screen 1 |
| 246 | `recording-rules.ts` | the door: it opens over another day's live run | **1** | 1 | unit/native-recording-screen 1 |
| 247 | `recording-rules.ts` | the door: it says so and opens too | **1** | 1 | unit/native-recording-screen 1 |
| 248 | `recording-rules.ts` | the door's words | **1** | 1 | unit/native-recording-screen 1 |
| 249 | `RecordingScreen.tsx` | Back does not go to its rule | **1** | 1 | unit/native-recording-screen 1 |
| 250 | `RecordingScreen.tsx` | Save goes to the recorder's own press | **1** | 1 | unit/native-recording-screen 1 |
| 251 | `RecordingScreen.tsx` | Delete goes to the recorder's own press | **1** | 1 | unit/native-recording-screen 1 |
| 252 | `RecordingScreen.tsx` | Save is handed no effort | **1** | 1 | unit/native-recording-screen 1 |
| 253 | `RecordingScreen.tsx` | Back is drawn on a summary that saves | **1** | 2 | unit/native-recording-screen 2 |
| 254 | `RecordingScreen.tsx` | the chip is drawn with location off | **1** | 1 | unit/native-recording-screen 1 |
| 255 | `RecordingScreen.tsx` | the workout is not drawn above the clock | **1** | 2 | unit/native-recording-screen 2 |
| 256 | `RecordingScreen.tsx` | the guard is not drawn | **1** | 1 | unit/native-recording-screen 1 |
| 257 | `RecordingScreen.tsx` | Totals only is always drawn | **1** | 1 | unit/native-recording-screen 1 |
| 258 | `RecordingScreen.tsx` | the empty splits line shows over rows | **1** | 1 | unit/native-recording-screen 1 |
| 259 | `RecordingScreen.tsx` | the Effort card shows before the run is over | **1** | 1 | unit/native-recording-screen 1 |
| 260 | `RecordingScreen.tsx` | Ran without the phone? is always offered | **1** | 1 | unit/native-recording-screen 1 |
| 261 | `RecordingScreen.tsx` | Ran without the phone? goes nowhere | **1** | 1 | unit/native-recording-screen 1 |
| 262 | `RecordingScreen.tsx` | the screen draws the test bench's view | **1** | 1 | unit/native-recording-screen 1 |
| 263 | `RecordingScreen.tsx` | Save's label is the button's own | **1** | 1 | unit/native-recording-screen 1 |
| 264 | `RecordingScreen.tsx` | a waiting Start can be pressed | **1** | 1 | unit/native-recording-screen 1 |
| 265 | `RecordingScreen.tsx` | the effort starts set | **1** | 1 | unit/native-recording-screen 1 |
| 266 | `RecordingScreen.tsx` | an unset effort reads as 5 | **1** | 1 | unit/native-recording-screen 1 |
| 267 | `RecordingScreen.tsx` | the slider does not set the effort | **1** | 1 | unit/native-recording-screen 1 |
| 268 | `RecordingScreen.tsx` | the run's day has no name | **1** | 1 | unit/native-recording-screen 1 |
| 269 | `RecordingScreen.tsx` | Race Day is not known | **1** | 1 | unit/native-recording-screen 1 |
| 270 | `RecordingScreen.tsx` | the run's dose is not read | **1** | 1 | unit/native-recording-screen 1 |
| 271 | `RecordingScreen.tsx` | the run's kind is not read | **1** | 1 | unit/native-recording-screen 1 |
| 272 | `RecordingScreen.tsx` | Save writes to another day | **1** | 1 | unit/native-recording-screen 1 |
| 273 | `RecordingScreen.tsx` | Save is handed no cardio | **1** | 1 | unit/native-recording-screen 1 |
| 274 | `RecordingScreen.tsx` | a draw does not keep the run with its day | **1** | 1 | unit/native-recording-screen 1 |
| 275 | `RecordingScreen.tsx` | an answer after the screen has gone draws | **1** | 1 | unit/native-recording-screen 1 |
| 276 | `RecordingScreen.tsx` | it opens by the test bench's rule | **1** | 1 | unit/native-recording-screen 1 |
| 277 | `RecordingScreen.tsx` | the run is not read back when the app returns | **1** | 1 | unit/native-recording-screen 1 |
| 278 | `RecordingScreen.tsx` | the channel stays open as it goes | **1** | 1 | unit/native-recording-screen 1 |
| 279 | `RecordingScreen.tsx` | Delete asks no question | **1** | 1 | unit/native-recording-screen 1 |
| 280 | `RecordingScreen.tsx` | the ring is filled from the right | **1** | 1 | unit/native-recording-screen 1 |
| 281 | `RecordingScreen.tsx` | the ring is always full | **1** | 1 | unit/native-recording-screen 1 |
| 282 | `RecordingScreen.tsx` | the ring's size | **1** | 1 | unit/native-recording-screen 1 |
| 283 | `RecordingScreen.tsx` | the clock does not dim | **1** | 1 | unit/native-recording-screen 1 |
| 284 | `RecordingScreen.tsx` | the pill is signal when ready | **1** | 1 | unit/native-recording-screen 1 |
| 285 | `RecordingScreen.tsx` | the pill is quiet when finished | **1** | 1 | unit/native-recording-screen 1 |
| 286 | `RecordingScreen.tsx` | the paused pill is muted | **1** | 1 | unit/native-recording-screen 1 |
| 287 | `RecordingScreen.tsx` | the live dot moves under Reduce Motion | **1** | 1 | unit/native-recording-screen 1 |
| 288 | `RecordingScreen.tsx` | the live row has no dot | **1** | 1 | unit/native-recording-screen 1 |
| 289 | `RecordingScreen.tsx` | a guard with no ceiling draws its ceiling mark | **1** | 1 | unit/native-recording-screen 1 |
| 290 | `RecordingScreen.tsx` | a guard with no pace draws its mark | **1** | 1 | unit/native-recording-screen 1 |
| 291 | `RecordingScreen.tsx` | the size: the clock | **1** | 1 | unit/native-recording-screen 1 |
| 292 | `RecordingScreen.tsx` | the size: the name | **1** | 1 | unit/native-recording-screen 1 |
| 293 | `RecordingScreen.tsx` | the size: Back's pill | **1** | 1 | unit/native-recording-screen 1 |
| 294 | `RecordingScreen.tsx` | the size: a card's corners | **1** | 1 | unit/native-recording-screen 1 |
| 295 | `RecordingScreen.tsx` | the size: the band | **1** | 1 | unit/native-recording-screen 1 |
| 296 | `RecordingScreen.tsx` | the size: a split's row | **1** | 1 | unit/native-recording-screen 1 |
| 297 | `RecordingScreen.tsx` | the size: the glowing button | **1** | 1 | unit/native-recording-screen 1 |
| 298 | `RecordingScreen.tsx` | the size: the outline button | **1** | 1 | unit/native-recording-screen 1 |
| 299 | `RecordingScreen.tsx` | a weight Helvetica Neue does not have | **1** | 2 | unit/native-recording-screen 2 |
| 300 | `RecordingScreen.tsx` | the look: the top row shrinks without Back | **1** | 1 | unit/native-recording-screen 1 |
| 301 | `RecordingScreen.tsx` | the look: the state pill's line | **1** | 1 | unit/native-recording-screen 1 |
| 302 | `RecordingScreen.tsx` | the look: the name in its line | **1** | 1 | unit/native-recording-screen 1 |
| 303 | `RecordingScreen.tsx` | the look: the clock in its line | **1** | 1 | unit/native-recording-screen 1 |
| 304 | `RecordingScreen.tsx` | the look: a figure under its label | **1** | 1 | unit/native-recording-screen 1 |
| 305 | `RecordingScreen.tsx` | the look: under the guard's head | **1** | 1 | unit/native-recording-screen 1 |
| 306 | `RecordingScreen.tsx` | the look: over the guard's line | **1** | 1 | unit/native-recording-screen 1 |
| 307 | `RecordingScreen.tsx` | the look: under the splits' heading | **1** | 1 | unit/native-recording-screen 1 |
| 308 | `RecordingScreen.tsx` | the look: the empty splits line | **1** | 1 | unit/native-recording-screen 1 |
| 309 | `RecordingScreen.tsx` | the look: under the slider's ends | **1** | 1 | unit/native-recording-screen 1 |
| 310 | `RecordingScreen.tsx` | the look: the slider's room | **1** | 1 | unit/native-recording-screen 1 |
| 311 | `RecordOpening.tsx` | Save and Delete's toast lands before the close | **2** | 2 | unit/native-recording-screen 1, unit/native-run-recorder 1 |
| 312 | `RecordOpening.tsx` | Save and Delete close with nothing after | **2** | 2 | unit/native-recording-screen 1, unit/native-run-recorder 1 |
| 313 | `RecordOpening.tsx` | Ran without the phone? opens no hand log | **1** | 1 | unit/native-run-recorder 1 |
| 314 | `RecordOpening.tsx` | the opening draws the test bench's screen | **1** | 1 | unit/native-run-recorder 1 |
| 315 | `ThisWeek.tsx` | Record run carries no cardio | **1** | 1 | unit/native-run-recorder 1 |
| 316 | `App.tsx` | the kept run is not read at launch | **1** | 1 | unit/native-recording-screen 1 |
| 317 | `App.tsx` | Save says no toast | **1** | 1 | unit/native-recording-screen 1 |
| 318 | `App.tsx` | a saved run is not judged for the mile nudge | **1** | 1 | unit/native-recording-screen 1 |
| 319 | `App.tsx` | Record run opens without its door | **2** | 2 | unit/native-pop-ups 1, unit/native-run-recorder 1 |
| 320 | `App.tsx` | the recorder is handed no store | **1** | 1 | unit/native-run-recorder 1 |
| 321 | `SessionSheet.tsx` | the hand log's slider loses its name | **2** | 2 | unit/native-recording-screen 1, unit/native-session-sheet 1 |
| 322 | `SessionSheet.tsx` | the hand log's slider reads Effort | **1** | 1 | unit/native-recording-screen 1 |
| 323 | `RecordingScreen.tsx` | the hand log link reads other words | **1** | 1 | unit/native-recording-screen 1 |
| 324 | `RecordingScreen.tsx` | the hand log link is short of 44 | **1** | 1 | unit/native-recording-screen 1 |
| 325 | `RecordingScreen.tsx` | the hand log link is not underlined | **1** | 1 | unit/native-recording-screen 1 |

- Breaks made: **325** of 325. Let through by every file: **0**.
