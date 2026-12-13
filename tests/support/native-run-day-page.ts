// The page's half of the five small walks frozen last (the walkers' freeze, MIGRATION.md section 6, decision 28): the
// live bar, the recording screen, the watch import, its guided setup and the Profile page
// (tests/integration/native-live-bar.test.ts, native-recording-screen, native-watch-import, native-watch-setup,
// native-profile). None has a helper of its own: each makes a test phone on the page, picks a day of its program, and
// starts from both apps launched on its keys (support/native-deck-swap.ts both). The phones are made here, and the
// rest of the page's half `both` stands on is support/native-deck-swap-page.ts's, re-exported.
//
// It goes with the old page. Each walk imports it only on a line that begins `T.fromPage`, while the record is made.
import { DAYS7 } from './native-deck.ts';
import { Phone, at, firstWeek } from './stored-state.ts';

export * from './native-deck-swap-page.ts';

/** The day a walk picks, as the page's own program holds it: its week, its key, its local date, the program's start. */
export interface DayAt { week: number; d: string; date: string }

/**
 * A phone with one program made the wizard's way at `createdAt`, launched on the first day of that program that
 * `pick` takes (each day in order, as the page's own program holds it), at that day's time of `at`'s default.
 * Null where no day is taken.
 */
export function firstDay(cfg: unknown, createdAt: string, pick: (day: any, w: number, d: string, date: string, startDate: string) => boolean): { phone: Phone; at: DayAt } | null {
  const P = new Phone().launch(createdAt);
  P.generate(cfg as never);
  const { start } = firstWeek(P, createdAt);
  for (let w = 1; w <= P.prog.totalWeeks; w++) for (const d of DAYS7) {
    const n = 7 * (w - 1) + DAYS7.indexOf(d), when = at(start, n);
    if (!pick(P.day(w, d as never), w, d, when.slice(0, 10), String(P.prog.startDate || ''))) continue;
    P.launch(when);
    return { phone: P, at: { week: w, d, date: when.slice(0, 10) } };
  }
  return null;
}

/** A phone with one program made the wizard's way at `createdAt`, launched again at `when`. */
export function madeAt(cfg: unknown, createdAt: string, when: string): Phone {
  const P = new Phone().launch(createdAt);
  P.generate(cfg as never);
  return P.launch(when);
}

/**
 * A phone with one program, launched at `when` with an overlay the engine cannot build laid in its stored program
 * (tests/integration/stored-state.test.ts makes the same one): the keys it held before that launch, and the toasts
 * that launch showed.
 */
export function brokenOverlay(cfg: unknown, createdAt: string, when: string): { pre: Record<string, string>; toasts: string[] } {
  const P = madeAt(cfg, createdAt, when);
  const programs = JSON.parse(P.dump()['ia_programs']!);
  programs[0].overlays = [{ id: 'ov_broken', type: 'injury', from: '2026-09-10', to: '2026-09-12', patch: { restDays: 7 }, note: '', created: 1 }];
  P.damage('ia_programs', JSON.stringify(programs));
  const pre = P.dump();
  P.launch(when);
  return { pre, toasts: [...P.toasts] };
}
