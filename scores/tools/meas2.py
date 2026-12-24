# meas2.py img clef y_top_guess [xa xb] : like meas.py but measures the staff lines every 300px and follows the page's tilt.
import sys, subprocess
from PIL import Image; import numpy as np
Image.MAX_IMAGE_PIXELS = None
a = np.array(Image.open(sys.argv[1]).convert('L')) < 128
clef = sys.argv[2]; yg = float(sys.argv[3])
xa = int(sys.argv[4]) if len(sys.argv) > 4 else 1200; xb = int(sys.argv[5]) if len(sys.argv) > 5 else a.shape[1] - 200
def lines_at(x):
    for dx in range(0, 400, 20):
        for xx in (x + dx, x - dx):
            if xx < 0 or xx + 40 > a.shape[1]: continue
            fr = a[int(yg) - 30:int(yg) + 145, xx:xx + 40].mean(axis=1); ls = []
            for y, v in enumerate(fr):
                if v > .75:
                    if ls and y - ls[-1][-1] <= 2: ls[-1].append(y)
                    else: ls.append([y])
            c = [int(yg) - 30 + sum(l) / len(l) for l in ls]
            if len(c) == 5 and 24 < (c[4] - c[0]) / 4 < 30: return c[0], c[4]
    return None
pts = [(x, lines_at(x)) for x in range(xa, xb, 300)]
pts = [(x, p) for x, p in pts if p]
px = np.array([x for x, _ in pts]); pt = np.array([p[0] for _, p in pts]); pb = np.array([p[1] for _, p in pts])
LT = lambda x: float(np.interp(x, px, pt)); LB = lambda x: float(np.interp(x, px, pb))
st = float(np.median(pb - pt)) / 8
top = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'
y0, y1 = int(pt.min() - st * 8), int(pb.max() + st * 8)
lo, hi = st * 1.5, st * 2.7
hits = []
for x in range(xa, xb):
    col = a[y0:y1, x]; y = 0
    while y < len(col):
        if col[y]:
            e = y
            while e < len(col) and col[e]: e += 1
            if lo <= e - y <= hi:
                m = (y + e) // 2 + y0; row = a[m, max(0, x - int(st * 1.6)):x + int(st * 1.6)]
                if row.sum() >= st * 1.0: hits.append((x, (y + e - 1) / 2 + y0))
            y = e
        else: y += 1
heads = []
for x, yc in hits:
    for h in heads:
        if abs(h['x1'] - x) <= 2 and abs(h['y'] - yc) <= st * .5:
            h['x1'] = x; h['ys'].append(yc); break
    else: heads.append({'x0': x, 'x1': x, 'y': yc, 'ys': [yc]})
out = []
for h in heads:
    if h['x1'] - h['x0'] < st * 1.2 or h['x1'] - h['x0'] > st * 3.2: continue
    xc = (h['x0'] + h['x1']) / 2; yc = float(np.median(h['ys']))
    s = (LB(xc) - LT(xc)) / 8; k = (yc - LT(xc)) / s
    p = L.index(top[0]) + 7 * top[1] - round(k)
    out.append((int(xc), L[p % 7] + str(p // 7), round(k, 2)))
out.sort()
print(' '.join(f'{x}:{n}({k})' for x, n, k in out))
