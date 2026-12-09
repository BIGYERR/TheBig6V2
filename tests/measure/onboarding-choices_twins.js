// Measure (L, D341, docs/decisions/onboarding-choices.md): the twin finder. Builds every combination of the setup
// choices on each path (one seed), then compares each program with every neighbour that differs in ONE answer, the
// other answers held. A pair is
//   identical  the same program digest;
//   twin       the same dose (weekly sets by pattern within 3%), the same main lift scheme, 90% of the card layout;
//   close      the dose within 6% and 85% of the card layout.
// Reported per path, per choice, per pair of values: how many pairs, and how many are identical, twins and close, with
// the mean dose distance and the share of lifts the two programs have in common. Read-only.
//   node tests/measure/onboarding-choices_twins.js <page.html> > <report.md>
const path = require('path');
const H = require(path.join(__dirname, '..', 'harness.js'));
const IA = H.load(path.resolve(process.argv[2]));
const DAYS = H.DAYS;
const strip = s => String(s||'').replace(/<svg[\s\S]*?<\/svg>\s*/g,'').replace(/<[^>]+>/g,'').trim();
const EXP = ['beginner', 'intermediate', 'advanced'], AGE = ['18-35', '36-54', '55+'];
const EQUIP = ['bodyweight', 'home_basic', 'home_full', 'commercial', 'crossfit'];
const GOALS = {
  run_half: { types:['run'], goals:{ run:{ id:'run_half', mileBestMins:'9', mileBestSecs:'0', baselineDist:'5', baseline:'5mi' } } },
  run_5k: { types:['run'], goals:{ run:{ id:'run_5k', mileBestMins:'10', mileBestSecs:'0', baselineDist:'2', baseline:'2mi' } } },
  bike_century: { types:['bike'], goals:{ bike:{ id:'bike_century' } } },
  swim_mile: { types:['swim'], goals:{ swim:{ id:'swim_mile' } } },
  swim_100_time: { types:['swim'], goals:{ swim:{ id:'swim_100_time' } } },
};
// Strength Support is hidden with every Race / Event goal after D340 and D345, so it is not a choice there.
const PATHS = {
  body: { focus:['strength', 'hypertrophy', 'fatloss', 'balanced'], goals:[null] },
  event: { focus:['support_prevention', 'support_athletic'], goals:['run_half', 'run_5k', 'bike_century', 'swim_mile', 'swim_100_time'] },
  both: { focus:['strength', 'hypertrophy', 'fatloss', 'balanced'], goals:['run_half', 'swim_mile'] },
};
function cfgOf(p, focus, exp, age, equip, goal){
  const g = goal ? GOALS[goal] : null;
  return { name:'T', primaryPath:p, cardioTypes:g ? g.types.slice() : [], cardioGoals:g ? JSON.parse(JSON.stringify(g.goals)) : {},
    eventTargeted:p === 'event', raceDate:p === 'event' ? '2027-03-28' : undefined, liftingFocus:focus, experience:exp, ageBracket:age,
    equipment:equip, unit:'lbs', restDays:p === 'body' ? ['sat', 'sun'] : ['wed', 'sun'], days:DAYS.slice(), bench:0, squat:0, deadlift:0,
    startDate:'2027-01-04', seed:5 };
}
function pattern(n){ n = n.toLowerCase();
  if (/calf|soleus|tibialis/.test(n)) return 'calf';
  if (/external rotation|prone y|serratus|wall slide|y-t-w|pull-apart/.test(n)) return 'cuff';
  if (/jump|bound|hop|throw|toss|slam|clean|snatch|swing|push press|jerk|sprint|skater|plyo|burpee|mountain climber|high knees/.test(n)) return 'power';
  if (/carry|farmer|suitcase/.test(n)) return 'carry';
  if (/squat|leg press|lunge|split|step-up|step up|hack|pistol|wall sit/.test(n)) return 'knee';
  if (/deadlift|rdl|romanian|hinge|good morning|hip thrust|glute bridge|back extension|nordic|ham|pull-through|reverse hyper/.test(n)) return 'hinge';
  if (/face pull|rear delt|row|pull-?up|chin|lat |pulldown|pullover/.test(n)) return 'pull';
  if (/bench|press|push-up|pushup|dip|fly|flye|chest/.test(n)) return 'press';
  if (/curl|tricep|kickback|skull|pushdown/.test(n)) return 'arms';
  if (/raise|delt/.test(n)) return 'delts';
  if (/plank|dead bug|bird dog|crunch|twist|wiper|hollow|rollout|pallof|leg raise|sit-up|superman|copenhagen|side bend/.test(n)) return 'core';
  return 'other'; }
