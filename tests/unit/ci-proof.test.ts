// What a pipeline run may take as already proved (tools/ci-proof.mjs; .github/workflows/pipeline.yml): the pull
// request that reuses the push run's proof of the same tree, the key a green native (Expo) is kept under, and the
// verdict a required check gives. The judges are pure; the tables below are the rules as written, typed by hand,
// and the dates are read off the calendar. The pipeline's own wiring is read from its file.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, test } from 'vitest';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

interface Run { id: number; head_sha: string; event: string; head_branch: string; status: string; conclusion: string | null; html_url: string }
interface Reuse { headRef: string; sameRepo: boolean; headSha: string; mergeTree: string; headTree: string; runs: Run[] }
interface Judged { reuse: boolean; why: string; run?: string; wait?: 'running' | 'missing' }
interface Proof {
  NATIVE_INPUTS: string[];
  isoWeek(date: Date): string;
  nativeKey(lsFiles: string, date: Date, epoch: string | number): string;
  judgeReuse(q: Reuse): Judged;
  WAIT_MINUTES: number;
  MISSING_MINUTES: number;
  EVERY_SECONDS: number;
  awaitProof(q: { look: () => Promise<Judged> | Judged; sleep: (ms: number) => Promise<void>; now: () => number; say?: (line: string) => void }): Promise<Judged>;
  verdict(q: { reuse?: string; reuseRun?: string; proved?: string; provedBy?: string; result?: string }): { ok: boolean; why: string };
}
const P = (await import(pathToFileURL(join(REPO, 'tools', 'ci-proof.mjs')).href)) as Proof;

const SHA = 'd40ac9b0000000000000000000000000000000aa';
const run = (over: Partial<Run> = {}): Run => ({
  id: 49689988448, head_sha: SHA, event: 'push', head_branch: 'dev', status: 'completed', conclusion: 'success',
  html_url: 'https://github.com/o/r/actions/runs/49689988448', ...over,
});
const ask = (over: Partial<Reuse> = {}): Reuse => ({ headRef: 'dev', sameRepo: true, headSha: SHA, mergeTree: 'tree-a', headTree: 'tree-a', runs: [run()], ...over });

