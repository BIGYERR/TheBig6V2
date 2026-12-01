// engine-rulings: P-POWERPAIR measured again, with the power moves grouped by training METHOD instead of by jump
// direction. Read-only. Mario, 2026-11-30, after the sources were read: the six-family table counted a loaded slow jump
// and an unloaded fast hop (Trap bar jump + Pogo hops) as one family, while Cormie, McGuigan and Newton (Sports Med
// 2011) and Haff and Nimphius (SCJ 2012) treat them as two methods, and runners need fast-contact work on purpose.
//
// Groups (typed by hand; contact time over 250 ms is slow stretch-shortening, under it fast):
//   loaded ballistic   a jump with load in the hands
//   lift               the Olympic lift and kettlebell derivatives
//   slow plyo          unloaded jumps with a long contact or no rebound (countermovement, onto a box, split jumps)
//   fast plyo          unloaded reactive contacts (pogo hops, bounds, the depth fall, repeated tuck jumps)
//   upper or med ball  plyo pushups, throws, slams
// The candidate keeps the lead as drawn; the second slot is the first later member of the shuffled legal pool from
// another group; same group only when no other is legal. A second variant merges loaded ballistic and lift.
// Builds the 864 lattice, power-block_set-count.js's NSW set B (324) and the ten seeded programs, page and candidates.
//
// Usage: cd tests && node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/engine-rulings_powermethod.ts <scratch dir>
//        (writes tests/measure/engine-rulings_powermethod.out.md)
process.env['TZ'] = 'America/New_York';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import type { Cfg } from '@ia/core';
import { fixtures, loadApp, pinClock, progDigest, REPO } from '../support/app.ts';
import { PROGRAMS } from '../support/programs.ts';
const require = createRequire(import.meta.url);
const L = require('../lattice193.js');
const H = require('../harness.js');

const SCRATCH = process.argv[2]!;
mkdirSync(SCRATCH, { recursive: true });
const PAGE = join(REPO, 'dist-github-pages', 'index.html');
const html = readFileSync(PAGE, 'utf8');
const TODAY = new Date(2026, 9, 11, 12, 0, 0);
const out: string[] = [];
const say = (s = ''): void => { out.push(s); console.log(s); };

const GROUP_SRC = `function _powerGroup(n){const N=String(n).toLowerCase();
if(/trap bar jump/.test(N))return 'loaded ballistic';
if(/clean|snatch|swing|jerk|push press|thruster/.test(N))return 'lift';
if(/pogo|bound|depth|tuck jump/.test(N))return 'fast plyo';
if(/push ?up|wall ball|slam|throw|med ball/.test(N))return 'upper or med ball';
return 'slow plyo';}`;
const MERGED_SRC = GROUP_SRC.replace("return 'loaded ballistic'", "return 'loaded'").replace("return 'lift'", "return 'loaded'");
// eslint-disable-next-line no-new-func
const group = new Function('n', GROUP_SRC.replace(/^function _powerGroup\(n\)\{/, '').replace(/\}$/, '')) as (n: string) => string;

const once = (src: string, from: string, to: string): string => {
  const k = src.split(from).length - 1;
  if (k !== 1) throw new Error('anchor occurs ' + k + ' times: ' + from.slice(0, 80));
  return src.replace(from, to);
};
function candidate(groupSrc: string): string {
  let s = once(html, 'function _powerAllowed(', groupSrc + '\nfunction _powerPair(sh){if(sh.length<2)return sh;const f=_powerGroup(sh[0]);const j=sh.findIndex((n,i)=>i>0&&_powerGroup(n)!==f);return j<0?sh.slice(0,2):[sh[0],sh[j]];}\nfunction _powerAllowed(');
  s = once(s, 'const pw=pick(_powerLegal,2,blockSeed(w)+18);', 'const pw=_powerPair(pick(_powerLegal,_powerLegal.length,blockSeed(w)+18));');
  return once(s, 'const pw=pick(_powerLegal,2,blockSeed(w)+15);', 'const pw=_powerPair(pick(_powerLegal,_powerLegal.length,blockSeed(w)+15));');
}
const PAGES: [string, string][] = [['page', PAGE]];
for (const [tag, src] of [['method', GROUP_SRC], ['merged', MERGED_SRC]] as const) {
  const f = join(SCRATCH, 'page_powermethod_' + tag + '.html'); writeFileSync(f, candidate(src)); PAGES.push([tag, f]);
}

