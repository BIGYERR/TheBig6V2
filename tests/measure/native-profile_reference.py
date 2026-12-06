"""The Profile page's mockup as one page for WebKit, for the look's measure (tests/measure/native-profile_look.md).

Today's app has no Profile page, so the beta's new parts are read beside the mockup (docs/design/profile-page.html,
layout A): its own styles and its own script, taken from that file as they stand, with
  - the Your watch card's words today's (D298, "the card keeps today's words"): no title, no dot, the one state
    line, "Not set up. Runs from your watch can fill your run cards by themselves." until set up, then
    "COROS through Apple Health. 6 runs found. Checked just now.";
  - the mockup's own chrome taken away (its heading, its notes, its controls and its list of moves), the phone drawn
    edge to edge with no frame and no entry motion;
  - the app's own face (Helvetica Neue, for which WebKit draws the mockup's 600, 700 and 800 with its Bold);
  - the state read from the address: #screen=<profile|settings>&watch=<none|set>&theme=<light|dark>.

The unchanged parts (the report, the rows, the build's label) are drawn by the mockup for the layout, not for their
sizes: those are today's, held by their own tests, and are not read against this page.

usage: python3 native-profile_reference.py <the mockup's html> <out dir>   (writes ref.html there; serve the folder)
"""
import os
import sys

src = open(sys.argv[1], encoding='utf-8').read()
out = sys.argv[2]


def swap(text, old, new, times=1):
    assert text.count(old) == times, (text.count(old), old[:60])
    return text.replace(old, new)


# The card's words, today's.
src = swap(src, """'<div class="card"><span class="lbl">Your watch</span><span class="t">Run with your watch</span>'
    + '<p class="n">Not set up. Runs from your watch can fill your run cards by themselves.</p><button class="btn">Set it up</button></div>';""",
           """'<div class="card"><span class="lbl">Your watch</span>'
    + '<p class="n">Not set up. Runs from your watch can fill your run cards by themselves.</p><button class="btn">Set it up</button></div>';""")
src = swap(src, """'<div class="card"><span class="lbl">Your watch</span><span class="state"><i class="dot on"></i>COROS through Apple Health</span>'
    + '<p class="n">6 runs found. Checked just now.</p><button class="btn">Open</button></div>';""",
           """'<div class="card"><span class="lbl">Your watch</span>'
    + '<p class="n">COROS through Apple Health. 6 runs found. Checked just now.</p><button class="btn">Open</button></div>';""")

# The mockup's chrome away, the phone edge to edge, the app's face, no entry motion.
src = swap(src, '--sans:-apple-system,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif;', '--sans:"Helvetica Neue",sans-serif;')
src = swap(src, '</style>', """
body{padding:0}
.wrap{max-width:none;gap:0}
.wrap > h1,.wrap > .lede,.wrap > .ctl,.wrap > .moves{display:none}
.phone{border-radius:0;box-shadow:none;min-height:100vh;max-width:none}
.body{animation:none !important}
</style>""")

# The state from the address.
src = swap(src, "draw();\n})();", """const want = new URLSearchParams(location.hash.slice(1));
for (const [k, v] of want) S[k] = v;
S.look = S.theme === 'dark' ? 'night' : S.theme === 'light' ? 'day' : 'auto';
draw();
addEventListener('hashchange', () => location.reload());
})();""")

head = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'ref.html'), 'w', encoding='utf-8').write(head + src)
print('wrote', os.path.join(out, 'ref.html'))
