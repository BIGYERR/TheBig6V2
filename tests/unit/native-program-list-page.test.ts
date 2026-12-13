// native-program-list: the tests of tests/unit/native-program-list.test.ts that read the old app's files, moved here whole (the walkers'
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
const strip = (t: string): string => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');

describe('native program list: the models are today\'s files', () => {
  for (const [dir, f] of [['program-list', 'program-list-model.ts'], ['program-list', 'program-detail-model.ts'], ['goal-sheet', 'goal-sheet-model.ts'], ['mile-sheet', 'mile-sheet-model.ts']] as const) {
    test(f + ' in frontends/native is frontends/app\'s, byte for byte', () => {
      const today = readFileSync(join(TODAY, dir, f));
      const copy = readFileSync(join(NATIVE, dir, f));
      assert.ok(today.length > 1000, 'today\'s file was read');
      assert.ok(today.equals(copy), dir + '/' + f + ' differs from today\'s');
    });
  }
});

describe('native program list: the screens\' words and wiring', () => {
  const list = strip(read('program-list/Programs.tsx')), frame = strip(read('program-list/SheetFrame.tsx'));
  const screen = strip(read('program-list/list-screen.ts'));
  const today = (f: string): string => readFileSync(join(TODAY, f), 'utf8');

  test('the words the screens write around their models are today\'s', () => {
    const page = today('program-list/program-list.ts') + today('program-list/program-detail.ts') + today('goal-sheet/goal-sheet.ts') + today('mile-sheet/mile-sheet.ts') + today('mile-sheet/mile-lock.ts');
    for (const w of ['>Set Active<', 'Active ✓', '>Archive<', '>Cancel<', '>Delete forever…<', '>Delete Forever<', '>Save<', 'It leaves your program list but its history stays. View it anytime under Progress.', 'Archive “${name}”?',
      'This erases all logs, weights, and history for “${name}”. It cannot be undone.', '>Focus<', '>Profile<', '>Schedule<', "'Starting 1RM'", '(est.)', 'Run paces<', '>Cardio<', '>Lift only<', '>Event target<',
      'Weeks you already trained stay on the books. The rest of the program rebuilds around the new goal.', '>Current<', 'Bigger goal than your current build.', 'Target distance and time. The engine will not guess these for you.',
      'Target time. The engine will not guess this for you.', 'placeholder="dist e.g. 1.5"', 'placeholder="min"', 'placeholder="sec"', '>Your mile<', '>Update my mile<', '>Keep what I have<', '>The row holds<', '>Got it<', '← Back']) assert.ok(page.includes(w), 'today\'s screens write ' + w);
    for (const w of ["title: 'Your Programs'", "build: '+ Build New Program'", "setActive: 'Set Active'", "active: 'Active ✓'", "archive: 'Archive'", "cancel: 'Cancel'", "save: 'Save'", "purgeLink: 'Delete forever…'", "purge: 'Delete Forever'",
      "archiveNote: 'It leaves your program list but its history stays. View it anytime under Progress.'", "'Archive “' + name + '”?'", "'This erases all logs, weights, and history for “' + name + '”. It cannot be undone.'",
      "GOAL_INTRO = 'Weeks you already trained stay on the books. The rest of the program rebuilds around the new goal.'", "current: 'Current'", "bigger: 'Bigger goal than your current build.'",
      "pace: 'Target distance and time. The engine will not guess these for you.'", "time: 'Target time. The engine will not guess this for you.'", "dist: 'dist e.g. 1.5'", "min: 'min'", "sec: 'sec'",
      "title: 'Your mile'", "update: 'Update my mile'", "keep: 'Keep what I have'", "lockTitle: 'The row holds'", "gotIt: 'Got it'"]) assert.ok(screen.includes(w), 'this app\'s words hold ' + w);
    assert.ok(read('../../app/src/legacy/src/html/screens.html').includes('<div class="app-subtitle" id="homeSubtitle">Your Programs</div>') && read('../../app/src/legacy/src/html/screens.html').includes('>+ Build New Program</button>'));
    for (const w of ["rows('Focus', d.focus)", "rows('Profile', d.profile)", "rows('Schedule', d.schedule)", "{'Starting 1RM'}{d.estimated && <Text style={[s.est, { color: p.muted }]}>{' (est.)'}</Text>}", '>Run paces</Text>', '>Cardio</Text>', '>Lift only</Text>', "d.event && rows('Event target', d.event)", '← Back']) {
      assert.ok((list + frame).includes(w), 'the list draws ' + w);
    }
  });
});
