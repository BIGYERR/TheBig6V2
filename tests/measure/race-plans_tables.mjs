// Race plans, D357 P-RACEBUILD (docs/decisions/race-plans.md): the four tables as that ruling writes them, put into a
// copy of core/src/engine/nrc-race-bike-swim.ts. It touches no engine file; the builder starts from it.
// Two lines of the engine change with the rows, because the ruling says so: a one-speed layout prints the row's first
// session (D252's pick goes), and a long run may close on a block at race pace.
//   node tests/measure/race-plans_tables.mjs <in: nrc-race-bike-swim.ts> <out.ts> [--md]     (--md prints the tables)
import { readFileSync, writeFileSync } from 'node:fs';

const mmss = (m) => Math.floor(m + 1e-9) + ':' + String(Math.round((m % 1) * 60)).padStart(2, '0');
const NAME = { fiveK: '5K Pace', tenK: '10K Pace', tempo: 'Tempo Pace', half: 'Half Marathon Pace', marathon: 'Marathon Pace' };
/** The rest, by rule: half the rep at 5K pace, a third at 10K pace, a fifth at tempo and slower, up to the half minute. */
const REST = { fiveK: 1 / 2, tenK: 1 / 3, tempo: 1 / 5, half: 1 / 5, marathon: 1 / 5 };
const rest = (min, pace) => Math.max(1, Math.ceil(min * REST[pace] * 2 - 1e-9) / 2);
const TYPE = { fiveK: 'Intervals', tenK: 'Intervals', tempo: 'Tempo', half: 'Tempo', marathon: 'Tempo' };
export const reps = (n, min, pace) => ({ type: TYPE[pace], lines: [
  `${n} × ${mmss(min)} at ${NAME[pace]} — ${mmss(n * min)} of work`, '10:00 easy warm up',
  `${n} × ${mmss(min)} at ${NAME[pace]} ({${pace}})`, `${mmss(rest(min, pace))} easy between efforts`, '5:00 easy cool down'] });
export const fartlek = (n) => ({ type: 'Fartlek', lines: [
  `${n * 2}:00 fartlek — 1:00 hard, 1:00 easy`, '10:00 easy warm up',
  `${n * 2}:00 fartlek: alternate 1:00 hard running and 1:00 easy running for ${n * 2}:00`, '5:00 easy cool down'] });
export const hills = (n) => ({ type: 'Hills', lines: [
  `Hill workout — ${n} × 0:45 uphill`, '10:00 easy warm up', `${n} × 0:45 uphill at 5K Effort`, 'Walk back down between efforts, about 1:30', '5:00 easy cool down'] });

