"""Extract character templates for offline Summon review, keeping direct skill offsets."""
from pathlib import Path
import json, re, runpy, struct, sys

here = Path(__file__).resolve().parent
read = runpy.run_path(str(here / "extract-details.py"))["read_package"]
parse = runpy.run_path(str(here / "root-templates.py"))["parse"]
data = Path(sys.argv[1])
packages = [data / f"{name}.pak" for name in ("Shared", "Gustav", "GustavX")]
packages.extend(sorted(data.glob("Patch*.pak"), key=lambda p: list(map(int, re.findall(r"\d+", p.stem)))))
files = {}
for package in packages:
    for path, raw in read(package, lambda name: "/RootTemplates/" in name and name.endswith(".lsf")):
        files[path] = (package.name, raw)
actors = {}
other = {}
for path, (package, raw) in files.items():
    for obj in parse(raw):
        if obj["kind"] != "character":
            other[obj["uuid"]] = [obj["kind"], obj["name"]]
            continue
        match = re.search(rb"h[a-f0-9g]{36}", obj["fields"].get("DisplayName", b""))
        handle = match[0].decode() if match else ""
        actor = {k:obj[k] for k in ("name", "stats", "parent", "actorSkills")}
        actor.update(handle=handle, path=package+" › "+path)
        actors[obj["uuid"]] = actor
handles = {a["handle"] for a in actors.values()}
names = {}
for _, raw in read(data / "Localization/Chinese/Chinese.pak", lambda name: name == "Localization/Chinese/chinese.loca"):
    offset = struct.unpack_from("<I", raw, 8)[0]
    for key, _, length in struct.iter_unpack("<64sHI", raw[12:offset]):
        key = key.rstrip(b"\0").decode()
        if key in handles:
            names[key] = raw[offset:offset+length].rstrip(b"\0").decode()
        offset += length
for a in actors.values():
    a["label"] = names.get(a["handle"], "")
Path(".stats-cache/summons.json").write_text(json.dumps(actors, ensure_ascii=False),encoding="utf8")
Path(".stats-cache/summon-other.json").write_text(json.dumps(other),encoding="utf8")
print(len(actors), "character templates")
