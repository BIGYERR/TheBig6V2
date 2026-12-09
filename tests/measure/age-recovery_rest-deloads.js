// Measure (age and recovery, after the onboarding choices D330 to D341): what rest a card prints and how many recovery
// weeks a program holds, by experience and age, on Strength / Physique programs. Read-only.
//   node tests/measure/age-recovery_rest-deloads.js <page.html>
const H = require(require('path').join(__dirname, '..', 'harness.js'));
const IA = H.load(process.argv[2]);
const strip = s => String(s||'').replace(/<svg[\s\S]*?<\/svg>\s*/g,'').replace(/<[^>]+>/g,'').trim();
const out = {};
for (const exp of ['beginner','intermediate','advanced']) for (const age of ['18-35','36-54','55+']) {
  let items=0, withRest=0, recWeeks=0, weeks=0; const kinds={};
  for (const focus of ['strength','hypertrophy','balanced']) for (const seed of [11,222,3333]) {
    const p = IA.buildProgram({ primaryPath:'body', cardioTypes:[], cardioGoals:{}, liftingFocus:focus, experience:exp, ageBracket:age, equipment:'commercial', unit:'lbs', restDays:['sat','sun'], days:H.DAYS.slice(), bench:0, squat:0, deadlift:0, name:'S', startDate:'2027-01-04', seed });
    for (const w of Object.keys(p.weeks)) { weeks++; let rec=false;
      for (const d of H.DAYS) { const day=p.weeks[w][d]; if(!day||day.rest) continue;
        if ((day.sections||[]).some(s=>/deload|recovery/i.test(s.label||'')) || /deload|recovery/i.test(day.title||'')) rec=true;
        for (const s of day.sections||[]) for (const it of s.items||[]) { items++; const t=strip(it.detail)+' '+strip(s.label);
          const m=t.match(/(\d+\s*(?:s|sec|min)[^·—]{0,12}rest|rest[^·—]{0,20})/i); if(m){withRest++; const k=m[0].trim()+' @ '+strip(s.label).slice(0,14); kinds[k]=(kinds[k]||0)+1;} } }
      if(rec) recWeeks++; }
  }
  out[exp+' '+age]={items,withRest,recWeeks,weeks,top:Object.entries(kinds).sort((a,b)=>b[1]-a[1]).slice(0,4)};
}
for (const [k,v] of Object.entries(out)) console.log(k.padEnd(20), 'items', v.items, 'with a rest line', v.withRest, '| recovery weeks', v.recWeeks+'/'+v.weeks, '|', JSON.stringify(v.top));
