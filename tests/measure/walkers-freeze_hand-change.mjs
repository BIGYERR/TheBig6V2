#!/usr/bin/env node
// The walkers' freeze: changes one thing in a walk's record by hand, to see its walk turn red (a record is
// regenerated, never edited). Run it on a COPY of the record's folder, never on tests/snapshots/walks itself.
//   node tests/measure/walkers-freeze_hand-change.mjs <record.json | record.json.br> <eq|in|store|keys|roll> [nth] [--fix-seal]
// <kind> is the kind of line changed (a comparison's digest, an input's value, a key's digest, a rolled run's digest);
// nth picks which one; --fix-seal puts the test's seal right too, as someone who knew the format could, so what turns
// the walk red is the changed line and not the seal. A rolled record (.json.br) is unpacked, changed and packed again.
// Of a line of keys it changes one key's value, or the name its long value is held under; never ia_active while the
// line holds another key, since the app's own launch puts a pointer that leads nowhere right and the walk then reads
// the same (found at the freeze's third slice). A line it cannot change is passed over for the next of its kind.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';
const [file, kind, nth = '5', keep] = process.argv.slice(2);
const packed = file.endsWith('.br');
const lines = (packed ? brotliDecompressSync(readFileSync(file)).toString('utf8') : readFileSync(file, 'utf8')).split('\n');
let seen = 0, done = false;
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (!l.startsWith('   ["' + kind + '"')) continue;
  if (++seen < Number(nth)) continue;
  const e = JSON.parse(l.replace(/,$/, ''));
  if (kind === 'eq' || kind === 'roll') e[2] = (e[2][0] === '0' ? '1' : '0') + e[2].slice(1);
  else if (kind === 'in') e[2] = typeof e[2] === 'number' ? e[2] + 1 : typeof e[2] === 'boolean' ? !e[2] : String(e[2]) + 'x';
  else if (kind === 'store' || kind === 'keys') {
    const other = (c) => (c === '0' ? '1' : '0');
    const ks = Object.keys(e[2].set);
    const k = ks.find((x) => x !== 'ia_active') ?? ks[0];
    if (!k) continue;
    const v = e[2].set[k];
    // A value held in the line itself, or the name a long value is held under (['#', name]).
    e[2].set[k] = typeof v === 'string' ? other(v[0]) + v.slice(1) : [v[0], other(v[1][0]) + v[1].slice(1)];
  }
  const changed = '   ' + JSON.stringify(e) + (l.endsWith(',') ? ',' : '');
  if (changed === l) continue;
  lines[i] = changed;
  console.log('changed line ' + (i + 1) + ': ' + lines[i].slice(0, 140));
  done = true;
  if (keep === '--fix-seal') {
    // The seal put right by hand too, as someone who knew the format could: the digests are then what turns it red.
    let a = i; while (!/"entries": \[$/.test(lines[a])) a--;
    let b = i; while (!/^  \]\}/.test(lines[b])) b++;
    const entries = lines.slice(a + 1, b).map((x) => JSON.stringify(JSON.parse(x.replace(/,$/, ''))));
    const seal = createHash('sha256').update(entries.join('\n'), 'utf8').digest('hex').slice(0, 20);
    lines[a] = lines[a].replace(/"seal": "[0-9a-f]+"/, '"seal": "' + seal + '"');
  }
  break;
}
if (!done) { console.error('nothing changed'); process.exit(1); }
writeFileSync(file, packed ? brotliCompressSync(Buffer.from(lines.join('\n'), 'utf8')) : lines.join('\n'));
