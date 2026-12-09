// Measure (D, docs/decisions/onboarding-choices.md): where the long run lands when the rest days are Saturday and Sunday
// against Wednesday and Sunday, for race goals on the Race / Event and Hybrid paths. Read-only.
//   node tests/measure/onboarding-choices_rest-days.js <page.html>
const path = require('path');
const H = require(path.join(__dirname, '..', 'harness.js'));
const IA = H.load(path.resolve(process.argv[2]));
const GOALS = ['run_5k', 'run_10k', 'run_half', 'run_marathon'];
const SEEDS = [11, 222, 3333, 5450, 76308];
for (const primaryPath of ['event', 'both']) for (const rd of [['wed','sun'], ['sat','sun']]) {
  const where = {}; let weeks = 0;
  for (const id of GOALS) for (const seed of SEEDS) {
    const cfg = { name:'S', primaryPath, cardioTypes:['run'], cardioGoals:{ run:{ id, mileBestMins:'8', mileBestSecs:'0' } },
      eventTargeted:primaryPath==='event', raceDate:primaryPath==='event'?'2027-03-28':undefined, liftingFocus:primaryPath==='event'?'support_prevention':'balanced',
      experience:'intermediate', ageBracket:'18-35', equipment:'crossfit', unit:'lbs', days:H.DAYS.slice(), restDays:rd, bench:0, squat:0, deadlift:0,
      startDate:'2027-01-04', seed };
    if (primaryPath === 'both' && id === 'run_marathon') continue;   // Hybrid offers no marathon
    const p = IA.buildProgram(cfg);
    for (const w of Object.keys(p.weeks)) for (const d of H.DAYS) { const day = p.weeks[w][d]; if (!day || day.rest || !day.cardio) continue;
      const arr = Array.isArray(day.cardio) ? day.cardio : [day.cardio];
      if (arr.some(x => /long/i.test((x && x.subtype) || ''))) { where[d] = (where[d] || 0) + 1; weeks++; } }
  }
  console.log((primaryPath === 'event' ? 'Race / Event' : 'Hybrid') + ', rest ' + rd.join(' + ') + ': ' + weeks + ' long runs; by day ' + JSON.stringify(where));
}
