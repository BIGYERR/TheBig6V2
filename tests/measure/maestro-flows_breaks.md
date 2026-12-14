# The Maestro flows, red first on a break

| flow | break | flow under it | read |
|---|---|---|---|
| first-program | control: no break, the same copy, bundle and install | green | as it must |
| first-program | src/wizard/wizard-screen.ts: the wizard keeps no name typed: the program is built under the name it opened with | red: [Failed] first-program (1m 3s) (Assertion is false: "Maestro Block.*" is visible) | as it must |
| lift-day | src/deck/deck-writes.ts: the deck's Log stores nothing: no set, no load, nothing on Progress | red: [Failed] lift-day (39s) (Assertion is false: "Card 1, Logged", id: deck-dot-0 is visible) | as it must |
| run-day | src/day-detail/cardio-log.ts: the hand log says Logged and writes nothing: no run on This Week, no miles on Progress | red: [Failed] run-day (43s) (Assertion is false: "Logged ✓" is visible) | as it must |
| life-happens | src/rest-sheet/rest-writes.ts: Move it here moves the rest day onto itself: the session picked stays where it was | red: [Failed] life-happens (28s) (Assertion is false: ".*Sunday · moved from Saturday" is visible) | as it must |
