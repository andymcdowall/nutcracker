import glob
from PIL import Image, ImageDraw
files = sorted(glob.glob('/tmp/full/lo-*.png'))
cols, rows = 16, 4
for s in range(0, len(files), cols*rows):
    chunk = files[s:s+cols*rows]
    ims = [Image.open(f) for f in chunk]
    w, h = ims[0].size
    sheet = Image.new('L', (cols*w, rows*(h+12)), 255)
    d = ImageDraw.Draw(sheet)
    for i, im in enumerate(ims):
        x, y = (i % cols)*w, (i//cols)*(h+12)
        sheet.paste(im, (x, y+12)); d.text((x+3, y), str(s+i+1), fill=0)
    sheet.save(f'/tmp/full/sheet{s//(cols*rows)}.png')
print(w, h)
