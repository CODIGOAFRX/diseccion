"""Descarga las láminas elegidas y las deja en WebP (800 y 1600 px de lado mayor) en app/media.

Uso: python pipeline/descargar.py <carpeta-con-los-json-del-archivo> <carpeta-de-trabajo>
Los JSON son las galerías de pdimagearchive.org (api/galleries/rollup/...) guardadas tal cual.
Escribe app/media/laminas.json con medidas, archivos y créditos de cada lámina.
"""
import glob, io, json, os, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from seleccion import SEL

fuente, trabajo = sys.argv[1], sys.argv[2]
repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
media = os.path.join(repo, 'app', 'media')
os.makedirs(os.path.join(trabajo, 'raw'), exist_ok=True)

todas = {}
for f in glob.glob(os.path.join(fuente, '*.json')):
    for x in json.load(open(f, encoding='utf-8')):
        todas[x['uuid']] = x
por_prefijo = {u[:8]: x for u, x in todas.items()}

UA = {'User-Agent': 'Mozilla/5.0 (proyecto de portfolio)'}
TAMANOS = (800, 1600)


def bajar(item):
    clave, pref = item
    x = por_prefijo[pref]
    raw = os.path.join(trabajo, 'raw', clave + '.jpg')
    if not os.path.exists(raw):
        ancho = '?width=2000' if max(x['width'], x['height']) > 2000 else ''
        url = 'https://images.pdimagearchive.org' + urllib.parse.quote(x['src']) + ancho
        open(raw, 'wb').write(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read())
    im = Image.open(raw).convert('RGB')
    archivos = []
    for t in TAMANOS:
        c = im.copy()
        c.thumbnail((t, t), Image.LANCZOS)
        nombre = f'{clave}-{t}.webp'
        c.save(os.path.join(media, nombre), 'WEBP', quality=78, method=6)
        archivos.append({'archivo': nombre, 'ancho': c.width, 'alto': c.height})
        if max(im.size) <= t:
            break
    artistas = ', '.join(a.get('label') or '' for a in x.get('artists', []) if isinstance(a, dict))
    return clave, {
        'titulo': (x.get('title') or '').strip(),
        'autor': artistas or 'Anónimo',
        'fecha': x.get('displayDate') or '',
        'obra': x.get('encompassingWork') or '',
        'ficha': f"https://pdimagearchive.org/images/{x['uuid']}/",
        'archivos': archivos,
    }


with ThreadPoolExecutor(6) as ex:
    datos = dict(ex.map(bajar, SEL.items()))
json.dump({k: datos[k] for k in SEL}, open(os.path.join(media, 'laminas.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)
print(len(datos), 'láminas')
