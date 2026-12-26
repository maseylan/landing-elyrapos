# Alat bantu membuat bentuk: tiap bagian menyimpan warna, kekasaran, dan logam di titiknya
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler

BAGIAN = []
URUT = [1.]   # urutan muncul untuk benda yang bergerak (sajian)
TAU = math.tau

def hexa(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))

def P(x=0, y=0, z=0, rz=0, rx=0, ry=0, s=1):
    return Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ (Matrix.Diagonal((*s, 1)) if hasattr(s, '__len__') else Matrix.Scale(s, 4))

def jadi(bm, warna, rough=.7, metal=0., jenis='v', grup='statis', bobot=1., M=None, sudut=38, serat='x', skala=1.25, rapi=True, uv=None, ragam=0.):
    if M is not None:
        bm.transform(M)
        if M.determinant() < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    if rapi:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(jenis)
    lay = bm.loops.layers.uv.get('u0')
    bm.to_mesh(me)
    bm.free()
    n = len(me.loops)
    if not n:
        return None
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    me.set_sharp_from_angle(angle=math.radians(sudut))
    if lay is None:
        u = me.uv_layers.new(name='u0')
        if jenis in ('v', 'kaca', 'lampu'):
            d = np.tile(np.array([rough, metal], np.float32), n)
        else:
            co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
            vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi)
            nr = np.empty(len(me.polygons) * 3, np.float32); me.polygons.foreach_get('normal', nr); nr = np.abs(nr.reshape(-1, 3))
            lt = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', lt)
            nl = np.repeat(nr, lt, axis=0); p = co[vi]
            ax = {'x': 0, 'y': 1, 'z': 2}[serat]
            lain = [a for a in (0, 1, 2) if a != ax]
            # sumbu melintang: yang paling tegak lurus normal
            pilih = np.where(nl[:, lain[0]] < nl[:, lain[1]], lain[0], lain[1])
            geser = random.random() * 7
            d = np.stack([p[:, ax] / skala + geser, p[np.arange(n), pilih] / skala * (1.6 if jenis == 'kayu' else 1) + geser * 1.7], -1).ravel()
        u.data.foreach_set('uv', d.astype(np.float32))
    w = np.array(hexa(warna) if isinstance(warna, str) else warna, np.float32)
    ca = me.color_attributes.new('warna', 'FLOAT_COLOR', 'CORNER')
    k = 1 + (random.random() - .5) * 2 * ragam
    ca.data.foreach_set('color', np.tile(np.append(np.clip(w * k, 0, 1), 1).astype(np.float32), n))
    o = bpy.data.objects.new(jenis, me)
    o['jenis'] = jenis; o['grup'] = grup; o['bobot'] = bobot
    if grup.startswith('sajian'): o['urut'] = URUT[0]
    BAGIAN.append(o)
    return o

def loop(bm, titik):
    return [bm.verts.new(p) for p in titik]

def sambung(bm, a, b, tutup=True):
    n = len(a)
    for i in range(n if tutup else n - 1):
        j = (i + 1) % n
        bm.faces.new((a[i], a[j], b[j], b[i]))

