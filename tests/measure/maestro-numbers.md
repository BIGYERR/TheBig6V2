# The numbers check: the old app against the Expo app (MIGRATION.md section 3.3, decision 23)

Run 2026-12-13 (`chat/maestro-flows`), on the iPhone 17 Pro simulator, iOS 26.5. **Result: no number differs on any
screen.** Every string the two trees do not share is either the same number split or joined in another way, or text
one app's tree does not list (read against the screenshots below).

## The one seeded state

The seed (`tests/maestro/seed.ts`, HALF_MANNY's choices, made Monday Nov 30), then the lift-day flow (a swap, a set
logged at 135 lbs, Thursday marked done) and the run-day flow (Tuesday's run logged at 1.5 mi), with no reset between
them. Then the Expo app's store was read out (`maestro-numbers_keys.mjs`: 12 `ia_` keys), and the same keys were
written into the old app's web build (`frontends/app`'s `pwa-local` build in the simulator's Safari, through
`maestro-numbers_server.mjs`'s `/__seed` page). Both apps were read on Sunday Dec 13.

## How it was read

Each screen was opened by its flow (`maestro-numbers/<app>-<screen>.yaml`) and read by `maestro hierarchy` at the top
and after each of three swipes down (`maestro-numbers/screens.sh`: 4 reads a screen an app). The check reads Safari's
web view only, and on both sides everything below the status bar, with scroll bars left out. It gathers every string
from both fields of every node, the text and the label, and compares the strings that hold a number, and those strings'
numbers (`maestro-numbers_compare.mjs`, with its reader in `maestro-numbers_texts.mjs`).

The instrument changed from the plan (decision 23 says the page in the harness). The old app was read in WebKit, on
the simulator, through the same Maestro reader as the Expo app. So both sides are read by one instrument, and
the old app by the engine that drew it on the phone.

## Each screen

| screen | strings with a number, shared | numbers only in the old app | numbers only in the Expo app |
|---|---|---|---|
| This Week (today, Sunday) | 11 | 2 (`Week 2`), 2026 (`Nov 30, 2026`) | none |
| This Week, Tuesday picked | 16 | 2, 2026 (the same two) | none |
| This Week, Thursday picked | 14 | 2, 2026 (the same two) | none |
| Progress | 2 | 0, 2, 5, 7, 9, 11 (the mileage chart's axes) | none |
| Programs | 0 | none | none |

The strings that differ without a number differing: `1` and `/5` in the old app against `1/5` in the Expo app (This
Week's Done tile); `Random Workout 0/30` against `Random Workout, 0/30`; on Progress `1.5 mi` and `in week 3 ·
heaviest in week 3` against the whole lines `Total logged: 1.5 mi · Peak week: 1.5 mi` and `Opened at 135×10 in week 3 ·
heaviest in week 3`; on Programs the program's two lines against the Expo app's one label for the whole row. The same
numbers, cut at other places.

## The three left, read against the screenshots

1. **`Week 1`, `Week 2`** (old app only). The old app's week strip lists the titles of the weeks before the one shown,
   laid at the same place. Neither app draws them: both draw `Week 3` and the edge of `Week 4`.
2. **`Nov 30, 2026`** (old app only). Both apps draw "Program Start, Nov 30, 2026". The Expo app's tree gives that
   group one label, "Program start date", without the date.
3. **The mileage chart's axes** (W1 to W11, 0 to 2; old app only). Both apps draw them the same. The Expo app draws
   them in its chart, which its tree lists as one unlabelled picture.

Items 2 and 3 are text a screen reader does not reach in the Expo app, which it did in the old one. That is an
accessibility difference, not a number difference. It is named here for the after-the-migration copy review.
