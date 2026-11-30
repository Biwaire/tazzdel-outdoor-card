#!/usr/bin/env python3
"""Efface les logos peints dans les photos de la vue de tazzdel (src/tazzdel/view.js).
La carte réécrit ensuite la marque choisie dans l'éditeur à ces endroits (option « brand »).
Usage : python3 tools/debrand.py   (après tools/extract.mjs, avant tools/build.mjs)
Nécessite : pip install opencv-python-headless pillow numpy
"""
import base64, io, re, sys, pathlib
import numpy as np, cv2
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
P = ROOT / 'src/tazzdel/view.js'
s = P.read_text(encoding='utf8')

# zones (x0, y0, x1, y1, mode) en pixels de l'image 1672 × 941
#  dark  = texte sombre sur fond clair · light = texte clair (lumineux) sur fond sombre · all = toute la zone (petits logos)
SCENE = [  # photos jour / nuit de la vue extérieure (BG, BGN, BGN2)
    (650, 518, 736, 562, 'dark'),   # conteneur 1
    (983, 520, 1052, 566, 'dark'),  # conteneur 2
    (1104, 522, 1164, 567, 'dark'), # conteneur 3
    (1300, 531, 1323, 559, 'all'),  # étoile Mercedes (calandre)
    (1311, 521, 1323, 529, 'all'),  # étoile Mercedes (capot)
]
ZEN = [  # vue « Carte Zendure » (IMGS[0])
    (620, 16, 935, 102, 'light'),   # enseigne
    (675, 82, 875, 134, 'light'),   # « SuperCharged »
    (1225, 175, 1365, 255, 'light'),# réservoir (∞ + ZENDURE)
    (1150, 394, 1240, 422, 'dark'), # torse du robot
    (305, 386, 422, 420, 'light'),  # tablette holographique
    (535, 530, 665, 594, 'dark'),   # bloc 1
    (750, 530, 860, 594, 'dark'),   # bloc 2
    (930, 533, 1020, 590, 'dark'),  # bloc 3
    (1065, 535, 1140, 590, 'dark'), # bloc 4
    (755, 770, 860, 800, 'dark'),   # reflet au sol
    (150, 845, 310, 925, 'light'),  # panneau en bas à gauche
    (1408, 596, 1437, 629, 'all'),  # étoile Mercedes
    (1420, 584, 1433, 594, 'all'),
]

def fix(b64, zones, q=84):
    im = np.array(Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGB'))
    if im.shape[1] != 1672: return b64, 0
    bgr = cv2.cvtColor(im, cv2.COLOR_RGB2BGR); L = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)[..., 0].astype(np.int16)
    mask = np.zeros(L.shape, np.uint8)
    for x0, y0, x1, y1, mode in zones:
        r = L[y0:y1, x0:x1]; med = int(np.median(r))
        if mode == 'all': m = np.full(r.shape, 255, np.uint8)
        elif mode == 'dark': m = ((r < med - 28) * 255).astype(np.uint8)
        else: m = ((r > med + 30) * 255).astype(np.uint8)
        m = cv2.dilate(m, np.ones((5, 5), np.uint8) if mode == 'light' else np.ones((3, 3), np.uint8))
        mask[y0:y1, x0:x1] |= m
    out = cv2.inpaint(bgr, mask, 5, cv2.INPAINT_TELEA)
    for x0, y0, x1, y1, mode in zones:        # un léger flou dans la zone efface les restes
        if mode != 'all':
            reg = out[y0:y1, x0:x1]; bl = cv2.GaussianBlur(reg, (0, 0), 1.6)
            mm = cv2.GaussianBlur(mask[y0:y1, x0:x1].astype(np.float32) / 255, (0, 0), 3)[..., None]
            out[y0:y1, x0:x1] = (reg * (1 - mm) + bl * mm).astype(np.uint8)
    buf = io.BytesIO(); Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB)).save(buf, 'JPEG', quality=q, optimize=True)
    return base64.b64encode(buf.getvalue()).decode(), int(mask.sum() // 255)

n = 0
def sub_var(name, zones):
    global s, n
    m = re.search(r"\b" + name + r"='data:image/jpeg;base64,([A-Za-z0-9+/=]+)'", s)
    if not m: print('  absent :', name); return
    new, px = fix(m.group(1), zones); s = s[:m.start(1)] + new + s[m.end(1):]; n += 1; print('  %-6s %6d px effacés' % (name, px))
for v in ('BG', 'BGN', 'BGN2'): sub_var(v, SCENE)
m = re.search(r'var IMGS=\["data:image/jpeg;base64,([A-Za-z0-9+/=]+)"', s)
if m:
    new, px = fix(m.group(1), ZEN); s = s[:m.start(1)] + new + s[m.end(1):]; n += 1; print('  IMGS0  %6d px effacés' % px)
else: print('  absent : IMGS[0]')
P.write_text(s, encoding='utf8')
(ROOT / 'src/tazzdel/DEBRANDED').write_text('logos effacés\n')
print('OK : %d photos sans logo' % n)
