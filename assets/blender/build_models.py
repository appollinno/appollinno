"""Build Appollo's web 3D models with headless Blender.

    pip install bpy==5.3.1 numpy
    python assets/blender/build_models.py [--render OUT_DIR]

Writes public/models/coffee-bean.glb and public/models/latte-cup.glb.
--render re-imports those files and renders previews from them.
"""
import math
import random
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector, noise

ROOT = Path(__file__).resolve().parents[2]
MODELS = ROOT / "public" / "models"

# Brand tokens from app/globals.css
IVORY, CREAM, CARAMEL = "#f4efe5", "#e9ddcb", "#b87945"
COFFEE, ESPRESSO, CHARCOAL = "#70452e", "#3b241b", "#191715"


def srgb(hex_):
    return np.array([int(hex_[i : i + 2], 16) / 255 for i in (1, 3, 5)])


def linear(hex_):
    c = srgb(hex_)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name, color, roughness, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = roughness
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.12
    return m, b


def mesh_object(name, verts, faces, mat):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob


def export(path):
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", export_apply=True,
        export_vertex_color="MATERIAL", export_image_format="JPEG",
        export_cameras=False, export_lights=False,
    )
    print(f"{path.name}: {path.stat().st_size / 1024:.0f} KB")


# --- Bean -------------------------------------------------------------------
def build_bean(n=40):
    """Cube-sphere, flattened on one side with an S-shaped crease (+Z)."""
    index, dirs, faces = {}, [], []

    def vert(p):
        key = tuple(round(c, 6) for c in p)
        if key not in index:
            index[key] = len(dirs)
            # Pack vertices towards y=0, where the crease needs detail.
            q = Vector((p[0], math.copysign(abs(p[1]) ** 1.3, p[1]), p[2]))
            dirs.append(q.normalized())
        return index[key]

    for axis in range(3):
        for sign in (-1, 1):
            def pt(i, j):
                p = [0, 0, 0]
                p[axis] = sign
                p[(axis + 1) % 3] = 2 * i / n - 1
                p[(axis + 2) % 3] = 2 * j / n - 1
                return vert(p)
            for i in range(n):
                for j in range(n):
                    f = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]
                    faces.append(f if sign > 0 else f[::-1])

    dark, mid, chaff = linear(ESPRESSO), linear(COFFEE), linear(CARAMEL)
    verts, colors = [], []
    for d in dirs:
        x, y = d.x, d.y * 0.74 * (1 - 0.06 * d.x)
        flat = d.z > 0
        z = d.z * 0.30 if flat else d.z * 0.52
        crease = 0.0
        if flat:
            centre = 0.075 * math.sin(d.x * math.pi)
            fade = max(0.0, 1 - abs(d.x) ** 5)
            offset = (y - centre) / 0.06
            crease = math.exp(-offset * offset) * fade
            lip = math.exp(-(((abs(y - centre)) - 0.16) / 0.10) ** 2) * fade
            z += 0.035 * lip - 0.20 * crease
        p = Vector((x, y, z))
        wrinkle = noise.noise(Vector((x * 2.2, y * 6, z * 5)))
        fine = noise.noise(Vector((x * 9, y * 16, z * 14)))
        p += d * (0.014 * wrinkle + 0.005 * fine) * (1 - crease)
        verts.append(p)
        tone = min(1, max(0, 0.35 + 0.55 * wrinkle + 0.25 * fine))
        c = dark * (1 - tone) + mid * tone
        k = 0.65 * crease ** 2
        colors.append(c * (1 - k) + chaff * k)

    mat, bsdf = material("RoastedBean", (1, 1, 1), 0.42)
    ob = mesh_object("CoffeeBean", verts, faces, mat)
    attr = ob.data.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    attr.data.foreach_set("color", [v for c in colors for v in (*c, 1)])
    node = mat.node_tree.nodes.new("ShaderNodeVertexColor")
    node.layer_name = "Color"
    mat.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    return ob


# --- Cup --------------------------------------------------------------------
def smooth_profile(points, steps=5):
    """Catmull-Rom through (radius, height) control points."""
    p = [np.array(q, float) for q in points]
    p = [p[0]] + p + [p[-1]]
    out = []
    for i in range(1, len(p) - 2):
        for s in range(steps):
            t = s / steps
            a, b, c, d = p[i - 1 : i + 3]
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2
                              + (3 * b - a - 3 * c + d) * t**3))
    out.append(p[-2])
    return [(max(0.0, r), z) for r, z in out]


