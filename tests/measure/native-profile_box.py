"""A small box (a pill, a round button) and the ink inside it, read from a screenshot's pixels, for the Profile
page's look (tests/measure/native-profile_look.md).

native-live-bar_parts.py reads a bar that runs the screen's width; the Profile page's buttons do not: the card's pill
stands at the left, the Settings button at the right, the back pill at the top left. This reads a box from a point
inside it: the ground is the colour at that point, the box the run of that ground left, right, up and down from it
(ink inside is stepped over: a run ends where the ground is gone for more than 13 points), and the parts the
runs of columns that hold anything but the ground between that column's own first and last pixel of ground, left to
right, each with its own top and height. Everything is in
points of a screen 402 wide, the box from the screen's edges and each part from the box's own left and top, so a
box drawn by WebKit and one drawn by the beta are read on one ruler wherever they stand.

usage: python3 native-profile_box.py <png> <x pt> <y pt> [<png> <x pt> <y pt>]
       (one box: where it stands and its parts; two: both, and each difference)
"""
import sys
from PIL import Image

SKIP = 13.0   # points of ink a run may step over before the ground counts as gone
JOIN = 3.0    # points of ground that still join two columns of ink into one part


def near(a, b, tol=14):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]) <= tol


def read(path, x, y):
    im = Image.open(path).convert('RGB')
    W, H = im.size
    s = W / 402.0
    px = im.load()
    cx, cy = int(x * s), int(y * s)
    ground = px[cx, cy]

    def run(step, horizontal, fixed):
        """The last pixel of ground from the point's row or column, going one way along the row or column `fixed`."""
        at = last = cx if horizontal else cy
        gone = 0
        while True:
            at += step
            if at < 0 or at >= (W if horizontal else H):
                break
            p = px[at, fixed] if horizontal else px[fixed, at]
            if near(p, ground):
                last, gone = at, 0
            else:
                gone += 1
                if gone > SKIP * s:
                    break
        return last

    x0, x1 = run(-1, True, cy), run(1, True, cy)
    # The box's height is its tallest column: a round end is shorter than the middle.
    tall = [(run(-1, False, xx), run(1, False, xx)) for xx in range(x0, x1 + 1) if near(px[xx, cy], ground)]
    y0, y1 = min(a for a, _ in tall), max(b for _, b in tall)
    cols = []
    for xx in range(x0, x1 + 1):
        # A column's ink stands between its own first and last pixel of ground, so what lies outside a round end or
        # a round button's edge is not read as ink.
        gs = [yy for yy in range(y0, y1 + 1) if near(px[xx, yy], ground)]
        ys = [yy for yy in range(gs[0], gs[-1] + 1) if not near(px[xx, yy], ground, 40)] if gs else []
        cols.append((min(ys), max(ys)) if ys else None)
    parts, cur = [], None
    for i, c in enumerate(cols):
        if c:
            if cur and i - cur[1] <= JOIN * s:
                cur[1], cur[2], cur[3] = i, min(cur[2], c[0]), max(cur[3], c[1])
            else:
                cur = [i, i, c[0], c[1]]
                parts.append(cur)
    box = {'left': x0 / s, 'top': y0 / s, 'wide': (x1 - x0 + 1) / s, 'high': (y1 - y0 + 1) / s, 'right': (W - 1 - x1) / s}
    out = [{'left': a / s, 'wide': (b - a + 1) / s, 'top': (t - y0) / s, 'high': (u - t + 1) / s, 'under': (y1 - u) / s, 'after': (x1 - x0 - b) / s} for a, b, t, u in parts]
    return box, out, ground


def show(name, box, parts, ground):
    print('%s: box left %.1f, top %.1f, %.1f wide, %.1f high, %.1f from the right, ground rgb%s' % (name, box['left'], box['top'], box['wide'], box['high'], box['right'], ground))
    for i, p in enumerate(parts):
        print('  part %d: %.1f from the box\'s left, %.1f wide, %.1f after it; %.1f from its top, %.1f high, %.1f under it' % (i, p['left'], p['wide'], p['after'], p['top'], p['high'], p['under']))


a = read(sys.argv[1], float(sys.argv[2]), float(sys.argv[3]))
show(sys.argv[1], *a)
if len(sys.argv) > 4:
    b = read(sys.argv[4], float(sys.argv[5]), float(sys.argv[6]))
    show(sys.argv[4], *b)
    print('differences (first less second): box wide %.1f, high %.1f, left %.1f, from the right %.1f' % (a[0]['wide'] - b[0]['wide'], a[0]['high'] - b[0]['high'], a[0]['left'] - b[0]['left'], a[0]['right'] - b[0]['right']))
    for i, (p, q) in enumerate(zip(a[1], b[1])):
        print('  part %d: left %.1f, wide %.1f, top %.1f, high %.1f, under %.1f' % (i, p['left'] - q['left'], p['wide'] - q['wide'], p['top'] - q['top'], p['high'] - q['high'], p['under'] - q['under']))
    if len(a[1]) != len(b[1]):
        print('  the first has %d parts, the second %d' % (len(a[1]), len(b[1])))
