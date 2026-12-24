# ch2.py img clef y_top_guess x1 x2 ... : chord pitches at each x. Finds the staff lines next to x, then the column near x whose
# black runs (staff lines removed) best look like stacked noteheads, and splits each run into heads one step (third) apart.
import sys; from PIL import Image; import numpy as np; Image.MAX_IMAGE_PIXELS=None
a=np.array(Image.open(sys.argv[1]).convert('L'))<128
clef=sys.argv[2]; yg=float(sys.argv[3])
top={'treble':('F',5),'bass':('A',3),'alto':('G',4),'tenor':('E',4)}[clef]; L='CDEFGAB'
def lines(x):
    for dx in range(0,600,10):
        for xx in (x-40-dx, x+40+dx):
            fr=a[int(yg)-30:int(yg)+150, xx:xx+20].mean(axis=1); ls=[]
            for y,v in enumerate(fr):
                if v>.75:
                    if ls and y-ls[-1][-1]<=2: ls[-1].append(y)
                    else: ls.append([y])
            c=[int(yg)-30+sum(l)/len(l) for l in ls]
            if len(c)==5 and 20<(c[4]-c[0])/4<32: return c
def name(p): return L[p%7]+str(p//7)
for xs in sys.argv[4:]:
    x=int(xs); c=lines(x); st=(c[4]-c[0])/8
    linerows=set()
    for ly in c+[c[0]-2*st*k for k in (1,2,3,4)]+[c[4]+2*st*k for k in (1,2,3,4)]:
        for d in range(-2,3): linerows.add(int(round(ly))+d)
    best=None
    for xc in range(x-18, x+19):
        y0=int(c[0]-st*10); y1=int(c[4]+st*10)
        col=a[y0:y1, xc]
        runs=[]; y=0
        while y<len(col):
            if col[y]:
                e=y
                while e<len(col) and (col[e] or (y0+e in linerows and e+1<len(col) and col[e+1])): e+=1
                runs.append((y0+y,y0+e-1)); y=e
            else: y+=1
        heads=[]
        for r0,r1 in runs:
            h=r1-r0+1
            if h<st*1.3: continue
            n=round(h/(st*2)) if h<st*12 else 0
            if n<1: continue
            for j in range(n): heads.append(r0+(j+.5)*h/n)
        score=len(heads)
        if best is None or score>best[0]: best=(score,xc,heads)
    ks=[(yc-c[0])/st for yc in best[2]]
    ps=[L.index(top[0])+7*top[1]-round(k) for k in ks]
    print(x, 'col', best[1], ' '.join(name(p)+f'({k:.1f})' for p,k in zip(ps,ks)))
