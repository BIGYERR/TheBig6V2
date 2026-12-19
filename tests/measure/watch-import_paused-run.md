# Watch import: a run paused on the watch (measure, Post-v1.3.0, `chat/paused-run`, 2026-12-15)

The question (handoff section 12, KNOWN BUG; `docs/decisions/watch-import.md`, the paused run seen): a run paused on
the watch comes into The Asylum with the pause counted in its time. What Apple Health holds for a paused workout,
what the import reads and who reads that time after it, and how many of Mario's runs a fix would change. No ruling
here; the ruling is D353 in `docs/decisions/watch-import.md`.

## A. What Health holds for a paused workout (the simulator, iOS 26.5, iPhone 17 Pro)

**How it was read.** A look build, never committed: a temporary Swift function in `modules/ia-spike` and a
temporary launch hook in the Expo app (both texts in section F) wrote three runs into the simulator's Health as
The Asylum. Each is 10 minutes and 1,600 m, a 3 minute pause, then 10 minutes and 1,600 m: 1,380 s elapsed, 1,200 s
moving, 3,200 m. Each was then read back through the package the app reads Health with
(`@kingstinct/react-native-healthkit` 16.2.0) and through the app's own reader (`healthOver(...).runs`,
`src/watch-import/health-bridge.ts`). A second launch read them again and deleted them.

| Run | How it was written | Health's `duration` | end − start | events | route | distance entries | the app's reader today |
|---|---|---|---|---|---|---|---|
| A | Apple's `HKWorkoutBuilder`, a pause and a resume event (how an Apple Watch app saves a run) | 1,200 s | 1,380 s | pause at +600 s, resume at +780 s | none | 2 written | **1,200 s** |
| B | the older `HKWorkout` init, handed the same two events | 1,200 s | 1,380 s | the same two | none | 2 written | **1,200 s** |
| C | the older init with no events: the duration start to end, a distance entry a minute while moving, a route point every 5 s while moving | 1,380 s | 1,380 s | none | 242 points, one gap of 180 s, 1,200 s between the rest | 20 written, 60 s each | **1,380 s** |

1. **A workout that carries its pause events is already right.** Health takes the pause out of its own duration
   (A and B, 1,200 of 1,380 s), and the import reads that duration: no bug for any watch app that writes its pauses
   as events.
2. **A workout with no events holds the elapsed time as its duration** (C), and the import reads it: the bug,
   reproduced on the simulator. Mario's phone shows the same of a COROS run (the paused run seen, 2026-12-05: Fitness
   shows one time, the elapsed one, and Fitness shows a second line only when a workout's duration and its span
   differ). So COROS writes no pause events, or writes its duration by hand; either way the duration holds the pause.
