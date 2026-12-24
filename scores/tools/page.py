# page.py img : list staves (top line y) and bar lines (x) of a score page; then with "staff#:clef ..." prints noteheads per bar.
# usage: page.py img            -> staves and barlines
#        page.py img 15:treble 16:alto ...  -> notes per bar for those staves
import sys, subprocess
from PIL import Image; import numpy as np
Image.MAX_IMAGE_PIXELS = None
img = sys.argv[1]; a = np.array(Image.open(img).convert('L')) < 128
H, W = a.shape
def staves():
    found = {}
    for xa in range(int(W*.25), int(W*.9), int(W*.08)):
        fr = a[:, xa:xa+40].mean(axis=1); ls = []
        for y, v in enumerate(fr):
            if v > .7:
                if ls and y - ls[-1][-1] <= 3: ls[-1].append(y)
                else: ls.append([y])
        c = [sum(l)/len(l) for l in ls]; i = 0
        while i <= len(c) - 5:
            d = np.diff(c[i:i+5])
            if d.max() - d.min() < 6 and 18 < d.mean() < 36:
                key = round(c[i] / 40)
                found.setdefault(key, []).append((c[i], c[i+4])); i += 5
            else: i += 1
    out = []
    for k in sorted(found):
        v = found[k]
        if len(v) >= 3: out.append((float(np.median([x[0] for x in v])), float(np.median([x[1] for x in v]))))
    # merge near-duplicates
    m = []
    for s in out:
        if m and abs(s[0] - m[-1][0]) < 30: continue
        m.append(s)
    return m
S = staves()
def barlines(y0, y1):
    col = a[int(y0):int(y1), :].mean(axis=0)
    xs = [x for x in range(int(W*.08), W) if col[x] > .80]
    g = []
    for x in xs:
        if g and x - g[-1][-1] <= 3: g[-1].append(x)
        else: g.append([x])
    return [int(np.mean(x)) for x in g]
if len(sys.argv) == 2:
    for i, s in enumerate(S): print(i, round(s[0]), round(s[1]))
    # systems: groups of staves joined by bar lines; print bar lines for the span of all staves found per system guess
    print('barlines (all staves):', barlines(S[0][0], S[-1][1]))
    sys.exit()
for arg in sys.argv[2:]:
    k, clef = arg.split(':'); k = int(k); t, b = S[k]
    bl = barlines(t, b)
    r = subprocess.run(['python3', '-I', '/tmp/tools/meas2.py', img, clef, str(t), str(int(W*.08)), str(W - 60)], capture_output=True, text=True).stdout.split()
    notes = []
    for tok in r:
        x, rest = tok.split(':', 1); notes.append((int(x), rest))
    bars = [[] for _ in range(len(bl) + 1)]
    for x, n in notes:
        i = sum(1 for b_ in bl if b_ < x); bars[i].append(n.split('(')[0] + ('?' if abs(float(n.split('(')[1][:-1]) % 1 - .5) < .2 else ''))
    print(f'staff {k} ({clef}) bars at {bl}')
    for i, bn in enumerate(bars):
        if bn: print(f'  bar{i}:', ' '.join(bn))
