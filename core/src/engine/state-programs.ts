// ── The program list, the active program and the Wildcard's record: ia_programs, ia_active, ia_wild_<program> (docs/decisions/stored-state.md). ──
// Moved out of the page's storage.ts in v0.261.6, code as it was, with the store and the program passed in where the
// page read its globals. These are the last stores storage.ts read and wrote itself. Choosing the active program and
// handing it on (loadActiveProgram, which also clears ia_active), the purge and the backup stay in the page with their
// own slices. It lives beside the engine while the page is built from this folder, and moves to core/src/app-state at
// cutover (MIGRATION.md).
import type { StateStore } from './state-store.ts';
import type { Program } from '../domain/index.ts';
/** One Wildcard workout done: its title, the instant, and the program day it stood in for (null on none). */
export interface WildcardDone { title: string; ts: number; week: number | null; dayKey: string | null }
/** One move of a Wildcard log (1.6.0, D301 P-WILDLOG): each set's reps and load, and the unit the loads were typed in. */
export interface WildLogMove { reps: number[]; loads: number[]; unit: 'lbs' | 'kg' }
/** One Wildcard log: the last Log's instant, its local date (YYYY-MM-DD), and each move logged that day. */
export interface WildLogEntry { ts: number; date: string; moves: Record<string, WildLogMove> }
/** The stored value of ia_wildlog_<program>: for each workout title its logs, newest last, one a date. */
export type WildLog = Record<string, WildLogEntry[]>;

// Every program, the archived ones too, with its stored grid (the freeze's source, V202). A missing or broken list reads
// as empty. A refused write throws to the caller, as it always has: a program that cannot be stored is not built.
function readPrograms(store: StateStore): Program[]{try{return JSON.parse(store.get('ia_programs')||'[]');}catch{return[];}}
function writePrograms(store: StateStore, p: Program[]): void{store.set('ia_programs',JSON.stringify(p));}
// The active program's id, null when none is stored (an empty value too).
function readActiveProgramId(store: StateStore): string | null{return store.get('ia_active')||null;}
function writeActiveProgramId(store: StateStore, id: string): void{store.set('ia_active',id);}
// The coach nudge taken: one lift traded for one replacement three sessions running becomes the program's standing
// choice. The preference lives in cfg, so every rebuild after it reproduces the substitution without any patch store
// to re-apply. Moved out of the page's acceptSwapNudge in v0.261.7: the program comes back for the page to mark the
// pair offered and rebuild; a missing program, or one with no config, writes nothing and comes back null.
function recordSwapPreference(store: StateStore, programId: string | null, from: string, to: string): Program | null{
  const programs=readPrograms(store);
  const p=programs.filter(x=>x&&x.id===programId)[0];
  if(!p||!p.cfg) return null;
  p.cfg.exSwapPrefs={...(p.cfg.exSwapPrefs||{})};
  p.cfg.exSwapPrefs[from]=to;
  writePrograms(store,programs);
  return p;
}

// The Wildcard workouts done on a program, in the order done. A missing or broken record reads as empty.
function readWildcardDone(store: StateStore, programId: string | null): WildcardDone[]{try{return JSON.parse(store.get('ia_wild_'+programId)||'[]');}catch{return[];}}
function writeWildcardDone(store: StateStore, programId: string | null, a: WildcardDone[]): void{store.set('ia_wild_'+programId,JSON.stringify(a));}

// 1.6.0 (D301 P-WILDLOG): the Wildcard tracker, a key of its own. A Wildcard card's Log writes here and nowhere else,
// so a light superset day never moves a program number. A missing or broken record reads as empty.
function readWildLog(store: StateStore, programId: string | null): WildLog{try{const v=JSON.parse(store.get('ia_wildlog_'+programId)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return{};}}
function writeWildLog(store: StateStore, programId: string | null, log: WildLog): void{store.set('ia_wildlog_'+programId,JSON.stringify(log));}
// A move logged on a workout's card: the workout's log of that date takes it (a second Log of the move that day
// replaces the first), else a new log joins the end. The log's instant is the last Log's.
function recordWildLog(store: StateStore, programId: string | null, title: string, move: string, m: WildLogMove, ts: number, date: string): void{
  const log=readWildLog(store,programId);
  const list=(log[title]||[]).slice();
  const last=list[list.length-1];
  if(last&&last.date===date) list[list.length-1]={ts:ts,date:date,moves:{...last.moves,[move]:m}};
  else list.push({ts:ts,date:date,moves:{[move]:m}});
  log[title]=list;
  writeWildLog(store,programId,log);
}
// The last log of a move in a workout, newest first, or null.
function lastWildMove(log: WildLog, title: string, move: string): WildLogMove | null{
  const list=log[title]||[];
  for(let i=list.length-1;i>=0;i--){ const m=list[i]!.moves[move]; if(m) return m; }
  return null;
}

// the module exports (scripts/module-blocks.mjs writes them; build-index.mjs strips them)
export {
  lastWildMove, readActiveProgramId, readPrograms, readWildcardDone, readWildLog, recordSwapPreference, recordWildLog,
  writeActiveProgramId, writePrograms, writeWildcardDone,
};
