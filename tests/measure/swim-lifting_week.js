// Measure (swim lifting, docs/decisions/onboarding-choices.md): one swim week printed card by card on two pages, before
// and after. Swim a Mile, Injury Prevention, intermediate, commercial, seed 11, week 2. Read-only.
//   node tests/measure/swim-lifting_week.js <before.html> <after.html>
const path = require('path');
const H = require(path.join(__dirname, '..', 'harness.js'));
const strip = s => String(s||'').replace(/<svg[\s\S]*?<\/svg>\s*/g,'').replace(/<[^>]+>/g,'').trim();
const CFG = { primaryPath:'event', cardioTypes:['swim'], cardioGoals:{ swim:{ id:'swim_mile' } }, eventTargeted:true, raceDate:'2027-03-28',
  liftingFocus:'support_prevention', experience:'intermediate', ageBracket:'18-35', equipment:'commercial', unit:'lbs', restDays:['wed','sun'],
  days:H.DAYS.slice(), bench:0, squat:0, deadlift:0, name:'S', startDate:'2027-01-04', seed:11 };
for (const page of process.argv.slice(2)) {
  const IA = H.load(path.resolve(page)); const p = IA.buildProgram(JSON.parse(JSON.stringify(CFG)));
  console.log('## ' + path.basename(page) + ', week 2\n');
  for (const d of H.DAYS) { const day = p.weeks['2'][d]; if (!day || day.rest || !(day.sections||[]).length) continue;
    console.log('### ' + d); console.log('```');
    for (const s of day.sections) { console.log('# ' + strip(s.label) + (s.optional ? ' (optional)' : ''));
      for (const it of s.items || []) console.log('  ' + strip(it.name) + ' | ' + strip(it.detail)); }
    console.log('```'); }
}
