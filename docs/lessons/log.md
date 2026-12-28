# The lessons log

What went wrong, when, with its numbers, and what catches it now. No session loads this file by default: `CLAUDE.md`
holds the principles and the pointers, and this holds the history behind them. It was cut out of `CLAUDE.md`, the four
agent files and the three skills on 2026-12-18 (Post-v1.4.1, Mario: "we are taking lessons learned and doing the
opposite of what we are supposed to, just take notes and dont improve test or figure out how we could have caught
them in the first place! lets turn that around!"). The paragraphs as they stood are in git:
`git show 34847b2:CLAUDE.md`, and the same for `.claude/agents/*.md` and `.claude/skills/*/SKILL.md`.
`docs/lessons/inventory.md` is the list he said yes to, row by row.

**The standing rule.** When something goes wrong, the first question is what check would have caught it. Build that
check: a test, a hook, a guard in a tool, with a test that is red before it and a twin that shows it fire. Write
prose only for a judgement no tool can make, in one line. Then add the incident here, in one entry: when, what
happened and its numbers, and the check or the line that now holds it.

"Catches it now" names a tool or test where one exists, and "judgement" where the line in `CLAUDE.md` or a hat's
checklist is all there is.

## Versions and names

| when | what happened | catches it now |
|---|---|---|
| Post-V239 | Mario had to say more than once that a future release is never written `V<N>`; the build once called "V240" is `v0.240.0`. | `tools/guard.mjs --staged` and `--message` refuse one in an added line, a file's name or a commit message |
| Post-v0.239.1 | Feature files had been named for versions (`v<version>_rulings/`); a test's name said which build wrote it, not what it covers. | the guard refuses a new test, snapshot, measure script or decision file named for a version |
| V192, V193 | Pages reported `built` with no error while several commits behind. | gone with the page's deploys: Pages serves the frozen page; the deploy picture reads TestFlight (`tools/session-start.mjs --deploy`) |
| V202 | A build shipped from another session mid-design, so the version moved under a ruling. | the guard reads every branch at commit (`tools/claims.mjs`); judgement: re-read HEAD right before the edit |
| Post-v0.251.1 | A version went up to TestFlight once and a fix was the next PATCH; the rule ended with today's lane at the cutover. | `frontends/native/scripts/testflight.mjs gate`, `tests/unit/native-testflight.test.ts` |
| Post-v0.254.0 | A ruling was promised to Mario as D265 in chat; a concurrent session issued D265 first, and it shipped as D266. | the guard refuses a D-code another branch holds; judgement: "the next D-code" until the registry line is written |
| v0.250.0 | The D258/D259 registry line reached `dev` while `docs/decisions/speed-work.md` stayed untracked. | the guard refuses a registry line that issues a D-code no decision file holds |
| Post-v0.259.4 | The iOS 15 chat read D280 and 0.259.2 on `dev` and wrote D281 and 0.259.3, which `chat/swipe-deck` already held; both were renumbered before any push, and PATCH 0.259.3 shipped as 0.259.4. | `tools/claims.mjs` reads every chat branch; the guard runs it at commit |
| Post-v0.262.1 | A pass that left the version unmoved was asked for a bump. | judgement: a pass that ships no version asks none; the message guard refuses a subject that names a version the commit does not move to |
| Post-v0.262.4 | Session start's grep for the handoff's version held `[^\n]`, which the system's grep reads as "not a backslash, not an n": from a script it printed nothing. | `tests/unit/handoff-record.test.ts` and the guard read the record; `tools/session-start.mjs` prints it |

## Chats, worktrees and pushes

| when | what happened | catches it now |
|---|---|---|
| Post-V238 | V238's final hash went red on another session's files written into `tests/measure/` mid-proof; `git add -A` would have carried them. | one chat per worktree; judgement: stage by path |
| Post-V239 | The semver worktree pushed three commits straight to `origin/dev` while the main checkout held four unpushed ones: `dev` forked, 4 ahead and 3 behind. | `.githooks/pre-push` refuses a push from a worktree |
| 2026-11-08 | The swipe-deck chat pushed `dev` and carried this chat's unpushed v0.256.0 with it, because every chat committed onto one shared `dev`. | `.githooks/pre-commit` refuses a commit on `dev`; `tools/land.mjs` lands one chat; `.githooks/pre-push` refuses a push that carries two |
| Post-v0.261.5 | A worktree chat could make a release's tag and not push it. | `tools/land.mjs --tag` pushes it from the main checkout |
| 2026-11-24 | Twenty-five finished worktrees held 58 GB of packages and iOS builds; the disk filled and Docker stopped. | `tools/session-start.mjs` lists every worktree with its size and whether it can go; `tools/land.mjs --close` |
| 2026-11-27 | Twenty-seven merged branches had piled up behind removed worktrees; `native-this-week` had held one unlanded commit and 4.1 GB for 13 days with no session saying so. | `tools/session-start.mjs --clear` deletes merged branches; it names work over 7 days old as stale |
| Post-v0.263.0 | The cardio goals chat closed its worktree at the merge and had to open another for the phone's record. | judgement: a chat closes after Mario's word on the build |
| Post-v0.263.0 | The Profile page's chat entered its worktree first and could then read the GPS chat's branch by name alone: the isolation guard refuses `git -C` on another folder. | `tools/session-start.mjs` reads the other worktrees itself |
| Post-v0.261.4 | `EnterWorktree` cut its branch from `origin/main` and named it `worktree-<name>`. | the session-start skill's first step renames it and moves it onto `dev` |
| Post-v0.259.3 | Mario: "when i say push go ahead and throw the summary in the chat too". | `tools/land.mjs` prints the commits the pull request will carry; the words stay the session's |
| Post-v0.261.7, Post-v0.263.0 | The next chat's prompt was given before the merge, then before his phone had the build ("What's the point of me doing this on my phone when you give me the next prompt already?"). | judgement: the prompt waits for the merge and for his word on the build |
| Post-v0.262.4 | A next-chat prompt named run 43978883963, the Pages build of the merge; its TestFlight notices were in the pipeline run, 43978885142. | `testflight.mjs leg` prints the run to name |
| Post-v0.262.1 | "The long TestFlight setup into the README" named neither a file nor a chat; the next session searched an earlier transcript for it. | judgement (handoff-update): an open item names where its source is |
| Post-v1.4.1 | `core.hooksPath` was the main checkout's full path, so every worktree ran that checkout's hooks: the commit guard's own commit went unread, and once landed it would have refused every commit of a chat on an older branch. | the hooks let a tree without the guard through; `tools/session-start.mjs` names a hooks folder that is not the relative `.githooks` |

## The 60-second check and packages

| when | what happened | catches it now |
|---|---|---|
| Post-v0.262.3 | The check hit its limit with no test red, run beside the sweeps, a break check or a simulator build. | `tools/check.mjs` lists what shared the Mac at its limit (`tools/beside.mjs`) |
| Post-v0.263.0 | The phase 4 cut's push hit the limit twice with no test red, the second run beside the first run's leftover test processes, and passed in 49.8 s on a quiet Mac. | the check ends each step's whole process group at the limit |
| Post-v0.263.0 | A Live Activity left running on a booted simulator drew 95% of a core for over two hours; the check ran 57.3 s booted and 37.9 s shut down. | the check warns at its start when a simulator is booted |
| Post-v0.259.1, Post-v0.261.0 | A worktree had no packages; borrowed whole, it then read the main checkout's core and plugins. | `tools/worktree-deps.mjs` borrows package by package; a `file:` package is the worktree's own |
| Post-v0.262.0 | The native spike chat added the widget plugin, and nothing said the main checkout lacked it. | `tools/land.mjs` names each folder whose lockfile changed and the `npm ci` to run |
| Post-v0.262.0 | A change to `core/` alone could not be type-checked against the Expo app where its packages were not installed. | the check's native lane skips with a note; CI's `native (Expo)` job checks it |
| Post-v0.261.7, Post-v0.262.1 | A fresh worktree had neither the apps' packages nor the tests': the tests failed for a reason that was not a red test. | the session-start skill runs `tools/worktree-deps.mjs` and `npm ci` in `tests/` |

## Proof for new work

| when | what happened | catches it now |
|---|---|---|
| Post-v0.260.0 | The copy of the previous release's tree, assembled by hand, took four tries. | `tools/tree-at.mjs`; `tools/prove-red.mjs` makes it and runs the files |
| Post-v0.257.0 | A new test file could not load on the previous release (its module was not there): red by construction, proved by `git cat-file -e`. | `tools/prove-red.mjs` prints RED BY CONSTRUCTION and the module |
| Post-v0.261.4 | 17 of the 19 tests added to `tests/unit/stored-state.test.ts` were for a module the previous release lacked. | the same |
| Post-v0.261.0 | `this-week-hero.test.ts` read `getPartSkips`, which the previous release lacked: the file failed whole, proving nothing about its changed assertions. | `tools/prove-red.mjs` prints FAILS WHOLE; proving each assertion on that tree stays by hand |
| Post-v0.262.4 | `tests/unit/native-progress.test.ts` had come to import the run cards' reader; six changed assertions were copied alone and run on both trees. | the same, by hand |
| Post-v0.261.8 | `tests/unit/data-backup.test.ts` lifts core's reader: its wiring alone changed, with no assertion. | `tools/prove-red.mjs` prints WIRING ONLY |
| Post-v0.262.0 | Three test files passed locally and failed in CI for want of the Expo app's packages; the next session's copy, overlaid by hand, lost a folder and read red. | `tools/prove-red.mjs --bare` (`tools/tree-at.mjs --working`) |
| v1.10.0 | The same again on `dev`: a pure file the tests read took a type from one that imports react. The type check passed here, where the app's packages are installed, and failed in both of CI's test jobs, before a test ran. | `tests/unit/ci-packages.test.ts`: no file of the app that the tests reach imports a package of the app's |
| Post-v0.262.2 | A copy of a past commit lacked the pipeline file, and a test that reads it was red in every copy. | `tools/tree-at.mjs` carries `.github/workflows`, and from Post-v1.4.1 the hooks and the handoff |
| Post-v0.239.1 | Phase 2's pace-clock lattice helper returned its tests instead of registering them: two sweeps and two integration files ran green without their lattices. | Vitest fails a file with no test; `tools/prove-red.mjs` prints NO TESTS |
| v0.250.0 | The two program output files were regenerated; CI then failed on two sweep censuses D260 also moved. | judgement: every sweep runs locally before a release commit that moves program output; the message guard asks a changed golden file for its ruling |
| V221 | Writing a test showed D177's claim (a frozen day's re-swap) was false. | judgement: a test that cannot pass is a measure; park it, never write it as a pass |
| Post-v1.4.1 | `tools/prove-red.mjs`, run on its own pass, named a new test that passed on the previous commit: it tested a resolver that had not changed. | the tool names it; the file now says which test guards behaviour that must not change |

