# Watch import: a run the watch records lands in the run log by itself

## D292 P-WATCHIMPORT: a run the COROS watch records fills its run card, with nothing to tap (proposed 2026-11-15, awaiting Mario)

- **Date:** 2026-11-15, Post-v0.262.4. **Ruled by:** the main session in the coach hat, on its own measure below.
  Awaiting Mario on the four calls at the end. **Asked by:** Mario, relayed by the session that started this one: runs
  recorded on the COROS Pace 4 land in the app by themselves, so he can run with the watch alone and leave the phone at
  home. This is stage 5 of D267's list ("COROS: watch runs into the card"), brought forward. **Bump:** none now (a
  measure and a ruling, no build). As ruled, the build touches the Expo app and core and leaves the page and
  `ia-version` where they are, so it would be a `Post-v` pass (CLAUDE.md, Versioning); Mario confirms at the build.
  **Shipped:** not built.

### The measure (2026-11-15, on v0.262.4)

1. **COROS's self serve access, read from COROS's own pages.**
   - **Connect Your Data** (support.coros.com, article 53181260265492, "updated 2 months ago"): three paths. An AI
     assistant through COROS's connector; an app that lets each user connect by OAuth 2.0, "Self-service, no
     application required", 22 data fields; and the Partner API for platforms (multi user credentials, webhooks, two
     way sync, by application and review).
   - **Build on COROS MCP** (article 53181619102996): implement OAuth 2.0 against the MCP endpoint
     `https://mcp.coros.com/mcp`; "All data access is scoped to the authorizing user only (single-user)"; the app reads
     training data and writes workout plans. Its limitations, verbatim in substance: single user access only; no
     webhook push ("your app polls the MCP"); no GPX route import or export; no two way activity sync ("COROS to your
     platform requires Partner API").
   - **Connect Your COROS to AI** (article 50841795180948): what the MCP reads as of September 2026: activity records,
     laps and segments, workout feedback and notes, FIT files with GPS "capped at 50 file requests per day", health,
     fitness and profile data; workouts and plans written to the watch's library (4 to 16 week plans, a start date up
     to 14 days out; deleting only in the COROS app).
   - **Partner API Access** (article 53181766856724), for comparison: workout summaries pushed to a webhook "within ~5
     minutes", two way sync, 1,000 calls a minute, `getWorkoutRecords` 30 days a call and 3 months back; by email
     application to COROS with a company and its redirect URIs.
   - **The GitHub COROS links** (`coroslab/COROS-MCP`, last commit 2026-10-29). The FAQ: access tokens last 30 days,
     refresh tokens 180 days, and each refresh issues a new refresh token, so the 180 days roll; file downloads and
     download links share 50 files per fixed 24 hour window; regional URLs `mcpus`, `mcpeu` and `mcpcn` behind the one
     endpoint. The tool guide: `querySportRecords` (filters by date, sport code, distance, duration, pace and place;
     returns date, sport, place, distance, duration, pace, the activity id and its start and end; 7 days and 20 records
     by default), `getActivityDetail`, `queryActivityLapData` (laps with distance in cm, time and pace in seconds),
     `downloadActivityFitFiles` and `queryActivityFitFileDownloadUrls` (5 files a call, at most 10). The changelog:
     `analyzeActivityDetail` removed 2026-10-23; GPX and KML route import added 2026-10-29, so the help page's "No GPX
     route import/export" is older than the tool.
   - **The OAuth flow as the server publishes it** (`https://mcp.coros.com/.well-known/openid-configuration` and
     `/.well-known/oauth-protected-resource`, read 2026-11-15; this request was routed to `https://mcpus.coros.com`):
     authorization code with PKCE (`S256` only), dynamic client registration (`/connect/register`), `none` among the
     token endpoint's auth methods (a public client, with no client secret), scopes `openid`, `mcp.tools` and
     `offline_access`, a refresh grant and a revocation endpoint. COROS's own login helper in that repo registers itself
     exactly so: `token_endpoint_auth_method: none`, grants `authorization_code` and `refresh_token`, a loopback
     redirect on `127.0.0.1`, and the MCP URL as the `resource`.
   - **One read call** (`querySportRecords`, run codes 100 to 103, a two week window): 3 runs, answered as text,
     not JSON. Each record carries the sport, the date, a place name, start coordinates, `startTimestamp` and
     `endTimestamp` (Unix seconds), the duration, the distance in km to two places, the average pace per km, average
     heart rate, calories, the activity id and the sport code. On each of the 3, end minus start was within 1 s of
     the duration. No date, total, place, coordinate, heart rate or activity id of his goes into the repo (CLAUDE.md,
     Security: his own data reaches a tracked file as counts only).
   - **Not confirmed:** (a) whether dynamic registration takes an iPhone app's own redirect (a custom scheme or a
     universal link); COROS's helper uses a loopback port, which an iPhone app cannot listen on; (b) the call rate a
     self serve client may make (the MCP pages give none); (c) whether a tool's answer carries structured content
     beside its text; (d) whether COROS counts reading records into another app's log as the "two way activity sync"
     it keeps for partners, while the same page says the app "reads training data"; (e) why `getActivityDetail` and
     `queryActivityLapData` refused twice on 2026-11-15 with "anomalies detected" (this session did not call them
     again, and the import needs neither); (f) whether a record's duration is the timer time (pauses out) or the
     elapsed time: on three runs with no pause the two cannot differ.

2. **Where the token can live.**
   - **The backend today** (`backend/server/`, 9 files, 1,072 lines): the public API is `POST /api/heartbeat` and
     `POST /api/bye`, a device id the server hands any caller, with no identity behind it; the staff admin behind
     `ADMIN_USER` and `ADMIN_PASSWORD`, its sessions held in memory. Devices live in memory with an optional JSON file,
     which `backend/.env.example` says to leave empty on Heroku because the dyno's disk resets on every restart. There
     is no database, no user account, no scheduler or worker, and no call out to any service; no file under
     `frontends/app/src` or `frontends/native/src` calls the API.
   - **To hold a token there** the backend would need an account for each athlete, a database (a Heroku add-on),
     tokens encrypted at rest under a key in a config var, a poller (a scheduler add-on or a worker dyno) and an
     authenticated API for the phone, all in a public repo that bots clone.
   - **COROS's flow needs no backend secret.** It is a public client with PKCE: there is no client secret to keep. The
     one secret is the athlete's own access and refresh token, granted at run time by his own sign in and never built
     into the bundle, which iOS keeps in the Keychain. That is the standard shape for a phone app (OAuth 2.0 for Native
     Apps, RFC 8252). CLAUDE.md's Security section says the page and the iOS app cannot keep a secret; what it guards
     against is a key built into `index.html` or the bundle, which every copy carries. A token one person's sign in
     grants to one phone is not that, but the wording does not say so (call 1).
   - **The log lives on the phone and nowhere else** (`ia_logs_<program>` in the app's store). A server that polled
     COROS could only hold a run until the phone opened and wrote it, so the phone has to open either way.

3. **How a COROS run matches a day.**
   - The log is keyed by program week and day (`w<week>_<day>`, `core/src/domain/log.ts`), not by date.
     `dayDateFor(week, day)` (`popups-streaks-reminders.ts`) puts each week and day on a local date counted from the
     Monday of the program's start date; the import runs it backwards. For a program started on Wednesday 2026-09-09
     (its Monday 2026-09-07), 2026-11-20 is 74 days on: week 11, offset 4, `w11_fri`. A date before the start
     (`dayBeforeStart`) or past the last week has no card.
   - **The date is the phone's, never UTC.** In November a run that starts after 19:00 EST is already the next day in
     UTC: one started at 19:30 EST (epoch 1795221000) is 2026-11-21 in UTC and 2026-11-20 on the phone.
   - The run card reads done when the day's entry holds any run field (`cardioLogged`, `week-view-model.ts`), so
     writing the fields is what closes it.
   - **The hand log writes different fields for each dose form** (`cardio-fields-model.ts`): a time dose `run_mins`
     and `run_dist`; a distance dose `run_dist` and `run_mins`; a run with no dose `run_dist` and `run_pace` (m:ss); a
     reps over distance dose `run_reps` and `run_rep_time`; a reps over time dose `run_reps` and `run_dist`. A time or
     distance entry stores no pace: `doseDerived` derives it when it is read. `persistLogFields` rebuilds the entry,
     carries its sets, parked fields and rest record, and stamps `week` and `ts`.
   - **Which runs the watch's totals fit** (`tests/measure/watch-import_run-forms.md`, seven programs): every Recovery
     Run, Long Run (Race Day included), Easy Run and Long Slow Distance is the whole outing. A race plan's Speed Run
     opens the no dose form (miles and pace), and D272 call 2 already records a Speed Run's whole run. HALF_MANNY: all
     56 of its runs are one or the other (27 time, 15 distance, 14 no dose). Three NSW sessions dose a block inside
     the outing: the Short Interval (`reps_dist`, 11 on each test goal program), the Long Interval (`time`, key
     `chi`, its fifteen minutes at tempo pace, 11 on each) and the Benchmark Run (`time`, key `bench`, a timed test, 2
     on run base).
   - **Two runs on one date:** the entry holds one set of run fields a day. **A rest day:** D223's `restLog.run`
     (`mins`, `dist`, `rpe`) is its own record and never touches the session's fields; week miles and Progress sum it
     with the session (D224). **No card:** a lift only day, a ride, swim or row day, a skipped run (D284), a date
     outside the program.

4. **Which frontend.**
   - **Today's app** (Angular in Cordova) holds Record run and the recorder (D272, v0.258.0). Its store is the web
     view's; its plugins are `ia-island` and `ia-gps`, with no Keychain and no system sign in sheet.
   - **The Expo beta** (`frontends/native`) is in phase 3 of the migration. Its This Week draws the run card with Record
     run, but Record run and the hand log are not wired yet (`ThisWeek.tsx`). It writes only its own SQLite copy
     (D289), never today's app's store, so a run it imports reaches Mario's real log at cutover (phase 5).
     `MIGRATION.md` decision 6 (pick: the recorder's stages are built once, in the new app) is not yet answered.

5. **D272's gate and the watch.**
   - D272 call 1 holds Save to the day until the phone passes four laps of a 400 m track within 32 m of 1,600 m, and
     one road run within 2% of the watch. In the road half the watch is the reference. On his road run the phone read
     1.64% long against the watch over the minutes both recorded (measured by the session that started this one,
     2026-11-15; not yet written to `tests/measure/`), so the road half passes. The track half is not run.
   - D267 item 5 judges both devices against the track's 1,600 m, so the track test checks the watch as well.
   - Today the run numbers in Mario's log are the watch's, typed by hand (D267: the FIT reader matched COROS's own
     summary of one of his tempo runs to the metre and second).

### The coaching argument

The prescription owns the fixed dimension and the log captures the free one. Today Mario reads the free one off his
watch and types it in. An import writes those same numbers without the typing; it adds no new source of truth, so it
does not wait on the gate that holds back the phone, whose numbers are new. But the watch's totals are the log's
numbers only when the session is the whole outing. Where the dose is a block inside the run (reps, a tempo block, a
timed test), the outing's numbers put a slower pace against the target, and a Benchmark Run's distance moves the
program's paces: those wait for the laps (stage 4, after D258). The log is the athlete's: what he typed or saved stays.
And it should be quiet: one sign in, then nothing to tap.

### What changes (the Expo app; today's app and the page do not move)

1. **Connect, once.** A **COROS watch** row on the Bugs screen, beside Backup, with **Connect**. It opens COROS's own
   sign in in the system sheet. The app registers itself with COROS as a public client (no secret), signs in with PKCE
   and asks for `openid`, `mcp.tools` and `offline_access`. The access and refresh tokens go to the iOS Keychain and
   nowhere else: never into the app's store, so never into a backup (D287's backup carries every `ia_` key); never
   into the repo, a log line, a test or chat. On return the row reads **Connected. Runs from your watch fill your run
   cards.** **Disconnect** revokes the token at COROS and deletes it from the Keychain. iOS only; the page on Pages
   never offers it.
2. **When it reads.** Each time the app opens or comes back to the front, and not again within 15 minutes (a pacing
   choice: COROS gives self serve clients no rate). It asks `querySportRecords` for outdoor, trail and track runs
   (codes 100, 102 and 103) from the day before its last read to today, and never for a day before the day Mario
   connected: nothing already in his history is filled in after the fact. No FIT file in the normal path, so the 50 a
   day are untouched.
3. **Where a run goes.** Its day is the phone's local date of its start, as week and day of the active program.
   - **A training day whose run is a whole outing** (a Recovery Run, a Long Run of any kind including Race Day, an Easy
     Run, a Long Slow Distance) **or a race plan's Speed Run**, with no run field logged and the run not skipped,
     takes the fields its own hand log form writes and nothing else: a time dose `run_mins` and `run_dist`; a distance
     dose `run_dist` and `run_mins`; a Speed Run `run_dist` and `run_pace`. `run_mins` is the watch's timer time in
     minutes to two places (D272 item 4 writes the recorder's moving time the same way); `run_dist` is miles to two
     places; a Speed Run's `run_pace` is the watch's average per mile as m:ss. It writes through the writer the hand
     log uses, so the day's first touch is snapshotted as a typed log would be. It writes no effort (D219: untouched
     stores nothing), no note, no status and no skip.
   - **Two or more runs on one date** are one run: times and miles added, the pace from the sums. A watch stopped and
     started again is one run, and the log holds one run a day.
   - **A rest day** takes the run in its own record, `restLog.run` (`mins`, `dist`), when the day holds none yet (D223),
     and never touches the session's fields. A rest day that holds a session moved in by Training anyway? is a training
     day for the rule above.
   - **Not written:** a Short Interval, a Long Interval or a Benchmark Run; any reps dose; a day whose run already holds
     a field (typed, a phone recording saved, an earlier import); a skipped run; a lift only day; a ride, swim or row
     day; a date outside the program; an indoor run (code 101: a treadmill's own display is the truth, and a wrist
     reads it worse).
4. **What it never overwrites:** any run field already in the entry, and any rest record already there. The import
   keeps the ids of the activities it has handled, in the app's store beside the log (ids only), so a run is written
   at most once and a run the athlete clears stays cleared.
5. **What the athlete sees.** The run card closes with its done row as a typed run's (`runLine`: miles, time, pace)
   and a quiet line under it, **From your watch**. A toast the first time the app shows it: **Your run is in.** The
   entry edits on the day sheet like a typed one; an edit drops the line. The COROS row lists the last runs it read
   and where each went: **On your run card.**, **On your rest day.**, or **Not placed.** with its reason in one short
   sentence (**You logged this run already.**, **This session needs its splits.**, **No run on this day.**). When
   COROS refuses or the sign in has lapsed, the row says **Sign in to COROS again.** and nothing pops up; the hand log
   is always there.
6. **First steps of the build, each with Mario's yes where it reaches COROS:** register a client with an app redirect
   and read back whether COROS takes it (not confirmed (a); a client registration is an identity at COROS, so it waits
   on his word); then read one run with a pause to learn whether a record's duration is the timer time (not confirmed
   (f)); if it is the elapsed time, `run_mins` comes from the FIT file's timer total, one of the day's 50.

