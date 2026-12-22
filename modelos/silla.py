"""Silla del Jaime Morón León, generada con Blender en segundo plano.

  blender -b --factory-startup -P modelos/silla.py

Deja en modelos/: silla.blend, silla-cerca.glb, silla-media.glb, silla-lejos.glb
y silla-vista.png (vista de prueba con varias filas).

Metros. Origen: centro de la base, que apoya sobre el concreto.
En el .glb el frente de la silla mira a +Z y arriba es +Y (igual que en index.html).
Material blanco: el amarillo o verde se da por instancia (setColorAt).
"""
import bpy, math, os, random
from mathutils import Vector

OUT = os.path.dirname(os.path.abspath(__file__))
W, W_TOP, R_CORNER, BULGE = 0.218, 0.200, 0.062, 0.013   # medio ancho abajo/arriba, esquina, canto
PAN, BEND, BACK = 0.315, 0.125, 0.275                    # largos: asiento, curva, respaldo
TOTAL = PAN + BEND + BACK

smooth = lambda a, b, x: (lambda t: t*t*(3-2*t))(min(1, max(0, (x-a)/(b-a))))

def heading(v):
    """Inclinación del perfil: borde delantero que cae, asiento, curva y respaldo."""
    a = 38*(1-smooth(0, 0.06, v)) - 3*smooth(0.03, 0.12, v)
    a += 81*smooth(PAN-0.01, PAN+BEND+0.01, v)
    return math.radians(a - 9*smooth(TOTAL-0.12, TOTAL, v))

N = 1500
CURVE = [(0.0, 0.0)]
for i in range(N):
    a = heading((i+.5)/N*TOTAL); f, z = CURVE[-1]; d = TOTAL/N
    CURVE.append((f-math.cos(a)*d, z+math.sin(a)*d))

def centre(v):
    x = v/TOTAL*N; i = min(N-1, max(0, int(x))); t = x-i      # extrapola en los bordes
    (f0, z0), (f1, z1) = CURVE[i], CURVE[i+1]
    return f0+(f1-f0)*t, z0+(z1-z0)*t

def surface(s, v, h):
    """s: a lo ancho (m), v: a lo largo del perfil (m), h: 0 cara de uso, 1 cara trasera."""
    q = (s/W)**2
    v -= 0.026*q*smooth(PAN+BEND, TOTAL, v)        # borde superior arqueado
    f, z = centre(v); a = heading(min(TOTAL, max(0, v)))
    back = smooth(PAN, PAN+BEND, v)
    lift = q*(0.008 + 0.034*back)                  # asiento ahuecado y respaldo envolvente
    thick = 0.062 - 0.026*back
    k = lift - h*thick
    return Vector((s, -(f+math.sin(a)*k), z+math.cos(a)*k))

def half_width(v, corner=True):
    w = W + (W_TOP-W)*smooth(PAN+BEND, TOTAL, v)
    d = min(v, TOTAL-v)
    if not corner: return w + BULGE/2 - (0.022 if d < 1e-6 else 0)
    if d < R_CORNER: w -= R_CORNER - math.sqrt(max(0, R_CORNER**2-(R_CORNER-d)**2))
    return w

def rows_v(corner, pan, bend, back):
    c = [R_CORNER*(1-math.cos(i/corner*math.pi/2)) for i in range(corner+1)]
    seg = lambda a, b, n: [a+(b-a)*i/n for i in range(1, n+1)]
    v = c + seg(R_CORNER, PAN, pan) + seg(PAN, PAN+BEND, bend) + seg(PAN+BEND, TOTAL-R_CORNER, back)
    return v + [TOTAL-x for x in reversed(c[:-1])]

def shade(v, h):
    """Oclusión suave guardada como color de vértice."""
    corner = math.exp(-((v-(PAN+BEND*.45))/0.075)**2)
    low = 1-smooth(PAN+BEND, PAN+BEND+0.16, v)
    return (1-h)*(1-0.24*corner) + h*(1-0.42*low)