## Break lists

| when | what happened | catches it now |
|---|---|---|
| Post-v0.261.2 | The stored state's break check took fifteen minutes a run; the fast file first and the sweeps only for what it let through took under three. | judgement: the fast half first, in the background |
| Post-v0.262.2 | One at a time, a slice's 85 breaks took about 18 minutes and the whole set of 167 about 35; four at a time, 4 and 8, the report the same to the byte. | `--jobs <n>` on the lists |
| Post-v0.262.3 | In one copy of the tree the Expo deck's 47 breaks ran about a minute each beside other work; in four copies the set took about 8 minutes. | `--part k/n --json`, then `--merge` |
| Post-v0.262.4 | The session sheet's 139 breaks ran whole twice, about 45 minutes the first time beside a simulator build, for seven tests and two fixes one part would have asked for. | judgement: a new list runs one part first |
| Post-v0.263.0 | The wizard's 515 breaks ran whole again for one added test that reads one file. | `--file <the end of its path>` on the lists |
| Post-v0.263.0 | A break taken off the live bar's list after its first part had run would have moved every later break into another part. | judgement: a break is replaced in place |
| Post-v0.263.0 | The rest sheet's run, stopped by hand to add a case, left its break in the copy. | judgement: after a stopped run the copies are made again |
| Post-v0.262.4 | A break written when the sheet drew five kinds of block changed nothing once it drew all nine, and read as a gap in the tests. | judgement: a break that turns nothing red is read before a test is written |
| Post-v0.263.0 | The four deck lists had no `--check`; its first run named a break whose text had been gone since the swap sheet's session. | `tests/unit/break-lists.test.ts` runs every list's `--check` on every commit |
| Post-v0.262.4 | The cardio sheet's edits changed the text of 8 of the session sheet's 256 breaks, found only by a `--check` run after the build. | the same |
| Post-v0.263.0 | The live bar's first wiring changed lines that 13 assertions of eight older test files and 18 breaks of five older lists named; wired again as additions it left one assertion to change and all 15 lists clean. | the same; judgement: wire new behaviour beside the lines other tests name |
| Post-v0.263.0 | The recording screen's prompt put the break list before the look; the look's eleven fixes changed the screen's file across two more builds, and the list of 325 ran once, after them. | judgement: a screen's break list is written after its look is settled |
| Post-v0.262.4 | Progress's first part let 2 of 53 breaks through and the whole set 6 more of 213, each one of five kinds of gap, so the set ran twice. | judgement: the tests are read for the five kinds of gap first |
| Post-v1.0.0 | The tab bar's list was written without `--file`, and it was added mid-session. | judgement: a new list is written with `--check` and `--file` |

