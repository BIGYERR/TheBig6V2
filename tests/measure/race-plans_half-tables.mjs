// Race plans, D357 A2 (docs/decisions/race-plans.md): the half marathon as NRC's plan with eleven fixes, put into a copy
// of core/src/engine/nrc-race-bike-swim.ts. NRC's sessions are read from the input file, never retyped here; each gets the
// 10:00 before and 5:00 after. The 5K, 10K and marathon stay A1's (race-plans_middle-tables.mjs) until Mario reviews them.
//   node tests/measure/race-plans_half-tables.mjs <in: nrc-race-bike-swim.ts> <out.ts> [--half]     (--half prints the half's table)
import { readFileSync, writeFileSync } from 'node:fs';
import { SPEC, reps, write, markdown } from './race-plans_tables.mjs';
import { tempo } from './race-plans_middle-tables.mjs';   // writes A1's tables to <out.ts> first; this file writes over it
const [, , inPath, outPath] = process.argv;
const src = readFileSync(inPath, 'utf8'), at = src.indexOf('const NRC_HALF_TABLE: NrcWeek[] = [');
const nrc = new Function('return ' + src.slice(src.indexOf('[\n', at), src.indexOf('\n];', at) + 2))();
if (nrc.length !== 14 || !/21:00 fartlek/.test(nrc[0].speed[1].detail)) throw new Error('not the shipped half table: ' + inPath);
const framed = (t) => { const [head, warm, ...rest] = t.split('\n'); if (!/ warm up$/.test(warm)) throw new Error('no warm up: ' + head); return [head, '10:00 easy warm up', ...rest, '5:00 easy cool down']; };
/** NRC's own session: week w, first or second of the row, with our warm up and cool down. */
const own = (w, i) => { const s = nrc[w - 1].speed[i]; return { type: s.type, lines: framed(s.detail), slow: s.detailIfHalfSlow && framed(s.detailIfHalfSlow) }; };
const mi = (n) => ({ mi: n, label: `${n} Mile` });
const W = (val, speed, recovery, flags = {}, block = null) => ({ val, speed, recovery, flags, block });
const rounds = { type: 'Intervals', lines: ['2 rounds of 10K → 5K → Mile — 14:00 of work', '10:00 easy warm up', '2 rounds of:',
  '\u00a0\u00a04:00 at 10K Pace ({tenK}) — 1:30 recovery', '\u00a0\u00a02:00 at 5K Pace ({fiveK}) — 1:00 recovery', '\u00a0\u00a01:00 at Mile Pace ({mile}) — 1:00 recovery', '5:00 easy cool down'] };
SPEC.NRC_HALF_TABLE = [
  W(3.7, [own(1, 1), own(1, 0)], [20, 25]),
  W(4.5, [reps(3, 6, 'tempo'), own(2, 0)], [20, 30]),
  W(5.5, [reps(5, 3, 'fiveK'), own(3, 0)], [25, 30]),
  W(6.5, [own(4, 1), own(4, 0)], [25, 30]),
  W(6.5, [own(5, 1), own(5, 0)], [25, 30], { hold: true }),
  W(7.5, [own(6, 1), own(6, 0)], [30, 35]),
  W(9, [own(7, 1), reps(2, 10, 'tempo')], [25, 35]),
  W(10, [own(8, 0), own(8, 1)], [30, 35]),
  W(11, [tempo(30), own(9, 0)], [30, 35]),
  W(8, [own(10, 1)], [20, 30, 20], { cutback: true }),
  W(12, [own(11, 0), own(11, 1)], [30, 35], { peak: true }),
  W(8, [rounds], [20, 25, 20], { cutback: true, rehearsal: true }, { mi: 2, pace: 'half' }),
  W(6, [reps(3, 6, 'half')], [20, 25, 20], { taper: true }),
  W(13.1, [own(14, 0)], [20, 25, mi(2)], { race: true }),
];
write(inPath, outPath);
let out = readFileSync(outPath, 'utf8');
const once = (from, to) => { if (out.split(from).length !== 2) throw new Error('not once: ' + from.slice(0, 60)); out = out.replace(from, () => to); };
once("label:'3.7 Mile Run'", "label:'6K Run'");
const text = (l) => l.join('\\n').replace(/'/g, "\\'"), five = own(5, 1);   // D31: the slowest chart row drops the half pace rung
once(`detail:'${text(five.lines)}'`, `detail:'${text(five.lines)}', detailIfHalfSlow:'${text(five.slow)}'`);
writeFileSync(outPath, out);
if (process.argv.includes('--half')) console.log(markdown().split('####').find((x) => /^ Half/.test(x)));
