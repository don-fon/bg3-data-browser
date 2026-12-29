"""Resolve item script resource IDs, USING includes and EXTERN declarations from PAKs."""
from pathlib import PurePosixPath
import re

EXTERN = re.compile(r"^\s*EXTERN\s+\w+\s*:\s*%(\w+)\s*=\s*(.*)")
USING = re.compile(r"^\s*USING\s+(?:(SHARED)\s+)?([/\w]+)")


def script_index(packages, read, parse):
    files = {}
    engine = packages[0].with_name("Engine.pak")
    for package in ([engine] if engine.exists() else []) + packages:
        for path, data in read(package, lambda p: p.endswith(".itemScript") or
                               ("/Content/" in p and p.endswith(".lsf"))):
            # Script resources also occur in sound, item and animation bundles.
            if path.endswith(".itemScript") or b".itemScript" in data:
                files[path] = (package.name, data)
    resources, sources = {}, {}
    for path, (pak, data) in files.items():
        origin = f"{pak} › {path}"
        if path.endswith(".lsf"):
            for row in parse(data, resources=True):
                if row.get("SourceFile", "").endswith(".itemScript"):
                    resources[row["ID"]] = dict(path=row["SourceFile"])
            continue
        externs, includes = {}, []
        code = data.decode("utf-8-sig").replace("\r\n", "\n")
        for number, line in enumerate(code.splitlines(), 1):
            match = EXTERN.match(line)
            if match:
                key, raw = match.groups()
                externs[key] = dict(value=raw.split("//", 1)[0].strip(), line=number)
            match = USING.match(line)
            if match:
                shared, name = match.groups()
                base = "Public/Shared/Scripts" if shared else path.split("/Scripts/")[0] + "/Scripts"
                target = f"{base}/{name}.itemScript"
                if not shared and target not in files:
                    target = str(PurePosixPath(path).parent / (name + ".itemScript"))
                if target not in files:
                    target = f"Public/Shared/Scripts/{name}.itemScript"
                includes.append(target)
        sources[path] = dict(origin=origin, externs=externs, includes=includes)
    return dict(resources=resources, sources=sources)
