#!/usr/bin/env node
// The Maestro flows (MIGRATION.md section 3.3, decision 23): the Expo app driven end to end on the iOS simulator.
//
//   node maestro/run.mjs [--device <udid>] [--app <TheAsylum.app>] [--out <folder>] [--shard <i>/<n>] [flow names...]
//   node maestro/run.mjs --warm [--out <folder>]
//
// From tests/. Each flow (maestro/flows/<name>.yaml) names the state it starts from on its first line,
// `# start: empty` or `# start: seeded`. Before each one the app is stopped and its store is set: removed for an
// empty start, the seeded program written for a seeded one (maestro/seed.ts, this Mac's clock). The flow then
// launches the app itself. With `--app` the bundle is installed first. With no device named, the one booted
// simulator is used; two booted is refused.
//
// The flows never clear the app's state through Maestro (`clearState` reinstalls the app on iOS and moves its data
// container), so the store this runner writes is the one the app opens.
//
// Maestro's iOS driver is started once before the first flow (`maestro hierarchy`, up to three tries) and given five
// minutes to start (MAESTRO_DRIVER_STARTUP_TIMEOUT, unless set): its first start on CI's fresh Mac outlasts
// Maestro's own wait. A flow that fails is run once more from its own fresh start (maestro/second-try.mjs: CI's
// simulator can freeze past a step's wait), after the driver is started again when the failure was the driver's
// (maestro/driver-fault.mjs). A flow that fails both tries is red. One that needed its second try prints a warning
// GitHub shows on the run, and its first try's result is kept as `<flow>.first-try.xml`.
//
// CI runs the flows on two Macs at once (`--shard 1/2`, `--shard 2/2`; maestro/shard.mjs): every flow runs on exactly
// one of them. Each Mac boots its simulator and starts the driver beside the app's build, not after it: `--warm`,
// started in the background before the build, boots the iPhone, starts the driver and leaves `warm.json` in `--out`.
// The run that follows (`--boot --await-warm`) installs the app as soon as the simulator is up, waits for the warm
// run to end, and starts the driver itself only when the warm run did not.
//
// A flow that fails has the app's threads read twice before anything restarts the app (maestro/app-threads.mjs), into
// `<flow>.<first|second>-try.threads-<1|2>.txt`: what a button that takes a tap and does nothing is waiting on.
//
// Each flow's result is a JUnit file and Maestro's own log in `--out` (default ../temp/maestro). Exit 0 when every
// flow passes, 1 when any fails.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startOf } from './flow-start.mjs';
import { driverFault } from './driver-fault.mjs';
import { shardOf } from './shard.mjs';
import { reasonOf, twice, warningOf } from './second-try.mjs';
import { readThreads } from './app-threads.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TESTS = resolve(HERE, '..');
const APP_ID = 'com.bigyerr.ironasylum';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const out = resolve(opt('--out') || join(TESTS, '..', 'temp', 'maestro'));
const WARM = join(out, 'warm.json');
const WARM_PID = join(out, 'warm.pid');
if (flag('--warm')) warm();
const awaitWarm = flag('--await-warm');
const shard = opt('--shard');
const device = opt('--device') || (flag('--boot') ? bootIphone() : bootedDevice());
const app = opt('--app');
const all = readdirSync(join(HERE, 'flows')).filter((f) => f.endsWith('.yaml')).map((f) => f.slice(0, -5)).sort();
const names = args.length ? args : shard ? shardOf(all, shard) : all;

/** The one booted simulator's id. */
function bootedDevice() {
  const list = JSON.parse(execFileSync('xcrun', ['simctl', 'list', 'devices', 'booted', '-j'], { encoding: 'utf8' }));
  const booted = Object.values(list.devices).flat().filter((d) => d.state === 'Booted');
  if (booted.length !== 1) { console.error('maestro: ' + booted.length + ' simulators booted; name one with --device'); process.exit(2); }
  return booted[0].udid;
}

