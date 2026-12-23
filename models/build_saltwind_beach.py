import bpy
import math
import os
from mathutils import Vector


ROOT = os.path.dirname(os.path.abspath(__file__))
BLEND_PATH = os.path.join(ROOT, 'Saltwind_Beach.blend')
GLB_PATH = os.path.join(ROOT, 'Saltwind_Beach.glb')

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for block in bpy.data.materials:
    bpy.data.materials.remove(block)


def mat(name, color, roughness=0.9, metallic=0.0):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    bsdf = material.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1.0)
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    return material


sand = mat('Warm dune sand', (0.76, 0.65, 0.43))
wet_sand = mat('Wet sand at the tide line', (0.53, 0.43, 0.29))
stone = mat('Weathered coastal stone', (0.28, 0.32, 0.30))
stone_light = mat('Sunlit stone', (0.42, 0.40, 0.34))
wood = mat('Cedar dock', (0.31, 0.17, 0.095))
wood_light = mat('Warm cedar boards', (0.52, 0.31, 0.16))
wood_end = mat('Fresh cut board ends', (0.67, 0.43, 0.24))
water = mat('Sea glass water', (0.055, 0.26, 0.29), 0.26, 0.08)


def sand_height(radius, angle):
    radius = min(radius, 20.05)
    t = max(0.0, 1.0 - radius / 20.05)
    gentle_dune = 0.14 + 1.20 * t * t
    shoreline_trough = -0.13 * math.exp(-((radius - 18.9) / 1.4) ** 2)
    soft_noise = 0.035 * math.sin(angle * 5.0 + 0.8) * math.sin(radius * 0.47)
    return gentle_dune + shoreline_trough + soft_noise


def make_beach():
    segments = 160
    rings = [2.5, 5, 8, 11, 14, 16.5, 18, 19, 19.6, 20.05, 20.55, 21.25, 22.1, 23.3]
    verts, faces, face_mats = [(0, 0, sand_height(2.5, 0))], [], []
    for radius in rings:
        for i in range(segments):
            angle = (i / segments) * math.tau
            contour = 1.0 + 0.035 * math.sin(3 * angle + 0.3) + 0.018 * math.cos(7 * angle)
            r = radius * contour
            x = math.cos(angle) * r
            z = math.sin(angle) * r
            if radius <= 20.55:
                y = sand_height(radius, angle)
            else:
                t = (radius - 20.55) / (23.3 - 20.55)
                y = -0.16 - 3.1 * t * t
            verts.append((x, -z, y))
    for i in range(segments):
        faces.append((0, 1 + (i + 1) % segments, 1 + i))
        face_mats.append(0)
    for ring_index in range(len(rings) - 1):
        offset = 1 + ring_index * segments
        for i in range(segments):
            a = offset + i
            b = offset + (i + 1) % segments
            c = b + segments
            d = a + segments
            faces.extend(((a, b, d), (b, c, d)))
            if rings[ring_index] >= 18.0:
                face_mats.extend((1 if rings[ring_index] < 20.55 else 2,) * 2)
            else:
                face_mats.extend((0, 0))
    mesh = bpy.data.meshes.new('Radial dunes tapering into a rocky seabed')
    mesh.from_pydata(verts, [], faces)
    mesh.materials.clear()
    for material in (sand, wet_sand, stone):
        mesh.materials.append(material)
    mesh.update()
    beach = bpy.data.objects.new('Island | round sandbar and sloped shore', mesh)
    bpy.context.collection.objects.link(beach)
    for poly, material_index in zip(mesh.polygons, face_mats):
        poly.material_index = material_index
        poly.use_smooth = True
    return beach


def make_water():
    bpy.ops.mesh.primitive_plane_add(size=1800, location=(0, 0, -0.28))
    sea = bpy.context.object
    sea.name = 'Water | calm sea glass ocean surface'
    sea.data.materials.append(water)
    sea['purpose'] = 'Continuous water layer; player swims beyond radius 20.3'
    return sea


def bevel_cube(name, location, dimensions, material, bevel=0.035):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    if bevel > 0:
        mod = obj.modifiers.new('Soft worn corners', 'BEVEL')
        mod.width = bevel
        mod.segments = 2
        obj.modifiers.new('Weighted corner normals', 'WEIGHTED_NORMAL')
    return obj


