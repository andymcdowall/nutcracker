# col.py img scale x_disp... : head centres (orig px) per displayed x, excluding staff lines (runs < 6px)
import sys
from PIL import Image; import numpy as np
a = np.array(Image.open(sys.argv[1]).convert('L')) < 128
sc = float(sys.argv[2])
# staff lines: rows with >40% dark
fr = a.mean(axis=1); lines = [y for y, v in enumerate(fr) if v > .4]
ls = []
for y in lines:
    if not ls or y - ls[-1][-1] > 2: ls.append([y])
    else: ls[-1].append(y)
print('lines', [round(sum(l)/len(l)) for l in ls])
for xd in sys.argv[3:]:
    x = int(float(xd) * sc); col = a[:, x-5:x+5].mean(axis=1)
    runs, s = [], None
    for y, v in enumerate(col):
        if v > .75 and s is None: s = y
        if v <= .75 and s is not None:
            if y - s >= 12: runs.append(round((s + y - 1) / 2))
            s = None
    print(xd, runs)
