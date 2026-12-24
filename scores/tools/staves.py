# staves.py img xa xb : list staves (5-line groups) found across the x-range
import sys
from PIL import Image; import numpy as np
a = np.array(Image.open(sys.argv[1]).convert('L')) < 128
xa, xb = int(sys.argv[2]), int(sys.argv[3]); thr = float(sys.argv[4]) if len(sys.argv) > 4 else .55
fr = a[:, xa:xb].mean(axis=1)
g = []
for y, v in enumerate(fr):
    if v > thr:
        if not g or y - g[-1][-1] > 1: g.append([y])
        else: g[-1].append(y)
ls = [sum(x) / len(x) for x in g]
i, st = 0, []
while i <= len(ls) - 5:
    d = np.diff(ls[i:i+5])
    if d.max() - d.min() < 4 and 8 < d.mean() < 30: st.append((round(ls[i], 1), round(ls[i+4], 1))); i += 5
    else: i += 1
for k, s in enumerate(st): print(k, s[0], s[1])
