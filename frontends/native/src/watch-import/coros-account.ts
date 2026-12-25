// Sign in to COROS (D354 P-COROSTIME with Amendment 2, docs/decisions/watch-import.md): the athlete's own sign in on
// COROS's page, the tokens it grants kept in the iOS Keychain alone, and the asking of COROS's tools through its MCP
// endpoint.
//
// THE SIGN IN. The browser sign in with PKCE, as a public client (no client secret exists): The Asylum, registered at
// COROS on 2026-12-19 with one return address, the page this repository serves at RETURN_PAGE, which hands the sign
// in on to the app's own scheme (iOS's sign in sheet watches for it). The state is checked; the verifier never leaves
// the phone.
// THE TOKENS. One Keychain item, this phone only, readable once the phone is unlocked after a restart (a read Health
// wakes the app for runs with the phone locked): never in the app's store, a backup or the repo (CLAUDE.md,
// Security). An access token near its end is refreshed; a refresh COROS refuses, or an answer of 401, signs the app
// out. Sign out revokes both at COROS and deletes the item.
// THE ASKING. initialize, initialized, then the tools by name (corosAsk). The import's read is querySportRecords over
// the dates asked, running only; the answer is COROS's text, read by core (corosRecords). Null when COROS does not
// answer. Send to watch asks for its plans the same way (coros-send.ts, P-SENDTOWATCH).
import type { CorosRecord } from '@ia/core';
import { corosRecords } from '@ia/core';

/** COROS's servers and The Asylum's registration there. The client id is public: a public client holds no secret. */
export const COROS = {
  issuer: 'https://mcpus.coros.com',
  mcp: 'https://mcpus.coros.com/mcp',
  client: '2bf6fa00-75f7-42e2-8052-147b8a16fbb0',
  returnPage: 'https://bigyerr.github.io/TheBig6V2/oauth/coros',
  back: 'com.bigyerr.ironasylum://oauth/coros',
  scope: 'openid mcp.tools offline_access',
} as const;

/** COROS's codes for the runs it records: outdoor, indoor, trail and track. */
export const COROS_RUNS = [100, 101, 102, 103] as const;

/** The Keychain item the tokens are kept under. */
export const COROS_ITEM = 'ia.coros';

/** An access token this near its end is refreshed first. */
export const COROS_SLACK_MS = 60 * 1000;

