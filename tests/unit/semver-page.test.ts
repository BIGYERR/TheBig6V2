// The release version on the old page: core's version and the page's ia-version meta are written together.
// This test stood in unit/semver.test.ts, whose other tests need nothing of the page (the test ledger, Post-v1.1.0,
// MIGRATION.md section 6, decision 24). It reads the page's source and goes with it at the delete step; from then the
// version lives in core/src/version.ts alone, which the Expo app reads.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'vitest';
import { VERSION } from '@ia/core';
import { REPO } from '../support/core-engine.ts';

describe('the release version', () => {
  test("core/src/version.ts equals the page's ia-version meta (its source, html/head.html), so a release writes both", () => {
    const html = readFileSync(join(REPO, 'frontends', 'app', 'src', 'legacy', 'src', 'html', 'head.html'), 'utf8');
    const metas = [...html.matchAll(/<meta name="ia-version" content="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(metas.length, 1, 'html/head.html carries one ia-version meta');
    assert.equal(metas[0], VERSION, 'the meta is written exactly as core/src/version.ts writes it');
  });
});
