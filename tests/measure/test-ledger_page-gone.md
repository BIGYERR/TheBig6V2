# The tests that stay, run with the old app gone

Written by `node tests/measure/test-ledger_page-gone.mjs <a copy of the tree>`. In the copy: `frontends/app`, `dist-github-pages`, `index.html`, `tests/harness.js` removed, and no page built before the run.

167 files. 167 green, 0 red. 2728 tests ran (2726 passed, 0 failed, 2 skipped).

| File | Plan | Tests that ran | With the old app gone |
|---|---|---|---|
| `integration/adjacent-day-dedupe.test.ts` | RE-POINTED | 11 | green |
| `integration/boot.test.ts` | SPLIT | 5 | green |
| `integration/cardio-sessions.test.ts` | RE-POINTED | 38 | green |
| `integration/clock-format.test.ts` | SPLIT | 14 | green |
| `integration/compound-tier.test.ts` | SPLIT | 5 | green |
| `integration/core-engine.test.ts` | NEW | 14 | green |
| `integration/core-trunk.test.ts` | RE-POINTED | 23 | green |
| `integration/deload.test.ts` | RE-POINTED | 17 | green |
| `integration/duplicate-movements.test.ts` | RE-POINTED | 13 | green |
| `integration/easy-run-ceiling.test.ts` | RE-POINTED | 11 | green |
| `integration/equipment-tiers.test.ts` | RE-POINTED | 38 | green |
| `integration/exercise-bench.test.ts` | RE-POINTED | 18 | green |
| `integration/injury-overlays.test.ts` | SPLIT | 29 | green |
| `integration/leg-accessory.test.ts` | SPLIT | 12 | green |
| `integration/leg-day-volume.test.ts` | RE-POINTED | 10 | green |
| `integration/leg-lift-placement.test.ts` | RE-POINTED | 12 | green |
| `integration/long-run-day.test.ts` | RE-POINTED | 12 | green |
| `integration/mile-anchor.test.ts` | SPLIT | 14 | green |
| `integration/native-bugs-tab.test.ts` | FROZEN | 2 | green |
| `integration/native-cardio-sheet.test.ts` | FROZEN | 3 | green |
| `integration/native-change-sheet.test.ts` | FROZEN | 9 | green |
| `integration/native-deck-logging.test.ts` | FROZEN | 6 | green |
| `integration/native-deck-swap.test.ts` | FROZEN | 4 | green |
| `integration/native-deck.test.ts` | FROZEN | 4 | green |
| `integration/native-live-bar.test.ts` | FROZEN | 17 | green |
| `integration/native-pop-ups.test.ts` | FROZEN | 3 | green |
| `integration/native-profile.test.ts` | FROZEN | 5 | green |
| `integration/native-program-list.test.ts` | FROZEN | 13 | green |
| `integration/native-progress.test.ts` | FROZEN | 8 | green |
| `integration/native-random-workout.test.ts` | FROZEN | 5 | green |
| `integration/native-recording-screen.test.ts` | FROZEN | 13 | green |
| `integration/native-rest-sheet.test.ts` | FROZEN | 6 | green |
| `integration/native-session-sheet.test.ts` | FROZEN | 7 | green |
| `integration/native-store.test.ts` | FROZEN | 4 | green |
| `integration/native-this-week.test.ts` | FROZEN | 30 | green |
| `integration/native-watch-import.test.ts` | FROZEN | 46 | green |
| `integration/native-watch-setup.test.ts` | FROZEN | 8 | green |
| `integration/native-wizard.test.ts` | FROZEN | 12 | green |
| `integration/pace-clock.test.ts` | SPLIT | 19 | green |
| `integration/power-block.test.ts` | RE-POINTED | 8 | green |
| `integration/program-output.test.ts` | RE-POINTED | 5 | green |
| `integration/program-shape.test.ts` | SPLIT | 31 | green |
| `integration/race-date.test.ts` | SPLIT | 5 | green |
| `integration/run-names.test.ts` | RE-POINTED | 17 | green |
| `integration/run-session-class.test.ts` | SPLIT | 13 | green |
| `integration/run-week-layout.test.ts` | RE-POINTED | 55 | green |
| `integration/run-wrapper.test.ts` | CARRIED | 8 | green |
| `integration/runner-armor-circuit.test.ts` | RE-POINTED | 17 | green |
| `integration/session-budget.test.ts` | RE-POINTED | 20 | green |
| `integration/supersets.test.ts` | SPLIT | 5 | green |
| `integration/swaps.test.ts` | SPLIT | 9 | green |
| `integration/swim.test.ts` | SPLIT | 23 | green |
| `integration/test-length.test.ts` | SPLIT | 8 | green |
| `integration/test-week.test.ts` | RE-POINTED | 38 | green |
| `integration/week-freeze.test.ts` | RE-POINTED | 9 | green |
| `sweeps/adjacent-day-dedupe.test.ts` | RE-POINTED | 10 | green |
| `sweeps/cardio-sessions.test.ts` | RE-POINTED | 5 | green |
| `sweeps/core-trunk.test.ts` | RE-POINTED | 1 | green |
| `sweeps/deload.test.ts` | RE-POINTED | 11 | green |
| `sweeps/duplicate-movements.test.ts` | RE-POINTED | 15 | green |
| `sweeps/equipment-tiers.test.ts` | RE-POINTED | 36 | green |
| `sweeps/injury-overlays.test.ts` | SPLIT | 4 | green |
| `sweeps/leg-accessory-trim-order.test.ts` | RE-POINTED | 8 | green |
| `sweeps/leg-accessory.test.ts` | RE-POINTED | 8 | green |
| `sweeps/leg-lift-placement.test.ts` | RE-POINTED | 5 | green |
| `sweeps/long-run-day.test.ts` | RE-POINTED | 5 | green |
| `sweeps/mile-anchor.test.ts` | RE-POINTED | 12 | green |
| `sweeps/native-bugs-tab.test.ts` | FROZEN | 1 | green |
| `sweeps/native-cardio-sheet.test.ts` | FROZEN | 1 | green |
| `sweeps/native-change-sheet.test.ts` | FROZEN | 14 | green |
| `sweeps/native-deck-logging.test.ts` | FROZEN | 1 | green |
| `sweeps/native-deck-swap.test.ts` | FROZEN | 1 | green |
| `sweeps/native-deck.test.ts` | FROZEN | 1 | green |
| `sweeps/native-pop-ups.test.ts` | FROZEN | 1 | green |
| `sweeps/native-program-list.test.ts` | FROZEN | 11 | green |
| `sweeps/native-progress.test.ts` | FROZEN | 21 | green |
| `sweeps/native-random-workout.test.ts` | FROZEN | 1 | green |
| `sweeps/native-rest-sheet.test.ts` | FROZEN | 11 | green |
| `sweeps/native-session-sheet.test.ts` | FROZEN | 2 | green |
| `sweeps/native-this-week.test.ts` | FROZEN | 5 | green |
| `sweeps/native-wizard.test.ts` | FROZEN | 46 | green |
| `sweeps/pace-clock.test.ts` | RE-POINTED | 10 | green |
| `sweeps/program-output.test.ts` | RE-POINTED | 1 | green |
| `sweeps/program-shape.test.ts` | RE-POINTED | 3 | green |
| `sweeps/run-session-class.test.ts` | SPLIT | 3 | green |
| `sweeps/run-week-layout.test.ts` | RE-POINTED | 12 | green |
| `sweeps/runner-armor-circuit.test.ts` | RE-POINTED | 9 | green |
| `sweeps/session-budget.test.ts` | RE-POINTED | 16 | green |
| `sweeps/swim.test.ts` | RE-POINTED | 9 | green |
| `sweeps/swipe-deck.test.ts` | RE-POINTED | 3 | green |
| `sweeps/test-week.test.ts` | RE-POINTED | 10 | green |
| `unit/add-sheet-model.test.ts` | CARRIED | 3 | green |
| `unit/bug-report-model.test.ts` | CARRIED | 5 | green |
| `unit/calendar-days.test.ts` | NEW | 5 | green |
| `unit/cardio-card-model.test.ts` | CARRIED | 3 | green |
| `unit/cardio-fields-model.test.ts` | CARRIED | 5 | green |
| `unit/cardio-goal-model.test.ts` | CARRIED | 10 | green |
| `unit/cardio-sheet-model.test.ts` | CARRIED | 7 | green |
| `unit/change-sheet-model.test.ts` | CARRIED | 8 | green |
| `unit/claims.test.ts` | KEEP | 4 | green |
| `unit/clock-format.test.ts` | RE-POINTED | 6 | green |
| `unit/day-detail-model.test.ts` | CARRIED | 9 | green |
| `unit/deck-model.test.ts` | CARRIED | 4 | green |
| `unit/design-tokens.test.ts` | KEEP | 4 | green |
| `unit/dot-chart-model.test.ts` | CARRIED | 4 | green |
| `unit/e2e-collage.test.ts` | KEEP | 38 | green |
| `unit/e2e-flow.test.ts` | KEEP | 10 | green |
| `unit/e2e-images.test.ts` | KEEP | 7 | green |
| `unit/e2e-parity.test.ts` | KEEP | 6 | green |
| `unit/e2e-report.test.ts` | KEEP | 20 | green |
| `unit/engine-check.test.ts` | KEEP | 14 | green |
| `unit/exercise-bench.test.ts` | RE-POINTED | 5 | green |
| `unit/fit-file.test.ts` | KEEP | 4 | green |
| `unit/goal-sheet-model.test.ts` | CARRIED | 6 | green |
| `unit/gps-recording.test.ts` | KEEP | 38 | green |
| `unit/landing.test.ts` | KEEP | 12 | green |
| `unit/ledger-model.test.ts` | CARRIED | 7 | green |
| `unit/maestro-flows.test.ts` | KEEP | 7 | green |
| `unit/maestro-numbers.test.ts` | KEEP | 6 | green |
| `unit/mile-nudge-model.test.ts` | CARRIED | 16 | green |
| `unit/mile-sheet-model.test.ts` | CARRIED | 5 | green |
| `unit/native-backup-import.test.ts` | EXPO OWN | 9 | green |
| `unit/native-bugs-tab.test.ts` | EXPO OWN | 37 | green |
| `unit/native-cardio-sheet.test.ts` | EXPO OWN | 30 | green |
| `unit/native-change-sheet.test.ts` | EXPO OWN | 63 | green |
| `unit/native-deck-logging.test.ts` | EXPO OWN | 26 | green |
| `unit/native-deck-swap.test.ts` | EXPO OWN | 17 | green |
| `unit/native-deck.test.ts` | EXPO OWN | 43 | green |
| `unit/native-live-bar.test.ts` | EXPO OWN | 48 | green |
| `unit/native-look.test.ts` | EXPO OWN | 17 | green |
| `unit/native-pop-ups.test.ts` | EXPO OWN | 23 | green |
| `unit/native-profile.test.ts` | EXPO OWN | 26 | green |
| `unit/native-program-list.test.ts` | EXPO OWN | 58 | green |
| `unit/native-progress.test.ts` | EXPO OWN | 53 | green |
| `unit/native-random-workout.test.ts` | EXPO OWN | 35 | green |
| `unit/native-recording-screen.test.ts` | EXPO OWN | 66 | green |
| `unit/native-rest-sheet.test.ts` | EXPO OWN | 66 | green |
| `unit/native-run-recorder.test.ts` | EXPO OWN | 50 | green |
| `unit/native-session-sheet.test.ts` | EXPO OWN | 89 | green |
| `unit/native-shell.test.ts` | EXPO OWN | 30 | green |
| `unit/native-tab-bar.test.ts` | EXPO OWN | 59 | green |
| `unit/native-this-week.test.ts` | EXPO OWN | 47 | green |
| `unit/native-watch-import.test.ts` | EXPO OWN | 52 | green |
| `unit/native-watch-setup.test.ts` | EXPO OWN | 41 | green |
| `unit/native-wizard.test.ts` | EXPO OWN | 75 | green |
| `unit/pop-up-model.test.ts` | CARRIED | 4 | green |
| `unit/program-chips-model.test.ts` | CARRIED | 4 | green |
| `unit/program-detail-model.test.ts` | CARRIED | 3 | green |
| `unit/program-list-model.test.ts` | CARRIED | 5 | green |
| `unit/progress-model.test.ts` | CARRIED | 8 | green |
| `unit/random-workout-model.test.ts` | CARRIED | 5 | green |
| `unit/run-charts-model.test.ts` | CARRIED | 9 | green |
| `unit/runlog.test.ts` | CARRIED | 15 | green |
| `unit/semver.test.ts` | SPLIT | 19 | green |
| `unit/session-log-model.test.ts` | CARRIED | 5 | green |
| `unit/session-sections-model.test.ts` | CARRIED | 9 | green |
| `unit/sheet-marks-model.test.ts` | CARRIED | 3 | green |
| `unit/skip-pill-model.test.ts` | CARRIED | 6 | green |
| `unit/stored-state.test.ts` | SPLIT | 97 | green |
| `unit/swap-nudge-model.test.ts` | CARRIED | 2 | green |
| `unit/swap-sheet-model.test.ts` | CARRIED | 6 | green |
| `unit/walk-tape.test.ts` | NEW | 26 | green |
| `unit/watch-import.test.ts` | KEEP | 24 | green |
| `unit/week-strip-model.test.ts` | CARRIED | 11 | green |
| `unit/week-view-model.test.ts` | CARRIED | 11 | green |
| `unit/wizard-model.test.ts` | CARRIED | 7 | green |
| `unit/worktree-deps.test.ts` | KEEP | 7 | green |
