/* Static site generator for SN Capture Memories.
   Run:  node tools/build.js      (from the site folder) */
const fs = require('fs'), path = require('path');
const {BIZ, S, P} = require('./data.js');
const OUT = path.join(__dirname, '..');
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const bySlug = Object.fromEntries(S.map(s => [s.slug, s]));
const pBySlug = Object.fromEntries(P.map(s => [s.slug, s]));
const written = [];

/* ---------- icons ---------- */
const I = {
 wa:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3C8.84 3 3 8.8 3 15.93c0 2.28.6 4.5 1.74 6.46L3 29l6.78-1.7a13.1 13.1 0 0 0 6.26 1.6C23.2 28.9 29 23.1 29 15.97 29 8.8 23.2 3 16.04 3zm0 23.7c-1.95 0-3.86-.52-5.52-1.5l-.4-.23-4.02 1 1.07-3.9-.26-.4a10.6 10.6 0 0 1-1.63-5.63c0-5.86 4.8-10.63 10.7-10.63 5.9 0 10.7 4.77 10.7 10.63 0 5.87-4.8 10.66-10.64 10.66zm5.86-7.96c-.32-.16-1.9-.93-2.2-1.04-.3-.1-.5-.16-.72.16-.22.32-.83 1.04-1.02 1.26-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.6-1.6-.96-.85-1.6-1.9-1.8-2.22-.18-.32-.02-.5.14-.66.15-.14.32-.37.48-.55.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.55-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.53-.72-.54h-.6c-.2 0-.55.08-.84.4-.3.32-1.1 1.07-1.1 2.62 0 1.54 1.13 3.03 1.28 3.24.16.21 2.2 3.5 5.4 4.9.76.33 1.36.52 1.82.67.77.24 1.46.2 2.01.12.61-.09 1.9-.78 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.14-.3-.22-.62-.38z"/></svg>',
 tel:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
 telS:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
 mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/></svg>',
 pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/></svg>',
 ig:'<svg viewBox="0 0 24 24"><path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.3-3.3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z"/></svg>',
 fb:'<svg viewBox="0 0 24 24"><path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.95.4-1.7 1.8-1.7h1.6V3.8A19 19 0 0 0 14.5 3.7c-2.6 0-4.3 1.6-4.3 4.4v2.4H7.4v3.3h2.8V22z"/></svg>',
 yt:'<svg viewBox="0 0 24 24"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.3 5 12 5 12 5s-6.3 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.76 2 12 2 12s0 3.24.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.7 19 12 19 12 19s6.3 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.4-4.8zM10 15V9l5.2 3z"/></svg>',
 play:'<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z"/></svg>',
 cam:'<svg viewBox="0 0 40 40"><path d="M5 13h6l2.5-4h13L29 13h6v19H5z"/><circle cx="20" cy="22" r="6"/></svg>',
 arr:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>',
 tick:'<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
};
const whyIcons = [
 '<svg viewBox="0 0 32 32"><circle cx="16" cy="12" r="5"/><path d="M5 28c1-6 5-9 11-9s10 3 11 9"/></svg>',
 '<svg viewBox="0 0 32 32"><rect x="3" y="8" width="26" height="18" rx="2"/><circle cx="16" cy="17" r="5"/><path d="M11 8l2-3h6l2 3"/></svg>',
 '<svg viewBox="0 0 32 32"><path d="M4 16h5l3-8 5 16 3-8h8"/></svg>',
 '<svg viewBox="0 0 32 32"><path d="M16 3l3.5 8 8.5.8-6.4 5.7 1.9 8.5L16 21.7 8.5 26l1.9-8.5L4 11.8 12.5 11z"/></svg>',
 '<svg viewBox="0 0 32 32"><rect x="4" y="5" width="24" height="22" rx="2"/><path d="M4 12h24M10 5v4M22 5v4"/></svg>',
 '<svg viewBox="0 0 32 32"><path d="M16 28s-11-7-11-15a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 8-11 15-11 15z"/></svg>'
];

/* ---------- helpers ---------- */
function photo(keys, alt, label, cls = '', attrs = '') {
  return `<div class="photo ${cls}" data-ph="${keys.join('|')}" data-alt="${esc(alt)}" ${attrs}><div class="ph">${I.cam}<span>${esc(label)}</span></div></div>`;
}
const catKeys = (slug, cat, n) => [`${slug}-${n}`, `${cat}-${((n - 1) % 8) + 1}`];
const waLink = msg => `${BIZ.waUrl}?text=${encodeURIComponent(msg)}`;
const btnWA = (msg, label = 'WhatsApp Us') => `<a class="btn wa" href="${waLink(msg)}" target="_blank" rel="noopener">${I.wa}${label}</a>`;
const btnCall = (label = 'Call Now') => `<a class="btn" href="${BIZ.callUrl}">${I.telS.replace('<svg','<svg style="stroke:currentColor;fill:none"')}${label}</a>`;

function schemaOrg(root) {
  return {
    '@context': 'https://schema.org', '@type': ['Organization', 'LocalBusiness', 'Photographer'],
    '@id': BIZ.domain + '/#business', name: BIZ.name, slogan: BIZ.tagline, url: BIZ.domain + '/',
    logo: BIZ.domain + '/assets/img/logo.png', image: BIZ.domain + '/assets/img/logo.png',
    telephone: BIZ.call.replace(/\s/g, ''), email: BIZ.email,
    contactPoint: [
      {'@type': 'ContactPoint', telephone: '+918377839087', contactType: 'customer service', areaServed: 'IN', availableLanguage: ['English', 'Hindi']},
      {'@type': 'ContactPoint', telephone: '+917808911214', contactType: 'sales', contactOption: 'WhatsApp', areaServed: 'IN'}],
    address: {'@type': 'PostalAddress', addressLocality: 'Noida, Sector 93', addressRegion: 'Uttar Pradesh', addressCountry: 'IN'},
    areaServed: ['Noida', 'Delhi NCR', 'India']
  };
}
const ld = o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
function crumbLD(list) {
  return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map((c, i) => ({'@type': 'ListItem', position: i + 1, name: c[0], item: BIZ.domain + '/' + c[1]}))};
}

function head({title, desc, file, root, extra = '', img}) {
  const url = BIZ.domain + '/' + file;
  const ogimg = BIZ.domain + '/assets/img/' + (img || 'logo.png');
  return `<!doctype html>
<html lang="en" data-root="${root}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#080808">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BIZ.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogimg}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${root}assets/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${root}assets/css/style.css">
${extra}
</head>`;
}

