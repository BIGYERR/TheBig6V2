#!/usr/bin/env node
// The Maestro flows, each red first on a break (MIGRATION.md section 3.3 and section 6, decision 23: "each is red
// first on a break"). One break per flow, in the code that flow is there to cover. Nothing broken touches the working
// tree: each break is made in a scratch copy of the Expo app's sources (frontends/native's own files and src, core
// and tests/semver.js copied beside it, the app's packages linked), its JavaScript bundled there and compiled to
// Hermes bytecode, and that bundle put into a copy of the built app, which is installed on the simulator for its flow alone. The built app is
// installed again at the end.
//
//   node measure/maestro-flows_breaks.mjs --check
//        every break's text found exactly once in its file, nothing built (run after any edit to a file it names)
//   node measure/maestro-flows_breaks.mjs --device <udid> --scratch <folder> [--only <flow>]
//        from tests/, after `npm run sim-ios` in frontends/native has built and installed the app
//
// The control runs first: the same path with no break (the sources copied, bundled, swapped in) must leave its flow
// green, so a red under a break is the break's and not the swap's. The report is the scratch folder's report.md.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TESTS = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = resolve(TESTS, '..');
const NATIVE = join(REPO, 'frontends', 'native');
const APP = join(NATIVE, 'ios', 'build', 'Build', 'Products', 'Release-iphonesimulator', 'TheAsylum.app');
const HERMESC = join(NATIVE, 'ios', 'Pods', 'hermes-engine', 'destroot', 'bin', 'hermesc');

/** Each flow's break: the file (under frontends/native), the text found once, what it becomes, and why it is that flow's. */
export const BREAKS = [
  {
    flow: 'first-program', file: 'src/wizard/wizard-screen.ts',
    from: '  st.draft.name = v;\n', to: '  st.draft.name = st.draft.name;\n',
    what: 'the wizard keeps no name typed: the program is built under the name it opened with',
  },
  {
    flow: 'lift-day', file: 'src/deck/deck-writes.ts',
    from: '  const r = saveLift(s, x.exKey, x.name, x.rxDetail, f, now);\n',
    to: '  const r = { fields: f, toast: null as string | null };\n',
    what: 'the deck\'s Log stores nothing: no set, no load, nothing on Progress',
  },
  {
    flow: 'run-day', file: 'src/day-detail/cardio-log.ts',
    from: '  persistLog(s, f, c.dose, true, now);\n  return CARDIO_LOGGED_TOAST[sport]!;\n',
    to: '  void persistLog;\n  return CARDIO_LOGGED_TOAST[sport]!;\n',
    what: 'the hand log says Logged and writes nothing: no run on This Week, no miles on Progress',
  },
  {
    flow: 'life-happens', file: 'src/rest-sheet/rest-writes.ts',
    from: '  moves[dayStoreKey(w, day)] = { from: pick, ts: now };\n', to: '  moves[dayStoreKey(w, day)] = { from: day, ts: now };\n',
    what: 'Move it here moves the rest day onto itself: the session picked stays where it was',
  },
  {
    flow: 'life-happens', file: 'src/this-week/ThisWeek.tsx',
    from: '          onPress={skipTap}\n', to: '          onPress={() => {}}\n',
    what: 'the Skip pill presses and does nothing, as before v1.1.1: no part skipped, the pill never dark',
  },
];

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };

/** How often a text occurs in a string. */
export function occurrences(text, part) {
  let n = 0;
  for (let i = text.indexOf(part); i >= 0; i = text.indexOf(part, i + 1)) n++;
  return n;
}

function check() {
  let bad = 0;
  for (const b of BREAKS) {
    const n = occurrences(readFileSync(join(NATIVE, b.file), 'utf8'), b.from);
    if (n !== 1) bad++;
    console.log((n === 1 ? 'ok   ' : 'GONE ') + b.flow + ': ' + b.file + ' (' + n + ' found)');
  }
  return bad;
}

if (args.includes('--check')) process.exit(check() ? 1 : 0);
if (check()) { console.error('breaks: a break\'s text is not in its file once; point it at the code as it stands'); process.exit(1); }

const device = opt('--device');
const scratch = opt('--scratch');
const only = opt('--only');
if (!device || !scratch) { console.error('usage: maestro-flows_breaks.mjs --device <udid> --scratch <folder> [--only <flow>] | --check'); process.exit(2); }
if (!existsSync(APP)) { console.error('breaks: no built app at ' + APP + '; run npm run sim-ios in frontends/native first'); process.exit(2); }