const GOALS = {
  pace: { id: 'run_pace_goal', label: 'Hit a Pace / Time Goal', targetDist: '1.5', paceUnit: 'mi', targetMins: '12', targetSecs: '0', mileBestMins: '8', mileBestSecs: '15' },
  base: { id: 'run_base', label: 'Base', mileBestMins: '11', mileBestSecs: '0', baselineDist: '2', baseline: '2mi' },
};
const CFGS: [string, Cfg][] = [];
for (const c of L.FULL) CFGS.push(['lattice ' + c.tag, { ...fixtures.HALF_MANNY, ...c.over } as Cfg]);
for (const g of Object.keys(GOALS) as (keyof typeof GOALS)[]) for (const focus of ['support_athletic', 'support_prevention']) for (const equipment of ['crossfit', 'commercial', 'home_full'])
  for (const experience of ['beginner', 'intermediate', 'advanced']) for (const ageBracket of ['18-35', '36-54', '55+']) for (const seed of [1013, 3039, 76308])
    CFGS.push(['nsw ' + [g, focus, equipment, experience, ageBracket, seed].join(' '), { name: 'M', primaryPath: 'test', cardioTypes: ['run'], cardioGoals: { run: GOALS[g] }, liftingFocus: focus, experience, ageBracket,
      equipment, unit: 'lbs', restDays: ['sun', 'wed'], days: H.DAYS.slice(), bench: 135, squat: 185, deadlift: 225, seed } as unknown as Cfg]);
for (const [n, c] of Object.entries(PROGRAMS)) CFGS.push(['seeded ' + n, c as Cfg]);

type Block = { k: string; names: string[]; text: string };
type Built = { blocks: Map<string, Block[]>; cards: Map<string, Map<string, string>>; digest: Map<string, string> };
function build(file: string): Built {
  const IA = loadApp({ file }); pinClock(IA, TODAY);
  const blocks = new Map<string, Block[]>(), cards = new Map<string, Map<string, string>>(), digest = new Map<string, string>();
  for (const [n, c] of CFGS) {
    const p = IA.buildProgram(JSON.parse(JSON.stringify(c)));
    const bl: Block[] = [], cm = new Map<string, string>();
    for (const w of Object.keys(p.weeks)) for (const d of Object.keys(p.weeks[w])) {
      const day = p.weeks[w][d] || {};
      cm.set('W' + w + ' ' + d, (day.sections || []).map((s: any) => s.label + ': ' + (s.items || []).map((i: any) => i.name + ' ' + i.detail).join(' | ')).join('\n'));
      for (const s of day.sections || []) if (/^power\b/i.test(s.label || '')) bl.push({ k: 'W' + w + ' ' + d, names: s.items.map((i: any) => i.name), text: s.items.map((i: any) => i.name + ' ' + i.detail).join(' | ') });
    }
    blocks.set(n, bl); cards.set(n, cm); digest.set(n, progDigest(p));
  }
  return { blocks, cards, digest };
}
const R = new Map<string, Built>();
for (const [tag, f] of PAGES) R.set(tag, build(f));