const mi = (n) => ({ mi: n, label: `${n} Mile` });
const W = (val, speed, recovery, flags = {}, block = null) => ({ val, speed, recovery, flags, block });
const cut = { cutback: true }, peak = { peak: true }, taper = { taper: true }, race = { race: true };
export const SPEC = {
  NRC_5K_TABLE: [
    W(1.5, [reps(6, 1.5, 'fiveK'), reps(2, 6, 'tempo')], [10, 12]),
    W(2, [reps(2, 6, 'tempo'), fartlek(8)], [12, 15]),
    W(2.5, [reps(6, 2, 'fiveK'), hills(8)], [15, 20]),
    W(2, [hills(6)], [15, 15, 10], cut),
    W(3, [reps(5, 3, 'fiveK'), reps(2, 8, 'tempo')], [20, 20]),
    W(3.5, [reps(5, 4, 'fiveK')], [20, 25, 15], peak),
    W(3, [reps(3, 3, 'fiveK')], [20, 15, 15], taper),
    W(3.1, [reps(4, 1, 'fiveK')], [20, 15, mi(1)], race),
  ],
  NRC_10K_TABLE: [
    W(4, [reps(6, 2, 'tenK'), reps(2, 8, 'tempo')], [25, 25]),
    W(5, [reps(5, 3, 'fiveK'), fartlek(8)], [25, 30]),
    W(6, [reps(2, 12, 'tempo'), reps(6, 2, 'fiveK')], [30, 30]),
    W(4, [hills(8)], [25, 25, 20], cut),
    W(7, [reps(5, 4, 'fiveK'), reps(2, 10, 'tempo')], [30, 35]),
    W(8, [reps(3, 8, 'tenK')], [35, 35, 25], peak),
    W(6, [reps(3, 5, 'tenK')], [30, 25, 20], taper),
    W(6.2, [reps(4, 2, 'tenK')], [25, 20, mi(2)], race),
  ],
  NRC_HALF_TABLE: [
    W(4, [reps(3, 6, 'tempo'), fartlek(8)], [25, 30]),
    W(5, [reps(5, 3, 'fiveK'), reps(2, 8, 'tempo')], [25, 30]),
    W(6, [reps(3, 8, 'tempo'), reps(6, 2, 'fiveK')], [30, 35]),
    W(4, [hills(8)], [25, 30, 25], cut),
    W(7, [reps(5, 4, 'fiveK'), reps(2, 10, 'tempo')], [30, 35]),
    W(8, [reps(2, 15, 'tempo'), hills(10)], [30, 40]),
    W(9, [reps(3, 7, 'fiveK'), reps(2, 10, 'tempo')], [35, 40]),
    W(6, [fartlek(10)], [30, 35, 25], cut),
    W(10, [reps(3, 12, 'half'), hills(10)], [35, 45]),
    W(11, [reps(2, 20, 'half'), reps(5, 3, 'fiveK')], [40, 45]),
    W(12, [reps(4, 5, 'tenK')], [40, 50, 30], peak),
    W(9, [reps(5, 2, 'tenK')], [30, 40, 30], { cutback: true, rehearsal: true }, { mi: 3, pace: 'half' }),
    W(7, [reps(3, 6, 'half')], [30, 35, 25], taper),
    W(13.1, [reps(3, 4, 'half')], [25, 20, mi(2)], race),
  ],
  NRC_MARATHON_TABLE: [
    W(6, [reps(3, 6, 'tempo')], [25, 30, 25]),
    W(7, [reps(5, 3, 'fiveK')], [30, 30, 30]),
    W(8, [reps(3, 8, 'tempo')], [30, 35, 30]),
    W(5.5, [hills(8)], [25, 30, 25], cut),
    W(9, [reps(5, 4, 'fiveK')], [30, 40, 30]),
    W(10, [reps(2, 15, 'tempo')], [35, 40, 35]),
    W(11, [reps(4, 6, 'tenK')], [35, 45, 35]),
    W(7.5, [fartlek(10)], [30, 35, 30], cut),
    W(12, [reps(3, 12, 'tempo')], [40, 45, 40]),
    W(13, [reps(4, 5, 'tenK')], [40, 50, 40], {}, { mi: 4, pace: 'marathon' }),
    W(15, [reps(2, 20, 'tempo')], [40, 50, 40]),
    W(10, [hills(10)], [35, 40, 35], cut),
    W(16, [reps(5, 3, 'fiveK')], [45, 50, 45], {}, { mi: 6, pace: 'marathon' }),
    W(18, [reps(2, 15, 'marathon')], [45, 55, 45]),
    W(20, [reps(3, 6, 'tempo')], [45, 60, 45], peak),
    W(14, [reps(5, 2, 'tenK')], [40, 45, 35], taper, { mi: 6, pace: 'marathon' }),
    W(10, [reps(3, 8, 'marathon')], [35, 40, 30], taper),
    W(26.2, [reps(3, 5, 'marathon')], [30, mi(3), mi(1)], race),
  ],
};
const esc = (s) => s.replace(/'/g, "\\'");
export const headline = (s) => s.lines[0];
const label = (r) => (r.flags.race ? 'THE RACE' : r.flags.rehearsal ? `${r.val} Mile Dress Rehearsal` : `${r.val} Mile Run`);
function rowText(r) {
  const flags = Object.keys(r.flags).map((f) => `,${f}:true`).join('') + (r.block ? `,block:{mi:${r.block.mi},pace:'${r.block.pace}'}` : '');
  const sp = r.speed.map((s) => `{type:'${s.type}', detail:'${s.lines.map(esc).join('\\n')}'}`).join(', ');
  const rec = r.recovery.map((x) => (typeof x === 'number' ? x : `{mi:${x.mi},label:'${x.label}'}`)).join(',');
  return `  {long:{val:${r.val},unit:'mi',label:'${label(r)}'${flags}}, speed:[${sp}], recovery:[${rec}]},\n`;
}
function once(s, from, to) { if (s.split(from).length !== 2) throw new Error('not once: ' + from.slice(0, 70)); return s.replace(from, () => to); }
export function write(inPath, outPath) {
  let out = readFileSync(inPath, 'utf8');
  for (const [name, rows] of Object.entries(SPEC)) {
    const open = out.indexOf(`const ${name}: NrcWeek[] = [`); if (open < 0) throw new Error('no ' + name);
    const start = out.indexOf('\n', open) + 1, end = out.indexOf('\n];', start) + 1;
    out = out.slice(0, start) + rows.map(rowText).join('') + out.slice(end);
  }
  out = once(out, "if(_type === 'nrc_speed1' && !hasSpeed2 && !isMarathon && wk.speed.length > 1){", 'if(false){');
  out = once(out, '      if(L.rehearsal) {', "      const _bk = (L as any).block as {mi:number; pace:PaceCol} | undefined;\n"
    + "      if(_bk){\n        const _easy = Math.round((L.val - _bk.mi)*10)/10, _nm = _bk.pace === 'half' ? 'Half Marathon Pace' : 'Marathon Pace';\n"
    + "        detail = `${L.label}: ${_easy} miles easy, then the last ${_bk.mi} at ${_nm} (${paces[_bk.pace]}). Easy means you can talk in full sentences, no faster than ${fmt(steadyCapSec(chartRow))}. At race pace you can still speak a short sentence. If you cannot, slow down.`;\n"
    + "        _dose = {k:'dist', mi:L.val, tgt:Math.round((_easy*chartRow.recovery + _bk.mi*chartRow[_bk.pace])/L.val), cap:steadyCapSec(chartRow)};\n      }\n      if(L.rehearsal) {");
  writeFileSync(outPath, out);
}
export function markdown() {
  const T = { NRC_5K_TABLE: '5K (8 weeks)', NRC_10K_TABLE: '10K (8 weeks)', NRC_HALF_TABLE: 'Half marathon (14 weeks)', NRC_MARATHON_TABLE: 'Marathon (18 weeks)' };
  let o = '';
  for (const [n, rows] of Object.entries(SPEC)) {
    o += `\n#### ${T[n]}\n\n| Wk | Long run | The speed day | Second speed day (advanced) | Easy runs |\n|---|---|---|---|---|\n`;
    rows.forEach((r, i) => {
      const f = r.flags.race ? '**, the race**' : r.flags.rehearsal ? ' (cutback, rehearsal)' : r.flags.peak ? ' (peak)' : r.flags.cutback ? ' (cutback)' : r.flags.taper ? ' (taper)' : '';
      const l = r.flags.race ? `**${r.val} mi, the race**` : `${r.val} mi${f}${r.block ? `, last ${r.block.mi} at ${r.block.pace} pace` : ''}`;
      o += `| ${i + 1} | ${l} | ${headline(r.speed[0])} | ${n === 'NRC_MARATHON_TABLE' ? '' : r.speed[1] ? headline(r.speed[1]) : 'none: easy run'} | ${r.recovery.map((x) => (typeof x === 'number' ? x + ' min' : x.label)).join(', ')} |\n`;
    });
  }
  return o;
}
if (process.argv[1] && process.argv[1].endsWith('race-plans_tables.mjs')) {
  const [, , inPath, outPath] = process.argv;
  if (!inPath || !outPath) { console.error('usage: node race-plans_tables.mjs <in.ts> <out.ts> [--md]'); process.exit(2); }
  write(inPath, outPath);
  const all = new Set(Object.values(SPEC).flat().flatMap((r) => r.speed.map(headline)));
  console.log(`${Object.values(SPEC).flat().length} rows, ${all.size} distinct sessions; wrote ${outPath}`);
  if (process.argv.includes('--md')) console.log(markdown());
}
