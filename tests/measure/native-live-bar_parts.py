"""Where each part of a live bar stands inside the bar, read from a screenshot's pixels, for the look's measure
(tests/measure/native-live-bar_look.md).

The bar is found between two rows of the screenshot (points from its top) whose middle lies inside it: its ground is
the commonest colour of the rows about that middle, and its box the rows and columns that ground fills, with the
edge the caller names added on every side (the beta's bar has an edge of 1 point inside its box, as the tab bar has;
the board's has none). Inside it every run of ink is a part, left to right: the dot or the pause mark, the state
word, the run's name, the time, the chevron. Each part is printed in points from the bar's own left and top (and
from its right edge), so a bar drawn by WebKit and one drawn by the beta are read on one ruler wherever they stand
on the screen, by day or by night, shadow or none.

usage: python3 native-live-bar_parts.py <png> <top pt> <bottom pt> <edge pt> [<png> <top pt> <bottom pt> <edge pt>]
       (one bar: its box and its parts; two: both, and each part's differences)
"""
import sys
from collections import Counter
from PIL import Image


def near(a, b, tol):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]) <= tol


def read(path, top, bottom, edge):
    im = Image.open(path).convert('RGB')
    W, H = im.size
    s = W / 402.0
    px = im.load()
    y0, y1 = int(top * s), min(H, int(bottom * s))
    yc = (y0 + y1) // 2
    xa, xb = int(60 * s), int(342 * s)
    ground = Counter(px[x, y] for y in range(yc - int(5 * s), yc + int(5 * s), 2) for x in range(xa, xb, 3)).most_common(1)[0][0]

    # The bar's rows: out from the middle, those the ground fills from 60 to 342 points across, but for its ink.
    def filled(y):
        row = [px[x, y] for x in range(xa, xb, 2)]
        # A long name's ink can take half of a row; the page and the edge take none of the ground's colour.
        return sum(1 for c in row if near(c, ground, 8)) >= 0.3 * len(row)

    bt = yc
    while bt - 1 >= y0 and filled(bt - 1):
        bt -= 1
    bb = yc
    while bb < y1 and filled(bb):
        bb += 1
    ym = (bt + bb) // 2

    # Its sides: the ground's reach along its middle rows, out from the middle, over any ink less than 30 points wide.
    def held(x):
        return sum(1 for y in range(ym - 3, ym + 4) if near(px[x, y], ground, 8)) >= 4

    reach = int(30 * s)
    xl = W // 2
    while xl > 0 and any(held(x) for x in range(max(0, xl - reach), xl)):
        xl -= 1
    while not held(xl):
        xl += 1
    xr = W // 2
    while xr < W and any(held(x) for x in range(xr, min(W, xr + reach))):
        xr += 1
    while not held(xr - 1):
        xr -= 1
    e = int(round(edge * s))
    bt, bb, xl, xr = bt - e, bb + e, xl - e, xr + e
    # Ink: columns holding a pixel far from the ground, in the bar's middle 28 points, where its rounded ends reach
    # no more than 4.1 points in (26 less the root of 26 squared less 14 squared).
    inset, rim = int(6 * s), int(12 * s)
    cols = []
    for x in range(xl + inset, xr - inset):
        ys = [y for y in range(bt + rim, bb - rim) if not near(px[x, y], ground, 60)]
        if ys:
            cols.append((x, min(ys), max(ys) + 1))
    parts, cur = [], None
    for x, a, b in cols:
        # A word space of this face at 15 is 4.2 points and the least gap between two parts 6: 5.2 keeps a name whole.
        if cur and x - cur['x1'] <= int(5.2 * s):
            cur['x1'] = x + 1
            cur['y0'] = min(cur['y0'], a)
            cur['y1'] = max(cur['y1'], b)
        else:
            cur = {'x0': x, 'x1': x + 1, 'y0': a, 'y1': b}
            parts.append(cur)
    out = [{'l': (p['x0'] - xl) / s, 'r': (xr - p['x1']) / s, 'w': (p['x1'] - p['x0']) / s, 't': (p['y0'] - bt) / s, 'h': (p['y1'] - p['y0']) / s} for p in parts]
    return {'top': bt / s, 'h': (bb - bt) / s, 'l': xl / s, 'w': (xr - xl) / s, 'ground': ground, 'parts': out}


def show(name, bar):
    print('%s: bar top %.1f, %.1f high, left %.1f, %.1f wide, ground rgb%s' % (name, bar['top'], bar['h'], bar['l'], bar['w'], bar['ground']))
    for i, p in enumerate(bar['parts']):
        print('  part %d: left %.1f, right %.1f, %.1f wide, top %.1f, %.1f high' % (i, p['l'], p['r'], p['w'], p['t'], p['h']))


a = read(sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]))
show(sys.argv[1].split('/')[-1], a)
if len(sys.argv) > 8:
    b = read(sys.argv[5], float(sys.argv[6]), float(sys.argv[7]), float(sys.argv[8]))
    show(sys.argv[5].split('/')[-1], b)
    print('differences (first less second): height %.1f, width %.1f' % (a['h'] - b['h'], a['w'] - b['w']))
    for i, (p, q) in enumerate(zip(a['parts'], b['parts'])):
        print('  part %d: left %+.1f, right %+.1f, wide %+.1f, top %+.1f, high %+.1f' % (i, p['l'] - q['l'], p['r'] - q['r'], p['w'] - q['w'], p['t'] - q['t'], p['h'] - q['h']))
    if len(a['parts']) != len(b['parts']):
        print('  the two bars hold %d and %d parts' % (len(a['parts']), len(b['parts'])))
