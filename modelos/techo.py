"""Techo de la tribuna Occidental del Jaime Morón León, generado con Blender en segundo plano.

  blender -b --factory-startup -P modelos/techo.py

Deja en modelos/: techo-occidental.blend, techo-occidental.glb y techo-vista.png.

Metros. Origen: centro de la cancha a nivel del césped. En el .glb: +X oriente, +Z sur, +Y arriba,
igual que en index.html, así que se carga sin mover ni girar.

Planta y alturas medidas con dos fotos aéreas (ver plano/medidas.json).
"""
import bpy, math, os, json
from mathutils import Vector, Matrix

OUT = os.path.dirname(os.path.abspath(__file__))
CX, CY = 92.5, 0.0                     # centro del arco (x oriente, y norte)
R_FRONT, R_BACK = 169.8, 183.2         # borde sobre la grada y borde trasero
HALF = math.radians(25.3)              # medio ángulo
Z_BACK, Z_FRONT = 12.3, 14.5           # altura de la cara superior (+-2 m)
SLAB = 0.16
BAYS = 28                              # vanos entre columnas
R_COL = 180.6                          # eje de las ménsulas
COL_BASE = 4.0
STEP = 2*HALF/BAYS

smooth = lambda t: (lambda t: t*t*(3-2*t))(min(1, max(0, t)))
def P(r, a, z): return (CX-r*math.cos(a), CY+r*math.sin(a), z)
def top(r):
    t = (R_BACK-r)/(R_BACK-R_FRONT)
    return Z_BACK + (Z_FRONT-Z_BACK)*t + 0.30*math.sin(math.pi*min(1, max(0, t)))
under = lambda r: top(r)-SLAB
def rib_depth(r):
    t = min(1, max(0, (R_COL-r)/(R_COL-R_FRONT)))
    return 0.20 + 1.05*(1-t)**1.25

