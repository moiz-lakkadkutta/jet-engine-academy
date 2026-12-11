#!/usr/bin/env python3
# python3 sheet.py outfile.png cols scale file1.png file2.png ...
import sys, os
from PIL import Image, ImageDraw
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
files = sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in files]
w = max(int(i.width * scale) for i in ims); h = max(int(i.height * scale) for i in ims) + 18
rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * (w + 6), rows * (h + 6)), (60, 60, 60))
d = ImageDraw.Draw(S)
for n, (f, im) in enumerate(zip(files, ims)):
    t = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    x, y = (n % cols) * (w + 6), (n // cols) * (h + 6)
    S.paste(t, (x, y + 18)); d.text((x + 3, y + 3), os.path.basename(f)[:60], fill=(255, 255, 0))
S.save(out)
print(out, S.size)
