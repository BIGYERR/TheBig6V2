# Send to watch

## D359 — P-SENDTOWATCH: the app puts the program's runs on COROS and keeps them in step (2026-12-25)

- **Who:** Mario asked for it ("Building these workouts on the coros app specifically is annoying", 2026-12-20; "the goal is
  making it as easy as possible for a user"; "a user won't have you to add it", 2026-12-25). Coach and the main session
  wrote this. **Mario concurred with it, its screens and MINOR 1.9.0 (2026-12-25: "ok lets build").** The hill day's rules are D357 A5's (`docs/decisions/race-plans.md`).
- **Finding:** `tests/measure/send-to-watch_run-steps.md` (297 builds, 12,195 runs), and what COROS and the watch did:
  1. A plan made by hand through COROS's connector held 12 weeks of runs, took a changed day and a cleared day, and named
     itself as we wrote it. A run reaches the watch on its own day, not the day before (PACE 4).
  2. Exiting that plan in the COROS app cleared every run ahead and left the ones behind. COROS then lists it as completed
     and not editable, so the app can tell.
  3. **A hill day on the wrist** (PACE 4, one trial, not run): the calendar tile shows the whole name, "Hills: 0:45 10K,
     0:15 Fast", 26 characters across nearly the full width. In an effort the workout page shows the step's time with a
     bar, the pace, the lap distance and "1/5 Training". No name, no description, no word for which effort.

### What it does
1. **One button, once.** On Profile, under Your watch, while signed in to COROS: `Send runs to COROS`. After that the row
   reads `Runs on COROS` and the app keeps them in step by itself. Nothing else to set.
2. **One COROS plan for the program,** named for it, from today to its last run, runs alone. Loose workouts are not used:
   COROS lets no tool move or delete one. A cleared or changed day in a plan is simply rewritten.
3. **What This Week shows is what is sent:** moved days, an injury's changes, travel, a skipped run (cleared), a new mile.
   Whenever the app is open and a day from today on differs from what was sent, that day alone is sent again. No answer
   from COROS: it tries at the next open. A day already run is never touched; COROS refuses it too.
4. **The steps are read from the card,** by one reader in core that knows the cards' lines. A set inside a round is written
   out. A card it cannot read is never guessed: the run goes as one step with no target and the card's words in its
   description, and a test over every card the engine writes holds that number at 0 for the race plans.
5. **Targets:**
   | Step | On the watch |
   |---|---|
   | an effort with a pace | that pace, 5 seconds a mile either side (Mario, 2026-12-20; the log's own "on target") |
   | a race | its target pace, the same band |
   | a recovery run, a long run, a warm up, a cool down | the athlete's own COROS heart rate Zone 2 (Mario, 2026-12-20) |
   | the race pace long run | two steps: the easy miles in Zone 2, the last 2 with the pace band |
   | a rest between efforts | time alone |
   | an effort by feel: hills, a fartlek, Fast | time alone |
   The rests change from the plan made by hand, which gave them Zone 2. Heart rate trails the effort, so in a 1:00 rest it
   is still coming down and the watch would nag through every one. D357 A5 already rules this for hills.
6. **Hill days: the name is the key.** The watch never says which effort it is, but each has its own length and the step's
   time is the biggest thing on the screen. So the name pairs them: `Hills: 0:45 10K, 0:15 Fast`, and for three efforts
   `1:00 10K, 0:45 5K, 0:30 Mile`, without "Hills:" so it stays near the width seen to fit. One workout serves the hill,
   the treadmill, the short hill and the flat.
7. **COROS's limits:**
   - *Longer than 16 weeks* (the marathon with a race date, 18): two plans, the second always 4 weeks, the shortest COROS
     takes. The app sends it by itself once its first day is within 14 days, COROS's own reach.
   - *Fewer than 4 weeks left:* COROS takes no plan. The button is not drawn. One already sent keeps working to the end.
   - *Starts more than 14 days off:* the row says the day the runs will go, and the app sends them then.
8. **Taking it off.** No tool can exit a plan, and COROS forbids blanking it. `Take off COROS` opens the COROS app and
   names the taps: Training Calendar, the three dots, In Progress, the plan, Exit. When the app sees the plan is no longer
   running it goes back to `Send runs to COROS` and **never sends again by itself.** Signing out stops the updates.
9. **Another program:** the same plan is rewritten from today on when the new program's runs fit in it; if not, the row asks
   the athlete to exit the old one first. Two plans of ours never run at once, but for the marathon's hand over.

**The screens:** `docs/design/send-to-watch.html` (a mockup, picked by Mario 2026-12-25). On Profile the one ink pill is
`Send runs to COROS`; today's `Open` becomes a quiet `Watch setup` beside `Sign out`.

### What does not change
What the engine prescribes, the cards' words, the log, the import of finished runs, the watches that are not COROS (the row
is COROS's alone), rides and swims, stored keys that exist today. The app keeps one new key: the plan's id and what was sent
for each day. No token goes in it.

### Tests at build time (hand values)
- The hill day with two efforts is a 10:00 warm up, a set of 5 of 0:45, 1:15, 0:15, 0:45, a 5:00 cool down, 30:00 in all, no
  target inside the set, named `Hills: 0:45 10K, 0:15 Fast`.
- 8:40 a mile goes as 320 to 326 seconds a kilometre.
- "3 rounds of" a 3:00 and 4 × 0:30 holds no set inside a set, and 15:00 of efforts.
- Moving a run from Tuesday to Wednesday sends those two days and no other. A second open with no change sends nothing.
- 18 weeks go as 14 and 4; 14 weeks as one; 3 weeks left draws no button.
- A plan exited in COROS turns the row back and sends nothing. A 401 signs out, as D354 rules.
- The card's indented lines hold no-break spaces, and the reader takes both kinds.
- Fresh install, not signed in, another watch: Profile is as it is today.

### Order of work, and what is not proved
1. **First, on the phone:** the app's own sign in lists COROS's tools and makes a plan. COROS has one permission for all of
   them and the app asks for it, but nobody has seen it write. If COROS refuses, the build stops here and this is ruled again.
2. Then the reader, the plan, the keeping in step, the row.
3. **The release waits for Mario's demo from the app alone** (the handoff, section 12), no Claude chat touching COROS.
- Not seen: a three effort name's fit; the 0:15 step; a pace band on the wrist; how often COROS lets an app write.

- **Recommendation:** build it as written.
- **Counter:** the app must be opened for a change to reach the watch. It is opened to make the change, so only a change made
  with no signal waits.
- **Release:** v1.9.0, MINOR (Mario, 2026-12-25). Built, and the write from the app seen on the simulator; his demo on the phone is still owed.

### As built (2026-12-25)
Core reads and compares (`core/src/watch/run-steps.ts`, `coros-plan.ts`); the phone asks COROS and keeps what it took
(`frontends/native/src/watch-import/coros-send.ts`, `send-context.ts`, `SendRow.tsx`, `TakeOff.tsx`). What the build had
to settle, none of it changing the ruling above:
- **A range on a card takes its longer end:** a warm up of 10:00 to 15:00 is 15:00, a rest the top of its range.
- **Recovery Pace inside a speed run goes by Zone 2,** as a recovery run does. A race goes by its exact distance (a
  marathon is 42,195 m). The walk back after a stride is a step the athlete ends with the lap button.
- **A card that disagrees with itself is not read.** The one kind found is a fartlek in the first week back from an
  injury: its headline is cut and its line is not (30 of 18,936 runs, no uninjured program). It goes as one step with no
  target. The card itself is an engine defect, noted in the handoff's section 12.
- **An empty last week.** COROS wants a workout in a plan's last week. When a change empties it the plan is shortened; when
  it cannot be (4 weeks is COROS's least, and an injury can empty everything), the last week's old run stays on COROS.
- **A plan made whose answer never came** is found by its name at the next tap and taken up, never made twice.
- **Another plan running on COROS over the same days,** which is not this app's, is named, and nothing is sent until the
  athlete says Send anyway. COROS's own tools ask for this.
- **When it looks:** as the app opens, on each return to the front, and within 10 seconds of a change made in the app. After
  a failure it waits for the next return to the front.
- **Asked by Mario, a pop-up over the COROS app to exit the plan:** iOS lets no app draw over another. COROS's website
  (t.coros.com) might exit it on a page inside The Asylum; whether it can is only seen signed in, so it is not built.
- **The order of work changed:** the whole feature was built before the app's own write was seen, on Mario's word to build.
- **COROS takes the app's own write (2026-12-25, the simulator, a throwaway program; Mario signed in and tapped Send).** A 13
  week plan went up and the days read back (the first 17) match the cards. A skipped run was off the calendar at the next
  read. Mario exited the plan by the sheet's five taps; COROS cleared every run ahead, and the app turned itself off on its
  return to the front. The sheet of taps stayed open there, so it now closes itself when the plan is gone.
- **Not seen yet:** the Open COROS button (no COROS app on the simulator), and all of it on his phone. COROS also keeps a not
  started copy of each plan in the plan library after it is exited; it is on no calendar, and no tool removes it.

### The demo on Mario's phone (2026-12-25, 1.9.0 build 157, from the app alone): passed, one defect
- **Worked:** sign in and send, the runs on the COROS calendar and today's among them, a run skipped and brought back
  followed there, the plan taken off by the sheet's taps ("Yep all that worked!"), and sent again.
- **Defect: `Open COROS` opens the App Store with COROS installed.** `coros://` was a guess and COROS does not answer it.
  COROS lists web links that open its app (`/app_link/*`, `/coros/*` and others, for `com.coros.coros`) in the association
  file on coros.com, www, us, s and faq; which of those sites the app listens to is not known. Next: read the app's own
  Info.plist and entitlements off the iPhone app installed on a Mac. A PATCH.
- **The watch scrolls about a week ahead,** not the two weeks COROS's help gives.
- **He noticed a lag** between a skip and COROS's calendar. The phone looks for a changed day every 10 seconds
  (`SEND_LOOK_MS`); what COROS's own answer and its app's refresh add is not timed.

## D359 Amendment 1: a change goes from the tap that made it (Mario, 2026-12-25: "as instantious as possible"; PATCH 1.9.1)
- **Finding.** A skip reached COROS's calendar late. The phone was read every 10 seconds, so a change waited up to 10; one
  answer from COROS's server takes about 0.1 s on an open connection (0.33 s on a new one; what its own work on a plan
  adds is not timed), and one look at a 56 run program takes 1.8 ms on the Mac.
- **What changes.** The store tells of each write (`frontends/native/src/store/heard-store.ts`), and the look follows 0.3 s
  after a tap's last one (`send-when.ts`), or as another tab opens. A change made while COROS is being asked is looked at
  when that ends, so the last tap is what COROS ends on. Leaving the app right after a tap takes the look then and there.
- **What does not.** COROS is asked only for a day that differs; the 10 second reading stays as the net; after a failure it
  waits for the next return to the front; nothing starts without the athlete's tap; no stored key changes. When the COROS
  app draws its calendar again is COROS's.

## D359 Amendment 2: Open COROS opens COROS (Mario, 2026-12-25: "shouldn't it just open the coros app?"; PATCH 1.9.1)
- **Finding.** `coros://` was a guess COROS does not answer, so the button fell to the App Store. The web links in COROS's
  association file did not open it from Notes on his phone either (`/app_link/` on s, faq and www). COROS's own page
  `s.coros.com/partner/` sends an iPhone to `gccomcoros796:`; typed in Safari on his phone, it opened COROS (2026-12-26).
- **What changes.** `Open COROS` asks for `gccomcoros796://` (`frontends/native/src/watch-import/coros-app.ts`).
- **What does not.** A phone without COROS gets its App Store page; the sheet and its taps are the same.
- **The risk.** COROS documents this address nowhere and may change it. The button would then open the App Store again.

## D359 Amendment 3: a plan starts today when the program is under way (Mario, 2026-12-26: "I got a Saturday run that won't update"; MINOR 1.10.0)
- **Seen on 1.9.1 (158).** `Open COROS` opened COROS. A run brought back that morning never reached the calendar.
- **Finding.** A plan opened on the first run that was not skipped. Sent while the rest of the week was skipped, it opened
  the Monday after, and COROS takes no change to a plan's start, so a run brought back into this week had no day to go on
  and nothing said so. Reproduced on the stand-in COROS. His plan was made with Saturday's run most likely skipped. Taken
  off and sent again, it opened that day with the run on it.
- **What changes.** A plan opens today once the program has begun, and on the program's own first Monday before that,
  whatever is skipped. A run due before the running plan opens (a plan sent before this release, or a start date moved
  earlier) is no longer passed over in silence: the row says `Exit your last plan in COROS first.` with the taps.
- **What does not.** 4 to 16 weeks, the marathon's two plans, and the wait of 14 days.

## D359 Amendment 4: the button on the record screen, and the COROS dot (Mario, 2026-12-25 and 26, "yes ship it as minor"; MINOR 1.10.0)
Built as `docs/design/send-to-watch-record.html`, which he picked, under Start and gone once a run starts.
- **The button.** `Send runs to watch`. Signed out, a pop-up signs in to COROS and then sends; signed in, it sends. Then
  `Your runs are on COROS`, with `Your watch shows the next week of runs.` The Profile button stays.
- **The dot, once the runs are on COROS.** Pulsing green: COROS answered, the athlete is signed in and the runs there are the
  app's. A ring, `Can't reach COROS`: no answer within 8 seconds. Red, `Sign in to COROS again`: a tap signs in. Gray until the
  first answer. A tap on the first two opens `Open COROS` and `Take off COROS`.
- **When it is asked.** As the screen opens and each minute on it, never while a run is recorded. The asking is the same
  look at COROS as on a return to the front, so it also sends what differs.
- **Who sees it.** The athlete whose watch is COROS and set up, as on Profile. A Garmin or an Apple Watch sees nothing new.
- **What it does not say.** Whether the watch has the run: COROS does not report it. Reduce Motion holds the dot still.

## Next, picked by Mario 2026-12-25 and not built
1. The button on the record screen and the COROS dot: built as 1.10.0, Amendment 4.
2. **Apple Watch, after it** (Mario: "just make note"; nothing measured or ruled). Read in Apple's documents 2026-12-25:
   WorkoutKit's `WorkoutScheduler` runs in the iPhone app on iOS 17 and up, asks one permission, syncs locally with no
   account, and adds, removes and reads back single workouts. The most at once is 15, and the watch shows 7 days either
   side. `core/src/watch/run-steps.ts` carries over; new are a Swift module (as `modules/ia-gps`), a sender that tops up the
   15, and a gate, since the app still runs on iOS 16.4. Not confirmed: that it needs no entitlement of its own. Developers
   report scheduled workouts missing on the watch on some iOS versions, so the first step is one run on a real watch:
   the tester with an Apple Watch.
3. **Garmin** needs Garmin's approval, which Mario would apply for; sources disagree on whether it takes new applications.
