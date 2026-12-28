"""bloom, light rays, vignette. usage: finish.py IN OUT cx cy strength [WxH]"""
import sys, numpy as np
from PIL import Image, ImageFilter
i, o, cx, cy, st = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:6])
im = Image.open(i).convert("RGB"); W, H = im.size; a = np.asarray(im).astype(np.float32)/255
b = np.clip(a-.62, 0, 1)*2.2; bi = Image.fromarray((np.clip(b, 0, 1)*255).astype(np.uint8)); g = np.zeros_like(a)
for r, k in ((.004, .5), (.014, .5), (.04, .6)):
    g += k*np.asarray(bi.filter(ImageFilter.GaussianBlur(r*H))).astype(np.float32)/255
y, x = np.mgrid[0:H, 0:W].astype(np.float32); dx, dy = (x-cx*W)/H, (y-cy*H)/H
halo = np.exp(-(dx**2+dy**2)/(2*st**2))[..., None]*np.array([1, .52, .16])*.20
a = 1-(1-a)*(1-np.clip(g, 0, 1)*.8)*(1-halo)
vx, vy = (x/W-.5)*2, (y/H-.5)*2; a *= (1-.42*np.clip((vx**2+vy**2)/2, 0, 1)**1.2)[..., None]
a += np.random.default_rng(1).normal(0, .006, (H, W, 1))
im = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8))
if len(sys.argv) > 6: im = im.resize(tuple(map(int, sys.argv[6].split("x"))), Image.LANCZOS)
im.save(o)
