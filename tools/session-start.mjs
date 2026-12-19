#!/usr/bin/env node
// Session start, and the deploy picture after every push or merge (Mario, Post-v1.4.1: a lesson becomes a check).
//
//   node tools/session-start.mjs               the six lines: FILE, HANDOFF, GIT, QUEUE, DEPLOY, TESTS
//   node tools/session-start.mjs --deploy      the DEPLOY line alone (after a push, after a merge)
//   node tools/session-start.mjs --no-tests    the six lines without running the unit and integration tests
//   node tools/session-start.mjs --clear       also deletes every chat/* branch merged into origin/dev that no
//                                              worktree holds
//
// Each value is read from its own source, never one inferred from another: the version from core/src/version.ts, the
// handoff's claim from its header line, the digest from its tail, dev and main out of the remote refs after a fetch,
// TestFlight from the newest pipeline run on main (frontends/native/scripts/testflight.mjs leg).
//
// GIT also lists every other chat's worktree: whether it is clean, how many commits it holds that are not on
// origin/dev, how old its newest commit is, how big its folder is, and whether it has an iOS build folder. A
// worktree that is clean and landed is named as removable, and one whose unlanded work is over 7 days old as stale.
// This tool removes no folder: whether an open chat still works in one is the session's to read
// (mcp__ccd_session_mgmt__list_sessions), and stale work is Mario's call.
//
// The judges are pure and tested by hand tables (tests/unit/session-start.test.ts, tests/unit/handoff-record.test.ts).
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fileVersion, highestDCode, REGISTRY_FILE, VERSION_FILE } from './claims.mjs';
import { gitFreeEnv } from './worktree-deps.mjs';

const SV = createRequire(import.meta.url)('../tests/semver.js');

/** The version the old page carries since the delete step. It no longer moves. */
export const FROZEN_PAGE = '1.1.2';
/** Unlanded work older than this, in a worktree no open chat holds, is named to Mario. */
export const STALE_DAYS = 7;
/** How many of section 12's entries the QUEUE line prints. */
const QUEUE_SHOWN = 10;

/** The version the handoff's header claims: the first version on its `Working file:` line, as written, or null. */
export function headerVersion(handoff) {
  const line = handoff.split('\n').find((l) => l.includes('Working file:'));
  const m = line && /[vV]\d+(?:\.\d+)*/.exec(line);
  return m ? m[0] : null;
}

/** The numbers of the digest lines for a version: `- **v<version>** — …` (an old build's is `- **V<N>** — …`). */
export function digestLines(handoff, version) {
  const tag = SV.tag(version);
  const out = [];
  handoff.split('\n').forEach((l, i) => { if (l.startsWith('- **' + tag + '** — ')) out.push(i + 1); });
  return out;
}

/** The page's `ia-version` meta, or null. */
export function pageVersion(html) {
  const m = /<meta name="ia-version" content="([^"]*)"/.exec(html);
  return m ? m[1] : null;
}

/**
 * Whether the record agrees with itself (session start, steps 1 to 3).
 * @param {{ versionFile: string, handoff: string, rootHtml: string[], indexHtml: string }} q
 * @returns {string[]} one line a problem
 */
export function judgeRecord(q) {
  const out = [];
  const version = fileVersion(q.versionFile);
  if (version === null) return [`${VERSION_FILE}: no version of the form MAJOR.MINOR.PATCH is exported`];
  const header = headerVersion(q.handoff);
  if (header === null) out.push(`${REGISTRY_FILE}: no "Working file:" line names a version`);
  else {
    let same = false;
    try { same = SV.cmp(header, version) === 0; } catch { same = false; }
    if (!same) out.push(`${REGISTRY_FILE}: the header claims ${header} and ${VERSION_FILE} holds ${version}; grep the file, never trust a label`);
  }
  const digests = digestLines(q.handoff, version);
  if (digests.length === 0) out.push(`${REGISTRY_FILE}: no digest line for ${SV.tag(version)}; a version with no digest line means a build was dropped: stop and tell Mario`);
  if (digests.length > 1) out.push(`${REGISTRY_FILE}: ${digests.length} digest lines for ${SV.tag(version)} (lines ${digests.join(', ')}); a version has one`);
  const highest = highestDCode(q.handoff);
  const next = /D-CODE REGISTRY[^\n]*?Next free = D(\d+)\./.exec(q.handoff);
  if (highest === null || !next) out.push(`${REGISTRY_FILE}: the D-CODE REGISTRY line does not name both the highest assigned D-code and the next free one`);
  else if (Number(next[1]) !== highest + 1) out.push(`${REGISTRY_FILE}: the registry says highest assigned = D${highest} and next free = D${next[1]}; the next free one is D${highest + 1}`);
  if (q.rootHtml.length !== 1 || q.rootHtml[0] !== 'index.html') out.push(`the repo root holds ${q.rootHtml.length} HTML file(s) (${q.rootHtml.join(', ') || 'none'}); it holds index.html alone`);
  const page = pageVersion(q.indexHtml);
  if (page !== FROZEN_PAGE) out.push(`index.html: its ia-version is ${page ?? 'missing'}; the old page is frozen at ${FROZEN_PAGE}`);
  return out;
}

