#!/usr/bin/env node
// The 60-second check: everything fast enough to run while developing, under a hard 60 second limit. It is the check
// every commit runs (.githooks/pre-commit) and the local proof for every change. Everything slower (the sweeps, the
// Docker e2e) runs in GitHub Actions on every push to dev and on the pull request from dev into main
// (.github/workflows/pipeline.yml), which must pass before anything deploys.
//
// Lanes, each run only when what it checks changed (or always, without --staged):
//   tests    the feature tests (tests/unit, tests/integration, against tests/snapshots; CLAUDE.md Test layout) by
//            Vitest, beside the strict TypeScript type check of core/, its engine and tests/ (tests/sweeps is type-checked here and
//            run in CI only). tests/node_modules is installed (npm ci) when it is missing.
//   frontends frontends/ (the website, the admin, common/): type check, lint.
//   native   frontends/native/ (the Expo app, MIGRATION.md phase 2): type check, against core. Run when it or core/
//            changes; on a change to core/ alone it is skipped, with a note, when its node_modules is neither here nor
//            borrowable (CI's native (Expo) job type-checks it on every push to dev).
//   backend  backend/, and the root's package.json, lock file and Procfile (Heroku's build, which its tests read):
//            type checks, tests, lint.
// The old app's two lanes (build: the page from its sources; app: the Angular app) went with it at the delete step
// (MIGRATION.md phase 5). The root index.html, the old page frozen at its last build, is no lane's.
// In a chat's worktree, a missing node_modules of the website, the backend or the Expo app is linked from the main checkout
// when this branch's lockfile is the main checkout's (tools/worktree-deps.mjs); otherwise the lane names the npm ci to run.
//
//   node tools/check.mjs              every lane
//   node tools/check.mjs --staged     only the lanes the staged files touch (what the pre-commit hook runs)
//   node tools/check.mjs --list       print what would run, and exit
//
// The limit is hard: nothing runs past 60 s from the start (IA_CHECK_SECONDS can lower it, never raise it). A step
// still running at the deadline fails the check, since every step here is meant to take seconds.
//
// The check is a logged run (tools/runlog.mjs), type "check": every step is an event.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { REPO, attachRun, duration, startRun } from './runlog.mjs';
import { linkDeps } from './worktree-deps.mjs';
import { besideLines, readBeside } from './beside.mjs';

const LIMIT_S = Math.min(60, Number(process.env.IA_CHECK_SECONDS) || 60);
const args = process.argv.slice(2);
const STAGED = args.includes('--staged');
const LIST = args.includes('--list');
const t0 = Date.now();
const deadline = t0 + LIMIT_S * 1000;
const left = () => deadline - Date.now();

