# The Profile page in the Expo app: the look on the simulator (D298 P-PROFILE, 2026-12-05)

Post-v0.263.0, `chat/profile-page`, iPhone 17 Pro simulator, iOS 26.5, 402 by 874 points. Two builds: the first as
written, the second after every screen had been read against the reference and its differences fixed together. No
file under `frontends/native` or `core` changed after the second build began, so what is described here is the code
as committed.

## What it is read against

Today's app has no Profile page, so the new parts are read beside the mockup (`docs/design/profile-page.html`, layout
A) drawn by WebKit in the simulator's Safari: its own styles and its own script, taken from that file by
`tests/measure/native-profile_reference.py`, with the Your watch card's words today's (D298, the card keeps today's
words: no title, no dot, the one state line), the mockup's heading, controls and notes taken away, the phone drawn
edge to edge, and the app's own face (Helvetica Neue). Each state is asked for in the address
(`#screen=profile|settings&watch=none|set&theme=light|dark`).

The lines are read from the pixels by `tests/measure/native-watch-setup_bands.py` (the top and height of each band of
ink and the gap from the band before, in points, each picture from its own first line). The parts that stand side by
side are read by `tests/measure/native-profile_box.py`, written here: `native-live-bar_parts.py` reads a bar that
runs the screen's width, and the page's three buttons do not (the card's pill stands at the left, the Settings button
at the right, the back pill at the top left). It reads a box from a point inside it: where the box stands, how wide
and high it is, and each run of ink inside it from the box's own edges.

The unchanged parts are not read against the mockup, which draws them for the layout and not for their sizes: the
top bar with **The Asylum** over the name, the report, the rows, the build's label. They keep today's sizes, which
`tests/unit/native-bugs-tab.test.ts` holds. Two differences from the mockup follow from that and are not changed:
the mockup sets the page's name 2.0 lower under **The Asylum** than today's top bar does, and it puts 8 between the
report's parts and no empty line under Your data's buttons, where today's screen has 14 and 8.

## 1. The first build, read before a setting was changed

Every screen was read first, by night, as pictures and as bands, then by day as pictures.

| Part | Read | Beta | Reference |
|---|---|---|---|
| The Settings button | its box | 42.0 by 42.0, 20.0 from the right, the mark 20.0 wide and 11.0 from each side | the same, to the pixel |
| The Settings button | from its foot to the card's label | 53.0 | 53.0 |
| The card: label to its line, line to line | gaps | 16.3, 6.0 | 16.3, 6.0 |
| The card's pill | its box | 95.3 by **42.0** | 95.3 by **44.0** |
| The card's pill | its word | 15.7 from the top, 15.0 under it | 16.0 from the top, 16.7 under it |
| Report a bug | from the card's pill to the label, from the label to the intro | 29.0, 14.7 | 29.0, 14.7 |
| The back pill | its box | 87.3 by 36.0, 20.0 from the left | the same |
| The back pill | the chevron, the word | 14.7 and 30.7 from the left, 6.7 and 42.0 wide | the same; the word one pixel higher |
| Settings' name | from the back pill's word | **31.7** | **33.0** |
| Look's label | from the back pill's word | 135.0 | 134.7 |
| For testing | its line, from its top to Engine's label | **43.0** | **44.3** |

Three differences, each of one cause the watch setup's look had already found: WebKit lays a line of this face
taller than iOS draws it, with the difference under the words, and sets a large name lower in its line.

Seen as pictures: both pages by night and by day, at the top and scrolled to the end; the tab bar with **Profile**
and the person, on and off; the card not set up on a store with nothing on it, and set up with five runs listed on a
test phone's keys. Nothing else differed.

## 2. What was changed, in one build

- The card's pill: 12.3 above its word and 13.7 under it (it was 12 and 12), so it is 44 high.
- Settings' name: 15.3 above it and 1.6 taken back under it (it was 14 and none).
- For testing: 1.7 under its words, as the card's own label carries.

## 3. The second build, the code as committed

Read again, by night. Every new part stands within a third of a point (one pixel) of the reference:

| Part | Beta | Reference |
|---|---|---|
| The Settings button: its box and its mark | 42.0 by 42.0, 20.0 from the right, the mark 20.0 wide | the same, to the pixel |
| The card's pill, Set it up | 95.3 by 44.0, its word 15.7 from the top | 95.3 by 44.0, its word 16.0 from the top |
| The card's pill, Open | 74.0 by 44.0 | 74.3 by 44.0 |
| The back pill, its chevron and its word | 87.3 by 36.0; 14.7 and 30.7 from the left | the same; the word one pixel higher |
| Settings' name, from the back pill's word | 32.7 | 33.0 |
| Look's label, from Settings' name | 58.3 | 58.0 |
| For testing, from its top to Engine's label | 44.7 | 44.3 |

The two differences left are the mockup's own, as section "What it is read against" says: the page's name 2.0
lower in the mockup, and today's 14 between the report's parts and 8 under Your data's buttons.

## 4. What was shown

On the second build, a test phone's keys in the simulator's store (`tests/measure/native-sim_seed.ts`, a fresh
HALF_MANNY, then `tests/measure/native-watch-import_seed.ts`), and a store with nothing on it:

- **The bar:** Programs, This Week, Progress, **Profile** with the person, on and off, by night and by day.
- **Profile, at its top and at its end:** The Asylum over Profile with the Settings button; **Your watch** first.
  Not set up on a store with nothing on it: the one line and **Set it up**. Set up on the test phone: **COROS
  through Apple Health.**, five runs listed with where each went, and **Open**. Then with the store told to read
  Health (`--source Health`): **Health through Apple Health.**, read through HealthKit itself. Under it **Report a
  bug**, the intro, the field, Send and the context note, the whole report above the tab bar at the end.
- **The card's button** opens the guided setup's Checklist, whose check ran through HealthKit, and Done closes back
  onto Profile.
- **The Settings button** opens Settings at its top: the back pill **Profile**, the name **Settings**, Look, Your
  data, **For testing**, Engine, the Run recorder, the build's label; the end of the page stands above the tab bar.
  **The back pill** opens Profile at its top.
- **Settings is kept** across a visit to This Week, and a tap on the open Profile tab leaves it standing.
- **The Run recorder** opens from Settings over the whole screen and Back closes onto Settings.
- **The report is kept:** words typed on Profile are there after Settings and back. With the field in focus, the
  Settings button turns the page, and on the way back the field is not drawn as focused.
- **The cold start:** with the store moved aside the app opens on **Programs**, on both builds.
- **Day and night:** Look's Day on Settings turns both pages; the buttons stand on the surface ground in both. By
  day the pages and the bar were seen on the first build; the second changed three spacings and no colour.

Not shown, a test's: the toast's word (it needs an overlay that fails, `tests/integration/native-profile.test.ts`),
and VoiceOver's reading of the button (`tests/unit/native-profile.test.ts` holds its label).

## 5. The store

Saved aside before the first build, with the beta stopped: `iron-asylum-state`, no `-wal` and no `-shm`, sha256
`278ba57f3f6a382bb13cffaac9beb9d3c35c0078f7aca3fd4cb6699d7a575af3`. Put back after the look, the beta stopped and
the seeded store removed: the same hash. Nothing of what it holds was read into a file. The first build's launch
drew its day after reminder over This Week, which was left unanswered.

No run was added to the simulator's Health: the check read a Health with no workout in it, so there is none to
delete. The simulator asked once for the location (the recorder's own, on a new install) and was told Don't Allow.
The simulator was shut down after the look.
