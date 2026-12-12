#!/usr/bin/env python3
"""
Optimizes 3d/enigma_machine/scene.gltf (171 MB raw) into public/models/enigma_opt.glb (~9-10 MB)
and splits the 26 keys, 26 lamps, and 3 rotor wheels/drums into individually named glTF nodes.
Also writes src/data/modelMap.json with world-space coordinates for camera focus & animations.
"""
import copy
import io
import json
import os
import struct
from collections import defaultdict
from PIL import Image

ROOT = "/home/merwanted/Projects/enigma"
GLTF_DIR = os.path.join(ROOT, "3d/enigma_machine")
OUT_GLB = os.path.join(ROOT, "public/models/enigma_opt.glb")
OUT_MAP = os.path.join(ROOT, "src/data/modelMap.json")

os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
os.makedirs(os.path.dirname(OUT_MAP), exist_ok=True)

with open(os.path.join(GLTF_DIR, "scene.gltf"), "r", encoding="utf-8") as f:
    gltf = json.load(f)

with open(os.path.join(GLTF_DIR, "scene.bin"), "rb") as f:
    orig_bin = bytearray(f.read())

FMT_MAP = {5126: "f", 5123: "H", 5125: "I", 5121: "B"}
N_MAP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

def read_accessor(acc_idx):
    acc = gltf["accessors"][acc_idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    ch = FMT_MAP[acc["componentType"]]
    n = N_MAP[acc["type"]]
    elem_size = struct.calcsize("<" + ch * n)
    stride = bv.get("byteStride", elem_size)
    out = []
    for i in range(acc["count"]):
        vals = struct.unpack_from("<" + ch * n, orig_bin, offset + i * stride)
        out.append(vals[0] if n == 1 else vals)
    return out

# Matrix helpers (column-major 4x4)
def mat_identity():
    return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]

def mat_mul(a, b):
    c = [0.0] * 16
    for col in range(4):
        for row in range(4):
            c[col*4 + row] = sum(a[k*4 + row] * b[col*4 + k] for k in range(4))
    return c

def transform_pt(m, p):
    x, y, z = p
    return [
        m[0]*x + m[4]*y + m[8]*z + m[12],
        m[1]*x + m[5]*y + m[9]*z + m[13],
        m[2]*x + m[6]*y + m[10]*z + m[14],
    ]

# Compute world matrices for all existing nodes
world_mats = {}
def compute_world(ni, pmat):
    n = gltf["nodes"][ni]
    lmat = n.get("matrix", mat_identity())
    wmat = mat_mul(pmat, lmat)
    world_mats[ni] = wmat
    for ci in n.get("children", []):
        compute_world(ci, wmat)

for root_ni in gltf["scenes"][0]["nodes"]:
    compute_world(root_ni, mat_identity())

# Buffer builder (start from existing geometry binary)
new_bin = bytearray(orig_bin)
def align4(buf):
    rem = len(buf) % 4
    if rem:
        buf.extend(b"\x00" * (4 - rem))

def append_buffer_view(raw_bytes, target=None):
    align4(new_bin)
    offset = len(new_bin)
    new_bin.extend(raw_bytes)
    bv = {"buffer": 0, "byteOffset": offset, "byteLength": len(raw_bytes)}
    if target is not None:
        bv["target"] = target
    gltf["bufferViews"].append(bv)
    return len(gltf["bufferViews"]) - 1

def append_accessor(bv_idx, ctype, count, atype, mins=None, maxs=None):
    acc = {
        "bufferView": bv_idx,
        "byteOffset": 0,
        "componentType": ctype,
        "count": count,
        "type": atype,
    }
    if mins is not None:
        acc["min"] = mins
    if maxs is not None:
        acc["max"] = maxs
    gltf["accessors"].append(acc)
    return len(gltf["accessors"]) - 1

def find_islands(pos, indices):
    parent = list(range(len(pos)))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
    pm = {}
    for vi, p in enumerate(pos):
        k = (round(p[0], 5), round(p[1], 5), round(p[2], 5))
        if k in pm:
            union(vi, pm[k])
        else:
            pm[k] = vi
    for t in range(0, len(indices), 3):
        union(indices[t], indices[t+1])
        union(indices[t+1], indices[t+2])
    vert_groups = defaultdict(list)
    for vi in range(len(pos)):
        vert_groups[find(vi)].append(vi)
    tri_groups = defaultdict(list)
    for t in range(0, len(indices), 3):
        r = find(indices[t])
        tri_groups[r].append((indices[t], indices[t+1], indices[t+2]))
    return [(vert_groups[r], tri_groups[r]) for r in vert_groups]

