# Tab bar: decisions

The bottom tab bar (`nav.tabbar`, `frontends/app/src/legacy/src/css/shell.css`), shown and marked by `updateTabBar`
(`rest-day-shell.ts`), position fixed at the bottom of the viewport on the single-file page and in the iOS app. Tests:
`tests/unit/tab-bar.test.ts`.

## D256: P-KEYBOARDRESYNC, the page resyncs when the on-screen keyboard closes (v0.249.1)

- **Date:** reported 2026-10-26, ruled 2026-10-27. **Ruled by:** the main session (a defect), Mario ("go ahead and
  push tab bar fix"). **Bump:** PATCH, v0.249.1 (Mario). **Shipped:** v0.249.1.
- **The report (Mario, two Progress screenshots, the native app on iOS 26.7.2):** "when i go to the progress screen it
  drags the bottom bar in the middle of the screen", then "its whenever i click on the progress page and scroll up the
  bottom tab just floats up with it". A force-quit and reopen, straight to Progress with nothing typed, does not do it.
  Reduce Motion is off.
- **The finding:** in both screenshots the sticky top bar and the fixed tab bar sit shifted by the same distance, about
  300 points in the first, which is the on-screen keyboard's height. That is iOS 26's WebKit bug: once the on-screen
  keyboard closes, the layout viewport fixed elements hang from stays stale, and they drift when the page scrolls up
  (WebKit bug 297779; Apple developer forum thread 800125, Safari and WKWebView, still open on 26.7.2). No rule in the
  app's CSS or code moves the bar: desktop Chrome keeps it fixed. Not reproduced here: the iOS 26.5 simulator kept the
  bar in place in Safari and in the native app, but it ran with the hardware keyboard, so the on-screen keyboard never
  opened, and its program had too few logs for Progress to scroll.
- **What changes:** when the on-screen keyboard closes (the visual viewport grows back by more than 100 points), and
  when focus leaves a field without landing on another, the page scrolls one point (up, or down at the very top) and,
  a frame later, back, the workaround reported for this bug: a real scroll makes WebKit recompute where fixed elements
  belong. The step back waits a frame because two scrolls in one task net to nothing and the browser may drop them: in
  desktop Chrome the same-task pair fired zero or one scroll event, the frame-split pair two, landing back on the
  same pixel. One function, `installKeyboardResync`,
  installed at load, on the page and in the iOS app (which runs the same script).
- **What deliberately does not change:** the layout (the bar stays position fixed), every screen's scrolling, and the
  scroll position, which ends where it started. The durable alternative, an app shell in which the document never
  scrolls and the bar is a flex child of a full height page, is held: it moves every screen's scrolling and cannot be
  proved here. It comes back if this fix does not hold on Mario's phone.
- **Expected values (typed from the ruling):** a viewport that grows from 500 to 800 points at y=640 scrolls to 639, then
  back to 640 a frame later; at y=0 to 1, then back to 0; one that shrinks (the keyboard opening) or grows by 100 or less does not scroll; focus leaving a field for the
  page scrolls, focus moving to another field does not; no visual viewport (an old browser) leaves the focus path alone.
- **Tests:** `tests/unit/tab-bar.test.ts`, the function lifted out of the page with a hand-built window.
- **Proof that only the phone can give:** Mario types a load, closes the keyboard, opens Progress and scrolls up; the
  bar stays at the bottom. **Confirmed 2026-10-27** on v0.249.1, installed by `npm run device-ios`: "Tested on the
  phone: the tab bar stays at the bottom on Progress after typing." The app shell stays held, not needed.

## D266: P-LIQUIDTAB, the tab highlight glides like liquid and can be dragged, and every press shows (v0.254.0)

- **Date:** asked and ruled 2026-10-31. **Ruled by:** the main session (design), Mario's concurrence after trying the
  prototype on his phone ("Yep fluid is great!"). **Bump:** MINOR, v0.254.0 (Mario). **Shipped:** v0.254.0.
- **The ask (Mario):** "the clicks and stuff feel too fast you know, and the bottom bar like when you click the other
  buttons for the "highlight" bubble to move like liquid over to the one that got selected, or be able to grab it and
  just drag it back and forth all fluid like".
- **The measure (read 2026-10-31 on v0.252.0, unchanged at v0.253.1):**
  - The highlight is the active button's own background (`.tabbar button.active{background:var(--nav-on)}`,
    `css/look.css`), set by `updateTabBar`, so it jumps to the new tab at once. Only the tab's colour fades (0.15 s,
    `css/shell.css`). The bar takes no drag.
  - The page holds 38 press selectors (`:active`): 21 scale the control down, 16 tint it, one is the rest timer's grab
    cursor. There is no touch
    listener anywhere in `frontends/app/src` or `core/src` (0 hits for `touchstart`). WebKit shows `:active` on a touch
    only where a touch listener exists, and the grey tap flash is off (`css/base.css`,
    `-webkit-tap-highlight-color:transparent`), so on the phone a tap shows nothing until its result lands. The 21
    scaling presses also snap: none has a transition on transform except `.log-nudge-btn` and `.pop-act` (0.08 s).
  - Screens already rise in over 0.30 s and sheets slide over 0.36 to 0.40 s (`css/motion.css`).
