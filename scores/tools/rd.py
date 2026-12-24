# rd.py img clef y0 y1 xa xb x1 x2 ... : staff lines from rows dark across [xa,xb]; noteheads at given x -> pitch
import sys
from PIL import Image; import numpy as np
a = np.array(Image.open(sys.argv[1]).convert('L')) < 128
clef = sys.argv[2]; y0, y1, xa, xb = map(int, sys.argv[3:7])
top = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'
fr = a[y0:y1, xa:xb].mean(axis=1)
rows = [y0 + i for i, v in enumerate(fr) if v > .55]
ls = []
for y in rows:
    if not ls or y - ls[-1][-1] > 1: ls.append([y])
    else: ls[-1].append(y)
ls = [sum(l) / len(l) for l in ls]
print('lines', [round(v, 1) for v in ls])
if len(ls) != 5: sys.exit('need 5 lines')
st = (ls[4] - ls[0]) / 8
def nm(y):
    k = round((y - ls[0]) / st); p = L.index(top[0]) + 7 * top[1] - k
    return L[p % 7] + str(p // 7), round((y - ls[0]) / st, 2)
for xs in sys.argv[7:]:
    x = int(xs); col = a[:, x - 4:x + 5].mean(axis=1)
    runs, s = [], None
    for y in range(max(0, y0 - 60), min(a.shape[0], y1 + 60)):
        v = col[y]
        if v > .7 and s is None: s = y
        if v <= .7 and s is not None:
            if y - s >= int(st * 1.2): runs.append((s + y - 1) / 2)
            s = None
    print(xs, [(round(r), *nm(r)) for r in runs])
