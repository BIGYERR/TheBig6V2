# The app's words: decisions

The copy rule (CLAUDE.md, Copy rule; handoff section 11b): no mid-sentence hyphens or em-dashes in anything the athlete
reads, short declarative sentences, the app sounds like a coach at every touchpoint; spec separators inside a
prescription (`4×5 — RPE 8`) and numeric ranges are structural and exempt. Rulings that reword one feature's strings
live in that feature's file (D271 in `log-copy.md`, D316 in `progress.md`, D317 in `this-week.md`); this file holds the
rulings that cut across screens. The measure: `tests/measure/copy_dashes-and-title-case.md` and its generated list,
`tests/measure/copy_athlete-strings.out.md`.

## D318 P-CLAUSECOPY: every other dash inside a sentence goes, Random Workout's cues included (both apps)

- **Date:** 2026-11-30. **Ruled by:** Mario ("Yes, all, cues too, both apps"), on the measure below and the
  recommendation put to him. Copy, not doctrine.
- **Finding** (`tests/measure/copy_dashes-and-title-case.md` section 3): beyond Progress's four sentences (D316) and the
  rest day tips (D317), 39 texts in the page and 34 in the beta join two clauses with a dash, on nine screens, and
  Random Workout holds 14 coaching cues written the same way. Today's Angular screens hold their own copy of the ones
  their models draw (the bug form, the update banner, the run cards, the benchmark notes, the round lines, the swap
  sheet, the wizard's options); the rest they draw through the page.
- **Changes, in the page, today's Angular screens and the Expo beta, wherever each is held (the measure's generated
  list names every place), word for word.** `<…>` is a value the code fills in, as it does today; bold stays where it is.

  | Screen | Before | After |
  |---|---|---|
  | Bugs, intro | Found something broken or weird? Tell me what happened — what you tapped, what you expected, what it did instead. The more detail the better. | Found something broken or weird? Tell me what happened. What you tapped, what you expected, what it did instead. The more detail the better. |
  | Bugs, sent | Sent ✓ — thanks, I got it. | Sent ✓. Thanks, I got it. |
  | Bugs, failed | Could not send — try again in a sec. | Could not send. Try again in a sec. |
  | Bugs, offline | Network error — try again. | Network error. Try again. |
  | Update banner | Update available — tap to refresh | Update available. Tap to refresh |
  | Reminder's Skip toast | Skipped ✕ — the week moves on | Skipped ✕. The week moves on |
  | Race day toast (Programs) | Race day <date> — plan starts <date> ✓ | Race day <date>. Plan starts <date> ✓ |
  | Long Run Ladder, footnote | Furthest so far <n> mi in W<n> — you have already covered race distance. | Furthest so far <n> mi in W<n>. You have already covered race distance. |
  | Long Run Ladder, footnote | Furthest so far <n> mi in W<n> — **<n> mi** from race distance. | Furthest so far <n> mi in W<n>. You are **<n> mi** from race distance. |
  | Easy bands, footnote | Your easy and hard work sit **<pace>/mi** apart — clean separation. | Your easy and hard work sit **<pace>/mi** apart. Clean separation. |
  | Easy bands, footnote | Easy days are being run too hard, hard days too soft — the most common and most correctable error in endurance training. | Easy days are being run too hard, hard days too soft. It is the most common and most correctable error in endurance training. |
  | Easy effort trend, footnote | Pace fell **<n> sec/mi** at the same effort — that is aerobic fitness. | Pace fell **<n> sec/mi** at the same effort. That is aerobic fitness. |
  | Easy effort trend, empty | This chart holds effort constant so pace is the only thing that can move — it needs **<n>** easy or recovery runs logged with an RPE of <lo>–<hi>. | This chart holds effort constant so pace is the only thing that can move. It needs **<n>** easy or recovery runs logged with an RPE of <lo>–<hi>. |
  | Where this is heading, footnote | An estimate from training pace, not a promise — and never a reason to race a recovery run. | An estimate from training pace, not a promise. Never a reason to race a recovery run. |
  | Drift from plan, footnote | Written **<n> mi** · logged **<n> mi** across <n> weeks — **<±n> mi** net. | Written **<n> mi** · logged **<n> mi** across <n> weeks, **<±n> mi** net. |
  | Is your easy actually easy, head | Yes — every one | Yes, every one |
  | Is your easy actually easy, sub | <n> runs came in under it — faster than easy is meant to be, which costs the recovery those days exist for. | <n> runs came in under it. That is faster than easy is meant to be, and it costs the recovery those days exist for. |
  | Easy and hard apart, head | Yes — comfortably | Yes, comfortably |
  | Easy and hard apart, sub | Everything is landing at one medium speed — too fast to recover from, too slow to build speed. | Everything is landing at one medium speed. Too fast to recover from, too slow to build speed. |
  | Lift Ledger, other accessory work | These were written without a rep range — timed holds, effort-based bodyweight sets, and plain fixed-rep rows — so there is no ladder to climb. Shown as a record of what you did. | These were written without a rep range: timed holds, effort-based bodyweight sets and plain fixed-rep rows. There is no ladder to climb. Shown as a record of what you did. |
  | RPE info sheet, note (the page's `overlays.html:68`, the Angular `rpe-info.ts` template, the beta's `sheet-screen.ts:193`) | Lifting uses the same feel — it's how many reps you leave in reserve (RPE 8 ≈ 2 reps left in the tank). | Lifting uses the same feel. It's how many reps you leave in reserve (RPE 8 ≈ 2 reps left in the tank). |
  | Session sheet, RPE legend | Rate of Perceived Exertion (RPE) is how hard a set should feel — 10 means all-out, nothing left. Each lift tells you how many reps to keep in the tank. | Rate of Perceived Exertion (RPE) is how hard a set should feel. 10 means all-out, nothing left. Each lift tells you how many reps to keep in the tank. |
  | Session sheet, benchmark | No week 1 benchmark was logged — today's result becomes your baseline for the next block. Run it exactly as written. | No week 1 benchmark was logged. Today's result becomes your baseline for the next block. Run it exactly as written. |
  | Session sheet, retest verdict | Even with week 1 — fitness held through a full build, which on this recovery budget is a result. | Even with week 1. Fitness held through a full build, which on this recovery budget is a result. |
  | Session sheet, retest verdict | <n> sec/mi FASTER at the same effort. The aerobic engine grew — the block worked. | <n> sec/mi FASTER at the same effort. The aerobic engine grew. The block worked. |
  | Session sheet, a round made straight sets | <round> — reduced to straight sets | <round>, reduced to straight sets |
  | Session sheet, a round's header | <n> Rounds — no rest between exercises · <n>s rest between rounds | <n> Rounds, no rest between exercises · <n>s rest between rounds |
  | Swap sheet, flow note | This round runs on one implement — picks lower down break that flow. | This round runs on one implement. Picks lower down break that flow. |
  | Wizard, start line | Week 1 is short — you'll train <days>, then a full week from **<date>**. | Week 1 is short. You'll train <days>, then a full week from **<date>**. |
  | Wizard, Injury Prevention | Stability, mobility, posterior chain — keep you healthy and running | Stability, mobility, posterior chain. They keep you healthy and running |
  | Wizard, Beginner | Some training background — can run ~2 miles. | Some training background. Can run ~2 miles. |
  | Wizard, Full gym | Full gym — cables, machines, barbells, everything | Full gym. Cables, machines, barbells, everything |
  | Wizard, lift with a cardio goal | Lifting supports your cardio goal — it should not compete with it. | Lifting supports your cardio goal. It should not compete with it. |
  | Wizard, summary with no race date | No date set — no taper | No date set. No taper |
  | Wizard, the floor's toast | <goals> needs <n> training days — see why below | <goals> needs <n> training days. |
  | Wizard, advisory (lifting) | … training is most effective with **<n>+ days** — you have <n>. | … training is most effective with **<n>+ days**. You have <n>. |
  | Wizard, advisory (volume) | … goal trains best with **<n>+ days** for the weekly volume — you have <n>. | … goal trains best with **<n>+ days** for the weekly volume. You have <n>. |
  | Wizard, advisory (speed) | … goal needs **3+ <sport> days** for interval (speed) work — <why>. <fix>. | … goal needs **3+ <sport> days** for interval (speed) work. <Why>. <fix>. (the why's first letter capitalized) |

  The floor's toast drops "see why below": it pointed at the advisory box, which D315 deletes (drawn on 0 of 18,112
  states). The three advisory lines go with the box under D315; their After stands only if this ruling is built
  before D315's.

  **Random Workout's 14 cues** (the page's `js/random-wildcard.ts`, the beta's `random-workout/random-pools.ts`): each
  is split at its dash, with a capital after the stop.

  | Before | After |
  |---|---|
  | Build to heavy single — 3–4 warm-up sets, max 2 attempts | Build to heavy single. 3–4 warm-up sets, max 2 attempts |
  | Bar speed focus — explosive up | Bar speed focus. Explosive up |
  | Bench — add weight each set | Bench. Add weight each set |
  | Work to 1RM — 4–5 build sets, max 3 top attempts | Work to 1RM. 4–5 build sets, max 3 top attempts |
  | Build to 1RM — warm up properly, max 2 attempts at top | Build to 1RM. Warm up properly, max 2 attempts at top |
  | Explosive — jump out of the hole | Explosive. Jump out of the hole |
  | One heavy set each — go heavy | One heavy set each. Go heavy |
  | No leg drive — strict only | No leg drive. Strict only |
  | Slow reps — 3 sec down, 1 up, squeeze at top | Slow reps. 3 sec down, 1 up, squeeze at top |
  | Core as a muscle — train it heavy | Core as a muscle. Train it heavy |
  | Light and easy — just show up | Light and easy. Just show up |
  | End of week — leave it all out | End of week. Leave it all out |
  | For time — as fast as possible | For time. As fast as possible |
  | Pick the next exercise at random — flip a mental coin | Pick the next exercise at random. Flip a mental coin |

