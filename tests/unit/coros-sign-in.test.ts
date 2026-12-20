// Sign in to COROS (D354 P-COROSTIME, docs/decisions/watch-import.md). The return page COROS sends a sign in back to,
// served by the repository's Pages site from main at https://bigyerr.github.io/TheBig6V2/oauth/coros: it hands the
// sign in to the app as it is and reaches nothing else. Then the sign in, the read and the row (D354 with Amendment 2).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { describe, test } from 'vitest';
import { type WatchRun, clockSeconds, corosDates, corosRecords, corosTimeOf, watchFields } from '@ia/core';

import { COROS_ITEM, type CorosDeps, corosRuns, corosSignIn, corosSignOut, corosSignedIn } from '../../frontends/native/src/watch-import/coros-account.ts';
import { memoryStore } from '@ia/core/engine/state-store.ts';
import type { HealthBridge } from '../../frontends/native/src/watch-import/health-bridge.ts';
import { COROS_WAIT_MS, readOnce, withCorosTimes } from '../../frontends/native/src/watch-import/watch-read.ts';
import { connectWatch, readWatch } from '../../frontends/native/src/watch-import/watch-store.ts';
import type { WatchState } from '../../frontends/native/src/watch-import/watch-store.ts';
import { corosRow } from '../../frontends/native/src/watch-import/your-watch-model.ts';

const PAGE = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../oauth/coros.html'), 'utf8');
const scripts = (): string[] => [...PAGE.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]!);

/** Runs the page's scripts as a phone would on arrival at `search`, and returns where they send it. */
function arrive(search: string): { went: string[]; back: string } {
  const went: string[] = [];
  const back = { href: '' };
  const ctx = { location: { search, replace: (u: string) => { went.push(u); } }, document: { getElementById: (id: string) => (id === 'back' ? back : null) } };
  for (const s of scripts()) runInNewContext(s, ctx);
  return { went, back: back.href };
}