def split_parent_node(parent_name, sort_fn, child_names):
    p_idx = next(i for i, n in enumerate(gltf["nodes"]) if n.get("name") == parent_name)
    p_node = gltf["nodes"][p_idx]
    c_idx = p_node["children"][0]
    c_node = gltf["nodes"][c_idx]
    mesh = gltf["meshes"][c_node["mesh"]]
    prim = mesh["primitives"][0]
    mat_idx = prim["material"]

    pos = read_accessor(prim["attributes"]["POSITION"])
    norm = read_accessor(prim["attributes"]["NORMAL"])
    uv = read_accessor(prim["attributes"]["TEXCOORD_0"])
    indices = read_accessor(prim["indices"])

    islands = find_islands(pos, indices)
    assert len(islands) == len(child_names), f"{parent_name}: expected {len(child_names)} islands, got {len(islands)}"
    islands.sort(key=lambda item: sort_fn([pos[v] for v in item[0]]))

    new_children = []
    part_records = {}
    wmat = world_mats[c_idx]

    for name, (vis, tris) in zip(child_names, islands):
        vis_sorted = sorted(vis)
        remap = {old_v: new_v for new_v, old_v in enumerate(vis_sorted)}

        sub_pos = [pos[v] for v in vis_sorted]
        sub_norm = [norm[v] for v in vis_sorted]
        sub_uv = [uv[v] for v in vis_sorted]
        sub_idx = []
        for a, b, c in tris:
            sub_idx.extend([remap[a], remap[b], remap[c]])

        pos_bytes = b"".join(struct.pack("<fff", *p) for p in sub_pos)
        norm_bytes = b"".join(struct.pack("<fff", *n) for n in sub_norm)
        uv_bytes = b"".join(struct.pack("<ff", *u) for u in sub_uv)
        idx_bytes = b"".join(struct.pack("<H", ix) for ix in sub_idx)

        p_min = [min(p[i] for p in sub_pos) for i in range(3)]
        p_max = [max(p[i] for p in sub_pos) for i in range(3)]

        pos_acc = append_accessor(append_buffer_view(pos_bytes, 34962), 5126, len(sub_pos), "VEC3", p_min, p_max)
        norm_acc = append_accessor(append_buffer_view(norm_bytes, 34962), 5126, len(sub_norm), "VEC3")
        uv_acc = append_accessor(append_buffer_view(uv_bytes, 34962), 5126, len(sub_uv), "VEC2")
        idx_acc = append_accessor(append_buffer_view(idx_bytes, 34963), 5123, len(sub_idx), "SCALAR")

        new_mesh = {
            "name": f"{name}_mesh",
            "primitives": [{
                "attributes": {
                    "POSITION": pos_acc,
                    "NORMAL": norm_acc,
                    "TEXCOORD_0": uv_acc,
                },
                "indices": idx_acc,
                "material": mat_idx,
            }]
        }
        gltf["meshes"].append(new_mesh)
        mesh_idx = len(gltf["meshes"]) - 1

        new_node = {"name": name, "mesh": mesh_idx}
        gltf["nodes"].append(new_node)
        new_children.append(len(gltf["nodes"]) - 1)

        # World center & bounds for map
        wpts = [transform_pt(wmat, p) for p in sub_pos]
        wmin = [min(wp[i] for wp in wpts) for i in range(3)]
        wmax = [max(wp[i] for wp in wpts) for i in range(3)]
        wcenter = [round((wmin[i] + wmax[i]) / 2, 5) for i in range(3)]
        part_records[name] = {
            "center": wcenter,
            "min": [round(v, 5) for v in wmin],
            "max": [round(v, 5) for v in wmax],
        }

    p_node["children"] = new_children
    return part_records

ROW_TOP = list("QWERTZUIO")
ROW_MID = list("ASDFGHJK")
ROW_BOT = list("PYXCVBNML")
ALL_LAMPS = ROW_TOP + ROW_MID + ROW_BOT

# Left-to-right in world space corresponds to descending local Y (-avg_y)
sort_ltr = lambda pts: -sum(p[1] for p in pts) / len(pts)
# Lampboard has 3 rows along local X (descending local X = back-to-front = top-to-bottom row), then descending local Y
sort_lamps = lambda pts: (
    -round(sum(p[0] for p in pts) / len(pts), 2),
    -sum(p[1] for p in pts) / len(pts),
)

