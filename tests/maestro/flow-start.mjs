// The state a Maestro flow starts from, named on its first line (maestro/run.mjs).

/** `empty` or `seeded`, from a flow's first line; anything else is refused. */
export function startOf(text) {
  const m = /^# start: (empty|seeded)\s*$/.exec(text.split('\n')[0] || '');
  if (!m) throw new Error('a flow names its start on its first line: # start: empty or # start: seeded');
  return m[1];
}
