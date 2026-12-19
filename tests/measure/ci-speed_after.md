# CI speed, the after-picture (Post-v1.4.1, 2026-12-18)

The pipeline of 05963e5 on `dev`, read the way the before-picture was (`tests/measure/ci-speed_before.md`): GitHub's
own job and step times (`gh run view <id> --json jobs`) and the jobs' logs. Four runs, one after another, with no
other push between them. Minutes, from the push to the last check.

## The four runs

| run | commit | what it is | tests | app and backend | e2e | native (Expo) | wall | result |
|---|---|---|---|---|---|---|---|---|
| 50426662892 | 34847b2 | cold: no kept app, both Macs build | 5.9 | 0.9 | 2.0 | 37.6 | 37.6 | green |
| 50431426194 | d896b8d | warm: a change the flows read and the built app does not | 7.9 | 0.7 | 2.1 | 14.8 | 14.8 | green |
| 50433117955 | 21f9517 | a flow broken on purpose (`run-day` asserts a line no screen draws) | 7.7 | 0.8 | 1.6 | 18.3 | 18.3 | red, as it must |
| 50435134640 | d18945c | the break reverted: a tree CI had already proved | 7.8 | 0.5 | 2.5 | 0.4 | 7.8 | green |

Before, on run 49689988448: tests 7.5, `native (Expo)` 40.7, wall 40.8.

- **A commit that changes JavaScript, the flows or core, and no native input: 14.8 minutes**, against 40.8.
- **A commit that changes nothing `native (Expo)` reads: 7.8 minutes**, the tests' own time, with `native (Expo)` green
  in 0.4. The before-picture's docs commit paid 42.9 minutes of it.
- **A commit that changes a native input, a new Xcode, or a raised `CACHE_EPOCH`: 37.6 minutes**, against 40.7. Xcode
  is still 16 to 19 minutes of it and nothing here shortens that.
- **A pull request for a tree its push already proved: 27 seconds**, against 37.4 minutes. Seen on pull request 123
  (run 50500266933, 2026-12-19, tree 8bf3fbc): `ci-proof` printed "reusing the proof: push run 50446996284 proved
  this tree on dev", every required check passed, and the flows and the test shards were skipped. The pull request
  before it (run 49696906438, 2026-12-16) ran the whole suite again in 37.4 minutes.

## The cold run, 50426662892

| part | Mac 1 | Mac 2 | before, one Mac |
|---|---|---|---|
| package install (`npm ci`, frontends/native) | 291 s | 297 s | inside 0.7 min of setup |
| build step: prebuild, CocoaPods, Xcode, the bundle proof | 1346 s | 1366 s | 18.7 min |
| of it, `ios.mjs` from prebuild to the built app | 1317 s | 1346 s | |
| the simulator booted, from the warm run's start | 193 s | 120 s | 2.4 min |
| the driver ready, from the warm run's start | 1766 s | 1580 s | 2.4 + 1.3 + 3.7 min after the build |
| the flows waited for the driver | 66 s | 0 s | |
| this Mac's flows step | 435 s | 327 s | 20.2 min for all four |
| the flows | first-program 178 s, lift-day 144 s | life-happens 155 s, run-day 147 s | |

Both Macs printed "bundle proved on this build: the JavaScript (5613822 bytes), its bytecode and the Expo config, each
byte for byte Xcode's own". Mac 2 kept the app (22,927,348 bytes as GitHub stores it, key
`native-app-e1-3dff0d90…`); Mac 1's save of the same key was refused with a warning, which fails nothing. The verdict
job kept the proof of these inputs (`native-proved-e1-…-2026-W51`).

The simulator and the driver share each Mac with the install and the build, and all three slow down: the install
took 5 minutes against under one, the build step 22.5 minutes against 18.7, the driver 26 to 29 minutes against about
7. The run still came out 3 minutes ahead, because the flows waited at most 66 seconds for a driver that used to
start after the build.

## The warm run, 50431426194

