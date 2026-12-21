// The commit guard (tools/guard.mjs; Mario, Post-v1.4.1: a lesson becomes a check). What CLAUDE.md asks of every
// commit and a tool can read: no secret, no future V<N>, no feature file named for a version, no change to the
// frozen index.html, no D-code without its decision file, no number another branch holds; and a message that names
// the version the commit moves to and the ruling that moves a golden file.
//
// Every refusal below is a twin of the guard firing: the same commit with the fault taken out passes. The tables are
// typed by hand. A made up credential is put together from parts here, so no line of this file reads as one: the
// guard reads this file too when it is committed.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

type Line = { n: number; text: string };
type Staged = { status: string; path: string; added: Line[] };
type Row = { ref: string; dcode: number | null; version: string | null };
interface Guard {
  LAST_INTEGER_BUILD: number;
  secretFile(path: string): string | null;
  secretInLine(line: string): string | null;
  futureV(text: string): string | null;
  versionedName(path: string): boolean;
  entropy(s: string): number;
  judgeStaged(q: {
    files: Staged[];
    registry?: { before: number | null; after: number | null; held: (d: number) => boolean };
    claims?: { version: { before: string | null; after: string | null }; others: Row[] };
    rulings?: { held: (d: number) => boolean };
  }): string[];
  judgeMessage(q: { message: string; version: { before: string | null; after: string | null }; headSubject?: string; golden: string[] }): string[];
  readStaged(nameStatus: string, patch: string): Staged[];
}
interface WorktreeDeps { gitFreeEnv(): NodeJS.ProcessEnv }
const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TOOLS = join(REPO, 'tools');
const G = (await import(pathToFileURL(join(TOOLS, 'guard.mjs')).href)) as Guard;
const W = (await import(pathToFileURL(join(TOOLS, 'worktree-deps.mjs')).href)) as WorktreeDeps;

// Made up, and built from parts: 40 characters as a generator would write them.
const RANDOM = ['q7Zr2Lx9', 'Vb4TnK8w', 'Hs3Ye6Uc', 'Jm5Pd1Af', 'Xg0RtW2z'].join('');
/** A future build written the old way, built from parts so this file's own lines do not write one. */
const V = (n: number): string => 'V' + String(n);
const file = (path: string, lines: string[] = [], status = 'M'): Staged => ({ status, path, added: lines.map((text, i) => ({ n: i + 1, text })) });

describe('a file that holds a secret', () => {
  test('is refused by its name', () => {
    for (const p of ['backend/.env', '.env', 'backend/.env.local', 'backend/.env.production', '.npmrc', 'frontends/native/.npmrc',
      'AuthKey_ABC.p8', 'dist.p12', 'server.pem', 'id.key', 'The_Asylum.mobileprovision', 'ci.keychain', 'ci.keychain-db',
      'frontends/app/build.json']) {
      assert.notEqual(G.secretFile(p), null, p);
    }
  });
  test('the example file, with its placeholders, and ordinary files are not', () => {
    for (const p of ['backend/.env.example', 'tests/unit/keys.test.ts', 'docs/decisions/keyboard.md', 'core/src/engine/state-keys.ts', 'frontends/native/app.config.js', 'tools/environment.mjs']) {
      assert.equal(G.secretFile(p), null, p);
    }
  });
});

