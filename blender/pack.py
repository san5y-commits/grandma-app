"""Packs 30 frames per exercise into one WebP: 6 across, 5 down.  python3 pack.py FRAMES OUT"""
import sys, os
from PIL import Image
src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
for n in "0R 1R 1L 2R 2L 3R 4R 4L 5R".split():
    s=Image.new("RGB",(480*6,420*5))
    for i in range(30): s.paste(Image.open(f"{src}/{n}-{i:02d}.png").convert("RGB"),(i%6*480,i//6*420))
    s.save(f"{out}/{n}-30.webp",quality=80,method=6)