### Does not change

What any program prescribes (HALF_MANNY and the lattice do not move); the log's fields and their format (an imported
entry is one the hand log could have written); D272's gate, the recorder and its Save; D223 and D224's rest record and
its readers; today's app, the page and the backend; D289 (the beta writes only its own copy).

### Expected values, typed from the arithmetic (for the build's tests)

- `tests/unit/watch-import.test.ts` (`@ia/core`), each failing on v0.262.4 because the module does not exist (`git
  cat-file -e` is the proof):
  - A time dose, 2,700 s and 7.50 km: `run_mins` "45.00", `run_dist` "4.66" (7.50 / 1.609344 = 4.6603), no
    `run_pace`; read back, the pace is 9:39/mi (2,700 / 4.66 = 579.40 s, rounded to 579).
  - A distance dose, 3,725 s and 10.00 km: `run_dist` "6.21" (6.2137), `run_mins` "62.08"; read back 10:00/mi
    (3,724.8 / 6.21 = 599.81 s, 600).
  - A Speed Run, 1,500 s and 4.20 km: `run_dist` "2.61" (2.6098), `run_pace` "9:35" (1,500 / 2.609759 = 574.77 s),
    no `run_mins`.
  - Two runs on one date, 1,500 s with 4.20 km and 2,700 s with 7.50 km, on a time dose: `run_mins` "70.00"
    (4,200 s), `run_dist` "7.27" (11.70 / 1.609344 = 7.2700).
  - The date: start 1795212000 (17:00 EST) is 2026-11-20 in America/New_York and in UTC; start 1795221000 (19:30
    EST) is 2026-11-20 in America/New_York and 2026-11-21 in UTC.
  - The day: a program started 2026-09-09 puts 2026-11-20 on `w11_fri` and 2026-09-08 on no card.
  - Never written: a day holding `run_dist` "5.5" keeps it; a rest day holding `restLog.run` keeps it; a Short
    Interval, a Long Interval, a Benchmark Run and an indoor run write nothing; an activity id already handled
    writes nothing.
- The Expo app's tests: the row's states (not connected, connected, sign in again); after Connect no stored key and no
  backup holds the token.

### The case against

- Until cutover the import lands only in the beta's copy (D289), so Mario keeps typing his runs into today's app, which
  is the thing he asked to stop doing.
- COROS can refuse a call (twice on 2026-11-15), drop a tool (`analyzeActivityDetail`, 2026-10-23), or read polling
  records into another app's log as the sync it keeps for partners. The import then stops quietly and the hand log
  carries on.
