// Sign in to COROS (D354 P-COROSTIME, docs/decisions/watch-import.md). The return page COROS sends a sign in back to,
// served by the repository's Pages site from main at https://bigyerr.github.io/TheBig6V2/oauth/coros: it hands the
// sign in to the app as it is and reaches nothing else.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { describe, test } from 'vitest';

const PAGE = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../oauth/coros.html'), 'utf8');
const scripts = (): string[] => [...PAGE.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]!);

/** Runs the page's scripts as a phone would on arrival at `search`, and returns where they send it. */
function arrive(search: string): { went: string[]; back: string } {
  const went: string[] = [];
  const back = { href: '' };
  const ctx = { location: { search, replace: (u: string) => { went.push(u); } }, document: { getElementById: (id: string) => (id === 'back' ? back : null) } };
  for (const s of scripts()) runInNewContext(s, ctx);
  return { went, back: back.href };
}

describe('Sign in to COROS: the return page (D354)', () => {
  test('it hands COROS\'s code and state to the app, as they came, at once', () => {
    const r = arrive('?code=AbC-123_x&state=s7%2Bq');
    assert.deepStrictEqual(r.went, ['com.bigyerr.ironasylum://oauth/coros?code=AbC-123_x&state=s7%2Bq']);
    assert.equal(r.back, 'com.bigyerr.ironasylum://oauth/coros?code=AbC-123_x&state=s7%2Bq', 'the link under it, for a phone that did not follow');
  });

  test('a refusal from COROS is handed on the same way', () => {
    assert.deepStrictEqual(arrive('?error=access_denied&state=s7').went, ['com.bigyerr.ironasylum://oauth/coros?error=access_denied&state=s7']);
  });

  test('it reaches nothing but the app: no address of the web, no request, no storage, and no referrer', () => {
    assert.equal(/https?:\/\//.test(PAGE), false);
    assert.equal(/fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|cookie|<img|<link|<iframe|src=/i.test(PAGE), false);
    assert.match(PAGE, /<meta name="referrer" content="no-referrer">/);
  });

  test('its words are the one link back', () => {
    const shown = PAGE.replace(/<!--[\s\S]*?-->|<script>[\s\S]*?<\/script>|<head>[\s\S]*?<\/head>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    assert.equal(shown, 'Back to The Asylum');
  });
});
