// The engine run from core alone: no page, no harness, nothing of the old app (the test ledger, Post-v1.1.0,
// MIGRATION.md section 6, decision 24). A test that booted the page only to reach the engine loads this instead.
//
// What it runs is the text the page ran. The page's build took each engine file of core/src/engine, cut its module
// blocks, its types and its comments, and joined the files in order into one classic script
// (frontends/app/scripts/build-index.mjs, gone with the page at the delete step). coreScript() does the same from core's files, with its own copy of those
// steps, so it needs no file of the app: a test that names a line of the engine (an off arm, a recorder spliced in)
// names the line it always named, and one that reaches a name core does not export reaches it as before, through
// eval. tests/integration/core-engine-page.test.ts held each file's text here equal to the page's until the delete
// step took the page's build away; tests/integration/core-engine.test.ts holds what this file promises with no page.
//
// What it does not have: a document, a store, timers, or any name the page's own script declared. A test that needs
// one of those is not a test of the engine, and fails here by name.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire, stripTypeScriptTypes } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type * as VM from 'node:vm';
import type { Cfg, Program } from '@ia/core';
import type * as TS from 'typescript';

const require = createRequire(import.meta.url);
const vm: typeof VM = require('node:vm');
const P: {
  DAYS: string[];
  fixtures: { HALF_MANNY: Cfg };
  weekGrid(prog: Program, opts?: { order?: string[]; showRest?: boolean }): string;
  progDigest(prog: Program): string;
} = require('../program-print.js');

/** The localStorage stub the old page's harness gave the app, a Map underneath: the engine run from core has none, and names it for the tests that type one. */
export interface StorageStub {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
  clear(): void;
  key(i: number): string | null;
  readonly length: number;
  _map: Map<string, string>;
}

/**
 * The engine's surface as loadCore hands it back, shaped as the old page's harness shaped a booted app (tests/support/app.ts,
 * gone with the page at the delete step, held this type until then): the names it exports by property, handles on its
 * VM. The page's own handles (html, localStorage, flushTimers, els, docListeners) throw by name here.
 */
export interface App {
  /** Core's version (core/src/version.ts). */
  version: string;
  html: string;
  js: string;
  localStorage: StorageStub;
  /** The VM's global object (also `ctx`). */
  window: Record<string, any>;
  ctx: VM.Context;
  flushTimers(n?: number): number;
  /**
   * Runs `code` in the engine's context: reaches any name, exported or not. What comes back is whatever the engine's
   * (untyped) script returns, so it is typed any; a test asserts on it.
   */
  eval(code: string): any;
  fixtures: { HALF_MANNY: Cfg };
  /**
   * The engine. A config typed as Cfg gives a typed Program; a looser record (a test building a shape the wizard never
   * writes, then editing the program in place) gives the engine's untyped value.
   */
  buildProgram(cfg: Cfg): Program;
  buildProgram(cfg: Record<string, any>): any;
  /** The old page's element stubs: none here. */
  els: Record<string, any>;
  /** The old page's document listeners: none here. */
  docListeners: Record<string, ((e: any) => void)[]>;
  /**
   * Every other name of EXPORT_NAMES, undefined when the engine has no such name: the engine's own functions and
   * tables, untyped.
   */
  [name: string]: any;
}

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
/** core/src/engine. IA_CORE_ENGINE=<folder> runs another copy of it (an absolute path, or one relative to tests/): the commit before a change. */
export const CORE_ENGINE = process.env['IA_CORE_ENGINE']
  ? resolve(join(dirname(fileURLToPath(import.meta.url)), '..'), process.env['IA_CORE_ENGINE'])
  : join(REPO, 'core', 'src', 'engine');

/** The files that hold the engine, buildProgram and everything it reaches, in the order the page joined them. */
export const ENGINE_FILES = [
  'icons', 'exercise-library', 'exercise-kinds', 'calendar', 'clock-format', 'nsw-cardio', 'nrc-race-bike-swim',
  'cardio-progression', 'prehab', 'power-accessory', 'core-legs', 'engine-a-b-calendar', 'injury', 'engine-c', 'region-caps',
  'swap-prefs', 'budget-engine-d',
] as const;
export type EngineFile = (typeof ENGINE_FILES)[number];

