// The record screen's pop-ups for Send to watch (D359 Amendment 4, docs/design/send-to-watch-record.html): `ask` signs in to
// COROS and sends, `done` says where the runs are, `menu` is what a tap on the dot opens. One card from the bottom of the
// screen over a scrim; a tap on the scrim closes it. Under Reduce Motion it comes and goes at once.
import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '../press-feel/Pressable';
import { DISPLAY, type Palette, TEXT } from '../theme';
import { corosSignIn } from './coros-account';
import { openCorosWith } from './coros-app';
import { COROS_PHONE } from './coros-phone';
import { SendContext } from './send-context';
import { SEND_COPY as W, WATCH_COPY } from './your-watch-model';

export type SendPop = 'ask' | 'done' | 'menu';

export function SendSheet({ palette: p, pop, calm, onClose }: { palette: Palette; pop: SendPop; calm: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const sender = useContext(SendContext);
  const [signing, setSigning] = useState(false);
  const [failed, setFailed] = useState(false);
  const v = useRef(new Animated.Value(calm ? 1 : 0)).current;
  const leaving = useRef(false), here = useRef(true);
  useEffect(() => {
    here.current = true;
    if (!calm) Animated.timing(v, { toValue: 1, duration: 320, easing: Easing.bezier(0.32, 0.72, 0, 1), useNativeDriver: true }).start();
    return () => { here.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const leave = (then?: () => void): void => {
    if (leaving.current) return;
    leaving.current = true;
    const gone = (): void => { onClose(); if (then) then(); };
    if (calm) { gone(); return; }
    Animated.timing(v, { toValue: 0, duration: 240, easing: Easing.bezier(0.32, 0.72, 0, 1), useNativeDriver: true }).start(gone);
  };
  const signIn = (): void => {
    if (!COROS_PHONE || signing) return;
    setSigning(true); setFailed(false);
    corosSignIn(COROS_PHONE).catch(() => false).then((ok) => {
      if (!here.current) return;
      setSigning(false);
      if (ok) leave(sender.send); else setFailed(true);
    });
  };
  const toCoros = (): void => { void openCorosWith((url) => Linking.openURL(url)); leave(); };
  const title = pop === 'ask' ? W.askTitle : pop === 'done' ? W.doneTitle : W.sent;
  const text = pop === 'ask' ? (failed ? WATCH_COPY.corosFailed : W.askText) : pop === 'done' ? W.doneText : '';
  const button = (id: string, word: string, look: 'ink' | 'line' | 'bare', press: () => void) => (
    <Pressable testID={'send-pop-' + id} accessibilityRole="button" disabled={signing} onPress={press}
      style={({ pressed }) => [s.button, look === 'ink' && { backgroundColor: p.accent }, look === 'line' && { borderWidth: 1.5, borderColor: p.border2 }, look === 'bare' && s.bare, (pressed || signing) && s.sunk]}>
      <Text style={[s.word, { color: look === 'ink' ? p.onInk : look === 'bare' ? p.muted : p.text }]}>{word}</Text>
    </Pressable>
  );
  return (
    <View testID="send-pop" accessibilityViewIsModal style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)', opacity: v }]}>
        <Pressable testID="send-pop-scrim" accessibilityLabel={W.close} disabled={signing} onPress={() => leave()} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[s.sheet, { backgroundColor: p.bg, paddingBottom: Math.max(24, insets.bottom + 8), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) }] }]}>
        <Text testID="send-pop-title" accessibilityRole="header" style={[s.title, { color: p.text }]}>{title}</Text>
        {!!text && <Text testID="send-pop-text" accessibilityLiveRegion="polite" style={[s.text, { color: p.muted }]}>{text}</Text>}
        {pop === 'ask' && <>{button('sign-in', WATCH_COPY.coros, 'ink', signIn)}{button('close', W.notNow, 'bare', () => leave())}</>}
        {pop === 'done' && <>{button('close', W.done, 'ink', () => leave())}{button('open', W.openCoros, 'line', toCoros)}</>}
        {pop === 'menu' && <>{button('open', W.openCoros, 'ink', toCoros)}{button('take-off', W.takeOff, 'line', () => leave(sender.takeOff))}{button('close', W.close, 'bare', () => leave())}</>}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 26, paddingHorizontal: 20, gap: 12 },
  title: { fontFamily: DISPLAY, fontSize: 28, fontWeight: '700', letterSpacing: -0.98, lineHeight: 31 },
  text: { fontFamily: TEXT, fontSize: 16, lineHeight: 22, marginBottom: 8 },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  bare: { height: 44 },
  sunk: { opacity: 0.55 },
  word: { fontFamily: DISPLAY, fontSize: 17, fontWeight: '700' },
});
