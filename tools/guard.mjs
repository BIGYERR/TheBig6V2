#!/usr/bin/env node
// The commit guard: the rules of CLAUDE.md a tool can read, read on every commit (Mario, Post-v1.4.1: a lesson
// becomes a check, not another paragraph).
//
//   node tools/guard.mjs --staged             .githooks/pre-commit, before the 60-second check
//   node tools/guard.mjs --message <file>     .githooks/commit-msg
//   node tools/guard.mjs --all                every tracked file read as if it were being added (a look, exit 0)
//
// --staged refuses a commit whose staged files hold:
//   a secret          a file named like one (.env, a key, a profile, .npmrc), or an added line that reads as a
//                     credential: a private key block, a known token shape, a URL with a password in it, or a
//                     key / token / secret / password set to a long random value (Security)
//   a future V<N>     N of 240 or more, in an added line or a file's name: every release from 0.239.1 on is
//                     v<MAJOR.MINOR.PATCH> (PRIORITY 1). A line that quotes the defect ("V240") may
//   a versioned name  a new test, snapshot, measure script or decision file named for a version (Test layout)
//   index.html        any change to the old page, frozen at 1.1.2
//   a lone D-code     a registry line that issues a D-code no file under docs/decisions/ holds
//   a taken number    a version or a D-code that another branch already holds (tools/claims.mjs), or a new ruling's
//                     heading (`## D<n> P-…` in docs/decisions/) under a D-code a decision file already holds
//   a record at odds  when the handoff, core's version or a page in the repo root is staged: the header names the
//                     version core holds, one digest line carries it, the registry's two numbers agree, and the
//                     root holds index.html alone at 1.1.2 (tools/session-start.mjs, judgeRecord)
// --message refuses:
//   a subject that names a version when core's version did not move, or does not name the one it moved to
//   a future V<N> in the message
//   a golden file changed or removed (tests/snapshots/) with neither a D-code nor a `Golden: <why>` line
//
// Every refusal names the file and the line. There is no switch that turns the guard off: a line it reads wrongly
// is fixed in the judges below, with a test (tests/unit/guard.test.ts), never stepped around.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fileVersion, highestDCode, readClaims, REGISTRY_FILE, VERSION_FILE, WORKING_TREE } from './claims.mjs';
import { judgeRecord } from './session-start.mjs';
import { gitFreeEnv } from './worktree-deps.mjs';

const SV = createRequire(import.meta.url)('../tests/semver.js');

/** The last build that carried one integer. Every release after it is dotted. */
export const LAST_INTEGER_BUILD = 239;

/** Why a path may not be committed as a file that holds a secret, or null. */
export function secretFile(path) {
  const name = basename(path);
  if (name === '.env.example') return null;
  if (name === '.env' || name.startsWith('.env.')) return 'an environment file';
  if (name === '.npmrc') return 'an npm credentials file';
  if (/\.(p8|p12|pem|key|mobileprovision|keychain|keychain-db|jks|keystore)$/i.test(name)) return 'a key, a certificate or a profile';
  if (path.startsWith('frontends/app/')) return 'under frontends/app/, which held build.json';
  return null;
}

/** Values the repo carries on purpose (Security, the known non-secrets) and placeholders nobody could log in with. */
const PLACEHOLDER = /^(x+|\*+|\.+|<[^>]*>|\$\{?[A-Za-z_][^}]*\}?|%[A-Za-z_]+%|pass(word)?|secret|changeme|example|placeholder|redacted|token|user|asylum)$/i;

