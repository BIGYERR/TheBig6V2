// The numbers check's reading and comparing (tests/measure/maestro-numbers_texts.mjs; MIGRATION.md section 3.3,
// decision 23): a screen read from Maestro's hierarchy, its strings and numbers gathered, two screens compared. Every
// expected value is typed by hand from the trees built here.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { bounds, clean, numbers, screenStrings, setDifference } from '../measure/maestro-numbers_texts.mjs';

type Node = { attributes: Record<string, string>; children?: Node[] };
const node = (text: string, label: string, b: string, children: Node[] = []): Node => ({ attributes: { text, accessibilityText: label, bounds: b }, children });
const SCREEN = { t: 55, b: 874, l: 0, r: 402 };

describe('reading a screen', () => {
  test('both fields of every node count, each string once', () => {
    // The old app in Safari: a group's label, its children's text, and a cell whose text and label differ.
    const old = node('', '', '[0,0][402,874]', [
      node('', 'Program start date', '[20,163][154,204]', [node('Program Start', 'Program Start', '[51,163][136,179]'), node('Nov 30, 2026', 'Nov 30, 2026', '[51,182][154,203]')]),
      node('1', 'Sunday 13, rest', '[24,240][73,320]'),
    ]);
    assert.deepEqual([...screenStrings([old], SCREEN)].sort(), ['1', 'Nov 30, 2026', 'Program Start', 'Program start date', 'Sunday 13, rest']);
    // The Expo app folds a tappable group's text into its label.
    const expo = node('', '', '[0,0][402,874]', [node('', 'Program start date', '[20,162][154,200]'), node('', 'Sunday 13, rest', '[24,429][73,508]')]);
    assert.deepEqual([...screenStrings([expo], SCREEN)].sort(), ['Program start date', 'Sunday 13, rest']);
  });

  test('only what lies on the screen counts, and several reads of a screen make one set', () => {
    const top = node('', '', '[0,0][402,874]', [node('20:31', '', '[51,22][96,42]'), node('Week 3', '', '[0,82][240,146]'), node('Week 4', '', '[240,82][480,146]'), node('Done', '', '[36,748][68,764]')]);
    const end = node('', '', '[0,0][402,874]', [node('Done', '', '[36,300][68,316]'), node('1.5', 'Miles', '[146,317][185,354]'), node('', '', '[0,900][402,960]', [node('Below', '', '[0,900][402,960]')])]);
    assert.deepEqual([...screenStrings([top, end], SCREEN)].sort(), ['1.5', 'Done', 'Miles', 'Week 3']);
  });

  test('a scroll bar is the instrument\'s, not the screen\'s', () => {
    const tree = node('', '', '[0,0][402,874]', [node('84%', 'Vertical scroll bar, 2 pages', '[369,62][399,812]', [node('84%', '', '[369,62][399,812]')]), node('Week 3', '', '[0,82][240,146]')]);
    assert.deepEqual([...screenStrings([tree], SCREEN)], ['Week 3']);
  });

  test('bounds and white space', () => {
    assert.deepEqual(bounds('[20,-528][382,799]'), { l: 20, t: -528, r: 382, b: 799 });
    assert.equal(bounds('nothing'), null);
    assert.equal(clean('  15\u200B min\n·  13:20/mi '), '15 min · 13:20/mi');
  });
});

describe('numbers', () => {
  test('each number with its unit or clock form, once, sorted', () => {
    const got = numbers(['135×12', '1.5 mi · 10:00/mi', 'Total logged: 1.5 mi · Peak week: 1.5 mi', 'Nov 30, 2026', 'Week 3', '0%']);
    assert.deepEqual(got, ['0%', '1.5 mi', '10:00/mi', '135×12', '2026', '3', '30']);
  });

  test('two sets compared: what only each side has, and how many they share', () => {
    assert.deepEqual(setDifference(['Week 3', '15 min · 13:20/mi', 'Nov 30, 2026'], ['Week 3', '15 min · 13:40/mi']), {
      onlyOld: ['15 min · 13:20/mi', 'Nov 30, 2026'], onlyNew: ['15 min · 13:40/mi'], same: 1,
    });
    assert.deepEqual(setDifference(['a1', 'b2'], ['b2', 'a1']), { onlyOld: [], onlyNew: [], same: 2 });
  });
});
