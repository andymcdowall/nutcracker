# colrun.py img x1 x2 ... : for each x, dark vertical runs (y0-y1) longer than 7px, ignoring 1-3px staff lines
import sys; from PIL import Image; import numpy as np
a=np.array(Image.open(sys.argv[1]).convert('L'))<128
for xs in sys.argv[2:]:
    x=int(xs); res=[]
    for dx in (-3,0,3):
        col=a[:,x+dx]; ys=np.where(col)[0]; r=[]
        for y in ys:
            if r and y-r[-1][-1]<=1: r[-1].append(y)
            else: r.append([y])
        res.append([(q[0],q[-1]) for q in r if q[-1]-q[0]>=6])
    print(x,res[1])