function setsOf(det, s){ const m = /^\s*(\d+)\s*(?:[×x]|sets?\b|rounds?)/.exec(det); if (m) return +m[1]; return s.rounds ? +s.rounds : 0; }
function profile(p){
  const wks = Object.keys(p.weeks).sort((a, b) => a - b); const dose = {}; const labels = new Set(); const names = new Set(); const mains = [];
  for (const w of wks) for (const d of DAYS) { const day = p.weeks[w][d]; if (!day || day.rest) continue;
    for (const s of day.sections || []) { if (s.optional) continue; const lab = strip(s.coreHeader || s.label);
      if (/mobility|foot & ankle|stretch/i.test(lab)) continue;
      labels.add(lab.replace(/\s+—\s+.*$/, '').replace(/\s+[AB]$/, ''));
      for (const it of s.items || []) { const n = strip(it.name), det = strip(it.detail); names.add(n);
        if (/sec on, \d+ sec off/.test(det)) { dose.cond = (dose.cond || 0) + 4; continue; }
        const k = setsOf(det, s); if (k) { const pt = pattern(n); dose[pt] = (dose[pt] || 0) + k; } }
      if (/^main/i.test(lab) && +w <= 8) { const det = strip((s.items[0] || {}).detail); const sch = (det.match(/^\d+\s*[×x]\s*[\d–]+/) || [''])[0] + ' ' + (det.match(/RPE\s*[\d.–]+/) || [''])[0]; mains.push(sch); } } }
  for (const k of Object.keys(dose)) dose[k] /= wks.length;
  return { dose, labels, names, mains:mains.join('|'), digest:H.progDigest(p), weeks:wks.length };
}
function jac(a, b){ let i = 0; for (const x of a) if (b.has(x)) i++; const u = a.size + b.size - i; return u ? i / u : 1; }
function doseDist(a, b){ let n = 0, t = 0; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] || 0, y = b[k] || 0; n += Math.abs(x - y); t += x + y; } return t ? n / t : 0; }
// Build the grid.
const P = {}; let built = 0, errors = 0; const t0 = Date.now();
const key = (p, f, e, a, q, g) => [p, f, e, a, q, g].join('|');
for (const [p, D] of Object.entries(PATHS)) for (const f of D.focus) for (const e of EXP) for (const a of AGE) for (const q of EQUIP) for (const g of D.goals) {
  try { P[key(p, f, e, a, q, g)] = profile(IA.buildProgram(cfgOf(p, f, e, a, q, g))); built++; } catch (err) { errors++; P[key(p, f, e, a, q, g)] = null; } }
// A sample of the grid is built a second time: the program must equal itself.
let unstable = 0; const sample = Object.keys(P).filter((k, i) => i % 50 === 0 && P[k]);
for (const k of sample) { const [p, f, e, a, q, g] = k.split('|'); if (profile(IA.buildProgram(cfgOf(p, f, e, a, q, g === '' ? null : g))).digest !== P[k].digest) unstable++; }
// Compare neighbours.
const rows = {}; const examples = {};
function cmp(dim, pathTag, va, vb, A, B, tag){
  if (!A || !B) return; const id = pathTag + ' · ' + dim + ' · ' + va + ' ↔ ' + vb;
  const r = rows[id] || (rows[id] = { n:0, identical:0, twin:0, close:0, dd:0, nj:0 });
  const dd = doseDist(A.dose, B.dose), lj = jac(A.labels, B.labels), nj = jac(A.names, B.names);
  r.n++; r.dd += dd; r.nj += nj;
  if (A.digest === B.digest) { r.identical++; r.twin++; r.close++; }
  else if (dd < 0.03 && A.mains === B.mains && lj >= 0.9) { r.twin++; r.close++; (examples[id] = examples[id] || []).length < 2 && examples[id].push(tag); }
  else if (dd < 0.06 && lj >= 0.85) r.close++;
}
const pairs = arr => { const o = []; for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) o.push([arr[i], arr[j]]); return o; };
for (const [p, D] of Object.entries(PATHS)) for (const f of D.focus) for (const e of EXP) for (const a of AGE) for (const q of EQUIP) for (const g of D.goals) {
  const me = key(p, f, e, a, q, g), tag = [f, e, a, q, g].filter(Boolean).join(' ');
  for (const f2 of D.focus) if (f2 > f) cmp('focus', p, f, f2, P[me], P[key(p, f2, e, a, q, g)], tag);
  for (const e2 of EXP) if (EXP.indexOf(e2) === EXP.indexOf(e) + 1) cmp('experience', p, e, e2, P[me], P[key(p, f, e2, a, q, g)], tag);
  for (const a2 of AGE) if (AGE.indexOf(a2) === AGE.indexOf(a) + 1) cmp('age', p, a, a2, P[me], P[key(p, f, e, a2, q, g)], tag);
  for (const q2 of EQUIP) if (EQUIP.indexOf(q2) > EQUIP.indexOf(q)) cmp('equipment', p, q, q2, P[me], P[key(p, f, e, a, q2, g)], tag);
}
// Across paths: Race / Event Injury Prevention against Hybrid Balanced, same goal and answers.
for (const g of PATHS.both.goals) for (const e of EXP) for (const a of AGE) for (const q of EQUIP)
  cmp('path', g, 'event prevention', 'hybrid balanced', P[key('event', 'support_prevention', e, a, q, g)], P[key('both', 'balanced', e, a, q, g)], [e, a, q].join(' '));
const pct = (x, n) => (100 * x / n).toFixed(0) + '%';
console.log('# Twin finder\n');
console.log('Page ' + path.basename(process.argv[2]) + '. ' + built + ' programs built, ' + errors + ' failed to build, ' + unstable + ' of ' + sample.length +
  ' rebuilt unstable, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s. Seed 5. Strength Support is left out of Race / Event (hidden by D340 and D345).\n');
console.log('| path · choice · values | pairs | identical | twin | close | mean dose distance | lifts in common |');
console.log('|---|---:|---:|---:|---:|---:|---:|');
for (const [id, r] of Object.entries(rows).sort((x, y) => (y[1].twin / y[1].n) - (x[1].twin / x[1].n) || (y[1].close / y[1].n) - (x[1].close / x[1].n)))
  console.log('| ' + id + ' | ' + r.n + ' | ' + pct(r.identical, r.n) + ' | ' + pct(r.twin, r.n) + ' | ' + pct(r.close, r.n) + ' | ' + (r.dd / r.n).toFixed(3) + ' | ' + pct(r.nj, r.n) + ' |');
console.log('\n## Twin examples (not identical)\n');
for (const [id, ex] of Object.entries(examples)) console.log('- ' + id + ': ' + ex.join('; '));