class Mesh:
    def __init__(s): s.v, s.f, s.c, s.uv = [], [], [], []
    def add(s, r, a, z, tone=1.0, uv=None):
        s.v.append(P(r, a, z)); s.c.append(tone); s.uv.append(uv or (a*175, r)); return len(s.v)-1
    def quad(s, *q): s.f.append(q)
    def grid(s, rows):
        for A, B in zip(rows, rows[1:]):
            for i in range(len(A)-1): s.quad(A[i], A[i+1], B[i+1], B[i])
    def ring(s, prof, na, closed=True):
        """Barre un perfil [(r, z, tono)] por todo el arco, con vértices propios en cada arista."""
        n = len(prof)
        for k in range(n if closed else n-1):
            p, q = prof[k], prof[(k+1) % n]
            s.grid([[s.add(r, -HALF+2*HALF*i/na, z, t, (175*2*HALF*i/na, u)) for i in range(na+1)]
                    for (r, z, t), u in ((p, p[0]+p[1]), (q, q[0]+q[1]))])
        if closed:
            for a in (-HALF, HALF): s.f.append([s.add(r, a, z, t, (r, z)) for r, z, t in prof])
    def make(s, name, mat, angle=35):
        me = bpy.data.meshes.new(name); me.from_pydata(s.v, [], s.f)
        uv = me.uv_layers.new(name="UVMap"); ca = me.color_attributes.new("Color", 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(s.c): ca.data[i].color = (c, c, c, 1)
        for l in me.loops: uv.data[l.index].uv = s.uv[l.vertex_index]
        me.validate(); me.materials.append(mat)
        ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        me.polygons.foreach_set("use_smooth", [True]*len(me.polygons))
        me.set_sharp_from_angle(angle=math.radians(angle)); me.update()
        return ob

def material(name, color, rough):
    lin = lambda x: x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4
    c = [lin(int(color[i:i+2], 16)/255) for i in (1, 3, 5)]
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree
    b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = rough
    a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = "Color"
    x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'
    f = next(i for i in x.inputs if i.type == 'VALUE' and i.enabled); f.default_value = 1
    A, B = [i for i in x.inputs if i.type == 'RGBA' and i.enabled]
    t.links.new(a.outputs[0], A); B.default_value = (*c, 1)
    t.links.new(next(o for o in x.outputs if o.type == 'RGBA' and o.enabled), b.inputs['Base Color'])
    return m

bpy.ops.wm.read_factory_settings(use_empty=True)
concrete, cream, roofing, dark = (material("Concreto", '#b3aea0', .9), material("Borde", '#ded3b4', .8),
                                  material("Cubierta", '#d3d2ce', .85), material("Reflector", '#24272b', .5))
tone = lambda r: 0.62 + 0.34*smooth((R_COL-r)/(R_COL-R_FRONT))      # más oscuro hacia el fondo
objs = []

# losa: cara superior, borde delantero claro, cara inferior y remate trasero
NA, NR = BAYS*4, 10
rad = [R_BACK+(R_FRONT-R_BACK)*i/NR for i in range(NR+1)]
m = Mesh(); m.ring([(r, top(r), 1) for r in rad], NA, False)
m.ring([(R_BACK, Z_BACK, 1), (R_BACK, Z_BACK+.22, 1), (R_BACK-.30, Z_BACK+.22, 1), (R_BACK-.30, top(R_BACK-.3)-.03, .8)], NA)
objs.append(m.make("techo-cubierta", roofing))
zf = top(R_FRONT)
m = Mesh(); m.ring([(R_FRONT-.12, zf+.06, 1), (R_FRONT-.12, zf-.40, .95), (R_FRONT+.16, zf-.40, .85), (R_FRONT+.16, zf+.06, 1)], NA)
objs.append(m.make("techo-borde", cream))

m = Mesh(); m.ring([(r, under(r), tone(r)) for r in rad], NA, False)
m.ring([(R_BACK, Z_BACK, .9), (R_BACK, Z_BACK-.55, .8), (R_BACK-.25, Z_BACK-.55, .65), (R_BACK-.25, under(R_BACK-.25), .6)], NA)
for a in (-HALF, HALF):                                              # canto de los extremos
    for r0, r1 in zip(rad, rad[1:]):
        m.quad(*[m.add(r, a, z, .95, (r, z)) for r, z in ((r0, top(r0)), (r1, top(r1)), (r1, under(r1)), (r0, under(r0)))])
def beam(path, w):
    """Nervio de sección rectangular; path = [(r, ángulo, alto)] colgado de la losa."""
    secs = []
    for i, (r, a, d) in enumerate(path):
        r0, a0, _ = path[max(0, i-1)]; r1, a1, _ = path[min(len(path)-1, i+1)]
        dr, dt = r1-r0, (a1-a0)*r; l = math.hypot(dr, dt); nr, nt = -dt/l*w/2, dr/l*w/2
        z = under(r)+.04
        secs.append([(r+nr, a+nt/r, z, tone(r)), (r+nr, a+nt/r, z-d-.04, tone(r)*1.04), (r-nr, a-nt/r, z-d-.04, tone(r)*1.04), (r-nr, a-nt/r, z, tone(r))])
    for k in range(3):
        m.grid([[m.add(*s[j], (i*1.0, j*.3)) for i, s in enumerate(secs)] for j in (k, k+1)])
    for s in (secs[0], secs[-1]): m.f.append([m.add(*p) for p in s])
rin, NS = R_FRONT+.1, 12
for k in range(BAYS+1):                                              # dos familias de nervios cruzados
    a0 = -HALF+k*STEP
    for sg in (-1, 1):
        path = []
        for i in range(NS+1):
            t = i/NS; a = a0+sg*1.5*STEP*t
            if abs(a) > HALF-.0009: break
            r = R_COL+(rin-R_COL)*t; path.append((r, a, rib_depth(r)))
        if len(path) > 1: beam(path, .26)
for a in (-HALF+.0012, HALF-.0012):
    beam([(R_COL+(rin-R_COL)*i/NS, a, rib_depth(R_COL+(rin-R_COL)*i/NS)) for i in range(NS+1)], .30)
objs.append(m.make("techo-nervios", concrete))

# ménsulas: columna que se curva hasta entrar en los nervios
m = Mesh(); reach, zc = 2.3, under(R_COL)
prof = [(R_COL+.95, COL_BASE), (R_COL+.95, under(R_COL+.95)+.03)]
prof += [(R_COL-reach*i/4, under(R_COL-reach*i/4)+.03) for i in range(5)]
rf = R_COL-reach; foot = R_COL+.25
prof += [(rf+(foot-rf)*math.sin(u), under(rf+(foot-rf)*math.sin(u))+.03-2.7*(1-math.cos(u))) for u in [i/8*math.pi/2 for i in range(1, 9)]]
prof += [(foot, COL_BASE)]
for k in range(BAYS+1):
    a = min(HALF-.0016, max(-HALF+.0016, -HALF+k*STEP)); w = .26/R_COL
    tn = lambda z: .70+.25*smooth((zc-z)/5)
    n = len(prof)
    for s in (-1, 1): m.f.append([m.add(r, a+s*w, z, tn(z), (r, z)) for r, z in prof])
    for i in range(n):
        p, q = prof[i], prof[(i+1) % n]
        m.quad(m.add(p[0], a-w, p[1], tn(p[1])), m.add(p[0], a+w, p[1], tn(p[1])), m.add(q[0], a+w, q[1], tn(q[1])), m.add(q[0], a-w, q[1], tn(q[1])))
objs.append(m.make("techo-mensulas", concrete))

# reflectores del borde, uno cada dos vanos
m = Mesh()
for k in range(1, BAYS, 2):
    a = -HALF+k*STEP; w = .28/R_FRONT
    box = [(R_FRONT-.55, zf+.10), (R_FRONT-.38, zf-.24), (R_FRONT-.22, zf-.16), (R_FRONT-.39, zf+.18)]
    for s in (-1, 1): m.f.append([m.add(r, a+s*w, z) for r, z in box])
    for i in range(4):
        p, q = box[i], box[(i+1) % 4]
        m.quad(m.add(p[0], a-w, p[1]), m.add(p[0], a+w, p[1]), m.add(q[0], a+w, q[1]), m.add(q[0], a-w, q[1]))
objs.append(m.make("techo-reflectores", dark))

bpy.ops.object.select_all(action='DESELECT')
for o in objs: o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "techo-occidental.glb"), export_format='GLB', use_selection=True,
                          export_yup=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