describe('a pull request reuses the push run\'s proof only for the very same tree', () => {
  test('dev, this repository, the same tree and a green push run on dev for that commit: reused, and the run is named', () => {
    const r = P.judgeReuse(ask());
    assert.equal(r.reuse, true);
    assert.equal(r.run, 'https://github.com/o/r/actions/runs/49689988448');
    assert.match(r.why, /49689988448/);
  });

  test('main holds something dev does not, so the merge is another tree: everything runs', () => {
    assert.equal(P.judgeReuse(ask({ mergeTree: 'tree-b' })).reuse, false);
  });

  test('a tree that could not be read proves nothing', () => {
    assert.equal(P.judgeReuse(ask({ mergeTree: '', headTree: '' })).reuse, false);
    assert.equal(P.judgeReuse(ask({ headTree: '' })).reuse, false);
  });

  test('a fork, or a branch that is not dev, reuses nothing, whatever runs it shows', () => {
    assert.equal(P.judgeReuse(ask({ sameRepo: false })).reuse, false);
    assert.equal(P.judgeReuse(ask({ headRef: 'chat/x' })).reuse, false);
  });

  test('a push run that is red, cancelled or still going is no proof', () => {
    for (const over of [{ conclusion: 'failure' }, { conclusion: 'cancelled' }, { conclusion: 'timed_out' }]) {
      const r = P.judgeReuse(ask({ runs: [run(over)] }));
      assert.equal(r.reuse, false, JSON.stringify(over));
      assert.equal(r.wait, undefined, JSON.stringify(over) + ': a run that has ended is not waited for');
      assert.match(r.why, /not green/);
    }
    for (const over of [{ status: 'in_progress', conclusion: null }, { status: 'queued', conclusion: null }]) {
      assert.equal(P.judgeReuse(ask({ runs: [run(over)] })).reuse, false, JSON.stringify(over));
    }
  });

  test('a push run that is still going is no proof yet, and is worth waiting for', () => {
    for (const status of ['in_progress', 'queued', 'waiting', 'requested', 'pending']) {
      const r = P.judgeReuse(ask({ runs: [run({ status, conclusion: null })] }));
      assert.equal(r.reuse, false, status);
      assert.equal(r.wait, 'running', status);
      assert.match(r.why, /still going \(49689988448: /, status);
    }
    // A red first attempt beside a second one that is running: the second can still turn green.
    assert.equal(P.judgeReuse(ask({ runs: [run({ id: 1, conclusion: 'failure' }), run({ id: 2, status: 'in_progress', conclusion: null })] })).wait, 'running');
  });

  test('a push run GitHub has not listed yet is waited for, but only for this tree from dev', () => {
    assert.equal(P.judgeReuse(ask({ runs: [] })).wait, 'missing');
    assert.equal(P.judgeReuse(ask({ runs: [run({ head_sha: 'f'.repeat(40) })] })).wait, 'missing');
    // What could never be reused is never waited for.
    for (const over of [{ sameRepo: false }, { headRef: 'chat/x' }, { mergeTree: 'tree-b' }, { headTree: '' }] as Partial<Reuse>[]) {
      assert.equal(P.judgeReuse(ask({ ...over, runs: [run({ status: 'in_progress', conclusion: null })] })).wait, undefined, JSON.stringify(over));
      assert.equal(P.judgeReuse(ask({ ...over, runs: [] })).wait, undefined, JSON.stringify(over));
    }
  });

  test('a green run of another commit, another branch or a run started by hand is not this tree\'s push run', () => {
    assert.equal(P.judgeReuse(ask({ runs: [run({ head_sha: 'f'.repeat(40) })] })).reuse, false);
    assert.equal(P.judgeReuse(ask({ runs: [run({ head_branch: 'main' })] })).reuse, false);
    assert.equal(P.judgeReuse(ask({ runs: [run({ event: 'workflow_dispatch' })] })).reuse, false);
    assert.equal(P.judgeReuse(ask({ runs: [run({ event: 'pull_request' })] })).reuse, false);
    assert.equal(P.judgeReuse(ask({ runs: [] })).reuse, false);
  });

  test('a red first attempt beside a green one for the same commit: the green one is the proof', () => {
    assert.equal(P.judgeReuse(ask({ runs: [run({ id: 1, conclusion: 'failure' }), run({ id: 2 })] })).reuse, true);
  });
});

describe('a required check is green only on a proof it can name', () => {
  test('the push run\'s proof, an earlier proof of the same inputs, or this run\'s own jobs passing', () => {
    assert.equal(P.verdict({ reuse: 'true', reuseRun: 'https://x/1', result: 'skipped' }).ok, true);
    assert.equal(P.verdict({ proved: 'true', provedBy: 'https://x/2', result: 'skipped' }).ok, true);
    assert.equal(P.verdict({ result: 'success' }).ok, true);
    assert.match(P.verdict({ reuse: 'true', reuseRun: 'https://x/1' }).why, /https:\/\/x\/1/);
    assert.match(P.verdict({ proved: 'true', provedBy: 'https://x/2' }).why, /https:\/\/x\/2/);
  });

  test('a job that was skipped, cancelled or red, with nothing else to stand on, is red', () => {
    for (const result of ['skipped', 'cancelled', 'failure', '', undefined]) {
      assert.equal(P.verdict({ result }).ok, false, String(result));
      assert.equal(P.verdict({ reuse: 'false', proved: 'false', result }).ok, false, String(result));
      assert.equal(P.verdict({ reuse: '', proved: '', result }).ok, false, String(result));
    }
  });
});

describe('the key a green native (Expo) is kept under', () => {
  const LS = '100644 1111111111111111111111111111111111111111 0\tcore/src/version.ts\n100644 2222222222222222222222222222222222222222 0\tfrontends/native/src/Bugs.tsx\n';
  const THU = new Date('2026-12-17T15:00:00Z');

  test('the ISO week, off the calendar: 2026 begins on a Thursday and has 53 weeks', () => {
    assert.equal(P.isoWeek(new Date('2026-12-13T12:00:00Z')), '2026-W50');   // a Sunday, the last day of its week
    assert.equal(P.isoWeek(new Date('2026-12-14T12:00:00Z')), '2026-W51');   // the Monday after
    assert.equal(P.isoWeek(THU), '2026-W51');
    assert.equal(P.isoWeek(new Date('2026-12-28T12:00:00Z')), '2026-W53');   // Monday
    assert.equal(P.isoWeek(new Date('2027-01-01T12:00:00Z')), '2026-W53');   // Friday, still last year's week
    assert.equal(P.isoWeek(new Date('2027-01-03T12:00:00Z')), '2026-W53');   // Sunday
    assert.equal(P.isoWeek(new Date('2027-01-04T12:00:00Z')), '2027-W01');   // Monday
    assert.equal(P.isoWeek(new Date('2026-01-01T12:00:00Z')), '2026-W01');   // Thursday
  });

  test('the same files in the same week give the same key; a file\'s bytes, the week and the epoch each move it', () => {
    const key = P.nativeKey(LS, THU, '1');
    assert.match(key, /^native-proved-e1-[0-9a-f]{64}-2026-W51$/);
    assert.equal(P.nativeKey(LS, new Date('2026-12-20T23:00:00Z'), '1'), key, 'the Sunday of the same week');
    assert.notEqual(P.nativeKey(LS.replace('2222', '3333'), THU, '1'), key, 'one file\'s blob');
    assert.notEqual(P.nativeKey(LS, new Date('2026-12-21T12:00:00Z'), '1'), key, 'the Monday after');
    assert.notEqual(P.nativeKey(LS, THU, '2'), key, 'the epoch raised by hand');
  });

  test('no file listed, or no epoch, is refused: a key made from nothing would match every tree', () => {
    assert.throws(() => P.nativeKey('', THU, '1'), /no file/);
    assert.throws(() => P.nativeKey('  \n', THU, '1'), /no file/);
    assert.throws(() => P.nativeKey(LS, THU, ''), /epoch/);
    assert.throws(() => P.nativeKey(LS, THU, 'one'), /epoch/);
  });

  // The one way a kept proof goes stale is a file the job reads that the key does not hold. Everything the Maestro
  // runner and its seed import, and every file of the tests the runner names, must sit under an input.
  test('every file the Maestro runner and the seed read is under an input', () => {
    const under = (path: string): boolean => P.NATIVE_INPUTS.some((i) => path === i || path.startsWith(i + '/'));
    for (const must of ['frontends/native/src/Bugs.tsx', 'core/src/version.ts', 'tests/semver.js', 'tests/package-lock.json',
      '.github/workflows/pipeline.yml', 'tools/ci-proof.mjs', 'tests/maestro/flows/first-program.yaml']) {
      assert.ok(under(must), must);
    }
    for (const not of ['IRON_ASYLUM_HANDOFF_1_1.md', 'docs/decisions/testflight.md', 'CLAUDE.md', 'backend/server/index.ts']) {
      assert.ok(!under(not), not + ' is read by no step of the job');
    }
    let seen = 0;
    for (const file of ['tests/maestro/seed.ts', 'tests/maestro/run.mjs']) {
      const text = readFileSync(join(REPO, file), 'utf8');
      for (const m of text.matchAll(/from '(\.[^']+)'/g)) {
        const path = normalize(join(dirname(file), m[1]!));
        assert.ok(under(path), `${file} imports ${path}, which the key does not hold`);
        seen++;
      }
    }
    assert.ok(seen >= 4, 'the imports were found: ' + seen);
    // The runner hands the seed to node with a resolver it names by path.
    const named = [...readFileSync(join(REPO, 'tests/maestro/run.mjs'), 'utf8').matchAll(/'\.\/(measure\/[^']+)'/g)].map((m) => 'tests/' + m[1]);
    assert.deepEqual(named, ['tests/measure/native-deck-popups_resolve.mjs']);
    for (const path of named) assert.ok(under(path), path);
  });
});

