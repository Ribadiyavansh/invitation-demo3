# python make-images.py  → web images in images/ from the full-size pictures in originals/
import cv2, numpy as np
from pathlib import Path
here = Path(__file__).parent; O = here / "originals"; I = here / "images"; W, H = 1720, 1290; R = 90
names = ["dusk", "mehendi", "haldi", "wedding", "brunch"]
def save(n, im, q): cv2.imwrite(str(I / f"{n}.webp"), im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, im.shape[1], im.shape[0], (I / f"{n}.webp").stat().st_size // 1024, "KB")
pics = {n: cv2.imread(str(O / f"{n}.png")) for n in names}; h, w = pics["dusk"].shape[:2]
# The generator's mark is one even, see-through white star, so it can be subtracted
cx, cy = w-292, h-292; y, x = np.mgrid[-R:R, -R:R].astype(float)
MARK = dict(dusk=(63.5, .29), mehendi=(63.5, .485), haldi=(63.5, .265), wedding=(63.5, .485), brunch=(63.5, .285), door=(54.8, .28))   # size and strength of the see-through star
def clean(im, cx, cy, n):
    r, k = MARK[n]; d = (np.abs(x/r)**.67 + np.abs(y/r)**.67)**(1/.67); g = np.hypot(*np.gradient(d))+1e-6
    a = k/(1+np.exp(np.clip((d-1)/g/.55, -40, 40))); s = im[cy-R:cy+R, cx-R:cx+R].astype(float); t = np.clip((s-255*a[..., None])/(1-a[..., None]), 0, 255).astype(np.uint8)
    rim = ((np.abs((d-1)/g) < 1.8) & (np.maximum(abs(x), abs(y)) < r+3)).astype(np.uint8)*255; im = im.copy(); im[cy-R:cy+R, cx-R:cx+R] = cv2.inpaint(t, rim, 3, cv2.INPAINT_TELEA); return im
sheet = []
hsv = cv2.cvtColor(cv2.resize(pics["dusk"], (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2HSV)
blue = cv2.inRange(hsv, (98, 70, 60), (125, 255, 255)); blue[int(H*.32):] = 0        # sky, balustrade gaps included
_, lab, st, _ = cv2.connectedComponentsWithStats(blue); keep = np.isin(lab, [i for i in range(1, len(st)) if st[i][4] > 25 and (st[i][1] == 0 or (st[i][0] > 1030 and st[i][1] < 215))]); sky = keep.astype(np.uint8)*255
S = 412; save("sky", cv2.GaussianBlur(sky, (3, 3), 0)[:S], 82)
solid = cv2.erode(sky, np.ones((7, 7)))[:S]
for n in names:
    im = cv2.resize(clean(pics[n], cx, cy, n), (W, H), interpolation=cv2.INTER_AREA); save(n, im, 72)
    s = cv2.resize(im[:S], (430, 103), interpolation=cv2.INTER_AREA); g = cv2.resize(solid, (430, 103), interpolation=cv2.INTER_NEAREST)
    s = cv2.inpaint(s, (g < 255).astype(np.uint8)*255, 4, cv2.INPAINT_TELEA); save("sky-"+n, cv2.GaussianBlur(s, (0, 0), 3), 90)      # the sky alone, continued behind the roofs
    sheet.append(cv2.resize(im[930:1250, 1300:1720], None, fx=1.4, fy=1.4))
door = cv2.imread(str(O / "door.png")); dh, dw = door.shape[:2]
d = cv2.resize(clean(door, dw-255, dh-255, "door"), (1080, 1920), interpolation=cv2.INTER_AREA)
ring = np.zeros((1920, 1080), np.uint8); cv2.ellipse(ring, (642, 1068), (40, 62), 0, 0, 360, 255, -1); d = cv2.inpaint(d, ring, 7, cv2.INPAINT_TELEA)   # the ring is built in 3D
save("door", d, 78); sheet.append(cv2.resize(d[1600:1920, 660:1080], None, fx=1.4, fy=1.4)); cv2.imwrite(str(O / "check.jpg"), np.vstack([np.hstack(sheet[:3]), np.hstack(sheet[3:])])); cv2.imwrite(str(O / "check2.jpg"), np.hstack([d[900:1240, 400:900]]))
