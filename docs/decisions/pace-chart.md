# Pace chart: decisions

`PACE_CHART` (`core/src/engine/cardio-progression.ts`): one row for each mile time, and every run pace in the app is read
from it. Measure: `tests/measure/pace-chart_slow-miles.md`. The chart against published formulas, and our own chart, still to be
ruled: `tests/measure/race-plans_pace-chart.md` (D357 call 7).

## D364 P-SLOWMILE: past a 12:00 mile the paces keep slowing, easy runs go by feel, and a long run ends at 3:52 (CONCURRED by Mario, 2026-12-26, MINOR; not built)

- **Who:** the main session, measuring, then in the coach hat; Mario: "concur minor" (2026-12-26). Measured on 1.13.0, on programs the engine built. Found by D357 A6's measure, which named it and did not rule it.
- **The finding.** The chart ends at a 12:00 mile. The app takes a mile up to 25:00 (the wizard's "20" is written down and read by nothing), and everyone past 12:00 gets the 12:00 row.
  1. *Every pace is wrong, the fast ones worst.* 5K pace stays 12:40. A 15:00 miler is told to run each 5K rep 2:20 a mile faster than their best mile. At 15:00, every run card that names a pace names one
     faster than that mile: 39 of 39 on the 5K, 40 of 40 on the 10K, 68 of 68 on the half, 86 of 86 on the marathon, 38 of 38 on base, 22 of 22 easy runs on a pace goal. It starts on the race plans' speed days at 13:00, 5 to 8 cards a plan.
  2. *A pace goal says it is already met when it is not.* A 15:00 miler who wants 1.5 miles in 21:00 (14:00 a mile) reads "Your goal pace is already within your current pace" and runs 11:58 reps for the whole block.
  3. *Two more readers stop there.* Easy runs logged at 18:00 a mile seed the next program with a 12:00 mile. The projected half is 3:05 for every mile past 12:00.
  4. *The marathon's 3:30 limit is judged on a pace they cannot run.* The app thinks 16 miles takes a 15:00 miler 3:52. At an easy pace that is easy for them it takes 4:50, which is the length D357 A1 cut the 20 miler for at a 12:00 mile.
- **The ruling.**
  1. **The chart carries on, at its last row's own proportions.** One row is added at 25:00, the slowest mile the app takes, with every column the 12:00 row's times 25/12. Between the two, easy is always 21% slower than the mile and 5K pace 6%, as they are at 12:00.
     No new number is made up, and every reader follows from the one table. If the chart is replaced, its own last row carries on the same way.
  2. **Past a 12:00 mile, easy runs go by feel alone: no speed limit, and walking is part of the run.** On race plans and base the limit's sentence gives its place to "Walk whenever talking gets hard." This goes for the day sheet, the recorder and the log too: no target and no limit.
     On base the line "run 3 min, walk 1 min" goes with it. On a pace goal "If you cannot, slow down." becomes "If you cannot, walk."
  3. **Speed days, race day and the goal keep their paces,** from the longer chart.
  4. **Past a 12:00 mile, no race plan's long run is longer than 3:52 at the athlete's easy pace,** rounded down to the half mile. 3:52 is what 16 miles takes at a 12:00 mile, the longest run A3 allows anyone now. It takes the place of the 16 mile floor there, and holds on the half too.
  5. **The words where the mile is typed.** Past 12:00: "At 15:00, plan to walk part of your runs. Consider a base block first." On a base goal, the first sentence alone. The program card names their own mile, not 12:00. A mile past 25:00 is still refused.
  6. **The log's pace wheel goes past 17:59,** where it stops today. A 15:00 miler's easy pace is 18:08.
- **Why these.**
  - *The same proportions, not the same slope.* The chart's easy pace sits closer to the mile as runners get slower: 40% over at 5:00, 21% at 12:00. Carried on by slope it is 14% over at 15:00 and 7% at 20:00, so easy stops being easy for the people who need it most.
    Daniels and Gilbert's formula says 26% at 15:00, so 21% is not too gentle. That formula is written for runners and is a guide only at these speeds.
  - *By feel on easy runs.* People choose to walk rather than run below about 2.0 to 2.1 m/s, roughly 13:00 a mile (pubmed 16286854 and 37336086, read through a search summary, not in full). So past a 12:00 mile most easy running is part walking. A limit on that misfires: three minutes of
    running and one of walking averages 14:19, which breaks the limit from a 12:14 mile on, and an ordinary walk breaks it from 17:06. The recorder would say "Too fast" at each jog. D360 already put race plans' easy runs on effort; this takes the last number off for these athletes.
  - *Walking is not failing.* In one trial of 42 marathon runners, those who walked a minute every mile and a half finished in about the same time (4:14 and 4:07, not a real difference) and were less sore (Hottenrott 2016, pubmed 25467199, search summary, small).

| Mile | | 5K | 10K | Tempo | Half | Marathon | Easy |
|---|---|---|---|---|---|---|---|
| 12:00 | today and after | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:30 |
| 13:00 | today | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:30 |
| | **after** | **13:43** | **14:10** | **14:43** | **15:15** | **14:54** | **15:43** |
| 15:00 | today | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:30 |
| | **after** | **15:50** | **16:21** | **16:59** | **17:36** | **17:11** | **18:08** |
| 18:00 | today | 12:40 | 13:05 | 13:35 | 14:05 | 13:45 | 14:30 |
| | **after** | **19:00** | **19:37** | **20:23** | **21:07** | **20:38** | **21:45** |

| Card, 15:00 mile | Today | After |
|---|---|---|
| Recovery run, race plan | 25 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sentences. Slower is always fine. Start easy, finish a touch quicker. Do not run faster than 14:03/mi. | 25 min recovery run. Easy, 4 to 5 out of 10. You can talk in full sentences. Slower is always fine. Start easy, finish a touch quicker. **Walk whenever talking gets hard.** |
| Long run, race plan | … A talking effort the whole way. Average no faster than 14:03/mi. | … A talking effort the whole way. **Walk whenever talking gets hard.** |
| Long run with race pace at the end | … Easy means you can talk in full sentences, no faster than 14:03/mi. … | … Easy means you can talk in full sentences. **Walk whenever talking gets hard.** … |
| Easy run, base | … Around 14:30/mi is right for you. Do not run faster than 14:03/mi. … Walk breaks are fine and smart: run 3 min, walk 1 min, repeat. Effort stays conversational either way. | … Around **18:08/mi** is right for you. … **Walk whenever talking gets hard.** |
| Pace goal, 1.5 mi in 21:00 | Reps at 11:58. "Your goal pace is already within your current pace." | Reps from **15:02 to 14:32**, working toward it |

| Longest run before the race | 12:00 | 13:00 | 14:00 | 15:00 | 16:00 | 18:00 |
|---|---|---|---|---|---|---|
| Marathon, today, at their real easy pace | 16 mi, 3:52 | 16 mi, 4:11 | 16 mi, 4:31 | 16 mi, 4:50 | 16 mi, 5:09 | 16 mi, 5:48 |
| Marathon, after | the same | **14.5 mi** | **13.5 mi** | **12.5 mi** | **12 mi** | **10.5 mi** |
| Half, today | 12 mi, 2:54 | 12 mi, 3:09 | 12 mi, 3:23 | 12 mi, 3:38 | 12 mi, 3:52 | 12 mi, 4:21 |
| Half, after | the same | the same | the same | the same | the same | **10.5 mi** |

- **Coach:** "Your easy pace is the one you can talk at, and some of it will be walking. That is the training, not a break from it. The fast days are fast for you, not for someone else. If your mile is past 13 minutes, run the half before you run the marathon."
- **What it costs.** A 15:00 miler's marathon has 12.5 miles as its longest run, five times, and a race of about 7:30. From a 12:49 mile the longest run is under 15 miles, the line where D357 A6 has the card offer the half. If A6 is concurred, that offer comes by itself.
  If it is not, this ruling needs the same line on the card.
- **Someone updating with a slow mile already in:** days trained stay as they were. The runs ahead slow down, and the card shows their own mile. No question is asked. **Someone with no mile typed, or one at 12:00 or faster:** nothing moves, with the exception below.
- **What moves at 12:00 or faster.** 34 of 36 programs are the same to the byte. The two that move are pace goals at 11:55 and 12:00: a pace goal reads its 1.5 mile pace as if it were a mile, so its easy runs meet the end of the chart from an 11:45 mile. They slow by up to 17 seconds a mile (14:30 to 14:47). That reading is older and is not ruled here.
- **Lifting.** An honest long run is longer on the clock, and the lifting beside it is lighter. At 13:00, 15:00 and 18:00, 175 of 3,399 lifting days move, counted before call 4 shortens any run. HALF_MANNY, at 10:30, does not move.
- **Does not change:** the 15 rows; the four race tables, their weeks and floors; the 3:30 limit and 16 mile floor at 12:00 or faster; the mile nudge's rule (D274), which reads the longer chart; how easy runs go to the watch, already by heart rate zone and not by pace.
- **Tests to hold:** the 13:00, 15:00 and 18:00 rows above, typed by hand; at every mile from 12:01 to 25:00, on every goal, no card names a pace faster than the mile, the pace goal's own reps and tempo aside; a 15:00 marathon's longest run reads 12.5 and a 12:00 one's 16; an 18:00 half's reads 10.5; a 15:00 miler's
  recovery card, day sheet, recorder and log name no target and no limit, and a 12:00 miler's still name the limit; a 15:00 miler's 1.5 miles in 21:00 does not say the goal is met; easy runs logged at 18:00 seed a 14:54 mile; the projected half at 15:00 is 3:51; a program at 11:00 is the same to the byte; a trained day is too.
- **Rejected or folded, with the reason.**
  - *Effort in place of every pace:* it takes the number off all 86 marathon cards and all 22 of a pace goal's speed and tempo days, needs a second wording for the speed sessions, and leaves the goal, the seed and the projection with nothing to read. Kept for the easy runs, where it is the better coaching.
  - *Run and walk by the clock, 3 and 1:* it breaks the easy limit from a 12:14 mile, and one ratio cannot fit a 13:00 and an 18:00 miler. Walking by feel fits both.
  - *Carrying the slope on:* above.
  - *Refusing a mile past 12:00, or past 17:00:* the athlete leaves the field blank and gets the 11:30 or 9:30 default, which is worse.
  - *Blocking the marathon:* the app advises and never blocks (A6).
  - *Keeping 16 miles for everyone:* 4:50 on the feet for a 15:00 miler. *3:30 for everyone past 12:00:* 14 miles at 12:01 against 16 at 12:00, a jump for one second of mile.
- **Found, not ruled.** The fast end stops too, at 5:00: a 4:00 miler gets the 5:00 row. That errs slow, so it is safe. Half pace is slower than marathon pace from the 12:00 row on, and the longer chart carries it along: it belongs to our own chart.
- **Not measured:** how many athletes have a mile past 12:00, since the app reports nothing back; the new words inside the engine; the lifting days with call 4 in.
- **Order.** Build it after the entry gate: both edit the race plans' long run.
- **Recommendation:** concur, and build it as MINOR, since it changes what a program prescribes. **Strongest counter:** past about a 15:00 mile this is walking, and a 5K rep "at 15:50" gives a walker false precision. A base block would serve them better than any race plan, and the app could say so more
  firmly. The paces stay because the alternative printed today is one they cannot run at all, and the base block is offered where they type the mile.
- **Released:** not yet. MINOR (Mario, 2026-12-26); its number is set when it builds, after the entry gate.
