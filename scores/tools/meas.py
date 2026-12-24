# meas.py img clef top_line bottom_line [xa xb]: find noteheads on one staff by vertical run lengths; prints x:pitch(k)
import sys
from PIL import Image; import numpy as np
Image.MAX_IMAGE_PIXELS = None
a = np.array(Image.open(sys.argv[1]).convert('L')) < 128
clef = sys.argv[2]; lt, lb = float(sys.argv[3]), float(sys.argv[4])
xa = int(sys.argv[5]) if len(sys.argv) > 5 else 0; xb = int(sys.argv[6]) if len(sys.argv) > 6 else a.shape[1]
st = (lb - lt) / 8
top = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'
y0, y1 = int(lt - st * 7), int(lb + st * 7)
lo, hi = st * 1.5, st * 2.7
hits = []
for x in range(xa, xb):
    col = a[y0:y1, x]; y = 0
    while y < len(col):
        if col[y]:
            e = y
            while e < len(col) and col[e]: e += 1
            if lo <= e - y <= hi:
                # width check: the run must be part of a blob at least 1.1 steps wide at its middle row
                m = (y + e) // 2 + y0; row = a[m, max(0, x - int(st * 1.6)):x + int(st * 1.6)]
                if row.sum() >= st * 1.0: hits.append((x, (y + e - 1) / 2 + y0))
            y = e
        else: y += 1
# cluster hits: same head = close in x (within 1.3 st) and y (within .5 st)
heads = []
for x, yc in hits:
    for h in heads:
        if abs(h['x1'] - x) <= 2 and abs(h['y'] - yc) <= st * .5:
            h['x1'] = x; h['n'] += 1; h['ys'].append(yc); break
    else: heads.append({'x0': x, 'x1': x, 'y': yc, 'n': 1, 'ys': [yc]})
out = []
for h in heads:
    if h["x1"] - h["x0"] < st * 1.2 or h["x1"] - h["x0"] > st * 3.2: continue
    yc = float(np.median(h['ys'])); k = (yc - lt) / st
    p = L.index(top[0]) + 7 * top[1] - round(k)
    out.append((int((h['x0'] + h['x1']) / 2), L[p % 7] + str(p // 7), round(k, 2)))
out.sort()
print(' '.join(f'{x}:{n}({k})' for x, n, k in out))