describe('a pull request opened while its push run is going waits for that run instead of repeating it', () => {
  // A clock no test waits on: each sleep moves it, and each look is counted. The answers are given in order, the
  // last one repeating.
  const clock = (answers: Judged[]) => {
    let t = 1_000_000;
    const looks: number[] = [];
    const said: string[] = [];
    return {
      looks, said,
      at: () => t,
      q: {
        look: () => { looks.push(t); return answers[Math.min(looks.length - 1, answers.length - 1)]!; },
        sleep: async (ms: number) => { t += ms; },
        now: () => t,
        say: (line: string) => { said.push(line); },
      },
    };
  };
  const going: Judged = { reuse: false, wait: 'running', why: 'the push run on dev for d40ac9b is still going (1: in_progress)' };
  const missing: Judged = { reuse: false, wait: 'missing', why: 'no push run on dev for d40ac9b' };
  const green: Judged = { reuse: true, why: 'push run 1 proved this tree on dev (d40ac9b)', run: 'https://github.com/o/r/actions/runs/1' };
  const red: Judged = { reuse: false, why: 'the push run on dev for d40ac9b is not green (1: failure)' };

  test('the limits: 45 minutes for a run that is going, 2 for one not listed, a look every 30 seconds', () => {
    assert.equal(P.WAIT_MINUTES, 45);
    assert.equal(P.MISSING_MINUTES, 2);
    assert.equal(P.EVERY_SECONDS, 30);
  });

  test('a green run at the first look is taken at once: one look, no wait', async () => {
    const c = clock([green]);
    assert.deepEqual(await P.awaitProof(c.q), green);
    assert.equal(c.looks.length, 1);
    assert.equal(c.at(), 1_000_000);
  });

  test('pull request 124: the push run was going and turned green 6 minutes later, so the proof is reused then', async () => {
    // 12 looks 30 seconds apart find it going (0:00 to 5:30), the 13th at 6:00 finds it green.
    const c = clock([...Array.from({ length: 12 }, () => going), green]);
    assert.deepEqual(await P.awaitProof(c.q), green);
    assert.equal(c.looks.length, 13);
    assert.equal(c.at() - 1_000_000, 6 * 60_000);
    assert.equal(c.said.length, 12);
    assert.match(c.said[0]!, /^waiting: the push run on dev for d40ac9b is still going \(1: in_progress\); 0\.0 of 45 minutes$/);
    assert.match(c.said[11]!, /; 5\.5 of 45 minutes$/);
  });

  test('a push run that goes red while it is waited for: everything runs, with the run\'s own reason', async () => {
    const c = clock([going, going, red]);
    assert.deepEqual(await P.awaitProof(c.q), red);
    assert.equal(c.at() - 1_000_000, 60_000);
  });

  test('a push run still going after 45 minutes: everything runs, and the wait is said', async () => {
    const c = clock([going]);
    const r = await P.awaitProof(c.q);
    assert.equal(r.reuse, false);
    assert.equal(r.wait, undefined);
    assert.equal(r.why, 'the push run on dev for d40ac9b is still going (1: in_progress), after 45 minutes of waiting');
    // 45 minutes is 90 sleeps of 30 seconds: looks at 0:00, 0:30 ... 45:00, the last one giving up.
    assert.equal(c.looks.length, 91);
    assert.equal(c.at() - 1_000_000, 45 * 60_000);
  });

  test('a push run not listed is given 2 minutes to appear, then everything runs', async () => {
    const c = clock([missing]);
    const r = await P.awaitProof(c.q);
    assert.equal(r.reuse, false);
    assert.equal(r.why, 'no push run on dev for d40ac9b, after 2 minutes of waiting');
    assert.equal(c.looks.length, 5);
    assert.equal(c.at() - 1_000_000, 2 * 60_000);
  });

  test('a push run that appears a minute late and is then going gets the long wait, counted from the first look', async () => {
    // Missing at 0:00 and 0:30, going from 1:00, green at 10:00: past the 2 minutes, inside the 45.
    const c = clock([missing, missing, ...Array.from({ length: 18 }, () => going), green]);
    assert.deepEqual(await P.awaitProof(c.q), green);
    assert.equal(c.at() - 1_000_000, 10 * 60_000);
  });

  test('a look that throws ends the wait: the caller runs everything', async () => {
    const c = clock([going]);
    let n = 0;
    await assert.rejects(P.awaitProof({ ...c.q, look: () => { if (++n === 3) throw new Error('GitHub answered 502 for the push runs'); return going; } }), /502/);
    assert.equal(n, 3);
  });

  test('the tool waits through awaitProof, and a failure there is "run everything"', () => {
    const src = readFileSync(join(REPO, 'tools', 'ci-proof.mjs'), 'utf8');
    const fn = src.slice(src.indexOf('async function pullRequest()'), src.indexOf('if (process.argv[1]'));
    assert.match(fn, /judged = await awaitProof\(\{ look, /);
    assert.match(fn, /catch \(err\) \{\n {4}judged = \{ reuse: false, why: `could not be judged/);
    assert.equal((fn.match(/judgeReuse\(/g) || []).length, 1, 'judged in one place, inside look');
  });
});

describe('the pipeline: the required checks keep their names, and pass only through a verdict', () => {
  const code = (text: string): string => text.split('\n').filter((line) => !/^\s*#/.test(line)).join('\n');
  const pipeline = code(readFileSync(join(REPO, '.github', 'workflows', 'pipeline.yml'), 'utf8'));
  const jobs = [...pipeline.matchAll(/^ {2}([a-z0-9-]+):\n {4}name: (.+)$/gm)].map((m) => ({ id: m[1]!, name: m[2]! }));
  const EXPO = "${{ github.event_name == 'pull_request' && 'native (Expo)' || 'native (Expo) on dev' }}";
  /** The name GitHub shows for a job on a run of `event`. */
  const shown = (name: string, event: string): string => (name === EXPO ? (event === 'pull_request' ? 'native (Expo)' : 'native (Expo) on dev') : name);
  const body = (id: string): string => {
    const at = pipeline.indexOf(`\n  ${id}:\n`);
    assert.ok(at > 0, id);
    const next = pipeline.slice(at + 1).search(/\n {2}[a-z0-9-]+:\n/);
    return pipeline.slice(at, next < 0 ? undefined : at + 1 + next);
  };

  test('the five names GitHub\'s settings require are each one job', () => {
    for (const name of ['PR source is dev', 'unit and integration tests', 'app and backend', 'e2e', 'native (Expo)']) {
      assert.equal(jobs.filter((j) => shown(j.name, 'pull_request') === name).length, 1, name);
    }
    assert.deepEqual(jobs.filter((j) => !j.id.startsWith('next-')).map((j) => j.id),
      ['source', 'proof', 'tests-run', 'tests', 'app-backend', 'e2e', 'native-flows', 'native-expo']);
  });

  test('a push run on dev never carries the required name of the check that needs a Mac', () => {
    for (const event of ['push', 'workflow_dispatch']) {
      assert.deepEqual(jobs.map((j) => shown(j.name, event)).filter((name) => name === 'native (Expo)'), [], event);
    }
    assert.equal(jobs.find((j) => j.id === 'native-expo')?.name, EXPO);
  });

  test('the two checks that fan out report through a verdict that always runs and reads the fan-out\'s result', () => {
    for (const [id, name, fan] of [['tests', 'unit and integration tests', 'tests-run'], ['native-expo', 'native (Expo)', 'native-flows']] as const) {
      const job = body(id);
      assert.match(job, new RegExp(`needs: \\[proof, ${fan}\\]`), id);
      assert.match(job, /\n {4}if: \$\{\{ always\(\) && \(github\.event_name != 'push' \|\| github\.ref == 'refs\/heads\/dev'\) \}\}/, id + ' is never skipped');
      assert.ok(job.includes(`RESULT: \${{ needs.${fan}.result }}`), id);
      assert.ok(job.includes(`run: node tools/ci-proof.mjs verdict "${name}"`), id);
      assert.match(body(fan), /\n {4}name: [a-z ]+ \(\$\{\{ matrix\.shard \}\} of 2\)\n/, fan + ' carries no required name');
    }
  });

  test('each half runs its own share, dealt out by the runner, and both halves run', () => {
    assert.ok(body('tests-run').includes('npx vitest run unit integration sweeps --shard=${{ matrix.shard }}/2'));
    assert.ok(body('native-flows').includes('--shard ${{ matrix.shard }}/2 '));
    for (const id of ['tests-run', 'native-flows']) {
      assert.match(body(id), /matrix:\n {8}shard: \[1, 2\]/, id);
      assert.match(body(id), /fail-fast: false/, id + ': one half red does not cancel the other');
    }
  });

  test('a built app is kept only when no app was kept, and only after the build that proves bundle on it', () => {
    const job = body('native-flows');
    const at = (text: string): number => { const i = job.indexOf(text); assert.ok(i > 0, text); return i; };
    const restore = at('uses: actions/cache/restore@v4');
    const bundle = at('run: node scripts/ios.mjs bundle');
    const build = at('run: npm run build-ios -- --prove-bundle');
    const save = at('uses: actions/cache/save@v4');
    const flows = at('run: node maestro/run.mjs --boot --await-warm');
    assert.ok(restore < bundle && bundle < build && build < save && save < flows);
    assert.ok(job.slice(bundle - 200, bundle).includes("if: steps.app.outputs.cache-hit == 'true'"));
    assert.ok(job.slice(build - 200, build).includes("if: steps.app.outputs.cache-hit != 'true'"));
    assert.ok(job.slice(save - 120, save).includes("if: steps.app.outputs.cache-hit != 'true'"));
    assert.ok(job.includes('key=native-app-e${CACHE_EPOCH}-$(node scripts/ios.mjs cache-key)'), 'the epoch is in the app\'s key');
    assert.ok(at('nohup node maestro/run.mjs --warm') < restore, 'the simulator starts before the app is ready');
  });

  test('the native proof is written only by a run whose two Macs passed, on dev', () => {
    const job = body('native-expo');
    const saves = [...job.matchAll(/\n {8}if: (.+)\n {8}uses: actions\/cache\/save@v4/g)].map((m) => m[1]);
    assert.deepEqual(saves, ["needs.native-flows.result == 'success' && github.ref == 'refs/heads/dev' && needs.proof.outputs.native-key != ''"]);
    assert.ok(job.indexOf('ci-proof.mjs verdict') < job.indexOf('actions/cache/save@v4'), 'the verdict comes first');
  });

  test('the one-job checks decide for themselves, with no status function, so a cancelled run leaves them cancelled', () => {
    for (const id of ['app-backend', 'e2e']) {
      const job = body(id);
      assert.match(job, /\n {4}if: github\.event_name != 'push' \|\| github\.ref == 'refs\/heads\/dev'\n/, id);
      assert.doesNotMatch(job, /\n {4}needs:/, id);
      assert.ok(job.includes('run: node tools/ci-proof.mjs pull-request'), id);
    }
  });

  test('each job that asks for the push run\'s proof has the wait inside its limit, on top of its own work', () => {
    // Its own work, typed from the pipeline as it stood before the wait: proof 5, app and backend 30, e2e 45.
    const own: Record<string, number> = { proof: 5, 'app-backend': 30, e2e: 45 };
    const asking = jobs.map((j) => j.id).filter((id) => body(id).includes('run: node tools/ci-proof.mjs pull-request'));
    assert.deepEqual(asking, ['proof', 'app-backend', 'e2e']);
    for (const id of asking) {
      const limit = Number(/\n {4}timeout-minutes: (\d+)\n/.exec(body(id))?.[1]);
      assert.equal(limit, own[id]! + P.WAIT_MINUTES, id);
    }
  });

  test('"fresh" by hand takes no kept app and no earlier proof', () => {
    assert.match(body('proof'), /if: steps\.pr\.outputs\.reuse != 'true' && inputs\.fresh != true\n {8}uses: actions\/cache\/restore@v4/);
    assert.match(body('native-flows'), /if: inputs\.fresh != true\n {8}uses: actions\/cache\/restore@v4/);
  });
});