for o in objs:
    o.data.calc_loop_triangles(); print("PIEZA", o.name, len(o.data.loop_triangles), "tris")
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "techo-occidental.blend"), compress=True)

# ---------------- vista de prueba: gradas y césped provisionales, no se exportan ----------------
grass, stand, yellow = material("cesped", '#3c7a35', 1), material("grada", '#8f8b83', .95), material("amarillo", '#f0bd00', .5)
def terrace(name, r0, z0, rows, depth, rise, floor):
    s, y = Mesh(), Mesh(); prof = [(r0, floor, 1)]
    for i in range(rows):
        r, z = r0+i*depth, z0+i*rise; prof += [(r, z, 1), (r+depth, z, 1)]
        y.ring([(r+.30, z+.30, 1), (r+.72, z+.30, 1), (r+.80, z+.68, 1), (r+.86, z+.02, 1)], 90)
    s.ring(prof+[(r0+rows*depth, floor, 1)], 90); s.make(name, stand); y.make(name+"-sillas", yellow)
terrace("baja", 156.3, 1.6, 12, .85, .36, 0); terrace("alta", 168.8, 5.2, 12, .85, .42, 4.4)
bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, 0)); bpy.context.object.data.materials.append(grass)
g = bpy.context.object.data; ca = g.color_attributes.new("Color", 'FLOAT_COLOR', 'POINT')
for d in ca.data: d.color = (1, 1, 1, 1)

sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'Standard'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = d.type == 'OPTIX'
    if any(d.use for d in pr.devices): sc.cycles.device = 'GPU'
except Exception as e: print("GPU no disponible:", e)
sc.world = bpy.data.worlds.new("cielo"); sc.world.use_nodes = True
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs[0].default_value = (.55, .70, .95, 1); bg.inputs[1].default_value = .9
sun = bpy.data.objects.new("sol", bpy.data.lights.new("sol", 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 3; sun.data.angle = .01; sun.rotation_euler = (math.radians(20), math.radians(38), 0)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_end = 2000
def shot(path, w, h):
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
def look(eye, to, lens):
    cam.location = eye; cam.rotation_euler = (Vector(to)-Vector(eye)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
look(P(158.6, math.radians(13), 3.6), P(167, math.radians(-7), 7.6), 24); shot(os.path.join(OUT, "techo-vista.png"), 1200, 800)
prev = os.environ.get("PRUEBAS")
if prev:
    look(P(177.6, math.radians(19), 11.6), P(171, math.radians(3), 11.0), 20); shot(os.path.join(prev, "t-atras.png"), 1000, 660)
    c = json.load(open(os.path.join(prev, "camara.json"))); M = Matrix(c["M"])            # cámara de tribunas.png
    B = Matrix((M[0], -M[1], -M[2])).transposed().to_4x4(); B.translation = Vector(c["C"]); cam.matrix_world = B
    cam.data.lens = c["f"]*36/1600; cam.data.shift_x = (800-c["cx"])/1600; cam.data.shift_y = (c["cy"]-450)/1600
    shot(os.path.join(prev, "t-aereo.png"), 1600, 900)
