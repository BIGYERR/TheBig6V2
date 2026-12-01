// engine-rulings: the before-picture for coach's engine queue (handoff section 12, the Opus queue's item 5).
// Read-only. Builds the 864-config lattice (tests/lattice193.js on HALF_MANNY) and the ten seeded programs
// (tests/support/programs.ts) on the page, and on one scratch copy of the page per candidate change, each made by
// source surgery on the page's text (nothing under core/ or frontends/ is edited). For each candidate it prints how
// many programs and days move, and HALF_MANNY's digest and every changed card before and after.
// It also counts the engine's own words the copy pass held back (dashes, Title Case names) and the cold hinges.
//
// Usage: cd tests && node --no-warnings --import ./measure/native-deck-popups_resolve.mjs measure/engine-rulings_measure.ts <scratch dir>
//        (writes tests/measure/engine-rulings_measure.out.md)
process.env['TZ'] = 'America/New_York';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fixtures, loadApp, pinClock, progDigest, REPO } from '../support/app.ts';
import { PROGRAMS } from '../support/programs.ts';
const require = createRequire(import.meta.url);
const L = require('../lattice193.js');

const SCRATCH = process.argv[2]!;
mkdirSync(SCRATCH, { recursive: true });
const PAGE = join(REPO, 'dist-github-pages', 'index.html');
const html = readFileSync(PAGE, 'utf8');
const TODAY = new Date(2026, 9, 11, 12, 0, 0);
const out: string[] = [];
const say = (s = ''): void => { out.push(s); console.log(s); };

// ── The candidate changes, each one surgery on the page's text. Every anchor must occur exactly once. ──
const once = (src: string, from: string, to: string): string => {
  const n = src.split(from).length - 1;
  if (n !== 1) throw new Error('anchor occurs ' + n + ' times: ' + from.slice(0, 80));
  return src.replace(from, to);
};
const FAMILY_JS = "function _powerFamily(n){const N=String(n).toLowerCase();if(/broad jump/.test(N))return 'horizontal jump';if(/single-?leg|split[- ]?squat jump|bound|skater|hop/.test(N)&&!/pogo/.test(N))return 'one-leg landing';if(/depth|box jump/.test(N)&&!/seated/.test(N))return 'shock';if(/jump|pogo/.test(N))return 'two-leg vertical jump';if(/swing|clean|snatch|jerk|push press|thruster/.test(N))return 'hip ballistic';return 'upper or med ball';}\nfunction _powerPair(sh){if(sh.length<2)return sh;const f=_powerFamily(sh[0]);const j=sh.findIndex((n,i)=>i>0&&_powerFamily(n)!==f);return j<0?sh.slice(0,2):[sh[0],sh[j]];}\nfunction _powerAllowed(";
const PATCHES: Record<string, (s: string) => string> = {
  powerpair: (s) => {
    s = once(s, 'function _powerAllowed(', FAMILY_JS);
    s = once(s, 'const pw=pick(_powerLegal,2,blockSeed(w)+18);', 'const pw=_powerPair(pick(_powerLegal,_powerLegal.length,blockSeed(w)+18));');
    return once(s, 'const pw=pick(_powerLegal,2,blockSeed(w)+15);', 'const pw=_powerPair(pick(_powerLegal,_powerLegal.length,blockSeed(w)+15));');
  },
  plyo: (s) => once(s, 'const _BW_KEEP_FIXED=/wall sit|', 'const _BW_KEEP_FIXED=/plyo push|clap push|wall sit|'),
  bwpref: (s) => once(s, "if(cfg.equipment==='bodyweight'){ bodyweightSweep(weeks, cfg.experience, cfg.liftingFocus==='support_prevention');",
    "if(cfg.equipment==='bodyweight'){ bodyweightSweep(weeks, cfg.experience, cfg.liftingFocus==='support_prevention'); if(cfg.exSwapPrefs&&Object.keys(cfg.exSwapPrefs).length) Object.keys(weeks).forEach(_w=>Object.keys(weeks[_w]||{}).forEach(_d=>{ const _day=weeks[_w][_d]; if(_day&&Array.isArray(_day.sections)) applySwapPrefs(_day.sections,cfg.exSwapPrefs); }));"),
  abwheel: (s) => once(s, "if(/\\bband\\b/.test(N)) return equip!=='bodyweight'&&equip!=='minimal';", "if(/ab wheel/.test(N)) return equip!=='bodyweight';\n  if(/\\bband\\b/.test(N)) return equip!=='bodyweight'&&equip!=='minimal';"),
  hipcost: (s) => once(s, 'const _prehabHalf=new Set([].concat(EXLIB.hip_stability,', "const _prehabHalf=new Set([].concat(['Side-lying leg raises','Clamshells (bodyweight)','Fire hydrants','Standing hip abduction'],EXLIB.hip_stability,"),
  // assignedType: the scheduler writes the slot type it already holds onto the session (as __at, stripped from every
  // comparison below), and the two core readers read it. 'any' keeps CORE_SPEED_TYPES as written (int on every sport,
  // and the two NRC speed slots); 'run' scopes it to runs.
  at_any: (s) => atPatch(s, ''),
  at_run: (s) => atPatch(s, "&&c.type==='run'"),
};
function atPatch(s: string, scope: string): string {
  s = once(s, "session.legLoad = (type !== 'swim') && (", "session.__at = assignedType; session.legLoad = (type !== 'swim') && (");
  s = once(s, 'CORE_SPEED_TYPES.has(nc.assignedType)', '(CORE_SPEED_TYPES.has(nc.__at)' + scope.replace('c.', 'nc.') + ')');
  return once(s, 'CORE_SPEED_TYPES.has(c.assignedType)', '(CORE_SPEED_TYPES.has(c.__at)' + scope + ')');
}

