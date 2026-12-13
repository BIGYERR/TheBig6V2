// native-bugs-tab: the tests of tests/unit/native-bugs-tab.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import {
  BUGS_WORDS,
} from '../../frontends/native/src/bugs/bugs-screen.ts';
import { BACKUP_TOASTS } from '../../frontends/native/src/bugs/bugs-writes.ts';
import { REPO } from '../support/core-engine.ts';

process.env['TZ'] = 'America/New_York';
const NATIVE = join(REPO, 'frontends', 'native', 'src');
const APP = join(REPO, 'frontends', 'app', 'src');

describe('native Bugs tab: the bug report\'s model is today\'s', () => {
  test('bug-report-model.ts in frontends/native is frontends/app\'s, byte for byte', () => {
    assert.ok(readFileSync(join(NATIVE, 'bugs', 'bug-report-model.ts')).equals(readFileSync(join(APP, 'app', 'screens', 'bug-report', 'bug-report-model.ts'))));
  });
});

describe('native Bugs tab: the words', () => {
  test('today\'s screen and sheets still say what the beta copies', () => {
    const today = readFileSync(join(APP, 'app', 'screens', 'bug-report', 'bug-report.ts'), 'utf8');
    for (const [k, w] of Object.entries(BUGS_WORDS)) {
      if (k === 'app') { assert.ok(today.includes('The <span>Asylum</span>')); continue; }
      // In the template as its own text, inside an attribute's double quotes, or in the script's single quotes.
      assert.ok(today.includes('>' + w + '<') || today.includes('"' + w + '"') || today.includes('\'' + w.replace(/'/g, '\\\'') + '\''), 'today\'s screen holds: ' + w);
    }
    const shell = readFileSync(join(APP, 'legacy', 'src', 'css', 'shell.css'), 'utf8'), look = readFileSync(join(APP, 'legacy', 'src', 'css', 'look.css'), 'utf8');
    assert.ok(shell.includes('.look-row{display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--border);padding-top:16px;margin-top:6px;}'));
    assert.ok(shell.includes('.look-seg{display:flex;gap:8px;}'));
    assert.ok(shell.includes('.look-opt{flex:1;background:transparent;border:1px solid var(--border2);border-radius:4px;color:var(--muted);font-family:var(--font-display);font-size:13px;font-weight:700;letter-spacing:0;padding:11px 0;cursor:pointer;}'));
    assert.ok(shell.includes(':root:not([data-theme]) .look-opt[data-look="auto"],:root[data-theme="day"] .look-opt[data-look="day"],:root[data-theme="night"] .look-opt[data-look="night"]{background:var(--accent);border-color:var(--accent);color:var(--on-ink);}'));
    assert.ok(shell.includes('.look-note{font-size:12px;color:var(--muted);line-height:1.5;}'));
    assert.ok(/[,}]\.look-lbl[,{][^}]*\{font-size:13px;font-weight:600;letter-spacing:0;\}/.test(look.replace(/\{/g, '{').replace(/\n/g, '')) || /\.look-lbl[^{]*\{font-size:13px;font-weight:600;letter-spacing:0;\}/.test(look), 'look.css draws the label at 13 and 600');
    assert.ok(/\.look-opt[^{]*\{border-radius:var\(--r-pill\);\}/.test(look), 'look.css rounds the buttons to pills');
    assert.ok(/\.input-field,[^{]*\{border-radius:var\(--r-field\);\}/.test(look), 'look.css rounds the field');
    assert.ok(today.includes('style="padding:16px 20px;flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:14px;padding-bottom:40px"'));
  });
  test('the toasts of Your data are today\'s', () => {
    assert.deepStrictEqual(BACKUP_TOASTS, { empty: 'Nothing to back up yet.', failed: 'Backup failed. Try again.', refused: 'Loading failed. Nothing changed.' });
    const today = readFileSync(join(APP, 'legacy', 'src', 'js', 'data-backup.ts'), 'utf8');
    for (const t of Object.values(BACKUP_TOASTS)) assert.ok(today.includes('\'' + t + '\''), 'today\'s page says: ' + t);
  });
});
