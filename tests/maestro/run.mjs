#!/usr/bin/env node
// The Maestro flows (MIGRATION.md section 3.3, decision 23): the Expo app driven end to end on the iOS simulator.
//
//   node maestro/run.mjs [--device <udid>] [--app <TheAsylum.app>] [--out <folder>] [flow names...]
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
// Each flow's result is a JUnit file and Maestro's own log in `--out` (default ../temp/maestro). Exit 0 when every
// flow passes, 1 when any fails.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startOf } from './flow-start.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TESTS = resolve(HERE, '..');
const APP_ID = 'com.bigyerr.ironasylum';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const device = opt('--device') || (flag('--boot') ? bootIphone() : bootedDevice());
const app = opt('--app');
const out = resolve(opt('--out') || join(TESTS, '..', 'temp', 'maestro'));
const names = args.length ? args : readdirSync(join(HERE, 'flows')).filter((f) => f.endsWith('.yaml')).map((f) => f.slice(0, -5)).sort();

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
    if (d.state !== 'Booted') execFileSync('xcrun', ['simctl', 'boot', d.udid], { stdio: 'inherit' });
    execFileSync('xcrun', ['simctl', 'bootstatus', d.udid, '-b'], { stdio: 'inherit' });
    return d.udid;
  }
  console.error('maestro: no iPhone simulator available');
  process.exit(2);
}

/** Java 17 for Maestro: JAVA_HOME as set, else Homebrew's openjdk@17 when it is there. */
function env() {
  const e = { ...process.env, MAESTRO_CLI_NO_ANALYTICS: '1', MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: 'true' };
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

mkdirSync(out, { recursive: true });
if (app) execFileSync('xcrun', ['simctl', 'install', device, app], { stdio: 'inherit' });
let failed = 0;
for (const name of names) {
  const file = name.endsWith('.yaml') ? resolve(name) : join(HERE, 'flows', name + '.yaml');
  const start = startOf(readFileSync(file, 'utf8'));
  const tag = basename(file, '.yaml');
  console.log('maestro: ' + tag + ' (' + start + '): ' + setStore(start));
  const t0 = performance.now();
  const r = spawnSync('maestro', ['--device', device, 'test', file, '--format', 'junit', '--output', join(out, tag + '.xml'), '--debug-output', join(out, tag)], { env: env(), stdio: 'inherit' });
  const s = Math.round((performance.now() - t0) / 1000);
  console.log('maestro: ' + tag + ' ' + (r.status === 0 ? 'passed' : 'FAILED') + ' in ' + s + ' s');
  if (r.status !== 0) failed++;
}
console.log('maestro: ' + (names.length - failed) + ' of ' + names.length + ' flows passed');
process.exit(failed ? 1 : 0);
