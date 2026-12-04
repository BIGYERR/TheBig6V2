# The Expo app's live bar: a break per rule, and the test files each turns red

Written by `node tests/measure/native-live-bar_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).

- The fast files, run on each break: `unit/native-live-bar.test.ts`, `integration/native-live-bar.test.ts`, `unit/native-recording-screen.test.ts`, `unit/native-run-recorder.test.ts`, `unit/native-shell.test.ts`. Unbroken, they hold 206 tests and all pass.
- The bar has no sweep: it stores nothing, and the run's own writes are the recording screen's (tests/measure/native-recording-screen_breaks.md).

| # | File | The rule broken | Files red | Tests red | Which |
|---|---|---|---|---|---|
| 1 | `live-run.ts` | the bar is 50 high | **1** | 4 | unit/native-live-bar 4 |
| 2 | `live-run.ts` | the bar's corners are 24 | **1** | 2 | unit/native-live-bar 2 |
| 3 | `live-run.ts` | the bar stands 10 above the tab bar | **1** | 4 | unit/native-live-bar 4 |
| 4 | `live-run.ts` | the bar's sides are 16 from the edges | **1** | 2 | unit/native-live-bar 2 |
| 5 | `live-run.ts` | the bar is 14 inside on the left | **1** | 1 | unit/native-live-bar 1 |
| 6 | `live-run.ts` | the bar is 18 inside on the right | **1** | 1 | unit/native-live-bar 1 |
| 7 | `live-run.ts` | the bar's halves stand 8 apart | **1** | 1 | unit/native-live-bar 1 |
| 8 | `live-run.ts` | the dot is 8 across | **1** | 1 | unit/native-live-bar 1 |
| 9 | `live-run.ts` | the left half's parts stand 8 apart | **1** | 1 | unit/native-live-bar 1 |
| 10 | `live-run.ts` | the chevron stands 8 from the time | **1** | 1 | unit/native-live-bar 1 |
| 11 | `live-run.ts` | the bar comes in over 300 ms | **1** | 1 | unit/native-live-bar 1 |
| 12 | `live-run.ts` | the bar comes in from 16 below | **1** | 1 | unit/native-live-bar 1 |
| 13 | `live-run.ts` | the bar comes in on CSS ease | **1** | 1 | unit/native-live-bar 1 |
| 14 | `live-run.ts` | the dot pulses every second | **1** | 1 | unit/native-live-bar 1 |
| 15 | `live-run.ts` | the dot pulses to half | **1** | 1 | unit/native-live-bar 1 |
| 16 | `live-run.ts` | a press scales the bar to 0.95 | **1** | 1 | unit/native-live-bar 1 |
| 17 | `live-run.ts` | the tab bar is taken as 70 high | **1** | 1 | unit/native-live-bar 1 |
| 18 | `live-run.ts` | the bar's room is its height alone | **1** | 2 | unit/native-live-bar 2 |
| 19 | `live-run.ts` | a tab makes room with no bar | **1** | 2 | unit/native-live-bar 2 |
| 20 | `live-run.ts` | a tab makes no room for the bar | **1** | 2 | unit/native-live-bar 2 |
| 21 | `live-run.ts` | the room is made when the bar is gone | **1** | 2 | unit/native-live-bar 2 |
| 22 | `live-run.ts` | Recording reads Live | **2** | 6 | integration/native-live-bar 1, unit/native-live-bar 5 |
| 23 | `live-run.ts` | Paused reads On hold | **1** | 4 | unit/native-live-bar 4 |
| 24 | `live-run.ts` | the label and the button open with other words | **2** | 5 | integration/native-live-bar 1, unit/native-live-bar 4 |
| 25 | `live-run.ts` | the marks keep every line | **1** | 3 | unit/native-live-bar 3 |
| 26 | `live-run.ts` | the marks keep every line but the marks | **2** | 5 | integration/native-live-bar 1, unit/native-live-bar 4 |
| 27 | `live-run.ts` | a paused run is not going | **1** | 3 | unit/native-live-bar 3 |
| 28 | `live-run.ts` | a recording run is not going | **2** | 3 | integration/native-live-bar 1, unit/native-live-bar 2 |
| 29 | `live-run.ts` | a finished run is going | **1** | 2 | unit/native-live-bar 2 |
| 30 | `live-run.ts` | a run before Start is going | **1** | 1 | unit/native-live-bar 1 |
| 31 | `live-run.ts` | the bar shows for no paused run | **1** | 5 | unit/native-live-bar 5 |
| 32 | `live-run.ts` | the bar shows for no recording run | **2** | 11 | unit/native-live-bar 10, integration/native-live-bar 1 |
| 33 | `live-run.ts` | the bar shows for a finished run | **1** | 2 | unit/native-live-bar 2 |
| 34 | `live-run.ts` | the bar shows before Start | **1** | 2 | unit/native-live-bar 2 |
| 35 | `live-run.ts` | a recording run reads as paused | **2** | 8 | integration/native-live-bar 1, unit/native-live-bar 7 |
| 36 | `live-run.ts` | the time is the elapsed time, pauses and all | **1** | 6 | unit/native-live-bar 6 |
| 37 | `live-run.ts` | the time takes no clock: it stands at the last mark | **2** | 10 | integration/native-live-bar 1, unit/native-live-bar 9 |
| 38 | `live-run.ts` | the two state words are swapped | **2** | 7 | integration/native-live-bar 1, unit/native-live-bar 6 |
| 39 | `live-run.ts` | the bar always says Recording | **1** | 3 | unit/native-live-bar 3 |
| 40 | `live-run.ts` | the bar drops the run's name | **2** | 3 | integration/native-live-bar 1, unit/native-live-bar 2 |
| 41 | `live-run.ts` | the bar's view never says paused | **1** | 1 | unit/native-live-bar 1 |
| 42 | `live-run.ts` | the label leaves the state out | **2** | 3 | integration/native-live-bar 1, unit/native-live-bar 2 |
| 43 | `live-run.ts` | the label leaves the time out | **2** | 3 | integration/native-live-bar 1, unit/native-live-bar 2 |
| 44 | `live-run.ts` | the label does not open with Back to your run | **2** | 3 | integration/native-live-bar 1, unit/native-live-bar 2 |
| 45 | `live-run.ts` | the bar's time is in minutes alone | **2** | 11 | integration/native-live-bar 1, unit/native-live-bar 10 |
| 46 | `live-run.ts` | the button joins its words with a dash | **1** | 1 | unit/native-live-bar 1 |
| 47 | `live-run.ts` | the button reads no time | **1** | 1 | unit/native-live-bar 1 |
| 48 | `live-run.ts` | the button reads Back to your run on a run that is over | **1** | 1 | unit/native-live-bar 1 |
| 49 | `live-run.ts` | every program's card reads Back to your run | **1** | 1 | unit/native-live-bar 1 |
| 50 | `live-run.ts` | every week's card reads Back to your run | **1** | 1 | unit/native-live-bar 1 |
| 51 | `live-run.ts` | every day's card reads Back to your run | **1** | 1 | unit/native-live-bar 1 |
| 52 | `live-run.ts` | no card reads Back to your run | **1** | 1 | unit/native-live-bar 1 |
| 53 | `live-run.ts` | the bar shows over an open recorder | **1** | 1 | unit/native-live-bar 1 |
| 54 | `live-run.ts` | the bar shows under the test bench | **1** | 1 | unit/native-live-bar 1 |
| 55 | `live-run.ts` | the bar shows with no run going | **1** | 1 | unit/native-live-bar 1 |
| 56 | `live-run.ts` | the bar never shows | **1** | 1 | unit/native-live-bar 1 |
| 57 | `live-run.ts` | the bar's box ignores the home indicator | **1** | 1 | unit/native-live-bar 1 |
| 58 | `live-run.ts` | the bar's box stands on the indicator with no least room | **1** | 1 | unit/native-live-bar 1 |
| 59 | `live-run.ts` | the bar's box stands on the tab bar | **1** | 1 | unit/native-live-bar 1 |
| 60 | `live-run.ts` | the bar's box hangs from its foot | **1** | 1 | unit/native-live-bar 1 |
| 61 | `live-run.ts` | the bar's box takes one side alone | **1** | 1 | unit/native-live-bar 1 |
| 62 | `live-run.ts` | the bar's box starts at the screen's edge | **1** | 1 | unit/native-live-bar 1 |
| 63 | `live-run.ts` | the bar's box has the room's height | **1** | 1 | unit/native-live-bar 1 |
| 64 | `live-run.ts` | the bar ignores the home indicator | **1** | 1 | unit/native-live-bar 1 |
| 65 | `live-run.ts` | the bar stands on the indicator with no least room | **1** | 1 | unit/native-live-bar 1 |
| 66 | `live-run.ts` | the bar stands on the tab bar | **1** | 1 | unit/native-live-bar 1 |
| 67 | `live-run.ts` | a shrunk box is shrunk again | **1** | 2 | unit/native-live-bar 2 |
| 68 | `live-run.ts` | a shrunk box keeps its shrunk size | **1** | 2 | unit/native-live-bar 2 |
| 69 | `live-run.ts` | a shrunk box keeps its shrunk place | **1** | 2 | unit/native-live-bar 2 |
| 70 | `live-run.ts` | a shrunk box is put back about the screen's corner | **1** | 2 | unit/native-live-bar 2 |
| 71 | `live-run.ts` | a box with no width is on the screen | **1** | 1 | unit/native-live-bar 1 |
| 72 | `live-run.ts` | a box with no height is on the screen | **1** | 1 | unit/native-live-bar 1 |
| 73 | `live-run.ts` | a box under the foot is on the screen | **1** | 2 | unit/native-live-bar 2 |
| 74 | `live-run.ts` | a box over the top is on the screen | **1** | 2 | unit/native-live-bar 2 |
| 75 | `live-run.ts` | a box off to the right is on the screen | **1** | 1 | unit/native-live-bar 1 |
| 76 | `live-run.ts` | a box off to the left is on the screen | **1** | 1 | unit/native-live-bar 1 |
| 77 | `live-run.ts` | a box is on the screen only when all of it is | **1** | 1 | unit/native-live-bar 1 |
| 78 | `live-run.ts` | a card's frame takes the bar's corners | **1** | 1 | unit/native-live-bar 1 |
| 79 | `live-run.ts` | the bar's frame takes a card's corners | **1** | 1 | unit/native-live-bar 1 |
| 80 | `live-run.ts` | the bar's frame lifts with the same corners | **1** | 1 | unit/native-live-bar 1 |
| 81 | `live-run.ts` | This Week's size under the recorder is read off the scrim | **1** | 1 | unit/native-live-bar 1 |
| 82 | `live-run.ts` | the recorder waits a second and a half for the card | **1** | 1 | unit/native-live-bar 1 |
| 83 | `live-run.ts` | on another tab the close is never answered | **1** | 1 | unit/native-live-bar 1 |
| 84 | `live-run.ts` | the close is answered more than once | **1** | 2 | unit/native-live-bar 2 |
| 85 | `live-run.ts` | the close waits on the card for ever | **1** | 2 | unit/native-live-bar 2 |
| 86 | `live-run.ts` | the close asks for another day's card | **1** | 1 | unit/native-live-bar 1 |
| 87 | `live-run.ts` | the card's place is taken shrunk | **1** | 1 | unit/native-live-bar 1 |
| 88 | `live-run.ts` | a card off the screen is closed into | **1** | 2 | unit/native-live-bar 2 |
| 89 | `live-run.ts` | the close into a card draws no copy | **1** | 1 | unit/native-live-bar 1 |
| 90 | `live-run.ts` | the card on the screen is never closed into | **1** | 1 | unit/native-live-bar 1 |
| 91 | `live-run.ts` | the program in hand is not read first | **1** | 6 | integration/native-live-bar 6 |
| 92 | `live-run.ts` | whatever program is in hand names the run | **1** | 1 | integration/native-live-bar 1 |
| 93 | `live-run.ts` | any stored program names the run | **1** | 1 | integration/native-live-bar 1 |
| 94 | `live-run.ts` | a stored program with no grid names the run | **1** | 1 | integration/native-live-bar 1 |
| 95 | `live-run.ts` | a day with no run has a name | **1** | 2 | integration/native-live-bar 2 |
| 96 | `live-run.ts` | the run has no name | **1** | 8 | integration/native-live-bar 8 |
| 97 | `live-run.ts` | the run's name is read off another week | **1** | 4 | integration/native-live-bar 4 |
| 98 | `live-run.ts` | a run with no kept day is handed to the bar | **1** | 1 | unit/native-live-bar 1 |
| 99 | `live-run.ts` | a finished run is handed to the bar | **1** | 1 | unit/native-live-bar 1 |
| 100 | `live-run.ts` | the run handed to the bar has no name | **1** | 1 | integration/native-live-bar 1 |
| 101 | `live-run.ts` | the run handed to the bar keeps every line | **1** | 2 | unit/native-live-bar 2 |
| 102 | `live-run.ts` | the module is asked with no run kept | **1** | 1 | unit/native-live-bar 1 |
| 103 | `live-run.ts` | a run the module does not record comes back | **1** | 1 | unit/native-live-bar 1 |
| 104 | `live-run.ts` | another run the module records comes back | **1** | 1 | unit/native-live-bar 1 |
| 105 | `live-run.ts` | the module's run never comes back | **1** | 3 | unit/native-live-bar 3 |
| 106 | `live-run.ts` | a file that cannot be read is never answered | **1** | 1 | unit/native-live-bar 1 |
| 107 | `live-run.ts` | the file read back is not parsed into the run | **1** | 2 | unit/native-live-bar 2 |
| 108 | `live-run.ts` | a Sunday is looked for under its own week's title | **1** | 2 | integration/native-live-bar 2 |
| 109 | `live-run.ts` | every day is looked for under the next title | **1** | 5 | integration/native-live-bar 5 |
| 110 | `live-run.ts` | each day is looked for a column early | **1** | 6 | integration/native-live-bar 6 |
| 111 | `live-run.ts` | the card is drawn with another day picked | **1** | 4 | integration/native-live-bar 4 |
| 112 | `live-run.ts` | the card is drawn as with no recorder | **1** | 2 | integration/native-live-bar 2 |
| 113 | `live-run.ts` | the lift card stands for the run card | **1** | 5 | integration/native-live-bar 5 |
| 114 | `live-run.ts` | the when line is the run card's own label | **1** | 1 | integration/native-live-bar 1 |
| 115 | `live-run.ts` | the recorder opens with no when line | **1** | 4 | integration/native-live-bar 4 |
| 116 | `live-run.ts` | the recorder opens with no name | **1** | 5 | integration/native-live-bar 5 |
| 117 | `live-run.ts` | a run with no card opens with no name | **1** | 1 | integration/native-live-bar 1 |
| 118 | `live-run.ts` | the recorder opens with no workout | **1** | 3 | integration/native-live-bar 3 |
| 119 | `live-run.ts` | the recorder opens with no cardio to save by | **1** | 4 | integration/native-live-bar 4 |
| 120 | `live-run.ts` | the recorder opens on another week | **1** | 3 | integration/native-live-bar 3 |
| 121 | `live-run.ts` | a run whose program is gone opens a recorder | **1** | 1 | integration/native-live-bar 1 |
| 122 | `LiveBar.tsx` | outside the app a tab makes room | **1** | 1 | unit/native-live-bar 1 |
| 123 | `LiveBar.tsx` | the room a tab reads is not the app's | **1** | 1 | unit/native-live-bar 1 |
| 124 | `LiveBar.tsx` | the space is drawn with no bar | **1** | 1 | unit/native-live-bar 1 |
| 125 | `LiveBar.tsx` | the space is half the room | **1** | 1 | unit/native-live-bar 1 |
| 126 | `LiveBar.tsx` | the clock ticks every five seconds | **1** | 1 | unit/native-live-bar 1 |
| 127 | `LiveBar.tsx` | each reader starts a clock of its own | **1** | 1 | unit/native-live-bar 1 |
| 128 | `LiveBar.tsx` | the clock runs on with no reader | **1** | 1 | unit/native-live-bar 1 |
| 129 | `LiveBar.tsx` | a reader gone is still told | **1** | 1 | unit/native-live-bar 1 |
| 130 | `LiveBar.tsx` | the button shows its own words while the run goes | **1** | 1 | unit/native-live-bar 1 |
| 131 | `LiveBar.tsx` | the button shows nothing once the run is over | **1** | 1 | unit/native-live-bar 1 |
| 132 | `LiveBar.tsx` | the bar is drawn for a run that is over | **1** | 1 | unit/native-live-bar 1 |
| 133 | `LiveBar.tsx` | the bar starts clear under Reduce Motion | **1** | 1 | unit/native-live-bar 1 |
| 134 | `LiveBar.tsx` | the bar starts in place with motion on | **1** | 1 | unit/native-live-bar 1 |
| 135 | `LiveBar.tsx` | the bar comes in under Reduce Motion | **1** | 1 | unit/native-live-bar 1 |
| 136 | `LiveBar.tsx` | the bar comes in over its own time | **1** | 1 | unit/native-live-bar 1 |
| 137 | `LiveBar.tsx` | the bar comes in on no curve | **1** | 1 | unit/native-live-bar 1 |
| 138 | `LiveBar.tsx` | the bar does not fade in | **1** | 2 | unit/native-live-bar 2 |
| 139 | `LiveBar.tsx` | the bar does not rise in | **1** | 2 | unit/native-live-bar 2 |
| 140 | `LiveBar.tsx` | the bar is drawn at the screen's foot | **1** | 1 | unit/native-live-bar 1 |
| 141 | `LiveBar.tsx` | the bar falls in from above | **1** | 1 | unit/native-live-bar 1 |
| 142 | `LiveBar.tsx` | the bar takes a card's ground | **1** | 1 | unit/native-live-bar 1 |
| 143 | `LiveBar.tsx` | the bar takes a card's edge | **1** | 1 | unit/native-live-bar 1 |
| 144 | `LiveBar.tsx` | a press leaves the bar its size | **1** | 1 | unit/native-live-bar 1 |
| 145 | `LiveBar.tsx` | the bar is not a button | **1** | 1 | unit/native-live-bar 1 |
| 146 | `LiveBar.tsx` | the bar has no label | **1** | 1 | unit/native-live-bar 1 |
| 147 | `LiveBar.tsx` | a tap on the bar does nothing | **1** | 1 | unit/native-live-bar 1 |
| 148 | `LiveBar.tsx` | the dot stays while paused | **1** | 1 | unit/native-live-bar 1 |
| 149 | `LiveBar.tsx` | the pause mark shows while recording | **1** | 1 | unit/native-live-bar 1 |
| 150 | `LiveBar.tsx` | the dot is the text's colour | **1** | 2 | unit/native-live-bar 2 |
| 151 | `LiveBar.tsx` | the pause mark is the text's colour | **1** | 1 | unit/native-live-bar 1 |
| 152 | `LiveBar.tsx` | the dot pulses under Reduce Motion | **1** | 1 | unit/native-live-bar 1 |
| 153 | `LiveBar.tsx` | the state word is muted | **1** | 1 | unit/native-live-bar 1 |
| 154 | `LiveBar.tsx` | the run's name is the text's colour | **1** | 1 | unit/native-live-bar 1 |
| 155 | `LiveBar.tsx` | the time is muted | **1** | 1 | unit/native-live-bar 1 |
| 156 | `LiveBar.tsx` | a long name wraps | **1** | 1 | unit/native-live-bar 1 |
| 157 | `LiveBar.tsx` | a long name is cut at its head | **1** | 1 | unit/native-live-bar 1 |
| 158 | `LiveBar.tsx` | the bar draws the name where the state stands | **1** | 1 | unit/native-live-bar 1 |
| 159 | `LiveBar.tsx` | the bar draws the state where the time stands | **1** | 1 | unit/native-live-bar 1 |
| 160 | `LiveBar.tsx` | the chevron is the text's colour | **1** | 1 | unit/native-live-bar 1 |
| 161 | `LiveBar.tsx` | the chevron's stroke is 1 | **1** | 1 | unit/native-live-bar 1 |
| 162 | `LiveBar.tsx` | the chevron is 10 by 13 | **1** | 1 | unit/native-live-bar 1 |
| 163 | `LiveBar.tsx` | the chevron points back | **1** | 1 | unit/native-live-bar 1 |
| 164 | `LiveBar.tsx` | the dot pulses under Reduce Motion in its own rule | **1** | 1 | unit/native-live-bar 1 |
| 165 | `LiveBar.tsx` | the dot's halves take the whole time each | **1** | 1 | unit/native-live-bar 1 |
| 166 | `LiveBar.tsx` | the dot pulses on a straight line | **1** | 1 | unit/native-live-bar 1 |
| 167 | `LiveBar.tsx` | the dot pulses to nothing | **1** | 1 | unit/native-live-bar 1 |
| 168 | `LiveBar.tsx` | the dot does not come back | **1** | 1 | unit/native-live-bar 1 |
| 169 | `LiveBar.tsx` | the dot is square | **1** | 1 | unit/native-live-bar 1 |
| 170 | `LiveBar.tsx` | the pause mark's bars are 2 wide | **1** | 1 | unit/native-live-bar 1 |
| 171 | `LiveBar.tsx` | the pause mark is one bar | **1** | 1 | unit/native-live-bar 1 |
| 172 | `LiveBar.tsx` | the bar has no edge | **1** | 1 | unit/native-live-bar 1 |
| 173 | `LiveBar.tsx` | the bar has no shadow | **1** | 1 | unit/native-live-bar 1 |
| 174 | `LiveBar.tsx` | the bar's shadow is the board's own | **1** | 1 | unit/native-live-bar 1 |
| 175 | `LiveBar.tsx` | the bar is square | **1** | 1 | unit/native-live-bar 1 |
| 176 | `LiveBar.tsx` | the bar has no height of its own | **1** | 1 | unit/native-live-bar 1 |
| 177 | `LiveBar.tsx` | the bar's halves stand together | **1** | 1 | unit/native-live-bar 1 |
| 178 | `LiveBar.tsx` | the bar's halves keep no gap | **1** | 1 | unit/native-live-bar 1 |
| 179 | `LiveBar.tsx` | the bar's padding counts its edge twice | **1** | 1 | unit/native-live-bar 1 |
| 180 | `LiveBar.tsx` | the bar's paddings are swapped | **1** | 1 | unit/native-live-bar 1 |
| 181 | `LiveBar.tsx` | the left half does not give way to a long name | **1** | 1 | unit/native-live-bar 1 |
| 182 | `LiveBar.tsx` | the time gives way to a long name | **1** | 1 | unit/native-live-bar 1 |
| 183 | `LiveBar.tsx` | the name does not give way | **1** | 1 | unit/native-live-bar 1 |
| 184 | `LiveBar.tsx` | the state word is 17 | **1** | 1 | unit/native-live-bar 1 |
| 185 | `LiveBar.tsx` | the name is 13 | **1** | 1 | unit/native-live-bar 1 |
| 186 | `LiveBar.tsx` | the time is 15 | **1** | 1 | unit/native-live-bar 1 |
| 187 | `LiveBar.tsx` | the time's figures are not tabular | **1** | 1 | unit/native-live-bar 1 |
| 188 | `LiveBar.tsx` | the bar's sides are the screen's | **1** | 1 | unit/native-live-bar 1 |
| 189 | `LiveBar.tsx` | a press scales the bar by its own number | **1** | 1 | unit/native-live-bar 1 |
| 190 | `BarOpening.tsx` | the bar's recorder moves under Reduce Motion | **1** | 1 | unit/native-live-bar 1 |
| 191 | `BarOpening.tsx` | the bar's recorder never moves | **1** | 1 | unit/native-live-bar 1 |
| 192 | `BarOpening.tsx` | the bar's recorder closes while it opens | **1** | 1 | unit/native-live-bar 1 |
| 193 | `BarOpening.tsx` | the bar's recorder closes twice | **1** | 1 | unit/native-live-bar 1 |
| 194 | `BarOpening.tsx` | the bar's recorder closes where it opened, card or no card | **1** | 1 | unit/native-live-bar 1 |
| 195 | `BarOpening.tsx` | the bar's recorder does not ask where it closes | **1** | 1 | unit/native-live-bar 1 |
| 196 | `BarOpening.tsx` | the bar's recorder stays on the screen once closed | **1** | 1 | unit/native-live-bar 1 |
| 197 | `BarOpening.tsx` | nothing follows the bar's recorder's close | **1** | 1 | unit/native-live-bar 1 |
| 198 | `BarOpening.tsx` | the bar's recorder waits for a motion it does not play | **1** | 1 | unit/native-live-bar 1 |
| 199 | `BarOpening.tsx` | Minimize does not close the bar's recorder | **1** | 1 | unit/native-live-bar 1 |
| 200 | `BarOpening.tsx` | Save and Delete's toast lands before the bar's recorder closes | **1** | 1 | unit/native-live-bar 1 |
| 201 | `BarOpening.tsx` | Save and Delete close the bar's recorder with nothing after | **1** | 1 | unit/native-live-bar 1 |
| 202 | `BarOpening.tsx` | the bar's recorder opens with a card's copy over it | **1** | 1 | unit/native-live-bar 1 |
| 203 | `BarOpening.tsx` | the bar's recorder draws no copy as it closes into a card | **1** | 1 | unit/native-live-bar 1 |
| 204 | `BarOpening.tsx` | the bar's recorder starts on a card | **1** | 1 | unit/native-live-bar 1 |
| 205 | `BarOpening.tsx` | the bar's recorder opens out of a card's ground | **1** | 2 | unit/native-live-bar 2 |
| 206 | `BarOpening.tsx` | the bar's recorder closes into a card on the bar's ground | **1** | 2 | unit/native-live-bar 2 |
| 207 | `BarOpening.tsx` | the bar's recorder's fill ends on a card's ground | **1** | 1 | unit/native-live-bar 1 |
| 208 | `BarOpening.tsx` | the bar's recorder's fill opens from the screen's ground | **1** | 1 | unit/native-live-bar 1 |
| 209 | `BarOpening.tsx` | the bar's recorder's frames are the deck's, corners and all | **1** | 1 | unit/native-live-bar 1 |
| 210 | `BarOpening.tsx` | taps land on the bar's recorder while it moves | **1** | 1 | unit/native-live-bar 1 |
| 211 | `BarOpening.tsx` | the bar's recorder lifts and never opens | **1** | 1 | unit/native-live-bar 1 |
| 212 | `RecordingScreen.tsx` | Minimize tells the app of no run | **1** | 1 | unit/native-live-bar 1 |
| 213 | `RecordingScreen.tsx` | Minimize does not tell the app | **1** | 1 | unit/native-live-bar 1 |
| 214 | `RecordingScreen.tsx` | Minimize tells the app after it closes | **1** | 1 | unit/native-live-bar 1 |
| 215 | `RecordingScreen.tsx` | Save and Delete leave the app its run | **1** | 1 | unit/native-live-bar 1 |
| 216 | `RecordingScreen.tsx` | Save and Delete hand the app the run's lines | **1** | 1 | unit/native-live-bar 1 |
| 217 | `RecordingScreen.tsx` | the screen tells nobody | **1** | 1 | unit/native-live-bar 1 |
| 218 | `recording-rules.ts` | a summary's lines are handed over | **1** | 1 | unit/native-live-bar 1 |
| 219 | `recording-rules.ts` | a run the module has not named is handed over | **1** | 1 | unit/native-live-bar 1 |
| 220 | `recording-rules.ts` | Minimize hands over no lines | **1** | 1 | unit/native-live-bar 1 |
| 221 | `App.tsx` | the app shows the bar over the recorder a card opened | **1** | 1 | unit/native-live-bar 1 |
| 222 | `App.tsx` | the app shows the bar over the recorder the bar opened | **1** | 1 | unit/native-live-bar 1 |
| 223 | `App.tsx` | the app shows the bar under the bench | **1** | 1 | unit/native-live-bar 1 |
| 224 | `App.tsx` | the module is asked of no run | **1** | 1 | unit/native-live-bar 1 |
| 225 | `App.tsx` | the module's run is named with no program in hand | **1** | 1 | unit/native-live-bar 1 |
| 226 | `App.tsx` | the app does not ask as the shell is built or the bench closes | **1** | 1 | unit/native-live-bar 1 |
| 227 | `App.tsx` | the app holds its run under the open bench | **1** | 1 | unit/native-live-bar 1 |
| 228 | `App.tsx` | the app asks while the bench is open, not as it closes | **1** | 1 | unit/native-live-bar 1 |
| 229 | `App.tsx` | the app does not ask on its return to the front | **1** | 1 | unit/native-live-bar 1 |
| 230 | `App.tsx` | the app asks as it leaves the front | **1** | 1 | unit/native-live-bar 1 |
| 231 | `App.tsx` | the tabs are told of no room | **1** | 2 | unit/native-live-bar 2 |
| 232 | `App.tsx` | the tabs are told of the room with no bar | **1** | 2 | unit/native-live-bar 2 |
| 233 | `App.tsx` | the cards are told of no run | **1** | 2 | unit/native-live-bar 2 |
| 234 | `App.tsx` | the recorder's run is dropped as it minimizes | **1** | 2 | unit/native-live-bar 2 |
| 235 | `App.tsx` | the recorder's run is named with no program in hand | **1** | 2 | unit/native-live-bar 2 |
| 236 | `App.tsx` | the screens are not told a new run | **1** | 1 | unit/native-live-bar 1 |
| 237 | `App.tsx` | the bar's recorder says no toast | **1** | 1 | unit/native-live-bar 1 |
| 238 | `App.tsx` | a run saved from the bar's recorder is not judged for the mile nudge | **1** | 1 | unit/native-live-bar 1 |
| 239 | `App.tsx` | a tap on the bar opens nothing | **1** | 1 | unit/native-live-bar 1 |
| 240 | `App.tsx` | the bar opens its recorder with no program in hand | **1** | 1 | unit/native-live-bar 1 |
| 241 | `App.tsx` | the bar is not drawn | **1** | 1 | unit/native-live-bar 1 |
| 242 | `App.tsx` | the bar is drawn whether it shows or not | **1** | 1 | unit/native-live-bar 1 |
| 243 | `App.tsx` | the bar is drawn at the screen's foot by the app | **1** | 1 | unit/native-live-bar 1 |
| 244 | `App.tsx` | the bar ignores Reduce Motion | **1** | 1 | unit/native-live-bar 1 |
| 245 | `App.tsx` | the bar's tap is not the opening | **1** | 1 | unit/native-live-bar 1 |
| 246 | `App.tsx` | the bar is drawn again over the pop-ups | **1** | 2 | unit/native-live-bar 2 |
| 247 | `App.tsx` | the bar's recorder opens out of the screen's corner | **1** | 1 | unit/native-live-bar 1 |
| 248 | `App.tsx` | the bar's recorder is never taken away | **1** | 2 | unit/native-live-bar 2 |
| 249 | `App.tsx` | the bar's recorder ignores Reduce Motion | **1** | 1 | unit/native-live-bar 1 |
| 250 | `App.tsx` | This Week is asked for the card from every tab | **1** | 1 | unit/native-live-bar 1 |
| 251 | `App.tsx` | This Week is never asked for the card | **1** | 1 | unit/native-live-bar 1 |
| 252 | `App.tsx` | the card is asked for under another day | **1** | 1 | unit/native-live-bar 1 |
| 253 | `App.tsx` | the card's place is put back by no scale | **1** | 1 | unit/native-live-bar 1 |
| 254 | `App.tsx` | what follows the bar's recorder is dropped | **1** | 1 | unit/native-live-bar 1 |
| 255 | `App.tsx` | the toast lies across the bar | **1** | 1 | unit/native-live-bar 1 |
| 256 | `App.tsx` | the screens are told by nobody | **1** | 1 | unit/native-live-bar 1 |
| 257 | `ThisWeek.tsx` | This Week makes no room for the bar | **1** | 1 | unit/native-live-bar 1 |
| 258 | `ThisWeek.tsx` | This Week's own room is 80 | **1** | 1 | unit/native-live-bar 1 |
| 259 | `ThisWeek.tsx` | This Week answers for another program's card | **1** | 1 | unit/native-live-bar 1 |
| 260 | `ThisWeek.tsx` | This Week answers for another week's card | **1** | 1 | unit/native-live-bar 1 |
| 261 | `ThisWeek.tsx` | This Week answers for another day's card | **1** | 1 | unit/native-live-bar 1 |
| 262 | `ThisWeek.tsx` | This Week answers with no card for the run's own day | **1** | 1 | unit/native-live-bar 1 |
| 263 | `ThisWeek.tsx` | This Week keeps a card that is no longer drawn | **1** | 1 | unit/native-live-bar 1 |
| 264 | `ThisWeek.tsx` | This Week answers once it is gone | **1** | 1 | unit/native-live-bar 1 |
| 265 | `ThisWeek.tsx` | the lift card reads Back to your run | **1** | 1 | unit/native-live-bar 1 |
| 266 | `ThisWeek.tsx` | the cards are not told of the run | **1** | 1 | unit/native-live-bar 1 |
| 267 | `ThisWeek.tsx` | the cards leave their place nowhere | **1** | 1 | unit/native-live-bar 1 |
| 268 | `ThisWeek.tsx` | the day's cards are told nothing | **1** | 1 | unit/native-live-bar 1 |
| 269 | `ThisWeek.tsx` | a copy of the card reads Back to your run | **1** | 1 | unit/native-live-bar 1 |
| 270 | `ThisWeek.tsx` | a copy of the card leaves its place | **1** | 1 | unit/native-live-bar 1 |
| 271 | `ThisWeek.tsx` | the lift card leaves its place for the run's | **1** | 1 | unit/native-live-bar 1 |
| 272 | `ThisWeek.tsx` | the card's place is taken with no size | **1** | 1 | unit/native-live-bar 1 |
| 273 | `ThisWeek.tsx` | the card's place is its left for its top | **1** | 1 | unit/native-live-bar 1 |
| 274 | `ThisWeek.tsx` | the hand log's button reads Back to your run | **1** | 1 | unit/native-live-bar 1 |
| 275 | `ThisWeek.tsx` | a sunk button reads Back to your run | **1** | 1 | unit/native-live-bar 1 |
| 276 | `ThisWeek.tsx` | the card's button never reads Back to your run | **1** | 1 | unit/native-live-bar 1 |
| 277 | `ThisWeek.tsx` | the button falls back to nothing | **1** | 1 | unit/native-live-bar 1 |
| 278 | `Programs.tsx` | Programs makes no room for the bar | **1** | 1 | unit/native-live-bar 1 |
| 279 | `Progress.tsx` | Progress makes no room for the bar | **1** | 1 | unit/native-live-bar 1 |
| 280 | `Bugs.tsx` | Bugs makes no room for the bar | **1** | 1 | unit/native-live-bar 1 |

- Breaks made: **280** of 280. Let through by every file: **0**.
