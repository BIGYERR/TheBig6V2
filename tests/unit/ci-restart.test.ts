// Restarting what GitHub dropped for want of a Mac (tools/ci-restart.mjs; .github/workflows/restart.yml). The judge and
// the loop are pure; the runs below are typed by hand in the shapes GitHub gave on 2026-12-23, and what each should
// lead to is the rule Mario agreed to: a job that never started is restarted, a test that failed never is.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, test } from 'vitest';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

interface Job { name: string; conclusion: string | null; steps: unknown[]; notes?: string[] }
interface Run { status: string; conclusion: string | null; run_attempt: number; head_sha: string; head_branch: string; head_repository: { full_name: string } | null }
interface Question { repo: string; run: Run; jobs: Job[]; tip: string }
interface Judged { act: 'wait' | 'restart' | 'stop'; why: string; gaveUp?: boolean; restarts?: number }
interface Restart {
  MAX_RESTARTS: number;
  LIMIT_MINUTES: number;
  REPORTS: string[];
  judgeRestart(q: Question): Judged;
  keepGoing(q: { look: () => Promise<Question>; restart: () => Promise<void>; sleep: (ms: number) => Promise<void>; now: () => number }): Promise<Judged>;
}
const R = (await import(pathToFileURL(join(REPO, 'tools', 'ci-restart.mjs')).href)) as Restart;

const SHA = 'aaaaaaa000000000000000000000000000000001';
const LOST = 'The job was not acquired by Runner of type hosted even after multiple attempts';
const ok = (name: string): Job => ({ name, conclusion: 'success', steps: [1, 2] });
const lost = (name: string): Job => ({ name, conclusion: 'cancelled', steps: [], notes: [LOST, 'Due to capacity constraints'] });
const failed = (name: string): Job => ({ name, conclusion: 'failure', steps: [1, 2, 3] });
const skipped = (name: string): Job => ({ name, conclusion: 'skipped', steps: [] });
const ask = (jobs: Job[], over: Partial<Run> = {}, tip = SHA): Question => ({
  repo: 'me/app', jobs, tip,
  run: { status: 'completed', conclusion: 'failure', run_attempt: 1, head_sha: SHA, head_branch: 'dev', head_repository: { full_name: 'me/app' }, ...over },
});
const act = (q: Question): string => R.judgeRestart(q).act;

describe('which runs are restarted', () => {
  test('a dropped Mac half is, with the check that only reports it red beside it', () => {
    assert.equal(act(ask([ok('e2e'), ok('native flows (1 of 2)'), lost('native flows (2 of 2)'), failed('native (Expo) on dev')])), 'restart');
    assert.equal(act(ask([ok('e2e'), lost('native flows (1 of 2)'), lost('native flows (2 of 2)'), failed('native (Expo)')])), 'restart');
  });

  test('a dropped TestFlight upload is', () => {
    assert.equal(act(ask([ok('next TestFlight (gate)'), lost('next TestFlight (upload)'), skipped('next TestFlight (processed)')], { head_branch: 'main' })), 'restart');
  });

  test('a test that ran and failed never is, not even beside a dropped job', () => {
    assert.equal(act(ask([failed('native flows (1 of 2)'), ok('native flows (2 of 2)'), failed('native (Expo)')])), 'stop');
    const both = R.judgeRestart(ask([failed('native flows (1 of 2)'), lost('native flows (2 of 2)'), failed('native (Expo)')]));
    assert.equal(both.act, 'stop');
    assert.match(both.why, /native flows \(1 of 2\) \(failure\)/);
    assert.equal(act(ask([failed('tests (1 of 2)'), lost('native flows (2 of 2)')])), 'stop');
  });

  test('a job a newer push cancelled is not: it has no steps either, and GitHub\'s note says why', () => {
    const cancelled: Job = { name: 'native flows (1 of 2)', conclusion: 'cancelled', steps: [], notes: ['Canceling since a higher priority waiting request for pipeline-refs/heads/dev exists'] };
    assert.equal(act(ask([cancelled], { conclusion: 'cancelled' })), 'stop');
    assert.equal(act(ask([cancelled, lost('native flows (2 of 2)')])), 'stop');
  });

  test('a commit its branch has left is not, nor a run whose branch could not be read', () => {
    assert.equal(act(ask([lost('native flows (1 of 2)')], {}, 'bbbbbbb000000000000000000000000000000002')), 'stop');
    assert.equal(act(ask([lost('native flows (1 of 2)')], {}, '')), 'stop');
  });

  test('a run from another repository is not', () => {
    assert.equal(act(ask([lost('native flows (1 of 2)')], { head_repository: { full_name: 'stranger/app' } })), 'stop');
    assert.equal(act(ask([lost('native flows (1 of 2)')], { head_repository: null })), 'stop');
  });

  test('six restarts, then it says it gave up', () => {
    assert.equal(R.MAX_RESTARTS, 6);
    assert.equal(act(ask([lost('native flows (1 of 2)')], { run_attempt: 6 })), 'restart');
    const seventh = R.judgeRestart(ask([lost('native flows (1 of 2)')], { run_attempt: 7 }));
    assert.equal(seventh.act, 'stop');
    assert.equal(seventh.gaveUp, true);
  });

  test('a run that is going is waited for, and a green one is done', () => {
    assert.equal(act(ask([], { status: 'queued', conclusion: null })), 'wait');
    assert.equal(act(ask([], { conclusion: 'success' })), 'stop');
  });
});

