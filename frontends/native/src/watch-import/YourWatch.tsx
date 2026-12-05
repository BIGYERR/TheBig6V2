// The Your watch block on the Bugs tab (MIGRATION.md phase 4; D292 P-WATCHIMPORT item 5 with Amendment 3, the build
// cut in two): first among the rows, drawn as they are (bugs/rows.tsx: a label, a line, a button). Its one button
// opens the guided setup (WatchSetup.tsx): Set it up until the watch is set up, Open after. Under its line, the last
// runs read and where each went.
// The words and what is listed are your-watch-model.ts. The setup's cover and the last check are the shell's
// (App.tsx), reached through setup-context.ts.
import { useContext } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { StateStore } from '@ia/core/engine/state-store.ts';

import { Note, Opt, Row, Seg } from '../bugs/rows';
import { type Palette, TEXT } from '../theme';
import { SetupContext } from './setup-context';
import { readWatch } from './watch-store';
import { WATCH_COPY as W, watchBlock } from './your-watch-model';

export interface YourWatchProps {
  palette: Palette;
  store: StateStore;
  /** iOS has shown its Health sheet to this app on this phone; false, and the block reads not set up whatever the store holds. */
  asked: boolean;
}

export function YourWatch({ palette: p, store, asked }: YourWatchProps) {
  const setup = useContext(SetupContext);
  const b = watchBlock(readWatch(store), asked, setup.check);
  return (
    <Row id="watch-row" label={W.label} palette={p}>
      <Note id="watch-note" palette={p}>{b.note}</Note>
      {b.runs.map((r) => (
        <View key={r.id} testID="watch-run" style={s.run}>
          <Text style={[s.head, { color: p.text }]}>{r.head}</Text>
          <Text style={[s.where, { color: p.muted }]}>{r.where}</Text>
        </View>
      ))}
      <Seg>
        <Opt id="watch-open" label={b.button} palette={p} onPress={() => setup.open('bugs')} />
      </Seg>
    </Row>
  );
}

const s = StyleSheet.create({
  run: { gap: 1 },
  // A run's line in the body face at the note's size, its numbers in step; where it went as a note under it.
  head: { fontFamily: TEXT, fontSize: 13, fontVariant: ['tabular-nums'] },
  where: { fontFamily: TEXT, fontSize: 12, lineHeight: 18 },
});