describe('a line that reads as a credential', () => {
  test('a private key block, the known token shapes, and a URL with a password in it', () => {
    const lines = [
      '-----BEGIN ' + 'PRIVATE KEY-----',
      '-----BEGIN RSA ' + 'PRIVATE KEY-----',
      'aws = AK' + 'IA' + 'IOSFODNN7EXAMPLE',
      'gh' + 'p_' + RANDOM,
      'github_' + 'pat_' + RANDOM,
      's' + 'k-' + RANDOM,
      'xo' + 'xb-' + '1234567890-abcdefghij',
      'AI' + 'za' + RANDOM.slice(0, 35),
      'ey' + 'J' + RANDOM.slice(0, 20) + '.ey' + 'J' + RANDOM.slice(0, 20) + '.' + RANDOM.slice(0, 12),
      'DATABASE_URL=postgres://ia_admin:' + RANDOM.slice(0, 16) + '@db.example.com:5432/ia',
    ];
    for (const l of lines) assert.notEqual(G.secretInLine(l), null, l.slice(0, 24));
  });

  test('a key, a token, a secret or a password set to a long random value, however it is written', () => {
    const lines = [
      'const apiKey = "' + RANDOM + '";',
      "  api_key: '" + RANDOM + "',",
      'ASC_API_KEY=' + RANDOM,
      '"client_secret": "' + RANDOM + '"',
      'ADMIN_PASSWORD=' + RANDOM,
      'export const AUTH_TOKEN = `' + RANDOM + '`;',
      'access-key = ' + RANDOM,
    ];
    for (const l of lines) assert.match(String(G.secretInLine(l)), /set to a long random value/, l.slice(0, 24));
  });

  test('what the repo carries on purpose is not one', () => {
    const lines = [
      'const privateKey = process.env.ASC_KEY_P8;',                       // code that reads the secret from the environment
      'ADMIN_PASSWORD=asylum',                                            // the local dev login
      'ADMIN_PASSWORD=<set in Heroku>',
      'password: ${{ secrets.IOS_DIST_P12_PASSWORD }}',
      'const token = "secret";',                                          // a test's obvious fake
      'DATABASE_URL=postgres://user:pass@localhost:5432/ia',              // .env.example's placeholder
      'DATABASE_URL=postgres://USER:PASSWORD@host/db',
      'access_key: 0c3f2a1b-7d4e-4f6a-9b8c-1d2e3f4a5b6c',                 // a UUID: the bug form's public key, a scratch path
      'key: native-proved-e1-58dd8815c4c2ae2f9bf81c76d48a3e43136e345f77dc8f4fb018a7995f80a692-2026-W51', // a cache key
      "const digest = '" + 'a3f5'.repeat(16) + "';",                      // a program digest
      'const exKey = exStoreKey(item.name, item.equipment);',
      'Every secret is an environment variable. The token is never printed.',
      'https://github.com/BIGYERR/TheBig6V2.git',
    ];
    for (const l of lines) assert.equal(G.secretInLine(l), null, l);
  });

  test('the entropy that tells a generated value from a word', () => {
    assert.ok(G.entropy(RANDOM) > 4.5);
    assert.ok(G.entropy('aaaaaaaaaaaaaaaaaaaaaaaa') < 0.1);
    assert.equal(G.entropy('abab'), 1);
  });
});

describe('a future release written as V<N>', () => {
  test('the last integer build is 239: every later number is refused', () => {
    assert.equal(G.LAST_INTEGER_BUILD, 239);
    for (const n of [240, 241, 262, 300, 999, 1000]) {
      assert.equal(G.futureV('the rest sheet ships in ' + V(n) + ' next'), V(n));
      assert.equal(G.futureV('`' + V(n) + '`'), V(n), 'backticks are how a doc would write one');
      assert.equal(G.futureV('tests/unit/' + V(n) + '_rest.test.ts'), V(n));
    }
  });
  test('the past keeps its names, and the dotted form is not a V<N>', () => {
    for (const t of ['V1 to V239 keep their tags', 'Post-V239', 'V238 went red', 'v0.240.0', 'V0.240.0', 'tag v1.4.1', 'D240', 'IP' + V(240), 'V2', 'V24', 'N' + V(240) + 'x', 'a.' + V(240)]) {
      assert.equal(G.futureV(t), null, t);
    }
  });
  test('a line that quotes the defect, as PRIORITY 1 does, may', () => {
    assert.equal(G.futureV('the build once called "' + V(240) + '" is `v0.240.0`'), null);
    assert.equal(G.futureV("for (const bad of ['" + V(240) + "', 'v240'])"), null);
    assert.equal(G.futureV('"' + V(240) + '" and then ' + V(241)), V(241), 'a quoted one does not excuse the next');
  });
});

describe('a feature file named for a version', () => {
  test('is seen in the tests, the snapshots, the measure scripts and the decisions', () => {
    for (const p of ['tests/unit/v0.241.0_rest.test.ts', 'tests/measure/v1.4.1_ci-speed.md', 'tests/integration/rest-0.240.0.test.ts',
      'tests/snapshots/v1.2.0/program.json', 'docs/decisions/v1.5.0.md', 'tests/measure/v241_rulings/note.md', 'tests/sweeps/program_1.4.1.test.ts']) {
      assert.equal(G.versionedName(p), true, p);
    }
  });
  test('a file named for its feature is not, nor is one outside those folders', () => {
    for (const p of ['tests/unit/rest-timer.test.ts', 'tests/measure/ci-speed_after.md', 'docs/decisions/testflight.md', 'tests/unit/ios-15-floor.test.ts',
      'tests/snapshots/walks/unit-native-deck.json', 'core/src/version.ts', 'docs/playbook/v1.0.0-notes.md', 'tests/unit/semver.test.ts', 'tests/measure/d228_d232.md']) {
      assert.equal(G.versionedName(p), false, p);
    }
  });
});

