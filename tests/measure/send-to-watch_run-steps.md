# Send to watch: the before-picture (2026-12-25, on 1.8.0)

MODE B. METHOD `tests/measure/send-to-watch_run-steps.ts` (`--lines` prints every kind of line): 7 run goals x 3
experience levels x 3 miles x 3 rest patterns, the 4 race goals with and without a race date, seed pinned: 297 builds,
12,195 runs. Oracle for COROS's limits: its own tools' words (`createTrainingPlan`, `updateTrainingPlan`), read through
the connector 2026-12-25. Nothing was written to any account.

## 1. May the app's own sign in write a plan?
- COROS's published metadata lists three scopes, `openid`, `mcp.tools`, `offline_access`: one permission for every tool,
  none for reads alone. The app already asks for all three (`frontends/native/src/watch-import/coros-account.ts`).
- The endpoint answers 401 without a token, so the tool list a signed in app gets is **not seen**. It is the build's first
  step on the phone: `tools/list` from the app, then one plan made. Until then the route is likely, not proved.

## 2. What the runs are made of
- **2,799 of 12,195 runs are speed runs, and every one of them has no dose:** the card's words are the only record of
  the warm up, the efforts and the rests. The other 9,396 carry one, and most are one step.
- **118 kinds of line** once the numbers are taken out, over 52 kinds of run. A line is one segment (D2's grammar), so
  it can be read; the exceptions sit on lines of their own ("run #1 and #11 at 5K Pace", "2:00 after #4 and #8", "recovery
  grows after every pair").
- **A set inside a round: 144 runs.** COROS refuses it, so it is written out (D357 A5, 5).
- The inner lines are indented with no-break spaces. This script's first check looked for plain ones and read 0 of 144;
  whatever reads the cards must take both.
- NSW cards name distances (`6x400m`), a pace range or an effort in one paragraph, not a line a segment.
- No day holds two runs (0 of 12,195).

## 3. COROS's limits against the programs
| Limit | Who meets it |
|---|---|
| a plan is 4 to 16 weeks | marathon with a race date is 18 weeks: 27 of 27 builds; every other program is 6 to 14 |
| at least 4 weeks | an athlete who sends with 3 weeks or fewer left, on any program |
| starts within 14 days | a race plan whose first week is more than two weeks off |
| the last week holds a workout | race week always does |
| a finished day is never changed | matches the app's own freeze, a day at a time |
| a plan cannot be quit or deleted by a tool, and clearing every day to fake it is forbidden | everyone who removes it |

## UNKNOWN
- The tool list and a write from the app's own token (1).
- What the watch shows in the middle of a step, and whether a run's name or description can be read there: the hill day
  hangs on it (D357 A5, 4).
- How often an app may write; COROS publishes no rate.
- Seen, 2026-12-20 and 2026-12-25: a run was not on the watch the day before and was there on its own day.
