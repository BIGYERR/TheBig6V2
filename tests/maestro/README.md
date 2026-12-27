# The Maestro flows

Four journeys through The Asylum (the Expo app, `frontends/native`) on an iOS simulator, driven by
[Maestro](https://maestro.mobile.dev) (MIGRATION.md section 3.3 and section 6, decision 23). They stand in for the
Docker e2e's app journeys, which go with the old page at the delete step.

| flow | starts from | what it does |
|---|---|---|
| `first-program` | an empty phone | the wizard, step by step, to a named program on This Week and Programs |
| `lift-day` | the seed | Thursday's deck: a swap, a set logged at 135, the day marked done, the swap and the load on Progress |
| `run-day` | the seed | Tuesday's run logged by hand at 1.5 mi: its pace on the sheet and on This Week, the miles on Progress |
| `life-happens` | the seed | a knee injury, Saturday's session moved onto the Sunday rest day, a card skipped and put back |

Each flow names its start on its first line (`# start: empty` or `# start: seeded`). The seed
(`seed.ts`) is HALF_MANNY's choices with no race date, written through the Expo app's own wizard writer on the
Monday on or before a week back, so the strip always shows the program's second or third week and its Sunday is
already reached. `subflows/settle.yaml` launches the app and closes the pop-up the seeded program raises.

## Run

Java 17 and the Maestro CLI (on this Mac: `brew install openjdk@17 mobile-dev-inc/tap/maestro`), a booted simulator
and the app built and installed on it (`cd frontends/native && npm run sim-ios`). Then, from `tests/`:

```bash
node maestro/run.mjs --device <udid>
```

One flow: add its name. Each run writes a JUnit file and Maestro's own logs and screenshots under `temp/maestro/`.

CI runs them on two Macs at once, the `native flows (1 of 2)` and `(2 of 2)` jobs, and the required check
`native (Expo)` is green when both are (`.github/workflows/pipeline.yml`). `shard.mjs` deals the flows out from their
sorted names, every flow to exactly one Mac: today `first-program` and `lift-day` on the first, `life-happens` and
`run-day` on the second. A flow added here lands on one of them with no list to edit. Each Mac starts
`run.mjs --warm` in the background before the app is built, so the simulator boots and the driver starts beside the
build; the run that follows (`--boot --await-warm --shard <i>/2 --app <TheAsylum.app>`) installs the app, waits for
the warm run, and starts the driver itself only when the warm run did not. Each Mac uploads its flows' results with
its run log. Before this the flows ran in a row on one Mac, after the build: 20 minutes of a 41 minute job
(`tests/measure/ci-speed_before.md`). On the first run after it (50426662892, the app built from nothing) the flows
took 7.3 and 5.5 minutes on their Macs and waited 66 s and 0 s for the driver. Started beside the Xcode build, the
driver was ready at 1766 s and 1580 s, against about 7 minutes with nothing beside it, and the package install it
ran beside took 5 minutes against under one.

The runner starts Maestro's iOS driver before the first flow and gives it five minutes to start
(`MAESTRO_DRIVER_STARTUP_TIMEOUT`, unless set). A flow that fails is run once more from its own fresh start
(`second-try.mjs`; Mario, Post-v1.4.1), and a flow that fails both tries is red. CI's simulator can freeze past a
step's wait on a slow Mac (pipeline run 50433117955: one fetch of the screen took 24.4 s and `first-program` failed
on "Name your program" with that screen drawn). A flow that needed its second try prints a warning GitHub shows on
the run, naming the flow and why its first try failed, and the first try's result stays as `<flow>.first-try.xml`
beside Maestro's logs of both tries. When the first failure was the driver's (no result written, or a result naming
one of the driver's errors, `driver-fault.mjs`), the driver is started again before the second try. On CI's first
run (pipeline run 49206424893) the driver's first start outlasted Maestro's own wait, and the next flow found it
gone; neither flow had run a step.

A flow that fails also has the app's threads read, twice, before anything restarts the app (`app-threads.mjs`): the
reports are `<flow>.<first|second>-try.threads-<1|2>.txt` in the run log, and one line in the job's log says whether the
JavaScript thread was idle or what held it. A tapped button that stays drawn pressed in and does nothing is what it is
for (pipeline runs 49953498952, 51717449377 and 52010047646; not seen on a developer's Mac): idle means the release
never reached it, anything else names what it waits on.

A flow types through `subflows/type.yaml`, which clears the field, types, and reads the field back, typing again at
most twice more until it holds the text: on CI's Mac the keyboard can still be rising when the first key is sent, and
that key is lost (pipeline run 49213734984: lift-day typed 135 and the deck logged 35). A wait in a flow is 15 seconds,
not 5: a broken app still fails, later (pipeline run 49206564295: the deck opened after its 5 second wait).

The first tap after a first launch can be lost the same way: `first-program` taps Build New Program, gives the wizard
8 seconds, and taps once more when it has not opened (pipeline run 49953498952: the tap took 22 seconds to return on a
Mac whose driver had taken 235 to start, and Your Programs stood as it was). A button that opens nothing still fails.

A flow closes a pop-up it raised through `subflows/close-pop.yaml`: the card's first button when iOS shows it, else a
tap on the scrim. The workout pop-up's card is sometimes missing from iOS's screen tree (the overlay and its confetti
alone, while the card stands drawn), so no flow reads the card's words.

## Red first

`tests/measure/maestro-flows_breaks.mjs` breaks each flow's own code in a scratch copy, bundles it, puts the bundle in
a copy of the built app and runs the flow on it: each flow must go red, and a control with no break must stay green.
Its last report is `tests/measure/maestro-flows_breaks.md`. `--check` says whether each break's text is still in its
file, and runs after any edit to one.

## The numbers check

`tests/measure/maestro-numbers_*` holds the old app and the Expo app equal on one seeded state, screen by screen, by
the numbers each one's accessibility tree carries (the old app's web build in the simulator's Safari, seeded through
`maestro-numbers_server.mjs`). Its report is `tests/measure/maestro-numbers.md`. It goes with the old app at the delete
step.
