// Send to watch on the Your watch card, while signed in to COROS (P-SENDTOWATCH item 1, docs/design/send-to-watch.html):
// one button that sends the runs, or the line that says they are there and the way to take them off, and under it
// the card's two quiet pills. The words are your-watch-model.ts's sendRow, the work send-context.ts's.
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from '../press-feel/Pressable';

import { DISPLAY, type Palette, TEXT } from '../theme';
import { SEND_COPY, type SendRow as Row } from './your-watch-model';

export function SendRow({ palette: p, row, sending, onPress, onSetup, out, signing, onOut }: {
  palette: Palette; row: Row; sending: boolean; onPress: () => void; onSetup: () => void;
  /** COROS's own button's word: Sign out. */
  out: string; signing: boolean; onOut: () => void;
}) {
  const pill = (id: string, word: string, ink: boolean, off: boolean, press: () => void) => (
    <Pressable testID={id} accessibilityRole="button" disabled={off} onPress={press} style={({ pressed }) => [s.pill, ink ? { backgroundColor: p.accent, borderColor: p.accent } : { borderColor: p.muted }, pressed && s.sunk, off && s.sunk]}>
      <Text style={[s.word, { color: ink ? p.onInk : p.text }]}>{word}</Text>
    </Pressable>
  );
  return (
    <View testID="coros-row" style={[s.row, { borderTopColor: p.border2 }]}>
      {!!row.note && <Text testID="coros-note" accessibilityLiveRegion="polite" style={[s.note, { color: p.muted }]}>{row.note}</Text>}
      {!!row.on && (
        <View style={s.on}>
          <View style={[s.dot, { backgroundColor: p.green }]} />
          <Text testID="coros-sent" accessibilityLiveRegion="polite" style={[s.word, { color: p.text }]}>{row.on}</Text>
        </View>
      )}
      {pill('coros-send', row.button, row.ink, sending, onPress)}
      <View style={s.pills}>
        {pill('watch-open', SEND_COPY.setup, false, false, onSetup)}
        {pill('coros-button', out, false, signing, onOut)}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { gap: 8, marginTop: 4, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth },
  note: { fontFamily: TEXT, fontSize: 13, lineHeight: 18 },
  on: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  // The card's own pill (YourWatch.tsx go and quiet).
  pill: { alignSelf: 'flex-start', borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, paddingTop: 12.3, paddingBottom: 13.7, paddingHorizontal: 18 },
  word: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' },
  sunk: { transform: [{ scale: 0.98 }] },
});
