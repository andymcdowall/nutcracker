import sys, glob
from PIL import Image, ImageDraw
files = sorted(glob.glob('/tmp/score/lo-*.png'))
cols, rows = 8, 3
for s in range(0, len(files), cols*rows):
    chunk = files[s:s+cols*rows]
    ims = [Image.open(f) for f in chunk]
    w, h = ims[0].size
    sheet = Image.new('L', (cols*w, rows*(h+14)), 255)
    d = ImageDraw.Draw(sheet)
    for i, (f, im) in enumerate(zip(chunk, ims)):
        x, y = (i % cols)*w, (i//cols)*(h+14)
        sheet.paste(im, (x, y+14)); d.text((x+3, y), str(s+i+1), fill=0)
    sheet.save(f'/tmp/score/sheet{s//(cols*rows)}.png')
print(w, h)
