#!/usr/bin/env node
// What a pipeline run may take as already proved (.github/workflows/pipeline.yml; tests/measure/ci-speed_before.md).
// Nothing here turns a red result green: each rule names a run that proved the very same files, or proves nothing.
//
//   node tools/ci-proof.mjs pull-request   On a pull request from dev into main: whether a green push run on dev
//                                          already proved this same tree. The pull request tests dev merged into
//                                          main; when main holds nothing dev lacks, that merge is dev's own tree, the
//                                          one the push to dev has just run every check on. Writes `reuse` and `run`
//                                          to GITHUB_OUTPUT. Any doubt (another branch, a fork, a different tree, a
//                                          push run that is not green, an error) is `reuse=false`: everything runs.
//   node tools/ci-proof.mjs native-key     The key of everything the native (Expo) job reads (NATIVE_INPUTS, from
//                                          git's own record of each file's bytes) and of this week. A push to dev
//                                          whose key a green run already holds passes that job at once: a docs commit
//                                          builds no app. The week is in the key so a Mac GitHub has changed under an
//                                          unchanged app is still built on within seven days.
//   node tools/ci-proof.mjs verdict <check>
//                                          The required check's own result: green when the tree was proved by the
//                                          push run (REUSE), when the inputs were proved by an earlier run (PROVED),
//                                          or when this run's jobs passed (RESULT=success). Anything else is red,
//                                          a skipped or cancelled job included: a check never passes on nothing.
//
// The judges are pure and tested by hand tables in tests/unit/ci-proof.test.ts; the git and GitHub calls are at the
// bottom.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Every path the native (Expo) job reads: the app, core (its JavaScript and its version), the Maestro flows with
 * their runner and seed, what the seed imports from the tests, the tests' packages, and the pipeline and this tool,
 * which decide what the job does. A file outside these cannot change what the job builds or taps.
 */
export const NATIVE_INPUTS = [
  'frontends/native', 'core', 'tests/maestro', 'tests/support', 'tests/measure/native-deck-popups_resolve.mjs',
  'tests/package.json', 'tests/package-lock.json', 'tests/semver.js', 'tests/tsconfig.json',
  '.github/workflows/pipeline.yml', 'tools/ci-proof.mjs',
];

/** The ISO 8601 week a date falls in, as `2026-W51`: weeks start on Monday, and week 1 holds the year's first Thursday. */
export function isoWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - yearStart) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/**
 * The native job's key: `git ls-files -s` over its inputs (each file's mode, blob and path), the week, and the
 * pipeline's CACHE_EPOCH, which is raised by hand to drop every kept proof.
 */
export function nativeKey(lsFiles, date, epoch) {
  if (!lsFiles.trim()) throw new Error('nativeKey: git listed no file under the native inputs');
  if (!/^[0-9]+$/.test(String(epoch))) throw new Error(`nativeKey: the epoch "${epoch}" is not a whole number`);
  return `native-proved-e${epoch}-${createHash('sha256').update(lsFiles).digest('hex')}-${isoWeek(date)}`;
}

/**
 * Whether a pull request may take the push run's proof. `q`: { headRef, sameRepo, headSha, mergeTree, headTree, runs },
 * `runs` as GitHub lists a workflow's runs.
 */
export function judgeReuse(q) {
  if (!q.sameRepo) return { reuse: false, why: 'the pull request comes from another repository' };
  if (q.headRef !== 'dev') return { reuse: false, why: `the pull request comes from ${q.headRef}, not dev` };
  if (!q.headTree || !q.mergeTree) return { reuse: false, why: 'the trees could not be read' };
  if (q.headTree !== q.mergeTree) return { reuse: false, why: 'main holds changes dev does not: the merge is a tree no push run has proved' };
  const mine = (q.runs || []).filter((r) => r.head_sha === q.headSha && r.event === 'push' && r.head_branch === 'dev');
  const green = mine.find((r) => r.status === 'completed' && r.conclusion === 'success');
  if (green) return { reuse: true, why: `push run ${green.id} proved this tree on dev (${q.headSha.slice(0, 7)})`, run: green.html_url };
  if (!mine.length) return { reuse: false, why: `no push run on dev for ${q.headSha.slice(0, 7)}` };
  return { reuse: false, why: `the push run on dev for ${q.headSha.slice(0, 7)} is not green (${mine.map((r) => `${r.id}: ${r.conclusion || r.status}`).join(', ')})` };
}

/** A required check's result. `q`: { reuse, reuseRun, proved, provedBy, result }, each as the pipeline hands it over. */
export function verdict(q) {
  if (q.reuse === 'true') return { ok: true, why: `proved on this same tree by the push run on dev: ${q.reuseRun || '(run not named)'}` };
  if (q.proved === 'true') return { ok: true, why: `nothing this check reads has changed since it was proved: ${q.provedBy || '(run not named)'}` };
  if (q.result === 'success') return { ok: true, why: 'every job of this run passed' };
  return { ok: false, why: `this run's jobs ended ${q.result || 'with no result'}, and nothing else proves this tree` };
}

// ------------------------------------------------------------------------------------------------- git, GitHub
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...args) => execFileSync('git', args, { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

function output(pairs) {
  const text = Object.entries(pairs).map(([k, v]) => `${k}=${v}`).join('\n') + '\n';
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, text);
  process.stdout.write(text);
}

async function pullRequest() {
  const { GITHUB_REPOSITORY: repo, HEAD_SHA: headSha, HEAD_REF: headRef, HEAD_REPO: headRepo, GH_TOKEN: token } = process.env;
  let judged;
  try {
    const tree = (rev) => { try { return git('rev-parse', `${rev}^{tree}`); } catch { return ''; } };
    const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/pipeline.yml/runs?head_sha=${headSha}&event=push&branch=dev&per_page=30`, {
      headers: { accept: 'application/vnd.github+json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status} for the push runs`);
    const runs = (await res.json()).workflow_runs;
    judged = judgeReuse({ headRef, sameRepo: headRepo === repo, headSha, mergeTree: tree('HEAD'), headTree: tree(headSha), runs });
  } catch (err) {
    judged = { reuse: false, why: `could not be judged (${err.message})` };
  }
  console.log(`ci-proof: ${judged.reuse ? 'reusing the proof' : 'running every check'}: ${judged.why}`);
  if (judged.reuse) console.log(`::notice title=Proved on dev::${judged.why}: ${judged.run}`);
  output({ reuse: judged.reuse, run: judged.run || '' });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, what] = process.argv.slice(2);
  if (cmd === 'pull-request') await pullRequest();
  else if (cmd === 'native-key') output({ key: nativeKey(git('ls-files', '-s', '--', ...NATIVE_INPUTS), new Date(), process.env.CACHE_EPOCH ?? '') });
  else if (cmd === 'verdict') {
    const v = verdict({ reuse: process.env.REUSE, reuseRun: process.env.REUSE_RUN, proved: process.env.PROVED, provedBy: process.env.PROVED_BY, result: process.env.RESULT });
    console.log(`${v.ok ? '::notice' : '::error'} title=${what || 'check'}::${v.why}`);
    process.exit(v.ok ? 0 : 1);
  } else {
    console.error('usage: node tools/ci-proof.mjs pull-request | native-key | verdict <check>');
    process.exit(2);
  }
}
