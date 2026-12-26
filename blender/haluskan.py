# Tahap 4: hilangkan bintik dengan OIDN lewat kompositor, lalu simpan sebagai akar kuadrat 8 bit
import sys, os, bpy, json, time; import numpy as np
S = os.environ['KERJA'] + '/'; sc = bpy.context.scene; skala = {}
sc.use_nodes = True; nt = sc.node_tree
for kel in ('matahari', 'langit', 'lampu', 'meja'):
    a = np.load(S + f'mentah_{kel}.npy').astype(np.float32); uk = a.shape[0]; a[..., 3] = 1
    nt.nodes.clear(); im = bpy.data.images.new(kel, uk, uk, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(a.ravel()); im.update()
    n = nt.nodes.new('CompositorNodeImage'); n.image = im; d = nt.nodes.new('CompositorNodeDenoise'); d.use_hdr = True; d.prefilter = 'NONE'
    f = nt.nodes.new('CompositorNodeOutputFile'); f.base_path = S; f.format.file_format = 'OPEN_EXR'; f.format.color_depth = '32'; f.format.exr_codec = 'NONE'; f.file_slots[0].path = f'halus_{kel}_'; c = nt.nodes.new('CompositorNodeComposite')
    nt.links.new(n.outputs[0], d.inputs[0]); nt.links.new(d.outputs[0], f.inputs[0]); nt.links.new(d.outputs[0], c.inputs[0])
    sc.render.resolution_x = sc.render.resolution_y = uk; sc.render.resolution_percentage = 100; sc.frame_set(1); bpy.ops.render.render()
    q = bpy.data.images.load(S + f'halus_{kel}_0001.exr'); b = np.empty(uk * uk * 4, np.float32); q.pixels.foreach_get(b); b = np.maximum(b.reshape(uk, uk, 4)[..., :3], 0)
    s = float(np.percentile(b.max(-1), 99.9)) * 1.15; skala[kel] = round(s, 4); e = (np.sqrt(np.clip(b / s, 0, 1)) * 255 + .5).astype(np.uint8)
    np.save(S + f'enk_{kel}.npy', e[::-1]); print('HALUS', kel, uk, 'skala', skala[kel], flush=True)
json.dump(skala, open(S + 'skala.json', 'w')); os._exit(0)
