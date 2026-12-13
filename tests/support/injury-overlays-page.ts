// The page half of support/injury-overlays.ts: it hands that module the old page's boot, so every helper there that
// boots an app (appAt, sharedApp, lensApp, the judge) boots the page, and hands the whole module on. A test of the page
// imports this file; a test of the engine imports support/injury-overlays.ts and gets the engine from core alone. It
// boots the page, so it goes with it at the delete step (the OPEN split, Post-v1.1.0).
import { loadApp } from './app.ts';
import { bootWith } from './injury-overlays.ts';

bootWith((file) => loadApp(file ? { file } : {}));

export * from './injury-overlays.ts';
