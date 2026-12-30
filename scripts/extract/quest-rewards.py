"""Trace journal reward tables to the dialogs that unlock their quest steps."""
from collections import defaultdict
import json
import re
import xml.etree.ElementTree as ET


def journal(packages, read, links):
    files = {}
    for package in packages:
        for path, content in read(package, lambda p: p.endswith("/Story/Journal/quest_prototypes.lsx")):
            files[path] = content
    categories = {}
    for package in packages:
        for _, data in read(package, lambda p: p.endswith("/Story/Journal/questcategory_prototypes.lsx")):
            for node in ET.fromstring(data).iterfind('.//node[@id="QuestCategory"]'):
                category = node.find('attribute[@id="CategoryID"]').get("value")
                if category in {"Grove", "Crashside", "Shadowcurse", "Underdark", "BaldursGate"}:
                    categories[category] = node.find('attribute[@id="Description"]').get("handle")
    steps = {}
    for content in files.values():
        for quest in ET.fromstring(content).iterfind('.//node[@id="Quest"]'):
            qid = quest.find('attribute[@id="QuestID"]').get("value")
            title = quest.find('attribute[@id="QuestTitle"]')
            for step in quest.iterfind('.//node[@id="QuestStep"]'):
                step_id = step.find('attribute[@id="ID"]').get("value")
                if step_id.startswith("TEST_"):
                    continue
                tables = [(n.get("value"), 0) for n in step.iterfind('.//attribute[@id="QuestRewardTables"]')]
                count = step.find('attribute[@id="QuestRewardCount"]')
                if count is not None and int(count.get("value")) > 0:
                    tables.extend((n.get("value"), int(count.get("value")))
                                  for n in step.iterfind('.//attribute[@id="QuestRewardOptionalTables"]'))
                if tables:
                    key = (qid, step_id)
                    flag = step.find('attribute[@id="DialogFlagGUID"]')
                    if flag is not None and flag.get("value") != "00000000-0000-0000-0000-000000000000":
                        links.setdefault(flag.get("value"), set()).add(key)
                    category = quest.find('attribute[@id="CategoryID"]')
                    area = categories.get(category.get("value")) if category is not None else None
                    steps[key] = (title.get("handle") if title is not None else None, tables, area)
    return steps


GUID = r'([0-9a-fA-F-]{36})'
UPDATE = re.compile(r'\b(?:QuestUpdate|DB_QuestDef_State)\([^;]*?"([^"]+)"\s*,\s*"([^"]+)"\s*\);')
EVENT = re.compile(r'^(FlagSet|DB_GlobalFlag|DialogEnded|DB_QuestDef_State)\([^,\n]*?' + GUID + r'\s*,', re.M)


def triggers(data, steps, links, grant):
    text = re.sub(r'/\*.*?\*/|//[^\n]*', '', data.decode("utf-8-sig"), flags=re.S)
    for block in re.split(r'(?m)^\s*(?:IF|PROC|QRY)\s*$', text):
        conditions, _, actions = block.partition("THEN")
        event = EVENT.match(conditions.lstrip())
        if event and event[1] == "FlagSet":
            flag = event[2].lower()
            for uid in grant.findall(actions.encode()):
                links.setdefault(flag, set()).add(("grant", uid.decode().lower(), flag))
        for match in UPDATE.finditer(block):
            key = match.groups()
            if key not in steps:
                continue
            # Only bind a direct state mapping or the event of this same rule.
            rule = match[0] if match[0].startswith("DB_") else block.lstrip()
            # Reward callbacks select a pending dialog by the same literal reward key.
            callback = re.match(r'PROC_(\w+)_RewardUpdate\("([^"]+)"\)', rule)
            if callback:
                pending = r'DB_' + re.escape(callback[1]) + r'_PendingReward\([^,\n]+,\s*\(DIALOGRESOURCE\)(\w+)_[a-f0-9-]{36},\s*"' + re.escape(callback[2]) + r'"\);'
                for dialog in re.findall(pending, text):
                    links.setdefault(dialog, set()).add(key)
            event = EVENT.match(rule)
            if event:
                ref = event[2]
                if event[1] == "DialogEnded":
                    ref = rule[:event.start(2)].split(")")[-1].split("(")[-1].strip().rstrip("_")
                links.setdefault(ref, set()).add(key)


