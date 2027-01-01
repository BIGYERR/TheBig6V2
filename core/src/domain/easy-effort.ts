/** A run's card, as far as the question reads it. */
export interface EffortCard { type?: string; subtype?: string; detail?: string; isNRC?: boolean; dose?: { cap?: number; feel?: true } | null }

/**
 * Which runs go by effort under a limit, with no pace to aim for (P-EASYEFFORT, docs/decisions/easy-effort.md): a race
 * program's recovery runs, its long runs before race day, and the easy run an injury leaves in a run's place. The dose
 * keeps its `tgt`, which the engine and the stored days read; a screen asks here before it names one.
 * `finish` is the long run whose last miles are at race pace: its limit is on the whole run's average.
 * An NSW run carries a target and a limit too, and is not one of these.
 * `feel` is an easy run past a 12:00 mile, on any program (P-SLOWMILE, docs/decisions/pace-chart.md): no limit either.
 */
export function runEffort(c: EffortCard | null | undefined): 'easy' | 'finish' | 'feel' | null {
  if (c && c.type === 'run' && c.dose && c.dose.feel) return 'feel';
  if (!c || c.type !== 'run' || !c.isNRC || !(Number(c.dose && c.dose.cap) > 0)) return null;
  const kind = String(c.subtype || '');
  if (!/^(Recovery Run|Long Run|Easy Run)/.test(kind) || /RACE DAY|TIME TRIAL/.test(kind)) return null;
  return /^Long Run/.test(kind) && /miles easy, then the last /.test(String(c.detail || '')) ? 'finish' : 'easy';
}
