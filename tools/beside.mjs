// What ran beside the 60-second check (tools/check.mjs; Mario, Post-v1.4.1: a lesson becomes a check).
//
// The check shares the Mac's processors with whatever else is running, and hits its limit with no test red when a
// simulator is booted (Post-v0.263.0: 57.3 s booted, 37.9 s shut down; a Live Activity held 95% of a core for two
// hours), beside the sweeps, a break run or a simulator build (Post-v0.262.3), or beside the test processes an
// earlier check left running past its own limit (Post-v0.263.0: hit twice, then 49.8 s on a quiet Mac). Three
// paragraphs asked a session to remember that. The check now reads it and says it: a warning at its start when a
// simulator is booted, and at its limit the list of what was running, with what to do.
import { execFileSync } from 'node:child_process';
import { cpus, loadavg } from 'node:os';

/** Process names that take the processors the check needs. */
const HEAVY = /(^|\/)(vitest|tsc|xcodebuild|clang|swift-frontend|swiftc|hermesc|maestro|java|esbuild|ng|docker)$|vitest|xcodebuild|\btsc\b|expo export|maestro|_breaks\.mjs/;

/**
 * The lines to print about what shares the Mac.
 * @param {{ booted: string[], rivals: { pid: number, cpu: number, what: string }[], load: number, cores: number }} q
 *   `booted` the names of booted simulators; `rivals` the heavy processes that are not the check's own; `load` the
 *   one minute load average
 * @param {'start' | 'limit'} when
 * @returns {string[]}
 */
export function besideLines(q, when) {
  const out = [];
  if (q.booted.length) {
    out.push(`a simulator is booted (${q.booted.join(', ')}): it can hold a core by itself. Shut it down once the look is done and its store is put back: xcrun simctl shutdown all`);
  }
  if (when === 'start') return out;
  if (q.rivals.length) {
    out.push(`${q.rivals.length} other heavy process(es) shared the processors: ${q.rivals.slice(0, 6).map((r) => `${r.what} (pid ${r.pid}, ${Math.round(r.cpu)}%)`).join('; ')}${q.rivals.length > 6 ? '; …' : ''}`);
    out.push('the check runs alone: wait for them to end (the test processes of a check that hit its limit run on after it), then run it again');
  }
  if (q.load > q.cores) out.push(`the load is ${q.load.toFixed(1)} on ${q.cores} cores: let it settle before the next run`);
  if (!out.length) out.push('nothing else was found running: the limit was reached by the check itself. Anything slower than 60 s belongs in CI');
  return out;
}

/**
 * The heavy processes in a `ps -axo pid=,ppid=,pcpu=,args=` listing that are not `self` or its descendants.
 * @param {string} ps
 * @param {number} self
 */
export function rivalsOf(ps, self) {
  const rows = ps.split('\n').map((l) => /^\s*(\d+)\s+(\d+)\s+([\d.]+)\s+(.*)$/.exec(l)).filter(Boolean)
    .map((m) => ({ pid: Number(m[1]), ppid: Number(m[2]), cpu: Number(m[3]), args: m[4] }));
  const mine = new Set([self]);
  for (let grew = true; grew;) {
    grew = false;
    for (const r of rows) if (mine.has(r.ppid) && !mine.has(r.pid)) { mine.add(r.pid); grew = true; }
  }
  return rows.filter((r) => !mine.has(r.pid) && r.cpu >= 20 && HEAVY.test(r.args))
    .sort((a, b) => b.cpu - a.cpu)
    .map((r) => ({ pid: r.pid, cpu: r.cpu, what: r.args.replace(/\s+/g, ' ').slice(0, 70) }));
}

/** Reads this Mac: booted simulators, heavy processes that are not this process's own, and the load. Never throws. */
export function readBeside() {
  let booted = [];
  try {
    const list = JSON.parse(execFileSync('xcrun', ['simctl', 'list', 'devices', 'booted', '-j'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }));
    booted = Object.values(list.devices).flat().filter((d) => d.state === 'Booted').map((d) => d.name);
  } catch { /* no Xcode here, or it did not answer in time: nothing to say */ }
  let rivals = [];
  try {
    rivals = rivalsOf(execFileSync('ps', ['-axo', 'pid=,ppid=,pcpu=,args='], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }), process.pid);
  } catch { /* ps did not run */ }
  return { booted, rivals, load: loadavg()[0], cores: cpus().length };
}
