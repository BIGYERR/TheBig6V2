# App look: decisions

The app's look: its palette, its shapes, the case of its labels and its depth. The tokens live in
`frontends/app/src/legacy/src/css/base.css`; the screens draw with them in the other sheets under `css/`, and the native
app's Angular screens use the same classes. The preview Mario chose from is `docs/design/look-options.html` (the real
This Week markup and stylesheet, one option sheet on top of each). Tests: `tests/unit/app-look.test.ts` and
`tests/unit/night-mode.test.ts`.

## D263 P-TRACK: the Track look with a light glow, across the app

- **Date:** 2026-10-30. **Ruled by:** Mario. He asked how to lift the app's "AI" feel and give it depth, with Runna and
  Strava screens for reference. He was shown three directions on This Week beside today's look, in night and day
  (Paper & Ink, Ember, Track), picked Track and asked for Ember's glow on it ("i like C but can we add some of that
  glow?"). He was then shown Track with two strengths of glow and picked the light one ("C1!"). The release is MINOR,
  0.252.0, his pick. No coaching doctrine is involved: no program output moves.
- **Finding:** the look reads generated because every element has the same shape and voice. The 9 sheets hold 132
  one pixel outlines and 131 fixed small corners, and 89 rules set labels in capitals; dozens more labels are typed in
  capitals in the code of both builds. Night mode separates things by line, not by surface. No screen has one element
  that stands out.
- **Changes:**
  1. **A neutral palette.** Paper and ink go neutral, true black at night (table below). The signal orange, the six
     sport colours and their tints keep their values in both looks. The dark bands of D261 item 3 stay dark, on neutral
     values.
  2. **Shape.** Cards, tiles and sheets lose their outlines and sit on a surface fill with round corners (cards 24px,
     tiles 16px). Buttons, chips and tags are pills. The week tabs are underlined in signal.
  3. **Sentence case.** No label is set in capitals by the stylesheet, and the labels typed in capitals in either
     build's code read in sentence case. Capitals stay on acronyms (RPE, AMRAP, NRC), on the session codes under each
     day (RUN, LIFT), and on a word stressed inside a sentence of copy. Headline numbers are heavy and tight.
  4. **The glow (C1).** A warm signal light sits behind the top of each tab screen (This Week, Your Programs, Progress,
     Bugs), stronger at night. The main signal button of a screen or sheet glows: Start session, the session sheet's
     Done, the pop-up's main button. Nothing else glows: Mario declined the stronger option (C2: a glow inside the
     session card, on today's date and on the active tab).
  5. **The tab bar floats.** A pill bar 12px in from each side above the home indicator, its fill blurred, the active
     tab tinted in signal.
  6. **The day strip.** One letter per day (M T W T F S S) over a round date; today's date is ringed in ink; the
     session codes stay under each date, in their sport's colour on today as on every other day.
- **Does not change:** what a program prescribes or what is stored (HALF_MANNY unmoved). The Look setting (Auto, Day,
  Night) and its key (D261 item 1). D261 item 4: every colour still has one home, so each new colour is a token. The
  words of every label, only their case. The copy rule. The website and the admin. The Dynamic Island timer.
  `config.xml`'s launch background (bone, shown only before the page draws).
- **Amends:** D261 item 2's table (both columns). D185 P-WCTODAY: today's cell is no longer orange, so the rule that
  turned the W mark and the tick on-signal there goes, and so does the dark type `_onGold` gave the session codes on
  today's cell; both read as on every other day. The design system reference
  (`docs/design/THE_ASYLUM_DS_REFERENCE.md`: bone and warm ink, 4px corners, no pills and no glows give way to this).