describe('staying on the run', () => {
  /** A clock and a GitHub that shows `script` one look at a time, the last one for good. */
  const play = async (script: Question[]): Promise<{ end: Judged; asked: number; minutes: number }> => {
    let at = 0, asked = 0, clock = 0;
    const end = await R.keepGoing({
      look: async () => script[Math.min(at++, script.length - 1)]!,
      restart: async () => { asked += 1; },
      sleep: async (ms) => { clock += ms; },
      now: () => clock,
    });
    return { end, asked, minutes: clock / 60_000 };
  };
  const dropped = (n: number): Question => ask([lost('native flows (1 of 2)'), failed('native (Expo)')], { run_attempt: n });
  const going = (n: number): Question => ask([], { status: 'in_progress', conclusion: null, run_attempt: n });
  const green = (n: number): Question => ask([], { conclusion: 'success', run_attempt: n });

  test('dropped twice, then green: two restarts', async () => {
    const { end, asked } = await play([dropped(1), going(2), dropped(2), going(3), green(3)]);
    assert.equal(asked, 2);
    assert.equal(end.restarts, 2);
    assert.match(end.why, /green on attempt 3/);
  });

  test('an old attempt still shown after the restart is not restarted again', async () => {
    assert.equal((await play([dropped(1), dropped(1), dropped(1), going(2), green(2)])).asked, 1);
  });

  test('a restart that ends in a real failure is left red', async () => {
    const { end, asked } = await play([dropped(1), going(2), ask([failed('native flows (1 of 2)'), failed('native (Expo)')], { run_attempt: 2 })]);
    assert.equal(asked, 1);
    assert.equal(end.act, 'stop');
  });

  test('never a Mac: six restarts and no more', async () => {
    const { end, asked } = await play([1, 2, 3, 4, 5, 6, 7].map(dropped));
    assert.equal(asked, 6);
    assert.equal(end.gaveUp, true);
  });

  test('a run that never ends is left at the time limit', async () => {
    const { end, asked, minutes } = await play([dropped(1), going(2)]);
    assert.equal(asked, 1);
    assert.equal(end.gaveUp, true);
    assert.equal(minutes, 340);
  });
});

describe('the workflow', () => {
  const strip = (text: string): string => text.split('\n').filter((line) => !/^\s*#/.test(line)).join('\n');
  const file = (name: string): string => strip(readFileSync(join(REPO, '.github', 'workflows', name), 'utf8'));
  const yml = file('restart.yml');

  test('wakes when the pipeline ends, for this repository\'s own red runs', () => {
    assert.match(yml, /\non:\n {2}workflow_run:\n {4}workflows: \[pipeline\]\n {4}types: \[completed\]\n/);
    assert.match(file('pipeline.yml'), /^name: pipeline$/m);
    assert.ok(yml.includes("if: github.event.workflow_run.conclusion != 'success' && github.event.workflow_run.head_repository.full_name == github.repository"));
  });

  test('holds one write, on its one job, and the pipeline holds none of it', () => {
    assert.match(yml, /\npermissions: \{\}\n/);
    assert.deepEqual([...yml.matchAll(/^ +([a-z-]+): (read|write)$/gm)].map((m) => `${m[1]}: ${m[2]}`), ['contents: read', 'checks: read', 'actions: write']);
    assert.ok(!/actions: write/.test(file('pipeline.yml')));
    assert.ok(!/secrets\./.test(yml));
  });

  test('never checks out the run\'s own commit, and needs no Mac', () => {
    assert.ok(!/\bref:|head_sha|head_branch/.test(yml));
    assert.ok(!/macos/.test(yml));
  });

  test('its job outlasts the tool\'s own limit, inside GitHub\'s six hours', () => {
    const minutes = Number(/timeout-minutes: (\d+)/.exec(yml)?.[1]);
    assert.ok(minutes > R.LIMIT_MINUTES && minutes <= 360);
  });

  test('the check it reads past is the one that only reports the Mac halves', () => {
    const name = /\n {2}native-expo:\n {4}name: (.+)\n/.exec(file('pipeline.yml'))?.[1] ?? '';
    assert.deepEqual([...name.matchAll(/'(native[^']+)'/g)].map((m) => m[1]), R.REPORTS);
  });
});
