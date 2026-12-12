# The Expo app's liquid tab bar and its presses: a break per rule, and the test files each turns red

Written by `node tests/measure/native-tab-bar_breaks.mjs` (read-only here; each break is made in a copy of the tree and put back).

- The fast files, run on each break: `unit/native-tab-bar.test.ts`, `unit/native-profile.test.ts`, `unit/native-live-bar.test.ts`, `unit/native-look.test.ts`, `unit/native-shell.test.ts`. Unbroken, they hold 185 tests and all pass.
- The bar writes no key, so there is no sweep.

| # | File | The rule broken | Files red | Tests red | Which |
|---|---|---|---|---|---|
| 1 | `glide.ts` | the leading edge's stiffness is 250, not 260 | **1** | 2 | unit/native-tab-bar 2 |
| 2 | `glide.ts` | the leading edge's damping is 22, not 23 | **1** | 3 | unit/native-tab-bar 3 |
| 3 | `glide.ts` | the trailing edge's stiffness is 150, not 140 | **1** | 3 | unit/native-tab-bar 3 |
| 4 | `glide.ts` | the trailing edge's damping is 20, not 21 | **1** | 3 | unit/native-tab-bar 3 |
| 5 | `glide.ts` | held, the springs are 2.5 times stiffer, not 2.6 | **1** | 2 | unit/native-tab-bar 2 |
| 6 | `glide.ts` | held, the pill stands 4% taller, not 8% | **1** | 2 | unit/native-tab-bar 2 |
| 7 | `glide.ts` | the pill thins to 0.8, not 0.84 | **1** | 2 | unit/native-tab-bar 2 |
| 8 | `glide.ts` | the pill swells to 1.08, not 1.04 | **1** | 2 | unit/native-tab-bar 2 |
| 9 | `glide.ts` | a tab's share is over 0.7 of its width, not three quarters | **1** | 2 | unit/native-tab-bar 2 |
| 10 | `glide.ts` | a finger grabs past 6, not 8 | **1** | 2 | unit/native-tab-bar 2 |
| 11 | `glide.ts` | the rubber band reaches 30, not 26 | **1** | 3 | unit/native-tab-bar 3 |
| 12 | `glide.ts` | the rubber band's length is 80, not 90 | **1** | 3 | unit/native-tab-bar 3 |
| 13 | `glide.ts` | the release reads 0.2 s of velocity, not 0.12 | **1** | 1 | unit/native-tab-bar 1 |
| 14 | `glide.ts` | the velocity is read over 100 ms, not 80 | **1** | 2 | unit/native-tab-bar 2 |
| 15 | `glide.ts` | the springs step at 1/120 s, not 1/240 | **1** | 1 | unit/native-tab-bar 1 |
| 16 | `glide.ts` | a frame moves the pill up to 0.1 s, not 0.05 | **1** | 2 | unit/native-tab-bar 2 |
| 17 | `glide.ts` | the pill rests 2 from its target, not 0.2 | **1** | 1 | unit/native-tab-bar 1 |
| 18 | `glide.ts` | the pill rests at a speed of 20, not 2 | **1** | 1 | unit/native-tab-bar 1 |
| 19 | `glide.ts` | a box's centre is its right edge | **1** | 4 | unit/native-tab-bar 4 |
| 20 | `glide.ts` | a spring steps its place before its speed | **1** | 2 | unit/native-tab-bar 2 |
| 21 | `glide.ts` | held, the damping is scaled by 2.6, not √2.6 | **1** | 1 | unit/native-tab-bar 1 |
| 22 | `glide.ts` | the edge away from the travel leads | **1** | 4 | unit/native-tab-bar 4 |
| 23 | `glide.ts` | a move of 5 or less keeps the way the pill travelled | **1** | 1 | unit/native-tab-bar 1 |
| 24 | `glide.ts` | the pill travels away from its target | **1** | 3 | unit/native-tab-bar 3 |
| 25 | `glide.ts` | a settled pill keeps its speed | **1** | 1 | unit/native-tab-bar 1 |
| 26 | `glide.ts` | a frame is not held to 0.05 s | **1** | 1 | unit/native-tab-bar 1 |
| 27 | `glide.ts` | a held pill rests | **1** | 1 | unit/native-tab-bar 1 |
| 28 | `glide.ts` | a pill at rest is not put on its target | **1** | 1 | unit/native-tab-bar 1 |
| 29 | `glide.ts` | the pill's width may fall to nothing | **1** | 1 | unit/native-tab-bar 1 |
| 30 | `glide.ts` | the pill thins by width over tab width, not its square root | **1** | 1 | unit/native-tab-bar 1 |
| 31 | `glide.ts` | a held pill is not lifted | **1** | 1 | unit/native-tab-bar 1 |
| 32 | `glide.ts` | a tab's share is not capped at 1 | **1** | 2 | unit/native-tab-bar 2 |
| 33 | `glide.ts` | a tab the pill does not touch takes a share below 0 | **1** | 2 | unit/native-tab-bar 2 |
| 34 | `glide.ts` | past the first tab the band pulls the wrong way | **1** | 1 | unit/native-tab-bar 1 |
| 35 | `glide.ts` | past the last tab the band does not curve | **1** | 2 | unit/native-tab-bar 2 |
| 36 | `glide.ts` | a held pill is centred on its left edge, not the finger | **1** | 2 | unit/native-tab-bar 2 |
| 37 | `glide.ts` | a finger grabs at 8 exactly | **1** | 1 | unit/native-tab-bar 1 |
| 38 | `glide.ts` | a finger grabs only moving right | **1** | 1 | unit/native-tab-bar 1 |
| 39 | `glide.ts` | samples older than 80 ms are kept | **1** | 1 | unit/native-tab-bar 1 |
| 40 | `glide.ts` | the velocity is read per 100 ms, not a second | **1** | 1 | unit/native-tab-bar 1 |
| 41 | `glide.ts` | a sample of no time span reads as a speed | **1** | 1 | unit/native-tab-bar 1 |
| 42 | `glide.ts` | a release reads the velocity backward | **1** | 1 | unit/native-tab-bar 1 |
| 43 | `glide.ts` | a release opens the farthest tab | **1** | 1 | unit/native-tab-bar 1 |
| 44 | `press.ts` | a press sinks over 120 ms, not 100 | **1** | 1 | unit/native-tab-bar 1 |
| 45 | `press.ts` | a press sinks on another curve | **1** | 1 | unit/native-tab-bar 1 |
| 46 | `press.ts` | a press springs back over 300 ms, not 340 | **1** | 1 | unit/native-tab-bar 1 |
| 47 | `press.ts` | a press springs back on a curve with no overshoot | **1** | 1 | unit/native-tab-bar 1 |
| 48 | `press.ts` | a tab's icon sinks to 0.9, not 0.84 | **1** | 1 | unit/native-tab-bar 1 |
| 49 | `press.ts` | Mark done sinks to 0.98, not 0.97 | **1** | 1 | unit/native-tab-bar 1 |
| 50 | `press.ts` | an exercise's swap and skip sink to 0.97, not 0.94 | **1** | 1 | unit/native-tab-bar 1 |
| 51 | `press.ts` | a superset's skip sinks to 0.97, not 0.94 | **1** | 1 | unit/native-tab-bar 1 |
| 52 | `press.ts` | Log sinks to 0.98, not 0.97 | **1** | 1 | unit/native-tab-bar 1 |
| 53 | `press.ts` | a This Week card's button sinks to 0.98, not 0.97 | **1** | 1 | unit/native-tab-bar 1 |
| 54 | `press.ts` | a program card's actions sink to 0.98, not 0.97 | **1** | 1 | unit/native-tab-bar 1 |
| 55 | `press.ts` | a pressed button darkens to 0.9, not 0.92 | **1** | 1 | unit/native-tab-bar 1 |
| 56 | `press.ts` | a pressed signal ground by day is another colour | **1** | 1 | unit/native-tab-bar 1 |
| 57 | `press.ts` | a pressed signal ground at night is another colour | **1** | 1 | unit/native-tab-bar 1 |
| 58 | `press.ts` | a signal of no known palette is not darkened | **1** | 1 | unit/native-tab-bar 1 |
| 59 | `press.ts` | a transform's scales are not multiplied: the last wins | **1** | 1 | unit/native-tab-bar 1 |
| 60 | `press.ts` | a scale read out of a transform keeps the scale | **1** | 1 | unit/native-tab-bar 1 |
| 61 | `press.ts` | with Reduce Motion a press still takes time | **1** | 1 | unit/native-tab-bar 1 |
| 62 | `press.ts` | a press springs back over the sink's time | **1** | 1 | unit/native-tab-bar 1 |
| 63 | `press.ts` | a darkened colour is rounded down | **1** | 1 | unit/native-tab-bar 1 |
| 64 | `press.ts` | a colour that is not #rrggbb is lost | **1** | 1 | unit/native-tab-bar 1 |
| 65 | `App.tsx` | the pill is drawn over the tabs | **1** | 1 | unit/native-tab-bar 1 |
| 66 | `TabGlide.tsx` | the pill is drawn under the bar's ground | **1** | 1 | unit/native-tab-bar 1 |
| 67 | `TabGlide.tsx` | the pill takes touches | **1** | 1 | unit/native-tab-bar 1 |
| 68 | `TabGlide.tsx` | the pill's corners are 24, not the tab's 28 | **1** | 1 | unit/native-tab-bar 1 |
| 69 | `TabGlide.tsx` | the pill's ground is the surface, not the bar's on ground | **1** | 1 | unit/native-tab-bar 1 |
| 70 | `TabGlide.tsx` | the pill does not thin | **1** | 1 | unit/native-tab-bar 1 |
| 71 | `TabGlide.tsx` | the bar takes every touch from the tabs | **1** | 1 | unit/native-tab-bar 1 |
| 72 | `TabGlide.tsx` | the bar grabs the pill at any move | **1** | 1 | unit/native-tab-bar 1 |
| 73 | `TabGlide.tsx` | the drag can be taken from the bar mid way | **1** | 1 | unit/native-tab-bar 1 |
| 74 | `TabGlide.tsx` | a release presses the tab that is already on | **1** | 1 | unit/native-tab-bar 1 |
| 75 | `TabGlide.tsx` | a cancelled drag opens a tab | **1** | 1 | unit/native-tab-bar 1 |
| 76 | `TabGlide.tsx` | the pill does not go back after a release | **1** | 1 | unit/native-tab-bar 1 |
| 77 | `TabGlide.tsx` | a tab marked on is not aimed at | **1** | 1 | unit/native-tab-bar 1 |
| 78 | `TabGlide.tsx` | with Reduce Motion the pill still glides | **1** | 1 | unit/native-tab-bar 1 |
| 79 | `TabGlide.tsx` | the first placing does not show the pill | **1** | 1 | unit/native-tab-bar 1 |
| 80 | `TabGlide.tsx` | a tab laid out afresh keeps the pill where it was | **1** | 1 | unit/native-tab-bar 1 |
| 81 | `TabGlide.tsx` | the glide keeps time on the date | **2** | 2 | unit/native-shell 1, unit/native-tab-bar 1 |
| 82 | `TabGlide.tsx` | a tab's icon sinks to the press's 1 | **1** | 1 | unit/native-tab-bar 1 |
| 83 | `TabGlide.tsx` | a tab's icon snaps | **1** | 1 | unit/native-tab-bar 1 |
| 84 | `TabGlide.tsx` | a tab's on is never told to the glide | **1** | 1 | unit/native-tab-bar 1 |
| 85 | `Pressable.tsx` | a control that does not scale is redrawn by the timed one | **1** | 1 | unit/native-tab-bar 1 |
| 86 | `Pressable.tsx` | a press springs back to the pressed scale | **1** | 1 | unit/native-tab-bar 1 |
| 87 | `Pressable.tsx` | a press snaps | **1** | 1 | unit/native-tab-bar 1 |
| 88 | `Pressable.tsx` | a press loses the rest of its transform | **1** | 1 | unit/native-tab-bar 1 |
| 89 | `Pressable.tsx` | a control's own press in is not called | **1** | 1 | unit/native-tab-bar 1 |
| 90 | `Pressable.tsx` | a press does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 91 | `Pressable.tsx` | a press never ends | **1** | 1 | unit/native-tab-bar 1 |
| 92 | `App.tsx` | the tab bar stands outside the glide | **1** | 1 | unit/native-tab-bar 1 |
| 93 | `App.tsx` | the pill is not drawn | **1** | 1 | unit/native-tab-bar 1 |
| 94 | `App.tsx` | the tab keeps the on ground of its own | **1** | 1 | unit/native-tab-bar 1 |
| 95 | `App.tsx` | a tab's signal face shows whole | **1** | 1 | unit/native-tab-bar 1 |
| 96 | `App.tsx` | a tab's signal face is read out | **1** | 1 | unit/native-tab-bar 1 |
| 97 | `App.tsx` | a tab is read without its label | **1** | 1 | unit/native-tab-bar 1 |
| 98 | `App.tsx` | a tab's icon does not sink | **1** | 1 | unit/native-tab-bar 1 |
| 99 | `App.tsx` | a tab's signal face stands under its muted one | **1** | 1 | unit/native-tab-bar 1 |
| 100 | `App.tsx` | a tab's icon is not scaled | **1** | 1 | unit/native-tab-bar 1 |
| 101 | `MileNudge.tsx` | the mile nudge takes the press that snaps | **1** | 1 | unit/native-tab-bar 1 |
| 102 | `SessionSheet.tsx` | What is RPE? does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 103 | `SessionSheet.tsx` | Mark done does not sink | **1** | 1 | unit/native-tab-bar 1 |
| 104 | `SessionSheet.tsx` | a round's skip does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 105 | `SessionSheet.tsx` | a round's skip does not sink | **1** | 1 | unit/native-tab-bar 1 |
| 106 | `SessionSheet.tsx` | Save as new max does not darken | **1** | 1 | unit/native-tab-bar 1 |
| 107 | `SessionSheet.tsx` | the foot's Skip does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 108 | `SessionSheet.tsx` | the foot's Done does not darken | **1** | 1 | unit/native-tab-bar 1 |
| 109 | `SessionSheet.tsx` | the sheet's swap does not sink | **1** | 1 | unit/native-tab-bar 1 |
| 110 | `SessionSheet.tsx` | the sheet's skip does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 111 | `SessionSheet.tsx` | a set's minus does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 112 | `SessionSheet.tsx` | a set's plus does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 113 | `SessionSheet.tsx` | the sheet's reuse does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 114 | `SessionSheet.tsx` | the sheet's fill does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 115 | `SessionSheet.tsx` | the sheet's Log does not darken | **1** | 1 | unit/native-tab-bar 1 |
| 116 | `SessionSheet.tsx` | the sheet's Log does not sink | **1** | 1 | unit/native-tab-bar 1 |
| 117 | `CardioLogBlock.tsx` | a rep's minus does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 118 | `CardioLogBlock.tsx` | a rep's plus does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 119 | `CardioLogBlock.tsx` | the cardio Log does not sink | **1** | 2 | unit/native-tab-bar 2 |
| 120 | `CardioLogBlock.tsx` | the cardio Log does not darken | **1** | 1 | unit/native-tab-bar 1 |
| 121 | `Deck.tsx` | the deck's Log does not darken | **1** | 1 | unit/native-tab-bar 1 |
| 122 | `Deck.tsx` | the deck's Log does not sink | **1** | 1 | unit/native-tab-bar 1 |
| 123 | `Deck.tsx` | the deck's reuse does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 124 | `Deck.tsx` | the deck's fill does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 125 | `Deck.tsx` | the deck's swap does not sink | **1** | 1 | unit/native-tab-bar 1 |
| 126 | `Deck.tsx` | the deck's skip does not sink | **1** | 1 | unit/native-tab-bar 1 |
| 127 | `Deck.tsx` | a deck set's minus does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 128 | `Deck.tsx` | a deck set's plus tints to the surface | **1** | 1 | unit/native-tab-bar 1 |
| 129 | `Programs.tsx` | a program card's actions do not sink | **1** | 1 | unit/native-tab-bar 1 |
| 130 | `Programs.tsx` | the copy button does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 131 | `Programs.tsx` | the copy button's icon does not light | **1** | 1 | unit/native-tab-bar 1 |
| 132 | `Programs.tsx` | a program card does not tint | **1** | 1 | unit/native-tab-bar 1 |
| 133 | `Programs.tsx` | a program card stays tinted | **1** | 1 | unit/native-tab-bar 1 |
| 134 | `ThisWeek.tsx` | a This Week card's button does not sink | **1** | 1 | unit/native-tab-bar 1 |
| 135 | `ThisWeek.tsx` | the sunk button sinks on a press | **1** | 1 | unit/native-tab-bar 1 |

- Breaks made: **135** of 135. Let through by every file: **0**.
