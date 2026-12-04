# The watch import in the Expo app: the look on the simulator (D292, 2026-12-04)

Post-v0.263.0, `chat/watch-read`, iPhone 17 Pro, iOS 26.5. Every screen below was read before a setting was changed,
and no look setting was changed. Four builds were made, none of them for the look: the first as CI builds it
(unsigned), the second signed to run locally so Health would answer, the third after three fixes the simulator
showed (below), the fourth on the code as committed, after one more fix found on a reading of the code.

## What there is to compare against

- **Your watch** has no screen in today's app. It is drawn with the Bugs tab's own row parts (`bugs/rows.tsx`: the
  row, its label, its note, its button), so its reference is the rows beside it on the same screenshot. Label to note:
  74 px on Your watch, 75 on Your data, 74 on Engine (3 px to a point). Last line of a row to the next row's rule:
  87 px under Your watch's last run, 87 under Your data's buttons. The same parts, the same distances.
- **From your watch** is the setup preview's line (`docs/design/watch-setup.html`: 12, muted, under the run's line).
  It stands under the done row, its first letter over the done row's own words (both at 242 px from the left edge).
- A run's line in the block is new: its day, miles and time in the body face at 13 in the text colour, where it went
  under it as a note (12, muted).

## What was seen, by day and by night

1. **Before Allow:** "Not set up. Runs from your watch can fill your run cards by themselves." and one button, Allow.
2. **Allow on an unsigned build:** Health refuses ("Missing com.apple.developer.healthkit entitlement" in the
   simulator's log) and the app says "Health did not open. Try again." The block stays as it was.
3. **Allow on the build signed to run locally:** iOS's own Health sheet, "Allow IA Next to read": Walking + Running
   Distance, Workout Routes, Workouts. No write list. The app's read string stands under it as iOS's App Explanation.
4. **After Allow:** "COROS through Apple Health. Waiting for your first run." and no button.
5. **A run read out of Health itself, end to end.** A Running workout of one hour and 3.1 mi was added by hand in the
   simulator's Health app (its source is "Health"), and the store was told to read that app
   (`native-watch-import_seed.ts --source Health`). At the next launch the beta read it through HealthKit: today's
   rest day read "60 min run logged · 3.1 mi", the toast said "Your run is in.", and the block listed
   "Fri, Dec 4 · 3.1 mi · 1:00:00" over "On your rest day."
6. **Every kind of line** (`native-watch-import_seed.ts`, made up runs placed by the import's own pass on a fresh
   HALF_MANNY): On your run card., On your rest day., Not placed. You logged this run already., Not placed. No run on
   this day., Not placed. Indoor runs are logged by hand. Five runs, newest first.
7. **The run card:** its done row "4.66 mi · 45:00 · 9:39/mi" with Reopen, and From your watch under it.

## What the simulator showed that the code then changed (not the look)

- **The toast was hidden.** With a day unmarked, the launch's reminder rises 600 ms in and covered "Your run is in."
  The telling now waits until no pop-up and no toast stands over the screen.
- **An unsigned simulator build cannot open Health.** `npm run sim-ios` now signs its build to run locally; CI's
  `build` stays unsigned.
- **How far back a read asks,** read again while the build ran: thirty days, and a read Health does not answer
  writes nothing (`docs/decisions/watch-import.md`, the read built).
- **A store that says connected where iOS has never asked,** found on a reading of the code, not on the simulator: a
  backup loaded on a new phone brings the day connected and not iOS's own word, and the block had no Allow to offer.
  The shell now asks iOS whether its sheet was shown, reads and listens only then, and the block offers Allow again
  when it was not. On the simulator, where iOS has asked, the block still lists the runs (the fourth build).

## Not seen on the simulator

- The block offering Allow again on a phone iOS has never asked: the simulator keeps its answer, and the tests hold
  the rule.
- Health waking the app for a new workout while it is shut (background delivery): the phone.
- A workout saved by COROS, its indoor mark, and a run with a pause in it: the phone, the workout check of
  `tests/measure/watch-import_beta-read.md`, section C.
- The signed release: it archives under the App Store profile, which must allow HealthKit (the three steps).
