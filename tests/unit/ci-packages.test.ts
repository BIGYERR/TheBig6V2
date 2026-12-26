// What the tests read of the Expo app imports none of its packages (Post-v1.10.0).
//
// CI's tests job installs the packages of tests/ alone. A file of the app that the tests reach, by a type import too,
// and that imports react or any other package type-checks on a Mac, where the app's packages are installed beside it,
// and fails there. So the files are the type check's own list, and each is read for what it imports. The second test guards
// behaviour that must not change: it shows the reading fire.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const TESTS = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The packages a source imports, a type import and a re-export among them; the app's own files, core and Node's are none. */
function packagesOf(source: string): string[] {
  const found = ts.preProcessFile(source, true, true).importedFiles.map((f) => f.fileName);
  return [...new Set(found.filter((f) => !/^(\.|node:|@ia\/core($|\/))/.test(f)))];
}

describe('the packages CI has', () => {
  test('no file of the app that the tests reach imports a package of the app\'s', () => {
    const listed = execFileSync(process.execPath, [join(TESTS, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', TESTS, '--listFilesOnly'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const app = listed.split('\n').filter((f) => f.includes('/frontends/native/') && !f.includes('/node_modules/'));
    assert.ok(app.length >= 50, 'the type check reads ' + app.length + ' files of the app');
    const wrong = app.map((f) => [f.split('/frontends/native/')[1], packagesOf(readFileSync(f, 'utf8'))] as const).filter(([, p]) => p.length);
    assert.deepEqual(wrong, [], 'CI\'s tests job has none of these packages: move what the tests need into a file that imports none');
  }, 30_000);

  test('the reading fires on each way a package is imported, and on nothing else', () => {
    assert.deepEqual(packagesOf([
      "import { useState } from 'react';", "import type { ViewStyle } from 'react-native';", "import 'expo-sqlite';",
      'import {\n  A,\n  B,\n} from "@scope/many";', "export { x } from 'again';", "const y = require('needed');", "await import('later');",
    ].join('\n')), ['react', 'react-native', 'expo-sqlite', '@scope/many', 'again', 'needed', 'later']);
    assert.deepEqual(packagesOf([
      "import { a } from './near';", "import type { b } from '../far';", "import { c } from '@ia/core';", "import { d } from '@ia/core/engine/x.ts';", "import { e } from 'node:fs';", "export const word = 'react';",
    ].join('\n')), []);
  });
});
