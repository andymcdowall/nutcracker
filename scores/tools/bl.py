# bl.py img y0 y1 : x positions of bar lines (columns dark over at least 85% of y0..y1)
import sys; from PIL import Image; import numpy as np; Image.MAX_IMAGE_PIXELS=None
a=np.array(Image.open(sys.argv[1]).convert('L'))<128
y0,y1=int(sys.argv[2]),int(sys.argv[3])
col=a[y0:y1,:].mean(axis=0)
thr=float(sys.argv[4]) if len(sys.argv)>4 else .85
xs=[x for x in range(len(col)) if col[x]>thr]
g=[]
for x in xs:
  if g and x-g[-1][-1]<=4: g[-1].append(x)
  else: g.append([x])
print([int(np.mean(x)) for x in g])
