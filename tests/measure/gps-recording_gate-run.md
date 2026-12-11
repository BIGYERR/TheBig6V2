# GPS recording: phase 4's exit gate run, IA Next's recorder against the watch (measure, Post-v0.263.0, IA Next 141)

What phase 4's exit gate asks (`MIGRATION.md`, Phase 4, Exit gate): a real run by Mario with IA Next's recorder beside
the COROS Pace 4, no worse than today's app on the same kind of road (`tests/measure/gps-recording_first-run.md`, today's
app on v0.263.0), and a run the watch records that fills its run card with nothing tapped, its fields as D292 rules.
One run did both, on Mario's pick ("One run"): the phone recorded it from the run card's Record run and its file was
shared, then deleted with no Save, so the card was left for the watch.

- **The run.** One road run of about 25 minutes with no pause, on IA Next 0.263.0 (141) from TestFlight, the phone in a
  pocket, the Pace 4 started and stopped with it. A run card whose dose is time.
- **The files.** The recorder's GPX, shared from the phone by AirDrop into the worktree's gitignored `temp/`; it is not
  committed (a track shows where a run starts and ends). The watch's numbers are COROS's own records of the run, read
  through the connector, read only: its distance and mile laps from the lap data, its time, cadence and climb from the
  activity detail. No watch file was downloaded.
- **The script.** `node tests/measure/gps-recording_first-run.mjs <run.gpx> 3346.16 25:11 148 2 9 718.43,736.70`, the
  same script and the same watch fields as today's app's run, so the two read alike. `gps-recording_watch-compare.js`,
  which the gate names, needs the watch's FIT file, a download from COROS; the connector's records answer the same
  question without one, as they did for today's app.

## The fixes
- 1509 fixes over 25:09 from Start, 1 segment; seconds between fixes: 1 s ×1508.
- Accuracy: median 2.6 m, worst 4.7 m; worse than 10 m: 0; worse than 50 m: 0.

## Distance
- The watch: 3346.16 m in 25:11. The phone recorded 25:09.
- The recorder (the 10 m rule, as the screen counted): 3340.7 m, -0.16% against the watch.
- Every fix joined (the count before v0.263.0): 3410.9 m, +1.93%.
- Splits: mile 1 11:59, mile 2 12:15.
- Against the watch's mile laps: mile 1: phone 11:59, watch 11:58 (+0.8 s); ended +0.8 s from the watch's; mile 2: phone 12:15, watch 12:17 (-2.0 s); ended -1.1 s from the watch's.

## Steps and cadence
- The phone: 3675 steps, 146.2 steps a minute over 25:09 moving.
- The watch: 148 steps a minute (147.5 to 148.5) over 25:11, so 3715 to 3740 steps; the phone's 3675 is -1.40% against the middle.

## Climb
- The watch: 2 m up, 9 m down (net -7 m).
- The recorder (the barometer on the 2 m turn band, as the screen counted): 3.3 m up, 7.8 m down; split net climb +0.6, -4.1 m.
- The barometer on a 3 m band: 0.0 m up, 4.5 m down.
- The barometer on a 4 m band: 0.0 m up, 4.5 m down.
- The barometer on a 5 m band: 0.0 m up, 0.0 m down.
- The barometer on a 6 m band: 0.0 m up, 0.0 m down.
- GPS altitude on a 2 m band: 47.1 m up, 48.2 m down.
- GPS altitude on a 5 m band: 13.3 m up, 14.4 m down.
- The barometer held to GPS altitude over 2 min, on the 2 m band: 6.5 m up, 7.6 m down.
- The barometer held to GPS altitude over 5 min, on the 2 m band: 6.6 m up, 8.2 m down.
- The barometer held to GPS altitude over 10 min, on the 2 m band: 6.6 m up, 8.6 m down.
- The barometer held to GPS altitude over 20 min, on the 2 m band: 6.3 m up, 8.8 m down.
- The barometer against its own 10 s mean: median 0.06 m, worst 0.40 m.
- Where each stood from Start, in m: 5 min: barometer 0.9, GPS 2.2; 10 min: barometer 0.5, GPS 2.3; 15 min: barometer 0.6, GPS 2.0; 20 min: barometer 0.0, GPS 1.6; 25 min: barometer -4.3, GPS 0.0.

## The step counter and the barometer through the run
- The step counter: first reading 13 s after Start, 586 values, the longest wait for a new one 4 s; seconds between new values: 2 s ×306, 3 s ×233, 4 s ×46.
- The barometer: first reading 2 s after Start, 1176 values, the longest wait for a new one 6 s; seconds between new values: 1 s ×927, 2 s ×187, 3 s ×45, 4 s ×10, 5 s ×5, 6 s ×1.

## Beside today's app (`gps-recording_first-run.md`)

| | Today's app, v0.263.0 | IA Next 141 |
|---|---|---|
| Fixes | 1 a second, none missed; median 2.4 m, worst 5.8 m | 1 a second, none missed; median 2.6 m, worst 4.7 m |
| Distance by the 10 m rule, against the watch | +0.02% | -0.16% |
| Every fix joined, against the watch | +2.16% | +1.93% |
| Widest gap at a mile's end, against the watch's laps | 12.7 s | 1.1 s |
| Steps, against the middle of the watch's range | -0.36% | -1.40% |
| Longest wait for a new step total / barometer value | 5 s / 7 s | 4 s / 6 s |

**Read: no worse.** The two apps ask iOS for the same thing: `IAGps.swift` in `frontends/native/modules/ia-gps/ios/`
and in `frontends/app/plugins-src/ia-gps/src/ios/` set the same accuracy, filter, activity type and pause rule, start
the step counter from the run's start and the barometer the same way, and both count with `core/src/gps`. What differs
between the columns is two runs, not two apps. Distance stays inside a fifth of a percent of the watch, which is itself
GPS on a wrist, and the miles end closer to the watch's than today's app's did. The step count reads further under the
watch on this slower, shorter run; the counter starts from the run's start (`startUpdates(from:)`), so its first reading
at 13 s loses no steps, and the count is the phone's own sensor. The climb reads close to the watch's on a flat run,
which says little about the drift the first run showed (D296, held for more runs).

## The run card the watch filled (IA Next 141, Mario's screenshot)
- The card read done with nothing tapped: the hand log's row, its miles, time and pace, and **From your watch** under
  it.
- Its miles equal the watch's to the hundredth (3346.16 m is 2.08 mi). Its time is 2 s over the watch's workout time:
  Health holds the workout's total time, start to stop, which the watch's own record gives 2 s longer than its workout
  time on this run (`docs/decisions/watch-import.md`, the paused run seen). The pace follows from the two.
- The fields are a time dose's, as D292 item 3 rules them: `run_mins` and `run_dist`, no effort, no note, no status.
