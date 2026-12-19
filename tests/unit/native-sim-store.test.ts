// The simulator's store saved aside and put back (tests/measure/native-sim_store.mjs; Mario, Post-v1.4.1: a lesson
// becomes a check). The copying and the judging are plain functions over folders, so they are tested here on temp
// folders with made up bytes; the simulator itself is touched only by the tool's own commands.
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

type Saved = { files: Record<string, { sha256: string; bytes: number } | null> };
interface SimStore {
  APP_ID: string;
  STORE_FILES: string[];
  storeDir(container: string): string;
  refusedFolder(folder: string, repo: string): string | null;
  saveStore(from: string, to: string): Saved;
  restoreStore(from: string, to: string): { ok: boolean; lines: string[] };
}
const TESTS = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOOL = join(TESTS, 'measure', 'native-sim_store.mjs');
const S = (await import(pathToFileURL(TOOL).href)) as SimStore;
const sha = (text: string): string => createHash('sha256').update(text).digest('hex');

/** A temp folder with a store folder and a place to keep a copy. */
function withFolders(run: (store: string, copy: string) => void): void {
  const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'ia-simstore-')));
  try {
    const store = join(tmp, 'container', 'Documents', 'SQLite');
    mkdirSync(store, { recursive: true });
    run(store, join(tmp, 'scratch', 'copy'));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

describe("the simulator's store", () => {
  test('is The Asylum\'s, three files in the container\'s Documents/SQLite', () => {
    assert.equal(S.APP_ID, 'com.bigyerr.ironasylum');
    assert.deepEqual(S.STORE_FILES, ['iron-asylum-state', 'iron-asylum-state-wal', 'iron-asylum-state-shm']);
    assert.equal(S.storeDir('/sim/data/Containers/Data/Application/ABC'), '/sim/data/Containers/Data/Application/ABC/Documents/SQLite');
  });

  test('a copy is never kept inside the repository', () => {
    assert.match(String(S.refusedFolder('/repo/tests/measure/copy', '/repo')), /^\/repo\/tests\/measure\/copy is inside the repository/);
    assert.match(String(S.refusedFolder('/repo', '/repo')), /is inside the repository/);
    assert.equal(S.refusedFolder('/private/tmp/scratch/copy', '/repo'), null);
    assert.equal(S.refusedFolder('/repo-other/copy', '/repo'), null, 'a folder beside the repository is not inside it');
  });

  test('saved, written over by a test phone, and put back: the store is the copy saved, to the byte', () => {
    withFolders((store, copy) => {
      writeFileSync(join(store, 'iron-asylum-state'), 'his 36 keys');
      writeFileSync(join(store, 'iron-asylum-state-wal'), 'pages not yet folded in');
      const saved = S.saveStore(store, copy);
      assert.deepEqual(saved.files, {
        'iron-asylum-state': { sha256: sha('his 36 keys'), bytes: 11 },
        'iron-asylum-state-wal': { sha256: sha('pages not yet folded in'), bytes: 23 },
        'iron-asylum-state-shm': null,
      });
      // The look: a test phone's keys, and the files SQLite leaves beside them.
      writeFileSync(join(store, 'iron-asylum-state'), "a test phone's keys");
      writeFileSync(join(store, 'iron-asylum-state-wal'), 'the test phone wrote here');
      writeFileSync(join(store, 'iron-asylum-state-shm'), 'and here');
      const r = S.restoreStore(copy, store);
      assert.equal(r.ok, true);
      assert.equal(readFileSync(join(store, 'iron-asylum-state'), 'utf8'), 'his 36 keys');
      assert.equal(readFileSync(join(store, 'iron-asylum-state-wal'), 'utf8'), 'pages not yet folded in');
      assert.equal(existsSync(join(store, 'iron-asylum-state-shm')), false, 'a file that was not there when saved is removed');
      assert.deepEqual(r.lines, [
        'iron-asylum-state: put back, 11 bytes, sha256 ' + sha('his 36 keys') + ' (the saved one)',
        'iron-asylum-state-wal: put back, 23 bytes, sha256 ' + sha('pages not yet folded in') + ' (the saved one)',
        'iron-asylum-state-shm: was not there when saved, removed',
      ]);
    });
  });

  test('a copy that changed since it was saved is refused, and the store is left as it stands', () => {
    withFolders((store, copy) => {
      writeFileSync(join(store, 'iron-asylum-state'), 'his 36 keys');
      S.saveStore(store, copy);
      writeFileSync(join(store, 'iron-asylum-state'), "a test phone's keys");
      writeFileSync(join(copy, 'iron-asylum-state'), 'his 36 keys, edited');
      const r = S.restoreStore(copy, store);
      assert.equal(r.ok, false);
      assert.match(r.lines[0]!, /^iron-asylum-state: the copy in .* is not the copy that was saved \(its hash moved, or it is gone\): nothing is put back$/);
      assert.equal(readFileSync(join(store, 'iron-asylum-state'), 'utf8'), "a test phone's keys");
      rmSync(join(copy, 'iron-asylum-state'));
      assert.equal(S.restoreStore(copy, store).ok, false, 'a copy that is gone is refused the same way');
    });
  });

  test('with no save made, nothing is put back', () => {
    withFolders((store, copy) => {
      writeFileSync(join(store, 'iron-asylum-state'), 'his 36 keys');
      const r = S.restoreStore(copy, store);
      assert.equal(r.ok, false);
      assert.match(r.lines[0]!, /^no save was made in /);
      assert.equal(readFileSync(join(store, 'iron-asylum-state'), 'utf8'), 'his 36 keys');
    });
  });

  test('the tool stops the app, reads the path afresh on every call, and prints no key or value', () => {
    const tool = readFileSync(TOOL, 'utf8');
    assert.ok(tool.includes("execFileSync('xcrun', ['simctl', 'get_app_container', 'booted', APP_ID, 'data']"));
    assert.equal(tool.split('container()').length - 1, 3, 'path, seed, and a save or a restore each read it when they run');    assert.ok(tool.includes("const stop = () => spawnSync('xcrun', ['simctl', 'terminate', 'booted', APP_ID]);"));
    assert.ok(tool.includes('already holds a save: a second save would replace the copy the session began on'));
    assert.equal(/console\.log\([^)]*readFileSync/.test(tool), false);
  });
});
