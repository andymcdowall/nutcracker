# loc.py img y_guess_top x : exact 5 staff lines near a guessed top line, measured in a 60px window at x (searching spans clear of notes)
import sys; from PIL import Image; import numpy as np; Image.MAX_IMAGE_PIXELS=None
a=np.array(Image.open(sys.argv[1]).convert('L'))<128
yt=float(sys.argv[2]); x=int(sys.argv[3])
for dx in range(0,600,30):
  for xx in (x+dx, x-dx):
    fr=a[int(yt)-25:int(yt)+140, xx:xx+40].mean(axis=1)
    ls=[]
    for y,v in enumerate(fr):
        if v>.75:
            if ls and y-ls[-1][-1]<=2: ls[-1].append(y)
            else: ls.append([y])
    c=[int(yt)-25+sum(l)/len(l) for l in ls]
    if len(c)==5 and 24<(c[4]-c[0])/4<30: print(xx, round(c[0],1), round(c[4],1)); sys.exit()
print('none')
