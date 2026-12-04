# The Expo app's recording screen beside THE MOCKUP: the look, and what the simulator showed

Measured 2026-12-03 on the iPhone 17 Pro simulator (iOS 26.5), IA Next 0.263.0 built from `chat/recording-save`.
Today's app has no recording screen, so the reference is the board's own recorder
(https://claude.ai/artifact/1km7jKQuQTDrdVQ71roHaH, AllTogether), its styles and template typed out state by state
and drawn by WebKit in the simulator's Safari (`tests/measure/native-recording-screen_reference.py`). The reference
is drawn in the app's own face, Helvetica Neue, for which WebKit draws the board's 600 and 800 with its Bold; the
beta asks for 700 everywhere, since that face has no 600 and no 800. The bands are read with
`tests/measure/native-run-recorder_bands.py`, inside the cards (x 37 to 135), down the middle (160 to 245) and at
the right (300 to 366).

The runs were recorded on a test phone's keys (a fresh HALF_MANNY, whose runs carry D272's numbers: a target of
13:20 and a ceiling of 12:40), with the simulator's location moved north at 2.0117 m/s, a 13:20 mile.

## 1. Every state was read before a setting was changed

The first build drew every line from the board's CSS alone. Ready, recording, paused and the finished summary were
each read beside the reference, as pictures and as bands, and the differences were fixed in one build. A last one,
the empty splits line, was found on the second build's Ready state and fixed in a third.

**What the first build had wrong, each fixed:**

| What | The first build | The board in WebKit | The fix |
|---|---|---|---|
| The top row | 44 with Back, 33 without: the summary's words jumped up 7 when Back went | 44 either way | the row keeps 44 inside the safe area's room (React Native counts a least height with the padding, CSS without) |
| The state pill | 33.0 tall | 35.0 | its line is 19 |
| The run's name under the when line | 19.6 from line to line | 23.3 | the name sits 3.7 lower in its line |
| The clock in the ring | 57.6 under the ring's top | 63.3 | the figures sit 5.7 lower in their line |
| A figure under its label (Miles, Avg pace) | 18.0, and the card 1.3 short | 21.6 | the figure sits 3.6 lower, the card 1.3 taller |
| Under the guard's head | 23.0 to the ceiling's pace | 24.3 | 1.3 more |
| Over the guard's line | 24.4 from Too fast | 25.7 | 1.3 more |
| Under the splits' heading | 37.6 to the first row | 39.0 | 1.4 more |
| The Effort slider | its track 37.3 under Effort, 1 easy 60.7 under | 28.3 and 44.6 | the slider keeps its 40 for the thumb and takes 24 of the card |
| Under 1 easy and 10 all out | 46.3 to the coach's line | 47.7 | 1.4 more |
| The empty splits line (second build) | 34.0 under Split, 53.9 to the coach's line | 35.0 and 55.0 | a point more above it and a point more under |

## 2. The bands after the fixes (points; the gap from the band before)

| Line | Beta: gap | The board: gap | Differs by |
|---|---|---|---|
| Back's pill to the when line | 19.7 | 20.0 | 0.3 |
| The when line to the run's name | 23.6 | 23.3 | 0.3 |
| The GPS chip under the name's top | 10.7 | 10.4 | 0.3 |
| The state pill | 35.3 tall | 35.0 tall | 0.3 |
| The ring's top to the clock | 63.4 | 63.3 | 0.1 |
| The ring's top to its dose line | 117.7 | 117.0 | 0.7 |
| The ring's top to its foot | 163.4 | 163.3 | 0.1 |
| The ring to Miles | 69.3 | 69.3 | 0.0 |
| Miles to its figure | 21.7 | 21.6 | 0.1 |
| The figure to the guard's label | 82.3 | 82.4 | 0.1 |
| The label to the ceiling's pace | 24.3 | 24.3 | 0.0 |
| The ceiling's pace to the band | 15.0 | 15.0 | 0.0 |
| The band to Too fast | 23.4 | 23.3 | 0.1 |
| Too fast to the guard's line | 25.3 | 25.7 | 0.4 |
| The guard's line to Split | 59.3 | 59.0 | 0.3 |
| Split to the live mile's row | 39.0 | 39.0 | 0.0 |
| The row to its progress bar | 23.7 | 24.0 | 0.3 |
| Split to the empty splits line (third build) | 35.0 | 35.0 | 0.0 |
| The empty splits line to the coach's line (third build) | 55.2 | 55.0 | 0.2 |
| Effort to the slider's track | 27.8 | 28.3 | 0.5 |
| Effort to 1 easy | 44.6 | 44.6 | 0.0 |
| 1 easy to the coach's line | 47.7 | 47.7 | 0.0 |
| The coach's line to the foot's buttons | 34.0 | 34.0 | 0.0 |
| A foot button | 56.0 tall | 56.0 tall | 0.0 |

