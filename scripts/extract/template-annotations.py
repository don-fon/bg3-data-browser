"""Collect code-only template translations absent from the page title/description data."""
import json
import runpy
import sys
from pathlib import Path

folder = Path(__file__).resolve().parents[2] / "data"
localization = runpy.run_path(str(Path(__file__).with_name("surfaces.py")))["localization"]
base = Path(sys.argv[1]) / "Localization"


def load(name):
    return json.loads((folder / (name + ".json")).read_text("utf8"))


items = load("item-roots")
known = {k for table in (items["texts"], items["english"]) for k, v in table.items() if v}
handles = set()


def collect(layers):
    for layer in layers:
        fields = layer["tree"]["fields"]
        for field in ("DisplayName", "Description"):
            handle = fields.get(field, "").split(";")[0]
            if handle.startswith("h"):
                handles.add(handle)


for layers in load("templates").values():
    collect(layers)
for surface in load("surfaces").values():
    collect(surface["layers"])
for actor in load("summons").values():
    if actor["handle"] and not actor["label"]:
        handles.add(actor["handle"])

zh = localization(base / "Chinese/Chinese.pak", "Localization/Chinese/chinese.loca")
en = localization(base / "English.pak", "Localization/English/english.loca")
extra = {h: zh.get(h) or en[h] for h in sorted(handles - known) if zh.get(h) or en.get(h)}
(folder / "template-annotations.json").write_text(json.dumps(extra, ensure_ascii=False, indent=2) + "\n", "utf8")
