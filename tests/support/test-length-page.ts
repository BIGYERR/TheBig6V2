// The page half of support/test-length.ts: the wizard booted in the old page (wizardVM), which the other helpers of
// that module are handed. It boots the page, so it goes with it at the delete step; support/test-length.ts keeps what
// needs no page (the lattices, the hand sentences) and is handed on whole from here, so a page test imports this file
// alone (the OPEN split, Post-v1.1.0).
import { loadApp, pinClock } from './app.ts';
import * as T from './test-week.ts';
import { registryDom } from './test-length.ts';
import type { WizardVM } from './test-length.ts';
export * from './test-length.ts';

export function wizardVM(todayIso = '2026-09-22', h = 21, m = 16, opts: { absent?: string[]; file?: string } = {}): WizardVM {
  const IA = loadApp(opts.file ? { file: opts.file } : {});
  const els = registryDom(IA, opts);
  IA.eval('showToast = function(){}');
  const V: WizardVM = { IA, els, today: (iso, hh = h, mm = m) => pinClock(IA, T.localAt(iso, hh, mm)) };
  V.today(todayIso);
  return V;
}
