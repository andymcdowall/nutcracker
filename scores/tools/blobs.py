# blobs.py img clef ytop x0 x1 [xref] : noteheads (filled or hollow) on one staff between x0..x1
import sys; from PIL import Image; import numpy as np; from scipy import ndimage
Image.MAX_IMAGE_PIXELS=None
a=np.array(Image.open(sys.argv[1]).convert('L'))<140
clef=sys.argv[2]; yt=int(float(sys.argv[3])); x0,x1=int(sys.argv[4]),int(sys.argv[5])
xr=int(sys.argv[6]) if len(sys.argv)>6 else x0+40
fr=a[yt-15:yt+130, xr:xr+150].mean(axis=1); ls=[]
for y,v in enumerate(fr):
    if v>.5:
        if ls and y-ls[-1][-1]<=2: ls[-1].append(y)
        else: ls.append([y])
c=[yt-15+sum(l)/len(l) for l in ls]
s=(c[4]-c[0])/4; top=c[0]
y0=int(top-6*s); y1=int(top+10*s)
sub=a[y0:y1,x0:x1]
f=ndimage.binary_fill_holes(sub)
f=ndimage.binary_opening(f,structure=np.ones((max(3,int(s*.55)),1)))
f=ndimage.binary_opening(f,structure=np.ones((1,max(3,int(s*.7)))))
lab,n=ndimage.label(f)
T={'treble':('F',5),'bass':('A',3),'alto':('G',4),'tenor':('E',4)}[clef]; L='CDEFGAB'
out=[]
for i,sl in enumerate(ndimage.find_objects(lab)):
    h=sl[0].stop-sl[0].start; w=sl[1].stop-sl[1].start
    if w<s*.9 or w>s*2.2 or h<s*.6: continue
    nh=max(1,round(h/(s*1.0)))
    hollow=(sub[sl].mean()<.75)
    for j in range(nh):
        yc=y0+sl[0].start+(j+.5)*h/nh; k=(yc-top)/(s/2)
        p=L.index(T[0])+7*T[1]-round(k)
        out.append((x0+(sl[1].start+sl[1].stop)//2, L[p%7]+str(p//7)+('o' if hollow else ''), round(k,1)))
out.sort()
print(' '.join(f'{x}:{n}({k})' for x,n,k in out))
