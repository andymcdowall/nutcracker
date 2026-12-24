# grid.py img clef ytop ybottom xa xb out [scale]: crop one staff, draw a labelled line for every pitch step
import sys, os
from PIL import Image, ImageDraw, ImageFont
im = Image.open(sys.argv[1]).convert('RGB'); clef = sys.argv[2]
lt, lb = float(sys.argv[3]), float(sys.argv[4]); xa, xb = int(sys.argv[5]), int(sys.argv[6]); out = sys.argv[7]
sc = float(sys.argv[8]) if len(sys.argv) > 8 else 3
st = (lb - lt) / 8
top = {'treble': ('F', 5), 'bass': ('A', 3), 'alto': ('G', 4), 'tenor': ('E', 4)}[clef]
L = 'CDEFGAB'
y0, y1 = int(lt - st * 8), int(lb + st * 8)
c = im.crop((xa, y0, xb, y1)).resize((int((xb - xa) * sc), int((y1 - y0) * sc)), Image.NEAREST)
M = 60
o = Image.new('RGB', (c.width + M, c.height), 'white'); o.paste(c, (M, 0)); d = ImageDraw.Draw(o)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', int(os.environ.get('FS','14')))
for k in range(-8, 17):
    y = (lt + k * st - y0) * sc
    p = L.index(top[0]) + 7 * top[1] - k; n = L[p % 7] + str(p // 7)
    col = (230, 0, 0) if k % 2 == 0 else (0, 90, 230)
    d.text((2, y - 8), n, fill=col, font=f)
    for x in range(M, o.width, 3 if k % 2 else 9): d.point((x, int(y)), fill=col)
o.save(out); print(o.size)
