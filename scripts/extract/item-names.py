"""Inspect item stats and localized display names in installed BG3 packages."""
from collections import defaultdict
from pathlib import Path
import json
import re
import runpy
import struct

extract = runpy.run_path(str(Path(__file__).with_name("extract-details.py")))
read_package = extract["read_package"]
project = extract["PROJECT"]
data = Path(r"D:/SteamLibrary/steamapps/common/Baldurs Gate 3/Data")
packages = [data / f"{name}.pak" for name in ("Shared", "Gustav", "GustavX")]


templates = runpy.run_path(str(Path(__file__).with_name("root-templates.py")))["templates"]

if __name__ == "__main__":
    from sys import argv
    catalog = defaultdict(set)
    item_records = []
    for package in packages:
        for path, content in read_package(package, lambda p: "RootTemplates/" in p and p.endswith(".lsf")):
            for stats, field, handle in templates(content):
                if field == "DisplayName":
                    catalog[stats].add(handle)
        for path, content in read_package(package, lambda p: p.endswith(("/Armor.txt", "/Weapon.txt", "/Object.txt"))):
            if not path.startswith("Public/"):
                continue
            for entry in re.split(r'(?m)(?=^new entry ")', content.decode("utf8")):
                match = re.match(r'new entry "([^"]+)"', entry)
                if match:
                    item_records.append((match[1], package.name, path, entry))
    texts = {}
    handles = set().union(*catalog.values())
    for _, content in read_package(data / "Localization/Chinese/Chinese.pak", lambda p: p == "Localization/Chinese/chinese.loca"):
        offset = struct.unpack_from("<I", content, 8)[0]
        for handle, _, length in struct.iter_unpack("<64sHI", content[12:offset]):
            key = handle.rstrip(b"\0").decode()
            if key in handles:
                texts[key] = content[offset:offset + length].rstrip(b"\0").decode()
            offset += length
    source = json.loads((project / "data/graph/sources.json").read_text("utf8"))
    for key in argv[1:]:
        ids = {path.split(" › ")[-1] for path in source.get(key, {"paths": [key]})["paths"] if "/Spell_Throw.txt" not in path}
        matches = {(name, pkg, path) for name,pkg,path,entry in item_records if name in ids or any(re.search(r"\b"+re.escape(id)+r"\b",entry) for id in ids)}
        print(key, [(name, sorted({texts.get(h, h) for h in catalog[name]})) for name in sorted({row[0] for row in matches})])
        for name,pkg,path in sorted(matches):
            if catalog[name]:
                print(" ", f"{pkg} › {path} › {name}")
