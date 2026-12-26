# foto.py -- <restoran|kopi|retail|harga|faq|cabang> <lebar> <tinggi> <sampel>: gambar diam untuk bagian bawah beranda dan halaman lain
import sys, os, bpy, bmesh, math, time; sys.path.insert(0, '.')
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
import alat, ruang
apa, w, h, spp = sys.argv[sys.argv.index('--') + 1:][:4]; w, h, spp = int(w), int(h), int(spp)
cabang = apa == 'cabang'
if cabang: ruang.H = 3.5; ruang.MENU = True
import cahaya
S = os.environ['KERJA']
sc = bpy.context.scene; m = cahaya.bahan(); cahaya.siklus(spp, w, h); sc.cycles.adaptive_threshold = .02
WR = {'kosong': (.10, 1, .55), 'terisi': (1, .30, .12), 'dipesan': (1, .62, .12)}
GAYA = [('#286663', '#1a4a4b', '#b9553a', '#2c6d69'), ('#6a3a58', '#4a2540', '#d08a3a', '#c4603f'), ('#d9a35c', '#a86a38', '#2c6d69', '#b9553a')]
STATUS = [['terisi', 'terisi', 'dipesan', 'kosong', 'terisi', 'kosong'], ['kosong', 'terisi', 'terisi', 'terisi', 'dipesan', 'terisi'], ['terisi', 'kosong', 'terisi', 'dipesan', 'kosong', 'terisi']]
JARAK = 12.2

def cahayai(st, matahari, langit, lampu, meja, dx=0):
    g = cahaya.kelompok(); atur = dict(matahari=matahari, langit=langit, lampu=lampu)
    for k, v in g.items():
        for i, o in enumerate(v):
            o.location.x += dx
            if k == 'meja': o.data.color = WR[st[i]] if i < 6 else (1, .5, .2); o.data.energy *= meja if i < 6 else 0
            else: o.data.color = atur[k][0]; o.data.energy *= atur[k][1]
    return g

if cabang:
    for i, (a, b, c, d) in enumerate(GAYA):
        ruang.PETROL, ruang.PETROL_TUA, ruang.BATA = a, b, c; mulai = len(alat.BAGIAN); ruang.semua()
        P, W, D, H = alat.P, ruang.W, ruang.D, ruang.H
        # tebal dinding dan alas supaya tampak seperti rumah boneka
        for x0, x1, y0, y1, z0, z1, wr in ((-.16, 0, 0, D + .16, H - .02, H, '#f3e7d0'), (0, W, D, D + .16, H - .02, H, '#f3e7d0'), (W, W + .5, 0, D + .16, H - .02, H, '#f3e7d0'), (-.16, W + .5, -.02, D + .16, -.34, -.004, '#3a261c'), (W, W + .5, -.01, .0, 0, H, a), (-.16, 0, -.01, 0, 0, H, a)):
            alat.jadi(alat.kotak(x1 - x0, y1 - y0, z1 - z0, 0), wr, .8, M=P((x0 + x1) / 2, (y0 + y1) / 2, z0))
        for o in alat.BAGIAN[mulai:]: o.location.x += i * JARAK
        g = cahayai(STATUS[i], ((1, .62, .42), .0), ((.80, .78, 1), .55), ((1, .66, .34), 1.7), 2.2, i * JARAK)
        for k in g['matahari']: bpy.data.objects.remove(k)
else: ruang.semua(); cahayai(STATUS[0], *{'restoran': (((1, .50, .22), 2.6), ((.66, .62, 1), 1.3), ((1, .66, .34), 1.2), 1.6), 'kopi': (((1, .60, .34), 2.0), ((.70, .80, 1), 2.2), ((1, .66, .34), 1.0), 1.0), 'retail': (((1, .55, .28), 2.2), ((.62, .70, 1), 1.8), ((1, .70, .40), 1.15), 1.0),
    'harga': (((1, .50, .22), 2.6), ((.66, .66, 1), 2.2), ((1, .66, .34), 1.5), 1.6), 'faq': (((1, .50, .22), 2.6), ((.66, .66, 1), 1.6), ((1, .66, .34), 1.3), 1.6)}[apa])
if apa == 'kopi':   # dua cangkir siap antar di depan mesin
    for x, y, rz, isi in ((7.67, 5.46, 2.6, '#b9824c'), (7.70, 5.20, 3.4, '#8fae58')): ruang.cangkir(alat.P(x, y, 1.052, rz), isi)