/** CI's start (`--boot`): the newest iOS runtime's first iPhone Pro, booted and waited for. */
function bootIphone() {
  const list = JSON.parse(execFileSync('xcrun', ['simctl', 'list', 'devices', 'available', '-j'], { encoding: 'utf8' }));
  const runtimes = Object.keys(list.devices).filter((r) => /iOS-\d+/.test(r)).sort((a, b) => {
    const v = (r) => r.replace(/.*iOS-/, '').split('-').map(Number);
    const [x, y] = [v(a), v(b)];
    return (x[0] - y[0]) || ((x[1] || 0) - (y[1] || 0));
  });
  for (const r of runtimes.reverse()) {
    const d = list.devices[r].find((x) => /^iPhone \d+ Pro$/.test(x.name)) || list.devices[r].find((x) => /^iPhone/.test(x.name));
    if (!d) continue;
    console.log('maestro: booting ' + d.name + ' (' + r.replace(/.*SimRuntime\./, '') + ') ' + d.udid);
    // `bootstatus -b` boots a device that is down and waits for one that is coming up, so the warm run and the run
    // that follows it can both ask: a second plain `simctl boot` of a device already booting is refused.
    execFileSync('xcrun', ['simctl', 'bootstatus', d.udid, '-b'], { stdio: 'inherit' });
    return d.udid;
  }
  console.error('maestro: no iPhone simulator available');
  process.exit(2);
}

/** Java 17 for Maestro: JAVA_HOME as set, else Homebrew's openjdk@17 when it is there. */
function env() {
  const e = { MAESTRO_DRIVER_STARTUP_TIMEOUT: '300000', ...process.env, MAESTRO_CLI_NO_ANALYTICS: '1', MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: 'true' };
  const brew = '/opt/homebrew/opt/openjdk@17';
  if (!e.JAVA_HOME && existsSync(brew)) { e.JAVA_HOME = brew; e.PATH = brew + '/bin:' + e.PATH; }
  return e;
}

function setStore(start) {
  spawnSync('xcrun', ['simctl', 'terminate', device, APP_ID]);
  const data = execFileSync('xcrun', ['simctl', 'get_app_container', device, APP_ID, 'data'], { encoding: 'utf8' }).trim();
  const dir = join(data, 'Documents', 'SQLite');
  for (const f of ['iron-asylum-state', 'iron-asylum-state-wal', 'iron-asylum-state-shm']) rmSync(join(dir, f), { force: true });
  if (start === 'empty') return 'store removed';
  const r = spawnSync('node', ['--no-warnings', '--import', './measure/native-deck-popups_resolve.mjs', 'maestro/seed.ts', join(dir, 'iron-asylum-state')], { cwd: TESTS, encoding: 'utf8' });
  if (r.status !== 0) throw new Error('the seed failed: ' + r.stderr);
  return r.stdout.trim();
}

/** `--warm`: the simulator booted and the driver started, with nothing built yet. Ends the process. */
function warm() {
  mkdirSync(out, { recursive: true });
  rmSync(WARM, { force: true });
  writeFileSync(WARM_PID, String(process.pid));
  const t0 = performance.now();
  const udid = bootIphone();
  const booted = Math.round((performance.now() - t0) / 1000);
  console.log('maestro: simulator booted in ' + booted + ' s');
  const ok = warmDriver(udid);
  writeFileSync(WARM, JSON.stringify({ device: udid, driver: ok, booted, seconds: Math.round((performance.now() - t0) / 1000) }));
  process.exit(0);
}

/**
 * Waits for the `--warm` run started before the build, up to 12 minutes, and says whether it started the driver on
 * this device. A warm run that never started, died or booted another device counts as none: the driver is started here.
 */
function awaitWarmRun() {
  if (!existsSync(WARM_PID)) { console.log('maestro: no warm run was started'); return false; }
  const pid = Number(readFileSync(WARM_PID, 'utf8'));
  const alive = () => { try { process.kill(pid, 0); return true; } catch { return false; } };
  const t0 = performance.now();
  while (alive() && !existsSync(WARM) && performance.now() - t0 < 720_000) spawnSync('sleep', ['2']);
  const waited = Math.round((performance.now() - t0) / 1000);
  if (!existsSync(WARM)) { console.log('maestro: the warm run left no result after ' + waited + ' s'); return false; }
  const w = JSON.parse(readFileSync(WARM, 'utf8'));
  console.log('maestro: warm run: simulator booted in ' + w.booted + ' s, driver ' + (w.driver ? 'ready' : 'NOT ready') + ' at ' + w.seconds + ' s; waited ' + waited + ' s more for it');
  return w.driver === true && w.device === device;
}

