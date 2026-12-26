// D363 P-RUNEVE (docs/decisions/leg-day-volume.md): what the cards the day before a run of 75 minutes or more hold of jumps,
// bounds, burpees, swings, climbers and carries, over 1,176 programs a race (7 focuses, 6 gear tiers, 28 rest patterns; three
// levels and three mile times in turn). Report: leg-day-volume_run-eve.md. Run one race a process, side by side, from tests/:
//   node --no-warnings measure/leg-day-volume_run-eve.ts run_10k|run_half|run_marathon
import { fixtures, loadCore, pinClock } from '../support/core-engine.ts';
const pop=process.argv[2]!, LEN:any={run_10k:8,run_half:14,run_marathon:18};
const FOCI=['strength','hypertrophy','fatloss','balanced','support_strength','support_athletic','support_prevention'],TIERS=['bodyweight','minimal','home_basic','home_full','commercial','crossfit'],EXP=['beginner','intermediate','advanced'],MILE=[['7','00'],['8','30'],['10','30']],ISO=['mon','tue','wed','thu','fri','sat','sun'];
const CAL=ISO.flatMap((a,i)=>[[a],...ISO.slice(i+1).map(b=>[a,b])]);
const IA:any=loadCore(); const race=new Date(2026,11,6),st=new Date(race); st.setDate(st.getDate()-LEN[pop]*7+1); pinClock(IA,st);
const lab=(s:any)=>String(s?.label||s?.coreHeader||'').replace(/<[^>]*>/g,'').trim();
const mins=(c:any)=>{const d=c?.dose;return !d?0:d.k==='time'?+d.mins||0:(+d.mi||0)*(+d.tgt||0)/60;};
const LR=(c:any)=>c?.type==='run'&&!/race day|time trial/i.test(c.subtype||'')&&/^long run/i.test(c.subtype||'')?(/rehearsal/i.test(c.detail||'')?999:mins(c)):0;
const BANG=/swing|sprawl|jump|burpee|mountain climber|\bbound|\bhops?\b|pogo|skater|high knees|\bbroad\b|thruster|\bclean\b|snatch|wall ball/i;
const tally:any={}; const add=(k:string,v:string)=>{const o=(tally[k]??={});o[v]=(o[v]??0)+1;};
let n=0,eves=0,hit=0,car=0,either=0; const ex:any={}; const perProg:number[]=[]; 
FOCI.forEach((f,fi)=>TIERS.forEach((eq,ti)=>CAL.forEach((cal,ci)=>{const x=EXP[(fi+ti+ci)%3]!,[m,s]=MILE[(fi+2*ti+Math.floor(ci/3))%3]! as [string,string],H:any=fixtures.HALF_MANNY;
 const p=IA.buildProgram({...H,liftingFocus:f,equipment:eq,experience:x,restDays:cal,seed:1013+n*37,primaryPath:f.startsWith('support_')?'event':'body',cardioGoals:{run:{...H.cardioGoals.run,id:pop,mileBestMins:m,mileBestSecs:s}}});n++;
 const flat:any[]=[];for(let w=1;w<=p.totalWeeks;w++)ISO.forEach(d=>flat.push({w,d,day:p.weeks[w][d]})); let mine=0;
 flat.forEach((o,i)=>{const L=LR(o.day?.cardio),a=flat[i-1];if(L<75||!a)return;eves++;const A=a.day;if(!A||A.rest)return;
  let b=false,c=false;(A.sections||[]).forEach((sec:any)=>{const its=(sec.items||[]).filter((q:any)=>q.detail&&!sec.hip);const bs=its.filter((q:any)=>BANG.test(q.name)&&!/plyo push|slam|toss|clap/i.test(q.name)),cs=its.filter((q:any)=>/carry/i.test(q.name));
   if(bs.length){b=true;add('bang section',lab(sec)+(sec.optional?' [optional]':' [NOT optional]'));bs.forEach((q:any)=>add('bang move',String(q.name).replace(/<[^>]*>/g,'').trim()+' '+q.detail));}
   if(cs.length){c=true;add('carry section',lab(sec)+(sec.optional?' [optional]':' [NOT optional]'));cs.forEach((q:any)=>add('carry move',String(q.name).replace(/<[^>]*>/g,'').trim()+' '+q.detail));}
   if((bs.length||cs.length)&&!ex[lab(sec)])ex[lab(sec)]=f+' '+eq+' '+x+' W'+a.w+' '+a.d+' '+lab({label:A.title})+(A.cardio?' {'+A.cardio.subtype+' '+Math.round(mins(A.cardio))+'}':'')+': '+(A.sections||[]).map((z:any)=>lab(z)+' ['+(z.items||[]).map((q:any)=>q.name+' '+(q.detail||'')).join(', ')+']').join(' | ');});
  if(b){hit++;mine++;add('bang focus',f);add('bang title',lab({label:A.title}));add('bang rest days',String(cal.length));add('bang long run',L>=999?'rehearsal':L>=120?'120+':'75-119');add('bang eve run',A.cardio?String(A.cardio.subtype).split(' — ')[0]!:'none');}
  if(c){car++;add('carry focus',f);} if(b||c)either++;}); if(mine)perProg.push(mine);})));
console.log('##',pop,n,'programs',eves,'eves; jump/swing',hit,'carry',car,'either',either,'| programs with any',perProg.length,'max weeks in one',Math.max(0,...perProg));
for(const k of Object.keys(tally))console.log(k,JSON.stringify(Object.entries(tally[k]).sort((a:any,b:any)=>b[1]-a[1]).slice(0,22)));
for(const k of Object.keys(ex))console.log('EX',k,'=>',ex[k].slice(0,700));
