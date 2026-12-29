"""Collect local BG3 stats and the referenced Chinese localization records."""
import argparse
import runpy
import json
from pathlib import Path
import re
import subprocess
import struct
import zlib
import xml.etree.ElementTree as ET

import lz4.block

PROJECT = Path(__file__).resolve().parents[2]
ENTRY = re.compile(r'(?m)^[ \t]*new entry "([^"]+)"')
LOCALIZED = re.compile(r'^data "((?:DisplayName|Description|ExtraDescription|ShortDescription)(?:[0-9]+)?)" "(h[^";]+)(?:;\d+)?"', re.M)


def read_package(package, include):
    with package.open("rb") as stream:
        stream.seek(struct.unpack_from("<Q", stream.read(40), 8)[0])
        count, size = struct.unpack("<II", stream.read(8))
        index = lz4.block.decompress(stream.read(size), count * 272)
        for name, low, high, part, flags, length, raw in struct.iter_unpack("<256sIHBBII", index):
            name = name.split(b"\0", 1)[0].decode()
            if not include(name):
                continue
            if part:
                raise ValueError(f"Unsupported archive part {part} in {package.name}: {name}")
            stream.seek(low + (high << 32))
            content = stream.read(length)
            if flags & 15 == 2:
                content = lz4.block.decompress(content, raw)
            elif flags & 15 == 1:
                content = zlib.decompress(content)
            yield name, content


def audit_templates(records, item_files, templates):
    """Cross-check forward UUIDs with independent Stats declarations on LSF roots."""
    items = {p: r for p, r in records.items() if any(tag in p for tag in item_files)}
    report = json.loads(subprocess.check_output(
        ["node", "scripts/export/template-inputs.mjs"], cwd=PROJECT,
        input=json.dumps(items, ensure_ascii=False).encode("utf8")))
    reverse = {}
    for t in templates.values():
        if t["stats"]:
            reverse.setdefault(t["stats"], []).append(t)

    def lineage(uid):
        seen = set()
        while uid in templates and uid not in seen:
            seen.add(uid)
            yield templates[uid]
            uid = templates[uid]["parent"]

    for row in report:
        item, uid = row["id"], row["uuid"]
        chain = list(lineage(uid))
        target = next((t["stats"] for t in chain if "Stats" in t["tree"]["fields"]), "")
        candidates = [t for t in reverse.get(item, []) if t not in chain]
        reason = ("missing" if not chain else "no-stats" if not target else
                  "exact" if target == item else "ancestor" if target in row["ancestors"] else "different")
        row.update(target=target, check=reason, candidates=[t["uuid"] for t in candidates])
    return report