keys_map = {}
keys_map.update(split_parent_node("part.013_low", sort_ltr, [f"key_{c}" for c in ROW_TOP]))
keys_map.update(split_parent_node("part.014_low", sort_ltr, [f"key_{c}" for c in ROW_MID]))
keys_map.update(split_parent_node("part.012_low", sort_ltr, [f"key_{c}" for c in ROW_BOT]))

lamps_map = split_parent_node("part.010_low", sort_lamps, [f"lamp_{c}" for c in ALL_LAMPS])
rotor_wheels_map = split_parent_node("part.011_low", sort_ltr, ["rotor_wheel_1", "rotor_wheel_2", "rotor_wheel_3"])
rotor_drums_map = split_parent_node("part.016_low", sort_ltr, ["rotor_drum_1", "rotor_drum_2", "rotor_drum_3"])

# Also rename clear anatomical parent nodes for easy Three.js lookup
ANATOMY_RENAMES = {
    "part.087_low": "rotor_glass_window",
    "part.074_low": "rotor_window_frames",
    "part.054_low": "plugboard_sockets",
    "part.060_low": "plugboard_cables",
    "part.086_low": "plugboard_labels",
}
for n in gltf["nodes"]:
    if n.get("name") in ANATOMY_RENAMES:
        n["name"] = ANATOMY_RENAMES[n["name"]]

# Compress and embed the 9 textures into the GLB binary buffer as WebP (EXT_texture_webp)
# Texture resize & quality profile tailored by role:
TEX_PROFILE = {
    "textures/low_mec.002_baseColor.png": (2048, 86),          # Crisp key/lamp/plugboard letters
    "textures/low_mec.002_normal.png": (1024, 86),             # Clean metal normal detail
    "textures/low_mec.002_metallicRoughness.png": (1024, 80),  # Roughness/metallic
    "textures/w2_low_mec_metallicRoughness.png": (1024, 80),
    "textures/low_box.001_baseColor.png": (1024, 84),          # Wood case grain
    "textures/low_box.001_normal.png": (1024, 82),
    "textures/low_box.001_metallicRoughness.png": (1024, 78),
    "textures/w1_low_box_metallicRoughness.png": (1024, 78),
    "textures/glass_metallicRoughness.png": (512, 78),
}

print("Compressing textures to WebP...")
total_img_bytes = 0
for i, img_def in enumerate(gltf["images"]):
    uri = img_def["uri"]
    size_px, quality = TEX_PROFILE.get(uri, (1024, 82))
    im = Image.open(os.path.join(GLTF_DIR, uri)).convert("RGB")
    if im.size[0] > size_px:
        im = im.resize((size_px, size_px), Image.Resampling.LANCZOS)
    bio = io.BytesIO()
    im.save(bio, format="WEBP", quality=quality, method=6)
    webp_bytes = bio.getvalue()
    total_img_bytes += len(webp_bytes)
    bv_idx = append_buffer_view(webp_bytes)
    img_def.pop("uri", None)
    img_def["bufferView"] = bv_idx
    img_def["mimeType"] = "image/webp"
    print(f"  [{i}] {uri} -> {size_px}px WebP ({len(webp_bytes)/1024:.1f} KB)")

# Register EXT_texture_webp on textures so glTF 2.0 loaders & gltf-transform decode WebP natively
gltf.setdefault("extensionsUsed", [])
if "EXT_texture_webp" not in gltf["extensionsUsed"]:
    gltf["extensionsUsed"].append("EXT_texture_webp")
for tex in gltf.get("textures", []):
    if "source" in tex:
        src = tex.pop("source")
        tex.setdefault("extensions", {})["EXT_texture_webp"] = {"source": src}

# Repack only active/referenced bufferViews & meshes so zero dead bytes remain
used_meshes = set()
def collect_used_nodes(ni):
    n = gltf["nodes"][ni]
    if "mesh" in n:
        used_meshes.add(n["mesh"])
    for ci in n.get("children", []):
        collect_used_nodes(ci)

for rni in gltf["scenes"][0]["nodes"]:
    collect_used_nodes(rni)

used_accs = set()
for mi in used_meshes:
    for prim in gltf["meshes"][mi]["primitives"]:
        used_accs.update(prim["attributes"].values())
        if "indices" in prim:
            used_accs.add(prim["indices"])

used_bvs = {gltf["accessors"][ai]["bufferView"] for ai in used_accs}
for img_def in gltf["images"]:
    used_bvs.add(img_def["bufferView"])