- A watch left running writes a long time and a slow pace into the log, which feeds Progress and the next program's
  seed (D267's argument). The athlete sees the numbers on the card and edits them; no filter guesses a bound.
- Adding two runs together slows a day's pace when one was a walk home. The block sessions are excluded, so this
  touches easy and long days only.
- A treadmill day stays typed.
- The phone holds a credential to his COROS data; a lost phone keeps it until Disconnect or a password change at
  COROS.
- With no server, nothing reads COROS while the app is closed and nothing says "your run is in" before he opens it.

### Calls for Mario

1. **The token stays on the phone, in the Keychain, and the backend holds nothing.** Recommended: no secret exists to
   keep (COROS's flow has no client secret), the log is only on the phone, and the backend has no accounts, database
   or poller to build in a public repo. Against: no reading while the app is closed and no push. This reads CLAUDE.md
   Security's "the iOS app cannot keep a secret" as being about what is built into the bundle; the recommended wording
   adds one line: "A token the athlete's own sign in grants at run time lives in the iOS Keychain, never in the
   bundle, the store, a backup or the repo."
2. **Built once, in the Expo app, after its run card logs (phase 3).** Recommended: it is the app the recorder's later
   stages are built in (`MIGRATION.md` decision 6's pick), and it reaches the real log at cutover. Against: no watch
   runs in the real log until then; the other road is a Keychain plugin and a sign in sheet in today's Cordova app,
   built twice.
3. **No gate on watch data.** Recommended: the watch is the reference the gate measures the phone against, and its
   numbers are already the ones in the log, typed. If the track test reads the watch more than 2% off 1,600 m, the
   import comes back to coach. Against: the watch has not passed the track test either.
4. **Before any athlete but Mario uses it, ask COROS.** Recommended: at phase 6 (the App Store), Mario writes to COROS's
   API address to confirm that reading records into the log is within the self serve terms, or applies for Partner
   access. One athlete reading his own data is what the self serve page describes. Against: the build rests on a
   reading of COROS's terms that COROS could refuse later.

## D292 Amendment 1: three routes measured; Apple Health first, COROS's MCP if Health lacks the distance, never Strava (proposed 2026-11-15, awaiting Mario)

- **Date:** 2026-11-15, Post-v0.262.4, the same day as D292 and before Mario answered it. **Ruled by:** the main session
  in the coach hat, on a second measure asked for by the session that started this one: Mario asked how Strava gets his
  runs without checking. Strava does not poll: he links Strava inside the COROS app, and COROS pushes each run to
  Strava when the watch syncs, a partner arrangement The Asylum cannot join (the Partner API asks for an established
  platform and a registered company). No new D-code: the route changes, the rules of what a run fills do not.
  **Amends:** D292's route (items 1, 2 and 6 of What changes) and its calls. **Shipped:** not built.

### The measure (2026-11-15)

1. **Apple Health.**
   - **What COROS writes.** COROS's page "Connecting Apple Health with COROS App" (article 360041549551, "updated 1 year
     ago"): COROS app > Profile > Setting > 3rd Party Apps > Data Sync > Apple Health, and the types it lists are
     cycling distance, heart rate, sleep analysis, steps, swimming distance, and walking and running distance. No
     workout type and no route is listed. COROS's iOS release notes, May 29, 2023 (app V3.0.15): "Your activities
     synced to Apple Health will now differentiate between indoor/outdoor running and cycling", so COROS writes each
     activity as a workout and marks a treadmill run as indoor. **Not confirmed:** whether the workout carries its
     distance (on the workout itself, or only as walking and running distance samples in its window) and whether it
     carries a route. Mario has not yet looked at his last watch run in the Health app.
   - **How the app learns of a new run** (Apple's documentation, read as JSON from developer.apple.com): an
     `HKObserverQuery` on workouts with `enableBackgroundDelivery`. "HealthKit wakes your app whenever a process saves or
     deletes samples of the specified type", at most once per period of the frequency asked for; some types are held to
     hourly (step count on iOS). From iOS 15 the app needs the entitlement
     `com.apple.developer.healthkit.background-delivery`, or the call fails with `errorAuthorizationDenied`. Background
     delivery does not run on the simulator; it is tested on a phone. The observer must be set up at launch and must
     call its completion handler, or HealthKit retries with a growing delay.
   - **What each app would need.**
     - **The Expo beta:** a HealthKit module. `@kingstinct/react-native-healthkit` 16.2.0 (MIT, published 2026-10-12)
       asks for React 19 or later, React Native 0.79 or later and `react-native-nitro-modules` 0.35 or later; the beta
       has React 19.3.0 and React Native 0.88.1, and no nitro modules yet. Its Expo config plugin writes
       `NSHealthShareUsageDescription` and, with `background: true`, the background delivery entitlement, on prebuild.
       None of `expo-secure-store`, `expo-auth-session` or `expo-web-browser` is needed on this route (D292's COROS
       route needed a sign in sheet and the Keychain).
     - **Today's Cordova app:** a new Swift plugin of its own, in the shape of `ia-gps`, its entitlements and usage
       string through `config.xml`. Neither app holds any HealthKit code today (0 files under `frontends/app/config.xml`,
       `plugins-src`, `frontends/native/app.config.js`, `modules` or `targets` name HealthKit).
     - **Signing (CLAUDE.md, Native):** both apps' App IDs carry no capability today (the beta's README, part 3: "Tick
       no capability"). HealthKit is a capability, so Mario ticks HealthKit on the App ID at developer.apple.com, makes
       the app's App Store profile again and replaces its repository secret: `IOS_PROFILE_NEXT_APP` for the beta,
       `IOS_PROFILE_APP` for today's app. The widget's profile does not change. Only Mario does this, as with every
       secret. Neither signing script reads entitlements (`frontends/native/scripts/ios.mjs`,
       `frontends/app/scripts/signing.mjs` check the profile's app id, team and dates), so a profile without HealthKit
       fails at Xcode's archive, naming it. **Not confirmed:** whether background delivery needs anything at the App ID
       beyond the HealthKit capability; the build reads the new profile's entitlements before it trusts it.
   - **No token, no server, no COROS terms.** The app reads what iOS's Health store holds, by the athlete's permission
     on iOS's own sheet. It reads any watch that writes workouts to Health (Garmin through Garmin Connect, an Apple
     Watch, COROS), each with its source app named on the workout.
   - **What Health hides.** iOS does not tell an app whether its read permission was refused; a refused read looks like
     an empty store. And Health's data is locked while the phone is locked, so a wake that comes then reads nothing
     until it unlocks.
2. **Strava as the middle.**
   - **The route:** COROS pushes each run to Strava; Strava sends a webhook to a server registered with it; the server
     reads the run from Strava's API and hands it to the phone.
   - **Strava's API** (developers.strava.com, read 2026-11-15): one webhook subscription per app; Strava checks the
     callback with a GET that must answer within 2 seconds, and every event must be answered 200 within 2 seconds,
     with 3 attempts in all. An event carries ids only (`object_type`, `object_id`, `aspect_type`, `owner_id`,
     `event_time`), so the server calls the API for the run. The token exchange and every refresh need the app's
     **client secret**. Access tokens last 6 hours, and each refresh may replace the refresh token. A new app starts in
     Single Player Mode, one athlete, its developer; 10 on request; more only after Strava's review. Rate limits per
     app: 200 requests per 15 minutes and 2,000 a day overall, 100 and 1,000 for reads.
   - **Strava's terms** (API Agreement and API Policy, both effective 2026-06-01): Strava Data may be "displayed or
     disclosed in your Developer Application only to that user"; "You may not retain Strava Data in your cache for
     longer than seven (7) days" (§6.2); revoking access, a request, or leaving the API obliges deletion of Strava Data
     and personal data derived from it within 30 days (§7.4); runs deleted on Strava must disappear within 48 hours
     (§6.3); no use "in any manner that is competitive to Strava" (§5.2); and no use of Strava Data or data derived from
     it with AI (§5.3). Whether a time and distance copied into a training log is "Strava Data" under §6.2 the policy
     does not say; §7.4 names derived personal data outright.
   - **The cost here:** the backend has none of it (D292's measure: no accounts, no database, no scheduler, no call
     out). It would need the client secret as a config var, the webhook endpoint, an account and a stored token per
     athlete in a database, and a way to hand runs to the phone. And Mario's log would hold runs it must delete if
     Strava access ever ends.
3. **COROS's MCP** is D292 as measured: the phone polls when it opens, a public client with PKCE, the athlete's token
   in the Keychain, no server, and an open question about COROS's self serve terms (D292 call 4).

### The coaching argument

All three routes deliver the same two numbers, the run's time and distance on its date, and D292's rules about which
day takes them stand for every one. What differs is what each route costs and what it can take back. Health costs no
server and no credential, owes nothing to any service's terms, and works for any watch; it only has to hold the run's
distance. COROS's MCP is the fallback: it holds the distance to ten metres, at the price of a token on the phone and a
term COROS has not confirmed. Strava costs a server the backend does not have and puts the log under terms that can
make it delete the runs it imported. A training log that may have to forget its own history is not the athlete's log.

### What changes in D292

1. **The route is Apple Health**, if Mario's check (call 1) shows his run in Health with its distance. Items 1, 2 and 6
   of D292's What changes become:
   - **Connect, once.** The **Watch runs** row on the Bugs screen, beside Backup, with **Connect Apple Health**. It
     opens iOS's own Health permission sheet asking to read workouts, walking and running distance, and workout routes
     (for stage 3's map; nothing reads them before then). The row then names the source it reads, **COROS** by
     default, from the sources Health holds running workouts from, and reads **Runs from your watch fill your run
     cards.** A workout from any other source (Strava, an Apple Watch, the phone's own recorder) is never read, so
     one run is never imported twice.
   - **When it reads.** Each time the app opens or comes back to the front, and when HealthKit wakes it for a new
     workout (background delivery). It reads running workouts from the chosen source from the day before its last read
     to today, never before the day Mario connected. An indoor workout (Health's indoor mark, which COROS writes) is a
     treadmill run and is not filled, as in D292.
   - **The numbers.** The run's start (`startDate`) dates it on the phone; its time is the workout's duration; its
     distance is the workout's own, or, if COROS writes none on the workout, the walking and running distance samples
     of that source inside the workout's start and end, summed.
   - **First steps of the build:** read one paused run to learn whether COROS writes the duration with the pauses out;
     and compare that run's distance in Health with COROS's own record of it.
     More than 1% apart, and the route comes back to coach.
2. **If Health does not hold the distance**, D292 builds as first ruled, on COROS's MCP, with its calls 1 and 4.
3. **Strava is not built**, now or as a fallback.
4. **D292 stands** on everything else: which runs are filled and with which fields, two runs on one date as one, the
   rest day's record, what is never overwritten, the ids kept so a run is written once, From your watch, and no gate.
   On the Health route the ids kept are the workouts' own.

### Does not change

D292's Does not change, whole. The Expo app is still where it is built (D292 call 2).

### Expected values (for the build's tests), beside D292's

- D292's field values hold for a Health workout of the same duration and distance (2,700 s and 7,500 m on a time dose:
  `run_mins` "45.00", `run_dist` "4.66").
- A workout from a source other than the chosen one writes nothing; an indoor workout writes nothing; a workout with no
  distance of its own and two walking and running distance samples of its source inside its window, 3,000 m and
  4,500 m, writes `run_dist` "4.66".

### The case against

- Health holds what COROS chooses to write, and COROS's own page lists no workout or route type. If a COROS update stops
  writing workouts to Health, runs stop arriving and nothing says why, because a missing write and a refused read both
  look like an empty Health store.
- HealthKit is one more capability: both App IDs change, the profiles are made again by Mario, and phase 6's App Store
  review asks a HealthKit app for a privacy policy.
- The wake is not instant: Health is locked while the phone is, so the run lands once the phone is unlocked or the app
  opens.
- Strava already holds his runs and would serve every watch Strava serves. Turned down for its server and its terms,
  not for its data.

### Calls for Mario (these replace D292's four)

1. **One check, on the phone:** open the Health app, Browse, Activity, Workouts, Show All Data, and open your last run
   with the watch. Does it name COROS as its source and show the distance the watch showed? Is there a map?
   A screenshot answers all three. The ruling turns on the distance; the map only tells stage 3 where its route comes
   from.
2. **The route: Apple Health, with COROS's MCP if the check shows no distance, and never Strava.** Recommended: Health
   needs no server and no token and owes no service's terms, and it reads any watch. Against: one more capability and
   profile to make, and it depends on COROS writing to Health.
3. **Built once, in the Expo app** (D292 call 2, unchanged). Recommended for the same reason; on the Health route Mario
   also ticks HealthKit on the beta's App ID and makes its app profile again at the build.
4. **No gate on watch data** (D292 call 3, unchanged).

## D292 Amendment 2: Health holds nothing from the watch, so one switch and one run decide the route (proposed 2026-11-18, awaiting Mario)

- **Date:** 2026-11-18, Post-v0.263.0. **Ruled by:** the main session in the coach hat, on Mario's answer to
  Amendment 1's call 1. No new D-code. **Amends:** Amendment 1, item 2 and its calls. **Shipped:** not built.
- **Mario's answer (2026-11-18):** the Health app holds neither his last run with the watch nor anything else he recorded
  with the watch, only runs he recorded with a running app on the phone.
- **What that measures.** No COROS workout is in Health at all, not even one without a distance. So the question
  Amendment 1 asked (does COROS's workout carry its distance?) is still open: COROS's sync to Health is not writing,
  most likely because it was never switched on. COROS's own page puts the switch in the COROS app (Profile, Setting,
  3rd Party Apps, Data Sync, Apple Health), where the athlete picks the types to send, and iOS then shows its own sheet
  listing every type COROS asks to write. **Not confirmed:** whether switching it on sends runs recorded before, or only
  runs synced after.
- **What the measure since has added.** D272's track test ran with the watch beside the phone (v0.263.0,
  `tests/measure/gps-recording_track-test.md`): the watch read 1,615.4 m for its session over the 1,600 m of four laps in
  lane 1, +0.96% (1,613.0 m over the run, +0.81%), inside the 2% (32 m) the phone is held to. D292 call 3 held that the
  import comes back to coach if the watch reads more than 2% off; it reads less than half that. No gate on watch data
  now stands on a measure, not only on an argument.
- **The re-ruling.** Amendment 1, item 2, sent the import to COROS's MCP if Health lacked the distance. An empty Health
  says the sync is off, not that COROS writes no distance, so the fallback is not yet earned. Switching the sync on is
  one setting in the COROS app, and the import is not built yet (the beta's Record run opens the hand log until its
  recorder, D294), so finding out costs no build time. The route is settled by two looks, and no third:
  1. **When Mario switches it on**, iOS's sheet lists what COROS asks to write. If Workouts is not on the list, COROS
     writes no workout to Health, and the import builds on COROS's MCP as D292 first ruled. If Workouts and Workout
     Routes are both on it, the run will likely carry its distance and its map.
  2. **After his next run with the watch**, that run in Health: a workout from COROS with a distance within 1% of
     COROS's own record of it, and the import builds on Health as Amendment 1 rules. No workout, or no distance, and it
     builds on COROS's MCP. Either way, nothing more is asked.
- **The first look, answered (Mario, 2026-11-18):** the sync is on, and Health lists Workouts among what COROS may
  write. Health stays the first route. The second look waits on his next run with the watch.
- **Only two types are needed:** Workouts and Walking + Running Distance (and Workout Routes, for stage 3's map). The
  COROS app also offers heart rate, sleep and steps; the import reads none of them, and whether Health holds them is
  Mario's own choice.
- **Does not change:** Amendment 1's order (Health first, COROS's MCP next, Strava never) and everything D292 rules
  about which day takes a run and with which fields.
- **The case against:** a second look asked of Mario, when COROS's MCP already reads his runs (D292's measure read
  three) and could be ruled the route today. The answer to that: COROS's route puts a credential on the phone and rests
  on a term COROS has not confirmed (D292 call 4), and one switch is a cheap way to avoid both.

### Calls for Mario (these replace Amendment 1's)

1. **Switch on the COROS app's Apple Health sync**, screenshot iOS's sheet of what COROS asks to write, and after your
   next run with the watch, screenshot that run in Health (Browse, Activity, Workouts, Show All Data). Recommended.
   Against: skip it and build on COROS's MCP now.
2. **The order stands:** Apple Health if the run shows its distance, COROS's MCP if not, never Strava.
3. **Built once, in the Expo app** (D292 call 2, unchanged).
4. **No gate on watch data** (D292 call 3), now on the track's measure: the watch read +0.96%.

## D292 Amendment 3: a guided setup, so a runner connects the watch without help (concurred by Mario 2026-11-22)

- **Date:** 2026-11-18, Post-v0.263.0. **Ruled by:** the main session in the coach hat, on Mario's ask the same day:
  "we need a way to be able to make that clear as day to do in our app almost like a tutorial page to make sure a user
  can do this seamlessly". No new D-code. **Amends:** the connect step (D292 item 1 as Amendment 1 rewrote it).
  **Preview:** `docs/design/watch-setup.html` (published at https://claude.ai/artifact/8bQ17ihNdkSCwm31i3TX6i): a phone
  that plays the setup, with mockup controls for the layout, the watch, what Health holds and the route.
  **Shipped:** not built.
- **The measure.**
  - What it took Mario (Amendment 2): his watch runs never reached Health until he found the COROS app's sync, five taps
    deep in another app, and switched it on. D292's Connect row as ruled would have read an empty Health and said
    nothing that helped.
  - What the app can check (Apple's documentation, read 2026-11-18): a source query (`HKSourceQuery`) lists the apps
    and devices that have saved workouts to Health, so the app can see whether COROS, Garmin Connect or an Apple Watch
    has written any. It cannot tell a refused read from an empty Health: "your app cannot determine whether or not a
    user has granted permission to read data. If you are not given permission, it simply appears as if there is no data
    of the requested type". `getRequestStatusForAuthorization` says whether iOS would still show its sheet. Once the
    athlete has answered it, asking again shows nothing; the way back is Health's own list of apps.
  - So the order is Health's sheet first (in the app, one tap), then the watch's app: when the athlete comes back,
    the app can already read Health and check the step they just did.
  - **Not confirmed:** whether the app can open the COROS app or Garmin Connect (it needs their URL schemes, which
    neither publishes) or the Health app (its scheme works but Apple does not document it). Where a scheme is not
    known, the button is left out and the taps are shown. Garmin Connect's taps (More, Settings, Connected Apps, Apple
    Health) are from memory and are checked on a phone before the build; COROS's are its help page's.
- **What changes.**
  1. **Where it starts.** A card on This Week, above the day's cards, while no watch is set up: **Run with your
     watch**, **Your runs can fill in here by themselves. Set it up once. It takes two minutes.**, with **Set it up**
     and **Not now** (which hides the card for good). And the **Your watch** block on the Bugs page, first, above
     Engine and Backup and drawn as they are (a label, a line, a button), which becomes the Profile page (Mario's
     pick, 2026-11-22, below). Its line says the state: **Not set up. Runs from your watch can fill your run cards
     by themselves.**, then **COROS through Apple Health. Waiting for your first run.** or **6 runs found. Checked
     just now.**; its button is **Set it up** until set up and **Open** after, which opens the Checklist.
  2. **Steps, for the first setup.** The watch first (**COROS**, **Garmin**, **Apple Watch**, **Another watch**), then
     three steps with a back button and three marks:
     1. **Let The Asylum read your runs.** **iOS asks you once. Turn on all three, then tap Allow.** (Workouts,
        Walking + Running Distance, Workout Routes.) **We read runs only. Nothing is written to Health.** Allow opens
        iOS's sheet.
     2. **Send your runs to Health.** **This part happens in the COROS app.** The taps as numbered rows in the order
        they are tapped (Open the COROS app, Profile, Setting, 3rd Party Apps, Data Sync, Apple Health), the types to
        turn on as chips, and **Then tap Allow. Come back here when you are done.** **I did it** goes on. An Apple
        Watch reads **Your watch is ready.** **Nothing to do here. Your Apple Watch saves each run to Health by
        itself.**
     3. **The check**, with three answers. Runs from the watch's app found: **You're set.** **Found 6 runs from COROS
        in the last 30 days.** **Your next run fills its run card by itself.** Health readable but nothing from that
        app: **Almost there.** **Health is open to us. Nothing from COROS is in it yet.** **Sync your watch in the
        COROS app. Your next run shows up after that.** **We check again each time you open the app.** Nothing at
        all: **No runs in Health yet.** **Run once with your watch and let it sync. Then check again.** **Turned access
        off? Open Health. Tap your picture, then Apps, then The Asylum. Turn on Workouts.**
  3. **Checklist, as the row's page after.** **Your watch**, **Three things, once. Each one ticks itself.**, and three
     rows that tick when the app sees them done: **The Asylum can read Health** (Allow until asked; a warning with the
     way back when nothing at all is found), **COROS sends runs to Health** (How opens the taps), and **Runs fill their
     cards**. Under them **Checked just now. We check each time you open the app.** and **Check again**.
  4. **If the route is COROS's MCP** (Amendment 2), the setup is one screen: **Connect COROS.** **Sign in to COROS
     once. Your runs fill in here by themselves.**, **Sign in with COROS** (COROS's own page), then **COROS is
     connected.** with **Disconnect**. Nothing to do in another app.
  5. **What it counts and shows:** counts only, on the athlete's own phone (runs found in the last 30 days); never
     another app's runs (Amendment 1's source pick); nothing written to Health.
- **Does not change:** D292's rules on which day takes a run and with which fields; Amendment 2's test of the route;
  the app's look (the Track look, D263: ink buttons, signal only for what is live).
- **The case against:** a card on This Week is one more thing on the main screen, after D272 Amendment 1 cleared the
  run card's links; the taps in COROS's and Garmin's apps drift when those apps change, so they are checked on a phone
  at each release that touches the guide; and a single help page with screenshots of the other app would be cheaper,
  but cannot check anything and goes stale the same way.

### Calls for Mario

1. **Steps for the first setup, Checklist as the row's page after.** Recommended: Steps carries a first timer one screen
   at a time; the Checklist shows at a glance what is done and what is not, which is what a status page is for.
   Against: two layouts to build and keep; Checklist alone could do both. Pick on the preview.
2. **The one-time card on This Week, plus the row.** Recommended: a runner finds the setup where the runs land.
   Against: the row alone keeps This Week as it is.

### Mario's answer on where it lives (2026-11-22)

- **Asked:** what the Checklist is, and where the menu lives. The session answered that the Checklist is what Your
  watch opens on every visit after the first, and recommended the Programs tab for the row, since the beta has no
  settings screen and Bugs holds test tools.
- **Mario:** "lets map it for the bugs page because evetually that will become the "profile" page with a setting
  button and all that". **Your watch lives on the Bugs page**, which becomes the Profile page with a settings button;
  item 1 above is written to it, and the preview's tab bar reaches it (version 4). Call 2 is answered for the row;
  the one-time card on This Week and call 1 (Steps, then the Checklist) are open.
- **Mario, the same day, asked to concur with the rest as the preview shows it:** "Concur". **Amendment 3 is ruled:**
  Steps for the first setup, the Checklist as what Your watch opens after, the one-time card on This Week, and Your
  watch on the Bugs page. The route it sets up (Health, or COROS's sign in) still waits on Amendment 2's look at his
  next run, and the build on D292's other calls.

## D292 Amendment 2, the second look: Apple Health is the route (2026-11-22)

- **Date:** 2026-11-22. **Ruled by:** the main session in the coach hat, on Mario's screenshot. No new D-code.
  **Settles:** Amendment 2's second look, and so the route (Amendment 1's order). **Shipped:** not built.
- **What Mario sent:** his last run with the watch, in Health, after he switched the COROS app's sync on (Amendment 2's
  first look): a Walking + Running Distance entry whose source is COROS. Against COROS's own record of the same run,
  read through the connector the same day: its start and its end are COROS's to the second, so its length is too; its
  distance, as Health shows it to a tenth of a mile, is COROS's rounded the same way (within the 1% asked); and Health
  holds it from 15 s after the run ended. Nothing of the run's date, time or distance goes into the repo (CLAUDE.md,
  Security).
- **What it does not show:** the workout. The screenshot is the distance entry, not the Workouts list, so whether COROS
  also writes the run as a workout (which tells a run from a walk, and carries the indoor mark Amendment 1 reads) is not
  seen. COROS's release notes say it does (V3.0.15), and Mario allowed Workouts for COROS in Health (Amendment 2).
- **The ruling.** **The import reads Apple Health.** The distance, the part the log needs and the reason for the look,
  is proved. The workout is checked by the build itself, as its first step on the phone: the app reads COROS's
  workouts in Health and the distance entries inside each one's start and end (Amendment 1, item 1, The numbers). If
  COROS writes no workout, the import reads COROS's MCP instead (D292 as first ruled) and the ruling comes back to
  coach. Mario is asked nothing more for this.
- **Does not change:** everything D292 and its amendments rule about which day takes a run and with which fields, the
  guided setup (Amendment 3) and Strava never. Two runs on one date are one: the run Mario sent was followed the same
  day by a short second activity on the watch, the case D292 rules for.

## D292: when it builds (Mario, 2026-11-25)

- **Mario:** "yeah lets cook this into phase 4", on the session's recommendation. D292 builds once, in the new app, as
  one session of the React Native migration's phase 4, beside the recorder's move (`MIGRATION.md`, phase 4, and section
  6 decision 17). Phase 4's exit gate gains a run recorded on the watch alone that fills its run card with nothing
  tapped. **Bump:** asked at the build; the import changes neither the page nor `ia-version`, so it is a `Post-v` pass
  of the beta unless the build reaches today's app.

## D292 Amendment 4: the watch's numbers win over the phone's recording (Mario, 2026-11-29)

- **Date:** 2026-11-29, Post-v0.263.0. **Ruled by:** Mario, against the session's recommendation. No new D-code.
  **Amends:** D292 items 3 and 4 (a day already holding a phone recording) and D272's Save on a day the watch filled.
  **Measure:** `tests/measure/watch-import_beta-read.md` (sections D to H). **Shipped:** not built.
- **The finding.** The watch's run reaches Health about 15 s after it ends, and HealthKit can wake the app for it, so a
  run recorded on the phone and the watch at once can reach its card either way round. D292 and D272 did not say whose
  numbers the card keeps.
- **Asked:** does Save put the phone's numbers over the watch's? The session recommended yes (the athlete chose to keep
  the recording, and its entry carries the run's file). **Mario:** "Nah the watch should override its more accurate I
  think". The watch read +0.96% on the track and the phone +1.38% (`tests/measure/gps-recording_track-test.md`).
- **What changes.**
  1. **Watch first, then Save:** Save keeps the watch's time, distance and pace, and writes what the watch has no
     number for: the effort (D219, only once moved) and the run's file id (D272, the map and splits).
  2. **Save first, then the watch:** the import writes the watch's numbers over the fields a phone recording saved,
     through the hand log's writer, and keeps the file id and the effort. From your watch shows.
  3. **The run's numbers** are the dose's fields as D292 rules them (time `run_mins` and `run_dist`; distance the same;
     a Speed Run `run_dist` and `run_pace`, the pace derived as the writer derives it).
- **Does not change:** a hand log still wins over both (D292 item 4: a field the athlete typed is never overwritten);
  an edit by hand after either still drops From your watch; which runs are filled (block sessions, reps, indoor and
  rest day rules); a run on the phone alone fills its card through Save as D272 rules.
- **What follows, his to overrule:** the import must tell a phone's Save from a hand log, so it reads the entry's file
  id field (the recording screen's first session adds it, `tests/measure/native-recording-screen_today.md` section D).
  An entry with a file id and fields equal to the recording's is the phone's; an entry edited by hand after its Save
  is the athlete's, and the watch does not write over it.
- **Expected values (for the build's tests):** a day whose entry holds a phone Save (`run_mins` "46.10", `run_dist`
  "4.70", a file id) and a watch workout of 2,700 s and 7,500 m on a time dose: `run_mins` "45.00", `run_dist` "4.66",
  `run_pace` "9:39/mi", the file id kept. The same day with `run_dist` typed by hand after the Save: nothing written.

## D292: the build cut in two (Mario, 2026-11-29)

- **Asked:** the read alone, or with the guided setup, and where the setup card and Your watch go, with the Profile
  page after. **Mario:** "I concur with two session", on the session's recommendation.
- **First build session, the read:** the HealthKit package, the read string, the two entitlements (after Mario's three
  profile steps, `tests/measure/watch-import_beta-read.md` section B), the rule that fills the run card and the rest
  day (D292 with Amendments 1, 2 and 4), the ids and what each import wrote kept in a key of their own, From your
  watch and its toast, and a plain **Your watch** block on the Bugs page, first, above Engine and Backup (Amendment 3's
  place): Allow opens iOS's sheet, and the block lists the last runs read and where each went. Its first step on the
  phone is the workout check (section C), if Mario has not sent the screenshot before.
- **Second build session, the guided setup:** Amendment 3 whole, behind that block: the one-time card on This Week,
  Steps the first time, the Checklist after, its look read against the preview (`docs/design/watch-setup.html`).
- **Then the Profile page,** its own session, its shape picked from a mockup first (the Bugs page renamed, its
  settings button; not ruled). Phase 4 is six sessions: five left (the recording screen's two, these two, the
  Profile page).

## D292: the workout check, answered on Mario's phone (2026-11-29)

- **Recorded first:** pull requests 79 (main ab7dec6, run 46232177397) and 80 (main 19f718c, run 46271965569), docs
  alone; both TestFlight lanes held, IA Next stays at 133.
- **What Mario sent:** his last run on the watch alone, in Health under Workouts: a workout whose type is Running, its
  source COROS and its device the COROS PACE 4, with its Total Walking + Running Distance as a related sample. Nothing
  of the run's date, time or numbers goes into the repo (CLAUDE.md, Security).
- **Against COROS's own record** of the same run, read through the connector (read only): Health's duration equals
  COROS's workout time to the second, and Health's distance is COROS's rounded to the mile.
- **What it settles:** the check Amendment 2's second look left to the build. COROS writes each run as a workout as
  well as its distance, so the import reads Apple Health as ruled and nothing goes back to coach.
- **Still open, for the build's first step on the phone:** that run held no pause (COROS's workout time equals its
  total time), so whether Health's duration leaves a pause out is not yet seen (Amendment 1, The numbers). The
  indoor mark is not shown on Health's details page; the build reads it from the workout's metadata.

## D292 Amendment 3: its taps read again on Mario's phone after the iOS update (2026-11-29)

- **Recorded first:** pull request 81 (main c3f3bf2, run 46279042128), docs alone; both TestFlight lanes held, IA Next
  stays at 133. **No new D-code; no call to Mario.** The words below correct Amendment 3 to what his phone shows, and
  the guided setup builds them (`tests/measure/profile-page_rows.md` section E).
- **Health:** tapping the picture opens a page whose **Apps** row stands under **Privacy**, below the first screen. The
  "Turned access off?" line, in the result and in the Checklist's warning, becomes: **Turned access off? Open Health.
  Tap your picture. Under Privacy, tap Apps, then The Asylum. Turn on Workouts.**
- **COROS** (a screen recording): Profile, **Settings** (not Setting), 3rd Party Apps, Data Sync, Apple Health. The
  order holds. The preview (`docs/design/watch-setup.html`) still reads Setting; the words here win over it.
- **Health's Browse** has no Activity list now; a session that checks a workout searches **Workouts** (Show All Data).
  The athlete never reads that path.
- **Garmin's taps** stay unchecked: checked on a Garmin phone before the guided setup ships them, or left out.
- **Where Your watch lives after the guided setup:** first on the Profile page (D298 P-PROFILE,
  `docs/decisions/profile-page.md`).

## D292: the read built in the Expo app (2026-12-04)

- **Date:** 2026-12-04, Post-v0.263.0, `chat/watch-read`. **Built by:** the main session, on Mario's prompt for phase
  4's next session (the build cut in two, above: the read). **No new D-code** (a ruling carried into a frontend keeps
  its own); **no version** (`index.html` and `ia-version` do not move; nothing of today's app or the page changes).
  **Measure first:** `tests/measure/watch-import_beta-read.md`, section I (the report read again against the code).
- **Recorded first** (`docs: Post-v0.263.0 pull request 92 recorded`, 92e2af7): pull request 92 merged (main eef11f6,
  pipeline run 47401571054, IA Next 0.263.0 (137) processed), Mario's phone on 137, 2026-12-04: "All good on 137!",
  and the dev push run 47392377304, whose native (iOS simulator) job GitHub cancelled for want of a macOS runner and
  which passed when run again.
- **What is built.**
  1. **The package and what it writes** (section A): `@kingstinct/react-native-healthkit` 16.2.0 on
     `react-native-nitro-modules` 0.37.2, both pinned exactly, with the package's plugin in `app.config.js`. It writes
     the read string ("The Asylum reads the runs your watch saves to Health, so they fill your run cards. It stays on
     this phone.") and the app's two entitlements, `com.apple.developer.healthkit` and
     `com.apple.developer.healthkit.background-delivery`. The app asks to share no type. It was built with no write
     string; the first upload showed App Store Connect asks for one all the same (below, the first upload).
     One file of the app names the package (`src/watch-import/health.ts`); a build or a device without Health has no
     Your watch block and reads nothing.
  2. **The rule** (`core/src/watch/import.ts`, `src/watch-import/watch-rules.ts`): the phone's date of a workout,
     the program day that date is (calendar days from the Monday of the start's week, so the Monday after the clocks
     go forward stays in its own week), which sessions the watch's totals fit, the runs of one date as one run, and
     the fields, which are the hand log's own as a recorded run saves them (`runLogFields`).
  3. **The writes** (`watch-writes.ts`): a run card through the hand log's own writer (`persistLog`, as the recorder's
     Save calls it), a rest day as the rest sheet writes it (`restLog.run`). No effort, no note, no status, no skip.
  4. **Amendment 4, both orders.** The watch over a phone's Save: the entry carries the run's file id and its run
     fields are still the recording's own, read back from the run's file through the recorder's module; the file id
     and the effort stay. Save on a card the watch filled first: the watch's time, distance and pace stay, and Save
     adds the effort (only once moved) and the file (`run-recorder/record-writes.ts`, one added line).
  5. **What is kept** (`watch-store.ts`): one key of its own, `ia_watch`: the day connected, the watch app read, the
     day of the last read, every workout id handled (the newest 400) and the imports (the newest 30), each with its
     ids, its date, its seconds and metres, its day, where it went, why not, and what it wrote. Ids and numbers, no
     token. It is an `ia_` key, so this app's backup carries it (D297).
  6. **From your watch** (`FromWatch.tsx`): under a run card's done row while the entry's run fields are still what
     the import wrote; an edit of a run field drops it. **Your run is in.**, once, with the app in front and nothing
     over the screen (a pop-up or another toast is waited out).
  7. **Your watch on Bugs** (`YourWatch.tsx`), the first row, above Look, drawn as the other rows: "Not set up. Runs
     from your watch can fill your run cards by themselves." and **Allow**, which opens iOS's Health sheet; then
     "COROS through Apple Health." with "Waiting for your first run." until one is read, and the last five runs read,
     each as its day, miles and time and where it went.
  8. **When it reads** (`watch-read.ts`, `App.tsx`): as the app launches, on each return to the front (the shell's
     listener), and when Health wakes the app for a new workout (background delivery, at once). One read at a time.
- **The build's readings, each his to overrule.**
  - *Two runs on one date, handed over one at a time.* Health wakes the app about 15 s after each run ends, so the
    second run of a date can land after the first is written. D292 item 3 rules both that two runs on one date are
    one run and that an earlier import is not written over. Read together: the second is added to the first while
    the card (or the rest day's record) is still exactly what the first import wrote, and the two become one import.
    Once the athlete has edited a run field, the second is not placed.
  - *How far back a read asks: thirty days, never before the day connected.* D292 item 2 rules "from the day before
    its last read". A watch hands its runs to its own app only when that app is opened, so a run can reach Health
    days after it was run, under the day it was run, and the ruled window would never read it. The ids kept make each
    run written once however often it is read. A read Health does not answer (a locked phone) writes nothing, the
    day of the last read included.
  - *A phone's Save is told by its file.* An entry with a file id whose file is gone, or in a build with no
    recorder, cannot be told from a hand log, and the watch leaves it alone.
  - *A store that says connected on a phone where iOS has never shown its sheet* (a backup loaded on a new phone,
    the cutover's new app): the day connected travels in the backup and iOS's word does not. Nothing is read and
    nothing listens until iOS has asked, and Your watch offers Allow again.
  - *The watch app read is matched by its name,* "COROS" until the guided setup lets the athlete pick (Amendment 1).
    A workout from any other app is not read and is not listed.
  - *A workout with no distance or no duration is not handled,* so one whose distance lands later is read then.
  - *A day marked done with no run logged is filled,* and its status stays as it was. *A run swapped to another
    sport* has no run card that day.
  - *A rest day's record* holds the minutes and the miles to two places, as numbers; an effort the athlete set on
    it stays.
  - *The local simulator build is signed to run locally* (ad hoc, no certificate and no profile): Health refuses an
    app with no HealthKit entitlement, and an unsigned build carries none. CI's simulator build stays unsigned.
  - *The release stops before it archives when the app's profile does not allow HealthKit,* naming the three steps
    (`scripts/testflight.mjs` `healthkitProblem`), instead of failing inside Xcode's signing.
- **The words that are new** (D292's and Amendment 3's own apart): **You skipped this run.**, **Indoor runs are
  logged by hand.**, **Health did not open. Try again.** (when iOS refuses the ask), and a run's line in the block,
  "Fri, Nov 20 · 4.66 mi · 45:00".
- **A correction carried from the measure:** D292's expected values type "no `run_pace`" on a time dose. The hand
  log's writer derives the pace on every live write, so the entry holds `run_pace` "9:39/mi", as a typed one does
  (`tests/measure/watch-import_beta-read.md`, section D).
- **Does not change:** today's app and the page (`index.html` is the build of its sources, unmoved); what any program
  prescribes; the log's fields and their format; every golden record of stored state; the recorder, its rules and its
  Save on a card the watch did not fill; the widget's profile and today's TestFlight lane. `core/src/gps/track.ts` and
  `tests/measure/gps-recording_*` are the open GPS chat's and are not edited.
- **Tests:** `tests/unit/watch-import.test.ts` (core's rule, D292's and Amendment 1's values typed by hand, the
  calendar counted in UTC beside it), `tests/unit/native-watch-import.test.ts` (where a run goes, what is kept, what
  Health is asked, the block's words, the package and its plugin, the wiring) and
  `tests/integration/native-watch-import.test.ts` (real programs through the beta's own launch: each written day
  typed by hand from the ruling and held equal, key for key but the import's own, to the hand log or the rest sheet
  typing the same numbers on a second copy of the phone; Amendment 4's values both ways round). Changed:
  `tests/unit/native-shell.test.ts` (the config's plugins are the widget's and HealthKit's),
  `tests/unit/native-run-recorder.test.ts` (the recorder asks for nothing signing holds; the app's entitlements are
  HealthKit's two), `tests/unit/native-testflight.test.ts` (the profile's HealthKit check).
- **The look:** `tests/measure/native-watch-import_look.md`. Every screen read before a setting was changed, and
  none was. A run added by hand in the simulator's Health app was read through HealthKit end to end.
- **Proof:** the unit and integration run holds 133 files and 3,035 tests, 3,033 passing and 2 skipped; the
  three new files hold 24, 52 and 46. On the commit before (92e2af7, a copy of its tree): the two new
  files of the Expo app cannot load (`frontends/native/src/watch-import/` is not there; `git cat-file -e`), all 24
  tests of `tests/unit/watch-import.test.ts` are red, the changed assertion of `native-shell` is red, the four new
  tests of `native-testflight` are red, and the loosened assertion of `native-run-recorder` is green on both: a guard.
  Where the Expo app's packages are not installed the new and changed files pass and the type check is clean. A break
  per rule (`tests/measure/native-watch-import_breaks.md`): 432 breaks. One part first, alone (108): 4 let through. Two were gaps, closed by tests (an entry that names the run as its own sport; the workouts a pass handles, asked directly before the athlete has connected), and two were breaks that changed nothing (a rest day's grid day carries no cardio; a launch with no active program hands back none by itself), each replaced in place by another break. Then the other three parts in three copies at once (324): 5 let through (a watch app other than the one read by default, stored and read back, twice; a rest day's import whose record holds a card's fields; the ids of a run that goes over a phone's Save while an older import stands; a second tap on Allow while the first ask is out), closed by five tests. One of those walks several files, so the whole set ran again on the tests as they stand, four parts at once: 432 of 432 red. Every older list of the
  app's breaks reads clean against the code (`--check`: 16 lists, 0 texts lost).
- **The simulator's store:** saved aside before the first build (sha256 `278ba57f3f6a…575af3`); the session ran on
  a test phone's keys alone (`d6b37b11647c…7ec0135a` at its end), and put back: `278ba57f3f6a…575af3` again. Left on
  the simulator: one made up run in its Health app and the beta's Health permission. Nothing of Mario's was read.
- **Not yet seen:** the phone, and the signed release under a profile that allows HealthKit.
- **Not built, the second session's:** the guided setup (Amendment 3: the card on This Week, Steps, the Checklist,
  the pick of the watch). **After it:** the Profile page (D298).
- **The profile steps, done by Mario 2026-12-04** ("done!"): HealthKit ticked on the App ID, the profile made again,
  the secret `IOS_PROFILE_NEXT_APP` replaced (updated 2026-12-04T21:50:08Z by `gh secret list`, which shows names and
  dates and never contents). The profile he downloaded names `com.apple.developer.healthkit` on 3 lines, by his own
  run of `security cms -D` piped to `grep -c`.
- **Release:** pushed to `dev` on Mario's word (2026-12-04, "Push": dev 9778162, pipeline runs 47433146697 and 47433451450 on that commit, both green) and merged the same day as pull request 93 (main 3ca590c, pipeline run 47442018885, still running when this was written; the beta's build number counts to 138). No version moves. Not yet on
  his phone.
- **The first upload (2026-12-04).** **The first upload failed, and no build 138 went up.** Run 47442018885 ended red on one job, next TestFlight (upload): the archive signed (the profile's HealthKit steps held), and App Store Connect then refused the export, "Missing purpose string in Info.plist": a build that links HealthKit must carry `NSHealthUpdateUsageDescription` too, whether or not the app writes. Every other job of the run passed or skipped as it should; Pages and its deploy proof are green. The measure had read the plugin's `NSHealthUpdateUsageDescription: false` as enough, and the upload is the one place that shows it is not. **Fixed on `chat/watch-read`:** the plugin is handed a write string, "The Asylum does not write to Health. It only reads the runs your watch saves."; the app still asks to share no type, so iOS never shows it. The config after its plugins (`npx expo config --type introspect`) carries both strings and both entitlements; the test that held "no write string" now holds this one and is red on the commit before; the break list's two breaks of that line are pointed at it (432 still, both red). Committed, not pushed.
- **The second upload.** Pushed on his word (2026-12-04, "Push": dev bb5dcc0) and merged as pull request 94 (main fc0ddfd, pipeline run 47461229672): the upload held, and IA Next 0.263.0 (139) is processed (`node frontends/native/scripts/testflight.mjs leg`). No build 138 exists.

## D292: the paused run seen on Mario's phone, and parked (2026-12-05)

- **Finding.** **Mario's phone on 139 (2026-12-05), by three screenshots: the read works.** A run recorded on the watch alone, with one pause by hand, came in by itself within a minute of its end and filled the rest day it fell on; its distance equals COROS's own to the hundredth of a mile. **Its time does not:** the card holds the run's elapsed time, start to finish, where COROS's activity time leaves the pause out; the two differ by the pause's length, so the pace reads slow. Apple's Fitness app shows the same elapsed time as the workout's time and no second line, so COROS hands Health the total time alone and Health holds no pause. This answers the question Amendment 1 left to the build's first step on the phone (The numbers: "its time is the workout's duration"). A run with no pause is right to the second (the workout check, 2026-11-29). Nothing of the run's date, time or numbers goes into the repo.
- **What changes.** Nothing now. **Parked by Mario for after the migration (2026-12-05): "we will fix this AFTER the migration is complete ... this will be a known bug and we WILL resolve this just not this second".** Recommended to him first: the card should take the time with the pause out, and that needs a measure and a ruling, since the time has to come from somewhere other than the workout. Not measured: whether COROS sends the run's route to Health (its points would stop during a pause, and the app already asks to read routes), how finely it writes its distance samples, and COROS's own record as D292 first ruled it. Until it is fixed, a paused run shows the long time and the athlete edits the card.
- **What deliberately does not change.** The read as built: which runs are filled, the distance, the ids, the key
  `ia_watch`, the words. No D-code is issued: nothing is ruled yet.
- **Release:** none. A known bug in IA Next from build 139, carried in the handoff's section 12.

## D292 Amendment 3: COROS alone for the first build (Mario, 2026-12-05)

- **Date:** 2026-12-05, Post-v0.263.0, `chat/watch-setup-brief`. **Ruled by:** Mario, on the session's
  recommendation. No new D-code. **Amends:** Amendment 3 item 2 (the pick of the watch). **Measure:**
  `tests/measure/watch-import_guided-setup.md`. **Shipped:** not built.
- **The finding.** The read matches a workout to the watch by the name of the app that saved it (core's
  `watchReads`). Only COROS's name in Health is proved (`COROS`, the workout check of 2026-11-29). Garmin Connect's
  name and its taps are not seen; an Apple Watch saves under the name its owner gives it; Another watch has no name.
- **Asked:** "Build the setup for COROS alone, and add the other watches once each is checked on a phone?"
  **Mario:** "Yes, COROS alone".
- **What changes.** The pick screen keeps its title and its line, with **COROS** its one choice, already picked.
  Garmin, Apple Watch and Another watch come back as tiles once each is checked on a phone; their words stay in
  Amendment 3 and the preview.
- **A reading, his to overrule.** Health lists the beta as **IA Next** (`app.config.js`), not The Asylum. The tap path
  in the "Turned access off?" line names the app by its own name: **Under Privacy, tap Apps, then IA Next.** in the
  beta, The Asylum after the cutover. Every other line keeps The Asylum.
- **Does not change:** the rest of Amendment 3 with its corrections of 2026-11-29; the read; core's matcher.

## D292 Amendment 3: the guided setup built in the Expo app (2026-12-05)

- **Date:** 2026-12-05, Post-v0.263.0, `chat/watch-setup`. **Built by:** the main session, on Mario's prompt for phase
  4's next session (the build cut in two, above: the guided setup). **No new D-code** (a ruling carried into a
  frontend keeps its own); **no version** (`index.html` and `ia-version` do not move; nothing of today's app, the
  page or core changes). **The brief it builds from:** pull request 96 (main af3382e), which carried the measure
  (`tests/measure/watch-import_guided-setup.md`) and "COROS alone for the first build", above. Nothing was measured
  again.
- **What is built** (`frontends/native/src/watch-import/`).
  1. **The words and what each screen draws** (`watch-setup-model.ts`): every line of Amendment 3 with its
     corrections of 2026-11-29, typed once; the watch, COROS alone; the check's three answers (`answerOf`); the
     Checklist's three rows, its foot and its buttons (`checklist`); when the card stands (`inviteShows`). A count
     of one reads "1 run".
  2. **The check** (`watch-check.ts`, `checkWatch`): the running workouts Health hands back from the phone's
     midnight thirty days ago to now, counted by the app that saved them as the read matches them (core's
     `watchReads`), and whether Health handed back anything at all: a run of any app, else one walking and running
     distance entry (`health-bridge.ts`, `moved`, one call added; no new type is asked, so iOS's sheet, the profile
     and the entitlements do not move). It writes nothing. The shell keeps what it found in memory.
  3. **The card on This Week** (`WatchInvite.tsx`): above the day strip while no watch is set up. **Set it up**
     opens the setup; **Not now** hides the card for good, kept in a key of its own, `ia_watch_invite` = "1"
     (`watch-store.ts`, two functions added). `ia_watch` and its readers are not touched.
  4. **The setup** (`WatchSetup.tsx`): a cover over the whole screen, as the wizard is. Steps the first time: the
     pick, then 1 Allow (iOS's own sheet), 2 the six taps in the COROS app and the two types to turn on, 3 what the
     check found. The Checklist on every visit after: three rows that tick themselves, How (which shows Step 2's
     taps and reads Hide while open), Check again, Done. With the Checklist open, a return to the front checks
     again by itself and the rows follow.
  5. **Your watch on Bugs** (`your-watch-model.ts`, `YourWatch.tsx`): its own Allow is gone. One button, **Set it
     up** until the watch is set up, then **Open**. Its line gains " 6 runs found. Checked just now." when the check
     found some. The listed runs stay as built.
  6. **The wiring** (`setup-context.ts`, `App.tsx`): the shell provides the setup to every screen through one
     context (how to open it, the last check, the card's hide, and whether the build holds Health and iOS has
     asked), holds the cover beside the wizard's, and runs the check beside each read: as the shell is built, on
     each return to the front, and when the setup asks. `ThisWeek.tsx` gains one import and one line; `Bugs.tsx`'s
     one Your watch line drops two props.
- **The build's readings, each his to overrule.**
  - *Set up means a day connected and iOS's own word, both.* A backup's day connected on a phone iOS has never
    asked is not set up: the card stands again there, the block reads Set it up, and the cover opens on Steps.
  - *The Checklist's first row before iOS has asked is built and no path reaches it.* The cover opens on the
    Checklist only once iOS has asked, so the row with its Allow pill ("iOS asks you once.") is never drawn. Its
    words and its button are tested, ready for a first time layout that starts on the Checklist.
  - *A check not yet made, and a check Health does not answer, read as nothing at all:* "No runs in Health yet." and
    the warning row. The next return to the front checks again.
  - *The check runs only once the watch is set up,* as the read does, and when the setup asks. Its window is the
    last thirty days whatever the day connected: a run from before the setup proves COROS sends to Health, though
    the read never places it.
  - *"Checked just now." is said of the last check, however long the app has stood in front since.* A return to the
    front checks again.
  - *The steps say COROS, the block names the app the store reads.* They are the same until another watch is built.
  - *Check again and Done raise no toast* (the preview's "Checked just now" and "We check each time you open the
    app." toasts): the foot and Step 3's hint say both.
  - *Step 1's Allow on a phone iOS has already asked shows no sheet* and goes on to Step 2, the day connected kept.
  - *No Open the COROS app or Open Health button* (Amendment 3's measure: neither scheme is confirmed).
  - *The cover has no entry motion,* and draws the app's own glow, not the preview's wider one.
  - *The taps under How stand on the second surface with their circles and chips on the first,* so each shows; the
    preview draws both on the second.
  - *A title that wraps leaves no word alone on its last line;* the preview balances its two lines.
  - *The setup's context carries two words the brief did not name* (whether the build holds Health, and whether iOS
    has asked): the card needs both and This Week hands it nothing but its palette and its store.
  - *The door the cover was opened through* (This Week or Bugs) is carried to the cover and names it for a test and
    for the simulator; nothing the athlete sees depends on it, since the cover closes onto the screen it covered.
- **The words that are new:** none. Every line is Amendment 3's with its corrections, and "Health did not open. Try
  again." is the read's.
- **Does not change:** today's app and the page (`index.html` is the build of its sources, unmoved); core; the
  native modules; `app.config.js`, the profile and the entitlements; the read, its window, its ids and the shape of
  `ia_watch`; what any program prescribes; every golden record of stored state. `core/src/gps/track.ts` and
  `tests/measure/gps-recording_*` are the open GPS chat's and are not edited.
- **Tests:** `tests/unit/native-watch-setup.test.ts` (41: every word as one typed object, the name Health lists
  held equal to the config's, the three answers, the Checklist in four states, the block's line and button in six,
  when the card stands, the hide's one key, the check's window and its counts with a stand in for Health, `moved`,
  and the wiring) and `tests/integration/native-watch-setup.test.ts` (8: a test phone through the beta's own
  launch: the card on a fresh store, gone after Not now and a relaunch, gone once Allow has run; and what the
  setup's own calls write, key by key). Changed: `tests/unit/native-watch-import.test.ts` (the block's words, its
  answer and its wiring: 13 assertions), `tests/unit/native-live-bar.test.ts` (two assertions on the shell's root,
  which the setup's provider now stands round: wiring only), `tests/integration/native-watch-import.test.ts` (its
  stand in for Health gains `moved`: wiring only, no assertion changed).
- **Proof:** the unit and integration run holds 135 files and 3,084 tests, 3,082 passing and 2 skipped; the two new files hold 41 and 8. On the commit before (e1820db, a copy of its tree): the two new files cannot load (`frontends/native/src/watch-import/watch-setup-model.ts` is not there; `git cat-file -e`); each of the 15 changed assertions of `native-watch-import` and `native-live-bar`, copied alone into a scratch file, is red there and green on a copy of the working tree, and one guard (iOS having asked is the block's default) is green on both. Where the Expo app's packages are not installed (`tools/tree-at.mjs --working`) the new and changed files pass and the type check is clean. A break per rule (`tests/measure/native-watch-setup_breaks.md`), written and run after the look: 315 breaks. Before its first part the tests were read against the kinds of gap a part lets through, and one was closed first (lines the cover draws that no test read: one test, and eleven breaks of those lines). One part first, alone (79): none let through. Then the other three parts in three copies at once (236): none let through. In the watch import's own list (`tests/measure/native-watch-import_breaks.mjs`, 432), 24 breaks named text the build changed: 15 are pointed at the code with their rule kept and 9 are replaced in place by a break of the block's one button, since Allow on the block is gone; every break of the three files they stand in was run again (59): 59 red, their rows replaced in that report. Every list of the app's breaks reads clean against the code (`--check`: 18 lists, 0 texts lost).
- **The look:** `tests/measure/native-watch-setup_look.md`. Two builds. Every screen was read against the preview
  drawn by WebKit before a setting was changed; the differences (a point or two of line height and padding, one
  title's wrap, a long Checklist sliding behind the clock) were fixed in one build. On the second build every line
  of every screen stands within 0.7 of a point of the preview's, by night and by day. The three answers were each
  read through HealthKit itself.
- **The simulator's store:** saved aside before the first build (sha256 `278ba57f3f6a…575af3`); the session ran on a
  test phone's keys alone (`fb640c8d6d6b…dacb42` at its end), and put back: `278ba57f3f6a…575af3` again. The one
  made up run the read's look had left in the simulator's Health was deleted for the nothing answer, one was
  added again by hand for almost there, and that one was deleted at the session's end: the simulator's Health holds
  no workout. Nothing of Mario's was read.
- **Not yet seen:** the phone: iOS's own sheet out of Step 1, the COROS app's taps as the athlete follows them, a
  check that finds COROS's own runs, and Health's Apps row under Privacy naming IA Next.
- **Not built:** Garmin, Apple Watch and Another watch (each once checked on a phone). **After it:** the Profile
  page (D298).
- **Release:** committed on `chat/watch-setup` (7f3460e) and pushed to `dev` on Mario's word (2026-12-05, "Resolve
  friction and push": dev b7a73f4), with the friction's wording pass, and merged the same day as pull request 97
  (main abd580b, pipeline run 47598828557, green; IA Next 0.263.0 (140) processed). No version moves.
- **His phone on 140 (2026-12-05): "all good".** With his watch already connected: no card on This Week, Your watch
  with its counted line and Open, and the Checklist. The card and the three Steps show only before a watch is
  connected, so they are seen on the simulator alone.
- **Friction resolved (Mario, 2026-12-05: "Resolve friction and push").** One wording in CLAUDE.md (Native): a run a
  session adds to the simulator's Health app for a look is deleted before the session ends, and the look's record
  says so. Two items needed no wording: the brief's "additions only" to the app's shell met the live bar's test of
  the shell's first and last lines, which the whole run after the first wiring caught as the rule says it should;
  and the brief counted 27 older breaks to re-point where `--check` named 24.

## D292: a run card filled by the watch on Mario's phone, phase 4's exit gate (Post-v0.263.0, `chat/phase4-gate`)

- **Finding.** On IA Next 0.263.0 (141), a run the Pace 4 recorded filled its run card with nothing tapped (Mario's
  screenshot): the card read done with the hand log's row and **From your watch** under it. The phone recorded the
  same run beside it, shared its file and deleted it with no Save, so the card held no run field when the watch's
  run came in (`tests/measure/gps-recording_gate-run.md`, the run card the watch filled). On 139 a run had filled a rest
  day; this is the first run card filled on his phone.
- **Against D292:** a time dose takes `run_mins` and `run_dist` and nothing else (item 3). The miles equal the watch's
  to the hundredth. The time is 2 s over the watch's workout time, Health holding the workout's total time (the paused
  run seen, above); the pace follows. Nothing else was written.
- **Read: this half of phase 4's exit gate is met.** "Your run is in." and the run's line under Your watch were not
  asked of the screenshot.
- **What changes:** nothing. No D-code.
- **Release:** none; the gate's record (MIGRATION.md, phase 4).

## D292 Amendment 3: every watch on the pick, each matched by a fixed rule (Mario, 2026-12-13)

- **Date:** 2026-12-13, Post-v1.1.0, `chat/all-watches`. **Ruled by:** Mario. No new D-code. **Amends:** "COROS alone
  for the first build" (2026-12-05), and Amendment 3 item 2 (the pick of the watch). **Shipped:** not yet (1.4.0, below).
- **The finding.** One of Mario's testers, on an Apple Watch, opened the setup and found **COROS** as its one tile
  (his screenshot). The read keeps a run only when the app that saved it is named `COROS` (core's `watchReads`), so his
  runs, which the watch saves to Health by itself, are never read: no step of the setup could connect him. Mario: "we
  gotta be able to connect everything! Apple Watches, garmin, all that".
- **Asked, with the session's recommendation:** let the runner pick from the apps that have saved runs to Health, or
  fix a rule for each watch. The session recommended the first (it needs no name seen on a phone, and covers a watch
  nobody named). **Mario: "Hardcode each watch".**
- **What changes.**
  1. **The pick.** Three tiles, two to a row, in Amendment 3's order: **COROS**, **Garmin**, **Apple Watch**, each
     **Through Apple Health**. None is picked on a fresh setup; **Next** waits until one is tapped. A watch already
     picked is picked again when the setup opens. Next keeps the pick in the import's key (`ia_watch`'s `source`, the
     same string it held, now one of `COROS`, `Garmin`, `Apple Watch`); a pick equal to the one held writes nothing.
     **Another watch** has no fixed rule, so it has no tile.
  2. **The rule each watch is read by** (core, `watchMade`), on the workout as Health hands it over:
     - **COROS:** the app that saved it is named `COROS`, case and spaces aside. Seen on Mario's phone (2026-11-29).
     - **Garmin:** the app that saved it is Garmin Connect: its bundle id `com.garmin.connect.mobile`, or its name
       `Connect` or `Garmin Connect`. **Not seen on a phone.**
     - **Apple Watch:** the device that recorded it is an Apple Watch: its product type begins with `Watch` (Apple's
       model ids, `Watch7,3`). The name, which the owner gives, is not read. **Not seen on a phone.**
     - Any other value held under `source` is read by name, as before.
  3. **Step 2 follows the watch.** COROS keeps its taps. Garmin: **This part happens in the Garmin Connect app.**, the
     rows **Open the Garmin Connect app**, **More**, **Settings**, **Connected Apps**, **Apple Health**, the same chips
     and hint. Apple Watch: **Your watch is ready.** **Nothing to do here. Your Apple Watch saves each run to Health by
     itself.** (Amendment 3's words), and its button is **Next**.
  4. **The answers and the Checklist name the watch.** Found: **Found 6 runs from COROS** / **from Garmin Connect** /
     **from your Apple Watch** **in the last 30 days.** Almost: **Nothing from \<the same\> is in it yet.**, then
     **Sync your watch in the COROS app.** / **in the Garmin Connect app.** or, for an Apple Watch, **Record a run with
     the Workout app on your watch.**, each followed by **Your next run shows up after that.** The Checklist's second
     row: **COROS sends runs to Health** / **Garmin Connect sends runs to Health** / **Your Apple Watch sends runs to
     Health**; not yet: **Not yet. It takes a minute in the COROS app.** / **in the Garmin Connect app.** / **Not yet.
     Record a run with the Workout app on your watch.**, with How for COROS and Garmin and no How for an Apple Watch.
- **Does not change:** which day takes a run and with which fields (D292, Amendment 4); the window; Allow; the
  check's three kinds of answer; the card on This Week; a phone already connected to COROS, which reads as it did and
  sees no change.
- **Expected values (typed by hand, for the tests):** a workout `{ source: 'Sam’s Apple Watch', device: 'Watch7,3' }`
  is read for Apple Watch and not for COROS or Garmin; `{ source: 'Connect', app: 'com.garmin.connect.mobile' }` is
  read for Garmin alone; `{ source: 'COROS', device: 'iPhone16,2' }` for COROS alone; an iPhone's
  own run (`device: 'iPhone16,2'`, `source: 'Sam’s iPhone'`) for none of the three.
- **The case against (the session's, kept):** Garmin's and the Apple Watch's rules are from Apple's and Garmin's
  published ids, not from a phone. If either is wrong, the check says **Almost there.** with runs in Health, and that
  watch reads nothing until the rule is fixed. The first Apple Watch tester's phone is the check.
- **Release:** 1.4.0 (MINOR, Mario, 2026-12-13; picked as 1.2.0, landed after 1.3.0 as the next MINOR), `chat/all-watches`. Proof: 209 files, 3,505 tests; 25 of 26 new or changed red on 1.1.0; 380 breaks of the five changed files, 0 let through; seen on the simulator (iPhone 17, a signed local build).

## D292 Amendment 3, every watch on the pick: the watch changed on a phone set up before (Mario, 2026-12-15)

- **Finding:** on 1.4.0 (149) an Apple Watch tester could not pick his watch. His phone had run the setup before
  1.4.0, when COROS was the one tile, so the import's key held `COROS` and the setup opened on the Checklist
  (`setUp` true). The Checklist's Back closes the setup, and only step 1's Back reaches the pick, so a phone set up
  once had no way to the pick: every tester set up before 1.4.0 stayed on COROS. A fresh phone opens on the pick and
  was never stuck. 1.4.0's entry above said such a phone "sees no change", and that was the gap.
- **Asked, with the session's recommendation:** a Change watch button on the Checklist that opens the pick and
  comes back to the Checklist; or the same, then the three steps again; or the pick once after the update. The
  session recommended the first: Health is already allowed, the Checklist's How opens the new watch's step 2, and a
  switch costs no steps. **Mario: "Change watch on Checklist", PATCH 1.4.1.**
- **What changes.** Under the line under the Checklist's card, centred, a pill: **Change watch**. It opens the pick
  with the watch held already picked. **Next** keeps the watch tapped (a pick equal to the one held writes nothing,
  as before), runs one check for it, folds How, and comes back to the Checklist, whose words and rule are then the
  new watch's. **Back** keeps the watch held and comes back to the Checklist. While a check runs the pill does not
  tap.
- **And the line under the Checklist goes** (Mario, 2026-12-15, on the build's screenshots: "take the words out from
  above the change watch, you do alot of overexplaining in the app ... the UI/UX should be intuitive enough to not
  need so much explaining"). **Checked just now. We check each time you open the app.** and, before iOS has asked,
  **Start with the first one.** are no longer drawn; Change watch stands right under the card. The check still runs
  each time the app opens; only the sentence saying so is gone. Other lines that explain what the screen already
  shows wait for the copy review after the migration.
- **Does not change:** the pick, Next and Back on a first setup; the three steps; the rules each watch is read by;
  the key's shape; `since` (the day connected stays, so runs from that day on are read for the new watch).
- **Release:** 1.4.1 (PATCH, Mario, 2026-12-15), `chat/all-watches`. Proof: `tests/unit/native-watch-setup.test.ts` 53, one new and three changed, all four red on 1.4.0; 275 breaks of the two changed files, 0 let through; seen on the simulator as a phone set up on COROS, one that changes its mind, a fresh one and a switch to Garmin.

## D353 P-MOVINGTIME: a run from the watch is timed with its pauses out (proposed 2026-12-15, awaiting Mario)

- **Date:** 2026-12-15, Post-v1.3.0, `chat/paused-run`. **Ruled by:** coach, on the measure; awaiting Mario's concur.
  **Amends** D292 Amendment 1, The numbers ("its time is the workout's duration"). **Measure:**
  `tests/measure/watch-import_paused-run.md`.
- **Finding.** A watch app that saves its pauses as events gets a duration with the pauses out, and the import is
  already right for it (an Apple Watch's way; the simulator, runs A and B: 1,200 s read of 1,380 s elapsed). COROS
  saves none: Health's duration is the run's whole span, and the import writes it (Mario's phone, 2026-12-05; run C on
  the simulator: 1,380 s read). Where a workout carries no events, the pause still shows in its route, as a gap
  between two points, and between its distance entries, as a stretch none of them covers (run C: both give 1,200 s).
  Every reader of the time takes the error: the card's minutes and pace, the rest day's minutes, Your watch's line,
  Progress's four pace readers, the mile nudge and the wizard's seed. The nudge is the one that can move a program:
  a pause of p seconds over d miles slows the pace by p ÷ d a mile, and two minutes over two miles is twice the
  nudge's 30 s row. Of Mario's 16 runs over six weeks by COROS's own record, 1 held a pause over a minute, 6 differ
  by 1 to 4 s and 9 are equal.
- **The coaching argument.** The log is the athlete's record of the work, and the work is the moving time. The
  watch itself says so: COROS's workout time is the moving time, and that is the number he sees on his wrist and in
  COROS's app. A pace slowed by a red light or a shoelace is not how he ran, and the app must not offer him a slower
  mile, or seed a new program's paces, from time he spent standing still. Where the app cannot see the pause, it says
  nothing new and keeps the time Health holds: a guess at a pause is worse than the long time he can edit.
- **What changes (the Expo app; core's watch rule).**
  1. **The run's time is its moving time:** the time Health holds for the workout less every pause it can be shown to
     hold. Read in this order, the first that answers:
     - **(a) Health has already taken pauses out:** the workout's duration is a second or more under its end less its
       start. The duration, as today.
     - **(b) The workout's route:** the steps between its points, each in order, added up, leaving out every pause.
       A pause is a step of more than 10 s whose two points lie less than 1 m apart for each second of it (a runner
       standing or walking slowly). A longer step that covers ground at a run's speed is a lost signal, not a pause,
       and counts.
     - **(c) The watch app's own walking and running distance entries inside the workout:** the time their spans
       cover, overlaps counted once, when their metres add up to the workout's distance within 2%. A stretch none of
       them covers is a pause only when it is more than 10 s long.
     - **(d) Otherwise the duration, as today.**
     A moving time under half the duration, or of no whole second, is not trusted: the duration stands.
  2. **Every place the import uses the time takes the moving time:** the run card's fields (`runLogFields`, whose
     parameter is already named `movingS`), the rest day's record, two runs of one date added (`watchSum`), and the
     import's `seconds` in `ia_watch`, which Your watch's line shows. No field is added and none changes shape: the
     number is the moving one.
  3. **The distance entries are read with their edges in** (the measure's finding 4): an entry that starts at the
     workout's start or ends at its end is one of the workout's own. The window that (c) reads is the one the third
     source of a distance reads (`distanceOf`), so both take it.
- **What deliberately does not change.** Which runs are read and where they go; the distance, but for an entry at
  an edge in the third source; the ids; every word on the screen; the hand log, the recorder and its Save; every
  stored key's shape. **No stored entry is rewritten:** a run already imported keeps its time, the athlete's edit
  being the way to change it, as for every logged run (one paused import in Mario's record, made in IA Next, whose
  store nothing reads now). What any program prescribes.
- **Expected values, typed from the arithmetic** (for the build's tests). One run of 1,380 s end to end, 3,200 m, a
  180 s pause from +600 s to +780 s; METRES_PER_MILE = 1,609.344.
  - With pause events and a duration of 1,200 s: 1,200 s (a). On a time dose: `run_dist` "1.99", `run_mins` "20.00",
    `run_pace` "10:03/mi"; on a rest day `{ mins: 20, dist: 1.99 }`.
  - No events, duration 1,380 s, a route a point every 5 s with no point between +600 and +780 s, standing still
    across the gap: 1,200 s (b), and the same fields.
  - The same route with the athlete running across the gap (the two points 480 m apart, 2.67 m a second): 1,380 s,
    a lost signal.
  - No events, no route, 20 entries of 160 m a minute over [0, 600] and [780, 1,380] s: 1,200 s (c).
  - No events, no route, one entry of 3,200 m over the whole run: 1,380 s (d). Today's fields, `run_mins` "23.00",
    `run_pace` "11:33/mi".
  - Entries adding to 3,000 m against the workout's 3,200 m (6% short): 1,380 s (d).
  - A route whose pauses leave 600 s of a 1,380 s duration: 1,380 s (under half).
  - Two such runs on one date, each 1,200 s moving: 2,400 s.
- **The case against.** (1) It may fix nothing for COROS: whether COROS writes a route, or distance entries finer
  than the whole run, is not measured (the measure, section D). If it writes neither, (d) answers every COROS run and
  the card reads as today. That is why the build starts by reading it, and why the rule falls back to today's time
  rather than guessing. (2) A step rule can be fooled: a runner who walks at over 1 m a second through a pause has
  the walk counted as moving time, as COROS's own auto pause would. (3) The other way out is COROS's own workout
  time, which only COROS's API holds (D292's first route: a sign in, a token, COROS's terms); this ruling keeps to
  Health.
- **The build's first step, before any edit (standing ruling 7).** Read what COROS writes, from Mario's Health
  export (Health, his picture, Export All Health Data), in the scratchpad, counts only into the repo: for each COROS
  run, its events, whether it has a route and the route's gaps, and how many distance entries it has and how long
  each lasts; for the paused run, whether (b) or (c) finds its pause. If neither does, the build stops and the
  ruling goes back to coach before anything is written.
- **Who builds it:** Opus. It changes no stored key's shape and rewrites nothing stored (Mario's model rule,
  2026-12-13).
- **Release:**

## D353: its first step read on Mario's Health export, and refuted for COROS (2026-12-16)

- **Date:** 2026-12-16, Post-v1.3.0, `chat/paused-run`. Mario: "do that first step then see if you can work a
  viable fix after those results". **Measure:** `tests/measure/watch-import_paused-run.md`, section D2.
- **Finding.** In Mario's Health export every COROS run (14 of 14) has no events, no route, one distance entry from
  its start to its end, and a duration equal to its span. COROS's heart rate runs once a minute straight through
  the pause. Health holds no trace of a COROS pause, so none of D353's three sources answers for COROS, and D353 as
  ruled would change no COROS run. **Its premise is refuted for COROS (standing ruling 7): nothing is built, and the
  ruling is back with coach.**
- **What stays true of D353:** a watch app that saves its pauses as events is already right (the simulator, runs A
  and B), and a route or fine distance entries would carry a pause (run C). Those hold for any other watch; none
  of them is Mario's.
- **Coach's reading: the one place COROS's moving time lives is COROS's own record.** COROS keeps a workout time
  with the pause out and a total time with it in, and its API hands both back per activity (read through the
  connector for every one of his 16 runs). D292 ruled that route first and measured it: the athlete signs in to
  COROS from the app (a public client with PKCE, no client secret), the token stays in the phone's Keychain, no
  server; its open point is COROS's self serve terms (D292 call 4). Read for this bug alone, it would be: Health
  still finds the run and fills the card, and where the athlete has signed in to COROS, the app asks COROS for the
  activity that started at the same second and takes its workout time.
- **The case against:** a sign in to a second service, and a build of its own, for 1 run in 16; COROS's terms not
  yet confirmed; and the card's time is already one edit away.
- **Awaiting Mario:** whether to measure that COROS sign in route next (recommended), or to leave a paused COROS run
  for the athlete to edit. No new D-code is issued until he picks.
- **Release:** none.

## D354 P-COROSTIME: signed in to COROS, a run from the watch takes COROS's own workout time (proposed 2026-12-16, awaiting Mario)

- **Date:** 2026-12-16, Post-v1.3.0, `chat/paused-run`. **Ruled by:** coach, on the measure; awaiting Mario's concur.
  **Replaces** D353 for the build (D353's Health sources answer no COROS run; nothing of D353 is built). **Amends**
  D292 Amendment 2 (Health is the route) by one read beside it. **Measure:** `tests/measure/watch-import_paused-run.md`,
  sections D2, G and H.
- **Finding.** Health holds no trace of a COROS pause (D2). COROS's own record holds the run's workout time, the pause
  out, beside its start and end (G), and COROS lets an app read it once the athlete signs in, with no application
  (G). Tried at COROS's servers (H): a new app registers at once as a public client, with the browser sign in and
  refresh only; COROS takes a web address back to the app and refuses an app's own scheme; its sign in page opens.
- **The coaching argument.** D353's: the log is the work, and the work is the moving time, which COROS shows him on
  his wrist. Health cannot give it, so the app asks the one place that has it, once he has said it may.
- **What changes (the Expo app).**
  1. **Your watch on Profile, with COROS picked, carries one more row: Sign in to COROS.** It opens COROS's own sign
     in page in iOS's sign in sheet. Signed in, the row reads as signed in and offers Sign out. No line explains it.
  2. **The sign in:** the browser sign in with PKCE as a public client (no client secret exists), registered once at
     COROS under the app's name with one return address: a small web page of ours that hands the sign in back to the
     app. The tokens (30 days, refresh 180, rolling) stay in the phone's Keychain: never in the app's store, a
     backup or the repo. Sign out revokes them at COROS and deletes them.
  3. **The read:** as today, Health finds the run and places it. When signed in, the app asks COROS for that date's
     runs (`querySportRecords`, through COROS's MCP endpoint) and takes the run whose start lies within 2 minutes of
     Health's and whose total time equals Health's duration within 2 s. Its workout time is the run's time: the
     card's minutes and pace, the rest day's minutes, two runs of one date added, and the import's `seconds`.
  4. **When COROS does not answer** (no signal, a token run out, no match): the run goes in with Health's time, as
     today. At the next read COROS answers, the time is put right while the card or the rest day still holds exactly
     what the import wrote (the rule two runs of one date already follow). Once the athlete has edited the run, it is
     left alone.
  5. **A token COROS refuses** signs the app out: the row offers Sign in to COROS again. Nothing else on the screen.
- **What deliberately does not change.** Health stays the route: which runs are read, where they go, their
  distance, the ids. Not signed in, every run reads as today. No stored key changes shape and nothing stored is
  rewritten but an import's own untouched entry (item 4). Every word on the screen but the row. What any program
  prescribes.
- **Mario's call on security (CLAUDE.md, Security).** "The page and the iOS app cannot keep a secret" is about what
  is built into the bundle. A token his own sign in grants at run time, kept in the Keychain, is not that, but the
  section does not say so (D292 call 1, never settled). Recommended, one line added to the section: "A token the
  athlete's own sign in grants at run time lives in the iOS Keychain, never in the bundle, the store, a backup or
  the repo."
- **Expected values (for the build's tests; the simulator's made up run, METRES_PER_MILE = 1,609.344).** Health:
  1,380 s from start to end, 3,200 m, one entry; COROS: the same start, total 1,380 s, workout 1,200 s. Signed in:
  1,200 s; on a time dose `run_dist` "1.99", `run_mins` "20.00", `run_pace` "10:03/mi"; on a rest day
  `{ mins: 20, dist: 1.99 }`. Signed out: 1,380 s, "23.00", "11:33/mi". COROS's start 3 minutes off Health's, or
  its total 5 s off: no match, 1,380 s. COROS not answering, then answering at the next read with the card
  untouched: 1,200 s. The card edited in between: left as edited.
- **The case against.** A second sign in, a new package (the Keychain), a return page of ours, and a read from
  COROS beside Health, for 1 run in 16; text answers from COROS's tools that the build must read with care (whether
  its answer carries structured data beside the text is the build's first thing to read); COROS's self serve terms
  not confirmed with COROS (D292 call 4: ask before any athlete but Mario). And the card's time is one edit away
  today.
- **The build's first steps.** Register the app's client at COROS once, with the return page's address. Build the
  return page. Then sign in on the simulator with Mario's own hands on COROS's page (never typed by a session), read
  one date, and confirm the paused run comes back at its workout time, before any of items 3 to 5 is written.
- **Who builds it:** Opus. A token in the Keychain is not a stored key of the app's store and is not in the backup;
  nothing stored changes shape.
- **Release:** v1.5.0 (Minor, Mario 2026-12-19, "MINOR 1.5.0"), with Amendment 2.

## D354 Amendment 1: two layers, so every watch on the pick is timed with its pauses out (Mario, 2026-12-19)

- **Date:** 2026-12-19, Post-v1.4.1, `chat/paused-run`. **Asked by Mario:** "we have to make solutions for all or
  most of the main watches people have ... let's make sure the solution is broad". **Concurred:** "yes", to the two
  layers below. **Amends** D354 (COROS alone) and **brings D353 back** as its first layer; together they are the
  ruling the build follows. **Measure:** `tests/measure/watch-import_paused-run.md`, sections A, D2, G, H and I.
- **Finding (section I).** The pick offers COROS, Garmin and Apple Watch (D292 Amendment 3, every watch on the pick).
  An Apple Watch run carries its pauses as events, and Health's duration already leaves them out (the simulator,
  run A). A COROS run carries no trace of a pause in Health (Mario's export), and COROS lets an app read its own
  record by the athlete's sign in, with no application. What Garmin Connect writes to Health is not measured (no
  Garmin here), and Garmin's API is open to approved businesses only. Polar's API is self serve and Suunto's is for
  partners; neither is on the pick.
- **The rule, in two layers, the first that answers.**
  1. **Health, for every watch (D353 item 1, unchanged):** (a) the duration when Health has taken pauses out; (b)
     the route's pauses; (c) the gaps between the watch app's own distance entries; else (d) the duration. A run
     needs no sign in for this layer. Apple Watch is right by (a) today; Garmin is right by (a), (b) or (c) if
     Garmin Connect writes any of them.
  2. **The watch's own account, where Health holds nothing and the maker lets an app read it:** COROS, by D354's
     sign in and read, unchanged. The row Sign in to COROS shows only while COROS is the watch picked. A layer 2
     answer replaces a layer 1 answer of (d) and nothing else.
  Neither layer answers: the duration, as today; the athlete edits the card.
- **The order of the build.** Layer 1 first, as one release, built and proved on its own (no sign in, no new
  package, no Keychain). Layer 2 second, as the next, with D354's first steps (the client registered, the return
  page, Mario's own sign in on the simulator) before its read is written.
- **Garmin, carried open:** read a Garmin Connect run's Health record when a tester with a Garmin sends a Health
  export; if Health holds its pauses by none of (a) to (c), Garmin's line here is reopened. Nothing is built for
  Garmin's account (its API is not open to this app).
- **Security (D354, Mario's call):** the line D354 recommends for CLAUDE.md, Security, is asked of him with layer 2's
  build, before any token is kept. Layer 1 keeps nothing new.
- **What deliberately does not change.** D353's and D354's own lists. No stored key changes shape; no stored entry
  is rewritten but an import's own untouched entry (D354 item 4). What any program prescribes.
- **Expected values:** D353's for layer 1, D354's for layer 2, both typed on the simulator's made up run (1,380 s
  end to end, 3,200 m, a 180 s pause). An Apple Watch run with its two events and a duration of 1,200 s: 1,200 s,
  signed in to COROS or not. A Garmin run with no events, no route and one entry: 1,380 s, and no COROS read.
- **Who builds it:** Opus, both layers (nothing stored changes shape).
- **Release:** layer 2 (D354) in v1.5.0 (Minor, Mario 2026-12-19). Layer 1 (D353) built and held unlanded on `hold/moving-time` (Mario, 2026-12-19, "yes hold it"): its route and entry gaps may read a long stop at a light as a pause on a watch that records sparsely, unmeasured; Garmin's Health export first.

## D354 Amendment 2: a run waits for COROS instead of being put right later; the client registered; the security line (Mario, 2026-12-19)

- **Date:** 2026-12-19, Post-v1.4.1, `chat/paused-run`. **Ruled by:** the session, on the build's form (CLAUDE.md, What
  is Mario's: form is the session's to decide and record); Mario's own calls named where they are his.
- **Layer 1 held.** Mario asked what the import shows for a stop at a light with the watch left running. Answer: the
  full time, on a route recorded each second. But a watch that records points sparsely when still (Garmin's smart
  recording), or a run with no route whose distance entries stop while standing, could read a long stop as a pause:
  unmeasured. Mario: "yes hold it, build the COROS sign in". D353 is built (`hold/moving-time`, eee0db6) and not landed.
- **Item 4 changed.** D354 put a run that came in with Health's time right at a later read while its entry was
  untouched. That needs a mark on the import's record of where its time came from: a new field in `ia_watch`, which
  D354 says does not change shape. In its place: **signed in, a new COROS run COROS does not answer for waits for the
  next read, up to 24 hours from its start; after that it goes in with Health's time.** A run COROS answers for but
  does not hold goes in with Health's time at once. Nothing stored changes shape and nothing is rewritten.
- **The first steps, done.** The return page `oauth/coros.html`, live from main (pull request 126). The Asylum
  registered at COROS on Mario's "yes go ahead": a public client, client id `2bf6fa00-75f7-42e2-8052-147b8a16fbb0`
  (public by design: no secret exists), the return page its one address, code and refresh grants. Mario signed in
  with his own hands in the browser pane; the code came back through the page with its state; one read of a past
  date found his paused run and its workout time; both tokens were revoked at once and none was written to disk.
  COROS's page says the app may read "previous workouts within 24 hours"; the read of a run two weeks old answered.
- **Security (Mario's call, "yes go ahead").** CLAUDE.md, Security: "A token the athlete's own sign in grants lives in
  the Keychain alone (D354)." The item is this phone only, never synced or in a backup, readable after the first
  unlock (a read Health wakes the app for may run locked).
- **The packages.** expo-secure-store 58.0.4 (the Keychain), expo-web-browser 58.1.0 (iOS's sign in sheet,
  ASWebAuthenticationSession), expo-crypto 58.0.9 (PKCE's random bytes and SHA-256).
- **Seen on the simulator (2026-12-19):** the sign in from the app, end to end, by Mario's own hands, and Sign out. iOS's
  sheet names the app "TheAsylum", its bundle name: not ruled, raised to Mario.
- **Release:** v1.5.0.
