# The pill's six words over every plan (Post-v1.18.0, 2026-12-29)

From `this-week_phase-words.ts`, which holds the ruled rule (D374 P-PHASEWORDS, `docs/decisions/this-week.md`) and reads
it over programs the app's own wizard, race mover, goal switch and launch build. Read only. No screen is edited yet.

| Run | Programs | Weeks |
|---|---|---|
| 5K, 10K, half, marathon: every week a starter can open on, 11 longest runs, 5 mileages | 2,420 | 33,000 |
| Bike, swim and test goals dated 4 to 26 weeks out | 230 | 2,944 |
| A race moved (up to 4 weeks sooner, up to 20 later) or switched, after 1 to 12 trained weeks | 468 | 7,308 |
| An injury that has healed, on each race plan | 400 | 5,520 |
| One of each kind of plan, with no date too, and the ten seeded programs | 26 | 291 |
| **All** | **3,544** | **49,063** |

- The order goes backwards: 0. A Deload after the taper starts: 0. A Deload with no building after it: 0. A plan with no
  Peak week: 0. A Taper on a bike, swim, test, base or lifting plan that has none: 0.
- A Taper week whose long run is a new longest: 361 (350 late or light starters, 8 moved or switched, 3 healed
  injuries). The run is still creeping up from a short start while the week around it tapers.
- The longest run also falls on an earlier week than Peak when one holds the same distance all the way: 5 runs of 6
  miles on a 5K. The last of them is under Peak. This is the count the script prints as "the longest run is not under
  Peak", with the 361 above in it.

## Found on the way

- **The easy swim's lighter week lands a week late.** The steady swims drop in weeks 5, 9 and 13. The hard swims and the
  lifting drop in 4, 8 and 12. The cause is in `lsdYards` (`core/src/engine/nrc-race-bike-swim.ts`): its loop counts the
  weeks already swum, so `i % 4 === 3` cuts the week after the fourth. The comment on `isCardioCutbackWeek` says both step
  back on the same week.
- **"CUTBACK WEEK" is still on the cards.** Two notes in the same file, on the long run and the long ride. The pill will
  say Deload.
- **A late or light starter's long run grows in a Taper week** (the 361 above).
- **The half's lifting deloads in weeks 4 and 8 show nowhere on the pill**, by Mario's ruling of 2026-12-20.
- **The app has no PRT or PST goal.** Its test goals are a run pace, a mile time and a 1.5 mile time.
