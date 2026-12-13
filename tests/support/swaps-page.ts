// The page half of support/swaps.ts: it hands that module the old page's boot, so every helper there that boots an app
// (page, floorPage, the durable world) boots the page and the preference sample asks the page's own swap sheet, and
// hands the whole module on. A test of the page imports this file; a test of the engine imports support/swaps.ts and
// gets the engine from core alone. It boots the page, so it goes with it at the delete step (the OPEN split,
// Post-v1.1.0).
import { loadApp } from './app.ts';
import { bootWith } from './swaps.ts';

bootWith(() => loadApp());

export * from './swaps.ts';
