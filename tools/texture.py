"""Generate a seamless plaster/stone height texture (grey) -> img/plaster.webp (+ png preview).
Spectral synthesis (FFT) keeps every layer tileable; scratches are drawn with wrap-around copies."""
import os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = 1024
rng = np.random.default_rng(1997)


def spectral(beta, lo=0.0, hi=1e9):
    w = rng.standard_normal((N, N))
    F = np.fft.fft2(w)
    fx = np.fft.fftfreq(N)[:, None]
    fy = np.fft.fftfreq(N)[None, :]
    f = np.sqrt(fx * fx + fy * fy) * N
    f[0, 0] = 1
    amp = 1.0 / f ** (beta / 2)
    amp[(f < lo) | (f > hi)] = 0
    amp[0, 0] = 0
    r = np.real(np.fft.ifft2(F * amp))
    return (r - r.mean()) / (r.std() + 1e-9)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


# broad mottling + mid detail + fine grain
mott = spectral(3.0, 1, 14)
mid = spectral(2.2, 10, 120)
grain = spectral(0.6, 120)

# cracks: borders of a domain-warped, tileable Voronoi diagram, shown only in sparse patches
def voronoi_edges(npts, warp_amp):
    pts = rng.uniform(0, N, (npts, 2))
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
    wx, wy = spectral(2.6, 2, 9), spectral(2.6, 2, 9)
    jx, jy = spectral(1.6, 40, 160), spectral(1.6, 40, 160)
    xx = xx + wx * warp_amp + jx * 1.6
    yy = yy + wy * warp_amp + jy * 1.6
    f1 = np.full((N, N), 1e9, np.float32)
    f2 = np.full((N, N), 1e9, np.float32)
    for px, py in pts:
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                dx = xx - (px + ox)
                dy = yy - (py + oy)
                d = np.sqrt(dx * dx + dy * dy)
                m = d < f1
                f2 = np.where(m, f1, np.minimum(f2, d))
                f1 = np.where(m, d, f1)
    return f2 - f1

e1 = voronoi_edges(26, 26.0)
crack = smooth(2.2, 0.0, e1) * smooth(0.35, 1.3, spectral(2.6, 1, 8))
e2 = voronoi_edges(70, 12.0)
crack2 = smooth(1.4, 0.0, e2) * smooth(0.6, 1.6, spectral(2.6, 1, 10)) * 0.55

# scratches: short straight strokes, mostly in one direction family
sc = Image.new("L", (N, N), 0)
d = ImageDraw.Draw(sc)
for _ in range(260):
    x, y = rng.uniform(0, N, 2)
    ang = rng.normal(-0.5, 0.5) if rng.random() < 0.7 else rng.uniform(0, math.pi)
    L = rng.uniform(20, 160)
    dx, dy = math.cos(ang) * L, math.sin(ang) * L
    a = int(rng.uniform(40, 140))
    for ox in (-N, 0, N):
        for oy in (-N, 0, N):
            d.line([(x + ox, y + oy), (x + dx + ox, y + dy + oy)], fill=a, width=1)
sc = np.asarray(sc.filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255.0

h = 0.5 + 0.075 * mott + 0.035 * mid + 0.028 * grain - 0.24 * crack - 0.16 * crack2 - 0.2 * sc
h = np.clip(h, 0, 1)
# soft levels so mean ~0.5
h = (h - h.mean()) * 1.0 + 0.5
img = Image.fromarray(np.uint8(np.clip(h, 0, 1) * 255), "L")
os.makedirs(os.path.join(ROOT, "img"), exist_ok=True)
img.save(os.path.join(ROOT, "img", "plaster.webp"), "WEBP", quality=88, method=6)
print("plaster.webp", os.path.getsize(os.path.join(ROOT, "img", "plaster.webp")) // 1024, "KB")
# the WebGL background reads the texture from a data: URI so it also works from file:// (no CORS)
import base64
b64 = base64.b64encode(open(os.path.join(ROOT, "img", "plaster.webp"), "rb").read()).decode()
open(os.path.join(ROOT, "js", "plaster.js"), "w").write('window.PLASTER="data:image/webp;base64,' + b64 + '";\n')
print("js/plaster.js written")
