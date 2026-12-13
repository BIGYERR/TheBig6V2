// native-cardio-sheet: the tests of tests/unit/native-cardio-sheet.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';

const NATIVE = join(REPO, 'frontends/native/src');

describe('native cardio sheet: the models are today\'s files', () => {
  for (const [f, from] of [['day-detail/cardio-sheet-model.ts', 'day-detail/cardio-sheet-model.ts']] as const) {
    test(f + ' in frontends/native is frontends/app\'s, byte for byte', () => {
      const today = readFileSync(join(REPO, 'frontends/app/src/app/screens', from));
      const copy = readFileSync(join(NATIVE, f));
      assert.ok(today.length > 2000);
      assert.ok(copy.equals(today), f + ' differs from today\'s: copy it again (cp), never edit the copy');
    });
  }
});

describe('native rest timer: there is none (D295 P-ISLANDONLY)', () => {
  test('the page keeps its own floating timer, which a web page needs (the PWA has no Dynamic Island)', () => {
    const page = readFileSync(join(REPO, 'frontends/app/src/legacy/src/js/rest-timer.ts'), 'utf8');
    assert.ok(page.includes('function _rtInit('), 'the page\'s timer is still wired');
    assert.ok(existsSync(join(REPO, 'frontends/app/src/app/screens/rest-timer/rest-timer-model.ts')), 'and today\'s iOS app keeps its own');
  });
});
