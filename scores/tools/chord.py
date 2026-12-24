# chord.py img clef y_top_guess x [x ...] : pitches of all noteheads stacked at each x (a chord), using the staff lines measured at x
import sys; from PIL import Image; import numpy as np; Image.MAX_IMAGE_PIXELS=None
a=np.array(Image.open(sys.argv[1]).convert('L'))<128
clef=sys.argv[2]; yg=float(sys.argv[3])
top={'treble':('F',5),'bass':('A',3),'alto':('G',4),'tenor':('E',4)}[clef]; L='CDEFGAB'
def lines(x):
    for dx in range(0,500,20):
        for xx in (x+dx,x-dx):
            fr=a[int(yg)-30:int(yg)+150, xx:xx+30].mean(axis=1); ls=[]
            for y,v in enumerate(fr):
                if v>.75:
                    if ls and y-ls[-1][-1]<=2: ls[-1].append(y)
                    else: ls.append([y])
            c=[int(yg)-30+sum(l)/len(l) for l in ls]
            if len(c)==5 and 20<(c[4]-c[0])/4<32: return c
for xs in sys.argv[4:]:
    x=int(xs); c=lines(x); st=(c[4]-c[0])/8
    full=a[:, max(0,x-80):x+80].mean(axis=1)
    out=[]
    for xc in range(x-12, x+13, 4):
        w=a[int(c[0]-st*9):int(c[4]+st*9), xc-int(st*.6):xc+int(st*.6)].mean(axis=1)
        y0=int(c[0]-st*9); rows=[y0+i for i,v in enumerate(w) if v>.7 and full[y0+i]<.55]
        g=[]
        for y in rows:
            if g and y-g[-1][-1]<=2: g[-1].append(y)
            else: g.append([y])
        for r in g:
            h=r[-1]-r[0]+1
            if st*.9<=h<=st*2.6:   # one head (or two stacked a step apart: split)
                n=max(1,round(h/(st*1.9)))
                for j in range(n):
                    yc=r[0]+(j+.5)*h/n; k=(yc-c[0])/st; p=L.index(top[0])+7*top[1]-round(k); out.append(p)
            elif h>st*2.6 and h<=st*4.2:
                for j in range(2):
                    yc=r[0]+(j+.5)*h/2; k=(yc-c[0])/st; p=L.index(top[0])+7*top[1]-round(k); out.append(p)
    ps=sorted(set(out), reverse=True)
    print(x, ' '.join(L[p%7]+str(p//7) for p in ps))
