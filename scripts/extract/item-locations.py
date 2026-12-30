"""Resolve explicit level placements and inventory paths. Ownership is unrelated."""
from collections import defaultdict
import json
import re


# Story order first, including equipment carried by early-game characters.
CHAPTER = {"TUT": 0, "WLD": 1, "CRE": 1.5, "SCL": 2,
           "INT": 3, "BGO": 3, "CTY": 3, "BGH": 3, "IRN": 3, "END": 4}


def appearance_points(data, *, teleport=False):
    """Bind explicit spawn calls to constants or columns of a single positive DB join."""
    call = r"TeleportTo" if teleport else r"(?:PROC_)?(?:AppearOutOfSightTo|AppearAt)"
    if not re.search(rb'\b' + call.encode() + rb'\s*\(', data):
        return
    text = re.sub(r'/\*.*?\*/|//[^\n]*', '', data.decode("utf-8-sig"), flags=re.S)
    text = re.sub(r'\([A-Z]+\)[ \t]*(?=\w)', '', text)
    guid = re.compile(r'(?:\w+_)?([a-fA-F0-9-]{36})$')
    facts = defaultdict(list)
    for name, args in re.findall(r'(?m)^[ \t]*(DB_\w+)\(([^()\n]*)\)\s*;', text):
        facts[name].append([arg.strip() for arg in args.split(",")])
    for rule in re.split(r'(?m)^\s*(?:IF|PROC|QRY)\s*$', text):
        conditions, _, actions = rule.partition("THEN")
        for actor, point in re.findall(rf'(?m)^[ \t]*{call}\s*\(\s*(\w+)\s*,\s*(\w+)\s*[,)]', actions):
            if guid.fullmatch(actor) and guid.fullmatch(point):
                yield actor[-36:].lower(), point[-36:].lower()
                continue
            if not all(re.fullmatch(r"_\w+", arg) for arg in (actor, point)):
                continue
            for name, args in re.findall(r'(?m)^[ \t]*(DB_\w+)\(([^()\n]*)\)', conditions):
                columns = [arg.strip() for arg in args.split(",")]
                if actor not in columns or point not in columns:
                    continue
                i, j = columns.index(actor), columns.index(point)
                for row in facts[name]:
                    if len(row) != len(columns) or any(not col.startswith("_") and col != value for col, value in zip(columns, row)):
                        continue
                    if guid.fullmatch(row[i]) and guid.fullmatch(row[j]):
                        yield row[i][-36:].lower(), row[j][-36:].lower()


def fixed_entries(body):
    """Keep explicit, single-choice subtables without a zero-draw branch."""
    for block in re.split(r'(?m)^\s*new subtable "', body)[1:]:
        draws, _, entries = block.partition('"')
        if not all(re.fullmatch(r'-[1-9]\d*|[1-9]\d*,[1-9]\d*', part.strip()) for part in draws.split(";")):
            continue
        options = re.findall(r'(?m)^\s*object category "([^"]+)",\s*[1-9]\d*\b', entries)
        if len(options) == 1 and options[0].startswith(("I_", "T_")):
            yield options[0]


def trade_tables(files, fixed_only=False):
    """Resolve explicit positive-weight item references, separately for each ruleset."""
    base, honour = {}, {}
    for path, text in files.items():
        target = honour if "/Honour/" in path else base
        for block in re.split(r'(?m)^\s*new treasuretable "', text)[1:]:
            name, _, body = block.partition('"')
            if fixed_only:
                target[name] = list(fixed_entries(body))
                continue
            target[name] = re.findall(r'(?m)^\s*object category "([IT]_[^"]+)",\s*[1-9]\d*\b', body)
    return base, base | honour


