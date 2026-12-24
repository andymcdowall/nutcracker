# usage: crop.py page x0 y0 x1 y1 out [dpi]  (fractions of the page)
import sys, subprocess, os
from PIL import Image
pg, x0, y0, x1, y1, out = sys.argv[1], *map(float, sys.argv[2:6]), sys.argv[6]
dpi = sys.argv[7] if len(sys.argv) > 7 else '300'
base = f'/tmp/score/p{dpi}-{int(pg):03d}'
if not os.path.exists(base + '.png'):
    subprocess.run(['pdftoppm', '-r', dpi, '-gray', '-png', '-singlefile', '-f', pg, '-l', pg, '/mnt/user-data/uploads/93ead04a-nutcracker', base], check=True)
im = Image.open(base + '.png'); W, H = im.size
im.crop((int(x0*W), int(y0*H), int(x1*W), int(y1*H))).save(out)
print(im.size)