// ── Programs ──
type Cfg = Record<string, unknown>;
const CONFIGS: [string, Cfg][] = [];
for (const c of L.FULL) CONFIGS.push(['lattice ' + c.tag, { ...fixtures.HALF_MANNY, ...c.over }]);
for (const [n, c] of Object.entries(PROGRAMS)) CONFIGS.push(['seeded ' + n, c as Cfg]);
if (L.FULL.length !== 864) throw new Error('lattice is ' + L.FULL.length);

const strip = (k: string, v: unknown): unknown => (k === 'id' || k === 'created' || k === '__at' || k === '_swapUniverse' || k === '_swapUniverseByKey') ? undefined : v;
const cardText = (day: any): string[] => {
  if (!day) return [];
  const lines: string[] = [];
  for (const s of day.sections || []) lines.push('[' + (s.label || s.coreHeader || '') + '] ' + (s.items || []).map((i: any) => i.name + ' ' + i.detail).join(' | '));
  return lines;
};
const dayKey = (day: any): string => JSON.stringify(day, strip);

function buildAll(file: string, cfgs: [string, Cfg][]): Map<string, any> {
  const IA = loadApp({ file }); pinClock(IA, TODAY);
  const m = new Map<string, any>();
  for (const [n, c] of cfgs) m.set(n, JSON.parse(JSON.stringify(IA.buildProgram(c), strip)));
  return m;
}
const t0 = Date.now();
const base = buildAll(PAGE, CONFIGS);
say('# Engine rulings: the measure (generated by `tests/measure/engine-rulings_measure.ts`)');
say();
say('Page: `dist-github-pages/index.html`, ia-version ' + (/name="ia-version" content="([^"]+)"/.exec(html) || [])[1] + '. Clock pinned to 2026-10-11 noon, New York. Programs: the 864-config lattice and the ten seeded programs (874 builds a page).');
say('HALF_MANNY digest on the page: ' + progDigest(base.get('seeded half-manny (Mario, NRC half, crossfit)')));
say();

