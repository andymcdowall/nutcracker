# hh.py img x y0 y1 : vertical extents of blobs in a 24px column window at x between y0 and y1 (staff-line rows removed)
import sys; from PIL import Image; import numpy as np; Image.MAX_IMAGE_PIXELS=None
a=np.array(Image.open(sys.argv[1]).convert('L'))<128
x=int(sys.argv[2]); y0=int(sys.argv[3]); y1=int(sys.argv[4])
full=a[:, max(0,x-60):x+60].mean(axis=1)
w=a[y0:y1, x-9:x+9].mean(axis=1)
rows=[y0+i for i,v in enumerate(w) if v>.35 and full[y0+i]<.6]
g=[]
for y in rows:
    if g and y-g[-1][-1]<=3: g[-1].append(y)
    else: g.append([y])
print(x,[(r[0],r[-1]) for r in g if r[-1]-r[0]>=4])