describe('Sign in to COROS: the return page (D354)', () => {
  test('it hands COROS\'s code and state to the app, as they came, at once', () => {
    const r = arrive('?code=AbC-123_x&state=s7%2Bq');
    assert.deepStrictEqual(r.went, ['com.bigyerr.ironasylum://oauth/coros?code=AbC-123_x&state=s7%2Bq']);
    assert.equal(r.back, 'com.bigyerr.ironasylum://oauth/coros?code=AbC-123_x&state=s7%2Bq', 'the link under it, for a phone that did not follow');
  });

  test('a refusal from COROS is handed on the same way', () => {
    assert.deepStrictEqual(arrive('?error=access_denied&state=s7').went, ['com.bigyerr.ironasylum://oauth/coros?error=access_denied&state=s7']);
  });

  test('it reaches nothing but the app: no address of the web, no request, no storage, and no referrer', () => {
    assert.equal(/https?:\/\//.test(PAGE), false);
    assert.equal(/fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|cookie|<img|<link|<iframe|src=/i.test(PAGE), false);
    assert.match(PAGE, /<meta name="referrer" content="no-referrer">/);
  });

  test('its words are the one link back', () => {
    const shown = PAGE.replace(/<!--[\s\S]*?-->|<script>[\s\S]*?<\/script>|<head>[\s\S]*?<\/head>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    assert.equal(shown, 'Back to The Asylum');
  });
});

// ── D354 P-COROSTIME with Amendment 2: COROS's own time, read once the athlete has signed in. The run is the ruling's
// made up one: Health holds 1,380 s from start to end, 3,200 m; COROS holds the same start, its window 1,380 s, its
// workout time 1,200 s (20:00). Values typed from the ruling, none asked of the code.
const T0 = Date.UTC(2026, 11, 14, 11, 0, 0);
const S0 = T0 / 1000;
/** A block as COROS wrote one on 2026-12-19 (its shape only; the numbers are the ruling's). */
const block = (n: number, start: number, end: number, dur: string): string =>
  n + '. Outdoor Run — 2026-12-14\n   Location: A Run\n   Time Window: startTimestamp=' + start + ' | endTimestamp=' + end + '\n   Duration: ' + dur + ' | Distance: 3.20 km\n   Average Pace: 6:15 /km | Avg HR: 150 bpm';
const ANSWER = 'Sport Records — 2026-12-13 to 2026-12-15 (2 records)\n========================\n\n' + block(1, S0, S0 + 1380, '20:00') + '\n\n' + block(2, S0 + 7200, S0 + 7200 + 3725, '1:02:05');

describe('Sign in to COROS: COROS\'s answer read (D354)', () => {
  test('each block\'s window and workout time, m:ss and h:mm:ss', () => {
    assert.deepStrictEqual(corosRecords(ANSWER), [
      { startMs: T0, endMs: T0 + 1380000, seconds: 1200 },
      { startMs: T0 + 7200000, endMs: T0 + 7200000 + 3725000, seconds: 3725 },
    ]);
  });
  test('an answer COROS sends as one quoted text reads the same', () => {
    assert.deepStrictEqual(corosRecords(JSON.stringify(ANSWER)), corosRecords(ANSWER));
  });
  test('a block with no window, no time, or a time it cannot read is left out; no records is none', () => {
    assert.deepStrictEqual(corosRecords('1. Outdoor Run\n   Duration: 20:00'), []);
    assert.deepStrictEqual(corosRecords('1. Outdoor Run\n   Time Window: startTimestamp=' + S0 + ' | endTimestamp=' + (S0 + 1380)), []);
    assert.deepStrictEqual(corosRecords(block(1, S0, S0 + 1380, '20')), []);
    assert.deepStrictEqual(corosRecords(block(1, S0, S0, '20:00')), [], 'a window of nothing');
    assert.deepStrictEqual(corosRecords('No records found.'), []);
    assert.equal(clockSeconds('0:59'), 59);
    assert.equal(clockSeconds('2:00:00'), 7200);
    assert.equal(clockSeconds('20:5'), null);
  });
});

describe('Sign in to COROS: the run COROS holds (D354)', () => {
  const recs = corosRecords(ANSWER);
  const run = { startMs: T0, seconds: 1380 };
  test('the same start and span: COROS\'s workout time, 1,200 s, and the card reads 20.00 min at 10:03/mi', () => {
    assert.equal(corosTimeOf(run, recs), 1200);
    // 3,200 / 1,609.344 = 1.99 mi; 20.00 × 60 / 1.99 = 603.0 s a mile.
    assert.deepStrictEqual(watchFields(1200, 3200, { k: 'time' }), { run_dist: '1.99', run_mins: '20.00', run_pace: '10:03/mi' });
  });
  test('a start up to 2 minutes off and a span up to 2 s off still match; 3 minutes or 5 s do not', () => {
    assert.equal(corosTimeOf({ startMs: T0 + 120000, seconds: 1380 }, recs), 1200);
    assert.equal(corosTimeOf({ startMs: T0, seconds: 1382 }, recs), 1200);
    assert.equal(corosTimeOf({ startMs: T0 + 180000, seconds: 1380 }, recs), null);
    assert.equal(corosTimeOf({ startMs: T0, seconds: 1385 }, recs), null);
  });
  test('of two records near the start, the nearer one', () => {
    const near = { startMs: T0 + 30000, endMs: T0 + 30000 + 1380000, seconds: 1200 }, far = { startMs: T0 - 90000, endMs: T0 - 90000 + 1380000, seconds: 1000 };
    assert.equal(corosTimeOf(run, [near, far]), 1200);
    assert.equal(corosTimeOf(run, [far, near]), 1200, 'in either order');
  });
  test('a workout time over the window is not trusted', () => {
    assert.equal(corosTimeOf(run, [{ startMs: T0, endMs: T0 + 1380000, seconds: 1400 }]), null);
  });
  test('COROS is asked from the day before the first run to the day after the last, by the phone\'s dates', () => {
    const local = (y: number, m: number, d: number, h: number): number => new Date(y, m - 1, d, h).getTime();
    assert.deepStrictEqual(corosDates([local(2026, 12, 14, 7), local(2026, 12, 1, 18)]), { startDate: '20261130', endDate: '20261215' });
    assert.equal(corosDates([]), null);
  });
});

/** A phone and a COROS server, by hand. */
function phone(over: Partial<CorosDeps> & { server?: (url: string, body: string, headers: Record<string, string>) => { status: number; body: string; session?: string } } = {}) {
  const kept = new Map<string, string>();
  const asked: { url: string; body: string; headers: Record<string, string> }[] = [];
  let clock = T0;
  const d: CorosDeps = {
    keys: { get: async (k) => kept.get(k) ?? null, set: async (k, v) => { kept.set(k, v); }, del: async (k) => { kept.delete(k); } },
    fetch: async (url, init) => {
      const body = init?.body || '', headers = init?.headers || {};
      asked.push({ url, body, headers });
      const r: { status: number; body: string; session?: string } = (over.server || (() => ({ status: 500, body: '' })))(url, body, headers);
      return { status: r.status, headers: { get: (k: string) => (k === 'mcp-session-id' ? r.session ?? null : null) }, text: async () => r.body };
    },
    open: async (url) => 'com.bigyerr.ironasylum://oauth/coros?code=C0DE&state=' + new URL(url).searchParams.get('state'),
    random: (n) => new Uint8Array(n).map((_, i) => i * 7 + 1),
    sha256: async (s) => createHash('sha256').update(s).digest('base64'),
    now: () => clock,
    ...over,
  };
  return { d, kept, asked, tick: (ms: number) => { clock += ms; } };
}
const granted = (access = 'A1', refresh = 'R1') => JSON.stringify({ access_token: access, refresh_token: refresh, expires_in: 2592000 });
const form = (body: string): Record<string, string> => Object.fromEntries(new URLSearchParams(body));

describe('Sign in to COROS: the sign in (D354)', () => {
  test('COROS\'s page is opened for The Asylum, by PKCE, back through the return page; the code is traded and the tokens kept', async () => {
    let opened = '';
    const p = phone({ server: () => ({ status: 200, body: granted() }), open: async (url, back) => { opened = url; assert.equal(back, 'com.bigyerr.ironasylum://oauth/coros'); return back + '?code=C0DE&state=' + new URL(url).searchParams.get('state'); } });
    assert.equal(await corosSignIn(p.d), true);
    const q = new URL(opened).searchParams;
    assert.equal(opened.split('?')[0], 'https://mcpus.coros.com/oauth2/authorize');
    assert.deepStrictEqual([q.get('client_id'), q.get('response_type'), q.get('redirect_uri'), q.get('scope'), q.get('code_challenge_method')],
      ['2bf6fa00-75f7-42e2-8052-147b8a16fbb0', 'code', 'https://bigyerr.github.io/TheBig6V2/oauth/coros', 'openid mcp.tools offline_access', 'S256']);
    const t = form(p.asked[0]!.body);
    assert.equal(p.asked[0]!.url, 'https://mcpus.coros.com/oauth2/token');
    assert.deepStrictEqual([t['grant_type'], t['code'], t['redirect_uri'], t['client_id']], ['authorization_code', 'C0DE', 'https://bigyerr.github.io/TheBig6V2/oauth/coros', '2bf6fa00-75f7-42e2-8052-147b8a16fbb0']);
    // The challenge is the verifier's SHA-256, in base64url, and the verifier goes only to the token call.
    assert.equal(q.get('code_challenge'), createHash('sha256').update(t['code_verifier']!).digest('base64url'));
    assert.equal(opened.includes(t['code_verifier']!), false);
    assert.deepStrictEqual(JSON.parse(p.kept.get(COROS_ITEM)!), { access: 'A1', refresh: 'R1', until: T0 + 2592000 * 1000 });
    assert.equal(await corosSignedIn(p.d), true);
  });
  test('a state that does not match, a closed sheet, a refusal or a token COROS will not give: not signed in, nothing kept', async () => {
    for (const p of [
      phone({ server: () => ({ status: 200, body: granted() }), open: async () => 'com.bigyerr.ironasylum://oauth/coros?code=C0DE&state=other' }),
      phone({ server: () => ({ status: 200, body: granted() }), open: async () => null }),
      phone({ server: () => ({ status: 200, body: granted() }), open: async (url) => 'com.bigyerr.ironasylum://oauth/coros?error=access_denied&state=' + new URL(url).searchParams.get('state') }),
      phone({ server: () => ({ status: 400, body: '{"error":"invalid_grant"}' }) }),
      phone({ server: () => ({ status: 200, body: '{"access_token":"A1"}' }) }),
      phone({ server: () => { throw new Error('offline'); } }),
    ]) {
      assert.equal(await corosSignIn(p.d), false);
      assert.equal(p.kept.size, 0);
    }
  });
  test('sign out revokes both tokens at COROS and deletes them, even when COROS does not answer', async () => {
    const p = phone({ server: () => ({ status: 200, body: granted() }) });
    await corosSignIn(p.d);
    p.asked.length = 0;
    await corosSignOut(p.d);
    assert.deepStrictEqual(p.asked.map((a) => [a.url, form(a.body)['token'], form(a.body)['token_type_hint']]),
      [['https://mcpus.coros.com/oauth2/revoke', 'R1', 'refresh_token'], ['https://mcpus.coros.com/oauth2/revoke', 'A1', 'access_token']]);
    assert.equal(await corosSignedIn(p.d), false);
    const q = phone({ server: () => { throw new Error('offline'); } });
    q.kept.set(COROS_ITEM, JSON.stringify({ access: 'A', refresh: 'R', until: T0 + 1 }));
    await corosSignOut(q.d);
    assert.equal(q.kept.size, 0);
  });
});

describe('Sign in to COROS: the read (D354)', () => {
  const mcp = (status = 200, text = ANSWER) => (url: string, body: string) => {
    if (url.endsWith('/token')) return { status: 200, body: granted('A2', 'R2') };
    const m = JSON.parse(body) as { method: string };
    if (m.method === 'initialize') return { status, body: '{"jsonrpc":"2.0","id":1,"result":{}}', session: 'S-1' };
    if (m.method === 'tools/call') return { status: 200, body: 'event: message\ndata: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text }] } }) };
    return { status: 202, body: '' };
  };
  const signed = (server: ReturnType<typeof mcp>, until = T0 + 3600000) => {
    const p = phone({ server });
    p.kept.set(COROS_ITEM, JSON.stringify({ access: 'A1', refresh: 'R1', until }));
    return p;
  };
  test('initialize, initialized, then querySportRecords over the dates, running only, with the token and the session', async () => {
    const p = signed(mcp());
    assert.deepStrictEqual(await corosRuns(p.d, { startDate: '20261213', endDate: '20261215' }), corosRecords(ANSWER));
    assert.deepStrictEqual(p.asked.map((a) => JSON.parse(a.body).method), ['initialize', 'notifications/initialized', 'tools/call']);
    assert.ok(p.asked.every((a) => a.url === 'https://mcpus.coros.com/mcp' && a.headers['authorization'] === 'Bearer A1'));
    assert.equal(p.asked[0]!.headers['mcp-session-id'], undefined);
    assert.equal(p.asked[2]!.headers['mcp-session-id'], 'S-1');
    assert.deepStrictEqual(JSON.parse(p.asked[2]!.body).params, { name: 'querySportRecords', arguments: { startDate: '20261213', endDate: '20261215', sportTypeCodes: [100, 101, 102, 103], limit: 100 } });
  });
  test('a token within a minute of its end is refreshed first, and the new one kept', async () => {
    const p = signed(mcp(), T0 + 59000);
    await corosRuns(p.d, { startDate: '20261213', endDate: '20261215' });
    assert.deepStrictEqual(form(p.asked[0]!.body), { grant_type: 'refresh_token', refresh_token: 'R1', client_id: '2bf6fa00-75f7-42e2-8052-147b8a16fbb0', resource: 'https://mcpus.coros.com' });
    assert.equal(p.asked[1]!.headers['authorization'], 'Bearer A2');
    assert.equal(JSON.parse(p.kept.get(COROS_ITEM)!).refresh, 'R2');
  });
  test('a refresh COROS refuses, or a 401, signs the app out and reads as not signed in', async () => {
    const refused = signed((url) => (url.endsWith('/token') ? { status: 400, body: '{"error":"invalid_grant"}' } : { status: 200, body: '' }), T0);
    assert.equal(await corosRuns(refused.d, { startDate: '20261213', endDate: '20261215' }), 'out');
    assert.equal(refused.kept.size, 0);
    const p401 = signed(mcp(401));
    assert.equal(await corosRuns(p401.d, { startDate: '20261213', endDate: '20261215' }), 'out');
    assert.equal(p401.kept.size, 0);
    assert.equal(await corosRuns(phone().d, { startDate: '20261213', endDate: '20261215' }), 'out', 'never signed in');
  });
  test('COROS not answering is no answer, and the tokens stay', async () => {
    const down = signed(() => { throw new Error('offline'); });
    assert.equal(await corosRuns(down.d, { startDate: '20261213', endDate: '20261215' }), null);
    assert.equal(down.kept.size, 1);
    assert.equal(await corosRuns(signed(mcp(503)).d, { startDate: '20261213', endDate: '20261215' }), null);
    const lapsed = signed((url) => (url.endsWith('/token') ? { status: 503, body: '' } : { status: 200, body: '' }), T0);
    assert.equal(await corosRuns(lapsed.d, { startDate: '20261213', endDate: '20261215' }), null);
    assert.equal(lapsed.kept.size, 1);
  });
});

describe('Sign in to COROS: the import takes COROS\'s time (D354 with Amendment 2)', () => {
  const state = (over: Partial<WatchState> = {}): WatchState => ({ since: '2026-12-01', source: 'COROS', last: null, ids: [], runs: [], ...over });
  const run = (over: Partial<WatchRun> = {}): WatchRun => ({ id: 'H-1', source: 'COROS', startMs: T0, seconds: 1380, metres: 3200, indoor: false, ...over });
  const NOW = T0 + 3 * 3600000;
  test('signed in, a new run takes COROS\'s workout time, 1,200 s; COROS is asked over its dates', async () => {
    let asked: unknown = null;
    const got = await withCorosTimes(state(), [run()], async (dates) => { asked = dates; return corosRecords(ANSWER); }, NOW);
    assert.deepStrictEqual(got.map((r) => r.seconds), [1200]);
    assert.deepStrictEqual(asked, corosDates([T0]));
  });
  test('a run COROS does not hold, a run already handled, an indoor run and another watch\'s run keep Health\'s time', async () => {
    const ask = async () => corosRecords(ANSWER);
    assert.deepStrictEqual((await withCorosTimes(state(), [run({ startMs: T0 + 600000 })], ask, NOW)).map((r) => r.seconds), [1380]);
    assert.deepStrictEqual((await withCorosTimes(state({ ids: ['H-1'] }), [run()], ask, NOW)).map((r) => r.seconds), [1380]);
    assert.deepStrictEqual((await withCorosTimes(state(), [run({ indoor: true })], ask, NOW)).map((r) => r.seconds), [1380]);
    let calls = 0;
    const counted = async () => { calls++; return corosRecords(ANSWER); };
    assert.deepStrictEqual((await withCorosTimes(state({ source: 'Garmin' }), [run({ source: 'Connect' })], counted, NOW)).map((r) => r.seconds), [1380]);
    assert.deepStrictEqual((await withCorosTimes(state({ ids: ['H-1'] }), [run()], counted, NOW)).map((r) => r.seconds), [1380]);
    assert.equal(calls, 0, 'nothing is asked of COROS with no new outdoor COROS run, or with another watch');
  });
  test('beside a run already handled, a new one takes COROS\'s time and the handled one keeps its own', async () => {
    // A second block: 3,725 s from start to end, 1:00:00 of workout time.
    const two = corosRecords(block(1, S0, S0 + 1380, '20:00') + '\n' + block(2, S0 + 7200, S0 + 7200 + 3725, '1:00:00'));
    const got = await withCorosTimes(state({ ids: ['H-0'] }), [run({ id: 'H-0' }), run({ id: 'H-1', startMs: T0 + 7200000, seconds: 3725 })], async () => two, NOW);
    assert.deepStrictEqual(got.map((r) => [r.id, r.seconds]), [['H-0', 1380], ['H-1', 3600]]);
  });
  test('a read hands the pass COROS\'s time: the import keeps 1,200 s', async () => {
    const store = memoryStore();
    connectWatch(store, '2026-12-01');
    const health = { runs: async () => [run()] } as unknown as HealthBridge;
    const r = await readOnce({ store, health, gps: null, program: () => null, now: () => NOW, coros: async () => corosRecords(ANSWER) });
    assert.deepStrictEqual(r!.records.map((x) => x.seconds), [1200]);
    assert.deepStrictEqual(readWatch(store).runs.map((x) => x.seconds), [1200]);
    const held = memoryStore();
    connectWatch(held, '2026-12-01');
    const none = await readOnce({ store: held, health, gps: null, program: () => null, now: () => NOW, coros: async () => null });
    assert.deepStrictEqual([none!.records, readWatch(held).ids], [[], []], 'COROS not answering: the run waits, not marked handled');
  });
  test('not signed in, or a build with no sign in: every run as before', async () => {
    assert.deepStrictEqual(await withCorosTimes(state(), [run()], async () => 'out', NOW), [run()]);
    assert.deepStrictEqual(await withCorosTimes(state(), [run()], null, NOW), [run()]);
  });
  test('COROS not answering: a run of the last day waits for the next read; an older one goes in with Health\'s time', async () => {
    const none = async () => null;
    assert.deepStrictEqual(await withCorosTimes(state(), [run()], none, T0 + COROS_WAIT_MS - 1), []);
    assert.deepStrictEqual(await withCorosTimes(state(), [run()], none, T0 + COROS_WAIT_MS), [run()]);
    assert.deepStrictEqual(await withCorosTimes(state(), [run()], async () => { throw new Error('x'); }, NOW), [], 'a read that throws is no answer');
    assert.equal(COROS_WAIT_MS, 86400000);
  });
});

describe('Sign in to COROS: the row on Your watch (D354)', () => {
  const st = (source: string, since: string | null = '2026-12-01'): WatchState => ({ since, source, last: null, ids: [], runs: [] });
  test('with COROS the watch: Sign in to COROS, then Signed in to COROS. with Sign out; a failed sign in says so', () => {
    assert.deepStrictEqual(corosRow(st('COROS'), true, true, false), { note: '', button: 'Sign in to COROS', does: 'in' });
    assert.deepStrictEqual(corosRow(st('COROS'), true, true, true), { note: 'Signed in to COROS.', button: 'Sign out', does: 'out' });
    assert.deepStrictEqual(corosRow(st('COROS'), true, true, false, true), { note: 'COROS did not sign you in. Try again.', button: 'Sign in to COROS', does: 'in' });
  });
  test('no row with another watch, before the watch is set up, before the Keychain answers, or on a build with no sign in', () => {
    assert.equal(corosRow(st('Garmin'), true, true, false), null);
    assert.equal(corosRow(st('Apple Watch'), true, true, true), null);
    assert.equal(corosRow(st('COROS', null), true, true, false), null);
    assert.equal(corosRow(st('COROS'), false, true, false), null);
    assert.equal(corosRow(st('COROS'), true, true, null), null);
    assert.equal(corosRow(st('COROS'), true, false, false), null);
  });
});
