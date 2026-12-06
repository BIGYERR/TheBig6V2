# The Expo app's Profile page: a break per rule, and the test files each turns red

Written by `node tests/measure/native-profile_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).

- The fast files, run on each break: `unit/native-profile.test.ts`, `integration/native-profile.test.ts`, `unit/native-bugs-tab.test.ts`, `unit/native-watch-import.test.ts`, `unit/native-this-week.test.ts`, `unit/native-program-list.test.ts`, `unit/native-shell.test.ts`. Unbroken, they hold 261 tests and all pass.
- The page has no sweep: it writes no key of its own, and the start's one write (a pointer that leads to no program, cleared) is held by these files and by the Bugs tab's list.

| # | File | The rule broken | Files red | Tests red | Which |
|---|---|---|---|---|---|
| 1 | `bugs-screen.ts` | the page is named Report a Bug | **1** | 1 | unit/native-profile 1 |
| 2 | `bugs-screen.ts` | the Settings page and its button are named Setting | **1** | 1 | unit/native-profile 1 |
| 3 | `bugs-screen.ts` | the back pill reads Back | **1** | 1 | unit/native-profile 1 |
| 4 | `bugs-screen.ts` | the report's label is the old title | **1** | 1 | unit/native-profile 1 |
| 5 | `bugs-screen.ts` | the group's label reads Testing | **1** | 1 | unit/native-profile 1 |
| 6 | `bugs-screen.ts` | the Bugs words hold a title again | **2** | 2 | unit/native-bugs-tab 1, unit/native-profile 1 |
| 7 | `bugs-screen.ts` | a cold start with no program opens this tab | **3** | 9 | unit/native-bugs-tab 2, unit/native-profile 3, integration/native-profile 4 |
| 8 | `bugs-screen.ts` | a start after a load with no program opens this tab | **3** | 9 | integration/native-profile 4, unit/native-bugs-tab 2, unit/native-profile 3 |
| 9 | `bugs-screen.ts` | every start opens Programs | **3** | 7 | integration/native-profile 3, unit/native-bugs-tab 2, unit/native-profile 2 |
| 10 | `bugs-screen.ts` | every start opens This Week | **3** | 9 | integration/native-profile 4, unit/native-bugs-tab 2, unit/native-profile 3 |
| 11 | `bugs-screen.ts` | a start after a load opens Programs over a program | **3** | 7 | integration/native-profile 3, unit/native-bugs-tab 2, unit/native-profile 2 |
| 12 | `bugs-screen.ts` | the first tab's read clears the pointer itself | **2** | 3 | unit/native-bugs-tab 1, unit/native-profile 2 |
| 13 | `week-screen.ts` | a failed plan change is flagged in Bugs | **4** | 4 | integration/native-profile 1, unit/native-profile 1, unit/native-program-list 1, unit/native-this-week 1 |
| 14 | `week-screen.ts` | a failed plan change is flagged in Settings | **4** | 4 | integration/native-profile 1, unit/native-profile 1, unit/native-program-list 1, unit/native-this-week 1 |
| 15 | `list-screen.ts` | the list's report says today's page's words | **3** | 3 | unit/native-profile 1, unit/native-program-list 1, integration/native-profile 1 |
| 16 | `list-screen.ts` | the list's report says a failed plan change twice | **3** | 3 | integration/native-profile 1, unit/native-profile 1, unit/native-program-list 1 |
| 17 | `marks.tsx` | the person's head is smaller than the icon set's | **1** | 1 | unit/native-profile 1 |
| 18 | `marks.tsx` | the person has no shoulders | **1** | 1 | unit/native-profile 1 |
| 19 | `marks.tsx` | the person is drawn at 20 | **1** | 1 | unit/native-profile 1 |
| 20 | `marks.tsx` | the sliders lose a line | **1** | 1 | unit/native-profile 1 |
| 21 | `marks.tsx` | a slider's knob stands elsewhere | **1** | 1 | unit/native-profile 1 |
| 22 | `marks.tsx` | a slider's line runs whole | **1** | 1 | unit/native-profile 1 |
| 23 | `marks.tsx` | the sliders are drawn at 22 | **1** | 1 | unit/native-profile 1 |
| 24 | `marks.tsx` | the chevron points right | **1** | 1 | unit/native-profile 1 |
| 25 | `marks.tsx` | the chevron is drawn thinner | **1** | 1 | unit/native-profile 1 |
| 26 | `marks.tsx` | the chevron is drawn at 16 | **1** | 1 | unit/native-profile 1 |
| 27 | `marks.tsx` | the bug is back among the marks | **1** | 1 | unit/native-profile 1 |
| 28 | `App.tsx` | the tab reads Bugs | **1** | 2 | unit/native-profile 2 |
| 29 | `App.tsx` | the tab reads Settings | **1** | 1 | unit/native-profile 1 |
| 30 | `App.tsx` | the tab is drawn with the house | **1** | 1 | unit/native-profile 1 |
| 31 | `App.tsx` | the tab's id is renamed in code | **1** | 1 | unit/native-profile 1 |
| 32 | `App.tsx` | the tab opens Programs | **1** | 1 | unit/native-profile 1 |
| 33 | `App.tsx` | the tab is never drawn as on | **1** | 1 | unit/native-profile 1 |
| 34 | `App.tsx` | Profile stands third in the bar | **1** | 1 | unit/native-profile 1 |
| 35 | `App.tsx` | a tap on the tab goes back to Profile | **1** | 1 | unit/native-profile 1 |
| 36 | `Bugs.tsx` | the tab opens on Settings | **2** | 3 | unit/native-bugs-tab 1, unit/native-profile 2 |
| 37 | `Bugs.tsx` | a turn of the page does not reach the state | **1** | 1 | unit/native-profile 1 |
| 38 | `Bugs.tsx` | a turn of the page draws nothing | **1** | 1 | unit/native-profile 1 |
| 39 | `Bugs.tsx` | a turn of the page leaves the field focused | **1** | 1 | unit/native-profile 1 |
| 40 | `Bugs.tsx` | the screen keeps the page itself | **1** | 2 | unit/native-profile 2 |
| 41 | `Bugs.tsx` | the Settings button opens Profile | **1** | 1 | unit/native-profile 1 |
| 42 | `Bugs.tsx` | the Settings button does nothing | **1** | 1 | unit/native-profile 1 |
| 43 | `Bugs.tsx` | the back pill opens Settings | **1** | 1 | unit/native-profile 1 |
| 44 | `Bugs.tsx` | the back pill does nothing | **1** | 1 | unit/native-profile 1 |
| 45 | `Bugs.tsx` | the scroll is not keyed by the page | **1** | 1 | unit/native-profile 1 |
| 46 | `Bugs.tsx` | the scroll is keyed by one word | **1** | 1 | unit/native-profile 1 |
| 47 | `Bugs.tsx` | the top bars stand the other way round | **1** | 3 | unit/native-profile 3 |
| 48 | `Bugs.tsx` | the top bar is always Profile's | **1** | 3 | unit/native-profile 3 |
| 49 | `Bugs.tsx` | the body's halves stand the other way round | **2** | 4 | unit/native-profile 3, unit/native-watch-import 1 |
| 50 | `Bugs.tsx` | the body is always Profile's | **2** | 4 | unit/native-profile 3, unit/native-watch-import 1 |
| 51 | `Bugs.tsx` | Profile's top is named Settings | **2** | 3 | unit/native-bugs-tab 1, unit/native-profile 2 |
| 52 | `Bugs.tsx` | Profile's name is not a header | **1** | 1 | unit/native-profile 1 |
| 53 | `Bugs.tsx` | Profile has no Settings button | **1** | 3 | unit/native-profile 3 |
| 54 | `Bugs.tsx` | the Settings button stands above the name | **1** | 1 | unit/native-profile 1 |
| 55 | `Bugs.tsx` | Settings' top does not measure itself | **1** | 1 | unit/native-profile 1 |
| 56 | `Bugs.tsx` | Settings' top keeps no room for the clock | **1** | 1 | unit/native-profile 1 |
| 57 | `Bugs.tsx` | Settings' top draws no glow | **1** | 1 | unit/native-profile 1 |
| 58 | `Bugs.tsx` | Settings has no back pill | **1** | 3 | unit/native-profile 3 |
| 59 | `Bugs.tsx` | Settings has no name | **1** | 1 | unit/native-profile 1 |
| 60 | `Bugs.tsx` | Settings is named Profile | **1** | 2 | unit/native-profile 2 |
| 61 | `Bugs.tsx` | Settings' name is drawn as Profile's | **1** | 1 | unit/native-profile 1 |
| 62 | `Bugs.tsx` | Settings' name is not a header | **1** | 1 | unit/native-profile 1 |
| 63 | `Bugs.tsx` | Settings' name stands above the back pill | **1** | 1 | unit/native-profile 1 |
| 64 | `Bugs.tsx` | Your watch stands under the intro | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 65 | `Bugs.tsx` | Your watch stands between the label and the report | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 66 | `Bugs.tsx` | Profile has no Report a bug label | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 67 | `Bugs.tsx` | the report's label reads For testing | **2** | 3 | unit/native-profile 2, unit/native-watch-import 1 |
| 68 | `Bugs.tsx` | the report's label is drawn in ink | **1** | 1 | unit/native-profile 1 |
| 69 | `Bugs.tsx` | the report's label is drawn as the intro | **1** | 1 | unit/native-profile 1 |
| 70 | `Bugs.tsx` | the report's label stands under the intro | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 71 | `Bugs.tsx` | Look stands on Profile too | **2** | 3 | unit/native-bugs-tab 1, unit/native-profile 2 |
| 72 | `Bugs.tsx` | Engine stands on Profile too | **2** | 3 | unit/native-bugs-tab 1, unit/native-profile 2 |
| 73 | `Bugs.tsx` | the build's label stands on Profile too | **2** | 3 | unit/native-bugs-tab 1, unit/native-profile 2 |
| 74 | `Bugs.tsx` | the Run recorder stands on Profile too | **2** | 3 | unit/native-bugs-tab 1, unit/native-profile 2 |
| 75 | `Bugs.tsx` | Your watch stands on Settings too | **1** | 2 | unit/native-profile 2 |
| 76 | `Bugs.tsx` | the context note stands on Settings too | **1** | 2 | unit/native-profile 2 |
| 77 | `Bugs.tsx` | the report stands on Settings and not on Profile | **2** | 4 | unit/native-bugs-tab 1, unit/native-profile 3 |
| 78 | `Bugs.tsx` | For testing stands above Look | **1** | 2 | unit/native-profile 2 |
| 79 | `Bugs.tsx` | For testing stands under Engine | **1** | 1 | unit/native-profile 1 |
| 80 | `Bugs.tsx` | For testing stands under the Run recorder | **1** | 1 | unit/native-profile 1 |
| 81 | `Bugs.tsx` | Settings has no For testing label | **1** | 2 | unit/native-profile 2 |
| 82 | `Bugs.tsx` | the group's label reads Report a bug | **1** | 1 | unit/native-profile 1 |
| 83 | `Bugs.tsx` | the Run recorder stands above Engine | **2** | 2 | unit/native-bugs-tab 1, unit/native-profile 1 |
| 84 | `Bugs.tsx` | the build's label stands above Engine | **2** | 2 | unit/native-bugs-tab 1, unit/native-profile 1 |
| 85 | `Bugs.tsx` | Settings' name is set at 40 | **1** | 1 | unit/native-profile 1 |
| 86 | `Bugs.tsx` | Settings' name is set on a line of 42 | **1** | 1 | unit/native-profile 1 |
| 87 | `Bugs.tsx` | Settings' name stands against the back pill | **1** | 1 | unit/native-profile 1 |
| 88 | `Bugs.tsx` | Settings' name is set loose | **1** | 1 | unit/native-profile 1 |
| 89 | `Bugs.tsx` | Settings' name pushes the rows down | **1** | 1 | unit/native-profile 1 |
| 90 | `Bugs.tsx` | Settings' name is set light | **1** | 1 | unit/native-profile 1 |
| 91 | `Bugs.tsx` | the report's label is set at 11 | **1** | 1 | unit/native-profile 1 |
| 92 | `Bugs.tsx` | the report's label has no room above it | **1** | 1 | unit/native-profile 1 |
| 93 | `Bugs.tsx` | the report's label stands 14 from the intro | **1** | 1 | unit/native-profile 1 |
| 94 | `Bugs.tsx` | the report's label is set light | **1** | 1 | unit/native-profile 1 |
| 95 | `profile-parts.tsx` | the Settings button has no name for VoiceOver | **1** | 1 | unit/native-profile 1 |
| 96 | `profile-parts.tsx` | the Settings button is named Profile for VoiceOver | **1** | 1 | unit/native-profile 1 |
| 97 | `profile-parts.tsx` | the Settings button is not a button to VoiceOver | **1** | 1 | unit/native-profile 1 |
| 98 | `profile-parts.tsx` | the Settings button hears no tap | **1** | 1 | unit/native-profile 1 |
| 99 | `profile-parts.tsx` | the Settings button stands on the page's ground | **1** | 1 | unit/native-profile 1 |
| 100 | `profile-parts.tsx` | the Settings button does not sink under a press | **1** | 1 | unit/native-profile 1 |
| 101 | `profile-parts.tsx` | the sliders are drawn muted | **1** | 1 | unit/native-profile 1 |
| 102 | `profile-parts.tsx` | the sliders are drawn at 24 | **1** | 1 | unit/native-profile 1 |
| 103 | `profile-parts.tsx` | the Settings button is drawn with the chevron | **1** | 1 | unit/native-profile 1 |
| 104 | `profile-parts.tsx` | the Settings button is 44 wide | **1** | 1 | unit/native-profile 1 |
| 105 | `profile-parts.tsx` | the Settings button is 44 high | **1** | 1 | unit/native-profile 1 |
| 106 | `profile-parts.tsx` | the Settings button is a rounded square | **1** | 1 | unit/native-profile 1 |
| 107 | `profile-parts.tsx` | the Settings button stands 16 from the right | **1** | 1 | unit/native-profile 1 |
| 108 | `profile-parts.tsx` | the Settings button stands 16 from the foot | **1** | 1 | unit/native-profile 1 |
| 109 | `profile-parts.tsx` | the Settings button stands in the top bar's flow | **1** | 1 | unit/native-profile 1 |
| 110 | `profile-parts.tsx` | the sliders stand at the button's corner | **1** | 1 | unit/native-profile 1 |
| 111 | `profile-parts.tsx` | the back pill is not a button to VoiceOver | **1** | 1 | unit/native-profile 1 |
| 112 | `profile-parts.tsx` | the back pill hears no tap | **1** | 1 | unit/native-profile 1 |
| 113 | `profile-parts.tsx` | the back pill stands on the page's ground | **1** | 1 | unit/native-profile 1 |
| 114 | `profile-parts.tsx` | the back pill does not sink under a press | **1** | 1 | unit/native-profile 1 |
| 115 | `profile-parts.tsx` | the back pill has no chevron | **1** | 1 | unit/native-profile 1 |
| 116 | `profile-parts.tsx` | the back pill's chevron stands after its word | **1** | 1 | unit/native-profile 1 |
| 117 | `profile-parts.tsx` | the back pill's chevron is drawn muted | **1** | 1 | unit/native-profile 1 |
| 118 | `profile-parts.tsx` | the back pill's chevron is drawn at 16 | **1** | 1 | unit/native-profile 1 |
| 119 | `profile-parts.tsx` | the back pill reads Settings | **1** | 1 | unit/native-profile 1 |
| 120 | `profile-parts.tsx` | the back pill's word is drawn muted | **1** | 1 | unit/native-profile 1 |
| 121 | `profile-parts.tsx` | the back pill runs the page's width | **1** | 1 | unit/native-profile 1 |
| 122 | `profile-parts.tsx` | the back pill stacks its chevron over its word | **1** | 1 | unit/native-profile 1 |
| 123 | `profile-parts.tsx` | the back pill has 6 between its parts | **1** | 1 | unit/native-profile 1 |
| 124 | `profile-parts.tsx` | the back pill is a rounded box | **1** | 1 | unit/native-profile 1 |
| 125 | `profile-parts.tsx` | the back pill has 11 above and below | **1** | 1 | unit/native-profile 1 |
| 126 | `profile-parts.tsx` | the back pill has 14 at its left | **1** | 1 | unit/native-profile 1 |
| 127 | `profile-parts.tsx` | the back pill has 8 at its right | **1** | 1 | unit/native-profile 1 |
| 128 | `profile-parts.tsx` | the back pill's word is set at 13 | **1** | 1 | unit/native-profile 1 |
| 129 | `profile-parts.tsx` | the back pill's word is set light | **1** | 1 | unit/native-profile 1 |
| 130 | `profile-parts.tsx` | the group's label is drawn in ink | **1** | 1 | unit/native-profile 1 |
| 131 | `profile-parts.tsx` | the group's label draws another word | **1** | 1 | unit/native-profile 1 |
| 132 | `profile-parts.tsx` | the group's label is set at 13 | **1** | 1 | unit/native-profile 1 |
| 133 | `profile-parts.tsx` | the group's label is set light | **1** | 1 | unit/native-profile 1 |
| 134 | `profile-parts.tsx` | the group's label is set tight | **1** | 1 | unit/native-profile 1 |
| 135 | `profile-parts.tsx` | the group's label is not in capitals | **1** | 1 | unit/native-profile 1 |
| 136 | `profile-parts.tsx` | the group's label has no room above it | **1** | 1 | unit/native-profile 1 |
| 137 | `profile-parts.tsx` | the group's label has no room under its words | **1** | 1 | unit/native-profile 1 |
| 138 | `profile-parts.tsx` | a press sinks nothing | **1** | 1 | unit/native-profile 1 |
| 139 | `profile-parts.tsx` | the parts keep the page themselves | **1** | 1 | unit/native-profile 1 |
| 140 | `YourWatch.tsx` | the card stands on the page's ground | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 141 | `YourWatch.tsx` | the card has no name for VoiceOver | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 142 | `YourWatch.tsx` | the card is a row with a rule above | **2** | 3 | unit/native-profile 2, unit/native-watch-import 1 |
| 143 | `YourWatch.tsx` | the card's label is drawn in ink | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 144 | `YourWatch.tsx` | the card has a title over its line | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 145 | `YourWatch.tsx` | the card has a green dot before its line | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 146 | `YourWatch.tsx` | the card's line is drawn in ink | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 147 | `YourWatch.tsx` | the card's line is not read out when it changes | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 148 | `YourWatch.tsx` | the card's line stands above its label | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 149 | `YourWatch.tsx` | the card's button stands above the runs | **2** | 3 | unit/native-profile 2, unit/native-watch-import 1 |
| 150 | `YourWatch.tsx` | the card's button is not a button to VoiceOver | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 151 | `YourWatch.tsx` | the card's button does not sink under a press | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 152 | `YourWatch.tsx` | the card's button word is drawn muted | **2** | 2 | unit/native-profile 1, unit/native-watch-import 1 |
| 153 | `YourWatch.tsx` | the card is drawn with the rows' parts | **1** | 1 | unit/native-profile 1 |
| 154 | `YourWatch.tsx` | the card has 12 at its corners | **1** | 1 | unit/native-profile 1 |
| 155 | `YourWatch.tsx` | the card has 20 inside | **1** | 1 | unit/native-profile 1 |
| 156 | `YourWatch.tsx` | the card has 14 between its parts | **1** | 1 | unit/native-profile 1 |
| 157 | `YourWatch.tsx` | the card's label is not in capitals | **1** | 1 | unit/native-profile 1 |
| 158 | `YourWatch.tsx` | the card's label is set at 13 | **1** | 1 | unit/native-profile 1 |
| 159 | `YourWatch.tsx` | the card's label is set tight | **1** | 1 | unit/native-profile 1 |
| 160 | `YourWatch.tsx` | the card's line is set at 12 | **1** | 1 | unit/native-profile 1 |
| 161 | `YourWatch.tsx` | the card's line is set on a line of 20 | **1** | 1 | unit/native-profile 1 |
| 162 | `YourWatch.tsx` | the card's button runs the card's width | **1** | 1 | unit/native-profile 1 |
| 163 | `YourWatch.tsx` | the card's button is a rounded box | **1** | 1 | unit/native-profile 1 |
| 164 | `YourWatch.tsx` | the card's button has 10 above and below | **1** | 1 | unit/native-profile 1 |
| 165 | `YourWatch.tsx` | the card's button has 14 at its sides | **1** | 1 | unit/native-profile 1 |
| 166 | `YourWatch.tsx` | the card's button word is set at 14 | **1** | 1 | unit/native-profile 1 |
| 167 | `YourWatch.tsx` | the card's button word is set light | **1** | 1 | unit/native-profile 1 |

- Breaks made: **167** of 167. Let through by every file: **0**.
