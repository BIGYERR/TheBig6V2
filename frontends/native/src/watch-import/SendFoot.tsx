// Send to watch on the record screen (D359 Amendment 4, docs/design/send-to-watch-record.html), under Start and gone once
// a run goes: the button that sends the runs, then the dot that says how COROS answers. What stands there is
// your-watch-model.ts's sendFoot; the asking and the sending are send-context.ts's.
// COROS is asked as this stands on the screen and each minute after, while the app is in front.
import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { Pressable } from '../press-feel/Pressable';
import { DISPLAY, type Palette, TEXT } from '../theme';
import { corosSignIn, corosSignedIn } from './coros-account';
import { COROS_PHONE } from './coros-phone';
import { SendContext } from './send-context';
import type { SendPop } from './SendSheet';
import { SetupContext } from './setup-context';
import { readWatch } from './watch-store';
import { corosWatch, sendFoot } from './your-watch-model';

/** How often COROS is asked while the dot is on the screen. */
export const SEND_BEAT_MS = 60 * 1000;

export function SendFoot({ palette: p, store, calm, onPop }: { palette: Palette; store: StateStore; calm: boolean; onPop: (pop: SendPop) => void }) {
  const sender = useContext(SendContext), setup = useContext(SetupContext);
  const [signing, setSigning] = useState(false);
  const mine = !!COROS_PHONE && corosWatch(readWatch(store), setup.asked);
  const { check } = sender;
  useEffect(() => {
    if (!mine) return;
    check();
    const every = setInterval(() => { if (AppState.currentState === 'active') check(); }, SEND_BEAT_MS);
    return () => clearInterval(every);
  }, [mine, check]);
  // The runs went on a tap from this screen: one pop-up says where they are.
  const was = useRef(sender.sending);
  useEffect(() => {
    if (was.current && !sender.sending && !sender.failed && sender.view.kind === 'on') onPop('done');
    was.current = sender.sending;
  }, [sender.sending, sender.failed, sender.view.kind, onPop]);

  const f = mine ? sendFoot(sender.view, sender.link, sender.sending, sender.failed) : null;
  if (!f || !COROS_PHONE) return null;
  const coros = COROS_PHONE;
  const press = (): void => {
    if (f.does === 'menu') onPop('menu');
    else if (f.does === 'takeOff') sender.takeOff();
    else if (f.does === 'signIn') {
      setSigning(true);
      corosSignIn(coros).then((ok) => { if (ok) check(); }, () => { /* it stays red */ }).then(() => setSigning(false));
    } else corosSignedIn(coros).then((yes) => { if (yes) sender.send(); else onPop('ask'); }, () => onPop('ask'));
  };
  const off = sender.sending || signing;
  return (
    <View>
      {!!f.note && <Text testID="rec-send-note" accessibilityLiveRegion="polite" style={[s.note, { color: p.muted }]}>{f.note}</Text>}
      <Pressable testID="rec-send" accessibilityRole="button" disabled={off} onPress={press}
        style={({ pressed }) => [s.row, f.look === 'button' && [s.pill, { borderColor: p.border2 }], f.look === 'warn' && [s.pill, { borderColor: p.red }], (pressed || off) && s.sunk]}>
        {f.look === 'button' && <Watch color={p.text} />}
        {f.dot && <Dot kind={f.dot} palette={p} calm={calm} />}
        <Text testID="rec-send-word" accessibilityLiveRegion="polite" style={[s.word, { color: f.dot === 'ring' ? p.muted : p.text }]}>{f.word}</Text>
      </Pressable>
    </View>
  );
}

/** The dot: a green one sends a ring out of itself every 1.8 s, held still under Reduce Motion. */
function Dot({ kind, palette: p, calm }: { kind: 'beat' | 'ring' | 'red' | 'gray'; palette: Palette; calm: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  const beats = kind === 'beat' && !calm;
  useEffect(() => {
    if (!beats) return;
    v.setValue(0);
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1800, easing: Easing.out(Easing.ease), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [v, beats]);
  const halo = calm ? { opacity: 0.25, transform: [{ scale: 1.8 }] }
    : { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.65, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 3] }) }] };
  return (
    <View testID={'rec-send-' + kind} style={s.dot}>
      {kind === 'beat' && <Animated.View style={[s.fill, { backgroundColor: p.green }, halo]} />}
      <View style={[s.fill, kind === 'ring' ? { borderWidth: 2, borderColor: p.muted } : { backgroundColor: kind === 'beat' ? p.green : kind === 'red' ? p.red : p.border2 }]} />
    </View>
  );
}

function Watch({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={12} cy={12} r={6.5} />
      <Path d="M9 6l.6-3.5h4.8L15 6M9 18l.6 3.5h4.8L15 18M12 9.5V12l1.6 1.2" />
    </Svg>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 11, minHeight: 48, marginTop: 10 },
  pill: { borderWidth: 1.5, borderRadius: 999 },
  sunk: { opacity: 0.55 },
  word: { fontFamily: DISPLAY, fontSize: 16, fontWeight: '700' },
  note: { fontFamily: TEXT, fontSize: 13, lineHeight: 18, textAlign: 'center', marginTop: 10 },
  dot: { width: 10, height: 10 },
  fill: { position: 'absolute', top: 0, left: 0, width: 10, height: 10, borderRadius: 5 },
});
