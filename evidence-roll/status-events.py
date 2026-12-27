"""Compile status-application handlers. Fail on new control flow instead of guessing."""
import json
from pathlib import Path
import re
import runpy
import sys

sys.path.insert(0, ".stats-cache/python")
read = runpy.run_path(str(Path(__file__).with_name("extract-details.py")))["read_package"]


def parse(code):
    lines = [l.strip() for l in code.splitlines() if l.strip()]
    target, incoming = re.fullmatch(
        r"Fetch(Character|Item)ApplyStatusData\(_\1,\s*(\w+)\)", lines[lines.index("ON")+1]
    ).groups()
    assert lines[-1] in ("RETURN(_RemoveList,_Result,_Turns)", "RETURN(_RemoveList,_Result,null)")
    before, after, choices = [], [], []
    commands = before
    conditions = None
    for line in lines[lines.index("ACTIONS")+1:-1]:
        branch = re.fullmatch(r'(IF|ELIF) "([^"]+)"', line)
        if branch:
            assert commands is not after and conditions is None
            assert bool(choices) == (branch[1] == "ELIF")
            conditions, commands = [], []
            choices.append((branch[2], conditions, commands))
        elif line == "THEN":
            assert conditions
            conditions = None
        elif line == "ENDIF":
            assert choices and conditions is None
            commands = after
        else:
            name, args = re.fullmatch(r"(\w+)\((.*)\)", line).groups()
            args = [part.strip() for part in args.split(",")]
            if conditions is not None:
                assert name in (target+"HasStatus", "IsEqual", "IsTagged", "CharacterIsPlayer")
                conditions.append([name, args[-1]])
            else:
                commands.append((name, args, line))
    assert not choices or commands is after
    cases = []
    for expr, tests, actions in choices + [("", [], [])]:
        assert (expr,len(tests)) in (("",0),("c1",1),("c1&c2",2),("c1|c2",2),("!c1&!c2",2))
        result, turns, remove, extra = "", None, [], []
        for name, args, raw in before + actions + after:
            if name == "ListClear" and args == ["_RemoveList"]:
                remove.clear()
            elif name == "ListAdd" and args[0] == "_RemoveList":
                remove.append(args[1])
            elif name == "Set" and args[0] == "_Result":
                result = args[1]
            elif name == "Set" and args[0] == "_Turns":
                turns = None if args[1] == "null" else int(args[1])
            elif name == "SwitchGameplayLight":
                extra.append(raw)
            else:
                raise ValueError(raw)
        cases.append(dict(expr=expr, tests=tests, result=result, remove=remove, extra=extra,
                          turns=turns if lines[-1].endswith("_Turns)") else None))
    return dict(target=target, incoming=incoming, cases=cases)


def extract(data):
    packages = [data / (n+".pak") for n in ("Shared","Gustav","GustavX")]
    packages += sorted(data.glob("Patch*.pak"), key=lambda p:list(map(int,re.findall(r"\d+",p.name))))
    files = {}
    for pak in packages:
        for path, raw in read(pak, lambda p: p.endswith(".gameScript")):
            files[path] = (pak.name, raw.decode("utf-8-sig",errors="replace").replace("\r",""))
    handlers = []
    for path, (pak, script) in files.items():
        for match in re.finditer(r"(?ms)^EVENT (\w+).*?(?=^EVENT |\Z)",script):
            code = re.sub(r"(?m)^\s*//.*$","",match[0]).rstrip()
            if "ApplyStatusData(" not in code:
                continue
            rule = parse(code)
            handlers.append(dict(**rule, event=match[1], code=code, source=pak+" › "+path,
                                 line=1+script.count("\n",0,match.start())))
    return handlers


if __name__ == "__main__":
    handlers = extract(Path(sys.argv[1]))
    assert handlers
    Path("packages/entities/status-events.json").write_text(
        json.dumps(handlers,ensure_ascii=False,indent=2)+"\n", encoding="utf8")
    print(len(handlers),"status events")