- **Does not change:** Random Workout's 46 prescription and round lines (`8×3 @ RPE 7 — 45s rest`, `Superset A — 4
  rounds`), the copy rule's exempt case; the label separators (the next call of this pass: `Phase 2 — Build`, the plan
  strip, the RPE readout); the bug report's e-mail (its subject and context line are read by Mario, not the athlete);
  the engine's own words; what any screen does; anything stored. No program output moves.
- **Expected values:** every After above, word for word, in each place the measure's generated list names for its
  Before, in all three apps where each is held; no Before left; no em-dash in any of those texts.
- **Released:** not yet (queued for a Fable build).

## D321 P-HYPHENWORD: a hyphenated word keeps its hyphen (the copy rule's wording)

- **Date:** 2026-11-30. **Ruled by:** Mario ("Yes, keep them, clarify the rule"), on the measure below and the
  recommendation put to him. A reading of the copy rule, not a change to either app.
- **Finding** (`tests/measure/copy_dashes-and-title-case.md` section 6): the rule names "mid-sentence hyphens". The
  prose of the page holds 50 distinct hyphenated words in 99 uses, the beta 46 in 94, and nearly every one is a compound
  word of the training vocabulary (single-arm 14, L-sit 11, single-leg 9, close-grip, warm-up, cool-down, all-out,
  sub-max, one-rep); none stands between two clauses the way a dash does. D116 rewrote `re-pace` under the same rule; it
  was a coined word, not a spelling.
- **Changes:** the rule's wording, in `CLAUDE.md` (Copy rule), the handoff's section 11b and the builder's checklist
  (`.claude/agents/builder.md`): a hyphenated word keeps its hyphen; what is barred is a dash or hyphen standing between
  words or clauses. The same lines carry the copy pass's other two standing rules: a label joins its parts with the
  middle dot (D319) and reads in sentence case (D320). No string in either app changes.
- **Does not change:** D316 to D320; D116's `reset the pace of`; anything the athlete reads.
- **Released:** the wording, Post-v0.263.0 on `chat/copy-rulings` (no build).

## D329 P-NUDGENAMES: the swap nudge names the move it replaces, never a pattern's code (the Expo app, after the cutover)

- **Date:** 2026-12-02. **Ruled by:** coach (the main session in the coach hat), on the measure below. Copy, not
  doctrine. **Mario:** "Concur, push it" (2026-12-02), after asking why the Expo app alone (decision 26: today's app stops at the cutover). **Bump:** not asked; it builds
  after the cutover in the Expo app alone (`MIGRATION.md` section 6, decision 26), and that build asks for it.
- **Finding** (`tests/measure/swap-nudge_pattern-words.ts`, report `.out.md` beside it; 0.263.0, 874 programs: the 864
  lattice and the ten seeded, 318,651 items drawn without cardio): the nudge prints the move's pattern code where a
  word belongs, in its offer ("Want me to make <to> your <word> from here on?") and in its toast ("Done. <to> is your
  <word> from here."). `<word>` is `_pattern(from)` with `_` read as a space, or `main` with no pattern
  (`day-status.ts` `acceptSwapNudge`; the beta's `swap-nudge-model.ts` `nudgeSlot` and `nudgeText`). Nine of the
  thirteen codes are not words an athlete reads: hpress (11.6% of items), vpress (6.4%), hip ext (4.3%), delt iso
  (3.7%), vpull (3.6%), calf iso (2.2%), tri iso (1.6%), bi iso (1.4%), leg iso (66 items), together 111,330 items,
  34.9%. A further 47.1% (150,072 items: core, mobility, carries, prehab) have no pattern and print "main", so a Bird
  dogs swap would read "is your main from here", which says what it is not. Row, hinge, squat and lunge read
  (17.9%). Raised to Mario Post-v0.262.3; D316 to D321 and the post-migration copy review do not cover it.
- **Coach's argument:** "The athlete traded one move for another three times. Tell them which move goes and which
  comes in. They never see the engine's pattern names, and a name like 'hpress' sounds like a bug, not a coach. Naming
  both moves needs no word list to keep in step with the engine, and it reads right for the half of the moves that
  have no pattern at all."
- **Changes (the Expo app; the page and today's Angular screens stay as they are under decision 26), word for word:**

  | Where | Before | After |
  |---|---|---|
  | The nudge's offer | Want me to make <to> your <word> from here on? I will rebuild the rest of the block around it. | Want me to put <to> in place of <from> from here on? I will rebuild the rest of the block around it. |
  | Make the change's toast | Done. <To> is your <word> from here. | Done. <To> takes the place of <From> from here. |

  `<to>` and `<from>` are lower case in the offer, as the offer's first sentence already writes them; in the toast
  they keep the names' own case, as today's toast does. `nudgeSlot` goes if nothing else reads it.
- **Does not change:** the nudge's first sentence ("That is three sessions running you have traded <from> for
  <to>."); when the nudge rises (the third pick running of one pair; three picks on one day put back between still
  count, today's behaviour, not ruled); what Make the change writes (`ia_programs`, `ia_swapct_`); `_pattern`, the
  region caps and anything a program prescribes; HALF_MANNY and the lattice.
- **Expected values:** a swap of Dumbbell bench press for Barbell bench press accepted reads "Done. Barbell bench
  press takes the place of Dumbbell bench press from here."; its offer reads "Want me to put barbell bench press in
  place of dumbbell bench press from here on? I will rebuild the rest of the block around it." A Bird dogs for Dead
  bugs swap reads "Done. Dead bugs takes the place of Bird dogs from here." No pattern code (vpull, hpress, vpress,
  row, hinge, hip ext, lunge, squat, leg iso, calf iso, bi iso, tri iso, delt iso) and no "your main" in either text.
- **Tests to write:** in `tests/unit/` for the swap nudge's model, the two After texts held as written for a move with
  a pattern and one without; red on the release before (which prints the code).
- **Released:** not built.
