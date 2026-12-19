// A failed flow's second try (tests/maestro/run.mjs; Mario, Post-v1.4.1).
//
// CI's simulator can freeze for 20 seconds and more on a slow Mac: a tap that took 22 s to return (pipeline run
// 49953498952), a fetch of the screen that took 24.4 s while the screen stood drawn (run 50433117955). A step's wait
// runs out inside the freeze and the flow goes red with nothing wrong in the app: two of the ten runs that ran the
// flows, both on `first-program`. So a flow that fails is run once more from its own fresh start. A flow that fails
// both tries is red, as a broken app or a broken flow is on every try. A flow that needed its second try is never
// silent: the runner prints a warning GitHub shows on the run, naming the flow and why its first try failed, and
// keeps the first try's result beside the second's.

/**
 * Runs a flow, and once more when it fails. `run(n)` runs try `n` (1 or 2) and answers `{ ok, reason }`; `between`
 * is called once, with the first try's answer, before the second starts.
 * @param {(n: number) => { ok: boolean, reason: string }} run
 * @param {(first: { ok: boolean, reason: string }) => void} [between]
 * @returns {{ ok: boolean, tries: number, first: string | null }} `first` is why the first try failed, when it did
 */
export function twice(run, between = () => {}) {
  const first = run(1);
  if (first.ok) return { ok: true, tries: 1, first: null };
  between(first);
  const second = run(2);
  return { ok: second.ok === true, tries: 2, first: first.reason };
}

/**
 * Why a flow failed, from its JUnit result as Maestro writes it: the text of its first `<failure>`, on one line.
 * @param {string | null} junit
 */
export function reasonOf(junit) {
  if (junit === null) return 'Maestro wrote no result';
  const m = /<failure[^>]*>([\s\S]*?)<\/failure>/.exec(junit);
  if (!m) return 'the result names no failure';
  return m[1].replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim().slice(0, 300);
}

/**
 * The line GitHub turns into a warning on the run's page, for a flow that passed only on its second try. A workflow
 * command ends at its line's end and reads `%`, a return and a line feed as data only when they are escaped.
 * @param {string} tag the flow's name
 * @param {string} reason why its first try failed
 */
export function warningOf(tag, reason) {
  const data = (tag + ' failed its first try and passed its second. First try: ' + reason)
    .replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
  return '::warning title=A Maestro flow needed its second try::' + data;
}
