// native-session-sheet: the tests of tests/unit/native-session-sheet.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';
const NATIVE = join(REPO, 'frontends/native/src');

describe('native session sheet: the models are today\'s files', () => {
  // The Expo app draws the sheet from copies of the Angular sheet's models. A copy can drift, so each is held equal
  // to the byte: a change to today's turns this red until the copy is made again.
  for (const f of ['day-detail-model.ts', 'session-log-model.ts', 'cardio-fields-model.ts', 'cardio-card-model.ts', 'sheet-marks-model.ts']) {
    test(f + ' in frontends/native is frontends/app\'s, byte for byte', () => {
      const today = readFileSync(join(REPO, 'frontends/app/src/app/screens/day-detail', f));
      const copy = readFileSync(join(NATIVE, 'day-detail', f));
      assert.ok(today.length > 2000);
      assert.ok(copy.equals(today), f + ' differs from today\'s: copy it again (cp), never edit the copy');
    });
  }
  test('add-sheet-model.ts in frontends/native is frontends/app\'s, byte for byte', () => {
    const today = readFileSync(join(REPO, 'frontends/app/src/app/screens/add-sheet/add-sheet-model.ts'));
    const copy = readFileSync(join(NATIVE, 'add-sheet/add-sheet-model.ts'));
    assert.ok(today.length > 2000);
    assert.ok(copy.equals(today), 'add-sheet-model.ts differs from today\'s: copy it again (cp), never edit the copy');
  });
});
