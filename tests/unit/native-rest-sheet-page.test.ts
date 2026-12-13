// native-rest-sheet: the tests of tests/unit/native-rest-sheet.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';
import { NUDGE_DELAY_MS } from '../../frontends/native/src/mile-nudge/nudge-screen.ts';

process.env['TZ'] = 'America/New_York';
const NATIVE = join(REPO, 'frontends/native/src');
const TODAY = join(REPO, 'frontends/app/src/app/screens');
const read = (f: string): string => readFileSync(join(NATIVE, f), 'utf8');
const strip = (t: string): string => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');

describe('native rest sheet: the nudge\'s model is today\'s file', () => {
  test('mile-nudge-model.ts in frontends/native is frontends/app\'s, byte for byte', () => {
    const today = readFileSync(join(TODAY, 'mile-nudge', 'mile-nudge-model.ts'));
    assert.ok(today.length > 1000, 'today\'s file was read');
    assert.ok(today.equals(readFileSync(join(NATIVE, 'mile-nudge', 'mile-nudge-model.ts'))));
  });
  test('the wait before the sheet rises is today\'s 700 ms', () => {
    assert.equal(NUDGE_DELAY_MS, 700);
    assert.match(readFileSync(join(TODAY, 'mile-nudge', 'mile-nudge.ts'), 'utf8'), /export const NUDGE_DELAY_MS = 700;/);
  });
});

describe('native rest sheet: the screens\' wiring', () => {
  const app = strip(read('App.tsx')), sheet = strip(read('rest-sheet/RestSheet.tsx')), weekScreen = strip(read('this-week/ThisWeek.tsx')), session = strip(read('day-detail/SessionSheet.tsx'));
  test('the menu, Not resting?, is not built: no screen of today\'s iOS app opens it', () => {
    for (const f of ['rest-sheet/rest-sheet-model.ts', 'rest-sheet/RestSheet.tsx']) assert.doesNotMatch(strip(read(f)), /Not resting\?|Train a session here/);
    assert.match(readFileSync(join(TODAY, 'week-view', 'week-view.ts'), 'utf8'), /this\.bridge\.call\('openRestSheet', week, key, mode\);/);
  });
});
