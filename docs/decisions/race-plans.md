# Race plans: decisions

The four race-plan tables in `core/src/engine/nrc-race-bike-swim.ts` (`NRC_5K_TABLE`, `NRC_10K_TABLE`, `NRC_HALF_TABLE`,
`NRC_MARATHON_TABLE`): what each week of a 5K, 10K, half marathon or marathon program prescribes for the long run, the
speed runs and the recovery runs. The pace chart, plan lengths and floors, race alignment, the race-week pin and the
week's shape (D243, D244, D252 in `run-week-layout.md`) are ruled elsewhere. Measure: `tests/measure/race-plans_source-fingerprint.md`.
Tests: `tests/integration/race-plans.test.ts`, `tests/integration/run-names.test.ts`.

## D270 P-OWNPLANS: the four race plans are the app's own arrangement (CONCURRED 2026-11-15, awaiting Mario's bump and the build)

- **Date:** 2026-11-01. **Ruled by:** the main session in the coach hat, on Mario's "Yes, rule it" (2026-11-01), after
  the measure he asked for first ("Yes, measure first"). Amended in place 2026-11-11, still proposed: the 5K is
  re-authored for a first time runner, on Mario's question ("should not the 5k plan be a little more catered to a first
  time runner? 5k is small potatoes and a marathon plan i feel like could safely assume a first time runner isnt trying to
  do that off the couch"), which he concurred with ("i concur with the 5k rewrite"). **Mario concurred with all four plans on 2026-11-15 ("Concur,
  all four")**, after the backing and the volume count below; the bump and the build wait on his go (he is holding the
  numbering while the React Native migration lands). Until then: Mario concurs or pushes back on the grids below before a line of
  code moves; the release line is filled in at ship time.
- **Finding (the measure):** the four tables hold 48 weeks and 75 speed-run slots filled by 39 distinct sessions, and
  every one of the 39 is a classic format: 13 mixed-pace sets, 6 sets of reps at one pace, 6 ladders or pyramids, 5
  tempos, 4 fartleks, 2 hill sessions, 2 progression tempos, 1 race-week sharpener. No session is anyone's: a 25:00 run
  at tempo pace, a 21:00 fartlek of 1:00 hard and 2:00 easy, 8 × 1:00 at 5K pace are the common vocabulary of distance
  coaching. What is the source's is the arrangement: all four plans opened with the same session and closed with the
  same session; 23 of the 39 sat in more than one plan on the source's weeks; every long-run sequence was the source's
  arithmetic to the row (the 5K's minute weeks, the half's 60-minute cutback, the marathon's two-hour and 90-minute
  weeks, its 18–22 mile range); every recovery-run minute was the source's. v0.255.1 (D268, D269) took the source's name
  off the page and the session titles off the cards; this ruling takes its arrangement out of the engine.