- **The preview:** `docs/design/tab-feel.html`, the prototype published as an artifact, with a Before and After switch
  and three feels (Quick, Fluid, Heavy). Mario chose **Fluid**.
- **What changes:**
  1. **One pill glides.** The highlight becomes one element in the bar, behind the buttons, that springs from tab to
     tab. Its two edges are separate springs (unit mass, stiffness and damping): the edge on the side it travels
     toward leads at 260 and 23, the other trails at 140 and 21, so the pill stretches toward the new tab and its tail
     catches up. While it stretches it thins: its height scales by 1/√(width ÷ tab width), held between 0.84 and 1.04.
     Each tab's colour is signal by its share of the pill, the overlap over three quarters of the tab's width, capped
     at 1, so the colour passes from tab to tab with the pill.
  2. **The bar can be dragged.** A finger that moves more than 8 px along the bar grabs the pill: it follows the
     finger on springs 2.6 times stiffer (damping scaled to keep the same ratio), 8% taller while held, and past the
     first or last tab's centre it rubber bands, 26·(1 − e^(−d/90)) px for a finger d px past it, never more than 26 px.
     On release it opens the tab nearest the finger's position plus 0.12 s of its velocity (measured over the last
     80 ms), held within the end tabs, by clicking that tab's button: the same path a tap takes. The pill then aims at
     whichever tab is active, so a tab that refuses (This Week or Progress with no active program) sends it back. The
     tap the drag ends in opens nothing itself: a real click on the bar within 400 ms after a drag is swallowed. The bar
     takes no browser gesture (`touch-action:none`, was `manipulation`), so a slide along it is the pill's; a vertical
     swipe that starts on the bar no longer scrolls the page under it, as on a native tab bar.
  3. **Every press shows.** One touch listener on the document, passive and empty, so WebKit applies the 38 press
     styles on the phone. The 21 scaling presses sink over 100 ms (cubic-bezier(.2,0,.2,1)) and spring back over
     340 ms (cubic-bezier(.34,1.56,.64,1)); a tab's icon sinks to 0.84 the same way. The tinting presses show at their
     own timing, unchanged.
  4. **Reduce Motion** on the phone: the pill moves to its tab without the glide, and follows the finger without it.
  5. A bar that was hidden (a screen without it) comes back with the pill already on its tab, never gliding from where
     it was.
- **What deliberately does not change:** the four tabs, their order and what each opens (`tabGo`); the bar's look (D263:
  the floating pill, its blur, the signal tint); screen and sheet timings; the tinting presses' timing. The prototype
  held a press for at least 100 ms so a very quick tap still sinks; the build uses WebKit's own press state, released
  when the finger lifts, so a tap shorter than 100 ms sinks part way (at 50 ms about four fifths, by the sink curve).
  No haptics: the page cannot reach them, and the native app would need a plugin change.
