// The Your watch block on the Bugs tab (MIGRATION.md phase 4; D292 P-WATCHIMPORT item 5 with Amendment 3, the build
// cut in two): first among the rows, drawn as they are (bugs/rows.tsx: a label, a line, a button). Allow opens iOS's
// own Health sheet; once it is answered the block lists the last runs read and where each went.
// The words and what is listed are your-watch-model.ts. Allow and the read are the shell's (App.tsx), which holds the
// clock: this block asks for the sheet and is told whether Health opened it.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { Note, Opt, Row, Seg } from '../bugs/rows';
import { type Palette, TEXT } from '../theme';
import { readWatch } from './watch-store';
import { WATCH_COPY as W, watchBlock } from './your-watch-model';

export interface YourWatchProps {
  palette: Palette;
  store: StateStore;
  /** iOS has shown its Health sheet to this app on this phone; false, and the block offers Allow whatever the store holds. */
  asked: boolean;
  /** Allow: iOS's sheet, then the shell reads Health and listens for new workouts. False when Health refused the ask. */
  onAllow: () => Promise<boolean>;
  say: (text: string) => void;
}

export function YourWatch({ palette: p, store, asked, onAllow, say }: YourWatchProps) {
  const [busy, setBusy] = useState(false);
  const b = watchBlock(readWatch(store), asked);
  const allow = (): void => {
    if (busy) return;
    setBusy(true);
    onAllow().then((ok) => {
      setBusy(false);
      if (!ok) say(W.refused);
    }, () => setBusy(false));
  };
  return (
    <Row id="watch-row" label={W.label} palette={p}>
      <Note id="watch-note" palette={p}>{b.note}</Note>
      {b.runs.map((r) => (
        <View key={r.id} testID="watch-run" style={s.run}>
          <Text style={[s.head, { color: p.text }]}>{r.head}</Text>
          <Text style={[s.where, { color: p.muted }]}>{r.where}</Text>
        </View>
      ))}
      {b.allow && (
        <Seg>
          <Opt id="watch-allow" label={W.allow} disabled={busy} palette={p} onPress={allow} />
        </Seg>
      )}
    </Row>
  );
}

const s = StyleSheet.create({
  run: { gap: 1 },
  // A run's line in the body face at the note's size, its numbers in step; where it went as a note under it.
  head: { fontFamily: TEXT, fontSize: 13, fontVariant: ['tabular-nums'] },
  where: { fontFamily: TEXT, fontSize: 12, lineHeight: 18 },
});