function header(root, active) {
  const mk = a => (a === active ? ' class="on"' : '');
  const list = g => S.filter(s => s.g === g).map(s => `<li><a href="${root}services/${s.slug}.html">${esc(s.name)}</a></li>`).join('');
  return `<header class="hdr"><div class="wrap">
<a class="brand" href="${root}index.html" aria-label="${BIZ.name} home"><img src="${root}assets/img/logo-mark.webp" alt="SN Capture Memories logo" width="90" height="42"><span class="bt">SN Capture<br>Memories</span></a>
<button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
<ul class="nav">
<li${mk('home')}><a href="${root}index.html">Home</a></li>
<li${mk('about')}><a href="${root}about-us.html">About Us</a></li>
<li class="has-mega${active === 'services' ? ' on' : ''}"><button type="button" aria-haspopup="true">Services <i class="car"></i></button>
 <div class="mega"><div class="wrap mega-grid">
  <div><h4>Photography</h4><ul class="two">${list('photo')}</ul></div>
  <div><h4>Cinematography</h4><ul>${list('film')}</ul></div>
  <div class="mega-feat"><h3>Not sure what you need?</h3><p>Tell us about your event and we will suggest the right coverage.</p><div><a class="btn" href="${root}services.html">All Services</a></div></div>
 </div></div></li>
<li${mk('portfolio')}><a href="${root}portfolio.html">Portfolio</a></li>
<li${mk('films')}><a href="${root}films.html">Films</a></li>
<li${mk('stories')}><a href="${root}our-stories.html">Our Stories</a></li>
<li${mk('contact')}><a href="${root}contact.html">Contact</a></li>
<li class="mnav-only"><a class="btn solid" href="${root}contact.html#book" style="margin-top:20px;justify-content:center">Book Your Shoot</a></li>
</ul>
<a class="btn solid cta" href="${root}contact.html#book">Book Your Shoot</a>
</div></header>`;
}

function footer(root) {
  return `<footer class="ftr"><div class="wrap"><div class="fgrid">
<div><img class="fl" src="${root}assets/img/logo.webp" alt="${BIZ.name}" width="210" height="125" loading="lazy"><p>Premium wedding, corporate and commercial photography and cinematography.</p>
<div class="soc"><a data-social="instagram" href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram">${I.ig}</a><a data-social="facebook" href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook">${I.fb}</a><a data-social="youtube" href="https://www.youtube.com/" target="_blank" rel="noopener" aria-label="YouTube">${I.yt}</a></div></div>
<div><h5>Quick Links</h5><ul><li><a href="${root}index.html">Home</a></li><li><a href="${root}about-us.html">About Us</a></li><li><a href="${root}services.html">Services</a></li><li><a href="${root}portfolio.html">Portfolio</a></li><li><a href="${root}films.html">Films</a></li><li><a href="${root}contact.html">Contact</a></li></ul></div>
<div><h5>Contact Details</h5><ul>
<li><span class="lbl">WhatsApp</span><a href="${BIZ.waUrl}" target="_blank" rel="noopener">${BIZ.wa}</a></li>
<li><span class="lbl">Calling</span><a href="${BIZ.callUrl}">${BIZ.call}</a></li>
<li><span class="lbl">Email</span><a href="${BIZ.emailUrl}">${BIZ.email}</a></li>
<li><span class="lbl">Address</span><p>${BIZ.address}</p></li></ul></div>
<div><h5>Photography</h5><ul>${['wedding-photography', 'pre-wedding-photography', 'corporate-photography', 'fashion-photography'].map(s => `<li><a href="${root}services/${s}.html">${bySlug[s].name}</a></li>`).join('')}</ul><h5 style="margin-top:26px">Films</h5><ul>${['wedding-cinematography', 'corporate-films'].map(s => `<li><a href="${root}services/${s}.html">${bySlug[s].name}</a></li>`).join('')}</ul></div>
</div>
<div class="copy"><span>&copy; <span id="yr">2026</span> ${BIZ.upper}. All rights reserved.</span><span>${BIZ.tagline}</span></div></div></footer>
<div class="fab"><a class="tel" href="${BIZ.callUrl}" aria-label="Call Now">${I.tel}</a><a class="wa" href="${waLink('Hi SN Capture Memories, I would like to enquire about your services.')}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${I.wa}</a></div>
<script>document.getElementById('yr').textContent=new Date().getFullYear()</script>
<script src="${root}assets/js/config.js"></script>
<script src="${root}assets/js/main.js"></script>`;
}

function page({file, title, desc, active, body, schema = [], root = '', bodyClass = '', img}) {
  const html = head({title, desc, file, root, img, extra: schema.map(ld).join('\n')}) +
    `\n<body class="${bodyClass}">\n${header(root, active)}\n<main id="main">\n${body}\n</main>\n${footer(root)}\n</body>\n</html>\n`;
  const fp = path.join(OUT, file);
  fs.mkdirSync(path.dirname(fp), {recursive: true});
  fs.writeFileSync(fp, html);
  written.push(file);
}

/* ---------- shared sections ---------- */
const bookHref = (root, slug) => `${root}contact.html${slug ? '?service=' + slug : ''}#book`;
const sechead = (eyebrow, h, lead, center) => `<div class="sechead rv${center ? ' center' : ''}"><span class="eyebrow">${eyebrow}</span><h2>${h}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}</div>`;