/** A copy of the Expo app's sources and core, with the app's packages linked and @ia/core pointed at the copy. */
function copyTree(dir) {
  rmSync(dir, { recursive: true, force: true });
  const nat = join(dir, 'frontends', 'native');
  mkdirSync(nat, { recursive: true });
  for (const f of readdirSync(NATIVE)) {
    if (['ios', 'node_modules', '.expo'].includes(f)) continue;
    cpSync(join(NATIVE, f), join(nat, f), { recursive: true });
  }
  cpSync(join(REPO, 'core'), join(dir, 'core'), { recursive: true, filter: (s) => !s.includes('node_modules') });
  mkdirSync(join(dir, 'tests'), { recursive: true });
  cpSync(join(TESTS, 'semver.js'), join(dir, 'tests', 'semver.js'));   // app.config.js reads the version through it
  const mods = join(nat, 'node_modules');
  mkdirSync(join(mods, '@ia'), { recursive: true });
  for (const f of readdirSync(join(NATIVE, 'node_modules'))) {
    if (f === '@ia') continue;
    symlinkSync(join(NATIVE, 'node_modules', f), join(mods, f));
  }
  symlinkSync(join(dir, 'core'), join(mods, '@ia', 'core'));
  return nat;
}

/** The copy's JavaScript, bundled, compiled, put into a copy of the built app, and installed. */
function install(nat, out) {
  const js = join(out, 'main.jsbundle');
  const r = spawnSync('npx', ['expo', 'export:embed', '--platform', 'ios', '--dev', 'false', '--entry-file', 'index.ts', '--bundle-output', js, '--assets-dest', join(out, 'assets'), '--reset-cache'], { cwd: nat, encoding: 'utf8' });
  if (r.status !== 0) throw new Error('the bundle failed: ' + r.stderr.slice(-800));
  const app = join(out, 'TheAsylum.app');
  rmSync(app, { recursive: true, force: true });
  cpSync(APP, app, { recursive: true, verbatimSymlinks: true });
  execFileSync(HERMESC, ['-emit-binary', '-O', '-w', '-out', join(app, 'main.jsbundle'), js]);
  execFileSync('codesign', ['--force', '--sign', '-', '--preserve-metadata=entitlements,identifier', app], { stdio: 'ignore' });
  execFileSync('xcrun', ['simctl', 'install', device, app]);
}

/** One flow run by the runner: true when it passed. */
function flow(name, out) {
  const r = spawnSync('node', ['maestro/run.mjs', '--device', device, '--out', out, name], { cwd: TESTS, encoding: 'utf8' });
  writeFileSync(join(out, 'run.log'), r.stdout + r.stderr);
  const failed = /\[Failed\][^\n]*/.exec(r.stdout + r.stderr);
  return { passed: r.status === 0, why: failed ? failed[0] : '' };
}

mkdirSync(scratch, { recursive: true });
const rows = [];
try {
  const runs = [{ flow: only || 'first-program', file: null, what: 'control: no break, the same copy, bundle and install' }]
    .concat(BREAKS.filter((b) => !only || b.flow === only));
  for (const [i, b] of runs.entries()) {
    const dir = join(scratch, 'b' + i);
    const nat = copyTree(join(dir, 'tree'));
    if (b.file) {
      const p = join(nat, b.file);
      const text = readFileSync(p, 'utf8');
      writeFileSync(p, text.replace(b.from, b.to));
    }
    const t0 = performance.now();
    install(nat, dir);
    const res = flow(b.flow, join(dir, 'maestro'));
    const ok = b.file ? !res.passed : res.passed;
    const s = Math.round((performance.now() - t0) / 1000);
    rows.push({ ...b, passed: res.passed, ok, why: res.why, s });
    console.log((ok ? 'ok   ' : 'BAD  ') + b.flow + (b.file ? ' broken (' + b.file + ')' : ' control') + ': flow ' + (res.passed ? 'green' : 'red') + ' ' + res.why + ' (' + s + ' s)');
    if (!b.file && !res.passed) { console.error('breaks: the control is red, so no break can be read'); break; }
  }
} finally {
  execFileSync('xcrun', ['simctl', 'install', device, APP]);
  console.log('breaks: the built app installed again');
}
const lines = ['# The Maestro flows, red first on a break', '', '| flow | break | flow under it | read |', '|---|---|---|---|'];
for (const r of rows) lines.push('| ' + r.flow + ' | ' + (r.file ? r.file + ': ' + r.what : r.what) + ' | ' + (r.passed ? 'green' : 'red: ' + r.why.replace(/\|/g, '/')) + ' | ' + (r.ok ? 'as it must' : '**WRONG**') + ' |');
writeFileSync(join(scratch, 'report.md'), lines.join('\n') + '\n');
const bad = rows.filter((r) => !r.ok).length;
console.log('breaks: ' + (rows.length - bad) + ' of ' + rows.length + ' read as they must; report ' + join(scratch, 'report.md'));
process.exit(bad ? 1 : 0);
