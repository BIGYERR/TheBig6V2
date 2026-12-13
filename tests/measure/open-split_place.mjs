// The placement: the classifier's answer for each declared test, with the ones read by hand written over it.
import { readFileSync, writeFileSync } from 'node:fs';
const [classesFile, outFile] = process.argv.slice(2);
const c = JSON.parse(readFileSync(classesFile, 'utf8'));
const base = { E: 'engine', S: 'state', Sh: 'state', P: 'page', Plist: 'page', Ptext: 'page', none: 'none' };
// By hand, after reading the test or the data it stands on. E engine, S state, P page, U not placed.
const HAND = {
  'tests/unit/stored-state.test.ts': { P: [149, 154, 235, 455, 468, 559, 569, 781, 798, 984, 999, 1066, 1079, 1238, 1533, 1554], rest: 'S' },
  'tests/unit/tree-at.test.ts': { rest: 'U' },
  'tests/integration/compound-tier.test.ts': { E: [46, 56, 63, 118, 172], P: [71, 81, 103, 113], U: [185] },
  'tests/integration/injury-overlays.test.ts': { P: [270, 308, 375, 419, 527, 550], rest: 'E' },
  'tests/integration/injury-plan-lens.test.ts': { rest: 'P' },
  'tests/integration/mile-anchor.test.ts': { E: [207, 281], U: [251], rest: 'P' },
  'tests/integration/program-shape.test.ts': { P: [109], rest: 'E' },
  'tests/integration/race-date.test.ts': { E: [29, 150, 204], rest: 'P' },
  'tests/integration/run-session-class.test.ts': { P: [26, 36, 42, 68, 76], S: [49], rest: 'E' },
  'tests/integration/stored-state.test.ts': { rest: 'P' },
  'tests/integration/supersets.test.ts': { E: [241, 248, 254, 265, 272], rest: 'P' },
  'tests/integration/swaps.test.ts': { E: [55, 64, 231, 524, 549, 559], S: [204, 261], U: [439], rest: 'P' },
  'tests/integration/test-length.test.ts': { E: [86, 243], S: [112, 124, 134, 144, 153, 160], rest: 'P' },
  'tests/integration/week-freeze.test.ts': { E: [82, 87], rest: 'S' },
  'tests/sweeps/injury-overlays.test.ts': { E: [42, 122, 135, 145], rest: 'P' },
  'tests/sweeps/race-date.test.ts': { rest: 'P' },
  'tests/sweeps/run-session-class.test.ts': { P: [32], rest: 'E' },
  'tests/sweeps/stored-state.test.ts': { rest: 'P' },
  'tests/sweeps/swaps.test.ts': { rest: 'P' },
  'tests/sweeps/test-length.test.ts': { rest: 'P' },
};
const word = { E: 'engine', S: 'state', P: 'page', U: 'none' };
const out = {};
let differ = 0;
const tot = { tests: 0, engine: 0, state: 0, page: 0, none: 0 };
console.log('file | tests | engine | state | page | not placed | hand differs from the tools');
for (const [file, tests] of Object.entries(c)) {
  const h = HAND[file];
  const n = { engine: 0, state: 0, page: 0, none: 0 };
  let d = 0;
  const lines = new Set(tests.map((t) => t.line));
  for (const k of ['E', 'S', 'P', 'U']) for (const l of h[k] || []) if (!lines.has(l)) throw new Error(file + ': no test at line ' + l);
  out[file] = tests.map((t) => {
    let cls = null;
    for (const k of ['E', 'S', 'P', 'U']) if ((h[k] || []).includes(t.line)) cls = word[k];
    if (!cls) cls = h.rest ? word[h.rest] : base[t.cls];
    if (cls !== base[t.cls]) d++;
    n[cls]++;
    return { line: t.line, title: t.title, place: cls, tools: base[t.cls], by: t.how };
  });
  differ += d;
  console.log([file.replace('tests/', ''), tests.length, n.engine, n.state, n.page, n.none, d].join(' | '));
  tot.tests += tests.length; for (const k of Object.keys(n)) tot[k] += n[k];
}
console.log(['TOTAL (tests/)', tot.tests, tot.engine, tot.state, tot.page, tot.none, differ].join(' | '));
writeFileSync(outFile, JSON.stringify(out, null, 1) + '\n');
