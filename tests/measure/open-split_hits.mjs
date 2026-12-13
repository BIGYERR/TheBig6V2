// Which of the page's own functions ran inside each test: the whole run and the test run alone, together.
//   node hits.mjs <decls.json> <static.json> <out.json> --report <report.json> ... --rec <file-or-dir> ... [--list <file substring> ...]
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const [declsFile, staticFile, outFile] = args;
const take = (flag) => { const out = []; for (let i = 3; i < args.length; i++) if (args[i] === flag) { for (let j = i + 1; j < args.length && !args[j].startsWith('--'); j++) out.push(args[j]); } return out; };
const decls = JSON.parse(readFileSync(declsFile, 'utf8'));
const stat = JSON.parse(readFileSync(staticFile, 'utf8'));
const NEUTRAL = new Set(['showToast']);
const roleOf = (name) => {
  const d = decls[name];
  if (!d) return '?';
  if (name === 'buildProgram') return 'B';
  if (d.cat === 'state') return 'S';
  if (d.cat === 'check') return 'C';
  if (d.cat !== 'page') return 'E';
  if (NEUTRAL.has(name)) return 'N';
  if (name === 'refreshProgram') return 'T';
  if (d.dom || d.domReach) return 'D';
  if (d.len <= 260 && d.pageFns === 0) return 'T';
  return 'L';
};

const recFiles = [];
for (const p of take('--rec')) { if (statSync(p).isDirectory()) for (const n of readdirSync(p)) { if (n.endsWith('.jsonl')) recFiles.push(join(p, n)); } else recFiles.push(p); }
const by = new Map();
const get = (f, t) => { const k = f + '\u0000' + t; if (!by.has(k)) by.set(k, { hits: new Set(), dom: 0, store: 0, handles: new Set(), text: 0, boot: new Set(), lift: new Set() }); return by.get(k); };
for (const rf of recFiles) for (const l of readFileSync(rf, 'utf8').split('\n')) {
  if (!l) continue;
  const r = JSON.parse(l);
  const e = get('tests/' + r.f.split('/tests/').pop(), r.t.replace(/ > /g, ' '));
  if (r.k === 'hit') e.hits.add(r.n); else if (r.k === 'dom') e.dom++; else if (r.k === 'store') e.store++; else if (r.k === 'handle') e.handles.add(r.n); else if (r.k === 'text') e.text++; else if (r.k === 'boot') e.boot.add(r.n); else if (r.k === 'lift') e.lift.add(r.n);
}
const runs = new Map();
for (const p of take('--report')) for (const tr of JSON.parse(readFileSync(p, 'utf8')).testResults) runs.set('tests/' + tr.name.split('/tests/').pop(), tr.assertionResults.map((a) => a.fullName.replace(/ > /g, ' ')));

const titleRe = (src) => {
  let s = src.trim();
  const q = s[0];
  if (q === "'" || q === '"' || q === '`') s = s.slice(1, -1); else return null;
  s = s.replace(/\\'/g, "'").replace(/\\"/g, '"');
  const parts = s.split(/\$\{[^}]*\}|%[sdioj]/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return { re: new RegExp('(^| )' + parts.join('[\\s\\S]*') + '$'), len: s.length };
};
const summarize = (e) => {
  const roles = {};
  for (const h of e.hits) (roles[roleOf(h)] ??= []).push(h);
  for (const k of Object.keys(roles)) roles[k].sort();
  return { roles, dom: e.dom, store: e.store, handles: [...e.handles], text: e.text, boot: [...e.boot], lift: [...e.lift] };
};
const merge = (list) => {
  const e = { hits: new Set(), dom: 0, store: 0, handles: new Set(), text: 0, boot: new Set(), lift: new Set() };
  for (const x of list) { for (const h of x.hits) e.hits.add(h); e.dom += x.dom; e.store += x.store; for (const h of x.handles) e.handles.add(h); e.text += x.text; for (const b of x.boot) e.boot.add(b); for (const b of x.lift) e.lift.add(b); }
  return e;
};

const out = {};
for (const [file, tests] of Object.entries(stat)) {
  const names = runs.get(file) || [];
  const pats = tests.map((t) => titleRe(t.title));
  const claimed = tests.map(() => []);
  const loose = [];
  for (const n of names) {
    let best = -1;
    pats.forEach((p, i) => { if (p && p.re.test(n) && (best === -1 || p.len > pats[best].len)) best = i; });
    if (best === -1) loose.push(n); else claimed[best].push(n);
  }
  out[file] = {
    setup: summarize(get(file, '(setup)')),
    tests: tests.map((t, i) => ({ line: t.line, title: t.title, runs: claimed[i].length, ...summarize(merge(claimed[i].map((n) => get(file, n)))) })),
    loose: loose.map((n) => ({ name: n, ...summarize(get(file, n)) })),
  };
}
writeFileSync(outFile, JSON.stringify(out, null, 1));
const show = (s) => {
  const r = s.roles;
  const part = (k, cap = 7) => (r[k] ? ` ${k}:${r[k].slice(0, cap).join(',')}${r[k].length > cap ? '+' + (r[k].length - cap) : ''}` : '');
  return `[${r.B ? 'B' : ''}${part('D', 6)}${part('L', 6)}${part('T', 4)}${part('S', 3)}${part('C', 2)}]` + (s.dom ? ` dom${s.dom}` : '') + (s.store ? ' store' : '') + (s.handles.length ? ' {' + s.handles.join(',') + '}' : '') + (s.text ? ' text' : '') + (s.lift.length ? ' lift:' + s.lift.join(',') : '') + (s.boot.includes('copy') ? ' copy' : '');
};
for (const sub of take('--list')) for (const [file, o] of Object.entries(out)) {
  if (!file.includes(sub)) continue;
  console.log(`\n== ${file}\n   setup ${show(o.setup)}`);
  for (const t of o.tests) console.log(`${t.line} x${t.runs} ${show(t)} ${t.title.slice(0, 90)}`);
  for (const t of o.loose) console.log(`   loose ${show(t)} ${t.name.slice(0, 90)}`);
}
