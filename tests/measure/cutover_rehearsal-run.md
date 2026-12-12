# The cutover's rehearsal, run (MIGRATION.md phase 5 step 1)

Run Post-v0.263.0 on the 1.0.0 candidate (2026-12-12, `chat/cutover`), on a backup Mario saved in The Asylum 0.263.0
that morning and sent to the worktree's `temp/` (never the repo; removed when the cutover holds). How it is run is
`tests/measure/cutover_rehearsal.md`. Every script that read the file stayed in the scratchpad. **What is below is
counts and kinds only: no name, date, load, note or route of his.**

## 1. In the harness

The file: today's kind, format 1, **36 keys** in 14 families, **3 programs** (one archived, one active). Loaded onto an
empty test phone through the page's own loader (the file picked, the question asked, Load it): every key the file's,
by value. Then every walker of `tests/support/native-*.ts` from those keys, each on phones of its own, at three
instants: the file's made instant, the session's day (the same day, so the same picture) and three weeks before the
made instant (a day inside the active program, added once the first two showed that all three programs lie outside
that day). Each program was walked: the active one as stored, the other two set active on a scratch copy for the
draws (the archived one restored there).

**252 steps: 217 ran to their end with the two apps equal after every draw and tap; 35 stopped at a walker's own
expectation; 0 differences between the two apps.** 818 launches were launches of the Expo app's seam too, each equal
to the page's (one wrote a key, the same key on both).

| Step (9 runs each: 3 programs at 3 instants) | Ran to its end | What was compared |
|---|---|---|
| The launch's grid | 9 | the program in hand, whole |
| This Week, every title and picked day | 9 | 918 draws, 1,280 cards, 234 rest days |
| The deck, every training day of every week | 9 | 530 days, 509 decks, 1,903 cards |
| The session sheet and the add sheet, every day | 9 | 530 sheets, 530 add sheets |
| The swap sheet, every move of the live grid | 9 | 2,106 sheets |
| Progress and the estimator | 9 | 45 screens, 285 ledger lifts, 1,320 journal entries, 27 estimates |
| The Programs list, every card | 9 | 21 cards, 156 taps, every key after each |
| The goal sheet | 9 | 306 taps |
| The mile pencil | 9 | 27 taps |
| The deck's taps, the week in view | 9 | 1,557 taps, 41 days marked, 59 skips, 44 put backs |
| The deck with swaps | 9 | 614 taps, 210 sheets, 139 picks |
| The session sheet's taps | 9 | 262 taps |
| The cardio sheet's taps | 9 | 415 wheel rolls, 83 logs |
| Random Workout, with and without a day opened | 18 | 307 taps |
| The rest sheet: doors, a move, cardio, both neighbours | 36 | 1,108 taps |
| Spans, the two dates, stored overlays | 27 | 368 taps |
| The Bugs tab: every look, save and load | 9 | 99 looks, 27 saves, 198 picks, 189 loads, 45 starts afresh |
| Hurt?, Traveling?, better and back, a second injury | 4 of 36 | 666 taps before the stops |
| The mile nudge | 6 of 9 | |

**The 35 stops, by kind, none a difference between the apps:**

1. **A date outside the program, refused by both apps in the same words (32).** The walks of Hurt? and Traveling?
   expect Apply to take on a program in progress. On the made day all three of his programs lie outside it (ended, or
   not begun), so both apps refuse, each tap up to there equal: 24 stops at the two same-day instants, and 8 three
   weeks earlier on the two programs still outside. On the active program three weeks earlier all four walks ran to
   their end.
2. **The mile nudge offered nothing on both (3).** The walk expects two slow easy runs in a row to raise an offer on a
   seeded history. On his active program both apps judged twice and both offered nothing.

**Found and fixed on the way, both the instrument's:**

- **The deck walk after a skip (6 stops on the first run, 0 after the fix).** A phone with several programs draws a
  kind no seeded walk drew: a stale load that comes from another program than the one the warning named carries that
  program's name on its pill. The bare page's skip redraws through the session sheet's draw, which spends the warning
  afresh; the app's deck keeps it, so the page's side lost the name. The walk now puts the warning's marks back
  around a skip, as it did around a swap (`tests/support/native-deck-logging.ts`), and
  `tests/integration/native-deck-logging.test.ts` holds the kind on three seeded programs (red on the walk as it
  stood).
- **The Programs list walk expects one card (6 stops on the first run).** The rehearsal's own script walks every card
  of a phone with several programs instead.

## 2. On the simulator

iPhone 17 Pro, iOS 26.5. The simulator held today's Cordova app (`com.bigyerr.ironasylum`, an old build with test
data and two raw runs of its own) and IA Next with the copy an earlier session left. Both were saved aside before
anything was built, and no store of IA Next's was written.

1. **Today's side.** The Cordova app built from this tree (its code is 0.263.0's, its label 1.0.0) and installed over
   the old one. The backup was put in the simulator's Files and loaded through today's Load a backup: today's
   question, 3 programs, then This Week. This Week and Progress were saved as pictures for the side by side.
2. **The install over it.** `npm run sim-ios` built the Expo app as `com.bigyerr.ironasylum` with its widget
   `com.bigyerr.ironasylum.RestTimerWidget` (the guard in `scripts/ios.mjs` now takes that id alone) and installed it
   over the Cordova app as an update. **The web view's storage and the two raw runs were byte for byte as before**
   (12 files, hash `906dcae7723b873a`, and 2 files, hash `fcf73656d2dbe125`, before and after).
3. **The cold start and the refusals (item 6).** The new store was empty: the app opened Programs with no program,
   and This Week was refused in today's words.
4. **The real store (items 1 and 5).** Load a backup through the Files picker asked today's question in today's words;
   Load it opened This Week. Read from the simulator's SQLite file afterwards: **36 keys, each equal to the file by
   sha256**, none missing, none added. Save a backup then offered `asylum-backup-<the day>` to the share sheet: kind
   `asylum-backup`, format 1, version 1.0.0, 36 keys, each equal by sha256 to the file it had loaded.
5. **Hermes's printing and the look (items 2 to 4), beside today's pictures.** This Week (the race week's title, its
   row, the strip, the day's card, the three tiles, Random Workout's counter) and Progress (the chips, five cards
   with their charts and every number under them) read the same on both. Differences seen, each by a ruling and
   nothing else: the Your watch card and the Profile tab (D292, D298), a header that stays where today's scrolls
   (seen at phase 2's gate), no rest timer tab on the edge (decision 19). Programs was read on the Expo side alone
   (the picture of today's was not taken; the harness holds the list equal).
6. **One look fault, found and fixed.** The last title of a race program read "Race…": a title wider than its 240
   cell is cut by React Native where today's runs on (`white-space:nowrap`, no overflow rule). The title's box now
   runs to the end of the strip's padding (`ThisWeek.tsx`; `tests/unit/native-this-week.test.ts`), and the rebuilt
   app reads it whole, in today's place.
7. **The recorder's list (item 7).** Settings, Run recorder, Open: the list held the two raw runs the Cordova app had
   recorded, and the location permission was still granted.
8. **Absent by decision (item 8):** the rest timer and the edge swipe back.
9. **Put back.** The simulator was shut down. The real id's container was put back from the copy saved aside (its
   web view storage equal to the saved copy's, hash `af4a106541d3949a`; no SQLite store left in it; the Expo build
   stays installed there). IA Next's store was never written: `278ba57f3f6a382b` before and after. The backup was
   removed from the simulator's Files; no copy of it is left on the simulator.
