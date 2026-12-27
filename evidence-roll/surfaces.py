"""Export exact RootTemplate SurfaceType references and their PAK evidence."""
import json
from pathlib import Path
import re
import runpy
import sys
import struct

here = Path(__file__).resolve().parent
cache = here.parent / ".stats-cache"
read_package = runpy.run_path(str(here / "extract-details.py"))["read_package"]
parse = runpy.run_path(str(here / "root-templates.py"))["parse"]


def references(tree):
    value = tree["fields"].get("SurfaceType")
    if value:
        yield value
    for child in tree["children"]:
        yield from references(child)


def localization(package, path):
    _, raw = next(read_package(package, lambda name: name == path))
    offset = struct.unpack_from("<I", raw, 8)[0]
    texts = {}
    for key, _, size in struct.iter_unpack("<64sHI", raw[12:offset]):
        texts[key.rstrip(b"\0").decode()] = raw[offset:offset+size].rstrip(b"\0").decode()
        offset += size
    return texts


def surface_index(data, templates):
    packages = [data / (key + ".pak") for key in ("Shared", "Gustav", "GustavX")]
    packages += sorted(data.glob("Patch*.pak"), key=lambda f: list(map(int, re.findall(r"\d+", f.name))))
    files = {}
    for pak in packages:
        for path, raw in read_package(pak, lambda p: "/RootTemplates/" in p and p.endswith(".lsf")):
            files[path] = (pak.name, raw)
    by_id, by_name = {}, {}
    for path, (pak, raw) in files.items():
        for obj in parse(raw):
            if not obj["surface"]:
                continue
            obj["origin"] = pak + " › " + path
            by_id.setdefault(obj["uuid"], []).append(obj)
            by_name.setdefault(obj["surface"], []).append(obj)

    uses = [name for group in templates.values() for item in group for name in references(item["tree"])]
    result = {}
    zh = localization(data / "Localization/Chinese/Chinese.pak", "Localization/Chinese/chinese.loca")
    en = localization(data / "Localization/English.pak", "Localization/English/english.loca")
    for name in sorted(by_name):
        candidates = by_name.get(name, [])
        if len(candidates) != 1:
            print("Unresolved SurfaceType", name, len(candidates))
            continue
        layers, seen = [], set()
        while candidates:
            if len(candidates) != 1 or candidates[0]["uuid"] in seen:
                raise ValueError("Ambiguous or cyclic surface parent: " + name)
            obj = candidates[0]
            seen.add(obj["uuid"])
            fields = dict(obj["tree"]["fields"])
            if "SurfaceCategory" in obj["fields"]:
                fields["SurfaceCategory"] = str(int.from_bytes(obj["fields"]["SurfaceCategory"], "little"))
            for key in ("DisplayName", "Description", "Icon"):
                if key in obj["fields"]:
                    value = obj["fields"][key]
                    fields[key] = (value if key == "Icon" else value[6:]).rstrip(b"\0").decode()
            children = [c for c in obj["tree"]["children"] if c["name"] == "StatusData"]
            if "StatusData" in obj["groups"] and not children:
                children.append(dict(name="StatusData", fields={}, children=[]))
            layers.append(dict(path=obj["origin"], tree=dict(name="GameObjects", fields=fields, children=children)))
            parent = obj["parent"]
            if not parent or parent == "00000000-0000-0000-0000-000000000000":
                break
            candidates = by_id.get(parent)
            if not candidates:
                raise ValueError("Missing surface parent: " + parent)
        effective = {k: v for layer in reversed(layers) for k, v in layer["tree"]["fields"].items()}
        title = effective.get("DisplayName")
        result[name] = dict(layers=layers, n=zh.get(title) or name, en=en.get(title, ""),
                            icon=effective.get("Icon", ""), desc=zh.get(effective.get("Description"), ""))
    print(len(by_name), "surface names,", len(uses), "references,", len(set(uses) & result.keys()), "resolved of", len(set(uses)))
    return result


if __name__ == "__main__":
    index = surface_index(Path(sys.argv[1]), json.loads((cache / "templates.json").read_text(encoding="utf8")))
    (cache / "surfaces.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf8")
