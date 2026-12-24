# sweep.py img clef ytop ybot xa xb : find noteheads by sweeping columns; print x, pitch, step offset
import sys
from PIL import Image; import numpy as np
from scipy import ndimage as ndi
a = np.array(Image.open(sys.argv[1]).convert('L')) < 128
clef = sys.argv[2]; lt, lb = float(sys.argv[3]), float(sys.argv[4]); xa, xb = int(sys.argv[5]), int(sys.argv[6])
st = (lb - lt) / 8
top = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'
y0, y1 = int(lt - st * 9), int(lb + st * 9)
sub = a[y0:y1, xa:xb].copy()
# remove staff and ledger lines (thin long horizontals)
hor = ndi.binary_opening(sub, structure=np.ones((1, int(st * 2.5))))
thin = hor & ~ndi.binary_opening(sub, structure=np.ones((int(st * .9), int(st * 2.5))))
sub[thin] = False
sub = ndi.binary_closing(sub, structure=np.ones((3, 3)))
# notehead = blob that survives an opening with an ellipse ~ head size
r = int(st * .55)
yy, xx = np.ogrid[-r:r+1, -int(r*1.3):int(r*1.3)+1]
ell = (yy / max(r, 1)) ** 2 + (xx / max(r * 1.3, 1)) ** 2 <= 1
heads = ndi.binary_opening(sub, structure=ell)
lab, n = ndi.label(heads)
res = []
for i, sl in enumerate(ndi.find_objects(lab), 1):
    h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
    if w > st * 4: continue
    yc, xc = ndi.center_of_mass(lab == i)
    parts = max(1, round(h / (st * 1.9)))
    for j in range(parts):
        y = sl[0].start + h * (j + .5) / parts if parts > 1 else yc
        k = (y + y0 - lt) / st; p = L.index(top[0]) + 7 * top[1] - round(k)
        res.append((round(xc + xa), L[p % 7] + str(p // 7), round(k, 2)))
for t in sorted(res): print(*t)
