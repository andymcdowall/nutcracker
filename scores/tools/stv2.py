# stv2.py img x : staff top lines at column x (5 evenly spaced lines)
import sys; from PIL import Image; import numpy as np; Image.MAX_IMAGE_PIXELS=None
a=np.array(Image.open(sys.argv[1]).convert('L'))<128
out=[]
for x in map(int, sys.argv[2:]):
  fr=a[300:a.shape[0]-200,x:x+30].mean(axis=1); ls=[]
  for y,v in enumerate(fr):
    if v>.7:
      if ls and y-ls[-1][-1]<=3: ls[-1].append(y)
      else: ls.append([y])
  c=[300+sum(l)/len(l) for l in ls]; i=0; st=[]
  while i<=len(c)-5:
    d=np.diff(c[i:i+5])
    if d.max()-d.min()<5 and 22<d.mean()<32: st.append(round(c[i])); i+=5
    else: i+=1
  print(x, len(st), st)