## Tests, walks and instruments

| when | what happened | catches it now |
|---|---|---|
| Post-v0.262.4 | The standard history stored no pace, no swap and no jog: seven of Progress's eight run cards and two of the journal's four lines were drawn by no walk. | judgement: a walk counts each kind of thing its screen can draw, with a floor for each |
| Post-v0.262.4 | `tests/unit/native-shell.test.ts` went red on the new Progress screen reading the date, first seen when a break list refused to start on a red copy. | the pre-commit check runs the whole of unit and integration when the app changes |
| Post-v0.263.0 | The recorder's door changed three lines of This Week and the shell after the first whole run; three other screens' wiring assertions went red, found when an older list's copy would not start. | the same |
| Post-v0.261.5 | Two clean runs of the whole suite meant nothing: one instrument reported through a console line the runner does not print, the other threw after a `return` had left the function. | judgement: an instrument is shown to fire before its silence is read |
| Post-v0.262.0 | A search of the built binary for the class `IASpikeModule` failed a good build: Swift writes it `7IASpike0A6Module`. | the same |
| Post-v0.262.3 | The deck's walks drew from a plain copy of the launch's grid, so none of their taps wrote to an object the engine hands back on several days; the sharing showed only when the nudge's rebuild ran in the test's own process (`tests/measure/day-edits_shared-items.md`). | judgement: a walk that holds a copy says so; two results that differ only by a fresh process point at something shared |
| Post-v0.262.3 | A measure script that reached the Expo app's files stopped at the first import with no extension. | `npm run measure -- measure/<script>` in `tests/` |
| Post-v0.262.3 | On the bare page `openDetail` is the session sheet's draw, which spends the stale load warning; with the deck open it is the deck's redraw. The swap walk read red on a warning the bare page had spent. | gone with the old page and the Angular screens |
| Post-v0.263.0 | The Bugs tab lost a typed report and a running engine check to a visit to another tab, found on a last reading of the code: a fourth simulator build and the whole break set again. | judgement: a walk that holds a tab leaves it and comes back |
| Post-v0.262.4 | The cardio walker read `2` against `"2"` from the page's stepper, and a wheel's offsets unequal to themselves across realms. | judgement: a value out of another realm is compared as text or JSON |
| Post-v0.258.1 | D278 removed the card chevron every app journey of the Docker e2e opened its sheet through; the 60-second check never runs the e2e. | judgement: a control a change removes is grepped for in `tests/e2e` |
| Post-v0.261.8 | The first e2e of the backup slice failed to build its image for want of disk: 52 GB of Docker build cache. | judgement: `docker builder prune -f` (cache only) and rerun; images and volumes are Mario's call |
| Post-v0.261.8 | Two phones' programs shared a seeded id, so a refusal that came after only keys the store already held proved nothing about the undo. | judgement: a test of an all or nothing write refuses after a write the undo must take back |
| Post-v0.262.0 | The engine check ran its 865 builds as one block, the screen still for 10 s: its slice was timed on the date, which the e2e and `pinClock` freeze. | judgement: timing reads `performance.now()`; `tests/unit/native-shell.test.ts` holds the engine row to it |
| Post-v0.262.4 | A record wrote "143 files": the unit and integration run's 105 and the sweeps' 38, added by hand. | judgement: a count is one a command printed; a sum names its parts |
| Post-v0.262.4 | `python3 /dev/stdin <<'EOF'` after a `cd` left its file as it was, with no error. | the harness refuses most such commands; judgement: a script runs from a file in the scratchpad |
| Post-v0.260.0, Post-v0.263.0 | The isolation guard refused `python3 - <<'EOF'` and `node -e` after a `cd` on every edit; about ten long heredocs were refused in the cardio goals session. | the same |
| Post-v0.257.0, Post-v0.261.2, Post-v0.262.0 | In a worktree the guard refused commands it could not read through: a `bash -c "…"` that expands a variable, git inside a loop, a compound command whose text holds the letters `git`, a `git commit` with its output redirected. | the harness's own guard; judgement: write paths out in full, run git alone |
| Post-v0.259.0 | An `rm` inside a `bash -c` string was refused. | the harness's own guard |
| Post-v1.1.0 | The Bugs tab's backup file and bug report name the version, so a walk record that held them would change at every release; proved by setting core's version on in a copy and replaying. | judgement: a record holds nothing the next release changes; each record's seal (`tests/support/walk-tape.ts`) |
| 2026-10-12 | iCloud sync of `~/Desktop` made conflict copies of `.git/index` and restored deleted files after a merge. | judgement: the repo lives outside iCloud |
| 1.6.0 | A walk record keyed by test name lost its record when the test was renamed, and a repin that failed had already rewritten the file. | `UPDATE_WALKS=1` refuses a dropped step; a renamed test renames its key in the JSON, and a failed repin is restored from HEAD before the next (judgement) |
| 1.8.0 | `UPDATE_WALKS=1` could not pin a walk again when a day drew fewer cards than its record held: the walk's own next launch was still behind the old comparisons, and two deck walks went red (17 launches compared, not 18). | the tape passes the old comparisons over before that launch; `tests/unit/walk-tape.test.ts`, plain and rolled |
| 1.16.0 | The same, the other way: a day that drew more cards than its record held ran on into the walk's own next launch and set it off early (19 launches compared, not 20). | `Tape.hold` around the day's work; `tests/unit/walk-tape.test.ts`, plain and rolled |