3. **Where the pause still shows when there are no events.** In C's route, as a gap between two points (180 s, the
   pause exactly; the steps between the other points add up to 1,200 s, the moving time). And between C's distance
   entries, as a stretch no entry covers (the entries' own spans add up to the moving time).
4. **A finding beside the question: the reader's window drops an entry at the edge.** Asked with
   `strictStartDate` and `strictEndDate` over the workout's start and end, as `distanceOf` asks for the third
   source of a distance, the package handed back 1 of A's 2 entries, 1 of B's 2 and 19 of C's 20. One entry that
   touches an edge of the workout is lost. Today this reaches a run only when its workout carries no distance and no
   statistic (the third source), which neither COROS nor the probe's runs hit: A, B and C each read 3,200 m from the
   workout itself.
5. **Not measured on the simulator, and not measurable there: what COROS writes.** COROS's own page (D292
   Amendment 1, the measure) lists walking and running distance among the types it writes and lists no route; how
   finely it writes those entries, and whether it writes a route at all, is seen only in Mario's Health. That is the
   premise D353 rests on, and it is read before the build (D353, the build's first step).

## B. What the import reads, and every reader of that time

The time enters at one line: `runOf` takes `w.duration.quantity` as `seconds`
(`frontends/native/src/watch-import/health-bridge.ts`). From there:

| Where | What it holds or reads | File |
|---|---|---|
| Two runs on one date | the seconds added (`watchSum`) | `core/src/watch/import.ts` |
| The run card | `run_mins` (a dose by time or distance) and `run_pace` (every dose) from `runLogFields(seconds, metres, dose)`; the function's own parameter is named `movingS` | `core/src/gps/run-log.ts`, `core/src/watch/import.ts` `watchFields` |
| A rest day | `restLog.run.mins` (`watchRest`) | `core/src/watch/import.ts` |
| The import's record | `seconds`, kept in `ia_watch` for the newest 30 imports; Your watch's line shows it as the run's time; a second run of the date adds to it | `frontends/native/src/watch-import/watch-store.ts`, `your-watch-model.ts`, `watch-rules.ts` |
| This Week's card row and the sheet | `run_dist`, `run_mins`, `run_pace` as logged; a rest day's line leads with its minutes | `frontends/native/src/this-week/week-view-model.ts`, `week-readers.ts` `restLogLines`, `src/day-detail/` |
| Progress | the recovery pace chart (`recoveryPaceByWeek`), pace by kind of run (`runPacesByClass`), the easy pace by week (`easyPaceByWeek`), and the easy runs held to their ceiling (`easyVsPrescribed`), each from `run_pace`; the miles and the longest run read the distance alone and do not move | `core/src/engine/state-progress.ts`, `frontends/native/src/progress/progress-readers.ts` |
| The mile nudge (D274) | `loggedPace` = `run_mins` × 60 ÷ `run_dist`; two easy runs in a row a 30 s row or more slower than the plan offer a slower mile, pre-filled from the slower run | `frontends/native/src/mile-nudge/mile-nudge-model.ts` |
| The wizard's seed | the average recovery pace of the last 21 days (three runs or more) pre-fills a new program's mile (`seedFromStoredPrograms`) | `core/src/engine/state-progress.ts`, `frontends/native/src/wizard/wizard-screen.ts` |

A rest day's run has no pace, so Progress's pace readers, the nudge and the seed are blind to it; its minutes show on
the day's line alone. The engine never reads a logged time: nothing a program prescribes moves on it except through
the athlete's own tap on the nudge's offer, or a new program's mile pre-filled by the seed.

**The size of the error.** A pause of p seconds over d miles slows the logged pace by p ÷ d seconds a mile. Two
minutes over two miles is a minute a mile: twice the nudge's 30 s row, so one paused easy run is half of what it
takes to offer the athlete a slower mile on a run he ran on plan.

## C. How many of Mario's runs a fix would change (counts only)

- **His backup.** The newest backup on this Mac is the old app's file of the cutover morning (format 1, version
  0.263.0, 36 keys). It holds no `ia_watch`: the imports were made in IA Next's own store, which the cutover did not
  carry. So it names no imported run, and nothing was counted from it.
- **COROS's own record** (read only, through the connector): every run from 1 November to 15 December, 16 runs.
  COROS gives each its workout time (the pause out) and its span, end − start (the pause in):
  - 1 run has a pause of more than a minute (the run Mario reported);
  - 6 differ by 1 to 4 seconds;
  - 9 are equal to the second.
- **Imported, as far as the record shows:** the read went live in IA Next (build 139) after the first 13 of those
  16 runs. Of the 3 after it, one is the paused run (it filled a rest day in IA Next), one differs by 2 s (the run
  card phase 4's gate saw, "2 s over") and one by 4 s. A fix would change the paused run's time by its pause and the
  other two by their seconds at most, as far as Health shows those seconds. The first two sit in IA Next's store,
  which nothing reads now; a fix rewrites no stored entry (D353), so it changes none of the three after the fact,
  and changes every paused run imported after it ships.

## D. What this measure did not settle

- **What COROS writes to Health with a run:** a route or not, and its distance entries' size (one for the whole
  run, one a kilometre, one a minute). Only his Health holds it. A Health export (Health, his picture, Export All
  Health Data) is one file that answers it for all 16 runs: per run, the events, the route's points and their
  gaps, and every COROS distance entry with its start and end. Read in the scratchpad, counts only into the repo.
- **What Garmin Connect writes** (D292 Amendment 3 amended, `chat/all-watches`, not landed): nobody here has a
  Garmin. An Apple Watch writes its pauses as events (run A), so it is right today.

## D2. What COROS writes, read from Mario's Health export (2026-12-16, D353's first step)

Mario's Health export (Health, Export All Health Data, 2026-12-16), copied into the scratchpad, read there by a
script of the scratchpad (`xml.etree` over `export.xml`), and deleted after. Counts only here.

- **The export holds no route at all:** no `workout-routes` folder, and no COROS workout names a route.
- **COROS's running workouts in Health: 14** (COROS's own record holds 16 over the same weeks; the 2 not in Health
  are among the earliest). **Every one** has:
  - **0 events;**
  - **0 routes;**
  - **1 walking and running distance entry from COROS, spanning the workout from its start to its end** (14 of 14);
  - **a duration equal to its end less its start, to the second** (14 of 14).
