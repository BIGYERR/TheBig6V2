// Measure: the onboarding choices package (docs/decisions/onboarding-choices.md), before and after.
// Builds a fixed set of sample programs, one per choice the rulings touch, and writes for each:
// its digest, weekly lifting sets by pattern, the reps and effort of the mains, and the full
// cards of week 2 and of the first deload or taper week. Read-only; run it on two pages and diff.
//   node tests/measure/onboarding-choices_grids.js <page.html> <out.json>
// Seeds are pinned; every program is built twice and must equal itself before it is read.
const path = require('path');
const fs = require('fs');
const H = require(path.join(__dirname, '..', 'harness.js'));
const [page, out] = process.argv.slice(2);
if (!page || !out) { console.error('usage: <page.html> <out.json>'); process.exit(2); }
const IA = H.load(path.resolve(page));
const DAYS = H.DAYS;

const BASE = { primaryPath:'body', cardioTypes:[], cardioGoals:{}, eventTargeted:false, liftingFocus:'balanced',
  experience:'intermediate', ageBracket:'18-35', equipment:'commercial', unit:'lbs', restDays:['sat','sun'],
  days:DAYS.slice(), bench:0, squat:0, deadlift:0, name:'Sample', startDate:'2027-01-04' };
const RUN_HALF = { run:{ id:'run_half', label:'Half Marathon', mileBestMins:'9', mileBestSecs:'0', baselineDist:'5', baseline:'5mi' } };
const RUN_5K = { run:{ id:'run_5k', label:'5K', mileBestMins:'10', mileBestSecs:'0', baselineDist:'2', baseline:'2mi' } };
const BIKE = { bike:{ id:'bike_century', label:'Century' } };
const SWIM = { swim:{ id:'swim_mile', label:'Swim a Mile' } };
const ev = (o) => Object.assign({}, BASE, { primaryPath:'event', eventTargeted:true, raceDate:'2027-03-28', restDays:['wed','sun'] }, o);

const CONFIGS = {
  'HALF_MANNY': H.fixtures.HALF_MANNY,
  'event run half · prevention': ev({ cardioTypes:['run'], cardioGoals:RUN_HALF, liftingFocus:'support_prevention' }),
  'event run half · strength support': ev({ cardioTypes:['run'], cardioGoals:RUN_HALF, liftingFocus:'support_strength' }),
  'event run half · athletic': ev({ cardioTypes:['run'], cardioGoals:RUN_HALF, liftingFocus:'support_athletic' }),
  'event run 5K · prevention · beginner · home basic': ev({ cardioTypes:['run'], cardioGoals:RUN_5K, liftingFocus:'support_prevention', experience:'beginner', equipment:'home_basic' }),
  'event bike · prevention': ev({ cardioTypes:['bike'], cardioGoals:BIKE, liftingFocus:'support_prevention' }),
  'event swim · strength support': ev({ cardioTypes:['swim'], cardioGoals:SWIM, liftingFocus:'support_strength' }),
  'hybrid run half · balanced': Object.assign({}, BASE, { primaryPath:'both', cardioTypes:['run'], cardioGoals:RUN_HALF, restDays:['wed','sun'] }),
  'hybrid run half · fat loss': Object.assign({}, BASE, { primaryPath:'both', cardioTypes:['run'], cardioGoals:RUN_HALF, restDays:['wed','sun'], liftingFocus:'fatloss' }),
  'body strength · commercial': Object.assign({}, BASE, { liftingFocus:'strength' }),
  'body strength · home basic': Object.assign({}, BASE, { liftingFocus:'strength', equipment:'home_basic' }),
  'body strength · beginner': Object.assign({}, BASE, { liftingFocus:'strength', experience:'beginner' }),
  'body size · commercial': Object.assign({}, BASE, { liftingFocus:'hypertrophy' }),
  'body fat loss · commercial': Object.assign({}, BASE, { liftingFocus:'fatloss' }),
  'body balanced · commercial': Object.assign({}, BASE, { liftingFocus:'balanced' }),
  'body balanced · 36-54': Object.assign({}, BASE, { ageBracket:'36-54' }),
  'body balanced · 55+': Object.assign({}, BASE, { ageBracket:'55+' }),
  'body balanced · beginner': Object.assign({}, BASE, { experience:'beginner' }),
  'body balanced · home basic': Object.assign({}, BASE, { equipment:'home_basic' }),
};
const SEED = 5450;

