/**
 * @ia/core's engine (architecture phase D, docs/architecture-migration.md): the app's 17 engine files, moved here as
 * strict TypeScript and typed without a change to the code. Each one is also a piece of the app's page:
 * frontends/app/src/legacy/src/order.json lists it as engine/<name>.ts, and the build takes its types out, so the page
 * carries the JavaScript it always ran (tools/same-script.mjs, tools/engine-move.mjs). This entry is the engine's public
 * face for the other consumers (the tests now, the Angular screens in phase E); it is never a piece of the page.
 */
export { buildProgram } from './budget-engine-d.ts';
// The stored state's store (docs/decisions/stored-state.md): beside the engine while the page is built from this folder.
export { memoryStore, storageStore } from './state-store.ts';
export type { StateStore, StorageLike } from './state-store.ts';
// The lift log, ia_exw_<program> (v0.261.3).
export { dedupeExDayEntries, entryDay, readLiftLog, recordLift, weeklyBest, writeLiftLog } from './state-lift-log.ts';
export type { LiftEntry, LiftLog, LiftRecord, LiftRow } from './state-lift-log.ts';
// The day's log, completion, skipped parts and the lift's done mark, ia_logs_, ia_comp_, ia_parts_ (v0.261.4) and
// ia_partdone_<program> (1.6.0, D302).
export {
  CARDIO_PARK_FIELDS, dayStoreKey, dropSetDraft, readDayLogs, recordSetDraft, runPartLogged, setDraftOf, writeDayLogs,
} from './state-day-log.ts';
export type { DayLogs, SetDraftInput, StoredDayEntry } from './state-day-log.ts';
export {
  clearDayParts, clearDayStatus, dayStatus, liftMarked, markLiftDone, partsOfDay, readCompleted, readPartSkips,
  readPartsDone, reopenLift, setDayStatus, settleDayParts, skipDayPart, writeCompleted, writePartSkips,
} from './state-day-status.ts';
export type { Completed, DayStatusRecord, PartsDone, PartSkips } from './state-day-status.ts';
// The day history, ia_hist_<program> (v0.261.5).
export { readDayHistory, recordDaySnapshot, refreshDaySnapshot, writeDayHistory } from './state-day-history.ts';
export type { DayHistory } from './state-day-history.ts';
// The session swaps, the swap counts and the day edits, ia_swaps_, ia_swapct_ and ia_edits_<program>, and the program
// list, the active program and the Wildcard's record, ia_programs, ia_active and ia_wild_<program> (v0.261.6).
export {
  SWAP_NUDGE_AT, _dayPlanCfg, addSwapRecord, applyAddedSwaps, applySessionSwaps, countSwap, dropSwapRecord, markSwapNudged, readSwapCounts,
  readSwaps, writeSwapCounts, writeSwaps,
} from './state-swaps.ts';
export type { SwapCount, SwapCounts, SwapPlace, SwapRecord, Swaps } from './state-swaps.ts';
export {
  addAddEdit, addSkipEdit, applyDayAdds, applyDayEdits, applyDaySkips, dropAddEdit, dropSkipEdit, pruneDayEditsBefore, pruneDayEditsRestored, readDayEdits, ssSkipToken,
  writeDayEdits,
} from './state-day-edits.ts';
export type { AddedMove, DayEdit, DayEdits } from './state-day-edits.ts';
export {
  lastWildMove, readActiveProgramId, readPrograms, readWildcardDone, readWildLog, recordWildLog, writeActiveProgramId,
  writePrograms, writeWildcardDone,
} from './state-programs.ts';
export type { WildcardDone, WildLog, WildLogEntry, WildLogMove } from './state-programs.ts';
// The overlays (travel, injury) spliced into a rebuilt program, read off the stored program (v0.262.1).
export { _progDayDate, dayOverlayInfo, hurtRuns, overlayWeekRange, paceShiftMap, spliceOverlays, weekOfDate } from './state-overlays.ts';
export type {
  HeldDay, HeldGrid, HeldItem, HeldSection, OverlaidProgram, Overlay, OverlayWeekRange, ProgramDayDate, Spanned, Started,
} from './state-overlays.ts';
// What a launch hands back for a stored program: the rebuild, the freeze and what is laid back on it (v0.262.2).
export { applyRestDayMoves, progTestPin, refreshStoredProgram } from './state-refresh.ts';
export type { RefreshReport, RestMove, StoredProgram, TestPin } from './state-refresh.ts';
// Where an athlete joined a race plan, cfg._runOpen (D357 A6).
export { longestRunAnswer, runOpenOf, touchedDays } from './state-run-open.ts';
export type { OpeningProgram } from './state-run-open.ts';
// A race moved, or a race goal switched (D357 A7 calls 15 and 16).
export { lineUpWithRace, raceDateHolds } from './state-race-move.ts';
export type { RaceBefore, RaceMove, RacingProgram } from './state-race-move.ts';
export type { EngineCfg, CardioSchedule, PaceRow, RunAnchorInfo } from './cardio-progression.ts';
export type { CardioSession } from './nsw-cardio.ts';