/** The lead-in of each bullet of the handoff's section 12, cut to `width`: what is open, one line each. */
export function queueOf(handoff, width = 110) {
  const lines = handoff.split('\n');
  const at = lines.findIndex((l) => /^## 12\. /.test(l));
  if (at < 0) return [];
  const out = [];
  for (let i = at + 1; i < lines.length && !/^## /.test(lines[i]); i++) {
    const m = /^- \*\*(.+?)\*\*/.exec(lines[i]);
    if (m) out.push(m[1].length > width ? m[1].slice(0, width - 1) + '…' : m[1]);
  }
  return out;
}

/**
 * What to say of another chat's worktree.
 * @param {{ name: string, dirty: boolean, unlanded: number, ageDays: number }} w
 * @returns {'removable' | 'stale' | 'held'} removable: clean and landed (an open chat may still hold it);
 *   stale: unlanded or uncommitted work over 7 days old; held: work in progress
 */
export function judgeWorktree(w) {
  if (!w.dirty && w.unlanded === 0) return 'removable';
  return w.ageDays > STALE_DAYS ? 'stale' : 'held';
}

/**
 * What to say of the folder git runs hooks from, or null. The rule is the relative `.githooks`: each worktree then
 * runs the hooks of the commit it has checked out. A full path runs one checkout's hooks in every worktree, so a
 * hook a chat adds does nothing until that checkout has it (Post-v1.4.1: the commit guard's own commit went unread).
 */
export function hooksNote(value) {
  if (value === '.githooks') return null;
  if (!value) return 'core.hooksPath is not set: no hook runs here. Set it once per clone: git config core.hooksPath .githooks';
  return `core.hooksPath is ${value}: every worktree runs that folder's hooks, not its own commit's. The rule is the relative path: git config core.hooksPath .githooks`;
}

/** The chat branches merged into origin/dev that no worktree holds: safe to delete, their work is on dev. */
export function mergedBranches(merged, held) {
  const h = new Set(held);
  return merged.filter((b) => b.startsWith('chat/') && !h.has(b)).sort();
}

/** The DEPLOY line. Every value comes in already read; null prints as a question mark, never as a guess. */
export function deployLine(d) {
  const v = (x) => (x === null || x === undefined ? '?' : x);
  return `DEPLOY   local ${v(d.local)} (${d.branch} ${d.head}, +${v(d.ahead)}/-${v(d.behind)} origin/dev)  dev ${v(d.dev)}  main ${v(d.main)}  next ${v(d.next)}`;
}

function main() {
  const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const args = new Set(process.argv.slice(2));
  const env = gitFreeEnv();
  const gitAt = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 });
  const git = (...a) => gitAt(repo, ...a);
  const tryGit = (...a) => { try { return git(...a).trim(); } catch { return null; } };
  const read = (f) => (existsSync(join(repo, f)) ? readFileSync(join(repo, f), 'utf8') : '');

  let fetched = true;
  try { git('fetch', 'origin', '--quiet'); } catch { fetched = false; }
  const remoteVersion = (ref) => { const t = tryGit('show', `${ref}:${VERSION_FILE}`); return t === null ? null : fileVersion(t); };
  const count = tryGit('rev-list', '--left-right', '--count', 'HEAD...refs/remotes/origin/dev');
  const [ahead, behind] = count ? count.split(/\s+/).map(Number) : [null, null];
  let next = null;
  const leg = spawnSync('node', [join(repo, 'frontends', 'native', 'scripts', 'testflight.mjs'), 'leg'], { cwd: repo, encoding: 'utf8' });
  if (leg.status === 0) next = leg.stdout.trim().split('\n').pop().replace(/^testflight next /, '');
  const deploy = deployLine({
    local: fileVersion(read(VERSION_FILE)), branch: tryGit('branch', '--show-current') || '(detached)', head: tryGit('rev-parse', '--short', 'HEAD'),
    ahead, behind, dev: remoteVersion('refs/remotes/origin/dev'), main: remoteVersion('refs/remotes/origin/main'), next,
  }) + (fetched ? '' : '  (the fetch failed: dev and main are as last fetched)');
  if (args.has('--deploy')) { console.log(deploy); return; }

  const handoff = read(REGISTRY_FILE);
  const version = fileVersion(read(VERSION_FILE));
  const problems = judgeRecord({ versionFile: read(VERSION_FILE), handoff, rootHtml: readdirSync(repo).filter((f) => f.endsWith('.html')), indexHtml: read('index.html') });
  console.log(`FILE     ${VERSION_FILE}  ${version ?? '?'}  (index.html ${pageVersion(read('index.html')) === FROZEN_PAGE ? 'frozen at ' + FROZEN_PAGE : 'NOT at ' + FROZEN_PAGE})`);
  console.log(`HANDOFF  header ${headerVersion(handoff) ?? '?'} / digest line: ${version && digestLines(handoff, version).length === 1 ? 'present' : 'MISSING or doubled'}`);
  for (const p of problems) console.log('         ! ' + p);

  const dirty = (tryGit('status', '--porcelain') || '') !== '';
  const tag = tryGit('tag', '--list', 'v*', 'V*', '--sort=-creatordate');
  console.log(`GIT      ${dirty ? 'dirty' : 'clean'}, HEAD ${tryGit('log', '-1', '--format=%h %s')?.slice(0, 100)}, last tag ${tag ? tag.split('\n')[0] : 'none'}`);
  const hooks = hooksNote(tryGit('config', 'core.hooksPath'));
  if (hooks) console.log('         ! ' + hooks);
  const here = tryGit('rev-parse', '--show-toplevel');
  const trees = [];
  let cur = null;
  for (const l of git('worktree', 'list', '--porcelain').split('\n')) {
    if (l.startsWith('worktree ')) { cur = { path: l.slice(9), branch: null }; trees.push(cur); }
    else if (l.startsWith('branch ') && cur) cur.branch = l.slice(7).replace('refs/heads/', '');
  }
  const mainCheckout = trees[0] ? trees[0].path : repo;
  for (const t of trees.slice(1)) {
    if (t.path === here) continue;
    let w;
    try {
      const isDirty = gitAt(t.path, 'status', '--porcelain').trim() !== '';
      const unlanded = Number(gitAt(t.path, 'rev-list', '--count', 'HEAD', '--not', 'refs/remotes/origin/dev').trim());
      const ageDays = Math.floor((Date.now() / 1000 - Number(gitAt(t.path, 'log', '-1', '--format=%ct').trim())) / 86400);
      w = { name: basename(t.path), dirty: isDirty, unlanded, ageDays };
    } catch { console.log(`         worktree ${basename(t.path)}: could not be read`); continue; }
    const du = spawnSync('du', ['-sk', t.path], { encoding: 'utf8' });
    const gb = du.status === 0 ? (Number(du.stdout.split('\t')[0]) / 1048576).toFixed(1) + ' GB' : '? GB';
    const ios = existsSync(join(homedir(), 'Library', 'Caches', 'iron-asylum-ios', 'worktrees', w.name)) ? ', has an iOS build folder' : '';
    const verdict = judgeWorktree(w);
    const say = verdict === 'removable' ? 'REMOVABLE if no open chat holds it' : verdict === 'stale' ? `STALE: name it to Mario with a recommendation` : 'in progress';
    console.log(`         worktree ${w.name} (${t.branch}): ${w.dirty ? 'uncommitted changes' : 'clean'}, ${w.unlanded} unlanded, newest commit ${w.ageDays} d old, ${gb}${ios}: ${say}`);
  }
  const merged = (tryGit('branch', '--merged', 'refs/remotes/origin/dev', '--format=%(refname:short)') || '').split('\n').filter(Boolean);
  const gone = mergedBranches(merged, trees.map((t) => t.branch).filter(Boolean));
  if (gone.length && args.has('--clear')) {
    for (const b of gone) gitAt(mainCheckout, 'branch', '-D', b);
    console.log(`         branches deleted ${gone.length}: ${gone.join(', ')}`);
  } else {
    console.log(`         merged chat branches no worktree holds: ${gone.length}${gone.length ? ' (' + gone.join(', ') + '); --clear deletes them' : ''}`);
  }

  const queue = queueOf(handoff);
  // Section 12 is newest first: its head is what is open now. The rest is read in the file.
  console.log(`QUEUE    ${queue.length} entries in the handoff's section 12; the first ${Math.min(queue.length, QUEUE_SHOWN)}:`);
  for (const q of queue.slice(0, QUEUE_SHOWN)) console.log('         - ' + q);
  console.log(deploy);

  if (args.has('--no-tests')) { console.log('TESTS    not run (--no-tests)'); return; }
  const t = spawnSync('npx', ['vitest', 'run', 'unit', 'integration'], { cwd: join(repo, 'tests'), encoding: 'utf8' });
  const lines = (t.stdout + t.stderr).split('\n');
  const files = lines.find((l) => /^\s*Test Files /.test(l)), tests = lines.find((l) => /^\s*Tests /.test(l));
  console.log(`TESTS    ${tests ? tests.trim().replace(/^Tests\s+/, '') : 'no result'} (${files ? files.trim().replace(/^Test Files\s+/, '') + ' files' : 'no files line'}; tests/unit, tests/integration)`);
  for (const l of lines.filter((x) => /^\s*(FAIL|×)/.test(x)).slice(0, 20)) console.log('         ' + l.trim());
  if (t.status !== 0) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