Every line stands within 0.7 of a point of the board's.

## 3. Where the beta is not the board, on purpose

- **The run's workout stands above the clock** (D278 item 2, ruled after the board was drawn), between the name
  and the ring. Everything under it stands lower by the card's height.
- **Climb, Cadence and Steps** (D296, ruled after the board was drawn) are a card of their own under the splits,
  and a full mile's row carries its climb beside its time. On the simulator all three read blank.
- **Ran without the phone?** (D272's open item) stands under Start.
- **Delete asks the system's question** (D267's confirm, as the test bench asks it), not the board's own sheet.
- **The colours are the Track look's tokens** (D263), by day and by night, where the board is drawn at night in its
  own greys; the glowing button's words are the app's ink on signal, as Record run's are, where the board's are white.
- **The live bar** is the second session's (D272 Amendment 4).

## 4. What the simulator showed

- **Record run** opened the screen out of the run card: Back, **Waiting**, D267's **Waiting for GPS.**, a sunk
  Start. iOS asked for the location in today's words; with a location set the pill read **Ready**, the chip
  **GPS ±5 m** and Start glowed.
- **A run records.** Start: **Minimize**, **● Recording**, the clock, the miles, the live mile's row with its dot
  and its bar. The average and the guard's pace showed once the run had a twentieth of a mile (**13:52**, then
  **13:27**, on a 13:20 walk of the location), the guard's mark standing right of the target, **Easy, right where
  it should be. Keep talking.** under it.
- **It records behind another app.** With Safari in front for a minute the run kept counting, and on its return
  the screen read the file back.
- **Pause** dimmed the clock, the pill read **Paused**, the guard **Paused. The clock waits for you.**, the live
  row **Paused**; Finish and Resume stood in the foot.
- **Finish** drew the summary: **Finished**, no Back, the last part of a mile as a quiet row, **Your average**,
  Effort reading **Not set**, the coach's **Save it to Friday. The miles and the time fill in for you.**, and
  Delete, Share, **Save to Friday**. A tap on the slider set the effort to 7.
- **Save**, on a Saturday's Long Run, closed the screen into its card; then the card drew its done row with the run's miles, time and pace
  and Reopen, the toast said **Saved to Saturday.**, and the glow moved to Start lift.
- **Delete** asked **Delete this run? It cannot come back.** under **IA Next**; OK closed the screen into its card
  and the toast said **Run deleted.**; the card offered Record run again.
- **A run iOS ended.** With a run recording, the store held `ia_run_day` with the run's id, its program, week 13
  and Saturday. The app was stopped and launched again; Record run on that Saturday's card opened the run as its
  summary, **Finished**, with **Save to Saturday**, and Save wrote it to the day.
- **A Speed Run** drew **Totals only** under the clock and as a card, with no "vs" column.
- **The done row's pace is the hand log's.** It is derived from the two stored fields (D272 item 4), so on a run of
  a tenth of a mile it read 11 s off the summary's average, the miles being stored to two places. On a run of
  miles the two agree to a second or two.
- **A Long Run whose stored grid names no target** (a day of the copy of his backup, built before the engine wrote
  the ceiling) drew the ring and no guard, and no "vs" column, as ruled.
- **Not shown by the simulator:** the step counter and the barometer, a locked screen, a long run iOS ends in the
  background. Those are the phone's.
