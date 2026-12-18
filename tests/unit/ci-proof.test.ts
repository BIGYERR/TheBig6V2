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
interface Proof {
  NATIVE_INPUTS: string[];
  isoWeek(date: Date): string;
  nativeKey(lsFiles: string, date: Date, epoch: string | number): string;
  judgeReuse(q: Reuse): { reuse: boolean; why: string; run?: string };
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
    for (const over of [{ conclusion: 'failure' }, { conclusion: 'cancelled' }, { status: 'in_progress', conclusion: null }, { status: 'queued', conclusion: null }]) {
      const r = P.judgeReuse(ask({ runs: [run(over)] }));
      assert.equal(r.reuse, false, JSON.stringify(over));
      assert.match(r.why, /not green/);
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

describe('the pipeline: the required checks keep their names, and pass only through a verdict', () => {
  const code = (text: string): string => text.split('\n').filter((line) => !/^\s*#/.test(line)).join('\n');
  const pipeline = code(readFileSync(join(REPO, '.github', 'workflows', 'pipeline.yml'), 'utf8'));
  const jobs = [...pipeline.matchAll(/^ {2}([a-z0-9-]+):\n {4}name: (.+)$/gm)].map((m) => ({ id: m[1]!, name: m[2]! }));
  const body = (id: string): string => {
    const at = pipeline.indexOf(`\n  ${id}:\n`);
    assert.ok(at > 0, id);
    const next = pipeline.slice(at + 1).search(/\n {2}[a-z0-9-]+:\n/);
    return pipeline.slice(at, next < 0 ? undefined : at + 1 + next);
  };

  test('the five names GitHub\'s settings require are each one job', () => {
    for (const name of ['PR source is dev', 'unit and integration tests', 'app and backend', 'e2e', 'native (Expo)']) {
      assert.equal(jobs.filter((j) => j.name === name).length, 1, name);
    }
    assert.deepEqual(jobs.filter((j) => !j.id.startsWith('next-')).map((j) => j.id),
      ['source', 'proof', 'tests-run', 'tests', 'app-backend', 'e2e', 'native-flows', 'native-expo']);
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

  test('"fresh" by hand takes no kept app and no earlier proof', () => {
    assert.match(body('proof'), /if: steps\.pr\.outputs\.reuse != 'true' && inputs\.fresh != true\n {8}uses: actions\/cache\/restore@v4/);
    assert.match(body('native-flows'), /if: inputs\.fresh != true\n {8}uses: actions\/cache\/restore@v4/);
  });
});
