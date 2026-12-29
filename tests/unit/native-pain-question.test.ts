// "Any pain on that run?" on the Expo app's screens (D371 P-PAINFREE, docs/decisions/injury-overlays.md): what the sheet
// draws, and where the app asks, waits and answers. Which run is asked about, and what an answer does to the plan, are
// held on built programs in tests/integration/hurt-runs.test.ts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'vitest';
import { PAIN_TEXT } from '../../frontends/native/src/pain-question/pain-question.ts';

const read = (f: string): string => readFileSync(new URL('../../frontends/native/src/' + f, import.meta.url), 'utf8');
const app = read('App.tsx'), sheet = read('pain-question/PainQuestion.tsx');

describe('any pain on that run: the sheet', () => {
  test('it asks and gives two answers, and says nothing of what they do', () => {
    assert.deepEqual(PAIN_TEXT, { label: 'Coach', title: 'Any pain on that run?', free: 'Pain free', sore: 'Sore' });
    assert.equal((sheet.match(/<Text /g) || []).length, 3, 'the label, the question, a button\'s word');
  });
  test('neither answer is lit: both are drawn by the one plain button', () => {
    assert.equal((sheet.match(/<Pressable /g) || []).length, 1);
    assert.ok(sheet.includes("(['free', 'sore'] as const).map(") && !/s\.glow|signalRgb/.test(sheet));
  });
});

describe('any pain on that run: the app', () => {
  const between = (a: string, b: string): string => { const i = app.indexOf(a); assert.ok(i >= 0, a); return app.slice(i, app.indexOf(b, i)); };
  test('a logged run is judged for it first, and the mile nudge only when it is not asked', () => {
    const body = between('const logged = (', '};');
    assert.ok(body.indexOf('if (askPain(progId, week, dayKey)) return;') > 0 && body.indexOf('askPain') < body.indexOf('afterLog('));
  });
  test('a run the watch placed is judged for it too', () => {
    assert.match(between('const askWatched = ', '[askPain]'), /const run = watchedRun\(records\);\s*if \(run\) askPain\(run\.prog, run\.week, run\.day\);/);
    assert.ok(between('const readHealth = useMemo(', '[hand, tellWatch').includes('askWatched(r.records)'));
  });
  test('it waits until nothing stands over This Week, and the watch\'s toast waits for it', () => {
    const bare = between('const bare = ', ';');
    for (const over of ['deck', 'record', 'fromBar', 'bench', 'cover', 'setup', 'takingOff', 'random', 'rest', 'mile', 'change', 'dateAsk', 'over', 'nudge', 'pop']) assert.ok(bare.includes('!' + over), over);
    assert.ok(bare.includes('onWeek') && bare.includes('wizard === null'));
    assert.ok(between('coveredRef.current = ', ';').includes('!!pain'));
  });
  test('the answer goes through its one writer, and the program it hands back is the one This Week draws', () => {
    const body = between('const painSaid = ', '  };');
    assert.ok(body.includes('painAnswer(phoneStore, ask, word, Date.now(), report)') && body.includes('took(s, {'));
    assert.ok(app.includes('{pain && <PainQuestion palette={p} calm={calm} onAnswer={painSaid} />}'));
  });
});
