(function(){
'use strict';
var C = window.SNCONFIG || {};
var $ = function(s,r){return (r||document).querySelector(s)};
var $$ = function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var ROOT = document.documentElement.getAttribute('data-root') || '';
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- header ---------- */
var hdr = $('.hdr');
function onScroll(){ if(hdr) hdr.classList.toggle('stuck', window.scrollY > 40); parallax(); }
var burger = $('.burger'), nav = $('.nav');
if(burger){ burger.addEventListener('click', function(){
  var o = nav.classList.toggle('open'); burger.classList.toggle('x', o);
  document.body.style.overflow = o ? 'hidden' : ''; burger.setAttribute('aria-expanded', o);
});}
$$('.has-mega > button').forEach(function(b){
  b.addEventListener('click', function(e){
    if(window.innerWidth <= 1060 || e.detail === 0){ b.parentNode.classList.toggle('open'); }
  });
});
$$('.nav a').forEach(function(a){ a.addEventListener('click', function(){
  if(nav.classList.contains('open')){ nav.classList.remove('open'); burger.classList.remove('x'); document.body.style.overflow=''; }
});});

/* ---------- photos (loaded from assets/photos via manifest) ---------- */
var manifest = {};
function bestFmt(fmts){ return fmts; }
function applyPhoto(el, fmts, base){
  var alt = el.getAttribute('data-alt') || '';
  var pic = document.createElement('picture');
  ['avif','webp'].forEach(function(f){
    if(fmts.indexOf(f) > -1){ var s = document.createElement('source'); s.type = 'image/'+f; s.srcset = ROOT+'assets/photos/'+base+'.'+f; pic.appendChild(s); }
  });
  var img = document.createElement('img');
  var fb = fmts.indexOf('jpg') > -1 ? 'jpg' : (fmts.indexOf('jpeg') > -1 ? 'jpeg' : (fmts.indexOf('png') > -1 ? 'png' : fmts[0]));
  img.src = ROOT+'assets/photos/'+base+'.'+fb; img.alt = alt; img.loading = el.hasAttribute('data-eager') ? 'eager' : 'lazy'; img.decoding = 'async';
  pic.appendChild(img); el.appendChild(pic); el.classList.add('has');
  if(el.classList.contains('par') || el.hasAttribute('data-par')) img.classList.add('par');
}
function resolve(list){ for(var i=0;i<list.length;i++){ if(manifest[list[i]]) return list[i]; } return null; }
function initPhotos(){
  $$('[data-ph]').forEach(function(el){
    var base = resolve(el.getAttribute('data-ph').split('|'));
    if(!base) return;
    if(el.tagName.toLowerCase() === 'image'){
      var f = manifest[base]; var pick = f.indexOf('webp')>-1?'webp':(f.indexOf('jpg')>-1?'jpg':f[0]);
      el.setAttributeNS('http://www.w3.org/1999/xlink','href', ROOT+'assets/photos/'+base+'.'+pick);
      el.setAttribute('href', ROOT+'assets/photos/'+base+'.'+pick);
      if(el.parentNode.parentNode) el.parentNode.parentNode.classList.add('hasimg');
    } else applyPhoto(el, manifest[base], base);
  });
}
fetch(ROOT+'assets/photos/manifest.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})
  .then(function(m){ manifest = m || {}; initPhotos(); });

/* ---------- reveal + parallax ---------- */
var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){
  es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
},{threshold:.12,rootMargin:'0px 0px -6% 0px'}) : null;
$$('.rv,.mask').forEach(function(el){ io ? io.observe(el) : el.classList.add('in'); });
var parEls = $$('[data-parallax]');
function parallax(){
  if(reduce) return;
  var h = window.innerHeight;
  parEls.forEach(function(el){
    var r = el.parentNode.getBoundingClientRect();
    if(r.bottom < -100 || r.top > h + 100) return;
    var k = parseFloat(el.getAttribute('data-parallax')) || .12;
    el.style.transform = 'translate3d(0,'+((r.top + r.height/2 - h/2) * -k).toFixed(1)+'px,0) scale(1.08)';
  });
}
window.addEventListener('scroll', function(){ requestAnimationFrame(onScroll); }, {passive:true});
onScroll();

/* ---------- homepage opening sequence ---------- */
var hero = $('.hero[data-intro]');
if(hero){
  var splash = $('.splash'), skip = $('.skip');
  var seen = false; try{ seen = sessionStorage.getItem('sn_intro') === '1'; }catch(e){}
  var k = (seen || reduce) ? .35 : 1;
  var steps = [[500,function(){ if(splash) splash.classList.add('off'); }],
               [800,function(){ hero.classList.add('logoin'); }],
               [2300,function(){ hero.classList.add('ringin'); }],
               [3800,function(){ hero.classList.add('lit'); }],
               [4600,function(){ hero.classList.add('tagin'); }],
               [5800,function(){ hero.classList.add('textin'); if(skip) skip.style.display='none'; try{sessionStorage.setItem('sn_intro','1');}catch(e){} }]];
  var timers = steps.map(function(s){ return setTimeout(s[1], s[0]*k); });
  if(skip) skip.addEventListener('click', function(){
    timers.forEach(clearTimeout); steps.forEach(function(s){ s[1](); });
  });
  document.body.style.overflow = 'hidden';
  setTimeout(function(){ document.body.style.overflow=''; }, 5800*k);
  var cap = $('.ring-cap');
  $$('.seg', hero).forEach(function(s){
    function on(){ s.classList.add('act'); if(cap) cap.textContent = s.getAttribute('data-name'); }
    function off(){ s.classList.remove('act'); if(cap) cap.textContent = cap.getAttribute('data-def'); }
    s.addEventListener('mouseenter', on); s.addEventListener('mouseleave', off);
    s.addEventListener('focus', on); s.addEventListener('blur', off);
  });
}

/* ---------- lightbox (photos + videos) ---------- */
var items = [], cur = 0, lb;
function videoSrc(u){
  if(!u) return null; var m;
  if((m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/))) return {t:'if', s:'https://www.youtube.com/embed/'+m[1]+'?autoplay=1&rel=0'};
  if((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return {t:'if', s:'https://player.vimeo.com/video/'+m[1]+'?autoplay=1'};
  return {t:'v', s:u};
}
function buildLB(){
  lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true');
  lb.innerHTML = '<button class="x" aria-label="Close">&times;</button><button class="pv" aria-label="Previous">&#8592;</button><button class="nx" aria-label="Next">&#8594;</button><div class="stage"></div><div class="lc"></div>';
  document.body.appendChild(lb);
  $('.x',lb).onclick = closeLB; $('.pv',lb).onclick = function(){ show(cur-1); }; $('.nx',lb).onclick = function(){ show(cur+1); };
  lb.addEventListener('click', function(e){ if(e.target === lb) closeLB(); });
  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('on')) return;
    if(e.key==='Escape') closeLB(); if(e.key==='ArrowLeft') show(cur-1); if(e.key==='ArrowRight') show(cur+1);
  });
}
function show(i){
  if(!items.length) return;
  cur = (i + items.length) % items.length;
  var it = items[cur], st = $('.stage',lb); st.innerHTML = '';
  if(it.video !== undefined){
    var v = videoSrc((C.videos||{})[it.video]);
    if(v && v.t==='if'){ st.innerHTML = '<iframe allow="autoplay; fullscreen; encrypted-media" allowfullscreen src="'+v.s+'" title="'+it.label+'"></iframe>'; }
    else if(v){ st.innerHTML = '<video controls autoplay playsinline src="'+v.s+'"></video>'; }
    else { st.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:16px;padding:20px"><div class="eyebrow" style="justify-content:center">Film preview</div><h3 style="font-size:2rem">This film is being finished</h3><p style="color:#b9b1aa;max-width:46ch;margin:auto">Message us on WhatsApp and we will send you our latest showreel right away.</p><div><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/'+(C.waNumber||'917808911214')+'?text='+encodeURIComponent('Hi SN Capture Memories, please share your latest showreel.')+'">WhatsApp Us</a></div></div>'; }
  } else {
    var d = document.createElement('div'); d.className = 'photo'; d.innerHTML = it.html; st.appendChild(d);
    var ph = it.el.querySelector('.photo');
    if(ph && ph.classList.contains('has')){ var src = ph.querySelector('img'); d.innerHTML = '<picture>'+(ph.querySelector('picture')?ph.querySelector('picture').innerHTML:'')+'</picture>'; var im = d.querySelector('img'); if(im){ im.loading='eager'; im.alt = it.label; } d.classList.add('has'); }
    else d.innerHTML = '<div class="ph" style="position:absolute;inset:0;display:grid;place-content:center">'+it.label+'<br><small style="opacity:.6">Add your photo in assets/photos</small></div>';
  }
  $('.lc',lb).textContent = it.label + '  ·  ' + (cur+1) + ' / ' + items.length;
}
function openLB(list, i){
  if(!lb) buildLB();
  items = list; lb.classList.add('on'); requestAnimationFrame(function(){ lb.classList.add('vis'); });
  document.body.style.overflow = 'hidden'; show(i);
}
function closeLB(){
  lb.classList.remove('vis'); $('.stage',lb).innerHTML = '';
  setTimeout(function(){ lb.classList.remove('on'); document.body.style.overflow=''; }, 400);
}
$$('[data-lb]').forEach(function(group){
  var els = $$('.g, .v', group);
  els.forEach(function(el, i){
    el.addEventListener('click', function(e){
      e.preventDefault();
      var list = els.map(function(x){ return {el:x, label:x.getAttribute('data-label')||'', video:x.hasAttribute('data-video')?x.getAttribute('data-video'):undefined, html:''}; });
      openLB(list, i);
    });
    el.setAttribute('tabindex','0'); el.setAttribute('role','button');
    el.addEventListener('keydown', function(e){ if(e.key==='Enter') el.click(); });
  });
});
$$('[data-open-video]').forEach(function(b){
  b.addEventListener('click', function(){ openLB([{el:b,label:b.getAttribute('data-label')||'Showreel',video:b.getAttribute('data-open-video')}],0); });
});

/* ---------- testimonials from config ---------- */
$$('[data-testi]').forEach(function(box){
  var slug = box.getAttribute('data-testi');
  var list = (C.testimonials||[]).filter(function(t){ return !t.service || t.service === slug; });
  if(!list.length) return;
  var g = document.createElement('div'); g.className = 'tgrid';
  list.forEach(function(t){
    var c = document.createElement('div'); c.className = 'tcard';
    var p = document.createElement('p'); p.textContent = '\u201C' + t.text + '\u201D';
    var b = document.createElement('b'); b.textContent = t.name;
    c.appendChild(p); c.appendChild(b); g.appendChild(c);
  });
  box.innerHTML = ''; box.appendChild(g);
});
/* stories */
var sb = $('[data-stories]');
if(sb && (C.stories||[]).length){
  sb.innerHTML = '';
  C.stories.forEach(function(s){
    var a = document.createElement('article'); a.className = 'card';
    var sm = document.createElement('small'); sm.className='gold'; sm.textContent = s.type||'';
    var h = document.createElement('h3'); h.textContent = s.title; h.style.margin='8px 0';
    var p = document.createElement('p'); p.textContent = s.text;
    a.appendChild(sm); a.appendChild(h); a.appendChild(p); sb.appendChild(a);
  });
}
/* socials from config */
$$('[data-social]').forEach(function(a){ var u = (C.socials||{})[a.getAttribute('data-social')]; if(u) a.href = u; });

/* ---------- enquiry form ---------- */
var form = $('#enquiry');
if(form){
  var sel = $('#f-service');
  var qs = new URLSearchParams(location.search), pre = qs.get('service');
  if(pre){ for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value === pre){ sel.selectedIndex = i; break; } } }
  var rules = {
    name:function(v){ return v.trim().length >= 2 || 'Please enter your full name.'; },
    phone:function(v){ var d = v.replace(/\D/g,''); return (d.length >= 10 && d.length <= 13) || 'Enter a valid phone number.'; },
    email:function(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email address.'; },
    service:function(v){ return !!v || 'Please choose a service.'; }
  };
  function check(name){
    var f = form.elements[name]; if(!f || !rules[name]) return true;
    var r = rules[name](f.value), box = f.closest('.fld');
    box.classList.toggle('bad', r !== true); $('.err',box).textContent = r === true ? '' : r; return r === true;
  }
  Object.keys(rules).forEach(function(n){ form.elements[n].addEventListener('blur', function(){ check(n); }); form.elements[n].addEventListener('input', function(){ if(form.elements[n].closest('.fld').classList.contains('bad')) check(n); }); });
  var dt = form.elements.date; if(dt){ dt.min = new Date().toISOString().split('T')[0]; }
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var ok = Object.keys(rules).map(check).every(Boolean);
    if(!ok){ var bad = $('.fld.bad', form); if(bad) bad.scrollIntoView({behavior:'smooth',block:'center'}); return; }
    var f = form.elements, svc = f.service.options[f.service.selectedIndex].text;
    var lines = ['*New Enquiry – SN Capture Memories*','',
      'Name: '+f.name.value.trim(),'Phone: '+f.phone.value.trim(),'Email: '+f.email.value.trim(),
      'Service: '+svc,'Event date: '+(f.date.value||'Not decided'),'Location: '+(f.location.value.trim()||'Not specified'),
      'Budget: '+(f.budget.value||'Not specified'),'Requirements: '+(f.requirements.value.trim()||'-'),'Message: '+(f.message.value.trim()||'-')];
    var text = lines.join('\n');
    var url = 'https://wa.me/'+(C.waNumber||'917808911214')+'?text='+encodeURIComponent(text);
    $('.success .again').href = url;
    var mail = 'mailto:kumarsurajthakur361@gmail.com?subject='+encodeURIComponent('Enquiry: '+svc)+'&body='+encodeURIComponent(text);
    $('.success .mailto').href = mail;
    form.style.display = 'none'; $('.success').classList.add('show');
    $('.success').scrollIntoView({behavior:'smooth',block:'center'});
    window.open(url, '_blank', 'noopener');
  });
}
})();
