// What the app's threads are doing when a flow fails (tests/maestro/run.mjs; Post-v1.13.0).
//
// On CI's Mac a tapped button sometimes stays drawn pressed in and does nothing: UIKit gave the app the press and the
// release, and 18 seconds later the button still stood at its pressed scale (pipeline runs 49953498952, 51717449377
// and 52010047646, four taps). It was not seen in about 800 taps on a developer's Mac, slowed, freshly launched or
// paused mid-press, and Maestro's logs and screenshots cannot tell a JavaScript thread that is held from one that never heard
// the release. So a failed flow's app, which Maestro leaves running, has its threads read by macOS's `sample` before
// the second try starts it afresh. Two reads, seconds apart: a thread held in both is held, not busy.
//
// The files land beside the flow's result (`<flow>.<first|second>-try.threads-<1|2>.txt`), and one line says what the
// JavaScript thread was doing. It never turns a flow red or green, and a flow that passes never runs it.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The JavaScript thread's name, as React Native gives it (RCTJSThreadManager). */
export const JS_THREAD = 'com.facebook.react.runtime.JavaScript';

/**
 * The app's process on one simulator, from `ps -Axww -o pid=,command=`: its binary runs from that device's own folder.
 * Null when it is not running.
 * @param {string} ps
 * @param {string} device the simulator's id
 */
export function appPid(ps, device) {
  for (const l of ps.split('\n')) {
    const m = /^\s*(\d+)\s+(\/\S*\/Devices\/([0-9A-F-]+)\/\S*\/TheAsylum\.app\/TheAsylum)(\s|$)/.exec(l);
    if (m && m[3] === device) return Number(m[1]);
  }
  return null;
}

/**
 * What the JavaScript thread was doing in a `sample` report: 'idle' when every sample of it waits in its run loop for
 * work, else 'in' and the innermost frame of its busiest stack; 'missing' when the report has no such thread.
 * @param {string} report
 * @returns {{ state: 'idle' | 'in' | 'missing', at: string | null }}
 */
export function jsThread(report) {
  const lines = report.split('\n');
  const from = lines.findIndex((l) => /^\s+\d+ Thread_/.test(l) && l.trimEnd().endsWith(JS_THREAD));
  if (from < 0) return { state: 'missing', at: null };
  const total = Number(/\d+/.exec(lines[from])[0]);
  const frames = [];
  for (const l of lines.slice(from + 1)) {
    const m = /^\s+[+!:| ]+(\d+) (.+?)  \(in ([^)]+)\)/.exec(l);
    if (!m) break;
    frames.push({ n: Number(m[1]), name: m[2], lib: m[3] });
  }
  // The run loop's own wait for a message is what an idle thread stands in, all of the time.
  const waits = frames.filter((f) => f.name === '__CFRunLoopServiceMachPort').reduce((n, f) => n + f.n, 0);
  if (waits === total) return { state: 'idle', at: null };
  // `sample` prints the busiest branch first at every level, so the first run of frames down is the busiest stack.
  const depth = lines.slice(from + 1, from + 1 + frames.length).map((l) => l.search(/\d/));
  let last = 0;
  while (last + 1 < frames.length && depth[last + 1] > depth[last]) last++;
  const f = frames[last];
  return { state: 'in', at: f ? f.name + ' (' + f.lib + '), ' + f.n + ' of ' + total + ' samples' : null };
}

/** The line the runner prints for the reads of one failed try. */
export function threadsLine(tag, reads) {
  if (!reads.length) return 'maestro: ' + tag + ': the app was not running, its threads were not read';
  return 'maestro: ' + tag + ': the JavaScript thread was ' + reads.map((r) => (r.state === 'idle' ? 'idle' : r.state === 'in' ? 'in ' + r.at : 'not in the report')).join(', then ');
}

/** Reads the app's threads twice into `out` and says what the JavaScript thread was doing. Never throws. */
export function readThreads({ device, out, tag, which }) {
  const reads = [];
  try {
    const ps = spawnSync('ps', ['-Axww', '-o', 'pid=,command='], { encoding: 'utf8', maxBuffer: 64 << 20, timeout: 20_000 }).stdout || '';
    const pid = appPid(ps, device);
    for (let i = 1; pid !== null && i <= 2; i++) {
      const file = join(out, tag + '.' + which + '-try.threads-' + i + '.txt');
      spawnSync('sample', [String(pid), '2', '-file', file], { stdio: 'ignore', timeout: 60_000 });
      if (existsSync(file)) reads.push(jsThread(readFileSync(file, 'utf8')));
      if (i === 1) spawnSync('sleep', ['3']);
    }
  } catch (e) { console.log('maestro: ' + tag + ': its threads could not be read (' + e.message + ')'); }
  console.log(threadsLine(tag + ', ' + which + ' try', reads));
  return reads;
}
