# Pace chart: decisions

`PACE_CHART` (`core/src/engine/cardio-progression.ts`): one row for each mile time, and every run pace in the app is read
from it. Measure: `tests/measure/pace-chart_slow-miles.md`. The chart against published formulas, and our own chart, still to be
ruled: `tests/measure/race-plans_pace-chart.md` (D357 call 7).

## D364 A1: the 12:00 row's marathon is 6:10, and four things the ruling left open (CONCURRED by Mario, 2027-01-01, MINOR, v1.21.0)

- **Who:** the main session, measuring on 1.20.0, then in the coach hat; Mario saw the new numbers and answered before any edit: "yes, build it as v1.21.0 with both fixes" (2027-01-01). Measure: `tests/measure/pace-chart_corrected-row.md`.
- **The finding.** The 12:00 row is the only one whose marathon is under twice its half: 3:05 and 6:00. Its marathon pace, 13:45, is faster than its half pace, 14:05. D364 carries that row to every slower mile, so it is corrected first (D357 A7, part (d)).
- **Call 1, the row.** The marathon is **6:10, at 14:10 a mile**. That is twice the half, as the 11:00 and 11:30 rows print it, and Daniels and Gilbert's formula says 6:10 at 14:06. Nothing else in the row moves. The longer chart's marathon column follows it; every other number in D364's tables stands.

| Mile | Marathon pace, D364 as first printed | After | Marathon finish |
|---|---|---|---|
| 11:30 | 13:20 | the same | 5:50 |
| 11:45 | 13:33 | **13:45** | 6:00 |
| 12:00 | 13:45 | **14:10** | 6:10 |
| 13:00 | 14:54 | **15:21** | 6:41 |
| 15:00 | 17:11 | **17:43** | 7:43 |
| 18:00 | 20:38 | **21:15** | 9:15 |

- **Call 2, race pace slower than the easy limit.** From an 11:49 mile the marathon's week 15, and from 11:57 the half's week 12, would say to run easy no faster than 14:03 and then finish at 14:10. On that one run the limit goes, in the card, the log and the recorder, and the walking line takes its place:
  "13 miles easy, then the last 2 at Marathon Pace (14:10/mi). Easy means you can talk in full sentences. Walk whenever talking gets hard." Every other easy run up to a 12:00 mile keeps its limit.
- **Call 3, the shorter race.** D364 expected D357 A6's offer to come by itself. It does not: that line shows only when the athlete's own longest run holds the plan back. It now also shows when 3:52 is what ends the plan's longest run under A6's line: 15 miles on the marathon, from a 12:49 mile, and 8 on the half, from a 24:01 mile, where it offers the 10K.
  "Your longest run will reach 12.5 miles before race day. The half marathon plan fits this window better." It needs no answer about their longest run. The plan they picked still builds.
- **Call 4, an injured athlete's easy run** carries the chart's target and limit since D370. Past 12:00 it goes by feel too. Its words do not move: they never named a limit.
- **Call 5, a label only when it is true** (D357 A6's rule, carried here). Where 3:52 levels the long runs, "Cutback" and "Taper" print only on a run shorter than what came before it. A 15:00 marathon's week 15 is 12.5 miles, as week 14 is, and does not say the distance was reduced.
- **How it is carried.** The dose of an easy run that goes by feel holds `feel` and no `cap`. It keeps its `tgt`, which the engine, the mile nudge and the seed read; a screen asks `runEffort` (D360) before it names one. Past 12:00 is the athlete's own mile, never the week's row on a pace goal.
  The program card's line on base says "Your easy runs take their pace from this row." there: they have no ceiling. The Progress page's easy run chart draws a run against its limit, so a run by feel is not on it.
- **Who moves at 12:00 or faster.** Nothing at an 11:30 mile or faster, and nothing on the 5K, the 10K and base. From 11:31 to 12:00, 1 of 70 run cards on the half and 3 of 90 on the marathon, and call 2's run. No lifting. D31's two step version of the 23 minute progression no longer prints at 12:00: half pace is not slower than marathon pace on any row now. Its text stays for a chart that inverts.
- **Rejected:** *6:15 at 14:20*, the chart's own 15 minutes a row up to 10:30: less hopeful, and the strongest counter, since few people run a marathon in only twice their half. It fits neither the two rows above nor the formula. *A half of 3:00 at 13:45:* it errs fast and sits further from the formula.
- **Released:** v1.21.0; build 175 is good on Mario's phone (2027-01-01).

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
- **Released:** v1.21.0, with A1 above. The marathon column in the table here is the first printing; A1's is the one that shipped.
