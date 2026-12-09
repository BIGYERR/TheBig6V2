// Measure (E, docs/decisions/onboarding-choices.md): does an athlete aged 36-54 ever get more lifting sets in a week than
// the same program at 18-35? Every lifting focus on both paths, three tiers, ten seeds, every week compared. Read-only.
//   node tests/measure/onboarding-choices_age-sets.js <page.html> [<page.html> ...]
const path = require('path');
const H = require(path.join(__dirname, '..', 'harness.js'));
const FOCUS = { body: ['strength', 'hypertrophy', 'fatloss', 'balanced'], event: ['support_strength', 'support_athletic', 'support_prevention'] };
const EQUIP = ['commercial', 'crossfit', 'home_basic'];
const SEEDS = [11, 222, 3333, 44444, 76308, 5450, 901, 1717, 31337, 60606];
const RUN = { run:{ id:'run_half', label:'Half Marathon', mileBestMins:'9', mileBestSecs:'0', baselineDist:'5', baseline:'5mi' } };
const strip = s => String(s||'').replace(/<svg[\s\S]*?<\/svg>\s*/g,'').replace(/<[^>]+>/g,'').trim();
function weekSets(p, w){ let n = 0, extra = [];
  for (const d of H.DAYS) { const day = p.weeks[w][d]; if (!day || day.rest) continue;
    for (const s of day.sections || []) { if (s.optional) continue; for (const it of s.items || []) {
      const m = /^\s*(\d+)\s*(?:[×x]|sets?\b)/.exec(strip(it.detail)); if (m) n += +m[1]; } } }
  return n; }
function names(p, w){ const out = new Set(); for (const d of H.DAYS) { const day = p.weeks[w][d]; if (!day || day.rest) continue;
  for (const s of day.sections || []) if (!s.optional) for (const it of s.items || []) out.add(d + ' ' + strip(it.name)); } return out; }
for (const page of process.argv.slice(2)) {
  const IA = H.load(path.resolve(page));
  let pairs = 0, weeks = 0, over = 0; const examples = [];
  for (const path_ of ['body', 'event']) for (const focus of FOCUS[path_]) for (const equipment of EQUIP) for (const seed of SEEDS) {
    const base = { primaryPath:path_, cardioTypes:path_==='event'?['run']:[], cardioGoals:path_==='event'?RUN:{}, eventTargeted:path_==='event',
      raceDate:path_==='event'?'2027-03-28':undefined, liftingFocus:focus, experience:'intermediate', equipment, unit:'lbs',
      restDays:['wed','sun'], days:H.DAYS.slice(), bench:0, squat:0, deadlift:0, name:'S', startDate:'2027-01-04', seed };
    const y = IA.buildProgram(Object.assign({}, base, { ageBracket:'18-35' })), m = IA.buildProgram(Object.assign({}, base, { ageBracket:'36-54' }));
    pairs++;
    for (const w of Object.keys(y.weeks)) { if (!m.weeks[w]) continue; weeks++;
      const a = weekSets(y, w), b = weekSets(m, w);
      if (b > a) { over++; if (examples.length < 6) { const ny = names(y, w); const added = [...names(m, w)].filter(x => !ny.has(x));
        examples.push(path_ + ' ' + focus + ' ' + equipment + ' seed ' + seed + ' week ' + w + ': ' + a + ' > ' + b + ' sets; only at 36-54: ' + added.join(', ')); } }
    }
  }
  console.log(path.basename(page) + ': ' + pairs + ' program pairs, ' + weeks + ' weeks; 36-54 has more sets than 18-35 in ' + over + ' weeks');
  for (const e of examples) console.log('  ' + e);
}
