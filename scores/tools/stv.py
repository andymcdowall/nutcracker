import sys; from PIL import Image; import numpy as np; Image.MAX_IMAGE_PIXELS=None
a=np.array(Image.open(sys.argv[1]).convert('L'))<128
res={}
for xa in (1500,2600,3700,4600):
  fr=a[400:6300,xa:xa+40].mean(axis=1); ls=[]
  for y,v in enumerate(fr):
    if v>.7:
      if ls and y-ls[-1][-1]<=3: ls[-1].append(y)
      else: ls.append([y])
  c=[400+sum(l)/len(l) for l in ls]; i=0
  while i<=len(c)-5:
    d=np.diff(c[i:i+5])
    if d.max()-d.min()<7 and 20<d.mean()<34:
      k=round(c[i]/60); res.setdefault(k,[]).append(c[i]); i+=5
    else: i+=1
out=sorted(round(float(np.median(v))) for v in res.values())
m=[]
for s in out:
  if m and s-m[-1]<60: continue
  m.append(s)
print(sys.argv[1], len(m), m)
