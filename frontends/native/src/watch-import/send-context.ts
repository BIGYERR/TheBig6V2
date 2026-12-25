// Send to watch as the shell holds it (P-SENDTOWATCH, docs/decisions/send-to-watch.md), and how Your watch reaches it.
//
// WHEN COROS IS LOOKED AT, once the athlete has turned it on: as the app opens and on each return to the front. While
// the app is in front the phone alone is read every few seconds for a day that differs from what was sent, whatever
// screen changed it, and COROS is asked only when one does. An answer that did not come, or a refusal, waits for the
// next return to the front, so a COROS that is down is not asked again and again.
import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import { localDay } from '@ia/core';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import type { CorosDeps } from './coros-account';
import { type SendProgram, type SendView, readSend, sendDue, sendOff, sendView, syncSend } from './coros-send';
import { SEND_COPY as W } from './your-watch-model';

export interface SendShell {
  view: SendView;
  sending: boolean;
  failed: boolean;
  /** The athlete's tap: the runs go. */
  send: () => void;
  /** Take off COROS: the taps, or off at once where nothing is on COROS yet. */
  takeOff: () => void;
}
export const SendContext = createContext<SendShell>({ view: { kind: 'none' }, sending: false, failed: false, send: () => {}, takeOff: () => {} });

/** How often the phone is read for a changed day while the app is in front. */
export const SEND_LOOK_MS = 10 * 1000;

/**
 * `program` hands back the active program as a launch does, `held` the one in hand without a launch, `shown` is
 * whether Profile is the tab shown: the row is read as it opens, and not before.
 */
export function useCorosSend(o: { store: StateStore; coros: CorosDeps | null; program: () => SendProgram | null; held: () => SendProgram | null; shown: boolean; onTaps: () => void }): SendShell {
  const { store, coros, shown } = o;
  const ref = useRef(o);
  ref.current = o;
  const [view, setView] = useState<SendView>({ kind: 'none' });
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const running = useRef(false), waits = useRef(false);
  const look = useCallback((): void => { if (coros && ref.current.shown) setView(sendView(store, ref.current.program(), localDay(new Date()))); }, [store, coros]);
  const run = useCallback((turnOn: boolean, anyway: boolean): void => {
    if (!coros || running.current) return;
    running.current = true;
    if (turnOn) { setSending(true); setFailed(false); }
    syncSend(coros, store, ref.current.program(), Date.now(), turnOn, anyway).then((end) => {
      waits.current = end.kind !== 'ok';
      if (!turnOn) return;
      if (end.kind === 'other') {
        Alert.alert(W.other, W.otherText(end.name), [{ text: W.otherKeep, style: 'cancel' }, { text: W.otherSend, onPress: () => run(true, true) }]);
      } else setFailed(end.kind !== 'ok');
    }, () => { waits.current = true; if (turnOn) setFailed(true); }).then(() => { running.current = false; setSending(false); look(); });
  }, [store, coros, look]);
  useEffect(() => {
    if (!coros) return;
    const front = (): void => { waits.current = false; if (readSend(store).on) run(false, false); };
    front();
    const app = AppState.addEventListener('change', (s) => { if (s === 'active') front(); });
    const every = setInterval(() => {
      if (AppState.currentState === 'active' && !waits.current && !running.current && sendDue(store, ref.current.held(), Date.now())) run(false, false);
    }, SEND_LOOK_MS);
    return () => { app.remove(); clearInterval(every); };
  }, [store, coros, run]);
  useEffect(() => { look(); }, [look, shown]);
  const send = useCallback((): void => run(true, false), [run]);
  const takeOff = useCallback((): void => {
    if (readSend(store).plans.length) ref.current.onTaps();
    else { sendOff(store); look(); }
  }, [store, look]);
  return useMemo(() => ({ view, sending, failed, send, takeOff }), [view, sending, failed, send, takeOff]);
}
