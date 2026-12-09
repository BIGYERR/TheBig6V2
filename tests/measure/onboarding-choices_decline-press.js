// Measure (G, docs/decisions/onboarding-choices.md): how often Home gym · Basic is handed the Dumbbell decline press,
// in its cards and in the swap sheet's universe, and that the incline lifts stay. Every lifting focus on both paths,
// three ages, five seeds. Read-only.
//   node tests/measure/onboarding-choices_decline-press.js <page.html> [<page.html> ...]
const path = require('path');
const H = require(path.join(__dirname, '..', 'harness.js'));
const FOCUS = { body: ['strength', 'hypertrophy', 'fatloss', 'balanced'], event: ['support_strength', 'support_athletic', 'support_prevention'] };
const SEEDS = [11, 222, 3333, 44444, 76308];
const RUN = { run:{ id:'run_half', label:'Half Marathon', mileBestMins:'9', mileBestSecs:'0', baselineDist:'5', baseline:'5mi' } };
const strip = s => String(s||'').replace(/<svg[\s\S]*?<\/svg>\s*/g,'').replace(/<[^>]+>/g,'').trim();
for (const page of process.argv.slice(2)) {
  const IA = H.load(path.resolve(page));
  let programs = 0, cards = 0, inUniverse = 0, incline = 0;
  for (const p_ of ['body', 'event']) for (const focus of FOCUS[p_]) for (const ageBracket of ['18-35', '36-54', '55+']) for (const seed of SEEDS) {
    const p = IA.buildProgram({ primaryPath:p_, cardioTypes:p_==='event'?['run']:[], cardioGoals:p_==='event'?RUN:{}, eventTargeted:p_==='event',
      raceDate:p_==='event'?'2027-03-28':undefined, liftingFocus:focus, experience:'intermediate', ageBracket, equipment:'home_basic', unit:'lbs',
      restDays:['wed','sun'], days:H.DAYS.slice(), bench:0, squat:0, deadlift:0, name:'S', startDate:'2027-01-04', seed });
    programs++;
    for (const w of Object.keys(p.weeks)) for (const d of H.DAYS) { const day = p.weeks[w][d]; if (!day || day.rest) continue;
      for (const s of day.sections || []) for (const it of s.items || []) { const n = strip(it.name);
        if (n === 'Dumbbell decline press') cards++; if (/incline/i.test(n)) incline++; } }
    if ((p._swapUniverse || []).includes('Dumbbell decline press')) inUniverse++;
  }
  console.log(path.basename(page) + ': ' + programs + ' home basic programs; decline press on ' + cards + ' cards, in the swap universe of ' + inUniverse + ' programs; incline lifts on ' + incline + ' cards');
}