mkdirSync(out, { recursive: true });
if (shard) console.log('maestro: shard ' + shard + ': ' + names.join(', ') + ' (of ' + all.join(', ') + ')');
if (app) execFileSync('xcrun', ['simctl', 'install', device, app], { stdio: 'inherit' });
if (!(awaitWarm && awaitWarmRun())) warmDriver();
let failed = 0;
const secondTries = [];
for (const name of names) {
  const file = name.endsWith('.yaml') ? resolve(name) : join(HERE, 'flows', name + '.yaml');
  const start = startOf(readFileSync(file, 'utf8'));
  const tag = basename(file, '.yaml');
  const r = twice(
    (n) => {
      const ok = runFlow(file, tag, start);
      // Before anything starts the app afresh: a stuck app is read while it is stuck (maestro/app-threads.mjs).
      if (!ok) readThreads({ device, out, tag, which: n === 1 ? 'first' : 'second' });
      return { ok, reason: ok ? '' : reasonOf(junitOf(tag)) };
    },
    (first) => {
      const driver = driverFault(junitOf(tag));
      if (existsSync(join(out, tag + '.xml'))) renameSync(join(out, tag + '.xml'), join(out, tag + '.first-try.xml'));
      console.log('maestro: ' + tag + ' failed (' + first.reason + '); running it once more' + (driver ? ', the driver started again first' : ''));
      if (driver) warmDriver();
    },
  );
  if (!r.ok) failed++;
  else if (r.tries === 2) secondTries.push(warningOf(tag, r.first));
}
// A flow that passed only on its second try is said aloud: a warning on the run's page, and a line in its summary.
for (const w of secondTries) {
  console.log(w);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, '- ' + w.slice(w.indexOf('::', 2) + 2) + '\n');
}

/** One run of a flow from its start: the store set, Maestro run, its result in `out`. */
function runFlow(file, tag, start) {
  console.log('maestro: ' + tag + ' (' + start + '): ' + setStore(start));
  rmSync(join(out, tag + '.xml'), { force: true });
  const t0 = performance.now();
  const r = spawnSync('maestro', ['--device', device, 'test', file, '--format', 'junit', '--output', join(out, tag + '.xml'), '--debug-output', join(out, tag)], { env: env(), stdio: 'inherit' });
  const s = Math.round((performance.now() - t0) / 1000);
  console.log('maestro: ' + tag + ' ' + (r.status === 0 ? 'passed' : 'FAILED') + ' in ' + s + ' s');
  return r.status === 0;
}

/** A flow's JUnit result, or null when Maestro wrote none. */
function junitOf(tag) {
  const f = join(out, tag + '.xml');
  return existsSync(f) ? readFileSync(f, 'utf8') : null;
}

/** Start Maestro's iOS driver before a flow needs it: `maestro hierarchy` answers once the driver is up. */
function warmDriver(on = device) {
  for (let i = 1; i <= 3; i++) {
    const t0 = performance.now();
    const r = spawnSync('maestro', ['--device', on, 'hierarchy'], { env: env(), stdio: ['ignore', 'ignore', 'inherit'] });
    const s = Math.round((performance.now() - t0) / 1000);
    console.log('maestro: driver ' + (r.status === 0 ? 'ready' : 'not ready (try ' + i + ' of 3)') + ' in ' + s + ' s');
    if (r.status === 0) return true;
  }
  return false;
}
console.log('maestro: ' + (names.length - failed) + ' of ' + names.length + ' flows passed' + (secondTries.length ? ', ' + secondTries.length + ' of them on a second try' : ''));
process.exit(failed ? 1 : 0);
