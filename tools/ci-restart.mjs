#!/usr/bin/env node
// Restarts the pipeline jobs GitHub dropped because it had no Mac to run them on (.github/workflows/restart.yml).
// Between 2026-12-14 and 2026-12-23 that was 19 of 78 Mac jobs: 15 minutes in the queue, then red with no step run.
//
//   RUN_ID=<run> GITHUB_REPOSITORY=<owner/name> GH_TOKEN=<token> node tools/ci-restart.mjs
//       Judges the run, restarts its dropped jobs, waits for the new attempt to end, and judges again, up to
//       MAX_RESTARTS. --dry-run judges once and restarts nothing.
//
// A red result is never retried into a green one. Only a job that never started is restarted, on GitHub's own words
// for it (NO_MACHINE); when any other job of the run failed, the whole run is left as it is. It stays on the run
// itself and does not count on its own restart waking it again: GitHub starts no workflow on most events its own token
// causes, and its docs do not say whether the end of a restarted run is one of them.
//
// The judge and the loop are pure and tested by hand tables in tests/unit/ci-restart.test.ts; GitHub is at the bottom.
import { appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The most attempts beyond the first, by this tool or by hand. Each can wait 15 minutes for a machine. */
export const MAX_RESTARTS = 6;
/** Seconds between two looks at a run that is going. */
export const EVERY_SECONDS = 60;
/** When the loop stops by itself, in minutes: inside the job's own limit (restart.yml). */
export const LIMIT_MINUTES = 340;
/** What GitHub writes on a job no machine ever took. A job cancelled by a newer push reads otherwise. */
export const NO_MACHINE = /not acquired by Runner/i;
/** The check that only reports the two Mac halves (pipeline.yml, native-expo): red whenever one of them was dropped. */
export const REPORTS = ['native (Expo)', 'native (Expo) on dev'];

const FINE = ['success', 'skipped', 'neutral'];
const dropped = (job) => !FINE.includes(job.conclusion) && !(job.steps || []).length && (job.notes || []).some((n) => NO_MACHINE.test(n));

/**
 * What to do with a run as GitHub lists it. `q`: { repo, run, jobs, tip }: `jobs` of its latest attempt, each with
 * `notes` (its annotations' messages); `tip` the commit its branch is on now. `act` is wait, restart or stop.
 */
export function judgeRestart({ repo, run, jobs, tip }) {
  if (run.head_repository?.full_name !== repo) return { act: 'stop', why: 'the run comes from another repository' };
  if (run.status !== 'completed') return { act: 'wait', why: `attempt ${run.run_attempt} is ${run.status}` };
  if (run.conclusion === 'success') return { act: 'stop', why: `green on attempt ${run.run_attempt}` };
  const lost = jobs.filter(dropped);
  if (!lost.length) return { act: 'stop', why: 'no job was dropped for want of a machine' };
  const real = jobs.filter((j) => !FINE.includes(j.conclusion) && !dropped(j) && !REPORTS.includes(j.name));
  if (real.length) return { act: 'stop', why: `left red, these ran or were cancelled: ${real.map((j) => `${j.name} (${j.conclusion})`).join(', ')}` };
  if (!tip || tip !== run.head_sha) return { act: 'stop', why: `${run.head_branch} has moved on from ${run.head_sha.slice(0, 7)}` };
  const names = lost.map((j) => j.name).join(', ');
  if (run.run_attempt > MAX_RESTARTS) return { act: 'stop', gaveUp: true, why: `still no machine for ${names} after ${MAX_RESTARTS} restarts` };
  return { act: 'restart', why: `no machine for ${names} on attempt ${run.run_attempt}` };
}

/**
 * Judge until there is nothing left to restart. `look()` gives judgeRestart's question as GitHub stands now,
 * `restart()` restarts the run's failed jobs; `sleep(ms)` and `now()` are the clock's.
 */
export async function keepGoing({ look, restart, sleep, now, say = () => {} }) {
  const start = now();
  let restarts = 0;
  let asked = 0;   // the attempt last restarted: GitHub can show it as ended for a moment after the restart
  for (;;) {
    const q = await look();
    const judged = q.run.run_attempt <= asked ? { act: 'wait', why: `the restart of attempt ${asked} is not listed yet` } : judgeRestart(q);
    if (judged.act === 'stop') return { ...judged, restarts };
    if (now() - start >= LIMIT_MINUTES * 60_000) return { act: 'stop', gaveUp: true, restarts, why: `${judged.why}, after ${LIMIT_MINUTES} minutes` };
    if (judged.act === 'restart') {
      say(`restarting: ${judged.why}`);
      await restart();
      asked = q.run.run_attempt;
      restarts += 1;
    }
    await sleep(EVERY_SECONDS * 1000);
  }
}

// --------------------------------------------------------------------------------------------------------- GitHub
async function main() {
  const { GITHUB_REPOSITORY: repo, RUN_ID: id, GH_TOKEN: token } = process.env;
  if (!repo || !/^\d+$/.test(id || '')) throw new Error('RUN_ID and GITHUB_REPOSITORY name the run');
  const headers = { accept: 'application/vnd.github+json', ...(token ? { authorization: `Bearer ${token}` } : {}) };
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  const get = async (path) => {
    for (let tries = 1; ; tries += 1) {
      const res = await fetch(`https://api.github.com/repos/${repo}/${path}`, { headers }).catch((err) => ({ ok: false, status: err.message }));
      if (res.ok) return res.json();
      if (tries === 5) throw new Error(`GitHub answered ${res.status} for ${path}`);
      await sleep(tries * 5000);
    }
  };
  const look = async () => {
    const run = await get(`actions/runs/${id}`);
    if (run.status !== 'completed' || run.conclusion === 'success') return { repo, run, jobs: [], tip: '' };
    const { jobs } = await get(`actions/runs/${id}/jobs?per_page=100`);
    for (const job of jobs) {
      if (!FINE.includes(job.conclusion) && !(job.steps || []).length) job.notes = (await get(`check-runs/${job.id}/annotations`)).map((a) => a.message);
    }
    return { repo, run, jobs, tip: (await get(`branches/${encodeURIComponent(run.head_branch)}`)).commit.sha };
  };
  if (process.argv.includes('--dry-run')) {
    const judged = judgeRestart(await look());
    console.log(`ci-restart: would ${judged.act}: ${judged.why}`);
    return;
  }
  const restart = async () => {
    const res = await fetch(`https://api.github.com/repos/${repo}/actions/runs/${id}/rerun-failed-jobs`, { method: 'POST', headers });
    if (res.ok) return;
    const said = `${res.status} ${(await res.text()).slice(0, 200)}`;
    // Someone pressed Re-run first: the run is going, which is all this asked for.
    if ((await get(`actions/runs/${id}`)).status === 'completed') throw new Error(`GitHub refused the restart: ${said}`);
  };
  const end = await keepGoing({ look, restart, sleep, now: () => Date.now(), say: (line) => console.log(`ci-restart: ${line}`) });
  const line = `run ${id}: ${end.restarts} restart(s); ${end.why}`;
  console.log(`${end.gaveUp ? '::warning' : '::notice'} title=Restart::${line}`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
