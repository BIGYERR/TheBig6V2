# skip-pill-fixes: four small bugs from section 12, measured

Written by `tests/measure/skip-pill-fixes_bugs.ts`.

```
(a) the mile nudge and a skipped card
  HALF_MANNY: the first two easy cards are w1 tue and w1 fri; the first skipped (status record), both logged slow.
  easyCard on the skipped card: COUNTED (the bug)
  judgeNudge: offers the sheet, built on the skipped card
  the same with the mark the code expects (the bare word): easyCard passed over, judgeNudge stays shut
  Easy cards (the judge reads them) across the 11 seeded programs: 174 of 372 run days.
  Store shapes: ia_comp_ holds {title, ts, status[, parts]} on every write since its first (setDayStatus, settleDayParts);
  a bare string is never written, so no skipped card has ever been passed over: every skipped easy card with a log counts.
  A run skipped alone by the pill (w1 tue, a run and a lift): ia_comp_ none; only ia_parts_ holds it.

(b) the swap nudge
  One day, swap and undo three times (the undo writes nothing to ia_swapct_): countSwap answers no, no, nudge.
  Stored: {"Back squat":{"to":"Goblet squat","n":3,"offered":false}}
  The count holds {to, n, offered} per lift; nothing in it says which day a tap came from, so counting sessions needs
  either a new field (the key's shape changes) or a count read from ia_swaps_ by day (a different rule): both are coach's.

(c) the Monday after the clocks go forward (TZ America/New_York)
  90 start dates, 18 weeks each: 90 programs read a wrong week on 984 of 10983 days; by weekday {"Mon":984}.
  A program started 2027-01-04: 2027-03-15 reads 10 for 11; 2027-03-22 reads 11 for 12; 2027-03-29 reads 12 for 13; 2027-04-05 reads 13 for 14; 2027-04-12 reads 14 for 15; 2027-04-19 reads 15 for 16; 2027-04-26 reads 16 for 17; 2027-05-03 reads 17 for 18.
  The launch's _curWk (core/src/engine/state-refresh.ts, Math.floor over 86,400,000 ms) is the same count, and it sets the
  freeze's cut: on those Mondays the week before is the current one, so the launch rebuilds and stores one week more.

(d) a moved session comes back on its old day
  HALF_MANNY: the rest sheet's Move offers 70 sessions over the program; 54 of them hold a run and a lift,
  and after the pill skips that run alone each is still offered (no completion, no log), though the tap snapshots the day.
  Moved and trained elsewhere, the next launch restores both days' snapshots: the session shows on both
  (tests/measure/stored-state_first-touch.md, section 4, with a logged lift; the same path).
```
