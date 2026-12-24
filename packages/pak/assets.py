"""Build the offline icon atlas and localized search metadata from installed PAKs."""
import io, json, re, runpy, struct, sys
from pathlib import Path
import xml.etree.ElementTree as ET
root = Path(__file__).resolve().parents[2]
cache = root / '.stats-cache'
sys.path.insert(0, str(cache/'python'))
from PIL import Image
data = Path(sys.argv[1])
read = runpy.run_path(str(root/'evidence-roll/extract-details.py'))['read_package']
parse = runpy.run_path(str(root/'evidence-roll/root-templates.py'))['parse']
out = root.parent/'bg3-assets/icons'
out.mkdir(exist_ok=True,parents=True)
files = {}
for name in ['Icons','Shared','Gustav','GustavX'] + [p.stem for p in sorted(data.glob('Patch*.pak'),key=lambda p:list(map(int,re.findall(r'\d+',p.name))))]:
    for path, content in read(data/(name+'.pak'), lambda p: '/GUI/Icons' in p and p.endswith('.lsx') or '/RootTemplates/' in p and p.endswith('.lsf') or '/Textures/Icons/Icons' in p and p.endswith('.dds')):
        files[path] = content
templates, icons = {}, {}
for path, content in files.items():
    if path.endswith('.lsf'):
        for obj in parse(content):
            templates[obj['uuid']] = (obj['parent'], obj['fields'].get('Icon', b'').rstrip(b'\0').decode('utf8','ignore'))
    if not path.endswith('.lsx'): continue
    xml = ET.fromstring(content)
    tex = xml.find(".//node[@id='TextureAtlasPath']/attribute")
    if tex is None: continue
    image = files.get(path.split('GUI/')[0]+tex.get('value'))
    if not image: continue
    sheet = Path(path).stem+'-'+path.split('/')[1]
    atlas = Image.open(io.BytesIO(image)).convert('RGBA')
    atlas.save(out/(sheet+'.webp'),quality=92,method=3)
    for uv in xml.findall(".//node[@id='IconUV']"):
        row = {a.get('id'):a.get('value') for a in uv.findall('attribute')}
        x,y = [int(float(row[k])*size) for k,size in zip(['U1','V1'],atlas.size)]
        icons[row['MapKey']] = [sheet,x,y,*atlas.size]
itemIcons={}
for uid in templates:
    key, seen = uid,set()
    while key in templates and key not in seen:
        seen.add(key)
        key, icon = templates[key]
        if icon:
            itemIcons[uid]=icon
            break
texts={}
records=json.loads((cache/'records.json').read_text(encoding='utf8'))
wanted={t['handle'] for r in records.values() for t in r['texts'] if t['field']=='DisplayName'}
for _,b in read(data/'Localization/English.pak',lambda n:n=='Localization/English/english.loca'):
    start=struct.unpack_from('<I',b,8)[0]
    for h,_,size in struct.iter_unpack('<64sHI',b[12:start]):
        handle=h.rstrip(b'\0').decode()
        if handle in wanted: texts[handle]=b[start:start+size].rstrip(b'\0').decode()
        start+=size
(cache/'assets.json').write_text(json.dumps(dict(icons=icons,itemIcons=itemIcons,texts=texts),ensure_ascii=False),encoding='utf8')
print('UVs',len(icons),'template icons',len(itemIcons),'English names',len(texts))