## The simulator and the phone

| when | what happened | catches it now |
|---|---|---|
| Post-v0.259.1 | WebKit drew This Week before its stylesheet applied (D279); the VM harness and Chrome could not show it. | judgement: a bug on the phone's screen is proved on the simulator, on a copy of his backup |
| Post-v0.262.1 | A simulator build ran prebuild and pod install every time. | `npm run sim-ios:fast`, `scripts/prebuild-stamp.mjs` |
| Post-v0.262.2 | Two helpers moved between files during a simulator build; the bundle could hold either side, and the deck was built and looked at once more. | `frontends/native/scripts/ios.mjs sim` refuses to install when its sources changed under the build |
| Post-v0.263.0 | After a failed attach, `xcrun simctl boot` left a simulator that read Booted, drew no screen and held every `simctl` call for minutes, the save of the store among them. | judgement: the simulator is booted by the panel's attach alone |
| Post-v0.262.3 | The deck's first skip looked like nothing: a screenshot taken right after a tap shows the frame before it. | judgement: a tap's result is read from the second screenshot |
| Post-v0.263.0 | The rest sheet's first screenshot after a launch showed the app that stood there before, read between Safari and the beta. | the same |
| Post-v0.262.3 | A swap mark tapped right after "put it back" opened no sheet: a tap sent while the last one's motion runs is lost. | judgement: taps go one at a time |
| Post-v0.262.4 | Two taps sent by the tool landed more than 320 ms apart as often as not; three in a row turned the deck once. | judgement: two taps by the tool are not a double tap |
| Post-v0.262.4 | Three rebuilds went to a stall in the deck's done motion that the unchanged sideways motion showed too: it moved with how the tap was sent. | judgement: a motion is read from its frames against a control recorded first |
| Post-v0.262.3 | A deck card left blank on IA Next build 109 showed on no plain swipe and on every drag that rested before it lifted. | judgement: a bug is proved with a drag that rests (`touch_path`, its last step 250 ms) |
| Post-v0.262.4 | The 1RM card, the day's note, the jog and the Wildcard tag: none of which his program has a day for. | `tests/measure/native-sim_store.mjs seed`, `tests/measure/native-sim_seed.ts` |
| Post-v0.263.0 | Three builds, three data container paths; a path kept from the first build read "unable to open database". | `tests/measure/native-sim_store.mjs` reads the path afresh on every call |
| Post-v0.263.0 | 3 of the 36 keys had changed by the time the store was saved, after the build's own launch; the copy the measure had made before any build was the one put back. | `native-sim_store.mjs save` before the first build; `restore` refuses a copy whose hash moved |
| Post-v0.263.0 | The recording screen's session wrote a test phone's keys from a throwaway test file under `tests/unit`. | `tests/measure/native-sim_seed.ts` |
| Post-v0.263.0 | A made up run the read's look had left in the simulator's Health app made the next session's "fresh Health" read "Almost there". | judgement: a run added to Health for a look is deleted before the session ends |
| Post-v0.263.0 | His phone on IA Next 123 found the Programs tab's fonts off; the rest sheet's reference then found a wheel's caption at 10 for 12, a sheet's Back 2 short and a line height WebKit lays at whole points. | judgement: a new screen is measured against its reference before his phone sees it |
| Post-v0.263.0 | The cardio goals step was built seven times, five of them for a point or less on five screens read in turn. | judgement: every screen is read before the first setting changes |
| Post-v0.263.0 | The live bar was read on the Bugs tab scrolled to its end: what shows through a ground that is not full strength reads as ink. | `tests/measure/native-live-bar_parts.py`, on a plain ground |
| Post-v0.263.0 | The Profile page's three buttons were taken for the card they stand on by the bar's reader. | `tests/measure/native-profile_box.py` |
| Post-v0.263.0 | The Bugs tab was built four times: the bands hid that today's screen scrolls whole, and its build label's face was guessed wrong once. | judgement: both screenshots are looked at as pictures too |
| Post-v0.263.0 | Random Workout's look build forced one workout so both apps drew the same one. | judgement: a look build's force is taken out and the app built once more before the simulator is read as the code |
| Post-v0.263.0 | The date box was built to close on Reset and to offer no day before its earliest; WebKit's Reset blanks the field and stays open, and its calendar offers every day. Built twice. | gone: nothing stands in for a WebKit control now |
| Post-v0.263.0 | 45 texts fitted the number field's rule and none put a second sign after the e: a break of that clause turned no test red, and the break set of 512 ran twice. | the same |
| Post-v0.263.0 | The rest clock's first mockup drew the island live inside the open app, which iOS never does; Mario's first answer was given on it. | judgement: a mockup of a system surface is drawn after the simulator has shown what iOS does with it |
| Post-v0.263.0 | A healthy `curl -s localhost:3000/healthz` answered from another chat's checkout, and named none. | judgement: start dev mode from this chat's own worktree every time |