describe('what a commit may stage', () => {
  const clean = [file('core/src/engine/engine-c.ts', ['  const reps = 5;']), file('tests/unit/rest-timer.test.ts', ["test('rests 90 s', () => {});"], 'A')];

  test('an ordinary commit passes', () => {
    assert.deepEqual(G.judgeStaged({ files: clean }), []);
  });

  test('a secret is refused with its file and line, and the same commit without it passes', () => {
    const bad = [...clean, file('backend/server/config.ts', ['const port = 3000;', 'const apiKey = "' + RANDOM + '";'])];
    const out = G.judgeStaged({ files: bad });
    assert.equal(out.length, 1);
    assert.match(out[0]!, /^backend\/server\/config\.ts:2: a apikey set to a long random value; unstage it, commit nothing, and tell Mario the file and line$/);
    assert.deepEqual(G.judgeStaged({ files: [...clean, file('backend/server/config.ts', ['const port = 3000;', 'const apiKey = process.env.API_KEY;'])] }), []);
  });

  test('a file named like a secret is refused, unless the commit removes it', () => {
    assert.match(G.judgeStaged({ files: [file('backend/.env', ['PORT=3000'], 'A')] })[0]!, /^backend\/\.env: an environment file/);
    assert.deepEqual(G.judgeStaged({ files: [file('backend/.env', [], 'D')] }), []);
  });

  test('a future V<N> is refused in a line and in a name, with the dotted form to write', () => {
    const out = G.judgeStaged({ files: [file('IRON_ASYLUM_HANDOFF_1_1.md', ['- next: ' + V(241) + ' ships the rest sheet']), file('tests/measure/' + V(241) + '_note.md', ['a note'], 'A')] });
    assert.equal(out.length, 3);
    assert.equal(out[0], 'IRON_ASYLUM_HANDOFF_1_1.md:1: ' + V(241) + ' names a release after V239; write it v<MAJOR.MINOR.PATCH> (v0.241.0 if that is the build meant)');
    assert.ok(out[1]!.startsWith('tests/measure/' + V(241) + '_note.md: its name writes ' + V(241)));
    assert.ok(out[2]!.startsWith('tests/measure/' + V(241) + '_note.md: a new feature file named for a version'));
    assert.deepEqual(G.judgeStaged({ files: [file('IRON_ASYLUM_HANDOFF_1_1.md', ['- next: v0.241.0 ships the rest sheet'])] }), []);
  });

  test('a new feature file named for a version is refused; one that was already there may change', () => {
    assert.match(G.judgeStaged({ files: [file('tests/unit/v1.5.0_watch.test.ts', ['x'], 'A')] })[0]!, /a new feature file named for a version; name it for its feature$/);
    assert.deepEqual(G.judgeStaged({ files: [file('tests/measure/v0.240.0_rulings/measure_restsheet_m5.md', ['a line'], 'M')] }), []);
  });

  test('any change to the frozen index.html is refused, even its removal', () => {
    for (const status of ['M', 'D', 'A']) {
      assert.deepEqual(G.judgeStaged({ files: [file('index.html', ['<p>x</p>'], status)] }), ['index.html: the old page is frozen at 1.1.2 and is never edited (git restore --staged index.html)']);
    }
    assert.deepEqual(G.judgeStaged({ files: [file('frontends/dist/index.html', ['<p>x</p>'])] }), [], "another folder's page is not the old page");
  });

  test('a D-code the registry issues travels with a decision file that holds it', () => {
    const files = [file('IRON_ASYLUM_HANDOFF_1_1.md', ['- **D-CODE REGISTRY: highest assigned = D351.**'])];
    const out = G.judgeStaged({ files, registry: { before: 349, after: 351, held: (d) => d === 350 } });
    assert.deepEqual(out, ['IRON_ASYLUM_HANDOFF_1_1.md: the registry issues D351 and no file under docs/decisions/ holds it; a D-code travels with its decision file, in one commit']);
    assert.deepEqual(G.judgeStaged({ files, registry: { before: 349, after: 351, held: () => true } }), []);
    assert.deepEqual(G.judgeStaged({ files, registry: { before: 349, after: 349, held: () => false } }), [], 'a commit that issues none asks for none');
  });

  test('a version or a D-code another branch already holds is refused, and says who holds it', () => {
    const others: Row[] = [{ ref: 'origin/dev', dcode: 349, version: '1.4.1' }, { ref: 'chat/swipe-deck', dcode: 350, version: '1.4.2' }];
    const v = G.judgeStaged({ files: clean, claims: { version: { before: '1.4.1', after: '1.4.2' }, others } });
    assert.deepEqual(v, ['core/src/version.ts: 1.4.2 is taken: chat/swipe-deck holds 1.4.2; take the next number of the class Mario picked (node tools/claims.mjs)']);
    assert.deepEqual(G.judgeStaged({ files: clean, claims: { version: { before: '1.4.1', after: '1.4.3' }, others } }), []);
    const d = G.judgeStaged({ files: clean, registry: { before: 349, after: 350, held: () => true }, claims: { version: { before: '1.4.1', after: '1.4.1' }, others } });
    assert.deepEqual(d, ['IRON_ASYLUM_HANDOFF_1_1.md: D350 to D350 overlap chat/swipe-deck, which holds up to D350; read the next free D-code (node tools/claims.mjs)']);
    assert.deepEqual(G.judgeStaged({ files: clean, registry: { before: 349, after: 350, held: () => true }, claims: { version: { before: '1.4.1', after: '1.4.1' }, others: [others[0]!] } }), []);
    assert.deepEqual(G.judgeStaged({ files: clean, claims: { version: { before: '1.4.1', after: '1.4.1' }, others } }), [], 'a commit that moves neither is not asked');
  });
  test('a new ruling under a D-code a decision file already holds, or another branch holds, is refused', () => {
    // Post-v1.4.1: the registry stayed at D349 while chat/paused-run issued D353 and D354, so claims handed out D353 again.
    const ruling = (code: number) => [file('docs/decisions/this-week.md', ['## D' + code + ' P-PHASEPLAN: the pill reads the plan'])];
    const held = { held: (d: number) => d === 353 || d === 354 };
    assert.deepEqual(G.judgeStaged({ files: ruling(353), rulings: held }), [
      'docs/decisions/this-week.md:1: D353 is taken: a decision file already holds its ruling; read the next free D-code (node tools/claims.mjs)',
    ]);
    assert.deepEqual(G.judgeStaged({ files: ruling(355), rulings: held }), []);
    const amend = [file('docs/decisions/watch-import.md', ['## D354 Amendment 3: a third layer'])];
    assert.deepEqual(G.judgeStaged({ files: amend, rulings: held }), [], 'an amendment heading names a ruling, it issues none');
    const others: Row[] = [{ ref: 'chat/iron-blue', dcode: 356, version: '1.4.1' }];
    assert.deepEqual(G.judgeStaged({ files: ruling(355), rulings: held, claims: { version: { before: '1.5.0', after: '1.5.0' }, others } }), [
      'docs/decisions/this-week.md:1: D355 overlaps chat/iron-blue, which holds up to D356; read the next free D-code (node tools/claims.mjs)',
    ]);
    assert.deepEqual(G.judgeStaged({ files: ruling(357), rulings: held, claims: { version: { before: '1.5.0', after: '1.5.0' }, others } }), []);
  });
});

