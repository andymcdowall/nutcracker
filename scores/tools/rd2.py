# rd2.py img clef top bot x1 x2 ... : like rd.py but with the staff's top and bottom line y given
import sys
from PIL import Image; import numpy as np
Image.MAX_IMAGE_PIXELS = None
a = np.array(Image.open(sys.argv[1]).convert('L')) < 128
clef = sys.argv[2]; lt, lb = float(sys.argv[3]), float(sys.argv[4])
top = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'; st = (lb - lt) / 8
def nm(y):
    k = round((y - lt) / st); p = L.index(top[0]) + 7 * top[1] - k
    return L[p % 7] + str(p // 7)
out = []
for xs in sys.argv[5:]:
    x = int(xs); best = []
    for dx in (-4, 0, 4):
        col = a[:, x + dx - 4:x + dx + 5].mean(axis=1)
        runs, s = [], None
        for y in range(int(lt - st * 9), int(lb + st * 9)):
            v = col[y]
            if v > .7 and s is None: s = y
            if v <= .7 and s is not None:
                if y - s >= int(st * 1.1) and y - s <= st * 2.6: runs.append((s + y - 1) / 2)
                s = None
        if len(runs) > len(best): best = runs
    out.append(f"{xs}:" + '/'.join(nm(r) for r in best))
print(' '.join(out))