## Measures, rulings and Mario

| when | what happened | catches it now |
|---|---|---|
| Post-v0.262.2 | The deck's measure ran while TestFlight uploaded build 105, ahead of the brief's order, and nothing said it could. | judgement: a measure run during a wait is said, kept uncommitted, and reported in its own turn |
| Post-v0.262.3 | The pop-ups' measure waited through the phone report and the swipe's fix, and was reported with the push of that fix. | the same |
| Post-v0.262.4 | The session sheet's measure was written straight into `tests/measure/` of the worktree and committed with the phone's report. | the same |
| Post-v0.262.4 | Progress's measure read his three programs from a scratch copy and wrote how many charts, rows and entries each draws. | judgement (Security): his data reaches a tracked file as counts only; `native-sim_store.mjs` refuses a folder inside the repo |
| V220 | With builds and decisions both numbered in one message, Mario read decision "#4" as "build 4". | judgement: his decisions are named by ruling, never by a bare number |
| Post-v0.262.0 | D286 was the engine check carried into the Expo app with the same words and behaviour. | judgement: a ruling carried unchanged keeps its D-code |
| V192, V193 | A no-progress watchdog killed an eleven-edit brief twice before it wrote a byte, an eight-edit brief once, and coach twice on a single question; four-edit slices went through. | gone with subagents (Mario, 2026-10-12) |
| 2026-10-12 | Mario: "please stop using multi-agent? our context required is too big and it is much cheaper and efficient to have just 1 context at work at a time". | `.claude/settings.json` asks him on every `Agent` launch |
| V202 | Stripping the stored grid flipped 9 of 9 logged run sessions off target: `ia_programs` carries the whole grid (58,478 bytes for one 11-week program) and `refreshProgram` reads it back. | `tests/integration/native-store.test.ts`, `tests/unit/stored-state.test.ts` |
| v0.261.2 | Stored state moved behind `iaStore`; every golden record of stored state stays the same to the byte. | the same, and the backup's tests (`tests/unit/native-backup-import.test.ts`) |
| Post-v1.4.1 | `CLAUDE.md` still pointed at `tests/integration/stored-state.test.ts`, its sweeps and `tests/sweeps/data-backup.test.ts`, which went at the delete step. | `tests/unit/rules.test.ts`: every file the rules point at is there |
| Post-v1.5.0 | The registry line stayed at D349 while D353 and D354 were issued in their decision files, so `tools/claims.mjs` handed out D353 again to the This Week chat. | `tools/claims.mjs` and `tools/guard.mjs` read each place's highest `## D<n>` heading as well as the line, and the guard refuses a new heading under a D-code a file or another branch holds (81864f6, `tests/unit/claims.test.ts`, `tests/unit/guard.test.ts`) |
| v1.7.0 | A program printed ball slams straight after a deadlift and two rows, on 291 to 353 of 480 deadlift days a focus. V129 had scoped the power gate's assertion to blocks labelled as power, on purpose, so the same move drawn from the conditioning pool was never judged; and all 14 injury plans printed explosive work, with no test asking. | `tests/integration/explosive-work.test.ts` and `tests/sweeps/explosive-work.test.ts` read the finished card by movement name, whatever block it sits in, on every focus, tier of gear and injury plan |
| v1.12.0 | Mario was told "no leg work the day before a long run", and D362 and its tests read the Full Body day alone: Push cards still printed jumps, swings or climbers on 2,024 of 26,264 of those days, found by the workout laws' draft. | `tests/integration/leg-day-volume.test.ts`, D363: every card of the day before, whatever its title, on three races, four gear tiers and four focuses |

