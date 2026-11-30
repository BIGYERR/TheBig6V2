# Day edits: an added move, swapped or skipped, and the next launch

Written by `node tests/measure/day-edits_added-move.ts` (read-only). Today's page in the VM harness, HALF_MANNY, its first training day.

| The tap on the added move | In the session | The next morning | `ia_swaps_` / `ia_edits_` after |
|---|---|---|---|
| none (Deadlift added) | there | there | 2 bytes / 112 bytes |
| skip | skipped | **there, not skipped** | 2 bytes / 122 bytes |
| swap to Sumo deadlift | Sumo deadlift in its place | **Deadlift back, not swapped** | 131 bytes / 112 bytes |

- Order at launch (`state-refresh.ts` 331 to 344): swaps are laid on first, then the edits add the added block, so a swap of an added move finds nothing to swap. `applyDayEdits` never marks an added block skipped (`if(sec._added) return;`).
- Not ruled.
