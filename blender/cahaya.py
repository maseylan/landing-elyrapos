# Bahan, lampu, dan kamera; dipakai untuk pratinjau dan untuk memanggang cahaya
import bpy, math
from mathutils import Vector, Matrix
from ruang import CERUK, MEJA, PAPAN, TM, W, D, H, kaca_uv
import os
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex')
SIFAT = {'lantai': (.42, 0), 'kayu': (.48, 0), 'teraso': (.22, 0), 'teks': (.7, 0), 'layar': (.2, 0)}

def bahan(difus=False):
    """Satu bahan per jenis. difus=True: hanya albedo, untuk memanggang."""
    m = {}
    for j in ('v', 'lantai', 'kayu', 'teraso', 'teks', 'layar', 'kaca', 'lampu'):
        t = bpy.data.materials.new(j); t.use_nodes = True; nt = t.node_tree; nt.nodes.clear(); N, L = nt.nodes, nt.links
        out = N.new('ShaderNodeOutputMaterial')
        at = N.new('ShaderNodeVertexColor'); at.layer_name = 'warna'
        gm = N.new('ShaderNodeGamma'); gm.inputs[1].default_value = 2.2; L.new(at.outputs[0], gm.inputs[0]); kol = gm.outputs[0]
        if j in SIFAT:
            im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(f'{TEX}/{"kasir" if j == "layar" else j}.png', check_existing=True)
            uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'u0'; L.new(uv.outputs[0], im.inputs[0])
            mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
            L.new(kol, mx.inputs[6]); L.new(im.outputs[0], mx.inputs[7]); kol = mx.outputs[2]
        if j == 'lampu' or j == 'layar':
            e = N.new('ShaderNodeEmission'); e.name = 'E'; e.inputs[1].default_value = 6 if j == 'lampu' else 1.
            if j == 'layar': L.new(kol, e.inputs[0])
            else: e.inputs[0].default_value = (1, .74, .42, 1)
            L.new(e.outputs[0], out.inputs[0])
        elif j == 'kaca':
            mixs = N.new('ShaderNodeMixShader'); mixs.inputs[0].default_value = .08
            L.new(N.new('ShaderNodeBsdfTransparent').outputs[0], mixs.inputs[1]); gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs[1].default_value = .03
            L.new(gl.outputs[0], mixs.inputs[2]); L.new(mixs.outputs[0], out.inputs[0])
        elif difus:
            d = N.new('ShaderNodeBsdfDiffuse'); L.new(kol, d.inputs[0]); L.new(d.outputs[0], out.inputs[0])
        else:
            p = N.new('ShaderNodeBsdfPrincipled'); L.new(kol, p.inputs['Base Color'])
            if j == 'v':
                uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'u0'; sp = N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], sp.inputs[0])
                L.new(sp.outputs[0], p.inputs['Roughness']); L.new(sp.outputs[1], p.inputs['Metallic'])
            else: p.inputs['Roughness'].default_value = SIFAT[j][0]
            L.new(p.outputs[0], out.inputs[0])
        m[j] = t
    return m

def lampu(nama, tipe, lok, energi, warna=(1, 1, 1), arah=None, **k):
    d = bpy.data.lights.new(nama, tipe); d.energy = energi; d.color = warna
    for a, v in k.items(): setattr(d, a, v)
    o = bpy.data.objects.new(nama, d); o.location = lok
    if arah is not None: o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(arah).to_track_quat('-Z', 'Y')
    bpy.context.scene.collection.objects.link(o); return o

ARAH_MATAHARI = Vector((math.cos(math.radians(25)) * math.cos(math.radians(14)), math.cos(math.radians(25)) * math.sin(math.radians(14)), -math.sin(math.radians(25))))
def kelompok():
    """Empat kelompok cahaya putih: matahari, langit, lampu, meja."""
    g = {'matahari': [], 'langit': [], 'lampu': [], 'meja': []}
    g['matahari'].append(lampu('matahari', 'SUN', (-5, 3, 5), 6., arah=ARAH_MATAHARI, angle=math.radians(1.1)))
    for c in (1.35, 3.8, 6.25):
        g['langit'].append(lampu('langit', 'AREA', (-.32, c, 2.2), 95., arah=(1, 0, -.12), shape='RECTANGLE', size=1.9, size_y=2.3))
    for y in (2.2, 3.95, 5.7): g['lampu'].append(lampu('gantung', 'POINT', (7.98, y, 2.96), 44., shadow_soft_size=.14))
    g['lampu'].append(lampu('dinding', 'POINT', (4.62, D - .13, 2.1), 13., shadow_soft_size=.075))
    for c in CERUK:
        for z in (1.62, 2.12, 2.60): g['lampu'].append(lampu('ceruk', 'AREA', (W + .06, c, z - .016), 3.4 if z < 2.4 else 2.6, arah=(.35, 0, -1), shape='RECTANGLE', size=1.2, size_y=.03))
    g['lampu'].append(lampu('papan', 'AREA', (PAPAN[0], D - .22, PAPAN[1] + PAPAN[3] + .07), 17., arah=(0, .30, -1), shape='RECTANGLE', size=1.7, size_y=.05))
    for m in MEJA:
        dx, dy = (0, 0) if m['bulat'] else (.24, .24)
        g['meja'].append(lampu('meja', 'POINT', (m['x'] + dx, m['y'] + dy, TM + .150), 2.6, shadow_soft_size=.045))
    g['meja'].append(lampu('meja', 'POINT', (.24, 2.80, 1.075 + .150), 2.6, shadow_soft_size=.045))
    return g

def kamera(nama, pos, ke, fov, geser=(0, 0)):
    c = bpy.data.cameras.new(nama); c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(fov); c.shift_x, c.shift_y = geser; c.clip_start = .05
    o = bpy.data.objects.new(nama, c); o.location = pos; o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = (Vector(ke) - Vector(pos)).to_track_quat('-Z', 'Y')
    bpy.context.scene.collection.objects.link(o); return o

def siklus(sampel=64, w=960, h=600):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'OPTIX'; p.get_devices()
    for d in p.devices: d.use = d.type == 'OPTIX'
    c = s.cycles; c.device = 'GPU'; c.samples = sampel; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True
    c.max_bounces = 8; c.diffuse_bounces = 5; c.glossy_bounces = 3; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = w, h; s.render.use_persistent_data = True
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
