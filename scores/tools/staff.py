# staff.py SRC(suite|full) page x0 x1 y0 y1 clef out [dpi]
# crops one staff (y range should contain just that staff + ledger room), finds its 5 lines,
# and writes pitch labels for every line/space in a left margin, plus faint guide lines for ledger positions.
import sys, subprocess, os
from PIL import Image, ImageDraw, ImageFont
import numpy as np
src, pg = sys.argv[1], int(sys.argv[2]); x0, x1, y0, y1 = map(float, sys.argv[3:7]); clef = sys.argv[7]; out = sys.argv[8]
dpi = sys.argv[9] if len(sys.argv) > 9 else '500'
pdf = '/mnt/user-data/uploads/93ead04a-nutcracker' if src == 'suite' else '/mnt/user-data/uploads/1c154618-nutcracker_best.pdf'
pp = pg if src == 'suite' else pg + 1
base = f'/tmp/{src}-{dpi}-{pp:03d}.png'
if not os.path.exists(base):
    subprocess.run(['pdftoppm', '-r', dpi, '-gray', '-png', '-singlefile', '-f', str(pp), '-l', str(pp), pdf, base[:-4]], check=True)
Image.MAX_IMAGE_PIXELS = None
im = Image.open(base).convert("L"); W, H = im.size
c = im.crop((int(x0*W), int(y0*H), int(x1*W), int(y1*H)))
a = np.array(c) < 128
frac = a.mean(axis=1); THR = float(os.environ.get("THR", ".4"))
cand = [y for y, f in enumerate(frac) if f > THR]
lines = []
for y in cand:
    if not lines or y - lines[-1][-1] > 3: lines.append([y])
    else: lines[-1].append(y)
lines = [sum(l)/len(l) for l in lines]
# choose 5 consecutive lines with most even spacing
best = None
for i in range(len(lines) - 4):
    seg = lines[i:i+5]; d = np.diff(seg)
    if d.min() < 5: continue
    score = d.std()
    if best is None or score < best[0]: best = (score, seg)
if best is None: sys.exit('no staff found: ' + str(lines))
seg = best[1]; step = (seg[4] - seg[0]) / 8
topname = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'
def name(k):  # k steps below top line
    p = L.index(topname[0]) + 7*topname[1] - k
    return L[p % 7] + str(p // 7)
M = 90
outim = Image.new('RGB', (c.width + 2*M, c.height), (255,255,255)); outim.paste(c.convert('RGB'), (M, 0))
d = ImageDraw.Draw(outim)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', max(12, int(step*1.3)))
except Exception: f = None
for k in range(-12, 21):
    y = seg[0] + k*step
    if y < 0 or y > c.height: continue
    col = (200, 0, 0) if k % 2 == 0 else (0, 0, 200)
    d.text((2, y - step*0.7), name(k), fill=col, font=f)
    d.text((c.width + M + 2, y - step*0.7), name(k), fill=col, font=f)
    for x in range(M, c.width + M, 4 if k % 2 == 0 else 8): d.point((x, int(y)), fill=(255, 120, 120) if k % 2 == 0 else (120, 160, 255))
s = 2000 / outim.width
if s < 1 and outim.height * s >= 0: pass
outim.save(out)
print('step', round(step, 1), 'size', outim.size)
