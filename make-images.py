# python make-images.py  → web images in images/ from the full-size pictures in originals/
import cv2, numpy as np
from pathlib import Path
here = Path(__file__).parent; O = here / "originals"; I = here / "images"; W, H = 1720, 1290; R = 90
names = ["dusk", "mehendi", "haldi", "wedding", "brunch"]
def save(n, im, q): cv2.imwrite(str(I / f"{n}.webp"), im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, im.shape[1], im.shape[0], (I / f"{n}.webp").stat().st_size // 1024, "KB")
pics = {n: cv2.imread(str(O / f"{n}.png")) for n in names}; h, w = pics["dusk"].shape[:2]
# The generator's mark is one even, see-through white star, so it can be subtracted
cx, cy = w-292, h-292; y, x = np.mgrid[-R:R, -R:R].astype(float)
MARK = {"crowd-"+n: (63.5, None) for n in names[1:]}; MARK.update(dusk=(63.5, .29), mehendi=(63.5, .485), haldi=(63.5, .265), wedding=(63.5, .485), brunch=(63.5, .285), door=(54.8, .28))   # size and strength of the see-through star
def clean(im, cx, cy, n):
    r, k = MARK[n]; d = (np.abs(x/r)**.67 + np.abs(y/r)**.67)**(1/.67); g = np.hypot(*np.gradient(d))+1e-6
    s = im[cy-R:cy+R, cx-R:cx+R].astype(float); e = (d-1)/g
    if k is None:                                                                    # strength not known: take the one that makes the rim disappear
        ang = np.round(np.arctan2(y, x)*18/np.pi).astype(int); far = np.maximum(abs(x), abs(y)) < r*.8; pr = [(s[far & (ang == q) & (e > -7) & (e < -2.5)], s[far & (ang == q) & (e > 2.5) & (e < 7)]) for q in np.unique(ang)]; pr = [(np.median(p, 0), np.median(q, 0)) for p, q in pr if len(p) > 4 and len(q) > 4]
        k = min(np.arange(.1, .6, .005), key=lambda v: np.mean([np.minimum(np.abs((p-255*v)/(1-v)-q), 25).mean() for p, q in pr])); print(n, "mark strength", round(k, 3))
    a = k/(1+np.exp(np.clip(e/.55, -40, 40))); t = np.clip((s-255*a[..., None])/(1-a[..., None]), 0, 255).astype(np.uint8)
    rim = ((np.abs((d-1)/g) < 1.8) & (np.maximum(abs(x), abs(y)) < r+3)).astype(np.uint8)*255; im = im.copy(); im[cy-R:cy+R, cx-R:cx+R] = cv2.inpaint(t, rim, 3, cv2.INPAINT_TELEA); return im
sheet = []
hsv = cv2.cvtColor(cv2.resize(pics["dusk"], (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2HSV)
blue = cv2.inRange(hsv, (98, 70, 60), (125, 255, 255)); blue[int(H*.32):] = 0        # sky, balustrade gaps included
_, lab, st, _ = cv2.connectedComponentsWithStats(blue); keep = np.isin(lab, [i for i in range(1, len(st)) if st[i][4] > 25 and (st[i][1] == 0 or (st[i][0] > 1030 and st[i][1] < 215))]); sky = keep.astype(np.uint8)*255
S = 412; save("sky", cv2.GaussianBlur(sky, (3, 3), 0)[:S], 82)
solid = cv2.erode(sky, np.ones((7, 7)))[:S]
for n in names:
    crowd = "crowd-"+n; src = cv2.imread(str(O / f"{crowd}.png")) if n != "dusk" else None
    if n in ("dusk", "wedding"): save(n, cv2.resize(clean(pics[n], cx, cy, n), (W, H), interpolation=cv2.INTER_AREA), 72)      # the empty courtyard, for the walk in and the lamps
    im = cv2.resize(clean(pics[n], cx, cy, n) if src is None else clean(src, cx, cy, crowd), (W, H), interpolation=cv2.INTER_AREA)
    if src is not None: save(crowd, im, 74)
    s = cv2.resize(im[:S], (430, 103), interpolation=cv2.INTER_AREA); g = cv2.resize(solid, (430, 103), interpolation=cv2.INTER_NEAREST)
    s = cv2.inpaint(s, (g < 255).astype(np.uint8)*255, 4, cv2.INPAINT_TELEA); save("sky-"+n, cv2.GaussianBlur(s, (0, 0), 3), 90)      # the sky alone, continued behind the roofs
    sheet.append(cv2.resize(im[930:1250, 1300:1720], None, fx=1.4, fy=1.4))
door = cv2.imread(str(O / "door.png")); dh, dw = door.shape[:2]
d = cv2.resize(clean(door, dw-255, dh-255, "door"), (1080, 1920), interpolation=cv2.INTER_AREA)
ring = np.zeros((1920, 1080), np.uint8); cv2.ellipse(ring, (642, 1068), (40, 62), 0, 0, 360, 255, -1); d = cv2.inpaint(d, ring, 7, cv2.INPAINT_TELEA)   # the ring is built in 3D
save("door", d, 78); sheet.append(cv2.resize(d[1600:1920, 660:1080], None, fx=1.4, fy=1.4)); cv2.imwrite(str(O / "check.jpg"), np.vstack([np.hstack(sheet[:3]), np.hstack(sheet[3:])])); cv2.imwrite(str(O / "check2.jpg"), np.hstack([d[900:1240, 400:900]]))

# Close-ups, wall and cloth: cropped so the generator's mark falls outside the picture
for n, x0 in dict(mehendi=323, haldi=290, wedding=230, brunch=290).items(): c = cv2.imread(str(O / f"close-{n}.png")); save("close-"+n, cv2.resize(c[:, x0:x0+1690], (1080, 1120), interpolation=cv2.INTER_AREA), 76)
save("wall", cv2.resize(cv2.imread(str(O / "wall.png"))[:1388], (1400, 832), interpolation=cv2.INTER_AREA), 90)
save("cloth", cv2.resize(cv2.imread(str(O / "cloth.png"))[:1388, :1388], (1024, 1024), interpolation=cv2.INTER_AREA), 62)
# Six flowers and petals cut from their blue paper into one small sheet with transparency
f = cv2.imread(str(O / "flowers.png")).astype(np.float32); fh, fw = f.shape[:2]; cells = []
for r, c in [(0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2)]:
    px, py = [(490, 530), (1165, 530), (1825, 530), (483, 1240), (1165, 1250), (1825, 1230)][r*3+c]; h = 320; p = f[py-h:py+h, px-h:px+h]
    b, g, rd = p[..., 0], p[..., 1], p[..., 2]; blue = b - np.maximum(g, rd); top = np.maximum(g, rd); core = np.clip((26 - blue)/22, 0, 1)*np.clip((top - (46 if (r, c) == (1, 2) else 84))/18, 0, 1)      # neither blue paper nor shadow
    m = (core > .4).astype(np.uint8); nn, lab, st, _ = cv2.connectedComponentsWithStats(m); big = lab == lab[h-60:h+60, h-60:h+60][m[h-60:h+60, h-60:h+60] > 0][0] if m[h-60:h+60, h-60:h+60].any() else m > 0
    big |= np.isin(lab, [i for i in range(1, nn) if st[i][4] > 900]); a = core*cv2.dilate(big.astype(np.uint8), np.ones((5, 5))); fill = np.zeros_like(m); cv2.drawContours(fill, cv2.findContours((a > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], -1, 1, -1) if (r, c) != (0, 2) else None; a = np.maximum(a, cv2.erode(fill, np.ones((5, 5))))
    p = p.copy(); p[..., 0] = np.minimum(b, np.maximum(g, rd)*(1. if (r, c) == (0, 2) else .8)); ys, xs = np.where(a > .5); q = max(np.ptp(xs), np.ptp(ys))//2+8; ox, oy = (xs.min()+xs.max())//2, (ys.min()+ys.max())//2
    p = cv2.copyMakeBorder(np.dstack([p, a*255]), 200, 200, 200, 200, cv2.BORDER_CONSTANT)[oy+200-q:oy+200+q, ox+200-q:ox+200+q]; al = p[..., 3:]/255; w8 = cv2.resize(np.dstack([p[..., :3]*al, al]), (188, 188), interpolation=cv2.INTER_AREA)
    o = np.zeros((192, 192, 4), np.float32); aa = w8[..., 3:]; o[2:190, 2:190] = np.dstack([w8[..., :3]/np.maximum(aa, 1e-3), aa*255]); cells.append(o)
save("flowers", np.clip(np.vstack([np.hstack(cells[:3]), np.hstack(cells[3:])]), 0, 255).astype(np.uint8), 86)
