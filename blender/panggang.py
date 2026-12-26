# Tahap 2: panggang satu kelompok cahaya. argumen: kelompok ukuran sampel
import sys, os, bpy, time, json; sys.path.insert(0, '.')
import numpy as np
kel, uk, sp = sys.argv[sys.argv.index('--') + 1:][:3]; uk = int(uk); sp = int(sp)
S = os.environ['KERJA'] + '/'
bpy.ops.wm.open_mainfile(filepath=S + 'kafe.blend')
import cahaya
nm = json.load(open(S + 'nama.json')); sc = bpy.context.scene; t0 = time.time()
for o in list(sc.objects):
    if o.type in ('LIGHT', 'CAMERA'): bpy.data.objects.remove(o)
cahaya.siklus(sp, 64, 64); sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False; sc.cycles.diffuse_bounces = 6; sc.cycles.sample_clamp_indirect = 6
g = cahaya.kelompok()
for k, v in g.items():
    for o in v: o.hide_render = k != kel
m = cahaya.bahan(True); img = {}
for tag in 'sd':
    im = bpy.data.images.new('cahaya_' + tag, uk, uk, alpha=True, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; img[tag] = im
nodes = []
for t in m.values():
    n = t.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img['s']; t.node_tree.nodes.active = n; n.select = True; nodes.append(n)
obs = {o.name: o for o in sc.objects if o.type == 'MESH'}
for o in obs.values():
    for i, j in enumerate(nm['JENIS']): o.data.materials[i] = m.get(j) or m['kaca']
    o.data.uv_layers.active = o.data.uv_layers['u1']; o.data.uv_layers['u1'].active_render = True
# benda bening, layar, dan bola lampu tidak ikut menahan cahaya; kap lampu meja ikut
x = obs['x']; bpy.context.view_layer.objects.active = x; bpy.ops.object.select_all(action='DESELECT'); x.select_set(True)
gr = np.empty(len(x.data.polygons), np.int32); x.data.attributes['grup'].data.foreach_get('value', gr); mi = np.empty(len(x.data.polygons), np.int32); x.data.polygons.foreach_get('material_index', mi)
kap = np.isin(gr, [i for i, n in enumerate(nm['GRUP']) if n.startswith('kap')]); x.data.polygons.foreach_set('select', ~kap)
bpy.ops.object.mode_set(mode='EDIT'); bpy.context.tool_settings.mesh_select_mode = (False, False, True); bpy.ops.mesh.delete(type='FACE'); bpy.ops.object.mode_set(mode='OBJECT')
for tag in 'sd':   # satu objek per kelompok: jauh lebih cepat daripada memanggang satu per satu
    bpy.ops.object.select_all(action='DESELECT')
    for k, o in obs.items():
        if k[0] == tag: o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.join(); bpy.context.view_layer.objects.active.name = tag + '_semua'
obs = {o.name: o for o in sc.objects if o.type == 'MESH'}; print('GABUNG', round(time.time() - t0, 1), flush=True)
b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 6 if uk > 1024 else 3; b.margin_type = 'EXTEND'; b.use_clear = True; b.target = 'IMAGE_TEXTURES'
for tag in 'sd':
    for n in nodes: n.image = img[tag]
    bpy.ops.object.select_all(action='DESELECT'); ada = False
    for k, o in obs.items():
        if k == 'x': continue
        o.hide_render = k[0] == 'd' and tag == 's'
        if k[0] == tag: o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='DIFFUSE'); print('PANGGANG', kel, tag, round(time.time() - t0, 1), flush=True)
    b.use_clear = True
p = {}
for tag, im in img.items():
    a = np.empty(uk * uk * 4, np.float32); im.pixels.foreach_get(a); p[tag] = a.reshape(uk, uk, 4)
# D menimpa S di tempat D berada
a = np.where(p['d'][..., 3:4] > .5, p['d'], p['s']); np.save(S + f'mentah_{kel}.npy', a.astype(np.float16)); print('SIMPAN', kel, 'maks', float(a[..., :3].max()), 'terisi', float((a[..., 3] > .5).mean()), round(time.time() - t0, 1), flush=True)
os._exit(0)
