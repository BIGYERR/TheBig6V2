// Send to watch as the shell holds it (P-SENDTOWATCH, docs/decisions/send-to-watch.md), and how Your watch reaches it.
//
// WHEN COROS IS LOOKED AT, once the athlete has turned it on: as the app opens and on each return to the front. A change
// made in the app is looked at from the write that made it, whatever screen it was on (send-when.ts, Amendment 1),
// and as another tab opens: the phone alone is read for a day that differs from what was sent, and COROS is asked only
// when one does. The same reading every few seconds is the net under it. An answer that did not come, or a refusal,
// waits for the next return to the front, so a COROS that is down is not asked again and again.
import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import { localDay } from '@ia/core';

import type { HeardStore } from '../store/heard-store';
import type { CorosDeps } from './coros-account';
import { type SendProgram, type SendView, readSend, sendDue, sendOff, sendView, syncSend } from './coros-send';
import { sendWhen } from './send-when';
import { SEND_COPY as W } from './your-watch-model';

/**
 * What COROS last said, for the dot on the record screen (D359 Amendment 4). `asking`: nothing yet. `live`: it answered,
 * signed in, and holds the runs. `silent`: no answer. `out`: signed out. `refused`: it answered and did not take a change.
 */
export type SendLink = 'asking' | 'live' | 'silent' | 'out' | 'refused';

export interface SendShell {
  view: SendView;
  link: SendLink;
  /** Ask COROS now, and send what differs. Nothing while it is not on. */
  check: () => void;
  sending: boolean;
  failed: boolean;
  /** The athlete's tap: the runs go. */
  send: () => void;
  /** Take off COROS: the taps, or off at once where nothing is on COROS yet. */
  takeOff: () => void;
}
export const SendContext = createContext<SendShell>({ view: { kind: 'none' }, link: 'asking', check: () => {}, sending: false, failed: false, send: () => {}, takeOff: () => {} });

/** How often the phone is read for a changed day while the app is in front, for a change no write told of. */
export const SEND_LOOK_MS = 10 * 1000;
/** How long COROS has to answer the dot before it goes out. A later answer still lights it. */
export const SEND_LINK_MS = 8 * 1000;

/**
 * `program` hands back the active program as a launch does, `held` the one in hand without a launch, `shown` is
 * whether Profile or the record screen is shown: the row is read as it opens, and not before. `tab` is the tab shown: This Week
 * takes a program changed on another tab in hand as it opens.
 */
export function useCorosSend(o: { store: HeardStore; coros: CorosDeps | null; program: () => SendProgram | null; held: () => SendProgram | null; shown: boolean; tab: string; onTaps: () => void }): SendShell {
  const { store, coros, shown, tab } = o;
  const ref = useRef(o);
  ref.current = o;
  const [view, setView] = useState<SendView>({ kind: 'none' });
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [link, setLink] = useState<SendLink>('asking');
  const running = useRef(false), waits = useRef(false);
  // The held program is read, and COROS asked only for a day that differs from what it was sent.
  const changed = useRef<() => void>(() => {});
  const when = useMemo(() => sendWhen(() => changed.current(), () => running.current), []);
  const look = useCallback((): void => { if (coros && ref.current.shown) setView(sendView(store, ref.current.program(), localDay(new Date()))); }, [store, coros]);
  const run = useCallback((turnOn: boolean, anyway: boolean): void => {
    if (!coros || running.current) return;
    running.current = true;
    if (turnOn) { setSending(true); setFailed(false); }
    syncSend(coros, store, ref.current.program(), Date.now(), turnOn, anyway).then((end) => {
      waits.current = end.kind !== 'ok';
      setLink(end.kind === 'ok' || end.kind === 'other' ? 'live' : end.kind);
      if (!turnOn) return;
      if (end.kind === 'other') {
        Alert.alert(W.other, W.otherText(end.name), [{ text: W.otherKeep, style: 'cancel' }, { text: W.otherSend, onPress: () => run(true, true) }]);
      } else setFailed(end.kind !== 'ok');
    }, () => { waits.current = true; setLink('silent'); if (turnOn) setFailed(true); }).then(() => { running.current = false; setSending(false); look(); when.ended(); });
  }, [store, coros, look, when]);
  changed.current = (): void => { if (coros && !waits.current && !running.current && sendDue(store, ref.current.held(), Date.now())) run(false, false); };
  useEffect(() => {
    if (!coros) return;
    const front = (): void => { waits.current = false; if (readSend(store).on) run(false, false); };
    front();
    const app = AppState.addEventListener('change', (s) => { if (s === 'active') front(); else when.leaving(); });
    const deaf = store.heard(when.wrote);
    const every = setInterval(() => { if (AppState.currentState === 'active') changed.current(); }, SEND_LOOK_MS);
    return () => { app.remove(); deaf(); when.stop(); clearInterval(every); };
  }, [store, coros, run, when]);
  useEffect(() => { if (coros) when.soon(); }, [coros, when, tab]);
  useEffect(() => { look(); }, [look, shown]);
  const late = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (late.current) clearTimeout(late.current); }, []);
  const check = useCallback((): void => {
    if (!readSend(store).on) return;
    waits.current = false;
    run(false, false);
    if (late.current) clearTimeout(late.current);
    late.current = setTimeout(() => { if (running.current) setLink('silent'); }, SEND_LINK_MS);
  }, [store, run]);
  const send = useCallback((): void => run(true, false), [run]);
  const takeOff = useCallback((): void => {
    if (readSend(store).plans.length) ref.current.onTaps();
    else { sendOff(store); look(); }
  }, [store, look]);
  return useMemo(() => ({ view, link, check, sending, failed, send, takeOff }), [view, link, check, sending, failed, send, takeOff]);
}
