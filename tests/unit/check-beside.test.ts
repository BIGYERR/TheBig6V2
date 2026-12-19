// The 60-second check says what ran beside it (tools/beside.mjs, tools/check.mjs; Mario, Post-v1.4.1: a lesson
// becomes a check). It hit its limit with no test red three times for three reasons, each written up as a rule to
// remember: a booted simulator, a slow run beside it, and its own test processes left running past the limit. It now
// warns at the start, lists what shared the Mac at the limit, and ends its steps' whole process groups.
// The tables are typed by hand; the `ps` listing is cut from one read on this Mac, its numbers changed.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

type Rival = { pid: number; cpu: number; what: string };
interface Beside {
  besideLines(q: { booted: string[]; rivals: Rival[]; load: number; cores: number }, when: 'start' | 'limit'): string[];
  rivalsOf(ps: string, self: number): Rival[];
}
const TOOLS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'tools');
const B = (await import(pathToFileURL(join(TOOLS, 'beside.mjs')).href)) as Beside;

const quiet = { booted: [], rivals: [], load: 2.1, cores: 10 };

describe('what the check says', () => {
  test('nothing at its start on a quiet Mac', () => {
    assert.deepEqual(B.besideLines(quiet, 'start'), []);
  });

  test('a booted simulator is named at the start, with the command that shuts it down', () => {
    const lines = B.besideLines({ ...quiet, booted: ['iPhone 17 Pro'] }, 'start');
    assert.deepEqual(lines, ['a simulator is booted (iPhone 17 Pro): it can hold a core by itself. Shut it down once the look is done and its store is put back: xcrun simctl shutdown all']);
  });

  test('at the limit it names each heavy process that shared the processors, and says to wait for them', () => {
    const rivals = [{ pid: 811, cpu: 96.4, what: 'node vitest run sweeps' }, { pid: 902, cpu: 41, what: 'xcodebuild -workspace TheAsylum' }];
    assert.deepEqual(B.besideLines({ ...quiet, rivals }, 'limit'), [
      '2 other heavy process(es) shared the processors: node vitest run sweeps (pid 811, 96%); xcodebuild -workspace TheAsylum (pid 902, 41%)',
      'the check runs alone: wait for them to end (the test processes of a check that hit its limit run on after it), then run it again',
    ]);
  });

  test('a load over the core count is named; a simulator is named at the limit too', () => {
    const lines = B.besideLines({ booted: ['iPhone 17 Pro'], rivals: [], load: 14.26, cores: 10 }, 'limit');
    assert.equal(lines.length, 2);
    assert.match(lines[0]!, /^a simulator is booted \(iPhone 17 Pro\)/);
    assert.equal(lines[1], 'the load is 14.3 on 10 cores: let it settle before the next run');
  });

  test('with nothing beside it, the limit was the check\'s own', () => {
    assert.deepEqual(B.besideLines(quiet, 'limit'), ['nothing else was found running: the limit was reached by the check itself. Anything slower than 60 s belongs in CI']);
  });
});

describe('the processes that count', () => {
  const PS = [
    '    1     0   0.0 /sbin/launchd',
    '  500     1   3.0 node /repo/tools/check.mjs --staged',
    '  501   500  98.0 node /repo/tests/node_modules/.bin/vitest run unit integration',
    '  502   501  95.0 node /repo/tests/node_modules/vitest/dist/workers/forks.js',
    '  700     1  97.5 node /repo/tests/node_modules/.bin/vitest run sweeps',
    '  701   700  88.0 node (vitest 3)',
    '  800     1  45.2 /Applications/Xcode.app/Contents/Developer/usr/bin/xcodebuild -workspace ios/TheAsylum.xcworkspace -scheme TheAsylum',
    '  810     1   4.0 node /repo/tests/node_modules/.bin/vitest run unit',
    '  820     1  60.0 /System/Library/CoreServices/Spotlight.app/Contents/MacOS/Spotlight',
    '  830     1  33.0 node measure/native-wizard_breaks.mjs --part 0/4',
    'not a process line',
  ].join('\n');

  test("the check's own steps and their children are not rivals; another run's are, heaviest first", () => {
    const rivals = B.rivalsOf(PS, 500);
    assert.deepEqual(rivals.map((r) => [r.pid, r.cpu]), [[700, 97.5], [701, 88], [800, 45.2], [830, 33]]);
    assert.equal(rivals[0]!.what, 'node /repo/tests/node_modules/.bin/vitest run sweeps');
  });

  test('a process that is idle, or is not a build or a test, is left out', () => {
    const pids = B.rivalsOf(PS, 500).map((r) => r.pid);
    assert.equal(pids.includes(810), false, 'a Vitest that is idle shares nothing');
    assert.equal(pids.includes(820), false, 'Spotlight is not this repo\'s to name');
  });

  test('read as another process, the first check\'s leftovers are rivals: the case that hit the limit twice', () => {
    assert.deepEqual(B.rivalsOf(PS, 9999).map((r) => r.pid), [501, 700, 502, 701, 800, 830]);
  });
});

describe('the check itself', () => {
  const check = readFileSync(join(TOOLS, 'check.mjs'), 'utf8');

  test('ends a step\'s whole process group at the limit, so nothing of it runs on', () => {
    assert.ok(check.includes("stdio: ['ignore', 'pipe', 'pipe'], detached: true });"));
    assert.ok(check.includes("process.kill(-child.pid, 'SIGKILL');"));
  });

  test('warns at its start and reports at its limit', () => {
    assert.ok(check.includes("if (lanes.length) for (const l of besideLines(readBeside(), 'start')) console.log(`check: note: ${l}`);"));
    assert.ok(check.includes("if (hitLimit) for (const l of besideLines(readBeside(), 'limit')) console.log(`check: at the limit: ${l}`);"));
    assert.equal(check.split('hitLimit = true;').length - 1, 2, 'a step stopped at the limit, and a step that never started for it');
  });

  test('a change to the hooks, the pipeline or the rules runs the tests that read them', () => {
    const lane = check.slice(check.indexOf('  tests: touches('), check.indexOf('  frontends: touches('));
    for (const part of ['\\.github\\/', '\\.githooks\\/', '\\.claude\\/', 'CLAUDE\\.md$', 'tests\\/maestro\\/', 'tools\\/']) assert.ok(lane.includes(part), part);
  });
});