say('# P-POWERPAIR by method (generated by `tests/measure/engine-rulings_powermethod.ts`)');
say();
say('Page ' + (/name="ia-version" content="([^"]+)"/.exec(html) || [])[1] + '. Builds: ' + CFGS.length + ' (lattice 864, NSW set B 324, seeded ' + Object.keys(PROGRAMS).length + ').');
say('Groups by method (typed by hand): loaded ballistic (Trap bar jump), lift (clean, snatch, swing), slow plyo (unloaded jumps with a long contact: jump squats, broad, box, split jumps),');
say('fast plyo (pogo hops, bounds, the depth fall, tuck jumps), upper or med ball (plyo pushups, wall balls). "merged" counts loaded ballistic and lift as one group.');
say();
const pool = new Set<string>(); for (const b of R.get('page')!.blocks.values()) for (const x of b) x.names.forEach(n => pool.add(n));
say('Every power move drawn on the page, by group:');
const byG = new Map<string, string[]>(); for (const n of [...pool].sort()) { const g = group(n); byG.set(g, [...(byG.get(g) || []), n]); }
for (const [g, ns] of byG) say('- ' + g + ': ' + ns.join(', '));
say();
const tally = (M: Map<string, Block[]>) => {
  let two = 0, same = 0, sameMerged = 0, fast = 0, all = 0; const pairs = new Map<string, number>();
  const mg = (n: string) => { const g = group(n); return g === 'lift' || g === 'loaded ballistic' ? 'loaded' : g; };
  for (const bl of M.values()) for (const b of bl) {
    all++; if (b.names.some(n => group(n) === 'fast plyo')) fast++;
    if (b.names.length < 2) continue; two++;
    const g = b.names.map(group); const key = [...g].sort().join(' + '); pairs.set(key, (pairs.get(key) || 0) + 1);
    if (g[0] === g[1]) same++; if (mg(b.names[0]!) === mg(b.names[1]!)) sameMerged++;
  }
  return { all, two, same, sameMerged, fast, pairs };
};
const T = new Map([...R].map(([k, v]) => [k, tally(v.blocks)]));
say('| | page | method | merged |');
say('|---|---|---|---|');
for (const [lab, key] of [['power blocks', 'all'], ['two-move blocks', 'two'], ['both moves one group (5 groups)', 'same'], ['both moves one group (loaded merged)', 'sameMerged'], ['blocks with a fast-contact move', 'fast']] as const)
  say('| ' + lab + ' | ' + ['page', 'method', 'merged'].map(t => (T.get(t) as any)[key]).join(' | ') + ' |');
say();
say('Two-move blocks by the groups they pair (page → method → merged):');
const keys = new Set<string>(); for (const t of T.values()) for (const k of t.pairs.keys()) keys.add(k);
for (const k of [...keys].sort((a, b) => (T.get('page')!.pairs.get(b) || 0) - (T.get('page')!.pairs.get(a) || 0)))
  say('- ' + k + ': ' + ['page', 'method', 'merged'].map(t => T.get(t)!.pairs.get(k) || 0).join(' → '));
say();
for (const tag of ['method', 'merged']) {
  const A = R.get('page')!, B = R.get(tag)!;
  let progs = 0, lat = 0, nsw = 0; const seeded: string[] = []; const ex = new Map<string, number>();
  for (const [n, bl] of A.blocks) {
    const bb = B.blocks.get(n)!; let moved = false;
    bl.forEach((b, i) => { if (b.text !== bb[i]!.text) { moved = true; const k = b.names.join(' + ') + ' → ' + bb[i]!.names.join(' + '); ex.set(k, (ex.get(k) || 0) + 1); } });
    if (A.digest.get(n) !== B.digest.get(n)) moved = true;
    if (moved) { progs++; if (n.startsWith('lattice')) lat++; else if (n.startsWith('nsw')) nsw++; else seeded.push(n.slice(7)); }
  }
  say('## Candidate: ' + tag);
  say();
  say('Programs that move: ' + progs + ' of ' + CFGS.length + ' (lattice ' + lat + ', NSW set B ' + nsw + ', seeded ' + seeded.length + (seeded.length ? ': ' + seeded.join('; ') : '') + ').');
  const hm = 'seeded half-manny (Mario, NRC half, crossfit)';
  say('HALF_MANNY digest: ' + A.digest.get(hm) + ' → ' + B.digest.get(hm) + (A.digest.get(hm) === B.digest.get(hm) ? ' (unchanged)' : ''));
  say();
  say('Pairs that change (lead kept; blocks):');
  [...ex.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, c]) => say('- ' + c + ' × ' + k));
  say();
  for (const s of seeded) {
    const n = 'seeded ' + s; const ca = A.cards.get(n)!, cb = B.cards.get(n)!;
    say('Changed cards, ' + s + ':');
    for (const [d, t] of ca) if (cb.get(d) !== t) { say('- ' + d + ' before: `' + (t.split('\n').find(x => /^power/i.test(x)) || '') + '`'); say('  ' + d + ' after:  `' + (cb.get(d)!.split('\n').find(x => /^power/i.test(x)) || '') + '`'); }
    say();
  }
}
writeFileSync(join(REPO, 'tests', 'measure', 'engine-rulings_powermethod.out.md'), out.join('\n') + '\n');