| part | Mac 1 | Mac 2 |
|---|---|---|
| package install | 189 s | 224 s |
| the kept app restored, this commit bundled into it (`ios.mjs bundle`) | 32 s (30 s in `ios.mjs`) | 22 s (21 s) |
| the simulator booted | 124 s | 98 s |
| the driver ready | 393 s | 382 s |
| the flows waited for the driver | 36 s | 64 s |
| this Mac's flows step | 535 s | 511 s |
| the flows | first-program 247 s, lift-day 138 s | life-happens 195 s, run-day 188 s |
| the job | 14.3 min | 14.2 min |

No prebuild, no CocoaPods, no Xcode. What sets the 14.8 minutes now: about 1.5 minutes to the warm run's start, 6.5
minutes for the simulator and the driver, then two flows of 2.5 to 4 minutes each. The slow install costs nothing
here: it ends before the driver is ready. Starting the simulator after the install would start the driver later and
gain nothing, so the order stays.

## The broken run, 50433117955

`run-day` failed in 87 s on Mac 2: `Assertion is false: "A line no screen of the app draws (the deliberate break of
Post-v1.4.1, reverted in the next commit)" is visible`. `native flows (2 of 2)` went red, and the required check
`native (Expo)` with it. `life-happens` passed before it on the same Mac. The break was reverted in d18945c.

**A second flow went red that was not broken.** On Mac 1, `first-program` failed at step 6 of 6: `"Name your program"
is visible` was false. The screenshot Maestro kept shows that screen drawn, and the view hierarchy it kept holds the
line. The driver's log has one fetch of the status bar's hierarchy taking 24.4 s (02:51:58 to 02:52:22, where the
fetches before it took 0.1 s): the assertion's wait ran out inside it. `lift-day`, next on the same Mac, passed in
239 s with one fetch of 6.8 s and one tap of 8.2 s. That Mac was slow throughout: its install took 5 minutes and its
driver 431 s.

This is the freeze of run 49953498952 (a tap that took 22 s, before this pass) at another step. The second tap on
Build New Program covers the first tap alone. Of the ten runs that ran the flows (the before-picture's seven and
the first three here), two went red on it, both on `first-program`, the flow that runs first on its Mac.

Mario ruled a second try (2026-12-18): a flow that fails runs once more from its own fresh start, a flow that fails
both tries is red, and one that needed its second try prints a warning on the run with its first failure
(`tests/maestro/second-try.mjs`, `tests/maestro/README.md`). It is built after these four runs; its own three runs are
under "The second try, on `dev`", below.

## The reverted run, 50435134640

The tree is d896b8d's, which run 50431426194 proved. `proof` found `native-proved-e1-58dd8815…-2026-W51`, both
`native flows` jobs were skipped, and `native (Expo)` was green 0.4 minutes after the push. GitHub lists the skipped
pair as one line, `native flows (${{ matrix.shard }} of 2)`: it does not fill in a matrix job it never starts.

## The second try, on `dev`

Three more runs, 2026-12-19, with the second try and the checks of this pass in place.

| run | commit | what it is | tests | native (Expo) | wall | result |
|---|---|---|---|---|---|---|
| 50440742124 | 63f8088 | the build script changed, so the kept app's key did: both Macs build | 5.8 | 38.0 | 38.0 | green |
| 50444452755 | 8060c55 | `run-day` broken on purpose again | 6.1 | 17.8 | 17.8 | red, as it must |
| 50446140138 | 0902764 | the break reverted: 63f8088's tree | 8.0 | 0.5 | 8.0 | green |

On the broken run `run-day` failed in 93 s, the runner printed "run-day failed (Assertion is false: … is visible);
running it once more", and it failed again in 124 s: `1 of 2 flows passed`, exit 1, `native flows (2 of 2)` and
`native (Expo)` red. A flow that is broken is red on both tries. `life-happens` passed before it in 123 s, and the
other Mac passed `first-program` in 315 s and `lift-day` in 159 s, each on its first try. No run here needed a
second try that then passed, so the warning GitHub shows for one has been seen in its unit test alone.