def build(name, nu, vs, rim, caps):
    verts, faces, cols, uvs = [], [], [], []
    def add(s, v, h):
        verts.append(surface(s, v, h)); cols.append(shade(min(TOTAL, max(0, v)), h))
        uvs.append((0.5+s/(2*(W+BULGE)), min(1, max(0, v/TOTAL)))); return len(verts)-1
    nv = len(vs); hw = lambda v: half_width(v, rim > 1)
    grid = []
    for h in (0, 1):
        grid.append([[add((2*i/(nu-1)-1)*hw(v), v, h) for i in range(nu)] for v in vs])
    for h in (0, 1):
        g = grid[h]
        for j in range(nv-1):
            for i in range(nu-1):
                q = (g[j][i], g[j][i+1], g[j+1][i+1], g[j+1][i])
                faces.append(q if h == 0 else q[::-1])
    loop = [(j, i) for j, i in
            [(0, i) for i in range(nu)] + [(j, nu-1) for j in range(1, nv)] +
            [(nv-1, i) for i in range(nu-2, -1, -1)] + [(j, 0) for j in range(nv-2, 0, -1)]]
    flat = [((2*i/(nu-1)-1)*hw(vs[j]), vs[j]) for j, i in loop]
    n = len(loop); rings = [[grid[0][j][i] for j, i in loop]]
    for r in range(1, rim):
        ph = r/rim*math.pi; out = BULGE*math.sin(ph)**0.6; ring = []
        for k in range(n):
            (x0, y0), (x1, y1) = flat[k-1], flat[(k+1) % n]
            dx, dy = x1-x0, y1-y0; l = math.hypot(dx, dy) or 1
            ring.append(add(flat[k][0]+dy/l*out, flat[k][1]-dx/l*out, (1-math.cos(ph))/2))
        rings.append(ring)
    rings.append([grid[1][j][i] for j, i in loop])
    for a, b in zip(rings, rings[1:]):
        for k in range(n):
            m = (k+1) % n; faces.append((a[k], b[k], b[m], a[m]))
    if caps:                                        # tornillo y desagüe del asiento
        for v, rad, tone in ((0.115, 0.013, .30), (0.245, 0.017, .16)):
            c = add(0, v, -0.012); cols[c] = tone; ring = []
            for k in range(16):
                t = k/16*2*math.pi; p = add(rad*math.cos(t), v+rad*math.sin(t), -0.012); cols[p] = tone; ring.append(p)
            faces += [(c, ring[k], ring[(k+1) % 16]) for k in range(16)]
    lo = min(p.z for p in verts); ys = [p.y for p in verts]; mid = (min(ys)+max(ys))/2
    me = bpy.data.meshes.new(name)
    me.from_pydata([(p.x, p.y-mid, p.z-lo) for p in verts], [], faces)
    uv = me.uv_layers.new(name="UVMap"); ca = me.color_attributes.new("Color", 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cols): ca.data[i].color = (c, c, c, 1)
    for l in me.loops: uv.data[l.index].uv = uvs[l.vertex_index]
    me.polygons.foreach_set("use_smooth", [True]*len(me.polygons))
    me.validate(); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    return ob

def principled(name, rough, color=(1, 1, 1, 1), vertex=False):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value = rough; b.inputs['Base Color'].default_value = color
    if vertex:
        t = m.node_tree
        a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = "Color"
        x = t.nodes.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; x.inputs[1].default_value = color[:3]
        t.links.new(a.outputs[0], x.inputs[0]); t.links.new(x.outputs[0], b.inputs['Base Color'])
    return m

def srgb(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)

bpy.ops.wm.read_factory_settings(use_empty=True)
plastic = principled("Plastico", 0.36)
lods = [build("silla-cerca", 13, rows_v(5, 5, 8, 5), 6, True),
        build("silla-media", 5, rows_v(2, 1, 3, 1), 2, False),
        build("silla-lejos", 3, [0, PAN, PAN+BEND, TOTAL], 1, False)]
for ob in lods:
    ob.data.materials.append(plastic)
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, ob.name+".glb"), export_format='GLB', use_selection=True,
                              export_yup=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    ob.data.calc_loop_triangles()
    print("LOD", ob.name, len(ob.data.loop_triangles), "tris", [round(x, 3) for x in ob.dimensions])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "silla.blend"), compress=True)

# ---------------- vista de prueba (no se guarda en el .blend) ----------------
random.seed(4)
paint = [principled("amarillo", .36, srgb('#f5c400'), True), principled("verde", .36, srgb('#0b7038'), True)]
gray = principled("concreto", .92, srgb('#99958c'))
def seat(src, x, y, z, m):
    o = bpy.data.objects.new("s", src.data); bpy.context.collection.objects.link(o)
    o.location = (x, y, z); o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
def slab(x, y, z, sx, sy, sz):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object
    o.scale = (sx, sy, sz); o.data.materials.append(gray)
for ob in lods: ob.hide_render = True
for r in range(7):
    y, z = r*0.80, r*0.40
    slab(0, y+.13, z-.6, 14, .80, 1.2); slab(0, y, z+.16, 14, .44, .32)
    for c in range(-12, 13):
        seat(lods[0], c*0.5, y, z+.32, paint[1 if random.random() < .33 else 0])
for i, ob in enumerate(lods): seat(ob, 20+i*.65, 0, 0, paint[0])
slab(20.65, 0, -.05, 6, 6, .1)

sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 20; sc.view_settings.view_transform = 'Standard'; sc.cycles.use_denoising = True
try:                                                # usa la tarjeta gráfica si se puede
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = d.type == 'OPTIX'
    if any(d.use for d in pr.devices): sc.cycles.device = 'GPU'
except Exception as e: print("GPU no disponible:", e)
sc.world = bpy.data.worlds.new("cielo"); sc.world.use_nodes = True
bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs[0].default_value = (.50, .68, 1, 1); bg.inputs[1].default_value = .75
sun = bpy.data.objects.new("sol", bpy.data.lights.new("sol", 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 3.6; sun.data.angle = .01; sun.rotation_euler = (math.radians(38), math.radians(-28), 0)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
def shot(name, eye, to, lens, w, h):
    cam.location = eye; cam.rotation_euler = (Vector(to)-Vector(eye)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.filepath = os.path.join(OUT, name); bpy.ops.render.render(write_still=True)
shot("silla-vista.png", (2.2, 5.0, 3.75), (-.6, 1.6, 1.2), 30, 1200, 800)
prev = os.environ.get("SILLA_PRUEBAS")
if prev:
    shot(os.path.join(prev, "frente.png"), (1.9, -1.7, 1.3), (-.3, .6, .75), 32, 1000, 700)
    shot(os.path.join(prev, "lods.png"), (21.9, -1.9, 1.0), (20.65, 0, .17), 45, 1100, 600)
