"""Put your original photos in  photos-original/  named like  wedding-1.jpg, corporate-3.jpg ...
Run:  python3 tools/optimize-photos.py
Creates optimized JPG + WebP (+ AVIF if supported) in assets/photos/ and updates manifest.json.
Needs:  pip install pillow   (optional for AVIF: pip install pillow-avif-plugin)"""
import os, json, glob
from PIL import Image
try:
    import pillow_avif  # noqa
except Exception:
    pass
SRC, OUT = 'photos-original', 'assets/photos'
os.makedirs(OUT, exist_ok=True)
manifest = {}
for f in sorted(glob.glob(os.path.join(SRC, '*'))):
    base, ext = os.path.splitext(os.path.basename(f))
    if ext.lower() not in ('.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff'): continue
    im = Image.open(f).convert('RGB'); im.thumbnail((2000, 2000))
    fmts = []
    for fmt, kw in (('jpg', dict(quality=84, optimize=True, progressive=True)), ('webp', dict(quality=80)), ('avif', dict(quality=55))):
        try:
            im.save(os.path.join(OUT, f'{base}.{fmt}'), {'jpg': 'JPEG'}.get(fmt, fmt.upper()), **kw); fmts.append(fmt)
        except Exception:
            pass
    manifest[base] = fmts; print('ok', base, fmts)
json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