function compare(tag: string, file: string): void {
  const b = buildAll(file, CONFIGS);
  let progs = 0, days = 0, lat = 0; const seeded: string[] = []; const byGoal: Record<string, number> = {};
  const examples: string[] = [];
  for (const [n] of CONFIGS) {
    const A = base.get(n), B = b.get(n); let moved = 0;
    for (const w of Object.keys(A.weeks)) for (const d of Object.keys(A.weeks[w])) {
      if (dayKey(A.weeks[w][d]) !== dayKey(B.weeks[w]?.[d])) {
        moved++;
        if (examples.length < 6) {
          const ca = cardText(A.weeks[w][d]), cb = cardText(B.weeks[w][d]);
          const diff = ca.map((x, i) => [x, cb[i]] as [string, string | undefined]).filter(([x, y]) => x !== y);
          if (diff.length) examples.push(n + ' W' + w + ' ' + d + ': `' + diff[0]![0] + '` → `' + diff[0]![1] + '`');
        }
      }
    }
    if (moved) { progs++; days += moved; if (n.startsWith('lattice')) lat++; else seeded.push(n.slice(7)); }
  }
  say('## Candidate `' + tag + '`');
  say();
  say('- Programs that move: ' + progs + ' of ' + CONFIGS.length + ' (lattice ' + lat + ' of 864; seeded ' + seeded.length + ' of 10). Days that move: ' + days + '.');
  if (seeded.length) say('- Seeded programs that move: ' + seeded.join('; ') + '.');
  const hm = 'seeded half-manny (Mario, NRC half, crossfit)';
  const A = base.get(hm), B = b.get(hm);
  say('- HALF_MANNY digest: ' + progDigest(A) + ' → ' + progDigest(B) + (progDigest(A) === progDigest(B) ? ' (unchanged)' : ''));
  for (const w of Object.keys(A.weeks)) for (const d of Object.keys(A.weeks[w])) {
    const ca = cardText(A.weeks[w][d]), cb = cardText(B.weeks[w][d]);
    if (JSON.stringify(ca) !== JSON.stringify(cb)) {
      say('  - W' + w + ' ' + d + ':');
      const n = Math.max(ca.length, cb.length);
      for (let i = 0; i < n; i++) if (ca[i] !== cb[i]) { say('    - before `' + (ca[i] ?? '(none)') + '`'); say('    - after  `' + (cb[i] ?? '(none)') + '`'); }
    }
  }
  if (examples.length) { say('- First days that move:'); for (const e of examples) say('  - ' + e); }
  say();
}
for (const [tag, fn] of Object.entries(PATCHES)) {
  const f = join(SCRATCH, 'page_' + tag + '.html');
  writeFileSync(f, fn(html));
  compare(tag, f);
}

// ── The bodyweight preference: preferences whose move a later substitution names. ──
{
  const f = join(SCRATCH, 'page_bwpref.html');
  const IA0 = loadApp({ file: PAGE }); pinClock(IA0, TODAY);
  const IA1 = loadApp({ file: f }); pinClock(IA1, TODAY);
  const bw = CONFIGS.filter(([, c]) => c['equipment'] === 'bodyweight');
  const SUBS: Record<string, string> = IA0.eval('_BW_SUBS');
  const targets = [...new Set(Object.values(SUBS))];
  let tried = 0, moved = 0, missed0 = 0, missed1 = 0; const ex: string[] = [];
  for (const [n, c] of bw) {
    const plain = IA0.buildProgram(c);
    const present = new Set<string>();
    for (const w of Object.keys(plain.weeks)) for (const d of Object.keys(plain.weeks[w])) for (const s of plain.weeks[w][d]?.sections || []) for (const i of s.items || []) present.add(i.name);
    for (const from of targets) {
      if (!present.has(from)) continue;
      const cfg = { ...c, exSwapPrefs: { [from]: 'Dead bugs' === from ? 'Bird dogs' : 'Dead bugs' } };
      const to = (cfg.exSwapPrefs as Record<string, string>)[from]!;
      const a = IA0.buildProgram(cfg), b = IA1.buildProgram(cfg);
      tried++;
      const left = (p: any): number => { let k = 0; for (const w of Object.keys(p.weeks)) for (const d of Object.keys(p.weeks[w])) for (const s of p.weeks[w][d]?.sections || []) for (const i of s.items || []) if (i.name === from) k++; return k; };
      const la = left(a), lb = left(b);
      if (la) missed0++; if (lb) missed1++;
      if (JSON.stringify(a.weeks, strip) !== JSON.stringify(b.weeks, strip)) { moved++; if (ex.length < 5 && la) ex.push(n + ', ' + from + ' for ' + to + ': ' + la + ' left on the page, ' + lb + ' after'); }
    }
  }
  say('## The bodyweight preference (`bwpref`), with preferences set');
  say();
  say('- Bodyweight programs: ' + bw.length + '. Preferences tried (a move a bodyweight substitution writes, traded for Dead bugs, or Bird dogs for Dead bugs): ' + tried + '.');
  say('- The preferred-away move still on the card somewhere: ' + missed0 + ' of ' + tried + ' on the page, ' + missed1 + ' with the candidate. Programs that change: ' + moved + '.');
  for (const e of ex) say('  - ' + e);
  say();
}

