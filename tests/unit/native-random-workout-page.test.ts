// native-random-workout: the tests of tests/unit/native-random-workout.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';
import {
  RAND_WORDS,
} from '../../frontends/native/src/random-workout/random-screen.ts';
const NATIVE = join(REPO, 'frontends', 'native', 'src');
const strip = (t: string): string => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const read = (f: string): string => strip(readFileSync(join(NATIVE, f), 'utf8'));

describe('native Random Workout: the model and the pools are today\'s files', () => {
  test('random-workout-model.ts in frontends/native is frontends/app\'s, byte for byte', () => {
    const today = readFileSync(join(REPO, 'frontends/app/src/app/screens/random-workout/random-workout-model.ts')), copy = readFileSync(join(NATIVE, 'random-workout/random-workout-model.ts'));
    assert.ok(today.length > 500, 'today\'s file holds something');
    assert.ok(today.equals(copy), 'the copy differs from today\'s random-workout-model.ts: copy it again');
  });

  test('every line of the page\'s table stands in random-pools.ts as the page holds it', () => {
    const table = (file: string, first: string): string[] => {
      const lines = readFileSync(join(REPO, file), 'utf8').split('\n');
      const a = lines.findIndex((l) => l.startsWith(first)), b = lines.findIndex((l, i) => i > a && l === '};');
      assert.ok(a >= 0 && b > a, file + ': the table was not found');
      return lines.slice(a + 1, b);
    };
    const page = table('frontends/app/src/legacy/src/js/random-wildcard.ts', 'const RAND_POOLS'), copy = table('frontends/native/src/random-workout/random-pools.ts', 'export const RAND_POOLS');
    assert.equal(page.length, 159);
    assert.deepStrictEqual(copy, page, 'a workout changed on the page is copied into random-pools.ts again');
  });
});

describe('native Random Workout: which files write, and what the screens say', () => {
  const screen = read('random-workout/RandomWorkout.tsx'), view = read('random-workout/random-screen.ts'), writes = read('random-workout/random-writes.ts');
  const app = read('App.tsx'), weekScreen = read('this-week/ThisWeek.tsx');
  const sources = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sources(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));

  test('the words are today\'s: the Angular screen\'s template and the page\'s own', () => {
    const today = readFileSync(join(REPO, 'frontends/app/src/app/screens/random-workout/random-workout.ts'), 'utf8');
    const page = readFileSync(join(REPO, 'frontends/app/src/legacy/src/js/random-wildcard.ts'), 'utf8');
    assert.deepStrictEqual(RAND_WORDS, {
      back: '← Back', reset: '↺ Reset', again: 'Tap again', resetLabel: 'Reset wildcard counter', badge: 'Wildcard', badgeDone: 'Done Before ✓',
      doneBlock: '✓ You\'ve done this one before', complete: ' Complete — Mark Done', completeIcon: '✅',
    });
    for (const w of ['>← Back<', "'Tap again' : '↺ Reset'", 'aria-label="Reset wildcard counter"', "'Done Before ✓' : 'Wildcard'", '>✓ You\'ve done this one before<', "'✅', 14) + ' Complete — Mark Done'", "'Wildcard counter reset ✓'", '}, 3000);']) {
      assert.ok(today.includes(w), 'today\'s screen no longer says ' + w);
    }
    for (const w of ["kicker:'Wildcard done'", "msg:'You showed up. That is the whole game.'", "'Streak holds.'", "showToast(title+' logged ✓')", 'fireWildcardPopup(isTraining),380)']) assert.ok(page.includes(w), 'today\'s page no longer says ' + w);
  });
});
