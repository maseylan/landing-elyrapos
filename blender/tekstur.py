# Tekstur berulang untuk kafe: lantai herringbone, kayu, teraso
import numpy as np
from PIL import Image
rng = np.random.default_rng(7)

def derau(h, w, sel_y, sel_x, benih):
    """Value noise yang menyambung di tepi."""
    r = np.random.default_rng(benih)
    g = r.random((sel_y, sel_x))
    y = np.arange(h) * sel_y / h; x = np.arange(w) * sel_x / w
    y0 = y.astype(int); x0 = x.astype(int)
    fy = y - y0; fx = x - x0
    fy = fy * fy * (3 - 2 * fy); fx = fx * fx * (3 - 2 * fx)
    y1 = (y0 + 1) % sel_y; x1 = (x0 + 1) % sel_x
    a = g[y0][:, x0]; b = g[y0][:, x1]; c = g[y1][:, x0]; d = g[y1][:, x1]
    fx = fx[None, :]; fy = fy[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy

def simpan(a, nama):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"tex/{nama}.png")

# Lantai: papan herringbone lebar w, panjang k*w; petak 4k x 4k sel supaya tidak terlihat berulang
N, k = 1536, 6
sel = 4 * k
u = (np.arange(N) + 0.5) / N * sel
X, Y = np.meshgrid(u, u)
i, j = np.floor(X).astype(int), np.floor(Y).astype(int)
m = (i - j) % (2 * k)
datar = m < k
ox = np.where(datar, i - m, i); oy = np.where(datar, j, j + (m - k))
pid = (ox % sel) * 1000 + (oy % sel) + np.where(datar, 0, 500000)
sepanjang = np.where(datar, X - (i - m), (oy + 1) - Y)       # 0..k
melintang = np.where(datar, Y - j, X - i)                    # 0..1
uniq, inv = np.unique(pid, return_inverse=True); inv = inv.reshape(pid.shape)
r1, r2, r3 = rng.random(len(uniq)), rng.random(len(uniq)), rng.random(len(uniq))
urat_src = 0.5 * derau(1024, 1024, 256, 8, 1) + 0.3 * derau(1024, 1024, 128, 5, 2) + 0.2 * derau(1024, 1024, 512, 16, 3)
lengkung = derau(1024, 1024, 12, 6, 4)
sx = ((sepanjang / k + r1[inv]) * 1024 * 0.5).astype(int) % 1024
sy = ((melintang * 0.16 + r2[inv]) * 1024 + lengkung[(melintang * 200).astype(int) % 1024, sx] * 26).astype(int) % 1024
urat = urat_src[sy, sx]
nada = 0.74 + 0.5 * r3[inv]
dasar = np.array([0.470, 0.318, 0.222]); hangat = np.array([0.555, 0.360, 0.232]); abu = np.array([0.395, 0.290, 0.225])
t = r1[inv][..., None]
warna = np.where(t < 0.5, dasar + (hangat - dasar) * t * 2, dasar + (abu - dasar) * (t - 0.5) * 2)
warna = warna * nada[..., None] * (0.72 + 0.56 * urat[..., None])
tepi = np.minimum(np.minimum(sepanjang, k - sepanjang), np.minimum(melintang, 1 - melintang))
warna *= (0.32 + 0.68 * np.clip(tepi / 0.035, 0, 1) ** 0.7)[..., None]
simpan(warna, "lantai")

# Kayu lurus, dikalikan warna benda jadi rata-ratanya mendekati 1
H = W = 768
g = 0.45 * derau(H, W, 192, 3, 11) + 0.3 * derau(H, W, 96, 2, 12) + 0.25 * derau(H, W, 384, 6, 13)
cincin = derau(H, W, 7, 2, 14)
pita = 0.5 + 0.5 * np.sin((np.arange(H)[:, None] / H * 14 + cincin * 2.6) * 2 * np.pi)
v = 0.80 + 0.30 * g + 0.07 * pita
pori = (derau(H, W, 384, 24, 15) > 0.83) * 0.10
v = v - pori
kayu = np.stack([v, v * (0.965 + 0.05 * g), v * (0.93 + 0.09 * g)], -1)
simpan(kayu / kayu.max() , "kayu")

# Teraso: serpihan Voronoi pada adonan krem
N = 768
P = 520
pts = rng.random((P, 2)); besar = rng.random(P) ** 2.2
yy, xx = np.mgrid[0:N, 0:N] / N
d1 = np.full((N, N), 9.0); d2 = np.full((N, N), 9.0); idx = np.zeros((N, N), int)
for n, (px, py) in enumerate(pts):
    dx = np.abs(xx - px); dx = np.minimum(dx, 1 - dx)
    dy = np.abs(yy - py); dy = np.minimum(dy, 1 - dy)
    ang = besar[n] * 40
    ca, sa = np.cos(ang), np.sin(ang)
    d = np.sqrt(((dx * ca + dy * sa) * 1.35) ** 2 + (dx * sa - dy * ca) ** 2)
    lebih = d < d1
    d2 = np.where(lebih, d1, np.minimum(d2, d)); idx = np.where(lebih, n, idx); d1 = np.where(lebih, d, d1)
serpih = (d2 - d1) > 0.006 + 0.012 * (1 - besar[idx])
serpih &= d1 < 0.010 + 0.022 * besar[idx]
pal = np.array([[0.80, 0.50, 0.38], [0.36, 0.47, 0.44], [0.78, 0.70, 0.56], [0.55, 0.42, 0.33], [0.93, 0.90, 0.84], [0.28, 0.27, 0.26], [0.86, 0.66, 0.42]])
kol = pal[rng.integers(0, len(pal), P)]
adon = np.array([0.905, 0.868, 0.800]) * (0.965 + 0.05 * derau(N, N, 96, 96, 21))[..., None]
simpan(np.where(serpih[..., None], kol[idx], adon), "teraso")
print("ok")