// ── What to check ──────────────────────────────────────────────────────────────────────────────────────────────
function stagedPaths() {
  try {
    return execFileSync('git', ['-C', REPO, 'diff', '--cached', '--name-only'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  } catch {
    return null;
  }
}
const paths = STAGED ? stagedPaths() : null;
const touches = (re) => paths === null || paths.some((p) => re.test(p));
/** The feature tests' own files: their folders and the tests package (package.json, its lockfile, tsconfig, Vitest config). */
const FEATURE_TESTS = /^tests\/((unit|integration|sweeps|snapshots|support|e2e)\/|package(-lock)?\.json$|tsconfig\.json$|vitest\.config\.mts$)/;
/** What Vitest runs here, relative to tests/: every *.test.ts under these folders (tests/sweeps runs in CI only). */
const FEATURE_TEST_DIRS = ['unit', 'integration'];
const TESTS = join(REPO, 'tests');
const want = {
  // frontends/native: tests/unit/native-shell.test.ts reads its config, package and screens.
  // .github/: tests/unit/ci-proof.test.ts, native-testflight.test.ts and native-shell.test.ts read the pipeline file.
  // tests/maestro/: tests/unit/maestro-flows.test.ts reads the flows, their runner and their seed.
  // .githooks/: tests/unit/guard.test.ts reads the hooks that run the commit guard.
  // CLAUDE.md, .claude/: tests/unit/rules.test.ts holds the rules to their size and their protected text.
  tests: touches(/^(core\/|frontends\/native\/|tools\/|\.github\/|\.githooks\/|\.claude\/|CLAUDE\.md$|tests\/maestro\/|tests\/semver\.js$|tests\/lattice193\.js$|tests\/program-print\.js$)/) || touches(FEATURE_TESTS),
  frontends: touches(/^frontends\/(?!native\/)/),
  native: touches(/^(frontends\/native\/|core\/)/),
  // The deploy tree serves the root index.html at /app/ (backend/test/deploy.test.ts), so a change to it is a backend change too.
  backend: touches(/^(backend\/|package\.json$|package-lock\.json$|Procfile$|index\.html$)/),
};

if (LIST) {
  console.log(`check: limit ${LIMIT_S} s; ${STAGED ? `staged files: ${paths?.length ?? 0}` : 'everything'}`);
  console.log(`  tests   ${want.tests ? `type check (core, tests), vitest run ${FEATURE_TEST_DIRS.join(' ')} (in tests/)` : 'not touched'}`);
  console.log(`  frontends ${want.frontends ? 'typecheck, lint (website, admin, common)' : 'not touched'}`);
  console.log(`  backend ${want.backend ? 'typecheck, test, lint' : 'not touched'}`);
  console.log(`  native  ${want.native ? 'typecheck (the Expo app, against core)' : 'not touched'}`);
  process.exit(0);
}

// ── Running ────────────────────────────────────────────────────────────────────────────────────────────────────
const attached = attachRun();
let run = attached;
if (!run) {
  try {
    run = startRun('check', { command: ['node tools/check.mjs', ...args].join(' '), cwd: REPO });
  } catch {
    run = null;
  }
}
const note = (subject, text, global = false) => run?.event(subject, text, { global });
const failures = [];
/** Whether any step was stopped by the limit, or never started for it. */
let hitLimit = false;

/**
 * Runs one command until it ends or `stopAt` (epoch ms). Resolves { code, out, ms, stopped }.
 * @param {string} cmd @param {string[]} cmdArgs @param {string} cwd @param {number} stopAt
 */
function exec(cmd, cmdArgs, cwd, stopAt, env = {}) {
  return new Promise((resolve) => {
    const started = Date.now();
    let out = '';
    let stopped = false;
    // The step leads a process group of its own, and the limit ends the whole group: killed alone, a step left its
    // test processes running, and the next check shared the processors with them (Post-v0.263.0).
    const child = spawn(cmd, cmdArgs, { cwd, env: { ...process.env, ...env, FORCE_COLOR: '0' }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    const timer = setTimeout(() => {
      stopped = true;
      hitLimit = true;
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {
        child.kill('SIGKILL');
      }
    }, Math.max(0, stopAt - Date.now()));
    child.on('error', (err) => {
      out += `\n${err.message}`;
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? 1, out, ms: Date.now() - started, stopped });
    });
  });
}

const tail = (out, n = 15) => out.trimEnd().split('\n').slice(-n).join('\n');

/** One step that must finish: fails on a nonzero exit or on reaching the deadline. */
async function step(lane, name, cmd, cmdArgs, cwd, env = {}) {
  if (left() <= 0) {
    hitLimit = true;
    failures.push(`${lane}: ${name} did not start: the ${LIMIT_S} s limit was reached`);
    return false;
  }
  const r = await exec(cmd, cmdArgs, cwd, deadline, env);
  const ok = r.code === 0 && !r.stopped;
  note(lane, `${ok ? 'ok' : r.stopped ? 'STOPPED at the limit' : 'FAILED'}: ${name} (${duration(r.ms)})`, !ok);
  if (!ok) {
    failures.push(`${lane}: ${name} ${r.stopped ? `was still running at the ${LIMIT_S} s limit` : `failed (exit ${r.code})`}`);
    console.error(`\ncheck: ${lane}: ${name} ${r.stopped ? 'hit the limit' : 'failed'}:\n${tail(r.out)}\n`);
    // The whole output stays with the run, so a red step can be read after the terminal is gone.
    if (run) {
      try {
        const file = run.artifact(`${lane}-${name.replace(/\W+/g, '-')}.log`);
        writeFileSync(file, r.out);
        note(lane, `${name}: output kept in artifacts/${basename(file)}`, false);
      } catch {
        // The terminal still has the tail.
      }
    }
  }
  return ok;
}

/**
 * The feature tests, whole: Vitest over tests/unit and tests/integration, and beside it the strict type check of core/
 * and of tests/ (which includes tests/sweeps). The tests prove the engine and the Expo app against the committed
 * snapshots and walk records, so UPDATE_SNAPSHOTS and UPDATE_WALKS (rewrite them) are cleared for this step. tests/node_modules is installed
 * from the committed lockfile when it is missing, inside the same limit.
 */
async function testsLane() {
  const bin = (name) => join(TESTS, 'node_modules', '.bin', name);
  if (!existsSync(bin('vitest')) || !existsSync(bin('tsc'))) {
    note('tests', 'tests/node_modules is missing; installing it (npm ci in tests/)');
    if (!(await step('tests', 'install (npm ci in tests/)', 'npm', ['ci', '--no-audit', '--no-fund'], TESTS))) return;
  }
  await Promise.all([
    step('tests', 'type check (core)', bin('tsc'), ['-p', join(REPO, 'core')], TESTS),
    step('tests', 'type check (engine)', bin('tsc'), ['-p', join(REPO, 'core', 'tsconfig.engine.json')], TESTS),
    step('tests', 'type check (tests)', bin('tsc'), ['-p', '.'], TESTS),
    step('tests', 'unit and integration tests', bin('vitest'), ['run', ...FEATURE_TEST_DIRS], TESTS, {
      UPDATE_SNAPSHOTS: undefined,
      UPDATE_WALKS: undefined,
    }),
  ]);
}

/** A lane's node_modules: its own, or the main checkout's borrowed into a chat's worktree; false (and a failure) when neither. */
function deps(lane, rel) {
  const r = linkDeps(REPO, rel);
  if (!r.ok) {
    failures.push(`${lane}: ${r.why}`);
    return false;
  }
  if (r.linked) {
    const own = r.own && r.own.length ? `; ${r.own.join(', ')} from this worktree` : '';
    note(lane, `${rel}/node_modules borrowed from the main checkout (${r.linked})${own}`);
  }
  return true;
}

/** The frontends workspace (frontends/: the website, the admin and common/); the Expo app beside it has its own lane. */
async function frontendsLane() {
  const fe = join(REPO, 'frontends');
  if (!deps('frontends', 'frontends')) return;
  await Promise.all([
    step('frontends', 'typecheck', join(fe, 'node_modules', '.bin', 'tsc'), ['-p', 'tsconfig.json', '--noEmit'], fe),
    step('frontends', 'lint', join(fe, 'node_modules', '.bin', 'eslint'), ['.'], fe),
  ]);
}

async function backendLane() {
  const be = join(REPO, 'backend');
  if (!deps('backend', 'backend')) return;
  const tsc = join(be, 'node_modules', '.bin', 'tsc');
  await Promise.all([
    step('backend', 'typecheck (server)', tsc, ['-p', 'tsconfig.server.json', '--noEmit'], be),
    step('backend', 'typecheck (tests, scripts)', tsc, ['-p', 'tsconfig.test.json'], be),
    step('backend', 'tests', process.execPath, ['--test', '--test-reporter=spec', 'test/'], be),
    step('backend', 'lint', join(be, 'node_modules', '.bin', 'eslint'), ['.'], be),
  ]);
}

/** The Expo app (frontends/native): its type check, which reads core's engine and check through @ia/core. */
async function nativeLane() {
  const nat = join(REPO, 'frontends', 'native');
  if (!touches(/^frontends\/native\//)) {
    // core/ alone changed: a worktree that never installed the Expo app is not blocked by it; CI checks it.
    const r = linkDeps(REPO, 'frontends/native');
    if (!r.ok) {
      note('native', `skipped: ${r.why} (CI's native (Expo) job type-checks it)`);
      console.log(`check: native: skipped, ${r.why}`);
      return;
    }
  } else if (!deps('native', 'frontends/native')) return;
  await step('native', 'typecheck', join(nat, 'node_modules', '.bin', 'tsc'), ['--noEmit'], nat);
}

const lanes = [];
if (want.tests) lanes.push(testsLane());
if (want.frontends) lanes.push(frontendsLane());
if (want.backend) lanes.push(backendLane());
if (want.native) lanes.push(nativeLane());
const what = [want.tests && 'tests', want.frontends && 'frontends', want.backend && 'backend', want.native && 'native'].filter(Boolean).join(', ') || 'nothing (no staged file needs a check)';
console.log(`check: ${what}; hard limit ${LIMIT_S} s`);
// A booted simulator can hold a core by itself: said at the start, while there is still time to shut it down.
if (lanes.length) for (const l of besideLines(readBeside(), 'start')) console.log(`check: note: ${l}`);
await Promise.all(lanes);

const took = Date.now() - t0;
const summary = failures.length
  ? `FAILED in ${duration(took)}: ${failures.length} problem${failures.length === 1 ? '' : 's'}`
  : `passed in ${duration(took)}`;
console.log(`check: ${summary}`);
for (const f of failures) console.log(`  - ${f}`);
// A check that hit its limit says what shared the Mac with it, so the next run is made on a quiet one.
if (hitLimit) for (const l of besideLines(readBeside(), 'limit')) console.log(`check: at the limit: ${l}`);
if (run && !attached) run.finish({ exitCode: failures.length ? 1 : 0, details: [summary] });
process.exitCode = failures.length ? 1 : 0;
