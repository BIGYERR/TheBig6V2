// native-deck: the tests of tests/unit/native-deck.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';

describe('native deck: the two models are today\'s files', () => {
  // The Expo app draws from copies of the Angular deck's model and of the session sheet's card model, which the deck's
  // model stands on. A copy can drift, so each is held equal to the byte: a change to today's turns this red until
  // the copy is made again. The copies sit at the same two paths under src/, so the import between them is today's.
  for (const [f, from, to] of [
    ['deck-model.ts', 'frontends/app/src/app/screens/deck', 'frontends/native/src/deck'],
    ['session-sections-model.ts', 'frontends/app/src/app/screens/day-detail', 'frontends/native/src/day-detail'],
  ] as const) {
    test(f + ' in frontends/native is frontends/app\'s, byte for byte', () => {
      const today = readFileSync(join(REPO, from, f));
      const copy = readFileSync(join(REPO, to, f));
      assert.ok(today.length > 10000);
      assert.ok(copy.equals(today), f + ' differs from today\'s: copy it again (cp), never edit the copy');
    });
  }
});
