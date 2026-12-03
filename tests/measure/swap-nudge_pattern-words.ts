// swap-nudge: the word the swap nudge prints for a move's pattern (handoff section 12, swipe-deck.md's pop-ups entry).
// Read-only. The nudge's toast is 'Done. <to> is your <word> from here.', where <word> is _pattern(from) with '_' read
// as a space, or 'main' when the move has no pattern (day-status.ts acceptSwapNudge; the beta's deck-writes.ts through
// nudgeSlot). On every program of the 864 lattice and the seeded set, counts each item drawn by the word the nudge
// would print were that move the one swapped away, and the distinct moves behind each word.
// Usage: cd tests && node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/swap-nudge_pattern-words.ts
process.env['TZ'] = 'America/New_York';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import type { Cfg } from '@ia/core';
import { fixtures, loadApp, pinClock, REPO } from '../support/app.ts';
import { PROGRAMS } from '../support/programs.ts';
const require = createRequire(import.meta.url);
const L = require('../lattice193.js');
const PAGE = join(REPO, 'dist-github-pages', 'index.html');
const TODAY = new Date(2026, 9, 11, 12, 0, 0);
const out: string[] = [];
const say = (s = ''): void => { out.push(s); console.log(s); };
const CFGS: [string, Cfg][] = [];
for (const c of L.FULL) CFGS.push(['lattice ' + c.tag, { ...fixtures.HALF_MANNY, ...c.over } as Cfg]);
for (const [n, c] of Object.entries(PROGRAMS)) CFGS.push(['seeded ' + n, c as Cfg]);
const IA = loadApp({ file: PAGE }); pinClock(IA, TODAY);
const word = (name: string): string => String(IA.eval('_pattern')(name) || 'main').replace(/_/g, ' ');
const items = new Map<string, number>();
const moves = new Map<string, Set<string>>();
const progs = new Map<string, Set<string>>();
let total = 0;
for (const [tag, c] of CFGS) {
  const p = IA.buildProgram(JSON.parse(JSON.stringify(c)));
  for (const w of Object.keys(p.weeks)) for (const d of Object.keys(p.weeks[w])) for (const s of p.weeks[w][d]?.sections || []) for (const i of s.items || []) {
    if (!i || !i.name || i.type === 'cardio' || /run|walk|spin|row erg|bike/i.test(String(i.type || ''))) continue;
    const k = word(i.name);
    total++;
    items.set(k, (items.get(k) || 0) + 1);
    if (!moves.has(k)) moves.set(k, new Set());
    moves.get(k)!.add(i.name);
    if (!progs.has(k)) progs.set(k, new Set());
    progs.get(k)!.add(tag);
  }
}
say('# The swap nudge\'s pattern word, measured on 0.263.0 (the built page)');
say('');
say(`Programs: ${CFGS.length} (${L.FULL.length} lattice, ${Object.keys(PROGRAMS).length} seeded). Items drawn (no cardio): ${total}.`);
say('');
say('| word printed | items | share | distinct moves | programs | example moves |');
say('|---|---:|---:|---:|---:|---|');
for (const [k, n] of [...items].sort((a, b) => b[1] - a[1])) {
  const ex = [...moves.get(k)!].slice(0, 3).join('; ');
  say(`| ${k} | ${n} | ${(100 * n / total).toFixed(1)}% | ${moves.get(k)!.size} | ${progs.get(k)!.size} | ${ex} |`);
}
writeFileSync(join(REPO, 'tests', 'measure', 'swap-nudge_pattern-words.out.md'), out.join('\n') + '\n');