def lathe(name, profile, mat, segments=72):
    verts, faces, rings = [], [], []
    for r, z in profile:
        if r < 1e-4:
            rings.append([len(verts)] * segments)
            verts.append((0, 0, z))
        else:
            rings.append(list(range(len(verts), len(verts) + segments)))
            verts += [(r * math.cos(a), r * math.sin(a), z)
                      for a in (2 * math.pi * k / segments for k in range(segments))]
    for lo, hi in zip(rings, rings[1:]):
        for k in range(segments):
            j = (k + 1) % segments
            face = list(dict.fromkeys([lo[k], lo[j], hi[j], hi[k]]))
            if len(face) > 2:
                faces.append(face)
    return mesh_object(name, verts, faces, mat)


def latte_image(size=768):
    """Layered heart (tulip) poured into crema."""
    t = np.linspace(-1, 1, size)
    x, y = np.meshgrid(t, t)
    r = np.hypot(x, y)
    img = np.empty((size, size, 3))
    crema, edge, milk = srgb("#a8683a"), srgb(COFFEE), srgb(IVORY)
    k = np.clip((r - 0.62) / 0.38, 0, 1)[..., None] ** 1.5
    img[:] = crema * (1 - k) + edge * k

    def paint(mask):
        nonlocal img
        img = img * (1 - mask[..., None]) + milk * mask[..., None]

    def heart(cx, cy, s):
        u, v = (x - cx) / s, (y - cy) / s
        v = v - 0.62 * np.sqrt(np.abs(u) + 0.01) + 0.18
        return 1 - np.hypot(u, v)

    aa = 3 / size
    step = lambda f: np.clip(f / aa * 0.35 + 0.5, 0, 1)
    paint(step(heart(0, 0.30, 0.34)))
    for cy, s in ((0.02, 0.46), (-0.22, 0.52)):
        f = heart(0, cy, s)
        # Crema gap keeps each poured layer distinct from the one behind it.
        gap = step(f + 0.12)
        img = img * (1 - gap[..., None]) + crema * gap[..., None]
        paint(step(f))
    return np.clip(img, 0, 1)


def build_cup():
    glaze, _ = material("IvoryGlaze", linear(IVORY), 0.22, coat=0.4)
    accent, _ = material("CaramelGlaze", linear(CARAMEL), 0.28, coat=0.4)

    lathe("Saucer", smooth_profile([
        (0, 0.06), (0.95, 0.06), (1.05, 0.0), (1.2, 0.0), (1.3, 0.08), (2.2, 0.24),
        (3.0, 0.46), (3.06, 0.52), (2.98, 0.55), (2.2, 0.35), (1.35, 0.19), (1.1, 0.15), (0, 0.15),
    ]), accent)
    lathe("Cup", smooth_profile([
        (0, 0.24), (0.85, 0.24), (0.92, 0.17), (1.05, 0.17), (1.1, 0.28), (1.5, 0.62),
        (1.86, 1.3), (2.0, 2.05), (2.04, 2.32), (1.99, 2.38), (1.92, 2.32), (1.87, 2.0),
        (1.72, 1.3), (1.35, 0.7), (0.9, 0.42), (0, 0.38),
    ]), glaze)

    # Handle: a tapered elliptical tube whose ends sit inside the cup wall.
    path = smooth_profile([(1.90, 1.98), (2.35, 2.10), (2.82, 1.90), (2.86, 1.45),
                           (2.45, 1.02), (1.66, 0.88)], steps=7)
    verts, faces, seg = [], [], 16
    for i, (px, pz) in enumerate(path):
        a, b = path[max(i - 1, 0)], path[min(i + 1, len(path) - 1)]
        tx, tz = b[0] - a[0], b[1] - a[1]
        ln = math.hypot(tx, tz)
        nx, nz = -tz / ln, tx / ln
        for k in range(seg):
            ang = 2 * math.pi * k / seg
            u, w = 0.11 * math.cos(ang), 0.19 * math.sin(ang)
            verts.append((px + nx * u, w, pz + nz * u))
    for i in range(len(path) - 1):
        for k in range(seg):
            j = (k + 1) % seg
            faces.append([i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j, i * seg + j])
    mesh_object("Handle", verts, faces, glaze)

    # Coffee surface, textured with the latte art.
    pixels = latte_image()
    size = pixels.shape[0]
    img = bpy.data.images.new("LatteArt", size, size)
    rgba = np.ones((size, size, 4), np.float32)
    rgba[..., :3] = pixels
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = str(Path(tempfile.mkdtemp()) / "latte.png")
    img.file_format = "PNG"
    img.save()
    mat, bsdf = material("Latte", (1, 1, 1), 0.3)
    tex = mat.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = img
    mat.node_tree.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    R = 1.895
    ob = lathe("Coffee", [(R, 2.09), (R * 0.95, 2.07), (0, 2.07)], mat)
    uv = ob.data.uv_layers.new(name="UVMap")
    for loop in ob.data.loops:
        v = ob.data.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = (v.x / R / 2 + 0.5, v.y / R / 2 + 0.5)

    for o in list(bpy.context.scene.objects):
        bm_fix_normals(o)


