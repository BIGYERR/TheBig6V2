// The rules stay small, and what Mario protected stays word for word (Post-v1.4.1: a lesson becomes a check).
//
// CLAUDE.md is loaded into every session. It had grown to 90,553 bytes, most of it incident notes, each one a
// paragraph asking the next session to remember something a tool could have held. The cut put the history in
// docs/lessons/log.md and the rules a tool can hold into tools. This file is the check on that cut itself: the file
// stays under 20 KB, the sections Mario said are not up for cutting are held to their bytes, every tool the file
// points at is there, and every hat and skill still carries PRIORITY 1 at its top.
//
// Six of its tests are red on the commit before the cut (90,553 bytes, a pointer at a test that was gone, incident
// notes throughout). Two of them hold what was already true, and so this file guards behaviour that must not change
// there: every hat and skill carried PRIORITY 1, and named tools that exist.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RULES = readFileSync(join(REPO, 'CLAUDE.md'), 'utf8');
const sha = (text: string): string => createHash('sha256').update(text).digest('hex');
/** A section of the rules: from one heading up to the next one named. */
const section = (from: string, to: string): string => {
  const i = RULES.indexOf(from);
  const j = RULES.indexOf(to, i + 1);
  assert.ok(i >= 0 && j > i, 'the rules hold "' + from + '" and then "' + to + '"');
  return RULES.slice(i, j);
};

describe('CLAUDE.md', () => {
  test('is under 20 KB: principles and pointers, the history elsewhere', () => {
    const bytes = Buffer.byteLength(RULES, 'utf8');
    assert.ok(bytes < 20_000, bytes + ' bytes. A lesson is a check or one line; its incident goes to docs/lessons/log.md');
  });

  test('what Mario said is not up for cutting is held to its bytes', () => {
    // A change to either section changes its digest here, in the same commit, where the diff shows both.
    assert.equal(sha(section('## PRIORITY 1: semantic versioning', '### Versioning (hard)')), 'b94028fc2a89332793f070f92b6f8eed6b243fa26db1acc7d6f7a4bdd4ee3632');
    assert.equal(sha(section('## Security (Mario', '## When something goes wrong')), '9896bc217aa5a55e23337df0a765b8bceb659d0d8fc97b2e2fd563f077bb60a4');
    for (const line of [
      'we do NOT spin up agents like that ever again (unless I explicitly ask for it)',
      'never ask to launch one on your own initiative.',
      '**Push only when Mario asks**, with `node tools/land.mjs` from the worktree',
      'every pull request into `main` himself, by hand, after reviewing those results; no agent ever opens one (Mario, Post-V239).**',
      'No agent handles a secret or asks for one in chat.',
      '- **Mario picks the bump, every release.** Before the first builder dispatch, the main session asks him PATCH, MINOR',
      '- **After: from 0.239.1 on**, each release bumps exactly one part and zeroes the parts to its right.',
    ]) {
      assert.equal(RULES.split(line).length - 1, 1, line);
    }
  });

  test('carries the standing rule: a lesson becomes a check', () => {
    const rule = section('## When something goes wrong', '## What this is');
    assert.ok(rule.includes('**The first question is what check would have caught it.**'));
    assert.ok(rule.includes('Write prose only for a\njudgement no tool can make, in one line'));
    assert.ok(rule.includes('`docs/lessons/log.md`'));
  });

  test('every file it points at is there', () => {
    // The protected sections are left out: Security names files that must not be there (`backend/.env`).
    const open = RULES.replace(section('## Security (Mario', '## When something goes wrong'), '');
    const named = new Set<string>();
    for (const m of open.matchAll(/`((?:\.githooks|\.github|\.claude|tools|tests|docs|core|frontends|backend)\/[A-Za-z0-9_./-]+)`/g)) named.add(m[1]!);
    for (const m of open.matchAll(/`([A-Z_]+[A-Za-z0-9_]*\.md)`/g)) named.add(m[1]!);
    // Names with a placeholder in them are patterns, and Markdown backticks cut at the first `<`, so none reach here.
    const missing = [...named].filter((p) => !p.includes('*') && !existsSync(join(REPO, p)));
    assert.deepEqual(missing, [], 'a pointer at a tool that is gone holds nothing');
    assert.ok(named.size >= 30, named.size + ' paths named');
  });

  test('outside the protected sections it tells no incident: no dated story, no paragraph', () => {
    const open = RULES.replace(section('## PRIORITY 1: semantic versioning', '### Versioning (hard)'), '').replace(section('## Security (Mario', '## When something goes wrong'), '');
    assert.deepEqual(open.match(/Post-v[0-9.]+:/g) ?? [], [], 'an incident ("Post-v<version>: what happened") belongs in the log');
    const long = open.split('\n').filter((l) => !l.startsWith('|') && l.length > 520);
    assert.deepEqual(long.map((l) => l.slice(0, 60)), [], 'a line of judgement is a line');
  });
});

describe('the hats and the skills', () => {
  const files = [
    ...readdirSync(join(REPO, '.claude', 'agents')).filter((f) => f.endsWith('.md')).map((f) => join('.claude', 'agents', f)),
    ...readdirSync(join(REPO, '.claude', 'skills')).map((d) => join('.claude', 'skills', d, 'SKILL.md')).filter((f) => existsSync(join(REPO, f))),
  ];

  test('each carries PRIORITY 1 at its top, since an agent does not load CLAUDE.md', () => {
    assert.ok(files.length >= 7, files.length + ' files');
    for (const f of files) {
      const body = readFileSync(join(REPO, f), 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '');
      const first = body.split('\n').find((l) => l.trim() !== '') ?? '';
      assert.match(first, /PRIORITY 1.*semantic versioning/, f);
      assert.ok(body.includes('`MAJOR.MINOR.PATCH`'), f);
    }
  });

  test('none still names what is gone', () => {
    for (const f of files) {
      const text = readFileSync(join(REPO, f), 'utf8');
      for (const gone of ['era-row', 'base_v<previous>.html', 'slices of roughly four edits', 'web bundle', 'Create them with a Bash heredoc', 'its source files']) {
        assert.equal(text.includes(gone), false, f + ' names ' + gone);
      }
    }
  });

  test('each tool a hat or a skill is told to run is there', () => {
    for (const f of files) {
      const text = readFileSync(join(REPO, f), 'utf8');
      for (const m of text.matchAll(/node (tools\/[a-z-]+\.mjs|measure\/[a-z_-]+\.mjs)/g)) {
        const p = m[1]!.startsWith('measure/') ? join('tests', m[1]!) : m[1]!;
        assert.ok(existsSync(join(REPO, p)), f + ' runs ' + p);
      }
    }
  });
});