// ── The ab wheel on the swap sheet ──
{
  const IA0 = loadApp({ file: PAGE }); pinClock(IA0, TODAY);
  const IA1 = loadApp({ file: join(SCRATCH, 'page_abwheel.html') }); pinClock(IA1, TODAY);
  let drawn = 0, offered0 = 0, offered1 = 0, sheets = 0;
  for (const [n, c] of CONFIGS) {
    if (c['equipment'] !== 'bodyweight') continue;
    const p = base.get(n);
    for (const w of Object.keys(p.weeks)) for (const d of Object.keys(p.weeks[w])) for (const s of p.weeks[w][d]?.sections || []) for (const i of s.items || []) {
      if (/ab wheel/i.test(i.name)) drawn++;
      if (!(s.core || /core|trunk/i.test(s.label || ''))) continue;
      sheets++;
      const has = (IA: any): boolean => { try { const r = IA.auxSwapCandidates(i.name, p.weeks[w][d], p); return JSON.stringify(r || []).toLowerCase().includes('ab wheel'); } catch { return false; } };
      if (has(IA0)) offered0++; if (has(IA1)) offered1++;
    }
  }
  say('## The ab wheel on the swap sheet (`abwheel`)');
  say();
  say('- Bodyweight programs drawing `Ab wheel rollouts`: ' + drawn + ' items. Core and trunk items on bodyweight whose swap sheet was read: ' + sheets + '.');
  say('- Sheets that offer the ab wheel: ' + offered0 + ' on the page, ' + offered1 + ' with the candidate.');
  say();
}

