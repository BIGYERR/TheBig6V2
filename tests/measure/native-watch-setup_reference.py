"""The guided setup's preview as one page for WebKit, for the look's measure (tests/measure/native-watch-setup_look.md).

Today's app has no watch setup, so the beta's is read beside the preview (docs/design/watch-setup.html): its own
styles and its own script, taken from that file as they stand, with
  - the words corrected to the ruling's (D292 Amendment 3, its corrections of 2026-11-29, COROS alone): Settings,
    "the COROS app", the way back to Health's switch with the app named IA Next, one watch on the pick, and no Open
    the COROS app button;
  - the mockup's own chrome taken away (its heading, its notes and its controls), the phone drawn edge to edge with
    no frame and no entry motion;
  - the app's own face (Helvetica Neue, for which WebKit draws the preview's 600, 700 and 800 with its Bold);
  - the state read from the address: #screen=<week|bugs|intro|allow|send|result|check>&health=<found|other|none>
    &asked=<0|1>&connected=<0|1>&open=<0|1>&from=<week|bugs>&theme=<light|dark>.

usage: python3 native-watch-setup_reference.py <the preview's html> <out dir>   (writes ref.html there; serve the folder)
"""
import os
import sys

src = open(sys.argv[1], encoding='utf-8').read()
out = sys.argv[2]


def swap(text, old, new, times=1):
    assert text.count(old) == times, (text.count(old), old[:60])
    return text.replace(old, new)


# The words, corrected.
src = swap(src, "app:'COROS app', src:'COROS', path:['Profile','Setting','3rd Party Apps','Data Sync','Apple Health']",
           "app:'the COROS app', src:'COROS', path:['Profile','Settings','3rd Party Apps','Data Sync','Apple Health']")
src = swap(src, "on:['Workouts','Walking + Running Distance'], open:'Open the COROS app' }", "on:['Workouts','Walking + Running Distance'], open:'' }")
WAY = "Turned access off? Open Health. Tap your picture. Under Privacy, tap Apps, then IA Next. Turn on Workouts."
src = swap(src, "m:'Turned access off? Open Health. Tap your picture, then Apps, then The Asylum. Turn on Workouts.' };", "m:'" + WAY + "' };")
src = swap(src, "'We asked. We see no runs at all. If you turned access off, open Health, tap your picture, then Apps, then The Asylum.')",
           "'We asked. We see no runs at all. " + WAY + "')")
src = swap(src, "const pick = Object.keys(WATCH).map((k) =>", "const pick = ['coros'].map((k) =>")
# One run is "1 run"; the preview only ever shows six.

# The mockup's chrome away, the phone edge to edge, the app's face, no entry motion.
src = swap(src, '--sans:-apple-system,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif;', '--sans:"Helvetica Neue",sans-serif;')
src = swap(src, '</style>', """
body{padding:0}
.wrap{max-width:none;gap:0}
.wrap > h1,.wrap > .lede,.wrap > .ctl{display:none}
.phone{border-radius:0;box-shadow:none;min-height:100vh}
.p{animation:none !important}
</style>""")

# The state from the address.
src = swap(src, "draw();\n})();", """const want = new URLSearchParams(location.hash.slice(1));
for (const [k, v] of want) S[k] = (v === '1' || v === '0') && k !== 'screen' ? v === '1' : v;
if (S.theme !== 'auto') document.documentElement.setAttribute('data-theme', S.theme);
draw();
addEventListener('hashchange', () => location.reload());
})();""")

head = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'ref.html'), 'w', encoding='utf-8').write(head + src)
print('wrote', os.path.join(out, 'ref.html'))
