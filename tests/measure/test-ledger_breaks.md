# The test ledger: every stand-in shown red on a break

Written by `node tests/measure/test-ledger_breaks.mjs`. Each row is one break of the code a stand-in tests, made in a copy of the tree, the stand-in run there, the line put back. Red means the stand-in failed on it.

93 of 93 breaks run. 93 turned their stand-in red. 0 were let through.

| # | Stand-in | The break | In | Result |
|---|---|---|---|---|
| 1 | `integration/core-engine.test.ts` | a both turned either | `core/src/engine/region-caps.ts` line 81 | red: 2 of 14 tests failed |
| 2 | `integration/equipment-tiers.test.ts` | the injury plan's check turned round | `src/deck/deck-swaps.ts` line 60 | red: 1 of 38 tests failed |
| 3 | `integration/native-bugs-tab.test.ts` | an equality turned round | `src/bugs/bugs-writes.ts` line 33 | red: 2 of 2 tests failed |
| 4 | `integration/native-cardio-sheet.test.ts` | a both turned either | `src/day-detail/sheet-readers.ts` line 58 | red: 3 of 3 tests failed |
| 5 | `integration/native-deck-logging.test.ts` | an equality turned round | `src/this-week/week-screen.ts` line 55 | red: 1 of 6 tests failed |
| 6 | `integration/native-deck-swap.test.ts` | an equality turned round | `src/deck/deck-readers.ts` line 172 | red: 1 of 4 tests failed |
| 7 | `integration/native-deck.test.ts` | an equality turned round | `src/this-week/week-screen.ts` line 55 | red: 1 of 4 tests failed |
| 8 | `integration/native-pop-ups.test.ts` | an equality turned round | `src/pop-up/pop-ups.ts` line 126 | red: 2 of 3 tests failed |
| 9 | `integration/native-program-list.test.ts` | an equality turned round | `src/program-list/list-readers.ts` line 51 | red: 11 of 13 tests failed |
| 10 | `integration/native-progress.test.ts` | a both turned either | `src/progress/progress-screen.ts` line 106 | red: 7 of 8 tests failed |
| 11 | `integration/native-random-workout.test.ts` | a both turned either | `src/random-workout/random-screen.ts` line 39 | red: 4 of 5 tests failed |
| 12 | `integration/native-recording-screen.test.ts` | a both turned either | `src/day-detail/sheet-screen.ts` line 64 | red: 6 of 13 tests failed |
| 13 | `integration/native-rest-sheet.test.ts` | an equality turned round | `src/rest-sheet/rest-sheet-model.ts` line 102 | red: 1 of 6 tests failed |
| 14 | `integration/native-session-sheet.test.ts` | an inequality turned round | `src/deck/deck-readers.ts` line 108 | red: 1 of 7 tests failed |
| 15 | `integration/native-store.test.ts` | an equality turned round | `src/store/backup-import.ts` line 31 | red: 1 of 4 tests failed |
| 16 | `integration/native-this-week.test.ts` | an equality turned round | `src/this-week/week-screen.ts` line 55 | red: 2 of 30 tests failed |
| 17 | `integration/native-wizard.test.ts` | a both turned either | `src/wizard/cardio-goal-model.ts` line 179 | red: 6 of 12 tests failed |
| 18 | `integration/program-output.test.ts` | a both turned either | `core/src/engine/budget-engine-d.ts` line 45 | red: 1 of 5 tests failed |
| 19 | `integration/run-wrapper.test.ts` | an equality turned round | `tools/run.mjs` line 66 | red: 1 of 8 tests failed |
| 20 | `sweeps/native-bugs-tab.test.ts` | an equality turned round | `src/bugs/bugs-screen.ts` line 61 | red: 1 of 1 tests failed |
| 21 | `sweeps/native-cardio-sheet.test.ts` | a both turned either | `src/day-detail/sheet-readers.ts` line 58 | red: 1 of 1 tests failed |
| 22 | `sweeps/native-deck-logging.test.ts` | an inequality turned round | `src/deck/deck-readers.ts` line 108 | red: 1 of 1 tests failed |
| 23 | `sweeps/native-deck-swap.test.ts` | an inequality turned round | `src/deck/deck-readers.ts` line 108 | red: 1 of 1 tests failed |
| 24 | `sweeps/native-deck.test.ts` | a deck that opens handed back as none | `src/deck/deck-screen.ts` line 164 | red: 1 of 1 tests failed |
| 25 | `sweeps/native-pop-ups.test.ts` | an equality turned round | `src/pop-up/pop-ups.ts` line 126 | red: 1 of 1 tests failed |
| 26 | `sweeps/native-program-list.test.ts` | an inequality turned round | `src/program-list/list-screen.ts` line 41 | red: 11 of 11 tests failed |
| 27 | `sweeps/native-progress.test.ts` | a both turned either | `src/progress/progress-screen.ts` line 106 | red: 9 of 21 tests failed |
| 28 | `sweeps/native-random-workout.test.ts` | a both turned either | `src/random-workout/random-screen.ts` line 39 | red: 1 of 1 tests failed |
| 29 | `sweeps/native-rest-sheet.test.ts` | an equality turned round | `src/rest-sheet/rest-sheet-model.ts` line 102 | red: 11 of 11 tests failed |
| 30 | `sweeps/native-session-sheet.test.ts` | an inequality turned round | `src/deck/deck-readers.ts` line 108 | red: 2 of 2 tests failed |
| 31 | `sweeps/native-this-week.test.ts` | a both turned either | `src/this-week/week-screen.ts` line 121 | red: 1 of 5 tests failed |
| 32 | `sweeps/native-wizard.test.ts` | a both turned either | `src/wizard/cardio-goal-model.ts` line 179 | red: 38 of 46 tests failed |
| 33 | `unit/add-sheet-model.test.ts` | a both turned either | `src/add-sheet/add-sheet-model.ts` line 46 | red: 1 of 3 tests failed |
| 34 | `unit/bug-report-model.test.ts` | a both turned either | `src/bugs/bug-report-model.ts` line 85 | red: 1 of 5 tests failed |
| 35 | `unit/cardio-card-model.test.ts` | an equality turned round | `src/day-detail/cardio-card-model.ts` line 37 | red: 1 of 3 tests failed |
| 36 | `unit/cardio-fields-model.test.ts` | an equality turned round | `src/day-detail/cardio-fields-model.ts` line 55 | red: 2 of 5 tests failed |
| 37 | `unit/cardio-goal-model.test.ts` | a both turned either | `src/wizard/cardio-goal-model.ts` line 179 | red: 1 of 10 tests failed |
| 38 | `unit/cardio-sheet-model.test.ts` | an equality turned round | `src/day-detail/cardio-sheet-model.ts` line 29 | red: 2 of 7 tests failed |
| 39 | `unit/change-sheet-model.test.ts` | an equality turned round | `src/change-sheet/change-sheet-model.ts` line 149 | red: 3 of 8 tests failed |
| 40 | `unit/day-detail-model.test.ts` | an equality turned round | `src/day-detail/day-detail-model.ts` line 80 | red: 1 of 9 tests failed |
| 41 | `unit/deck-model.test.ts` | Call it added only to an empty deck | `src/deck/deck-model.ts` line 320 | red: 1 of 4 tests failed |
| 42 | `unit/dot-chart-model.test.ts` | an inequality turned round | `src/progress/charts/dot-chart-model.ts` line 36 | red: 3 of 4 tests failed |
| 43 | `unit/goal-sheet-model.test.ts` | a both turned either | `src/goal-sheet/goal-sheet-model.ts` line 71 | red: 2 of 6 tests failed |
| 44 | `unit/ledger-model.test.ts` | an equality turned round | `src/progress/charts/ledger-model.ts` line 74 | red: 5 of 7 tests failed |
| 45 | `unit/mile-nudge-model.test.ts` | an equality turned round | `src/mile-nudge/mile-nudge-model.ts` line 31 | red: 8 of 14 tests failed |
| 46 | `unit/mile-sheet-model.test.ts` | a both turned either | `src/mile-sheet/mile-sheet-model.ts` line 46 | red: 1 of 5 tests failed |
| 47 | `unit/native-backup-import.test.ts` | an equality turned round | `src/store/backup-import.ts` line 31 | red: 3 of 9 tests failed |
| 48 | `unit/native-bugs-tab.test.ts` | a both turned either | `src/bugs/bug-report-model.ts` line 85 | red: 1 of 37 tests failed |
| 49 | `unit/native-cardio-sheet.test.ts` | an equality turned round | `src/day-detail/cardio-sheet-model.ts` line 29 | red: 1 of 30 tests failed |
| 50 | `unit/native-deck-logging.test.ts` | an inequality turned round | `src/deck/deck-readers.ts` line 108 | red: 1 of 26 tests failed |
| 51 | `unit/native-deck-swap.test.ts` | a both turned either | `src/deck/deck-swaps.ts` line 36 | red: 1 of 17 tests failed |
| 52 | `unit/native-deck.test.ts` | an inequality turned round | `src/deck/deck-readers.ts` line 108 | red: 2 of 43 tests failed |
| 53 | `unit/native-look.test.ts` | a weight the face does not have | `src/wizard/Wizard.tsx` line 605 | red: 1 of 17 tests failed |
| 54 | `unit/native-pop-ups.test.ts` | an equality turned round | `src/pop-up/pop-ups.ts` line 126 | red: 1 of 23 tests failed |
| 55 | `unit/native-program-list.test.ts` | an equality turned round | `src/program-list/list-readers.ts` line 51 | red: 2 of 58 tests failed |
| 56 | `unit/native-progress.test.ts` | an equality turned round | `src/progress/charts/ledger-model.ts` line 74 | red: 2 of 53 tests failed |
| 57 | `unit/native-random-workout.test.ts` | a both turned either | `src/random-workout/random-screen.ts` line 39 | red: 5 of 35 tests failed |
| 58 | `unit/native-recording-screen.test.ts` | an equality turned round | `src/run-recorder/record-writes.ts` line 41 | red: 14 of 66 tests failed |
| 59 | `unit/native-rest-sheet.test.ts` | a both turned either | `src/rest-sheet/rest-sheet-model.ts` line 55 | red: 1 of 66 tests failed |
| 60 | `unit/native-run-recorder.test.ts` | a both turned either | `src/run-recorder/recorder-screen.ts` line 90 | red: 2 of 40 tests failed |
| 61 | `unit/native-session-sheet.test.ts` | a both turned either | `src/day-detail/sheet-readers.ts` line 58 | red: 14 of 89 tests failed |
| 62 | `unit/native-shell.test.ts` | an equality turned round | `src/spike-line.ts` line 9 | red: 1 of 30 tests failed |
| 63 | `unit/native-tab-bar.test.ts` | a both turned either | `src/tab-bar/glide.ts` line 98 | red: 4 of 59 tests failed |
| 64 | `unit/native-this-week.test.ts` | a both turned either | `src/this-week/week-readers.ts` line 66 | red: 1 of 47 tests failed |
| 65 | `unit/native-wizard.test.ts` | a both turned either | `src/wizard/cardio-goal-model.ts` line 179 | red: 1 of 75 tests failed |
| 66 | `unit/pop-up-model.test.ts` | a both turned either | `src/pop-up/pop-up-model.ts` line 78 | red: 2 of 4 tests failed |
| 67 | `unit/program-chips-model.test.ts` | an equality turned round | `src/progress/program-chips-model.ts` line 41 | red: 1 of 4 tests failed |
| 68 | `unit/program-detail-model.test.ts` | the word for no rest day changed | `src/program-list/program-detail-model.ts` line 69 | red: 1 of 3 tests failed |
| 69 | `unit/program-list-model.test.ts` | a both turned either | `src/program-list/program-list-model.ts` line 71 | red: 1 of 5 tests failed |
| 70 | `unit/progress-model.test.ts` | an equality turned round | `src/progress/progress-model.ts` line 64 | red: 1 of 8 tests failed |
| 71 | `unit/random-workout-model.test.ts` | an equality turned round | `src/random-workout/random-workout-model.ts` line 34 | red: 1 of 5 tests failed |
| 72 | `unit/run-charts-model.test.ts` | an equality turned round | `src/progress/charts/run-charts-model.ts` line 238 | red: 1 of 9 tests failed |
| 73 | `unit/runlog.test.ts` | an inequality turned round | `tools/runlog.mjs` line 385 | red: 1 of 15 tests failed |
| 74 | `unit/session-log-model.test.ts` | an equality turned round | `src/day-detail/session-log-model.ts` line 81 | red: 4 of 5 tests failed |
| 75 | `unit/session-sections-model.test.ts` | an inequality turned round | `src/day-detail/session-sections-model.ts` line 146 | red: 1 of 9 tests failed |
| 76 | `unit/sheet-marks-model.test.ts` | an inequality turned round | `src/day-detail/sheet-marks-model.ts` line 15 | red: 1 of 3 tests failed |
| 77 | `unit/skip-pill-model.test.ts` | an equality turned round | `src/this-week/week-view-model.ts` line 233 | red: 6 of 6 tests failed |
| 78 | `unit/swap-nudge-model.test.ts` | the slot's word for no pattern changed | `src/swap-nudge/swap-nudge-model.ts` line 13 | red: 1 of 2 tests failed |
| 79 | `unit/swap-sheet-model.test.ts` | a both turned either | `src/swap-sheet/swap-sheet-model.ts` line 13 | red: 2 of 6 tests failed |
| 80 | `unit/week-strip-model.test.ts` | a both turned either | `src/this-week/week-strip.ts` line 48 | red: 3 of 11 tests failed |
| 81 | `unit/week-view-model.test.ts` | an equality turned round | `src/this-week/week-view-model.ts` line 233 | red: 7 of 11 tests failed |
| 82 | `unit/wizard-model.test.ts` | an equality turned round | `src/wizard/wizard-model.ts` line 30 | red: 1 of 7 tests failed |
| 83 | `unit/native-change-sheet.test.ts` | a false turned true | `src/change-sheet/overlay-writes.ts` line 91 | red: 1 of 63 tests failed |
| 84 | `integration/native-change-sheet.test.ts` | an equality turned round | `src/change-sheet/overlay-readers.ts` line 139 | red: 5 of 9 tests failed |
| 85 | `sweeps/native-change-sheet.test.ts` | an equality turned round | `src/change-sheet/change-sheet-model.ts` line 207 | red: 14 of 14 tests failed |
| 86 | `integration/week-freeze.test.ts` | a store key a letter off | `core/src/engine/state-refresh.ts` line 201 | red: 1 of 9 tests failed |
| 87 | `integration/test-length.test.ts` | an equality turned round | `core/src/engine/state-refresh.ts` line 101 | red: 4 of 8 tests failed |
| 88 | `integration/run-session-class.test.ts` | a null turned a class | `core/src/engine/state-progress.ts` line 154 | red: 1 of 13 tests failed |
| 89 | `integration/swaps.test.ts` | a not dropped | `src/deck/deck-swaps.ts` line 59 | red: 2 of 9 tests failed |
| 90 | `integration/native-live-bar.test.ts` | a both turned either | `src/run-recorder/live-run.ts` line 206 | red: 3 of 17 tests failed |
| 91 | `integration/native-profile.test.ts` | an equality turned round | `src/bugs/bugs-writes.ts` line 46 | red: 3 of 5 tests failed |
| 92 | `integration/native-watch-import.test.ts` | a check turned round | `src/watch-import/watch-writes.ts` line 64 | red: 34 of 46 tests failed |
| 93 | `integration/native-watch-setup.test.ts` | a both turned either | `src/watch-import/watch-setup-model.ts` line 181 | red: 3 of 8 tests failed |