// ── Cold hinges, Plyo pushups, carries in yards, the engine's own words ──
{
  const HINGE = /deadlift|\brdl\b|romanian|swing|good morning|pull-through|hip hinge/i;
  const finisher: Record<string, number> = {}; const finProgs = new Set<string>();
  const nonMainBar: Record<string, number> = {}; let nonMainBarN = 0, nonMainBarProgs = new Set<string>();
  const plyo: Record<string, number> = {};
  const yards: Record<string, number> = {}; const yardProgs = new Set<string>();
  const labelDash: Record<string, number> = {}; const titleDash: Record<string, number> = {}; const cardioDash: Record<string, number> = {};
  const detailDash: Record<string, number> = {}; const runNames: Record<string, number> = {}; const dayTitles: Record<string, number> = {};
  const IA = loadApp({ file: PAGE });
  const parseRx = (d: string, n: string): any => { try { return IA.eval('parseRx')(d, n); } catch { return null; } };
  const bump = (m: Record<string, number>, k: string): void => { m[k] = (m[k] || 0) + 1; };
  const dashLabel = new Map<string, Set<string>>(); const dashDetailProgs = new Set<string>(); const runProgs = new Map<string, Set<string>>();
  for (const [n] of CONFIGS) {
    const p = base.get(n);
    for (const w of Object.keys(p.weeks)) for (const d of Object.keys(p.weeks[w])) {
      const day = p.weeks[w][d]; if (!day) continue;
      if (day.title) bump(dayTitles, day.title);
      const cs = day.cardio ? (Array.isArray(day.cardio) ? day.cardio : [day.cardio]) : [];
      for (const c of cs) {
        if (c.subtype) { bump(runNames, c.type + ': ' + c.subtype); if (!runProgs.has(c.subtype)) runProgs.set(c.subtype, new Set()); runProgs.get(c.subtype)!.add(n); }
        for (const f of ['subtype', 'detail', 'note']) if (/ — /.test(c[f] || '')) bump(cardioDash, f + ': ' + String(c[f]).replace(/\d+(:\d+)?/g, '#').slice(0, 140));
      }
      const secs = day.sections || [];
      let lowerSeen = false;
      secs.forEach((s: any, si: number) => {
        const lab = s.label || s.coreHeader || '';
        if (/ — /.test(lab)) { const k = lab.replace(/ — .*/, ' — <…>'); bump(labelDash, k); if (!dashLabel.has(k)) dashLabel.set(k, new Set()); dashLabel.get(k)!.add(lab); }
        for (const i of s.items || []) {
          const det = String(i.detail || '');
          if (/plyo push/i.test(i.name)) bump(plyo, lab.replace(/ — .*/, '') + ' | ' + det.replace(/^\d+/, 'N'));
          if (/yards?\b/.test(det)) { const rx = parseRx(det, i.name); bump(yards, det + ' → ' + (rx ? rx.kind + (rx.unit ? ' ' + rx.unit : '') : 'none')); yardProgs.add(n); }
          // A clause dash in a detail: two or more dashes, or one inside parentheses (the spec separator alone is exempt).
          const dashes = (det.match(/ — /g) || []).length;
          if (dashes >= 2 || /\([^)]* — [^)]*\)/.test(det)) { bump(detailDash, det.replace(/\d+/g, '#')); dashDetailProgs.add(n); }
          if (/light finisher|finisher/i.test(lab) && HINGE.test(i.name) && /push \(light\)|recovery lift/i.test(day.title || '')) {
            const run = cs.map((c: any) => c.subtype).join('+') || 'no run';
            bump(finisher, i.name + ' on ' + day.title + ' | run ' + run.replace(/\d+/g, '#')); finProgs.add(n);
          }
          if (HINGE.test(i.name) && /barbell|trap bar|sumo|^deadlift/i.test(i.name) && !/^main/i.test(lab) && !lowerSeen) {
            nonMainBarN++; nonMainBarProgs.add(n); bump(nonMainBar, i.name + ' [' + lab + '] ' + (/warm ?up/i.test(det) ? 'warm-up cue' : 'no warm-up cue'));
          }
        }
        if (secs[si].items?.some((i: any) => /squat|lunge|deadlift|step-up|thrust|bridge|split/i.test(i.name))) lowerSeen = true;
      });
    }
  }
  const top = (m: Record<string, number>, k = 40): string[] => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, k).map(([s, c]) => c + ' × ' + s);
  say('## Cold hinges (seen 2026-11-08): a hinge in a finisher on a Push (light) or Recovery Lift day');
  say(); say('- Items: ' + Object.values(finisher).reduce((a, b) => a + b, 0) + ', in ' + finProgs.size + ' programs: ' + [...finProgs].join('; ') + '.');
  for (const l of top(finisher)) say('  - ' + l);
  say(); say('- A barbell hinge before any lower body card, not the Main: ' + nonMainBarN + ' items in ' + nonMainBarProgs.size + ' programs.');
  for (const l of top(nonMainBar, 15)) say('  - ' + l);
  say();
  say('## Plyo pushups (every place and dose, N = the set count)'); say();
  for (const l of top(plyo)) say('- ' + l);
  say();
  say('## Carries in yards: what the page\'s log grammar reads'); say();
  say('- Programs with a yards prescription: ' + yardProgs.size + ' of ' + CONFIGS.length + '.');
  for (const l of top(yards)) say('- ' + l);
  say();
  say('## The engine\'s own dashes'); say();
  say('### Section labels and core headers with a dash (by the text before it; items):'); say();
  for (const l of top(labelDash, 60)) { const k = l.replace(/^\d+ × /, ''); const v = [...(dashLabel.get(k) || [])]; say('- ' + l + (v.length <= 4 ? ' (' + v.join('; ') + ')' : ' (' + v.length + ' texts, e.g. ' + v.slice(0, 3).join('; ') + ')')); }
  say(); say('### Run subtypes, details and notes with a dash (digits as #):'); say();
  for (const l of top(cardioDash, 60)) say('- ' + l);
  say(); say('### Item details with a clause dash (two dashes, or one inside parentheses; digits as #), in ' + dashDetailProgs.size + ' programs:'); say();
  for (const l of top(detailDash, 60)) say('- ' + l);
  say();
  say('## Title Case: run names and day titles'); say();
  say('### Run names (sport: subtype; sessions; programs)'); say();
  for (const l of top(runNames, 200)) { const k = l.replace(/^\d+ × /, '').replace(/^[a-z]+: /, ''); say('- ' + l + '; ' + (runProgs.get(k)?.size ?? 0)); }
  say(); say('### Day titles (days)'); say();
  for (const l of top(dayTitles, 80)) say('- ' + l);
  say();
}
say('Ran in ' + Math.round((Date.now() - t0) / 1000) + ' s.');
writeFileSync(join(import.meta.dirname, 'engine-rulings_measure.out.md'), out.join('\n') + '\n');
