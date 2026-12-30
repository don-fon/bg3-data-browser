"""Keep positive treasure categories and explicit crafting outputs for template checks."""
import json, re, runpy, sys
from pathlib import Path
sys.path.insert(0, ".stats-cache/python")
read = runpy.run_path(str(Path(__file__).with_name("extract-details.py")))["read_package"]
data = Path(sys.argv[1])
packages = [data / (name + ".pak") for name in ("Shared", "Gustav", "GustavX")]
packages += sorted(data.glob("Patch*.pak"), key=lambda p: list(map(int, re.findall(r"\d+",p.name))))
files = {}
for pak in packages:
    for path, raw in read(pak, lambda p: p.endswith(("/Stats/Generated/TreasureTable.txt", "/Stats/Generated/ItemCombos.txt"))):
        files[path] = (pak.name, raw.decode("utf-8-sig"))
categories, results = {}, {}
for path, (pak, text) in files.items():
    skip = False
    for n, line in enumerate(text.splitlines(), 1):
        table = re.match(r'\s*new treasuretable "([^"]+)"',line)
        if table:
            skip = bool(re.search(r'(?:^|_)(?:TEST|REF)(?:_|$)',table[1],re.I))
        if skip:
            continue
        match = re.match(r'\s*object category "([^"]+)",\s*([1-9]\d*)\b',line)
        if match:
            categories[match[1]] = f"{pak} › {path} › {n}"
        match = re.match(r'\s*data "Result \d+" "([^"]+)"',line)
        if match:
            results[match[1]] = f"{pak} › {path} › {n}"
# Keep explicit slots in game order. Category slots need a choice of items.
recipes = {}
for path, (pak, text) in files.items():
    if not path.endswith("/ItemCombos.txt"):
        continue
    for block in re.split(r'(?m)^\s*new ItemCombination "', text)[1:]:
        header, *outputs = re.split(r'(?m)^\s*new ItemCombinationResult "', block)
        name = header.split('"', 1)[0]
        fields = dict(re.findall(r'(?m)^\s*data "([^"]+)" "([^"]*)"', header))
        slots = sorted(int(k[5:]) for k in fields if re.fullmatch(r'Type \d+', k))
        parts = [fields.get(f"Object {i}") for i in slots]
        if not parts or not all(parts) or any(fields[f"Type {i}"] != "Object" for i in slots):
            continue
        for output in outputs:
            for target in re.findall(r'(?m)^\s*data "Result \d+" "([^"]+)"', output):
                if target in parts:
                    continue
                recipes.setdefault(target, []).append(dict(name=name, parts=parts))

Path("data/item-availability.json").write_text(json.dumps(dict(categories=categories, results=results, recipes=recipes)),encoding="utf8")
