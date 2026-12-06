"""Two screenshots' text bands side by side, for the guided setup's look (tests/measure/native-watch-setup_look.md):
the top and height of each band and the gap from the band before, in points, with the difference of each gap.

A row is ink where two neighbouring pixels differ sharply, so the glow behind a screen's top (a slow gradient) is
not read as a band, as native-run-recorder_bands.py would read it. Each picture is read from its own first line
down (the reference stands lower, under Safari's bar) and up to its own last line (Safari's bar is left out).

usage: native-watch-setup_bands.py <beta png> <reference png> <x0> <x1> <beta from> <reference from> [beta to] [reference to]
       (x and the from and to lines in points, of a screen 402 points wide)
"""
import sys
from PIL import Image


def bands(path, x0, x1, top, bottom):
    im = Image.open(path).convert('RGB')
    W, H = im.size
    s = W / 402.0
    px = im.load()
    a, b = int(x0 * s), int(x1 * s)
    ink = []
    for y in range(H):
        row = [px[x, y] for x in range(a, b)]
        ink.append(any(abs(p[0] - q[0]) + abs(p[1] - q[1]) + abs(p[2] - q[2]) > 60 for p, q in zip(row, row[2:])))
    out, start = [], None
    for y, on in enumerate(ink + [False]):
        if on and start is None:
            start = y
        elif not on and start is not None:
            if y - start >= 3:
                out.append((start / s, y / s))
            start = None
    return [b for b in out if b[0] >= top and b[1] <= bottom]


x0, x1 = float(sys.argv[3]), float(sys.argv[4])
mine = bands(sys.argv[1], x0, x1, float(sys.argv[5]), float(sys.argv[7]) if len(sys.argv) > 7 else 874)
theirs = bands(sys.argv[2], x0, x1, float(sys.argv[6]), float(sys.argv[8]) if len(sys.argv) > 8 else 874)
print('  #   beta top  (tall)  gap |  ref top  (tall)  gap |  gap diff  tall diff')
worst = 0.0
for i in range(max(len(mine), len(theirs))):
    m = mine[i] if i < len(mine) else None
    t = theirs[i] if i < len(theirs) else None
    mg = m[0] - mine[i - 1][1] if m and i else 0
    tg = t[0] - theirs[i - 1][1] if t and i else 0
    if m and t:
        d = tg - mg
        dh = (t[1] - t[0]) - (m[1] - m[0])
        worst = max(worst, abs(d), abs(dh))
        print('%3d  %8.1f %7.1f %5.1f | %8.1f %7.1f %5.1f | %8.1f %9.1f' % (i, m[0], m[1] - m[0], mg, t[0], t[1] - t[0], tg, d, dh))
    else:
        b = m or t
        print('%3d  %s %8.1f %7.1f' % (i, 'beta only' if m else 'ref only ', b[0], b[1] - b[0]))
print('worst gap or height difference: %.1f pt' % worst)