- **Where:** `installTabGlide` and `installPressFeel` in `rest-day-shell.ts`, beside `updateTabBar`, which aims the pill
  each time it marks a tab, so the single-file page and the iOS app (whose tab buttons are Angular's, inside the same
  `#tabBar`) both get it. The pill's and the presses' CSS in `css/look.css` and `css/motion.css`.
- **Expected values (typed from the ruling, on a test bar of four 90 px tabs whose left edges sit 6, 96, 186 and 276 px
  into the bar):** the pill opens on the active tab, 90 px wide at 96 px; aimed one tab right it is wider than 108 px
  (1.2 tabs) at some frame, its leading edge never more than 4 px past its target, and it rests at 186 px, 90 px wide,
  within 0.6 s, the new tab's colour share 1 and the old one's 0; with Reduce Motion it is there at once, no frame
  asked. A finger moved 5 px grabs nothing; past 8 px the bar marks itself dragging; held 200 px past the last tab's
  centre (321 px) the pill's centre rests 23.2 px past it. A release with no velocity opens the tab under the finger;
  one at 1250 px/s from the third tab's centre opens the fourth. A real click right after a drag is stopped; one after a
  plain tap is not. The press listener is a passive `touchstart` on the document.
- **Tests:** `tests/unit/tab-bar.test.ts`, both installers lifted out of the page and run on a hand-built window.
- **Proof only the phone can give:** Mario taps across the tabs and drags the pill, and taps buttons on This Week, on
  the release in TestFlight.
- **Built (v0.254.0):** the pill is appended to the bar and kept under the buttons by `z-index` (the buttons are
  `position:relative`), in the single-file page and inside the iOS app's Angular tab bar alike. Checked in the dev
  container's page (`localhost:3000/app/`, a 375 px viewport): a tap from This Week to Progress stretched the pill to
  1.28 tabs and it came to rest on Progress; a drag from This Week to Bugs marked the bar dragging, held the pill lifted
  under the finger and opened Bugs on release. WebKit's press state and the feel under a finger wait for the phone.

## D280: P-ONERESYNC, one keyboard resync at a time (amends D256)

- **Date:** found and ruled 2026-11-08. **Ruled by:** the main session (a defect in D256's workaround, no doctrine),
  Mario ("yes fix it here"). **Bump:** PATCH, v0.259.2 (Mario), after the week-snap chat's v0.259.1, which landed on
  `dev` while this was ruled; re-read against it, the ruling stands (v0.259.1 does not touch the resync).
  **Shipped:** v0.259.2 (2026-11-08).
- **The finding:** the Docker e2e's `log-session/log-progress` failed parity at 1.562% (20,920 px) with one build's
  Progress page scrolled one CSS pixel down and resting there, after the runner had already waited out each focus
  change's resync (Post-v0.259.0 tests pass). `installKeyboardResync` reads the page's y when its timer fires, nudges a
  point, and steps back to that y a frame later. Two resyncs whose timers fire before the same frame (two focus changes
  whose 350 ms timers are held behind one long task, such as the Progress render; or the keyboard closing and focus
  leaving together) overlap: the second reads the first's nudged y as home, and its step back lands there. The page
  then rests a point off where the athlete left it, for good. Measured in Chrome with the resync lifted from the
  v0.259.0 page (`tests/measure/keyboard-resync_latch.ts`, saved `.out.txt`): two focus changes 200 ms apart rest at
  0 in 5 of 5; held behind one 300 ms task, at 1 in 5 of 5; in one task, at 1 in 5 of 5; 5 ms apart, at 0 in 5 of 5.
  One function holds the behaviour, installed once on the window; the iOS app runs the same script. Nothing else
  nudges the window's scroll.
- **What changes:** a resync that comes due while another is in flight (its nudge made, its step back waiting for the
  frame) is skipped. The one in flight already makes the real scroll WebKit needs to recompute fixed elements, and it
  steps back to where the page rested. Once its step back has run, the next resync runs as before.
- **What deliberately does not change:** the two triggers (the visual viewport growing back by more than 100 points;
  focus leaving a field for the page), their delays (60 ms and 350 ms), the one point nudge and its direction (up, or
  down at the very top), the step back a frame later, and every call a single resync makes. The layout, the bar and
  every screen's scrolling stay as D256 left them.
- **Expected values (typed from the ruling):** at y=640, two resyncs before one frame call scrollTo (0, 639) then
  (0, 640) and the page rests at 640 (today: (0, 639), (0, 638), (0, 640), (0, 639), resting at 639). At y=0: (0, 1)
  then (0, 0), resting at 0 (today: resting at 1). Two resyncs with a frame between them both run: (0, 639), (0, 640),
  (0, 639), (0, 640). The keyboard closing and focus leaving before one frame: one resync, (0, 639), (0, 640). In
  Chrome, the measure's four cases all rest at 0. The e2e's `log-session/log-progress` at 0% in three runs in a row.
- **Tests:** `tests/unit/tab-bar.test.ts`, the function lifted out of the page on a window whose scrollTo moves the page,
  with its timers and its animation frames run apart.
- **Proof that only the phone can give:** none new. A single resync is unchanged, so D256's check (type a load, close
  the keyboard, open Progress, scroll up: the bar stays at the bottom) stands; Mario may repeat it on the build.

