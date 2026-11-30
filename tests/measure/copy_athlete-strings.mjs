// The copy pass's measure (Post-v0.263.0, chat/copy-rulings): every string the athlete can read in the page
// (frontends/app/src/legacy/src), today's Angular screens (frontends/app/src/app) and the beta (frontends/native/src),
// and the engine's own (core/src/engine) apart, checked for a dash between words, for Title Case and for hyphenated
// words. Read only. Run from the repo root: node tests/measure/copy_athlete-strings.mjs > tests/measure/copy_athlete-strings.out.md
// A "text" is one string literal, template literal, JSX text or HTML text node as the source holds it, tags stripped:
// one sentence split over two literals counts twice, and an Angular inline template is one text.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ts = createRequire(ROOT + '/tests/package.json')('typescript');
const out = [];
const say = (...l) => out.push(...l);

function walk(dir, o = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, o); else o.push(p);
  }
  return o;
}
const sets = {
  page: walk(ROOT + '/frontends/app/src/legacy/src').filter(f => /\.(ts|js|html)$/.test(f)),
  angular: walk(ROOT + '/frontends/app/src/app').filter(f => /\.(ts|html)$/.test(f) && !/\.spec\.ts$/.test(f)),
  beta: walk(ROOT + '/frontends/native/src').filter(f => /\.(ts|tsx)$/.test(f)),
  engine: walk(ROOT + '/core/src/engine').filter(f => /\.ts$/.test(f)),
};
const rows = [];
const strip = s => s.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const push = (app, file, line, raw) => { const text = strip(raw); if (/[A-Za-z]/.test(text)) rows.push({ app, file: path.relative(ROOT, file), line, text }); };
for (const [app, files] of Object.entries(sets)) for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  if (f.endsWith('.html')) {
    const body = src.replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' '));
    let m; const re = />([^<>]+)</g;
    while ((m = re.exec(body))) push(app, f, body.slice(0, m.index).split('\n').length, m[1]);
    const ra = /\b(placeholder|title|aria-label|alt|value)="([^"]*)"/g;
    while ((m = ra.exec(body))) push(app, f, body.slice(0, m.index).split('\n').length, m[2]);
    continue;
  }
  const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, f.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const visit = n => {
    const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      if (!(n.parent && (ts.isImportDeclaration(n.parent) || ts.isExportDeclaration(n.parent)))) push(app, f, line, n.text);
    } else if (ts.isTemplateExpression(n)) push(app, f, line, n.head.text + n.templateSpans.map(s => ' ${} ' + s.literal.text).join(''));
    else if (ts.isJsxText(n)) push(app, f, line, n.text);
    ts.forEachChild(n, visit);
  };
  visit(sf);
}
const short = f => f.replace(/^frontends\/(app\/src\/legacy\/src|app\/src\/app|native\/src)\//, '').replace(/^core\/src\/engine\//, '');
say('# Copy pass: the athlete strings, as the code stands (generated)', '', `Files read: ${Object.entries(sets).map(([a, f]) => `${a} ${f.length}`).join(', ')}. Texts with a letter: ${Object.keys(sets).map(a => `${a} ${rows.filter(r => r.app === a).length}`).join(', ')}.`, '');

// ---- A. Dashes between words
const dash = t => /(^|\s)[—–](\s|$)|\s-\s|[A-Za-z][—][A-Za-z]/.test(t);
function screen(f, line, t) {
  const s = short(f);
  if (/rpe-info|overlays\.html|sheet-screen\.ts/.test(s) && /Perceived|Easy —|Moderate —|Hard —|Max —|same feel/.test(t)) return 'RPE info';
  if (/bug|screens-late/.test(s)) return 'Bugs';
  if (/update-banner|screens\.html/.test(s)) return 'Update banner';
  if (/progress|lift-ledger/.test(s)) return 'Progress';
  if (/wizard\.ts$/.test(s) && /for your reference/.test(t)) return 'Progress';
  if (/pop/.test(s)) return 'Pop-ups';
  if (/random/.test(s)) return 'Random Workout';
  if (/swap-sheet/.test(s)) return 'Swap sheet';
  if (/swaps-edits|sheet-adds/.test(s)) return 'Add sheet';
  if (/week-view-sections\.ts/.test(s) && line < 110) return 'Rest day tips';
  if (/week-tips/.test(s)) return 'Rest day tips';
  if (/week-view|this-week/.test(s) && /Phase/.test(t)) return 'This Week';
  if (/set-logging|sheet-marks|session|wheel-log|SessionSheet|week-view-sections/.test(s)) return 'Session sheet';
  if (/programs\.ts|program-list|week-dates/.test(s)) return 'Programs';
  if (/wizard/.test(s)) return 'Wizard';
  if (/run-recorder|deck\.ts/.test(s)) return '(not prose)';
  return '?' + s;
}
function kind(scr, t) {
  if (scr === '(not prose)') return 'not prose (a file name, a CSS value)';
  if (/^— context —$|Asylum — Bug Report|not configured yet/.test(t)) return "not the athlete's (the report's e-mail, a setup note)";
  if (scr === 'Random Workout' || scr === 'Add sheet') {
    if (/×|@ RPE|^\d|^[\d,\/]+ |AMRAP|rounds?$|sets$|Complete — Mark Done/.test(t)) return 'spec or label separator';
    return 'cue clause';
  }
  if (/^Phase \d —|Home Gym —|^Race —$|Recovery Pace — Easy|Mileage — Drift|^RPE \$\{\} — \$\{\}$|ASYLUM — Program|^(min|mi) —$|— \$\{\} movements/.test(t)) return 'label separator';
  if (scr === 'RPE info' && /^(Easy|Moderate|Hard|Max) —|^RPE — Rate/.test(t)) return 'label separator';
  return 'clause';
}
const dashed = rows.filter(r => r.app !== 'engine' && dash(r.text));
const table = new Map();
for (const r of dashed) {
  const scr = screen(r.file, r.line, r.text), k = kind(scr, r.text), key = scr + '|' + k;
  if (!table.has(key)) table.set(key, { page: new Set(), angular: new Set(), beta: new Set() });
  table.get(key)[r.app].add(r.text);
}
say('## A. A dash between words (distinct texts by screen and kind)', '', '| Screen | Kind | Page | Angular | Beta |', '|---|---|---|---|---|');
for (const [key, v] of [...table].sort()) { const [s, k] = key.split('|'); say(`| ${s} | ${k} | ${v.page.size} | ${v.angular.size} | ${v.beta.size} |`); }
const kinds = {};
for (const [key, v] of table) { const k = key.split('|')[1]; kinds[k] ??= { page: 0, angular: 0, beta: 0 }; for (const a of ['page', 'angular', 'beta']) kinds[k][a] += v[a].size; }
say('', '| Kind, every screen | Page | Angular | Beta |', '|---|---|---|---|');
for (const [k, v] of Object.entries(kinds)) say(`| ${k} | ${v.page} | ${v.angular} | ${v.beta} |`);
say('', '### Every clause dash (P page, A Angular, B beta; the first place each app holds it)');
const clause = new Map();
for (const r of dashed) {
  const scr = screen(r.file, r.line, r.text), k = kind(scr, r.text);
  if (k !== 'clause' && k !== 'cue clause') continue;
  const id = scr + '|' + r.text;
  if (!clause.has(id)) clause.set(id, { scr, t: r.text, apps: new Set(), loc: {} });
  const c = clause.get(id); c.apps.add(r.app[0].toUpperCase()); c.loc[r.app] ??= short(r.file) + ':' + r.line;
}
let cur = '';
for (const c of [...clause.values()].sort((a, b) => a.scr.localeCompare(b.scr))) {
  if (c.scr !== cur) { say('', `**${c.scr}**`, ''); cur = c.scr; }
  say(`- ${[...c.apps].sort().join('')} "${c.t.length > 160 ? c.t.slice(0, 160) + '…' : c.t}" (${Object.values(c.loc).join(', ')})`);
}
const eng = rows.filter(r => r.app === 'engine' && dash(r.text));
say('', `### The engine's own dashed texts: ${eng.length} texts, ${new Set(eng.map(r => r.text)).size} distinct (section labels, prescriptions, run titles, session structures)`);

// ---- B. Title Case
const small = new Set(['a', 'an', 'the', 'of', 'to', 'and', 'or', 'in', 'on', 'for', 'at', 'by', 'with', 'vs', 'per', 'from', 'off']);
const segments = t => t.split(/\s*(?:\$\{\}|·|\||—|–|:|\(|\)|•|✓|✕|→|\?|!|\.\s)\s*/).map(s => s.trim()).filter(Boolean);
function isTitle(seg) {
  const w = seg.split(/\s+/).filter(x => /[A-Za-z]/.test(x));
  if (w.length < 2 || w.length > 7) return false;
  let caps = 0;
  for (let i = 0; i < w.length; i++) {
    const x = w[i].replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9’']+$/g, '');
    if (!x || /^[A-Z0-9]{2,}s?$/.test(x) || /^\d/.test(x)) continue;
    if (i > 0 && small.has(x.toLowerCase()) && x[0] === x[0].toLowerCase()) continue;
    if (!/^[A-Z]/.test(x)) return false;
    if (i > 0) caps++;
  }
  return caps >= 1;
}
const proper = /^(The Asylum|NSW Physical Fitness Guide|CrossFit Box|IA Next|Rate of Perceived Exertion|Asylum Bug Reporter|Helvetica|M4,8)/;
const noise = /^(Delete Forever Cancel|Go Back Build|Weight Reps|1RM Estimator Optional|\{|\}|'|">|Programs This Week Progress Bugs|The Asylum Progress|The Asylum Your Programs|-Week)/;
function tcat(t, loc) {
  if (noise.test(t)) return 'template fragment (not one label)';
  if (proper.test(t)) return 'proper name, term or not prose';
  if (/random-wildcard|random-pools|random-screen/.test(loc) && !/Mark Done|Done Before|My Goal|See All/.test(t)) return 'Random Workout names';
  if (/log-entries|rpe/.test(loc) && /Easy|Hard|Effort|All Out|Moderate/.test(t)) return 'RPE scale words';
  if (/Week$|Race Prep|Peak & Hold/.test(t) && /week-view|this-week/.test(loc)) return 'week and phase labels';
  if (/progress|lift-ledger|ledger|run-charts/.test(loc)) return 'Progress titles';
  if (/wizard\.ts:(2[5-7]\d|32\d|33\d|8[2-9]\d|1158|1178|1188|1087)|programs\.ts:6\d|programs\.ts:70|overlays\.ts:83|wizard-model|list-readers|wizard-readers/.test(loc) && !/Generate|Program Summary|Go Back|Heads Up/.test(t)) return 'option labels (goals, focus, gear)';
  return 'chrome: headings, buttons, tabs';
}
say('', '## B. Title Case (a run of two to seven words, every word but small ones capitalized; acronyms and numbers skipped)', '');
for (const app of ['page', 'angular', 'beta', 'engine']) {
  const by = new Map();
  for (const r of rows.filter(r => r.app === app)) {
    if (/^(rgba?|var|translate|calc|http|data:|#|\.|ia_)/.test(r.text)) continue;
    for (const seg of segments(r.text)) if (isTitle(seg)) { if (!by.has(seg)) by.set(seg, short(r.file) + ':' + r.line); }
  }
  const cats = {};
  for (const [t, loc] of by) (cats[app === 'engine' ? 'engine names and labels' : tcat(t, loc)] ??= []).push(t);
  say(`**${app}: ${by.size} distinct**`, '');
  for (const [c, l] of Object.entries(cats)) say(`- ${c}: ${l.length}${c === 'Random Workout names' ? '' : ': ' + l.sort().join(' | ')}`);
  say('');
}

// ---- C. Hyphenated words in prose
say('## C. Hyphenated words in prose (a text with a space; class names skipped)', '');
for (const app of ['page', 'angular', 'beta', 'engine']) {
  const words = new Map();
  for (const r of rows.filter(r => r.app === app)) {
    if (!/\s/.test(r.text) || /[{};=]|var\(|px|rgba|translate|class|style/.test(r.text)) continue;
    for (const m of r.text.matchAll(/\b[A-Za-z0-9]+(?:-[A-Za-z]+)+\b/g)) if (!/^(ia|wk|ex|ps|det|rpe|asy)-/i.test(m[0])) words.set(m[0], (words.get(m[0]) || 0) + 1);
  }
  const list = [...words].sort((a, b) => b[1] - a[1]);
  say(`- ${app}: ${list.length} distinct, ${list.reduce((s, x) => s + x[1], 0)} uses: ${list.map(([w, n]) => w + ' ' + n).join(', ')}`);
}
process.stdout.write(out.join('\n') + '\n');
