# Isi kafe "Kopi Senja". Satuan meter, x ke kanan, y menjauh dari kamera depan, z ke atas.
import math, random
from alat import *

W, D, H = 10.0, 7.6, 5.2
PETROL, PETROL_TUA, KREM = '#286663', '#1a4a4b', '#e9dcc4'
BATA, OKER, SAGE = '#b9553a', '#d79a4b', '#7fa08a'
ASH, OAK, WALNUT, HITAM = '#c99b69', '#b9824f', '#6d4530', '#24211f'
KUNINGAN, BAJA = '#d2a24c', '#cfd2d0'
MEJA = [  # x, y, jari-jari, bulat, kursi (sudut derajat dari meja)
    dict(x=1.9, y=6.32, r=.37, bulat=False, kursi=[-90]),
    dict(x=3.5, y=6.32, r=.37, bulat=False, kursi=[-90]),
    dict(x=5.1, y=6.32, r=.37, bulat=False, kursi=[-90]),
    dict(x=2.95, y=3.75, r=.52, bulat=True, kursi=[25, 145, 265]),
    dict(x=5.65, y=3.7, r=.60, bulat=True, kursi=[-35, 55, 140, 232]),
    dict(x=4.35, y=1.45, r=.50, bulat=True, kursi=[60, 215]),
]
TM = .75
CERUK = (2.95, 4.6)
PAPAN = (7.30, 1.42, 2.90, 1.50)   # papan tulis di dinding belakang: tengah x, dasar z, lebar, tinggi
MENU = False                       # True: papan berisi daftar menu (untuk gambar diam)
R = random.Random(5)

def kaca_uv(x0, y0, x1, y1):  # piksel di teks.png (1536x1024) ke uv
    return (x0 / 1536, 1 - y1 / 1024, x1 / 1536, 1 - y0 / 1024)

