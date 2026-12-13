// native-pop-ups: the tests of tests/unit/native-pop-ups.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';

describe('native pop-ups: the two models are today\'s files', () => {
  for (const [f, from, to] of [
    ['pop-up-model.ts', 'frontends/app/src/app/screens/pop-up', 'frontends/native/src/pop-up'],
    ['swap-nudge-model.ts', 'frontends/app/src/app/screens/swap-nudge', 'frontends/native/src/swap-nudge'],
  ] as const) {
    test(f + ' in frontends/native is frontends/app\'s, byte for byte', () => {
      const today = readFileSync(join(REPO, from, f)), copy = readFileSync(join(REPO, to, f));
      assert.ok(today.length > 500, 'today\'s file holds something');
      assert.ok(today.equals(copy), 'the copy differs from today\'s ' + f + ': copy it again');
    });
  }
});