function whyUs() {
  const w = [['Professional Team', 'Trained photographers and filmmakers who plan every shoot.'], ['Modern Equipment', 'Current cameras, lenses, lighting and stabilisers.'], ['Artistic Storytelling', 'Frames chosen for emotion and meaning, not just coverage.'], ['Professional Editing', 'Careful colour, retouching and sound, by hand.'], ['On-Time Delivery', 'Clear timelines agreed upfront, so you always know what to expect.'], ['Client-Focused Approach', 'We listen first and shape the shoot around your vision.']];
  return `<div class="why rv">${w.map((x, i) => `<div><svg viewBox="0 0 32 32">${whyIcons[i].replace(/<\/?svg[^>]*>/g, '')}</svg><h4>${x[0]}</h4><p>${x[1]}</p></div>`).join('')}</div>`;
}
function testi(slug, root) {
  return `<div data-testi="${slug || ''}"><div class="testi rv"><p class="q">Your story could be the next one we tell.</p><p class="lead" style="margin:0 auto 26px">Kind words from our clients will appear here. Talk to us about your date and let us create something you will love.</p>${btnWA('Hi SN Capture Memories, I would like to plan a shoot.', 'Start a Conversation')}</div></div>`;
}
function faqBlock(faq) {
  return `<div class="faq rv">${faq.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>`;
}
function ctaBand(root, slug, title) {
  const msg = `Hi SN Capture Memories, I would like to book ${title || 'a shoot'}.`;
  return `<section class="cta-band"><div class="wrap rv"><span class="eyebrow">Let’s Create Together</span><h2>${title ? `Ready to book ${esc(title)}?` : 'Let’s create your memories'}</h2><p class="lead">Share your date and location. We will reply on WhatsApp with availability and the next steps.</p><div class="btn-row"><a class="btn solid" href="${bookHref(root, slug)}">Book Your Shoot</a>${btnWA(msg)}${btnCall()}</div></div></section>`;
}
function related(list, root) {
  return `<div class="rel">${list.map(sl => { const s = bySlug[sl]; return `<a href="${root}services/${s.slug}.html" class="zoom rv">${photo(catKeys(s.slug, s.cat, 2), s.name + ' by SN Capture Memories', s.name)}<div class="rt"><small>${s.g === 'film' ? 'Cinematography' : 'Photography'}</small><h3>${esc(s.name)}</h3><span>View Service →</span></div></a>`; }).join('')}</div>`;
}
function videoShowcase(slug, cat, title, root) {
  const v = n => `<div class="v rv" data-video="${slug}-${n}" data-label="${esc(title)} film ${n}">${photo(catKeys(slug + '-film', cat, n + 3), title + ' video preview', 'Film ' + n)}<div class="vplay"><i>${I.play}</i></div><span class="vt">${esc(title)} · Film ${n}</span></div>`;
  return `<div class="vids" data-lb>${v(1)}${v(2)}${v(3)}</div>`;
}

/* ---------- gallery variants ---------- */
function gallery(variant, slug, cat, title, n = 8) {
  const items = Array.from({length: n}, (_, i) => i + 1);
  const ratios = ['ratio-p', 'ratio-l', 'ratio-s', 'ratio-t', 'ratio-l', 'ratio-p', 'ratio-s', 'ratio-l'];
  const g = (i, cls = '') => `<a class="g rv ${cls}" href="#" data-label="${esc(title)} ${i}">${photo(catKeys(slug, cat, i), title + ' gallery image ' + i + ' – SN Capture Memories', title + ' ' + i)}<span class="gl">${esc(title)}</span></a>`;
  if (variant === 'masonry') return `<div class="masonry" data-lb>${items.map(i => g(i, ratios[i - 1])).join('')}</div>`;
  if (variant === 'strip') return `<div class="gstrip" data-lb>${items.map(i => g(i)).join('')}</div>`;
  if (variant === 'mosaic') return `<div class="gmos" data-lb>${items.slice(0, 6).map(i => g(i)).join('')}</div>`;
  return `<div class="ggrid" data-lb>${items.map(i => g(i)).join('')}</div>`;
}

/* ---------- feature variants ---------- */
function features(variant, pts) {
  if (variant === 'numbered') return `<div class="numlist">${pts.map((p, i) => `<div class="it rv"><span class="num">0${i + 1}</span><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></div>`).join('')}</div>`;
  if (variant === 'list') return `<div class="plist">${pts.map(p => `<div class="li rv"><div><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></div></div>`).join('')}</div>`;
  return `<div class="cards4">${pts.map((p, i) => `<div class="card rv" style="--d:${i * .08}s"><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></div>`).join('')}</div>`;
}

/* ---------- service hero variants ---------- */
function serviceHero(s, root) {
  const crumb = `<nav class="crumb" aria-label="Breadcrumb"><a href="${root}index.html">Home</a><i>/</i><a href="${root}services.html">Services</a><i>/</i><span>${esc(s.name)}</span></nav>`;
  const msg = `Hi SN Capture Memories, I would like to enquire about ${s.name}.`;
  const btns = `<div class="btn-row"><a class="btn solid" href="${bookHref(root, s.slug)}">Book This Service</a>${btnWA(msg)}${btnCall()}</div>`;
  const key = n => catKeys(s.slug, s.cat, n);
  const alt = s.name + ' – SN Capture Memories, Noida';
  const kicker = s.g === 'film' ? 'Cinematography' : 'Photography';
  switch (s.hero) {
    case 'split': return `<section class="wrap h-split"><div>${crumb}<span class="eyebrow">${kicker}</span><h1><span class="mask"><span>${esc(s.name)}</span></span></h1><p class="line" style="font:italic 400 1.5rem/1.4 var(--serif);color:var(--gold);margin:20px 0 32px">${esc(s.line)}</p>${btns}</div><div class="frame rv r">${photo(key(1), alt, s.name, '', 'data-eager')}</div></section>`;
    case 'arch': return `<section class="wrap h-arch${s.slug.length % 2 ? ' rev' : ''}"><div>${crumb}<span class="eyebrow">${kicker}</span><h1><span class="mask"><span>${esc(s.name)}</span></span></h1><p class="line" style="font:italic 400 1.5rem/1.4 var(--serif);color:var(--gold);margin:20px 0 32px">${esc(s.line)}</p>${btns}</div><div class="arch rv">${photo(key(1), alt, s.name, '', 'data-eager')}</div></section>`;
    case 'editorial': return `<section class="wrap h-ed">${crumb}<div class="big">${esc(s.name.split(' ')[0])}</div><div class="trio">${photo(key(1), alt, s.name, 'rv', 'data-eager')}${photo(key(2), alt + ' portrait', s.name, 'rv', 'data-eager')}${photo(key(3), alt + ' detail', s.name, 'rv', 'data-eager')}</div><div class="cap"><div><span class="eyebrow">${kicker}</span><h1 style="font-size:clamp(2rem,4vw,3.4rem)">${esc(s.name)}</h1></div><div><p class="line" style="font:italic 400 1.4rem/1.4 var(--serif);color:var(--gold);margin-bottom:24px">${esc(s.line)}</p>${btns}</div></div></section>`;
    case 'film': return `<section class="h-film"><div class="scope" data-lb><div class="photo par" data-ph="${key(1).join('|')}" data-alt="${esc(alt)}" data-eager data-par data-parallax="0.08"><div class="ph">${I.cam}<span>${esc(s.name)} – hero frame</span></div></div><button class="play v" data-video="hero-${s.slug}" data-label="${esc(s.name)} – showreel" aria-label="Play ${esc(s.name)} film">${I.play}</button><div class="meta">Scene 01 · ${esc(s.name)}<br>2.39 : 1</div></div><div class="wrap cap"><div>${crumb}<span class="rec">REC · ${kicker}</span><h1 style="font-size:clamp(2.2rem,4.6vw,4rem)"><span class="mask"><span>${esc(s.name)}</span></span></h1></div><div><p class="line" style="font:italic 400 1.4rem/1.4 var(--serif);color:var(--gold);margin-bottom:24px">${esc(s.line)}</p>${btns}</div></div></section>`;
    default: return `<section class="ph-hero h-full"><div class="bg">${photo(key(1), alt, s.name, '', 'data-eager data-parallax="0.1"').replace('class="photo "', 'class="photo par" style="position:absolute;inset:0"')}</div><div class="wrap">${crumb}<span class="eyebrow">${kicker}</span><h1><span class="mask"><span>${esc(s.name)}</span></span></h1><p class="line">${esc(s.line)}</p>${btns}</div></section>`;
  }
}

