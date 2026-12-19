// A measure script runs with one command (Mario, Post-v1.4.1: a lesson becomes a check). The Expo app's imports
// carry no extension, which Metro and Vitest resolve and node does not, so a measure script that reaches the app's
// files stopped at the first of them unless it was started with a resolver a session had to remember
// (Post-v0.262.3). `npm run measure -- measure/<script>` in tests/ carries it.
//
// The first test is the change: the script was not there before. The second guards behaviour that must not change:
// the resolver was there already, and the command is worth nothing unless it keeps resolving.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TESTS = join(dirname(fileURLToPath(import.meta.url)), '..');
const RESOLVER = join(TESTS, 'measure', 'native-deck-popups_resolve.mjs');

describe('npm run measure', () => {
  test('is node with the resolver, so a script name is all that follows it', () => {
    const pkg = JSON.parse(readFileSync(join(TESTS, 'package.json'), 'utf8')) as { scripts: Record<string, string> };
    assert.equal(pkg.scripts.measure, 'node --no-warnings --import ./measure/native-deck-popups_resolve.mjs');
    assert.ok(existsSync(RESOLVER));
  });

  test('a script whose imports carry no extension runs with it, and stops without it', () => {
    const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'ia-measure-')));
    try {
      writeFileSync(join(tmp, 'screen.ts'), "export const drawn: string = 'the deck';\n");
      writeFileSync(join(tmp, 'script.ts'), "import { drawn } from './screen';\nconsole.log('read ' + drawn);\n");
      const withIt = spawnSync('node', ['--no-warnings', '--import', RESOLVER, join(tmp, 'script.ts')], { encoding: 'utf8' });
      assert.equal(withIt.status, 0, withIt.stderr);
      assert.equal(withIt.stdout.trim(), 'read the deck');
      const without = spawnSync('node', ['--no-warnings', join(tmp, 'script.ts')], { encoding: 'utf8' });
      assert.notEqual(without.status, 0, 'node alone does not resolve an import with no extension');
      assert.match(without.stderr, /ERR_MODULE_NOT_FOUND/);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
