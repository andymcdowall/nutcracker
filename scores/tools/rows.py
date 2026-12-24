# print rows that are mostly dark across a horizontal span (staff/ledger lines) and dark blobs per column band
import sys
from PIL import Image
import numpy as np
im = np.array(Image.open(sys.argv[1]).convert('L')) < 128
x0, x1 = int(sys.argv[2]), int(sys.argv[3])
band = im[:, x0:x1]
frac = band.mean(axis=1)
for y, f in enumerate(frac):
    if f > float(sys.argv[4]): print(y, round(f, 2))
