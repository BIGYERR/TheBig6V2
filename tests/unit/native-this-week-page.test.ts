// native-this-week: the tests of tests/unit/native-this-week.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
process.env['TZ'] = 'America/New_York';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';

describe('native This Week: the screen\'s model and strip are today\'s files', () => {
  // The Expo app draws from a copy of the Angular screen's model and of its strip placer. A copy can drift, so the
  // two are held equal to the byte: a change to today's model turns this red until the copy is made again.
  for (const f of ['week-view-model.ts', 'week-strip.ts']) {
    test(f + ' in frontends/native is frontends/app\'s, byte for byte', () => {
      const today = readFileSync(join(REPO, 'frontends/app/src/app/screens/week-view', f));
      const copy = readFileSync(join(REPO, 'frontends/native/src/this-week', f));
      assert.ok(today.length > 1000);
      assert.ok(copy.equals(today), f + ' differs from today\'s: copy it again (cp), never edit the copy');
    });
  }
});

describe('native This Week: what writes, and drawn with Expo SDK 58\'s own packages', () => {
  const dir = join(REPO, 'frontends/native/src/this-week');

  // Mario's phone, IA Next build 105: after Friday (its lift skipped, the dumbbell broken, D284) Saturday's dumbbell
  // stayed broken, its lift on. The lift card is one view kept across the days, and react-native-svg leaves a group
  // as it last stood when its transform is taken away. So a mark states its transform in both cases.
  // Found by the cutover's rehearsal (Post-v0.263.0): the last title of a race program read "Race…". Today's title
  // is one line and is never cut (week-view.css .tw-title: width 240, white-space nowrap, no overflow rule), so a
  // title wider than its cell runs on into the strip's 150 of padding. Typed by hand: 240 - 20 + 150 = 370.
  test('a week title is one line and is not cut to its cell: its box runs to the end of the strip\'s padding', () => {
    const screen = readFileSync(join(dir, 'ThisWeek.tsx'), 'utf8');
    const css = readFileSync(join(REPO, 'frontends/app/src/app/screens/week-view/week-view.css'), 'utf8');
    assert.ok(css.includes('.tw-title{flex:none;width:240px;') && css.includes('white-space:nowrap;cursor:pointer;'), 'today\'s rule');
    assert.ok(css.includes('.tw-strip{display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;padding:0 150px 0 0;'), 'today\'s padding');
    assert.ok(screen.includes('const STRIP_PAD = 150;'));
    assert.ok(screen.includes('  title: { width: TITLE_W, paddingVertical: 4, paddingLeft: 20 },'));
    assert.ok(screen.includes('  titleText: { width: TITLE_W - 20 + STRIP_PAD, fontFamily: DISPLAY, fontSize: 56,'));
    assert.ok(screen.includes('<Text numberOfLines={1} style={[s.titleText, { color: isOn(t) ? p.text : \'rgba(\' + p.inkRgb + \',0.11)\' }]}>{t.title}</Text>'));
  });
});