- **The paused run** (COROS: its workout time more than a minute under its total time): Health's duration equals its whole span; its
  one distance entry spans the whole run; COROS's heart rate is one reading a minute, 22 readings, the 21 steps
  between them 60 s each, through the pause as through the rest. An unpaused run of the same weeks reads the same
  way (25 readings, every step 60 s).
- **Nothing else from COROS inside the paused run:** the other entries in its window are the phone's own (steps,
  distance, energy, walking speed), two or fewer of each, none of them finer than the run's minutes.

**Read: Health holds no trace of a COROS pause.** None of D353's three sources answers for a COROS run: (a) no
events, (b) no route, (c) one entry for the whole run. D353 as ruled would read every COROS run as today. Its
premise is refuted for COROS (standing ruling 7): the ruling goes back to coach before any build.

## E. The simulator, put back

- **Health:** the probe's 3 workouts, 24 distance entries and 1 route were deleted by the probe's second launch (a
  delete of every workout, distance entry and route whose source is The Asylum); a read after it found none. The
  window held no other running workout. The Asylum keeps a Health permission to write the three types on this
  simulator, as IA Next kept its read permission before it.
- **The app's data:** saved aside before the first build (the container's `Documents` and `Library`, tar sha256
  `a914bdf0d57e…2fc2047be7`, 22 files); the app on the simulator was the old app (1.1.1, `Library/WebKit` alone,
  no SQLite store). The build installed the Expo app over it (the old app's sources are gone since v1.3.0, so it
  cannot be put back), and the saved files were copied back after the last build, the app stopped and the
  container's `Documents` and `Library` cleared first: 22 files, and the list of their sha256 hashes reads
  `f7623d97be11…cb51fb56` before and after, file for file the same. The app was not launched again.
- **The code:** the two edits were taken out and the app built once more before the simulator was left as the code
  (`git status` clean under `frontends/native`).

## F. The probe's two texts (never committed as code)

`modules/ia-spike/ios/IASpikeModule.swift`, three functions added beside `answer`: `probeAllow` (iOS's sheet for
writing and reading workouts, walking and running distance and routes), `probeWrite(t0)` (runs A, B and C an hour
apart from yesterday 06:00) and `probeDelete` (every workout, distance entry and route whose source is the app).
Run A: `HKWorkoutBuilder` (running, outdoor), `beginCollection`, two `HKQuantitySample`s of 1,600 m over
[0, 600] and [780, 1380] s, `addWorkoutEvents` pause at 600 and resume at 780 (zero length), `endCollection` at
1,380, `finishWorkout`. Run B: `HKWorkout(activityType:start:end:workoutEvents:totalEnergyBurned:totalDistance:metadata:)`
with the same events and 3,200 m, saved, and the two samples added to it. Run C: the same init with no events, 20
samples of 160 m a minute over [0, 600] and [780, 1380] s, and an `HKWorkoutRouteBuilder` route of a `CLLocation`
every 5 s over the same stretches (242 points), finished with the workout.

`src/pause-probe.ts`, called once from `index.ts` at launch: asks `probeAllow`; reads the running workouts from
yesterday 05:00 to 11:00; writes A, B and C when none of the app's own is there; for each of the app's workouts
writes its span, `duration`, `totalDistance`, `events`, `activities`, `metadata`, each route's points and the gaps
over 10 s between them, the app's walking and running distance entries inside the workout (strict at both edges,
as `distanceOf` asks) with their metres and their spans added, and `getStatistic`; then the app's own
`healthOver(kit).runs` over the window; on a launch that found its runs already there, deletes them and reads again.
Each launch appends to `Documents/pause-probe.txt` in the app's container, read with `simctl get_app_container`.

## G. The way to COROS's moving time: COROS's own record (2026-12-16, after D353's refutation)

Mario, on the refutation: "Yeah go ahead" (look into the sign in to COROS). Read from COROS's public pages and its
sign in metadata, nothing registered, nothing signed in.

- **COROS's own record holds the moving time, per run.** `querySportRecords` (the connector, read only) returns
  each run's duration as its workout time, the pause out: the paused run reads its workout time, not its span; with
  it, `startTimestamp` and `endTimestamp`, whose difference is the total time. One call answers every run of a date
  range.
