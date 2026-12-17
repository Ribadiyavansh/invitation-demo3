# Makes the light WebP copies that build-single.js inlines into invitation-single.html.
# The hosted site keeps using the full JPEGs in images/.
# Usage, from this folder:  python make-single-images.py  then  node build-single.js
from PIL import Image
import os, glob
MAXW = {"scene-wide": 1440, "venue": 960, "door": 900, "scene-tall": 900, "closing": 900}
out = os.path.join("images", "single"); os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob("images/*.jpg")):
    name = os.path.splitext(os.path.basename(f))[0]
    if name == "og-cover": continue          # stays a real URL for link previews
    im = Image.open(f).convert("RGB")
    w = MAXW.get(name, 720)                  # gallery photos: 720 wide
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    dst = os.path.join(out, name + ".webp")
    im.save(dst, "WEBP", quality=68, method=6)
    print(f"{name}: {os.path.getsize(f)//1024} KB jpg -> {os.path.getsize(dst)//1024} KB webp")
