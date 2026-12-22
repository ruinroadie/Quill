#!/usr/bin/env python3
"""Renders the six game boards of Lava Duel (duel/boards/<id>-l.webp wide, -p.webp upright, -bg.webp surroundings).
All boards share ONE geometry (GEO). It has to match the numbers in duel/css/duel.css. A board only changes material and light.
Run: python3 duel/tools/boards.py [board ...]   or: … frames   (needs numpy + Pillow, only for us, not for the game)"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
from multiprocessing import Pool
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'boards')
F = np.float32
def five(x, y, w, h, p): return [(x + i * p, y, w, h) for i in range(5)]
GEO = {
 'l': dict(W=1160, H=590, k=1.6, rim=15, slots=five(224, 34, 128, 179, 146) + five(224, 377, 128, 179, 146),
   small=[(30, 64, 84, 118), (122, 64, 84, 118), (30, 407, 84, 118), (122, 407, 84, 118), (76, 236, 84, 118)],
   piles=[(954, 64, 84, 118), (1046, 64, 84, 118), (954, 407, 84, 118), (1046, 407, 84, 118)],
   chan=(212, 243, 736, 104), seg=five(224, 257, 128, 76, 146), plaque=[(966, 253, 164, 84)]),
 'p': dict(W=400, H=430, k=2.1, rim=6, slots=five(13, 78, 70, 98, 76) + five(13, 254, 70, 98, 76),
   small=[(13, 13, 40, 56), (59, 13, 40, 56), (13, 361, 40, 56), (59, 361, 40, 56), (180, 13, 40, 56)],
   piles=[(301, 13, 40, 56), (347, 13, 40, 56), (301, 361, 40, 56), (347, 361, 40, 56)],
   chan=(9, 186, 382, 58), seg=five(13, 194, 70, 42, 76), plaque=[])}
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * (t[..., None] if a.ndim == 3 or np.ndim(b) == 1 and t.ndim == 2 else t)
def col(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], F) ** 2.2
def blur(a, r):
    r = max(1, int(r))
    for _ in range(2):
        for ax in (0, 1):
            p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)], mode='edge'); c = np.cumsum(p, ax, dtype=np.float64); n = a.shape[ax]
            a = ((np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, np.arange(0, n), ax)) / (2 * r + 1)).astype(F)
    return a
class B:
    def __init__(s, g, seed):
        s.g = g; s.k = g['k']; s.w, s.h = int(g['W'] * s.k), int(g['H'] * s.k); s.rs = np.random.default_rng(seed)
        y, x = np.mgrid[0:s.h, 0:s.w].astype(F); s.x, s.y = x / s.k, y / s.k
        s.u = 1 if g['W'] > 500 else .55
        s.H = np.zeros((s.h, s.w), F); s.C = np.ones((s.h, s.w, 3), F) * .2; s.G = np.zeros_like(s.H) + .1; s.E = np.zeros_like(s.C)
        s.dslot = s.sd(g['slots'], 11 * s.u + 1); s.dsm = s.sd(g['small'], 8 * s.u + 1); s.dpi = s.sd(g['piles'], 8 * s.u + 1); s.dseg = s.sd(g['seg'], 15 * s.u); s.dch = s.sd([g['chan']], 24 * s.u); s.dpl = s.sd(g['plaque'], 10) if g['plaque'] else np.full_like(s.H, 99)
        s.all = np.minimum.reduce([s.dslot, s.dsm, s.dpi, s.dpl]); s.edge = -s.sd([(0, 0, g['W'], g['H'])], 16 * s.u)
    def sd(s, rs, r):
        d = np.full((s.h, s.w), 1e9, F)
        for x, y, w, h in rs:
            qx = np.abs(s.x - x - w / 2) - w / 2 + r; qy = np.abs(s.y - y - h / 2) - h / 2 + r
            d = np.minimum(d, np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r)
        return d
    def noise(s, cell, sx=1, sy=1):
        cw, chh = max(2, int(s.g['W'] / (cell * sx)) + 3), max(2, int(s.g['H'] / (cell * sy)) + 3)
        a = Image.fromarray(s.rs.random((chh, cw)).astype(F)); return np.asarray(a.resize((int(cw * cell * sx * s.k), int(chh * cell * sy * s.k)), Image.BICUBIC), F)[:s.h, :s.w]
    def fbm(s, cell, n=5, sx=1, sy=1):
        o = np.zeros((s.h, s.w), F); a = 1; t = 0
        for i in range(n):
            if cell * s.k < 1.2: break
            o += s.noise(max(cell, 1), sx, sy) * a; t += a; a *= .55; cell /= 2
        return o / t
    def vor(s, n, warp=0):
        x, y = s.x, s.y
        if warp: x = x + (s.fbm(50 * s.u, 3) - .5) * warp; y = y + (s.fbm(50 * s.u, 3) - .5) * warp
        a = np.full_like(x, 1e9); b = a.copy(); idx = np.zeros_like(x, np.int32)
        for i in range(n):
            px, py = s.rs.random() * s.g['W'], s.rs.random() * s.g['H']; d = np.hypot(x - px, y - py); m = d < a; b = np.where(m, a, np.minimum(b, d)); idx = np.where(m, i, idx); a = np.where(m, d, a)
        return a, b - a, idx
    def paint(s, m, c, gl=None): s.C = s.C + (np.asarray(c, F) - s.C) * m[..., None]; s.G = s.G if gl is None else s.G + (gl - s.G) * m
    # the shared joinery: recessed places, their frames, the lava channel and the rim – only depth, width and material differ
    def recess(s, d, depth, frame, fw, fh, fcol, fg, floor, fl=.55, soft=2.2):
        inn = ss(0, -soft, d); f = ss(-.4, .4, d) * ss(fw + .5, fw - .5, d); flat = np.maximum(inn * .78, f * .92) if frame else inn * .6; s.H = s.H + (blur(s.H, 16 * s.k * s.u) - s.H) * flat
        s.H = s.H - inn * depth + f * fh * np.sqrt(np.clip(1 - ((d - fw / 2) / (fw / 2)) ** 2, 0, 1)); s.paint(inn * fl, floor)
        if frame: s.paint(f, fcol, fg)
    def rivets(s, pts, r, c, h=3):
        for px, py in pts:
            d = np.hypot(s.x - px, s.y - py); m = ss(r, r - .8, d); s.H += m * h * np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1)); s.paint(m, c, .5)
    def light(s, amb, key, warm=1., spec=1., ao=1., L=(-.42, -.62, .66), bump=1.):
        k = s.k; H = s.H * bump; gy, gx = np.gradient(H * k, axis=(0, 1)); n = np.stack([-gx, -gy, np.ones_like(gx)], -1) * np.array([.55, .55, 1], F); n /= np.linalg.norm(n, axis=-1, keepdims=True)
        L = np.array(L, F); L /= np.linalg.norm(L); dif = np.clip(n @ L, 0, 1); hv = L + np.array([0, .15, 1], F); hv /= np.linalg.norm(hv); sp = np.clip(n @ hv, 0, 1) ** 38
        occ = np.clip((blur(H, 7 * k * s.u) - H) * .11 * ao, 0, .8); occ = np.maximum(occ, np.clip((blur(H, 2.4 * k * s.u) - H) * .12 * ao, 0, .65))
        cy = s.g['chan'][1] + s.g['chan'][3] / 2; dy = s.y - cy; w = np.exp(-np.abs(dy) / (70 * s.u)) * warm * ss(s.g['W'] * .56, s.g['W'] * .3, np.abs(s.x - s.g['W'] / 2)); wn = np.clip(-n[..., 1] * np.sign(dy) * 1.6 + .35, 0, 1.6)
        c = s.C * (amb[None, None] + key[None, None] * dif[..., None]) * (1 - occ)[..., None] + (sp * s.G * spec)[..., None] * key + s.C * (w * wn)[..., None] * np.array([2.2, .75, .2], F) + s.E
        r = np.hypot((s.x / s.g['W'] - .5) * 1.0, (s.y / s.g['H'] - .5) * .9); return c * (1 - .55 * ss(.32, .72, r))[..., None]
    def out(s, c, name, q=82):
        c = np.clip(c, 0, None); c = c * (1 + c * .16) / (1 + c * .55); c = np.clip(c, 0, 1) ** (1 / 2.2); a = np.clip(s.edge / .8 + .5, 0, 1)
        Image.fromarray((np.dstack([c, a]) * 255).astype(np.uint8), 'RGBA').save(os.path.join(OUT, name + '.webp'), quality=q, method=5)
def channel(s, ccol, cg, inner, bez=5, up=3.5):
    u = s.u; m = ss(1, -1, s.dch); s.H += (blur(s.H, 12 * s.k * u) - s.H) * m * .8; s.H += m * up * ss(0, -6 * u, s.dch); s.paint(m, ccol, cg); inn = ss(0, -3 * u, s.dseg); lip = ss(-.4, .4, s.dseg) * ss(bez * u + .5, bez * u - .5, s.dseg); s.H += lip * 2.6 - inn * 15 * u; s.paint(inn, inner, .05); return inn, lip
def rim(s, c, g, h=6): m = ss(s.g['rim'] + .6, s.g['rim'] - .6, s.edge); s.H += (blur(s.H, 10 * s.k * s.u) - s.H) * m * .75; s.H += m * h * np.sqrt(np.clip(1 - ((s.edge - s.g['rim'] / 2) / (s.g['rim'] / 2 + .3)) ** 2, .02, 1)); s.paint(m, c, g); return m
def krater(s):
    u = s.u; a, e, i = s.vor(46, 26 * u); f = s.fbm(60 * u, 6); fine = s.fbm(7 * u + 2, 3); s.C[:] = mix(np.broadcast_to(col('#2b2422'), s.C.shape), col('#5a4c47'), np.clip(f * 1.3 - .25, 0, 1)); tone = s.rs.random(46)[i].astype(F); s.C *= (.75 + .5 * tone)[..., None]
    s.H = f * 9 * u + fine * 2.6 + tone * 3 * u + ss(0, 5 * u, e) * 4 * u; free = ss(2, 14 * u, np.minimum(s.all, s.dch)); gl = ss(2.6 * u, .2, e) * ss(.5, .62, s.fbm(120 * u, 2)) * free
    s.G[:] = .12 + .1 * fine; br = col('#6e5136') * .8 * np.ones(3, F); s.recess(s.all, 7 * u, 1, 5 * u, 3.2, br, .55, col('#171212'), .8); channel(s, col('#3a2f2c'), .25, col('#070505')); lip = ss(-.4, .4, s.dseg) * ss(5 * u, 4 * u, s.dseg); s.paint(lip, br, .5); rim(s, br * (0.7 + .6 * s.fbm(9, 3))[..., None], .6, 8 * u)
    s.E += gl[..., None] * np.array([2.6, .62, .06], F) + (blur(gl, 9 * s.k * u) * .9)[..., None] * np.array([1.3, .22, .02], F); return s.light(np.array([.3, .27, .3], F), np.array([1.5, 1.32, 1.2], F))
def kristall(s):
    u = s.u; f = s.fbm(90 * u, 5); v = np.abs(s.fbm(110 * u, 4) - .5); fine = s.fbm(4, 2); s.C[:] = mix(np.broadcast_to(col('#1c2836'), s.C.shape), col('#3f566e'), np.clip(f * 1.5 - .35, 0, 1)); vein = ss(.022, .0, v); s.paint(vein * .4, col('#9cc6e6')); s.H = f * 3 + fine * .5; s.G[:] = .32
    sil = col('#a9bccb'); s.recess(s.all, 6 * u, 1, 4 * u, 2.6, sil, .9, col('#0f1822'), .78); channel(s, col('#33485c'), .5, col('#04070b')); lip = ss(-.4, .4, s.dseg) * ss(5 * u, 4 * u, s.dseg); s.paint(lip, sil, .9); rim(s, sil * (.2 + .4 * s.fbm(14, 3))[..., None], .8, 7 * u)
    im = Image.new('L', (s.w, s.h), 0); hi = Image.new('F', (s.w, s.h), 0); tn = Image.new('F', (s.w, s.h), 0); d, dh, dt = ImageDraw.Draw(im), ImageDraw.Draw(hi), ImageDraw.Draw(tn); W, Hh = s.g['W'], s.g['H']
    for cx, cy, sx, sy in [(0, 0, 1, 1), (W, 0, -1, 1), (0, Hh, 1, -1), (W, Hh, -1, -1)]:
        for j in range(9):
            an = s.rs.uniform(.05, 1.5); l = s.rs.uniform(26, 58) * u; w = s.rs.uniform(6, 11) * u; ox, oy = cx + sx * s.rs.uniform(-6, 40) * u * np.sin(an), cy + sy * s.rs.uniform(-6, 30) * u * np.cos(an); ax, ay = np.cos(an) * sx, np.sin(an) * sy
            P = lambda a, b: ((ox + ax * a - ay * b) * s.k, (oy + ay * a + ax * b) * s.k)
            for poly, t in [([P(-8, -w), P(l * .75, -w), P(l, 0), P(-8, 0)], 1.25), ([P(-8, 0), P(l, 0), P(l * .75, w), P(-8, w)], .55), ([P(l * .72, -w * .5), P(l, 0), P(l * .75, w * .4), P(l * .5, 0)], 1.7)]: d.polygon(poly, fill=255); dh.polygon(poly, fill=9.0); dt.polygon(poly, fill=t)
    m = np.asarray(im, F) / 255 * ss(1, 5, np.minimum(s.all, s.dch)); t = np.asarray(tn, F); s.H += m * 9 * u; s.C = s.C * (1 - m[..., None]) + m[..., None] * col('#6fb4e8') * t[..., None]; s.E += (m * t * .16)[..., None] * np.array([.25, .75, 1.3], F) + (blur(m, 16 * s.k * u) * .35)[..., None] * np.array([.05, .3, .7], F); s.G += m * .7
    return s.light(np.array([.3, .38, .5], F), np.array([1.25, 1.45, 1.65], F), spec=1.2)
def garten(s):
    u = s.u; bw, bh = 92 * u, 58 * u; row = np.floor(s.y / bh); xx = s.x + (row % 2) * bw / 2 + (s.fbm(30 * u, 2) - .5) * 8 * u; yy = s.y + (s.fbm(30 * u, 2) - .5) * 6 * u; fx = np.abs((xx / bw) % 1 - .5) * bw; fy = np.abs((yy / bh) % 1 - .5) * bh; e = np.minimum(bw / 2 - fx, bh / 2 - fy); cid = (np.floor(xx / bw) * 37 + np.floor(yy / bh) * 91).astype(int) % 97; tone = s.rs.random(97)[cid].astype(F)
    f = s.fbm(40 * u, 5); fine = s.fbm(5, 3); s.C[:] = mix(np.broadcast_to(col('#6b6552'), s.C.shape), col('#a59c80'), np.clip(f * 1.4 - .2, 0, 1)); s.C *= (.8 + .35 * tone)[..., None]; s.H = f * 5 * u + fine * 2.4 + ss(0, 4 * u, e) * 5 * u + tone * 1.6; s.G[:] = .04
    s.recess(s.all, 6 * u, 1, 6 * u, 3, col('#8d8468'), .06, col('#3b382c'), .7); channel(s, col('#6a5f49'), .06, col('#0b0905')); rim(s, col('#5d4a31') * (.6 + .8 * s.fbm(60 * u, 4, 1, .12))[..., None], .15, 9 * u)
    lim = np.minimum(s.all, s.dch); mo = ss(.5, .66, s.fbm(70 * u, 5) + ss(110 * u, 0, s.edge) * .2 + ss(3 * u, 0, e) * .12) * ss(1, 9 * u, lim); mf = s.fbm(3.2, 2); s.H += mo * (3 + mf * 7) * u ** .5; mc = mix(np.broadcast_to(col('#2c3d1e'), s.C.shape), col('#7f9150'), np.clip(mf * 1.8 - .4, 0, 1)); s.C = s.C * (1 - mo[..., None]) + mc * mo[..., None]
    ys, xs = np.where((mo[::9, ::9] > .8) & (lim[::9, ::9] > 9 * u)); pick = s.rs.permutation(len(ys))[:int(95 * (1 if u == 1 else .4))]
    for q in pick:
        cx, cy = xs[q] * 9 / s.k, ys[q] * 9 / s.k; r = s.rs.uniform(3.2, 5.8) * u ** .6; x0, x1, y0, y1 = [int(max(0, v * s.k)) for v in (cx - 8, cx + 8, cy - 8, cy + 8)]; X, Y = s.x[y0:y1, x0:x1] - cx, s.y[y0:y1, x0:x1] - cy; an = np.arctan2(Y, X); rr = np.hypot(X, Y); m = ss(.6, -.3, rr - r * (.62 + .38 * np.abs(np.cos(an * 2.5 + q)))); c = [col('#fff6e6'), col('#f6b6c0'), col('#ffd97a')][q % 3]; s.C[y0:y1, x0:x1] = s.C[y0:y1, x0:x1] * (1 - m[..., None]) + c * m[..., None]; m2 = ss(r * .3, r * .2, rr); s.C[y0:y1, x0:x1] = s.C[y0:y1, x0:x1] * (1 - m2[..., None]) + col('#d08a1e') * m2[..., None]; s.H[y0:y1, x0:x1] += m * 3
    return s.light(np.array([.34, .38, .36], F), np.array([1.55, 1.42, 1.1], F), warm=.8, spec=.4, ao=1.15)
def dampf(s):
    u = s.u; f = s.fbm(70 * u, 5); scr = s.fbm(3, 2, 14, .5); s.C[:] = mix(np.broadcast_to(col('#2c2c2e'), s.C.shape), col('#4c4a49'), np.clip(f * .8 + scr * .5 - .15, 0, 1)); rust = ss(.56, .72, s.fbm(46 * u, 5)); s.paint(rust * .6, col('#6a3a20')); s.H = f * 2.5 + scr * 1.3 + rust * s.fbm(4, 2) * 2; s.G[:] = .3 * (1 - rust * .7)
    pw = 232 * u if u == 1 else 133; sx = np.abs((s.x / pw) % 1 - .5) * pw; seam = ss(pw / 2 - 2.2, pw / 2 - .6, sx) * ss(0, 3, s.all); s.H -= seam * 4; s.paint(seam * .7, col('#0c0a0a'))
    brass = col('#a67a3c') * (.65 + .6 * s.fbm(24 * u, 4))[..., None]; cop = col('#74452f') * (.65 + .7 * s.fbm(18 * u, 4))[..., None]; s.recess(s.all, 6 * u, 1, 7 * u, 4, brass, .8, col('#54402a') * (.6 + .7 * s.fbm(50 * u, 4))[..., None], .8); channel(s, cop, .6, col('#080504'), 7); lip = ss(-.4, .4, s.dseg) * ss(7 * u + .4, 7 * u - .6, s.dseg); s.paint(lip, brass, .85); rim(s, cop, .7, 8 * u)
    r = 2.7 * u ** .6; P = []
    for x, y, w, h in s.g['slots'] + s.g['small'] + s.g['piles'] + s.g['plaque']: P += [(x - 3 * u, y - 3 * u), (x + w + 3 * u, y - 3 * u), (x - 3 * u, y + h + 3 * u), (x + w + 3 * u, y + h + 3 * u)]
    s.rivets(P, r + .6, brass * 1.15, 3); g = s.g; n = 22 if u == 1 else 11; Q = [(g['W'] * (i + .5) / n, y) for i in range(n) for y in (g['rim'] / 2, g['H'] - g['rim'] / 2)] + [(x, g['H'] * (i + .5) / (n // 2)) for i in range(n // 2) for x in (g['rim'] / 2, g['W'] - g['rim'] / 2)]; c = g['chan']; Q += [(c[0] + c[2] * (i / 5), y) for i in range(1, 5) for y in (c[1] + 7 * u, c[1] + c[3] - 7 * u)]; s.rivets(Q, r + 1, brass * 1.1, 4)
    return s.light(np.array([.3, .27, .25], F), np.array([1.6, 1.38, 1.1], F), spec=1.3)
def asche(s):
    u = s.u; ph = 74 * u if u == 1 else 54; row = np.floor(s.y / ph); fy = np.abs((s.y / ph) % 1 - .5) * ph; e = ph / 2 - fy; warp = s.fbm(120 * u, 3, 1.6, .5); g = s.fbm(9 * u + 3, 4, 13, .55); rings = .5 + .5 * np.sin((s.y + warp * 70 * u) * 1.1 / u ** .5 + g * 7); t = s.rs.random(40)[row.astype(int)].astype(F); s.C[:] = mix(np.broadcast_to(col('#1d181d'), s.C.shape), col('#5a4d57'), np.clip(g * .9 + rings * .22 - .22, 0, 1)); s.C *= (.75 + .5 * t)[..., None]
    a, cr, _ = s.vor(90, 30 * u); s.H = g * 5 * u + rings * 1.2 + ss(0, 3 * u, e) * 5 * u - ss(2, 0, cr) * 2.4 * u; s.G[:] = .1; ir = col('#4a4550'); s.recess(s.all, 6 * u, 1, 5 * u, 3.2, ir, .55, col('#110d12'), .8); channel(s, col('#2a2329'), .15, col('#060406')); lip = ss(-.4, .4, s.dseg) * ss(5 * u, 4 * u, s.dseg); s.paint(lip, ir, .5); rim(s, ir * (.7 + .6 * s.fbm(12, 3))[..., None], .55, 8 * u)
    lim = np.minimum(s.all, s.dch); ash = ss(.52, .7, s.fbm(60 * u, 5) + ss(90 * u, 0, s.edge) * .1) * ss(0, 8 * u, lim); s.paint(ash * .55, col('#8d8590'), .02); s.H += ash * s.fbm(3, 2) * 2.5; gl = ss(1.4 * u, .2, cr) * ss(.56, .66, s.fbm(80 * u, 2)) * ss(2, 12 * u, lim); s.E += gl[..., None] * np.array([1.6, .3, .06], F) + (blur(gl, 7 * s.k * u))[..., None] * np.array([.8, .1, .05], F)
    return s.light(np.array([.32, .28, .42], F), np.array([1.2, 1.12, 1.55], F))
def atelier(s):
    u = s.u; warp = s.fbm(150 * u, 3, 1.5, .5); g = s.fbm(7 * u + 3, 4, 16, .5); s.C[:] = mix(np.broadcast_to(col('#5b3a22'), s.C.shape), col('#a06b3f'), np.clip(g * 1.2 - .15 + .12 * np.sin((s.y + warp * 60) * .8), 0, 1)); s.H = g * 2.5; s.G[:] = .18; rag = (s.fbm(10, 3) - .5) * 5 * u; pd = s.edge - (20 * u if u == 1 else 6) + rag; pm = ss(-.4, .5, pd); f = s.fbm(80 * u, 5); gr = s.fbm(2.4, 2); pap = mix(np.broadcast_to(col('#dccfb4'), s.C.shape), col('#f6efdf'), np.clip(f * 1.6 - .35, 0, 1)) * (.93 + .12 * gr)[..., None]
    s.C = s.C * (1 - pm[..., None]) + pap * pm[..., None]; s.H = s.H * (1 - pm) + pm * (4 + f * 3 + gr * .8); s.G *= 1 - pm; s.paint(pm * ss(9 * u, 0, pd) * .35, col('#a88758'))
    im = Image.new('L', (s.w, s.h), 0); d = ImageDraw.Draw(im); k = s.k; R = s.rs
    def hand(x0, y0, x1, y1, a, w):
        n = 14; pts = [((x0 + (x1 - x0) * i / n + R.normal(0, .35)) * k, (y0 + (y1 - y0) * i / n + R.normal(0, .35)) * k) for i in range(n + 1)]; d.line(pts, fill=a, width=max(1, int(w * k)))
    g0 = s.g; W, Hh = g0['W'], g0['H']
    for y in (g0['slots'][0][1], g0['slots'][0][1] + g0['slots'][0][3], g0['slots'][5][1], g0['slots'][5][1] + g0['slots'][5][3]): hand(24 * u, y, W - 24 * u, y, 46, .7)
    for x, y, w, h in g0['slots'][:5]: hand(x, 20 * u, x, Hh - 20 * u, 34, .6); hand(x + w, 20 * u, x + w, Hh - 20 * u, 34, .6)
    pen = np.asarray(im, F) / 255; im2 = Image.new('L', (s.w, s.h), 0); d = ImageDraw.Draw(im2)
    for x, y, w, h in g0['slots'] + g0['small'] + g0['piles'] + g0['plaque']:
        for j in range(2):
            o = 2.5 * u; hand(x - o * 1.6, y, x + w + o * 1.6, y, 215 - j * 70, 1.5); hand(x - o, y + h, x + w + o * 1.6, y + h, 215 - j * 70, 1.5); hand(x, y - o * 1.5, x, y + h + o, 215 - j * 70, 1.5); hand(x + w, y - o, x + w, y + h + o * 1.5, 215 - j * 70, 1.5)
    ink = np.asarray(im2, F) / 255; s.paint(pen, col('#4a4640')); inn = ss(0, -1.5, s.all); s.H -= inn * 1.6; s.paint(inn * .2, col('#a99c80')); s.paint(np.clip(ink * 1.4, 0, 1) * (.7 + .3 * gr), col('#15120f'))
    for q in range(int(26 * u)):
        cx, cy, r = R.uniform(20, W - 20), R.uniform(15, Hh - 15), R.uniform(1, 7) * u; m = ss(.6, -.4, np.hypot(s.x - cx, s.y - cy) + (gr - .5) * r - r) * ss(1, 6, np.minimum(s.all, s.dch)); s.paint(m * .85, col('#1a1613'), .12)
    cd = np.hypot(s.x - W * .905, s.y - Hh * .86); s.paint((ss(3, 0, np.abs(cd - 44 * u)) * .28 * f * 1.6 + ss(44 * u, 40 * u, cd) * .05) * pm, col('#7a4a1e'))
    b = s.dch + (s.fbm(14 * u, 4) - .5) * 26 * u; s.paint(ss(34 * u, 2 * u, b) * .75, col('#7a4b22')); s.paint(ss(15 * u, 0, b), col('#1b0f09')); s.H -= ss(6 * u, -2 * u, b) * 5 * u; ed = ss(3.4 * u, .4, np.abs(b - 8 * u)) * ss(.4, .65, s.fbm(26 * u, 3)); s.E += ed[..., None] * np.array([1.5, .34, .03], F); m = ss(1, -1, s.dch); s.paint(m, col('#241712') * (.6 + s.fbm(8, 3))[..., None]); s.H += m * s.fbm(8, 3) * 6 * u; inn2 = ss(0, -3 * u, s.dseg); s.H -= inn2 * 13 * u; s.paint(inn2, col('#070403'), .05)
    if u == 1:
        for x, y, w, h in g0['slots'] + g0['small']:
            for cx, cy in ((x, y), (x + w, y + h)):
                a = -.78; X = (s.x - cx) * np.cos(a) - (s.y - cy) * np.sin(a); Y = (s.x - cx) * np.sin(a) + (s.y - cy) * np.cos(a); m = ss(.5, -.3, np.maximum(np.abs(X) - 13 - gr * 1.5, np.abs(Y) - 4.6)); s.C = s.C * (1 - m[..., None] * .62) + m[..., None] * .62 * col('#e2cd9a'); s.H += m * 1.2; s.G += m * .1
    return s.light(np.array([.4, .37, .34], F), np.array([1.12, 1.03, .9], F), warm=.55, ao=1.1, spec=.6)
BG = {'krater': ('#0d0606', '#3a100a', [('#ff5a1a', .5, 1.02, .55, .6), ('#c2260c', .1, .5, .3, .35), ('#c2260c', .92, .45, .3, .35)], '#ff8a3a'), 'kristall': ('#050b14', '#10263c', [('#2f8fe0', .15, .2, .4, .4), ('#54c4ff', .85, .75, .4, .35), ('#1c5fae', .5, 1, .6, .3)], '#a8e2ff'), 'garten': ('#16200f', '#3c5226', [('#f6d27a', .8, .05, .55, .75), ('#7fae4c', .15, .7, .4, .4), ('#b9cf72', .55, .3, .4, .25)], '#fff0b0'), 'dampf': ('#0e0a08', '#33211a', [('#ff9a4a', .12, .15, .3, .5), ('#e2702c', .95, .5, .25, .5), ('#8a5a3a', .5, .9, .6, .25)], '#ffc27a'), 'asche': ('#0a0810', '#282036', [('#8f7ad0', .78, .08, .4, .45), ('#4b3a78', .2, .35, .5, .4), ('#d0532a', .5, 1.08, .6, .25)], '#cfc2f2'), 'atelier': ('#2a1a10', '#6b4629', [('#ffdfa6', .2, .02, .6, .85), ('#c98a52', .8, .7, .5, .5)], '#ffe9c2')}
def bg(n):
    lo, hi, L, bk = BG[n]; w, h = 960, 640; rs = np.random.default_rng(len(n) * 7); y, x = np.mgrid[0:h, 0:w].astype(F); x /= w; y /= h; up = lambda c: np.asarray(Image.fromarray(rs.random((c * 2 // 3 + 2, c + 2)).astype(F)).resize((w, h), Image.BICUBIC), F); f = (up(5) + up(11) * .5 + up(24) * .25) / 1.75
    c = col(lo) + (col(hi) - col(lo)) * np.clip(f * 1.3 - .15, 0, 1)[..., None]
    if n in ('atelier', 'asche'): gr = np.asarray(Image.fromarray(rs.random((160, 9)).astype(F)).resize((w, h), Image.BICUBIC), F); c *= (.65 + .7 * gr)[..., None]
    for cc, px, py, rx, ry in L: c += col(cc) * (np.exp(-(((x - px) / rx) ** 2 + ((y - py) / ry) ** 2) * 2.2) * (.45 + .5 * f))[..., None]
    for _ in range(46):
        px, py, r = rs.random(), rs.random(), rs.uniform(.006, .034); d = np.hypot((x - px), (y - py) * h / w); c += col(bk) * (ss(r, r * .82, d) * rs.uniform(.02, .13))[..., None]
    c = np.clip(c, 0, 1) ** (1 / 2.2); Image.fromarray((c * 255).astype(np.uint8)).save(os.path.join(OUT, n + '-bg.webp'), quality=68, method=5)
# rarity frames (transparent in the middle) and the back of the cards – same light as the boards
CARD = dict(W=126, H=176, k=4, rim=5.8, slots=[(5.8, 5.8, 114.4, 164.4)], small=[], piles=[], plaque=[], chan=(0, 9e3, 1, 1), seg=[(0, 9e3, 1, 1)])
def frame(n):
    s = B(CARD, 5 + len(n) * 3); s.edge = -s.sd([(0, 0, 126, 176)], 7.4); d = s.sd(CARD['slots'], 3.4); e = s.edge; mid = np.sqrt(np.clip(1 - ((e - 2.9) / 3.2) ** 2, 0, 1)); fine = s.fbm(1.6, 2); f = s.fbm(30, 4); cx = np.minimum(s.x, 126 - s.x); cy = np.minimum(s.y, 176 - s.y); cn = ss(24, 22.6, cx + cy)
    line = lambda a, w: ss(w, w * .35, np.abs(e - a)); amb, key, sp = np.array([.42, .41, .4], F), np.array([1.15, 1.1, 1.05], F), 1
    if n == 'common': s.C[:] = col('#e9e2d2') * (.93 + .1 * f + .06 * fine)[..., None]; s.H = fine * .35 + mid * .5; s.G[:] = 0
    elif n == 'uncommon': s.C[:] = col('#e7e0d0') * (.95 + .08 * fine)[..., None]; s.H = fine * .25 + mid * .4; s.G[:] = 0; l = line(3.1, .95); s.H += l * 1.6; s.paint(l, col('#4f9d74') * (.8 + .5 * f)[..., None], .9)
    elif n == 'rare': br = s.fbm(1.2, 2, .6, 26); s.C[:] = col('#7f9dbd') * (.7 + .4 * br + .35 * f)[..., None]; s.H = mid * 1.5 + br * .25; s.G[:] = .9; s.H -= line(4.7, .4) * .7; s.H += cn * 1.5; s.C *= (1 + cn * .22)[..., None]; [s.rivets([(x, y)], 1.25, col('#dce8f4'), 1) for x in (4.2, 121.8) for y in (4.2, 171.8)]
    elif n == 'ultra': h = (s.x * .9 + s.y * .7) / 46 + f * 1.3; hol = np.stack([.7 + .13 * np.sin(h * 6.28), .56 + .14 * np.sin(h * 6.28 + 2.3), .95 + .05 * np.sin(h * 6.28 + 4)], -1).astype(F); s.C[:] = hol ** 2.2 * .95; s.G[:] = 1; r = cx + cy; orn = np.maximum(ss(.35, 0, np.abs(np.sin(r * .62)) * 1.1 - .12) * ss(34, 30, r), ss(.5, .1, np.abs(np.sin((s.x + s.y) * .42) * np.sin((s.x - s.y) * .42)) * 1.6) * .7 * ss(30, 36, r)); s.H = mid * 1.7 + orn * .75 * ss(.8, 1.8, e) + cn * .7; s.H -= line(5, .35) * .6; sp = 1.5
    else:
        a, c, i = s.vor(120, 5); t = s.rs.random(120)[i].astype(F); s.C[:] = col('#3a3230') * (.6 + .7 * t + .4 * fine)[..., None]; s.G[:] = .25; s.H = ss(0, 1.4, c) * 1.9 + t * 1.2 + fine * .7 + mid; gl = ss(.75, .12, c) * ss(.32, .52, s.fbm(20, 2)); inner = ss(1.5, .1, d); g2 = np.maximum(gl, inner * .8); s.E += g2[..., None] * np.array([3, .95, .12], F) + (blur(g2, 5) * 1.1)[..., None] * np.array([1.5, .3, .03], F)
        chip = (s.fbm(5, 3) - .5) * 2.4; s.edge = e + np.minimum(chip, .5) - .2
    c = s.light(amb, key, warm=0, spec=sp, ao=1.2, bump=1.5); v = np.hypot((s.x / 126 - .5), (s.y / 176 - .5)) ; c = c / (1 - .55 * ss(.32, .72, np.hypot((s.x / 126 - .5), (s.y / 176 - .5) * .9)))[..., None]; c = np.clip(c, 0, None); c = c * (1 + c * .16) / (1 + c * .45); c = np.clip(c, 0, 1) ** (1 / 2.2); al = np.clip(s.edge * 4 / .9 + .5, 0, 1) * np.clip(d * 4 + .5, 0, 1); Image.fromarray((np.dstack([c, al]) * 255).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'f-' + n + '.webp'), quality=86, method=5)
def back():
    s = B(CARD, 3); s.edge = -s.sd([(0, 0, 126, 176)], 7.4); f = s.fbm(26, 4); fine = s.fbm(1.8, 2); s.C[:] = col('#241a18') * (.7 + .7 * f)[..., None]; s.H = fine * .6 + f; s.G[:] = .2; e = s.edge; br = col('#b8703a'); X, Y = s.x - 63, s.y - 88
    def orn(m, h=1.4, c=br, g=.8): s.H += m * h; s.paint(m, c, g)
    orn(ss(1.1, .5, np.abs(e - 3.4))); orn(ss(.5, .15, np.abs(e - 6.6))); r = np.hypot(X, Y); an = np.arctan2(Y, X)
    dia = np.abs(X) / 50 + np.abs(Y) / 74; orn(ss(.012, .005, np.abs(dia - 1)) ); orn(ss(.45, .1, np.abs(r - 34))); orn(ss(.9, .4, np.abs(r - 30))); ray = ss(.12, .04, np.abs(np.sin(an * 12))) * ss(36, 38, r) * ss(1, .97, dia); orn(ray, .9)
    fl = lambda k: ss(.5, -.5, np.hypot(X, (Y - 6 * k) * 1.0) - 17 * k) + 0
    im = Image.new('L', (s.w, s.h), 0); d = ImageDraw.Draw(im); q = [(0, -26), (3, -15), (12, -7), (16, 5), (12, 16), (3, 21), (-7, 20), (-15, 12), (-15, 0), (-9, -8), (-7, -1), (-3, -5), (-3, -15)]; d.polygon([((63 + a) * s.k, (88 + b) * s.k) for a, b in q], fill=255); m = blur(np.asarray(im, F) / 255, 2 * s.k // 2); m = ss(.42, .58, m); im = Image.new('L', (s.w, s.h), 0); ImageDraw.Draw(im).polygon([((63 + a * .48 + .5) * s.k, (96 + b * .48) * s.k) for a, b in q], fill=255); m2 = ss(.42, .58, blur(np.asarray(im, F) / 255, 3)); s.H += m * 2.4 - m2 * 1.5; s.E += (m * (1 - m2))[..., None] * np.array([1.4, .36, .05], F) + m2[..., None] * np.array([2, 1.1, .3], F) + (blur(m, 26) * .5)[..., None] * np.array([1, .22, .03], F)
    c = s.light(np.array([.4, .38, .38], F), np.array([1.3, 1.2, 1.1], F), warm=0, bump=1.6); c = np.clip(c, 0, None); c = c * 1.16 / (1 + c * .5); c = np.clip(c, 0, 1) ** (1 / 2.2); a = np.clip(s.edge * 4 / .9 + .5, 0, 1); Image.fromarray((np.dstack([c, a]) * 255).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'back.webp'), quality=84, method=5)
FR = ['common', 'uncommon', 'rare', 'ultra', 'lava']
def job(a):
    n, o = a
    if o == 'bg': bg(n)
    elif o == 'f': back() if n == 'back' else frame(n)
    else: s = B(GEO[o], sum(map(ord, n))); s.out(globals()[n](s), n + '-' + o)
    return n + '-' + o
if __name__ == '__main__':
    ns = [a for a in sys.argv[1:] if a in BG] if sys.argv[1:] else list(BG); fr = [] if sys.argv[1:] and 'frames' not in sys.argv else FR + ['back']
    with Pool(4) as p:
        for r in p.imap_unordered(job, [(n, o) for o in ('l', 'p', 'bg') for n in ns] + [(n, 'f') for n in fr]): print(r, flush=True)