def bm_fix_normals(ob):
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    if ob.name == "Coffee":
        for f in bm.faces:
            f.normal_update()
            if f.normal.z < 0:
                f.normal_flip()
    else:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()


# --- Previews ---------------------------------------------------------------
def load(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    return [o for o in bpy.data.objects if o not in before]


def light(loc, target, size, power, color):
    d = bpy.data.lights.new("L", "AREA")
    d.size, d.energy, d.color = size, power, color
    o = bpy.data.objects.new("L", d)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)


def shoot(out, cam, target, lens, size, samples):
    sc = bpy.context.scene
    d = bpy.data.cameras.new("C")
    d.lens = lens
    d.dof.use_dof = True
    d.dof.focus_distance = (Vector(target) - Vector(cam)).length
    d.dof.aperture_fstop = 0.9
    o = bpy.data.objects.new("C", d)
    o.location = cam
    o.rotation_euler = (Vector(target) - Vector(cam)).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(o)
    sc.camera = o
    sc.world = bpy.data.worlds.new("W")
    bg = sc.world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (*linear(CREAM), 1)
    bg.inputs[1].default_value = 0.12
    sc.render.engine = "CYCLES"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Base Contrast"
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.filepath = str(out)
    bpy.ops.render.render(write_still=True)


def ground():
    m, _ = material("Table", linear(CHARCOAL), 0.5)
    mesh_object("Table", [(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [[0, 1, 2, 3]], m)


def render_previews(out, samples=24):
    out.mkdir(parents=True, exist_ok=True)
    key, rim = (1, 0.95, 0.89), (1, 0.88, 0.76)

    reset()
    ground()
    load(MODELS / "latte-cup.glb")
    bean = next(o for o in load(MODELS / "coffee-bean.glb") if o.type == "MESH")
    rng, placed, s = random.Random(11), [], 0.33
    while len(placed) < 75:
        ang, rad = rng.uniform(0, 2 * math.pi), 3.5 + abs(rng.gauss(0, 1.9))
        x, y = rad * math.cos(ang), rad * math.sin(ang)
        if any(math.hypot(x - a, y - b) < 2.0 * s for a, b in placed):
            continue
        placed.append((x, y))
        o = bean.copy()
        bpy.context.collection.objects.link(o)
        up = rng.random() < 0.6
        o.rotation_mode = "XYZ"
        o.rotation_euler = (rng.uniform(-.25, .25) + (0 if up else math.pi), rng.uniform(-.12, .12),
                            rng.uniform(0, 2 * math.pi))
        o.scale = (s, s, s)
        bpy.context.view_layer.update()
        o.location = (x, y, 0)
        low = min((o.matrix_world.to_3x3() @ v.co).z for v in o.data.vertices)
        o.location.z = -low
    bpy.data.objects.remove(bean)
    light((-6, 5, 8), (0, 0, 1), 4, 1100, key)
    light((7, 6, 4), (0, 0, 1), 3, 500, rim)
    light((2, -9, 7), (0, 0, 1), 7, 220, (1, 1, 1))
    shoot(out / "latte-cup.png", (3.6, -9.6, 7.4), (0.1, 0, 0.9), 50, (1600, 1200), samples)

    reset()
    ground()
    bean = next(o for o in load(MODELS / "coffee-bean.glb") if o.type == "MESH")
    bean.rotation_mode = "XYZ"
    bean.rotation_euler = (math.radians(38), math.radians(-8), math.radians(24))
    bean.location = (0, 0, 0.72)
    light((-3, 1.5, 4), (0, 0, .7), 1.6, 260, key)
    light((3, 3, 2), (0, 0, .7), 1.5, 150, rim)
    light((1, -5, 3), (0, 0, .7), 4, 130, (1, 1, 1))
    shoot(out / "coffee-bean.png", (0.4, -4.6, 2.6), (0, 0, 0.62), 60, (1600, 1200), samples)


if __name__ == "__main__":
    MODELS.mkdir(parents=True, exist_ok=True)
    reset()
    build_bean()
    export(MODELS / "coffee-bean.glb")
    reset()
    build_cup()
    export(MODELS / "latte-cup.glb")
    if "--render" in sys.argv:
        render_previews(Path(sys.argv[sys.argv.index("--render") + 1]))