for o in alat.BAGIAN:
    if o.name not in sc.collection.objects: sc.collection.objects.link(o)
    o.data.materials.clear(); o.data.materials.append(m.get(o['jenis']) or m['kaca'])
    if o['jenis'] == 'bayang': o.hide_render = True
    if apa == 'harga' and len(o.data.polygons) > 1 and all((o.matrix_world @ v.co).z > 2.6 and (o.matrix_world @ v.co).y < 7 for v in o.data.vertices): o.visible_camera = False   # lampu gantung menutupi menu halaman
    if o['jenis'] == 'v' and len(o.data.polygons) == 1:
        z = [v.co.z for v in o.data.vertices]; y = [v.co.y for v in o.data.vertices]
        if min(z) > 3.3 or max(y) < .021: o.visible_camera = o.visible_shadow = not cabang; o.hide_render = cabang and min(z) > 3.3

def pancar(bm_verts, warna, kuat):
    me = bpy.data.meshes.new('l'); me.from_pydata(bm_verts, [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('l', me); sc.collection.objects.link(o)
    t = bpy.data.materials.new('l'); t.use_nodes = True; e = t.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*warna, 1); e.inputs[1].default_value = kuat
    t.node_tree.links.new(e.outputs[0], t.node_tree.nodes['Material Output'].inputs[0]); me.materials.append(t); o.visible_diffuse = o.visible_glossy = o.visible_shadow = False; return o

if cabang:
    sc.render.film_transparent = True; bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.62, .56, .80, 1); bg.inputs[1].default_value = .55
    cahaya.lampu('fajar', 'SUN', (0, 0, 20), 3.4, (1, .60, .40), arah=(.62, .60, -.52), angle=math.radians(2.5))
    me = bpy.data.meshes.new('t'); me.from_pydata([(-60, -40, -.34), (90, -40, -.34), (90, 60, -.34), (-60, 60, -.34)], [], [(0, 1, 2, 3)]); t = bpy.data.objects.new('tanah', me); sc.collection.objects.link(t); t.is_shadow_catcher = True
    cx = JARAK + 5.1; sc.camera = cahaya.kamera(apa, (cx - 6, -47, 35), (cx, 3.6, 1.1), 14.4)
else:
    pancar([(-6, -14, -4), (-6, 22, -4), (-6, 22, 10), (-6, -14, 10)], (1, .42, .22), 1.6)
    pos, ke, fov, fokus, f = {'restoran': ((3.15, 4.72, 1.42), (1.98, 6.42, .86), 34, (1.88, 6.18, .80), 1.1),
                              'kopi': ((6.02, 6.02, 1.74), (7.95, 5.50, 1.28), 33, (7.66, 5.36, 1.12), 1.6),
                              'retail': ((8.70, 4.42, 1.98), (10.15, 2.90, 1.84), 40, (10.1, 3.15, 1.8), 1.6),
                              'harga': ((7.3, 1.3, 2.05), (7.3, 7.6, 2.05), 40, (7.3, 7.55, 2.1), 2.2),
                              'faq': ((7.0, 1.7, 1.22), (4.6, 5.2, 1.6), 34, (5.6, 3.6, .85), .9)}[apa]
    k = cahaya.kamera(apa, pos, ke, fov); k.data.dof.use_dof = True; k.data.dof.focus_distance = (Vector(fokus) - Vector(pos)).length; k.data.dof.aperture_fstop = f; sc.camera = k
if not cabang:   # lampu memendar, jadi tepi bulatannya tidak terlihat
    sc.use_nodes = True; nt = sc.node_tree; pendar = nt.nodes.new('CompositorNodeGlare'); pendar.glare_type = 'BLOOM'
    for k, v in {'Threshold': 1.4, 'Smoothness': .3, 'Strength': .8, 'Size': .66}.items(): pendar.inputs[k].default_value = v
    t = m['lampu'].node_tree; hadap = t.nodes.new('ShaderNodeLayerWeight'); hadap.inputs[0].default_value = .38; campur = t.nodes.new('ShaderNodeMix'); campur.data_type = 'RGBA'
    campur.inputs[6].default_value, campur.inputs[7].default_value = (6.5, 5.2, 3.2, 1), (1.1, .46, .14, 1); t.nodes['E'].inputs[1].default_value = 1
    t.links.new(hadap.outputs['Facing'], campur.inputs[0]); t.links.new(campur.outputs[2], t.nodes['E'].inputs[0])
    nt.links.new(nt.nodes['Render Layers'].outputs['Image'], pendar.inputs['Image']); nt.links.new(pendar.outputs['Image'], nt.nodes['Composite'].inputs['Image'])
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if cabang else 'RGB'
sc.render.filepath = f'{S}/foto_{apa}.png'; t = time.time(); sys.stdout.flush(); bpy.ops.render.render(write_still=True); print('FOTO', apa, round(time.time() - t, 1), flush=True); os._exit(0)
