# st2.py img y0 y1 [xa xb]: staff lines found by row darkness with a low threshold, grouped into 5s
import sys; from PIL import Image; import numpy as np; Image.MAX_IMAGE_PIXELS=None
a=np.array(Image.open(sys.argv[1]).convert('L'))<128
y0,y1=int(sys.argv[2]),int(sys.argv[3]); xa=int(sys.argv[4]) if len(sys.argv)>4 else 1300; xb=int(sys.argv[5]) if len(sys.argv)>5 else a.shape[1]-300
best=[]
for w in range(xa, xb-300, 300):
    fr=a[y0:y1,w:w+300].mean(axis=1); ls=[]
    for y,v in enumerate(fr):
        if v>.7:
            if ls and y-ls[-1][-1]<=2: ls[-1].append(y)
            else: ls.append([y])
    best.append([y0+sum(l)/len(l) for l in ls])
allv=sorted(v for b in best for v in b)
cl=[]
for v in allv:
    if cl and v-cl[-1][-1]<4: cl[-1].append(v)
    else: cl.append([v])
ls=[np.median(c) for c in cl if len(c)>=3]
i=0
while i<=len(ls)-5:
    d=np.diff(ls[i:i+5])
    if d.max()-d.min()<5 and 20<d.mean()<34: print(round(ls[i],1),round(ls[i+4],1)); i+=5
    else: i+=1
