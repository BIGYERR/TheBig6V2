// native-progress: the tests of tests/unit/native-progress.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';

const NATIVE = join(REPO, 'frontends/native/src');
const TODAY = join(REPO, 'frontends/app/src/app/screens/progress');
const read = (f: string): string => readFileSync(join(NATIVE, f), 'utf8');

describe('native progress: the models are today\'s files', () => {
  for (const f of ['progress-model.ts', 'program-chips-model.ts', 'charts/dot-chart-model.ts', 'charts/chart-card-model.ts', 'charts/run-charts-model.ts', 'charts/ledger-model.ts']) {
    test(f + ' in frontends/native is frontends/app\'s, byte for byte', () => {
      const today = readFileSync(join(TODAY, f));
      const copy = readFileSync(join(NATIVE, 'progress', f));
      assert.ok(today.length > 1500);
      assert.ok(copy.equals(today), f + ' differs from today\'s: copy it again (cp), never edit the copy');
    });
  }
});

describe('native progress: the screen\'s words and wiring', () => {
  const screen = read('progress/Progress.tsx'), cards = read('progress/ChartCards.tsx');
  const today = readFileSync(join(TODAY, 'progress-screen.ts'), 'utf8') + readFileSync(join(TODAY, 'program-chips.ts'), 'utf8') + readFileSync(join(TODAY, 'charts/ledger-cards.ts'), 'utf8') + readFileSync(join(TODAY, 'charts/dot-chart.ts'), 'utf8');
  test('every sentence on the screen is today\'s, word for word', () => {
    for (const words of [
      'No data yet', 'Start logging your sessions and your progress will appear here as dotted line charts.', 'Log sessions to see progress charts, exercise history, and your training journal here.',
      'This program is archived — history only.', 'Delete Forever', 'Other programs are using these loads as starting points — those will go blank.', 'Delete this program forever',
      'Optional — estimate a one-rep max from any recent set, just for your own records. Your training still runs on RPE.', 'e.g. 185', 'e.g. 5',
      'ready to move up', ' across these lifts this block. Hit the top of the range on every set, then add weight and start back at the bottom.', 'Add weight', 'Total logged: ', ' · Peak week: ',
    ]) {
      assert.ok(today.includes(words), 'today\'s screen says: ' + words);
      assert.ok((screen + cards).includes(words), 'the Expo screen says: ' + words);
    }
    for (const words of ["'This erases all logs, weights, and history for “' + b.name + '”. It cannot be undone.'", '>Restore</Text>', '>Cancel</Text>', "{'Week ' + wk.week}", '>Weight</Text>', '>Reps</Text>', "' Session Journal'", "' 1RM Estimator'", "{r.toGo + ' to go'}", "{'Opened at '}", '>Progress</Text>', '>The Asylum</Text>']) {
      assert.ok((screen + cards).includes(words), 'the Expo screen holds: ' + words);
    }
    assert.ok(read('progress/progress-screen.ts').includes("rest: ' — for your reference; the app coaches by RPE.'") && today.includes('— for your reference; the app coaches by RPE.'));
  });
});
