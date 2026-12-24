# usage: fc.py printed_page x0 y0 x1 y1 out [dpi]  -- full ballet score, printed page number (pdf = printed+1)
import sys, subprocess, os
from PIL import Image
pg = int(sys.argv[1]) + 1
x0, y0, x1, y1 = map(float, sys.argv[2:6]); out = sys.argv[6]
dpi = sys.argv[7] if len(sys.argv) > 7 else '300'
base = f'/tmp/full/p{dpi}-{pg:03d}'
if not os.path.exists(base + '.png'):
    subprocess.run(['pdftoppm', '-r', dpi, '-gray', '-png', '-singlefile', '-f', str(pg), '-l', str(pg), '/mnt/user-data/uploads/1c154618-nutcracker_best.pdf', base], check=True)
im = Image.open(base + '.png'); W, H = im.size
im.crop((int(x0*W), int(y0*H), int(x1*W), int(y1*H))).save(out)