const TOKEN_SHAPES = [
  ['an AWS access key id', /\bAKIA[0-9A-Z]{16}\b/],
  ['a GitHub token', /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ['a GitHub token', /\bgithub_pat_[A-Za-z0-9_]{22,}\b/],
  ['an API secret key', /\bsk-[A-Za-z0-9_-]{24,}\b/],
  ['a Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ['a Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['a signed token (JWT)', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{6,}/],
];

/** Shannon entropy of a string, in bits a character. */
export function entropy(s) {
  const n = new Map();
  for (const c of s) n.set(c, (n.get(c) || 0) + 1);
  let h = 0;
  for (const k of n.values()) h -= (k / s.length) * Math.log2(k / s.length);
  return h;
}

/** True for a value that reads as made by a generator: long, one unbroken run, letters and digits, high entropy. */
function random(value) {
  if (value.length < 20 || !/^[A-Za-z0-9+/=_.-]+$/.test(value)) return false;
  if (!/[0-9]/.test(value) || !/[A-Za-z]/.test(value)) return false;
  if (/^[0-9a-f-]+$/i.test(value) && value.includes('-')) return false; // a UUID: the repo's scratch paths, the bug form's public key
  return entropy(value) >= 3.6;
}

/**
 * Why an added line reads as a credential, or null.
 * @param {string} line
 */
export function secretInLine(line) {
  if (/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/.test(line)) return 'a private key block';
  for (const [what, re] of TOKEN_SHAPES) if (re.test(line)) return what;
  const url = /\b[a-z][a-z0-9+.-]*:\/\/([^\s/:@'"`]+):([^\s/@'"`]+)@[^\s/'"`]/i.exec(line);
  if (url && !PLACEHOLDER.test(url[2]) && !PLACEHOLDER.test(url[1])) return 'a URL with a password in it';
  const set = /(?:^|[^A-Za-z0-9])((?:[A-Za-z0-9]*[_-])?(?:api[_-]?key|access[_-]?key|secret[_-]?key|client[_-]?secret|secret|token|password|passwd|private[_-]?key|auth[_-]?key)(?:[_-][A-Za-z0-9]+)?)["'`]?\s*[:=]\s*(["'`]?)([^\s"'`,;]+)/i.exec(line);
  // A value with no quotes round it and a dot or a bracket in it is code that reads the secret from elsewhere
  // (`privateKey = process.env.ASC_KEY_P8`), not the secret.
  const code = set && set[2] === '' && /[.()[\]]/.test(set[3]);
  if (set && !code && !PLACEHOLDER.test(set[3]) && random(set[3])) return 'a ' + set[1].toLowerCase() + ' set to a long random value';
  return null;
}

/**
 * The future `V<N>` an added line writes, or null. A quoted one ("V240", 'V240') is the defect being named, as
 * PRIORITY 1 itself names it, and passes; a dotted version's own tag (v0.240.0) is not one.
 * @param {string} text
 */
export function futureV(text) {
  const re = /(?<![A-Za-z0-9_.])V(\d{3,})(?![0-9A-Za-z])/g;
  for (let m; (m = re.exec(text));) {
    if (Number(m[1]) <= LAST_INTEGER_BUILD) continue;
    const before = text[m.index - 1], after = text[m.index + m[0].length];
    if ((before === '"' && after === '"') || (before === "'" && after === "'")) continue;
    return m[0];
  }
  return null;
}

/** True for a path that names a feature's file after a version (Test layout: a feature file carries no version). */
export function versionedName(path) {
  if (!/^(tests\/(unit|integration|sweeps|snapshots|measure|maestro)\/|docs\/decisions\/)/.test(path)) return false;
  return path.split('/').slice(1).some((part) => /(^|[_.-])v?\d+\.\d+\.\d+([_.-]|$)/i.test(part) || /^v\d+([_.-]|$)/i.test(part));
}

/**
 * What a commit's staged files break.
 * @param {{
 *   files: { status: string, path: string, added: { n: number, text: string }[] }[],
 *   registry?: { before: number | null, after: number | null, held: (code: number) => boolean },
 *   claims?: { version: { before: string | null, after: string | null }, others: { ref: string, dcode: number | null, version: string | null }[] },
 *   rulings?: { held: (code: number) => boolean },
 * }} q
 *   `rulings.held` says whether a decision file at HEAD already holds a ruling's heading `## D<n> P-…` for that code
 * @returns {string[]} one line a problem; none when the commit may go on
 */
export function judgeStaged(q) {
  const out = [];
  for (const f of q.files) {
    if (f.path === 'index.html') { out.push('index.html: the old page is frozen at 1.1.2 and is never edited (git restore --staged index.html)'); continue; }
    if (f.status === 'D') continue;
    const sf = secretFile(f.path);
    if (sf) out.push(`${f.path}: ${sf}; a file that holds a secret is never committed`);
    const nameV = futureV(f.path);
    if (nameV) out.push(`${f.path}: its name writes ${nameV}; a release after V${LAST_INTEGER_BUILD} is v<MAJOR.MINOR.PATCH>`);
    if ((f.status === 'A' || f.status === 'R') && versionedName(f.path)) out.push(`${f.path}: a new feature file named for a version; name it for its feature`);
    for (const l of f.added) {
      const s = secretInLine(l.text);
      if (s) out.push(`${f.path}:${l.n}: ${s}; unstage it, commit nothing, and tell Mario the file and line`);
      const v = futureV(l.text);
      if (v) out.push(`${f.path}:${l.n}: ${v} names a release after V${LAST_INTEGER_BUILD}; write it v<MAJOR.MINOR.PATCH> (v0.${v.slice(1)}.0 if that is the build meant)`);
    }
  }
  const r = q.registry;
  if (r && r.after !== null && r.before !== null && r.after > r.before) {
    for (let d = r.before + 1; d <= r.after; d++) {
      if (!r.held(d)) out.push(`${REGISTRY_FILE}: the registry issues D${d} and no file under docs/decisions/ holds it; a D-code travels with its decision file, in one commit`);
    }
  }
  for (const { path, n, code } of newRulings(q.files)) {
    if (q.rulings && q.rulings.held(code)) out.push(`${path}:${n}: D${code} is taken: a decision file already holds its ruling; read the next free D-code (node tools/claims.mjs)`);
    for (const o of q.claims ? q.claims.others : []) {
      if (o.dcode !== null && o.dcode >= code) out.push(`${path}:${n}: D${code} overlaps ${o.ref}, which holds up to D${o.dcode}; read the next free D-code (node tools/claims.mjs)`);
    }
  }
  const c = q.claims;
  if (c) {
    const moved = c.version.after !== null && c.version.before !== null && SV.cmp(c.version.after, c.version.before) !== 0;
    if (moved) {
      for (const o of c.others) {
        if (o.version !== null && SV.cmp(o.version, c.version.after) >= 0) out.push(`${VERSION_FILE}: ${c.version.after} is taken: ${o.ref} holds ${o.version}; take the next number of the class Mario picked (node tools/claims.mjs)`);
      }
    }
    if (r && r.after !== null && r.before !== null && r.after > r.before) {
      for (const o of c.others) {
        if (o.dcode !== null && o.dcode > r.before) out.push(`${REGISTRY_FILE}: D${r.before + 1} to D${r.after} overlap ${o.ref}, which holds up to D${o.dcode}; read the next free D-code (node tools/claims.mjs)`);
      }
    }
  }
  return out;
}

/** Each ruling a commit's added lines issue: a heading `## D<n> P-<NAME>` in a decision file (an amendment's heading names one). */
export function newRulings(files) {
  const out = [];
  for (const f of files) {
    if (f.status === 'D' || !f.path.startsWith('docs/decisions/')) continue;
    for (const l of f.added) {
      const m = /^## D(\d+) P-/.exec(l.text);
      if (m) out.push({ path: f.path, n: l.n, code: Number(m[1]) });
    }
  }
  return out;
}

/**
 * What a commit's message breaks.
 * @param {{ message: string, version: { before: string | null, after: string | null }, headSubject?: string, golden: string[] }} q
 *   `golden` is every file under tests/snapshots/ the commit changes or removes (not the ones it adds);
 *   `headSubject` is the subject of the commit this one sits on, or replaces when it is an amend
 * @returns {string[]}
 */
export function judgeMessage(q) {
  const out = [];
  const lines = q.message.split('\n').filter((l) => !l.startsWith('#'));
  const subject = (lines.find((l) => l.trim()) || '').trim();
  if (/^(Merge|Revert|fixup!|squash!) /.test(subject)) return out;
  const named = /^[vV](\d+(?:\.\d+)*):/.exec(subject);
  const { before, after } = q.version;
  const moved = before !== null && after !== null && SV.cmp(before, after) !== 0;
  if (moved) {
    const want = 'v' + after + ': ';
    if (!subject.startsWith(want)) out.push(`the commit moves core's version to ${after}, so its subject starts "${want}<one line>"`);
  } else if (named && !(after !== null && named[1] === after && (q.headSubject || '').startsWith('v' + after + ':'))) {
    // (a release commit made again with --amend names its version over an index that already holds it)
    out.push(`the subject names ${named[0].slice(0, -1)} and ${VERSION_FILE} does not move in this commit; a pass that ships no version is "tests: Post-v${after ?? before ?? '<version>'} <one line>" (or docs:)`);
  }
  const body = lines.join('\n');
  const v = futureV(body);
  if (v) out.push(`the message writes ${v}; a release after V${LAST_INTEGER_BUILD} is v<MAJOR.MINOR.PATCH>`);
  if (q.golden.length && !/(?<![A-Za-z0-9])D\d{2,4}(?![0-9])/.test(body) && !/^Golden: \S.{7,}/m.test(body)) {
    out.push(`${q.golden.length} golden file(s) change (${q.golden.slice(0, 3).join(', ')}${q.golden.length > 3 ? ', …' : ''}) and the message names no ruling: name the D-code that moves them, or add a line "Golden: <why they change with no ruling>"`);
  }
  return out;
}

/**
 * The staged diff, read into files and their added lines.
 * @param {string} nameStatus `git diff --cached --name-status -z`
 * @param {string} patch `git diff --cached -U0 --no-color`
 */
export function readStaged(nameStatus, patch) {
  const parts = nameStatus.split('\0').filter((x) => x !== '');
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    const status = parts[i][0];
    if (status === 'R' || status === 'C') { files.push({ status, path: parts[i + 2], added: [] }); i += 2; } else { files.push({ status, path: parts[i + 1], added: [] }); i += 1; }
  }
  const by = new Map(files.map((f) => [f.path, f]));
  // A file's header runs from its `diff --git` line to its first hunk. Only there is `+++ ` the file's name: inside
  // a hunk it is an added line that itself starts with two pluses, and it is read like any other.
  let cur = null, n = 0, header = false;
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --git ')) { cur = null; header = true; continue; }
    if (header) {
      if (line.startsWith('+++ ')) cur = by.get(line.slice(4).replace(/^b\//, '').replace(/\t$/, '')) || null;
      const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
      if (h) { n = Number(h[1]); header = false; }
      continue;
    }
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (h) { n = Number(h[1]); continue; }
    if (cur && line.startsWith('+')) cur.added.push({ n: n++, text: line.slice(1) });
  }
  return files;
}

function main() {
  // `--repo <folder>` reads another repository: the guard's own test makes one in a temp folder.
  const at = process.argv.indexOf('--repo');
  const repo = at > 0 ? resolve(process.argv.splice(at, 2)[1]) : resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const env = gitFreeEnv();
  const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 512 * 1024 * 1024 });
  const show = (spec) => { try { return git('show', spec); } catch { return ''; } };
  const mode = process.argv[2];
  const fail = (what, problems) => {
    if (!problems.length) return;
    console.error(`guard: refused, ${what}:`);
    for (const p of problems) console.error('  ' + p);
    process.exit(1);
  };
  const version = { before: fileVersion(show('HEAD:' + VERSION_FILE)), after: fileVersion(show(':' + VERSION_FILE)) };

  if (mode === '--staged') {
    const files = readStaged(git('diff', '--cached', '--name-status', '-z'), git('diff', '--cached', '-U0', '--no-color', '--text'));
    const registry = { before: highestDCode(show('HEAD:' + REGISTRY_FILE)), after: highestDCode(show(':' + REGISTRY_FILE)), held: () => false };
    const moves = registry.after !== null && registry.before !== null && registry.after > registry.before;
    if (moves) {
      registry.held = (d) => {
        try { return git('grep', '--cached', '-l', '-w', 'D' + d, '--', 'docs/decisions').trim() !== ''; } catch { return false; }
      };
    }
    const issues = newRulings(files).length > 0;
    const rulings = {
      held: (d) => {
        try { return git('grep', '-l', '-E', `^## D${d} P-`, 'HEAD', '--', 'docs/decisions').trim() !== ''; } catch { return false; }
      },
    };
    let claims;
    if (moves || issues || (version.before !== null && version.after !== null && SV.cmp(version.before, version.after) !== 0)) {
      let branch = '';
      try { branch = git('branch', '--show-current').trim(); } catch { /* a detached HEAD has no branch to leave out */ }
      const merged = new Set(git('for-each-ref', '--merged', 'HEAD', '--format=%(refname:short)', 'refs/heads', 'refs/remotes/origin/dev').split('\n'));
      claims = { version, others: readClaims(repo).filter((r) => r.ref !== WORKING_TREE && r.ref !== branch && !merged.has(r.ref)) };
    }
    const problems = judgeStaged({ files, registry, claims, rulings });
    // The record is read as the commit would leave it, from the index, when the commit touches a part of it.
    if (files.some((f) => f.path === REGISTRY_FILE || f.path === VERSION_FILE || /^[^/]+\.html$/.test(f.path))) {
      const rootHtml = git('ls-files', '-z').split('\0').filter((p) => /^[^/]+\.html$/.test(p));
      problems.push(...judgeRecord({ versionFile: show(':' + VERSION_FILE), handoff: show(':' + REGISTRY_FILE), rootHtml, indexHtml: show(':index.html') }));
    }
    fail('the staged files', problems);
    return;
  }
  if (mode === '--message') {
    const message = readFileSync(process.argv[3], 'utf8');
    const golden = git('diff', '--cached', '--name-status', '-z', '--', 'tests/snapshots').split('\0').filter(Boolean)
      .reduce((acc, x, i, all) => (i % 2 === 0 && /^[MD]/.test(x) ? [...acc, all[i + 1]] : acc), []);
    let headSubject = '';
    try { headSubject = git('log', '-1', '--format=%s').trim(); } catch { /* the first commit sits on nothing */ }
    fail('the commit message', judgeMessage({ message, version, headSubject, golden }));
    return;
  }
  if (mode === '--all') {
    const files = git('ls-files', '-z').split('\0').filter((p) => p && p !== 'index.html' && !/\.(png|jpg|jpeg|gif|ico|br|pdf|woff2?|ttf|otf|zip|icns|webp|mp4)$/i.test(p));
    let hits = 0;
    for (const path of files) {
      let text;
      try { text = readFileSync(resolve(repo, path), 'utf8'); } catch { continue; }
      const sf = secretFile(path);
      if (sf) { hits++; console.log(`${path}: ${sf}`); }
      text.split('\n').forEach((line, i) => {
        const s = secretInLine(line);
        if (s) { hits++; console.log(`${path}:${i + 1}: ${s}: ${line.trim().slice(0, 120)}`); }
      });
    }
    console.log(`guard: ${files.length} tracked files read, ${hits} line(s) or file(s) would be refused if added today`);
    return;
  }
  console.error('usage: node tools/guard.mjs --staged | --message <file> | --all');
  process.exit(2);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
