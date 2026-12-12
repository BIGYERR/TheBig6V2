// Iron Asylum: how the tests print and fingerprint a program, and Mario's live config.
//
// These lived in tests/harness.js, the VM boot of the old page, until the test ledger's session (Post-v1.1.0,
// MIGRATION.md section 6, decision 24). They need no page: a program is plain data, whoever built it. So they stand
// here, and both the page's harness (tests/harness.js) and the engine run from core alone
// (tests/support/core-engine.ts) read this one copy. When the delete step removes the harness, this file stays.
//
// CommonJS, like tests/semver.js and tests/lattice193.js beside it.

const DAYS = ['sun','mon','tue','wed','thu','fri','sat'];

// Mario's live program. Seeded, so builds are deterministic (never let seed be null in a gate —
// engineA falls back to Date.now()%100000 and the baseline stops being self-stable, V182).
const fixtures = {
  HALF_MANNY: {
    name: 'THE HALF MANNY', primaryPath: 'event', cardioTypes: ['run'],
    cardioGoals: { run: { id:'run_half', label:'Half Marathon', mileBestMins:'10', mileBestSecs:'30', baselineDist:'5', baseline:'5mi' } },
    eventTargeted: true, raceDate: '2026-12-06',
    liftingFocus: 'support_prevention', experience: 'intermediate', ageBracket: '18-35', equipment: 'crossfit', unit: 'lbs',
    restDays: ['sun','wed'], days: DAYS.slice(),
    bench: 135, squat: 155, deadlift: 185, seed: 76308,
  },
};

// Convenience: one-line-per-day view of a program, for measure passes and before/after grids.
// prog.weeks is keyed '1'..'N'; each week is keyed by weekday ('sun'..'sat').
function weekGrid(prog, opts={}){
  const lines = [];
  const order = opts.order || ['mon','tue','wed','thu','fri','sat','sun'];
  const weeks = prog.weeks || {};
  Object.keys(weeks).sort((a,b)=>+a-+b).forEach(wk => {
    order.forEach(d => {
      const day = weeks[wk][d]; if(!day) return;
      if(day.rest && !opts.showRest) return;
      const c = day.cardio;
      const cardio = c ? (Array.isArray(c) ? c.map(x=>x.subtype||x.type).join('+') : (c.subtype||c.type||'')) : '';
      const secs = (day.sections||[]).map(s => (s.label||s.coreHeader||'') + '[' + (s.items||[]).map(i=>String(i.name).replace(/<svg[\s\S]*?<\/svg>\s*/g,'').slice(0,60)).join(', ') + ']').join(' | ');
      lines.push(`W${wk} ${d.toUpperCase()} ${day.title||''}${cardio?' {'+cardio+'}':''} :: ${secs}`.replace(/\s+/g,' ').trim());
    });
  });
  return lines.join('\n');
}

// Stable digest of a program's prescription for identity / differential gates.
// Strips clock-derived fields (id, created) so a seeded build equals itself (V182 lesson).
function progDigest(prog){
  const crypto = require('crypto');
  const clone = JSON.parse(JSON.stringify(prog, (k,v) => (k==='id'||k==='created'||k==='_swapUniverse'||k==='_swapUniverseByKey') ? undefined : v));
  return crypto.createHash('sha256').update(JSON.stringify(clone)).digest('hex').slice(0,16);
}

module.exports = { DAYS, fixtures, weekGrid, progDigest };
