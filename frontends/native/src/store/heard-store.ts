// A store whose writes can be heard: core's StateStore with each write told to whoever listens, once the store took it.
// Send to watch listens (../watch-import/send-context.ts), so a change goes to COROS from the tap that made it, whatever
// screen it was on (D359 Amendment 1, docs/decisions/send-to-watch.md). A listener is told the key alone, and one that
// fails is not the writer's trouble.
import type { StateStore } from '@ia/core/engine/state-store.ts';

export interface HeardStore extends StateStore {
  /** Told the key of each write from now on. Hands back the way to stop. */
  heard(hear: (key: string) => void): () => void;
}

export function heardStore(under: StateStore): HeardStore {
  let ears: ((key: string) => void)[] = [];
  const tell = (key: string): void => ears.forEach((hear) => { try { hear(String(key)); } catch { /* the write stands */ } });
  return {
    get: (key) => under.get(key),
    set: (key, value) => { under.set(key, value); tell(key); },
    remove: (key) => { under.remove(key); tell(key); },
    keys: () => under.keys(),
    heard: (hear) => { ears = [...ears, hear]; return () => { ears = ears.filter((e) => e !== hear); }; },
  };
}