const strip = s => String(s||'').replace(/<svg[\s\S]*?<\/svg>\s*/g,'').replace(/<[^>]+>/g,'').trim();
function pattern(n){
  n = n.toLowerCase();
  if (/calf|soleus|tibialis/.test(n)) return 'calf';
  if (/jump|bound|hop|throw|toss|slam|clean|snatch|swing|push press|jerk|sprint|skater|plyo|burpee|mountain climber|high knees/.test(n)) return 'power';
  if (/carry|farmer|suitcase/.test(n)) return 'carry';
  if (/squat|leg press|lunge|split|step-up|step up|hack|pistol|wall sit/.test(n)) return 'knee';
  if (/deadlift|rdl|romanian|hinge|good morning|hip thrust|glute bridge|back extension|nordic|ham|pull-through|reverse hyper/.test(n)) return 'hinge';
  if (/face pull|rear delt|row|pull-?up|chin|lat |pulldown|pullover/.test(n)) return 'pull';
  if (/bench|press|push-up|pushup|dip|fly|flye|chest/.test(n)) return 'press';
  if (/curl|tricep|kickback|skull|pushdown/.test(n)) return 'arms';
  if (/raise|delt/.test(n)) return 'delts';
  return 'other';
}
function setsOf(detail, sec){
  const m = /^\s*(\d+)\s*(?:[×x]|sets?\b|rounds?)/.exec(detail);
  if (m) return +m[1];
  if (sec.rounds) return +sec.rounds;
  return 0;
}
function build(cfg){
  const c = Object.assign({}, cfg, { seed: cfg.seed != null ? cfg.seed : SEED });
  const a = IA.buildProgram(JSON.parse(JSON.stringify(c)));
  const b = IA.buildProgram(JSON.parse(JSON.stringify(c)));
  if (H.progDigest(a) !== H.progDigest(b)) throw new Error('program is not stable: ' + c.name);
  return a;
}
function cards(prog, w){
  const wk = prog.weeks[w]; if (!wk) return null;
  const outW = {};
  for (const d of DAYS) {
    const day = wk[d]; if (!day) continue;
    if (day.rest) { outW[d] = ['REST']; continue; }
    const lines = [];
    const cardio = Array.isArray(day.cardio) ? day.cardio : day.cardio ? [day.cardio] : [];
    for (const c of cardio) lines.push('RUN ' + strip(c.name || c.title || c.type || '') + ' ' + strip(c.detail || c.desc || '').slice(0, 60));
    for (const s of day.sections || []) {
      const lab = strip(s.coreHeader || s.label) + (s.optional ? ' (optional)' : '') + (s.rounds ? ' [' + s.rounds + ' rounds]' : '');
      lines.push('# ' + lab);
      for (const it of s.items || []) lines.push('  ' + strip(it.name) + ' | ' + strip(it.detail));
    }
    outW[d] = lines;
  }
  return outW;
}
function census(prog){
  const wks = Object.keys(prog.weeks).sort((a,b)=>a-b);
  let sets = 0, condMin = 0; const pat = {}; let deloadWeek = null;
  for (const w of wks) for (const d of DAYS) {
    const day = prog.weeks[w][d]; if (!day || day.rest) continue;
    for (const s of day.sections || []) {
      if (s.optional) continue;
      const lab = strip(s.coreHeader || s.label);
      if (/mobility|foot & ankle|stretch/i.test(lab)) continue;
      for (const it of s.items || []) {
        const det = strip(it.detail);
        if (/sec on, \d+ sec off/.test(det)) { condMin += 4; continue; }   // a timed round is minutes, not sets
        if (deloadWeek == null && /recovery|primer/i.test(det)) deloadWeek = w;
        const k = setsOf(det, s); if (!k) continue;
        sets += k; const p = pattern(strip(it.name)); pat[p] = (pat[p] || 0) + k;
      }
    }
  }
  const W = wks.length, r1 = x => Math.round(x * 10) / 10;
  const perWeek = {}; for (const k of Object.keys(pat).sort()) perWeek[k] = r1(pat[k] / W);
  return { weeks: W, setsPerWeek: r1(sets / W), conditioningMinPerWeek: r1(condMin / W), byPattern: perWeek, deloadWeek };
}
function mains(prog, w){
  const wk = prog.weeks[w]; const out = [];
  for (const d of DAYS) { const day = wk && wk[d]; if (!day || day.rest) continue;
    for (const s of day.sections || []) if (/^main/i.test(strip(s.label))) for (const it of s.items || []) out.push(d + ' ' + strip(it.name) + ' | ' + strip(it.detail)); }
  return out;
}
const result = { page: path.basename(page), version: IA.version, seed: SEED, programs: {} };
for (const [name, cfg] of Object.entries(CONFIGS)) {
  const p = build(cfg);
  const c = census(p);
  result.programs[name] = { digest: H.progDigest(p), census: c, mainsWeek2: mains(p, '2'),
    week2: cards(p, '2'), deloadOrTaper: c.deloadWeek ? { week: c.deloadWeek, cards: cards(p, c.deloadWeek) } : null };
}
fs.writeFileSync(out, JSON.stringify(result, null, 1));
console.log('wrote', out, Object.keys(result.programs).length, 'programs, ia-version', result.version);
