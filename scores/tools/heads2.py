# heads2.py img clef ytop ybot xa xb [annot.png]: noteheads on one staff -> "x:pitch(step)" ; draws an annotated crop if asked
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage as ndi
Image.MAX_IMAGE_PIXELS = None
im = Image.open(sys.argv[1]).convert('L'); a = np.array(im) < 128
clef = sys.argv[2]; lt, lb = float(sys.argv[3]), float(sys.argv[4]); xa, xb = int(sys.argv[5]), int(sys.argv[6])
st = (lb - lt) / 8
top = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'
y0, y1 = max(0, int(lt - st * 10)), int(lb + st * 10)
sub = a[y0:y1, xa:xb]
sub = sub.copy()
# remove thin long horizontals (staff lines, ledger lines): pixels in a horizontal run >= 2 steps whose vertical run is thin
thin = max(2, int(st * .4))
vr = np.zeros(sub.shape, int)
for x in range(sub.shape[1]):
    col = sub[:, x]; y = 0
    while y < len(col):
        if col[y]:
            e = y
            while e < len(col) and col[e]: e += 1
            vr[y:e, x] = e - y; y = e
        else: y += 1
hl = ndi.binary_opening(sub, structure=np.ones((1, int(st * 2))))
sub[hl & (vr <= thin)] = False
f = ndi.binary_fill_holes(ndi.binary_closing(sub, structure=np.ones((3, 3))))
# keep blobs at least ~0.75 step tall and ~1.0 step wide (drops stems, staff lines, thin ledger lines)
h = max(3, int(st * .75)); w = max(3, int(st * 1.0))
k = ndi.binary_opening(f, structure=np.ones((h, w)))
lab, n = ndi.label(k)
res = []
for i, sl in enumerate(ndi.find_objects(lab), 1):
    hh = sl[0].stop - sl[0].start; ww = sl[1].stop - sl[1].start
    if ww > st * 2.4 or hh < st * .8: continue   # beams / text
    m = lab[sl] == i
    parts = max(1, int(round(hh / (st * 1.15))))
    ys = np.where(m.any(axis=1))[0]
    for j in range(parts):
        seg0 = sl[0].start + hh * j / parts; seg1 = sl[0].start + hh * (j + 1) / parts
        yc = (seg0 + seg1) / 2 + y0
        xc = (sl[1].start + sl[1].stop) / 2 + xa
        kk = (yc - lt) / st; p = L.index(top[0]) + 7 * top[1] - round(kk)
        res.append((int(xc), L[p % 7] + str(p // 7), round(kk, 1)))
res.sort()
print(' '.join(f'{x}:{n}({k})' for x, n, k in res))
if len(sys.argv) > 7:
    c = im.crop((xa, y0, xb, y1)).convert('RGB'); d = ImageDraw.Draw(c)
    fnt = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', max(12, int(st * 1.1)))
    for j, (x, nme, kk) in enumerate(res):
        yy = lt + kk * st - y0
        d.ellipse((x - xa - 3, yy - 3, x - xa + 3, yy + 3), fill=(0, 170, 0))
        d.text((x - xa - st, (st * 1.2 if j % 2 else 0)), nme, fill=(220, 0, 0), font=fnt)
    c.save(sys.argv[7])