def treasure_items(tables, sources, item_uuid, roots, *, split_tables=False):
    def resolve(start, rules):
        pending, seen, targets = [start], set(), set()
        while pending:
            table = pending.pop()
            if table in seen:
                continue
            seen.add(table)
            for category in rules.get(table, ()):
                name = category[2:]
                if category.startswith("T_"):
                    pending.append(name)
                elif item_uuid.get(name) in roots:
                    targets.add(item_uuid[name])
        return targets

    cache = {}
    for source, names in sources.items():
        stock = {}
        for name in names:
            if name not in cache:
                cache[name] = [resolve(name, rules) for rules in tables]
            for mode, targets in enumerate(cache[name]):
                for target in targets:
                    entries = stock.setdefault(target, [None, None])
                    if entries[mode] is None:
                        entries[mode] = name
        for target, (standard, honour) in sorted(stock.items()):
            if split_tables and standard and honour and standard != honour:
                yield source, target, standard, "standard"
                yield source, target, honour, "honour"
                continue
            mode = None if standard and honour else "standard" if standard else "honour"
            yield source, target, standard or honour, mode


def location_order(row):
    chapter = CHAPTER.get(row["level"].split("_", 1)[0], 5)
    return chapter, bool(row.get("equipment") or row.get("trade")), row["level"], row["pos"]


def locations(placed, instances, roots, overrides, names, equipped, stock, loot, output, locate):
    holders = defaultdict(list)
    templates = defaultdict(list)
    for key, obj in placed.items():
        for item in obj["inventory"]:
            if item.get("Amount", 1) == 0:
                continue
            if item.get("Type") == 2 and item.get("UUID"):
                holders[item["UUID"]].append(key)
            elif item.get("Type") == 1 and item.get("TemplateID") in roots:
                templates[item["TemplateID"]].append(key)

    def paths(uid, chain=()):
        if uid in chain:
            return
        if holders[uid]:
            for holder in dict.fromkeys(holders[uid]):
                yield from paths(holder, chain + (uid,))
        else:
            yield chain + (uid,)

    direct_paths = set()
    resolved = {}
    result = defaultdict(list)
    def add(target, path, instance=None, equipment=None, trade=None, mode=None, treasure=None):
        if treasure and (target, path[1:]) in direct_paths:
            return
        if not treasure and not trade and not equipment and len(path) > 1:
            direct_paths.add((target, path[1:]))
        outer = placed[path[-1]]
        if not outer["position"]:
            return
        position = outer.get("tradePosition", outer["position"]) if trade else outer["position"]
        level = outer["level"]
        unlock = outer.get("unlocks", {}).get(trade)
        if unlock and unlock.get("point"):
            level, position = unlock["point"]
        key = (level, position)
        if key not in resolved:
            resolved[key] = locate(level, position)
        position, info = resolved[key]
        row = dict(level=level, pos=[round(n, 2) for n in position], **info)
        if treasure:
            row["treasure"] = treasure
        if trade:
            row["trade"] = trade
            if unlock:
                row["tradeUnlock"] = unlock["label"]
                if not unlock.get("point") and not outer.get("tradePosition"):
                    row["initialPosition"] = True
        if mode:
            row["mode"] = mode
        if equipment:
            row["equipment"] = equipment
        if instance:
            row["instance"] = instance
        chain = []
        for key in reversed(path[1:]):
            obj = placed[key]
            chain.append([obj["kind"], names.get(obj["handle"]) or obj["name"], obj["name"], key])
        if chain:
            row["holders"] = chain
        result[target].append(row)

    for uid, root in instances.items():
        for path in paths(uid):
            if uid in overrides:
                add(uid, path)
            add(root, path, uid if uid in overrides else None)
    for root, keys in templates.items():
        for key in dict.fromkeys(keys):
            for path in paths(key):
                add(root, (None,) + path)
    for key, (group, targets) in equipped.items():
        for target in targets:
            add(target, (None, key), equipment=group)
    for actor, target, trade, mode in stock:
        add(target, (None, actor), trade=trade, mode=mode)
    for container, target, table, mode in loot:
        for path in paths(container):
            add(target, (None,) + path, treasure=table, mode=mode)
    for rows in result.values():
        rows.sort(key=location_order)
    lines = [json.dumps(uid) + ":" + json.dumps(result[uid], ensure_ascii=False, separators=(",", ":"))
             for uid in sorted(result)]
    output.write_text("{\n" + ",\n".join(lines) + "\n}\n", encoding="utf8")
