# SN Capture Memories website

Open `index.html` (or upload the whole folder to any hosting).

## Add your real photos (most important)
1. Put originals in `photos-original/` named by category + number:
   `wedding-1.jpg … wedding-8.jpg`, same for `prewedding`, `engagement`, `maternity`, `baby`, `birthday`,
   `corporate`, `commercial`, `product`, `fashion`, `event`, `drone`.
   Hero/ring image per category: `wedding-hero.jpg`, `corporate-hero.jpg`, etc. (the circle on the homepage uses these).
   Optional page-specific photos: `<service-slug>-1.jpg`, e.g. `wedding-photography-1.jpg`.
2. Run `python3 tools/optimize-photos.py` (creates JPG/WebP/AVIF + manifest). Upload `assets/photos/`.

## Edit settings: `assets/js/config.js`
Social links, YouTube/Vimeo video links, real client reviews, stories.

## Before launch
- Change the domain in `tools/data.js` (BIZ.domain), then run `node tools/build.js` to refresh canonical tags and sitemap.