On the cold run both Macs' warm runs ended with the driver not ready (at 1631 s and 1582 s, three tries each beside
the Xcode build), and the runner started the driver itself after the build, as it is written to: the flows passed in
156, 104, 156 and 140 s. The build step took 1471 s and 1473 s against 18.7 minutes before this pass.

## The pull request that did not wait, 50500983561

Pull request 124 (tree 660c49b, two record files) was opened 42 seconds after its push. The push run, 50500915938,
was still going, so `ci-proof` printed "running every check: the push run on dev for 660c49b is not green
(50500915938: in_progress)" and the pull request ran everything.

| run | what | time |
|---|---|---|
| 50500915938 | the push to `dev` | 6.7 minutes, green |
| 50500983561 | its pull request | 42.6 minutes, green |

- **Both Macs built the app from nothing** ("Cache not found" for the app's key on each): GitHub lets a pull request's
  run read what `main` and the pull request itself kept, not what a push to `dev` kept. So a pull request that
  runs everything is always a build from nothing, twice over.
- **The pull request was 36 minutes behind a run that was 6 minutes from green.**

What changed: `ci-proof pull-request` now waits for a push run of the same tree that is still going, a look every
30 seconds for up to 45 minutes, and reuses its proof when it turns green. A push run GitHub has not listed yet is
given 2 minutes to appear. A run that ends red, or the limit, is "run everything", as before. The three jobs that ask
(`proof`, `app and backend`, `e2e`) carry the 45 minutes in their limits. The rules are a hand table on a clock no
test waits on (`tests/unit/ci-proof.test.ts`, 12 tests red on 660c49b).

Seen in CI on pull request 125 (run 50518141859, tree d6d7008), opened 7 minutes into its push run, 50517400961:
`proof` printed "waiting: the push run on dev for d6d7008 is still going (50517400961: in_progress)" 16 times, then
"reusing the proof", and the pull request was green 46 seconds after the push run, 8.9 minutes after it was opened.
The push run took 15.1 minutes. The flows and the test shards were skipped. The tool run on Mario's Mac against the
same push run waited 14.6 minutes and reused it too.

## The tests job

| run | half 1 | half 2 | the required check |
|---|---|---|---|
| 50426662892 | 247 s | 302 s | 5.9 min |
| 50431426194 | 408 s | 407 s | 7.9 min |
| 50433117955 | 398 s | 348 s | 7.7 min |
| 50435134640 | 260 s | 418 s | 7.8 min |

Seconds are Vitest's step. One machine ran the whole suite in 7.1 to 14.1 minutes before; two run it in 5.9 to 7.9.
The halves swing from 247 to 418 s on the same files, so the machines differ more than the split does.

## What was weighed and left

- **Four Macs, one flow each.** It would take the second flow off each Mac, 2.5 to 4 minutes, for about 11 minutes
  warm. It doubles the Macs a push waits for, and the before-picture has a Mac queued for 26.6 minutes. Left at two.
- **The driver started after the build on a cold run.** Beside Xcode the driver's start fails or takes 26 minutes
  and more (runs 50426662892 and 50440742124), and the build step runs 22 to 25 minutes against 18.7. Starting only
  the simulator beside a build from nothing, and the driver once it ends, would give those minutes back on a cold
  run and change nothing on a warm one. Not built: a cold run is the rare one.
- **One Maestro session for the four flows.** Not measured: the session could not run on this Mac's simulator, and
  two Macs gave the time without touching each flow's fresh store.
- **Keeping CocoaPods or Xcode's build folder.** The build folder is 4.8 GB for an 86 MB app. The kept app replaces
  both on every commit that changes no native input, and a native change builds from nothing on purpose.

## When a kept thing is wrong

A stale kept app or a stale proof can only come from an input missing from its key: `APP_KEY_INPUTS`
(`frontends/native/scripts/prebuild-stamp.mjs`) and `NATIVE_INPUTS` (`tools/ci-proof.mjs`). Three ways clear both:
raise `CACHE_EPOCH` in `.github/workflows/pipeline.yml`; run the workflow by hand with "fresh" ticked; or delete the
entries (`gh cache list`, `gh cache delete <key>`). The proof also ends with its ISO week.
