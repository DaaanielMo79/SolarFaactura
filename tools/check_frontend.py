from pathlib import Path
import re

root = Path('app/src/main/assets')
html = (root / 'index.html').read_text(encoding='utf-8')
# Scripts externos del propio paquete (vendor + app) y, por compatibilidad, bloques inline.
srcs = re.findall(r'<script\s+src="([^"]+)"', html, re.I)
blocks = [(root / s).read_text(encoding='utf-8') for s in srcs]
blocks += re.findall(r'<script(?:\s[^>]*)?>([\s\S]*?)</script>', html, re.I)
if not blocks:
    raise SystemExit('No se encontraron bloques JavaScript')
Path('/tmp/solarfactura-inline.js').write_text('\n'.join(blocks), encoding='utf-8')
print(f'JavaScript extraído correctamente: {len(blocks)} bloques ({", ".join(srcs)})')
