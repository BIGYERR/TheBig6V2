// native-deck-swap: the tests of tests/unit/native-deck-swap.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';
// D177's own case (tests/integration/swaps.test.ts types the same by hand): a wave Main at 4×3 swapped onto a goblet
// squat, whose load runs out before three reps do, moves to the goblet squat's 8 to 12.
const BOX = 'Barbell box squat', GOB = 'Dumbbell goblet squat';

describe('native deck swap: the sheet\'s model is today\'s file', () => {
  test('swap-sheet-model.ts in frontends/native is frontends/app\'s, byte for byte', () => {
    const today = readFileSync(join(REPO, 'frontends/app/src/app/screens/swap-sheet/swap-sheet-model.ts'));
    const copy = readFileSync(join(REPO, 'frontends/native/src/swap-sheet/swap-sheet-model.ts'));
    assert.ok(today.length > 4000, 'today\'s model is there');
    assert.ok(today.equals(copy), 'the copy differs from today\'s swap-sheet-model.ts: copy it again');
  });
});
