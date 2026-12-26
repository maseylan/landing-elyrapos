# Tahap 1: bangun, buka UV cahaya, simpan .blend dan geometri mentah
import sys, os, bpy, bmesh, time, json, collections; sys.path.insert(0, '.')
import numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
import alat, ruang
from bpy_extras.mesh_utils import mesh_linked_uv_islands
TIPIS = 1.1e-3
t0 = time.time(); bagian = ruang.semua(); lap = lambda s: print('TAHAP', s, round(time.time() - t0, 1), flush=True)
JENIS = ['v', 'lantai', 'kayu', 'teraso', 'teks', 'layar', 'kaca', 'lampu', 'bayang']
GRUP = sorted({o['grup'] for o in bagian}); print('GRUP', GRUP)
mats = [bpy.data.materials.new(j) for j in JENIS]
seg = collections.Counter()
for o in bagian:
    me = o.data; n = len(me.polygons); j = JENIS.index(o['jenis'])
    a = me.attributes.new('grup', 'INT', 'FACE'); a.data.foreach_set('value', np.full(n, GRUP.index(o['grup']), np.int32))
    u = me.attributes.new('urut', 'FLOAT', 'FACE'); u.data.foreach_set('value', np.full(n, o.get('urut', 1.), np.float32))
    for m in mats: me.materials.append(m)
    me.polygons.foreach_set('material_index', np.full(n, j, np.int32)); jadi_uv = 'u1' in me.uv_layers; o['utuh'] = jadi_uv; jadi_uv or me.uv_layers.new(name='u1'); seg[o['jenis']] += sum(len(p.vertices) - 2 for p in me.polygons)
print('SEGITIGA', dict(seg), sum(seg.values()))
lap('siap')
# satukan per kelas kerapatan supaya tiap benda mendapat piksel cahaya sesuai pentingnya
kelas = collections.defaultdict(list)
for o in bagian:
    k = 'x' if o['jenis'] in ('layar', 'kaca', 'lampu', 'bayang') else ('s' if o['grup'] == 'statis' else 'd') + f"{o['bobot']:.1f}" + 'u' * o['utuh']
    kelas[k].append(o)
gab = {}
for k, os_ in kelas.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in os_: o.select_set(True)
    bpy.context.view_layer.objects.active = os_[0]
    if len(os_) > 1: bpy.ops.object.join()
    gab[k] = bpy.context.view_layer.objects.active; gab[k].name = k
lap('gabung')
def luas(me, uv):
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    me.calc_loop_triangles(); n = len(me.loop_triangles); v = np.empty(n * 3, np.int32); l = np.empty(n * 3, np.int32)
    me.loop_triangles.foreach_get('vertices', v); me.loop_triangles.foreach_get('loops', l); v = v.reshape(-1, 3); l = l.reshape(-1, 3)
    q = np.empty(len(me.loops) * 2, np.float32); uv.data.foreach_get('uv', q); q = q.reshape(-1, 2)
    a3 = np.linalg.norm(np.cross(co[v[:, 1]] - co[v[:, 0]], co[v[:, 2]] - co[v[:, 0]]), axis=1).sum() / 2
    d1, d2 = q[l[:, 1]] - q[l[:, 0]], q[l[:, 2]] - q[l[:, 0]]; a2 = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]).sum() / 2
    return a3, a2, q
total = 0
for k, o in gab.items():
    if k == 'x': continue
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    me = o.data; me.uv_layers.active = me.uv_layers['u1']
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    if k[-1] != 'u': bpy.ops.uv.smart_project(angle_limit=np.radians(62), island_margin=0, area_weight=0, correct_aspect=False, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    uv = me.uv_layers['u1']; a3, a2, q = luas(me, uv); s = np.sqrt(a3 / a2) * float(k[1:].rstrip('u')) * .02
    q = q * s; mulai = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_start', mulai); uv.data.foreach_set('uv', q.ravel())
    # potongan yang lebih tipis dari dua piksel peta 1024 dilebarkan; kalau tidak, ia terlewat dan jadi hitam
    for pulau in mesh_linked_uv_islands(me):
        l = np.concatenate([np.arange(mulai[i], mulai[i] + len(me.polygons[i].vertices)) for i in pulau]); p = q[l]; a = p.min(0); d = p.max(0) - a
        if d.min() < TIPIS: q[l] = a + (p - a) * np.maximum(1, TIPIS / np.maximum(d, 1e-7))
    uv.data.foreach_set('uv', q.ravel()); total += a3 * float(k[1:].rstrip('u')) ** 2; print('KELAS', k, 'm2', round(float(a3), 1), 'segitiga', len(me.loop_triangles))
lap('uv')
bpy.ops.object.select_all(action='DESELECT')
for k, o in gab.items():
    if k != 'x': o.select_set(True); bpy.context.view_layer.objects.active = o
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(udim_source='CLOSEST_UDIM', rotate=True, scale=True, margin_method='ADD', margin=.0011, shape_method='AABB')
bpy.ops.object.mode_set(mode='OBJECT'); lap('kemas')
ter = sum(luas(o.data, o.data.uv_layers['u1'])[1] for k, o in gab.items() if k != 'x'); print('TERISI', round(float(ter), 3), 'piksel/m (bobot 1, 2048):', round(2048 * float(np.sqrt(ter / total))))
json.dump(dict(JENIS=JENIS, GRUP=GRUP), open('nama.json', 'w')); bpy.ops.wm.save_as_mainfile(filepath=os.environ['KERJA'] + '/kafe.blend', compress=True); lap('simpan')
os._exit(0)
