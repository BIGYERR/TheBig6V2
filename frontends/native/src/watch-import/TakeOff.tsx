// Take off COROS (P-SENDTOWATCH item 8, docs/design/send-to-watch.html): the taps that exit the plan in the COROS app,
// and the way there. The app sees the plan gone on its next return to the front.
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Pressable } from '../press-feel/Pressable';

import { SheetFrame } from '../program-list/SheetFrame';
import { DISPLAY, type Palette } from '../theme';
import { TAKE_OFF_TAPS, SEND_COPY as W } from './your-watch-model';

/** The COROS app by its own scheme, or its App Store page, whose button opens it, where that scheme is not answered. */
export const openCoros = (): void => { Linking.openURL('coros://').catch(() => Linking.openURL('https://apps.apple.com/app/id1277625343')).catch(() => { /* neither: the taps stay on screen */ }); };

export function TakeOff({ palette: p, calm, onClose }: { palette: Palette; calm: boolean; onClose: () => void }) {
  return (
    <SheetFrame id="take-off" palette={p} calm={calm} onClose={onClose}>
      {(leave) => (<>
        <Text accessibilityRole="header" style={[s.title, { color: p.text }]}>{W.takeOff}</Text>
        {TAKE_OFF_TAPS.map((t, i) => (
          <View key={t} testID="take-off-tap" style={s.tap}>
            <View style={[s.n, { backgroundColor: p.surface }]}><Text style={[s.nText, { color: p.text }]}>{i + 1}</Text></View>
            <Text style={[s.words, { color: p.text }]}>{t}</Text>
          </View>
        ))}
        <Pressable testID="take-off-open" accessibilityRole="button" onPress={() => { openCoros(); leave(); }} style={({ pressed }) => [s.go, { backgroundColor: p.accent }, pressed && s.sunk]}>
          <Text style={[s.goText, { color: p.onInk }]}>{W.openCoros}</Text>
        </Pressable>
      </>)}
    </SheetFrame>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: DISPLAY, fontSize: 24, fontWeight: '700', marginBottom: 18 },
  tap: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  n: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  nText: { fontFamily: DISPLAY, fontSize: 12, fontWeight: '700' },
  words: { fontFamily: DISPLAY, fontSize: 16, fontWeight: '500', flexShrink: 1 },
  go: { borderRadius: 999, paddingVertical: 14, alignItems: 'center', marginTop: 22 },
  sunk: { transform: [{ scale: 0.98 }] },
  goText: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' },
});
