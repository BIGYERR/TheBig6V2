// The stored record's shape on the old page: a set draft and a Done tap written by the page's own handlers, walked
// through @ia/core's LogEntry type.
// This test stood in integration/program-shape.test.ts, whose other tests walk the engine's programs and hand-typed
// records through core's types and now run from core alone (the OPEN split, Post-v1.1.0, MIGRATION.md section 6,
// decisions 24 and 28). It boots the old page and goes with it at the delete step;
// tests/measure/rn-migration_test-ledger.md names what stands in for it.
import assert from 'node:assert/strict';
import { describe, test } from 'vitest';
import { checkLogBook } from '@ia/core';
import { loadApp, pinClock } from '../support/app.ts';
import { stopwatchRig } from '../support/rest-timer.ts';

const TODAY = new Date(2026, 9, 11, 12, 0, 0);
const IA = loadApp();
pinClock(IA, TODAY);

describe('the session log the app writes has the LogEntry shape', () => {
  test('a set draft and a Done tap on a training day', () => {
    const r = stopwatchRig();
    assert.equal(r.open(), null, 'the day opens');
    assert.equal(r.seam("writeSetDraft('Close-grip bench press',['5','5'],['135',''],'lb')"), null, 'a set draft is written');
    assert.equal(r.seam("handleDayStatus('" + r.day + "','x','complete')"), null, 'Done');
    const stored = r.IA.localStorage.getItem('ia_logs_rest-timer');
    assert.ok(stored, 'the log is stored');
    const book = JSON.parse(stored);
    const key = 'w1_' + r.day;
    assert.deepEqual(Object.keys(book), [key], 'one entry, keyed w<week>_<day>');
    const report = checkLogBook(book);
    assert.deepEqual(report.problems, []);
    assert.equal(report.walked['logEntry'], 1);
    assert.equal(report.walked['setDraft'], 1);
    assert.deepEqual(book[key].sets['Close-grip bench press'], { r: ['5', '5'], w: ['135', ''], L: 'lb' });
    assert.equal(book[key].week, 1);
  });
});
