# The rehearsal's comparison: a copy of a real backup in the beta, every screen held to today's

Measured Post-v0.263.0 (2026-12-01, `chat/cutover-prep`), read-only. Read: `MIGRATION.md` phase 5 and section 3.3,
`docs/decisions/data-backup.md` (D264, D287, D289, D297), `core/src/engine/state-backup.ts` through its callers,
`tests/support/stored-state.ts` and the fifteen `tests/support/native-*.ts` walkers. No backup of Mario's was read.
Whatever a rehearsal reads off his backup reaches a tracked file as counts only, and its script stays in the scratchpad
(CLAUDE.md, Security).

## 1. The two kinds of backup

| | Today's app | The beta |
|---|---|---|
| File | `asylum-backup-<date>.json` | `asylum-next-backup-<date>.json` |
| Shape | `{kind, format, version, made, data}`, `kind` `asylum-backup`, `format` 1, `data` every `ia_` key as stored, as strings (D264) | the same, `kind` `asylum-next-backup` (D297) |
| Loads | its own kind alone; the beta's is "That file is not an Asylum backup." | both kinds (D297 item 3); after a load every key is checked against the file by value and by sha256, and on any miss nothing is kept (D287) |

The rehearsal uses a file today's app saves on his phone, of today's kind: the one the real move loads.

## 2. How the copy is restored, twice

1. **In the harness, on the Mac (the comparison).** A test phone (`Phone`, `tests/support/stored-state.ts`) is given
   the file through the page's own loader (`readBackup`, then `loadBackupData` on what it read, as Load it runs them), then launched at a
   pinned instant. Every walker takes that phone: it hands the page's keys to the beta's store (`phoneStore`,
   `support/native-this-week.ts`), lets the beta's own launch run on them (`liveProgram`, D289's launch writes), and
   compares the two apps' views and keys. The walkers were built over seeded histories; none was run over a loaded
   backup as its start, and no script does so today.
2. **On the simulator (what the harness cannot see).** The file dropped into the simulator's Files; the beta's Bugs,
   Load a backup, Load it; today's app beside it (its Cordova simulator build, or the page in the simulator's Safari).

Launch it twice: at the file's own `made` instant and at the session's day. A launch freezes past days and picks the
week in view by the clock, so the two can differ for a reason that is not a defect.

## 3. What the existing walkers already cover

Each compares the beta's view to today's page's, and every `ia_` key after each tap, on the ten seeded programs (and
HALF_MANNY's history inside the 60-second check). Counts are the ones their sessions recorded in `MIGRATION.md`.

| Walker (`tests/support/`) | Draws compared | Taps compared |
|---|---|---|
| `native-launch.ts` | the launch: the program in hand whole, every key after the launch's writes | |
| `native-this-week.ts` | This Week, launch and draw, every launch of every history | |
| `native-deck.ts` | every card of every training day (2,755 days across the ten) | |
| `native-deck-logging.ts`, `native-deck-swap.ts` | the swap sheet (12,131) | 11,818 deck taps; 4,677 swap taps |
| `native-pop-ups.ts` | every pop-up raised (484 across 383 launches) | its taps |
| `native-session-sheet.ts` | every sheet (2,755) and add sheet (2,755) | 1,331 sheet taps; 1,812 add sheet taps |
| `native-cardio-sheet.ts` | the cardio card | 3,906 taps |
| `native-progress.ts` | the whole of Progress | 250, 150 and 120 taps |
| `native-program-list.ts` | the list, the goal sheet, the mile pencil | its taps |
| `native-rest-sheet.ts` | both views of the rest sheet, This Week under it | its taps |
| `native-change-sheet.ts` | Hurt?, Traveling?, the chips, the check in | its taps |
| `native-wizard.ts` | every step | to Generate (no stored state before it, so not for the rehearsal) |
| `native-random-workout.ts` | the sheet, See All | 1,579 taps, 908 draws |
| `native-bugs-tab.ts` | the look, the data block, the report | its taps; today's page turning the beta's file away |

So the rehearsal's comparison (MIGRATION.md phase 5 step 1: every week, every day, every logged set and run,
Progress, the ledger, streaks) is these walkers started from his phone instead of a seeded one: the draws on every
week and day of every program in the file, then the taps on a scratch copy.

## 4. What it would still have to see by hand on the simulator

1. **The real store.** The walkers run the beta's store under `node:sqlite` with the kv-store's own statements; the
   simulator runs expo-sqlite under Hermes. Load the copy and read the line: every key loaded, every hash matching.
2. **Hermes's printing.** The walkers run the beta's TypeScript under Node's V8. Dates, numbers and paces on every
   tab, read beside today's (MIGRATION.md 4.2's rule: printed by core's formatters only).
3. **The look.** Fonts, line heights, colours, night mode, beside today's: the walkers compare words and markup, not
   pixels.
4. **The run cards as drawn** (the walkers read their markup as the drawer reads it).
5. **The Files picker and the share sheet:** Load a backup with its question, Save a backup and the file's name and
   kind.
6. **The cold start and the tab refusals** with no program, then after the load.
7. **The recorder's list after an install over the Cordova build,** holding today's raw runs (`cutover_bundle-move.md`
   section 4). It needs the real bundle id on the simulator for that run.
8. **What is owed by decision, seen as absent and nothing else:** the rest timer (decision 19) and, unless ruled
   otherwise, the edge swipe back (`cutover_gap-list.md`, finding 1).
9. **The engine check** belongs to the phone on the release build (phase 5 step 2), not the simulator.

Motion is not compared (decision 14).

## 5. What a tracked file may hold from his copy

Counts only: programs, weeks, days, cards, sheets, taps, keys and families compared, and how many differ, each
difference named by its kind (a word, a number, a key) and never by its value, name, date or note.
