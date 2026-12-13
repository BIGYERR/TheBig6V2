// native-change-sheet: the tests of tests/unit/native-change-sheet.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';

process.env['TZ'] = 'America/New_York';
const NATIVE = join(REPO, 'frontends/native/src');
const TODAY = join(REPO, 'frontends/app/src/app/screens');
const read = (f: string): string => readFileSync(join(NATIVE, f), 'utf8');

describe('native change sheet: the sheet\'s model is today\'s file', () => {
  test('change-sheet-model.ts in frontends/native is frontends/app\'s, byte for byte', () => {
    const today = readFileSync(join(TODAY, 'change-sheet', 'change-sheet-model.ts'));
    assert.ok(today.length > 5000, 'today\'s file was read');
    assert.ok(today.equals(readFileSync(join(NATIVE, 'change-sheet', 'change-sheet-model.ts'))));
  });
});

describe('native change sheet: the screens\' wiring', () => {
  const sheet = read('change-sheet/ChangeSheet.tsx');
  test('the sheet\'s own words are the Angular sheet\'s', () => {
    const today = readFileSync(join(TODAY, 'change-sheet', 'change-sheet.ts'), 'utf8');
    for (const w of ['What you’ll have', 'Where’s the problem', 'How bad is it', 'Apply change', 'Got it']) assert.ok(today.includes(w) && sheet.includes("'" + w + "'"), w);
  });
});
