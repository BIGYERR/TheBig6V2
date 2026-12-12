# The Expo app's presses against today's (D266 item 3), read 2026-12-12 on 1.0.0 (dev 8ec11b3)

Read only. Today's press rules are read from `frontends/app/src/legacy/src/css` and `frontends/app/src/app` (every
`:active` selector with what it does); the Expo app's from every `<Pressable` in `frontends/native/src` (its `testID`
and what its `({ pressed })` style does). Both lists were printed by scratch scripts that walk the files.

## Counts

- Today: 42 press rules (D266 counted 38 at v0.252.0; four came after it). 24 scale (23 controls and the tab icon),
  16 tint only, 2 other (the rest timer's grab cursor; the dragging bar's icon held still).
- The Expo app: 146 `Pressable`s. 25 scale on a press, 6 tint or dim only, 115 show nothing. Every press style there
  is applied at once: a scale snaps in and snaps out (no timing anywhere), where today's sink over 100 ms and spring
  back over 340 ms.

## Today's rule, the Expo control, what a press does there today

| Today | Expo control | Press in the Expo app |
| --- | --- | --- |
| `.tabbar button:active .tab-ico` 0.84 | `TabButton` (App.tsx) | nothing; the active tab's ground set at once |
| `.swap-cand` 0.99 + tint | `swap-cand-`, `add-cand-` | 0.99 + tint, snaps |
| `.pop-act` 0.97 | `pop-act-` | 0.97, snaps |
| `.wizard-next` 0.98 | `wizard-next` | 0.98, snaps |
| `.new-prog-btn` 0.98 | `build-new` | 0.98, snaps |
| `.change-chip-act` 0.97 | `change-chip-back` | 0.97, snaps |
| `.reassess-acts button` 0.97 | `change-checkin-` | 0.97, snaps |
| `.change-btn` 0.98 | `week-random`, `week-travel`, `change-` (apply, got it) | 0.98, snaps |
| `.ov-apply`, `.ov-clear` 0.98 | rest sheet apply, `rest-clear` | 0.98, snaps |
| `.hurt-btn`, `.tw-hurt` 0.97 | `week-hurt` | 0.98, snaps |
| `.tw-btn` 0.97 | `week-button-` (a card's Start button) | nothing |
| `.log-nudge-btn` 0.97 | `sheet-markdone` | nothing |
| `.ex-swapbtn`, `.ex-skipbtn` 0.94 + tint | `sheet-swap-`, `sheet-minus-`, `deck-swap`, `deck-skip` | nothing |
| `.ss-minus` 0.94 + tint | the superset's minus | nothing |
| `.ex-logbtn` 0.97 + dim | `sheet-log-`, `deck-log-` | nothing |
| `.prog-action-btn` 0.97 | the program card's actions | nothing |
| `.status-btn`, `.rt-btn`, `.rt-reset`, `#rtTab` | none (the rest timer, D295) | no control |
| `.option-card` tint | the wizard's cards | tint, at once |
| `.dh-addbtn` tint | `sheet-add` | tint, at once |
| `.day-done` (3), `.day-skip` tint | the sheet's Done and Skip | nothing |
| `.ex-step`, `.exset-btn`, `.ex-reuse` tint | the steppers, `sheet-sets-`, `sheet-reuse-`, `deck-reuse-` | nothing |
| `.e1rm-save` tint | `sheet-max-save` | nothing |
| `.dh-rpe-btn` tint | `sheet-rpeinfo` | nothing |
| `.prog-card` tint | `card-tap-` | nothing |
| `.copy-icon-btn` tint | `detail-copy-` | nothing |
| `.ia-update-banner .ia-update-dismiss` tint | none | no control |
| `.wk-hero-cta`, `.wk-rest-act`, `.day-card`, `.wk-up` | none: the old page's This Week, which neither today's screens nor the Expo app draw | no control |

The Expo app's other 12 presses have no rule today (the Profile page's gear and back, the watch's buttons, the mile
nudge, the date box's two, Random Workout's complete, the live bar): each snaps.

## The tab bar's lines other tests name

- `tests/unit/native-live-bar.test.ts`: the bar's ground and edge followed at once by `<TabButton id="tab-home"`; the
  `tabbar` style's opening; the bar before the live bar and the deck.
- `tests/unit/native-profile.test.ts`: the four `TabButton` lines between `<View testID="tab-bar"` and `      </View>`,
  the Profile line whole.
- `tests/unit/native-look.test.ts`: `tabLabel` keeps `paddingBottom: 1.7` and no `lineHeight`.
- `native-deck`, `native-program-list`, `native-run-recorder`, `native-wizard`: the bar's place among what is drawn
  over it.
- Break lists: `native-profile_breaks.mjs` (the Profile and Progress lines), `native-progress_breaks.mjs` (the
  Progress line), `native-program-list_breaks.mjs` (the Programs label).

None names `TabButton`'s own body or `navOn`.
