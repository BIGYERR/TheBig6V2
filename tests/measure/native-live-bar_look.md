# The Expo app's live bar beside THE MOCKUP: the look, and what the simulator showed

Measured 2026-12-04 on the iPhone 17 Pro simulator (iOS 26.5, 402 by 874 points), IA Next 0.263.0 built from
`chat/live-bar`. Today's app has no live bar, so the reference is the board's own (the Live bar demo, Above tabs,
Quiet, https://claude.ai/artifact/1km7jKQuQTDrdVQ71roHaH, AllTogether): its rule, its dot, its button and its two
halves typed out part for part and drawn by WebKit in the simulator's Safari
(`tests/measure/native-live-bar_reference.py`), in the app's own face, at the place D272 Amendment 4 gives the
beta's bar (12 from the screen's edges). The parts are read from the pixels by
`tests/measure/native-live-bar_parts.py`: the bar's box, then each run of ink inside it (the dot or the pause mark,
the state word, the name, the time, the chevron), in points from the bar's own left, right and top. Each state the
simulator showed was drawn again by WebKit with the same words, so the two are read like for like.

The runs were recorded on test phones' keys: a fresh HALF_MANNY (`tests/measure/native-sim_seed.ts`), and a test
plan whose easy run carries the longest name a run card shows across the ten seeded programs, Long Slow Distance
(LSD), 24 letters, on 44 of their days.

## 1. Every state was read before a setting was changed, and none was

One build. Recording, paused, a time past the hour and a name too long for the bar were each read beside the
reference, by night and by day, as pictures and as parts, on a plain ground (the Bugs tab scrolled to its end, where
nothing shows through the bar). Every part stood within 0.7 of a point, so no setting was changed and no second
build was made.

## 2. The parts (points; the beta's less the board's)

The bar's box is the board's exactly in every state: 52 high, 378 wide, 12 from each edge.

| Part | From the bar's left | From its right | Wide | From its top | High |
|---|---|---|---|---|---|
| The dot (recording) | 18.0, the same | 351.0, the same | 9.0, the same | 21.7, the same | 9.0, the same |
| The pause mark (paused) | 18.0, the same | 351.0, the same | 9.0, the same | 20.7 for 21.0 | 11.0, the same |
| The state word | 38.0, the same | the same | the same (72.0 Recording, 51.7 Paused) | 20.7 for 20.0 | the same |
| The run's name | within 0.3 | within 0.3 | within 0.3 | 20.7 for 20.0 | the same |
| The time | within 0.3 | 28.7 for 28.3 | within 0.3 | 20.3 for 19.7 | 12.7, the same |
| The chevron | 356.3, the same | 14.3, the same | 7.3, the same | 20.0 for 20.3 | 12.3, the same |

- **The three lines of type stand 0.7 lower than WebKit's**, the pause mark and the chevron 0.3 higher. Nothing
  else differs by more than 0.3.
- **By day the numbers are the same as by night**, part for part.
- **A time past the hour** (1:01:26) pushes its left edge out and nothing else moves: its right edge, the chevron
  and the left half are where they were.
- **A name too long for the bar** is cut with an ellipsis where WebKit cuts it: "Long Slow Distance (L…" on a
  recording run, on both. The dot, the state word, the time and the chevron keep their places and their sizes.

## 3. Where the beta is not the board, on purpose

- **Place.** The board's bar stands 20 from the screen's edges and 10 above its tab bar; the beta's 12 and 12, in
  line with the beta's tab bar (Amendment 4, Place).
- **Colours.** The board is drawn at night in its own greys (#262626 on #0B0B0B, a shadow at 0.35). The beta's bar
  takes the tab bar's own ground, edge and shadow by day and by night (Amendment 4, Colours), so it has the tab
  bar's edge of 1 point inside its 52, which the board's has not.
- **The ground lets a little through**, as the tab bar's does: both are the token `nav`, 92% strong, and React
  Native draws no blur behind it. A card's words under the bar show faintly through it.
- **The dot keeps its 9 beside a long name.** The board's dot gives way with the name (its markup lets it shrink, to
  4.7 with a 40 letter name); the amendment gives the dot as 9 across.

## 4. What the simulator showed

- **Minimize brings the bar in.** A run recorded from Saturday's card (a Shakeout Run) and minimized: the recorder
  closed into its card, the card's button read **Back to your run · 0:13**, and the bar came in over the tab bar:
  the dot, **Recording**, **Shakeout Run**, **0:13** and the chevron, the time the same as the button's.
- **On every tab.** Programs, This Week, Progress and Bugs each drew it, and each tab's last line cleared it when
  scrolled to its end: Build New Program, Random Workout and Traveling?, the build's label.
- **Only the run's own day reads Back to your run.** Monday's card kept **Record run**, and its tap said
  **Saturday’s run is still going.** in a toast that stood over the bar, not across it.
- **A tap opens the recorder out of the bar**, read from a recording cut to frames: the bar's own pill, its words
  gone, lifts, then opens to the whole screen as the recorder fades in. No copy of a card is drawn.
- **Minimize closes into the run card where This Week shows it** (frames): the recorder fades, the frame shuts onto
  the card under a copy of it, This Week comes back to its size, the card's button reads Back to your run, and the
  bar comes in once the close has ended.
- **On another tab it closes into the bar's place.** Opened from the bar on Bugs, paused and minimized there: the
  bar came back reading **Paused** with the pause mark and the time standing still.
- **A return to the front reads the run back.** With the app behind Safari the run's Start mark was moved back an
  hour in its file; on its return the bar read **1:01:26**.
- **Delete from the bar's recorder** (Finish, Delete, the system's question, OK): the recorder closed, the toast
  said **Run deleted.** at its own height, the bar was gone and every tab's foot was its own again.
- **A lift first day.** On the test plan's Friday the run card is the second card: its outline button read **Back
  to your run · 0:07** and the bar read **Recording Long Slow Distance (L… 0:07**.
- **Not shown by the simulator:** Reduce Motion (the simulator has no switch for it; the rules are held by tests),
  a launch with a run still going (the module keeps a run only while the app's process lives, so it is the shell
  built again after a backup is loaded), and a locked phone.

## 5. The simulator's store

Saved aside before the first build: sha256 `278ba57f3f6a…575af3`, the copy the session before put back. The
session ran on test phones' keys alone (HALF_MANNY, then the test plan); `fa3acb894f44…da9ee6` after them, and put
back: `278ba57f3f6a…575af3` again. Both test runs were deleted in the app, no run file was left, and the beta's
location and motion permissions on the simulator were reset. Nothing of Mario's was read, and nothing of his
reached a tracked file.
