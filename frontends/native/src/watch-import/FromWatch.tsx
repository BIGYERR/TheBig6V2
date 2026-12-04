// From your watch (MIGRATION.md phase 4; D292 P-WATCHIMPORT item 5, docs/decisions/watch-import.md): the quiet line
// under a run card's done row while the entry's run fields are still the ones a watch's run wrote. The shell tells
// every screen which days those are through one context; an edit by hand changes a field, and the line goes at the
// next draw. The words and the size are the setup preview's (docs/design/watch-setup.html: 12, muted).
import { createContext, useContext } from 'react';
import { StyleSheet, Text } from 'react-native';

import { type Palette, TEXT } from '../theme';
import { FROM_WATCH } from './your-watch-model';

/** What the shell tells every screen: whether a day of the program in hand still shows a watch's numbers. */
export interface WatchShell { shows: (week: number, key: string) => boolean }
export const WatchContext = createContext<WatchShell>({ shows: () => false });

/** The line, under the done row of the run card of that day. Nothing where the day's numbers are not a watch's. */
export function FromWatch({ week, dayKey, palette: p }: { week: number; dayKey: string; palette: Palette }) {
  if (!useContext(WatchContext).shows(week, dayKey)) return null;
  return <Text testID="week-from-watch" style={[s.line, { color: p.muted }]}>{FROM_WATCH}</Text>;
}

const s = StyleSheet.create({
  // Under the done row, in line with its words: the row's 14 inside, its check of 20 and the 12 between them.
  line: { fontFamily: TEXT, fontSize: 12, paddingLeft: 46, marginTop: -2 },
});
