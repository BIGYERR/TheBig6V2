# The three Wildcard reports measured again on The Asylum (D299, D300, D301)

Written by `cd tests && npm run measure -- measure/wildcard_native-recheck.ts` (read-only). The Expo app's own code over its own SQLite store: the ten seeded programs made by the wizard's build on 2026-08-29T09:00:00 (New York), each launch the app's, Complete and Log the Wildcard sheet's own writers, This Week its own model. The rulings' measure ran on today's page (`wildcard_three-reports.md`); each section names its count beside today's.

## A (D299). A Wildcard done off the program's calendar

| The day Complete landed on: what the record holds → what This Week draws that day | Count |
|---|---|
| own start: before the first day: no day stamped, no strip cell → nothing drawn | 122 |
| own start: the first day: a day stamped → mark | 4 |
| own start: the day after the last week: no day stamped → nothing drawn | 10 |
| own start: the first day: a day stamped → mark, tag | 6 |
| 10 days on: before the first day: no day stamped, no strip cell → nothing drawn | 174 |
| 10 days on: the first day: a day stamped → mark | 8 |
| 10 days on: the day after the last week: no day stamped → nothing drawn | 10 |
| 10 days on: the first day: a day stamped → mark, tag | 2 |
| 10 days on: before the first day: no day stamped, a strip cell stands for it → nothing drawn | 6 |

The earlier measure: own start 122 off the calendar before week 1, no day drawn; 10 days on 174 with no cell and 6 with a before-start cell, no day drawn; the day after the last week 10 of 10, no day drawn.

## B (D300). One Wildcard cannot be taken back

The sheet's done block (`RandomWorkout.tsx`) holds no control, only its words (`RAND_WORDS.doneBlock`, "✓ You've done this one before"); the one writer that takes entries out is the reset (`resetWildcards`, 1 call), which empties the record.

| Day Complete landed on (week 3): what it moved, and the entry taken out | Count |
|---|---|
| a training day: streak up by Complete; mark, no tag, counter 0/30 → 1/30; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 38 |
| a rest day: streak held by Complete; mark, tag, counter 0/30 → 1/30; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 16 |
| a training day: streak up by Complete; mark, tag, counter 0/30 → 1/30; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 9 |
| a training day skipped first: streak up by Complete; mark, no tag, counter 0/30 → 1/30; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 38 |
| a training day skipped first: streak up by Complete; mark, tag, counter 0/30 → 1/30; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 9 |
| a training day: streak up by Complete; mark, no tag, counter 0/29 → 1/29; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 4 |
| a rest day: streak held by Complete; mark, tag, counter 0/29 → 1/29; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 2 |
| a training day: streak up by Complete; mark, tag, counter 0/29 → 1/29; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 1 |
| a training day skipped first: streak up by Complete; mark, no tag, counter 0/29 → 1/29; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 4 |
| a training day skipped first: streak up by Complete; mark, tag, counter 0/29 → 1/29; Complete wrote ia_wild_<id>; the entry taken out: every other key, the record's entries, the mark, the tag, the streak and the counter as before | 1 |

The earlier measure: 122 of 122, each Complete writing `ia_wild_<id>` alone, and the entry taken out putting the counter, the W mark, the tag and the streak back.

## C (D301). A Wildcard card's Log lands on a program day

| Where the Log was made → where its entry is read | Count |
|---|---|
| a later training day opened first → stored under week this one, read as thu (a training day); keys written: ia_exw_<id>, ia_hist_<id>; a day snapshotted | 3 |
| no day opened, This Week on this week → stored under week this one, read as mon (a training day); keys written: ia_exw_<id> | 9 |
| no day opened, This Week on next week → stored under week a later one, read as mon (a training day); keys written: ia_exw_<id> | 9 |
| a later training day opened first → stored under week this one, read as wed (a training day); keys written: ia_exw_<id>, ia_hist_<id>; a day snapshotted | 7 |
| no day opened, This Week on this week → stored under week this one, read as mon (a rest day); keys written: ia_exw_<id> | 1 |
| no day opened, This Week on next week → stored under week a later one, read as mon (a rest day); keys written: ia_exw_<id> | 1 |

A Wildcard's lift also on the program day its Log lands on (each workout drawn from each program's own pool, against each training day of week 3): 274 of 1555 pairs (17.6%). The earlier measure: 50 of 50 Logs on a program day the athlete did not train; 253 of 1,555 pairs (16.3%), every pool.
