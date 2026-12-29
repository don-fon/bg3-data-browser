"""Build the offline icon atlas and localized search metadata from installed PAKs."""
import io, json, re, runpy, struct, sys
from pathlib import Path
import xml.etree.ElementTree as ET
root = Path(__file__).resolve().parents[2]
cache = root / '.stats-cache'
sys.path.insert(0, str(cache/'python'))
from PIL import Image
data = Path(sys.argv[1])
read = runpy.run_path(str(root/'scripts/extract/extract-details.py'))['read_package']
parse = runpy.run_path(str(root/'scripts/extract/root-templates.py'))['parse']
out = root/'data/icons'
out.mkdir(exist_ok=True,parents=True)
files = {}
packages = ['Icons','Shared','Gustav','GustavX'] + [p.stem for p in sorted(data.glob('Patch*.pak'),key=lambda p:list(map(int,re.findall(r'\d+',p.name))))]
for name in packages:
    for path, content in read(data/(name+'.pak'), lambda p: '/GUI/Icons' in p and p.endswith('.lsx') or '/RootTemplates/' in p and p.endswith('.lsf') or '/Textures/Icons/Icons' in p and p.endswith('.dds')):
        files[path] = content
templates, icons = {}, {}
characters = set()
for path, content in files.items():
    if path.endswith('.lsf'):
        for obj in parse(content):
            if obj['kind'] == 'character':
                characters.add(obj['uuid'])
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
# Character Icon keys point to individual DDS files, not GUI IconUV entries.
# Restrict the atlas to templates mentioned by Summon, including inherited icons.
targets = set(re.findall(r'\bSummon\s*\(\s*([\da-fA-F-]{36})\s*,',
                         (root/'data/records.json').read_text(encoding='utf8')))
wanted = {itemIcons[uid] for uid in targets & characters if uid in itemIcons} - icons.keys()
portraits = {}
for name in ['Game', 'Gustav_Textures', *packages]:
    for path, content in read(data/(name+'.pak'), lambda p:
            '/GUI/Assets/Portraits/' in p and p.lower().endswith('.dds') and Path(p).stem in wanted):
        portraits[Path(path).stem] = content
if portraits:
    # Keep logical 64px sprite coordinates while retaining 2x detail on high-DPI screens.
    sheet = 'Summon-Portraits'
    columns = 12
    rows = (len(portraits) + columns - 1) // columns
    atlas = Image.new('RGBA', (128 * columns, 128 * rows))
    for i, key in enumerate(sorted(portraits)):
        x, y = i % columns, i // columns
        image = Image.open(io.BytesIO(portraits[key])).convert('RGBA')
        atlas.paste(image.resize((128, 128), Image.Resampling.LANCZOS), (128*x, 128*y))
        icons[key] = [sheet, 64*x, 64*y, 64*columns, 64*rows]
    atlas.save(out/(sheet+'.webp'), quality=92, method=3)
print('Summon portraits', len(portraits), 'unresolved', sorted(wanted - portraits.keys()))
texts={}
records=json.loads((root/'data/records.json').read_text(encoding='utf8'))
wanted={t['handle'] for r in records.values() for t in r['texts'] if t['field']=='DisplayName'}
for _,b in read(data/'Localization/English.pak',lambda n:n=='Localization/English/english.loca'):
    start=struct.unpack_from('<I',b,8)[0]
    for h,_,size in struct.iter_unpack('<64sHI',b[12:start]):
        handle=h.rstrip(b'\0').decode()
        if handle in wanted: texts[handle]=b[start:start+size].rstrip(b'\0').decode()
        start+=size
(root/'data/assets.json').write_text(json.dumps(dict(icons=icons,itemIcons=itemIcons,texts=texts),ensure_ascii=False),encoding='utf8')
print('UVs',len(icons),'template icons',len(itemIcons),'English names',len(texts))
