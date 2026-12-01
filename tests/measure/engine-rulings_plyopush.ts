// engine-rulings: Plyo pushups' dose in a power block. Read-only. Mario, 2026-11-30, after the sources were read:
// the strength cue (`N sets — RPE 8 (stop 2 reps short of failure)`) goes, and the power dose is measured with Plyo
// pushups priced as a max-intent move (NSCA's power rows: 3 to 5 sets of 1 to 5 reps) beside the 10-rep tier.
// Three candidates, each source surgery on the page's text:
//   sweep    the bodyweight sweep keeps their dose (`plyo push|clap push` joins _BW_KEEP_FIXED); the 0.5 tier, 10 reps
//   priced   sweep, and the cost row moves them 0.5 → 1.0 (max intent: D260's 3 to 5 sets, reps 3 lead / 5 second);
//            a workaround injury then drops them (the gate keeps only the 0.5 tier)
//   kept     priced, but the workaround gate still lets them through (a plyo pushup has no leg landing)
// Builds the 864 lattice, the 324 NSW programs of power-block_set-count.js and the ten seeded programs.
//
// Usage: cd tests && node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/engine-rulings_plyopush.ts <scratch dir>
//        (writes tests/measure/engine-rulings_plyopush.out.md)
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
const once = (src: string, from: string, to: string): string => {
  const k = src.split(from).length - 1;
  if (k !== 1) throw new Error('anchor occurs ' + k + ' times: ' + from.slice(0, 80));
  return src.replace(from, to);
};
const sweep = (s: string) => once(s, 'const _BW_KEEP_FIXED=/wall sit|', 'const _BW_KEEP_FIXED=/plyo push|clap push|wall sit|');
const priced = (s: string) => once(once(sweep(s), '[/ball slam|wall ball|plyo push|clap push|kettlebell swing/i,', '[/ball slam|wall ball|kettlebell swing/i,'),
  '[/clean|snatch|jerk|push press|thruster/i,', '[/clean|snatch|jerk|push press|thruster|plyo push|clap push/i,');
const kept = (s: string) => once(priced(s), "if(injury && injury.tier==='workaround' && c > 0.5) return false;",
  "if(injury && injury.tier==='workaround' && c > 0.5 && !/plyo push|clap push/i.test(name)) return false;");
const PAGES: [string, string][] = [['page', PAGE]];
for (const [tag, f] of [['sweep', sweep], ['priced', priced], ['kept', kept]] as const) {
  const file = join(SCRATCH, 'page_plyopush_' + tag + '.html'); writeFileSync(file, f(html)); PAGES.push([tag, file]);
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

type Built = { cards: Map<string, Map<string, string>>; digest: Map<string, string>; plyo: Map<string, number>; blocks: number };
function build(file: string): Built {
  const IA = loadApp({ file }); pinClock(IA, TODAY);
  const cards = new Map<string, Map<string, string>>(), digest = new Map<string, string>(), plyo = new Map<string, number>(); let blocks = 0;
  for (const [n, c] of CFGS) {
    const p = IA.buildProgram(JSON.parse(JSON.stringify(c))); const cm = new Map<string, string>();
    for (const w of Object.keys(p.weeks)) for (const d of Object.keys(p.weeks[w])) {
      const day = p.weeks[w][d] || {}; const secs = day.sections || [];
      const pw = secs.filter((s: any) => /^power\b/i.test(s.label || ''));
      blocks += pw.length;
      cm.set('W' + w + ' ' + d, pw.map((s: any) => s.label + ': ' + s.items.map((i: any) => i.name + ' ' + i.detail).join(' | ')).join('\n'));
      for (const s of pw) for (const i of s.items) if (/plyo push|clap push/i.test(i.name)) { const k = String(i.detail).replace(/^\d+/, 'N'); plyo.set(k, (plyo.get(k) || 0) + 1); }
    }
    cards.set(n, cm); digest.set(n, progDigest(p));
  }
  return { cards, digest, plyo, blocks };
}
const R = new Map<string, Built>(); for (const [t, f] of PAGES) R.set(t, build(f));
say('# Plyo pushups in a power block (generated by `tests/measure/engine-rulings_plyopush.ts`)');
say();
say('Page ' + (/name="ia-version" content="([^"]+)"/.exec(html) || [])[1] + '. Builds: ' + CFGS.length + ' (lattice 864, NSW set B 324, seeded ' + Object.keys(PROGRAMS).length + '). Candidates: sweep (10-rep tier kept), priced (max intent, cost 1.0; workaround drops them), kept (priced, workaround keeps them).');
say();
for (const [t] of PAGES) {
  const b = R.get(t)!; const tot = [...b.plyo.values()].reduce((a, x) => a + x, 0);
  say('## ' + t + ': ' + tot + ' Plyo pushups items in power blocks; power blocks ' + b.blocks);
  [...b.plyo.entries()].sort((a, x) => x[1] - a[1]).forEach(([k, c]) => say('- ' + c + ' × `' + k + '`'));
  // sets distribution
  if (t !== 'page') {
    const A = R.get('page')!; let progs = 0, lat = 0, nsw = 0, days = 0; const seeded: string[] = [];
    for (const [n, cm] of A.cards) { const cb = b.cards.get(n)!; let moved = false; for (const [d, x] of cm) if (cb.get(d) !== x) { moved = true; days++; } if (A.digest.get(n) !== b.digest.get(n)) moved = true; if (moved) { progs++; if (n.startsWith('lattice')) lat++; else if (n.startsWith('nsw')) nsw++; else seeded.push(n.slice(7)); } }
    say(); say('Programs that move: ' + progs + ' (lattice ' + lat + ', NSW ' + nsw + ', seeded ' + seeded.length + (seeded.length ? ': ' + seeded.join('; ') : '') + '); power days that change ' + days + '.');
    const hm = 'seeded half-manny (Mario, NRC half, crossfit)';
    say('HALF_MANNY digest: ' + A.digest.get(hm) + ' → ' + b.digest.get(hm) + (A.digest.get(hm) === b.digest.get(hm) ? ' (unchanged)' : ''));
    let shown = 0;
    for (const n of [...seeded.map(s => 'seeded ' + s), ...[...A.cards.keys()].filter(k => !k.startsWith('seeded'))]) {
      if (shown >= 6) break; const ca = A.cards.get(n)!, cb = b.cards.get(n)!;
      for (const [d, x] of ca) if (cb.get(d) !== x && shown < 6) { shown++; say('- ' + n + ' ' + d + ': `' + x + '` → `' + cb.get(d) + '`'); }
    }
  }
  say();
}
writeFileSync(join(REPO, 'tests', 'measure', 'engine-rulings_plyopush.out.md'), out.join('\n') + '\n');
