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
Path(".stats-cache/item-availability.json").write_text(json.dumps(dict(categories=categories,results=results)),encoding="utf8")
