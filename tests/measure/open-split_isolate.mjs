// Each test run alone (its file, with -t its exact name), four at a time, on the instrumented page: what a test
// reaches when nothing an earlier test built is in hand. Scratch only.
//   node isolate.mjs <copy>/tests <page-hits.html> <report.json of a whole run> <out dir> <file substring ...>
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const [tests, page, reportFile, outDir, ...subs] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const report = JSON.parse(readFileSync(reportFile, 'utf8'));
const jobs = [];
for (const tr of report.testResults) {
  const f = tr.name.split('/tests/').pop();
  if (!subs.some((s) => f.includes(s))) continue;
  tr.assertionResults.forEach((a, i) => { const id = f.replace(/[^a-z0-9]+/gi, '_') + '_' + i; jobs.push({ f, name: a.fullName, title: a.title, id }); });
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
let next = 0, done = 0, bad = 0;
const run = () => new Promise((res) => {
  const step = () => {
    const j = jobs[next++];
    if (!j) return res();
    const out = join(outDir, j.id);
    const p = spawn('npx', ['vitest', 'run', j.f, '-t', esc(j.title) + '$', '--reporter=json', '--outputFile=' + out + '.json'], { cwd: tests, env: { ...process.env, IA_APP: page, IA_PROBE_OUT: out + '.jsonl', IA_PROBE_ONE: j.name }, stdio: 'ignore' });
    p.on('exit', () => {
      done++;
      let ok = false;
      try { const r = JSON.parse(readFileSync(out + '.json', 'utf8')); ok = r.numPassedTests >= 1 && r.numFailedTests === 0; } catch { /* no report */ }
      if (!ok) { bad++; console.log('NOT ONE GREEN TEST: ' + j.f + ' | ' + j.name.slice(0, 100)); }
      step();
    });
  };
  step();
});
await Promise.all([run(), run(), run(), run()]);
console.log(`isolate: ${done} tests run alone, ${bad} not one green test`);
