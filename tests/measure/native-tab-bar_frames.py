"""The pill's edges, frame by frame, read off a screen recording (D266 in the Expo app's look).

Usage: python3 -I tests/measure/native-tab-bar_frames.py <video> <y> <x0> <x1> [<fps>]
  <y>       the pixel row through the pill's middle, in the video's own pixels
  <x0> <x1> the bar's inner span on that row (the pill is looked for between them)
Cuts the video to frames at <fps> (60 by default) with ffmpeg, reads the row on each, and prints per frame the
pill's left and right edge (the first and last pixel of the row whose brightness stands more than 4 off the bar's
ground, read at x0: darker by day, lighter at night), its width, and where the motion starts and rests: the first frame that differs from the first,
and the first frame after which nothing changes. Read-only: frames go to a temporary folder beside the video.
"""
import os
import subprocess
import sys
import tempfile

from PIL import Image

video, y, x0, x1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
fps = int(sys.argv[5]) if len(sys.argv) > 5 else 60
out = tempfile.mkdtemp(prefix='frames-', dir=os.path.dirname(os.path.abspath(video)))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', video, '-vf', 'fps=' + str(fps), os.path.join(out, 'f%05d.png')], check=True)
names = sorted(n for n in os.listdir(out) if n.endswith('.png'))


def lum(px):
    return 0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]


rows = []
for n in names:
    im = Image.open(os.path.join(out, n)).convert('RGB')
    ground = lum(im.getpixel((x0, y)))
    xs = [x for x in range(x0, x1) if abs(lum(im.getpixel((x, y))) - ground) > 4]
    rows.append((xs[0], xs[-1]) if xs else (None, None))

start = next((i for i, r in enumerate(rows) if r != rows[0]), None)
rest = None
for i in range(len(rows) - 1, -1, -1):
    if rows[i] != rows[-1]:
        rest = i + 1
        break
print('frames', len(rows), 'at', fps, 'fps;', 'motion starts at frame', start, 'and rests at frame', rest)
if start is not None and rest is not None:
    print('glide', round((rest - start) / fps, 3), 's')
for i, (l, r) in enumerate(rows):
    if start is not None and start - 2 <= i <= (rest or i) + 2:
        print(i, l, r, (r - l + 1) if l is not None else None)
widths = [r - l + 1 for l, r in rows if l is not None]
if widths:
    print('width first', widths[0], 'widest', max(widths), 'last', widths[-1], 'widest over first', round(max(widths) / widths[0], 3))
