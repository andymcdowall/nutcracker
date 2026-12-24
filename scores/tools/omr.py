# omr.py SRC page x0 x1 y0 y1 clef out.png [dpi]
# Finds filled noteheads on one staff, labels each with its pitch (key signature NOT applied), writes annotated image + list.
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage as ndi
src, pg = sys.argv[1], int(sys.argv[2]); x0, x1, y0, y1 = map(float, sys.argv[3:7]); clef = sys.argv[7]; out = sys.argv[8]
dpi = sys.argv[9] if len(sys.argv) > 9 else '500'
pdf = '/mnt/user-data/uploads/93ead04a-nutcracker' if src == 'suite' else '/mnt/user-data/uploads/1c154618-nutcracker_best.pdf'
pp = pg if src == 'suite' else pg + 1
base = f'/tmp/{src}-{dpi}-{pp:03d}.png'
Image.MAX_IMAGE_PIXELS = None
if not os.path.exists(base):
    subprocess.run(['pdftoppm', '-r', dpi, '-gray', '-png', '-singlefile', '-f', str(pp), '-l', str(pp), pdf, base[:-4]], check=True)
im = Image.open(base).convert('L'); W, H = im.size
c = im.crop((int(x0*W), int(y0*H), int(x1*W), int(y1*H)))
a = np.array(c) < 140
THR = float(os.environ.get('THR', '.3'))
frac = a.mean(axis=1)
cand = [y for y, f in enumerate(frac) if f > THR]
lines = []
for y in cand:
    if not lines or y - lines[-1][-1] > 3: lines.append([y])
    else: lines[-1].append(y)
lines = [(sum(l)/len(l), len(l)) for l in lines]
best = None
for i in range(len(lines) - 4):
    seg = [l[0] for l in lines[i:i+5]]; d = np.diff(seg)
    if d.min() < 6: continue
    sc = d.std() / d.mean()
    if best is None or sc < best[0]: best = (sc, seg)
if best is None: sys.exit('no staff ' + str(lines))
seg = best[1]; step = (seg[4] - seg[0]) / 8
top = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'
def local(x):
    xa, xb = max(0, int(x) - 120), min(a.shape[1], int(x) + 120)
    fr = a[:, xa:xb].mean(axis=1)
    loc = []
    for s0 in seg:
        lo, hi = int(s0 - step*.6), int(s0 + step*.6) + 1
        win = fr[max(0, lo):hi]
        loc.append(max(0, lo) + float(np.argmax(win)))
    return loc
def name(yc, x=None):
    s0, st = seg[0], step
    if x is not None:
        lc = local(x); s0 = lc[0]; st = (lc[4] - lc[0]) / 8
    k = int(round((yc - s0) / st)); p = L.index(top[0]) + 7*top[1] - k
    return L[p % 7] + str(p // 7)
# erase staff + ledger lines: rows that are long horizontal runs
b = a.copy()
lw = max(2, int(step * .25))
hor = ndi.binary_opening(b, structure=np.ones((1, int(step * 3))))
b[hor] = False
# keep blobs at least notehead-sized: opening with an ellipse-ish block
k = max(3, int(step * .75))
st = np.ones((k, k), bool)
heads = ndi.binary_opening(b, structure=st)
lab, n = ndi.label(heads)
res = []
for i, sl in enumerate(ndi.find_objects(lab), 1):
    h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
    if h < step * .7 or w < step * .9: continue
    if h > step * 1.7:  # chord cluster: split by rows
        ys = np.where(lab[sl] == i)[0]
        for part in np.array_split(np.arange(sl[0].start, sl[0].stop), max(1, round(h / (step*1.05)))):
            res.append(((sl[1].start + sl[1].stop) / 2, part.mean(), True))
        continue
    yc, xc = ndi.center_of_mass(lab == i)
    res.append((xc, yc, False))
res.sort()
outim = c.convert('RGB'); d = ImageDraw.Draw(outim)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', max(14, int(step * 1.2)))
except Exception: f = None
for j, (x, y, cl) in enumerate(res):
    nm = name(y, x)
    d.text((x - step, y - step * 2.6 - (j % 2) * step * 1.4), nm, fill=(220, 0, 0) if not cl else (0, 0, 220), font=f)
    d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=(0, 160, 0))
outim.save(out)
print('step %.1f lines %s' % (step, [round(s) for s in seg]))
print(' '.join('%d:%s' % (x, name(y, x)) for x, y, cl in res))
