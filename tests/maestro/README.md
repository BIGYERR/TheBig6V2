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
CI runs them in the Expo job, on the simulator build it has just made (`--boot --app <TheAsylum.app>`), and uploads
them with the job's run log.

The runner starts Maestro's iOS driver before the first flow and gives it five minutes to start
(`MAESTRO_DRIVER_STARTUP_TIMEOUT`, unless set). A flow that fails in the driver, not in the app (no result written,
or a result naming one of the driver's errors, `driver-fault.mjs`), is run once more from its start, and the log says
so. A flow that fails a step is never run again. On CI's first run (pipeline run 49206424893) the driver's first
start outlasted Maestro's own wait, and the next flow found it gone; neither flow had run a step.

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
