// native-look: the tests of tests/unit/native-look.test.ts that read the old app's files, moved here whole (the walkers'
// freeze, MIGRATION.md section 6, decision 28). Each holds an Expo file, or the words a screen says, equal to today's
// own, so it goes with the old app: once that is gone there is nothing left to hold them equal to.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { REPO } from '../support/core-engine.ts';

const NATIVE = join(REPO, 'frontends', 'native', 'src');
const CSS = join(REPO, 'frontends', 'app', 'src', 'legacy', 'src', 'css');
const read = (file: string): string => readFileSync(join(NATIVE, file), 'utf8');
/** One style of a file's StyleSheet, as written: the text between its braces. */
function style(file: string, name: string): string {
  const m = new RegExp('^\\s*' + name + ': \\{([^}]*)\\},?$', 'm').exec(read(file));
  assert.ok(m, file + ' has no style named ' + name);
  return m[1]!;
}
const has = (file: string, name: string, part: string): void => {
  const s = style(file, name);
  assert.ok(s.split(',').map((x) => x.trim()).includes(part), file + ' ' + name + ' should hold ' + part + ', holds: ' + s.trim());
};

/** Every declaration today's sheets make for a class, in file order (comments stripped first). */
function declared(cls: string): string {
  const out: string[] = [];
  for (const f of readdirSync(CSS).filter((x) => x.endsWith('.css')).sort()) {
    const css = readFileSync(join(CSS, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (m[1]!.split(',').some((s) => new RegExp('(^|[^\\w-])\\.' + cls + '$').test(s.trim()))) out.push(m[2]!.trim());
    }
  }
  return out.join(' ');
}
const rootVar = (name: string): string => {
  const m = new RegExp('--' + name + ':([^;]+);').exec(readFileSync(join(CSS, 'base.css'), 'utf8'));
  assert.ok(m, 'base.css has no --' + name);
  return m[1]!.trim();
};

describe('native look: today\'s sheets still say what the beta copies', () => {
  test('the four radii', () => {
    assert.equal(rootVar('r-card'), '24px');
    assert.equal(rootVar('r-pill'), '999px');
    assert.equal(rootVar('r-field'), '12px');
    assert.equal(rootVar('r-tile'), '16px');
  });

  test('which shapes are pills, which the card, the field and the tile', () => {
    for (const cls of ['prog-action-btn', 'new-prog-btn', 'prog-card-badge', 'lift-chip', 'copy-icon-btn', 'back-btn']) {
      assert.match(declared(cls), /border-radius:var\(--r-pill\)/, cls);
    }
    assert.match(declared('prog-card'), /border-radius:var\(--r-card\)/);
    assert.match(declared('input-field'), /border-radius:var\(--r-field\)/);
    assert.match(declared('goal-option'), /border-radius:var\(--r-tile\)/);
  });

  test('the top bar: a 15 overline at 600, a 40 name at 800 set 0.04em tight, the glow and no rule', () => {
    const look = readFileSync(join(CSS, 'look.css'), 'utf8');
    assert.ok(look.includes('.top-bar .app-title{font-size:15px;font-weight:600;color:var(--muted);}'));
    assert.ok(look.includes('.top-bar .app-subtitle{font-size:40px;font-weight:800;letter-spacing:-0.04em;line-height:1.05;color:var(--text);margin-top:2px;}'));
    assert.ok(look.includes('#screenHome .top-bar,#screenProgress .top-bar,#screenBugs .top-bar,.wk-topbar{background:var(--glow-light) no-repeat,var(--bg);border-bottom:none;}'));
    assert.ok(look.includes('.prog-card-badge,.det-label,'), 'the badge and the detail\'s labels are in the 12px list');
  });
});

describe('native look: the rest day sheet and the coach\'s mile nudge', () => {
  const F = 'rest-sheet/RestSheet.tsx';

  test('today\'s sheets still say what the rest sheet copies: the frame\'s column, the 13s, the pills, the fields', () => {
    assert.match(declared('rand-body'), /padding:20px;display:flex;flex-direction:column;gap:16px;padding-bottom:60px;/);
    const look = readFileSync(join(CSS, 'look.css'), 'utf8');
    assert.match(look, /\.ov-kicker,\.ov-eq-lbl,[^{]*\{font-size:13px;font-weight:600;letter-spacing:0;\}/);
    for (const cls of ['ov-apply', 'ov-clear', 'rd-chip']) assert.match(declared(cls), /border-radius:var\(--r-pill\)/, cls);
    for (const cls of ['ov-eq', 'rd-input']) assert.match(declared(cls), /border-radius:var\(--r-field\)/, cls);
    assert.match(declared('ov-title'), /font-size:24px;font-weight:700;letter-spacing:-0\.01em;line-height:1\.1;margin-top:4px;/);
    assert.match(declared('ov-intro'), /font-size:13px;color:var\(--muted\);line-height:1\.5;margin-top:6px;margin-bottom:18px;/);
    assert.match(declared('ov-effect'), /border-top:1px solid var\(--border\);padding-top:14px;margin-top:12px;margin-bottom:16px;/);
    assert.match(declared('iaw-solo'), /max-width:178\.2px;/);
  });

  test('the rest sheet: its buttons and chips are pills, its box the field\'s, its wheels no wider than today\'s', () => {
    for (const name of ['apply', 'clear', 'chip', 'wide']) has(F, name, 'borderRadius: 999');
    has(F, 'apply', 'padding: 15'); has(F, 'applyText', 'fontSize: 14'); has(F, 'applyText', 'paddingBottom: 2.3');
    has(F, 'clear', 'padding: 13'); has(F, 'clear', 'marginTop: 10'); has(F, 'clear', 'borderWidth: 1');
    for (const part of ['flex: 1', 'paddingVertical: 11', 'paddingHorizontal: 4', 'borderWidth: 1']) has(F, 'chip', part);
    for (const part of ['fontSize: 12', "fontWeight: '700'", 'paddingBottom: 1.7']) has(F, 'chipText', part);
    for (const part of ['paddingVertical: 11', 'paddingHorizontal: 12', 'marginBottom: 6']) has(F, 'wide', part);
    for (const part of ['fontSize: 13', "fontWeight: '400'"]) has(F, 'wideText', part);
    has(F, 'wideHead', "fontWeight: '700'");
    for (const part of ['fontSize: 11', 'opacity: 0.7', 'marginTop: 2']) has(F, 'wideDesc', part);
    for (const part of ['fontSize: 16', "fontWeight: '700'", 'paddingVertical: 11', 'paddingHorizontal: 12', 'borderRadius: 12']) has(F, 'input', part);
    has(F, 'row', 'gap: 5');
    has(F, 'wheelWrap', 'maxWidth: 178.2'); has(F, 'wheelWrap', 'gap: 12');
    // A wheel's caption is look.css's 12, on the rest sheet and on the cardio card alike, and a sheet's Back keeps WebKit's line.
    assert.match(readFileSync(join(CSS, 'look.css'), 'utf8'), /\.core-header,\.iaw-cap,[^{]*\{font-size:12px;letter-spacing:0;\}/);
    for (const part of ['fontSize: 12', "fontWeight: '700'", 'paddingBottom: 1.7', 'marginBottom: 5']) has('day-detail/Wheel.tsx', 'cap', part);
    for (const part of ['fontSize: 14', 'paddingBottom: 2.3']) has('program-list/SheetFrame.tsx', 'backText', part);
  });

  test('today\'s nudge sheet still says what the beta copies', () => {
    const css = readFileSync(join(REPO, 'frontends/app/src/app/screens/mile-nudge/mile-nudge.css'), 'utf8');
    for (const rule of ['.mn-scrim{position:absolute;inset:0;background:rgba(0,0,0,0.42);animation:mnFade .24s ease both;}',
      'border-radius:var(--r-card) var(--r-card) 0 0;padding:24px 20px calc(18px + env(safe-area-inset-bottom,0px));',
      'animation:mnRise .36s cubic-bezier(.2,.8,.2,1) both;}',
      '.mn-lbl{font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--signal);}',
      '.mn-title{font-family:var(--font-display);font-size:28px;font-weight:800;letter-spacing:-0.02em;line-height:1.05;}',
      '.mn-body{margin:4px 0 6px;font-size:15px;line-height:1.45;color:var(--text);}',
      '.mn-sheet .tw-btn{width:100%;margin-top:4px;}']) assert.ok(css.includes(rule), rule);
    assert.match(css, /\.mn-sheet\{position:relative;display:flex;flex-direction:column;gap:8px;background:var\(--surface\);/);
  });
});
