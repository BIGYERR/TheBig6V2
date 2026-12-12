// The old page booted with its clock pinned, for the pace clock and mile anchor tests that still read the page's own
// screens (tests/integration/clock-format-page, pace-clock-page, mile-anchor, mile-pencil and pace-wizard). It stood in
// support/pace-clock.ts, which now boots nothing of the page (the test ledger, Post-v1.1.0). Goes with the page.
import { loadApp } from './app.ts';
import type { App } from './app.ts';
import { pinnedDateClass, RealDate } from './pace-clock.ts';

/**
 * Boots the app with its clock pinned from the first line of its script: the harness hands the VM the global Date,
 * so the global is swapped for exactly the one load and restored. `at` is a local date and time (a Date or what the
 * Date constructor takes), so a test reads the same day in every time zone. `opts` goes to loadApp ({ dom: true }).
 */
export function loadAppAt(at: Date | string | number, opts: { dom?: boolean } = {}): App {
  const t = (at instanceof RealDate ? at : new RealDate(at)).getTime();
  if (!Number.isFinite(t)) throw new Error(`loadAppAt: ${String(at)} is not a date`);
  const saved = globalThis.Date;
  globalThis.Date = pinnedDateClass(t);
  try {
    return loadApp(opts);
  } finally {
    globalThis.Date = saved;
  }
}