export const fixtures = P.fixtures;
export const weekGrid = P.weekGrid;
export const progDigest = P.progDigest;

// ---------------------------------------------------------------------------------------------------------------
// One engine file as the script text the page carried (build-index.mjs: moduleParts, stripTypes, collapseTypes,
// withoutMarkers, withoutComments).

const IMPORTS_END = '// end of the module imports (scripts/module-blocks.mjs writes them; build-index.mjs strips them)\n';
const EXPORTS_START = '\n// the module exports (scripts/module-blocks.mjs writes them; build-index.mjs strips them)\n';

/** The classic script between a file's import block and its export block. */
function body(text: string, name: string): string {
  const twice = (marker: string): boolean => {
    const i = text.indexOf(marker);
    return i !== -1 && text.indexOf(marker, i + 1) !== -1;
  };
  if (twice(IMPORTS_END) || twice(EXPORTS_START)) throw new Error(`core-engine: ${name}: a module marker appears twice`);
  const i = text.indexOf(IMPORTS_END);
  const from = i === -1 ? 0 : i + IMPORTS_END.length;
  const j = text.indexOf(EXPORTS_START, from);
  return text.slice(from, j === -1 ? text.length : j);
}

/** Every type replaced by blanks, nothing else touched (Node's own stripper; its one warning a process is kept quiet). */
function stripTypes(code: string, name: string): string {
  const emit = process.emitWarning;
  process.emitWarning = ((warning: string | Error, ...rest: unknown[]) => {
    if (!/stripTypeScriptTypes/.test(String(typeof warning === 'string' ? warning : warning.message))) {
      (emit as (...a: unknown[]) => void).call(process, warning, ...rest);
    }
  }) as typeof process.emitWarning;
  try {
    return stripTypeScriptTypes(code, { mode: 'strip' });
  } catch (err) {
    throw new Error(`core-engine: ${name}: the types could not be stripped: ${err instanceof Error ? err.message : String(err)}`, { cause: err });
  } finally {
    process.emitWarning = emit;
  }
}

/**
 * The stripped code with each stripped type taken out rather than left as blanks: build-index.mjs's collapseTypes,
 * rule for rule. `js` is `ts` through stripTypes, the same length, so an erased character is a blank in `js` that is
 * not one in `ts`.
 */
function collapseTypes(ts: string, js: string): string {
  if (ts.length !== js.length) throw new Error('core-engine: the stripped code is not the length of its source');
  const blank = (c: string | undefined): boolean => c === ' ' || c === '\t' || c === '\n' || c === '\r';
  const space = (c: string | undefined): boolean => c === ' ' || c === '\t';
  const out: string[] = [];
  let i = 0;
  while (i < js.length) {
    if (!blank(js[i]) || blank(ts[i])) {
      out.push(js[i] as string);
      i++;
      continue;
    }
    let end = i;
    for (let j = i; j < js.length && blank(js[j]); j++) if (!blank(ts[j])) end = j + 1;
    i = end;
    const next = i < js.length ? js[i] : undefined;
    let k = out.length;
    while (k > 0 && space(out[k - 1])) k--;
    const lineBlank = k === 0 || out[k - 1] === '\n';
    if (lineBlank && (next === '\n' || next === '\r')) {
      out.length = k;
      i += next === '\r' && js[i + 1] === '\n' ? 2 : 1;
    } else if (space(out[out.length - 1]) && space(next)) {
      i++;
    } else if (!lineBlank && space(out[out.length - 1]) && next !== undefined && !blank(next)) {
      out.pop();
    }
  }
  return out.join('');
}

/** The type checker's own marker lines go with the types. */
const withoutMarkers = (text: string): string => text.replace(/^[ \t]*\/\/ @ts-expect-error TS\d+ [^\n]*\n/gm, '');

/**
 * The script without its comments, as the page shipped it (D268): a block comment leaves the line breaks it held, or
 * one space when it held none, and a line comment leaves its own line break. The comments are found by TypeScript's
 * parser, token by token, so a slash inside a string, a template or a regular expression is never taken for one.
 */