def kotak(w, d, h, bevel=.008, seg=2, atas=1.):
    """Balok berpusat di xy, alas di z=0. atas = skala sisi atas."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        s = atas if v.co.z > 0 else 1
        v.co = Vector((v.co.x * w * s, v.co.y * d * s, (v.co.z + .5) * h))
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, w * .49, d * .49, h * .49), segments=seg, profile=.5, affect='EDGES')
    return bm

def buka_uv(bm, letak):
    """UV cahaya satu lembar utuh. letak: titik -> (putaran 0..1 atau None di kutub, jarak, keliling)."""
    l = bm.loops.layers.uv.new('u1')
    for f in bm.faces:
        d = [letak[q.vert] for q in f.loops]; isi = [a for a, _, _ in d if a is not None]
        lipat = max(isi) - min(isi) > .5   # muka yang melewati jahitan
        isi = [a + 1 if lipat and a < .5 else a for a in isi]; tengah = sum(isi) / len(isi)
        for q, (a, s, k) in zip(f.loops, d): q[l].uv = ((tengah if a is None else a + 1 if lipat and a < .5 else a) * k, s)

def putar(profil, n=24, sudut=TAU, mulai=0.):
    """Bentuk putar dari daftar (jari-jari, tinggi)."""
    bm = bmesh.new()
    penuh = sudut > TAU - 1e-4
    ring = []
    for r, z in profil:
        if r < 1e-5:
            ring.append([bm.verts.new((0, 0, z))])
        else:
            ring.append([bm.verts.new((r * math.cos(mulai + sudut * i / n), r * math.sin(mulai + sudut * i / n), z)) for i in range(n if penuh else n + 1)])
    for a, b in zip(ring, ring[1:]):
        m = max(len(a), len(b))
        for i in range(m if penuh else m - 1):
            j = (i + 1) % m
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: bm.faces.new((a[0], b[j], b[i]))
            elif len(b) == 1: bm.faces.new((a[i], a[j], b[0]))
            else: bm.faces.new((a[i], a[j], b[j], b[i]))
    if penuh and max(r for r, _ in profil) < .23:
        s = 0; letak = {}; q = [math.dist(a, b) for a, b in zip(profil, profil[1:])]
        k = TAU * sum(l * (a[0] + b[0]) / 2 for l, a, b in zip(q, profil, profil[1:])) / sum(q)
        for i, r in enumerate(ring):
            for j, v in enumerate(r): letak[v] = (None if len(r) == 1 else j / n, s, k)
            s += q[i] if i < len(q) else 0
        buka_uv(bm, letak)
    return bm

def silinder(r1, r2, h, n=20, bevel=.004):
    b = min(bevel, h * .45, r1 * .5, r2 * .5)
    if b <= 0:
        return putar([(0, 0), (r1, 0), (r2, h), (0, h)], n)
    return putar([(0, 0), (r1 - b, 0), (r1, b), (r2, h - b), (r2 - b * .3, h - b * .3), (r2 - b, h), (0, h)], n)

def bola(r, n=16, m=10, bawah=0., atas=1.):
    pr = []
    for i in range(m + 1):
        a = -math.pi / 2 + math.pi * (bawah + (atas - bawah) * i / m)
        pr.append((max(0, r * math.cos(a)) if 1e-3 < bawah + (atas - bawah) * i / m < 1 - 1e-3 else 0, r * math.sin(a)))
    return putar(pr, n)

def pipa(titik, r, n=8, tutup=True, jari=None):
    """Pipa mengikuti titik-titik. jari(t) mengatur tebal."""
    bm = bmesh.new()
    pts = [Vector(p) for p in titik]
    up = None; ring = []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        if up is None:
            up = Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))
        s = t.cross(up).normalized(); up = s.cross(t).normalized()
        k = r * (jari(i / (len(pts) - 1)) if jari else 1)
        ring.append([bm.verts.new(p + s * math.cos(TAU * j / n) * k + up * math.sin(TAU * j / n) * k) for j in range(n)])
    for a, b in zip(ring, ring[1:]):
        sambung(bm, a, b)
    s = 0; letak = {}
    for i, q in enumerate(ring):
        for j, v in enumerate(q): letak[v] = (j / n, s, TAU * r)
        s += (pts[i + 1] - pts[i]).length if i + 1 < len(pts) else 0
    buka_uv(bm, letak)
    if tutup:
        bm.faces.new(ring[0]); bm.faces.new(ring[-1][::-1])
    return bm

def kurva(titik, n=16):
    """Catmull-Rom."""
    p = [Vector(t) for t in titik]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    out = []
    seg = len(p) - 3
    for k in range(n + 1):
        u = k / n * seg; i = min(int(u), seg - 1); t = u - i
        a, b, c, d = p[i:i + 4]
        out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out

def garis_bulat(w, d, r, n=5):
    r = min(r, w * .4999, d * .4999); out = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return out

def lingkaran(r, n=40):
    return [(r * math.cos(TAU * i / n), r * math.sin(TAU * i / n)) for i in range(n)]

def pelat(garis, z0, z1, bevel=.01, seg=2, bawah=True):
    """Lempeng dari garis luar, tepi atas dan bawah tumpul."""
    bm = bmesh.new()
    g = [Vector((x, y, 0)) for x, y in garis]; m = len(g)
    nm = []
    for i in range(m):
        t = (g[(i + 1) % m] - g[i - 1]).normalized(); nm.append(Vector((t.y, -t.x, 0)))
    b = min(bevel, (z1 - z0) * .49)
    lap = []
    for i in range(seg + 1):
        a = math.pi / 2 * i / seg
        lap.append((-b * (1 - math.sin(a)), z0 + b * (1 - math.cos(a))))
    lap += [(o, z1 - (z - z0)) for o, z in reversed(lap)]
    ring = [[bm.verts.new((p.x + q.x * o, p.y + q.y * o, z)) for p, q in zip(g, nm)] for o, z in lap]
    for a, c in zip(ring, ring[1:]):
        sambung(bm, a, c)
    bm.faces.new(ring[-1])
    if bawah:
        bm.faces.new(ring[0][::-1])
    return bm

def bidang(w, h, uv=None):
    """Bidang tegak di xz menghadap -y, berpusat di titik asal. uv = (x0,y0,x1,y1) dalam 0..1."""
    bm = bmesh.new()
    v = [bm.verts.new(p) for p in ((-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2))]
    f = bm.faces.new(v)
    if uv:
        l = bm.loops.layers.uv.new('u0'); x0, y0, x1, y1 = uv
        for q, c in zip(f.loops, ((x0, y0), (x1, y0), (x1, y1), (x0, y1))):
            q[l].uv = c
    return bm

def isi(garis, lubang=()):
    """Bidang datar xy dengan lubang."""
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    for g in (garis, *lubang):
        s = cu.splines.new('POLY'); s.points.add(len(g) - 1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, g): q.co = (x, y, 0, 1)
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o)
    me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    bm = bmesh.new(); bm.from_mesh(me)
    bpy.data.objects.remove(o); bpy.data.curves.remove(cu)
    return bm

def lengkung(w, z0, zs, n=14):
    """Garis luar pintu/jendela lengkung: (x, z)."""
    r = w / 2
    return [(r, z0)] + [(r * math.cos(math.pi * i / n), zs + r * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(-r, z0)]

def daun(p, l, lengkungan=.5, lipat=.25, nx=2, ny=6, bentuk=.42):
    """Daun: pangkal di titik asal, memanjang ke +y, melengkung ke bawah."""
    bm = bmesh.new(); gr = []
    for j in range(ny + 1):
        t = j / ny
        w = l * (math.sin(math.pi * t ** (bentuk / .5)) ** .75 if 0 < t < 1 else .02)
        a = lengkungan * t
        y = p * (math.sin(a) / lengkungan if lengkungan > .01 else t); z = -p * ((1 - math.cos(a)) / lengkungan if lengkungan > .01 else 0)
        gr.append([bm.verts.new((w * (i / nx), y, z + abs(i / nx) * w * lipat)) for i in range(-nx, nx + 1)])
    for a, b in zip(gr, gr[1:]):
        sambung(bm, a, b, False)
    # dua sisi: di web muka belakang tidak digambar
    bal = bmesh.ops.duplicate(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:])['geom']
    bmesh.ops.reverse_faces(bm, faces=[f for f in bal if isinstance(f, bmesh.types.BMFace)])
    return bm
