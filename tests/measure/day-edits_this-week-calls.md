# Day edits: the nine This Week reports, measured

Written by `node tests/measure/day-edits_this-week-calls.ts` (read-only). Today's page in the VM harness, the ten seeded programs, New York time unless a section says otherwise.

## 1. Mark the day done on the lift's deck closes the run

Read: `week-view-model.ts` (both apps, line for line): `liftDone` is the day closed, `runDone` is the run logged **or the day closed**. The deck's finish (`deck.ts` markDay, the beta's `deck-writes.ts` markDay) writes the day `complete`. `state-day-status.ts` stores a day's status and a part's skip (`ia_parts_`), never a part's done.

| Program | Training days | Days with a run and a lift | Share |
|---|---|---|---|
| half-manny (Mario, NRC half, crossfit) | 70 | 54 | 77.1% |
| 5k race, commercial, strength, beginner | 48 | 30 | 62.5% |
| 10k race, home basic, hypertrophy, advanced | 40 | 30 | 75.0% |
| marathon, crossfit, athletic support, 36-45 | 89 | 70 | 78.7% |
| 1.5 mile test goal, minimal, fat loss, beginner | 55 | 44 | 80.0% |
| 1.5 mile test goal, commercial, balanced | 66 | 44 | 66.7% |
| run base, bodyweight, balanced | 36 | 27 | 75.0% |
| bike ftp, home full, strength support, advanced | 42 | 21 | 50.0% |
| swim 500, commercial, prevention support | 50 | 30 | 60.0% |
| run base and bike base, crossfit, balanced | 45 | 18 | 40.0% |
| **all ten** | 541 | 368 | 68.0% |

On HALF_MANNY, week 1 mon (a run and a lift): one lift logged, then the day marked done as the deck's finish marks it. The day's status: `complete`. Run fields in its log: **none**. So the run card reads done, "Closed out", with no run logged, in both apps.

Every other reader of the closed day counts it whole: the streak and the done tile (`week-readers.ts`, `popups-streaks-reminders.ts`: complete or partial counts), the day strip's check, the completion pop-up's count. None of them reads a run part.

## 2. Reopen on a done lift opens the session sheet

Read: D278 item 4 (`docs/decisions/this-week.md`); `ThisWeek.tsx` (the beta) and `week-view.ts` (today's) route a done lift's Reopen to the day's session sheet, a done run's to its own sheet. What only the sheet offers on a done day: **undo the closed day** (D179), **add a move**, **remove an added move**, the day's notes (the deck's Call it also takes them), the log form's fields. The deck opens on a done day already: its finish reads "Day done" (`deck-model.ts` ctaText) and a tap closes it, so the deck has no way to undo the day.

Nothing to count: the sheet is the one door to undo and to add. Seen on the beta: 117 "all same as todays".

## 3. A moved session comes back on its old day

