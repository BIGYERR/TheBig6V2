// What the swap sheet lists, as the Expo app computes it (frontends/native/src/deck/deck-swaps.ts): the app's own
// functions, in the call shape the engine's tests used on the old page. A test that asked the page's swapCandidates
// what a lift may be swapped for now asks the code the phone runs (the test ledger, Post-v1.1.0).
//
// The page's functions read the week in hand from a global; the Expo ones take the day and the program and need no
// week, so the week argument is accepted and dropped. Nothing here boots anything.
import { auxSwapCandidates as expoAux, swapCandidates as expoSwap } from '../../frontends/native/src/deck/deck-swaps';

type Candidates = ReturnType<typeof expoSwap>;

/** swapCandidates(name, day, week, program): tier 1 and tier 2 names, the lift's pattern and region. */
export function swapCandidates(outName: string, day: unknown, _week: unknown, prog: unknown): Candidates {
  return expoSwap(outName, day as Parameters<typeof expoSwap>[1], prog as Parameters<typeof expoSwap>[2]);
}

/** auxSwapCandidates(name, day, program): the names of the lift's own family the kit allows. */
export function auxSwapCandidates(outName: string, day: unknown, prog: unknown): string[] {
  return expoAux(outName, day as Parameters<typeof expoAux>[1], prog as Parameters<typeof expoAux>[2]);
}
