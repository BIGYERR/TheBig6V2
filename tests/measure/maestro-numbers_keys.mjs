#!/usr/bin/env node
// The Expo app's store on the simulator, as an object of its ia_ keys (the numbers check's one seeded state, handed to
// the old app). The app is stopped first, so its last writes are in the file.
//
//   node measure/maestro-numbers_keys.mjs <udid> <out.json>
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const [device, out] = process.argv.slice(2);
if (!device || !out) { console.error('usage: maestro-numbers_keys.mjs <udid> <out.json>'); process.exit(2); }
spawnSync('xcrun', ['simctl', 'terminate', device, 'com.bigyerr.ironasylum']);
const data = execFileSync('xcrun', ['simctl', 'get_app_container', device, 'com.bigyerr.ironasylum', 'data'], { encoding: 'utf8' }).trim();
const db = new DatabaseSync(join(data, 'Documents', 'SQLite', 'iron-asylum-state'), { readOnly: true });
const rows = db.prepare('SELECT key, value FROM storage ORDER BY key').all();
const keys = Object.fromEntries(rows.filter((r) => String(r.key).startsWith('ia_')).map((r) => [r.key, r.value]));
writeFileSync(out, JSON.stringify(keys, null, 1) + '\n');
console.log('keys: ' + Object.keys(keys).length + ' ia_ keys written to ' + out + ': ' + Object.keys(keys).join(', '));
