"""Read localization references from local BG3 item templates."""
import re
import struct

def templates(content, status_links=None, skill_links=None):
    # Version 7 LSF with uncompressed name, node, attribute and value tables.
    if content[:8] != b"LSOF\x07\0\0\0":
        return
    sizes = struct.unpack_from("<10I", content, 16)
    if any(sizes[1::2]):
        return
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
    if metadata not in (0, 2):
        return
    wanted = {}
    # LSF v7 compact nodes store the parent index after the first attribute index.
    nodes_by_index = [(names[name >> 16][name & 65535], parent)
                      for name, _, parent in struct.iter_unpack("<Iii", content[nodes:attrs])]
    for index, (kind, _) in enumerate(nodes_by_index):
        if kind == "GameObjects":
            wanted[index] = {}
    statuses = []
    skills = []
    offset = values
    for attr, packed, index in struct.iter_unpack("<IIi", content[attrs:values]):
        length = packed >> 6
        if index in wanted:
            field = names[attr >> 16][attr & 65535]
            if field in ("Stats", "DisplayName", "Description", "MapKey"):
                wanted[index][field] = content[offset:offset + length]
        elif nodes_by_index[index][0] == "Status" and names[attr >> 16][attr & 65535] == "Object":
            if status_links is not None:
                parent = nodes_by_index[index][1]
                if parent >= 0 and nodes_by_index[parent][0] == "StatusList":
                    owner = nodes_by_index[parent][1]
                    statuses.append((owner, offset, content[offset:offset + length].rstrip(bytes(1)).decode("utf8")))
        elif nodes_by_index[index][0] == "Attributes" and names[attr >> 16][attr & 65535] == "SkillID":
            if skill_links is not None:
                parent = nodes_by_index[index][1]
                depth = 0
                while parent >= 0 and nodes_by_index[parent][0] != "GameObjects" and depth < 4:
                    parent = nodes_by_index[parent][1]
                    depth += 1
                if parent >= 0 and nodes_by_index[parent][0] == "GameObjects":
                    skills.append((parent, offset, content[offset:offset + length].rstrip(bytes(1)).decode("utf8")))
        offset += length
    for owner, offset, status in statuses:
        node = wanted.get(owner, {})
        if node.get("Stats") and node.get("MapKey"):
            stats, uuid = (node[field].rstrip(bytes(1)).decode("utf8") for field in ("Stats","MapKey"))
            status_links.append((stats, uuid, status, offset))
    for owner, offset, skill in skills:
        node = wanted.get(owner, {})
        if node.get("Stats") and node.get("MapKey"):
            stats, uuid = (node[field].rstrip(bytes(1)).decode("utf8") for field in ("Stats","MapKey"))
            skill_links.append((stats, uuid, skill, offset))
    for node in wanted.values():
        stats = node.get("Stats", b"").rstrip(bytes(1)).decode("utf8", "replace")
        for field in ("DisplayName", "Description"):
            handle = re.search(rb"h[a-f0-9g]{36}", node.get(field, b""))
            if handle and stats:
                yield stats, field, handle[0].decode()
