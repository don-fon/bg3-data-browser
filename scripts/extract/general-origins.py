"""Collect player-independent sources for the general directory from local packages."""
from pathlib import Path
import json, re, runpy, sys, xml.etree.ElementTree as ET
here = Path(__file__).resolve().parent
read = runpy.run_path(str(here / "extract-details.py"))["read_package"]
parse = runpy.run_path(str(here / "root-templates.py"))["parse"]
data = Path(sys.argv[1])
watch = set(json.loads((here.parents[1] / "data/rules/general-baseline.json").read_text(encoding="utf8"))) | {"Shout_Rage_Boar"}
files = {}
packages = [data / (key + ".pak") for key in ("Shared","Gustav","GustavX")]
packages += sorted(data.glob("Patch*.pak"), key=lambda f:list(map(int,re.findall(r"\d+",f.name))))
story={"GLO_Origin_DarkUrge.txt":"Shout_DarkUrge_Slayer","Act3b_LOW_CazadorsPalace_RitualRoom.txt":"LOW_Astarion_VampireAscendant","GLO_Origin_Astarion_PostEA.txt":"Target_VampireBite_Astarion"}
for pak in packages:
    for path,raw in read(pak,lambda p:p.endswith(("/RootTemplates/_merged.lsf","TadpolePowersTree.lsx","SpellLists.lsx","Progressions.lsx",*story))):
        files[path]=pak.name,raw
out={"templates":{},"external":{}}
lists={}
progressions=[]
for path,(pak,raw) in files.items():
    location=pak+" › "+path
    name=path.split("/")[-1]
    if path.endswith(".lsf"):
        for obj in parse(raw):
            for skill,offset in obj["actorSkills"]:
                if skill not in watch and re.sub(r"_\d+$","",skill) not in watch and not ("_SpiritualWeapon_" in skill and skill.split("_SpiritualWeapon_")[0] in watch and not skill.startswith("Target_MainHandAttack_")):continue
                out["templates"].setdefault(obj["uuid"],[]).append(dict(skill=skill,name=obj["name"],uuid=obj["uuid"],path=location,offset=offset))
    elif name in story:
        key=story[name]
        lines=[s for s in raw.decode("utf-8-sig").splitlines() if key in s and re.search(r'Add(?:Passive|Spell)\(',s)]
        out["external"][key]=["起源角色","邪念" if key=="Shout_DarkUrge_Slayer" else "阿斯代伦",location,lines[0]]
    else:
        for node in ET.fromstring(raw).findall("./region/node/children/node"):
            attrs={a.get("id"):a.get("value") for a in node.findall("attribute")}
            key=attrs.get("Name")
            if node.get("id")=="TadpolePowerNode" and key:
                out["external"][key]=["夺心魔威能","威能树",location,key+" · "+attrs["UUID"]]
            if node.get("id")=="SpellList" and attrs.get("Spells") in watch: lists[attrs["UUID"]]=(attrs["Spells"],location)
            if node.get("id")=="Progression" and key and key.endswith("Dragonborn"):progressions.append((attrs,location))
for attrs,location in progressions:
    for uid in re.findall(r'AddSpells\(([\w-]+)',attrs.get("Selectors","")):
        if uid in lists:
            key,src=lists[uid]
            item=out["external"].setdefault(key,["种族","龙裔",location+" · "+src,""])
            item[3]+=attrs["Name"]+" → "+uid+" → "+key+"\n"
(here.parents[1] / "data/rules/general-origins.json").write_text(json.dumps(out,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