function withoutComments(text: string, name: string): string {
  const ts: typeof TS = require('typescript');
  const file = ts.createSourceFile(`${name}.js`, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  const found = new Map<number, { end: number; block: boolean }>();
  const note = (ranges: TS.CommentRange[] | undefined): void => {
    for (const r of ranges ?? []) found.set(r.pos, { end: r.end, block: r.kind === ts.SyntaxKind.MultiLineCommentTrivia });
  };
  const visit = (node: TS.Node): void => {
    const kids = node.getChildren(file);
    if (kids.length === 0 || node.kind === ts.SyntaxKind.EndOfFileToken) {
      // A token: what stands between the token before it and itself is its to report.
      note(ts.getLeadingCommentRanges(text, node.pos));
      note(ts.getTrailingCommentRanges(text, node.pos));
    }
    for (const k of kids) visit(k);
  };
  visit(file);
  let out = '';
  let at = 0;
  for (const pos of [...found.keys()].sort((a, b) => a - b)) {
    const c = found.get(pos) as { end: number; block: boolean };
    if (pos < at) continue;
    out += text.slice(at, pos);
    if (c.block) out += '\n'.repeat((text.slice(pos + 2, c.end - 2).match(/\n/g) ?? []).length) || ' ';
    at = c.end;
  }
  return out + text.slice(at);
}

/** One engine file of core as the script text the page carried for it. */
export function enginePiece(name: EngineFile, dir: string = CORE_ENGINE): string {
  const file = join(dir, `${name}.ts`);
  if (!existsSync(file)) throw new Error(`core-engine: ${file} does not exist`);
  const code = body(readFileSync(file, 'utf8'), name);
  return withoutComments(withoutMarkers(collapseTypes(code, stripTypes(code, name))), name);
}

let script: string | undefined;
/** The engine as one classic script: every engine file's text, joined in order with nothing between. Built once a process. */
export function coreScript(): string {
  if (script === undefined) script = ENGINE_FILES.map((f) => enginePiece(f)).join('');
  return script;
}

// ---------------------------------------------------------------------------------------------------------------
// Running it.

/**
 * The names a test reads off the loaded engine by property (IA.EXLIB, IA._pattern). A name the engine does not
 * declare reads undefined, never a throw, so a rename shows as a named failure in the test that reads it. Any other
 * name, exported by core or not, is reached through eval.
 */
export const EXPORT_NAMES = [
  'buildProgram', 'raceAlignment', 'calcProgramLength',
  'engineA_timeline', 'engineB_cardio', 'planCalendar', 'engineC_kinematics', 'engineD_synthesis',
  'd18LongRunDayPass', 'getNRCSessionTypes', 'sportDayTargets',
  'NRC_GOALS', 'NRC_5K_TABLE', 'NRC_10K_TABLE', 'LIFTING_FOCUS_TO_GOAL', 'ALL_DAYS_ORDER', '_ISO_ORDER',
  'EXLIB', 'REP_AFFINITY', '_AUX_FAMILY', '_AUX_GEAR', 'EX_KEY_ALIAS', 'EX_RENAMED_V113',
  '_pattern', '_repFloor', '_stationClass', '_ssLegal', '_ssPair', '_powerPrescribe', '_carryRx',
  'exStoreKey',
  'applyInjuryFilter', 'bodyweightSweep', 'singletonSupersetSweep', 'deconflictAdjacentDupes',
  'getWeekMonday',
  'PACE_CHART', 'DEFAULT_1RM',
] as const;

/** A copy of the engine's script with a few exact replacements: what a test passes to loadCore to run the engine with one clause taken out, or a recorder spliced in. */
export interface CoreCopy {
  readonly name: string;
  readonly script: string;
}

/** Occurrences of `needle` in `hay`. */
export function count(hay: string, needle: string): number {
  return hay.split(needle).length - 1;
}

/**
 * The engine's script with each [anchor, replacement] applied once. Throws when an anchor does not occur exactly
 * once: a copy built from an anchor that moved would compare the engine with itself.
 */
export function coreCopy(name: string, edits: [string, string][], from: string | CoreCopy = coreScript()): CoreCopy {
  let text = typeof from === 'string' ? from : from.script;
  for (const [anchor, replacement] of edits) {
    const c = count(text, anchor);
    if (c !== 1) throw new Error(`coreCopy(${name}): anchor occurs ${c} times in the engine's script (want 1): ${anchor.slice(0, 120)}`);
    text = text.replace(anchor, () => replacement);
  }
  return { name, script: text };
}

const noPage = (what: string) => (): never => {
  throw new Error(`core-engine: the engine run from core has no ${what}; a test that needs one boots a screen, not the engine`);
};

/**
 * Runs the engine's script in a fresh context and hands back its surface, shaped as the page's harness shaped it:
 * the names of EXPORT_NAMES by property, eval for every other, the context and its global object, the live config.
 * `copy` runs a coreCopy instead of the engine as it stands.
 */
export function loadCore(opts: { copy?: CoreCopy } = {}): App {
  const js = opts.copy ? opts.copy.script : coreScript();
  // The host's own built-ins by name, as the page's harness gave them: a Date the engine makes is one a test can
  // compare with its own, and pinClock swaps the one name.
  const window: Record<string, any> = {
    console,
    Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Map, Set, Promise, Error, TypeError, RangeError,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
    structuredClone: (v: unknown) => JSON.parse(JSON.stringify(v)),
  };
  window['window'] = window;
  window['self'] = window;
  window['globalThis'] = window;
  const ctx = vm.createContext(window);
  const shim = '\n;globalThis.__IA = {' + EXPORT_NAMES.map((n) => `${n}: (typeof ${n}!=='undefined' ? ${n} : undefined)`).join(',') + '};\n';
  vm.runInContext(js + shim, ctx, { filename: (opts.copy ? opts.copy.name : 'core-engine') + '.js' });
  const IA: Record<string, any> = Object.assign({}, window['__IA']);
  const version = /export const VERSION = '([^']+)'/.exec(readFileSync(join(REPO, 'core', 'src', 'version.ts'), 'utf8'))?.[1];
  if (!version) throw new Error('core-engine: core/src/version.ts names no VERSION');
  IA['version'] = version;
  IA['js'] = js;
  IA['window'] = window;
  IA['ctx'] = ctx;
  IA['eval'] = (code: string) => vm.runInContext(code, ctx);
  IA['fixtures'] = fixtures;
  for (const [k, what] of [['html', 'page'], ['localStorage', 'store'], ['flushTimers', 'timers'], ['els', 'document'], ['docListeners', 'document']] as const) {
    Object.defineProperty(IA, k, { get: noPage(what), enumerable: false, configurable: true });
  }
  return IA as App;
}