def make_dock():
    # The end of the pier reaches well past the beach edge into swim depth.
    for index in range(12):
        z = -15.9 - index * 1.02
        edge = math.hypot(5.8, z) > 20.05
        height = -0.02 if edge else sand_height(math.hypot(5.8, z), math.atan2(z, 5.8)) + 0.24
        board = bevel_cube(f'Dock | cedar plank {index + 1:02}', (5.8, -z, height), (3.7, 0.94, 0.20), wood_light if index % 3 else wood_end)
        board.rotation_euler[2] = 0.012 * math.sin(index)
    for z in (-16.2, -19.3, -22.4, -25.5, -27.6):
        for x in (4.15, 7.45):
            bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.16, depth=1.85, location=(x, -z, -0.63))
            post = bpy.context.object
            post.name = 'Dock | tide worn support post'
            post.data.materials.append(wood)
            bevel = post.modifiers.new('Rounded post ends', 'BEVEL')
            bevel.width = 0.035
            bevel.segments = 2

    # A short side gangway reaches a skiff moored clear of the main pier boards.
    gangway = bevel_cube('Dock | side gangway to skiff', (8.85, 23.2, 0.06), (3.2, 1.0, 0.20), wood_light, 0.045)
    gangway['purpose'] = 'Walkable link to the moored skiff'
    for x in (7.8, 9.8):
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.13, depth=1.0, location=(x, 23.2, -0.52))
        post = bpy.context.object
        post.name = 'Dock | side gangway support'
        post.data.materials.append(wood)


def make_shore_rocks():
    for index in range(34):
        angle = index * 2.399963
        radius = 18.7 + (index % 5) * 0.92
        if abs(math.cos(angle) * radius - 5.8) < 2.6 and -29 < math.sin(angle) * radius < -14:
            continue
        x, z = math.cos(angle) * radius, math.sin(angle) * radius
        y = sand_height(min(radius, 20.05), angle) - (0.12 if radius > 20 else 0.0)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=(x, -z, y))
        rock = bpy.context.object
        rock.name = 'Shore | rounded tide rock'
        rock.scale = (0.4 + (index % 3) * 0.1, 0.22 + (index % 4) * 0.055, 0.34 + (index % 2) * 0.12)
        rock.rotation_euler = (0.12 * index, angle, 0.19 * index)
        rock.data.materials.append(stone_light if index % 4 == 0 else stone)
        for face in rock.data.polygons:
            face.use_smooth = True


def make_shells():
    shell_mat = mat('Small pale beach shells', (0.91, 0.78, 0.57), 0.65)
    for index, (x, z) in enumerate(((-8.2, -12.3), (-10.3, -7.7), (-7.3, -2.6), (9.4, 1.1), (11.7, 8.4), (-3.8, 12.2), (2.7, -12.0))):
        radius = math.hypot(x, z)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.22, location=(x, -z, sand_height(radius, math.atan2(z, x)) + 0.05))
        shell = bpy.context.object
        shell.name = f'Shore | shell {index + 1:02}'
        shell.scale = (1.2, 0.42, 0.75)
        shell.data.materials.append(shell_mat)


def make_cay(name, center_x, center_z, radius_x, radius_z, base_height, sand_material, accent_material, theme):
    """A compact, low-poly themed island on the same walkable world scale."""
    segments = 64
    rings = (0.22, 0.48, 0.72, 0.9, 1.0, 1.12)
    verts = [(center_x, -center_z, base_height + 1.05)]
    faces = []
    for ring in rings:
        for i in range(segments):
            angle = i * math.tau / segments
            contour = 1 + 0.04 * math.sin(3 * angle + center_x)
            rx, rz = radius_x * ring * contour, radius_z * ring * contour
            taper = max(0.0, (ring - 0.84) / 0.28)
            height = base_height + 0.15 + 0.9 * (1 - min(1, ring) ** 2) - 0.9 * taper * taper
            verts.append((center_x + math.cos(angle) * rx, -center_z - math.sin(angle) * rz, height))
    for i in range(segments):
        faces.append((0, 1 + i, 1 + (i + 1) % segments))
    for ring_index in range(len(rings) - 1):
        offset = 1 + ring_index * segments
        for i in range(segments):
            a, b = offset + i, offset + (i + 1) % segments
            faces.extend(((a, b, a + segments), (b, b + segments, a + segments)))
    mesh = bpy.data.meshes.new(f'{name} | radial shore mesh')
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(sand_material)
    mesh.materials.append(accent_material)
    mesh.update()
    island = bpy.data.objects.new(f'Island | {name}', mesh)
    bpy.context.collection.objects.link(island)
    for polygon in mesh.polygons:
        polygon.use_smooth = True
        if polygon.center.z < base_height + 0.25:
            polygon.material_index = 1

    if theme == 'palm':
        trunk_mat = mat(f'{name} | palm bark', (0.28, 0.20, 0.12))
        leaf_mat = mat(f'{name} | palm fronds', (0.22, 0.40, 0.27))
        for dx, dz, height in ((-3.0, -1.3, 5.0), (2.7, 0.7, 4.2), (-0.5, 3.0, 4.6)):
            px, pz = center_x + dx, center_z + dz
            bpy.ops.mesh.primitive_cylinder_add(vertices=9, radius=0.22, depth=height, location=(px, -pz, base_height + height / 2))
            trunk = bpy.context.object
            trunk.name = f'{name} | leaning palm trunk'
            trunk.rotation_euler[1] = -0.12
            trunk.data.materials.append(trunk_mat)
            for j in range(7):
                angle = j * math.tau / 7
                bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=0.12, radius2=0.48, depth=2.0, location=(px + math.cos(angle) * 0.85, -pz - math.sin(angle) * 0.85, base_height + height + 0.2))
                frond = bpy.context.object
                frond.name = f'{name} | palm canopy frond'
                frond.rotation_euler[1] = math.pi / 2 - angle
                frond.rotation_euler[0] = -0.25
                frond.data.materials.append(leaf_mat)
    elif theme == 'beacon':
        # A warm little navigational beacon gives the rocky island a clear silhouette.
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.9, depth=4.2, location=(center_x, -center_z, base_height + 2.4))
        tower = bpy.context.object
        tower.name = f'{name} | beacon tower'
        tower.data.materials.append(accent_material)
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=1.15, depth=0.5, location=(center_x, -center_z, base_height + 4.75))
        cap = bpy.context.object
        cap.name = f'{name} | beacon roof'
        cap.data.materials.append(wood_end)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.52, location=(center_x, -center_z, base_height + 5.15))
        lamp = bpy.context.object
        lamp.name = f'{name} | beacon glass'
        lamp.data.materials.append(mat(f'{name} | beacon glass', (0.98, 0.74, 0.40), 0.25, 0.1))