/* ======================= HOME ======================= */
function ringSVG(root) {
  const cats = [['Wedding', 'wedding', 'wedding-photography'], ['Pre-Wedding', 'prewedding', 'pre-wedding-photography'], ['Corporate', 'corporate', 'corporate-photography'], ['Fashion', 'fashion', 'fashion-photography'], ['Birthday', 'birthday', 'birthday-photography'], ['Commercial', 'commercial', 'commercial-photography'], ['Event', 'event', 'event-photography']];
  const cx = 300, cy = 300, R = 292, r = 188, n = cats.length, gapDeg = 2.6;
  const pt = (rad, a) => [cx + rad * Math.cos(a * Math.PI / 180), cy + rad * Math.sin(a * Math.PI / 180)];
  let defs = '<linearGradient id="segg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a2a28"/><stop offset="1" stop-color="#150d0c"/></linearGradient>', segs = '';
  cats.forEach((c, i) => {
    const a0 = -90 + i * 360 / n + gapDeg / 2, a1 = -90 + (i + 1) * 360 / n - gapDeg / 2, am = (a0 + a1) / 2;
    const [x0, y0] = pt(R, a0), [x1, y1] = pt(R, a1), [x2, y2] = pt(r, a1), [x3, y3] = pt(r, a0);
    const d = `M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r} ${r} 0 0 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`;
    let xs = [], ys = []; for (let a = a0; a <= a1; a += 2) { [R, r].forEach(rad => { const p = pt(rad, a); xs.push(p[0]); ys.push(p[1]); }); }
    const bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
    const [lx, ly] = pt((R + r) / 2, am);
    defs += `<clipPath id="cp${i}"><path d="${d}"/></clipPath>`;
    const s = bySlug[c[2]];
    segs += `<a href="${root}services/${c[2]}.html" aria-label="${s.name}"><g class="seg" style="--i:${i}" data-name="${s.name}" tabindex="0"><path class="fill" d="${d}"/><g clip-path="url(#cp${i})"><image data-ph="${c[1]}-hero|${c[1]}-1" x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" preserveAspectRatio="xMidYMid slice"/></g><text class="lab" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${c[0]}</text><path class="rim" d="${d}"/></g></a>`;
  });
  return `<svg class="ring" viewBox="0 0 600 600" role="group" aria-label="Photography categories"><defs>${defs}</defs>${segs}</svg>`;
}

function home() {
  const root = '';
  const cards = [['Photography', 'wedding-photography', 'wedding', 'Weddings, portraits and milestones, beautifully told.'], ['Cinematography', 'wedding-cinematography', 'wedding', 'Cinematic films with movement, sound and emotion.'], ['Videography', 'event-videography', 'event', 'Events and stages captured from every angle.'], ['Drone Shoots', 'drone-photography', 'drone', 'Aerial views that reveal scale and setting.'], ['Wedding Films', 'wedding-highlight-films', 'wedding', 'Your day distilled into a film you will replay.'], ['Corporate Films', 'corporate-films', 'corporate', 'Brand stories told with clarity and confidence.'], ['Commercial Productions', 'commercial-video-production', 'commercial', 'Ads and campaigns from idea to final cut.'], ['Event Coverage', 'event-photography', 'event', 'Every guest and highlight, handled quietly.'], ['Product Shoots', 'product-photography', 'product', 'Clean, detailed images that help products sell.']];
  const body = `
<div class="splash" aria-hidden="true"></div><a href="#" class="skip" onclick="return false">Skip intro</a>
<section class="hero" data-intro>
 <div class="wrap hero-grid">
  <div class="ringbox">${ringSVG(root)}
   <div class="ring-center"><img src="assets/img/logo-mark.webp" alt="SN Capture Memories – Every Frame Tells a Story" width="600" height="276"><div class="wm">SN CAPTURE MEMORIES</div><div class="tagline">${BIZ.tagline}</div><div class="ring-cap" data-def="Explore a category"></div></div>
  </div>
  <div class="hero-copy">
   <span class="eyebrow">Photography &amp; Cinematography · Noida</span>
   <h1>We don’t just capture moments, <em>we create memories.</em></h1>
   <p class="lead">From timeless weddings to powerful corporate stories, we transform your special moments into extraordinary visual experiences.</p>
   <div class="btn-row"><a class="btn solid" href="portfolio.html">Explore Our Work</a><a class="btn" href="contact.html#book">Book Your Shoot</a></div>
   <div class="hero-meta"><div><span>WhatsApp</span><a href="${BIZ.waUrl}" target="_blank" rel="noopener">${BIZ.wa}</a></div><div><span>Call</span><a href="${BIZ.callUrl}">${BIZ.call}</a></div></div>
  </div>
 </div>
</section>
<div class="marq" aria-hidden="true"><div>${[...S, ...S].map(s => `<span>${esc(s.name)}</span>`).join('')}</div></div>

<section class="sec"><div class="wrap split2">
 <div class="rv l">${photo(['about-1', 'wedding-1'], 'SN Capture Memories photographer at work', 'Our story')}</div>
 <div class="rv r"><span class="eyebrow">About Us</span><h2>Behind every frame, there’s a story.</h2><p class="lead" style="margin:22px 0 30px">At SN Capture Memories, we believe every moment has a story worth preserving. From beautiful wedding celebrations to professional corporate productions, our passion is creating timeless photographs and cinematic films that people cherish forever.</p><a class="btn" href="about-us.html">Know More About Us</a></div>
</div></section>

<section class="sec alt"><div class="wrap">${sechead('Our Services', 'Photography, films and everything in between', 'Choose a service to see its own page with galleries, films, FAQs and booking.')}
<div class="svc-grid">${cards.map((c, i) => `<a class="svc zoom rv" style="--d:${(i % 3) * .08}s" href="services/${c[1]}.html">${photo(catKeys(c[1], c[2], 3), c[0] + ' by SN Capture Memories', c[0])}<span class="arr">${I.arr}</span><div class="st"><small>Service ${String(i + 1).padStart(2, '0')}</small><h3>${c[0]}</h3><p>${c[3]}</p></div></a>`).join('')}</div>
<div class="center rv" style="margin-top:50px"><a class="btn" href="services.html">View All 22 Services</a></div></div></section>

<section class="sec"><div class="wrap">${sechead('Portfolio', 'Selected work, by category', 'Explore galleries and film previews for every kind of celebration and brand.')}
<div class="svc-grid">${P.map((p, i) => `<a class="svc zoom rv" style="--d:${(i % 4) * .07}s" href="portfolio/${p.slug}.html">${photo([`${p.cat}-hero`, `${p.cat}-1`], p.name + ' photography portfolio', p.name)}<span class="arr">${I.arr}</span><div class="st"><small>Portfolio</small><h3>${p.name}</h3><p>${esc(p.line)}</p></div></a>`).join('')}</div></div></section>

<section class="sec alt"><div class="wrap">${sechead('How We Work', 'From first message to final frame', '', true)}
<div class="steps rv"><div><h3>Meet</h3><p>Share your date, location and ideas on WhatsApp or a call.</p></div><div><h3>Plan</h3><p>We agree on coverage, timings and a shot list with you.</p></div><div><h3>Capture</h3><p>Calm, attentive coverage on the day, with minimal fuss.</p></div><div><h3>Craft</h3><p>Careful editing, colour and sound by our in-house team.</p></div><div><h3>Deliver</h3><p>Your photos and films delivered in the formats you need.</p></div></div></div></section>

<section class="sec"><div class="wrap">${sechead('Why Choose Us', 'A studio built around your story', '', true)}${whyUs()}</div></section>
<section class="sec alt"><div class="wrap">${sechead('Client Words', 'What clients say', '', true)}${testi('', root)}</div></section>
${ctaBand(root, '', '')}`;
  page({
    file: 'index.html', root, active: 'home', body, bodyClass: 'home',
    title: 'SN Capture Memories | Wedding Photography & Cinematography in Noida',
    desc: 'SN Capture Memories is a premium photography and cinematography studio in Noida Sector 93. Wedding, pre-wedding, corporate, fashion, commercial and event photography and films.',
    schema: [schemaOrg(root), {'@context': 'https://schema.org', '@type': 'WebSite', name: BIZ.name, url: BIZ.domain + '/'}]
  });
}

