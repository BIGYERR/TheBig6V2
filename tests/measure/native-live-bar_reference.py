"""THE MOCKUP's live bar (Above tabs, Quiet) as static pages for WebKit, one per state, for the look's measure
(tests/measure/native-live-bar_look.md).

Today's app has no live bar, so the beta's is read beside the board's own markup
(https://claude.ai/artifact/1km7jKQuQTDrdVQ71roHaH, AllTogether, the Live bar demo): the bar's rule (.livebar), its
dot (.pulse), its button and its two halves are typed here from the board, part for part, with each state's words
filled in by hand as the beta draws them. It is drawn in the app's own face (Helvetica Neue, for which WebKit draws
the board's 600, 700 and 800 with its Bold), at the place and width D272 Amendment 4 gives the beta's bar: 12 from
the screen's edges, on a page 402 wide. The bar stands 300 down the page, since Safari's own bars cover a screen's
foot; what is read is where each part stands inside the bar.

The board is drawn at night in its own greys (#262626 on #0B0B0B). The day pages draw the same markup on the Track
look's day ground with the tab bar's day ground and ink, to read the same places by day.

usage: python3 native-live-bar_reference.py <out dir>     (writes ref-<look>-<state>.html there; serve the folder)
       python3 native-live-bar_reference.py <out dir> <state> <Recording|Paused> <name> <time>
       (one state more, in both looks, with the words the simulator showed)
"""
import os
import sys

ACCENT = '#E2622B'
CSS = """
html,body{margin:0}
body{font-family:'Helvetica Neue',sans-serif}
.livebar{width:100%;border:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 14px 0 18px;box-sizing:border-box;font-family:inherit;font-size:15px;cursor:pointer}
.pulse{display:inline-block;width:9px;height:9px;border-radius:50%}
"""

LOOKS = {
    # The board's own: Quiet, at night.
    'night': {'page': '#0B0B0B', 'bar': '#262626', 'ink': '#FFFFFF', 'sub': '#8E8E8E', 'dot': ACCENT, 'shadow': '0 10px 30px rgba(0,0,0,0.35)'},
    # The same markup in the Track look's day tokens (bg, nav, text, muted, signal).
    'day': {'page': '#F3F3F1', 'bar': 'rgba(255,255,255,0.92)', 'ink': '#111111', 'sub': '#6E6E6A', 'dot': '#CF4E1A', 'shadow': '0 10px 30px rgba(0,0,0,0.18)'},
}

STATES = {
    'recording': {'paused': False, 'word': 'Recording', 'name': 'Recovery Run', 'time': '12:34'},
    'paused': {'paused': True, 'word': 'Paused', 'name': 'Recovery Run', 'time': '12:34'},
    'hour': {'paused': False, 'word': 'Recording', 'name': 'Long Run', 'time': '1:02:05'},
    'long': {'paused': False, 'word': 'Recording', 'name': 'Recovery Run With A Very Long Name Indeed', 'time': '1:02:05'},
}


def page(look, state):
    c, s = LOOKS[look], STATES[state]
    mark = ('<svg width="9" height="11" viewBox="0 0 9 11" aria-hidden="true"><rect x="0" y="0" width="3" height="11" rx="1" fill="%s"></rect><rect x="6" y="0" width="3" height="11" rx="1" fill="%s"></rect></svg>' % (c['sub'], c['sub'])
            if s['paused'] else '<span class="pulse" style="background: %s"></span>' % c['dot'])
    bar = (
        '<button type="button" class="livebar" style="height: 52px; border-radius: 26px; background: %s; color: %s; box-shadow: %s">'
        '<span style="display: flex; align-items: center; gap: 10px; min-width: 0">%s'
        '<span style="font-weight: 700; white-space: nowrap">%s</span>'
        '<span style="font-weight: 600; color: %s; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">%s</span>'
        '</span>'
        '<span style="display: flex; align-items: center; gap: 6px; flex-shrink: 0">'
        '<span style="font-size: 17px; font-weight: 800; font-variant-numeric: tabular-nums">%s</span>'
        '<svg width="8" height="13" viewBox="0 0 8 13" fill="none" stroke="%s" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 1.5l5 5-5 5"></path></svg>'
        '</span></button>'
    ) % (c['bar'], c['ink'], c['shadow'], mark, s['word'], c['sub'], s['name'], s['time'], c['sub'])
    return (
        '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">'
        '<style>%s</style></head><body style="background: %s; min-height: 900px">'
        '<div style="position: absolute; top: 300px; left: 12px; right: 12px">%s</div>'
        '</body></html>'
    ) % (CSS, c['page'], bar)


out = sys.argv[1]
# A state the simulator showed, to read the two bars with the same words: <state> <Recording|Paused> <name> <time>.
if len(sys.argv) > 5:
    STATES = {sys.argv[2]: {'paused': sys.argv[3] == 'Paused', 'word': sys.argv[3], 'name': sys.argv[4], 'time': sys.argv[5]}}
os.makedirs(out, exist_ok=True)
for look in LOOKS:
    for state in STATES:
        with open(os.path.join(out, 'ref-%s-%s.html' % (look, state)), 'w', encoding='utf-8') as f:
            f.write(page(look, state))
        print('ref-%s-%s.html' % (look, state))
