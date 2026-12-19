// The record agrees with itself (Mario, Post-v1.4.1: a lesson becomes a check). Session start used to read these by
// hand, three greps a session, one of which printed nothing from a script for a whole session (Post-v0.262.4). They
// are a test now: the handoff's header names the version core holds, exactly one digest line carries it, the D-code
// registry's two numbers agree, and the repo root holds the old page alone, frozen at 1.1.2.
//
// The first test reads the repository as it stands. The rest are the judge's twins: the same record with one thing
// wrong at a time, each named. Expected lines are typed by hand.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

interface SessionStart {
  FROZEN_PAGE: string;
  headerVersion(handoff: string): string | null;
  digestLines(handoff: string, version: string): number[];
  pageVersion(html: string): string | null;
  judgeRecord(q: { versionFile: string; handoff: string; rootHtml: string[]; indexHtml: string }): string[];
}
const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const S = (await import(pathToFileURL(join(REPO, 'tools', 'session-start.mjs')).href)) as SessionStart;

const VERSION = "export const VERSION = '1.4.1';\n";
const PAGE = '<html><head><meta name="ia-version" content="1.1.2"></head></html>';
const HANDOFF = [
  '# Iron Asylum',
  '- **Working file:** `core/src/version.ts` — **v1.4.1** (Patch). v1.4.0 (Minor) came before it.',
  '- **D-CODE REGISTRY (read before issuing any D-code): highest assigned = D349. Next free = D350.** (v1.0.0 issued D347 to D349.)',
  '## Recent sessions (digest)',
  '- **Post-v1.4.1 a tooling pass — no build.**',
  '- **v1.4.1** — Patch: Change watch on the Checklist.',
  '- **v1.4.0** — Minor: every watch on the pick.',
  '- **V239** — the last integer build.',
].join('\n');
const good = { versionFile: VERSION, handoff: HANDOFF, rootHtml: ['index.html'], indexHtml: PAGE };

describe('the record as it stands in this repository', () => {
  test('the header, the digest, the registry and the frozen page agree', () => {
    const problems = S.judgeRecord({
      versionFile: readFileSync(join(REPO, 'core', 'src', 'version.ts'), 'utf8'),
      handoff: readFileSync(join(REPO, 'IRON_ASYLUM_HANDOFF_1_1.md'), 'utf8'),
      rootHtml: readdirSync(REPO).filter((f) => f.endsWith('.html')),
      indexHtml: readFileSync(join(REPO, 'index.html'), 'utf8'),
    });
    assert.deepEqual(problems, []);
  });
});

describe('the judge', () => {
  test('a record that agrees has nothing to say', () => {
    assert.deepEqual(S.judgeRecord(good), []);
    assert.equal(S.headerVersion(HANDOFF), 'v1.4.1');
    assert.deepEqual(S.digestLines(HANDOFF, '1.4.1'), [6]);
    assert.deepEqual(S.digestLines(HANDOFF, '239'), [8], "an old build's line carries its integer");
  });

  test('a header that lags the file is named, with both versions', () => {
    assert.deepEqual(S.judgeRecord({ ...good, versionFile: "export const VERSION = '1.4.2';\n" }), [
      'IRON_ASYLUM_HANDOFF_1_1.md: the header claims v1.4.1 and core/src/version.ts holds 1.4.2; grep the file, never trust a label',
      'IRON_ASYLUM_HANDOFF_1_1.md: no digest line for v1.4.2; a version with no digest line means a build was dropped: stop and tell Mario',
    ]);
  });

  test('a version with no digest line is a dropped build; two lines for one version is one too many', () => {
    const dropped = HANDOFF.replace('- **v1.4.1** — Patch: Change watch on the Checklist.\n', '');
    assert.deepEqual(S.judgeRecord({ ...good, handoff: dropped }), ['IRON_ASYLUM_HANDOFF_1_1.md: no digest line for v1.4.1; a version with no digest line means a build was dropped: stop and tell Mario']);
    const doubled = HANDOFF + '\n- **v1.4.1** — Patch: written twice.';
    assert.deepEqual(S.judgeRecord({ ...good, handoff: doubled }), ['IRON_ASYLUM_HANDOFF_1_1.md: 2 digest lines for v1.4.1 (lines 6, 9); a version has one']);
    const hyphen = HANDOFF.replace('- **v1.4.1** — Patch', '- **v1.4.1** - Patch');
    assert.equal(S.judgeRecord({ ...good, handoff: hyphen }).length, 1, 'a digest line carries its em-dash; a hyphen is not one');
    const pass = HANDOFF.replace('- **v1.4.1** — Patch', '- **Post-v1.4.1 later pass — no build.** Patch');
    assert.equal(S.judgeRecord({ ...good, handoff: pass }).length, 1, "a pass's line is not the version's");
  });

  test("the registry's two numbers agree", () => {
    assert.deepEqual(S.judgeRecord({ ...good, handoff: HANDOFF.replace('Next free = D350', 'Next free = D351') }),
      ['IRON_ASYLUM_HANDOFF_1_1.md: the registry says highest assigned = D349 and next free = D351; the next free one is D350']);
    assert.deepEqual(S.judgeRecord({ ...good, handoff: HANDOFF.replace('highest assigned = D349. ', '') }),
      ['IRON_ASYLUM_HANDOFF_1_1.md: the D-CODE REGISTRY line does not name both the highest assigned D-code and the next free one']);
  });

  test('the repo root holds the old page alone, and it stays at 1.1.2', () => {
    assert.equal(S.FROZEN_PAGE, '1.1.2');
    assert.deepEqual(S.judgeRecord({ ...good, rootHtml: ['index.html', 'index_v2.html'] }), ['the repo root holds 2 HTML file(s) (index.html, index_v2.html); it holds index.html alone']);
    assert.deepEqual(S.judgeRecord({ ...good, rootHtml: [] }), ['the repo root holds 0 HTML file(s) (none); it holds index.html alone']);
    assert.deepEqual(S.judgeRecord({ ...good, indexHtml: PAGE.replace('1.1.2', '1.4.1') }), ['index.html: its ia-version is 1.4.1; the old page is frozen at 1.1.2']);
    assert.deepEqual(S.judgeRecord({ ...good, indexHtml: '<html></html>' }), ['index.html: its ia-version is missing; the old page is frozen at 1.1.2']);
  });

  test('a version file with no version stops the reading there', () => {
    assert.deepEqual(S.judgeRecord({ ...good, versionFile: 'export const VERSION = 241;\n' }), ['core/src/version.ts: no version of the form MAJOR.MINOR.PATCH is exported']);
  });
});
