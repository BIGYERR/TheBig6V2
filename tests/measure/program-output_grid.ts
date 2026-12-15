// The before-picture of a program, built by the engine from core alone: what `node tests/harness.js index.html
// --grid` printed from the old page until the delete step took the page's boot. Read only.
//
//   cd tests && node measure/program-output_grid.ts            HALF_MANNY's digest, and whether it is self-stable
//   cd tests && node measure/program-output_grid.ts --grid     the same, then the week grid (one line a day)
//   cd tests && node measure/program-output_grid.ts --grid --cfg <file.json>   another seeded config instead
//
// The digest is the one tests/snapshots/program-output.json holds for HALF_MANNY (progDigest, tests/program-print.js),
// so a ruling's before and after are compared here as they are there.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { VERSION } from '@ia/core';
import { loadCore } from '../support/core-engine.ts';

const require = createRequire(import.meta.url);
const P = require('../program-print.js') as {
  fixtures: Record<string, Record<string, unknown>>;
  weekGrid(prog: unknown): string;
  progDigest(prog: unknown): string;
};

const at = process.argv.indexOf('--cfg');
const cfg = at > 0 ? JSON.parse(readFileSync(process.argv[at + 1]!, 'utf8')) : P.fixtures['HALF_MANNY']!;
if (cfg['seed'] == null) {
  console.error('program-output_grid: the config has no seed, so its program is not reproducible');
  process.exit(2);
}
const IA = loadCore();
const prog = IA.buildProgram(cfg) as { weeks?: Record<string, unknown>; startDate?: string; seed?: number };
console.log('core', VERSION, '| weeks', Object.keys(prog.weeks ?? {}).length, '| startDate', prog.startDate, '| seed', prog.seed, '| digest', P.progDigest(prog));
const again = P.progDigest(IA.buildProgram(cfg));
console.log('self-stable', again === P.progDigest(prog) ? 'yes' : 'NO: the baseline is not reproducible, do not diff against it');
if (process.argv.includes('--grid')) console.log(P.weekGrid(prog));
