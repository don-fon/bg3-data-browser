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


def constellation_configs(packages):
    # Use the registered key (e.g. Lever2St), not the physical filename (Lever.clc).
    configs = {}
    for package in packages:
        for path, content in read_package(package, lambda p: p.lower().endswith(".clc")):
            code = content.decode("utf-8-sig").replace("\r", "")
            name = re.search(r'game\.configs\.(\w+)\s*=\s*Config\s*\{', code)[1]
            configs[name] = dict(source=f"{package.name} › {path}", code=code)
    return configs


def collect(data_dir, scan=False, cache_only=False, locations_only=False):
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
    # Global actors can carry level instances and vice versa. Resolve both
    # collections before walking ItemList, keeping the latest archive per path.
    levels, characters = {}, {}
    placements = re.compile(
        r"/(?:Levels|Globals)/(?:WLD|CRE|INT|SCL|BGO|CTY|CMP|END|BGH|TUT|IRN)_"
        r"(?!.*(?:CIN_|_ART/|Vista))[^/]+/(?:Items|Characters)/_merged\.lsf$"
    )
    for package in packages:
        for path, content in read_package(package, placements.search):
            if "/Characters/" in path:
                characters[path] = content
            else:
                levels[path] = (package.name, content)
    roots = {uid: {} for uid, t in templates_by_uuid.items() if t["kind"] == "item"}
    for uid in roots:
        for field in ("DisplayName", "Description"):
            value = inherited(templates_by_uuid[uid], field)
            match = value and re.search(rb"h[a-f0-9g]{36}", value[0])
            if match:
                handles.add(match[0].decode())

    configs = constellation_configs(packages)
    (PROJECT / "data/constellations.json").write_text(json.dumps(configs, ensure_ascii=False, indent=2), encoding="utf8")
    grenade = configs.get("Grenade", {})
    match = re.search(r'(?ms)^\s*Projectile\s*=\s*\{[^}]*?default\s*=\s*\[\[(\w+)\]\]', grenade.get("code", ""))
    grenade_default = {"id": match[1], "source": grenade["source"]} if match else None
    treasure, trade_files, traders = {}, {}, {}
    for package in packages:
        for path, data in read_package(package, lambda p: p.endswith("/Stats/Generated/TreasureTable.txt")):
            trade_files[path] = data.decode("utf-8-sig")
            for item in re.findall(rb'object category "I_([^"]+)"', data):
                treasure[item.decode()] = path
    placed = {}
    def remember(obj):
        display = (inherited(obj, "DisplayName") or (b"",))[0]
        handle = re.search(rb"h[a-f0-9g]{36}", display)
        placed[obj["uuid"]] = dict(name=obj["name"], level=obj["level"], position=obj["position"],
            kind=obj["kind"], inventory=obj["inventory"], handle=handle[0].decode() if handle else None)
    equipped = {}
    equipment = {}
    for package in packages:
        for path, data in read_package(package, lambda p: p.endswith("/Stats/Generated/Equipment.txt")):
            for block in data.decode("utf-8-sig").split('new equipment "')[1:]:
                equipment[block.split('"')[0]] = re.findall(r'add equipment entry "([^"]+)"', block)
    trader_tag = "91d5ebc6-91ea-44db-8a51-216860d69b5b"
    containers = {}
    enabled_traders = set()
    location_tools = runpy.run_path(str(Path(__file__).with_name("item-locations.py")))
    appearances = {}
    trader_bases = {}
    teleport_base = re.compile(rb'(?im)^\s*TeleportTo\(\s*(?:\(CHARACTER\))?\w*?([a-f0-9-]{36}),\s*\w+_BasePos_([a-f0-9-]{36})\s*[,)]')
    enable_trade = re.compile(rb'(?im)^\s*SetCanTrade\(\s*(?:\(CHARACTER\))?\w*?([a-f0-9-]{36})\s*,\s*1\s*\);')
    story_stock = {}
    stock_points = {}
    stock_conditions = {}
    gated = set()
    set_stock = re.compile(
        rb'(?im)^\s*PROC_SetCustomTradeTreasure\(\s*(?:\(CHARACTER\))?\w*?([a-f0-9-]{36}),\s*"([^"]+)"\s*\);'
    )
    quest_tools = runpy.run_path(str(Path(__file__).with_name("quest-rewards.py")))
    links_to_steps = {}
    speaker_aliases = {}
    for package in packages:
        for _, content in read_package(package, lambda p: p.endswith("/Voice/SpeakerGroups.lsf")):
            speaker_aliases.update(parse_templates(content, speakers=True))
    steps = quest_tools["journal"](packages, read_package, links_to_steps)
    rewards = {}
    grant = re.compile(rb'(?im)^\s*(?:TemplateAddTo|ToInventory)\([^,\n]*?([a-f0-9-]{36}),\s*_(?:Player|Avatar|Hero|PartyMember)\w*\s*,')
    for package in packages:
        for path, data in read_package(package, lambda p: "/Story/RawFiles/Goals/" in p and p.endswith(".txt") and not re.search(r"Debug|Test|SavegamePatch", p, re.I)):
            quest_tools["triggers"](data, steps, links_to_steps, grant)
            for actor, point in location_tools["appearance_points"](data):
                appearances.setdefault(actor, set()).add(point)
            data = re.sub(rb'/\*.*?\*/|//[^\n]*', b'', data, flags=re.S)
            changes = set_stock.findall(data)
            if changes:
                chapter = re.search(r"/Act([123])[a-z]?_", path)
                act = int(chapter[1]) if chapter else 0
                destinations = {}
                for uid, point in location_tools["appearance_points"](data, teleport=True):
                    destinations.setdefault(uid, set()).add(point)
                for rule in re.split(rb'(?m)^\s*(?:IF|PROC|QRY)\s*$', data):
                    gated_by_flag = rule.lstrip().startswith(b"FlagSet(")
                    for uid, table in set_stock.findall(rule):
                        stock_conditions.setdefault((uid.decode().lower(), table.decode()), set()).add(gated_by_flag)
                for uid, table in changes:
                    uid, table = uid.decode().lower(), table.decode()
                    story_stock.setdefault(uid, {}).setdefault(table, set()).add(act)
                    stock_points.setdefault((uid, table), set()).update(destinations.get(uid, ()))
            enabled = {uid.decode().lower() for uid in enable_trade.findall(data)}
            enabled_traders.update(enabled)
            # Restoring trade after a temporary interruption is not an unlock.
            if enabled and b"DB_DialogBlockTradeButton" in data:
                for rule in re.split(rb'(?m)^\s*(?:IF|PROC|QRY)\s*$', data):
                    conditions, _, actions = rule.partition(b"THEN")
                    if b"DB_DialogBlockTradeButton(" in conditions and b"NOT DB_DialogBlockTradeButton(" in actions:
                        gated.update(uid.decode().lower() for uid in enable_trade.findall(actions))
            if enabled:
                for uid, trigger in teleport_base.findall(data):
                    if uid.decode().lower() in enabled:
                        trader_bases.setdefault(uid.decode().lower(), set()).add(trigger.decode().lower())
            for key in grant.findall(data):
                uid = key.decode().lower()
                rewards[uid] = path
                if uid in roots:
                    roots[uid]["reward"] = path
    for path, data in characters.items():
        for actor in parse_templates(data):
            actor["parent"] = actor["tree"]["fields"].get("TemplateName")
            actor["origin"] = path
            remember(actor)
            # Only use initial stock for tagged or explicitly trade-enabled actors.
            source = actor
            drop_tables = None
            tagged = actor["uuid"] in enabled_traders
            stock_tables = None
            seen = set()
            while source and source["uuid"] not in seen:
                seen.add(source["uuid"])
                if drop_tables is None:
                    drop_tables = source["dropTables"]
                if stock_tables is None:
                    stock_tables = source["tradeTables"]
                tagged |= any(tag["fields"].get("Object") == trader_tag
                              for group in source["tree"]["children"] if group["name"] == "Tags"
                              for tag in group["children"])
                source = templates_by_uuid.get(source.get("parent"))
            # Lootability defaults to enabled. Equipment has its own additional flag.
            if drop_tables and (inherited(actor, "IsLootable") or (None,))[0] != b"\x00" and not actor["name"].startswith(("CINE_", "DEBUG_", "TEST_")):
                containers[actor["uuid"]] = drop_tables
            # A scripted table is explicit even without a TRADER tag. It does
            # not imply that the actor's unrelated initial stock was for sale.
            if tagged or actor["uuid"] in story_stock:
                # Scripted replacements can unlock additional stock after a quest.
                initial = (stock_tables or ()) if tagged else ()
                uid = actor["uuid"]
                changes = story_stock.get(uid, {})
                custom = sorted(changes, key=lambda t: (min(changes[t]), t))
                unlocks = {}
                if uid in gated:
                    unlocks.update({table: {"label": "剧情解锁"} for table in initial})
                for table in custom:
                    if table in initial:
                        continue
                    act = min(changes[table])
                    label = {2: "第二章解锁", 3: "第三章解锁"}.get(act, "剧情解锁")
                    if act in (2, 3) and stock_conditions.get((uid, table)) == {True}:
                        label = label.removesuffix("解锁") + " · 剧情解锁"
                    unlocks[table] = {"label": label}
                if unlocks:
                    placed[uid]["unlocks"] = unlocks
                if initial or custom:
                    traders[actor["uuid"]] = list(dict.fromkeys([*initial, *custom]))
            if any((inherited(actor, key) or (None,))[0] != b"\x01" for key in ("IsLootable","IsEquipmentLootable")):
                continue
            name = (inherited(actor, "Equipment") or (b"",))[0].rstrip(b"\0").decode()
            equipped[actor["uuid"]] = (name, sorted({item_uuid[item] for item in equipment.get(name, [])
                                                      if item in item_uuid and item_uuid[item] in roots}))
            for item in equipment.get(name, []):
                treasure.setdefault(item, path + " › " + actor["name"] + " › " + name)
    overrides, instances = {}, {}
    for path, (package, content) in sorted(levels.items()):
        for obj in parse_templates(content):
            obj["parent"] = obj["tree"]["fields"].get("TemplateName")
            obj["origin"] = f"{package} › {path}"
            remember(obj)
            if not obj["parent"] or not obj["name"] or obj["name"].startswith(("CINE_", "DEBUG_", "TEST_")):
                continue
            # Containers themselves often cannot be picked up. An explicit empty list
            # on the instance suppresses its template's InventoryList.
            source, seen = obj, set()
            while source and source["uuid"] not in seen:
                seen.add(source["uuid"])
                if source["inventoryTables"] is not None:
                    if source["inventoryTables"]:
                        containers[obj["uuid"]] = source["inventoryTables"]
                    break
                source = templates_by_uuid.get(source.get("parent"))
            picked = inherited(obj, "CanBePickedUp")
            reward = rewards.get(obj["uuid"])
            if not reward and (not picked or picked[0] != b"\x01"):
                continue
            if obj["parent"] in roots:
                instances[obj["uuid"]] = obj["parent"]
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
    holder_handles = {x["handle"] for uid, x in placed.items()
                      if x["handle"] and (uid in containers or x["inventory"] or x["kind"] == "character")}
    subregions = runpy.run_path(str(Path(__file__).with_name("subregions.py")))
    bases = {uid: next(iter(ids)) for uid, ids in trader_bases.items() if len(ids) == 1 and uid in traders}
    spawns = {uid: next(iter(ids)) for uid, ids in appearances.items()
              if len(ids) == 1 and uid in placed and placed[uid]["kind"] == "character"}
    points = dict.fromkeys([*bases.values(), *spawns.values()])
    for ids in stock_points.values():
        points.update(dict.fromkeys(ids))
    regions = subregions["load"](packages, read_package, parse_templates, templates_by_uuid, points)
    holder_handles.update(regions[2].values())
    holder_handles.update(h for title, _, area in steps.values() for h in (title, area) if h)
    holder_names = {}
    chinese = data_dir / "Localization/Chinese/Chinese.pak"
    for _, content in read_package(chinese, lambda name: name == "Localization/Chinese/chinese.loca"):
        magic, count, offset = struct.unpack_from("<4sII", content)
        if magic != b"LOCA" or offset != 12 + count * 70:
            raise ValueError("Unexpected Chinese localization format")
        for handle, _, length in struct.iter_unpack("<64sHI", content[12:offset]):
            handle = handle.rstrip(b"\0").decode()
            if handle in holder_handles:
                holder_names[handle] = content[offset:offset + length].rstrip(b"\0").decode()
            if handle in handles:
                texts[handle] = content[offset:offset + length].rstrip(b"\0").decode()
            offset += length
    tables = location_tools["trade_tables"](trade_files)
    fixed_tables = location_tools["trade_tables"](trade_files, fixed_only=True)
    loot = location_tools["treasure_items"](fixed_tables, containers, item_uuid, roots)
    stock = location_tools["treasure_items"](tables, traders, item_uuid, roots, split_tables=True)
    def locate(level, pos):
        return subregions["locate"](level, pos, regions, holder_names)

    for (actor, table), ids in stock_points.items():
        unlock = placed.get(actor, {}).get("unlocks", {}).get(table)
        if not unlock or len(ids) != 1:
            continue
        point = points[next(iter(ids))]
        if point and point["level"] and locate(point["level"], point["position"])[1].get("regionName"):
            unlock["point"] = point["level"], point["position"]
    for actor, trigger in spawns.items():
        point, character = points[trigger], placed[actor]
        if not point or not character["position"] or character["level"] != point["level"]:
            continue
        def staged(position):
            return locate(character["level"], position)[1].get("mapName") == "剧情暂存区"
        if staged(character["position"]) and not staged(point["position"]):
            character["position"] = point["position"]
    for actor, trigger in bases.items():
        point, seller = points[trigger], placed[actor]
        if point and seller["position"] and seller["level"] == point["level"]:
            if locate(seller["level"], seller["position"])[1].get("mapName") == "剧情暂存区":
                seller["tradePosition"] = point["position"]
    location_tools["locations"](placed, instances, roots, overrides, holder_names, equipped, stock, loot, PROJECT / "data/item-locations.json",
              locate)
    quest_tools["export"](steps, links_to_steps, packages, read_package, placed, holder_names,
                          fixed_tables, location_tools["treasure_items"], item_uuid, roots, locate, PROJECT / "data/quest-rewards.json",
                          instances, overrides, speaker_aliases)
    if locations_only:
        return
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
    parser.add_argument("--locations-only", action="store_true")
    args = parser.parse_args()
    collect(args.data_dir, locations_only=args.locations_only)
