"""PawPaw 3D channel art. Blender (bpy) + Cycles.
usage: python scene.py profile|banner OUT.png SCALE_PERCENT SAMPLES FONT_DIR"""
import bpy, math, random, sys, os
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont
kind, out, scale, samples, fonts = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
BANNER = kind == "banner"
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection

def mat(name, c, rough=.5, metal=0, emit=None, es=0, bump=0, bscale=40):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs["Base Color"].default_value = (*c, 1)
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = es
    if bump:
        t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = bscale; t.inputs["Detail"].default_value = 6
        tc = n.new("ShaderNodeTexCoord"); bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
        bp.inputs["Distance"].default_value = .02
        L = m.node_tree.links; L.new(tc.outputs["Object"], t.inputs["Vector"]); L.new(t.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    return m

GOLD = mat("gold", (1, .60, .17), .24, 1, bump=.12, bscale=9)
PAW = mat("paw", (1, .56, .13), .27, 1, (1, .38, .04), .16)
TITLE = mat("title", (1, .62, .08), .32, .8, (1, .56, .03), .42)
TAG = mat("tag", (1, .78, .45), .5, .2, (1, .62, .26), 1.1)
LEATHER = [mat(f"l{i}", c, .5, 0, bump=.5, bscale=30) for i, c in enumerate(
    [(.13, .028, .018), (.02, .045, .06), (.10, .05, .02), (.03, .05, .03), (.05, .022, .04), (.16, .08, .03)])]
PAPER = mat("paper", (.62, .47, .28), .8)
GLOW = mat("glow", (1, .6, .2), .5, 0, (1, .50, .13), 14)
FLAME = mat("flame", (1, .6, .2), .5, 0, (1, .48, .12), 22)
WAX = mat("wax", (.75, .60, .40), .45, 0, (1, .4, .1), .06)

def wood():
    m = mat("wood", (.05, .025, .012), .58); n = m.node_tree.nodes; L = m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.35, 5, 1)
    t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 2.2; t.inputs["Detail"].default_value = 9
    r = n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[0].color = (.018, .008, .004, 1)
    r.color_ramp.elements[1].position = .72; r.color_ramp.elements[1].color = (.13, .055, .022, 1)
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .3; bp.inputs["Distance"].default_value = .03
    L.new(tc.outputs["Object"], mp.inputs[0]); L.new(mp.outputs[0], t.inputs["Vector"]); L.new(t.outputs[0], r.inputs[0])
    L.new(r.outputs[0], b.inputs["Base Color"]); L.new(t.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    return m
WOOD = wood()

def mesh(name, v, f, m, parent=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(m); o.parent = parent
    if smooth: me.shade_smooth()
    return o
def box(cx, cy, cz, sx, sy, sz, m, bevel=.02, parent=None, rz=0):
    x, y, z = sx/2, sy/2, sz/2
    v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]
    o = mesh("box", v, [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)], m, parent)
    o.location = (cx, cy, cz); o.rotation_euler[2] = rz
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3
    return o
def ball(p, s, m, parent=None, rot=(0,0,0), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg//2, radius=1, location=p, rotation=rot)
    o = bpy.context.object; o.scale = s; o.data.materials.append(m); o.data.shade_smooth(); o.parent = parent; return o
def cyl(p, r, h, m, bevel=.02):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=h, location=p)
    o = bpy.context.object; o.data.materials.append(m); o.data.shade_smooth()
    b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3; return o