# ---------- cangkang ruangan ----------
def cangkang():
    bm = bmesh.new(); v = loop(bm, ((0, 0, 0), (W, 0, 0), (W, D, 0), (0, D, 0))); f = bm.faces.new(v)
    l = bm.loops.layers.uv.new('u0'); c = math.cos(math.pi / 4) / 2.16
    for q in f.loops: q[l].uv = ((q.vert.co.x - q.vert.co.y) * c, (q.vert.co.x + q.vert.co.y) * c)
    jadi(bm, '#ffffff', .42, jenis='lantai', bobot=1.15, rapi=False)

    # dinding kiri dengan tiga jendela lengkung
    J = [1.35, 3.8, 6.25]
    g = lambda c: [(c - x, z) for x, z in lengkung(1.75, 1.12, 2.42, 30)]
    bm = isi([(0, 0), (D, 0), (D, H), (0, H)], [g(c) for c in J])
    # (y, z) -> bidang x=0 menghadap +x
    M = Matrix(((0, 0, 0, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    for q in bm.verts: q.co = M @ q.co
    for f in bm.faces:
        f.normal_update()
        if f.normal.x < 0: f.normal_flip()
    jadi(bm, PETROL, .92, bobot=.7, rapi=False)
    for c in J:
        o = g(c); bm = bmesh.new()
        a = loop(bm, [(0, y, z) for y, z in o]); b = loop(bm, [(-.24, y, z) for y, z in o])
        sambung(bm, a, b)
        cen = Vector((-.12, c, 2.0))
        for f in bm.faces:
            f.normal_update()
            if f.normal.dot(cen - f.calc_center_median()) < 0: f.normal_flip()
        jadi(bm, '#2a6462', .8, bobot=.9, rapi=False)
        # rangka baja hitam
        t = [(-.1, y, z) for y, z in o]
        jadi(pipa(t + [t[0]], .022, 6), HITAM, .45, .4, bobot=.5)
        for dy in (-.29, .29): jadi(kotak(.03, .025, 2.10 if abs(dy) < .5 else 1, 0), HITAM, .45, .4, M=P(-.1, c + dy, 1.12), bobot=.5)
        for z in (1.62, 2.12, 2.62): jadi(kotak(.03, 1.75 if z < 2.5 else 1.70, .025, 0), HITAM, .45, .4, M=P(-.1, c, z), bobot=.5)

    def rata(p, warna, rough=.92, bobot=.7, jenis='v'):
        bm = bmesh.new(); bm.faces.new(loop(bm, p)); jadi(bm, warna, rough, jenis=jenis, bobot=bobot, rapi=False)
    rata([(0, D, 0), (W, D, 0), (W, D, H), (0, D, H)][::1], PETROL)                    # belakang, menghadap -y
    rata([(W, 0, 0), (0, 0, 0), (0, 0, H), (W, 0, H)], PETROL, bobot=.4)               # depan, menghadap +y
    rata([(0, 0, H), (0, D, H), (W, D, H), (W, 0, H)], '#cdbfa6', bobot=.3)            # plafon, menghadap bawah

    # dinding kanan: dua ceruk lengkung, sisanya polos untuk tempat judul
    C = CERUK; Lw = 1.36; z0, zs = 1.12, 2.36
    gc = lambda c: [(c - x, z) for x, z in lengkung(Lw, z0, zs, 30)]
    bm = isi([(0, 0), (D, 0), (D, H), (0, H)], [gc(c) for c in C])
    M = Matrix(((0, 0, 0, W), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    for q in bm.verts: q.co = M @ q.co
    for f in bm.faces:
        f.normal_update()
        if f.normal.x > 0: f.normal_flip()
    jadi(bm, PETROL, .92, bobot=.8, rapi=False)
    for c in C:
        o = gc(c); bm = bmesh.new()
        a = loop(bm, [(W, y, z) for y, z in o]); b = loop(bm, [(W + .36, y, z) for y, z in o])
        sambung(bm, a, b); bm.faces.new(b)
        cen = Vector((W, c, 2.0))
        for f in bm.faces:
            f.normal_update()
            if f.normal.dot(cen - f.calc_center_median()) < 0: f.normal_flip()
        jadi(bm, '#d8a878', .9, bobot=1., rapi=False)
        t = [(W - .012, y, z) for y, z in o]
        jadi(pipa(t, .022, 12), KUNINGAN, .3, .9, bobot=.8)
        for z in (1.62, 2.12, 2.60):
            jadi(kotak(.32, (Lw if z < 2.4 else 2 * math.sqrt((Lw / 2) ** 2 - (z - zs) ** 2)) - .01, .028, .004, 1), OAK, .5, jenis='kayu', serat='y', M=P(W + .18, c, z), bobot=.9)

    # lambris dinding belakang dan kiri
    rl = lambda x0, x1, y: (jadi(kotak(x1 - x0, .03, 1.06, .004, 1), PETROL_TUA, .6, M=P((x0 + x1) / 2, y - .015, 0), bobot=.5),
                            jadi(kotak(x1 - x0, .06, .045, .012, 2), PETROL_TUA, .5, M=P((x0 + x1) / 2, y - .03, 1.06), bobot=.7),
                            jadi(kotak(x1 - x0, .05, .13, .01, 2), PETROL_TUA, .5, M=P((x0 + x1) / 2, y - .025, 0), bobot=.5))
    rl(0, W, D)
    for x in [6.25 + i * .78 for i in range(5)]:
        for w, h, dx, dz in ((.6, .022, 0, .24), (.6, .022, 0, .92), (.022, .7, -.29, .24), (.022, .7, .29, .24)):
            jadi(kotak(w, .02, h, .006, 1), PETROL_TUA, .5, M=P(x + dx, D - .035, dz), bobot=.5)
    jadi(kotak(.03, D, 1.0, 0), PETROL_TUA, .6, M=P(.015, D / 2, 0), bobot=.35)
    jadi(kotak(.03, D, .9, 0), PETROL_TUA, .6, M=P(W - .015, D / 2, 0), bobot=.25)
    rata([(W, .02, 0), (0, .02, 0), (0, .02, 1.06), (W, .02, 1.06)], PETROL_TUA, .6, bobot=.25)

# ---------- perabot ----------
def kursi(x, y, rz, kayu, jok):
    M = P(x, y, 0, rz)  # menghadap +y lokal (ke meja)
    K = dict(jenis='kayu', serat='z', bobot=.9)
    jadi(pelat(garis_bulat(.42, .41, .17, 6), .425, .447, .008, 1), kayu, .5, M=M, **{**K, 'serat': 'x'})
    jadi(pelat(garis_bulat(.385, .375, .16, 6), .446, .488, .02, 2), jok, .95, M=M, bobot=1.)
    for sx, sy in ((-1, 1), (1, 1)):
        jadi(pipa([(sx * .15, sy * .14, .43), (sx * .195, sy * .19, 0)], .0165, 6, jari=lambda t: 1.1 - .35 * t), kayu, .5, M=M, **K)
    for sx in (-1, 1):
        jadi(pipa(kurva([(sx * .2, -.235, 0), (sx * .165, -.17, .43), (sx * .185, -.215, .82)], 7), .0165, 6, jari=lambda t: .8 + .3 * math.sin(math.pi * t)), kayu, .5, M=M, **K)
    # sandaran melengkung
    bm = bmesh.new(); ring = []; n = 10
    for i in range(n + 1):
        a = math.radians(-90 + (i / n - .5) * 128); q = 1 - abs(i / n - .5) * 2
        h = .055 + .035 * min(1, q * 2.4); cx, cy = .255 * math.cos(a), .255 * math.sin(a) + .02; u = Vector((math.cos(a), math.sin(a), 0))
        c = Vector((cx, cy, .755)); t = .011
        ring.append([bm.verts.new(c + u * o + Vector((0, 0, z))) for o, z in ((-t, -h), (t, -h), (t * 1.5, 0), (t, h), (-t, h), (-t * .6, 0))])
    for a, b in zip(ring, ring[1:]): sambung(bm, a, b)
    bm.faces.new(ring[0]); bm.faces.new(ring[-1])
    jadi(bm, kayu, .5, M=M, jenis='kayu', serat='x', bobot=1., sudut=50)

def meja_dan_kursi():
    gaya = [(ASH, KREM), (ASH, KREM), (ASH, KREM), (WALNUT, '#c4603f'), (ASH, KREM), (WALNUT, SAGE)]
    for i, m in enumerate(MEJA):
        M = P(m['x'], m['y'])
        if m['bulat']:
            jadi(pelat(lingkaran(m['r'], 48), TM - .035, TM, .012, 2), '#ffffff', .28, jenis='teraso', skala=.9, M=M, bobot=1.6)
            jadi(putar([(m['r'] + .001, TM - .03), (m['r'] + .004, TM - .026), (m['r'] + .004, TM - .012), (m['r'] + .001, TM - .008)], 48), KUNINGAN, .28, .95, M=M, bobot=.5, rapi=True)
            n = 18; g = []
            for k in range(n):
                for q in range(4): g.append((TAU * (k + q / 4) / n, 1 - .07 * (abs(q - 1.5) - .5)))
            bm = bmesh.new(); rr = []
            for r, z in ((.30, .0), (.30, .045), (.15, .10), (.13, .4), (.15, TM - .05), (.24, TM - .034)):
                rr.append([bm.verts.new((r * k * math.cos(a), r * k * math.sin(a), z)) for a, k in g])
            for a, b in zip(rr, rr[1:]): sambung(bm, a, b)
            jadi(bm, WALNUT, .55, jenis='kayu', serat='z', M=M, bobot=.8, sudut=50)
        else:
            jadi(pelat(garis_bulat(m['r'] * 2, m['r'] * 2, .07, 5), TM - .032, TM, .01, 2), OAK, .42, jenis='kayu', serat='x', M=M, bobot=1.6)
            jadi(silinder(.022, .022, TM - .05, 12, 0), HITAM, .4, .6, M=M @ P(0, 0, .02), bobot=.6)
            jadi(putar([(0, .03), (.05, .03), (.19, .016), (.2, .008), (.2, 0)], 28), HITAM, .4, .6, M=M, bobot=.6)
        kayu, jok = gaya[i]
        for s in m['kursi']:
            a = math.radians(s); j = m['r'] + (.27 if m['bulat'] else .33)
            kursi(m['x'] + math.cos(a) * j, m['y'] + math.sin(a) * j, a + math.pi / 2 + R.uniform(-.14, .14), kayu, jok)

def sofa():
    x0, x1 = 1.0, 6.0; w = x1 - x0; cx = (x0 + x1) / 2
    jadi(kotak(w, .52, .16, .01, 1), WALNUT, .5, jenis='kayu', M=P(cx, D - .33, .0), bobot=.5)
    jadi(kotak(w, .60, .19, .06, 4), BATA, .95, M=P(cx, D - .37, .29), bobot=1.1)
    jadi(kotak(w, .5, .13, .0), '#7d3625', .95, M=P(cx, D - .33, .16), bobot=.4)
    n = 32; lw = w / n
    for i in range(n):
        bm = bmesh.new(); prof = [(-.5, 0), (-.42, .035), (-.2, .066), (0, .075), (.2, .066), (.42, .035), (.5, 0)]
        ring = []
        for z, k in ((.44, 1), (.74, 1.12), (1.0, .95), (1.055, .72), (1.08, .25)):
            ring.append([bm.verts.new((q * lw, -(.10 + d * k), z)) for q, d in prof])
        top = [bm.verts.new((q * lw, -.02, 1.082)) for q, _ in prof]
        for a, b in zip(ring, ring[1:]): sambung(bm, a, b, False)
        sambung(bm, ring[-1], top, False)
        for f in bm.faces:
            f.normal_update()
            if f.normal.y > .01 or (abs(f.normal.y) < .01 and f.normal.z < 0): f.normal_flip()
        jadi(bm, BATA, .95, M=P(x0 + (i + .5) * lw, D), bobot=1., rapi=False, sudut=60, ragam=.05)
    # bantal
    for x, c, r in ((1.35, OKER, .18), (2.75, KREM, -.12), (4.3, '#2c6d69', .15), (5.72, OKER, -.2)):
        bm = kotak(.40, .13, .40, .065, 3); 
        for v in bm.verts:
            k = 1 - .18 * (abs(v.co.x) / .2) ** 2 * (abs(v.co.z - .2) / .2) ** 2; v.co.y *= (1 - .55 * max(abs(v.co.x) / .2, abs(v.co.z - .2) / .2) ** 3); v.co.x *= k
        jadi(bm, c, .95, M=P(x, D - .30, .485, r, -.28), bobot=1., sudut=70)

def konter():
    # jalur muka konter: lurus lalu membelok di ujung depan
    jl = [(7.62, 6.45 - i * .055) for i in range(int((6.45 - 1.72) / .055) + 1)]
    y1 = jl[-1][1]; r = .46; n = 13
    jl += [(7.62 + r - r * math.cos(math.pi / 2 * i / n), y1 - r * math.sin(math.pi / 2 * i / n)) for i in range(1, n + 1)]
    jl += [(7.62 + r + i * .055, y1 - r) for i in range(1, 7)]
    ujung = jl[-1][0]
    hijau = ['#2f9c84', '#2a917b', '#36a68d', '#278672', '#3aac93', '#2c9580']
    for baris in range(5):
        z0 = .12 + baris * .174; bm = bmesh.new(); cl = bm.loops.layers.uv.new('u0'); co = []
        for (xa, ya), (xb, yb) in zip(jl, jl[1:]):
            a = Vector((xa, ya, 0)); b = Vector((xb, yb, 0)); t = (b - a); nn = Vector((t.y, -t.x, 0)).normalized()
            if nn.x > .3: nn = -nn
            rr = []
            for q, d in ((.05, 0), (.22, .011), (.5, .0165), (.78, .011), (.95, 0)):
                p = a + t * q + nn * (d + .004)
                rr.append((bm.verts.new((p.x, p.y, z0)), bm.verts.new((p.x, p.y, z0 + .168))))
            for (p0, p1), (q0, q1) in zip(rr, rr[1:]):
                f = bm.faces.new((p0, q0, q1, p1)); f.normal_update()
                if f.normal.dot(nn) < 0: f.normal_flip()
        l1 = bm.loops.layers.uv.new('u1'); bm.verts.index_update()
        for f in bm.faces:
            for q in f.loops: i = q.vert.index; q[l1].uv = ((i // 10 + (.05, .22, .5, .78, .95)[i % 10 // 2]) * .055, i % 2 * .168)
        o = jadi(bm, '#ffffff', .14, bobot=1.5, rapi=False, sudut=80)
        me = o.data; ca = me.color_attributes['warna']; k = 0
        for f in range(0, len(me.polygons), 4):
            c = np.array(hexa(R.choice(hijau))) * R.uniform(.9, 1.1)
            for l in range(f * 4, f * 4 + 16): ca.data[l].color = (*c, 1)
        me.uv_layers['u0'].data.foreach_set('uv', np.tile(np.array([.14, 0], np.float32), len(me.loops)))
    # dasar nat dan alas
    bm = bmesh.new(); a = loop(bm, [(x + (.004 if i < len(jl) - 7 else 0), y, 0) for i, (x, y) in enumerate(jl)]); b = loop(bm, [(v.co.x, v.co.y, 1.0) for v in a]); sambung(bm, a, b, False)
    for f in bm.faces:
        f.normal_update()
        if f.normal.x > .3 or f.normal.y > .3: f.normal_flip()
    jadi(bm, '#1f5f52', .8, bobot=.6, rapi=False)
    # badan dalam (sisi barista)
    jadi(kotak(.02, 4.95, .98, 0), OAK, .5, jenis='kayu', serat='y', M=P(8.36, 3.97, 0), bobot=.8)
    for y in [1.75 + i * .74 for i in range(7)]: jadi(kotak(.012, .012, .8, 0), '#4a2f20', .6, M=P(8.374, y, .1), bobot=.3)
    # daun meja
    g = [(7.55, 6.5)] + [(x - .07, y) for x, y in jl if y > y1 + .01][1::6] + [(7.62 + r - (r + .07) * math.cos(math.pi / 2 * i / 8), y1 - (r + .07) * math.sin(math.pi / 2 * i / 8)) for i in range(9)] + [(8.42, y1 - r - .07), (8.42, 6.5)]
    jadi(pelat(g, 1.0, 1.05, .014, 2), '#ffffff', .22, jenis='teraso', skala=1.1, bobot=1.7)
    # palang kaki kuningan
    f = [(x - .13, y, .2) for x, y in jl if y > y1 + .01][::20] + [(7.62 + r - (r + .13) * math.cos(math.pi / 2 * i / 7), y1 - (r + .13) * math.sin(math.pi / 2 * i / 7), .2) for i in range(8)] + [(8.3, y1 - r - .13, .2)]
    jadi(pipa(f, .021, 10), KUNINGAN, .25, .95, bobot=.5)
    for x, y in [(7.62, 6.1), (7.62, 4.9), (7.62, 3.7), (7.62, 2.5)]: jadi(pipa([(x, y, .2), (x - .13, y, .2)], .012, 6), KUNINGAN, .3, .95, bobot=.3)
    # lemari belakang di bawah ceruk
    jadi(kotak(.6, 5.6, .92, .006, 1), WALNUT, .5, jenis='kayu', serat='y', M=P(9.7, 3.9, 0), bobot=.8)
    jadi(pelat([(9.36, 1.05), (10, 1.05), (10, 6.75), (9.36, 6.75)], .92, .96, .01, 2), '#ffffff', .22, jenis='teraso', skala=1.1, bobot=1.)

def mesin():
    M = P(8.02, 5.94, 1.05)
    cr = '#f0e6d4'
    for x in (-.2, .2):
        for y in (-.33, .33): jadi(silinder(.025, .02, .05, 10, .004), HITAM, .4, .5, M=M @ P(x, y), bobot=.3)
    jadi(kotak(.52, .86, .07, .02, 2), HITAM, .35, .5, M=M @ P(0, 0, .045), bobot=.8)
    jadi(kotak(.40, .70, .012, 0), BAJA, .25, .95, M=M @ P(.06, 0, .115), bobot=.8)
    jadi(kotak(.2, .84, .36, .05, 4), cr, .18, M=M @ P(-.16, 0, .10), bobot=1.6, sudut=60)
    jadi(kotak(.52, .88, .15, .055, 4), cr, .18, M=M @ P(0, 0, .42), bobot=1.6, sudut=60)
    jadi(kotak(.53, .885, .016, .004, 1), KUNINGAN, .2, .95, M=M @ P(0, 0, .43), bobot=.6)
    jadi(putar([(0, .012), (.055, .012), (.062, 0)], 24), KUNINGAN, .2, .95, M=M @ P(-.262, 0, .27, 0, 0, -math.pi / 2), bobot=.6)
    for y in (-.2, .2):
        jadi(silinder(.055, .055, .09, 20, .01), BAJA, .15, .95, M=M @ P(.1, y, .33), bobot=.7)
        jadi(silinder(.045, .04, .035, 18, .006), BAJA, .2, .95, M=M @ P(.1, y, .295), bobot=.7)
        jadi(pipa([(.14, y, .312), (.29, y, .302)], .016, 8), WALNUT, .5, M=M, bobot=.7)
        cangkir(M @ P(.1, y, .127, .4), None, tatak=False, grup='statis')
    for y in (-.40, .40): jadi(pipa(kurva([(.2, y, .42), (.27, y, .36), (.28, y * .97, .17)], 6), .009, 6), BAJA, .15, .95, M=M, bobot=.5)
    # cangkir di atas mesin dengan pagar kuningan
    jadi(pipa([(-.23, -.4, .63), (.23, -.4, .63), (.23, .4, .63), (-.23, .4, .63), (-.23, -.4, .63)], .007, 6), KUNINGAN, .2, .95, M=M, bobot=.3)
    for x in (-.23, .23):
        for y in (-.4, 0, .4): jadi(pipa([(x, y, .56), (x, y, .63)], .006, 5), KUNINGAN, .2, .95, M=M, bobot=.3)
    w = ['#efe5d2', '#c9674a', '#efe5d2', '#86a78f', '#efe5d2']
    for ix in range(3):
        for iy in range(6):
            if R.random() < .12: continue
            jadi(mangkuk(.037, .062, 18), R.choice(w), .3, M=M @ P(-.13 + ix * .13, -.32 + iy * .128, .572 + .062, 0, math.pi), bobot=2., sudut=60)
    # penggiling
    G = P(8.06, 5.30, 1.05)
    jadi(kotak(.2, .22, .34, .04, 3), HITAM, .35, .3, M=G, bobot=1.4, sudut=60)
    jadi(putar([(.05, 0), (.105, .13), (.105, .19), (0, .19)], 20), '#4a2716', .6, M=G @ P(0, 0, .35), bobot=1.4)
    jadi(putar([(.055, 0), (.112, .14), (.112, .25), (.09, .262), (0, .262)], 20), '#ffffff', .05, jenis='kaca', M=G @ P(0, 0, .345), bobot=.1)

def mangkuk(r, h, n=16):
    return putar([(0, .004), (r * .55, .0), (r * .78, h * .3), (r * .97, h * .75), (r, h), (r * .93, h), (r * .88, h * .7), (r * .6, h * .22), (0, h * .2)], n)

def cangkir(M, warna_isi, tatak=True, grup='statis', warna='#f3eadb'):
    q = dict(grup=grup, bobot=2.6)
    z = .012 if tatak else 0
    if tatak: jadi(putar([(0, .004), (.045, 0), (.078, .014), (.082, .018), (.05, .008), (0, .008)], 24), warna, .25, M=M, sudut=60, **q)
    jadi(putar([(0, 0), (.024, 0), (.03, .006), (.043, .035), (.048, .066), (.0455, .067), (.0405, .036), (0, .03)], 24), warna, .25, M=M @ P(0, 0, z), sudut=60, **q)
    jadi(pipa(kurva([(.045, 0, .052), (.068, 0, .052), (.066, 0, .028), (.04, 0, .02)], 8), .0055, 6), warna, .25, M=M @ P(0, 0, z), **q)
    if warna_isi:
        bm = putar([(0, .058), (.0445, .058)], 24); jadi(bm, warna_isi, .35, M=M @ P(0, 0, z), **q)
        # rosetta susu
        for i, s in enumerate((.021, .016, .011)):
            jadi(putar([(0, .0008), (s, .0)], 14), '#f6ead6', .4, M=M @ P(-.006 + i * .011, 0, z + .0586 + i * .0004, 0, 0, 0, (.62, 1, 1)), **q)

def croissant(M, grup, s=1.):
    k = 28; bm = bmesh.new(); ring = []
    for i in range(k + 1):
        t = i / k; a = math.radians(200 + 140 * t); e = math.sin(math.pi * (.04 + .92 * t))
        r = (.008 + .034 * e ** .8) * (.9 + .22 * abs(math.sin(math.pi * 7 * t))); c = Vector((.075 * math.cos(a), .075 * math.sin(a) + .05, r * .85)); u = Vector((math.cos(a), math.sin(a), 0))
        ring.append([bm.verts.new(c + u * r * math.cos(TAU * j / 12) + Vector((0, 0, r * .85 * math.sin(TAU * j / 12)))) for j in range(12)])
    for a, b in zip(ring, ring[1:]): sambung(bm, a, b)
    bm.faces.new(ring[0]); bm.faces.new(ring[-1])
    jadi(bm, '#cc8436', .5, M=M @ P(s=s), grup=grup, bobot=2.2, sudut=50)

def piring(M, grup, r=.125, warna='#f3eadb'):
    jadi(putar([(0, .006), (r * .5, 0), (r * .62, .003), (r, .02), (r * 1.01, .024), (r * .64, .01), (0, .009)], 32), warna, .25, M=M, grup=grup, bobot=2.2, sudut=60)

def gelas_es(M, warna, grup):
    q = dict(grup=grup, bobot=2.2)
    jadi(putar([(0, .012), (.031, .012), (.0385, .112), (0, .112)], 18), warna, .15, M=M, **q)
    for i in range(3): jadi(kotak(.026, .026, .022, .004, 1), '#f4e3c8' if warna != '#c96a1c' else '#f1b465', .1, M=M @ P(-.012 + .012 * i, .012 * (-1) ** i, .102, i * .8, .2 * i, .15), **q)
    jadi(putar([(0, 0), (.032, 0), (.042, .135), (.0405, .135), (.031, .01)], 20), '#ffffff', .04, jenis='kaca', M=M, grup=grup, bobot=.1)
    jadi(pipa([(.006, 0, .03), (.026, .004, .2)], .0035, 6), '#d9694a', .5, M=M, **q)

def nasi_goreng(M, grup):
    q = dict(grup=grup, bobot=1.6)
    piring(M, grup, .135, '#2c6d69')
    bm = bola(.07, 18, 7, .5, 1)
    for v in bm.verts: v.co *= 1 + R.uniform(-.07, .07); v.co.z *= .62
    jadi(bm, '#c67b2c', .8, M=M @ P(-.02, 0, .012), sudut=80, **q)
    bm = putar([(0, .006), (.03, .005), (.047, 0)], 13)
    for v in bm.verts:
        k = 1 + R.uniform(-.16, .16); v.co.x *= k; v.co.y *= k
    jadi(bm, '#fbf4e6', .4, M=M @ P(-.02, .0, .054), **q)
    jadi(bola(.016, 12, 5, .5, 1), '#f3a21f', .25, M=M @ P(-.018, .002, .058), **q)
    for i in range(4): jadi(silinder(.021, .021, .005, 14, 0), '#a9c46c', .4, M=M @ P(.075, -.045 + i * .024, .016 + i * .003, 0, .25), **q)
    jadi(silinder(.02, .02, .006, 12, .001), '#d6452f', .35, M=M @ P(.04, .085, .02, 0, .3), **q)
    bm = putar([(0, .004), (.045, .0), (.05, .004)], 14)
    for v in bm.verts: v.co.z += .02 * math.sin(v.co.x * 60) * math.cos(v.co.y * 50)
    jadi(bm, '#e9c78c', .6, M=M @ P(-.085, .07, .045, .4, -.6), sudut=70, **q)

SAJIAN = {   # meja: [(jenis, x, y, putar)], sama dengan pesanan di menu.ts
    0: [('nasi', -.02, -.17, 1.2), ('teh', .22, .02, 0), ('nasi', -.05, .19, 4), ('teh', .24, -.16, 0)],
    1: [('latte', -.17, .1, 2.2), ('croissant', .1, -.15, .7)],
    2: [('aren', -.18, -.12, 0), ('matcha', .1, .1, .6), ('croissant', .16, -.18, 2)],
    3: [('aren', .27, .06, 0), ('aren', -.03, -.31, 0), ('croissant', -.27, .15, 1.1)],
    4: [('latte', .33, -.1, -.5), ('matcha', -.33, -.12, 2.6), ('croissant', .08, .36, 1.9), ('nasi', -.06, -.36, .4)],
    5: [('latte', .26, .12, .3), ('croissant', -.2, -.2, 2.7)],
}
def sajian():
    for i, isi_ in SAJIAN.items():
        g = f'sajian{i + 1}'
        for n, (jenis, x, y, rz) in enumerate(isi_):
            URUT[0] = n / 6; M = P(MEJA[i]['x'] + x, MEJA[i]['y'] + y, TM, rz)
            if jenis == 'nasi': nasi_goreng(M, g); r_ = .17
            elif jenis == 'teh': gelas_es(M, '#c96a1c', g); r_ = .07
            elif jenis == 'aren': gelas_es(M, '#a9693a', g); r_ = .07
            elif jenis == 'croissant': piring(M, g, .1); croissant(M @ P(0, -.02, .012), g); r_ = .13
            else: cangkir(M, '#b9824c' if jenis == 'latte' else '#8fae58', grup=g); r_ = .11
            # bayangan lembut di permukaan meja, muncul bersama sajiannya
            bm = bmesh.new(); l = bm.loops.layers.uv.new('u0'); f = bm.faces.new(loop(bm, ((-r_, -r_, .0015), (r_, -r_, .0015), (r_, r_, .0015), (-r_, r_, .0015))))
            for q, c in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): q[l].uv = c
            jadi(bm, '#000000', jenis='bayang', grup=g, M=M, rapi=False, bobot=.05)
    URUT[0] = 1.

def lampu_meja():
    for i, m in enumerate(MEJA):
        dx, dy = (.0, .0) if m['bulat'] else (.24, .24)
        M = P(m['x'] + dx, m['y'] + dy, TM)
        jadi(putar([(0, .014), (.043, .014), (.05, .008), (.05, 0)], 24), KUNINGAN, .25, .95, M=M, bobot=1.6)
        jadi(silinder(.007, .007, .16, 8, 0), KUNINGAN, .25, .95, M=M @ P(0, 0, .012), bobot=.5)
        jadi(putar([(.012, .155), (.082, .157), (.0875, .161)] + [(.088 * math.cos(a * math.pi / 18), .166 + .077 * math.sin(a * math.pi / 18)) for a in range(9)] + [(0, .243)], 32), '#ffffff', .4, jenis='lampu', M=M, grup=f'kap{i + 1}', bobot=.1, sudut=70)

def etalase():
    M = P(7.98, 2.35, 1.05)
    jadi(kotak(.46, 1.1, .05, .01, 2), WALNUT, .5, jenis='kayu', serat='y', M=M, bobot=.9)
    jadi(kotak(.42, 1.04, .01, 0), KREM, .3, M=M @ P(0, 0, .05), bobot=1.1)
    jadi(kotak(.30, 1.02, .008, 0), KREM, .3, M=M @ P(.05, 0, .215), bobot=1.1)
    jadi(kotak(.44, 1.06, .36, .004, 1), '#ffffff', .03, jenis='kaca', M=M @ P(0, 0, .05), bobot=.1)
    for sx in (-1, 1):
        for sy in (-1, 1): jadi(kotak(.012, .012, .37, 0), KUNINGAN, .25, .95, M=M @ P(sx * .218, sy * .528, .05), bobot=.3)
    for sx in (-1, 1): jadi(kotak(.012, 1.06, .012, 0), KUNINGAN, .25, .95, M=M @ P(sx * .218, 0, .41), bobot=.3)
    for sy in (-1, 1): jadi(kotak(.44, .012, .012, 0), KUNINGAN, .25, .95, M=M @ P(0, sy * .528, .41), bobot=.3)
    for i in range(5): croissant(M @ P(-.06, -.42 + i * .2, .06, 1.5 + R.uniform(-.2, .2)), 'statis', 1.15)
    for i in range(4):   # brownies
        jadi(kotak(.075, .075, .05, .008, 1), '#4a2616', .7, M=M @ P(.11, -.42 + i * .12, .06), bobot=1.)
    for i in range(3):   # potongan kue
        jadi(kotak(.09, .06, .035, .004, 1), '#e7b66a', .8, M=M @ P(.04, -.36 + i * .13, .223, .5), bobot=1.); jadi(kotak(.092, .062, .02, .006, 1), ['#d9694a', '#f3e4c8', '#8fae58'][i], .5, M=M @ P(.04, -.36 + i * .13, .258, .5), bobot=1.)
    for i in range(5):   # donat dan muffin
        a = P(.05, .06 + i * .1, .223)
        jadi(putar([(.018, .012), (.024, .0), (.043, .0), (.05, .014), (.043, .03), (.024, .03), (.018, .016)], 16), ['#c98a4a', '#6b3520', '#e9a7a0', '#c98a4a', '#6b3520'][i], .45, M=M @ a, bobot=1., sudut=70)

def kasir_alat():
    # terminal menghadap barista (+x)
    M = P(8.0, 3.75, 1.05, math.pi / 2)     # lokal -y -> dunia +x
    jadi(pelat(garis_bulat(.24, .20, .04, 5), 0, .014, .005, 2), HITAM, .35, .4, M=M @ P(0, .03), bobot=.8)
    jadi(kotak(.07, .025, .22, .01, 2), HITAM, .35, .4, M=M @ P(0, .075, .01, 0, .18), bobot=.6)
    S = M @ P(0, 0, .265, 0, -.24)
    jadi(pelat(garis_bulat(.47, .31, .022, 5), -.012, .012, .006, 2), '#1c1b1a', .35, .3, M=S @ P(0, 0, 0, 0, math.pi / 2), bobot=1.)
    bm = bidang(.44, .275, (0, 0, 1, 1)); jadi(bm, '#ffffff', .2, jenis='layar', grup='layar', M=S @ P(0, -.0128, 0), rapi=False, bobot=.05)
    # layar pelanggan di belakang
    B = M @ P(0, .11, .2, math.pi, -.3)
    jadi(pelat(garis_bulat(.215, .14, .014, 4), -.008, .008, .004, 1), '#1c1b1a', .35, .3, M=B @ P(0, 0, 0, 0, math.pi / 2), bobot=.6)
    jadi(bidang(.2, .12, kaca_uv(0, 720, 480, 1008)), '#ffffff', .3, jenis='teks', M=B @ P(0, -.0088, 0), rapi=False, bobot=.4)
    # pencetak struk
    N = P(8.04, 4.30, 1.05, math.pi / 2 - .16)
    jadi(kotak(.15, .19, .13, .022, 3), '#1c1b1a', .35, .1, M=N, bobot=1., sudut=60)
    jadi(kotak(.105, .012, .004, 0), '#050505', .9, M=N @ P(0, -.03, .129), bobot=.4)
    bm = bmesh.new(); l = bm.loops.layers.uv.new('u0'); u = kaca_uv(496, 720, 912, 1008); n = 16; rr = []
    for i in range(n + 1):
        t = i / n; a = 1.15 * t * t
        p = Vector((0, -.03 + .30 * (.02 * t + .42 * t * t * t), .12 + .30 * (t - .16 * t * t * t)))
        rr.append([(bm.verts.new(p + Vector((x * .047, 0, 0))), t, x) for x in (-1, 1)])
    for a, b in zip(rr, rr[1:]):
        f = bm.faces.new((a[0][0], a[1][0], b[1][0], b[0][0]))
        for q, (v, t, x) in zip(f.loops, (a[0], a[1], b[1], b[0])):
            # struk di atlas diputar 90 derajat: atas struk = kiri, kiri struk = bawah
            q[l].uv = (u[0] + (1 - t) * (u[2] - u[0]) * .0 + (1 - t) * (u[2] - u[0]), u[1] + (x * .5 + .5) * (u[3] - u[1]))
    jadi(bm, '#ffffff', .8, jenis='teks', grup='struk', M=N, rapi=False, bobot=1.2, sudut=80)
    # tumpukan gelas kertas dan toples
    for x, y, n in ((7.84, 4.74, 5), (7.95, 4.68, 7), (7.86, 4.6, 4)):
        for k in range(n): jadi(putar([(.028, 0), (.041, .1), (.043, .1), (.043, .106), (.04, .106)], 24), '#efe2c9', .7, M=P(x, y, 1.05 + k * .016, math.pi), bobot=2.2)
    tanaman_kecil(P(7.76, 6.34, 1.05), 9, .16, '#c9674a')
    # nampan dan cangkir siap antar
    jadi(putar([(0, .008), (.16, .008), (.165, .02), (.172, .02), (.168, 0), (0, 0)], 32), WALNUT, .5, jenis='kayu', M=P(7.98, 3.14, 1.05), bobot=.9)
    cangkir(P(7.93, 3.08, 1.06, .8), '#b9824c'); cangkir(P(8.04, 3.2, 1.06, 2.4), '#8fae58')

def tanaman_kecil(M, n, p, pot, l=.05, kulai=1.5):
    jadi(putar([(0, 0), (.045, 0), (.062, .1), (.066, .1), (.066, .112), (.054, .112), (.05, .09), (0, .09)], 24), pot, .8, M=M, bobot=2., sudut=50)
    for i in range(n):
        a = i * 2.4 + R.random(); q = p * R.uniform(.7, 1.25)
        jadi(daun(q, l * R.uniform(.45, .6), kulai * R.uniform(.7, 1.2), .3, 1, 5), R.choice(['#3f8a4d', '#2f7441', '#5da35a']), .5, M=M @ P(0, 0, .1, a, R.uniform(.55, 1.05)), rapi=False, bobot=.7, sudut=80)

def tanaman_besar(x, y, s, pot, benih):
    q = random.Random(benih); M = P(x, y, 0, q.random() * 6, s=s)
    jadi(putar([(0, 0), (.15, 0), (.2, .3), (.215, .36), (.215, .4), (.19, .4), (.18, .34), (0, .34)], 28), pot, .75, M=M, bobot=.9, sudut=50)
    jadi(putar([(0, .35), (.185, .35)], 20), '#3a2418', .95, M=M, bobot=.5)
    for i in range(13):
        a = i * 2.399 + q.random() * .4; t = i / 12; cond = .10 + .5 * (1 - t) + q.uniform(-.05, .05); h = .55 + 1.0 * t + q.uniform(-.1, .1)
        L = q.uniform(.46, .62)
        for g in range(24):   # daun yang akan menembus dinding diputar ke arah ruangan
            d = Vector((math.cos(a), math.sin(a), 0)); c = M @ (d * (h * math.sin(cond) + L * .8))
            if .1 < c.x < W - .1 and .1 < c.y < D - .1: break
            a += .7
        u = Vector((0, 0, .34)); e = u + d * h * math.sin(cond) + Vector((0, 0, h * math.cos(cond)))
        jadi(pipa(kurva([u, u + (e - u) * .5 + Vector((0, 0, .06)), e], 5), .011, 5, jari=lambda t: 1 - .5 * t), '#4f8a49', .6, M=M, bobot=.4)
        jadi(daun(L, L * .21, q.uniform(.7, 1.25), .32, 2, 8, .40), q.choice(['#2f7a45', '#3b8a4e', '#276a3c', '#4c9a57']), .42, M=M @ P(*e, a - math.pi / 2, math.pi / 2 - cond - .35), rapi=False, bobot=1., sudut=80)

def dinding_hias():
    # papan menu
    x, z, w, h = PAPAN[0], PAPAN[1] + PAPAN[3] / 2, PAPAN[2], PAPAN[3]
    jadi(kotak(w + .08, .05, h + .08, .008, 1), WALNUT, .5, jenis='kayu', M=P(x, D - .03, z - h / 2 - .04), bobot=.7)
    jadi(bidang(w, h, kaca_uv(0, 20, 912, 20 + 912 * h / w) if MENU else kaca_uv(928, 672, 1408, 920)), '#ffffff', .9, jenis='teks', M=P(x, D - .058, z), rapi=False, bobot=1.2)
    a = z + h / 2 + .10
    jadi(pipa([(x - .8, D - .02, a - .04), (x - .8, D - .22, a), (x + .8, D - .22, a), (x + .8, D - .02, a - .04)], .011, 8), KUNINGAN, .25, .95, bobot=.4)
    jadi(silinder(.028, .028, 1.6, 12, .004), KUNINGAN, .25, .95, M=P(x - .8, D - .22, a, 0, 0, math.pi / 2), bobot=.4)
    # poster
    for px, u in ((5.27, (1236, 0, 1528, 400)),):
        jadi(kotak(.56, .03, .74, .005, 1), ASH, .5, jenis='kayu', serat='z', M=P(px, D - .02, 1.53), bobot=.6)
        jadi(bidang(.5, .68, kaca_uv(*u)), '#ffffff', .6, jenis='teks', M=P(px, D - .0365, 1.90), rapi=False, bobot=1.)
    # lampu dinding
    for px in (4.62,):
        jadi(putar([(0, .014), (.05, .012), (.055, 0)], 20), KUNINGAN, .25, .95, M=P(px, D, 1.98, 0, math.pi / 2), bobot=.4)
        jadi(pipa(kurva([(px, D, 1.98), (px, D - .11, 1.96), (px, D - .13, 2.03)], 6), .009, 6), KUNINGAN, .25, .95, bobot=.4)
        jadi(bola(.075, 20, 12), '#ffffff', .4, jenis='lampu', grup='lampu', M=P(px, D - .13, 2.1), bobot=.1)
    # lampu gantung di atas konter
    for y in (2.2, 3.95, 5.7):
        jadi(pipa([(7.98, y, 3.12), (7.98, y, H)], .006, 5), KUNINGAN, .3, .95, bobot=.2)
        jadi(silinder(.035, .03, .07, 14, .006), KUNINGAN, .25, .95, M=P(7.98, y, 3.08), bobot=.4)
        jadi(bola(.14, 26, 16), '#ffffff', .4, jenis='lampu', grup='lampu', M=P(7.98, y, 2.96), bobot=.1)
    # strip lampu di ceruk
    for c in CERUK:
        for z in (1.62, 2.12, 2.60):
            jadi(kotak(.012, 1.2 if z < 2.4 else 1.02, .008, 0), '#ffffff', .4, jenis='lampu', grup='lampu', M=P(W + .05, c, z - .009), bobot=.05)

def rak():
    def baris(c, z, buat, n, lebar=1.16, lewati=()):
        for i in range(n):
            if i in lewati: continue
            buat(P(W + .17 + R.uniform(-.012, .012), c + lebar / 2 - lebar * (i + .5) / n, z, R.uniform(-.06, .06)), i)
    def kantong(u, warna, w=.125, h=.2):
        def f(M, i):
            bm = kotak(.075, w, h, .012, 2)
            for v in bm.verts:
                t = max(0, (v.co.z / h - .55) / .45); v.co.x *= 1 - .86 * t
            jadi(bm, warna, .55, M=M, bobot=1.8, sudut=50)
            jadi(kotak(.021, w * 1.0, .024, .004, 2), warna, .5, M=M @ P(0, 0, h - .009), bobot=2.)
            jadi(bidang(.095, .12, kaca_uv(*u)), '#ffffff', .6, jenis='teks', M=M @ P(-.0385, 0, .068, -math.pi / 2), rapi=False, bobot=1.2)
        return f
    def botol(warna, tutup, r=.042, h=.3):
        def f(M, i):
            c = warna[i % len(warna)] if isinstance(warna, list) else warna
            jadi(putar([(r * .92, 0), (r, .008), (r, h * .56), (r * .82, h * .68), (r * .36, h * .8), (r * .34, h * .93), (0, h * .93)], 20), c, .1, M=M, bobot=2., sudut=50)
            jadi(silinder(r * .4, r * .4, h * .1, 16, .003), tutup, .4, M=M @ P(0, 0, h * .9), bobot=1.6)
            jadi(putar([(r * 1.012, h * .16), (r * 1.012, h * .44)], 20), '#f1e4cb', .7, M=M, bobot=2.)
        return f
    def toples(warna):
        def f(M, i):
            jadi(putar([(.058, .004), (.06, .012), (.06, .145 * R.uniform(.72, 1)), (0, .15 * .85)], 22), warna[i % len(warna)], .55, M=M, bobot=2., sudut=50)
            jadi(putar([(.064, 0), (.067, .01), (.067, .16), (.055, .175), (0, .175)], 22), '#ffffff', .05, jenis='kaca', M=M, bobot=.1, sudut=50)
            jadi(silinder(.058, .058, .032, 22, .006), ASH, .5, jenis='kayu', M=M @ P(0, 0, .173), bobot=1.8)
        return f
    def tumbler(warna):
        def f(M, i):
            jadi(putar([(.034, 0), (.037, .006), (.043, .16), (0, .16)], 24), warna[i % len(warna)], .35, M=M, bobot=2., sudut=50)
            jadi(putar([(0, .03), (.03, .028), (.044, .02), (.0455, 0)], 24), '#24211f', .4, M=M @ P(0, 0, .16), bobot=1.8)
        return f
    def cup(M, i):
        for k in range(3): jadi(mangkuk(.045, .06, 12), ['#efe5d2', '#c9674a', '#86a78f'][(i + k) % 3], .3, M=M @ P(0, 0, k * .034), bobot=.7, sudut=60)
    A, B = CERUK
    # yang tampil di bab stok: arabika penuh, cokelat menipis, matcha, kue kering, tumbler, kopi literan
    baris(B, 1.148, kantong((1336, 416, 1526, 656), '#5a3020'), 8, lewati=(1, 2, 3, 4, 5, 6))
    baris(B, 1.648, kantong((928, 416, 1118, 656), '#e6d5b6'), 8)
    baris(B, 2.148, kantong((1132, 416, 1322, 656), '#1d5350'), 8, lewati=(7,))
    baris(A, 1.148, botol(['#6b3a20', '#7d4727'], '#24211f', .046, .32), 9)
    baris(A, 1.648, toples(['#c98a4a', '#6b3520', '#e0b36c', '#d9694a']), 7)
    baris(A, 2.148, tumbler(['#d9694a', '#efe5d2', '#2c6d69', '#d79a4b']), 8)
    tanaman_kecil(P(W + .17, A, 2.628), 10, .17, '#efe2c9', .05, 1.9)
    tanaman_kecil(P(W + .17, B, 2.628), 9, .15, '#c9674a', .05, 1.7)
    # di atas lemari belakang
    for i, (y, w) in enumerate(((1.5, '#efe5d2'), (1.66, '#c9674a'), (1.82, '#86a78f'))): jadi(mangkuk(.06, .08, 16), w, .3, M=P(9.62, y, .96), bobot=.8, sudut=60)
    jadi(putar([(0, 0), (.08, 0), (.085, .02), (.07, .16), (.04, .19), (.045, .2), (0, .2)], 22), '#e6d5b6', .25, M=P(9.65, 6.55, .96), bobot=.8, sudut=50)
    jadi(pipa(kurva([(9.58, 6.55, 1.04), (9.5, 6.55, 1.08), (9.48, 6.55, 1.16), (9.52, 6.55, 1.17)], 8), .008, 6), '#e6d5b6', .25, bobot=.4)

def bar_jendela():
    jadi(pelat([(.03, .35), (.48, .35), (.48, 7.2), (.03, 7.2)], 1.03, 1.075, .012, 2), OAK, .42, jenis='kayu', serat='y', bobot=1.3)
    for y in (.6, 2.55, 5.05, 6.95): jadi(kotak(.36, .04, 1.03, .004, 1), WALNUT, .5, jenis='kayu', serat='z', M=P(.22, y, 0), bobot=.4)
    for y in (1.2, 2.0, 5.55, 6.35):
        M = P(.92, y, 0, R.random())
        jadi(putar([(0, .70), (.15, .70), (.165, .712), (.165, .725), (.15, .74), (0, .745)], 26), BATA, .9, M=M, bobot=.9, sudut=50)
        for k in range(4):
            a = TAU * k / 4 + .4; jadi(pipa([(.09 * math.cos(a), .09 * math.sin(a), .7), (.19 * math.cos(a), .19 * math.sin(a), 0)], .012, 6), HITAM, .4, .5, M=M, bobot=.4)
        jadi(pipa([(.155 * math.cos(TAU * i / 20), .155 * math.sin(TAU * i / 20), .25) for i in range(21)], .008, 5, False), KUNINGAN, .25, .95, M=M, bobot=.3)
    tanaman_kecil(P(.2, .62, 1.075), 11, .2, '#c9674a', .055)

HARI = [1385, 2146, 1984, 2297, 2761, 2472, 3367]   # ribu rupiah, Minggu..Sabtu
def grafik_cangkir():
    # tujuh tumpuk cangkir di bar jendela: tinggi tumpukan = penjualan hari itu
    for i, v in enumerate(HARI):
        y = 3.20 + i * .265; n = max(2, round(v / 280))
        for k in range(n):
            # hanya bagian yang terlihat: cangkir di tengah tumpukan tidak punya dasar
            profil = [(0, .003), (.03, 0), (.036, .006), (.0437, .036)][0 if k == 0 else 3:] + [(.0545, .080), (.0550, .084), (.0525, .085), (.0500, .074)] + ([(.044, .05), (0, .046)] if k == n - 1 else [])
            jadi(putar(profil, 30), '#f3eadb' if i < 6 else '#2fb58f', .28, M=P(.25 + R.uniform(-.002, .002), y + R.uniform(-.002, .002), 1.075 + k * .044, math.pi), grup='grafik', bobot=3., sudut=60)['urut'] = (k / 12 + i * .07) / 1.5

def pojok_malam():
    # lampu kecil dan tablet laporan di bar jendela
    M = P(.24, 2.80, 1.075)
    jadi(putar([(0, .014), (.043, .014), (.05, .008), (.05, 0)], 24), KUNINGAN, .25, .95, M=M, bobot=1.6)
    jadi(silinder(.007, .007, .16, 8, 0), KUNINGAN, .25, .95, M=M @ P(0, 0, .012), bobot=.5)
    jadi(putar([(.012, .155), (.082, .157), (.0875, .161)] + [(.088 * math.cos(a * math.pi / 18), .166 + .077 * math.sin(a * math.pi / 18)) for a in range(9)] + [(0, .243)], 32), '#ffffff', .4, jenis='lampu', M=M, grup='kap7', bobot=.1, sudut=70)
    S = P(.25, 5.27, 1.075, math.pi / 2 - .40) @ P(0, 0, .142, 0, -.24)
    jadi(pelat(garis_bulat(.464, .286, .020, 6), -.006, .006, .004, 2), '#1c1b1a', .35, .3, M=S @ P(0, 0, 0, 0, math.pi / 2), bobot=1.)
    jadi(bidang(.440, .2605, (0, 0, 1, 1)), '#ffffff', .2, jenis='layar', grup='layar2', M=S @ P(0, -.0066, 0), rapi=False, bobot=.05)
    jadi(kotak(.2, .008, .165, .003, 1), '#1c1b1a', .5, M=P(.25, 5.27, 1.075, math.pi / 2 - .40) @ P(0, .10, 0, 0, .54), bobot=.4)

def permadani():
    M = P(5.65, 3.7); lap = [(0, .52, KREM), (.52, .60, BATA), (.60, 1.02, KREM), (1.02, 1.07, OKER), (1.07, 1.24, '#2c6d69'), (1.24, 1.36, KREM)]
    for a, b, c in lap:
        jadi(putar([(a, .012), (b, .012)] if a else [(0, .012), (b, .012)], 72), c, .98, M=M, bobot=1.1, rapi=True)
    jadi(putar([(1.36, .012), (1.375, .006), (1.375, 0)], 72), KREM, .98, M=M, bobot=.5)

def semua():
    for f in (cangkang, meja_dan_kursi, sofa, konter, mesin, sajian, lampu_meja, etalase, kasir_alat, dinding_hias, rak, bar_jendela, grafik_cangkir, pojok_malam, permadani): f()
    tanaman_besar(9.40, 7.10, 1.0, '#efe2c9', 3)
    tanaman_besar(6.62, 7.20, .50, '#d79a4b', 5)
    tanaman_besar(.72, 7.26, .92, '#c9674a', 8)
    tanaman_besar(9.35, .72, 1.05, '#efe2c9', 12)
    for o in BAGIAN:
        if o.name not in bpy.context.scene.collection.objects: bpy.context.scene.collection.objects.link(o)
    return BAGIAN