describe('what a commit message may say', () => {
  const same = { before: '1.4.1', after: '1.4.1' };
  const moved = { before: '1.4.1', after: '1.4.2' };

  test('a release commit names the version it moves to', () => {
    assert.deepEqual(G.judgeMessage({ message: 'v1.4.2: the watch pick keeps its place\n\nChat: all-watches\n', version: moved, golden: [] }), []);
    for (const subject of ['tests: Post-v1.4.1 a pass', 'v1.4.1: the watch pick', 'v1.5.0: the watch pick', 'the watch pick', 'V1.4.2: the watch pick', 'v1.4.2 the watch pick']) {
      assert.deepEqual(G.judgeMessage({ message: subject + '\n', version: moved, golden: [] }),
        ['the commit moves core\'s version to 1.4.2, so its subject starts "v1.4.2: <one line>"'], subject);
    }
  });

  test('a pass that ships no version does not name one as its own', () => {
    assert.deepEqual(G.judgeMessage({ message: 'tests: Post-v1.4.1 the commit guard\n', version: same, golden: [] }), []);
    assert.deepEqual(G.judgeMessage({ message: 'docs: Post-v1.4.1 the rules inventory\n', version: same, golden: [] }), []);
    assert.deepEqual(G.judgeMessage({ message: 'v1.4.2: a pass that moved nothing\n', version: same, golden: [] }),
      ['the subject names v1.4.2 and core/src/version.ts does not move in this commit; a pass that ships no version is "tests: Post-v1.4.1 <one line>" (or docs:)']);
  });

  test('a release commit made again over itself keeps its subject; a second commit under the same number does not', () => {
    assert.deepEqual(G.judgeMessage({ message: 'v1.4.1: Change watch, reworded\n', version: same, headSubject: 'v1.4.1: Change watch on the Checklist', golden: [] }), []);
    assert.equal(G.judgeMessage({ message: 'v1.4.1: Change watch, reworded\n', version: same, headSubject: 'tests: Post-v1.4.1 a pass', golden: [] }).length, 1);
    assert.equal(G.judgeMessage({ message: 'v1.4.2: another\n', version: same, headSubject: 'v1.4.1: Change watch on the Checklist', golden: [] }).length, 1);
  });

  test('a future V<N> in the message is refused; git\'s own subjects are left alone', () => {
    assert.deepEqual(G.judgeMessage({ message: 'docs: Post-v1.4.1 the queue for ' + V(241) + '\n', version: same, golden: [] }), ['the message writes ' + V(241) + '; a release after V239 is v<MAJOR.MINOR.PATCH>']);
    assert.deepEqual(G.judgeMessage({ message: 'Merge branch \'dev\' into chat/x\n', version: moved, golden: [] }), []);
    assert.deepEqual(G.judgeMessage({ message: 'Revert "v1.4.2: the watch pick"\n', version: same, golden: [] }), []);
  });

  test('a golden file changes only with its ruling named, or with the reason written', () => {
    const golden = ['tests/snapshots/program-output.json', 'tests/snapshots/program-output-lattice.json'];
    const refused = G.judgeMessage({ message: 'tests: Post-v1.4.1 the golden files regenerated\n', version: same, golden });
    assert.equal(refused.length, 1);
    assert.match(refused[0]!, /^2 golden file\(s\) change \(tests\/snapshots\/program-output\.json, tests\/snapshots\/program-output-lattice\.json\) and the message names no ruling/);
    assert.deepEqual(G.judgeMessage({ message: 'v1.4.2: the long run day lifts lighter (D350)\n', version: moved, golden }), []);
    assert.deepEqual(G.judgeMessage({ message: 'tests: Post-v1.4.1 the stored-state record holds a day\'s parts\n\nGolden: the record gains one history, no stored value moves\n', version: same, golden }), []);
    assert.equal(G.judgeMessage({ message: 'tests: Post-v1.4.1 regenerated\n\nGolden: x\n', version: same, golden }).length, 1, 'a reason is a sentence, not a mark');
    assert.deepEqual(G.judgeMessage({ message: 'tests: Post-v1.4.1 a pass\n', version: same, golden: [] }), [], 'a commit that changes none is not asked');
  });
});

