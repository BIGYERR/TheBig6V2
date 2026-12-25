// Race plans, D357 A2 and A3 (docs/decisions/race-plans.md): the four race plans as NRC's own with training fixes, put into a
// copy of core/src/engine/nrc-race-bike-swim.ts. NRC's sessions are read from the input file, never retyped here; each gets the
// 10:00 before and 5:00 after. The half is A2 (concurred), the marathon, 10K and 5K are A3 (proposed), and A4 puts
// speed days of our own in and calls NRC's Best pace Fast.
//   node tests/measure/race-plans_fixed-tables.mjs <in: nrc-race-bike-swim.ts> <out.ts> [--tables]     (--tables prints them)
import { readFileSync, writeFileSync } from 'node:fs';
import { SPEC, reps, write, markdown } from './race-plans_tables.mjs';
import { tempo } from './race-plans_middle-tables.mjs';   // writes A1's tables to <out.ts> first; this file writes over it
const [, , inPath, outPath] = process.argv;
const src = readFileSync(inPath, 'utf8');
const table = (t) => { const at = src.indexOf(`const NRC_${t}_TABLE: NrcWeek[] = [`); return new Function('return ' + src.slice(src.indexOf('[\n', at), src.indexOf('\n];', at) + 2))(); };
const nrc = { MARATHON: table('MARATHON'), HALF: table('HALF'), '10K': table('10K'), '5K': table('5K') };
if (nrc.HALF.length !== 14 || !/21:00 fartlek/.test(nrc.HALF[0].speed[1].detail)) throw new Error('not the shipped tables: ' + inPath);
/** A4: Best is Fast, said once per session how fast that is. */
const fast = (t) => { let said = false; return t.split('\n').map((l) => l.replace(/\bBest\b/g, 'Fast').replace(/(uphill at Fast Effort)|(at Fast Pace)/, (m, up) => (said ? m : (said = true, m + (up ? ', strong but not a sprint' : ', just quicker than Mile Pace'))))).join('\n'); };
const framed = (t) => { const [head, ...rest] = fast(t).split('\n'); if (/^\S+ warm up$/.test(rest[0])) rest.shift(); else if (!/^Fartlek, recovery equals/.test(head)) throw new Error('no warm up: ' + head); return [head, '10:00 easy warm up', ...rest, '5:00 easy cool down']; };
/** NRC's own session: plan, week w, first or second of the row, with our warm up and cool down. */
const from = (plan) => (w, i = 0) => { const s = nrc[plan][w - 1].speed[i]; return { type: s.type, lines: framed(s.detail), slow: s.detailIfHalfSlow && framed(s.detailIfHalfSlow) }; };
const own = from('HALF'), mar = from('MARATHON'), ten = from('10K'), five = from('5K');
const mi = (n, label = `${n} Mile`) => ({ mi: n, label });
const cut = { cutback: true }, peak = { peak: true }, taper = { taper: true }, race = { race: true };
const W = (val, speed, recovery, flags = {}, block = null) => ({ val, speed, recovery, flags, block });
const rounds = { type: 'Intervals', lines: ['2 rounds of 10K → 5K → Mile — 14:00 of work', '10:00 easy warm up', '2 rounds of:',
  '\u00a0\u00a04:00 at 10K Pace ({tenK}) — 1:30 recovery', '\u00a0\u00a02:00 at 5K Pace ({fiveK}) — 1:00 recovery', '\u00a0\u00a01:00 at Mile Pace ({mile}) — 1:00 recovery', '5:00 easy cool down'] };
// A4: our own three, each with NRC's minutes at every pace and its rest: the power pyramid, 5K reps around a tempo, 5 × 5:00.
const ours = (type, ...lines) => ({ type, lines: [lines[0], '10:00 easy warm up', ...lines.slice(1), '5:00 easy cool down'] });
const climb = ours('Intervals', '10:00 at 10K Pace, 5K Pace either side — 22:00 of work', '1:00 at 5K Pace ({fiveK}) — 0:30 recovery', '4:00 at 5K Pace ({fiveK}) — 2:00 recovery',
  '10:00 at 10K Pace ({tenK}) — 3:00 recovery', '4:00 at 5K Pace ({fiveK}) — 2:00 recovery', '1:00 at 5K Pace ({fiveK}) — 0:30 recovery', '1:00 at Mile Pace ({mile}) — 0:30 recovery', '1:00 at Mile Pace ({mile})');
const between = ours('Intervals', '10:00 tempo between 3:00 and 1:30 reps at 5K Pace — 22:00 of work', '2 × 3:00 at 5K Pace ({fiveK}) — 1:30 recovery after each',
  '10:00 at Tempo Pace ({tempo}) — 2:00 recovery', '4 × 1:30 at 5K Pace ({fiveK}) — 0:45 recovery after each');
const countdown = ours('Intervals', 'Countdown from 7:00 to 3:00 at 10K Pace — 25:00 of work', ...[7, 6, 5, 4, 3].map((m) => `${m}:00 at 10K Pace ({tenK})${m > 3 ? ' — 2:00 recovery' : ''}`));
// A4: week 1's fartlek, 21:00 with 7:00 hard as NRC's, the surges growing. Lines are [how many, hard]; the easy is twice the surge.
const surges = (title, ...sets) => ({ type: 'Fartlek', lines: [`21:00 fartlek — ${title}, easy twice as long`, '10:00 easy warm up',
  ...sets.map(([n, on]) => `${n} × ${on === 0.5 ? '0:30' : on === 1 ? '1:00' : '1:30'} hard, ${on * 2}:00 easy after each`), 'Go by feel. Strong, never a sprint. Run the last surge as hard as the first.', '5:00 easy cool down'] });
