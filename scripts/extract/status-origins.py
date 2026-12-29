"""Export PAK evidence for sources outside Stats, using the current virtual files."""
from pathlib import Path
import json, re, runpy, sys
import xml.etree.ElementTree as ET

here = Path(__file__).resolve().parent
read = runpy.run_path(str(here / "extract-details.py"))["read_package"]
parse = runpy.run_path(str(here / "root-templates.py"))["parse"]
data = Path(sys.argv[1])
packages = [data / (key + ".pak") for key in ("Shared", "Gustav", "GustavX")]
packages += sorted(data.glob("Patch*.pak"), key=lambda f: list(map(int,re.findall(r"\d+",f.name))))
classes = json.loads((here.parent.parent / "data/class-grants.json").read_text(encoding="utf8"))
stories = {"Act2_COL_Barracks.txt": ("COL_MYRKULITE_BLESSING","夺心魔殖民地 · 兵营祝福"),
           "Act1b_CRE_WeaponsPuzzle.txt": ("CRE_MAG_LATHANDER_PUZZLE_BOON","瑰晨修道院 · 武器谜题奖励"),
           "Act2_COL_NecromancerRoom.txt": ("COL_NECROMANCERCAGE_DRAIN","夺心魔殖民地 · 死灵实验室囚笼")}
files = {}
for pak in packages:
    for path, raw in read(pak, lambda p: p.endswith(("Progressions.lsx","TadpolePowersTree.lsx","Public/Shared/RootTemplates/_merged.lsf", *stories))):
        files[path] = pak.name, raw
out = {"surfaces": {}, "origins": {}}
for path, (pak, raw) in files.items():
    location = pak + " › " + path
    name = path.split("/")[-1]
    if name in stories:
        status, title = stories[name]
        lines = raw.decode("utf-8-sig").splitlines()
        pos = next(i for i,line in enumerate(lines) if "ApplyStatus(" in line and '"'+status+'"' in line)
        out["origins"][status] = [title,location,"\n".join(lines[max(0,pos-7):pos+1])]
    elif path.endswith(".lsf"):
        for obj in parse(raw):
            if obj["surface"] != "SurfaceSpikeGrowth": continue
            for status, offset in obj["surfaceStatuses"]:
                if status != "SPIKE_GROWTH": continue
                out["surfaces"].setdefault(obj["surface"][7:],[]).append(dict(status=status,path=location,uuid=obj["uuid"],offset=offset))
                out["origins"][status] = ["荆棘丛生地表",location,obj["surface"]+" · "+obj["uuid"]+"\nStatusData.StatusId = "+status+" @ "+str(offset)]
    else:
        for node in ET.fromstring(raw).findall("./region/node/children/node"):
            attrs = {a.get("id"):a.get("value") for a in node.findall("attribute")}
            if node.get("id") == "TadpolePowerNode" and attrs.get("Name") == "TAD_Displace":
                out["origins"][attrs["Name"]] = ["夺心魔威能",location,attrs["Name"]+" · "+attrs["UUID"]]
            if node.get("id") != "Progression": continue
            for passive in attrs.get("PassivesAdded","").split(";"):
                if passive not in ("CheekyTipple_Drunk","ThirstingBlade_Blade","Rage_Armour_Message"): continue
                for label, ref in classes[passive].items():
                    if ref[1] == attrs["UUID"]:
                        out["origins"][passive] = [label+" "+attrs["Level"]+" 级",location,attrs["UUID"]+"\nPassivesAdded = "+attrs["PassivesAdded"]]
assert len(out["origins"]) == 8
(here.parents[1] / "data/rules/status-origins.json").write_text(json.dumps(out, ensure_ascii=False, indent=2)+"\n",encoding="utf8")
