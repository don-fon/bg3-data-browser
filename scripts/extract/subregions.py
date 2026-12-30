"""Resolve static minimap subregions from story registrations and level geometry."""
from collections import defaultdict
import math
import re


# Fallback volumes on the shared world map. Use only after checking the
# registered minimap subregions, never against a sublevel's local coordinates.
WLD_AREAS = {
    "Stats_CRA_CrashSite": ("荒野", "坠毁地点"),
    "Stats_FOR_ThayanCellar": ("荒野", "药剂师的地窖"),
    "Stats_FOR_MillCellar": ("荒野", "风车地下室"),
    "Stats_PLA_TollhouseCellar": ("荒野", "征税所地下室"),
    "Stats_PLA_Plains": ("荒野", "晋升之路"),
    "Stats_FOR_Forest": ("荒野", "森林"),
    "Stats_CAMP": ("营地", None),
    "CameraLock_Asylum": ("剧情暂存区", None),
    "MusicVolumeTrigger_WLD_GoblinCampInterior_001": ("荒野", "地精营地"),
    "RegionTrigger_WLD_Main_001": ("荒野", None),
}


def load(packages, read, parse, roots, points=None):
    fallback = {}
    rules, handles, volumes, placements = {}, {}, {}, {}
    for package in packages:
        for path, data in read(package, lambda p: "/Story/RawFiles/Goals/" in p and p.endswith(".txt") and "SavegamePatch" not in p):
            init = re.sub(rb"/\*.*?\*/", b"", data.partition(b"KBSECTION")[0], flags=re.S)
            for uid, key, rank in re.findall(
                rb'(?im)^\s*DB_Subregion(?:Marker)?\([^,\n]*?([a-f0-9-]{36})\s*,\s*"([^"]+)"\s*,\s*(?:"[^"]*"|\d+)\s*,\s*(\d+)\s*\)', init
            ):
                rules[uid.decode()] = key.decode(), int(rank)
    keys = {key for key, _ in rules.values()}
    for package in packages:
        for _, data in read(package, lambda p: "/Localization/" in p and p.endswith(".lsf")):
            if b"TranslatedStringKey" in data:
                for handle, key in re.findall(rb"(h[a-f0-9g]{36})\0([A-Za-z0-9_ ]+)\0", data):
                    if key.decode() in keys:
                        handles[key.decode()] = handle.decode()
        for _, data in read(package, lambda p: "/Levels/" in p and p.endswith(("/Triggers/_merged.lsf", "/LevelTemplates/_merged.lsf"))):
            for obj in parse(data):
                if obj["position"] is None:
                    continue
                uid = obj["uuid"]
                if points is not None and uid in points:
                    points[uid] = obj
                if obj["level"] == "WLD_Main_A" and (obj["name"] in WLD_AREAS or obj["name"].startswith("Stats_")):
                    fallback[uid] = obj
                if uid in rules:
                    volumes[uid] = obj
                if obj["kind"] == "LevelTemplate":
                    root = roots.get(obj["tree"]["fields"].get("TemplateName"), {})
                    if root.get("sublevel"):
                        placements[uid] = root["sublevel"], obj
    areas, parents = defaultdict(list), defaultdict(list)
    for uid, area in volumes.items():
        key, priority = rules[uid]
        areas[area["level"]].append((priority, key, area))
    for child, placement in placements.values():
        parents[child].append(placement)
    # Actors placed in a parent can stand inside a subregion defined in a child.
    children = defaultdict(dict)
    for level in areas:
        seen = set()
        while level not in seen and len(parents.get(level, ())) == 1:
            seen.add(level)
            placement = parents[level][0]
            if not placement["scale"]:
                break
            children[placement["level"]][level] = placement
            level = placement["level"]
    return areas, parents, handles, sorted(fallback.values(), key=footprint), children


def rotate(point, rotation, inverse=False):
    # Rotate by the template quaternion, or its conjugate for a point in trigger space.
    x, y, z = point
    a, b, c, w = rotation
    if inverse:
        w = -w
    u, v, t = 2 * (b*z-c*y), 2 * (c*x-a*z), 2 * (a*y-b*x)
    return x+w*u+b*t-c*v, y+w*v+c*u-a*t, z+w*t+a*v-b*u


def contains(area, position):
    if not area["scale"]:
        return False
    delta = [(v - origin) / area["scale"] for v, origin in zip(position, area["position"])]
    x, y, z = rotate(delta, area["rotation"], inverse=True)
    if area["radius"]:
        return x*x + y*y + z*z <= area["radius"] ** 2
    points = area["polygon"]
    if not points:
        return all(abs(v) <= extent for v, extent in zip((x, y, z), area["extents"]))
    if not 0 <= y <= area["height"]:
        return False
    inside = False
    for i, (a, b) in enumerate(points):
        c, d = points[i - 1]
        if (b > z) != (d > z) and x < a + (z - b) * (c - a) / (d - b):
            inside = not inside
    return inside


def footprint(area):
    """Horizontal area in map units, including uniform trigger scale."""
    points = area["polygon"]
    if area["radius"]:
        size = math.pi * area["radius"] ** 2
    elif points:
        size = abs(sum(points[i-1][0]*z - points[i-1][1]*x
                       for i, (x, z) in enumerate(points))) / 2
    else:
        x, _, z = area["extents"]
        size = 4 * x * z
    return size * area["scale"] ** 2


def locate(level, position, regions, texts):
    areas, parents, handles, fallback, children = regions
    seen, matches = set(), defaultdict(dict)
    while level not in seen:
        seen.add(level)
        # A reused template has no single world position without an instance path.
        instances = parents.get(level, ())
        if len(instances) != 1 or not instances[0]["scale"]:
            break
        placement = instances[0]
        local = rotate(position, placement["rotation"])
        position = tuple(a * placement["scale"] + b for a, b in zip(local, placement["position"]))
        level = placement["level"]
    # Compare all volumes in the same world units, retaining local shape tests.
    pending = [(level, position, 1)]
    seen.clear()
    while pending:
        current, point, scale = pending.pop()
        if current in seen:
            continue
        seen.add(current)
        for priority, key, area in areas.get(current, ()):
            if contains(area, point):
                sizes = matches[priority]
                sizes[key] = max(sizes.get(key, 0), footprint(area) * scale ** 2)
        for child, placement in children.get(current, {}).items():
            factor = placement["scale"]
            delta = [(v - origin) / factor for v, origin in zip(point, placement["position"])]
            local = rotate(delta, placement["rotation"], inverse=True)
            pending.append((child, local, scale * factor))
    info = {}
    if matches:
        top = matches[max(matches)]
        ordered = sorted(top, key=lambda key: (-top[key], key))
        labels = dict.fromkeys(texts.get(handles.get(key)) for key in ordered)
        labels.pop(None, None)
        if labels:
            info = {"region": " / ".join(ordered), "regionName": " · ".join(labels)}
    if not info and level == "WLD_Main_A":
        for area in fallback:
            if not contains(area, position):
                continue
            key = area["name"]
            if key.startswith("Stats_UND_"):
                world, label = "幽暗地域", None
            elif key in WLD_AREAS:
                world, label = WLD_AREAS[key]
            elif key.startswith(("Stats_CHA_", "Stats_DEN_", "Stats_GOB_", "Stats_HAG_", "Stats_FOR_", "Stats_PLA_")):
                world, label = "荒野", None
            else:
                continue
            info = {"region": key, "mapName": world}
            if label:
                info["regionName"] = label
            break
    return position, info
