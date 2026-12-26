# Tahap 3: keluarkan geometri per bahan dan kelompok sebagai larik mentah untuk dirakit jadi GLB
import sys, os, bpy, json; import numpy as np
S = os.environ['KERJA'] + '/'; bpy.ops.wm.open_mainfile(filepath=S + 'kafe.blend'); nm = json.load(open(S + 'nama.json')); keluar = {}
for o in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
    me = o.data; me.calc_loop_triangles(); nt = len(me.loop_triangles); nl = len(me.loops)
    L = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', L); PI = np.empty(nt, np.int32); me.loop_triangles.foreach_get('polygon_index', PI)
    vi = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)[vi]
    nr = np.empty(nl * 3, np.float32); me.corner_normals.foreach_get('vector', nr); nr = nr.reshape(-1, 3)
    uv = {}
    for k in ('u0', 'u1'):
        q = np.empty(nl * 2, np.float32); me.uv_layers[k].data.foreach_get('uv', q); uv[k] = q.reshape(-1, 2)
    cl = np.empty(nl * 4, np.float32); me.color_attributes['warna'].data.foreach_get('color', cl); cl = cl.reshape(-1, 4)
    g = np.empty(len(me.polygons), np.int32); me.attributes['grup'].data.foreach_get('value', g); ur = np.empty(len(me.polygons), np.float32); me.attributes['urut'].data.foreach_get('value', ur); mi = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mi)
    T = L.reshape(-1, 3)
    for key in {(a, b) for a, b in zip(g[PI].tolist(), mi[PI].tolist())}:
        s = (g[PI] == key[0]) & (mi[PI] == key[1]); l = T[s].ravel(); c = cl[l].copy(); c[:, 3] = np.repeat(ur[PI][s], 3)
        # Blender z ke atas -> web y ke atas
        p = co[l]; n = nr[l]; d = np.concatenate([p[:, [0]], p[:, [2]], -p[:, [1]], n[:, [0]], n[:, [2]], -n[:, [1]], uv['u0'][l], uv['u1'][l], c], 1)
        keluar.setdefault((nm['GRUP'][key[0]], nm['JENIS'][key[1]]), []).append(d)
os.makedirs(S + 'geo', exist_ok=True); daftar = []; tv = 0
for f in os.listdir(S + 'geo'): os.remove(S + 'geo/' + f)
for (g, j), d in sorted(keluar.items()):
    d = np.concatenate(d).astype(np.float32); kunci = np.round(d * np.array([4000] * 3 + [60] * 3 + [8000] * 2 + [16000] * 2 + [255] * 4)).astype(np.int64)
    _, i, inv = np.unique(kunci, axis=0, return_index=True, return_inverse=True); v = d[i]; v.tofile(f'{S}geo/{g}.{j}.v'); inv.ravel().astype(np.uint32).tofile(f'{S}geo/{g}.{j}.i')
    daftar.append([g, j, len(v), len(inv.ravel())]); tv += len(v)
json.dump(daftar, open(S + 'geo/daftar.json', 'w')); print('TITIK', tv, daftar, flush=True); os._exit(0)
