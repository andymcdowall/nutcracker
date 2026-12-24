# col2.py img clef x... : notehead centres with local staff lines -> pitch names (no key signature)
import sys
from PIL import Image; import numpy as np
a = np.array(Image.open(sys.argv[1]).convert('L')) < 128
clef = sys.argv[2]
top = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'
def lines_at(x):
    for thr in (.5, .4, .3, .25):
        fr = a[:, max(0, x-120):x+120].mean(axis=1)
        ls = []
        for y, v in enumerate(fr):
            if v > thr:
                if not ls or y - ls[-1][-1] > 2: ls.append([y])
                else: ls[-1].append(y)
        ls = [sum(l)/len(l) for l in ls]
        best = None
        for i in range(len(ls) - 4):
            d = np.diff(ls[i:i+5])
            if d.min() < 15 or d.max() > 40: continue
            sc = d.std()
            if best is None or sc < best[0]: best = (sc, ls[i:i+5])
        if best and best[0] < 3: return best[1]
    return None
def nm(y, ls):
    st = (ls[4] - ls[0]) / 8; k = int(round((y - ls[0]) / st)); p = L.index(top[0]) + 7*top[1] - k
    return L[p % 7] + str(p // 7)
for xs in sys.argv[3:]:
    x = int(float(xs)); ls = lines_at(x)
    col = a[:, x-5:x+5].mean(axis=1)
    runs, s = [], None
    for y, v in enumerate(col):
        if v > .75 and s is None: s = y
        if v <= .75 and s is not None:
            if y - s >= 12: runs.append((s + y - 1) / 2)
            s = None
    print(xs, 'lines', [round(v) for v in ls] if ls else None, [(round(r), nm(r, ls) if ls else '?') for r in runs])