def participants(packages, read, links, placed, aliases):
    result = defaultdict(dict)
    if not links:
        return result
    pattern = re.compile(b"|".join(re.escape(k.encode()) for k in links))
    for package in packages:
        for path, data in read(package, lambda p: "/Story/Dialogs/" in p and p.endswith(".lsj")):
            name = path.rsplit("/", 1)[-1][:-4]
            if name not in links and not pattern.search(data):
                continue
            dialog = json.loads(data)["save"]["regions"]["dialog"]
            keys = set(links.get(name, ()))
            for nodes in dialog.get("nodes", []):
                for node in nodes.get("node", []):
                    for flags in node.get("setflags", []):
                        for group in flags.get("flaggroup", []):
                            for flag in group.get("flag", []):
                                if flag.get("value", {}).get("value") is True:
                                    keys.update(links.get(flag["UUID"]["value"], ()))
            for group in dialog.get("speakerlist", []):
                for speaker in group.get("speaker", []):
                    if speaker.get("IsPeanutSpeaker", {}).get("value"):
                        continue
                    uid = speaker.get("list", {}).get("value")
                    if uid not in placed:
                        uid = aliases.get(uid)
                    if uid in placed and placed[uid]["kind"] == "character":
                        for key in keys:
                            rank = int(speaker["index"]["value"])
                            result[key][uid] = min(rank, result[key].get(uid, rank))
    return result


def export(steps, links, packages, read, placed, names, tables, resolve, item_uuid, roots, locate, output,
           instances, overrides, aliases):
    actors = participants(packages, read, links, placed, aliases)

    def add_participants(row, speakers):
        named = {}
        for uid in sorted(speakers, key=speakers.get):
            actor = placed[uid]
            name = names.get(actor["handle"])
            if name:
                named.setdefault(name, actor)
        if named:
            first = next(iter(named))
            row["npc"] = first + ("等" if len(named) > 1 else "")
            actor = named[first]
            if actor["position"] and any(actor["position"]):
                pos, info = locate(actor["level"], actor["position"])
                row["location"] = dict(level=actor["level"], pos=[round(n, 2) for n in pos], **info)

    grouped = defaultdict(dict)
    areas = {}
    for key, (title, entries, area) in steps.items():
        for table, count in entries:
            label = names.get(title) or ""
            if not label and not count:
                continue
            group = (label, table, count)
            if names.get(area):
                areas[group] = names[area]
            speakers = grouped[group]
            for uid, rank in actors[key].items():
                speakers[uid] = min(rank, speakers.get(uid, rank))
    result = defaultdict(list)
    sources = {key: [key[1]] for key in sorted(grouped)}
    for key, target, table, mode in resolve(tables, sources, item_uuid, roots):
        title, _, count = key
        row = dict(title=title, table=table)
        if count:
            rules = tables[1 if mode == "honour" else 0]
            row["choice"] = f"{len(set(rules[table]))} 选 {count}"
        if mode:
            row["mode"] = mode
        speakers = grouped[key]
        add_participants(row, speakers)
        if key in areas and areas[key] not in row.get("location", {}).get("regionName", ""):
            row["area"] = areas[key]
        result[target].append(row)
    # Collapse repeated grants from the same speakers, keeping all dialog flags.
    routes = defaultdict(set)
    for key, speakers in actors.items():
        if len(key) != 3 or key[0] != "grant":
            continue
        _, uid, flag = key
        # A named instance (e.g. Bex's cookies) must not label its generic parent.
        target = uid if uid in overrides else instances.get(uid, uid)
        if target in roots or target in overrides:
            routes[target, tuple(sorted(speakers.items()))].add(flag)
    for (target, speakers), flags in sorted(routes.items()):
        row = dict(title="", table=" / ".join(sorted(flags)), story=True)
        add_participants(row, dict(speakers))
        if row.get("npc"):
            result[target].append(row)
    output.write_text(json.dumps(result, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf8")
