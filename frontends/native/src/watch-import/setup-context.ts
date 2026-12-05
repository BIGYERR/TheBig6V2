// How the card on This Week and the Your watch block on Bugs reach the guided setup (MIGRATION.md phase 4; D292
// Amendment 3): the shell (App.tsx) holds the cover, the last check and the card's hide, and provides them here, so
// neither screen is handed a new prop. With no provider nothing opens and no card stands.
import { createContext } from 'react';

import type { WatchCheck } from './watch-setup-model';

/** Where the setup was opened from: the card on This Week, or Your watch on Bugs. Its cover names it. */
export type SetupFrom = 'week' | 'bugs';

/** What the shell provides. */
export interface SetupShell {
  /** Open the cover: Steps until the watch is set up, the Checklist after. */
  open: (from: SetupFrom) => void;
  /** What the last check found, kept in memory; null before the first. */
  check: WatchCheck | null;
  /** The athlete has sent the card away (Not now). */
  hidden: boolean;
  /** Not now: the card is hidden for good. */
  hide: () => void;
  /** This build and this device hold Health. */
  health: boolean;
  /** iOS has shown its Health sheet to this app on this phone. */
  asked: boolean;
}

export const SetupContext = createContext<SetupShell>({ open: () => {}, check: null, hidden: true, hide: () => {}, health: false, asked: false });