Read again on the code as it stands (`restMoveCandidates`, `rest-day-shell.ts`; the beta's `rest-sheet-model.ts`; the launch, `state-refresh.ts`). HALF_MANNY week 1: one lift logged on mon, no status. On wed the sheet offers mon, tue, thu, fri, sat (mon is **offered**). Moved onto wed, trained there, then a launch: mon reads **Posterior Chain, a training day again**, wed reads Posterior Chain.

The cause: Move tests the completion and the log's fields; the freeze restores any day with a snapshot, and a logged lift, a set draft or a part skipped alone each make one. Today's measure of how often (`tests/measure/native-rest-sheet_today.md`, section D): at the end of the first trained week Move offers 32 sessions across the ten programs, 2 holding a snapshot; on the copy of Mario's backup 1 of the 3 offered that week.

Snapshots held at the end: mon yes, wed yes. Nothing stored is lost.

## 4. A skip, or an added move, on a day not yet trained, lost at the next launch

Read again on the code as it stands: `state-refresh.ts` lines 213 to 225 and 341 (`_cut = max(_dateCut, _maxTouched + 1)`, then `pruneDayEditsBefore(_cut)`), `state-day-edits.ts`. Swaps are kept for every day the freeze did not restore from a snapshot (V222 D181 R5); the edits are dropped for every week under the cut, whichever days hold a snapshot.

| Before the edit | The edit, on the week's last training day | In the session | After a launch the same evening | Snapshot of that day |
|---|---|---|---|---|
| no day of week 1 trained | skip Kettlebell swing, on sat | kept | kept, `ia_edits_` holds it | none |
| week 1, mon trained and done | skip Kettlebell swing, on sat | kept | **gone**, `ia_edits_` `{}` | none |
| no day of week 1 trained | add Barbell Romanian deadlift, on sat | kept | kept, `ia_edits_` holds it | none |
| week 1, mon trained and done | add Barbell Romanian deadlift, on sat | kept | **gone**, `ia_edits_` `{}` | none |

An untouched day of a touched week is rebuilt from the engine (the freeze is per day) and its edits are pruned with the week. The fix the code already holds for swaps: keep a day's edits unless the freeze restored that day from its snapshot.

## 5. An added move cannot be removed on the deck

Read: today's `deck.css` line 148 hides `.ex-swapchip` on a single lift's card, and the beta's `Deck.tsx` line 932 draws "You added this" only when the card is not a lift (`!lift && x.added`). The swap sheet's measure: an added move is a single lift's card 40 of 40 times (`tests/measure/native-deck-swap_writes.md`, section A). So in both apps the deck shows an added move with no word that it was added and no Remove; only the session sheet removes it, and a not done day's sheet opens only from the deck's own door in neither app (D278 item 1: no chevron).

The deck's one control on it, Skip: on HALF_MANNY week 1 mon, Deadlift added (a snapshot not made), then skipped as the deck skips: in the session there, skipped; the next morning **there, not skipped**. `applyDayEdits` never marks an added block skipped (its own rule: an added move is taken off with Remove, not skipped).

## 6. The Monday after the clocks go forward reads as the week before

Read: the readers that count whole days as milliseconds with `Math.floor` from a local Monday midnight. **Core:** `state-refresh.ts:173` (the launch's current week, which sets the freeze cut and which weeks pierce), `state-progress.ts:134` (`programWeekAt`, the week Progress holds back), `state-overlays.ts:55` (`weekOfDate`, the week an injury or a trip starts and ends). **Today's page:** `week-view-sections.ts:53` (`calcCurrentWeek`), `programs.ts:211` (a listed program's week). **The beta:** `week-readers.ts:75` (its calcCurrentWeek). The two This Week models round (`week-view-model.ts:227`, both apps), so on that Monday the strip and the current week disagree.

Each count below is core's `programWeekAt` and `weekOfDate` against the calendar (whole local dates), for a 14 week program started on every Monday of 2026 and 2027.

| Time zone | Programs (starts) | With a Monday read a week low | Mondays read low, of all program Mondays | Most in one program |
|---|---|---|---|---|
| America/New_York | 104 | 25 (24.0%) | 178 of 1456 (12.2%); `weekOfDate` 178 | 13 |
| America/Los_Angeles | 104 | 25 (24.0%) | 178 of 1456 (12.2%); `weekOfDate` 178 | 13 |
| Europe/London | 104 | 26 (25.0%) | 182 of 1456 (12.5%); `weekOfDate` 182 | 13 |
| Australia/Sydney | 104 | 26 (25.0%) | 182 of 1456 (12.5%); `weekOfDate` 182 | 13 |
| Pacific/Auckland | 104 | 26 (25.0%) | 182 of 1456 (12.5%); `weekOfDate` 182 | 13 |
| America/Phoenix | 104 | 0 (0.0%) | 0 of 1456 (0.0%); `weekOfDate` 0 | 0 |

Only Mondays: every other day of the week lands right, and the autumn change reads right. A start in summer time is not touched by the next spring (the offset comes back to the start's). Mario's active program has no Monday after a spring change inside it.

## 7. The mile nudge never reads a card as skipped

Read: `mile-nudge-model.ts` `easyCard` (both apps, line for line) tests `comp[key] === 'skipped'`; `nudge-screen.ts` (the beta) and today's screen hand it `readCompleted`, whose values are records (`{status, ts}`). A part skipped alone (`ia_parts_`) is not read at all.

On HALF_MANNY's first easy run card (w1_tue), a distance and a time logged: with no mark the card counts; with the day skipped as the store holds it (a record) it **counts**; with the bare word the code expects it does not count.

How often: no standard history reaches it (a day skipped there carries a note and no run). It takes a run's distance and time typed, then the day skipped (the session sheet), or the run skipped on its own after its fields were saved. When it happens the skipped run is one of the two the nudge judges.

## 8. The swap nudge counts taps, not sessions

Read: `countSwap` (`state-swaps.ts`, core, so both apps): a swap of the same lift to the same replacement adds one, any other choice resets to one, an undo (`undoSwap`, the beta's put it back) takes nothing off, and nothing keys the count by day.

On HALF_MANNY week 1 mon, Barbell Romanian deadlift to Deadlift, swapped and put back twice, then swapped a third time, all on one day: the count reads 1, 2, 3; the nudge raised 1 time. One session, three taps.

The golden case "a day's swaps and edits, made and undone, and the nudge" holds the same count (`tests/integration/stored-state.test.ts`). Turning the nudge down marks the pair offered for good.

## 9. The rest sheet warns about the day a session leaves

Read: `restMoveCollisions` (today's `rest-day-shell.ts:258`, the beta's `rest-sheet-model.ts:168`, line for line): the neighbours of the rest day that train the moved session's region, the day the session leaves included, inside the week (Sunday's Monday after and Monday's Sunday before are not read). Every rest day of every week of the ten programs, against every training day of its week with a region (Move's offer, before anything is logged):

| Program | Moves offered (a session with a region onto a rest day) | Warned | Warned about the leaving day alone (false) | The leaving day named beside a real one |
|---|---|---|---|---|
| half-manny (Mario, NRC half, crossfit) | 96 | 36 | 24 | 0 |
| 5k race, commercial, strength, beginner | 36 | 12 | 6 | 0 |
| 10k race, home basic, hypertrophy, advanced | 48 | 0 | 0 | 0 |
| marathon, crossfit, athletic support, 36-45 | 114 | 59 | 48 | 0 |
| 1.5 mile test goal, minimal, fat loss, beginner | 88 | 22 | 22 | 0 |
| 1.5 mile test goal, commercial, balanced | 49 | 10 | 5 | 0 |
| run base, bodyweight, balanced | 81 | 27 | 27 | 0 |
| bike ftp, home full, strength support, advanced | 35 | 14 | 7 | 0 |
| swim 500, commercial, prevention support | 80 | 0 | 0 | 0 |
| run base and bike base, crossfit, balanced | 76 | 24 | 20 | 0 |
| **all ten** | 703 | 204 | 159 (77.9% of warnings) | 0 |

Warnings that name only real neighbours: 45. A warning about the leaving day is wrong on its face: that day becomes the rest once the session moves.