const builder = surges('0:30 building to 1:30 hard', [2, 0.5], [3, 1], [2, 1.5]), gentle = surges('0:30 then 1:00 hard', [4, 0.5], [5, 1]);
SPEC.NRC_HALF_TABLE = [
  W(3.7, [builder, own(1, 0)], [20, 25]),
  W(4.5, [reps(3, 6, 'tempo'), own(2, 0)], [20, 30]),
  W(5.5, [reps(5, 3, 'fiveK'), own(3, 0)], [25, 30]),
  W(6.5, [own(4, 1), own(4, 0)], [25, 30]),
  W(6.5, [own(5, 1), own(5, 0)], [25, 30], { hold: true }),
  W(7.5, [own(6, 1), own(6, 0)], [30, 35]),
  W(9, [climb, reps(2, 10, 'tempo')], [25, 35]),
  W(10, [own(8, 0), own(8, 1)], [30, 35]),
  W(11, [tempo(30), own(9, 0)], [30, 35]),
  W(8, [between], [20, 30, 20], { cutback: true }),
  W(12, [countdown, own(11, 1)], [30, 35], { peak: true }),
  W(8, [rounds], [20, 25, 20], { cutback: true, rehearsal: true }, { mi: 2, pace: 'half' }),
  W(6, [reps(3, 6, 'half')], [20, 25, 20], { taper: true }),
  W(13.1, [own(14, 0)], [20, 25, mi(2)], { race: true }),
];
SPEC.NRC_MARATHON_TABLE = [
  W(5, [builder], [20, 25, 20]),
  W(6.2, [mar(1)], [25, 25, 20]),
  W(7, [reps(3, 6, 'tempo')], [25, 30, 20]),
  W(6.2, [mar(4)], [25, 25, 20], cut),
  W(8, [mar(5)], [30, 35, 25]),
  W(9.32, [mar(6)], [35, 35, 25]),
  W(7, [mar(7)], [30, 30, 20], cut),
  W(11, [climb], [40, 40, 30]),
  W(12.5, [mar(9)], [45, 40, 30]),
  W(120, [countdown], [45, 45, 30]),   // 60 and over is minutes
  W(14, [own(5, 1)], [45, 40, 30]),
  W(16, [mar(12)], [45, 35, 30]),
  W(90, [rounds], [30, 35, 25], cut),
  W(18, [mar(14)], [45, 35, 30], peak),
  W(15, [mar(1)], [35, 35, 30], taper, { mi: 2, pace: 'marathon' }),
  W(12, [mar(7)], [40, 35, 25], taper),
  W(10, [mar(17)], [35, 30, 25], taper),
  W(26.2, [mar(18)], [mi(3.1, '5K'), 25, mi(1)], race),
];
SPEC.NRC_10K_TABLE = [
  W(3.1, [ten(1), ten(1, 1)], [20, 25]),
  W(3.7, [reps(3, 6, 'tempo'), ten(2, 1)], [25, 25]),
  W(4.5, [ten(3), ten(3, 1)], [30, 30]),
  W(5.5, [ten(4), between], [30, 35]),
  W(6.2, [ten(2), ten(5, 1)], [35, 35]),
  W(7, [own(11, 0), ten(6)], [35, 40], peak),
  W(6.2, [ten(7, 1)], [30, 30, 20], taper),
  W(6.2, [ten(8)], [mi(3.1, '5K'), 25, mi(1)], race),
];
SPEC.NRC_5K_TABLE = [
  W(2, [gentle, five(1, 1)], [15, 15]),
  W(2.5, [five(1), five(2)], [15, 20]),
  W(3, [five(4, 1), five(3)], [20, 20]),
  W(3, [reps(3, 6, 'tempo'), five(4)], [20, 25], { hold: true }),
  W(3.5, [five(5), five(7)], [25, 25]),
  W(4, [five(6, 1), five(6)], [25, 30], peak),
  W(3.1, [five(7, 1)], [25, 25, 20], taper),
  W(3.1, [five(8)], [mi(3.1, '5K'), 25, mi(0.62, '1K')], race),
];
write(inPath, outPath);
let out = readFileSync(outPath, 'utf8');
for (const [k, name] of [['3.1', '5K'], ['3.7', '6K'], ['6.2', '10K'], ['9.32', '15K'], ['12.5', '20K']]) out = out.replaceAll(`label:'${k} Mile Run'`, `label:'${name} Run'`);
out = out.replace(/\{val:(120|90),unit:'mi',label:'\1 Mile Run'/g, (m, v) => `{val:${v},unit:'min',label:'${v === '120' ? 'Two Hour' : '90 Minute'} Run'`);
const text = (l) => l.join('\\n').replace(/'/g, "\\'"), step = own(5, 1);   // D31: the slowest chart row drops the half pace rung
const parts = out.split(`detail:'${text(step.lines)}'`);
if (parts.length !== 3) throw new Error('the progression run is not in the half and the marathon once each');
writeFileSync(outPath, parts.join(`detail:'${text(step.lines)}', detailIfHalfSlow:'${text(step.slow)}'`));
if (process.argv.includes('--tables')) console.log(markdown().replace(/\| (120|90) mi/g, '| $1 min'));