## CI

| when | what happened | catches it now |
|---|---|---|
| run 49206424893 | The driver's first start on CI's Mac outlasted Maestro's own wait, and the next flow found it gone; neither flow had run a step. | `tests/maestro/run.mjs` starts the driver first and gives it five minutes; `driver-fault.mjs` |
| run 49213734984 | lift-day typed 135 and the deck logged 35: the first key was sent while the keyboard was still rising. | `tests/maestro/subflows/type.yaml` reads the field back |
| run 49206564295 | The deck opened after a flow's 5 second wait. | a wait in a flow is 15 seconds |
| run 49953498952 | `first-program`'s first tap took 22 s to return on a slow Mac and Your Programs stood as it was; the commit changed no code. | the flow taps once more; `tests/maestro/second-try.mjs` |
| run 50433117955 | One fetch of the screen took 24.4 s and `first-program` failed on "Name your program" with that screen drawn: two of ten runs went red on a frozen simulator. | a failed flow runs once more, and says so on the run (`second-try.mjs`) |
| run 50500983561 | A pull request opened 42 seconds after its push found the push run still going, reused nothing, and ran everything in 42.6 minutes, the app built from nothing on both Macs; the push run was green in 6.7. | `tools/ci-proof.mjs` waits for a push run that is still going (`awaitProof`, 45 minutes); `tests/unit/ci-proof.test.ts` |
| run 52010047646 | `first-program` failed both tries on a tapped Continue that stayed pressed in; two older runs had the same mark, one of them logged above as a slow Mac. Its logs could not say whether the app's JavaScript was held or never heard the release. | `tests/maestro/app-threads.mjs` reads the app's threads on a failed try; `tests/unit/maestro-flows.test.ts` |
| run 51367992984 | GitHub had no Mac for one half of the push run, three times over, 15 minutes each; the push run's red `native (Expo)` blocked a merge whose own run was green on the same commit. | that name is the pull request run's alone (`pipeline.yml`); `tests/unit/ci-proof.test.ts` |
| 2026-12-23 | GitHub dropped 19 of 78 Mac jobs in ten days (60 pipeline runs) with no step run, and each was restarted by hand. | `restart.yml` runs `tools/ci-restart.mjs`; `tests/unit/ci-restart.test.ts` |
| 2026-12-17 | `native (Expo)` took 40.7 minutes on every push, a docs commit included, and each release was proved twice. | `tests/measure/ci-speed_before.md`, `ci-speed_after.md`; `tools/ci-proof.mjs`, `ios.mjs bundle` |
| 2026-12-27 | A goal switch passed its tests and was called working, and on the phone would have put seven race days on a 10K: the tests' Generate ran one of its two halves, so no program carried the length the wizard stores. | `tests/support/race-opening.ts` runs both; `tests/integration/race-move.test.ts` counts race days on every program |

## What the old app took with it

These rules named things that are gone, and were deleted. They are kept here for the day a second frontend is held
equal to a first.

- **A walk that holds another frontend equal to the first** asks, of every function it calls, whether the second
  frontend provides it: the same name can be another function there (Post-v0.262.3).
- **A stand-in for a native control** is tried on the real control first, every tap made and read, and a text typed
  for every clause of a rule fitted to it (Post-v0.263.0).
- **A VM harness**: `let` and `const` at top level do not land on the context, and `navigator` needs
  `defineProperty` (`tests/support/core-engine.ts` carries the note where it is used).
- **Angular screens** drew at their next change detection, after the tap returned: a journey step waits for what a
  tap changed.
- **The page** was zoom-locked with `touch-action:manipulation` and no service worker.
- **A ported test file's tests** are counted against the original (the port ended at test-migration phase 3).
- **Today's markup drawn by WebKit** was the reference for a new screen while there was a "today's app".