- **It matches Health's runs.** For all 14 COROS runs in Mario's Health export, COROS's total time equals Health's
  duration to the second, and COROS's start lies within 2 minutes of Health's (the export, section D2; the match
  read in the scratchpad, counts only).
- **The access is self serve.** COROS's "Connect Your Data" (support.coros.com, updated 2026-11-24): an app "that
  connects to COROS" builds on OAuth 2.0, "Self-service, no application required". "Build on COROS MCP" (updated
  2026-11-13): the app's user "clicks Connect COROS", signs in to COROS and authorizes the app; "Your app reads
  training data"; access "scoped to the authorizing user only"; no push, so the app polls. Its limits name "No
  two-way activity sync (COROS to your platform requires Partner API)": reading a run's time into a log reads one
  field of the user's own record, which the page's "reads training data" covers; COROS has not been asked (D292
  call 4, kept: ask COROS before any athlete but Mario uses it).
- **The sign in, as the server publishes it** (`https://mcp.coros.com/.well-known/openid-configuration`, served by
  `mcpus.coros.com`, read 2026-12-16): authorization code with PKCE (S256), **and the device authorization grant**
  (`/oauth2/device_authorization`, grant `urn:ietf:params:oauth:grant-type:device_code`), dynamic client
  registration (`/connect/register`), a public client (`none` among the token endpoint's methods), scopes `openid`,
  `mcp.tools`, `offline_access`, refresh and revocation. **The device grant answers D292's open point (a):** the
  app needs no redirect it must catch; it shows the athlete COROS's page and a code, the athlete approves in
  Safari, and the app asks the token endpoint until it is granted. Tokens: 30 days, refresh 180 days, rolling
  (COROS-MCP FAQ).
- **Not proved:** that COROS's registration and device grant answer an app of ours end to end (a client registered,
  a code approved, a token granted, one `querySportRecords` read through the MCP endpoint by plain HTTP). That needs
  a client registered at COROS and Mario's own approval on COROS's page; it is asked of him before it is done.

## H. COROS's sign in tried at its servers (2026-12-16, on Mario's "yeah go ahead")

A scratch script (never committed) registered test clients at `https://mcpus.coros.com/connect/register` as a public
client (`token_endpoint_auth_method: none`), named "Iron Asylum test". Nobody signed in to them, no token was
granted, and no data was read through them.

| Asked | COROS's answer |
|---|---|
| no return address | 400, "redirect_uris cannot be null" |
| the app's own scheme, `com.bigyerr.ironasylum:/oauth/coros` | 400, `invalid_redirect_uri` |
| a loopback address, `http://127.0.0.1/callback` | 201, registered |
| a web address, `https://bigyerr.github.io/TheBig6V2/oauth/coros` | 201, registered |
| the grants asked: code, device code, refresh | granted: code and refresh only |
| the device grant on a registered client | 401 |
| COROS's authorize page for a registered client, PKCE S256 | 302 to COROS's own sign in page |

- **Read:** an app of ours signs in by the browser sign in with PKCE, never the device grant, and COROS hands the
  sign in back to a web address, not to the app's own scheme. The app catches it through a page at that address that
  hands it on to the app (iOS's sign in sheet watches for the app's scheme). The end to end sign in itself was not
  run here: the connector this session reads COROS through signs in by the same flow, and the build signs in on the
  simulator with Mario's own hands before it writes the read (D354, the build's first steps).
- **Left at COROS:** the two clients registered (201). COROS's registration hands back no address to delete a
  client (no `registration_client_uri`), so they stay registered, with no user and no token.

## I. Which watches, and what each gives (2026-12-19, on Mario's ask that the fix be broad)

Read from the watch makers' and third parties' public pages (web search, 2026-12-19); nothing of a Garmin, Polar or
Suunto run was seen here.

| Watch | On the pick (D292 Amendment 3) | Pauses in Health | An app may read the maker's account |
|---|---|---|---|
| Apple Watch | yes | yes, as events; the duration leaves them out (section A, run A) | not needed |
| COROS | yes | no (section D2) | yes, self serve, by the athlete's sign in (sections G, H) |
| Garmin | yes | not measured; pages read say Garmin Connect writes the duration and distance and keeps the route | no: the Connect Developer Program takes approved businesses |
| Polar | no | not measured | yes, AccessLink is self serve |
| Suunto | no | not measured | partners only |

Samsung and Pixel watches do not pair with an iPhone. The pages read for Garmin disagree on its routes, and none says
how it writes a pause; a Garmin owner's Health export answers it.
