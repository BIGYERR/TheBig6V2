# The cutover's gap list: what today's app has that the beta does not yet hold equal

Measured Post-v0.263.0 (2026-12-01, `chat/cutover-prep`), read-only, at `origin/dev` 0bf9c39 (`main` e10f85b). Read off
the code: today's page (`frontends/app/src/legacy/src`, its 5 HTML partials and 26 script files), today's Angular
screens (`frontends/app/src/app/screens`, 23 folders, 41 components), today's native plugins
(`frontends/app/plugins-src`) and the beta (`frontends/native`), with each piece's decision file and the measures
the phase 3 and phase 4 sessions wrote. Nothing built, nothing run on a phone or a simulator, no backup read.

"Held equal" means a walker in `tests/support/native-*.ts` holds the beta's view and its stored keys equal to today's
page after every draw or tap (the rule every phase 3 session kept). "Planned" names where the piece is built.

## 1. Screens, sheets, pop-ups and gestures

| # | Today's piece | Where today draws it | The beta | Planned |
|---|---|---|---|---|
| 1 | The tab bar: Programs, This Week, Progress, Bugs; This Week and Progress refused with no active program | `frames/tab-bar.ts`, legacy `tabGo` | Built, held equal (`App.tsx`, `tabRefused`) | Done |
| 2 | **The cold start with no program** opens Programs | `frames/home-screen.ts` | Opens Bugs (section 12 of the handoff) | Profile page session, D298 (a phase 4 Fable session) |
| 3 | Programs: the list, a card's detail, rename, Set Active, Archive, Delete Forever, the goal sheet, the mile pencil and its lock | `program-list/`, `goal-sheet/`, `mile-sheet/` | Built, held equal (row 5) | Done |
| 4 | This Week: the strip and its marks, the cards, the Skip pill, the rest card, the race date, Program Start, the copy button, Hurt? and Traveling? with their chips and check in, the mile nudge, Random Workout's door and counter | `week-view/`, `marks/`, `change-sheet/`, `mile-nudge/` | Built, held equal (phase 2, rows 5 and 7) | Done |
| 5 | The swipe deck: cards, set logging, Call it, swap, the pager, the opening | `deck/` | Built, held equal (rows 1 and 7) | Done |
| 6 | The session sheet with its log, the 1RM card, the add sheet, the swap sheet, the RPE card | `day-detail/`, `add-sheet/`, `swap-sheet/`, `rpe-info/` | Built, held equal (rows 2 and 7) | Done |
| 7 | The run card's cardio sheet and log wheels | `day-detail/cardio-*` | Built, held equal (row 3) | Done |
| 8 | The rest day sheet (Move a session here; Log cardio) | legacy `rest-day-shell.ts` | Built, held equal (row 5) | Done |
| 9 | The swap nudge | `swap-nudge/` | Built, held equal (row 7) | Done |
| 10 | Progress: chips, archived bar, dot charts, Lift Ledger, Session Journal, 1RM estimator, run cards | `progress/`, `frames/progress-frame.ts` | Built, held equal (row 4) | Done |
| 11 | The wizard, 7 steps, and the generating screen | `wizard/`, `frames/generating-screen.ts` | Built, held equal (row 6) | Done |
| 12 | Random Workout | `random-workout/` | Built, held equal (row 7) | Done |
| 13 | The pop-ups (completion with streak and season, the day after reminder, the nudge, the injury and travel pop-ups, the Wildcard's) and the toast | `pop-up/`, `toast/` | Built, held equal (rows 1, 5, 7) | Done |
| 14 | Bugs: the bug report, Look, Your data (Save, Load and its question), the Engine row, the Run recorder row, the build label | `bug-report/`, legacy `data-backup.ts`, `engine-check-row.ts` | Built, held equal (row 7; the Run recorder row in phase 4) | Done; its shape moves to Profile under D298 |
| 15 | The Run recorder as today's (eleven calls, the screen, the second row, GPX share) | `run-recorder/`, `ia-gps` | Built, seen on the phone (IA Next 133) | Done |
| 16 | **The rest timer:** the floating tab on the edge, its card and Start, the Dynamic Island and the lock screen (Live Activity), the widget's drawing | `rest-timer/`, `ia-island`, `RestTimerWidget.swift` | None (D295 took the floating timer out; decision 19 put the island off) | **After the migration** (decision 19). From cutover his phone has no rest timer |
| 17 | **The edge swipe back** (D277): a finger from the left edge goes back a page on the session sheet, the swap and add sheets, Random Workout, the rest day sheet, Traveling?, the goal sheet, the mile sheet and its lock, the deck and the recorder | `frames/swipe-back.ts`, `swipe-back-model.ts` | **None.** No code names it; no decision file has an Expo entry for D277; every page closes by its Back alone | **Nowhere. A finding** |
| 18 | The update banner | legacy `update-check.ts`, `update-banner/` | None | **Not owed.** In the iOS app it reads its own bundled file, so it never shows there (`frontends/app/README.md`, iOS); it is the Pages app's alone |

Not today's, so no gap, but phase 4 still owes them to the beta before the cutover: the recording screen as D272
items 3 to 5 rule it (two sessions), the watch import's read and its guided setup (two sessions), the Profile page
(one session), all queued for Fable; then phase 4's exit gate on his phone. And ruled builds that change both apps
are queued for Fable too (the Wildcard's D299 to D301, This Week's D302 to D309, the wizard's D310 to D315, the copy
pass's D316 to D320): built in both, they leave the two apps equal.

## 2. Stored keys

Every `ia_` key family today's page writes, against the beta (counts are the places each family's name is written
in source, `core/src` and `frontends/app/src` against `frontends/native`).

| Family | Today's | The beta | Held equal |
|---|---|---|---|
| `ia_programs`, `ia_active` | 3, 3 | 1, 2 (through core) | every launch and tap of every walk |
| `ia_logs_`, `ia_hist_`, `ia_comp_`, `ia_parts_` | 7, 7, 4, 4 | 2, 2, 1, 2 | yes |
| `ia_exw_` | 4 | 1 | yes |
| `ia_edits_`, `ia_swaps_`, `ia_swapct_`, `ia_moves_` | 3, 3, 3, 4 | 1, 1, 1, 3 | yes |
| `ia_wild_` | 3 | 1 | yes |
| `ia_pop_dismiss_`, `ia_pop_idx_`, `ia_remind_last_`, `ia_reminded_`, `ia_season_shown_` | 2, 2, 2, 4, 4 | 2, 2, 2, 5, 4 | yes |
| `ia_theme` | 1 | 1 | yes (the Look row) |

**17 of 17 families are read and written by the beta through core's own readers and writers.** No family today's
app stores is missing. Two new stores are ruled and not built, each in both apps: `ia_wildlog_<program>` (D301,
the Wildcard build) and D302's done mark (the This Week build).

Stored outside the `ia_` keys:

| What | Today's | The beta | At the cutover |
|---|---|---|---|
| The web view's storage (every `ia_` key) | `Library/WebKit` of `com.bigyerr.ironasylum` | none | stays on disk, unread (section 4.4) |
| The recorder's raw runs | `Application Support/ia-gps/<id>.jsonl` | the same folder, the same Swift | **crosses by the update, not by the backup** (`cutover_bundle-move.md`) |
| The store | the web view's `localStorage` | SQLite `iron-asylum-state` (expo-sqlite kv-store) | a new, empty file in the real container |
| A saved backup | handed to the share sheet | its cache folder, then the share sheet | the kind it saves under is a call (D297) |
| A running Live Activity | the rest timer's | none | ended with the app |

## 3. What the delete step of phase 5 rests on (tests)

Phase 5 deletes the Cordova project, the Angular app, the legacy script, the VM harness, the app's Docker journeys and
the parity collage once cutover holds. Cannot break 5 asks that no test goes before its replacement passes and was
red on a break.

- **The ledger** (`tests/measure/rn-migration_test-ledger.md`, 179 rows, last written 2026-11-27): 16 of 60 REPLACE
  rows name a replacement, 44 do not; 6 of 47 RE-POINT rows do, 41 do not; 2 of 10 RETIRE rows name what takes their place.
  Most of the 44 REPLACE rows are engine tests that boot the page only to build a program (they read as RE-POINT
  once the page goes). **Re-pointing them at core before the harness is deleted is planned nowhere. A finding.**
- **Section 3.3's four Maestro journeys and the numbers check** (the old build's visible text against the beta's
  accessibility tree) were planned to replace the app's Docker journeys and the parity collage. No Maestro flow, no
  Jest screen test and no accessibility read exists in the repo. The walkers in `tests/support/native-*.ts` hold the
  beta equal to the page in Vitest instead. **Whether the walkers stand in for them is planned nowhere. A finding.**
- **The rest timer's tests:** decision 19 leaves them for phase 5 to settle; with no beta timer there is no
  replacement for them to wait on.

## 4. Findings (planned nowhere)

1. The edge swipe back (D277) is in today's iOS app and not in the beta.
2. The ledger's 44 REPLACE and 41 RE-POINT rows with no replacement, which the harness's deletion needs.
3. Section 3.3's Maestro journeys and numbers check, which the e2e journeys' and the collage's deletion needs.
4. The rest timer's tests at the deletion (decision 19, open).

5. **Added 2026-12-12, missed by this list and raised by Mario in the cutover's chat:** the liquid tab bar (D266
   P-LIQUIDTAB: the highlight that glides and stretches, the drag, the press that shows) is in today's app and not
   in the beta. Row 1 read the tab bar as built because its words and refusals are held equal; its motion is not
   compared (decision 14). Answered: built right after the move (`MIGRATION.md` section 6, decision 27).

Two pieces are owed by decision, not missing: the rest timer (after the migration) and the cold start (the Profile
session).
