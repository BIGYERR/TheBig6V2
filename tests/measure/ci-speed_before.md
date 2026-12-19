# CI speed, the before-picture (Post-v1.4.1, 2026-12-17)

What a push to `dev` and a pull request into `main` wait on, read from GitHub's own job and step times
(`gh run view <id> --json jobs`) and from the jobs' logs. No pipeline file was changed to make this.

## Every job, the newest green `dev` run

Run 49689988448 (push, d40ac9b, v1.4.1), wall 40.8 min:

| job | time | where it goes |
|---|---|---|
| unit and integration tests | 7.5 min | Vitest 7.1 (170 files, 2,819 tests, 427.71 s), type check 0.1, installs 0.2 |
| app and backend | 0.4 min | the website and admin 0.2, the backend 0.1 |
| e2e | 1.8 min | the Docker e2e 1.6 |
| native (Expo) | 40.7 min | the Xcode build 18.7, the Maestro step 20.2, the rest 1.8 |

The pipeline is as slow as its slowest job, so it is as slow as `native (Expo)`.

## The same jobs over the last seven runs

| run | event | commit | tests | app and backend | e2e | native (Expo) | macOS wait | wall |
|---|---|---|---|---|---|---|---|---|
| 49953498952 | push | 75a62e6 (docs only) | 13.5 | 0.7 | 2.0 | 42.9, red | 10.3 | 53.2 |
| 49696906438 | pull request | d40ac9b | 8.6 | 0.8 | 1.6 | 37.3 | 0.1 | 37.4 |
| 49689988448 | push | d40ac9b | 7.5 | 0.4 | 1.8 | 40.7 | 0.1 | 40.8 |
| 49657064649 | pull request | 19d0e52 | 14.1 | 0.7 | 1.8 | 39.5 | 26.6 | 66.1 |
| 49655525317 | push | 19d0e52 | 8.5 | 0.6 | 2.6 | 14.8 | 5.0 | 19.9 |
| 49466224088 | pull request | 9a86a50 | 7.1 | 0.7 | 1.8 | 38.6 | 0.0 | 38.6 |
| 49466218409 | push | 9a86a50 | 7.4 | 0.6 | 1.7 | 45.6 | 0.1 | 45.7 |

Minutes. "macOS wait" is how long `native (Expo)` waited for a Mac before it started.

Four things the table shows:

1. **Every release is proved twice.** A push and the pull request that follows it run the same four jobs on the same
   commit: d40ac9b cost 40.8 and then 37.4 minutes, 19d0e52 cost 19.9 and then 66.1, 9a86a50 cost 45.7 and 38.6.
2. **A docs commit pays the whole iOS build.** 75a62e6 changed the handoff alone and ran 42.9 minutes of
   `native (Expo)`, which then went red on a lost tap (below).
3. **The Macs differ by three.** The same job took 14.8 minutes on run 49655525317 (build 6.7, Maestro 6.9) and 45.6
   on run 49466218409. Nothing in the repo chooses the Mac.
4. **The tests job doubles on a slow machine**: 7.1 to 14.1 minutes over the seven runs.

## Inside `native (Expo)`, run 49689988448

| part | time | read from |
|---|---|---|
| checkout, Node, the tool versions, `npm ci`, type check | 0.7 min | step times |
| `expo prebuild` | 4 s | 01:09:20 to 01:09:25 |
| `pod install`, 110 pods | 2.1 min | 01:09:25 to 01:11:34 |
| `xcodebuild`, Release, simulator, from nothing | 16.4 min | 01:11:34 to 01:27:57 |
| Maestro download, `npm ci` in tests | 0.4 min | step times |
| the simulator boots | 2.4 min | 01:28:25 to 01:30:47 |
| the app installs on it | 1.3 min | 01:30:47 to 01:32:02 |
| Maestro's driver starts | 3.7 min | "driver ready in 224 s" |
| four flows, their own steps | 7.8 min | 2m53s, 1m40s, 1m26s, 1m47s |
| four flows, around their steps | 4.8 min | each flow's whole time less its steps: 93, 62, 58 and 73 s |

The simulator and the driver need nothing the build makes, and start only after it ends: 6.1 minutes that could run
beside the 18.7.

## What the build is made of

`xcodebuild` compiles 110 pods and the app, and only then bundles the JavaScript. Most commits change JavaScript
alone. Measured on this Mac, on the app `chat/all-watches` built from the same sources:

- the built app is 86 MB; the build folder that made it is 4.8 GB (`du -sh`);
- `expo export:embed` and `hermesc`, run by hand with the arguments Xcode's bundling phase passes, take 6 s and 3 s;
- the plain JavaScript they write is the file Xcode wrote, 5,613,822 bytes, with an empty `diff`;
- `hermesc` on that file at Xcode's own path gives the bytecode in the app, the same to the byte (`cmp`). Compiled
  from another path it differs by 82 bytes: the bytecode names the file it came from.

So a kept app with fresh JavaScript is the app Xcode would have built, for any commit that changes no native input.

## The tests job

Whole suite on this Mac (`npx vitest run unit integration sweeps --reporter=json`): 170 files, 2,820 tests, 917 s of
file time. The sweeps are 36 files and 831 s of it, integration 55 files and 77 s, unit 79 files and 9 s. The five
slowest files: `sweeps/adjacent-day-dedupe` 141.6 s, `sweeps/duplicate-movements` 130.2 s, `sweeps/equipment-tiers`
89.3 s, `sweeps/long-run-day` 63.6 s, `sweeps/run-week-layout` 62.4 s.

Vitest's own two-way split (`--shard=1/2`, `--shard=2/2`) puts 85 files and 499 s in one half, 85 files and 417 s in
the other, and every file in exactly one. A three-way split is worse balanced: 408, 213 and 295 s.

## The red run, 49953498952

`first-program` failed at its second step: "What are you training for?" was not visible. Its screenshot shows Your
Programs still standing. Maestro's log has the tap on Build New Program sent at 21:28:46 and returning at 21:29:08,
22 seconds later, on a Mac where the driver had taken 235 s to start. The other three flows passed. The commit
changed no code. The first tap after a first launch was lost on a slow Mac; the same class of loss as the first key
typed (pipeline run 49213734984, `tests/maestro/README.md`).

## What follows from the numbers

| move | what it would save | from |
|---|---|---|
| keep the built app, bundle the JavaScript into it | 18.7 min to under 1 on a commit that changes no native input | the build, above |
| boot the simulator and start the driver beside the build | up to 6.1 min | the Maestro step |
| start Maestro once for the four flows | part of 4.8 min | the flows' start-up |
| pass `native (Expo)` at once when its inputs were already proved | the whole job on a docs commit | 75a62e6 |
| reuse the push's proof on the pull request for the same tree | a second 37 to 66 min per release | the seven runs |
| split the tests job in two | 7 to 14 min down to about 4 to 7 | the tests job |

Each is measured again after it is built: `tests/measure/ci-speed_after.md`.
