// The card on This Week that leads to the guided setup (MIGRATION.md phase 4; D292 Amendment 3 item 1,
// docs/decisions/watch-import.md): above the day's cards while no watch is set up. Set it up opens the cover; Not
// now hides the card for good, and Your watch on Bugs is the way in after. The words and when it stands are
// watch-setup-model.ts; the shell (App.tsx) provides the rest through setup-context.ts, so This Week hands it nothing
// but its palette and its store. The shapes are the preview's (docs/design/watch-setup.html .invite).
import { useContext } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from '../press-feel/Pressable';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { DISPLAY, type Palette, TEXT } from '../theme';
import { SetupContext } from './setup-context';
import { readWatch } from './watch-store';
import { SETUP_COPY, inviteShows } from './watch-setup-model';

const C = SETUP_COPY.card;

export function WatchInvite({ palette: p, store }: { palette: Palette; store: StateStore }) {
  const setup = useContext(SetupContext);
  if (!inviteShows(setup.health, readWatch(store).since, setup.asked, setup.hidden)) return null;
  return (
    <View testID="watch-invite" style={[s.card, { backgroundColor: p.surface }]}>
      <Text style={[s.over, { color: p.muted }]}>{C.over}</Text>
      <Text accessibilityRole="header" style={[s.title, { color: p.text }]}>{C.title}</Text>
      <Text style={[s.line, { color: p.muted }]}>{C.line}</Text>
      <View style={s.row}>
        <Pressable testID="watch-invite-go" accessibilityRole="button" onPress={() => setup.open('week')} style={({ pressed }) => [s.go, { backgroundColor: p.accent }, pressed && s.sunk]}>
          <Text style={[s.goText, { color: p.onInk }]}>{C.go}</Text>
        </Pressable>
        <Pressable testID="watch-invite-no" accessibilityRole="button" onPress={setup.hide} hitSlop={6} style={s.no}>
          <Text style={[s.noText, { color: p.muted }]}>{C.no}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  // .invite: the day cards' own inset (This Week's days stand 16 from each side), 22 round, 16 inside, 8 between.
  card: { marginHorizontal: 16, marginTop: 14, borderRadius: 22, padding: 16, gap: 8 },
  // .lbl: 11, bold, in capitals, 0.07em apart.
  // WebKit lays a line of this face taller than iOS draws it, most of it under the words: each line carries the
  // difference as padding (tests/measure/native-watch-setup_look.md).
  over: { fontFamily: DISPLAY, fontSize: 11, fontWeight: '700', letterSpacing: 0.77, textTransform: 'uppercase', paddingBottom: 1.7 },
  title: { fontFamily: DISPLAY, fontSize: 18, fontWeight: '700', paddingTop: 0.7, paddingBottom: 1 },
  // .sub.m: 14 on a line of 1.45, which WebKit lays at 20.
  line: { fontFamily: TEXT, fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  // .btn.ink.small: a pill, 10 by 14 inside, 14 bold.
  go: { borderRadius: 999, paddingTop: 11, paddingBottom: 12, paddingHorizontal: 14 },
  goText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700' },
  // .link: 14, 6 around its words.
  no: { padding: 6 },
  noText: { fontFamily: DISPLAY, fontSize: 14, fontWeight: '700' },
  sunk: { transform: [{ scale: 0.98 }] },
});