describe('the staged diff as git prints it', () => {
  test('every file with its status, and every added line with its number', () => {
    const names = ['M', 'core/a.ts', 'A', 'docs/new file.md', 'D', 'gone.txt', 'R100', 'old.ts', 'tests/unit/new.test.ts'].join('\0') + '\0';
    const patch = [
      'diff --git a/core/a.ts b/core/a.ts', 'index 111..222 100644', '--- a/core/a.ts', '+++ b/core/a.ts',
      '@@ -3 +3,2 @@ function x() {', '-  old', '+  first', '+  second', '@@ -40,0 +42 @@', '+  third',
      'diff --git a/docs/new file.md b/docs/new file.md', 'new file mode 100644', '--- /dev/null', '+++ b/docs/new file.md\t',
      '@@ -0,0 +1,2 @@', '+# Title', '+++ a line that starts with two pluses',
      'diff --git a/gone.txt b/gone.txt', '--- a/gone.txt', '+++ /dev/null', '@@ -1 +0,0 @@', '-bye',
    ].join('\n');
    assert.deepEqual(G.readStaged(names, patch), [
      { status: 'M', path: 'core/a.ts', added: [{ n: 3, text: '  first' }, { n: 4, text: '  second' }, { n: 42, text: '  third' }] },
      { status: 'A', path: 'docs/new file.md', added: [{ n: 1, text: '# Title' }, { n: 2, text: '++ a line that starts with two pluses' }] },
      { status: 'D', path: 'gone.txt', added: [] },
      { status: 'R', path: 'tests/unit/new.test.ts', added: [] },
    ]);
  });
});