/* ======================= SERVICE PAGES ======================= */
function servicePage(s, idx) {
  const root = '../', title = s.name;
  const intro = `<section class="sec"><div class="wrap intro"><div class="rv l"><span class="eyebrow">About This Service</span><p class="quote">${esc(s.line)}</p><div class="btn-row" style="margin-top:30px">${btnWA('Hi SN Capture Memories, I would like to enquire about ' + s.name + '.')}${btnCall()}</div></div><div class="rv r"><h2 style="margin-bottom:22px">${esc(s.name)} in Noida &amp; Delhi NCR</h2><p>${esc(s.intro)}</p></div></div></section>`;
  const feat = `<section class="sec alt"><div class="wrap">${sechead('What You Get', 'Designed around your ' + (s.g === 'film' ? 'film' : 'shoot'), '')}${features(s.feat, s.pts)}</div></section>`;
  const featured = `<section class="sec"><div class="wrap">${sechead('Featured Portfolio', 'Selected ' + s.name.toLowerCase() + ' work', 'A few frames that show our approach.')}<div class="${['masonry', 'gmos', 'ggrid'][idx % 3] === 'masonry' ? 'ggrid' : 'ggrid'}" data-lb style="grid-template-columns:repeat(auto-fit,minmax(${idx % 2 ? 320 : 280}px,1fr))">${[1, 2, 3].map(i => `<a class="g rv" href="#" data-label="Featured ${i}" style="--d:${i * .1}s">${photo(catKeys(s.slug, s.cat, i + 3), s.name + ' featured work ' + i, 'Featured ' + i, idx % 2 ? 'ratio-l' : '')}<span class="gl">${esc(s.name)}</span></a>`).join('')}</div></div></section>`;
  const gal = `<section class="sec alt"><div class="wrap">${sechead('Image Gallery', s.name + ' gallery', 'Tap any image to view it full screen.')}${gallery(s.gal, s.slug, s.cat, s.name)}</div></section>`;
  const vid = `<section class="sec"><div class="wrap">${sechead('Cinematic Showcase', 'Watch our ' + (s.g === 'film' ? 'films' : 'story-led reels'), '')}${videoShowcase(s.slug, s.cat, s.name, root)}</div></section>`;
  const why = `<section class="sec alt"><div class="wrap">${sechead('Why Choose Us', 'Why clients choose SN Capture Memories', '')}${whyUs()}</div></section>`;
  const tst = `<section class="sec"><div class="wrap">${sechead('Client Testimonials', 'In our clients’ words', '', true)}${testi(s.slug, root)}</div></section>`;
  const faqs = `<section class="sec alt"><div class="wrap">${sechead('FAQs', 'Questions we are often asked', '', true)}${faqBlock(s.faq)}</div></section>`;
  const rel = `<section class="sec"><div class="wrap">${sechead('Related Services', 'You may also like', '')}${related(s.rel, root)}</div></section>`;
  // vary section order per page
  const order = (idx % 3 === 0) ? [intro, feat, featured, gal, vid, why, tst, faqs, rel]
              : (idx % 3 === 1) ? [intro, featured, vid, feat, gal, why, tst, faqs, rel]
              : [intro, vid, feat, gal, featured, why, tst, faqs, rel];
  const body = serviceHero(s, root) + order.join('\n') + ctaBand(root, s.slug, s.name);
  const url = `services/${s.slug}.html`;
  page({
    file: url, root, active: 'services', body,
    title: `${s.name} in Noida | SN Capture Memories`,
    desc: `${s.name} by SN Capture Memories, Noida Sector 93. ${s.line} Book on WhatsApp ${BIZ.wa} or call ${BIZ.call}.`,
    schema: [{'@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.name, description: s.intro, url: BIZ.domain + '/' + url, areaServed: ['Noida', 'Delhi NCR', 'India'], provider: {'@type': 'LocalBusiness', name: BIZ.name, telephone: '+918377839087', email: BIZ.email, address: {'@type': 'PostalAddress', addressLocality: 'Noida, Sector 93', addressRegion: 'Uttar Pradesh', addressCountry: 'IN'}}},
      crumbLD([['Home', 'index.html'], ['Services', 'services.html'], [s.name, url]]),
      {'@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faq.map(f => ({'@type': 'Question', name: f[0], acceptedAnswer: {'@type': 'Answer', text: f[1]}}))}]
  });
}

/* ======================= SERVICES INDEX ======================= */
function servicesIndex() {
  const root = '';
  const grid = g => `<div class="svc-grid">${S.filter(s => s.g === g).map((s, i) => `<a class="svc zoom rv" style="--d:${(i % 3) * .08}s" href="services/${s.slug}.html">${photo(catKeys(s.slug, s.cat, 1), s.name + ' by SN Capture Memories', s.name)}<span class="arr">${I.arr}</span><div class="st"><small>${g === 'film' ? 'Cinematography' : 'Photography'}</small><h3>${esc(s.name)}</h3><p>${esc(s.line)}</p></div></a>`).join('')}</div>`;
  const body = innerHero(root, 'Services', 'Every service has its own page', 'Photography and cinematography for weddings, brands, families and events.', 'services', ['Home|index.html', 'Services']) +
    `<section class="sec"><div class="wrap"><div class="group-title"><h3>Photography</h3></div>${grid('photo')}<div class="group-title"><h3>Cinematography</h3></div>${grid('film')}</div></section>` + ctaBand(root, '', '');
  page({file: 'services.html', root, active: 'services', body, title: 'Photography & Cinematography Services in Noida | SN Capture Memories', desc: 'Explore all 22 photography and cinematography services by SN Capture Memories in Noida: weddings, pre-wedding, corporate, fashion, product, drone and films.', schema: [crumbLD([['Home', 'index.html'], ['Services', 'services.html']])]});
}

function innerHero(root, kicker, title, line, active, crumbs, key = ['wedding-hero', 'wedding-1'], size = '62vh') {
  const c = crumbs.map((x, i) => { const [t, h] = x.split('|'); return h ? `<a href="${root}${h}">${t}</a><i>/</i>` : `<span>${t}</span>`; }).join('');
  return `<section class="ph-hero" style="min-height:${size}"><div class="bg">${photo(key, title + ' – SN Capture Memories', title, 'par', 'data-eager data-parallax="0.1" style="position:absolute;inset:0"')}</div><div class="wrap"><nav class="crumb" aria-label="Breadcrumb">${c}</nav><span class="eyebrow">${kicker}</span><h1><span class="mask"><span>${title}</span></span></h1><p class="line">${line}</p></div></section>`;
}

/* ======================= PORTFOLIO ======================= */
function portfolioIndex() {
  const root = '';
  const body = innerHero(root, 'Portfolio', 'Our Work', 'Eight categories, one standard: honest emotion and refined craft.', 'portfolio', ['Home|index.html', 'Portfolio']) +
    `<section class="sec"><div class="wrap"><div class="svc-grid">${P.map((p, i) => `<a class="svc zoom rv" style="--d:${(i % 4) * .07}s" href="portfolio/${p.slug}.html">${photo([`${p.cat}-hero`, `${p.cat}-1`], p.name + ' portfolio', p.name)}<span class="arr">${I.arr}</span><div class="st"><small>Portfolio</small><h3>${p.name}</h3><p>${esc(p.line)}</p></div></a>`).join('')}</div></div></section>` + ctaBand(root, '', '');
  page({file: 'portfolio.html', root, active: 'portfolio', body, title: 'Photography Portfolio | SN Capture Memories, Noida', desc: 'Browse the SN Capture Memories portfolio: weddings, pre-weddings, corporate, commercial, birthdays, engagements, maternity & baby and fashion photography.', schema: [crumbLD([['Home', 'index.html'], ['Portfolio', 'portfolio.html']])]});
}
function portfolioPage(p, idx) {
  const root = '../', ratios = ['ratio-p', 'ratio-l', 'ratio-s', 'ratio-t', 'ratio-l', 'ratio-p', 'ratio-s', 'ratio-l', 'ratio-p', 'ratio-t', 'ratio-l', 'ratio-s'];
  const items = Array.from({length: 12}, (_, i) => i + 1);
  const g = i => `<a class="g rv ${ratios[(i + idx) % ratios.length]}" href="#" data-label="${esc(p.name)} ${i}">${photo([`portfolio-${p.slug}-${i}`, `${p.cat}-${((i - 1) % 8) + 1}`], p.name + ' photography portfolio image ' + i + ' – SN Capture Memories', p.name + ' ' + i)}<span class="gl">${esc(p.name)}</span></a>`;
  const v = n => `<div class="v rv" data-video="portfolio-${p.slug}-${n}" data-label="${esc(p.name)} film preview ${n}">${photo([`portfolio-${p.slug}-film-${n}`, `${p.cat}-${n + 4}`], p.name + ' video preview', 'Film ' + n)}<div class="vplay"><i>${I.play}</i></div><span class="vt">${esc(p.name)} · Preview ${n}</span></div>`;
  const body = innerHero(root, 'Portfolio', p.name, esc(p.line), 'portfolio', ['Home|index.html', 'Portfolio|portfolio.html', p.name], [`portfolio-${p.slug}-hero`, `${p.cat}-hero`, `${p.cat}-1`]) +
    `<section class="sec"><div class="wrap">${sechead('Gallery', p.name + ' gallery', 'Tap any image to open the lightbox, then use the arrow keys or swipe buttons to browse.')}<div class="masonry" data-lb>${items.map(g).join('')}</div></div></section>
<section class="sec alt"><div class="wrap">${sechead('Film Previews', 'Moving pictures', '')}<div class="vids" data-lb>${v(1)}${v(2)}${v(3)}</div></div></section>
<section class="sec"><div class="wrap center rv"><span class="eyebrow">Related Service</span><h2 style="margin-bottom:26px">${esc(bySlug[p.svc].name)}</h2><div class="btn-row" style="justify-content:center"><a class="btn" href="${root}services/${p.svc}.html">View Service</a><a class="btn solid" href="${bookHref(root, p.svc)}">Book This Shoot</a></div></div></section>` + ctaBand(root, p.svc, p.name);
  const url = `portfolio/${p.slug}.html`;
  page({file: url, root, active: 'portfolio', body, title: `${p.name} Photography Portfolio | SN Capture Memories`, desc: `${p.name} portfolio by SN Capture Memories, Noida. ${p.line} Photo galleries and film previews.`, schema: [crumbLD([['Home', 'index.html'], ['Portfolio', 'portfolio.html'], [p.name, url]])]});
}

/* ======================= ABOUT ======================= */
function about() {
  const root = '';
  const hl = [['Professional Photography Team', 'Experienced photographers who understand people and light.'], ['Creative Cinematography', 'Filmmakers who treat each project like a short feature.'], ['Modern Equipment', 'Current cameras, lenses, lights, stabilisers and drones.'], ['Artistic Storytelling', 'Every frame chosen to carry feeling and meaning.'], ['Professional Editing', 'Careful retouching, grading and sound design.'], ['Client-Focused Approach', 'We listen first, then shape the shoot around you.']];
  const body = innerHero(root, 'About Us', 'Behind every frame, there’s a story.', 'A Noida studio for photographs and films people cherish forever.', 'about', ['Home|index.html', 'About Us'], ['about-hero', 'about-1', 'wedding-1']) +
    `<section class="sec"><div class="wrap split2"><div class="rv l">${photo(['about-2', 'wedding-2'], 'SN Capture Memories team at a wedding shoot', 'Our team')}</div><div class="rv r"><span class="eyebrow">Our Story</span><h2>Every moment has a story worth preserving.</h2><p class="lead" style="margin:22px 0">At SN Capture Memories, we believe every moment has a story worth preserving. From beautiful wedding celebrations to professional corporate productions, our passion is creating timeless photographs and cinematic films that people cherish forever.</p><p class="lead">Based in Noida Sector 93, we photograph and film across Delhi NCR and travel for destination events on request.</p></div></div></section>
<section class="sec alt"><div class="wrap">${sechead('What Sets Us Apart', 'Craft, care and storytelling', '')}${features('numbered', hl)}</div></section>
<section class="sec"><div class="wrap">${sechead('Our Approach', 'How we work with you', '', true)}<div class="steps rv"><div><h3>Listen</h3><p>We start by understanding your people, your venue and what matters most.</p></div><div><h3>Plan</h3><p>A simple plan for coverage, timings and shots.</p></div><div><h3>Capture</h3><p>Quiet, attentive coverage so you can stay present.</p></div><div><h3>Craft</h3><p>Editing and grading by hand, never by template.</p></div></div></div></section>` + ctaBand(root, '', '');
  page({file: 'about-us.html', root, active: 'about', body, title: 'About SN Capture Memories | Photographers & Filmmakers in Noida', desc: 'Meet SN Capture Memories, a Noida Sector 93 photography and cinematography studio creating timeless photographs and cinematic films.', schema: [crumbLD([['Home', 'index.html'], ['About Us', 'about-us.html']]), schemaOrg('')]});
}

/* ======================= FILMS ======================= */
function films() {
  const root = '';
  const f = S.filter(s => s.g === 'film');
  const body = `<section class="h-film"><div class="scope" data-lb><div class="photo par" data-ph="films-hero|wedding-hero|wedding-1" data-alt="SN Capture Memories showreel" data-eager data-parallax="0.08"><div class="ph">${I.cam}<span>Showreel frame</span></div></div><button class="play v" data-video="showreel" data-label="SN Capture Memories – Showreel" aria-label="Play showreel">${I.play}</button><div class="meta">SN Capture Memories · Showreel<br>2.39 : 1</div></div><div class="wrap cap"><div><nav class="crumb"><a href="index.html">Home</a><i>/</i><span>Films</span></nav><span class="rec">REC · Cinematography</span><h1 style="font-size:clamp(2.2rem,4.6vw,4rem)"><span class="mask"><span>Films that feel like cinema</span></span></h1></div><div><p class="line" style="font:italic 400 1.4rem/1.4 var(--serif);color:var(--gold);margin-bottom:24px">Weddings, brands and events, shot and graded with a filmmaker’s eye.</p><div class="btn-row"><a class="btn solid" href="contact.html#book">Book a Film</a>${btnWA('Hi SN Capture Memories, please share your showreel.', 'Ask for Showreel')}</div></div></div></section>
<section class="sec"><div class="wrap">${sechead('Our Film Services', 'Nine ways we tell stories on screen', '')}<div class="svc-grid">${f.map((s, i) => `<a class="svc zoom rv" style="--d:${(i % 3) * .08}s" href="services/${s.slug}.html">${photo(catKeys(s.slug, s.cat, 1), s.name + ' by SN Capture Memories', s.name)}<span class="arr">${I.arr}</span><div class="st"><small>Cinematography</small><h3>${esc(s.name)}</h3><p>${esc(s.line)}</p></div></a>`).join('')}</div></div></section>
<section class="sec alt"><div class="wrap">${sechead('Watch', 'Recent films', '')}${videoShowcase('films', 'wedding', 'SN Films', root)}</div></section>` + ctaBand(root, 'wedding-cinematography', 'a film');
  page({file: 'films.html', root, active: 'films', body, title: 'Wedding & Corporate Films in Noida | SN Capture Memories', desc: 'Cinematic wedding films, pre-wedding films, teasers, corporate films and commercial video production by SN Capture Memories in Noida.', schema: [crumbLD([['Home', 'index.html'], ['Films', 'films.html']])]});
}

/* ======================= OUR STORIES ======================= */
function stories() {
  const root = '';
  const body = innerHero(root, 'Our Stories', 'Stories we are proud to tell', 'Behind every gallery is a family, a couple or a team with something to celebrate.', 'stories', ['Home|index.html', 'Our Stories'], ['stories-hero', 'wedding-3']) +
    `<section class="sec"><div class="wrap">${sechead('Stories', 'Featured stories', '')}<div class="cards4" data-stories><div class="card rv" style="grid-column:1/-1;text-align:center;padding:60px 24px"><h3 style="font-size:2rem;margin-bottom:12px">Your story could be here</h3><p style="max-width:48ch;margin:0 auto 26px">We are adding client stories soon. Tell us about your celebration and let us make it unforgettable.</p><div class="btn-row" style="justify-content:center">${btnWA('Hi SN Capture Memories, I would like to share my story with you.', 'Share Your Story')}</div></div></div></div></section>
<section class="sec alt"><div class="wrap">${sechead('Our Method', 'How we tell your story', '', true)}<div class="steps rv"><div><h3>Meet</h3><p>A conversation about the people and moments that matter.</p></div><div><h3>Observe</h3><p>We stay close, quiet and curious on the day.</p></div><div><h3>Select</h3><p>Only the frames that carry real feeling.</p></div><div><h3>Craft</h3><p>Hand-finished photographs and films.</p></div><div><h3>Share</h3><p>Delivered so you can relive it anywhere.</p></div></div></div></section>` + ctaBand(root, '', '');
  page({file: 'our-stories.html', root, active: 'stories', body, title: 'Our Stories | SN Capture Memories', desc: 'Stories behind the photographs and films of SN Capture Memories, Noida. See how we tell weddings, celebrations and brand stories.', schema: [crumbLD([['Home', 'index.html'], ['Our Stories', 'our-stories.html']])]});
}

/* ======================= CONTACT ======================= */
function contact() {
  const root = '';
  const opts = `<option value="">Select a service</option><optgroup label="Photography">${S.filter(s => s.g === 'photo').map(s => `<option value="${s.slug}">${s.name}</option>`).join('')}</optgroup><optgroup label="Cinematography">${S.filter(s => s.g === 'film').map(s => `<option value="${s.slug}">${s.name}</option>`).join('')}</optgroup><option value="other">Other / Not sure yet</option>`;
  const row = (ico, lbl, val, href, ext) => `<a class="crow" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${ico}<div><small>${lbl}</small><b>${val}</b></div></a>`;
  const body = innerHero(root, 'Contact Us', 'Let’s plan your shoot', 'Message us on WhatsApp, call, or send the form below.', 'contact', ['Home|index.html', 'Contact'], ['contact-hero', 'wedding-4'], '52vh') +
    `<section class="sec"><div class="wrap contact-grid">
<div class="cinfo rv l"><span class="eyebrow">Contact Details</span>
${row(`<svg viewBox="0 0 32 32" style="fill:#25D366;stroke:none">${I.wa.replace(/<\/?svg[^>]*>/g, '')}</svg>`, 'WhatsApp', BIZ.wa, BIZ.waUrl, 1)}
${row(I.telS, 'Calling', BIZ.call, BIZ.callUrl)}
${row(`<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/></svg>`, 'Email', BIZ.email, BIZ.emailUrl)}
<div class="crow"><svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/></svg><div><small>Address</small><b>${BIZ.address}</b></div></div>
<div class="btn-row" style="margin-top:10px">${btnWA('Hi SN Capture Memories, I would like to enquire about your services.')}${btnCall('Call Now')}</div></div>
<div class="rv r" id="book"><form class="form" id="enquiry" novalidate><span class="eyebrow">Booking &amp; Enquiry</span><h2 style="font-size:2.2rem;margin-bottom:26px">Tell us about your shoot</h2>
<div class="fg">
<div class="fld"><label for="f-name">Full Name *</label><input id="f-name" name="name" autocomplete="name" required><span class="err"></span></div>
<div class="fld"><label for="f-phone">Phone Number *</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required><span class="err"></span></div>
<div class="fld"><label for="f-email">Email Address *</label><input id="f-email" name="email" type="email" autocomplete="email" required><span class="err"></span></div>
<div class="fld"><label for="f-service">Service Required *</label><select id="f-service" name="service" required>${opts}</select><span class="err"></span></div>
<div class="fld"><label for="f-date">Event Date</label><input id="f-date" name="date" type="date"></div>
<div class="fld"><label for="f-loc">Event Location</label><input id="f-loc" name="location" autocomplete="off"></div>
<div class="fld full"><label for="f-budget">Budget Range</label><select id="f-budget" name="budget"><option value="">Select a range</option><option>Below ₹25,000</option><option>₹25,000 – ₹50,000</option><option>₹50,000 – ₹1,00,000</option><option>₹1,00,000 – ₹2,50,000</option><option>Above ₹2,50,000</option><option>Not sure yet</option></select></div>
<div class="fld full"><label for="f-req">Photography Requirements</label><textarea id="f-req" name="requirements" placeholder="Hours of coverage, number of events, photo/film/drone…"></textarea></div>
<div class="fld full"><label for="f-msg">Additional Message</label><textarea id="f-msg" name="message"></textarea></div></div>
<div class="fbtns"><button class="btn wa" type="submit">${I.wa}WhatsApp Enquiry</button><a class="btn" href="${BIZ.callUrl}">${I.telS}Call Our Team</a></div>
<p class="fnote">“WhatsApp Enquiry” sends your details to ${BIZ.wa}. To speak with us, call ${BIZ.call}.</p></form>
<div class="success" role="status"><div class="tick"><svg viewBox="0 0 24 24">${I.tick.replace(/<\/?svg[^>]*>/g, '')}</svg></div><h2 style="font-size:2.2rem;margin-bottom:12px">Thank you!</h2><p class="lead" style="margin:0 auto 26px">Your enquiry is ready. If WhatsApp did not open, tap the button below to send it to our team.</p><div class="btn-row" style="justify-content:center"><a class="btn wa again" href="#" target="_blank" rel="noopener">${I.wa}Open WhatsApp</a><a class="btn mailto" href="#">Send by Email</a><a class="btn" href="${BIZ.callUrl}">Call Our Team</a></div></div></div></div>
<div class="wrap"><div class="map rv"><iframe title="SN Capture Memories location – Sector 93, Noida" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Sector+93,+Noida,+Uttar+Pradesh,+India&output=embed"></iframe></div></div></section>`;
  page({file: 'contact.html', root, active: 'contact', body, title: 'Contact & Book a Shoot | SN Capture Memories, Noida Sector 93', desc: `Book SN Capture Memories. WhatsApp ${BIZ.wa}, call ${BIZ.call}, or email ${BIZ.email}. Noida Sector 93, Uttar Pradesh.`, schema: [schemaOrg(root), crumbLD([['Home', 'index.html'], ['Contact', 'contact.html']])]});
}

/* ======================= RUN ======================= */
home(); servicesIndex(); about(); films(); stories(); contact(); portfolioIndex();
S.forEach(servicePage); P.forEach(portfolioPage);

const now = new Date().toISOString().split('T')[0];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${written.map(f => `  <url><loc>${BIZ.domain}/${f === 'index.html' ? '' : f}</loc><lastmod>${now}</lastmod><priority>${f === 'index.html' ? '1.0' : f.startsWith('services/') ? '0.8' : '0.7'}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BIZ.domain}/sitemap.xml\n`);
console.log('pages:', written.length);