- **Form, the build's to decide (recorded here):** the look is one sheet, `css/look.css`, last in `order.json` after
  the component sheets, so the preview's option sheet carried over almost whole; the rules it replaces in place are
  the ones that would fight it (today's cell in `this-week.css`). The capitals and the tracking came out of every sheet
  and every inline style of both builds by one rule (no `text-transform:uppercase`, positive `letter-spacing` to 0),
  and a 4px inline corner became a pill on a button, 12px on a field and 16px on a block, with a surface card's
  outline made transparent so nothing moves. Labels that were small capitals (9 to 11px) now read at 12 to 13px. The
  day strip keeps the short day name in its markup ("Mon"), which the tests and a screen reader read, and draws its
  first letter. Labels already in Title Case ("Race Day", "Random Workout", "Your Programs") are left as they are: the
  ruling is about capitals, and a Title Case pass is a copy question of its own.
- **Expected values:**

  | Token | Day | Night |
  |---|---|---|
  | `--bg` | `#F3F3F1` | `#000000` |
  | `--surface` | `#FFFFFF` | `#161616` |
  | `--surface2` | `#EDEDEA` | `#242424` |
  | `--surface3` | `#E1E1DD` | `#2E2E2E` |
  | `--border` | `#E3E3DF` | `#262626` |
  | `--border2` | `#CFCFCA` | `#3C3C3C` |
  | `--text` | `#111111` | `#FFFFFF` |
  | `--muted` | `#6E6E6A` | `#A3A3A3` |
  | `--accent` | `#111111` | `#FFFFFF` |
  | `--on-ink` | `#FFFFFF` | `#000000` |
  | `--band` | `#111111` | `#242424` |
  | `--band-header` | `#161618` | `#1C1C1C` |
  | `--on-band` | `#FFFFFF` | `#FFFFFF` |
  | `--dim` | `#5F5F62` | `#7A7A7A` |
  | `--mark` | `#777773` | `#767676` |
  | `--glow` | signal at 0.26 | signal at 0.64 |

  Signal, signal press, on signal and the sport colours keep D261's values. On the night paper the type tokens read
  at 4.5:1 or better (text 21, muted 8.3, dim 4.9, mark 4.6); in the day, muted reads 4.6 on the paper and 5.1 on a card.
  The glow is a radial light, 150% wide and 56% tall, centred above the top edge, fading out by 68%. The primary
  button's glow is a 28px signal shadow at 0.42.
- **Released:** v0.252.0 (MINOR, Mario 2026-10-30).

## D320 P-SENTENCECASE: the app's Title Case labels read in sentence case (both apps)

- **Date:** 2026-11-30. **Ruled by:** Mario ("Yes, sentence case, both apps"), on the measure below and the
  recommendation put to him. Copy, not doctrine. Finishes what D263 item 3 left ("a Title Case pass is a copy question
  of its own").
- **Finding** (`tests/measure/copy_dashes-and-title-case.md` section 5; the generated list's section B): beside D263's
  sentence case labels, the page holds 80 Title Case labels of the app's own (23 buttons, headings and tabs, 27 options,
  16 Progress titles, 8 week and phase labels, 6 RPE words) and the beta 85 (its sheets and tab bar hold their own
  words, so more fall in chrome there); today's Angular screens hold their own copy of the ones their models draw.
- **Changes, in the page, today's Angular screens and the Expo beta, wherever each is held:** each label keeps a capital
  on its first word, on the first word after a `·` separator (as `Run · INT · Planned` does, D319), on acronyms and
  units (RPE, 1RM, FTP, PR, AMRAP, 5K, W1) and on proper names; every other word is lower case. Word for word:

  | Kind | After |
  |---|---|
  | Buttons, headings, tabs | + Build new program; Your programs; Program start; Race day; Race taper; Random workout; This week (the tab and every heading of it; "Back to this week"); Report a bug; Bug report; Send bug report; Generate program; Program summary; Building your program; Mark done; Set active; Delete forever; Go back; Heads up; Log this session; Rest timer; Day streak; Done before; My goal; See all; Lift only; Bike / spin; Cycling / spin |
  | Options (wizard, Programs, the program's details) | Strength support; Athletic support; Injury prevention; Fat loss; Race / event; Strength / physique; Minimal / travel; Commercial gym; Home gym; Home basic; Home full; Home gym · Full; Home gym · Basic; CrossFit box; Half marathon; Full marathon; Build running base; Build cycling base; Build swim base; Hit a pace / time goal; Hit calorie targets; Improve FTP / power; Improve 100 time; Improve 500 time; Century ride; 50-mile ride; Swim a mile; Triathlon swim |
  | Progress titles | Long run ladder; Is your easy actually easy?; Same effort, more speed; Where this is heading; Recovery pace · Easy-effort trend (its separator is D319's); Mileage · Drift from plan; Weekly running mileage; Weekly cycling time; Weekly swimming volume; Average session RPE; Lift ledger; Main lifts; Range ladder; Other accessory work; Session journal; 1RM estimator |
  | Week and phase labels | Peak week; Test week; Race week; ↓ Recovery week; Injury week; Maintenance week; Race prep; Peak & hold |
  | RPE words (the readout's labels) | Very easy; Somewhat hard; Very hard; Very hard+; Max effort; All out |

  The measure's generated list names each one's place in each app; a label it splits out of a longer template is the
  same label there.
- **Does not change:** Random Workout's 149 workout names (Fight Gone Bad, The Gauntlet, Deadlift PR Day: names, as a
  program's name is); proper names and terms (The Asylum, NSW Physical Fitness Guide, CrossFit, IA Next, Rate of
  Perceived Exertion); a program's name, the fallback `My Program` included (it stands for the name); the engine's 72
  Title Case names (the run titles `Easy Run`, `Recovery Run`, `Long Run`, `Shakeout Run`, the day labels, the rehab
  areas): they are part of the program, and wait for the engine queue (`chat/engine-rulings`), so a card can show a
  sentence case label beside a Title Case run name until then; anything stored. No program output moves.
- **Expected values:** every After above, word for word, in each place the measure names, in all three apps where each
  is held; none of the Title Case Before left in those places.
- **Released:** not yet (queued for a Fable build).