## D285: P-SHEETBLUR, a sheet that closes takes focus off its field (amends D256)

- **Date:** asked and ruled 2026-11-11. **Ruled by:** Mario ("take focus off the field whenever a sheet closes. No
  viewport numbers."). **Bump:** PATCH, v0.261.1 (Mario: "as its own PATCH"). **Shipped:** v0.261.1.
- **The report:** Mario's, from the phone on 2026-11-11, with the fix already named. This session did not see the screen;
  what follows is what the code shows.
- **The finding (read 2026-11-11 on v0.261.0):**
  - Nothing in the app ever takes focus off a field: 0 calls to `.blur()` in `frontends/app/src` and `core/src`.
  - A sheet closes by losing its `open` class: 9 `classList.remove('open')` calls in the legacy script and 3 in the
    Angular screens (the session sheet, the swap sheet, the add sheet). Nothing else happens to the field in it.
  - A closed sheet is not removed from the page. It stays `display:block`, slides down over 0.36 s and only then turns
    `visibility:hidden` (`css/motion.css`).
  - The swipe deck (Angular only) carries no `open` class: it closes by a stage and removes its cards from the page
    420 ms later. Its fields are the set inputs in a card and the day's RPE and notes.
  - **On WebKit** (Safari on the iOS 26.5 simulator, the on-screen keyboard forced on, the app's own sheet rules on a
    test page; `tests/measure/tab-bar_sheet-focus.md`, four runs): a tap on a button takes focus off the field before
    the click. A sheet the page closes without a tap keeps its field focused until the sheet turns hidden, then
    `focusout` fires. A focused field removed from the page, the deck's way out, fires no `focusout` at all: D256's
    focus trigger never runs, and only its viewport trigger is left. With a blur first, `focusout` fires.
  - So the session's first reading, that a field in a closed sheet keeps focus for good, did not hold on the
    simulator: there the observer below only brings the moment forward, and the deck's blur is the part with a
    measured effect. The simulator is not the phone (D256: it never showed the floating bar), and the floating bar did
    not show in any run. Whether this ends what Mario saw is the phone's to say.
- **What changes:**
  1. One function, `blurFieldIn(el)`: when the focused element is an input, a textarea or a select inside `el`, it loses
     focus.
  2. One observer, `installSheetBlur`, installed at load beside `installKeyboardResync`, on the page and in the iOS app
     (which runs the same script). It watches every element's class. When an element that carried `open` no longer does,
     it calls `blurFieldIn` on that element. That covers every sheet (`.overlay`, `.rand-overlay`) from every close
     path, legacy or Angular, and the two folding elements that use the same class (`.prog-card`, `.ease`): a field
     folded out of sight loses focus too.
  3. The swipe deck calls `blurFieldIn` on itself when it starts to close, Back and Mark the day done alike.
  - Losing focus fires the two events the app already listens
    for: `focusout`, which D256's resync answers 350 ms later, unchanged, and the field's own `change`, so what was
    typed is stored at the close and not at some later tap.
- **What deliberately does not change:** every number in D256 and D280 (the 100 points, the 60 ms and 350 ms waits, the
  one point nudge, the step back a frame later, one resync at a time). The layout: the bar stays position fixed. A field
  outside the sheet that closed keeps focus: the swap sheet closing over the session sheet leaves a set field there
  alone. A sheet that closes with no field focused does nothing. Pop-ups and the RPE card (their class is `show`; they
  hold no field). Screens: leaving a screen with a field focused (the Bugs tab's text box, a wizard step) is the same
  case and is not ruled here.
- **Expected values (typed from the ruling):** an element whose class goes from `overlay open` to `overlay` with the
  focused INPUT inside it: one `blur()` on that input. The same for a TEXTAREA and a SELECT. The focused field outside
  the element: no blur. The focused element a BUTTON inside it: no blur. A class that changes but never held `open`
  (`overlay` to `overlay busy`), or still holds it (`overlay open` to `overlay open busy`): no blur. `reopen` and
  `open-x` are not `open`. A window with no `MutationObserver`: installs nothing and does not throw. The observer
  watches the document element, subtree, attribute `class` only, with the old value. The deck's `close()` calls
  `blurFieldIn` with `#deckOverlay` before its stage changes.
- **Tests:** `tests/unit/tab-bar.test.ts` (both functions lifted out of the page onto a hand-built window whose observer
  the test fires; the page installs it at load) and `frontends/app/test/unit/deck.test.ts` (the deck's close, read from
  its source). All eight fail on v0.261.0.
- **Proof that only the phone can give:** Mario types a load in the session sheet, closes the sheet with the keyboard
  still up, and the keyboard goes with it; the tab bar sits at the bottom on This Week and on Progress after a scroll.
  The same out of the swipe deck.

## D266 in the Expo app: owed, built right after the cutover (Mario, 2026-12-12)

- **Date:** 2026-12-12 (`chat/cutover`). **Ruled by:** Mario ("right after"), on the session's recommendation, after he
  noticed the beta has no liquid tab bar. No new D-code: the ruling is D266's, carried unchanged, its own numbers
  (the two edge springs at 260 and 23 and at 140 and 21, the thinning, the colour by the pill's share, the drag past
  8 px on springs 2.6 times stiffer, the rubber band of 26, the release by position and 0.12 s of velocity, the
  press that sinks over 100 ms and springs back over 340 ms). **Shipped:** not yet.
- **The finding:** the Expo tab bar (`frontends/native/src/App.tsx`, `TabButton`) sets the active tab's background at
  once, takes no drag and has no pressed style. It went with decision 14's cut of motion (`MIGRATION.md` section 6),
  and the cutover's gap list did not name it. Recorded as decision 27.
- **What changes, when built (the Expo app only):** items 1 to 3 of D266, the tab bar's pill, its drag and the press
  feedback of the app's controls. It is the first build after the cutover's merge and goes up as the next build of
  1.0.0's lane, with no version of its own.
- **What deliberately does not change:** which tab a tap opens, the two refusals, the words, the bar's place.
- **Before it is built:** which of today's 38 press styles have a counterpart in the Expo app is measured first.

## D266 in the Expo app: built (Mario, 2026-12-12)

- **Date:** 2026-12-12 (`chat/liquid-tab`). **Ruled by:** D266, carried unchanged (no new D-code). The scope of item
  3 by Mario on the measure, "Add them too" (the Expo buttons that showed nothing on a press take today's press as
  well as the timing). Mario picked the bump, "1.1.0". **Shipped:** v1.1.0 (Minor), `chat/liquid-tab`; merged 2026-12-12 as pull request 106 (main 830a34f, pipeline run 49028861185), The Asylum 1.1.0 (144) processed. His phone on 144: "All good on 144".
- **The measure** (`tests/measure/native-tab-bar_presses.md`, read on 1.0.0): today holds 42 press rules (D266
  counted 38 at v0.252.0). The Expo app has 146 `Pressable`s: 25 scale on a press, 6 tint or dim, 115 show nothing,
  and every press there snaps (no timing anywhere). About 13 of today's rules had an Expo control that already
  pressed; about 20 had one that showed nothing (the session sheet's and the deck's Log, swap, skip, steppers and
  reuse, Mark done, the sheet's foot, Save as new max, What is RPE?, the program card, its actions and its copy
  button, This Week's card button); the rest timer's 4 and the update banner's 1 have no Expo control.
- **What changes (the Expo app only):**
  1. **One pill glides** (`frontends/native/src/tab-bar/glide.ts`, `TabGlide.tsx`): D266 item 1's numbers, the
     springs stepped at 1/240 s within frames of at most 0.05 s, the pill at rest within 0.2 of its target under 2 a
     second, as today's `installTabGlide`. The tab's own ground is gone; each tab draws a muted face and a signal face
     over it at the tab's share of the pill (a straight mix of the two colours, as today's), the signal face hidden
     from VoiceOver and the tab read by its label. The pill is drawn in the bar under the tabs, and the tabs stand
     over it (the simulator showed a pill drawn behind the bar's own ground, which hid it).
  2. **The drag** (item 2): a capture on a box around the bar grabs the pill once a finger has moved more than 8
     along it and keeps the gesture to its end; the release presses the tab it lands on through that tab's own
     `onPress` (the path a tap takes, so a refusal still speaks), then the pill aims at the tab that is on. A grab
     cancels the tab's own press, so no tap needs swallowing (today's 400 ms swallow has no counterpart).
  3. **Every press shows** (item 3): `press-feel/Pressable.tsx` stands in for React Native's in each file whose
     controls scale on a press: a scale sinks over 100 ms and springs back over 340 ms on today's curves, and a tint
     shows at once, as before; a style that does not scale draws React Native's own. The 27 controls that showed
     nothing take today's press (`press-feel/press.ts` SINK, `--signal-press`, brightness 0.92); a tab's icon sinks to
     0.84.
  4. **Reduce Motion** (item 4): the pill is put on its tab at once, the presses set at once.
- **Readings, his to overrule:** This Week's presses (`.tw-btn`, `.tw-hurt`, D276 on) snap today and take the timing
  here, like every other press; the Expo app's own presses with no rule today (the Profile page's two, the watch's,
  the mile nudge's, the live bar's) take the timing too; on a deck card the swap and skip only sink (deck.css outranks
  the press's tint today); the deck's card level acts (Skip all, swap, undo) have no press today and take none. Item 5
  (a bar that was hidden) has no case: the Expo bar is never hidden, and a new layout puts the pill on its tab at once.
- **The look** (iPhone 17 Pro simulator, a fresh store, beside `docs/design/tab-feel.html` on After and Fluid in its
  Safari, both read from their frames): the pill stretches toward the tab, thins, rests with a small overshoot, and
  the colours pass by share, as the prototype's; Programs to Profile rests 0.517 s after it starts, where the
  prototype says 0.51 s. A drag carries the pill under the finger, a little taller, stretches it past the bar's end
  and puts it back on the tab let go on; a tap and a drag onto This Week with no program show the refusal, and the
  pill stays where it was. One difference: a tap onto a screen holds the simulator's frames for about 0.13 s while
  that screen is drawn (every tab draws its screen afresh), so the glide is first seen about a third of its way. The
  prototype draws no screens. This is the screens' cost, not the pill's; it is his phone's to show.
- **What deliberately does not change:** which tab a tap opens, the two refusals and their words, the bar's place
  and look (D263), every screen's and sheet's own motion.
- **Expected values:** D266's own, on its test bar of four tabs 90 wide at 6, 96, 186 and 276, typed in the head of
  `tests/unit/native-tab-bar.test.ts`.
- **Tests:** `tests/unit/native-tab-bar.test.ts` (the model's functions, the press styles, the wiring by rule), red
  on 1.0.0 by construction (`frontends/native/src/tab-bar/glide.ts` and `press-feel/press.ts` are not in it). The
  break list `tests/measure/native-tab-bar_breaks.mjs`.