describe('the guard on a real repository', () => {
  const run = (repo: string, ...args: string[]) => spawnSync('node', [join(TOOLS, 'guard.mjs'), ...args, '--repo', repo], { encoding: 'utf8', env: W.gitFreeEnv() });

  test('a commit is refused for what it stages and for what it says, and passes when both are put right', () => {
    const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'ia-guard-')));
    try {
      const repo = join(tmp, 'repo');
      mkdirSync(join(repo, 'core', 'src'), { recursive: true });
      mkdirSync(join(repo, 'docs', 'decisions'), { recursive: true });
      mkdirSync(join(repo, 'tests', 'snapshots'), { recursive: true });
      // The pre-commit hook runs this with git's GIT_* variables set (its index file); the temp repository is its own.
      const git = (...a: string[]) => execFileSync('git', ['-C', repo, ...a], { stdio: 'pipe', env: W.gitFreeEnv() });
      const write = (path: string, text: string) => writeFileSync(join(repo, path), text);
      // A record that agrees with itself: the header names the version, one digest line carries it.
      const registry = (d: number, v = '1.4.1') => `- **Working file:** \`core/src/version.ts\` — **v${v}**\n`
        + `- **D-CODE REGISTRY (read before issuing any D-code): highest assigned = D${d}. Next free = D${d + 1}.**\n`
        + `- **v${v}** — the build\n`;
      const version = (v: string) => `export const VERSION = '${v}';\n`;
      const PAGE = '<meta name="ia-version" content="1.1.2">\n<p>frozen</p>\n';
      git('init', '-q', '-b', 'dev');
      write('IRON_ASYLUM_HANDOFF_1_1.md', registry(349));
      write('core/src/version.ts', version('1.4.1'));
      write('tests/snapshots/program-output.json', '{"digest":"one"}\n');
      write('index.html', PAGE);
      git('add', '-A');
      git('-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', 'v1.4.1: the start');
      git('checkout', '-q', '-b', 'chat/other');
      write('core/src/version.ts', version('1.4.2'));
      git('add', '-A');
      git('-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', 'v1.4.2: another chat');
      git('checkout', '-q', 'dev');
      git('checkout', '-q', '-b', 'chat/mine');

      // Nothing staged that breaks a rule.
      write('notes.md', 'a plain note\n');
      git('add', 'notes.md');
      assert.equal(run(repo, '--staged').status, 0);

      // Each fault, one at a time: the guard fires, names it, and passes again when it is taken out.
      const fault = (path: string, text: string, said: RegExp, restore: string | null) => {
        write(path, text);
        git('add', path);
        const r = run(repo, '--staged');
        assert.equal(r.status, 1, path);
        assert.match(r.stderr, /^guard: refused, the staged files:/);
        assert.match(r.stderr, said);
        if (restore === null) git('rm', '-q', '--cached', path); else { write(path, restore); git('add', path); }
        assert.equal(run(repo, '--staged').status, 0, path + ' put right');
      };
      fault('config.ts', 'const port = 1;\nconst apiKey = "' + RANDOM + '";\n', /config\.ts:2: a apikey set to a long random value/, null);
      fault('.env', 'PORT=1\n', /\.env: an environment file/, null);
      fault('notes.md', 'next: ' + V(241) + '\n', new RegExp('notes\\.md:1: ' + V(241) + ' names a release after V239'), 'a plain note\n');
      fault('index.html', PAGE + '<p>edited</p>\n', /index\.html: the old page is frozen/, PAGE);
      fault('IRON_ASYLUM_HANDOFF_1_1.md', registry(349, '1.4.2'), /the header claims v1\.4\.2 and core\/src\/version\.ts holds 1\.4\.1/, registry(349));
      fault('IRON_ASYLUM_HANDOFF_1_1.md', registry(349) + '- **v1.4.1** — written twice\n', /2 digest lines for v1\.4\.1/, registry(349));
      fault('index_v2.html', PAGE, /the repo root holds 2 HTML file\(s\) \(index\.html, index_v2\.html\)/, null);
      fault('IRON_ASYLUM_HANDOFF_1_1.md', registry(350), /the registry issues D350 and no file under docs\/decisions\/ holds it/, registry(349));
      fault('core/src/version.ts', version('1.4.2'), /1\.4\.2 is taken: chat\/other holds 1\.4\.2/, version('1.4.1'));

      // A D-code with its decision file, and a version nobody holds, go through.
      write('IRON_ASYLUM_HANDOFF_1_1.md', registry(350, '1.4.3'));
      write('docs/decisions/watch.md', '## D350\nthe ruling\n');
      write('core/src/version.ts', version('1.4.3'));
      git('add', 'IRON_ASYLUM_HANDOFF_1_1.md', 'docs/decisions/watch.md', 'core/src/version.ts');
      assert.equal(run(repo, '--staged').status, 0);

      // The message: the version it moves to, and the ruling that moves a golden file.
      const msg = join(tmp, 'MSG');
      const say = (text: string) => { writeFileSync(msg, text); return run(repo, '--message', msg); };
      assert.equal(say('v1.4.3: the watch pick (D350)\n').status, 0);
      const wrong = say('tests: Post-v1.4.1 the watch pick\n');
      assert.equal(wrong.status, 1);
      assert.match(wrong.stderr, /guard: refused, the commit message:\n {2}the commit moves core's version to 1\.4\.3, so its subject starts "v1\.4\.3: <one line>"/);
      write('tests/snapshots/program-output.json', '{"digest":"two"}\n');
      git('add', 'tests/snapshots/program-output.json');
      assert.match(say('v1.4.3: the watch pick\n').stderr, /1 golden file\(s\) change \(tests\/snapshots\/program-output\.json\) and the message names no ruling/);
      assert.equal(say('v1.4.3: the watch pick (D350)\n').status, 0);
      write('tests/snapshots/new-record.json', '{}\n');
      git('add', 'tests/snapshots/new-record.json');
      git('restore', '--staged', '--worktree', 'tests/snapshots/program-output.json');
      assert.equal(say('v1.4.3: the watch pick\n').status, 0, 'a golden file a commit adds needs no ruling named');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('the hooks that run it', () => {
  const hook = (name: string) => readFileSync(join(REPO, '.githooks', name), 'utf8');

  test('pre-commit reads the staged files with the guard before the 60-second check', () => {
    const h = hook('pre-commit');
    const guard = h.indexOf('if [ -f "$root/tools/guard.mjs" ]; then node "$root/tools/guard.mjs" --staged || exit 1; fi');
    const check = h.indexOf('exec node "$root/tools/check.mjs" --staged');
    assert.ok(guard > 0 && check > guard, 'the guard runs first, and a refusal ends the commit');
  });

  test('commit-msg hands the message to the guard, and git can run it', () => {
    assert.ok(hook('commit-msg').includes('exec node "$root/tools/guard.mjs" --message "$1"'));
    assert.notEqual(statSync(join(REPO, '.githooks', 'commit-msg')).mode & 0o111, 0, 'the hook is executable');
  });

  test('a worktree from before the guard is let through, not refused for a file it does not have', () => {
    // core.hooksPath set to a full path runs the main checkout's hooks in every worktree: found when this pass's own
    // commit went unread by a hook that was not yet on dev.
    assert.ok(hook('pre-commit').includes('if [ -f "$root/tools/guard.mjs" ]; then'));
    const m = hook('commit-msg');
    assert.ok(m.indexOf('[ -f "$root/tools/guard.mjs" ] || exit 0') > 0 && m.indexOf('[ -f "$root/tools/guard.mjs" ] || exit 0') < m.indexOf('exec node'));
  });

  test('nothing turns the guard off', () => {
    const g = readFileSync(join(TOOLS, 'guard.mjs'), 'utf8');
    assert.equal(/process\.env\.IA_[A-Z_]*(SKIP|OFF|NO)/.test(g), false);
  });
});
