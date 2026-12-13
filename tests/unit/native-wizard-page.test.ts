// native-wizard: the tests of tests/unit/native-wizard.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or a table of the Expo app's readers, equal to
// today's own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';
import {
  PACE_IMPROVE, SWIM_GOAL_DIST,
} from '../../frontends/native/src/wizard/wizard-readers.ts';

process.env['TZ'] = 'America/New_York';
const NATIVE = join(REPO, 'frontends/native/src');
const TODAY = join(REPO, 'frontends/app/src/app/screens/wizard');

describe('native wizard: today\'s own models, to the byte', () => {
  for (const f of ['wizard-model.ts', 'cardio-goal-model.ts']) {
    test(f + ' in frontends/native is frontends/app\'s, byte for byte', () => {
      const today = readFileSync(join(TODAY, f));
      assert.ok(today.length > 10000, 'today\'s file was read: ' + today.length + ' bytes');
      assert.ok(today.equals(readFileSync(join(NATIVE, 'wizard', f))));
    });
  }
});

describe('native wizard: the cardio goals\' taps and repaints (the second session)', () => {

  test('the readers\' two tables are the page\'s', () => {
    assert.deepEqual(SWIM_GOAL_DIST, { swim_500_time: 500, swim_100_time: 100 });
    assert.deepEqual(PACE_IMPROVE, { beginner: 3, intermediate: 3, advanced: 2 });
    const page = readFileSync(join(REPO, 'frontends/app/src/legacy/src/js/wizard.ts'), 'utf8');
    assert.ok(page.includes('const SWIM_GOAL_DIST: Record<string, any> = { swim_500_time: 500, swim_100_time: 100 };'));
    assert.ok(readFileSync(join(REPO, 'core/src/engine/nrc-race-bike-swim.ts'), 'utf8').includes('const PACE_IMPROVE: Record<string, number> = {beginner:3, intermediate:3, advanced:2};'));
  });
});
