"""Extract class and subclass grants from the local game's progression tables."""
import runpy,re,sys,subprocess
from pathlib import Path
read=runpy.run_path(str(Path(__file__).with_name("extract-details.py")))['read_package']
data=Path(sys.argv[1])
import xml.etree.ElementTree as ET,struct,json
files={}
for f in [data/'Shared.pak',data/'Gustav.pak',data/'GustavX.pak',*sorted(data.glob("Patch*.pak"),key=lambda p:list(map(int,re.findall(r'\d+',p.name))))]:
 for name,b in read(f,lambda n:n.endswith(('ClassDescriptions.lsx','Progressions.lsx','PassiveLists.lsx','SpellLists.lsx','/Feats/Feats.lsx'))):
  files[name]=(f.name,b)
rows=[]
for name,(pak,b) in files.items():
 for node in ET.fromstring(b).findall('./region/node/children/node'):
  row={a.get('id'):a.get('value',a.get('handle')) for a in node.findall('attribute')}
  rows.append((node.get('id'),row,pak+' › '+name))

classes={r['UUID']:r for t,r,p in rows if t=='ClassDescription'}
tables={r['ProgressionTableUUID']:r for r in classes.values()}
lists={r['UUID']:(r,p) for t,r,p in rows if t in ('SpellList','PassiveList')}
labels={}
for _,content in read(data/'Localization/Chinese/Chinese.pak', lambda n:n=='Localization/Chinese/chinese.loca'):
 magic,count,offset=struct.unpack_from('<4sII',content)
 for h,_,size in struct.iter_unpack('<64sHI',content[12:offset]):
  labels[h.rstrip(b'\0').decode()]=content[offset:offset+size].rstrip(b'\0').decode()
  offset+=size
def label(r):
 return labels.get(r.get('DisplayName'),r['Name']).strip()
feat_passives = sorted({x for t,r,_ in rows if t=='Feat' for x in r.get('PassivesAdded','').split(';') if x})
(Path(__file__).resolve().parents[1]/".stats-cache/feat-passives.json").write_text(json.dumps(feat_passives),encoding="utf8")
out={}
for t,r,p in rows:
 if t!='Progression' or r.get('TableUUID') not in tables: continue
 c=tables[r['TableUUID']]
 parent=classes.get(c.get('ParentGuid'))
 name=label(parent)+'（'+label(c)+'）' if parent else label(c)
 grants={x:[] for x in r.get('PassivesAdded','').split(';') if x}
 for x in re.findall(r'UnlockSpell\((\w+)',r.get('Boosts','')): grants[x]=[]
 for uid in re.findall(r'(?:Add|Select)(?:Spells|Passives)\(([\w-]+)',r.get('Selectors','')):
  if uid not in lists:continue
  lst,src=lists[uid]
  for x in re.split('[;,]',lst.get('Passives',lst.get('Spells',''))):
   if x.strip(): grants[x.strip()]=[src,uid]
 for x,via in grants.items():
  out.setdefault(x,{}).setdefault(name,[p,r['UUID'],*via])
(Path(__file__).resolve().parents[1]/".stats-cache/class-grants.json").write_text(json.dumps(out, ensure_ascii=False),encoding="utf8")
subprocess.run(["node", "evidence-roll/export-classes.mjs"],
               input=json.dumps(out, ensure_ascii=False).encode("utf8"),
               cwd=Path(__file__).resolve().parents[1], check=True)
