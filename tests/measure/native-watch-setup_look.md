# The guided watch setup in the Expo app: the look on the simulator (D292 Amendment 3, 2026-12-05)

Post-v0.263.0, `chat/watch-setup`, iPhone 17 Pro simulator, iOS 26.5, 402 by 874 points. Two builds: the first as
written, the second after every screen had been read against the reference and its differences fixed together. No
file under `frontends/native` or `core` changed after the second build began, so what is described here is the code
as committed.

## What it is read against

Today's app has no watch setup, so the reference is the preview (`docs/design/watch-setup.html`) drawn by WebKit in
the simulator's Safari: its own styles and its own script, taken from that file by
`tests/measure/native-watch-setup_reference.py`, with the words corrected to the ruling's (Settings, "the COROS
app", the way back to Health's switch with the app named IA Next, one watch on the pick, no Open the COROS app
button), the mockup's heading and controls taken away, the phone drawn edge to edge, and the app's own face
(Helvetica Neue, for which WebKit draws the preview's 600, 700 and 800 with its Bold). Each state is asked for in
the address.

The lines are read from the pixels by `tests/measure/native-watch-setup_bands.py`: the top and height of each band of
ink and the gap from the band before, in points. A row counts as ink where two neighbouring pixels differ sharply,
so the glow behind a screen's top is not read as a band. Each picture is read from its own first line, since the
reference stands lower, under Safari's bar.

The **Your watch** block has no reference of its own: it is drawn with the Bugs tab's own row parts, as the read's
look found it (`tests/measure/native-watch-import_look.md`), and stands beside the Run recorder's row, whose Open
button is the same button.

## 1. The first build, read before a setting was changed

Every screen was read first, by night, as pictures and as bands. The worst gap or height difference on each:

| Screen | Worst, points | Where |
|---|---|---|
| The pick | 3.7 | the watch's tile 68.3 high for 72.0; the title 2.0 too far from its line |
| Step 1 | 5.3 and a wrap | "runs." alone on the title's second line; a chip row 1.3 short |
| Step 2 | 2.0 | the title's line; the chips 1.7 from their label |
| Step 3, almost there | 2.0 | the title's line |
| The Checklist | 1.7 | each row's line 1.7 too near its title |
| The Checklist, How open | 1.7 | the same, and the hint's two lines a point apart |
| The card on This Week | 2.4 | its title 2.4 too near its overline; its button 36.0 high for 39.0 |

Seen as pictures and not in the bands:

- **A long Checklist slid behind the clock.** With How open the page scrolls, and its title ran under the status bar.
- **The wide glow.** The preview draws its own, stronger than the app's. The cover draws the app's own glow, the one
  This Week draws (`this-week/marks.tsx` Glow), so the two screens match each other. Not changed.
- **The taps under How.** The preview draws that card on the second surface with its circles and chips on the second
  surface too, so they have no ground of their own. The beta draws them on the first surface, so each circle and
  chip shows. Not changed.

## 2. What was changed, in one build

One cause for nearly all of it: WebKit lays a line of this face taller than iOS draws it, and sets the words at the
same height from the line's top, so the difference stands under the words. And a line height the preview writes as
a fraction (1.45 of 15 is 21.75), WebKit lays at the whole point below it.

- Line heights at whole points: the title 31, the line 21, the quiet line 20, the hint 18, a row's line 18, the
  card's line 20.
- The difference carried as padding under the words: 1.7 under a label and under a row's title, 1.5 under a chip's,
  a pill's and Back's word, 1.7 and 1.3 in the tile, a point under the card's title, and the buttons a little
  deeper below their words than above (15.3 and 16.4; the card's 11 and 12).
- The title a point lower and 2 nearer its line. A tap's words a point higher in its row.
- A title that wraps leaves no word alone on its last line ("Let The Asylum read" over "your runs.").
- The scroll starts under the status bar, so nothing slides behind the clock; each screen is a scroll of its own, so
  the next one opens at its top.

## 3. The second build, every screen at its top and at its end, by night and by day

The worst gap or height difference of any line on each screen (the beta's less the reference's). By day Back's
white pill reads as bands of its own on the beta's side, so those tables were lined up by hand, line for line:

| Screen | Read by | Worst, points | Note |
|---|---|---|---|
| The pick | night, day | 0.4 | the tile 71.7 high for 72.0 |
| Step 1, Allow | night, day | 0.7 | the title's second line apart: the preview balances its two lines, the beta moves one word down |
| Step 2, the taps | night, day | 0.7 | every tap 16.0 from the one before, as the reference |
| Step 3, You're set. | night | 0.7 | |
| Step 3, Almost there. | night, day | 0.6 | the mark's own edge reads 1.0 |
| Step 3, No runs in Health yet. | night | 0.3 | the mark's own edge reads 1.0 |
| The Checklist, every row ticked | night | 0.3 | |
| The Checklist, almost there, How open | day | 0.3 | eighteen lines, each within 0.3 |
| The Checklist, the warning row | night | 0.3 | its three lines wrap as the reference's |
| The card on This Week | night | 0.3 | its button 40.0 high for 39.0 |

By day the paper, the white cards, the ink buttons and the tick on the run colour are the palette's own; by night
true black, the first surface for cards, the white buttons. The card on This Week stands 16 from each side, as the
day cards under it.

## 4. What the simulator showed, end to end

The store ran on a test phone's keys (`tests/measure/native-sim_seed.ts`, a fresh HALF_MANNY). The simulator's
Health had already answered its sheet for the beta (the read's look), and held one made up run saved by the Health
app itself.

1. **The card** on a fresh store, above the day strip. **Set it up** opens the cover on the pick.
2. **Steps:** the pick with COROS alone, already picked; Step 1 with its three chips; **Allow**, which went straight
   on (iOS had asked before, so it showed no sheet) and kept the day connected; Step 2's six taps and two chips;
   **I did it**, which ran the check through HealthKit itself.
3. **Almost there.** The store read COROS, Health held the run the Health app saved: "Health is open to us. Nothing
   from COROS is in it yet." Then **Done for now**, and the card was gone from This Week.
4. **Your watch on Bugs:** "COROS through Apple Health. Waiting for your first run." and **Open**, which opens the
   Checklist: the first row ticked, How on the second.
5. **You're set.** With the store told to read the Health app (one key of the test store set by hand): "Found 1 run
   from COROS in the last 30 days.", the block's line "Health through Apple Health. 1 run found. Checked just now.",
   and the Checklist with all three rows ticked and no Check again.
6. **No runs in Health yet.** The made up run was deleted in the Health app with its data. On the return to the
   beta the open Checklist checked again by itself and turned its first row into the warning, "We asked. We see no
   runs at all. Turned access off? Open Health. Tap your picture. Under Privacy, tap Apps, then IA Next. Turn on
   Workouts." Steps, walked again, gave "No runs in Health yet." with the same way back.
7. **Not now** took the card away at once and wrote `ia_watch_invite` as "1", with no `ia_watch` key. After a
   relaunch the card stayed away.

## 5. The simulator's store and its Health

- **The store** was saved aside before the first build, sha256
  `278ba57f3f6a382bb13cffaac9beb9d3c35c0078f7aca3fd4cb6699d7a575af3`; the session ran on a test phone's keys alone
  (`fb640c8d6d6ba8dc22b4f066457d9b80c2f9aa0b8c7986a7c99327bb76dacb42` at its end); and it was put back:
  `278ba57f3f6a382bb13cffaac9beb9d3c35c0078f7aca3fd4cb6699d7a575af3` again. Nothing of Mario's was read.
- **Health:** the one made up run the read's look had left was deleted for the nothing answer, and one was added
  again by hand after it (Running, 3.1 mi, one hour, today), which the beta read as almost there. That run was
  deleted with its data when the session's friction was resolved (CLAUDE.md, Native: a run added for a look is
  deleted before the session ends). Left on the simulator: the beta's Health permission, and no workout.

## 6. Not seen on the simulator

- **iOS's own Health sheet out of Step 1,** and a refusal ("Health did not open. Try again."): this simulator had
  answered the sheet. The same call opened it in the read's look.
- **The Checklist's first row before iOS has asked** (its Allow pill): the cover opens on Steps until iOS has asked,
  so no path reaches that row. The tests hold its words.
- **A run saved by COROS,** the COROS app's own taps, and Health's Apps row under Privacy: the phone.
- **Found 6 runs:** the simulator held one. The tests hold the count's words for one and for six.
