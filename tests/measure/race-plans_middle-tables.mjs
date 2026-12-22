// Race plans, the middle version of D357 (docs/decisions/race-plans.md): our own arrangement and sessions, held near today's
// running time, with continuous tempo runs in every plan and about 100 minutes of marathon pace before the marathon's race week.
// It reuses race-plans_tables.mjs's session writers and its two engine lines, and touches no engine file.
//   node tests/measure/race-plans_middle-tables.mjs <in: nrc-race-bike-swim.ts> <out.ts> [--md]
import { SPEC, reps, fartlek, hills, write, markdown, headline } from './race-plans_tables.mjs';
const mi = (n) => ({ mi: n, label: `${n} Mile` });
const W = (val, speed, recovery, flags = {}, block = null) => ({ val, speed, recovery, flags, block });
const cut = { cutback: true }, peak = { peak: true }, taper = { taper: true }, race = { race: true };
/** One unbroken tempo run. */
export const tempo = (n) => ({ type: 'Tempo', lines: [`${n}:00 tempo`, '10:00 easy warm up', `${n}:00 at Tempo Pace ({tempo})`, '5:00 easy cool down'] });
Object.assign(SPEC, {
  NRC_5K_TABLE: [
    W(1.5, [reps(6, 1.5, 'fiveK'), reps(2, 6, 'tempo')], [15, 15]),
    W(2, [reps(5, 2, 'fiveK'), fartlek(9)], [15, 15]),
    W(2.5, [tempo(15), hills(8)], [15, 20]),
    W(2, [hills(6)], [15, 15, 15], cut),
    W(3, [tempo(22), reps(6, 2, 'fiveK')], [20, 20]),
    W(3.5, [reps(6, 3, 'fiveK')], [20, 25, 15], peak),
    W(3, [reps(3, 3, 'fiveK')], [20, 20, 15], taper),
    W(3.1, [reps(4, 1, 'fiveK')], [20, 15, mi(1)], race),
  ],
  NRC_10K_TABLE: [
    W(4, [reps(6, 2, 'tenK'), reps(2, 8, 'tempo')], [20, 25]),
    W(5, [tempo(18), fartlek(9)], [25, 30]),
    W(6, [reps(6, 3, 'fiveK'), reps(2, 10, 'tempo')], [25, 30]),
    W(4, [hills(8)], [20, 25, 20], cut),
    W(7, [tempo(26), reps(5, 3, 'fiveK')], [30, 30]),
    W(8, [reps(3, 8, 'tenK')], [30, 35, 25], peak),
    W(6, [reps(3, 5, 'tenK')], [25, 25, 20], taper),
    W(6.2, [reps(4, 2, 'tenK')], [25, 20, mi(2)], race),
  ],
  NRC_HALF_TABLE: [
    W(4, [reps(3, 6, 'tempo'), fartlek(9)], [20, 25]),
    W(5, [reps(5, 3, 'fiveK'), reps(2, 8, 'tempo')], [20, 30]),
    W(6, [tempo(18), reps(6, 2, 'fiveK')], [25, 30]),
    W(4.5, [hills(8)], [20, 25, 20], cut),
    W(7, [reps(6, 3, 'fiveK'), reps(2, 10, 'tempo')], [25, 30]),
    W(8.5, [tempo(24), hills(10)], [25, 35]),
    W(10, [reps(4, 5, 'fiveK'), reps(2, 10, 'tempo')], [30, 35]),
    W(6.5, [fartlek(10)], [25, 30, 25], cut),
    W(11, [tempo(30), hills(10)], [30, 35]),
    W(12, [reps(2, 20, 'half'), reps(5, 3, 'fiveK')], [30, 35]),
    W(13, [reps(5, 4, 'tenK')], [30, 35, 25], peak),
    W(9, [reps(5, 2, 'tenK')], [25, 30, 25], { cutback: true, rehearsal: true }, { mi: 3, pace: 'half' }),
    W(6.5, [reps(3, 6, 'half')], [25, 30, 25], taper),
    W(13.1, [reps(3, 4, 'half')], [25, 20, mi(2)], race),
  ],
  NRC_MARATHON_TABLE: [
    W(6, [reps(3, 6, 'tempo')], [20, 25, 20]),
    W(7, [reps(5, 3, 'fiveK')], [25, 30, 25]),
    W(8, [tempo(18)], [25, 30, 25]),
    W(5.5, [hills(8)], [20, 25, 20], cut),
    W(9, [reps(6, 3, 'fiveK')], [30, 35, 30]),
    W(10, [tempo(24)], [30, 35, 30]),
    W(11, [reps(4, 6, 'tenK')], [30, 40, 30]),
    W(7.5, [fartlek(10)], [25, 30, 25], cut),
    W(12, [tempo(30)], [35, 40, 35]),
    W(13, [reps(2, 20, 'tempo')], [35, 45, 35]),
    W(15, [reps(4, 5, 'tenK')], [35, 45, 35]),
    W(10, [hills(10)], [30, 35, 30], cut),
    W(16, [reps(5, 3, 'fiveK')], [50, 30, 30], {}, { mi: 4, pace: 'marathon' }),
    W(18, [reps(2, 12, 'tempo')], [55, 30, 30]),
    W(20, [reps(3, 6, 'tempo')], [55, 30, 30], peak),
    W(14, [reps(5, 2, 'tenK')], [35, 40, 30], taper, { mi: 4, pace: 'marathon' }),
    W(10, [reps(3, 8, 'marathon')], [30, 35, 30], taper),
    W(26.2, [reps(3, 5, 'marathon')], [30, mi(3), mi(1)], race),
  ],
});
const [, , inPath, outPath] = process.argv;
if (!inPath || !outPath) { console.error('usage: node race-plans_middle-tables.mjs <in.ts> <out.ts> [--md]'); process.exit(2); }
write(inPath, outPath);
const all = new Set(Object.values(SPEC).flat().flatMap((r) => r.speed.map(headline)));
console.log(`${Object.values(SPEC).flat().length} rows, ${all.size} distinct sessions; wrote ${outPath}`);
if (process.argv.includes('--md')) console.log(markdown());