compact_bin = bytearray()
bv_remap = {}
new_bvs = []
for old_bvi in sorted(used_bvs):
    old_bv = gltf["bufferViews"][old_bvi]
    bo = old_bv.get("byteOffset", 0)
    chunk = new_bin[bo : bo + old_bv["byteLength"]]
    rem = len(compact_bin) % 4
    if rem:
        compact_bin.extend(b"\x00" * (4 - rem))
    nbv = {"buffer": 0, "byteOffset": len(compact_bin), "byteLength": len(chunk)}
    if "target" in old_bv:
        nbv["target"] = old_bv["target"]
    if "byteStride" in old_bv:
        nbv["byteStride"] = old_bv["byteStride"]
    compact_bin.extend(chunk)
    bv_remap[old_bvi] = len(new_bvs)
    new_bvs.append(nbv)

for ai in used_accs:
    gltf["accessors"][ai]["bufferView"] = bv_remap[gltf["accessors"][ai]["bufferView"]]
for img_def in gltf["images"]:
    img_def["bufferView"] = bv_remap[img_def["bufferView"]]
gltf["bufferViews"] = new_bvs
new_bin = compact_bin

# Update single buffer definition for GLB
align4(new_bin)
gltf["buffers"] = [{"byteLength": len(new_bin)}]

# Pack GLB 2.0 binary container
json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
json_pad = (4 - (len(json_bytes) % 4)) % 4
json_bytes += b" " * json_pad

total_glb_len = 12 + 8 + len(json_bytes) + 8 + len(new_bin)
with open(OUT_GLB, "wb") as f:
    # Header: magic 'glTF', version 2, total length
    f.write(struct.pack("<III", 0x46546C67, 2, total_glb_len))
    # Chunk 0: JSON (0x4E4F534A)
    f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
    f.write(json_bytes)
    # Chunk 1: BIN (0x004E4942)
    f.write(struct.pack("<II", len(new_bin), 0x004E4942))
    f.write(new_bin)

# Write modelMap.json for Three.js scene & camera presets
model_map = {
    "credits": {
        "title": "Enigma Machine",
        "author": "ASHISH (3dmodelsmith)",
        "source": "https://sketchfab.com/3d-models/enigma-machine-30b85c037a164174a109ad6f002b9c47",
        "license": "CC-BY-4.0"
    },
    "bounds": {
        "min": [-0.1929, -0.0977, -0.1451],
        "max": [0.2381, 0.4476, 0.1471],
        "center": [0.0226, 0.175, 0.001]
    },
    "cameraTargets": {
        "overview":  {"target": [0.01, 0.13, 0.0],    "position": [-0.46, 0.36, 0.34]},
        "plugboard": {"target": [-0.14, 0.055, 0.0],  "position": [-0.36, 0.11, 0.12]},
        "keyboard":  {"target": [-0.075, 0.115, 0.0], "position": [-0.28, 0.25, 0.08]},
        "rotors":    {"target": [0.085, 0.126, -0.026], "position": [-0.08, 0.27, -0.02]},
        "lampboard": {"target": [0.009, 0.122, 0.003], "position": [-0.17, 0.28, 0.02]}
    },
    "rotorWheels": rotor_wheels_map,
    "rotorDrums": rotor_drums_map,
    "keys": keys_map,
    "lamps": lamps_map
}

with open(OUT_MAP, "w", encoding="utf-8") as f:
    json.dump(model_map, f, indent=2)

# Self-check generated GLB header, JSON & named nodes
with open(OUT_GLB, "rb") as vf:
    mg, vr, ln = struct.unpack("<III", vf.read(12))
    jlen, jtyp = struct.unpack("<II", vf.read(8))
    parsed = json.loads(vf.read(jlen).decode("utf-8"))
    blen, btyp = struct.unpack("<II", vf.read(8))
    assert mg == 0x46546C67 and vr == 2 and ln == os.path.getsize(OUT_GLB)
    node_names = {n.get("name") for n in parsed["nodes"]}
    for c in ALL_LAMPS:
        assert f"key_{c}" in node_names and f"lamp_{c}" in node_names
    for r in (1, 2, 3):
        assert f"rotor_wheel_{r}" in node_names and f"rotor_drum_{r}" in node_names

print(f"\nSUCCESS & VERIFIED!")
print(f"  Original GLB : 170.9 MB")
print(f"  Images total : {total_img_bytes / (1024*1024):.2f} MB")
print(f"  Optimized GLB: {os.path.getsize(OUT_GLB) / (1024*1024):.2f} MB -> {OUT_GLB}")
print(f"  Model Map    : {OUT_MAP}")
