// Which flows one of CI's Macs runs (maestro/run.mjs --shard <i>/<n>). The flows are dealt out in turn from their
// sorted names, so every flow runs on exactly one Mac whatever is added or renamed, and no list is kept by hand.

/**
 * The flows of shard `i` of `n` ("1/2"): every nth name from the sorted list, starting at the ith.
 * A spec that is not `i/n` with 1 <= i <= n, or a split that would leave this shard empty, is refused.
 * @param {string[]} names
 * @param {string} spec
 */
export function shardOf(names, spec) {
  const m = /^([1-9][0-9]*)\/([1-9][0-9]*)$/.exec(spec);
  if (!m) throw new Error('a shard is named <i>/<n>, as in 1/2; got "' + spec + '"');
  const [i, n] = [Number(m[1]), Number(m[2])];
  if (i > n) throw new Error('shard ' + spec + ': there is no shard ' + i + ' of ' + n);
  const mine = [...names].sort().filter((_, at) => at % n === i - 1);
  if (!mine.length) throw new Error('shard ' + spec + ' holds no flow: ' + names.length + ' flows cannot fill ' + n + ' shards');
  return mine;
}
