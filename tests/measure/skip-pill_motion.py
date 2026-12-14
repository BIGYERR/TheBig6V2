"""The Skip pill's motion, frame by frame, read off a simulator recording (D284 in The Asylum, v1.1.2).

Usage: python3 tests/measure/skip-pill_motion.py <video> <y0> <y1> [<name>]
  <y0> <y1>  the band of the screen to read, in points (the screen is 721 wide in the simulator's tap space): the
             two cards of the day, from the run card's top to the lift card's foot
  <name>     when given, a contact sheet <name>-<k>.png of the band every 50 ms is written beside the video per burst
Cuts the video to 60 frames a second with ffmpeg and compares each frame's band with the one before. It prints a strip
with one mark a frame ('.' the same picture as the frame before, 1 to 9 how much it changed) and, for each burst of
motion (a run of change that ends after 12 still frames), its length, the still frames inside it (frames the screen
held while the motion still ran: a stall) and the frames whose change stood far above the burst's own middle (a jump:
several frames of motion drawn as one). A smooth motion has no still frame inside it and no jump.
Read-only: frames go to a temporary folder beside the video.
"""
import os
import statistics
import subprocess
import sys
import tempfile

from PIL import Image, ImageChops, ImageStat

video, y0, y1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
name = sys.argv[4] if len(sys.argv) > 4 else None
here = os.path.dirname(os.path.abspath(video))
out = tempfile.mkdtemp(prefix='frames-', dir=here)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', video, '-vf', 'fps=60', os.path.join(out, 'f%05d.png')], check=True)
names = sorted(n for n in os.listdir(out) if n.endswith('.png'))
im0 = Image.open(os.path.join(out, names[0]))
S = im0.size[0] / 721.0
box = (0, int(y0 * S), im0.size[0], int(y1 * S))
crops = [Image.open(os.path.join(out, n)).convert('RGB').crop(box) for n in names]
diffs = [0.0] + [sum(ImageStat.Stat(ImageChops.difference(crops[i], crops[i - 1])).mean) for i in range(1, len(crops))]
STILL = 0.05
marks = ''.join('.' if d < STILL else str(min(9, 1 + int(d * 3))) for d in diffs)
for i in range(0, len(marks), 120):
    print('%6d ms  %s' % (i * 1000 // 60, marks[i:i + 120]))
bursts = []
i = 0
while i < len(diffs):
    if diffs[i] >= STILL:
        j, quiet = i, 0
        while j < len(diffs) and quiet < 12:
            quiet = quiet + 1 if diffs[j] < STILL else 0
            j += 1
        bursts.append((i, j - quiet))
        i = j
    else:
        i += 1
for k, (a, b) in enumerate(bursts):
    inside = diffs[a:b]
    moving = [d for d in inside if d >= STILL]
    mid = statistics.median(moving) if moving else 0
    still = sum(1 for d in inside if d < STILL)
    jumps = sum(1 for d in moving if d > 3 * mid)
    print('burst %d: from %d ms, %d frames (%d ms), %d still inside, %d jumps over 3x the middle change' % (k, a * 1000 // 60, b - a, (b - a) * 1000 // 60, still, jumps))
    if name:
        idx = list(range(max(0, a - 3), min(len(crops), b + 2), 3))
        w, h = crops[0].size
        tw, th = w // 3, h // 3
        cols = 6
        sheet = Image.new('RGB', (tw * cols, th * ((len(idx) + cols - 1) // cols)), (255, 0, 255))
        for n, f in enumerate(idx):
            sheet.paste(crops[f].resize((tw, th)), ((n % cols) * tw, (n // cols) * th))
        sheet.save(os.path.join(here, '%s-%d.png' % (name, k)))
