# find notehead centres: dark runs in a narrow column window. usage heads.py img topline_y step x_centres...
import sys
from PIL import Image
import numpy as np
im = np.array(Image.open(sys.argv[1]).convert('L')) < 128
top, step = float(sys.argv[2]), float(sys.argv[3])
names = ['F','E','D','C','B','A','G']  # descending from F5
def pitch(y):
    k = round((y - top) / step)  # steps below F5
    octv = 5; idx = 0
    # walk
    letters = 'CDEFGAB'
    pos = letters.index('F') + 7*5 - k
    return letters[pos % 7] + str(pos // 7)
for xc in map(int, sys.argv[4:]):
    w = im[:, xc-14:xc+14].mean(axis=1)
    runs, inrun = [], None
    for y, v in enumerate(w):
        if v > .7 and inrun is None: inrun = y
        if v <= .7 and inrun is not None:
            if y - inrun >= 10: runs.append((inrun, y))
            inrun = None
    print(xc, [(a, b, pitch((a+b)/2)) for a, b in runs])
