// Measure (swim lifting, after the onboarding choices D330 to D341): what each Race / Event lifting card gives a
// swim only athlete. Weekly sets by kind (shoulder care, press, pull, power, legs), the share of weeks with any rotator
// cuff or scapular work, and the main lifts' reps and effort in week 2. Every swim goal, three seeds. Read-only.
//   node tests/measure/swim-lifting_cards.js <page.html> [<page.html> ...]
const path = require('path');
const H = require(path.join(__dirname, '..', 'harness.js'));
const GOALS = ['swim_100_time', 'swim_500_time', 'swim_mile', 'swim_tri', 'swim_yards', 'swim_base'];
const FOCI = ['support_prevention', 'support_strength', 'support_athletic'];
const SEEDS = [11, 222, 3333];
const strip = s => String(s||'').replace(/<svg[\s\S]*?<\/svg>\s*/g,'').replace(/<[^>]+>/g,'').trim();
const CUFF = /external rotation|internal rotation|face pull|band pull-apart|pull-apart|\by[- ]?t[- ]?w\b|\bytw|scap|prone [ywt]\b|rear delt|reverse fly|serratus|wall slide|cuban|lower trap/i;
const PRESS = /press|push-?up|dip/i, PULL = /row|pull-?up|chin-?up|pulldown|pullover|inverted/i;
const POWER = /jump|bound|slam|throw|clean|snatch|plyo|toss|hop/i;
const LEGS = /squat|deadlift|lunge|step-?up|hinge|split|hip thrust|glute|calf|leg/i;
const setsOf = d => { const m = String(d).match(/^(\d+)\s*[×x]/); return m ? +m[1] : (/(\d+) rounds/.exec(d) ? +/(\d+) rounds/.exec(d)[1] : 1); };
for (const page of process.argv.slice(2)) {
  const IA = H.load(path.resolve(page));
  console.log('## ' + path.basename(page));
  for (const focus of FOCI) {
    const tot = { cuff:0, press:0, pull:0, power:0, legs:0, all:0 }; let weeks = 0, cuffWeeks = 0; const mains = {};
    for (const id of GOALS) for (const seed of SEEDS) {
      const p = IA.buildProgram({ primaryPath:'event', cardioTypes:['swim'], cardioGoals:{ swim:{ id } }, eventTargeted:true, raceDate:'2027-03-28',
        liftingFocus:focus, experience:'intermediate', ageBracket:'18-35', equipment:'commercial', unit:'lbs', restDays:['wed','sun'],
        days:H.DAYS.slice(), bench:0, squat:0, deadlift:0, name:'S', startDate:'2027-01-04', seed });
      for (const w of Object.keys(p.weeks)) { weeks++; let cw = false;
        for (const d of H.DAYS) { const day = p.weeks[w][d]; if (!day || day.rest) continue;
          for (const s of day.sections || []) for (const it of s.items || []) { const n = strip(it.name), det = strip(it.detail), k = setsOf(det);
            if (/warm|mobility|stretch/i.test(s.label || '')) continue;
            tot.all += k;
            if (CUFF.test(n)) { tot.cuff += k; cw = true; } else if (POWER.test(n)) tot.power += k;
            else if (PULL.test(n)) tot.pull += k; else if (PRESS.test(n)) tot.press += k; else if (LEGS.test(n)) tot.legs += k;
            if (w === '2' && /^main/i.test(strip(s.label))) { const r = det.replace(/\s+/g, ' ').slice(0, 26); mains[r] = (mains[r] || 0) + 1; } } }
        if (cw) cuffWeeks++; }
    }
    const pw = k => (tot[k] / weeks).toFixed(1);
    console.log(focus.padEnd(19), 'sets/wk', pw('all'), '| shoulder care', pw('cuff'), 'press', pw('press'), 'pull', pw('pull'), 'power', pw('power'), 'legs', pw('legs'),
      '| weeks with shoulder care', cuffWeeks + '/' + weeks, '| week 2 mains', JSON.stringify(Object.entries(mains).sort((a, b) => b[1] - a[1]).slice(0, 3)));
  }
}
