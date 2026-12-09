// Measure (F, docs/decisions/onboarding-choices.md): how often a beginner is handed the three movements F floors at
// intermediate (Weighted chinups, L-sit chinups, Power clean), and the two it leaves open (Pendlay row, Paused back squat).
// Beginner programs only, every lifting focus on both paths, three loaded tiers, five seeds. Read-only.
//   node tests/measure/onboarding-choices_beginner-floors.js <page.html> [<page.html> ...]
const path = require('path');
const H = require(path.join(__dirname, '..', 'harness.js'));
const NAMES = ['Weighted chinups', 'L-sit chinups', 'Power clean (light & explosive)', 'Pendlay row', 'Paused back squat'];
const FOCUS = { body: ['strength', 'hypertrophy', 'fatloss', 'balanced'], event: ['support_strength', 'support_athletic', 'support_prevention'] };
const EQUIP = ['commercial', 'crossfit', 'home_full'];
const SEEDS = [11, 222, 3333, 44444, 76308];
const RUN = { run:{ id:'run_half', label:'Half Marathon', mileBestMins:'9', mileBestSecs:'0', baselineDist:'5', baseline:'5mi' } };
const strip = s => String(s||'').replace(/<svg[\s\S]*?<\/svg>\s*/g,'').replace(/<[^>]+>/g,'').trim();
for (const page of process.argv.slice(2)) {
  const IA = H.load(path.resolve(page));
  const count = Object.fromEntries(NAMES.map(n => [n, 0])); let programs = 0, programsWith = 0;
  for (const path_ of ['body', 'event']) for (const focus of FOCUS[path_]) for (const equipment of EQUIP) for (const seed of SEEDS) {
    const cfg = { primaryPath:path_, cardioTypes:path_==='event'?['run']:[], cardioGoals:path_==='event'?RUN:{}, eventTargeted:path_==='event',
      raceDate:path_==='event'?'2027-03-28':undefined, liftingFocus:focus, experience:'beginner', ageBracket:'18-35', equipment, unit:'lbs',
      restDays:['wed','sun'], days:H.DAYS.slice(), bench:0, squat:0, deadlift:0, name:'S', startDate:'2027-01-04', seed };
    const p = IA.buildProgram(cfg); programs++; let hit = false;
    for (const w of Object.keys(p.weeks)) for (const d of H.DAYS) { const day = p.weeks[w][d]; if (!day || day.rest) continue;
      for (const s of day.sections || []) for (const it of s.items || []) { const n = strip(it.name); if (n in count) { count[n]++; if (NAMES.indexOf(n) < 3) hit = true; } } }
    if (hit) programsWith++;
  }
  console.log(path.basename(page) + ': ' + programs + ' beginner programs, ' + programsWith + ' hand out a floored movement');
  for (const n of NAMES) console.log('  ' + String(count[n]).padStart(5) + '  ' + n + (NAMES.indexOf(n) < 3 ? '  (floored by F)' : '  (stays open)'));
}
