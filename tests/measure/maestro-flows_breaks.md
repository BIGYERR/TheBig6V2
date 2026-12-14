# The Maestro flows, red first on a break

| flow | break | flow under it | read |
|---|---|---|---|
| first-program | control: no break, the same copy, bundle and install | green | as it must |
| first-program | src/wizard/wizard-screen.ts: the wizard keeps no name typed: the program is built under the name it opened with | red: [Failed] first-program (1m 3s) (Assertion is false: "Maestro Block.*" is visible) | as it must |
| lift-day | src/deck/deck-writes.ts: the deck's Log stores nothing: no set, no load, nothing on Progress | red: [Failed] lift-day (39s) (Assertion is false: "Card 1, Logged", id: deck-dot-0 is visible) | as it must |
| run-day | src/day-detail/cardio-log.ts: the hand log says Logged and writes nothing: no run on This Week, no miles on Progress | red: [Failed] run-day (43s) (Assertion is false: "Logged ✓" is visible) | as it must |
| life-happens | src/rest-sheet/rest-writes.ts: Move it here moves the rest day onto itself: the session picked stays where it was | red: [Failed] life-happens (29s) (Assertion is false: ".*Sunday · moved from Saturday" is visible) | as it must |
| life-happens | src/this-week/ThisWeek.tsx: the Skip pill presses and does nothing, as before v1.1.1: no part skipped, the pill never dark | red: [Failed] life-happens (47s) (Assertion is false: "Skipped. Tap to bring it back", id: week-skip-lift is visible) | as it must |

- v1.1.1 (2026-12-13): life-happens run again alone (`--only life-happens`, its control green in 72 s), with the Skip pill's break added; both its rows above are from that run, the other flows' from the first.