make_beach()
make_water()
make_dock()
make_shore_rocks()
make_shells()
make_cay('Palmwake Key', 340, -260, 12, 11, 0.0, mat('Palmwake | pale coral sand', (0.78, 0.70, 0.48)), mat('Palmwake | dark tide rim', (0.30, 0.39, 0.32)), 'palm')
make_cay('Lantern Cay', -370, -190, 14, 12, -0.12, mat('Lantern | rose-gold sand', (0.72, 0.55, 0.39)), mat('Lantern | slate rim', (0.31, 0.35, 0.34)), 'beacon')
make_cay('Kelp Garden', 120, 520, 10, 9, -0.18, mat('Kelp | mossy sand', (0.56, 0.63, 0.43)), mat('Kelp | deep green rim', (0.22, 0.34, 0.30)), 'palm')

# Keep each route stop in its own GLB chunk so the browser can stream detail by range.
region_roots = {}
for region_name in ('starting island', 'Palmwake Key', 'Lantern Cay', 'Kelp Garden'):
    root = bpy.data.objects.new(f'Region | {region_name}', None)
    bpy.context.collection.objects.link(root)
    region_roots[region_name] = root
for obj in list(bpy.data.objects):
    if obj.type != 'MESH':
        continue
    region_name = next((name for name in ('Palmwake Key', 'Lantern Cay', 'Kelp Garden') if name in obj.name), 'starting island')
    world_matrix = obj.matrix_world.copy()
    obj.parent = region_roots[region_name]
    obj.matrix_parent_inverse = region_roots[region_name].matrix_world.inverted()
    obj.matrix_world = world_matrix

# A useful topographic camera and soft studio lighting make the .blend reviewable.
bpy.ops.object.light_add(type='AREA', location=(-25, -30, 38))
key = bpy.context.object
key.name = 'Sunlit cloud softbox'
key.data.energy = 4500
key.data.shape = 'DISK'
key.data.size = 24
key.rotation_euler = (math.radians(24), 0, math.radians(-38))
bpy.ops.object.light_add(type='AREA', location=(24, 19, 14))
fill = bpy.context.object
fill.name = 'Sea bounce fill'
fill.data.energy = 1800
fill.data.size = 18
fill.rotation_euler = (math.radians(16), 0, math.radians(138))
bpy.ops.object.camera_add(location=(0, 0, 110))
camera = bpy.context.object
camera.name = 'Camera | island overview'
camera.rotation_euler = (0, 0, 0)
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 1150
bpy.context.scene.camera = camera

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.render.resolution_x = 1200
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = os.path.join(ROOT, 'Saltwind_Beach_preview.png')
scene.world.color = (0.12, 0.20, 0.21)
scene.render.film_transparent = False
scene.view_settings.view_transform = 'AgX'
scene.render.resolution_percentage = 80
scene.camera.data.dof.use_dof = False

bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
chunk_paths = {
    'starting island': GLB_PATH,
    'Palmwake Key': os.path.join(ROOT, 'Saltwind_Palmwake.glb'),
    'Lantern Cay': os.path.join(ROOT, 'Saltwind_Lantern.glb'),
    'Kelp Garden': os.path.join(ROOT, 'Saltwind_Kelp.glb'),
}
for region_name, root in region_roots.items():
    bpy.ops.object.select_all(action='DESELECT')
    root.select_set(True)
    for child in root.children_recursive:
        child.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.export_scene.gltf(filepath=chunk_paths[region_name], export_format='GLB', use_selection=True, export_apply=True, export_cameras=False, export_lights=False, export_extras=True)
bpy.context.scene.render.engine = 'BLENDER_WORKBENCH'
bpy.context.scene.display.shading.light = 'STUDIO'
bpy.context.scene.display.shading.color_type = 'MATERIAL'
bpy.context.scene.display.shading.show_shadows = True
bpy.context.scene.display.shading.show_cavity = True
bpy.ops.render.render(write_still=True)
