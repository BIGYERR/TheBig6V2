// The Your watch card on the Profile page (MIGRATION.md phase 4; D292 P-WATCHIMPORT item 5 with Amendment 3; D298
// P-PROFILE item 2, the card keeping today's words): first on the page, a card as the one on This Week is drawn
// (WatchInvite.tsx: the surface ground, the label in small capitals, an ink pill). Its one button opens the guided
// setup (WatchSetup.tsx): Set it up until the watch is set up, Open after. Under its line, the last runs read and
// where each went.
// The words and what is listed are your-watch-model.ts. The setup's cover and the last check are the shell's
// (App.tsx), reached through setup-context.ts.
// With COROS the watch, a row under the runs signs in to COROS or out (D354, coros-account.ts); the Keychain holds
// whether it is signed in, so the row waits for its answer.
// Signed in with a program to send, Send to watch stands there (P-SENDTOWATCH, SendRow.tsx): its button is then the
// card's one ink pill, and what Open opens is a quiet one beside Sign out.
import { useContext, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from '../press-feel/Pressable';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { DISPLAY, type Palette, TEXT } from '../theme';
import { type CorosDeps, corosSignIn, corosSignOut, corosSignedIn } from './coros-account';
import { COROS_PHONE } from './coros-phone';
import { SendContext } from './send-context';
import { SendRow } from './SendRow';
import { SetupContext } from './setup-context';
import { readWatch } from './watch-store';
import { WATCH_COPY as W, corosRow, sendRow, watchBlock } from './your-watch-model';

export interface YourWatchProps {
  palette: Palette;
  store: StateStore;
  /** iOS has shown its Health sheet to this app on this phone; false, and the block reads not set up whatever the store holds. */
  asked: boolean;
  /** The phone's COROS account; the build's own by default, null with none. */
  coros?: CorosDeps | null;
}

export function YourWatch({ palette: p, store, asked, coros = COROS_PHONE }: YourWatchProps) {
  const setup = useContext(SetupContext);
  const sender = useContext(SendContext);
  const state = readWatch(store);
  const b = watchBlock(state, asked, setup.check);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const [signing, setSigning] = useState(false);
  useEffect(() => {
    let live = true;
    if (coros) corosSignedIn(coros).then((v) => { if (live) setSignedIn(v); }, () => { if (live) setSignedIn(false); });
    return () => { live = false; };
  }, [coros]);
  const row = corosRow(state, asked, !!coros, signedIn, failed);
  const send = row && row.does === 'out' ? sendRow(sender.view, sender.sending, sender.failed) : null;
  const press = (): void => {
    if (!coros || !row || signing) return;
    setSigning(true);
    const done = row.does === 'in'
      ? corosSignIn(coros).then((ok) => { setFailed(!ok); setSignedIn(ok); })
      : corosSignOut(coros).then(() => { setFailed(false); setSignedIn(false); });
    done.catch(() => { /* the row stays as it was */ }).then(() => setSigning(false));
  };
  return (
    <View testID="watch-row" accessibilityLabel={W.label} style={[s.card, { backgroundColor: p.surface }]}>
      <Text style={[s.over, { color: p.muted }]}>{W.label}</Text>
      <Text testID="watch-note" accessibilityLiveRegion="polite" style={[s.note, { color: p.muted }]}>{b.note}</Text>
      {b.runs.map((r) => (
        <View key={r.id} testID="watch-run" style={s.run}>
          <Text style={[s.head, { color: p.text }]}>{r.head}</Text>
          <Text style={[s.where, { color: p.muted }]}>{r.where}</Text>
        </View>
      ))}
      {send && row ? <SendRow palette={p} row={send} sending={sender.sending} onPress={send.does === 'send' ? sender.send : sender.takeOff} onSetup={() => setup.open('bugs')} out={row.button} signing={signing} onOut={press} /> : (<>
      <Pressable testID="watch-open" accessibilityRole="button" onPress={() => setup.open('bugs')} style={({ pressed }) => [s.go, { backgroundColor: p.accent }, pressed && s.sunk]}>
        <Text style={[s.goText, { color: p.onInk }]}>{b.button}</Text>
      </Pressable>
      {row && (
        <View testID="coros-row" style={s.coros}>
          {!!row.note && <Text testID="coros-note" accessibilityLiveRegion="polite" style={[s.note, { color: p.muted }]}>{row.note}</Text>}
          <Pressable testID="coros-button" accessibilityRole="button" disabled={signing} onPress={press} style={({ pressed }) => [s.quiet, { borderColor: p.muted }, (pressed || signing) && s.sunk]}>
            <Text style={[s.goText, { color: p.text }]}>{row.button}</Text>
          </Pressable>
        </View>
      )}
      </>)}
    </View>
  );
}

const s = StyleSheet.create({
  // .card (docs/design/profile-page.html): the surface ground, 22 round, 16 inside, 8 between its parts.
  card: { borderRadius: 22, padding: 16, gap: 8 },
  // .lbl: 11, bold, in capitals, 0.07em apart, as the card on This Week draws its own (WatchInvite.tsx).
  over: { fontFamily: DISPLAY, fontSize: 11, fontWeight: '700', letterSpacing: 0.77, textTransform: 'uppercase', paddingBottom: 1.7 },
  // .card .n: 13 on a line of 1.45, which WebKit lays at 18.
  note: { fontFamily: TEXT, fontSize: 13, lineHeight: 18 },
  // .btn: an ink pill at the left, 12 above and below its word, 18 at its sides, 15 bold. WebKit lays the word's
  // line at 20 where iOS draws it 18, most of the difference under the word: the pill is 44 high in both.
  go: { alignSelf: 'flex-start', borderRadius: 999, paddingTop: 12.3, paddingBottom: 13.7, paddingHorizontal: 18 },
  goText: { fontFamily: DISPLAY, fontSize: 15, fontWeight: '700' },
  sunk: { transform: [{ scale: 0.98 }] },
  // The COROS row: its line, then a quiet pill, the ink pill's size with a hairline in place of the ink.
  coros: { gap: 8, paddingTop: 4 },
  quiet: { alignSelf: 'flex-start', borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, paddingTop: 12.3, paddingBottom: 13.7, paddingHorizontal: 18 },
  run: { gap: 1 },
  // A run's line in the body face at the note's size, its numbers in step; where it went as a note under it.
  head: { fontFamily: TEXT, fontSize: 13, fontVariant: ['tabular-nums'] },
  where: { fontFamily: TEXT, fontSize: 12, lineHeight: 18 },
});
