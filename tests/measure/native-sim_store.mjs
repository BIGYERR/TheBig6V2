#!/usr/bin/env node
// native-sim: the simulator's store saved aside and put back, as one command each (Mario, Post-v1.4.1: a lesson
// becomes a check). A look at a piece the copy of his backup has no day for is made on a test phone's keys, and his
// copy is put back after. Done by hand, that was six steps a session had to remember in order, and three sessions
// paid for one of them: the data container moves at every install (three builds, three paths; a path kept from the
// first read "unable to open database"), a launch writes (3 of 36 keys had changed before the store was saved), and
// the copy put back must be the copy saved.
//
//   node measure/native-sim_store.mjs save <folder>      before the session's first simulator build: the app
//        stopped, the container's path read afresh, the store's files copied to <folder>, each hash printed
//   node measure/native-sim_store.mjs restore <folder>   the app stopped, the path read afresh, the store's files put
//        back exactly as saved (one that was not there when saved is removed), each hash read again and held equal
//        to the saved one: a difference is refused, and says so
//   node measure/native-sim_store.mjs seed [now]         the app stopped, a test phone's keys written into the store
//        (measure/native-sim_seed.ts, a fresh HALF_MANNY); refused until a save has been made in this folder's name
//   node measure/native-sim_store.mjs path               the store's path as it stands, and whether the app holds one
//
// From tests/. <folder> is in the session's scratchpad: one inside the repository is refused, since what the store
// holds is Mario's own data and never reaches a tracked place. Only counts and hashes are printed, never a key or a
// value. Only the booted simulator's store is ever written, never a phone's. The copying and the judging are plain
// functions over folders (tests/unit/native-sim-store.test.ts); the simulator is touched at the bottom alone.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const APP_ID = 'com.bigyerr.ironasylum';
/** The store and the two files SQLite keeps beside it while it is open. */
export const STORE_FILES = ['iron-asylum-state', 'iron-asylum-state-wal', 'iron-asylum-state-shm'];
const RECORD = 'store.json';

/** Where the store's files live inside the app's data container. */
export function storeDir(container) {
  return join(container, 'Documents', 'SQLite');
}

const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

/** Why a folder may not hold a copy of the store, or null: it is inside the repository. */
export function refusedFolder(folder, repo) {
  const f = resolve(folder), r = resolve(repo);
  return f === r || f.startsWith(r + sep) ? `${f} is inside the repository: what the store holds is Mario's own data, and a copy of it goes in the session's scratchpad` : null;
}

/**
 * Copies the store's files from `from` into `to` and records which were there, with each one's hash and size.
 * @returns {{ files: Record<string, { sha256: string, bytes: number } | null> }}
 */
export function saveStore(from, to) {
  mkdirSync(to, { recursive: true });
  const files = {};
  for (const name of STORE_FILES) {
    const src = join(from, name);
    rmSync(join(to, name), { force: true });
    if (!existsSync(src)) { files[name] = null; continue; }
    copyFileSync(src, join(to, name));
    files[name] = { sha256: sha(join(to, name)), bytes: readFileSync(join(to, name)).length };
  }
  const record = { files };
  writeFileSync(join(to, RECORD), JSON.stringify(record, null, 2) + '\n');
  return record;
}

/**
 * Puts the saved files back into `to` exactly as saved, and reads each hash again.
 * @returns {{ ok: boolean, lines: string[] }} `ok` is false when a file put back is not the file saved, or no save
 *   was made
 */
export function restoreStore(from, to) {
  if (!existsSync(join(from, RECORD))) return { ok: false, lines: [`no save was made in ${from} (no ${RECORD}): nothing is put back`] };
  const { files } = JSON.parse(readFileSync(join(from, RECORD), 'utf8'));
  const lines = [];
  let ok = true;
  // The copies are checked before anything is written: a copy changed since it was saved is never put back.
  for (const name of STORE_FILES) {
    const saved = files[name];
    if (saved && (!existsSync(join(from, name)) || sha(join(from, name)) !== saved.sha256)) {
      return { ok: false, lines: [`${name}: the copy in ${from} is not the copy that was saved (its hash moved, or it is gone): nothing is put back`] };
    }
  }
  mkdirSync(to, { recursive: true });
  for (const name of STORE_FILES) {
    const saved = files[name];
    rmSync(join(to, name), { force: true });
    if (!saved) { lines.push(`${name}: was not there when saved, removed`); continue; }
    copyFileSync(join(from, name), join(to, name));
    const now = sha(join(to, name));
    if (now !== saved.sha256) { ok = false; lines.push(`${name}: PUT BACK WRONG, saved ${saved.sha256} and the store now reads ${now}`); } else lines.push(`${name}: put back, ${saved.bytes} bytes, sha256 ${now} (the saved one)`);
  }
  return { ok, lines };
}

function main() {
  const TESTS = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const REPO = resolve(TESTS, '..');
  const [cmd, arg] = process.argv.slice(2);
  const fail = (msg) => { console.error('native-sim_store: ' + msg); process.exit(1); };
  if (!['save', 'restore', 'seed', 'path'].includes(cmd)) fail('usage: node measure/native-sim_store.mjs save <folder> | restore <folder> | seed [now] | path');
  // The container moves at every install, so its path is read here, on every call, and never kept.
  const container = () => {
    try { return execFileSync('xcrun', ['simctl', 'get_app_container', 'booted', APP_ID, 'data'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch (e) { return fail('no booted simulator holds the app (' + String(e.stderr || e.message).trim().split('\n')[0] + '). Boot it by the panel\'s attach, and build the app first'); }
  };
  const stop = () => spawnSync('xcrun', ['simctl', 'terminate', 'booted', APP_ID]);
  if (cmd === 'path') {
    const dir = storeDir(container());
    console.log(join(dir, STORE_FILES[0]));
    console.log(existsSync(join(dir, STORE_FILES[0])) ? 'the app holds a store there' : 'the app holds no store there yet (it has not been launched)');
    return;
  }
  if (cmd === 'seed') {
    stop();
    const store = join(storeDir(container()), STORE_FILES[0]);
    const r = spawnSync('node', ['--no-warnings', '--import', './measure/native-deck-popups_resolve.mjs', 'measure/native-sim_seed.ts', store, ...(arg ? [arg] : [])], { cwd: TESTS, stdio: 'inherit' });
    process.exit(r.status ?? 1);
  }
  if (!arg) fail(cmd + ' needs the folder the copy lives in');
  const refused = refusedFolder(arg, REPO);
  if (refused) fail(refused);
  stop();
  const dir = storeDir(container());
  if (cmd === 'save') {
    if (existsSync(join(resolve(arg), RECORD))) fail(`${resolve(arg)} already holds a save: a second save would replace the copy the session began on. Name another folder, or restore first`);
    const { files } = saveStore(dir, resolve(arg));
    for (const name of STORE_FILES) console.log(files[name] ? `${name}: saved, ${files[name].bytes} bytes, sha256 ${files[name].sha256}` : `${name}: not there`);
    console.log(`native-sim_store: saved from ${dir} to ${resolve(arg)}. Put it back with: node measure/native-sim_store.mjs restore ${resolve(arg)}`);
    return;
  }
  const r = restoreStore(resolve(arg), dir);
  for (const l of r.lines) console.log(l);
  if (!r.ok) fail('the store was NOT put back as saved');
  console.log(`native-sim_store: the store in ${dir} is the copy that was saved.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
