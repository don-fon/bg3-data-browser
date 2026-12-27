"""Resolve template BookId values through localization keys and chinese.loca."""
from pathlib import Path
import json
import re
import runpy
import struct
import sys

here = Path(__file__).resolve().parent
cache = here.parent / ".stats-cache"
pak = runpy.run_path(str(here / "surfaces.py"))


def entries(b):
    """TranslatedStringKey records use extended LSF attributes with value offsets."""
    if b[:4] != b"LSOF" or b[4] not in (5, 6, 7):
        raise ValueError("Unknown localization LSF format")
    legacy = b[4] == 5
    start = 56 if legacy else 64
    sizes = struct.unpack_from("<8I" if legacy else "<10I", b, 16)
    assert not any(sizes[1::2]) and struct.unpack_from("<I", b, start-4)[0] == 1
    attrs = start + sizes[0] + sizes[-6]
    values = attrs + sizes[-4]
    names = {}
    pos = start + 4
    for bucket in range(struct.unpack_from("<I", b, start)[0]):
        count = struct.unpack_from("<H", b, pos)[0]
        pos += 2
        for index in range(count):
            size = struct.unpack_from("<H", b, pos)[0]
            pos += 2
            names[bucket << 16 | index] = b[pos:pos+size].decode()
            pos += size
    fields = {}
    for key, packed, link, at in struct.iter_unpack("<IIiI", b[attrs:values]):
        raw = b[values+at:values+at+(packed>>6)]
        if names[key] == "UUID":
            fields["id"] = raw.rstrip(b"\0").decode()
        if names[key] == "Content" and packed & 63 == 28:
            fields["handle"] = raw[6:].rstrip(b"\0").decode()
        if link == -1:
            if fields.get("id") and fields.get("handle"):
                yield fields["id"], fields["handle"]
            fields = {}


def book_ids(node):
    if node["fields"].get("BookId"):
        yield node["fields"]["BookId"]
    for child in node["children"]:
        yield from book_ids(child)


def collect(data):
    templates = json.loads((cache / "templates.json").read_text(encoding="utf8"))
    wanted = {key for group in templates.values() for t in group for key in book_ids(t["tree"])}
    packages = [data / (p + ".pak") for p in ("Shared", "Gustav", "GustavX")]
    packages += sorted(data.glob("Patch*.pak"), key=lambda f: list(map(int, re.findall(r"\d+", f.name))))
    files = {}
    for package in packages:
        for path, raw in pak["read_package"](package, lambda f: "/Localization/" in f and f.endswith(".lsf")):
            files[path] = raw
    zh = pak["localization"](data / "Localization/Chinese/Chinese.pak", "Localization/Chinese/chinese.loca")
    books = {}
    for path, raw in files.items():
        for key, handle in entries(raw):
            if key not in wanted or not zh.get(handle):
                continue
            if key in books and books[key] != zh[handle]:
                raise ValueError(f"Conflicting BookId {key} in {path}")
            books[key] = zh[handle]
    print(f"{len(books)}/{len(wanted)} BookIds resolved", sorted(wanted - books.keys()))
    (cache / "books.json").write_text(json.dumps(books, ensure_ascii=False, sort_keys=True), encoding="utf8")


if __name__ == "__main__":
    collect(Path(sys.argv[1]))
