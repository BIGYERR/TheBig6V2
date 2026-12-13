// The measure: each declared test of the OPEN files placed by what ran inside it (the whole run and the test alone),
// and where nothing ran inside it, by the static reading. Prints the counts and the tests placed by the static
// reading alone, for a look by hand.
import { readFileSync, writeFileSync } from 'node:fs';
const [declsFile, hitsFile, staticFile, outFile, mode] = process.argv.slice(2);
const decls = JSON.parse(readFileSync(declsFile, 'utf8'));
const hits = JSON.parse(readFileSync(hitsFile, 'utf8'));
const stat = JSON.parse(readFileSync(staticFile, 'utf8'));
// Stubbed by the tests' own helpers (NAME=function(){}), so naming them is not running them.
const STUBS = new Set(['showToast', 'closeOverlaySheet', 'closeRestSheet', 'closeSwapSheet', 'openDetail', 'popFire', 'renderWeekView', 'showScreen']);
// The page's small date and key helpers a fixture borrows; the test's subject is not theirs.
const HELPERS = new Set(['resolveStartDate', '_isoToday', 'calcCurrentWeek', '_addDaysIso', 'completedKey', 'logKey', '_liveDay', '_setActiveProg', '_setCurrentWeek']);
const LISTS = new Set(['swapCandidates', 'auxSwapCandidates', 'addCandidates', 'swapUniverseFor', 'swapLoadNote', 'exControlFlags', '_addRxKind']);
const role = (n) => {
  const d = decls[n];
  if (!d) return '?';
  if (n === 'buildProgram') return 'B';
  if (d.cat === 'state') return 'S';
  if (d.cat === 'check') return 'C';
  if (d.cat !== 'page') return 'E';
  if (n === 'refreshProgram') return 'T';
  if (HELPERS.has(n)) return 'H';
  if (!d.fn) return 'V';
  if (d.len <= 260 && (d.pageFns ?? 0) === 0 && !d.dom && d.refs.some((r) => decls[r]?.cat === 'state')) return 'T';
  if (d.dom || d.domReach) return 'D';
  return 'L';
};
const out = {};
const rows = [];
for (const [file, o] of Object.entries(hits)) {
  const st = stat[file];
  const r = { file, tests: o.tests.length, E: 0, S: 0, Sh: 0, P: 0, Plist: 0, Ptext: 0, none: 0, byStatic: 0 };
  out[file] = [];
  o.tests.forEach((t, i) => {
    const names = Object.values(t.roles).flat();
    const R = {};
    for (const n of names) (R[role(n)] ??= []).push(n);
    const pageHandle = t.handles.some((h) => ['els', 'html', 'js', 'docListeners'].includes(h));
    const atoms = st[i].atoms;
    const sNames = atoms.filter((a) => a.startsWith('name:')).map((a) => a.slice(5)).filter((n) => !STUBS.has(n));
    const SR = {};
    for (const n of sNames) (SR[role(n)] ??= []).push(n);
    const imports = atoms.filter((a) => a.startsWith('import:core:')).map((a) => a.slice(12));
    const boots = atoms.includes('app:boot'), sText = atoms.includes('app:text') || atoms.includes('app:app-file');
    let cls, how = 'ran';
    const ranPage = (R.D || []).length + (R.L || []).length;
    if (ranPage || t.dom || pageHandle || t.text || t.lift.length) {
      cls = 'P';
      if (!(R.D || []).length && !t.dom && !pageHandle && (R.L || []).length && (R.L || []).every((n) => LISTS.has(n))) cls = 'Plist';
      else if (!ranPage && !t.dom && !pageHandle && (t.text || t.lift.length)) cls = 'Ptext';
    } else if ((R.T || []).length || (R.S || []).length || t.store) cls = (R.H || []).length ? 'Sh' : 'S';
    else if (R.B) cls = 'E';
    else {
      how = 'static';
      if (sText && !boots) cls = 'Ptext';
      else if ((SR.D || []).length || (SR.L || []).length || (SR.V || []).length || atoms.some((a) => /^handle:(els|html|docListeners)/.test(a))) cls = ((SR.D || []).length === 0 && (SR.V || []).length === 0 && (SR.L || []).every((n) => LISTS.has(n))) ? 'Plist' : 'P';
      else if ((SR.T || []).length || (SR.S || []).length || imports.some((m) => m.startsWith('state-'))) cls = (SR.H || []).length ? 'Sh' : 'S';
      else if ((SR.E || []).length || (SR.B || []).length || imports.length || atoms.some((a) => a.startsWith('core-loader')) || boots) cls = 'E';
      else cls = 'none';
      if (cls !== 'none' && boots) r.byStatic++;
    }
    r[cls]++;
    out[file].push({ line: t.line, title: t.title, cls, how, ran: R, stat: SR, boots });
  });
  rows.push(r);
}
writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log('file | tests | engine | state | state+helper | page | page: lists only | page: text only | neither | placed by the static reading');
const tot = { tests: 0, E: 0, S: 0, Sh: 0, P: 0, Plist: 0, Ptext: 0, none: 0, byStatic: 0 };
for (const r of rows) { console.log([r.file.replace('tests/', ''), r.tests, r.E, r.S, r.Sh, r.P, r.Plist, r.Ptext, r.none, r.byStatic].join(' | ')); for (const k of Object.keys(tot)) tot[k] += r[k]; }
console.log(['TOTAL', tot.tests, tot.E, tot.S, tot.Sh, tot.P, tot.Plist, tot.Ptext, tot.none, tot.byStatic].join(' | '));
if (mode === '--static') for (const [file, ts] of Object.entries(out)) for (const t of ts) if (t.how === 'static' && t.boots) console.log(`${file.replace('tests/', '')}:${t.line} [${t.cls}] ${Object.entries(t.stat).filter(([k]) => 'DLVTSH'.includes(k)).map(([k, v]) => k + ':' + v.slice(0, 5).join(',')).join(' ')} ${t.title.slice(0, 80)}`);