def collect(data_dir, scan=False, cache_only=False):
    packages = [data_dir / f"{name}.pak" for name in ("Shared", "Gustav", "GustavX")]
    packages.extend(sorted(data_dir.glob("Patch*.pak"), key=lambda p: [int(n) for n in re.findall(r"\d+", p.stem)]))
    records, latest = {}, {}
    for package in packages:
        for path, content in read_package(package, lambda name: "/Stats/Generated/" in name and name.endswith(".txt")):
            latest[path] = package.name
            stats = content.decode("utf-8-sig")
            matches = list(ENTRY.finditer(stats))
            line, previous = 1, 0
            for i, match in enumerate(matches):
                entry = match[1]
                end = matches[i + 1].start() if i + 1 < len(matches) else len(stats)
                line += stats.count("\n", previous, match.start())
                previous = match.start()
                location = f"{package.name} › {path} › {entry}"
                records[location] = {"code": stats[match.start():end].strip(), "line": line}
    # A later archive replaces the entire virtual file. Keep older code for audit.
    for location, record in records.items():
        package, path, _ = location.split(" › ")
        if latest[path] != package:
            record["superseded"] = True

    fields = {path: LOCALIZED.findall(record["code"]) for path, record in records.items()}
    item_files = ("/Armor.txt", "/Weapon.txt", "/Object.txt")
    item_paths = {
        path for path in records
        if not fields[path] and any(tag in path for tag in item_files)
    }
    links = {}
    skill_links = {}
    templates_by_uuid = {}
    all_templates_by_uuid = {}
    template_files = {}
    for package in packages:
        for virtual, content in read_package(package, lambda name: "/RootTemplates/" in name and name.endswith(".lsf")):
            template_files[virtual] = (package.name, content)
    if template_files:
        parse_templates = runpy.run_path(str(Path(__file__).with_name("root-templates.py")))["parse"]
        for virtual, (package, content) in template_files.items():
            for template in parse_templates(content):
                template["origin"] = f"{package} › {virtual}"
                templates_by_uuid[template["uuid"]] = template
                all_templates_by_uuid.setdefault(template["uuid"], []).append(template)
    item_uuid = {}
    for path, record in records.items():
        if record.get("superseded") or not any(tag in path for tag in item_files):
            continue
        match = re.search(r'(?m)^data "RootTemplate" "([0-9a-f-]{36})"', record["code"])
        if match:
            item_uuid[path.rsplit(" › ", 1)[-1]] = match.group(1)

    def inherited(template, field):
        seen = set()
        while template and template["uuid"] not in seen:
            seen.add(template["uuid"])
            if field in template["fields"]:
                return template["fields"][field], template["origin"]
            template = templates_by_uuid.get(template.get("parent"))
        return None

    audit = audit_templates(records, item_files, templates_by_uuid)
    item_ids = {path.rsplit(" › ", 1)[-1] for path in item_paths}
    item_text = {entry: set() for entry in item_ids}
    for item, uuid in item_uuid.items():
        template = templates_by_uuid.get(uuid)
        if not template:
            continue
        for field in ("DisplayName", "Description"):
            found = inherited(template, field)
            if not found:
                continue
            value, origin = found
            handle = re.search(rb"h[a-f0-9g]{36}", value)
            if handle and item in item_text:
                item_text[item].add((field, handle[0].decode(), origin))
        for variant in all_templates_by_uuid.get(uuid, [template]):
            for status, offset in variant["statuses"]:
                links.setdefault(item, []).append({"uuid": uuid, "status": status, "offset": offset, "path": variant["origin"]})
            for skill, offset in variant["skills"]:
                skill_links.setdefault(item, []).append({"uuid": uuid, "skill": skill, "offset": offset, "path": variant["origin"]})
    for path in item_paths:
        fields[path] = sorted(item_text[path.rsplit(" › ", 1)[-1]], key=lambda row: (row[0] != "DisplayName", row[1], row[2]))
    handles = {handle for references in fields.values() for _, handle, *_ in references}
    texts = {}
    # A placed item can override both the name and actions of a shared Stats object.
    levels = {}
    level_items = re.compile(r"/Levels/(?:WLD|CRE|INT|SCL|BGO|CTY|CMP|END|BGH|TUT)_(?!.*(?:CIN_|_ART/|Vista))[^/]+/Items/_merged\.lsf$")
    for package in packages:
        for path, content in read_package(package, level_items.search):
            levels[path] = (package.name, content)
    roots = {uid: {} for uid, t in templates_by_uuid.items() if t["kind"] == "item"}
    for uid in roots:
        for field in ("DisplayName", "Description"):
            value = inherited(templates_by_uuid[uid], field)
            match = value and re.search(rb"h[a-f0-9g]{36}", value[0])
            if match:
                handles.add(match[0].decode())

    grenade_default = None
    for package in packages:
        for path, content in read_package(package, lambda p: p == "Mods/Shared/Scripts/constellations/config/Grenade.clc"):
            match = re.search(rb'(?ms)^\s*Projectile\s*=\s*\{[^}]*?default\s*=\s*\[\[(\w+)\]\]', content)
            grenade_default = {"id": match[1].decode(), "source": f"{package.name} › {path}"} if match else None
    treasure = {}
    for package in packages:
        for path, data in read_package(package, lambda p: p.endswith("/Stats/Generated/TreasureTable.txt")):
            for item in re.findall(rb'object category "I_([^"]+)"', data):
                treasure[item.decode()] = path
    # Restrict equipment evidence to placed holders with both loot switches enabled.
    equipment = {}
    for package in packages:
        for path, data in read_package(package, lambda p: p.endswith("/Stats/Generated/Equipment.txt")):
            for block in data.decode("utf-8-sig").split('new equipment "')[1:]:
                equipment[block.split('"')[0]] = re.findall(r'add equipment entry "([^"]+)"', block)
    for package in packages:
        for path, data in read_package(package, lambda p: level_items.search(p.replace("/Characters/", "/Items/")) and "/Characters/" in p):
            for actor in parse_templates(data):
                actor["parent"] = actor["tree"]["fields"].get("TemplateName")
                actor["origin"] = path
                if any((inherited(actor, key) or (None,))[0] != b"\x01" for key in ("IsLootable","IsEquipmentLootable")):
                    continue
                name = (inherited(actor, "Equipment") or (b"",))[0].rstrip(b"\0").decode()
                for item in equipment.get(name, []):
                    treasure.setdefault(item, path + " › " + actor["name"] + " › " + name)
    rewards = {}
    grant = re.compile(rb'(?im)^\s*(?:TemplateAddTo|ToInventory)\([^,\n]*?([a-f0-9-]{36}),\s*_(?:Player|Avatar|Hero|PartyMember)\w*\s*,')
    for package in packages:
        for path, data in read_package(package, lambda p: "/Story/RawFiles/Goals/" in p and p.endswith(".txt") and not re.search(r"Debug|Test|SavegamePatch", p, re.I)):
            for key in grant.findall(data):
                uid = key.decode().lower()
                rewards[uid] = path
                if uid in roots:
                    roots[uid]["reward"] = path
    overrides = {}
    for path, (package, content) in sorted(levels.items()):
        for obj in parse_templates(content):
            obj["parent"] = obj["tree"]["fields"].get("TemplateName")
            obj["origin"] = f"{package} › {path}"
            if not obj["parent"] or not obj["name"] or obj["name"].startswith(("CINE_", "DEBUG_", "TEST_")):
                continue
            picked = inherited(obj, "CanBePickedUp")
            reward = rewards.get(obj["uuid"])
            if not reward and (not picked or picked[0] != b"\x01"):
                continue
            if obj["parent"] in roots:
                parent = templates_by_uuid[obj["parent"]]
                changed = any(k in obj["fields"] and obj["fields"][k] != (inherited(parent, k) or (None,))[0]
                              for k in ("DisplayName", "Description", "Icon"))
                if (changed or obj["stats"] or "ConstellationConfigName" in obj["tree"]["fields"]
                        or set(obj["groups"]) & {"OnUsePeaceActions", "OnUseActions", "StatusList", "Scripts", "ConstellationConfigGlobalParameters"}):
                    overrides[obj["uuid"]] = {"placement": reward or path}
                    all_templates_by_uuid[obj["uuid"]] = [obj]
                    for field in ("DisplayName", "Description"):
                        found = inherited(obj, field)
                        handle = found and re.search(rb"h[a-f0-9g]{36}", found[0])
                        if handle:
                            handles.add(handle[0].decode())
                else:
                    roots[obj["parent"]]["placement"] = reward or path
    chinese = data_dir / "Localization/Chinese/Chinese.pak"
    for _, content in read_package(chinese, lambda name: name == "Localization/Chinese/chinese.loca"):
        magic, count, offset = struct.unpack_from("<4sII", content)
        if magic != b"LOCA" or offset != 12 + count * 70:
            raise ValueError("Unexpected Chinese localization format")
        for handle, _, length in struct.iter_unpack("<64sHI", content[12:offset]):
            handle = handle.rstrip(b"\0").decode()
            if handle in handles:
                texts[handle] = content[offset:offset + length].rstrip(b"\0").decode()
            offset += length
    english = {}
    for _, content in read_package(data_dir / "Localization/English.pak", lambda p: p == "Localization/English/english.loca"):
        offset = struct.unpack_from("<I", content, 8)[0]
        for key, _, length in struct.iter_unpack("<64sHI", content[12:offset]):
            key = key.rstrip(b"\0").decode()
            if key in handles:
                english[key] = content[offset:offset + length].rstrip(b"\0").decode()
            offset += length
    for path, record in records.items():
        item = path.rsplit(" › ",1)[-1]
        if item in links and path.endswith(("/Weapon.txt › " + item, "/Armor.txt › " + item, "/Object.txt › " + item)):
            record["templateStatuses"] = links[item]
        if item in skill_links and path.endswith(("/Weapon.txt › " + item, "/Armor.txt › " + item, "/Object.txt › " + item)):
            record["templateSkills"] = skill_links[item]
        if any(tag in path for tag in item_files):
            root = re.search(r'(?m)^data "RootTemplate" "([0-9a-f-]{36})"', record["code"])
            if root and root[1] in all_templates_by_uuid:
                record["templates"] = [
                    {"uuid": root[1], "path": t["origin"], "tree": t["tree"]}
                    for t in all_templates_by_uuid[root[1]]
                ]
        record["texts"] = [
            {"field": field, "handle": handle, "text": texts[handle], **({"template": origin[0]} if origin else {})}
            for field, handle, *origin in fields[path]
            if handle in texts
        ]
    cache = PROJECT / ".stats-cache"
    cache.mkdir(exist_ok=True)
    script_index = runpy.run_path(str(Path(__file__).with_name("item-scripts.py")))["script_index"]
    (PROJECT / "data/item-scripts.json").write_text(json.dumps(script_index(packages, read_package, parse_templates), ensure_ascii=False), encoding="utf8")
    # Include parents without Stats records. Keep the explorer index separate
    # from the direct grant evidence used by the damage graph.
    tag_names = {}
    for package in packages:
        for path, content in read_package(package, lambda p: "/Tags/" in p and p.endswith(".lsf")):
            tag = parse_templates(content, tag=True)
            if tag and tag.get("uuid") and tag.get("name"):
                tag_names[tag["uuid"]] = tag["name"]
    (cache / "tags.json").write_text(json.dumps(tag_names, ensure_ascii=False), encoding="utf8")
    template_index = {}
    (PROJECT / "data/item-roots.json").write_text(json.dumps(dict(roots=roots, overrides=overrides, grenadeDefault=grenade_default, texts=texts, english=english, treasure=treasure), ensure_ascii=False), encoding="utf8")
    pending = set(item_uuid.values()) | set(roots) | set(overrides)
    while pending:
        uid = pending.pop()
        if uid in template_index:
            continue
        rows = template_index[uid] = []
        for t in all_templates_by_uuid.get(uid, []):
            tree = t["tree"]
            props = dict(tree["fields"])
            for key, raw in t["fields"].items():
                if key in ("CanBePickedUp", "ContainerAutoAddOnPickup"):
                    props[key] = "true" if raw == b"\x01" else "false"
                    continue
                handle = re.search(rb"h[a-f0-9g]{36}", raw)
                props[key] = handle[0].decode() if handle else raw.rstrip(b"\0").decode("utf8", "replace")
            groups = list(tree["children"])
            for group in groups:
                if group["name"] == "Tags":
                    for tag in group["children"]:
                        name = tag_names.get(tag["fields"].get("Object"))
                        if name:
                            tag["tagName"] = name
            for name in t["groups"]:
                if not any(g["name"] == name for g in groups):
                    groups.append({"name": name, "fields": {}, "children": []})
            rows.append({"uuid": uid, "path": t["origin"],
                         "tree": {**tree, "fields": props, "children": groups}})
            if t["parent"]:
                pending.add(t["parent"])
    (PROJECT / "data/templates.json").write_text(json.dumps(template_index, ensure_ascii=False), encoding="utf8")
    (cache / "template-audit.json").write_text(json.dumps(audit, ensure_ascii=False), encoding="utf8")
    maps = {}
    for package in packages:
        for path, content in read_package(package, lambda name: name.endswith("/Levelmaps/LevelMapValues.lsx")):
            for node in ET.fromstring(content).iter("node"):
                attrs = {t.get("id"): t.get("value") for t in node.findall("attribute")}
                levels = {int(k[5:]): v for k, v in attrs.items() if re.fullmatch(r"Level[0-9]+", k)}
                if levels and attrs.get("Name"):
                    maps[attrs["Name"]] = {"levels": levels, "path": f"{package.name} › {path}"}
    (PROJECT / "data/level-maps.json").write_text(json.dumps(maps, ensure_ascii=False), encoding="utf8")
    index = PROJECT / "data/records.json"
    index.write_text(json.dumps(records, ensure_ascii=False), encoding="utf8")
    if cache_only:
        return
    subprocess.run(["node", "scripts/export/export-stats.mjs", *(["--scan"] if scan else [])],
                   cwd=PROJECT, check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("data_dir", type=Path)
    collect(parser.parse_args().data_dir)