/**
 * One top-level function declaration from the engine's script, compiled on its own in a fresh context that holds
 * only `globals`. For unit tests of pure logic: nothing else of the engine runs. The declaration must start a line
 * (`function name(`) and appear exactly once.
 */
export function coreFunction<F extends (...args: any[]) => unknown = (...args: any[]) => any>(name: string, globals: Record<string, unknown> = {}): F {
  const js = coreScript();
  const starts = [...js.matchAll(new RegExp('(^|\\n)function ' + name + '\\s*\\(', 'g'))];
  const first = starts[0];
  if (starts.length !== 1 || !first) {
    throw new Error(`coreFunction: "function ${name}(" starts a line ${starts.length} times in the engine's script (want 1)`);
  }
  const from = first.index + (first[1] ?? '').length;
  for (let end = js.indexOf('}', from); end !== -1; end = js.indexOf('}', end + 1)) {
    const src = '(' + js.slice(from, end + 1) + ')';
    try {
      new vm.Script(src);
    } catch {
      continue;
    }
    return vm.runInContext(src, vm.createContext({ ...globals })) as F;
  }
  throw new Error(`coreFunction: the declaration of ${name} in the engine's script never compiles on its own`);
}

/**
 * Pins the engine's clock: `new Date()` and `Date.now()` inside its context return `at` (a local date and time, so a
 * test reads the same day in every time zone CI might use). A Date built from arguments is unchanged.
 */
export function pinClock(IA: App, at: Date | string | number): number {
  const Real = Date;
  const t = (at instanceof Real ? at : new Real(at)).getTime();
  if (!Number.isFinite(t)) throw new Error(`pinClock: ${String(at)} is not a date`);
  class PinnedDate extends Real {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(t);
      else super(...(args as [string | number]));
    }
    static override now(): number {
      return t;
    }
  }
  IA.window['Date'] = PinnedDate;
  return t;
}