- **The ruling:**
  1. **The session library stays, every line of it.** The 39 sessions keep their structures, numbers, paces and
     recoveries, and their D269 names. Each is a classic format, and the coaching in them is sound: short reps at 5K
     pace for speed, tempos for the threshold, ladders and pyramids for pace change, hills for strength, fartleks for
     unstructured speed, a progression tempo and a sharpener for race week. They stop being a transcription and become
     the app's own library; from here a session's numbers change only by a ruling in this file.
  2. **Each plan's arrangement is re-authored, by rule, not by row.** The rules, the same for all four plans:
     - *The long run builds by the plan's own step and is miles throughout:* half a mile a week on the 5K from a 1.5 mile start
       (the 5K is a first time runner's plan, below), a mile a week on the 10K and the half, one to two miles on the
       marathon. No minute-based long run remains (the source's 15, 25,
       30 and 33 minute 5K weeks, the half's one hour, the marathon's two hours and 90 minutes); the engine's minute
       branch stays for a future ruling.
     - *A cutback every fourth week,* two thirds of the week before, to the nearest half mile, flagged `cutback`, so the
       athlete reads why the number dropped. The half's cutbacks fall on weeks 5 and 9, the marathon's on 4, 8 and 12,
       the 5K's and 10K's on week 4. There are no hold weeks (the source's half held weeks 5 and 9; D4e and V186 §6/F3
       retire with them).
     - *The peak long run is three weeks before the race,* flagged `peak`: 3.5 miles for the 5K, 8 for the 10K, 12 for the
       half, 20 for the marathon. The half then runs its dress rehearsal two weeks out (9 miles, `cutback` and
       `rehearsal`, the routine rehearsed, the pace the progression) and tapers to 7; the marathon tapers 14 then 10; the
       5K and 10K taper one week.
     - *Race week* keeps its shape: one short speed run early in the week, three recovery entries (a shakeout among
       them), the race on its day. Every race row is the plan's last row and keeps `race:true`, `THE RACE`.
     - *Speed runs move with the block:* the first third is short, fast and unstructured (fartleks, 1:00 reps, ladders),
       the middle is the threshold and race-pace reps (tempos, 2:00 to 7:00 reps, hills on the cutback weeks, where the
       legs are fresh and the volume is down), the last third is race-specific (the 8K tempo, the 42:00 of 10K to mile
       work on the half, the power pyramid on the marathon's peak week), and race week is a sharpener. The marathon's
       one weekly session leans on tempos; the 5K's on 5K-pace reps. No two plans share a week-1 session or a race-week
       session any more.
     - *Recovery runs grow with the long run* (10 to 25 minutes on the 5K, 25 to 35 on the 10K, 25 to 50 on the half,
       25 to 60 on the marathon), step back on cutback weeks, and race week prints the shakeouts in miles.
  3. **The source plans are reference reading, not the contract.** CLAUDE.md's "NRC session structures are verbatim"
     invariant and the handoff's "NRC table grammar (V171)" paragraph are rewritten: the tables are the app's own, the
     library's numbers move only by ruling here, and `doctrine/*.txt` is consulted the way any coaching text is. The
     `nrc_*` subtypes and the `NRC_*` names stay (persisted in every stored program, and a rename is a MAJOR).
- **The 5K is a first time runner's plan (coach, 2026-11-11; Mario concurred).** The source's 5K opened at a one mile
  long run with five and seven minute jogs: a plan people start running on. The 2026-11-01 draft opened at three miles
  with two twenty minute runs, a runner's 5K, written with the same hand as the other three. Coach reverses that: the 5K
  is the one plan that must assume no running base, and a marathon plan is the one that may assume a runner. The 5K's
  long runs are 1.5, 2, 2.5, 2 (cutback), 3, 3.5 (peak, two weeks out, so the distance is covered once before race day),
  3 (taper), the race; its easy runs start at 10 and 12 minutes and reach 20 and 25; race week is two short easy runs and
  a one mile shakeout. The speed pairs run soft to sharp: the 8 × 1:00 and the mile bursts in week 1, the fartleks in
  weeks 2 and 3, hills and the 20:00 tempo on the cutback, the two 20 minute rep sessions in week 5, the 3 × 7:00 and the
  25:00 tempo at the peak, the short sharp sets in the taper, the 9:00 sharpener in race week. A first time runner is a
  beginner in the app, so under D243 they run one session of each pair, two easy runs and the long run: four runs, none
  over 25 minutes until week 5. A runner who already covers three miles and picks a 5K gets an easy eight weeks and loses
  nothing: a 5K is won on the speed work, which is the same for everyone, and an advanced runner gets both sessions.
  Scaling the long run by experience would be a new mechanism, not built for the shortest plan. The 10K stays a runner's
  plan from four miles (where the source starts it too) and the marathon from six.
  *Backing, each claim against its source:* the NSW guide (`doctrine/physicaltrainingguide2020.txt`, LSD section) has a
  beginner's steady run start at twenty minutes where forty is typical, and injury avoided by a modest starting volume
  added to gradually; Hal Higdon's Novice 5K is eight weeks, three runs a week, 1.5 mile runs to a 3 mile longest run
  (halhigdon.com/training-programs/5k-training/novice-5k, the week 1 row from a club's copy of his schedule); the NHS
  Couch to 5K reaches 30 minutes of continuous running in nine weeks from 60 second runs
  (nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan); both cover the race distance
  before race day. On the ramp's steepness: NSW calls 10% a week a maximum and 5 to 8% ideal, citing nothing ("It has been
  suggested"); the rule is 1980s running lore (Ullyot, Henderson), and the one randomised trial of it, Buist et al. 2008
  (Am J Sports Med 36:33, 532 novices, a 13 week 10% programme against a standard 8 week one), found the same injury rate
  in both, about one in five; Nielsen et al. 2014 (J Orthop Sports Phys Ther, 874 novices followed a year) found more
  distance related injuries above a 30% rise over two weeks, short of significance. Coach's ramp rises 15 to 20% a week by
  time on feet with the week 4 cutback: over NSW's ideal, inside the 30% line, and the mainstream eight week arc. On speed
  work from week 1, which the walk and run plans omit: Ramskov et al. 2018 found no difference in injury risk between
  novices progressed by volume and by intensity, and the week 1 session is eight minutes of work. On the taper: Bosquet et
  al. 2007 (Med Sci Sports Exerc, 27 studies) found two weeks, volume cut 41 to 60%, intensity and frequency kept, the
  best taper; the 5K's volume is small, so week 7 is a light cut and race week the deep one, the sharpener keeping
  intensity. Easy running carries the week (Seiler's 80/20 reading; Esteve Lanao 2007): three of a beginner's four runs
  are easy. *Accepted costs, stated, not hidden:* the week to week rise is 15 to 20%, not NSW's 10%, because the plan
  length is pinned at eight weeks and a 10% ramp would need ten or eleven; the week 4 cutback is the safety valve. The
  peak long run is nearer a third of a beginner's four run week than the 20 to 25% Daniels is quoted at; unavoidable at
  four runs of this size, and the source's 4 mile peak sat in the same place.
- **Backing for the 10K, half and marathon rules (coach, 2026-11-11, on Mario's "does the science and research support
  coach's call for the rest of the run changes").** Graded honestly: *supported by trials or reviews*, *the mainstream
  convention*, or *contested*.
  - *Long runs in miles, a mile a week (supported, and the mainstream shape).* Hal Higdon's novice plans open where
    coach's do: a 6 mile long run in week 1 of the 18 week marathon plan, 3 to 4 mile runs in week 1 of the half, and a
    20 mile longest run done once; his intermediate 10K's long runs run 4 to 8 miles, coach's 10K arc to the mile. On how
    fast volume may rise, Damsted et al. 2019 (J Orthop Sports Phys Ther, 261 half marathon entrants over 14 weeks) found
    more injuries by day 21 among runners who raised weekly distance 20 to 60% than under 20%, and no difference later;
    coach's half rises 12 to 18% a week by time on feet through weeks 1 to 4, under that line, where the source's half
    moved 3.1 → 4 → 5 → 6.2 miles with a 15 minute jog pinned beside it.
  - *A cutback every fourth week at two thirds (convention).* Higdon's step back weeks, Pfitzinger's recovery weeks and
    every periodised plan carry one; the cadence and the two thirds are coaching practice with no trial behind the exact
    numbers, and the source's own cutbacks (the half's hour, the marathon's 15K and 90 minutes) were the same idea on odd
    weeks.
  - *The peak three weeks out, 20 miles on the marathon (convention, and contested at the margin).* Twenty miles once,
    then the taper, is the novice marathon convention (Higdon) and sat inside the source's own 18 to 22 mile range.
    Against it: Daniels caps the long run at about 2.5 hours or 25 to 30% of the week, and a 10:00 per mile runner needs
    3 hours 20 for 20 miles; Hansons stop at 16. Coach keeps 20 because the plan's runner has built 17 and 18 the two
    weeks before and the engine's minute branch stays for a time cap ruling if Mario wants one; the cost is stated.
  - *The taper (supported).* Bosquet et al. 2007 (27 studies): two weeks, volume cut 41 to 60%, intensity and frequency
    kept; Mujika and Padilla 2003 (Med Sci Sports Exerc 35:1182): 4 to 28 days, volume down 60 to 90% by the race,
    progressive and nonlinear, frequency cut no more than 20%, about 3% faster. Coach's marathon runs 20 → 14 → 10 → race
    week, about 37% less time on feet two weeks out and 80% less in race week, every speed session kept to the sharpener;
    the half 12 → 9 → 7 → race week on the same shape. Both sit inside the two reviews' ranges; the source's marathon had
    an 80 minute recovery run in a taper week.
  - *The half's dress rehearsal two weeks out at 9 miles (convention).* The rehearsal (kit, fuelling, start time, the
    pace in the progression tempo) is standard practice (Galloway, Higdon); two weeks out is where it still leaves a
    taper. No trial; the source placed it four weeks out at 8 miles under a 13.1K label.
  - *Speed by block, general to specific (convention with a physiological case).* Daniels' phases (base, early
    quality, transition, final race specific quality) and Lydiard's build are the practice; Issurin's 2010 review backs
    block periodisation, Kiely's 2012 critique finds the trial evidence for any periodisation scheme in trained runners
    thin. Coach's ordering changes which week a session sits in, never a session, so the cost of being wrong is small.
  - *Most running easy (supported).* Stöggl and Sperlich 2014 (Frontiers in Physiology 5:33): among four intensity
    distributions in well trained endurance athletes, the polarised one improved the most key variables; their 2015
    review finds world class athletes polarised rather than threshold heavy; Esteve Lanao 2007 in recreational runners.
    One speed run in four (D243) or two in five keeps the week there.
  - *Recovery runs grow with the long run (convention).* Daniels' easy runs of 30 to 60 minutes and every mainstream plan
    scale the easy days with the week; the source's half pinned 15 minutes beside every long run from 3 to 20K, which no
    plan does.
- **The volume delta, counted (coach, 2026-11-15, on Mario's "looks like we are packing on more miles in every delta").**
  Source against coach, every long and recovery entry before race week, the source's minute entries at 10:30 a mile
  (the easy pace the seeded cards print); the speed sessions are the same 75 library slots on both sides. 5K: long runs
  17.9 → 17.5 mi, easy runs 26.8 → 22.3, all 44.7 → 39.8 (−11%; the first time runner's plan is lighter than the
  source). 10K: long 34.6 → 40.5 (+17%), easy 43.5 → 38.6 (−11%), all 78.1 → 79.1 (+1%: the same running, more of it in
  the long run). Half: long 95.2 → 100.0 (+5%), easy 65.1 → 84.9 (+30%), all 160.3 → 184.9 (+15%; biggest easy-plus-long
  week 18.2 → 20.6 mi). Marathon: long 182.3 → 198.0 (+9%), easy 174.7 → 185.0 (+6%), all 357.0 → 383.0 (+7%; biggest
  week 30.4 → 34.3 mi). So the one plan that runs materially more is the half, and the whole of its increase is the easy
  runs: the source pinned a 15 minute jog beside the long run in all thirteen training weeks (1.4 miles, a warm up, not a
  run), and coach's easy runs are 25 to 50 minutes. *Why more easy running is the right direction:* Doherty et al. 2020
  (J Sci Med Sport 23:182, a meta-regression over 85 studies and 137 cohorts) found average weekly distance, runs a week
  and the biggest week each inversely related to marathon time (R² 0.38 to 0.81); Vickers and Vertosick 2016 (BMC Sports
  Sci Med Rehabil 8:26) found typical weekly mileage associated with race speed at every distance from 5K up. *Why it is
  safe at this size:* the injury evidence points at the rate of increase, not the level (Damsted 2019, Nielsen 2014,
  above), and Nielsen's 2012 review (Int J Sports Phys Ther 7:58) found only moderate, confounded evidence that volume
  itself raises risk; the half's biggest week is about 25 miles with the speed session and the marathon's about 38, under
  the 40 mile a week mark van Gent's 2007 review flags for men. *Accepted cost:* the half runs 15% more than the source,
  and on Mario's own four run week the two easy runs go from 15 and 25 minutes to 25 and 30 in week 1; if he wants the
  half nearer the source's volume, the easy runs can be written 20 to 45 instead of 25 to 50 (about +5% overall), which
  coach does not recommend. Mario kept them as ruled ("Keep as ruled", 2026-11-15).
- **What changes in the engine:** the 48 rows of the four tables, and nothing else in `nrc-race-bike-swim.ts`. The
  `detailIfHalfSlow` variant (D31) travels with the session that carries it (the 23:00 progression tempo, now half
  week 6 and marathon week 13). The After tables:

#### 5K (8 weeks, two speed runs and two recovery runs a week)

| Wk | Long run | Speed run 1 | Speed run 2 | Recovery runs |
|---|---|---|---|---|
| 1 | 1.5 mi | 8 × 1:00 at 5K Pace — 8:00 of work | Mile bursts between 5K and 10K reps — 6:00 of work, 7 efforts | 10 min, 12 min |
| 2 | 2 mi | 15:00 fartlek — 1:00 hard, 1:00 easy | Descending Mile reps with 10K floats — 8:00 of work, 9 efforts | 12 min, 15 min |
| 3 | 2.5 mi | Fartlek, recovery equals the effort — 9:15 of work, 14 efforts | 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | 15 min, 20 min |
| 4 | 2 mi (cutback) | Hill workout — 5 rounds of 10K effort into Best effort | 20:00 tempo | 15 min, 15 min |
| 5 | 3 mi | 5 × 4:00 at 5K Pace — 20:00 of work | 10 × 2:00 at 5K Pace — 20:00 of work | 20 min, 20 min |
| 6 | 3.5 mi (peak) | 3 × 7:00 at 5K Pace — 21:00 of work | 25:00 tempo | 20 min, 25 min |
| 7 | 3 mi (taper) | Mile reps growing 0:30 → 1:30, each chased by 0:15 at Best — 6:15 of work | 5K bursts around a 3:00 10K rep — 8:00 of work, 11 efforts | 20 min, 15 min |
| 8 | **3.1 mi, the race** | Mile to 10K, then 7:00 easy — 9:00 of work | none: race week | 20 min, 15 min, 1 Mile |

#### 10K (8 weeks, two speed runs and two recovery runs)

| Wk | Long run | Speed run 1 | Speed run 2 | Recovery runs |
|---|---|---|---|---|
| 1 | 4 mi | 21:00 fartlek — 1:00 hard, 2:00 easy | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 25 min, 25 min |
| 2 | 5 mi | Mixed-pace ladder — 9:00 of work, 5 efforts | 20:00 tempo | 25 min, 30 min |
| 3 | 6 mi | 5 × 5:00 at 10K Pace — 25:00 of work | 5K reps with a Mile-pace kicker — 15:00 of work, 10 efforts | 30 min, 30 min |
| 4 | 4.5 mi (cutback) | Hill workout — 3 rounds of 10K, 5K and Mile efforts | Out strong, back fast — 23:00 tempo | 25 min, 25 min |
| 5 | 7 mi | 5K reps around a 10:00 tempo — 22:00 of work | Descending ladder 10K → 5K → Mile → Best — 15:30 of work, 7 efforts | 30 min, 35 min |
| 6 | 8 mi (peak) | 8K tempo, bookended by 2K easy | 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work | 35 min, 35 min |
| 7 | 6 mi (taper) | 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts | 20 × 0:30 at Mile Pace — 10:00 of work | 30 min, 25 min |
| 8 | **6.2 mi, the race** | 15:00 progression tempo — Recovery Pace down to Best | none: race week | 3 Mile, 25 min, 1 Mile |

#### Half marathon (14 weeks, two speed runs and two recovery runs)

| Wk | Long run | Speed run 1 | Speed run 2 | Recovery runs |
|---|---|---|---|---|
| 1 | 4 mi | 20 × 0:30 at Mile Pace — 10:00 of work | 21:00 fartlek — 1:00 hard, 2:00 easy | 25 min, 30 min |
| 2 | 5 mi | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 20:00 tempo | 25 min, 30 min |
| 3 | 6 mi | 10 × 2:00 at 5K Pace — 20:00 of work | Hill workout — 5 rounds of 10K effort into Best effort | 30 min, 35 min |
| 4 | 7 mi | Descending ladder of Mile and 5K reps — 18:00 of work, 12 efforts | 25:00 tempo | 30 min, 35 min |
| 5 | 5 mi (cutback) | Four blocks, each shifting straight into Mile Pace — 14:00 of work | Fartlek, recovery equals the effort — 9:15 of work, 14 efforts | 25 min, 30 min |
| 6 | 8 mi | 5 × 5:00 at 10K Pace — 25:00 of work | 23:00 progression tempo — Marathon Pace to 10K Pace | 30 min, 40 min |
| 7 | 9 mi | Power pyramid — 22:00 of work, Mile to 10K and back | Out strong, back fast — 23:00 tempo | 35 min, 40 min |
| 8 | 10 mi | 3 × 7:00 at 5K Pace — 21:00 of work | 8K tempo, bookended by 2K easy | 35 min, 45 min |
| 9 | 7 mi (cutback) | Hill workout — 3 rounds of 10K, 5K and Mile efforts | 21:00 fartlek — 2:00 hard, 1:00 easy | 30 min, 35 min |
| 10 | 11 mi | 5K reps around a 10:00 tempo — 22:00 of work | 3 rounds of 10K → 5K → Mile — 42:00 of work | 40 min, 45 min |
| 11 | 12 mi (peak) | Pyramid from 10K to Best and back — 18:00 of work, 8 efforts | 3 rounds of 5K → 10K → Mile — 13:30 of work | 40 min, 50 min |
| 12 | 9 mi (cutback, rehearsal) | 5K reps with a Mile-pace kicker — 15:00 of work, 10 efforts | 15:00 progression tempo — Recovery Pace down to Best | 30 min, 40 min |
| 13 | 7 mi (taper) | 3 rounds of a 5K rep and three Mile-pace bursts — 11:15 of work | Mile to 10K, then 7:00 easy — 9:00 of work | 30 min, 3 Mile |
| 14 | **13.1 mi, the race** | Race-week sharpener — 11:00 of work around 5:00 at race pace | none: race week | 25 min, 20 min, 2 Mile |

#### Marathon (18 weeks, one speed run and three recovery runs)

| Wk | Long run | Speed run 1 | Speed run 2 | Recovery runs |
|---|---|---|---|---|
| 1 | 6 mi | 15:00 fartlek — 1:00 hard, 1:00 easy |  | 25 min, 30 min, 25 min |
| 2 | 7 mi | 8 × 1:00 at 5K Pace — 8:00 of work |  | 30 min, 30 min, 30 min |
| 3 | 8 mi | 20:00 tempo |  | 30 min, 35 min, 30 min |
| 4 | 6 mi (cutback) | Hill workout — 5 rounds of 10K effort into Best effort |  | 25 min, 30 min, 25 min |
| 5 | 9 mi | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts |  | 30 min, 40 min, 30 min |
| 6 | 10 mi | 25:00 tempo |  | 35 min, 40 min, 35 min |
| 7 | 12 mi | 5 × 5:00 at 10K Pace — 25:00 of work |  | 35 min, 45 min, 35 min |
| 8 | 8 mi (cutback) | 21:00 fartlek — 1:00 hard, 2:00 easy |  | 30 min, 35 min, 30 min |
| 9 | 13 mi | 5K reps around a 10:00 tempo — 22:00 of work |  | 40 min, 45 min, 40 min |
| 10 | 14 mi | 8K tempo, bookended by 2K easy |  | 40 min, 50 min, 40 min |
| 11 | 16 mi | 3 × 7:00 at 5K Pace — 21:00 of work |  | 45 min, 50 min, 45 min |
| 12 | 10 mi (cutback) | Hill workout — 3 rounds of 10K, 5K and Mile efforts |  | 35 min, 40 min, 35 min |
| 13 | 17 mi | 23:00 progression tempo — Marathon Pace to 10K Pace |  | 45 min, 55 min, 45 min |
| 14 | 18 mi | Out strong, back fast — 23:00 tempo |  | 45 min, 60 min, 45 min |
| 15 | 20 mi (peak) | Power pyramid — 22:00 of work, Mile to 10K and back |  | 45 min, 60 min, 45 min |
| 16 | 14 mi (taper) | 21:00 fartlek — 2:00 hard, 1:00 easy |  | 40 min, 45 min, 35 min |
| 17 | 10 mi (taper) | Mile to 10K, then 7:00 easy — 9:00 of work |  | 35 min, 4 Mile, 30 min |
| 18 | **26.2 mi, the race** | Mixed-pace ladder — 9:00 of work, 5 efforts |  | 30 min, 3 Mile, 1 Mile |

- **Does deliberately not change:** the pace chart and its row lookup; `NRC_PLAN_WEEKS` (8, 8, 14, 18) and
  `NRC_PLAN_FLOOR` (4, 4, 6, 12); `raceAlignment`, the race-week pin and the time-trial branch; the one-speed-day rules
  (D243, D244, D252: a one-speed layout still prints the longer session, and the table below says which); the long-run
  card copy (D6's progression definition, the cutback, peak, taper, rehearsal and race-day notes); D4b's distance
  entries; the dose grammar; the session types and subtypes; the NSW goals; the 864-config lattice (no race goal on it).
- **Amended rulings:** D4d (range long runs dose the low end: no range remains, the rule is moot until a range is
  written again), D4e and V186 §6/F3 (the half's hold weeks: retired, the half has cutbacks instead), V186 §7a and §7b
  (two transcription calls on the source's rows: moot, the rows are the app's), D31 (the half-slower-than-marathon
  chart row: unchanged, the variant moves with its session), D251 and D252's oracles in `run-week-layout.test.ts` (the
  rule holds; the strings it is proved on are re-typed from the half table above).
- **Expected values (standing ruling 5):** printed from the source-surgery copy before the build, on v0.261.6
  (2026-11-11; the 2026-11-01 printing was on v0.255.1, and the ten releases between moved HALF_MANNY and the marathon
  underneath this ruling, so every digest below is re-printed on the current base, and the build's base is re-read again
  right before it). HALF_MANNY's digest moves from `147f083be4e04e34` to **`9f12fbf2112ab8bc`**; the seeded 5K
  `dd594b2ff2873fea` → `beb4c2abe83a6871`, the 10K `07a61b21dc381813` → `c9400c3ca61ff8c1`, the marathon
  `a01b89a7f5dc45ff` → `622f74ca6df2532d`; every other entry of
  `program-output.json` and all 864 lattice digests are unchanged. The cards, before and after, as the athlete reads them
  (the long run, the speed run the layout prints, the recovery runs; HALF_MANNY is Mario's live half, intermediate, so
  its one speed day prints the longer of the week's two sessions, D252):

#### half-manny (Mario, NRC half, crossfit)
Digest before 147f083be4e04e34 → after 9f12fbf2112ab8bc
| Wk | Before: long | speed | recovery | After: long | speed | recovery |
|---|---|---|---|---|---|---|
| 1 | 5K Run | 21:00 fartlek — 1:00 hard, 2:00 easy | 15 min, 25 min | 4 Mile Run | 21:00 fartlek — 1:00 hard, 2:00 easy | 25 min, 30 min |
| 2 | 4 Mile Run | 5K reps with a Mile-pace kicker — 15:00 of work, 10 efforts | 15 min, 35 min | 5 Mile Run | 20:00 tempo | 25 min, 30 min |
| 3 | 5 Mile Run | 3 × 7:00 at 5K Pace — 21:00 of work | 15 min, 30 min | 6 Mile Run | 10 × 2:00 at 5K Pace — 20:00 of work | 30 min, 35 min |
| 4 | 10K Run | 25:00 tempo | 15 min, 40 min | 7 Mile Run | 25:00 tempo | 30 min, 35 min |
| 5 | 10K Run | 23:00 progression tempo — Marathon Pace to 10K Pace | 15 min, 30 min | 5 Mile Run | Four blocks, each shifting straight into Mile Pace — 14:00 of work | 25 min, 30 min |
| 6 | 8 Mile Run | 20 × 0:30 at Mile Pace — 10:00 of work | 15 min, 45 min | 8 Mile Run | 5 × 5:00 at 10K Pace — 25:00 of work | 30 min, 40 min |
| 7 | 15K Run | Power pyramid — 22:00 of work, Mile to 10K and back | 15 min, 31 min | 9 Mile Run | Out strong, back fast — 23:00 tempo | 35 min, 40 min |
| 8 | 10 Mile Run | 10 × 2:00 at 5K Pace — 20:00 of work | 15 min, 35 min | 10 Mile Run | 8K tempo, bookended by 2K easy | 35 min, 45 min |
| 9 | 10 Mile Run | 8K tempo, bookended by 2K easy | 15 min, 35 min | 7 Mile Run | 21:00 fartlek — 2:00 hard, 1:00 easy | 30 min, 35 min |
| 10 | 13.1K Dress Rehearsal | 5K reps around a 10:00 tempo — 22:00 of work | 15 min, 45 min | 11 Mile Run | 3 rounds of 10K → 5K → Mile — 42:00 of work | 40 min, 45 min |
| 11 | 20K Run | 5 × 5:00 at 10K Pace — 25:00 of work | 15 min, 45 min | 12 Mile Run | Pyramid from 10K to Best and back — 18:00 of work, 8 efforts | 40 min, 50 min |
| 12 | One Hour Run | 3 rounds of 10K → 5K → Mile — 42:00 of work | 15 min, 60 min | 9 Mile Dress Rehearsal | 15:00 progression tempo — Recovery Pace down to Best | 30 min, 40 min |
| 13 | 7 Mile Run | 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work | 15 min, 5K | 7 Mile Run | 3 rounds of a 5K rep and three Mile-pace bursts — 11:15 of work | 30 min, 3 Mile |
| 14 | 13.1 miles. Half Marathon race day (RACE DAY) | Race-week sharpener — 11:00 of work around 5:00 at race pace | 25 min, 2 Mile | 13.1 miles. Half Marathon race day (RACE DAY) | Race-week sharpener — 11:00 of work around 5:00 at race pace | 20 min, 2 Mile |

#### 5k race, commercial, strength, beginner
Digest before dd594b2ff2873fea → after beb4c2abe83a6871
| Wk | Before: long | speed | recovery | After: long | speed | recovery |
|---|---|---|---|---|---|---|
| 1 | One Mile Run | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 5 min, 7 min | 1.5 Mile Run | 8 × 1:00 at 5K Pace — 8:00 of work | 10 min, 12 min |
| 2 | 15 Minute Run | Descending Mile reps with 10K floats — 8:00 of work, 9 efforts | 10 min, 12 min | 2 Mile Run | 15:00 fartlek — 1:00 hard, 1:00 easy | 12 min, 15 min |
| 3 | Easy Run | 15:00 fartlek — 1:00 hard, 1:00 easy | 2 Mile, 20 min | 2.5 Mile Run | 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | 15 min, 20 min |
| 4 | 30 Minute Run | 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | 25 min, 1 Mile | 2 Mile Run | 20:00 tempo | 15 min, 15 min |
| 5 | 33 Minute Run | Out strong, back fast — 23:00 tempo | 25 min, 25 min | 3 Mile Run | 5 × 4:00 at 5K Pace — 20:00 of work | 20 min, 20 min |
| 6 | 4 Mile Run | 25:00 tempo | 30 min, 31 min | 3.5 Mile Run | 25:00 tempo | 20 min, 25 min |
| 7 | 5K Run | 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts | 35 min, 25 min | 3 Mile Run | 5K bursts around a 3:00 10K rep — 8:00 of work, 11 efforts | 20 min, 15 min |
| 8 | 3.1 miles. 5K race day (RACE DAY) | 15:00 progression tempo — Recovery Pace down to Best | 25 min, 1K | 3.1 miles. 5K race day (RACE DAY) | Mile to 10K, then 7:00 easy — 9:00 of work | 15 min, 1 Mile |

#### 10k race, home basic, hypertrophy, advanced
Digest before 07a61b21dc381813 → after c9400c3ca61ff8c1
| Wk | Before: long | speed | recovery | After: long | speed | recovery |
|---|---|---|---|---|---|---|
| 1 | 5K Run | 8 × 1:00 at 5K Pace — 8:00 of work + Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 25 min | 4 Mile Run | 21:00 fartlek — 1:00 hard, 2:00 easy + Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 25 min |
| 2 | 5K Run | 10 × 2:00 at 5K Pace — 20:00 of work + Mile to 10K, then 7:00 easy — 9:00 of work | 25 min | 5 Mile Run | Mixed-pace ladder — 9:00 of work, 5 efforts + 20:00 tempo | 30 min |
| 3 | 4 Mile Run | Descending ladder 10K → 5K → Mile → Best — 15:30 of work, 7 efforts + Fartlek, recovery equals the effort — 9:15 of work, 14 efforts | 35 min | 6 Mile Run | 5 × 5:00 at 10K Pace — 25:00 of work + 5K reps with a Mile-pace kicker — 15:00 of work, 10 efforts | 30 min |
| 4 | 5 Mile Run | 25:00 tempo + 5K reps around a 10:00 tempo — 22:00 of work | 40 min | 4.5 Mile Run | Hill workout — 3 rounds of 10K, 5K and Mile efforts + Out strong, back fast — 23:00 tempo | 25 min |
| 5 | 10K Run | Out strong, back fast — 23:00 tempo + 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | 40 min | 7 Mile Run | 5K reps around a 10:00 tempo — 22:00 of work + Descending ladder 10K → 5K → Mile → Best — 15:30 of work, 7 efforts | 35 min |
| 6 | 7 Mile Run | Hill workout — 3 rounds of 10K, 5K and Mile efforts + 20:00 tempo | 50 min | 8 Mile Run | 8K tempo, bookended by 2K easy + 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work | 35 min |
| 7 | 10K Run | 3 × 7:00 at 5K Pace — 21:00 of work + 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts | 45 min | 6 Mile Run | 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts + 20 × 0:30 at Mile Pace — 10:00 of work | 30 min |
| 8 | 6.2 miles. 10K race day (RACE DAY) | 15:00 progression tempo — Recovery Pace down to Best | 25 min, 1 Mile | 6.2 miles. 10K race day (RACE DAY) | 15:00 progression tempo — Recovery Pace down to Best | 25 min, 1 Mile |

#### marathon, crossfit, athletic support, 36-45
Digest before a01b89a7f5dc45ff → after 622f74ca6df2532d
| Wk | Before: long | speed | recovery | After: long | speed | recovery |
|---|---|---|---|---|---|---|
| 1 | 5 Mile Run | 8 × 1:00 at 5K Pace — 8:00 of work | 10 min, 2 Mile | 6 Mile Run | 15:00 fartlek — 1:00 hard, 1:00 easy | 25 min, 30 min |
| 2 | 10K Run | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 12 min, 5K | 7 Mile Run | 8 × 1:00 at 5K Pace — 8:00 of work | 30 min, 30 min |
| 3 | 7 Mile Run | 21:00 fartlek — 1:00 hard, 2:00 easy | 5K, 25 min | 8 Mile Run | 20:00 tempo | 30 min, 35 min |
| 4 | 10K Run | Hill workout — 5 rounds of 10K effort into Best effort | 30 min, 35 min | 6 Mile Run | Hill workout — 5 rounds of 10K effort into Best effort | 25 min, 30 min |
| 5 | 8 Mile Run | 5K reps around a 10:00 tempo — 22:00 of work | 40 min, 45 min | 9 Mile Run | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 30 min, 40 min |
| 6 | 10 Mile Run | 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work | 35 min, 45 min | 10 Mile Run | 25:00 tempo | 35 min, 40 min |
| 7 | 15K Run | 20:00 tempo | 35 min, 48 min | 12 Mile Run | 5 × 5:00 at 10K Pace — 25:00 of work | 35 min, 45 min |
| 8 | 20K Run | 3 × 7:00 at 5K Pace — 21:00 of work | 35 min, 60 min | 8 Mile Run | 21:00 fartlek — 1:00 hard, 2:00 easy | 30 min, 35 min |
| 9 | Half Marathon Run | 25:00 tempo | 45 min, 33 min | 13 Mile Run | 5K reps around a 10:00 tempo — 22:00 of work | 40 min, 45 min |
| 10 | Two Hour Run | 5 × 5:00 at 10K Pace — 25:00 of work | 50 min, 60 min | 14 Mile Run | 8K tempo, bookended by 2K easy | 40 min, 50 min |
| 11 | 14–16 Mile Run | Out strong, back fast — 23:00 tempo | 40 min, 35 min | 16 Mile Run | 3 × 7:00 at 5K Pace — 21:00 of work | 45 min, 50 min |
| 12 | 16–18 Mile Run | Hill workout — 3 rounds of 10K, 5K and Mile efforts | 60 min, 30 min | 10 Mile Run | Hill workout — 3 rounds of 10K, 5K and Mile efforts | 35 min, 40 min |
| 13 | 90 Minute Run | 3 rounds of 10K → 5K → Mile — 42:00 of work | 65 min, 31 min | 17 Mile Run | 23:00 progression tempo — Marathon Pace to 10K Pace | 45 min, 55 min |
| 14 | 18–22 Mile Run | 21:00 fartlek — 2:00 hard, 1:00 easy | 75 min, 30 min | 18 Mile Run | Out strong, back fast — 23:00 tempo | 45 min, 60 min |
| 15 | 15–16 Mile Run | Power pyramid — 22:00 of work, Mile to 10K and back | 45 min, 45 min | 20 Mile Run | Power pyramid — 22:00 of work, Mile to 10K and back | 45 min, 60 min |
| 16 | 12–14 Mile Run | 8K tempo, bookended by 2K easy | 80 min, 30 min | 14 Mile Run | 21:00 fartlek — 2:00 hard, 1:00 easy | 40 min, 45 min |
| 17 | 10 Mile Run | Mile to 10K, then 7:00 easy — 9:00 of work | 4 Mile, 60 min | 10 Mile Run | Mile to 10K, then 7:00 easy — 9:00 of work | 35 min, 4 Mile |
| 18 | 26.2 miles. Marathon race day (RACE DAY) | 15:00 progression tempo — Recovery Pace down to Best | 25 min, 1 Mile | 26.2 miles. Marathon race day (RACE DAY) | Mixed-pace ladder — 9:00 of work, 5 efforts | 3 Mile, 1 Mile |

- **Blast radius (tests):** 13 files and 44 tests of the 1,424 in `tests/unit` and `tests/integration` went red on the
  source-surgery page of 2026-11-01 (75 files, all green on v0.255.1's page; re-measured on the candidate at build time,
  the suite having grown since), every one for a reason this ruling names:
  `logging.test.ts` 17 (its hosts are HALF_MANNY's week 1: the 3.1 mile long run, the 25 minute recovery run, now 4
  miles and 25 and 30 minutes), `run-week-layout.test.ts` 12 (the half table's strings under D243, D244, D251, D252),
  `run-names.test.ts` 4 (the rows the D269 names sit on), `sport-swap.test.ts` 2 (W1 SAT 3.1 mi strip),
  `program-output.test.ts` 1 (the four race digests), `pop-ups.test.ts` 1 (HALF_MANNY's day census), `mile-anchor.test.ts`
  1 (a beginner half's week 1 and 2 labels), `clock-format.test.ts` 1 (the half at an 8:00 mile), and one HALF_MANNY
  digest each in `session-budget`, `runner-armor-circuit`, `compound-tier`, `core-trunk` and `deload`. The sweeps are
  classified at build time; the lattice holds no race goal.
- **Tests to hold:**
  1. `tests/integration/race-plans.test.ts` (new): each plan's long-run sequence equals the table above, typed by hand
     (5K 1.5, 2, 2.5, 2, 3, 3.5, 3, 3.1; 10K 4, 5, 6, 4.5, 7, 8, 6, 6.2; half 4, 5, 6, 7, 5, 8, 9, 10, 7, 11, 12, 9, 7,
     13.1; marathon 6, 7, 8, 6, 9, 10, 12, 8, 13, 14, 16, 10, 17, 18, 20, 14, 10, 26.2); every cutback-flagged week is
     shorter than the week before and every flagged week is the one named here; the peak is the plan's longest run and
     sits three rows before the race row, which is last; no row is minute-based; every speed slot's headline is one of
     the 39 library headlines, typed in the test, and the four week-1 sessions and the four race-week sessions are
     distinct across plans; HALF_MANNY prints, week by week, the one speed session named in the After column above (14
     hand values) and its digest is `9f12fbf2112ab8bc`; the 5K beginner prints 8 × 1:00, the 15:00 fartlek, the 3 rounds
     of 5K, Mile and Best, the 20:00 tempo, the 5 × 4:00, the 25:00 tempo, the 5K bursts, then the 9:00 sharpener.
  2. `tests/integration/run-names.test.ts`: the HEADLINES, LABELS and ON_THE_CARD oracles re-typed from the tables above
     (the D269 names hold; the rows they sit on moved); the GONE list unchanged.
  3. `tests/integration/run-week-layout.test.ts`: the D243, D244, D251 and D252 oracles re-typed from the half table
     (week 1 fartlek, week 2 tempo, week 3 the 10 × 2:00, week 12 the progression tempo on a tie, every advanced week
     both sessions in their slots); the rules themselves do not move.
  4. `tests/snapshots/program-output.json`: the four race entries regenerated to the digests above, the lattice file
     byte-identical.
  5. Every other file the blast radius names: its HALF_MANNY-hosted oracles re-typed to the new week-1 doses (a 4 mile
     long run, 25 and 30 minute recovery runs, the 21:00 fartlek), with no change to what it proves.
- **Recommendation:** ship it as the next MINOR (a ruling that changes what a program prescribes; Mario picks). Order of
  concurrence: 5K and 10K, then the marathon, then the half last, since it is Mario's live program. **Counter:** the
  cost is the suite, not the athlete: 13 test files and 44 tests ride on the old rows or on HALF_MANNY's week 1, and
  every one is re-typed in the same release; the alternative, deriving three plans now and the half after Mario's December race, keeps
  the source's half in the engine for another month and ships the tables in two releases.
- **Released:** not yet.

## D357 P-RACEBUILD: our own sessions, race pace late, and an entry gate (PROPOSED 2026-12-21, awaiting Mario's concur; replaces D270 before it was built)

- **Date:** 2026-12-21. **Ruled by:** the main session in the coach hat, on Mario's brief: review D270 before it is built
  against two goals, the best race training for a hybrid athlete who also lifts, and plans that are really ours. D270
  above stays as written and is not to be built. No engine edit, no version. The build waits on Mario's concur and bump.
  **Amended the same day by A1, at the end of this entry: its grids replace the "new" columns here.**
  **Amended 2026-12-24 by A2, after A1: the half marathon is ruled there and Mario concurred. Its rules reopen the other three plans.**
  **A3, the same day, proposes the marathon, 10K and 5K under those rules, and one change to the half: what to run with no hill in week 6.**
  **A4, the same day, answers Mario's notes on the half, and Mario concurred: weeks 1, 7, 10 and 11 get speed days of our own, and hills get three alternates.**
  **Still owed: Mario reviews all four plans again before the App Store (A4, last lines).**
  **A6, 2026-12-26, proposes a simpler entry gate in place of calls 8 and 9.**
- **The finding.** D270 meets neither goal. Measured at an 8:00 mile (`tests/measure/race-plans_review.md`,
  `race-plans_load.md`, `race-plans_entry.md`, `race-plans_pace-chart.md`; NRC is the engine at 1.6.0):

| One speed day, before race week | NRC | D270 | D357 |
|---|---|---|---|
| Half: minutes at tempo or half pace, weeks 1 to 8, then 9 to 13 | 33, 57 | 115, **0** | 72, **122** |
| 10K: minutes at 10K pace, weeks 1 to 5, then 6 and 7 | 11, 0 | 25, 8 | 12, **39** |
| 5K: minutes at 5K pace, weeks 1 to 5, then 6 and 7 | 9, 4 | 34, 4 | 40, **29** |
| Marathon: minutes at marathon pace, the whole plan, long runs in | **0** | 8 | **210** |
| Half: run cutbacks that land on a lifting deload (12 programs) | 12 of 24 | 12 of 36 | **36 of 36** |
| Biggest rise in weekly time on feet, cutback rebounds left out: 5K, 10K, half, marathon | 59, 30, 29, 29% | 28, 30, 31, 20% | 22, 16, 19, 16% |
| Time on feet before race week, 4 runs a week: 5K, 10K, half, marathon (minutes) | 647, 1028, 2183, 3884 | 594, 1089, 2397, 3935 | 640, 1088, 2458, 4031 |
| Distinct sessions with the same efforts as one of NRC's | 39 of 39 | **39 of 39** | 3 of 35 |
| Same session in the same week: 5K, 10K, half, marathon | | 5 of 15, 3 of 15, 9 of 27, 4 of 18 | **none** |
| Same pair of sessions in any week | | the half's week 4 | none |
| Same long run in the same week: 5K, 10K, half, marathon | | 0, 0, 3, 3 | 0, 0, 3, 3 |

  Every number in the brief held. The half's 3 × 7:00 never reached a one speed day athlete under D270, because D252 saw
  only that the 8K tempo was longer. D270 kept NRC's race week session on the 10K. It put the half's cutbacks on weeks 5
  and 9 while the lifting deloads on 4 and 8, so the athlete never got one easy week in both.
- **The ruling.**
  1. **The sessions are written new, from a rule.** NRC's 39 leave the engine. A session is one pace, equal reps, and it
     comes back longer: the half's threshold reps go 3 × 6:00, 3 × 8:00, 2 × 15:00, then 3 × 12:00 and 2 × 20:00 at half
     pace. The athlete can see the plan working. The warm up is 10:00 easy and the cool down 5:00 easy on every speed day.
     The rest follows the pace: half the rep at 5K pace, a third at 10K pace, a fifth at tempo and slower, rounded up to
     the half minute, never under 1:00. Hills are 0:45 up and a walk down. Fartleks are 1:00 on, 1:00 off. 35 sessions
     in all. Three still match one of NRC's (the 8 × 1:00 on 1:00 off fartlek, 5 × 4:00 and 3 × 7:00 at 5K pace). They are
     common formats, they are where the progression puts them, and changing one only to look different is not coaching.
  2. **The row names its main session; D252's pick retires.** The first session of a row is what the race needs that week,
     and a one speed day athlete always gets it. The second is for the advanced athlete alone. D252 counted minutes, and
     minutes cannot tell 3 × 7:00 from 10 × 2:00. D243 (who gets one speed day), D244 and D36 stand.
  3. **Race pace lives in the last third of every plan, for everyone.** The order is threshold and 5K pace first, race pace last.
     Where a second session exists it stops at the peak: cutback, peak and taper weeks have one speed day, and the
     advanced athlete runs easy on the other. The race week session is a short one at race pace.
  4. **3 × 7:00 at 5K pace is the half's week 7,** the last and longest of its 5K pace line (5 × 3:00, 5 × 4:00, 3 × 7:00), before the
     plan turns to half pace. Not week 3, where NRC has it: 21 hard minutes in 7:00 pieces is not a third week session.
  5. **Two plans put race pace in the long run.** Marathon: the last 4 of 13 miles in week 10, 6 of 16 in week 13, 6 of 14
     in week 16. Half: the last 3 of the 9 mile rehearsal in week 12. The marathon's other marathon pace work is
     2 × 15:00 in week 14 and 3 × 8:00 in week 17. The 18 and 20 mile runs stay easy throughout.
     The card reads: "16 Mile Run: 10 miles easy, then the last 6 at Marathon Pace (9:45/mi). Easy means you can talk in
     full sentences, no faster than 9:58/mi. At race pace you can still speak a short sentence. If you cannot, slow down."
     P-EASYEFFORT (`chat/easy-effort`) governs the easy miles; its live speed limit goes quiet inside the block, by one
     optional field on the dose. That ruling lands first or in the same build.
  6. **Run cutbacks fall on lifting deloads:** weeks 4, 8 and 12 on the half and marathon, week 4 on the 5K and 10K (too
     short for a lifting deload). Two thirds of the week before, as D270. Peaks stay three weeks out on the half and
     marathon and two on the 5K and 10K. Easy runs stay in D270's ranges.
  7. **The pace chart: replace it too, in its own ruling and its own release.** The chart is the one piece of NRC's left after
     this. Its replacement can be computed from a published equation (Daniels and Gilbert, 1979): the race columns move at most 21
     seconds a mile, and at an 8:00 mile not one moves more than 2. It also ends two defects: tempo at or slower than half
     pace on 5 of 15 rows, and a half slower than the marathon at a 12:00 mile. But its easy column would slow by 10 to
     65 seconds, and Progress reads that column backwards to guess a mile: an athlete running today's 10:30 easy pace would be
     read as a 7:40 miler, not 8:00. The chart also paces the NSW goals. So: measured here, ruled next, after this ships.
  8. **The entry gate.** At creation the program stores the week it opens on and the longest recent run the athlete typed
     (`cfg._runOpen = {week, mi}`, optional, beside `_testWeek`). Nothing is read from today at a rebuild.
     - *Climbing:* the long run is the table's or one step past the longest so far, whichever is shorter. A step is half a mile
       on the 5K and a mile on the others, or 10% when that is more. The first time the table is within a step, the
       table takes over for good. A cutback is two thirds of the week before.
     - *Coming off a race:* weeks 1 and 2 are the table's, as recovery. From the third week until the peak, the long run holds at
       two thirds of the longest recent run until the table passes it. After a half that is 4, 5, 8.5, 5.5, 8.5, 8.5, 9.
     - *Too late:* when the longest run the plan can reach is under two thirds of the table's, the wizard says so: "Your longest run
       will reach 8 miles before race day. A later race gives you more time to build." It warns, it never blocks.
     - No answer typed, no gate. The question on the page does not change.
     Today the first long run is more than 30% past the athlete's longest recent run in 46 of 94 late or light starts tried.
  9. **A program underway moves to the new plan at its next untouched week.** Trained weeks stay as they were, to the byte;
     that is what every release does already. The first launch stamps `_runOpen` once, with that week and the longest long
     run of the four weeks before it (or the athlete's typed answer when that is longer and the plan is not yet four weeks old),
     the way `_testWeek` was backfilled (D106a, D184), so the gate smooths the join. Ungated, the first long run would jump up
     to 61% on the half, 94% on the 10K and double on the 5K. Gated, 0 of 40 switch weeks pass the step. The cost, with no
     typed answer: switching in the half's weeks 2 to 4 peaks at 11 miles, not 12, and an early switch on the marathon at 16.5, not 20. NRC's tables are not kept for anyone.
- **Coach, on the doctrine calls.**
  - *On race pace:* "You race the pace you have practised, on legs that are already tired. A half plan whose last tempo is six
    weeks out sends you to the line rehearsed for something else."
  - *On the pick:* "Longer is not harder and harder is not better. The week has one job. Write the job down."
  - *On lifting:* "If the running eases one week and the lifting eases the next, nobody recovers. Put them in the same week."
  - *On the marathon:* "The 20 miler is there to be finished easy. Race pace goes in the shorter long runs, never the longest."
- **Backing, graded.** *Read* means the paper's text was opened, *abstract* means only that.
  - *A long run far past recent ones is a risk (supported, observational):* Frandsen et al. 2025, BJSM (read), 5,205 runners:
    a run more than 10% past the longest of the last 30 days carried a hazard ratio of 1.64 at 10 to 30%, 2.28 past double. Week to
    week totals showed no link. This is the gate's ground. **The table itself breaks that 10% line** in 4, 4, 6 and 7 weeks
    of the four plans, as NRC's and D270's do in the same number: eight weeks to a race cannot be built at 10%.
  - *Longer hard reps (supported, not settled):* Seiler and Sjursen 2004 (abstract), 12 trained runners: 3 to 5 minute reps
    gave the best stimulus. Rosenblat et al. 2021 (abstract), 29 studies: time trial gains followed the length of the rep, not its
    intensity. Franch et al. 1998 (abstract), 36 recreational runners: long intervals and steady hard running improved economy, short ones
    less. Against: Rønnestad et al. 2015 (abstract), 30 second reps beat 5 minute reps in trained cyclists. No study
    compares 3 × 7:00 with 10 × 2:00 at one pace, and 7:00 is past Seiler's range.
  - *Tempo and mileage (associations):* Vickers and Vertosick 2016 (summary), 2,303 recreational runners: runners who do tempo runs race
    faster at the half and marathon. *A steady taper (association):* Smyth and Lawlor 2021 (summary): three weeks of consecutive
    decline went with a median 5:32 faster marathon. The marathon's 20, 14, 10 does that.
  - *Mostly easy (convention):* Knopp et al. 2024 (abstract), 92 published marathon plans: mostly easy, then moderate, then hard. It
    says so itself: this shows what plans do, not that they work.
  - *Convention and coach's judgement, with no trial behind the exact numbers:* marathon pace inside long runs and its miles, race pace in the
    last third, the rest fractions, the two thirds, cutbacks on lifting deloads, and the "too late" line.
- **What it costs, plainly.** The 5K has fewer hard minutes for one speed day (85 against 110). The half and marathon ask for more
  time on feet than D270 does, 2 to 3%: every speed day has a full 10:00 warm up and a 5:00 cool down. There is less variety: no ladders, no pyramids, nothing at mile pace. On the 5K the hardest speed day
  still lands in the longest run week (it does today too; that long run is 3.5 miles). A slow marathoner still faces 20
  miles by distance; a time cap stays with item 3 of the running engine review.
- **Corrected the same day, before Mario's concur.** The two time on feet rows first left out this plan's warm up, cool down and hill
  walks (the reader looked for "warm up", the new cards say "easy warm up"): 533, 980, 2259, 3768 minutes and 27, 18, 21, 17%. NRC's
  and D270's uneven rests were counted as 1:00 each; they are now added up from each text (their totals moved by at most 1%). No
  session, call or digest moves.
- **Before and after.** c cutback, P peak, R rehearsal. "Speed day" is what a one speed day athlete is given. Easy runs in minutes.

#### 5K (8 weeks)

| Wk | Long run: NRC | D270 | new | Speed day: NRC | D270 | new | new, second speed day | Easy runs: NRC | D270 | new |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1.5 | **1.5** | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 8 × 1:00 at 5K Pace — 8:00 of work | **6 × 1:30 at 5K Pace — 9:00 of work** | 2 × 6:00 at Tempo Pace — 12:00 of work | 5, 7 | 10, 12 | 10, 12 |
| 2 | 15 min | 2 | **2** | Descending Mile reps with 10K floats — 8:00 of work, 9 efforts | 15:00 fartlek — 1:00 hard, 1:00 easy | **2 × 6:00 at Tempo Pace — 12:00 of work** | 16:00 fartlek — 1:00 hard, 1:00 easy | 10, 12 | 12, 15 | 12, 15 |
| 3 | 25 min | 2.5 | **2.5** | 15:00 fartlek — 1:00 hard, 1:00 easy | 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | **6 × 2:00 at 5K Pace — 12:00 of work** | Hill workout — 8 × 0:45 uphill | 2 mi, 20 | 15, 20 | 15, 20 |
| 4 | 30 min | 2 c | **2 c** | 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | 20:00 tempo | **Hill workout — 6 × 0:45 uphill** | easy run | 25, 1 mi | 15, 15 | 15, 15, 10 |
| 5 | 33 min | 3 | **3** | Out strong, back fast — 23:00 tempo | 5 × 4:00 at 5K Pace — 20:00 of work | **5 × 3:00 at 5K Pace — 15:00 of work** | 2 × 8:00 at Tempo Pace — 16:00 of work | 25, 25 | 20, 20 | 20, 20 |
| 6 | 4 P | 3.5 P | **3.5 P** | 25:00 tempo | 25:00 tempo | **5 × 4:00 at 5K Pace — 20:00 of work** | easy run | 30, 31 | 20, 25 | 20, 25, 15 |
| 7 | 3.1 | 3 | **3** | 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts | 5K bursts around a 3:00 10K rep — 8:00 of work, 11 efforts | **3 × 3:00 at 5K Pace — 9:00 of work** | easy run | 35, 25 | 20, 15 | 20, 15, 15 |
| 8 | 3.1 | 3.1 | **3.1** | 15:00 progression tempo — Recovery Pace down to Best | Mile to 10K, then 7:00 easy — 9:00 of work | **4 × 1:00 at 5K Pace — 4:00 of work** | easy run | 3.1 mi, 25, 0.62 mi | 20, 15, 1 mi | 20, 15, 1 mi |

#### 10K (8 weeks)

| Wk | Long run: NRC | D270 | new | Speed day: NRC | D270 | new | new, second speed day | Easy runs: NRC | D270 | new |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 3.1 | 4 | **4** | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 21:00 fartlek — 1:00 hard, 2:00 easy | **6 × 2:00 at 10K Pace — 12:00 of work** | 2 × 8:00 at Tempo Pace — 16:00 of work | 2 mi, 25 | 25, 25 | 25, 25 |
| 2 | 3.1 | 5 | **5** | 10 × 2:00 at 5K Pace — 20:00 of work | 20:00 tempo | **5 × 3:00 at 5K Pace — 15:00 of work** | 16:00 fartlek — 1:00 hard, 1:00 easy | 25, 15 | 25, 30 | 25, 30 |
| 3 | 4 | 6 | **6** | Descending ladder 10K → 5K → Mile → Best — 15:30 of work, 7 efforts | 5 × 5:00 at 10K Pace — 25:00 of work | **2 × 12:00 at Tempo Pace — 24:00 of work** | 6 × 2:00 at 5K Pace — 12:00 of work | 35, 35 | 30, 30 | 30, 30 |
| 4 | 5 | 4.5 c | **4 c** | 25:00 tempo | Out strong, back fast — 23:00 tempo | **Hill workout — 8 × 0:45 uphill** | easy run | 40, 35 | 25, 25 | 25, 25, 20 |
| 5 | 6.2 | 7 | **7** | Out strong, back fast — 23:00 tempo | 5K reps around a 10:00 tempo — 22:00 of work | **5 × 4:00 at 5K Pace — 20:00 of work** | 2 × 10:00 at Tempo Pace — 20:00 of work | 40, 30 | 30, 35 | 30, 35 |
| 6 | 7 P | 8 P | **8 P** | 20:00 tempo | 8K tempo, bookended by 2K easy | **3 × 8:00 at 10K Pace — 24:00 of work** | easy run | 31, 50 | 35, 35 | 35, 35, 25 |
| 7 | 6.2 | 6 | **6** | 3 × 7:00 at 5K Pace — 21:00 of work | 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts | **3 × 5:00 at 10K Pace — 15:00 of work** | easy run | 45, 30 | 30, 25 | 30, 25, 20 |
| 8 | 6.2 | 6.2 | **6.2** | 15:00 progression tempo — Recovery Pace down to Best | 15:00 progression tempo — Recovery Pace down to Best | **4 × 2:00 at 10K Pace — 8:00 of work** | easy run | 3.1 mi, 25, 1 mi | 3 mi, 25, 1 mi | 25, 20, 2 mi |

#### Half marathon (14 weeks)

| Wk | Long run: NRC | D270 | new | Speed day: NRC | D270 | new | new, second speed day | Easy runs: NRC | D270 | new |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 3.1 | 4 | **4** | 21:00 fartlek — 1:00 hard, 2:00 easy | 21:00 fartlek — 1:00 hard, 2:00 easy | **3 × 6:00 at Tempo Pace — 18:00 of work** | 16:00 fartlek — 1:00 hard, 1:00 easy | 15, 25 | 25, 30 | 25, 30 |
| 2 | 4 | 5 | **5** | 5K reps with a Mile-pace kicker — 15:00 of work, 10 efforts | 20:00 tempo | **5 × 3:00 at 5K Pace — 15:00 of work** | 2 × 8:00 at Tempo Pace — 16:00 of work | 15, 35 | 25, 30 | 25, 30 |
| 3 | 5 | 6 | **6** | 3 × 7:00 at 5K Pace — 21:00 of work | 10 × 2:00 at 5K Pace — 20:00 of work | **3 × 8:00 at Tempo Pace — 24:00 of work** | 6 × 2:00 at 5K Pace — 12:00 of work | 15, 30 | 30, 35 | 30, 35 |
| 4 | 6.2 | 7 | **4 c** | 25:00 tempo | 25:00 tempo | **Hill workout — 8 × 0:45 uphill** | easy run | 15, 40 | 30, 35 | 25, 30, 25 |
| 5 | 6.2 | 5 c | **7** | 23:00 progression tempo — Marathon Pace to 10K Pace | Four blocks, each shifting straight into Mile Pace — 14:00 of work | **5 × 4:00 at 5K Pace — 20:00 of work** | 2 × 10:00 at Tempo Pace — 20:00 of work | 15, 30 | 25, 30 | 30, 35 |
| 6 | 8 | 8 | **8** | 20 × 0:30 at Mile Pace — 10:00 of work | 5 × 5:00 at 10K Pace — 25:00 of work | **2 × 15:00 at Tempo Pace — 30:00 of work** | Hill workout — 10 × 0:45 uphill | 15, 45 | 30, 40 | 30, 40 |
| 7 | 9.5 | 9 | **9** | Power pyramid — 22:00 of work, Mile to 10K and back | Out strong, back fast — 23:00 tempo | **3 × 7:00 at 5K Pace — 21:00 of work** | 2 × 10:00 at Tempo Pace — 20:00 of work | 15, 31 | 35, 40 | 35, 40 |
| 8 | 10 | 10 | **6 c** | 10 × 2:00 at 5K Pace — 20:00 of work | 8K tempo, bookended by 2K easy | **20:00 fartlek — 1:00 hard, 1:00 easy** | easy run | 15, 35 | 35, 45 | 30, 35, 25 |
| 9 | 10 | 7 c | **10** | 8K tempo, bookended by 2K easy | 21:00 fartlek — 2:00 hard, 1:00 easy | **3 × 12:00 at Half Marathon Pace — 36:00 of work** | Hill workout — 10 × 0:45 uphill | 15, 35 | 30, 35 | 35, 45 |
| 10 | 8 R | 11 | **11** | 5K reps around a 10:00 tempo — 22:00 of work | 3 rounds of 10K → 5K → Mile — 42:00 of work | **2 × 20:00 at Half Marathon Pace — 40:00 of work** | 5 × 3:00 at 5K Pace — 15:00 of work | 15, 45 | 40, 45 | 40, 45 |
| 11 | 12.5 P | 12 P | **12 P** | 5 × 5:00 at 10K Pace — 25:00 of work | Pyramid from 10K to Best and back — 18:00 of work, 8 efforts | **4 × 5:00 at 10K Pace — 20:00 of work** | easy run | 15, 45 | 40, 50 | 40, 50, 30 |
| 12 | 60 min c | 9 R | **9 (last 3 at half pace) R** | 3 rounds of 10K → 5K → Mile — 42:00 of work | 15:00 progression tempo — Recovery Pace down to Best | **5 × 2:00 at 10K Pace — 10:00 of work** | easy run | 15, 60 | 30, 40 | 30, 40, 30 |
| 13 | 7 | 7 | **7** | 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work | 3 rounds of a 5K rep and three Mile-pace bursts — 11:15 of work | **3 × 6:00 at Half Marathon Pace — 18:00 of work** | easy run | 15, 3.1 mi | 30, 3 mi | 30, 35, 25 |
| 14 | 13.1 | 13.1 | **13.1** | Race-week sharpener — 11:00 of work around 5:00 at race pace | Race-week sharpener — 11:00 of work around 5:00 at race pace | **3 × 4:00 at Half Marathon Pace — 12:00 of work** | easy run | 15, 25, 2 mi | 25, 20, 2 mi | 25, 20, 2 mi |

#### Marathon (18 weeks, one speed day for everyone)

| Wk | Long run: NRC | D270 | new | Speed day: NRC | D270 | new | Easy runs: NRC | D270 | new |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 5 | 6 | **6** | 8 × 1:00 at 5K Pace — 8:00 of work | 15:00 fartlek — 1:00 hard, 1:00 easy | **3 × 6:00 at Tempo Pace — 18:00 of work** | 10, 2 mi, 7 | 25, 30, 25 | 25, 30, 25 |
| 2 | 6.2 | 7 | **7** | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 8 × 1:00 at 5K Pace — 8:00 of work | **5 × 3:00 at 5K Pace — 15:00 of work** | 12, 3.1 mi, 1 mi | 30, 30, 30 | 30, 30, 30 |
| 3 | 7 | 8 | **8** | 21:00 fartlek — 1:00 hard, 2:00 easy | 20:00 tempo | **3 × 8:00 at Tempo Pace — 24:00 of work** | 15, 3.1 mi, 25 | 30, 35, 30 | 30, 35, 30 |
| 4 | 6.2 c | 6 c | **5.5 c** | Hill workout — 5 rounds of 10K effort into Best effort | Hill workout — 5 rounds of 10K effort into Best effort | **Hill workout — 8 × 0:45 uphill** | 20, 30, 35 | 25, 30, 25 | 25, 30, 25 |
| 5 | 8 | 9 | **9** | 5K reps around a 10:00 tempo — 22:00 of work | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | **5 × 4:00 at 5K Pace — 20:00 of work** | 25, 40, 45 | 30, 40, 30 | 30, 40, 30 |
| 6 | 10 | 10 | **10** | 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work | 25:00 tempo | **2 × 15:00 at Tempo Pace — 30:00 of work** | 30, 35, 45 | 35, 40, 35 | 35, 40, 35 |
| 7 | 9.32 c | 12 | **11** | 20:00 tempo | 5 × 5:00 at 10K Pace — 25:00 of work | **4 × 6:00 at 10K Pace — 24:00 of work** | 35, 30, 48 | 35, 45, 35 | 35, 45, 35 |
| 8 | 12.5 | 8 c | **7.5 c** | 3 × 7:00 at 5K Pace — 21:00 of work | 21:00 fartlek — 1:00 hard, 2:00 easy | **20:00 fartlek — 1:00 hard, 1:00 easy** | 35, 25, 60 | 30, 35, 30 | 30, 35, 30 |
| 9 | 13.1 | 13 | **12** | 25:00 tempo | 5K reps around a 10:00 tempo — 22:00 of work | **3 × 12:00 at Tempo Pace — 36:00 of work** | 45, 32, 33 | 40, 45, 40 | 40, 45, 40 |
| 10 | 120 min | 14 | **13 (last 4 at marathon pace)** | 5 × 5:00 at 10K Pace — 25:00 of work | 8K tempo, bookended by 2K easy | **4 × 5:00 at 10K Pace — 20:00 of work** | 50, 60, 33 | 40, 50, 40 | 40, 50, 40 |
| 11 | 14 | 16 | **15** | Out strong, back fast — 23:00 tempo | 3 × 7:00 at 5K Pace — 21:00 of work | **2 × 20:00 at Tempo Pace — 40:00 of work** | 40, 35, 30 | 45, 50, 45 | 40, 50, 40 |
| 12 | 16 | 10 c | **10 c** | Hill workout — 3 rounds of 10K, 5K and Mile efforts | Hill workout — 3 rounds of 10K, 5K and Mile efforts | **Hill workout — 10 × 0:45 uphill** | 60, 30, 30 | 35, 40, 35 | 35, 40, 35 |
| 13 | 90 min c | 17 | **16 (last 6 at marathon pace)** | 3 rounds of 10K → 5K → Mile — 42:00 of work | 23:00 progression tempo — Marathon Pace to 10K Pace | **5 × 3:00 at 5K Pace — 15:00 of work** | 65, 31, 30 | 45, 55, 45 | 45, 50, 45 |
| 14 | 18 P | 18 | **18** | 21:00 fartlek — 2:00 hard, 1:00 easy | Out strong, back fast — 23:00 tempo | **2 × 15:00 at Marathon Pace — 30:00 of work** | 75, 25, 30 | 45, 60, 45 | 45, 55, 45 |
| 15 | 15 | 20 P | **20 P** | Power pyramid — 22:00 of work, Mile to 10K and back | Power pyramid — 22:00 of work, Mile to 10K and back | **3 × 6:00 at Tempo Pace — 18:00 of work** | 45, 45, 25 | 45, 60, 45 | 45, 60, 45 |
| 16 | 12 | 14 | **14 (last 6 at marathon pace)** | 8K tempo, bookended by 2K easy | 21:00 fartlek — 2:00 hard, 1:00 easy | **5 × 2:00 at 10K Pace — 10:00 of work** | 80, 25, 30 | 40, 45, 35 | 40, 45, 35 |
| 17 | 10 | 10 | **10** | Mile to 10K, then 7:00 easy — 9:00 of work | Mile to 10K, then 7:00 easy — 9:00 of work | **3 × 8:00 at Marathon Pace — 24:00 of work** | 45, 4 mi, 60 | 35, 4 mi, 30 | 35, 40, 30 |
| 18 | 26.2 | 26.2 | **26.2** | 15:00 progression tempo — Recovery Pace down to Best | Mixed-pace ladder — 9:00 of work, 5 efforts | **3 × 5:00 at Marathon Pace — 15:00 of work** | 3.1 mi, 25, 1 mi | 30, 3 mi, 1 mi | 30, 3 mi, 1 mi |

- **Does not change:** plan lengths and floors; `raceAlignment` and the race week pin; D243, D244, D36, D273; the pace chart
  (call 7); session types and the `nrc_*` names already stored; NSW goals; the 864-program lattice.
- **Amends:** D270 (calls 1 and 2 replaced; its reasoning on miles throughout, the 5K for a first time runner and easy run sizes
  carried here), D252 (retired), D6's rehearsal wording, D31 (moot: the session that carried it is gone).
- **Expected digests** (the engine with these tables, no stored `_runOpen`; re-read the base before the build): half
  `147f083be4e04e34` → `d2fdbff0186bbe81`, 5K `dd594b2ff2873fea` → `c434b3b120b5626e`, 10K `07a61b21dc381813` →
  `9c61776e46638942`, marathon `a01b89a7f5dc45ff` → `4163bb64a5431185`.
- **Blast radius:** with the new tables in a copy of the engine, 45 of the suite's unit and integration tests fail, in 12 files, all under
  `tests/integration`: `run-names` 15, `run-week-layout` 10, `leg-day-volume` 6, `runner-armor-circuit` 4,
  `easy-run-ceiling` 3, and one each in seven. Those read are oracles typed on the old rows (the leg day follows the long run's length, and
  the long runs moved); the builder classifies each. The gate and the wizard line are not in that copy.
- **Tests to hold:** the four grids above typed by hand; a one speed day prints the row's first session on every row, all
  four plans; race pace minutes in the last third, by plan; every run cutback on a lifting deload where there is one;
  the gate's sequences in `race-plans_entry.md` typed by hand; a program built on two different days is the same
  program; a stored program from 1.6.0 keeps its trained weeks to the byte and gets one stamp, once; a backup without the
  stamp restores; the rest rule, by session; the block's dose under P-EASYEFFORT. The running invariants (item 4 of the
  running engine review) are written with this build, now that the plans are ours to hold to them.
- **Rejected or folded, with the reason.**
  - *The first fix drafted (3 × 7:00 to week 3, the 8K tempo to week 10):* trains well, but rebuilds three of NRC's pairs.
  - *Keeping D270's library and moving rows again:* 39 of 39 sessions would still be NRC's.
  - *The new chart in the same release:* call 7.
  - *Letting a program underway finish on NRC's tables:* keeps them in the engine for up to 18 weeks.
  - *A pick computed from a race pace score:* more machinery than writing the main session down.
  - *Riegel's formula for the chart:* it gives race paces only, no tempo or easy pace, and its marathon averages 13 seconds a mile
    from today's chart where Daniels and Gilbert's averages 5.
  - *Folded out, found here:* the "Full Body, Lower" day can put 6 or more loaded leg sets on the eve of a 75 minute long run: 668 of 5,472 such
    runs today, 724 of 5,760 with these tables. It is a lifting rule on every table, so it gets its own measure and ruling.
- **Recommendation:** concur, and build it as the next MINOR in place of D270, after P-EASYEFFORT lands. **Strongest counter:**
  NRC's plans have been run by a great many people and these by nobody. The principles are sound and the exact numbers are a coach's
  judgement; D270 would at least keep every session proven in use.
- **Released:** not yet.

### D357 A1: the middle version (PROPOSED 2026-12-21, awaiting Mario's concur)

- **Who:** Mario asked for coach to read the studies and find the smallest reasonable change, then asked what makes the plans ours without
  costing the athlete, then "draft the middle version and have coach check it". The main session drafted it; coach checked every
  week on his own and said ship with changes. His changes are in the grids below, which replace the "new" columns above.
- **The finding.** The studies do not show D357's tables to be better than NRC's. Its marathon asked for 210 minutes at marathon pace where today's asks for none,
  its half rose to a 260 minute week, and it took the unbroken tempo runs out of the 5K and 10K, the session Vickers and
  Vertosick tie most strongly to short race times.
- **What changes from D357.**
  1. Unbroken tempo runs come back in all four plans, at our own lengths and in our own weeks.
  2. Marathon pace before race week goes from 210 minutes to 102: the last 4 miles of the long run in weeks 13 and 16, and 3 × 8:00 in
     week 17. Week 10's block and week 14's 2 × 15:00 go.
  3. The half's longest run is 13 miles, three weeks out. On judgement: 13 miles is 20.9 km, so Fokkema's "over 21 km" group does not cover it.
  4. Easy runs shorten, so total running sits within 7% of today's on every plan. The shortest easy run is 15 minutes on the 5K, 20 elsewhere.
  5. **The long run gets a time limit on the marathon:** the table's miles or 3:30 at the athlete's easy pace, whichever is shorter, and
     never under 16 miles. At a 12:00 mile the 20 miler is 290 minutes; the rule makes it 16 miles, 232 minutes. Today's 18 is 261.
     It binds from a mile slower than 8:00. It is an engine rule, not in the tables, and it is judgement: no study read tests a time limit.
  6. Marathon weeks 13 to 15 run 45, 30 and 30 easy minutes. Resting Sunday and Wednesday, the 45 is Tuesday and a 30 is the day before
     the long run. Coach first asked for 50 and 55, then cut them: with rest on Friday, on Wednesday or on no day, the engine opens the week
     with that run, the morning after the 16 and 18 milers. Putting it midweek on every calendar needs an engine rule, not ruled here.
- **What stands from D357:** calls 1 to 4 and 6 to 9 (the session rule, the row names its main session, race pace late, the
  cutbacks on lifting deloads, the entry gate, the switch at the next untouched week), except that 3 × 7:00 leaves the half and the chart's own ruling
  must land with or before this one (the 12:00 row prints half pace slower than marathon pace, and these plans print half pace).

| One speed day, before race week, 8:00 mile, 4 runs | Today | D357 | A1 |
|---|---|---|---|
| Time on feet: 5K, 10K, half, marathon (minutes) | 647, 1028, 2183, 3884 | 640, 1088, 2458, 4031 | 653, 1052, 2317, 3793 |
| Biggest week (minutes) | 135, 182, 229, 320 | 125, 199, 260, 351 | 122, 194, 250, 321 |
| Hard minutes, race pace in long runs included | 100, 135, 294, 322 | 82, 116, 296, 504 | 88, 119, 276, 400 |
| Biggest weekly rise, cutback rebounds left out | 59, 30, 29, 29% | 22, 16, 19, 16% | 14, 18, 13, 14% |
| Marathon pace (minutes) | 0 | 210 | 102 |
| Distinct sessions with the same efforts as one of NRC's | 39 of 39 | 3 of 35 | 0 of 38 |
| Same session in the same week, any plan | | none | none |
| Same long run in the same week: 5K, 10K, half, marathon | | 0, 0, 3, 3 | 0, 0, 0, 3 |

- **Coach:** "The draft is better than what we run today for the 10K, the half and the marathon, and about even for the 5K. I would not ship
  it until the marathon long run has a time limit, because twenty miles is close to five hours for our slowest runner. The other
  changes are small and none of them borrows a session."
- **How sure:** moderate. Read in full: Fokkema 2020, Vickers and Vertosick 2016, Knopp 2024, Smyth and Lawlor 2021, Frandsen 2025. All are
  associations in runners; none looked at people who lift five days. The marathon's average week, about 35 km, is under the 40 km Fokkema ties to slower
  finishes, as today's is. The marathon pace dose, the time limit and the session weeks are judgement.
- **The two late edits, shown to coach on Mario's word:** kept, both. The half's week 11 is 5 × 4:00 and not 4 × 5:00 at 10K Pace (the same 20:00 of
  work, less like today's 5 × 5:00 that week). A five run marathoner's third easy run in weeks 13 to 15 is 30 minutes. In his words: "Both edits
  hold up, and the shorter reps cost the athlete nothing. But on some calendars the 55 minute easy run falls the morning after
  the 18 miler, so I would cap it at 45 until the engine can place it midweek." Six lifting days were not checked.
- **Checked on the engine copy:** an advanced athlete's second speed day lands on the pull day in the nine programs printed (three
  races, three rest patterns), as today.
- **Not measured yet:** the digests, the blast radius, the entry gate's sequences and the 3:30 rule on these tables. The figures for them above are
  D357's. They are printed before the build. `tests/measure/race-plans_middle-tables.mjs` writes the tables into a copy of the engine.
- **Rejected or folded.** *Four small changes to NRC's own tables* (coach's first pick on training alone): they leave the plans NRC's arrangement.
- **Strongest counter:** NRC's plans have been run by a great many people and these by nobody, and the real limit on the marathon is
  four runs a week, which no table fixes.

#### A1, 5K (8 weeks)

| Wk | Long run | The speed day | Second speed day (advanced) | Easy runs |
|---|---|---|---|---|
| 1 | 1.5 mi | 6 × 1:30 at 5K Pace — 9:00 of work | 2 × 6:00 at Tempo Pace — 12:00 of work | 15 min, 15 min |
| 2 | 2 mi | 5 × 2:00 at 5K Pace — 10:00 of work | 18:00 fartlek — 1:00 hard, 1:00 easy | 15 min, 15 min |
| 3 | 2.5 mi | 15:00 tempo | Hill workout — 8 × 0:45 uphill | 15 min, 20 min |
| 4 | 2 mi (cutback) | Hill workout — 6 × 0:45 uphill | none: easy run | 15 min, 15 min, 15 min |
| 5 | 3 mi | 22:00 tempo | 6 × 2:00 at 5K Pace — 12:00 of work | 20 min, 20 min |
| 6 | 3.5 mi (peak) | 6 × 3:00 at 5K Pace — 18:00 of work | none: easy run | 20 min, 25 min, 15 min |
| 7 | 3 mi (taper) | 3 × 3:00 at 5K Pace — 9:00 of work | none: easy run | 20 min, 20 min, 15 min |
| 8 | **3.1 mi, the race** | 4 × 1:00 at 5K Pace — 4:00 of work | none: easy run | 20 min, 15 min, 1 Mile |

#### A1, 10K (8 weeks)

| Wk | Long run | The speed day | Second speed day (advanced) | Easy runs |
|---|---|---|---|---|
| 1 | 4 mi | 6 × 2:00 at 10K Pace — 12:00 of work | 2 × 8:00 at Tempo Pace — 16:00 of work | 20 min, 25 min |
| 2 | 5 mi | 18:00 tempo | 18:00 fartlek — 1:00 hard, 1:00 easy | 25 min, 30 min |
| 3 | 6 mi | 6 × 3:00 at 5K Pace — 18:00 of work | 2 × 10:00 at Tempo Pace — 20:00 of work | 25 min, 30 min |
| 4 | 4 mi (cutback) | Hill workout — 8 × 0:45 uphill | none: easy run | 20 min, 25 min, 20 min |
| 5 | 7 mi | 26:00 tempo | 5 × 3:00 at 5K Pace — 15:00 of work | 30 min, 30 min |
| 6 | 8 mi (peak) | 3 × 8:00 at 10K Pace — 24:00 of work | none: easy run | 30 min, 35 min, 25 min |
| 7 | 6 mi (taper) | 3 × 5:00 at 10K Pace — 15:00 of work | none: easy run | 25 min, 25 min, 20 min |
| 8 | **6.2 mi, the race** | 4 × 2:00 at 10K Pace — 8:00 of work | none: easy run | 25 min, 20 min, 2 Mile |

#### A1, Half marathon (14 weeks)

| Wk | Long run | The speed day | Second speed day (advanced) | Easy runs |
|---|---|---|---|---|
| 1 | 4 mi | 3 × 6:00 at Tempo Pace — 18:00 of work | 18:00 fartlek — 1:00 hard, 1:00 easy | 20 min, 25 min |
| 2 | 5 mi | 5 × 3:00 at 5K Pace — 15:00 of work | 2 × 8:00 at Tempo Pace — 16:00 of work | 20 min, 30 min |
| 3 | 6 mi | 18:00 tempo | 6 × 2:00 at 5K Pace — 12:00 of work | 25 min, 30 min |
| 4 | 4.5 mi (cutback) | Hill workout — 8 × 0:45 uphill | none: easy run | 20 min, 25 min, 20 min |
| 5 | 7 mi | 6 × 3:00 at 5K Pace — 18:00 of work | 2 × 10:00 at Tempo Pace — 20:00 of work | 25 min, 30 min |
| 6 | 8.5 mi | 24:00 tempo | Hill workout — 10 × 0:45 uphill | 25 min, 35 min |
| 7 | 10 mi | 4 × 5:00 at 5K Pace — 20:00 of work | 2 × 10:00 at Tempo Pace — 20:00 of work | 30 min, 35 min |
| 8 | 6.5 mi (cutback) | 20:00 fartlek — 1:00 hard, 1:00 easy | none: easy run | 25 min, 30 min, 25 min |
| 9 | 11 mi | 30:00 tempo | Hill workout — 10 × 0:45 uphill | 30 min, 35 min |
| 10 | 12 mi | 2 × 20:00 at Half Marathon Pace — 40:00 of work | 5 × 3:00 at 5K Pace — 15:00 of work | 30 min, 35 min |
| 11 | 13 mi (peak) | 5 × 4:00 at 10K Pace — 20:00 of work | none: easy run | 30 min, 35 min, 25 min |
| 12 | 9 mi (cutback, rehearsal), last 3 at half pace | 5 × 2:00 at 10K Pace — 10:00 of work | none: easy run | 25 min, 30 min, 25 min |
| 13 | 6.5 mi (taper) | 3 × 6:00 at Half Marathon Pace — 18:00 of work | none: easy run | 25 min, 30 min, 25 min |
| 14 | **13.1 mi, the race** | 3 × 4:00 at Half Marathon Pace — 12:00 of work | none: easy run | 25 min, 20 min, 2 Mile |

#### A1, Marathon (18 weeks)

| Wk | Long run | The speed day | Second speed day (advanced) | Easy runs |
|---|---|---|---|---|
| 1 | 6 mi | 3 × 6:00 at Tempo Pace — 18:00 of work |  | 20 min, 25 min, 20 min |
| 2 | 7 mi | 5 × 3:00 at 5K Pace — 15:00 of work |  | 25 min, 30 min, 25 min |
| 3 | 8 mi | 18:00 tempo |  | 25 min, 30 min, 25 min |
| 4 | 5.5 mi (cutback) | Hill workout — 8 × 0:45 uphill |  | 20 min, 25 min, 20 min |
| 5 | 9 mi | 6 × 3:00 at 5K Pace — 18:00 of work |  | 30 min, 35 min, 30 min |
| 6 | 10 mi | 24:00 tempo |  | 30 min, 35 min, 30 min |
| 7 | 11 mi | 4 × 6:00 at 10K Pace — 24:00 of work |  | 30 min, 40 min, 30 min |
| 8 | 7.5 mi (cutback) | 20:00 fartlek — 1:00 hard, 1:00 easy |  | 25 min, 30 min, 25 min |
| 9 | 12 mi | 30:00 tempo |  | 35 min, 40 min, 35 min |
| 10 | 13 mi | 2 × 20:00 at Tempo Pace — 40:00 of work |  | 35 min, 45 min, 35 min |
| 11 | 15 mi | 4 × 5:00 at 10K Pace — 20:00 of work |  | 35 min, 45 min, 35 min |
| 12 | 10 mi (cutback) | Hill workout — 10 × 0:45 uphill |  | 30 min, 35 min, 30 min |
| 13 | 16 mi, last 4 at marathon pace | 5 × 3:00 at 5K Pace — 15:00 of work |  | 45 min, 30 min, 30 min |
| 14 | 18 mi | 2 × 12:00 at Tempo Pace — 24:00 of work |  | 45 min, 30 min, 30 min |
| 15 | 20 mi (peak) | 3 × 6:00 at Tempo Pace — 18:00 of work |  | 45 min, 30 min, 30 min |
| 16 | 14 mi (taper), last 4 at marathon pace | 5 × 2:00 at 10K Pace — 10:00 of work |  | 35 min, 40 min, 30 min |
| 17 | 10 mi (taper) | 3 × 8:00 at Marathon Pace — 24:00 of work |  | 30 min, 35 min, 30 min |
| 18 | **26.2 mi, the race** | 3 × 5:00 at Marathon Pace — 15:00 of work |  | 30 min, 3 Mile, 1 Mile |

### D357 A2: the half is NRC's plan with eleven fixes (CONCURRED by Mario, 2026-12-24; not built)

- **Who:** Mario reviewed the half week by week. Coach ruled three times as his notes became rules; the third ruling is this one, and he said "I concur".
- **Mario's rules, for every race plan from here on.**
  1. **Good training decides.** "The absolute prerogative should be good training not making it ours." Being ours only breaks a tie. This replaces
     D357's second goal, and A1's reason for rejecting a plan built on NRC's own table.
  2. **The race leads and lifting plays second fiddle.** The two deloads are not married: lifting keeps its own clock (weeks 4, 8, 12, as the app
     does today) and easy running weeks are placed for running alone. This replaces D357's call 6, cutbacks on lifting deloads.
  3. **Stay near the doctrine and safe science.** For a race goal the doctrine is NRC's plan. Any change from it carries a training reason.
- **The eleven differences from NRC, one speed day.**
  1. The long run starts at 6K and climbs in smaller steps: week 6 rises 15%, not 29%.
  2. Week 9 is 11 miles, not a second 10, so the peak rises 9%, not 25%.
  3. The peak is 12 miles, not 12.5, inside the 10% line of Frandsen 2025.
  4. Easy runs are 20 to 35 minutes, not 15 and up to 60.
  5. Every speed day has 10:00 easy before and 5:00 after.
  6. Week 2 is 3 × 6:00 at Tempo Pace: it leads into week 4's 25:00 tempo and keeps mile pace out of the second week.
  7. Week 3 is 5 × 3:00 at 5K Pace, not 3 × 7:00: 21 minutes is most of a 5K race for this athlete.
  8. Week 9 is a 30:00 tempo, not 8K, about 47 minutes: 25 to 30 is a step.
  9. Week 12's speed day is 14 hard minutes, not 42: it follows the longest run, two weeks out.
  10. Week 12's long run is 8 miles with the last 2 at half pace, then 6 in week 13, not 60 minutes then 7 miles.
  11. Week 13 is 3 × 6:00 at Half Marathon Pace. Half pace on speed days and the long run goes from 13 minutes to 50.
- **Easy running weeks are NRC's 10 and 12, with its repeat in week 5.** Coach calls nine weeks to the first easy one safe for an intermediate who lifts,
  because running is under four hours a week. That is judgement: no trial found compares easy week schedules in runners.
- **Week 6** prints NRC's hills, not its 20 × 0:30, so D252 (the longer session wins) does not pick it. D357's call 2, the row names its main session, stands.
- **No hill in week 6:** the athlete runs NRC's other session that week, 20 × 0:30 at Mile Pace. The main session's call, put to Mario with the grid; coach has not checked it.
- **On the card:** a tempo title prints its pace ("25:00 tempo at 9:25 a mile") and the speed day prints its whole length, warm up and cool down included.
  Mario asked what pace "tempo" meant and whether the minutes held the warm up. Exact words at the build, under the copy rule.

| One speed day, before race week, 8:00 mile, 4 runs | Today | A1 | A2 |
|---|---|---|---|
| Time on feet (minutes) | 2183 | 2317 | 2269 |
| Biggest week (minutes) | 229 | 250 | 239 |
| Hard minutes on speed days | 294 | 247 | 246 |
| Longest run (miles) | 12.5 | 13 | 12 |
| Biggest long run jump over the longest of the last four weeks | 29% | 25% | 22% |
| Hard minutes in the week 12 speed day | 42 | 10 | 14 |

#### A2, Half marathon (14 weeks)

| Wk | Long run | The speed day | Second speed day (advanced) | Easy runs | Week, minutes (today) |
|---|---|---|---|---|---|
| 1 | 6K | 21:00 fartlek — 1:00 hard, 2:00 easy | 8 × 1:00 at 5K Pace — 8:00 of work | 20 min, 25 min | 120 (98) |
| 2 | 4.5 mi | 3 × 6:00 at Tempo Pace — 18:00 of work | Mixed-pace ladder — 9:00 of work, 5 efforts | 20 min, 30 min | 133 (119) |
| 3 | 5.5 mi | 5 × 3:00 at 5K Pace — 15:00 of work | Hill workout — 5 rounds of 10K effort into Best effort | 25 min, 30 min | 149 (128) |
| 4 | 6.5 mi | 25:00 tempo | Descending ladder of Mile and 5K reps — 18:00 of work, 12 efforts | 25 min, 30 min | 163 (152) |
| 5 | 6.5 mi (repeat) | 23:00 progression tempo — Marathon Pace to 10K Pace | 3 rounds of a 5K rep and three Mile-pace bursts — 11:15 of work | 25 min, 30 min | 161 (138) |
| 6 | 7.5 mi | Hill workout — 3 rounds of 10K, 5K and Mile efforts | 20 × 0:30 at Mile Pace — 10:00 of work | 30 min, 35 min | 178 (178) |
| 7 | 9 mi | Power pyramid — 22:00 of work, Mile to 10K and back | 2 × 10:00 at Tempo Pace — 20:00 of work | 25 min, 35 min | 200 (181) |
| 8 | 10 mi | 10 × 2:00 at 5K Pace — 20:00 of work | 15:00 fartlek — 1:00 hard, 1:00 easy | 30 min, 35 min | 216 (191) |
| 9 | 11 mi | 30:00 tempo | Pyramid from 10K to Best and back — 18:00 of work, 8 efforts | 30 min, 35 min | 226 (228) |
| 10 | 8 mi (cutback) | 5K reps around a 10:00 tempo — 22:00 of work | none: easy run | 20 min, 30 min, 20 min | 178 (180) |
| 11 | 12 mi (peak) | 5 × 5:00 at 10K Pace — 25:00 of work | 21:00 fartlek — 2:00 hard, 1:00 easy | 30 min, 35 min | 239 (229) |
| 12 | 8 mi (cutback, rehearsal), last 2 at half pace | 2 rounds of 10K → 5K → Mile — 14:00 of work | none: easy run | 20 min, 25 min, 20 min | 162 (201) |
| 13 | 6 mi (taper) | 3 × 6:00 at Half Marathon Pace — 18:00 of work | none: easy run | 20 min, 25 min, 20 min | 144 (158) |
| 14 | **13.1 mi, the race** | Race-week sharpener — 11:00 of work around 5:00 at race pace | none: easy run | 20 min, 25 min, 2 Mile | race week |

- **Coach:** "You were right about the easy weeks. Lifting can rest on its own clock. This is Nike's half with the rough spots fixed: smaller jumps
  in the long run, a lighter week after your longest run, and real practice at race pace. Your fartlek, progression, pyramid and sharpener are all
  back the way you liked them."
- **How sure:** close to even with a rebuilt plan on training alone; rule 3 breaks the tie. Doses, session order and the week 12 size are judgement.
- **Checked on an engine copy** (`tests/measure/race-plans_fixed-tables.mjs`): all 14 weeks print as above for an intermediate and an advanced athlete resting
  Wednesday and Sunday; the lifting deloads stay on 4, 8 and 12; the slowest chart row keeps its two step progression in week 5.
- **Not measured yet:** the digest, the blast radius, the entry gate and other rest patterns on this table. They are printed before the build.
- **Rejected or folded.** *Easy weeks on 4, 8 and 12:* no safety reason for them once the lifting deload is not one. *Pairing the deloads:* Mario raised it, then
  ruled them apart. *Our own pyramid, progression and sharpener, and the 1:00 on, 1:00 off fartlek:* no training reason to replace NRC's. *8 × 0:45 hills in week 4:* back to
  NRC's 25:00 tempo there. *A 12.5 mile peak and a second 10 in week 9:* bigger jumps for the same training.
- **Strongest counter:** weeks 6 to 9 rise four weeks running, where the usual habit is about three up and one down.
- **The other three plans:** A1's tables stand as proposals only, and are reviewed under these three rules next. Their week 4 cutbacks came from the lifting deload rule or from
  copying it, so each needs a running reason or goes.
- **Released:** v1.8.0 (as built, A5).

### D357 A3: the marathon, 10K and 5K are NRC's plans with fixes too (good as they stand, Mario, 2026-12-24; he reviews all four again before the App Store; not built)

- **Who:** Mario said "Redraw them first". Coach redrew the three from NRC's tables under the three rules in A2. The main session checked every number,
  sent back two faults (marathon weeks 15 and 16, the 5K's first two weeks) and coach fixed both. These grids replace A1's for the marathon, 10K and 5K.
- **In all three:** every speed day has 10:00 easy before and 5:00 after, as the half. Only two sessions are not NRC's, 3 × 6:00 at Tempo Pace and
  2 rounds of 10K → 5K → Mile, and both are already in the half. Race week is NRC's.
- **Easy running weeks.** Marathon: NRC's 4, 7 and 13, week 7 deeper (22% down, not 6%) and week 13 much lighter (33% down, not 11%) because it sits between
  the 16 and the 18. 10K: none, seven weeks at two to a little over three hours. 5K: none, but week 4 repeats 3 miles. Lifting deloads stay on 4, 8, 12 and 16
  for the marathon and none on the 8 week plans, as today.
- **The marathon, nine differences from NRC beside the frame.**
  1. Weeks 1 to 3 step up: the gentle fartlek, 8 × 1:00, then 3 × 6:00 at Tempo Pace. NRC goes from 10 hard minutes at most to 22 with no tempo first.
  2. The long run goes 8, 15K, 7, 11, 20K, not 8, 10, 15K, 20K, 13.1: two 25% jumps become 17 and 18%. Frandsen 2025: a run over 10% past the longest of
     the last 30 days carried about 1.6 times the injury rate. Observational.
  3. Weeks 7 and 13 are truly easy. Week 13's speed day is 14 hard minutes, not 42.
  4. The power pyramid is in week 8, a build week, and not in week 15, the week after the longest run. It takes 3 × 7:00 at 5K Pace's place.
  5. Week 11 is NRC's progression run, not "Out strong, back fast": the same 23 minutes, with 8:00 of it at marathon pace.
  6. Week 15's long run ends with 2 miles at marathon pace, beside a light speed day. NRC has no marathon pace; this plan has 27.5 minutes.
  7. Week 16 is a 20:00 tempo, not 8K (47 minutes) two weeks out.
  8. Easy runs are 20 to 45 minutes, not 7 to 80. With some rest days the first one is the morning after the long run.
  9. The long run stops at 3:30 at the athlete's easy pace, never under 16 miles, rounded down to the half mile. An engine rule. It touches week 14 alone: 18 miles to
     a 9:00 mile, 17 at 9:30, 16 from 10:00. At a 12:00 mile that is 232 minutes, not 261. Judgement: no study read tests a time limit.
- **The marathon's peak stays 18,** the low end of NRC's 18 to 22. Twenty would be a 25% jump in week 14, and nothing read shows it beats 18.
- **The 10K, six differences beside the frame.** The long run climbs 5K, 6K, 4.5, 5.5, 10K, 7, so the biggest jump is 22%, not 29%. Week 2 is 3 × 6:00 at Tempo Pace, a step to week 4's
  25:00 tempo. NRC's 10 × 2:00 moves from week 2 to 5. Week 6 is 5 × 5:00 at 10K Pace, NRC's from the half, and its hills become the second session: 10K pace before race
  week goes from 11 minutes to 40. Week 7 is NRC's bookends, not 3 × 7:00 at 5K Pace, and has no second speed day. Easy runs are 20 to 40 minutes, not 15 to 50.
- **The 5K, five differences beside the frame.** The long run starts at 2 miles, not 1, and grows half a mile at a time: NRC's first speed day is already longer than its first
  long run, and its week 3 jumps 67%. Easy runs start at 15 minutes, not 5. The sessions climb in order, from the gentle fartlek to 25:00 of tempo, where NRC goes from 10.5 hard minutes to 23 in a
  week. The hills leave the taper for week 5's second day, where an advanced athlete had 43 hard minutes in a week. Week 7 has no second speed day.
- **No hill (all four plans).** Run the same session on the flat, or on a treadmill with an incline: same efforts at the matching pace, same rests. Coach's ruling. **It replaces A2's 20 × 0:30 at Mile Pace in the
  half's week 6, so it needs Mario's yes:** that session is 10 hard minutes at mile pace against the hills' 6:45, and an advanced athlete already runs it that week.

| One speed day, before race week, 8:00 mile, 4 runs (today in brackets) | Marathon | 10K | 5K |
|---|---|---|---|
| Time on feet (minutes) | 3664 (3884) | 1083 (1028) | 786 (647) |
| Biggest week (minutes) | 305 (320) | 197 (182) | 137 (135) |
| Hard minutes on speed days | 262 (322) | 127 (135) | 104 (100) |
| Hard minutes in the hardest week, race pace in the long run included | 27.5 (46.8) | 25 (25) | 25 (25) |
| Race pace (minutes) | 27.5 (0) | 40 (11) | 38 (13) |
| Longest run (miles) | 18 (18) | 7 (7) | 4 (4) |
| Biggest long run jump over the longest of the last four weeks | 24% (25%) | 22% (29%) | 25% (67%) |

#### A3, Marathon (18 weeks)

| Wk | Long run | The speed day | Easy runs | Week, minutes (today) |
|---|---|---|---|---|
| 1 | 5 mi | 21:00 fartlek — 1:00 hard, 2:00 easy | 20 min, 25 min, 20 min | 134 (104) |
| 2 | 10K | 8 × 1:00 at 5K Pace — 8:00 of work | 25 min, 25 min, 20 min | 145 (134) |
| 3 | 7 mi | 3 × 6:00 at Tempo Pace — 18:00 of work | 25 min, 30 min, 20 min | 165 (157) |
| 4 | 10K (cutback) | Hill workout — 5 rounds of 10K effort into Best effort | 25 min, 25 min, 20 min | 144 (149) |
| 5 | 8 mi | 5K reps around a 10:00 tempo — 22:00 of work | 30 min, 35 min, 25 min | 193 (205) |
| 6 | 15K | 3 rounds of a 5K rep and four Mile-pace bursts — 15:00 of work | 35 min, 35 min, 25 min | 215 (222) |
| 7 | 7 mi (cutback) | 20:00 tempo | 30 min, 30 min, 20 min | 169 (208) |
| 8 | 11 mi | Power pyramid — 22:00 of work, Mile to 10K and back | 40 min, 40 min, 30 min | 241 (257) |
| 9 | 20K | 25:00 tempo | 45 min, 40 min, 30 min | 256 (248) |
| 10 | 120 min | 5 × 5:00 at 10K Pace — 25:00 of work | 45 min, 45 min, 30 min | 258 (268) |
| 11 | 14 mi | 23:00 progression tempo — Marathon Pace to 10K Pace | 45 min, 40 min, 30 min | 270 (250) |
| 12 | 16 mi | Hill workout — 3 rounds of 10K, 5K and Mile efforts | 45 min, 35 min, 30 min | 282 (282) |
| 13 | 90 min (cutback) | 2 rounds of 10K → 5K → Mile — 14:00 of work | 30 min, 35 min, 25 min | 190 (252) |
| 14 | 18 mi (peak) | 21:00 fartlek — 2:00 hard, 1:00 easy | 45 min, 35 min, 30 min | 305 (320) |
| 15 | 15 mi (taper), last 2 at marathon pace | 8 × 1:00 at 5K Pace — 8:00 of work | 35 min, 35 min, 30 min | 256 (283) |
| 16 | 12 mi (taper) | 20:00 tempo | 40 min, 35 min, 25 min | 236 (309) |
| 17 | 10 mi (taper) | Mile to 10K, then 7:00 easy — 9:00 of work | 35 min, 30 min, 25 min | 206 (237) |
| 18 | **26.2 mi, the race** | 15:00 progression tempo — Recovery Pace down to Best | 5K, 25 min, 1 Mile | race week |

#### A3, 10K (8 weeks)

| Wk | Long run | The speed day | Second speed day (advanced) | Easy runs | Week, minutes (today) |
|---|---|---|---|---|---|
| 1 | 5K | 8 × 1:00 at 5K Pace — 8:00 of work | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 20 min, 25 min | 108 (103) |
| 2 | 6K | 3 × 6:00 at Tempo Pace — 18:00 of work | Mile to 10K, then 7:00 easy — 9:00 of work | 25 min, 25 min | 125 (109) |
| 3 | 4.5 mi | Descending ladder 10K → 5K → Mile → Best — 15:30 of work, 7 efforts | Fartlek, recovery equals the effort — 9:15 of work, 14 efforts | 30 min, 30 min | 147 (142) |
| 4 | 5.5 mi | 25:00 tempo | 5K reps around a 10:00 tempo — 22:00 of work | 30 min, 35 min | 163 (160) |
| 5 | 10K | 10 × 2:00 at 5K Pace — 20:00 of work | 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | 35 min, 35 min | 181 (163) |
| 6 | 7 mi (peak) | 5 × 5:00 at 10K Pace — 25:00 of work | Hill workout — 3 rounds of 10K, 5K and Mile efforts | 35 min, 40 min | 197 (182) |
| 7 | 10K (taper) | 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts | none: easy run | 30 min, 30 min, 20 min | 163 (171) |
| 8 | **6.2 mi, the race** | 15:00 progression tempo — Recovery Pace down to Best | none: easy run | 5K, 25 min, 1 Mile | race week |

#### A3, 5K (8 weeks)

| Wk | Long run | The speed day | Second speed day (advanced) | Easy runs | Week, minutes (today) |
|---|---|---|---|---|---|
| 1 | 2 mi | 21:00 fartlek — 1:00 hard, 2:00 easy | Mixed-pace ladder down to Best — 10:00 of work, 10 efforts | 15 min, 15 min | 87 (47) |
| 2 | 2.5 mi | 8 × 1:00 at 5K Pace — 8:00 of work | Mile bursts between 5K and 10K reps — 6:00 of work, 7 efforts | 15 min, 20 min | 91 (54) |
| 3 | 3 mi | 3 rounds of 5K, Mile and two Best bursts — 10:30 of work | Fartlek, recovery equals the effort — 9:15 of work, 14 efforts | 20 min, 20 min | 107 (86) |
| 4 | 3 mi (repeat) | 3 × 6:00 at Tempo Pace — 18:00 of work | 5K bursts around a 3:00 10K rep — 8:00 of work, 11 efforts | 20 min, 25 min | 113 (91) |
| 5 | 3.5 mi | 5 × 4:00 at 5K Pace — 20:00 of work | Hill workout — 5 rounds of 10K effort into Best effort | 25 min, 25 min | 131 (111) |
| 6 | 4 mi (peak) | 25:00 tempo | Mile reps growing 0:30 → 1:30, each chased by 0:15 at Best — 6:15 of work | 25 min, 30 min | 137 (135) |
| 7 | 5K (taper) | 10K bookends around 5K and Mile reps — 15:30 of work, 8 efforts | none: easy run | 25 min, 25 min, 20 min | 121 (124) |
| 8 | **3.1 mi, the race** | 15:00 progression tempo — Recovery Pace down to Best | none: easy run | 5K, 25 min, 1K | race week |

- **How sure:** the long run steps rest on one large observational study. The doses, the order of the sessions, the easy week sizes and the time limit are judgement.
- **Checked on an engine copy** (`tests/measure/race-plans_fixed-tables.mjs`): 168 programs, the four plans at seven rest patterns, three experience levels, an 8:00 and a 12:00 mile.
  Every week prints its long run, its speed session word for word and its easy runs. One thing to know, as today: with one speed day and five runs a week, a week that lists two easy runs
  prints the first one twice. Lifting deloads are unchanged.
- **Not measured yet:** the digests, the blast radius, the entry gate, the time limit inside the engine and six lifting days. They are printed before the build.
- **Rejected or folded.** *A1's three tables:* made partly to look different; its easy run cap and time limit are kept. *A 20 mile peak:* above. *102 minutes of marathon pace, or 4 miles of it in week 15:*
  61 hard minutes in the first taper week, against 25 in the build. *Marathon pace in the long runs of weeks 10 to 14:* it lands on a full speed day, the longest runs or the easy week. *Easy weeks on the 10K and 5K:* no running
  reason in seven weeks. *An 8 mile 10K peak:* more load for no clear gain. *The 5K opening on 8 × 1:00:* week 2 would then need mile pace or 18 minutes of tempo.
- **Strongest counters.** Marathon: 27.5 minutes of marathon pace is little for a marathon, and weeks 7 to 17 average about 38 km against 41 today, where Fokkema 2020 ties under 40 to slower finishes; a fifth run
  is the cure, no table is. 10K: hills leave the main speed day, where NRC used them to keep the longest week light. 5K: week 1 goes from 47 to 87 minutes, which a true beginner will feel.
- **Released:** v1.8.0 (as built, A5).

### D357 A4: Mario's six notes on the half, and four speed days of our own (the half CONCURRED by Mario, 2026-12-24; not built)

- **Who:** Mario went through the half a second time and sent six notes. Coach ruled on all six, then on week 7 again after the main session pushed back.
  Mario: "ok looks good", but week 1's first day was still NRC's word for word. Coach ranked five versions of it, added its own, and Mario picked that one, "The builder".
- **Changes A2:** the half's speed days in weeks 1, 7, 10 and 11, the no hill session in week 6, and two words. Long runs, easy runs, the other speed days, week totals and lifting stay as A2.
- **Why ours is allowed here:** the four new sessions keep NRC's minutes at every pace and its rest, so training is close to a tie and rule 1 lets being ours break it.

| Wk | NRC's, in A2 | Ours |
|---|---|---|
| 1 | 21:00 fartlek, 7 × 1:00 hard, 2:00 easy | **21:00 fartlek — 0:30 building to 1:30 hard, easy twice as long.** 2 × 0:30 (1:00), 3 × 1:00 (2:00), 2 × 1:30 (3:00), by feel: 7:00 hard, 14:00 easy. "Go by feel. Strong, never a sprint. Run the last surge as hard as the first." |
| 7 | Power pyramid: 1:00 mile, 5:00 5K, 10:00 10K, 5:00 5K, 1:00 mile | **10:00 at 10K Pace, 5K Pace either side — 22:00 of work.** 1:00 at 5K (0:30), 4:00 at 5K (2:00), 10:00 at 10K (3:00), 4:00 at 5K (2:00), 1:00 at 5K (0:30), 1:00 at mile (0:30), 1:00 at mile |
| 10 | 3 × 2:00 at 5K, 10:00 tempo, 3 × 2:00 at 5K | **10:00 tempo between 3:00 and 1:30 reps at 5K Pace — 22:00 of work.** 2 × 3:00 at 5K (1:30 after each), 10:00 at tempo (2:00), 4 × 1:30 at 5K (0:45 after each) |
| 11 | 5 × 5:00 at 10K | **Countdown from 7:00 to 3:00 at 10K Pace — 25:00 of work.** 7:00, 6:00, 5:00, 4:00, 3:00 at 10K, 2:00 between |

- **Week 1, 85% sure it trains as well as NRC's:** the short surges teach the effort and the 1:30s lean toward week 2's 6:00 tempo reps. Its counter: seven equal minutes are easier to follow, and short first surges tempt people to sprint.
- **Week 7, about 70% sure it is a tie.** The unbroken 10:00 stays, with 5:00 of 5K work on each side, as NRC has it. Mile pace goes last, so nobody opens fast off an easy warm up. The longest 5K rep is 4:00, not 5:00.
- **Week 10:** the long reps come while the legs are fresh and the short ones on tired legs, which suits an easy week. **Week 11:** the reps get shorter as the athlete tires, which helps the pace hold.
- **No long hill (both hill sessions, all four plans).** It replaces A2's 20 × 0:30 and A3's one line. Same efforts, same rests, the athlete picks one:
  1. *Treadmill:* 5% incline (4 to 6 is fine), the belt slowed until the effort matches. The 0:15 rep runs at Mile Effort, counted from when the belt is up to speed.
  2. *Short hill:* run up it, then keep going on the flat at the top until the time is up. No flat at the top: start on the flat and finish on the hill. On a bridge, ease off before the downhill.
  3. *Flat ground:* the same times at the matching pace. No extra work: Ferley 2013 (32 trained runners) had level intervals improve time to exhaustion more than uphill ones. Read as an abstract, not the paper.
- **Words, all four plans.** 10K, 5K and mile pace, tempo and fartlek are ordinary running words and stay. "Power pyramid" is NRC's title and goes. "Best" becomes **Fast**: "0:30 at Fast Pace, just quicker than Mile Pace", "0:15 uphill at Fast Effort, strong but not a sprint",
  said once a session. Race week changes in this word alone.
- **Week 12 stays 8 miles, last 2 at half pace.** The long run is longer than NRC's hour (about 5.7 miles) but the week is 162 minutes against 201, with 14 hard minutes on the speed day against 42. The weeks fall 239, 162, 144. Coach would run 7 if the athlete ends week 11 sore, and calls 7 fair at a 12:00 mile.
- **The other three plans (still proposed, not reviewed).** *Take ours:* marathon weeks 1, 8 and 10, 10K week 4's second session. *Keep NRC's:* marathon week 5, where only 1:00 reps at 5K pace come before it, and 10K week 6, where the longest 10K rep before it, with one speed day, is 3:30. *Its own:* 5K week 1 is 4 × 0:30 and 5 × 1:00, easy twice as long, the same 7:00 and 14:00, because week 2 there is 8 × 1:00.
- **For the build.** The engine's "Best Pace is your call" line (`nrc-race-bike-swim.ts:335`) looks for the word Best, so it goes with the rename, on purpose: the card now says it. An alternate's line never starts "M:SS uphill at", because the engine counts hill minutes from that text.
- **Checked on an engine copy** (`tests/measure/race-plans_fixed-tables.mjs`): minutes at each pace equal NRC's in all of them; the totals of all four plans are A2's and A3's; the same 168 programs as A3 print their long runs and speed days word for word and lifting deloads do not move.
- **Not measured yet:** A2's and A3's lists stand. The hill choices are not in the engine copy, and nobody has run these sessions.
- **Rejected or folded.** *Week 1 as 0:30, 1:00, 1:30, 1:00, 1:30, 1:00, 0:30, or as 1:00, 1:30, 2:00, 1:30, 1:00:* sound, offered to Mario, not picked. *14 × 0:30:* invites sprinting. *Surges to a landmark:* no fixed dose. *Easy with strides:* too light before week 2. *A week 7 of 1, 2, 3, 5, 5, 3, 2, 1:* it breaks the 10:00 in two. *Opening week 7 on the 10:00 and stepping down (coach's first ruling):* the 10:00 comes on fresh legs, and it is no pyramid. *1, 2, 3, 10, 3, 2, 1 (the main session's):* its 5K reps stop at 3:00. *4, 5, 7, 5, 4 in week 11:* near a tie,
  but it repeats week 7's shape. *6 × 4:00:* a minute less and shorter reps. *More short hill reps:* 13 or so of them copies the advanced athlete's other session in week 6. *Sprint or All Out for Best:* unsafe for a beginner. *7 miles or an easy hour in week 12:* above.
- **Strongest counter:** NRC's pyramid holds 5K pace for five minutes twice and ours stops at four. If that is what the session is for, NRC's is slightly better, and rule 1 would keep it.
- **Released:** v1.8.0 (as built, A5).
- **Owed before the App Store: Mario's second review of all four plans** (2026-12-24: "im good on these runs just make a note that i will review them again later before we drop in the app store"). He read the half run by run. For the other three he
  has seen the summary, the counts below and the compare page, and sent no notes. Speed days of our own for those three were offered and he said "lets hold off on that".
- **What that review starts from,** one speed day, 8:00 mile. Whole weeks equal to NRC's, longer warm up and cool down aside: 3 of 48, the race weeks of the marathon, 10K and 5K. Main speed days that are NRC's workouts, in its week or moved: half 5 of 14, marathon 13 of 18, 10K 7 of 8, 5K 6 of 8,
  so 31 of 48. Miles before race week at four runs a week, estimated: half 213 to 220 (up 3%), marathon 375 to 353 (down 6%), 10K 100 to 105 (up 5%), 5K 63 to 77 (up 21%, week 1 from 4.6 to 8.4).

### D357 A5: as built, and what a hill day is on a watch (2026-12-24)

- **Who:** Mario: "the plans we just made lets push those out", and MINOR, 1.8.0. Siting and form are the main session's; no table of A2 to A4 changes.
- **Built:** the four tables; the week's main session is the row's first (D251's and D252's picks retire); race pace over the last 2 miles of half week 12 and marathon week 15; the 3:30 limit; the hill choices; Fast; a plain tempo's pace in its title ("25:00 tempo at 9:25/mi"); each speed day's whole length on its last line ("Whole run about 40:00").
- **Settled at the build:**
  1. *The race pace run and the recorder.* A long run is judged on its average, so the dose's target and limit are the whole run's averages: the easy miles at their limit, the last 2 at race pace. With the easy limit alone, an athlete who ran the card exactly was told "Hold back next time" on 28 of 37 chart rows (half) and 37 of 37 (marathon); now 0 and 0. This takes the place of A1's extra field on the dose.
  2. *The first week back from an injury* cut a fartlek's headline ("21:00") and not its lines. The builder is a set of reps, so that week it prints whole, with the note to do about half, as the other rep sessions do.
  3. *The card is shorter than A4.* It leaves out "4 to 6 percent is fine", what to do with no flat at the top, and the bridge.
- **Easy weeks and lifting deloads are not tied (Mario asked again, 2026-12-24).** Running eases in half weeks 10 and 12 and marathon weeks 4, 7 and 13; the 10K and 5K have none. Lifting eases every fourth week of the half and marathon. Half week 12 and marathon week 4 fall together by chance.
- **Lifting does follow the length of the long run, as before (D18, D273).** Over 336 programs (four plans, seven rest patterns, three levels, two miles, two lifting goals) 528 of 21,564 lifting days move, each on a long run day or a leg day ahead of one. No deload week and no day role moves.
- **HALF_MANNY** `e8275e5b7d7804f4` to `fa7963b859ae2954`: every week's runs. Its lifting moves on three days: week 1 Saturday loses its swings (a 49 minute long run, 41 before), week 12 Thursday its hip thrust and week 12 Saturday its two lifts (a 104 minute rehearsal, 60 before).
- **On a watch (Mario: "how are them hills gonna show up on a watch? i dont think thatll be smooth").** The app sends no workout to a watch yet: it only reads finished runs. When Send to watch is ruled, a hill day follows these, checked against the format COROS's connector takes and not yet tried on a watch:
  1. *One workout, whichever way it is run.* The hill, the treadmill, the short hill and the flat have the same times and rests, so the athlete picks on the day and the watch needs no answer.
  2. *Timed steps in one repeat set:* 10:00 warm up, 5 × (0:45, 1:15, 0:15, 0:45) or 3 × (1:00, 2:00, 0:45, 1:30, 0:30, 1:00), 5:00 cool down. No set sits inside another, which COROS refuses.
  3. *No pace target on the efforts.* They go by effort, and a pace target would nag the whole way up. The rests carry none either.
  4. *A step holds a time and a target, no words,* so the watch cannot say "10K effort" on a step. The workout's description says it, first line first. Whether that reads well mid run is for the demo on Mario's wrist.
  5. *The race pace long run* is two steps, the easy miles and the last 2 with a pace band. A week that puts a set inside a round ("3 rounds of a 5K rep and four bursts") is written out in full.
- **Mid program:** an athlete already on a plan gets the new week at the next week they have not trained. Switching in weeks 2 to 4 of the half, 3 and 4 of the 10K, or 2 and 3 of the 5K can jump the long run by about 1 to 1.5 miles once; later, and anywhere in the marathon, the jump is no bigger than the old plan's own. The entry gate that would soften it (calls 8 and 9) is not in this release.
- **"Just building fitness" still ends on the longest run** (unchanged): 11 weeks for the half, 14 for the marathon, no taper and no race. The half's dress rehearsal moved from week 10 to week 12, so that athlete no longer meets it; with no race there is nothing to rehearse.
- **Not in this release:** the entry gate, P-EASYEFFORT, the pace chart, speed days of our own for the marathon, 10K and 5K beyond A4's, and the leg day on the eve of a long run.
- **Found, not ruled:** on that same first week back, an alternating fartlek ("21:00 fartlek — 2:00 hard, 1:00 easy") is cut in its headline and keeps its old minutes in the line below. It did so before this release.
- **Held by** `tests/integration/race-plans.test.ts`.
- **Released:** v1.8.0.

### D357 A6: the entry gate (CONCURRED by Mario, 2026-12-26; replaces calls 8 and 9; built, v1.14.0)

- **Who:** the main session, measuring, then in the coach hat. Measured on 1.13.0 (`tests/measure/race-plans_entry-gate.md`, `race-plans_entry-week.md`, `race-plans_entry-marathon.md`, `race-plans_levels.md`).
  Mario, the same day: ask "whats the longest they have ran in the past month" (ruled, call 5), and measure whether speed work should scale back too, "open to push back" (calls 3 and 8), then "anyway to make it better for the marathon?" (the marathon's step in call 1, and call 9), then "what do our edge cases look like? do all the plans work for those?" (the mile in call 1, the lines in call 9, and the edges below).
- **The finding.**
  1. *The app asks and does not listen.* A race goal asks "How far can you currently run? (optional)" and stores the answer. No race plan reads it: with the answer blank, 1, 5 or 12 miles, all four
     plans print the same weeks. The source plans let a runner join late only if they "can comfortably run and complete the programmed workouts". The app never checks.
  2. *Late or light starts, on openings the app takes with no warning:* the first long run is more than double the longest recent run in 13 of 80, and over 30% past it in 38 of 80.
     A 5 mile athlete who opens the half in week 8 starts on 10 miles. Under the floor, where the app warns and builds the plan anyway, it is more than double in 33 of 82.
  3. *Moving the race date forward does the same thing,* which calls 8 and 9 never covered: the next long run is over 30% past the longest so far in 129 of 216 cases, and more than double in 32.
  4. *Mid program:* the switch to the new tables jumps more than staying did, and over 10%, in 5K weeks 2 to 5, 10K weeks 2 to 4 and half weeks 2 to 4 (4 of 6, 3 of 6, 3 of 12), and never on the marathon (0 of 16). The most is 45% on the half and 10K, and 150% on the 5K, from 1 mile to 2.5.
- **The injury study, read again** (Frandsen 2025, PMC12421110, 5,205 runners; its page read through a summary): against runs up to 10% past the longest of 30 days, the rate was 1.64 times at 10 to 30%, 1.52 at 30 to 100% and 2.28 past double.
  So 40% is not shown to be worse than 20%. **What it backs is stopping the doubles.** No table keeps a 10% line either: 4 of 7 weeks break it on the 5K, 5 of 7 on the 10K, 6 of 13 on the half and 9 of 17 on the marathon.
- **Call 8 no longer fits.** It was tried on tables that never shipped. On the shipped ones it moves 89 of 352 athletes who are exactly on schedule, and it makes a late starter's easy week a 2.5 mile run.
- **The ruling.**
  1. **A long run is never more than one step past the longest so far, or the share the plan itself rises that week when that is more.** A step is half a mile on the 5K, a mile on the 10K and half, a mile and a half on the marathon.
     It is never longer than the plan's own, never more than double, and never under a mile: without that last part an answer of 0 made every long run 0 miles.
     Rounded down to the half mile. The longest so far starts at the athlete's answer. The step is each plan's own middle rise: 0.5 on the 5K, 0.8 on the 10K, 1 on the half, 1.5 on the marathon.
  2. **On schedule, nothing moves:** 0 of 352. No long run is more than double, at any opening, any answer from 1 to 20 miles and any chart row (93,600 long runs).
  3. **Speed work is eased in at the start, not shrunk all the way through.** While the long run is held, a start's first two speed days are the plan's own week 1 and week 2 sessions, when those hold less hard work. Never in the taper.
     From the third week the speed day is the calendar's, in full. The race pace miles of half week 12 and marathon week 15 stay, inside the shorter run.
  4. **The card tells the truth.** A held run prints its own miles. "Cutback", "Hold" and "Peak" print only when they are true of the held runs. A run given in minutes prints miles when it is held.
  5. **The question, on race goals only (Mario's):** "Longest run in the past month (optional)". Same field, same length. It is what the study measured, and someone who ran 10 miles last year should not type 10. No answer, no gate.
  6. **Stored once,** `cfg._runOpen = {week, mi}`, optional, when the program is made: the first week whose long run is still ahead, and the answer. It is written again when the race date moves, with the longest long run done when that is more. The engine reads nothing from today.
  7. **A program underway keeps its plan** (replaces call 9). A program made before this release with no day trained yet is stamped as if new. One with a trained day is left alone.
     The switch jump passes in the first week trained after opening 1.8.0 or later. Only someone who skipped every release from 1.8.0 on could still meet it.
  8. **An advanced athlete runs one speed day while the long run is held,** and an easy run in the second one's place. The second comes back the week the long run meets the plan. **Easy runs do not change.**
  9. **On the marathon and the half, the app says how far the long run gets, and when a shorter race is the better one.** When the held plan stops short of its own longest run, the card under the race date adds "Your longest run will reach 15.5 miles before race day."
     Under 15 miles on the marathon, or 8 on the half, it also adds the line and link it already has: "The half marathon plan fits this window better." It never blocks. With no floor warning that is 3 of 72 marathon starts (a mile or less opening in week 6) and 9 of 96 half
     starts (2.5 miles or less in week 8, 1.5 in week 7, 0.5 in week 6). The first draft's line was 16 miles and spoke to 36 of 72, a 6 mile runner twelve weeks out among them, who reaches 15.5: too strict. Fifteen and eight are judgement.
- **Why the marathon steps further.** The first draft gave it the half's mile. Its own table rises 1.5 at the middle, and up to 2. With a mile, a 4 mile runner twelve weeks out reached 13 miles; with a mile and a half, 15.5. Starts with no warning that never see 16 miles go from 18 to 8 of 36.
  A runner at 3 miles in week 1 runs the whole plan to 18, not 15. The price: rises over 30% go from 6 to 17 of 522 long runs, all while the long run is short (4 to 5.5 miles is 38%), and the study's middle band says that is no worse than 20%.
- **Why speed is eased and not shrunk (Mario's question).**
  1. *The plans build speed in their first weeks and then hold it.* Hard minutes on the half: 7, 18, 15, 25, then mostly 20 to 30 until the taper. A late starter skips that build: the first speed day of a held start has 20 hard minutes in the middle case on the
     10K, 22 on the half and 18 on the 5K and marathon, against 7 or 8 in week 1. That is the fault, and two weeks mend it.
  2. *After that the speed day is in proportion.* Hard work is over the plan's own highest share of a week in 52 of 628 weeks as the calendar has it, and in 12 with the two eased weeks. The worst is 21% of a week, on the 5K, where the plan's own is 18%.
  3. *Fewer reps all the way through* reaches 0 of 628, but drops 14 to 21% of the hard work in every plan, nearly all of it in weeks that were never out of proportion. Easing in keeps 86 to 95% of it on openings with no warning.
  4. *The studies.* Run Clever, a trial of 447 recreational runners: building hard running or building distance ended in about as many injuries, 36 and 44. They had eight weeks of easing in first, which is the point of call 3. The 10-20-30 trials (abstracts): a 5K got faster on
     about half the distance once hard running came in. So speed is the best use of a late starter's few weeks. No study tests this exact rule: two weeks is judgement.
  5. *Easy runs cut by the same share* makes the opening week lighter and the later ones jump: weeks that rise over 20% go from 13 to 50 of 517. Damsted 2019 (abstract, 261 runners, half plans): a 20 to 60% rise in weekly distance went with more injuries at three weeks, not at eight.
  6. *The second speed day:* one speed day takes a held week on the half from 29 hard minutes to 17 on average, and none of 203 held weeks on the three plans is then over an advanced athlete's own highest share. "Advanced" is described by lifting, so it says little about a runner whose long run is short of the plan.
- **A fresh install:** types 5, opens the half in week 8, gets 6, 7, 8, 9, 8, 6 and the race, not 10, 11, 8, 12, 8, 6. **An athlete updating mid plan:** nothing changes, and nothing is asked.

| Starts | Long runs today | With the gate |
|---|---|---|
| 5K, opens week 4, longest 1 mi | 3, 3.5, 4, 5K | **1.5, 2, 2.5, 3** |
| 10K, opens week 4, longest 3 mi | 5.5, 10K, 7, 10K | **4, 5, 6**, 10K |
| Half, opens week 1, longest 3 to 6 mi | 6K, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | the same |
| Half, opens week 5, longest 4 mi | 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | **5, 6, 7, 8, 9**, 8, **10**, 8, 6 |
| Half, opens week 8, longest 5 mi | 10, 11, 8, 12, 8, 6 | **6, 7**, 8, **9**, 8, 6 |
| Marathon, opens week 6, longest 6 mi | 15K, 7, 11, 20K, 120 min, 14, 16, 90 min, 18, 15, 12, 10 | **7.5**, 7, **9, 10.5**, 120 min, **12.5, 14**, 90 min, **15.5**, 15, 12, 10 |
| Marathon, opens week 6, longest 10 mi | 15K, 7, 11, 20K, 120 min, 14, 16, 90 min, 18, 15, 12, 10 | the same |

| Starts | The first two speed days today | With the gate |
|---|---|---|
| Half, opens week 4, longest 3 mi | 25:00 tempo; 23:00 progression tempo | **21:00 fartlek, 7 hard minutes; 3 × 6:00 at Tempo Pace** |
| Half, opens week 4, longest 5 mi | 25:00 tempo; 23:00 progression tempo | **21:00 fartlek**; the same, the long run has met the plan |
| Half, opens week 8, longest 5 mi | 10 × 2:00 at 5K Pace; 30:00 tempo | **21:00 fartlek; 3 × 6:00 at Tempo Pace** |
| 10K, opens week 4, longest 3 mi | 25:00 tempo; 10 × 2:00 at 5K Pace | **8 × 1:00 at 5K Pace; 3 × 6:00 at Tempo Pace** |
| 5K, opens week 4, longest 1 mi | 3 × 6:00 at Tempo Pace; 5 × 4:00 at 5K Pace | **21:00 fartlek; 8 × 1:00 at 5K Pace** |
| Marathon, opens week 6, longest 6 mi | 3 rounds of a 5K rep and four bursts; 20:00 tempo | **21:00 fartlek**; the same, an easy week |

| First long run, openings with no warning today | Starts | Over 30% past, today | with the gate | More than double, today | with the gate | Shortest peak with the gate |
|---|---|---|---|---|---|---|
| 5K | 12 | 6 | 4 | 3 | 0 | 3 of 4 mi |
| 10K | 12 | 7 | 6 | 2 | 0 | 6 of 7 mi |
| Half | 32 | 18 | 7 | 7 | 0 | 8 of 12 mi |
| Marathon | 24 | 7 | 5 | 1 | 0 | 15.5 of 18 mi |

- **Coach:** "Start from what you have run, not from what week it is. Add a mile a week, a little more for a marathon. Ease into the speed for two weeks, then do all of it: it is the best work you have time for. Get to the line healthy. You will be less ready than someone who had fourteen weeks. That is the late start, not the plan."
- **What it costs.** A late starter reaches the race with a shorter longest run: 9 miles, not 12, in the half case above. A mile on 2 or 3 miles is still 33 to 50%, which is why the over 30% column is not zero.
- **Does not change:** the four tables; plan lengths and floors, `raceAlignment` and its warning; NSW goals; any program with no answer. HALF_MANNY holds: it opens in week 1 with an answer of 5 miles, past the table's first run.
- **Lifting follows by itself.** It reads the long run's length (D18, D273, D361 to D363), so a shorter run leaves it a little more room that week. The rules do not move; the days that do are counted at the build.
- **Tests to hold:** the rows of both start tables typed by hand; no eased speed day in the taper; one speed day for an advanced athlete until the long run meets the plan, two after; easy runs unmoved; blank answer, today's weeks; on schedule, no move; a 4 mile runner opening the marathon in week 6 reads 5.5, 7, 8.5, 10, 120 min, 12.5, 14, 90 min, 15.5, 15, 12, 10 and the 15.5 mile line with no link, a 1 mile one reads the link too; an answer of 0 opens on 1 mile; an 8 mile one reads the plan and no line; the half opened in week 8 with 5 miles, week 10 reads 8 miles and not "Cutback"; opened on a day after that week's long run,
  the first step is the next one; a race date moved forward is held and one moved back is not; a stored program from 1.13.0 with a trained day is the same to the byte and gets no stamp; one with none gets one stamp, once; a backup without the stamp restores; built on two different days, the same program.
- **The edges, every plan at every level** (`race-plans_levels.md`, read off built programs).
  - *New runners, starting in week 1:* sound. From one mile the gate reaches the 5K's and 10K's whole long run, 11 of 12 on the half and 16.5 of 18 on the marathon. From two miles, all of it on all four.
  - *Slow runners:* sound to a 12:00 mile, at a cost. The longest run there is 2:54 on the half and 3:52 on the marathon, where A3's 16 miles outranks its 3:30.
  - *Past a 12:00 mile the pace chart ends,* and everyone gets the 12:00 row. Easy pace stays 14:30, so a 15:00 miler is told to run easy faster than their best mile. The wizard takes a mile up to 20 minutes. Older than this ruling, on every run goal that reads the chart; not ruled here.
  - *Fit runners: the plans hold them back.* Miles do not follow fitness. An 8:00 miler's biggest week is 15 miles on the 5K, 22 on the 10K, 26 on the half and 32 on the marathon, with five runs, whatever they ran before, and "advanced" moves it by a mile at most.
    Someone whose longest run is 10 miles waits until week 8 of the marathon to see 10 again. Someone at 13 miles never sees it on the half. Safe, but not their best plan. The gate only ever holds a run down. Not ruled here: it needs weekly miles asked, and its own measure.
  - *Four runs, with a lifting goal:* the longest run is 62% of its week on the marathon and 53% on the half. That is the price of lifting as well, and A3 took it knowingly.
- **Rejected or folded, with the reason.**
  - *Call 8's easier weeks at two thirds, and its "table takes over":* they move on schedule athletes, above.
  - *Call 8's "coming off a race" part, more miles for someone who types 13:* it adds load, and no jump here needs it. It belongs with more miles for fit runners, above, still to be ruled.
  - *Call 8's "too late" line:* it would fire on 36 of 162 starts, and all 36 already get today's warning about the floor. Call 9 keeps the idea for the marathon, on a line that matters.
  - *Call 9's stamp for a program underway:* above.
  - *The speed day of the row that fits the long run:* it drops 29% of the 5K's hard work and prints one session two weeks running in 6 of its 13 held starts, and keeps half the 10K's race pace.
  - *Fewer reps every week, and easy runs cut too:* above. It would also mean writing a short version of some 40 sessions.
  - *Two miles a week on the marathon:* everyone opening by week 6 reaches 17 or more, but the long run can rise 67% and a whole week 34%, twice the plan's own.
  - *Longer easy runs or a fifth run for a late marathoner:* more miles go with faster marathons, but it stacks a second rise on the weeks that already rise most. Easy runs stay at A3's 45 minutes.
  - *A 10% limit:* the plans themselves break it.
  - *Making the question required:* a block for everyone, to help a few.
- **Found, not ruled:** the first speed day is longer than the longest recent run, by over 10%, in 20 of 21 5K starts from 1 to 3 miles. It is 36 minutes with its walks and jogs. No gate on the long run touches that; easing in takes it to 7 or 8 hard minutes, and A3 named the same cost.
  Also: someone who starts late with a long run already up to the plan's gets the calendar's speed day at once. The app does not ask about recent speed work, and a long run that size says they run regularly.
- **Its price:** a race under the floor loses race pace work to the easing, most on the 10K, where a third is left. The app already says it does not recommend those.
- **Not measured yet:** the gate inside the engine, the lifting days that move, and how many athletes leave the question blank.
- **Concurred:** Mario, "Concur, push all", the same day. The bump is his to pick at the build.
- **Recommendation:** build it as MINOR, since it changes what a program prescribes. **Strongest counter:** the study did not find 90% worse than 20%, so bigger steps would get a late starter closer to the race distance for no more risk than the
  plans already take. The step stays because these athletes also lift, and because it is the one each plan uses.
- **As built (v1.14.0; Mario picked MINOR, the gate alone, 2026-12-26).** `runGate` in `nrc-race-bike-swim.ts` works the held plan out from the stamp; `state-run-open.ts` writes the stamp. What the build settled:
  - *The stamp carries a third number, `ease`,* the first week whose speed day is still ahead, so a program made on a Friday does not spend an eased session on a Monday that has passed. A moved race after training writes none: that is not a new start.
  - *"Taper" is held to call 4 as well:* it prints only when the run is shorter than the longest so far. A held 10K that ends 6, then 10K says neither Peak nor Taper.
  - *Race pace never takes more than half of a held run,* so a 3 mile rehearsal is 1.5 easy and 1.5 at race pace.
  - *Switching the run goal drops the stamp.* A switch stores the new goal with no answer, and no answer is no gate (call 5). So a late starter who switches from the marathon to the half by the goal sheet runs the half's own weeks. The wizard's link to a shorter plan keeps the answer. Not ruled further here.
  - *A program made before 1.14.0 with nobody trained in* is stamped at its first launch. A week that then goes by untrained shows the run the program was made with, as every week gone by does (V133).
- **The lifting, counted** (`race-plans_entry-lifting.md`, 1,530 held starts): the lifts move on 158 of 3,069 training days on the 5K, 602 of 5,643 on the 10K, 5,109 of 32,967 on the half and 1,620 of 41,976 on the marathon. No rest day moves.
  Sets a week go up a little, as the ruling said they would: 66.4 to 66.7, 61.1 to 63.5, 56.0 to 58.4 and 58.5 to 59.3.
- **Proof:** `tests/integration/entry-gate.test.ts`, 37 tests, 35 of them red on 1.13.0 and two that guard what must not change. The recorded walks move by this ruling: with the stamp switched off in a copy, the wizard's walk alone differs, by the question and the reach line.
- **Seen in the simulator** (iPhone 17, a fresh install, 2026-12-26): a half six weeks out with a longest run of 5 miles says "Your longest run will reach 9 miles before race day." and stores 6, 7, 8, 9, an 8 mile rehearsal, 6 and the race. Not seen on a phone.
- **Found on the way, not changed:** This Week opens on week 1 right after Generate (`landingTitle`, the old page's rule), so an athlete who joins in week 8 lands on an empty "No sessions" week until the app is opened again. Fixed in v1.14.1 (D366, `docs/decisions/wizard.md`).
- **Released:** v1.14.0.

### D357 A7: more miles for an athlete who already runs more (CONCURRED by Mario, 2026-12-26; built, v1.15.0)

- **Who:** the main session, measuring, then in the coach hat; Mario: "i concur". The bump is his to pick at the build. Measured on 1.13.0 (`tests/measure/race-plans_more-miles.md`). A6 named it and left it: the gate only ever holds a run down.
- **The finding.** At an 8:00 mile with a lifting goal, an average build week is 11 miles on the 5K, 15 on the 10K, 17 on the half and 21 on the marathon, whatever they ran before. For someone at 30 miles a week that is 35, 49, 57 and 71% of it. Week 1 is 8 to 13 miles. The plan makes a fit runner less fit before it makes them faster.
- **The ruling.**
  1. **One new question, race goals only, under the longest run:** "Miles a week, past month (optional)". Left blank, nothing changes.
  2. **The plan does not ask for less than they already run.** A build week is topped up with easy miles until it matches their answer, in steps of 5 minutes, the shortest easy run first. It is never topped up past their answer. Where the plan itself asks for more, the plan stands.
  3. **An easy run stops at an hour,** and is not lengthened past that week's long run. An hour is the longest easy run in the source half plan.
  4. **The early long runs start at three quarters of their longest,** on the half mile, until the table passes that. It never takes the week past their miles, and never tops the plan's own longest run on the half and marathon. The top is 75 minutes on the 5K and 10K, or the plan's own longest when that is more.
  5. **With a lifting goal, those early long runs also stay under 75 minutes,** the line where the long run day drops its lifting (D18). The table's own long runs go past it as they do today.
  6. **Easy weeks and the taper keep the plan's own shape.** Their long runs do not move, and the week falls by the same share it falls today.
  7. **Speed days, race pace, the longest run and race week do not move.** Everything added is easy running.
  8. **The card tells the truth,** as A6 call 4: "Peak" and "Hold" print only when they are true of the new runs.
  9. **Stored once, beside A6's stamp** (`cfg._runOpen`, one more optional number). A program with a trained day keeps its plan.
  10. **With the entry gate, the order is the long run, then the gate, then the easy runs.** The gate can only hold the long run down, and the easy runs fill what is left of the athlete's own miles. So for someone who types their miles, A6 call 8's "easy runs do not change" gives way to call 2. Without the answer, A6 stands as written.
- **Why three quarters.** The plan's own easy weeks drop to it: 8 of 11 miles in half week 10, 7 of 9.3 in marathon week 7. So a first week is never deeper than the plan's own easy week, and speed work starts on fresh legs.
- **Why ask.** The longest run does not give the week. Guessed at 2.5 times the longest run, a 15 mile a week athlete with one 10 mile run gets 146% of their week, and a 35 mile one gets 62%.

| 8:00 mile, lifting goal, 4 runs | Long runs | Easy runs, week 1 | Miles by week |
|---|---|---|---|
| Half, runs 25, longest 10: today | 3.7, 4.5, 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6 | 20, 25 min | 11, 13, 14, 16, 15, 17, 19, 21, 21, 17, 23, 16, 14 |
| Half: with this | **7, 7, 7, 7, 7**, 7.5, 9, 10, 11, 8, 12, 8, 6 | **60, 60** | **22, 22, 22, 22, 22, 22, 25, 25, 25, 19, 25, 17, 15** |
| Marathon, runs 30, longest 12: today | 5, 10K, 7, 10K, 8, 15K, 7, 11, 20K, 120 min, 14, 16, 90 min, 18, 15, 12, 10 | 20, 25 | 13, 14, 16, 14, 18, 20, 16, 23, 24, 25, 26, 27, 18, 29, 25, 22, 20 |
| Marathon: with this | **7, 7**, 7, then the same | **60, 60** | **22, 21, 22, 19, 24, 25, 19, 27, 28, 27, 29, 30, 20, 30**, 25, **23**, 20 |
| 10K, runs 25, longest 10: today | 3.1, 3.7, 4.5, 5.5, 6.2, 7, 6.2 | 20, 25 | 10, 12, 14, 16, 17, 19, 16 |
| 10K: with this | **7, 7, 7, 7, 7**, 7, 6.2 | **60, 60** | **21, 22, 22, 22, 23, 23, 19** |
| 5K, runs 20, longest 8: today | 2, 2.5, 3, 3, 3.5, 4, 3.1 | 15, 15 | 8, 9, 10, 11, 12, 13, 11 |
| 5K: with this | **6, 6, 6, 6, 6, 6**, 3.1 | **55, 55** | **20, 20, 20, 20, 20, 20, 12** |

| 8:00 mile, no lifting goal, 5 runs | Long runs | Miles by week |
|---|---|---|
| Half, runs 25, longest 10: today | as above | 13, 15, 17, 18, 18, 20, 21, 23, 24, 19, 26, 18, 16 |
| Half: with this | **7.5, 7.5, 7.5, 7.5, 7.5**, 7.5, then the same | **25 every build week**, 19, 26, 18, 16 |
| Marathon, runs 30, longest 12: today | as above | 15, 16, 18, 16, 21, 23, 18, 26, 27, 27, 29, 30, 20, 32, 27, 25, 22 |
| Marathon: with this | **9, 9, 9**, 10K, **9**, 15K, then the same | **30, 29, 30, 26, 30, 30, 23, 30, 30, 30, 30**, 30, 20, 32, 27, 25, 22 |

- **What it costs the lifting,** 24 programs a plan (three mile times, four rest patterns, two lifting goals, 25 miles a week): exercises lost are 10.9% on the 5K, 4.4% on the 10K, 1.3% on the half, 0% on the marathon. The 5K's long run day crosses 45 minutes, where it drops legs and power. Without call 5 the half loses 5.1% and the 10K 7.5%.
- **It is safe by its own rule:** over 5,040 programs and 55,440 weeks, no week and no long run goes past what the athlete typed unless today's plan already does, none is under today's plan, and no easy or taper week's long run moves.
- **On a late opening** (1,760 programs, every opening with no warning): the gate never holds a run this rule raised, no week passes the athlete's own miles, and no long run is more than double the longest so far. The first draft ran the gate last, and left 209 easy runs longer than the long run it held; call 10's order leaves 0.
  Half opened in week 8, runs 20, longest 5, lifting goal: long runs 6, 7, 8, 9, 8, 6 as A6 has them, weeks of 20, 20, 17, 20, 16, 14 miles, not 17, 17, 17, 20, 16, 14.
- **The studies, graded.**
  1. *More miles go with faster races: moderate for the link, weak for the cause.* Fokkema 2020 (556 half and 441 marathon runners, self reported): over 32 km a week, a half 4 minutes faster than 20 to 32; under 40 km, a marathon 6 minutes slower than 40 to 65, and over 65 km 14 faster. Faster people also run more, and the authors say so.
     Muniz-Pumares 2024 (abstract, 119,452 runners): the extra miles of faster marathoners are nearly all easy ones. That is the shape of this ruling. The half athlete above goes from 27 to 37 km in an average build week.
  2. *Cutting a runner's miles: weak, small.* McConell 1993 (abstract, 10 trained men): four weeks at a third of the volume, all easy, kept aerobic capacity and cost 12 seconds over 5K. Those men also stopped running hard, and ours do not.
  3. *Miles and injury: conflicting.* A 2022 systematic review (PMC9528699) found studies pointing both ways and backs no limit. Fokkema saw no link. Rasmussen 2013 (662 marathon finishers, a third answered) had twice the injuries under 30 km a week. One study in the review had three times the rate over 30 km.
     Nothing here says more miles are safer. It says keeping a runner at the miles they already carry is not shown to be a risk.
  4. *Nothing found on the 5K and 10K,* or on hybrid athletes. For those this is judgement.
- **Coach:** "You already run 25 miles a week. I am not going to take you down to 11 and build you back. Keep your miles, keep them easy, and let the speed days and the long run do the new work."
- **What it does not fix.** Four runs with an hour's cap hold about 22 miles on the 5K and 10K, 24 on the half and 26 on the marathon. A 40 mile a week athlete with a lifting goal still drops, to 55 to 65% of their miles instead of 26 to 53. Five runs hold 28 to 36. Past that they need more days, not longer ones.
- **Does not change:** the four tables; anyone who leaves the question blank; anyone already at or under the plan (at an 8:00 mile and 10 miles a week, the half and marathon do not move); NSW goals; plan lengths. HALF_MANNY holds, it has no weekly miles.
- **Rejected or folded, with the reason.**
  - *Longer easy runs alone:* no lifting lost, but the half's first week reaches 14 miles, not 22, because the long run is still 3.7.
  - *A longer long run alone:* 61% of their miles becomes 67% on the half, and it is the part that costs lifting.
  - *Easy runs to 45 minutes:* 75% on the half against 81 at an hour, for no lifting saved. *To the source plan's longest:* 80 minutes on a marathon weekday, beside a lift, and only 35 on the 5K.
  - *All of their longest run every week:* the longest run of a month is not a weekly run, and a run that long costs at least the lifting call 5 saves.
  - *A longer peak, 20 miles or more on the marathon:* A3 set 18 and nothing read shows 20 beats it. The 3:30 limit would allow it only to about a 8:00 mile.
  - *A fifth run with a lifting goal:* the real cure for a 35 mile athlete, but it takes a lifting day or a rest day and moves the whole week. Its own ruling, if Mario wants it.
  - *Longer speed days, or a second one:* more hard work is the wrong thing to add. *"Advanced" or the mile time as the sign of a big runner:* one describes lifting and the other speed. *Guessing the week from the longest run:* above.
  - *Growing past what they run:* no study read supports a figure, and the new speed work is the increase.
- **Known, not ruled:** no lifting rule reads the length of an easy run, so an hour's run can share a day with leg work. An athlete at these miles does that today.
- **Tests to hold:** the bold rows above, typed by hand; blank answer, the same program to the byte; 10 miles a week, today's half and marathon; easy and taper long runs unmoved; no easy run over 60 minutes; no early long run of 75 minutes or more with a lifting goal; speed days word for word; "Peak" not printed on the 5K's week 6 when every long run is 6 miles; a program with a trained day unchanged; an athlete on the gate held as A6 has it, no lengthened easy run longer than a held long run, and the half opened in week 8 above.
- **Not measured yet:** the rule inside the engine, A6's eased speed days beside it, a race date that moves, the simulator.
- **Recommendation:** MINOR, and build it with the entry gate or right after: they share the screen and the stamp. **Strongest counter:** people round their miles up. An athlete who types 30 and runs 22 can get a first week up to a third over what they do. The hour cap and the 75 minute line limit it, and nothing catches it.
- **As built (v1.15.0; Mario picked MINOR: "Go, 1.15.0", 2026-12-26).** `runGate` in `nrc-race-bike-swim.ts` works all three steps out in call 10's order; the stamp's new number is `weekly`, the goal's typed answer `weekMiles`. What the build settled:
  - *One answer of the two is enough.* With the miles and no longest run, call 4 has nothing to start from, so the long runs are the plan's and the easy runs alone grow, none past that week's long run (half, 25 miles a week: 35 and 35 minutes in week 1, 45 and 45 in week 2, an hour from week 4). No gate holds them, as A6 has it without an answer.
  - *A hold needs a jump before it.* The hold's note says to consolidate the last jump, so five weeks of 7 miles hold nothing. A6's own words do not move.
  - *A moved race keeps the miles,* trained or not, as it keeps the longest run. A run goal switch dropped both, until call 14 below. A program made before 1.15.0 was never asked, so nothing moves on it.
  - *Beside the gate's eased speed days* the easy runs fill what the lighter day leaves: half week 8 is 55 and 55 minutes where the table's arithmetic had 50 and 50, and the week is the ruled 20 miles.
- **Who call 5 reaches.** The wizard offers a lifting goal beside the 5K and the 10K alone. The half and the marathon come by the race path, whose lifting focus is support, so there the early long runs stop at the plan's own longest and not at 75 minutes. The ruling's first table holds for a half or a marathon only on a stored program with a lifting goal.
- **What it costs the lifting, before calls 11 to 14** (48 programs a row at 25 and 40 miles a week): exercises lost beside a strength goal are 11.7% on the 5K and 4.6% on the 10K. On the race path, by focus, they are 8.3 to 12.3% on the 5K, 6.5 to 8.4% on the 10K, 6.3 to 7.4% on the half and 2.4 to 2.7% on the marathon.
  There 176 of 3,096 lifting days on the half become the run alone, 96 of 3,912 on the marathon and 64 of 1,816 on the 10K, each a long run now at 75 minutes or more. The race leads, so this stands as ruled.
- **Call 10, built** (1,800 programs, 15,480 weeks, every plan's openings): 0 of 1,404 held long runs moved, 0 weeks past what they run unless the plan's or the gate's own is, 0 race weeks moved, 0 easy runs made longer than their long run.
- **An easy run on the leg day, and the day before the long run:** ruled after this was built, calls 11 and 12 below.
- **Four loose ends, ruled before the release (calls 11 to 14, CONCURRED by Mario, 2026-12-27: "i concur with everything else"; the coach pass was the main session in the coach hat).** He held the push until every open decision was closed.
  11. **On the leg day an easy run is made no longer than 45 minutes.** What it gives up goes to the other easy runs while they are under their hour, and is dropped when they are not.
      Why: a runner's hardest leg work and an hour on the same legs is the one place the added miles cost the lifting directly.
  12. **The easy run the day before the long run keeps the plan's own length.** Coach: "That run is there so you arrive fresh. Do not spend tomorrow's legs today."
  13. **On the race path an early long run stops under 75 minutes when that costs a mile or less.** Past that the race wins, and the long run stays. 75 minutes is where the day drops its lifting (D18). It is call 5's line, one mile deep, for the athletes call 5 does not reach.
  14. **A race goal switched for another keeps both answers,** and the new plan is stamped on them where the athlete stands, as a moved race is. A switch to a goal that is not a race still drops them. This changes A6's "a run goal switch drops it".
  - *A limit never shortens the plan.* A day whose own run is longer than its limit keeps it.

| Race path, 8:00 mile | Before | After |
|---|---|---|
| Half, runs 25, longest 10, rest Monday and Friday, week 3 | Wed 60, Thu legs and 60, long 7.5 (79 min) | Wed 60, **Thu legs and 45, long 7 (73 min)** |
| the same, miles by week | 22, 22, 22, 23, 23, 22, 25, 25, 25, 19, 25, 17, 15 | **20, 20, 20, 21, 21, 21, 23, 24**, 25, 19, 25, 17, 15 |
| Half, runs 25, longest 10, rest Wednesday, week 3 | 50, 50, Fri legs and 45, long 7.5 | **55**, 50, Fri legs and 45, **long 7**; 25 miles both ways |
| Half, runs 40, longest 16, rest Sunday, week 3 | Tue 60, Wed 60, Fri 60, Sat long 12 | Tue 60, Wed 60, **Fri 25**, Sat long 12 |
| the same, miles by week | 33, 33, 33, 33, 33, 32, 34, 34, 33, 26, 34, 23, 20 | **29, 29, 29, 30, 29, 30, 30, 31, 31, 24, 31, 21, 18** |
| Marathon, runs 30, longest 12, rest Wednesday, week 3 | 60, 60, Fri legs and 60 | 60, 60, **Fri legs and 45**; 28 miles, not 30 |

  - *Measured on every rest pattern* (29, two mile times, one speed day and two, 25 and 40 miles a week): leg day runs past the limit go from 625 to 0 in 3,016 half weeks, and runs the day before the long run made longer from 583 to 0. No week falls under the plan's own and none passes what they typed. The hinge day never had one over 45.
  - *What the miles pay:* an average half week goes from 20.9 to 20.3 miles at 25 a week and from 24.5 to 23.6 at 40, the marathon from 22.8 to 22.3 and 26.4 to 25.3, the 5K from 18.8 to 17.9, the 10K from 20.5 to 19.8.
  - *What the lifting gets back* (`race-plans_more-miles-built.md`): on the race path the half loses 5.1 to 6.0% of its exercises, not 6.3 to 7.4, and the marathon 1.8 to 2.0%, not 2.4 to 2.7. The 5K and 10K do not move: the half and the marathon alone had long runs a mile or less over the line.
  - *Rejected:* 45 minutes the day before the long run too (it costs less, 2.3 to 2.8% of the half's miles against 3.0 to 3.7, and spends the legs the long run needs); 75 minutes as a hard stop for everyone (a 16 mile runner would open the half on 7).
  - *Known:* the leg day is read off the healthy week, so while an injury plan is on, the limit stays on that day.
- **Call 15, a switch counts back from the race (CONCURRED by Mario, 2026-12-27: "Go with those").** A run goal switch left the start date where it was, so a half with its race 14 weeks out, switched to the 10K, put race day in week 8, six weeks before the race, and a 10K switched to the half put it six weeks after. It was so before this release.
  - *The ruling:* with nothing trained yet, the new race plan starts where its race date puts it, as a moved race date does, and the gate opens on the week they join. When that start is still ahead, the switch says so: "Goal switched. Your new plan starts Mon, Oct 12."
  - *Narrowed by the measure.* It was put to Mario for every switch. A trained week is stored by its number, so a start that moves dates the record anew: half to 10K after four weeks trained, the record landed on 12 October to 8 November. So a moved start is for a program with nothing trained; the rest is call 16.
  - *Corrected the same day, before any push.* As first built it was wrong on every program the wizard makes. Generate stores the plan's length on the config, the switch kept it, and the tests' own Generate skipped the half that writes it. A half switched to the 10K stayed 14 weeks long with a race day on each of its last seven Sundays; a 10K switched to the half stopped at week 8 with none. A race plan now takes its own length on a switch, and the tests run both halves.
  - Same length plans (5K and 10K) need nothing: the start is already right. A race already behind them moves nothing.

| Nothing trained, opened Monday 31 August | Race | Before | After |
|---|---|---|---|
| Half to 10K | Sun 6 Dec | race day 25 Oct | **6 Dec, plan starts 12 Oct** |
| Marathon to half | Sun 3 Jan | 6 Dec | **3 Jan, plan starts 28 Sep** |
| 10K to half | Sun 25 Oct | 6 Dec | **25 Oct, they join in week 7** |
| Half to marathon | Sun 6 Dec | 3 Jan | **6 Dec, they join in week 5** |
| 5K to 10K | Sun 25 Oct | 25 Oct | 25 Oct |

- **Call 16, with training on the record the plan slides and the record stays (Mario, 2026-12-27: "Put it in 1.15.0"; the shape is the session's, in the coach hat, and put to him on the finished build).**
  - *The finding, on the shipped app too:* a race date moved mid plan moved the start, and with it every trained day. Four weeks into a half, the race moved a week later: week 5 became week 4, and the last trained week was dated a week into the future. A switch with a day trained left race day on the wrong week.
  - *The ruling:* once a day is trained the start never moves. The plan slides under the program until its race week is the week of the race (`cfg._slide`), the program is as long as that makes it, and every trained day stays as it was. The lifting keeps its own weeks, its easy ones among them; the taper follows the race.
  - *A race pushed back:* they step back in the plan as many weeks as the race moved. *A race pulled in, or a switch to a longer plan:* the weeks in between are skipped, and the long run climbs from the longest they have done, whether or not they typed one (the entry gate, A6).
  - *When the new plan has not opened yet* (a half to a 10K, or a race moved months away), the runs they were on carry them to it, up to that plan's taper. After that the new plan's first four weeks turn over until it opens.
  - *With no race ahead of them,* a switch joins the new plan at the same week, or earlier when that would leave fewer weeks than the plan's floor.
  - *A day gone by with nothing on it* is read off the stored weeks, so those become the new plan's too, but for the days trained and the days already behind them. Left alone, a missed 10K race day showed the half's 13.1 miles.
  - *Refused:* once they have trained, a race day behind them or before a week they trained: "Pick a race day that is still ahead."
  - *Rejected:* renumbering the stored record. Fourteen kinds of stored key are filed by week, a week pushed under 1 has nowhere to go, and a mistake there cannot be undone.
  - *Not repaired:* a program whose race was moved mid plan on an earlier release keeps the dates that gave it.

| Three weeks of a half trained (3.7, 4.5, 5.5), opened Monday 31 August, racing 6 December, nothing typed | Before | After: the long runs still to come |
|---|---|---|
| Race a week later | trained weeks dated a week late | 5.5, 6.5, 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6, race |
| Race a week sooner | trained weeks dated a week early | 6.5, 7.5, 9, 10, 11, 8, 12, 8, 6, race |
| Race six weeks later | nothing planned until the plan starts over | 6.5, 6.5, 7.5, then the plan from 12 October |
| Switched to the 10K, same race day | seven race days, 25 October on | 6.5, 6.5, 7.5, then the 10K from 12 October |

- **Measured on calls 15 and 16:** every plan switched to every other and moved by -14, -7, 7, 14, 42 and 140 days, at 0, 1, 3 and 6 weeks trained, with and without a longest run typed: 284 programs. One race day in each, on the race date; no trained day changed; the next launch hands back the same program. `tests/integration/race-move.test.ts` holds it.
- **Concurred the same day and not built, each its own release** ((a) and (b) since built, v1.20.0, A9)**:** (a) a new 5K runner whose first speed day is longer than their longest run so far walks its easy parts, with the same hard minutes; (b) a late starter whose long run is already up to the plan takes week 1's speed day as their first, one day and not two (two costs 7 to 21% of the hard minutes they have left); it ships with (a);
  (c) on Race / Event alone, one more easy run on a training day that has none, never a rest day, when the miles still do not fit, under calls 11 and 12, measured first; (d) the 12:00 row of the pace chart, whose marathon is under twice its half as the source prints it, corrected with D364 before D364 carries it to slower miles, the new numbers put to Mario first (done in v1.21.0, D364 A1, `docs/decisions/pace-chart.md`). The chart is otherwise the source plans' own.
- **Proof:** `tests/integration/more-miles.test.ts`, 29 tests, 22 of them red on 1.14.1 and seven that guard what must not change; calls 15 and 16 are `tests/integration/race-move.test.ts`, 21 tests, 16 red without them and five guards; the ruling's rows are typed by hand there. The wizard's recorded walk moves by this ruling: with the new row left out of the walk's drawing, all 58 of its tests pass on the old record. The program list's recorded goal switches move by calls 14 to 16: with each turned off, all 24 of its tests pass on the record before it. The change sheet's recorded race dates move by call 16: with the date code before it put back, all 23 pass on the old record.
- **Seen in the simulator** (iPhone 17, installed over an earlier build, 2026-12-27): a half with no mile time, a longest run of 10 and 25 miles a week opened on a 7.5 mile long run where the plan has 3.7, with easy runs of 60, 60 and 55 minutes where it has 20, 30 and 20 (before calls 11 to 14). The engine gave the same numbers, and they hold after a relaunch. A program made before the update did not move. The first look found the new question's label touching the box above it; it now has the gap the mile time has. Not seen on a phone.
- **Calls 11 and 14 seen in the simulator** (the same program, on the finished build, 2026-12-27): the leg day's easy run opens on 45 minutes, not 55. Switched from the half to the 10K, its first long run is 6 miles where the 10K's own is 3.1, and the day keeps its lifting. Not seen on a phone.
- **Calls 15 and 16 seen in the simulator** (iPhone 17, 2026-12-27, a half racing 28 March with one day marked). Switched to the 10K: "Goal switched. Your new plan starts Mon, Feb 1.", race day still 28 March, and the marked day as it was. The program stored on the phone holds the half's runs to week 6 and one race day, 6.2 miles in week 14. The race then moved to Monday 5 April: "Race day Mon, Apr 5. Your plan starts over Mon, Feb 15."; "over" is now said only of a plan they had begun. On another run the half's race moved from 28 March to 29 August: 36 weeks and one race day, with the opening weeks turning over in between. Not seen on a phone.
- **Call 17, a race early in the week, and the day before any race (2026-12-27; ruled by the coach agent, asked with the options put evenly; Mario: "Build it, 2 miles").**
  - *The finding, on the shipped app too (first noted at V189):* race week is the calendar week that holds the race, so a Monday race is alone in it and the taper's last long run is the day before: 3.1 miles on the 5K, 6.2 on the 10K, 6 on the half, 10 on the marathon. A Tuesday race has it two days before. Separately, in 116 programs for each race day a speed run fell the day before the race in 24 on a Tuesday, 24 on a Wednesday and 4 on a Thursday.
  - *Coach:* "A Monday race is a Sunday race plus one day. Today one day later moves the whole plan six days."
  - *(a) The plan counts to the nearest Sunday.* A Monday, Tuesday or Wednesday race takes the plan of the Sunday before it, one to three days further out. Every peak, rehearsal and taper week stays. The plan starts a week earlier, and the program has one more calendar week at its end, holding the race and any day before it. Thursday to Sunday races do not move.
  - *(b) No hard run in the last two days, whatever day the race is.* The race week's speed run trades with an easy run further out. With none, it goes, and the shakeout takes a run day of the last two when the race's own week had one to give. On a Tuesday or Wednesday race it goes to the run day nearest five days out.
  - *(c) The day before is the shakeout,* two days before when the day before is a rest day.
  - *(d) The marathon's shakeout is 2 miles, not 1, at every level.* Coach would have kept 1 and called 2 "fine too"; Mario picked 2, the number in every plan read that runs that day. The 5K, 10K and half keep 0.62, 1 and 2.
  - *(e) The lifting counts from the race:* primers through the last two weeks, nothing from two days out, and foot work in race week is mobility only.
  - *(f) A program already saved with a Monday to Wednesday race ahead of it* is lined up again once, at the next launch, by call 16: with nothing trained its start moves back a week, else the plan slides and every trained day stays.
  - *Rejected:* the race week's sessions put into the last taper week with the long run left at 4, 7, 8 and 12 miles, or cut to 3.1, 6.2, 8 and 10 (the main session's own proposal): each drops a week of the plan, and the second costs the 5K and 10K their longest run. The half on 6 loses its dress rehearsal. Leaving it alone: the Boston Marathon is on a Monday.
  - *Strongest counter (coach's):* a late starter loses a building week, where the other shape loses a taper week.
  - *Published plans for a Monday race, read the same day:* Boston's own beginner plan has 5 to 7 miles 8 days out and 2 to 3 the day before; Hal Higdon's Boston Bound 12 and 2; the BOLDERBoulder 10K 4 to 8 and a couple of easy miles or rest. No trial compares running with resting the day before.

| Last runs before the race, rest Wednesday | Before | After |
|---|---|---|
| 5K, Monday race: 15, 8 and 1 day out | 3.5, 4, 3.1 | **4, 3.1, 0.62** |
| 10K, Monday race: the same | 6.2, 7, 6.2 | **7, 6.2, 1** |
| Half, Monday race: 22, 15, 8 and 1 | 9, 12, 8, 6 | **12, 8, 6, 2** |
| Marathon, Monday race: 29, 22, 15, 8 and 1 | 90 min, 18, 15, 12, 10 | **18, 15, 12, 10, 2** |
| Marathon, Tuesday race: 9, 5 and 1 | 12, easy, easy | **10, speed, 2** |
| Marathon, Wednesday race: 10, 5 and 1 | 12, easy, easy | **10, speed, 2** |
| Marathon, Sunday race: the day before | 1 | **2** |
| Marathon on Monday 19 April 2027 | starts 21 December | **starts 14 December** |

- *Proof of call 17:* `tests/integration/race-early-week.test.ts`, 28 tests, 26 red without it and two guards; the coach agent's four fixes have eight of those and three in `race-move.test.ts`, each red on the build before them. The program list's, the change sheet's and the wizard's walks and twelve sweep records pinned again: with the three ruled changes off, each passes on its old record. In the simulator, a half marathon saved the old way, race on a Monday, five weeks trained: at launch the 6 miles the day before became the 2 mile shakeout and the start stayed.
- **The coach agent's check of calls 11 to 17 (2026-12-27).** It concurs with 11, 12, 13 and 15, with 14 and 16 but for the answer that goes stale, and with 17's long runs, speed day and lifting. Its three fixes, each measured again by the main session (116 programs a race day), are ruled by the coach agent and in this release. Mario: "yep all three".
  - *A. An old "longest run" answer (calls 14 and 16).* Once the answer is four weeks old and a day is trained, a moved race or a switched goal climbs from the longest run of the last four weeks, not the answer. With nothing run in them it is the longest before them. The early long runs of an athlete who typed their miles keep the longer of the two (call 4's three quarters, `_runOpen.early`), or 7 miles would fall to 5.5. An answer under four weeks old, or nothing trained: no change.
  - *B. The day the plan had its race on, before a Monday to Wednesday race.* It was left empty. When it is the last training day before the race it takes the shakeout, up to three days out. Three days out or more and not the last, it takes another of the race week's own 25 easy minutes. No lifting on it either way. One or two days out nothing changes. An athlete whose race week has no 25 minute run (three rest days or more) keeps the day off.
  - *C. (c) on every race day.* The easy run the day before a race, or two days before when the day before rests, is the plan's shakeout. Coach's rule was the day before alone; two days out was already (c), and a Thursday race resting Wednesday had 3.1 miles there under the name Shakeout.
  - *Strongest counter (coach's), to A:* someone who runs but does not tick runs off is held back, and 11.5 after 7.5 is not a double, which is all the injury study clearly warns against.
  - *D. Four days or more with no run right before the shakeout, a Monday or Tuesday race* (Mario: "Yes, fix them"; the coach agent's ruling the same day). The race week's own 25 easy minutes move into the gap, wherever they sat: onto the lifting only day nearest four days out, three at the least, the one nearer the race on a tie. Nothing is added and no lifting moves. A rest day is never used, so with no lifting day in the gap it stays. The main session had proposed another 25 minutes; coach: "move the easy 25 minutes they already have, don't add one", since a taper cuts miles and not how often they run.
    - *Measured on 116 programs a race day:* 24 Monday and 20 Tuesday programs had the gap at beginner and intermediate and none has it now. Advanced: 24 of 24 Monday, 17 of 20 Tuesday. Of every pattern with three rest days, only the one resting the three days before the shakeout still has it.
    - *Left, by ruling:* at advanced, three Tuesday and nine Wednesday programs (12 and 24 with three rest days counted alone) have four days with no run a week out, after the last long run. Coach: that is recovery, and an easy run, the speed run and another easy run follow it.
    - *Strongest counter (coach's):* it is polish, and four days off costs no fitness.
  - *Left for a later release (queue 03d), answered in A8:* a trained program pushed back, and a Thursday race.

  - *Seen in the simulator, all three:* a marathon on a Wednesday three days out, a 5K on a Friday, and a half switched to a marathon with the real buttons (9 miles next). The switch sheet still named the week they were in ("week 6 of a bigger build") where the plan now counts back from the race; it names the week they join (`joins`, `goal-sheet-model.ts`), week 10 there, eight weeks before race week. With no race ahead it is the week they are in, as before.

| Coach's fixes | Before | After |
|---|---|---|
| A: half to marathon after 6 weeks, 10 typed, 7.5 the longest: next long runs | 11.5, 13, 90 min | **9, 10.5, 90 min** |
| A: 10K to half after 4 weeks, 10 typed, 7 the longest | 11, 8, 6 | **8, 8, 6** |
| B: marathon on a Monday, resting Saturday and Sunday: four and three days out | 2, rest | **lift only, 2** |
| B: marathon on a Wednesday, resting Wednesday: three, two and one | rest, rest, 2 | **25 min, rest, 2** |
| B: four days or more with no run, Monday, Tuesday, Wednesday, of 116 | 24, 32, 52 | **24, 20, 0** |
| D: half on a Monday, resting Thursday and Friday: Monday to Sunday | 25 min, speed, lift, rest, rest, rest, 2 | **lift, speed, 25 min, rest, rest, rest, 2** |
| D: four days or more with no run, Monday and Tuesday, of 116 | 24, 20 | **0, 0** |
| C: 5K on a Friday, resting Wednesday: the day before | 25 min | **0.62** |
| C: marathon on a Thursday, resting Wednesday: two days before | 3.1 | **2** |

- **Released:** v1.15.0.

### D357 A8: a race pushed back, and a race on a Thursday (CONCURRED by Mario, 2026-12-28; built, v1.17.0)

- **Ruled by:** the coach agent, both, and Mario. Call 1, 2026-12-27: "Go on 1 and 3." Call 2, 2026-12-28, after the coach agent saw both versions evenly: "yes, build it with the five day cut for every distance".

**Call 1. A race pushed back, or a goal switched, with training done.**
- *The finding:* the long runs started again at the plan's own early weeks unless the athlete had typed their miles a week. A half runner nine weeks in, longest run 11, race eight weeks later: 4.5 miles next. Typing 3 and 10 at setup gave 4.5 too: an answer their training had long passed still decided it.
- *The ruling:* the early long runs start at three quarters of the longest long run done in the last four weeks, until the plan passes that, whatever was typed. Call 4's tops stand (the plan's longest; 75 minutes on the 5K and 10K), and calls 5 and 13 (under 75 minutes when that costs a mile or less). Easy weeks and the taper do not move, nor do easy runs or speed days. Nothing run in four weeks: as before. It never lowers a run.
- *Measured,* 1,548 programs at an 8:00 mile (every plan, every number of weeks trained, races two weeks sooner to 20 later, every switch, five sets of answers): 396 move, 278 of 924 pushed back, 118 of 396 switched, 0 of 228 pulled in. No trained week changes and no long run is lowered. A next long run under half the recent longest falls from 23 to 7 of 308, all marathon, on easy and taper weeks. A raised week passes the biggest of the last four in 2 programs, by 0.4 of a mile at most.
- *Rejected:* waiving call 13 to give 8 at every speed, which drops that day's lifting for one mile; the typed answer when it is higher, as old as the program; the longest run ever done, since a month off costs some of it.
- *Strongest counter:* a marathoner off an 18 mile run whose race moves 20 weeks out runs 13.5 most weeks until the plan opens. That is a lot of long runs with no race near.

| Next long runs, the race moved | Before | After |
|---|---|---|
| Half, nine weeks in, longest 11, eight weeks later, 8:00 mile | 4.5, 5.5, 6.5, 6.5, 7.5, 9 | **7, 7, 7, 7,** 7.5, 9 |
| The same at 7:00, 9:00, 10:00 or 12:00 | 4.5, 5.5, 6.5, 6.5, 7.5, 9 | **8, 8, 8, 8, 8,** 9 |
| 10K, six weeks in, longest 7, six weeks later | 3.1, 3.7, 4.5, 5.5, 6.2, 7 | **5, 5, 5,** 5.5, 6.2, 7 |
| 5K, six weeks in, longest 4, six weeks later | 2, 2.5, 3, 3, 3.5, 4 | **3, 3,** 3, 3, 3.5, 4 |
| Half to 10K after nine weeks, longest 11 | 5.5, 6.2, 7, 6.2 | **7, 7,** 7, 6.2 |

**Call 2. No long run in the last five days before a Thursday race.**
- *The finding:* 116 programs, four distances on 29 rest patterns. The plan's last long run was four days before the race in 88, five in 24 and six in 4: 3.1 miles on the 5K, 6.2 on the 10K, 6 on the half, 10 on the marathon, with the speed run the day after.
- *The ruling:* the long run on the Saturday or the Sunday before a Thursday race is an easy run, the plan's own shortest that week: 20 minutes on the 5K, 10K and half and 25 on the marathon, or 25 and 30 where fewer run days leave the longer ones. Typed miles do not lengthen it. The start, the length and every other run stay.
- *The lifting does not move.* That day and the day before carry what they carried around the long run (the marathon's day stays post run mobility alone). The first drawing gave 22 of 29 marathons an upper body primer back; the coach agent caught it.
- *Coach:* "The last weeks should get steadily lighter, and same week does that at almost the plan's own rate." "Ten miles four days before a marathon can only tire you." Against its own pick: "Wednesday already uses the Sunday before, so a race one day later moves the 18 miler from 31 days out to 25. Sunday before also gives fresher legs, and fresh is the safer mistake." About 75% sure on the half and marathon; on the 5K and 10K "close to a coin flip, so one rule wins".
- *Mario went past coach on one point:* five days out is cut at every distance, not the marathon alone. Coach would have left the 5K, 10K and half there, runs short enough to recover from. It is one rule, and it takes a full 10K out of a 10K's last five days.
- *Measured as built:* 112 of 116 Thursday programs change, one day each; no other race day's programs move; no title or lifting moves on any day. The last long run is 11 days out in 88, 12 in 24, and six in the four that rest both Saturday and Sunday.
- *Rejected:* the Sunday before, with a race week of its own (coach's first line, dropped when it saw both): all 116 change, the 18 miler lands 32 days out, and a late starter loses a building week. Half the long run: five miles four days out is neither long nor easy.
- *Left, its own ruling:* a Friday race has its last long run five days out in most programs (22 of 29 marathons). Coach would follow the same rule, measured first. The speed run three days before a Thursday race stays.

| Thursday race, no rest day: 11, 4, 3, 2 and 1 day out | Before | After |
|---|---|---|
| 5K | 4, 3.1, speed, 3.1, 0.62 | 4, **20 min,** speed, 3.1, 0.62 |
| 10K | 7, 6.2, speed, 3.1, 1 | 7, **20 min,** speed, 3.1, 1 |
| Half | 8, 6, speed, 20 min, 2 | 8, **20 min,** speed, 20 min, 2 |
| Marathon | 12, 10, speed, 3.1, 2 | 12, **25 min,** speed, 3.1, 2 |
| Marathon, resting Sunday: 12 and 5 days out | 12, 10 | 12, **25 min** |

- **A saved program** with a Thursday race ahead takes call 2 at its next launch, on untrained days alone. Call 1 waits for a race to be moved or a goal switched.
- **Proof:** `tests/integration/race-move.test.ts`, six new tests, four red on v1.15.0 and two guards, with five older rows moved by call 1; `race-early-week.test.ts`, nine new, six red and three guards, with one older row moved by call 2; one row each in `entry-gate.test.ts` and `more-miles.test.ts` holds the new stamp.
- **On top of v1.16.0 (D370, a hurt athlete's runs), measured 2026-12-28:** five injuries, two tiers and none, hurt four weeks and three days before the race: 384 of 384 Thursday programs change on the run four days out alone, and 0 of 384 Sunday programs. The short run takes the injury's own rule: an ankle or calf worked around runs 15 minutes, a protected back, knee, ankle or calf walks. A half runner pushed back, then hurt in the back two weeks later, runs the 7 the healthy one runs.
- **Released:** v1.17.0.

### D357 A9: the first speed day of a start (CONCURRED by Mario, 2026-12-26 and 2026-12-30; built, v1.20.0)

- **Ruled by:** Mario. A7's two calls concurred and not built, (a) and (b), and on 2026-12-30 how far (a) reaches: "Just the 5k, anybody is is starting another loftier race goal I would imagine is a little more motivated and ambitious".
- **The finding** (`tests/measure/race-plans_first-speed-day.md`, v1.19.0, 4 mile times, 13 longest runs, 3 levels, 3 rest patterns, opened Monday and Friday):
  - *(a)* the 5K's first speed day is 36 minutes for 7 hard ones. It is over a tenth longer than anything the athlete has run in 1,539 of 3,744 starts, and 3.4 times their longest from one mile at an 8:00 mile. The second speed day is over double only from half a mile.
  - *(b)* a late starter whose long run is held was eased into speed (A6); one whose long run was up to the plan got that week's speed day in full, up to 30 hard minutes on the half.
- **Call 1, (a).** On the 5K, when the first speed day is over a tenth longer than the longest run so far (the answer, or a long run the plan gives before that day), its easy parts are walked: the warm up, every gap, the cool down. The hard efforts and the 36 minutes stay. That one day alone.
- **Call 2, (b).** On all four plans, the first speed day of a start is week 1's when that holds less hard work than the week's own, whether or not the long run is held. The second is the plan's second only while the long run is held, as A6 has it. Not in the taper or the dress rehearsal's week.
- **Call 3, the session's.** A week whose speed day is eased is one speed day for an advanced athlete too, an easy run in the other's place, as A6 has it while the long run is held. The lifting is still placed around the plan's own week 1 (`Cardio.forSpeed`): without that, an advanced 5K runner's split moved in all eight weeks.
- **What does not move:** an athlete who gave no longest run; one whose race moved or goal changed with training done (no `ease` on the stamp); a trained day; the long runs; race week. A hurt athlete's second week back is as D370 has it.
- **Send to watch** reads the walked card: the same steps, the walked ones by time alone, no heart rate zone.
- **Its name on the watch stays** `Fartlek · 36 min` (Mario, 2026-12-31: "leave it"). COROS has no target that means hard by feel: % effort pace is a share of threshold pace adjusted for hills, and its connector takes it on trail runs alone. The athlete reads the card in the app. *Rejected:* "Run hard, then walk" as the name.
- **Mario went past the recommendation:** all four plans was put to him, since a one mile runner meets a first speed day of 30 to 36 minutes on each. His reason is above: someone who picks a longer race is likelier to be ready for it.
- **Strongest counter:** on the 10K, half and marathon the same one mile runner is still told to run the whole 30 to 36 minutes.
- *Rejected:* two eased speed days for a late starter who is not held (up to 50% of a 5K's hard minutes left, 25% of a half's); walking the second speed day.

| At an 8:00 mile, one speed day a week | Before | After |
|---|---|---|
| 5K from week 1, longest run 3 miles or less | 36:00: 7 hard, 29 easy running | 36:00: 7 hard, **29 walked** |
| 5K from week 1, longest run 3.5 or more | 36:00: 7 hard, 29 easy running | the same |
| 5K joined at week 4, longest 4: first two, hard minutes | 18, 20 | **7,** 20 |
| 10K joined at week 4, longest 6 | 25, 20 | **8,** 20 |
| Half joined at week 8, longest 10 | 20, 30 | **7,** 30 |
| Marathon joined at week 6, longest 8 | 15, 20 | **7,** 20 |

- **Measured as built,** 2,800 programs against v1.19.0 (every plan, intermediate and advanced, with and without a lifting goal, 0, 12 and 30 miles a week): 984 move. In all 984 it is the first speed day (288 walked). Where miles were typed, the easy runs of that week fill what it leaves; 42 easy runs in later weeks move five minutes. On 15 days where an easy run took a second speed day's place, the lifting gains a small exercise. Nothing before the first week moves, and no other week's lifting.
- **A saved program** takes both at its next launch when its first speed day is still ahead; a day already trained keeps the run it had.
- **Proof:** `tests/integration/entry-gate.test.ts` and `tests/unit/send-to-watch.test.ts`, rows typed by hand. Fourteen tests for changed behaviour are red on v1.19.0, and four guard what must not change. 25 walk records are repinned (13 integration, 12 sweeps); with both calls turned off, every one passes on the record before. `HALF_MANNY` and the 864 program lattice do not move. 1.20.0 (174) is good on Mario's phone, the walked card seen there (2026-12-31); not seen on a watch.
- **Released:** v1.20.0.
