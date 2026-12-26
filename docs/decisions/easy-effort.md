# Easy effort: decisions

How a race program's easy runs (its recovery runs and its long runs before race day) are prescribed: by effort, with a
speed limit, not by a target pace. Measure: the counts below, printed from core on dev 03dc0dd (1.5.0).

## D360 P-EASYEFFORT: race programs' easy runs go by effort, under a speed limit (Mario concurred 2026-12-20; built v1.11.0 as Amendment 1 has it)

- **Date:** 2026-12-20. **Ruled by:** the main session in the coach hat; Mario: "1 concur" to the direction (effort, keep
  the speed limit, drop the target pace, the watch takes the athlete's own Zone 2).
- **Finding.** Mario reports that his prescribed recovery pace puts his heart rate in his threshold zone. The pace is the
  app's, not the plan's: `nrc-race-bike-swim.ts` reads it off `PACE_CHART`'s recovery column, keyed on the athlete's mile.
  A mile measures speed and says nothing of the aerobic base, and a hybrid athlete's speed often runs ahead of their base.
  The doctrine defines these runs by feel: the half plan's recovery runs are run easy and "based on how you feel"
  (`nikerunclubhalfmarathon.txt`, page 5), and its Recovery Pace is 4 to 5 out of 10, easy enough to talk (page 13); its
  long run is a progression that averages that pace (the glossary). The app already prescribes easy running by effort in
  two places: `run_base` (V157: pace is an output) and the NSW long slow run (P-LSDPACE-1: the talk test). Race programs
  are the odd one out.
- **Measured (HALF_MANNY with each race goal, printed from core; speed runs and race day untouched):**

  | Goal | Weeks | Recovery runs | Long runs before race day | Of all runs | Each with a target pace |
  |---|---|---|---|---|---|
  | 5K | 8 | 16 | 7 | 23 of 32 | all 23 |
  | 10K | 8 | 16 | 7 | 23 of 32 | all 23 |
  | Half marathon | 14 | 28 | 13 | 41 of 56 | all 41 |
  | Marathon | 18 | 36 | 17 | 53 of 72 | all 53 |

  Where the target pace reaches the athlete today, each reading `dose.tgt`: the card's text; the day sheet's dose line
  (`cardio-fields-model.ts:141`, `@ 13:20/mi`); This Week's chip (`week-view-model.ts:338`); the log readout's delta
  (`cardio-log.ts:86`, `… slower than target`); the GPS recorder's band and its live lines (`recording-model.ts`, `Ease back
  toward 13:20`, `Average 13:20`, `vs 13:20`); the Progress easy effort chart's target line (`progress-readers.ts:211`);
  D274's nudge (`mile-nudge-model.ts`), which reads a slow easy run as a mile set too fast.
- **What changes.** On a race program (`isNRC`), for a recovery run and a long run that is not race day or a time trial:
  1. **The card leads with effort.** Recovery, by time: `15 min recovery run. Easy, 4 to 5 out of 10. You can talk in full
     sentences. Slower is always fine. Start easy, finish a touch quicker. Do not run faster than 12:40/mi.` By distance:
     `5K recovery run. 3.1 mi easy, 4 to 5 out of 10. You can talk in full sentences. Slower is always fine. Start easy,
     finish a touch quicker. Do not run faster than 12:40/mi.` Long run: `5 Mile Run: 5 mile run, run as a progression.
     Start easy, finish a touch quicker. A talking effort the whole way. Average no faster than 12:40/mi.` No target pace
     is printed.
  2. **The speed limit stays** (D117, `steadyCapSec`), worded as today.
  3. **The screens stop naming a target on these runs:** the day sheet's dose line and This Week's chip print no pace; the
     log readout says nothing when the run is slower than the limit and `<n>s/mi faster than your easy limit` when it is
     faster; the recorder's band shows the limit and no target mark, its live lines read `Too fast. Ease back under
     12:40.` and `Start easy, finish a touch quicker.`, and its splits drop `vs`; Progress's easy effort chart keeps its
     points and its limit and loses its target line (a faster pace at the same effort is the adaptation).
  4. **D274 is amended:** two easy runs slower than the plan no longer offer a slower mile; two faster still offer a
     faster one, judged as D274 rules. Slow is now expected on an easy day and says nothing about the mile.
  5. **On the watch,** when the app sends these runs to COROS (the send to watch ruling, not yet written), they carry the
     athlete's own COROS heart rate Zone 2, from their threshold heart rate, as the target. The app reads no heart rate
     and invents no number.
- **What deliberately does not change:** the dose (`tgt` and `cap` stay in the dose, so stored state, frozen days and the
  readers that need an anchor keep it); every speed run, race day and time trial, which keep their paces; the mile
  anchor and the pencil; the NSW programs (their easy cards already lead with effort and name a pace as a guide, out of
  this ruling's scope); NRC session names and structures; distances and minutes; the speed limit's arithmetic.
- **Blast radius:** every race program's recovery and pre-race long run text (the four goals above, every calendar and
  focus); HALF_MANNY's digest moves (text only). The build regenerates the golden files by this ruling.
- **Tests at build time** (hand values on `fixtures.HALF_MANNY`, recovery 13:20, limit 12:40): W3 Tuesday reads the
  recovery line above with `12:40/mi`; W3 Saturday reads the long run line above; W13 Friday reads the distance line
  above; W14 Sunday race day is unchanged (`Target pace 12:10/mi.`); a speed run's text is unchanged; every recovery and
  pre-race long run dose still carries `tgt` 800 and `cap` 760; the day sheet and This Week print no pace for W3 Tuesday
  and still print `12:10/mi` for race day; the log readout for a 13:50 run on W3 Tuesday has no delta, for a 12:20 run
  reads `20s/mi faster than your easy limit`; the recorder's live line at 12:30 reads `Too fast. Ease back under 12:40.`;
  D274 does not fire on two runs at 14:30 and still fires on two at 12:00; a frozen day saved before the build keeps the
  text it was saved with.
- **Recommendation:** ship it as ruled; the speed limit guards the athlete who runs easy days too hard.
- **Counter:** effort is easy to fool yourself on, and a printed pace is a guard rail. The limit stays as that guard, and
  on the watch the heart rate zone is a better one.
- **Release:** not built. A build moves engine output, so it runs on Fable (Mario's model split); Mario picks the bump.
- **Since v1.8.0 (noted 2026-12-24, before any build; not a re-ruling).** D357 rebuilt the four race plans after this was
  measured, so the build measures again on the current release first: the run counts, HALF_MANNY's digest and the hand
  values above are from 1.5.0.
  1. *The race pace long runs* (half week 12, marathon week 15) carry the whole run's average in `tgt` and `cap`, and
     their card names the last 2 miles at race pace. The long run line above does not fit them: it would drop the race
     pace miles and print the average as the easy limit. Their text goes back to coach before the build.
  2. *Lifting reads the long run's dose and its words.* `_longRunTier` (`core/src/engine/budget-engine-d.ts`) takes the
     run's minutes from miles times `dose.tgt`, and calls a run tier A when its detail says "rehearsal". So `tgt` stays,
     as ruled, and the new text must not lose that word where it is there today. The build adds a test that no lifting
     moves on a long run day or the day before one, across the four plans.

## D360 Amendment 1: measured again on 1.10.0, and what the race pace long run and the watch need (2026-12-26, the main session in the coach hat, concurred by Mario: "Yeah take out that average")

- **Measured** (`tests/measure/easy-effort_recount.md`, 576 programs). The ruling's words move no lifting and nothing else
  of a program, 0 of 576, and 0 of 24 with an injury. The counts for HALF_MANNY's half: 28 recovery runs, 12 easy long
  runs and 1 race pace long run, of 56.
- **The race pace long run keeps its card.** It already leads with effort and names a pace only for the race pace miles:
  `6 miles easy, then the last 2 at Half Marathon Pace (12:10/mi).` What goes is the average the screens print as a target
  (`13:02/mi` in HALF_MANNY's week 12), a pace the run never holds. Its limit stays on the average. The recorder's quiet
  line there reads `Easy first. Race pace for the last miles.`
- **The watch reads both wordings.** Send to watch finds a recovery run by "recovery run at Recovery Pace", so the new words
  alone would send 12,828 of 12,828 recovery runs with no steps. The reader learns the new words in the same build and
  keeps the old, which frozen days hold. The steps do not move: the run's time or distance, in the athlete's Zone 2.
  Point 5 of the ruling is already so, by D359.
- **The log readout says `<n>s/mi faster than your limit`,** not "easy limit": on the race pace long run it is an average.
- **Race programs alone.** The NSW easy runs carry a target and a limit too and share the recorder's and the log's
  readers, so the screens tell the two apart by the race program's mark, never by the dose.
- **Hand values on `fixtures.HALF_MANNY`, replacing the ruling's:** W3 Tuesday `25 min recovery run. Easy, 4 to 5 out of 10.
  You can talk in full sentences. Slower is always fine. Start easy, finish a touch quicker. Do not run faster than
  12:40/mi.`; W3 Saturday `5.5 Mile Run: 5.5 mile run, run as a progression. Start easy, finish a touch quicker. A talking
  effort the whole way. Average no faster than 12:40/mi.`; W14 Saturday `2 Mile recovery run. 2 mi easy, 4 to 5 out of 10.
  …`; W12 Saturday and race day unchanged. Each recovery run's watch steps equal today's.
- **Recommendation:** ship the ruling with this. **Counter:** the race pace long run loses its one overall number, and an
  athlete who likes one has only the limit; the two paces on the card are the ones to run.
- **Release:** v1.11.0 (MINOR, Mario 2026-12-26). As built:
  1. *One question, one place.* `runEffort` (`core/src/domain/easy-effort.ts`) says whether a run goes by effort, and
     whether it finishes at race pace; `doseFromCardio` puts the answer on the dose it hands the screens and never on the
     stored one. A run with no limit (a day kept from before D117) reads as it did.
  2. *An injury's easy run on a race program goes by effort too* (`Easy Run (protected)`): it stands in for one of these.
  3. *D274 is silent on slow runs outright.* The runs it reads, "Recovery Run" and "Long Run", are a race program's alone.
     Its words name no target: `9:20 and 9:25 a mile on easy days. Your runs say your mile is nearer 7:30 than 8:00.`
  4. *Progress:* both easy charts lose the aim, and the recovery trend its plan line and that line's caption.
  5. *The recorder's line past the limit reads* `Too fast. Ease back to 12:40 or slower.` The ruling's `Ease back under 12:40`
     says the opposite to a runner, for whom under 12:40 is faster; seen on the simulator before release.
  6. HALF_MANNY `fa7963b859ae2954` to `b29c1c138a685c0b`, the digest measured before the build. Every value that moved on
     the 205 screen walks, read against 1.10.0's: the ruling's words, a target gone, or the limit's own line.