def light(p, e, c=(1, .62, .26), r=.15, typ="POINT", target=None):
    d = bpy.data.lights.new("l", typ); d.energy = e; d.color = c
    if typ == "AREA": d.size = r
    else: d.shadow_soft_size = r
    o = bpy.data.objects.new("l", d); col.objects.link(o); o.location = p; o.visible_camera = False
    if target is not None: o.rotation_euler = (Vector(target)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    return o

# ---- printed pages
STORY = ("Long ago there was an old storyteller who carried only one book. People asked him why he never read "
  "the last page aloud. He smiled and said that every story hides a truth, and a truth is only yours once you find it "
  "yourself. So he told them of kings who lied, of small men who were brave, and of the day the river gave everything back. ")
def page_img(side):
    W, H = 900, 1200; im = Image.new("RGB", (W, H), (236, 212, 168)); d = ImageDraw.Draw(im)
    f = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf", 34)
    h = ImageFont.truetype(fonts + "/CinzelBold.ttf", 54); ink = (62, 38, 20)
    d.text((W/2, 120), "The Story" if side < 0 else "The Truth", font=h, fill=ink, anchor="mm")
    d.line((250, 170, 650, 170), fill=(150, 95, 40), width=4)
    y, line = 220, ""
    for w in (STORY*6).split():
        if d.textlength(line+" "+w, font=f) > W-200:
            d.text((100, y), line, font=f, fill=ink); y += 45; line = w
            if y > H-120: break
        else: line = (line+" "+w).strip()
    p = f"{os.path.dirname(os.path.abspath(out))}/page{side}_{kind}.png"; im.save(p); return p

def open_book(loc, s, tilt):
    root = bpy.data.objects.new("book", None); col.objects.link(root); root.location = loc; root.scale = (s,)*3; root.rotation_euler[0] = tilt
    W, D, N = 1.5, 1.05, 40          # page width, half depth, segments
    prof = lambda t: .07 + .30*math.sin(math.pi*min(1, t*1.02)**.55)**.9*(1-.45*t) if t > 0 else .07
    for side in (-1, 1):
        # page surface with uv
        v, f = [], []
        for i in range(N+1):
            t = i/N
            for y in (-D, D): v.append((side*W*t, y, prof(t)))
        for i in range(N): f.append((2*i, 2*i+2, 2*i+3, 2*i+1) if side > 0 else (2*i, 2*i+1, 2*i+3, 2*i+2))
        m = mat(f"pg{side}", (.8, .7, .5), .75); n = m.node_tree.nodes
        tx = n.new("ShaderNodeTexImage"); tx.image = bpy.data.images.load(page_img(side))
        m.node_tree.links.new(tx.outputs[0], next(x for x in n if x.type == 'BSDF_PRINCIPLED').inputs["Base Color"])
        o = mesh("page", v, f, m, root, True); uv = o.data.uv_layers.new()
        for l in o.data.loops:
            i, k = divmod(l.vertex_index, 2); uv.data[l.index].uv = (i/N if side > 0 else 1-i/N, k)
        # page-block: thin stacked leaves, seen from the front and the side
        for j in range(12):
            q = j/12; vv, ff = [], []
            for i in range(N+1):
                t = i/N; z = .03+(prof(t)-.056)*q
                for y in (-D+.004*(j % 3), D): vv += [(side*W*t*(1-.012*(j % 2)), y, z), (side*W*t*(1-.012*(j % 2)), y, z+.022)]
            for i in range(N):
                a, b = 4*i, 4*i+4
                ff += [(a, b, b+1, a+1), (a+2, a+3, b+3, b+2), (a+1, b+1, b+3, a+3)]
            a = 4*N; ff.append((a, a+2, a+3, a+1)); mesh("leaf", vv, ff, PAPER, root)
        box(side*.80, 0, 0, 1.64, 2.28, .06, LEATHER[0], .025, root)
        for y in (-1.1, 1.1): box(side*1.56, y, .0, .16, .16, .09, GOLD, .02, root)   # metal corners
    return root

def paw(loc, s, rz=0):
    root = bpy.data.objects.new("paw", None); col.objects.link(root); root.location = loc; root.scale = (s,)*3; root.rotation_euler = (0, rz, 0)
    for x, z, a, rx, rr in [(-.80, .22, .42, .25, .36), (-.30, .72, .14, .28, .41), (.30, .72, -.14, .28, .41), (.80, .22, -.42, .25, .36)]:
        ball((x, 0, z), (rx, .20, rr), PAW, root, (0, -a, 0))
    parts = [ball(p, r, PAW) for p, r in [((0, 0, -.20), (.46, .24, .34)), ((-.33, 0, -.46), (.33, .22, .29)), ((.33, 0, -.46), (.33, .22, .29)), ((0, 0, -.42), (.42, .24, .28))]]
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    r = o.modifiers.new("r", "REMESH"); r.mode = 'VOXEL'; r.voxel_size = .025; r.use_smooth_shade = True
    k = o.modifiers.new("s", "SMOOTH"); k.iterations = 22; k.factor = .6
    o.parent = root; return root

def sparks(c, w, h, n, size):
    for i in range(n):
        t = random.random(); a = random.uniform(0, 6.28); r = w*(.25+.85*t)*random.uniform(.5, 1.1)
        s = size*random.choice([.5, .7, 1, 1.5]); ball((c[0]+r*math.cos(a), c[1]+.5*r*math.sin(a), c[2]+h*t), (s,)*3, GLOW, seg=12)

def closed(x, y, z, w, d, h, m, rz=0):
    """lying book, spine to the camera"""
    e = bpy.data.objects.new("cb", None); col.objects.link(e); e.location = (x, y, z); e.rotation_euler[2] = rz
    box(0, .04, h/2, w-.12, d-.08, h-.1, PAPER, .01, e)
    for zz in (.03, h-.03): box(0, 0, zz, w, d, .06, m, .02, e)
    box(0, -d/2, h/2, w, .10, h, m, .045, e)
    for sx in (-1, 1): box(sx*(w/2-.22), -d/2-.012, h/2, .05, .10, h+.012, GOLD, .015, e)
    return z+h
def candle(x, y, z, h, r=.2, e=60):
    cyl((x, y, z+.04), r*1.8, .08, GOLD); cyl((x, y, z+.08+h/2), r, h, WAX, .05)
    t = z+.08+h; cyl((x, y, t+.04), .012, .12, LEATHER[1], 0)
    ball((x, y, t+.22), (.065, .065, .17), FLAME, seg=24); light((x, y-.05, t+.28), e, r=.08)
def shelves(y, x0, x1, z0, rows, gap):
    for r in range(rows):
        z = z0+r*gap; box((x0+x1)/2, y+.4, z-.07, x1-x0, 1.5, .14, WOOD, .02); x = x0
        while x < x1:
            w = random.uniform(.16, .42); h = gap*random.uniform(.58, .84); m = random.choice(LEATHER)
            if random.random() < .07: x += random.uniform(.3, .8); continue
            b = box(x+w/2, y+random.uniform(0, .15), z+h/2, w*.96, 1, h, m, .04)
            if random.random() < .5:
                for q in (.2, .8): box(x+w/2, y-.42, z+h*q, w*.97, .2, .035, GOLD, .008)
            x += w
    box((x0+x1)/2, y+1.2, z0+rows*gap/2, x1-x0, .1, rows*gap+1, LEATHER[1], 0)
def text(body, font, size, extrude, bev, m, loc, width=None):
    cu = bpy.data.curves.new("t", "FONT"); cu.body = body; cu.font = bpy.data.fonts.load(fonts+"/"+font)
    cu.size = size; cu.extrude = extrude; cu.bevel_depth = bev; cu.bevel_resolution = 3; cu.align_x = 'CENTER'
    o = bpy.data.objects.new("t", cu); col.objects.link(o); cu.materials.append(m); o.location = loc; o.rotation_euler[0] = math.pi/2
    bpy.context.view_layer.update()
    if width: k = width/o.dimensions.x; o.scale = (k, k, k); bpy.context.view_layer.update()
    print(body, "size", tuple(round(a, 2) for a in o.dimensions)); return o

w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (.10, .13, .22, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .10
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); col.objects.link(co); sc.camera = co
def aim(p, t, lens, fstop, focus):
    co.location = p; co.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    cam.lens = lens; cam.dof.use_dof = True; cam.dof.aperture_fstop = fstop; cam.dof.focus_distance = (Vector(focus)-Vector(p)).length

if BANNER:
    # at y=0 the frame is 16 x 9 units; YouTube's safe area is x +-4.83, z +-1.32
    T = -1.26
    box(0, 0, T-.2, 60, 30, .4, WOOD, 0).location.y = -6
    shelves(8, -16, 16, -3.0, 6, 2.1)
    bx = -3.25
    closed(bx, .75, T, 2.2, 1.0, .42, LEATHER[1], .05)
    open_book((bx, .1, T+.33), .86, math.radians(20))
    paw((bx, -.05, .43), .67)
    sparks((bx, 0, T+.6), 1.0, 2.3, 60, .017)
    light((bx, -.05, T+.95), 45, r=.25); light((bx, -.9, .5), 14, r=.3)
    tx = 1.62; top = closed(tx, .35, T, 6.35, 1.7, .66, LEATHER[0])
    text("PAWPAW 3D", "CinzelBlack.ttf", 1, .11, .018, TITLE, (tx, -.1, top+.03), 6.0)
    text("EVERY STORY HIDES A TRUTH", "CinzelBold.ttf", .3, .012, .004, TAG, (tx, -.59, T+.215), 5.45)
    light((tx-1, -5, 3.2), 330, (1, .78, .38), 2.5, "AREA", (tx, 0, -.4))
    light((tx, 3.2, 1.2), 90, (1, .5, .2), 1.5, "AREA", (tx, 0, 0))
    for x, y, n in [(-6.3, .9, 4), (6.35, 1.0, 3), (-8.1, 2.2, 6), (8.1, 2.4, 6)]:
        z = T
        for i in range(n): z = closed(x+random.uniform(-.1, .1), y, z, random.uniform(1.5, 1.9), 1.2, random.uniform(.24, .4), random.choice(LEATHER), random.uniform(-.15, .15))
        candle(x, y, z, .55 if n < 6 else .8, .17, 70)
    candle(-5.4, -1.8, T, .6, .16, 40); candle(5.7, -2.0, T, .45, .18, 40)
    for x, z in [(-9, 4), (0, 4.4), (9, 4)]: light((x, 5, z), 60, (1, .5, .2), 3, "AREA", (x, 9, z-2))
    p = (0, -22*math.cos(math.radians(9)), 22*math.sin(math.radians(9)))
    aim(p, (0, 0, -.08), 36*22/16.8, .9, (0, -.2, 0)); sc.render.resolution_x, sc.render.resolution_y = 2560, 1440
else:
    box(0, 0, -.25, 60, 30, .4, WOOD, 0).location.y = -4
    shelves(6.5, -8, 8, -2.4, 6, 1.7)
    open_book((0, 0, .02), 1.12, math.radians(8))
    paw((0, -.1, 2.36), 1.4)
    sparks((0, 0, .7), 1.35, 3.0, 55, .024)
    light((0, -.1, .95), 85, r=.3); light((0, -2.6, 2.4), 60, r=.8)
    light((-3, -4, 5), 200, (1, .7, .4), 2, "AREA", (0, 0, 2)); light((3, 3, 4.5), 200, (1, .5, .2), 1.5, "AREA", (0, 0, 2.2))
    light((0, 4, 4.5), 110, (1, .5, .2), 3, "AREA", (0, 7, 2))
    p = (0, -12, 5.2); aim(p, (0, 0, 1.55), 36*12.5/5.7, .8, (0, -.3, 2))
    sc.render.resolution_x = sc.render.resolution_y = 1600

r = sc.render; r.engine = 'CYCLES'; r.resolution_percentage = scale; r.filepath = out; r.image_settings.file_format = 'PNG'
c = sc.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True
c.max_bounces = 6; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0
bpy.ops.render.render(write_still=True)
