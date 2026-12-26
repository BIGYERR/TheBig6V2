// When a change made in the app is looked at for COROS (D359 Amendment 1, docs/decisions/send-to-watch.md): at once,
// from the write that made it. One tap can write several keys and redraw the program in hand, so the look waits for the
// last of them; a change made while COROS is being asked is owed a look when that ends; and an athlete who leaves
// the app right after a tap does not leave the look behind.
import { SEND_KEY } from './coros-send';

/** From a tap's last write to the look. */
export const SEND_SOON_MS = 300;

export interface SendWhen {
  /** The store took a write under this key. */
  wrote: (key: string) => void;
  /** A look is wanted: the last of a run of these brings it. */
  soon: () => void;
  /** The app is being left: a look still waiting is taken now. */
  leaving: () => void;
  /** COROS has been asked and is done. */
  ended: () => void;
  stop: () => void;
}

export function sendWhen(look: () => void, busy: () => boolean): SendWhen {
  let waiting: ReturnType<typeof setTimeout> | null = null, owed = false;
  const stop = (): void => { if (waiting) clearTimeout(waiting); waiting = null; };
  const now = (): void => { stop(); if (busy()) owed = true; else look(); };
  const soon = (): void => { stop(); waiting = setTimeout(now, SEND_SOON_MS); };
  return {
    // What was sent is kept under SEND_KEY: the sending's own write is no change of the athlete's.
    wrote: (key) => { if (key !== SEND_KEY) soon(); },
    soon,
    leaving: () => { if (waiting) now(); },
    ended: () => { if (owed) { owed = false; soon(); } },
    stop: () => { stop(); owed = false; },
  };
}