/** What the account asks of the phone. */
export interface CorosDeps {
  /** The Keychain: one item by its name. */
  keys: { get(k: string): Promise<string | null>; set(k: string, v: string): Promise<void>; del(k: string): Promise<void> };
  fetch: (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<{ status: number; headers: { get(k: string): string | null }; text(): Promise<string> }>;
  /** iOS's sign in sheet on `url`, done when the app's scheme is reached: the address it was reached at, or null when the athlete closed it. */
  open: (url: string, back: string) => Promise<string | null>;
  /** n random bytes. */
  random: (n: number) => Uint8Array;
  /** The SHA-256 of a text, in base64. */
  sha256: (s: string) => Promise<string>;
  now: () => number;
}

interface Tokens { access: string; refresh: string; until: number }

const b64url = (b64: string): string => b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const bytesB64url = (b: Uint8Array): string => {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let out = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i]! << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    out += A[(n >> 18) & 63]! + A[(n >> 12) & 63]! + (i + 1 < b.length ? A[(n >> 6) & 63]! : '') + (i + 2 < b.length ? A[n & 63]! : '');
  }
  return out;
};
const form = (o: Record<string, string>): string => Object.keys(o).map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(o[k]!)).join('&');
const FORM = { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' };

async function readTokens(d: CorosDeps): Promise<Tokens | null> {
  try {
    const raw = await d.keys.get(COROS_ITEM);
    const t = raw ? JSON.parse(raw) as Partial<Tokens> : null;
    return t && typeof t.access === 'string' && typeof t.refresh === 'string' && typeof t.until === 'number' ? t as Tokens : null;
  } catch { return null; }
}

/** Tokens from COROS's token answer, or null where it granted none. */
function tokensOf(d: CorosDeps, body: string): Tokens | null {
  try {
    const t = JSON.parse(body) as { access_token?: string; refresh_token?: string; expires_in?: number };
    if (!t.access_token || !t.refresh_token) return null;
    return { access: t.access_token, refresh: t.refresh_token, until: d.now() + (t.expires_in && t.expires_in > 0 ? t.expires_in : 3600) * 1000 };
  } catch { return null; }
}

/** The athlete is signed in on this phone. */
export async function corosSignedIn(d: CorosDeps): Promise<boolean> {
  return !!(await readTokens(d));
}

/** The address of COROS's sign in, for a verifier and a state. */
export async function signInAddress(d: Pick<CorosDeps, 'sha256'>, verifier: string, state: string): Promise<string> {
  return COROS.issuer + '/oauth2/authorize?' + form({
    client_id: COROS.client, response_type: 'code', redirect_uri: COROS.returnPage, scope: COROS.scope, resource: COROS.issuer,
    code_challenge: b64url(await d.sha256(verifier)), code_challenge_method: 'S256', state,
  });
}

/** Sign in: COROS's page in iOS's sheet, the code traded, the tokens kept. False when the athlete closed it, COROS refused, or the state did not match. */
export async function corosSignIn(d: CorosDeps): Promise<boolean> {
  const verifier = bytesB64url(d.random(32)), state = bytesB64url(d.random(12));
  let reached: string | null;
  try { reached = await d.open(await signInAddress(d, verifier, state), COROS.back); } catch { return false; }
  if (!reached) return false;
  const q = new URLSearchParams(reached.includes('?') ? reached.slice(reached.indexOf('?') + 1) : '');
  const code = q.get('code');
  if (q.get('state') !== state || !code) return false;
  try {
    const r = await d.fetch(COROS.issuer + '/oauth2/token', { method: 'POST', headers: FORM, body: form({
      grant_type: 'authorization_code', code, redirect_uri: COROS.returnPage, client_id: COROS.client, code_verifier: verifier, resource: COROS.issuer,
    }) });
    const t = r.status === 200 ? tokensOf(d, await r.text()) : null;
    if (!t) return false;
    await d.keys.set(COROS_ITEM, JSON.stringify(t));
    return true;
  } catch { return false; }
}

/** Sign out: both tokens revoked at COROS, whatever it answers, and the item deleted. */
export async function corosSignOut(d: CorosDeps): Promise<void> {
  const t = await readTokens(d);
  if (t) {
    for (const [hint, token] of [['refresh_token', t.refresh], ['access_token', t.access]] as const) {
      try { await d.fetch(COROS.issuer + '/oauth2/revoke', { method: 'POST', headers: FORM, body: form({ token, token_type_hint: hint, client_id: COROS.client }) }); } catch { /* deleted below all the same */ }
    }
  }
  try { await d.keys.del(COROS_ITEM); } catch { /* nothing kept */ }
}

/** A token to read with: the kept one, refreshed near its end. 'out' when not signed in or COROS refused the refresh (then signed out); null when COROS did not answer. */
async function accessOf(d: CorosDeps): Promise<string | 'out' | null> {
  const t = await readTokens(d);
  if (!t) return 'out';
  if (t.until - COROS_SLACK_MS > d.now()) return t.access;
  try {
    const r = await d.fetch(COROS.issuer + '/oauth2/token', { method: 'POST', headers: FORM, body: form({
      grant_type: 'refresh_token', refresh_token: t.refresh, client_id: COROS.client, resource: COROS.issuer,
    }) });
    if (r.status === 400 || r.status === 401) { await d.keys.del(COROS_ITEM); return 'out'; }
    const n = r.status === 200 ? tokensOf(d, await r.text()) : null;
    if (!n) return null;
    await d.keys.set(COROS_ITEM, JSON.stringify(n));
    return n.access;
  } catch { return null; }
}

/** One of COROS's tools asked by its name: its text, `refused` where COROS says the call failed. */
export type CorosTool = (name: string, args: object) => Promise<{ text: string; refused: boolean }>;
/** COROS gave no answer: thrown by a tool's call and caught by corosAsk. */
class CorosSilent extends Error {}

/** One session with COROS's MCP endpoint, handed to `work`. 'out' when not signed in, or signed out by COROS's refusal; null when COROS did not answer. */
export async function corosAsk<R>(d: CorosDeps, work: (tool: CorosTool) => Promise<R>): Promise<R | 'out' | null> {
  const access = await accessOf(d);
  if (access === 'out' || access === null) return access;
  let session: string | null = null, id = 1;
  const rpc = async (body: object): Promise<{ status: number; json: { result?: { content?: { text?: string }[]; isError?: boolean }; error?: unknown } | null }> => {
    const headers: Record<string, string> = { authorization: 'Bearer ' + access, 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
    if (session) headers['mcp-session-id'] = session;
    const res = await d.fetch(COROS.mcp, { method: 'POST', headers, body: JSON.stringify(body) });
    session = res.headers.get('mcp-session-id') || session;
    const text = await res.text();
    const data = text.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).join('') || text;
    try { return { status: res.status, json: JSON.parse(data) }; } catch { return { status: res.status, json: null }; }
  };
  try {
    const init = await rpc({ jsonrpc: '2.0', id, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'The Asylum', version: '1' } } });
    if (init.status === 401) { await d.keys.del(COROS_ITEM); return 'out'; }
    if (init.status !== 200) return null;
    await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' });
    return await work(async (name, args) => {
      const call = await rpc({ jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name, arguments: args } });
      const res = call.status === 200 && call.json && call.json.result;
      if (!res) throw new CorosSilent();
      return { text: (res.content || []).map((c) => c.text || '').join('\n'), refused: !!res.isError };
    });
  } catch { return null; }
}

/** COROS's runs over two dates (YYYYMMDD). 'out' when not signed in, or signed out by COROS's refusal; null when COROS did not answer. */
export async function corosRuns(d: CorosDeps, dates: { startDate: string; endDate: string }): Promise<CorosRecord[] | 'out' | null> {
  return corosAsk(d, async (tool) => corosRecords((await tool('querySportRecords', { ...dates, sportTypeCodes: [...COROS_RUNS], limit: 100 })).text));
}
