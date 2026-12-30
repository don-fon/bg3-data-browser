"""Read localization, status and skill references from local BG3 item templates."""
import struct
import uuid as guid


def float32_text(raw):
    """Use the fewest significant digits that round-trip to the LSF bytes."""
    value = struct.unpack("<f", raw)[0]
    if value.is_integer() and abs(value) < 1e9:
        return format(value, ".0f")
    for digits in range(1, 10):
        text = format(value, f".{digits}g")
        try:
            if struct.pack("<f", float(text)) == raw:
                return text
        except OverflowError:
            # A rounded candidate can exceed the largest finite Float32.
            continue
    return str(value)  # NaNs with a custom payload


def _text(value):
    return value.rstrip(b"\0").decode("utf8", "replace")


def tag_uuid(raw):
    # Larian GUIDs store the last four 16-bit words little-endian too.
    return str(guid.UUID(bytes_le=raw[:8] + b"".join(raw[i:i+2][::-1] for i in range(8,16,2))))


def parse(content, resources=False, tag=False, speakers=False):
    """Read v7 templates and script resources or v6/v7 tag definitions."""
    versions = (6, 7) if tag else (7,)
    if len(content) < 64 or content[:4] != b"LSOF" or struct.unpack_from("<I", content, 4)[0] not in versions:
        return []
    sizes = struct.unpack_from("<10I", content, 16)
    if any(sizes[1::2]):
        return []
    metadata = struct.unpack_from("<I", content, 60)[0]
    name_size, _, _, _, node_size, _, attr_size, _, _, _ = sizes
    start = 64
    nodes = start + name_size
    attrs = nodes + node_size
    values = attrs + attr_size
    count = struct.unpack_from("<I", content, start)[0]
    start += 4
    names = []
    for _ in range(count):
        size = struct.unpack_from("<H", content, start)[0]
        start += 2
        bucket = []
        for _ in range(size):
            length = struct.unpack_from("<H", content, start)[0]
            start += 2
            bucket.append(content[start:start + length].decode("utf8"))
            start += length
        names.append(bucket)
    if speakers:
        # Extended LSF nodes link to their first attribute, then chain by index.
        aliases = {}
        if metadata != 1:
            return aliases
        for _, _, _, index in struct.iter_unpack("<Iiii", content[nodes:attrs]):
            fields = {}
            while index >= 0:
                attr, packed, index, pos = struct.unpack_from("<IIiI", content, attrs + 16 * index)
                key = names[attr >> 16][attr & 65535]
                if key in ("UUID", "OverwriteSpeakerUuid"):
                    fields[key] = _text(content[values + pos:values + pos + (packed >> 6)])
            if fields.get("UUID") and fields.get("OverwriteSpeakerUuid"):
                aliases[fields["UUID"]] = fields["OverwriteSpeakerUuid"]
        return aliases
    if tag:
        # Tag definitions have one root. Its Name precedes any category names.
        record = {}
        offset = values
        fmt = "<IIiI" if metadata == 1 else "<IIi"
        for attr, packed, link, *pos in struct.iter_unpack(fmt, content[attrs:values]):
            field = names[attr >> 16][attr & 65535]
            if pos:
                offset = values + pos[0]
            length = packed >> 6
            raw = content[offset:offset + length]
            offset += length
            if field == "Name" and (pos or link == 0):
                record.setdefault("name", _text(raw))
            if packed & 63 == 31 and length == 16:
                record.setdefault("uuid", tag_uuid(raw))
        return record
    if metadata not in (0, 2):
        return []
    # LSF v7 compact nodes store the parent index after the first attribute index.
    nodes_by_index = [
        (names[name >> 16][name & 65535], parent)
        for name, _, parent in struct.iter_unpack("<Iii", content[nodes:attrs])
    ]
    gameobjects = {
        index for index, (kind, _) in enumerate(nodes_by_index) if kind == ("Resource" if resources else "GameObjects")
    }
    fields = {}
    statuses = {}
    skills = {}
    parameters = {}
    surface_statuses = {}
    positions, inventory, polygons, rotations, scales = {}, {}, {}, {}, {}
    inventory_tables = {owner: [] for kind, owner in nodes_by_index if kind == "InventoryList"}
    drop_tables = {owner: [] for kind, owner in nodes_by_index if kind == "Treasures"}
    trade_tables = {owner: [] for kind, owner in nodes_by_index if kind == "TradeTreasures"}
    actor_skills = {}
    # Preserve node boundaries so parameters from different actions never mix.
    details = {}
    config = "ConstellationConfigGlobalParameters"
    config_nodes = set()
    for i, (kind, parent) in enumerate(nodes_by_index):
        if kind == config or parent in config_nodes:
            config_nodes.add(i)
    offset = values
    # An empty Parameters node still enables same-UUID parent lookup.
    for i, (kind, parent) in enumerate(nodes_by_index):
        if kind == "Parameters" and parent >= 0 and nodes_by_index[parent][0] == "Script":
            group = nodes_by_index[parent][1]
            if group >= 0 and nodes_by_index[group][0] == "Scripts" and nodes_by_index[group][1] in gameobjects:
                details.setdefault(nodes_by_index[group][1], {})[i] = {}
    for attr, packed, index in struct.iter_unpack("<IIi", content[attrs:values]):
        length = packed >> 6
        field = names[attr >> 16][attr & 65535]
        value = content[offset:offset + length]
        offset += length
        kind = nodes_by_index[index][0]
        if index in config_nodes or kind in ("Action", "Attributes", "Status", "StatusData", "Parameter", "Script", "Tag"):
            owner = index
            chain = []
            while owner >= 0 and owner not in gameobjects:
                name, owner = nodes_by_index[owner]
                chain.append(name)
            if owner in gameobjects and chain[-1] in (
                "OnUseActions", "OnUsePeaceActions", "OnDestroyActions", "Scripts", "StatusList", "StatusData", "Tags", config
            ):
                dtype = packed & 63
                if dtype in (20, 21, 22, 23):
                    text = _text(value)
                elif kind == "Tag" and dtype == 31 and length == 16:
                    text = tag_uuid(value)
                elif dtype == 19:
                    text = "true" if any(value) else "false"
                elif dtype in (1, 2, 3, 4, 5):
                    text = str(int.from_bytes(value, "little", signed=dtype in (3, 4)))
                elif dtype == 6 and length == 4:
                    text = float32_text(value)
                else:
                    text = "0x" + value.hex()
                details.setdefault(owner, {}).setdefault(index, {})[field] = text
        if index in gameobjects:
            fields.setdefault(index, {})[field] = value
        elif kind == "Transform" and field == "Position" and length == 12:
            positions[nodes_by_index[index][1]] = struct.unpack("<fff", value)
        elif kind == "Points" and field == "Object" and length == 8:
            polygons.setdefault(nodes_by_index[index][1], []).append(struct.unpack("<ff", value))
        elif kind == "Transform" and field == "Scale" and length == 4:
            scales[nodes_by_index[index][1]] = struct.unpack("<f", value)[0]
        elif kind == "Transform" and field == "RotationQuat" and length == 16:
            rotations[nodes_by_index[index][1]] = struct.unpack("<ffff", value)
        elif kind == "InventoryItem" and field == "Object":
            parent = nodes_by_index[index][1]
            if parent >= 0 and nodes_by_index[parent][0] == "InventoryList":
                inventory_tables[nodes_by_index[parent][1]].append(_text(value))
        elif kind == "TreasureItem" and field == "Object":
            parent = nodes_by_index[index][1]
            if parent >= 0 and nodes_by_index[parent][0] == "Treasures":
                drop_tables[nodes_by_index[parent][1]].append(_text(value))
            elif parent >= 0 and nodes_by_index[parent][0] == "TradeTreasures":
                trade_tables.setdefault(nodes_by_index[parent][1], []).append(_text(value))
        elif kind == "Item" and field in ("Type", "UUID", "TemplateID", "Amount"):
            parent = nodes_by_index[index][1]
            if parent >= 0 and nodes_by_index[parent][0] == "ItemList":
                owner = nodes_by_index[parent][1]
                if owner in gameobjects:
                    row = inventory.setdefault(owner, {}).setdefault(index, {})
                    row[field] = int.from_bytes(value, "little") if field in ("Type", "Amount") else _text(value)
        elif field == "Skill":
            owner = nodes_by_index[index][1]
            while owner > 0 and owner not in gameobjects:
                owner = nodes_by_index[owner][1]
            if owner in gameobjects:
                actor_skills.setdefault(owner, []).append((_text(value),offset-length))
        elif field == "StatusId" and nodes_by_index[index][0] == "StatusData":
            parent = nodes_by_index[index][1]
            if parent >= 0 and nodes_by_index[parent][0] == "StatusData":
                owner = nodes_by_index[parent][1]
                if owner in gameobjects:
                    surface_statuses.setdefault(owner, []).append((_text(value), offset - length))
        elif nodes_by_index[index][0] == "Parameter" and field in ("MapKey", "Value"):
            parameters.setdefault(index, {})[field] = (_text(value), offset - length)
        elif nodes_by_index[index][0] == "Status" and field == "Object":
            parent = nodes_by_index[index][1]
            if parent >= 0 and nodes_by_index[parent][0] == "StatusList":
                owner = nodes_by_index[parent][1]
                if owner in gameobjects:
                    statuses.setdefault(owner, []).append((_text(value), offset - length))
        elif nodes_by_index[index][0] == "Attributes" and field == "SkillID":
            parent = nodes_by_index[index][1]
            depth = 0
            while (
                parent >= 0
                and nodes_by_index[parent][0] != "GameObjects"
                and depth < 4
            ):
                parent = nodes_by_index[parent][1]
                depth += 1
            if parent in gameobjects:
                skills.setdefault(parent, []).append((_text(value), offset - length))
        elif nodes_by_index[index][0] == "Attributes" and field == "StatsId":
            parent = nodes_by_index[index][1]
            depth = 0
            on_use = False
            while (
                parent >= 0
                and nodes_by_index[parent][0] != "GameObjects"
                and depth < 5
            ):
                if nodes_by_index[parent][0] in ("OnUseActions", "OnUsePeaceActions"):
                    on_use = True
                parent = nodes_by_index[parent][1]
                depth += 1
            if on_use and parent in gameobjects:
                statuses.setdefault(parent, []).append((_text(value), offset - length))
    if resources:
        return [{k: _text(v) for k, v in fields[i].items() if k in ("ID", "SourceFile")}
                for i in gameobjects if "ID" in fields.get(i, {})]
    # Script parameters store thrown / destroyed item spells as MapKey + Value.
    for index, parameter in parameters.items():
        if parameter.get("MapKey", ("",))[0] != "ProjectileSpell" or "Value" not in parameter:
            continue
        parent = nodes_by_index[index][1]
        for kind in ("Parameters", "Script", "Scripts"):
            if parent < 0 or nodes_by_index[parent][0] != kind:
                break
            parent = nodes_by_index[parent][1]
        else:
            if parent in gameobjects and parameter["Value"][0]:
                skills.setdefault(parent, []).append(parameter["Value"])
    def template_tree(root, attributes):
        tree = {"name": "GameObjects", "fields": attributes, "children": []}
        built = {root: tree}

        def ensure(i):
            if i not in built:
                name, parent = nodes_by_index[i]
                node = {"name": name, "fields": {}, "children": []}
                ensure(parent)["children"].append(node)
                built[i] = node
            return built[i]

        # LSF indices distinguish repeated siblings even when their paths match.
        for i, values in sorted(details.get(root, {}).items()):
            ensure(i)["fields"] = values
        return tree

    # An explicit empty list is distinct from an absent property.
    groups = {}
    for i, (kind, owner) in enumerate(nodes_by_index):
        if owner in gameobjects and kind in (
            "OnUseActions", "OnUsePeaceActions", "OnDestroyActions", "Scripts", "StatusList", "StatusData", "Tags", "SkillList", config
        ):
            groups.setdefault(owner, []).append(kind)
    result = []
    for index in gameobjects:
        node = fields.get(index, {})
        if "MapKey" not in node:
            continue
        uuid = _text(node["MapKey"])
        if not uuid or uuid == "00000000-0000-0000-0000-000000000000":
            continue
        result.append(
            {
                "uuid": uuid,
                "kind": _text(node.get("Type", b"")),
                "groups": groups.get(index, []),
                "tree": template_tree(index, {
                    k: _text(node[k]) for k in ("MapKey", "Name", "Stats", "ParentTemplateId", "TemplateName", "ConstellationConfigName", "RollConditions") if k in node
                }),
                "name": _text(node.get("Name",b"")),
                "position": positions.get(index),
                "sublevel": _text(node.get("SubLevelName", b"")),
                "scale": scales.get(index, 1),
                "rotation": rotations.get(index, (0, 0, 0, 1)),
                **({"polygon": polygons.get(index, []),
                    "radius": struct.unpack("<f", node.get("Radius", bytes(4)))[0],
                    "height": struct.unpack("<f", node.get("Height", bytes(4)))[0],
                    "extents": struct.unpack("<fff", node.get("Extents", bytes(12)))}
                   if _text(node.get("Type", b"")) == "trigger" else {}),
                "level": _text(node.get("LevelName", b"")),
                "inventory": list(inventory.get(index, {}).values()),
                "inventoryTables": inventory_tables.get(index),
                "dropTables": drop_tables.get(index),
                "tradeTables": trade_tables.get(index),
                "actorSkills": actor_skills.get(index, []),
                "surface": _text(node.get("Name", b"")) if _text(node.get("Type", b"")) == "surface" else "",
                "surfaceStatuses": surface_statuses.get(index, []),
                "stats": _text(node.get("Stats", b"")),
                "parent": _text(node.get("ParentTemplateId", b"")),
                "fields": {
                    field: node[field]
                    for field in ("DisplayName", "Description", "Icon", "SurfaceCategory", "CanBePickedUp", "ContainerAutoAddOnPickup", "ContainerContentFilterCondition", "Equipment", "SpellSet", "IsLootable", "IsEquipmentLootable")
                    if field in node
                },
                "statuses": statuses.get(index, []),
                "skills": skills.get(index, []),
            }
        )
    return result
