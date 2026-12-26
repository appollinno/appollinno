"""The pod: one bent tube per pose (spine + radius profile -> signed distance -> contour), plus the extra monoline letters.
python tools/art.py [sheet.png] -> art.json, glyphs.json"""
import json, math, os, sys
import numpy as np
from sdf import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..')
RP = [(0, .022), (.08, .026), (.2, .05), (.38, .098), (.56, .125), (.72, .118), (.83, .092), (.885, .062), (.92, .034), (1, .02)]
def spine(bend, n=61):
    u = np.linspace(0, 1, n); th = math.radians(bend) * (.5 - u); ds = 1 / (n - 1)
    x = np.r_[0, np.cumsum(np.cos(th[:-1]) * ds)]; y = np.r_[0, np.cumsum(np.sin(th[:-1]) * ds)]
    return u, x - x[n // 2], y - y[n // 2], th
def dolphin(bend, fluke=0, pec=0):
    u, x, y, th = spine(bend); st = .011
    gx = np.arange(-.85, .85, st); gy = np.arange(-.75, .6, st); X, Y = np.meshgrid(gx, gy)
    r = np.interp(u, *zip(*RP))
    def P(uu, off=0):                       # point on the body, off = metres toward the back
        a = np.interp(uu, u, th); return np.array([np.interp(uu, u, x) - math.sin(a) * off, np.interp(uu, u, y) + math.cos(a) * off]), a
    F = np.full(X.shape, 9.)
    for i in range(0, len(u) - 2, 2): F = np.minimum(F, sd_capsule(X, Y, (x[i], y[i]), (x[i + 2], y[i + 2]), r[i], r[i + 2]))
    a0, _ = P(.60, .10); a1, _ = P(.43, .085); tip, _ = P(.40, .255)          # dorsal fin, swept back
    F = smin(F, sd_tri(X, Y, a0, tip, a1, .008), .03)
    b0, an = P(.74, -.085); d = an + math.radians(180 + 52 + pec)               # flipper
    F = smin(F, sd_capsule(X, Y, b0, b0 + .20 * np.array([math.cos(d), math.sin(d)]), .036, .012), .025)
    t0, an = P(.02)                                                         # flukes: two swept lobes
    for s in (1, -1):
        d = an + math.pi + s * math.radians(52) + math.radians(fluke); e = t0 + .2 * np.array([math.cos(d), math.sin(d)])
        F = smin(F, sd_capsule(X, Y, t0, e, .036, .012), .02)
    L = max(marching(F, gx[0], gy[0], st), key=len)
    L = smooth(resample(np.vstack([L, L[:1]]), .012)[:-1], 2, True)
    cut, _ = P(.5, -.125)
    o = rdp(split_loop(L, cut, .03), .0016)
    e, _ = P(.845, .028); eye = [e + .016 * np.array([math.cos(a), math.sin(a)]) for a in np.linspace(.4, 5.9, 14)]
    belly = [P(q, -.052 + .02 * math.sin((q - .3) / .42 * math.pi))[0] for q in np.linspace(.3, .72, 14)]
    mouth = [P(q, -.012 - .012 * (q < .9))[0] for q in (.86, .9, .95, .985)]
    return dict(outline=r2(o), eye=r2(eye), belly=r2(belly), mouth=r2(mouth))
POSES = dict(glide=(8, 0), up=(34, 14), arch=(88, 20), dive=(62, -18), gather=(118, 30), kick=(-22, -26), limp=(-58, -10))
art = {k: dolphin(*v) for k, v in POSES.items()}
json.dump(art, open(os.path.join(OUT, 'art.json'), 'w'))
src = sys.argv[2] if len(sys.argv) > 2 else os.path.join(OUT, 'glyphs.json')
g = json.load(open(src))['lat']
g['N'] = dict(w=6, u=[[[0, 10], [0, 0], [6, 10], [6, 0]]])
g['U'] = dict(w=5.8, u=[[[0, 0], [0, 6.8], [.5, 8.7], [1.7, 9.8], [2.9, 10], [4.1, 9.8], [5.3, 8.7], [5.8, 6.8], [5.8, 0]]])
g['-'] = dict(w=3.4, u=[[[0, 5], [3.4, 5]]])
g['1'] = dict(w=2.4, u=[[[0, 2.1], [2.2, 0], [2.2, 10]]])
g['2'] = dict(w=5.6, u=[[[.1, 2.5], [.7, .9], [2.6, 0], [4.6, .7], [5.4, 2.4], [4.9, 4.4], [0, 10], [5.6, 10]]])
g['3'] = dict(w=5.6, u=[[[.2, 1.5], [1.4, .2], [3, 0], [4.7, .7], [5.2, 2.4], [4.6, 4.1], [2.4, 4.8], [4.8, 5.4], [5.6, 7.3], [4.9, 9.2], [3, 10], [1.2, 9.7], [0, 8.4]]])
json.dump({'lat': g}, open(os.path.join(OUT, 'glyphs.json'), 'w'))
if len(sys.argv) > 1:
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (1680, 760), '#0a1020'); dr = ImageDraw.Draw(im)
    for i, (k, a) in enumerate(art.items()):
        cx, cy = 210 + (i % 4) * 420, 190 + (i // 4) * 380
        for nme, q in a.items(): dr.line([(cx + 240 * p[0], cy - 240 * p[1]) for p in q], fill='#ff60a0' if nme == 'eye' else '#30f0d8', width=5 if nme == 'outline' else 3, joint='curve')
        dr.text((cx - 180, cy + 150), k, fill='white')
    im.save(sys.argv[1])
