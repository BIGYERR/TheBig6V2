// The phone's store: the SQLite store (sqlite-store.ts) on expo-sqlite/kv-store, one database file in this app's own
// container. From the cutover (D347) that container is The Asylum's, which the update keeps: the Cordova app's web
// view storage (Library/WebKit) stays in it, and nothing here or anywhere in this app reads or clears it
// (MIGRATION.md section 6, decision 11). The database opens on the first call, not at import.
import { SQLiteStorage } from 'expo-sqlite/kv-store';

import { heardStore } from './heard-store';
import { sqliteStore } from './sqlite-store';

export const DATABASE = 'iron-asylum-state';
export const phoneStore = heardStore(sqliteStore(new SQLiteStorage(DATABASE)));
