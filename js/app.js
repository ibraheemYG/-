// سويجو — التفاعل
(function(){
'use strict';

const { products, categories, COUPONS, DELIVERY_FEE, WHATSAPP } = window.SWICHO;
const FX = window.SWICHO_FEATURES, TRACK = window.SWICHO_TRACK;
const byId = Object.fromEntries(products.map(p => [p.id, p]));
const PAINT = { glass:'var(--salon)', mini:'var(--bedroom)', breakers:'var(--stair)', power:'var(--kitchen)', more:'var(--guest)' };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const fmt = n => Number(n || 0).toLocaleString('en-US');
const iqd = n => `${fmt(n)} د.ع`;
const inStock = p => p.stock !== 'out';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// يخبّر العدّاد (js/stats.js) إذا موجود
const stat = (kind, item = null) => window.dispatchEvent(new CustomEvent('swicho:stat', { detail:{ kind, item } }));

/* ===================== السلة ===================== */
const Cart = {
  get(){ try { return JSON.parse(localStorage.getItem('swayjat_cart') || '[]'); } catch { return []; } },
  set(c){ localStorage.setItem('swayjat_cart', JSON.stringify(c)); renderCount(); },
  add(id, qty = 1, color = null){
    const p = byId[id]; if(!p || !inStock(p)) return false;
    const c = Cart.get();
    const ex = c.find(i => i.id === id && (i.color || null) === color);
    if(ex) ex.qty = Math.min(99, ex.qty + qty);
    else c.push({ id, name: p.name, price: p.price, qty, img: p.img, color });
    Cart.set(c); stat('cart', id);
    return true;
  },
  count(){ return Cart.get().reduce((s, i) => s + (i.qty || 0), 0); },
  subtotal(){ return Cart.get().reduce((s, i) => s + (byId[i.id]?.price ?? i.price) * i.qty, 0); },
};
const Coupon = {
  get(){ const c = localStorage.getItem('swayjat_coupon') || ''; return COUPONS[c] ? c : ''; },
  set(c){ c ? localStorage.setItem('swayjat_coupon', c) : localStorage.removeItem('swayjat_coupon'); },
  discount(total, code){ const r = COUPONS[code]; return r && total > r.minTotal ? r.amount : 0; },
};

function renderCount(){
  const n = Cart.count();
  const el = $('#cart-count');
  el.textContent = n;
  n ? el.removeAttribute('data-zero') : el.setAttribute('data-zero', '');
  $('#cart-open').setAttribute('aria-label', `السلة، ${n} قطع`);
}
function bumpCart(){
  const b = $('#cart-open'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}

let toastTimer;
function toast(msg, withCart = true){
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${withCart ? '<button type="button">شوف السلة</button>' : ''}`;
  t.querySelector('button')?.addEventListener('click', () => { t.classList.remove('show'); openCart(); });
  t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}
function addAndTell(id, qty = 1, color = null){
  if(Cart.add(id, qty, color)){ bumpCart(); toast(`انضاف ${byId[id].name}${qty > 1 ? ` × ${qty}` : ''}`); }
}

/* ===================== البطل: سويج تجريبي ===================== */
const HERO_IDS = { 1:'21', 2:'18', 3:'5', 4:'8' };
function initHero(){
  const hero = $('#home'), plate = $('#hero-plate'), lamps = $('#hero-lamps');
  let gangs = 3, on = [];
  const drops = window.innerWidth < 900 ? [22, 8, 30, 14] : [150, 200, 120, 220];
  let first = true;

  function setLit(){
    const lit = on.filter(Boolean).length / gangs;
    hero.style.setProperty('--lit', lit.toFixed(2));
    on.some(Boolean) ? plate.setAttribute('data-any-on', '') : plate.removeAttribute('data-any-on');
    $$('.lamp', lamps).forEach((l, i) => l.classList.toggle('on', !!on[i]));
  }
  function render(){
    const p = byId[HERO_IDS[gangs]];
    plate.dataset.gangs = gangs;
    on = Array(gangs).fill(false);
    if(first){ on[0] = true; first = false; }
    plate.innerHTML = '<span class="wifi-led" aria-hidden="true"></span>' + Array.from({ length: gangs }, (_, i) =>
      `<button type="button" class="gang" aria-pressed="${on[i]}" aria-label="الخط ${i + 1}"><span class="ring"></span></button>`).join('');
    lamps.innerHTML = Array.from({ length: gangs }, (_, i) =>
      `<div class="lamp" style="--drop:${drops[i]}px"><span class="cord"></span><span class="shade"></span><span class="bulb"></span></div>`).join('');
    $$('.gang', plate).forEach((g, i) => g.addEventListener('click', () => {
      on[i] = !on[i]; g.setAttribute('aria-pressed', on[i]); hero.setAttribute('data-touched', ''); setLit(); tick(on[i]);
    }));
    $$('.gang-picker button').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.gangs === gangs)));
    $('#hero-name').textContent = p.name;
    $('#hero-price').innerHTML = p.oldPrice ? `<del>${fmt(p.oldPrice)}</del>${iqd(p.price)}` : iqd(p.price);
    $('#hero-load').textContent = gangs > 1 ? `600 واط لكل خط × ${gangs}` : '600 واط';
    $('#hero-more').href = `#p/${p.id}`;
    setLit();
  }
  $$('.gang-picker button').forEach(b => b.addEventListener('click', () => { gangs = +b.dataset.gangs; render(); }));
  $('.gang-picker').addEventListener('keydown', e => {
    if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    const dir = e.key === 'ArrowLeft' ? 1 : -1; // RTL
    gangs = ((gangs - 1 + dir + 4) % 4) + 1; render();
    $(`.gang-picker [data-gangs="${gangs}"]`).focus();
  });
  $('#hero-add').addEventListener('click', () => addAndTell(HERO_IDS[gangs], 1, byId[HERO_IDS[gangs]].colors?.[0] || null));
  render();
}

// صوت طقّة خفيف عند اللمس
let audio;
function tick(onState){
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'sine'; o.frequency.value = onState ? 1800 : 1300;
    g.gain.setValueAtTime(.05, audio.currentTime); g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .05);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + .06);
  } catch {}
}

/* ===================== مخطط البيت ===================== */
const ROOMS = [
  { key:'guest', name:'الاستقبال', paint:'#afcd88', x:10, y:10, w:120, h:110,
    why:'غرفة الضيوف: ثريا وسبوتات، ومكيف وتلفزيون بريموت.',
    items:[['8','الثريا والسبوتات من لوح واحد'],['15','المكيف والتلفزيون من التلفون'],['11','تشغيل السبلت قبل ما يوصلون الخطّار']] },
  { key:'salon', name:'الصالة', paint:'#6fb5a1', x:130, y:10, w:220, h:140,
    why:'أكثر غرفة تنستعمل: إنارة على أكثر من خط ومروحة.',
    items:[['5','ثلاث خطوط إنارة'],['16','المروحة السقفية وسرعتها'],['13','إضاءة ملوّنة للسهرة']] },
  { key:'kitchen', name:'المطبخ', paint:'#efa47c', x:10, y:120, w:120, h:110,
    why:'ضوء واحد، أجهزة على البلك، وأمان من الدخان.',
    items:[['21','ضوء المطبخ'],['7','بلك ذكي للكتلي أو الفرن'],['14','تنبيه دخان وحرارة']] },
  { key:'stair', name:'الدرج واللوحة', paint:'#e6cc5a', x:130, y:150, w:100, h:60,
    why:'لوحة الكهرباء وباب البيت: تحكم بالخطوط الكاملة.',
    items:[['17','الخط الرئيسي مع قياس الاستهلاك'],['28','خط السبلت أو الماطور'],['29','تنبيه فتح باب البيت']] },
  { key:'bedroom', name:'غرفة النوم', paint:'#8cb3e2', x:230, y:150, w:120, h:140,
    why:'تطفي كلشي وانت بالفراش.',
    items:[['18','ضوء السقف وضوء الجدار'],['16','المروحة من الفراش'],['11','السبلت بجدول للنوم'],['13','إضاءة هادئة']] },
  { key:'bath', name:'الحمام', paint:'#b9c9e8', x:130, y:210, w:100, h:80,
    why:'سخان يحمى قبل ما تحتاجه.',
    items:[['9','السخان بجدول يومي'],['21','ضوء الحمام']] },
  { key:'garden', name:'الحديقة والسطح', paint:'#c4d89a', x:10, y:230, w:120, h:60,
    why:'إنارة خارجية، ماطور، أو منظومة شمسية.',
    items:[['1','إنارة الحديقة خلف سويجها القديم'],['12','الماطور أو أي جهاز خارجي'],['25','منظومة شمسية أو مضخة DC']] },
];
function initPlan(){
  const svg = $('#house-plan'), panel = $('#plan-panel');
  const ns = 'http://www.w3.org/2000/svg';
  let html = '';
  ROOMS.forEach(r => {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    html += `<g class="room" data-room="${r.key}" style="--paint:${r.paint}" tabindex="0" role="button" aria-pressed="false" aria-label="${r.name}، ${r.items.length} أجهزة مقترحة">
      <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>
      <text x="${cx}" y="${cy - 2}">${r.name}</text>
      <text class="count" x="${cx}" y="${cy + 14}">${r.items.length} أجهزة</text>
    </g>`;
  });
  // الحيطان والأبواب
  html += `<g class="walls">
    <rect x="10" y="10" width="340" height="280"/>
    <path d="M130 10V290M10 120H130M10 230H130M130 150H350M230 150V290M130 210H230"/>
  </g>
  <g class="gap"><path d="M60 120H90M60 230H90M160 150H190M130 60V90M230 225V255M150 210H180M10 50V80"/></g>
  <g class="doors"><path d="M60 120 A30 30 0 0 1 90 150M160 150A30 30 0 0 1 190 120M230 225A30 30 0 0 1 260 255M10 50A30 30 0 0 0 40 80"/></g>`;
  svg.innerHTML = html;

  function select(key){
    const r = ROOMS.find(x => x.key === key);
    $$('.room', svg).forEach(g => g.setAttribute('aria-pressed', String(g.dataset.room === key)));
    const items = r.items.map(([id, use]) => ({ p: byId[id], use })).filter(x => x.p);
    const avail = items.filter(x => inStock(x.p));
    const total = avail.reduce((s, x) => s + x.p.price, 0);
    panel.style.setProperty('--paint', r.paint);
    panel.innerHTML = `
      <h3>${r.name}</h3>
      <p class="why">${r.why}</p>
      <ul class="plan-items">${items.map(({ p, use }) => `
        <li class="plan-item">
          <img src="${encodeURI(p.img)}" alt="" loading="lazy">
          <div><a href="#p/${p.id}">${p.name}</a><div class="use">${use}</div></div>
          <div class="p">${inStock(p) ? iqd(p.price) : '<span class="muted">نفد</span>'}</div>
        </li>`).join('')}
      </ul>
      <div class="plan-total">
        <div>المجموع: <strong>${iqd(total)}</strong>${avail.length < items.length ? '<div class="muted" style="font-size:.85rem">بدون المنتجات اللي نفدت</div>' : ''}</div>
        <button type="button" class="btn btn-ink" ${avail.length ? '' : 'disabled'}>أضف الغرفة كاملة</button>
      </div>`;
    panel.querySelector('.btn').addEventListener('click', () => {
      avail.forEach(x => Cart.add(x.p.id, 1, x.p.colors?.[0] || null));
      bumpCart(); toast(`انضافت أجهزة ${r.name} (${avail.length})`);
    });
  }
  $$('.room', svg).forEach(g => {
    g.addEventListener('click', () => select(g.dataset.room));
    g.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); select(g.dataset.room); } });
  });
  select('salon');
}

/* ===================== حيطان المنتجات ===================== */
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
function tileHTML(p){
  const sold = !inStock(p);
  const tag = sold ? '<span class="tag">نفدت الكمية</span>' : p.oldPrice ? '<span class="tag sale">خصم</span>' : '';
  const facts = [p.neutral ? 'يحتاج نيوترال' : ['plug','bulb','wireless'].includes(p.wiring) ? 'بدون تأسيس' : p.wiring === 'track' ? 'تنربط بالحايط' : p.wiring === 'trackplug' ? 'يتركب على السجة' : p.wiring === 'thermostat' ? 'للتبريد المركزي أو التدفئة' : p.leakage ? 'حماية إيرث لكج' : p.wiring === 'rfremote' ? 'للسويجات اللي تدعم الريموت' : p.wiring === 'motionlight' ? 'يشتغل بالحركة، بدون تطبيق' : '', products.some(q => q.parent === p.id) ? 'WiFi أو زكبي أو ويا ريموت' : '', p.meter ? 'يقرأ الأمبير' : ''].filter(Boolean);
  const needs = facts.length ? `<div class="needs">${facts.join(' · ')}</div>` : '';
  const size = ['mini1','mini2','mini3','mini4','relay','dc','plug','trackplug','wireless','rfremote','bulb','thermostat'].includes(p.wiring) ? 's' : (p.wiring || '').startsWith('breaker') || p.wiring === 'track' ? 'm' : 'l';
  return `<article class="tile${sold ? ' sold' : ''}" data-size="${size}">
    <a class="shot" href="#p/${p.id}" tabindex="-1" aria-hidden="true">${tag}<img src="${encodeURI(p.img)}" alt="" loading="lazy"></a>
    <h4><a href="#p/${p.id}">${p.name}</a></h4>
    ${needs}
    <div class="row">
      <span class="price">${p.oldPrice ? `<del>${fmt(p.oldPrice)}</del>` : ''}${iqd(p.price)}</span>
      <button type="button" class="add" data-add="${p.id}" ${sold ? 'disabled aria-label="نفدت الكمية"' : `aria-label="أضف ${p.name} للسلة"`}>${PLUS}</button>
    </div>
  </article>`;
}
function initShop(){
  const walls = $('#shop-walls'), jump = $('#shop-jump');
  walls.innerHTML = categories.map(c => {
    const list = products.filter(p => p.cat === c.id && !p.parent).sort((a, b) => inStock(b) - inStock(a));
    const cw = list.length === 6 ? 3 : list.length === 5 ? 5 : 4;
    return `<section style="--cols-wide:${cw}" class="wall cat-wall wall--${{glass:'salon',mini:'bedroom',breakers:'stair',power:'kitchen',more:'guest'}[c.id]}" id="cat-${c.id}" aria-labelledby="h-${c.id}">
      <header><h3 id="h-${c.id}">${c.name}</h3><p>${c.hint} · ${list.length} منتجات</p></header>
      <div class="rack">${list.map(tileHTML).join('')}</div>
    </section>`;
  }).join('');
  jump.innerHTML = categories.map(c => `<a href="#cat-${c.id}" style="--paint:${PAINT[c.id]}">${c.name}</a>`).join('');
  walls.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if(!b) return;
    const p = byId[b.dataset.add]; addAndTell(p.id, 1, p.colors?.[0] || null);
  });
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(es => es.forEach(en => {
      if(en.isIntersecting) $$('a', jump).forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('.cat-wall', walls).forEach(s => io.observe(s));
  }
}

/* ===================== مخطط الأسلاك ===================== */
// الاسم اللي يطلع للزبون بدل الحرف المطبوع على الجهاز
const TERM_NAME = { 'L':'حار', 'N':'بارد', 'E':'أرضي', 'L-in':'حار', 'N-in':'بارد', 'L-Out':'خروج حار', 'N-Out':'خروج بارد' };
const termName = (n, breaker) => { n = n.trim(); return TERM_NAME[n] || (breaker && /^L\d$/.test(n) ? 'حار ' + n.slice(1) : n); };
const TERM_INFO = {
  'L': 'السلك الجاي من الجوزة. لونه بالغالب بني أو أحمر.',
  'L-in': 'السلك الحار الجاي من الجوزة.',
  'N': 'النيوترال، السلك الراجع. لونه بالغالب أزرق، وبدونه الجهاز ما يشتغل.',
  'N-in': 'السلك الأزرق من الجوزة أو حزمة البارد ببوكس الحايط.',
  'N-Out': 'السلك البارد الرايح للضوء.',
  'L-Out': 'السلك الحار الرايح للضوء أو الثريا.',
  'E': 'سلك أخضر بأصفر، للحماية.',
  'COM': 'المشترك مال سويجك القديم.',
  'V+': 'الموجب (+) مال التيار المستمر.',
  'V−': 'السالب (−) مال التيار المستمر.',
};
function termInfo(t, ctx){
  if(TERM_INFO[t]) return TERM_INFO[t];
  if(/^S\d$/.test(t)) return `من سويجك القديم: حتى يبقى السويج اليدوي يشغّل خط ${t.slice(1)}.`;
  if(/^L\d$/.test(t)) return ctx === 'breaker' ? `الحار رقم ${t.slice(1)} من الخط الثلاثي.` : `خروج للحمل رقم ${t.slice(1)}: يروح للضوء أو الجهاز.`;
  return '';
}

// يرجع { svg, stages }
function wiringSVG(p){
  const t = p.wiring;
  if(t && t.startsWith('breaker')) return breakerSVG(p);
  if(t === 'track') return TRACK.wiring(p);
  let terms, buses = ['L','N'], loads = [], swGroup = null, ret = 'bus', busLbl = 'من الجوزة';
  const g = p.gangs || 1;
  if(t === 'glass') { terms = ['L','N', ...Array.from({length:g}, (_, i) => 'L' + (i + 1))]; loads = terms.slice(2).map(x => ({ t:x, kind:'lamp' })); }
  else if(t === 'fan') { terms = ['L','N','L1']; loads = [{ t:'L1', kind:'fan', lbl:'المروحة' }]; }
  else if(t === 'load') { terms = ['L','N','L1']; loads = [{ t:'L1', kind:'box', lbl: p.amps >= 40 ? 'السخان' : 'المكيف' }]; }
  else if(t === 'motionlight') { terms = ['N','L']; }
  else if(t === 'socket') { terms = ['L','N','E']; buses = ['L','N','E']; }
  else if(t === 'mini1') { terms = ['L-Out','L-in','N-in','N-Out','S1','S2']; loads = [{ t:'L-Out', kind:'lamp', ret:'N-Out' }]; swGroup = ['S1','S2']; }
  else if(t === 'mini2') { terms = ['L1','L2','L-in','N-in','S2','S1']; loads = [{ t:'L1', kind:'lamp' }, { t:'L2', kind:'lamp' }]; swGroup = ['S2','S1']; }
  else if(t === 'mini3') { terms = ['L2','L1','L','L3','N','COM','S1','S2','S3']; loads = ['L1','L2','L3'].map(x => ({ t:x, kind:'lamp' })); swGroup = ['COM','S1','S2','S3']; }
  else if(t === 'mini4') { terms = ['L1','L2','L3','L4','L','N','COM','S1','S2','S3','S4']; loads = ['L1','L2','L3','L4'].map(x => ({ t:x, kind:'lamp' })); swGroup = ['COM','S1','S2','S3','S4']; }
  else if(t === 'relay') { terms = ['L-in','N-in','L-Out','N-Out']; loads = [{ t:'L-Out', kind:'box', lbl:'الجهاز', ret:'N-Out' }]; }
  else if(t === 'dc') { terms = ['V+','V−','V− ','V+ ']; buses = ['P','M']; busLbl = 'مصدر DC (بطارية / منظومة)'; loads = [{ t:'V+ ', kind:'box', lbl:'الحمل DC', ret:'V− ' }]; }
  else return null;

  const wide = ['mini1','relay','socket','motionlight'].includes(t), W = 360, x0 = wide ? 60 : 52, x1 = wide ? 300 : 320;
  const busY = { L:28, P:28, N:50, M:50, E:72 };
  const busCls = { L:'c-L', N:'c-N', E:'c-E', P:'c-P', M:'c-M' };
  const busName = { L:'الحار', N:'البارد', E:'الأرضي', P:'V+ موجب', M:'V− سالب' };
  const boxY = 104, tY = 118, loadY = 206, retY = 252;
  const xs = terms.map((_, i) => terms.length === 1 ? (x0 + x1) / 2 : x0 + i * (x1 - x0) / (terms.length - 1));
  const gap = (x1 - x0) / (terms.length - 1), tight = gap < 40;
  const X = name => xs[terms.indexOf(name)];
  const upMap = { 'L':'L','L-in':'L','N':'N','N-in':'N','E':'E','V+':'P','V−':'M' };
  let s = '';
  // البسبارات
  buses.forEach(b => {
    s += `<path class="bus ${busCls[b]}" data-stage="${b === 'P' ? 'L' : b === 'M' ? 'N' : b}" d="M14 ${busY[b]}H${W - 14}"/>`;
    s += `<text class="lbl" x="${W - 16}" y="${busY[b] - 5}" text-anchor="end">${busName[b]}</text>`;
  });
  s += `<text class="lbl" x="16" y="${busY[buses[0]] - 8}" text-anchor="start">${busLbl}</text>`;
  // خطوط الدخول
  terms.forEach((n, i) => {
    const b = upMap[n]; if(!b) return;
    s += `<path class="wire ${busCls[b]}" data-stage="${b === 'P' ? 'L' : b === 'M' ? 'N' : b}" d="M${xs[i]} ${tY - 8}V${busY[b]}"/><circle class="dot ${busCls[b]}" data-stage="${b === 'P' ? 'L' : b === 'M' ? 'N' : b}" cx="${xs[i]}" cy="${busY[b]}" r="3.4" style="fill:currentColor"/>`;
  });
  // الأحمال
  let maxRetX = 0, needBusReturn = false;
  loads.forEach((ld, k) => {
    const x = X(ld.t);
    s += `<path class="wire c-O" data-stage="load" d="M${x} ${tY + 8}V${loadY - 15}"/>`;
    s += loadSymbol(ld.kind, x, loadY, ld.lbl || (ld.kind === 'lamp' ? (tight ? `${k + 1}` : `ضوء ${k + 1}`) : ''), tight);
    if(ld.ret && ld.ret !== 'bus'){
      const rx = X(ld.ret);
      s += `<path class="wire c-N" data-stage="load" d="M${x} ${loadY + 15}V${retY}H${rx}V${tY + 8}"/>`;
    } else {
      s += `<path class="wire c-N" data-stage="load" d="M${x} ${loadY + 15}V${retY}"/>`;
      maxRetX = Math.max(maxRetX, x); needBusReturn = true;
    }
  });
  if(needBusReturn){
    s += `<path class="wire c-N" data-stage="load" d="M${maxRetX} ${retY}H22V${busY.N}"/><text class="lbl" x="${(22 + maxRetX) / 2}" y="${retY + 15}" text-anchor="middle">راجع البارد</text>`;
  }
  // السويج القديم
  if(swGroup){
    const sx = swGroup.map(X), a = Math.min(...sx) - 16, b = Math.max(...sx) + 16;
    swGroup.forEach(n => { s += `<path class="wire c-S" data-stage="sw" d="M${X(n)} ${tY + 8}V${loadY - 12}"/>`; });
    s += `<g data-stage="sw"><rect x="${a}" y="${loadY - 12}" width="${b - a}" height="32" rx="6" fill="#fff" stroke="#9a7d1c" stroke-dasharray="4 3"/><text class="lbl-ar" x="${(a + b) / 2}" y="${loadY + 8}"${b - a < 90 ? ' style="font-size:10.5px"' : ''}>سويجك القديم</text></g>`;
  }
  // الجهاز
  s += `<rect class="dev" x="30" y="${boxY}" width="${W - 60}" height="40" rx="8"/>`;
  terms.forEach((n, i) => {
    s += `<g class="term" data-term="${n.trim()}" tabindex="0" role="button" aria-label="طرف ${termName(n)}">${hit(xs[i], tY - 18, Math.min(48, gap), 50)}<circle cx="${xs[i]}" cy="${tY}" r="8"/><text x="${xs[i]}" y="${tY + 21}">${termName(n)}</text></g>`;
  });
  const H = loads.length || swGroup ? retY + 26 : tY + 44;
  const svg = `<svg class="${gap < 30 ? 'tight' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="مخطط ربط ${p.name}">${s}</svg>`;

  // المراحل
  const st = [
    { tags:['L','N','E'], b:'اطفي الجوزة', d:'من لوحة الكهرباء، وتأكد إن الضوء انطفى. لا تشتغل والكهرباء واصلة.', dim:true },
    { tags:['L'], b: t === 'dc' ? 'اربط الموجب V+' : 'اربط الحار', d: t === 'dc' ? 'من المصدر على طرف V+ بجهة الدخول.' : 'السلك الجاي من الجوزة على طرف الحار (L).' },
    { tags:['N','E'], b: t === 'dc' ? 'اربط السالب V−' : t === 'socket' ? 'اربط البارد والأرضي' : 'اربط البارد', d: t === 'dc' ? 'من المصدر على طرف V− بجهة الدخول.' : 'السلك الأزرق على طرف البارد (N)' + (t === 'socket' ? '، والأخضر بأصفر على الأرضي (E).' : '.') },
  ];
  if(loads.length) st.push({ tags:['load'], b: loads.length > 1 ? 'اربط خطوط الإنارة' : 'اربط خط الحمل', d: loads.length > 1 ? 'كل سلك ضوء على طرفه، بنفس ترتيب اللمسات.' : 'السلك اللي يروح للجهاز على طرف الخروج.' });
  if(swGroup) st.push({ tags:['sw'], b:'اربط سويجك القديم', d:'أسلاك السويج العادي على S (و COM إذا موجود)، حتى يبقى يشتغل باليد.' });
  if(t === 'motionlight') st.push({ tags:['L','N'], b:'اختار الوقت وشدة الإضاءة', d:'من المفتاحين الصغار على جنب الجهاز، قبل ما تثبّته بالحايط.' });
  st.push({ tags:['L','N','E','load','sw'], b: t.startsWith('mini') || t === 'relay' || t === 'dc' ? 'ثبّت الوحدة' : 'ثبّت الإطار والواجهة', d: t.startsWith('mini') ? 'دخّل الوحدة ببوكس الحايط ورا السويج.' : t === 'glass' || t === 'fan' || t === 'load' || t === 'socket' || t === 'motionlight' ? 'الإطار المعدني بالبراغي على بوكس الحايط، وبعدين ركّب الواجهة الزجاجية.' : 'ثبّتها بمكان جاف وبعيد عن الحرارة.' });
  st.push({ tags:['L','N','E','load','sw'], b: t === 'motionlight' ? 'شغّل الجوزة وجرّبه' : 'شغّل الجوزة واربطه بالتطبيق', d: t === 'motionlight' ? 'امشي كدامه، لازم ضوءه يشتغل وحده.' : 'الضوء الأزرق يرمش — كمّل من قسم «التطبيق».', lit:true });
  return { svg, stages: st };
}

// مساحة لمس أوسع من الدائرة حتى تنضغط بالإصبع
const hit = (x, y, w, h) => `<rect class="hit" x="${x - w / 2}" y="${y}" width="${w}" height="${h}"/>`;

function loadSymbol(kind, x, y, lbl, tight){
  let g = '';
  if(kind === 'lamp'){ const r = tight ? 11 : 14, d = r * .66; g = `${tight ? `<path class="wire c-O" d="M${x} ${y - 15}V${y - r}"/><path class="wire c-N" d="M${x} ${y + r}V${y + 15}"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}"/><path d="M${x - d} ${y - d}L${x + d} ${y + d}M${x + d} ${y - d}L${x - d} ${y + d}"/>`; }
  else if(kind === 'fan') g = `<circle cx="${x}" cy="${y}" r="14"/><path d="M${x} ${y}c0-7 6-9 8-6M${x} ${y}c-6 3-11-1-9-4M${x} ${y}c5 4 3 10 0 10"/>`;
  else g = `<rect x="${x - 29}" y="${y - 15}" width="58" height="30" rx="5"/>`;
  return `<g class="load" data-stage="load">${g}<text class="lbl-ar" x="${kind === 'box' ? x : kind === 'fan' ? x - 25 : x + (tight ? 9 : 19)}" y="${kind === 'box' ? y + 4 : y + 29}" style="font-size:10.5px">${lbl || ''}</text></g>`;
}

function breakerSVG(p){
  const poles = { breaker1:['N','L'], breaker2:['L','N'], breaker3:['L1','L2','L3'], breaker4:['L1','L2','L3','N'] }[p.wiring];
  const W = 360, cls = { L:'c-L', N:'c-N', L1:'c-L', L2:'c-L2', L3:'c-L3' };
  const busNames = { L:'الحار', N:'البارد', L1:'حار 1', L2:'حار 2', L3:'حار 3' };
  const order = poles.slice().sort((a, b) => (a === 'N') - (b === 'N'));
  const busY = {}; order.forEach((b, i) => busY[b] = 22 + i * 18);
  const topY = 22 + order.length * 18 + 30;
  const xs = poles.map((_, i) => poles.length === 1 ? W / 2 : 120 + i * (120 / (poles.length - 1)));
  const devTop = topY + 10, devBot = devTop + 120, botY = devBot - 10, loadY = devBot + 46;
  let s = '';
  order.forEach(b => {
    s += `<path class="bus ${cls[b]}" data-stage="in" d="M14 ${busY[b]}H${W - 14}"/><text class="lbl" x="${W - 16}" y="${busY[b] - 4}" text-anchor="end">${busNames[b]}</text>`;
  });
  s += `<text class="lbl" x="16" y="12" text-anchor="start">من العدّاد / الخط الرئيسي</text>`;
  s += `<rect class="dev" x="${xs[0] - 34}" y="${devTop}" width="${xs[xs.length - 1] - xs[0] + 68}" height="120" rx="8"/>`;
  s += `<rect x="${W / 2 - 18}" y="${devTop + 44}" width="36" height="30" rx="5" fill="#c8372d" opacity=".85"/>`;
  poles.forEach((n, i) => {
    s += `<path class="wire ${cls[n]}" data-stage="in" d="M${xs[i]} ${topY - 8}V${busY[n]}"/><circle class="dot ${cls[n]}" data-stage="in" cx="${xs[i]}" cy="${busY[n]}" r="3.4" style="fill:currentColor"/>`;
    s += `<path class="wire ${cls[n]}" data-stage="out" d="M${xs[i]} ${botY + 8}V${loadY - 14}"/>`;
    s += `<g class="term" data-term="${n}" data-side="in" tabindex="0" role="button" aria-label="دخول ${termName(n, true)}">${hit(xs[i], topY - 16, 40, 44)}<circle cx="${xs[i]}" cy="${topY}" r="8"/><text x="${xs[i]}" y="${topY + 20}">${termName(n, true)}</text></g>`;
    s += `<g class="term" data-term="${n}" data-side="out" tabindex="0" role="button" aria-label="خروج ${termName(n, true)}">${hit(xs[i], botY - 28, 40, 44)}<circle cx="${xs[i]}" cy="${botY}" r="8"/><text x="${xs[i]}" y="${botY - 13}">${termName(n, true)}</text></g>`;
  });
  s += `<g class="load" data-stage="out"><rect x="70" y="${loadY - 14}" width="${W - 140}" height="34" rx="6"/><text class="lbl-ar" x="${W / 2}" y="${loadY + 7}">خطوط البيت (الأحمال)</text></g>`;
  const svg = `<svg viewBox="0 0 ${W} ${loadY + 30}" role="img" aria-label="مخطط ربط ${p.name}">${s}</svg>`;
  const stages = [
    { tags:['in','out'], b:'اطفي الرئيسي', d:'الجوزة الذكية تنربط باللوحة؛ لازم تفصل الكهرباء الرئيسية أول.', dim:true },
    { tags:['in'], b:'اربط الدخول من فوق', d:'الأسلاك الجاية من العدّاد أو الخط الرئيسي على الأطراف العليا، كل طرف حسب حرفه.' },
    { tags:['out'], b:'اربط الخروج من جوّه', d:'أسلاك خطوط البيت على الأطراف السفلى.' + (p.leakage ? ' بارد الخط لازم يطلع من الجوزة نفسها وما ينخلط ويا بارد خط ثاني، وإلا تفصل.' : '') },
    { tags:['in','out'], b:'ركّبها على السكة', d:'تتثبت على سكة DIN باللوحة مثل أي جوزة عادية.' },
    { tags:['in','out'], b:'شغّل واربطها بالتطبيق', d: p.modes.length ? 'بعدها تطفي وتشغّل الخط وتجدوله من التلفون.' : 'بعدها تطفي وتشغّل الخط من التلفون.', lit:true },
  ];
  return { svg, stages, breaker:true };
}

/* الواجهة والظهر (للسويجات الزجاجية) */
function plateFaces(p){
  const g = p.gangs || 1;
  const pos = { 1:[[100,100]], 2:[[75,100],[125,100]], 3:[[60,100],[100,100],[140,100]], 4:[[75,78],[125,78],[75,124],[125,124]] }[g];
  // ترتيب اللمسات مثل القراءة العربية: من اليمين
  const front = `<svg viewBox="0 0 200 200" aria-hidden="true"><rect x="4" y="4" width="192" height="192" rx="16" fill="#fff" stroke="#d5dde1"/>
    ${pos.map(([x, y], i) => `<circle cx="${200 - x}" cy="${y}" r="15" fill="none" stroke="#a9b4ba" stroke-width="2"/><text x="${200 - x}" y="${y + 32}" text-anchor="middle" font-size="10" fill="#33423c">${i + 1}</text>`).join('')}
    <circle cx="160" cy="30" r="3" fill="#a9b4ba"/></svg>`;
  // بالظهر المكان معكوس: الطرف Lk يكون خلف اللمسة k بالضبط
  const terms = ['L','N', ...pos.map((_, i) => 'L' + (i + 1))];
  // حتى 3 خطوط: كل طرف Lk فوق لمسته بالضبط؛ الرباعي صفّين فنوصل بخط
  const tx = g <= 3 ? [18, 38, ...pos.map(([x]) => x)] : terms.map((_, i) => 30 + i * (140 / (terms.length - 1)));
  const back = `<svg viewBox="0 0 200 200" aria-hidden="true"><rect x="4" y="4" width="192" height="192" rx="16" fill="#e3e7e4" stroke="#c4ccc8"/>
    <rect x="8" y="22" width="184" height="34" rx="6" fill="#cfd6d2"/>
    ${pos.map(([x, y], i) => { const bx = x; const t = tx[i + 2]; return `<circle cx="${bx}" cy="${y}" r="15" fill="none" stroke="#9aa5a0" stroke-dasharray="3 3"/><path d="M${t} 47 L${bx} ${y - 15}" stroke="#1c8ad6" stroke-width="1.2" stroke-dasharray="3 2" fill="none"/>`; }).join('')}
    ${terms.map((t, i) => `<circle cx="${tx[i]}" cy="39" r="7" fill="#fff" stroke="#17221e"/><text x="${tx[i]}" y="70" text-anchor="middle" font-size="9" font-weight="700" fill="#17221e">${termName(t)}</text>`).join('')}
    <text x="100" y="186" text-anchor="middle" font-size="10" fill="#33423c">الظهر: كل طرف خلف لمسته</text></svg>`;
  return { front, back };
}

/* حاسبة الحمل */
const LAMPS = [['LED 9 واط', 9], ['LED 12 واط', 12], ['LED 18 واط', 18], ['سبوت 7 واط', 7], ['ثريا LED 60 واط', 60], ['فلورسنت 36 واط', 36], ['هالوجين 100 واط', 100]];
function loadCalc(g, max){
  const rows = Array.from({ length: g }, (_, i) => `
    <div class="load-row" data-row="${i}" data-max="${max}">
      <span class="lname">الخط ${i + 1}</span>
      <div class="load-ctl">
        <select aria-label="نوع الضوء بالخط ${i + 1}">${LAMPS.map(([n, w], k) => `<option value="${w}" ${k === 1 ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <div class="qty"><button type="button" data-d="-1" aria-label="إنقاص">−</button><output>4</output><button type="button" data-d="1" aria-label="زيادة">+</button></div>
      </div>
      <div class="meter"><span class="digits"><span>0</span> W</span><div class="track"><div class="fill"></div></div><span class="muted" style="font-size:.85rem">/ ${max}</span></div>
    </div>`).join('');
  return `<div class="load-calc">${rows}</div>`;
}
function bindLoadCalc(root){
  $$('.load-row', root).forEach(row => {
    const sel = $('select', row), out = $('output', row), dig = $('.digits span', row), fill = $('.fill', row), meter = $('.meter', row);
    const max = +row.dataset.max;
    let shown = 0, raf;
    const update = () => {
      const w = (+sel.value) * (+out.value);
      fill.style.width = Math.min(100, w / max * 100) + '%';
      w > max ? meter.setAttribute('data-over', '') : meter.removeAttribute('data-over');
      $('.muted', meter).textContent = w > max ? `/ ${max} — أكثر من المسموح، وزّعها على خطين` : `/ ${max}`;
      const from = shown, t0 = performance.now();
      cancelAnimationFrame(raf);
      const stepF = now => { const k = Math.min(1, (now - t0) / 350); shown = Math.round(from + (w - from) * (1 - Math.pow(1 - k, 3))); dig.textContent = shown; if(k < 1) raf = requestAnimationFrame(stepF); };
      raf = requestAnimationFrame(stepF);
      meter.setAttribute('aria-label', `${w} واط من ${max}${w > max ? '، أكثر من المسموح' : ''}`);
    };
    sel.addEventListener('change', update);
    $$('button', row).forEach(b => b.addEventListener('click', () => { out.value = Math.max(0, Math.min(40, +out.value + +b.dataset.d)); update(); }));
    update();
  });
}

/* محتويات العلبة */
const BOX_ICON = {
  'كيبل': '<svg viewBox="0 0 40 40"><rect x="5" y="9" width="9" height="13" rx="2"/><path d="M7.5 9V5M11.5 9V5M9.5 22v5a7 7 0 0 0 14 0V15a4 4 0 0 1 8 0v7"/><rect x="28" y="22" width="7" height="11" rx="2"/></svg>',
  'الثرموستات': '<svg viewBox="0 0 40 40"><rect x="6" y="6" width="28" height="28" rx="4"/><rect x="11" y="11" width="18" height="12" rx="1.5"/><path d="M13 28.5h2M19 28.5h2M25 28.5h2"/></svg>',
  'ريموت': '<svg viewBox="0 0 40 40"><path d="M5 23c0-6 7-9 15-9s15 3 15 9-7 8-15 8-15-2-15-8z"/><path d="M14 9a9 9 0 0 1 12 0"/></svg>',
  'السويج': '<svg viewBox="0 0 40 40"><rect x="6" y="6" width="28" height="28" rx="4"/><circle cx="20" cy="20" r="5"/></svg>',
  'إطار': '<svg viewBox="0 0 40 40"><rect x="6" y="6" width="28" height="28" rx="2"/><rect x="12" y="12" width="16" height="16"/><circle cx="9" cy="20" r="1.4"/><circle cx="31" cy="20" r="1.4"/></svg>',
  'براغي': '<svg viewBox="0 0 40 40"><path d="M12 8h8M16 8v22l-2 3M26 12h8M30 12v20l-2 3"/><path d="M14 13h4M14 18h4M14 23h4M28 17h4M28 22h4M28 27h4"/></svg>',
  'دليل': '<svg viewBox="0 0 40 40"><path d="M8 8h18l6 6v18H8z"/><rect x="13" y="16" width="8" height="8"/><path d="M24 18h4M24 22h4M13 28h15"/></svg>',
};
function boxIcon(item){
  const k = Object.keys(BOX_ICON).find(k => item.includes(k));
  return BOX_ICON[k] || BOX_ICON['السويج'];
}

/* ===================== صفحة المنتج ===================== */
const sheet = $('#sheet');
let lastFocus = null;
function openProduct(id, tab){
  const p = byId[id]; if(!p){ return; }
  stat('product', id);
  const sold = !inStock(p);
  const cat = categories.find(c => c.id === p.cat);
  const wiring = wiringSVG(p);
  const isGlassGangs = p.wiring === 'glass';
  const onTrack = ['track','trackplug'].includes(p.wiring), plugs = products.filter(q => q.wiring === 'trackplug');
  const noApp = onTrack || ['rfremote','motionlight'].includes(p.wiring);
  const faces = isGlassGangs ? plateFaces(p) : null;
  let color = p.colors?.[0] || null;
  const COLOR_HEX = { 'أبيض':'#ffffff', 'أسود':'#151515', 'ذهبي':'#cfa95c', 'رصاصي':'#8a8e93' };

  const root = p.parent || p.id, types = products.filter(q => q.id === root || q.parent === root);
  const extra = p.addon && !sold && inStock(byId[p.addon.id]) ? byId[p.addon.id] : null;

  const noWire = {
    plug: 'ما يحتاج أي أسلاك: تشبكه بالبلك، وتشبك جهازك بيه.',
    trackplug: 'ما يحتاج أسلاك: يتركب على السجة بس، وما ينشبك ببلك الحايط.',
    bulb: 'ما يحتاج أسلاك: تسكره بمكان المصباح العادي. خلي السويج العادي مال الضوء دائماً شغّال حتى يبقى متصل.',
    rfremote: `ما يحتاج أسلاك. يشتغل ويا السويجات اللي تدعم الريموت: ${products.filter(q => q.rf).map(q => `<a href="#p/${q.id}">${byId[q.parent].name}</a>`).join('، ')}.`,
    wireless: 'ما يحتاج تأسيس كهرباء: تحطّه بمكانه وتضيفه على التطبيق.',
    thermostat: `الثرموستات نفسه ياخذ كهربته من البطاريات أو كيبل التايب سي. أما ربطه بالتبريد المركزي أو التدفئة فيختلف حسب نوع الجهاز، <a href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('هلا، أريد أركّب الثرموستات الذكي، جهازي هو: ')}" target="_blank" rel="noopener">اكتبلنا نوع جهازك على الواتساب</a> قبل ما تشتري.`,
  }[p.wiring];

  const tabs = [['specs','المواصفات'], ...(FX.has(p) ? [['features','الميزات']] : []), ['wiring','طريقة الربط'], ['box','بالعلبة'], ...(noApp ? [] : [['app','التطبيق']])];
  $('#sheet-body').innerHTML = `
    <div class="sheet-top" style="--paint:${PAINT[p.cat]}">
      <div class="sheet-bar">
        <span class="crumb">${cat.name}</span>
        <button type="button" class="icon-btn" data-close aria-label="إغلاق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <div class="sheet-hero">
        <div class="flip"><div class="flip-inner"><div class="face face--front"><img src="${encodeURI(p.img)}" alt="${esc(p.name)}"></div></div></div>
        <div class="sheet-info">
          <h2 id="sheet-title">${p.name}</h2>
          <p class="desc">${p.desc}</p>
          ${types.length > 1 ? `<div class="types" role="group" aria-label="نوع السويج">${types.map(q => `<a href="#p/${q.id}" data-type="${q.id}"${q === p ? ' aria-current="true"' : ''}>${q.type}</a>`).join('')}</div>${p.typeNote ? `<p class="type-note">${p.typeNote}</p>` : ''}` : ''}
          ${p.colors?.length > 1 ? `<div class="colors" role="radiogroup" aria-label="اللون"><span>اللون: <b id="color-name">${p.colors[0]}</b></span>${p.colors.map((c, i) => `<button type="button" class="swatch" role="radio" aria-checked="${i === 0}" aria-label="${c}" data-color="${c}" style="background:${COLOR_HEX[c] || '#ccc'}"></button>`).join('')}</div>` : ''}
          <div class="sheet-price">${p.oldPrice ? `<del>${fmt(p.oldPrice)}</del>` : ''}${iqd(p.price)}</div>
          ${sold ? '<p class="stock-note">نفدت الكمية حالياً — راسلنا على الواتساب حتى نبلّغك أول ما يوصل.</p>' : `
          ${extra ? `<label class="addon"><input type="checkbox" id="addon"${p.addon.on ? ' checked' : ''}><span>${p.addon.label}</span><b>+${iqd(extra.price)}</b></label>
          <p class="addon-sum">المجموع: <b id="sheet-total"></b></p>` : ''}
          <div class="sheet-buy">
            <div class="qty"><button type="button" data-q="-1" aria-label="إنقاص">−</button><output id="sheet-qty">1</output><button type="button" data-q="1" aria-label="زيادة">+</button></div>
            <button type="button" class="btn btn-ink" id="sheet-add">أضف للسلة</button>
          </div>`}
        </div>
      </div>
    </div>
    <div class="tabs" role="tablist" aria-label="معلومات المنتج">
      ${tabs.map(([k, n], i) => `<button type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${n}</button>`).join('')}
    </div>
    <div class="panel" role="tabpanel" id="panel-specs" aria-labelledby="tab-specs">
      <h3>المواصفات</h3>
      <dl class="specs">${[...(p.specs || []), ...FX.specs(p)].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}<dt>الضمان</dt><dd>سنة</dd></dl>
      ${p.neutral ? `<div class="callout">هذا المنتج <b>يحتاج سلك بارد (نيوترال)</b> ببوكس الحايط ورا السويج. <a href="#neutral" data-close>شلون أعرف إذا عندي نيوترال؟</a></div>` : ''}
    </div>
    ${FX.has(p) ? `<div class="panel" role="tabpanel" id="panel-features" aria-labelledby="tab-features" hidden>${FX.panel(p)}</div>` : ''}
    <div class="panel" role="tabpanel" id="panel-wiring" aria-labelledby="tab-wiring" hidden>
      ${wiring ? `
        <div class="warn" role="note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg><span>اطفي الكهرباء قبل الربط. إذا مو متأكد، خلي كهربائي يركّبه${''} — عدنا تركيب ببغداد والأجور بالاتفاق.</span></div>
        ${faces ? `<h3>الواجهة والظهر</h3>
          <div class="flip" id="plate-flip" data-side="front" style="width:min(64vw,240px)">
            <div class="flip-inner"><div class="face face--front">${faces.front}</div><div class="face face--back">${faces.back}</div></div>
          </div>
          <div style="text-align:center;margin-top:12px"><button type="button" class="btn btn-glass btn-sm" id="flip-btn">اقلب السويج وشوف ظهره</button></div>` : ''}
        <h3>المخطط خطوة بخطوة</h3>
        <div class="wd-wrap">
          <div>
            <div class="wd" id="wd">${wiring.svg}</div>
            <p class="term-info" id="term-info" aria-live="polite">اضغط على أي طرف بالمخطط حتى نشرحلك وين يروح.</p>
          </div>
          <ol class="stages" id="stages">${wiring.stages.map((s, i) => `<li><button type="button" data-st="${i}"><span class="n">${i + 1}</span><span><b>${s.b}</b><small>${s.d}</small></span></button></li>`).join('')}</ol>
        </div>
        <p class="muted" style="margin-top:14px;font-size:.9rem">أسماء الأطراف ممكن تختلف شوية حسب الموديل — اتبع الكتابة المطبوعة على ظهر الجهاز.</p>
        ${isGlassGangs ? `<h3>حاسبة الحمل: كم ضوء يتحمّل كل خط؟</h3><p class="muted" style="margin-bottom:12px">كل خط يتحمّل ${p.watts || 600} واط. اختار نوع وعدد الأضواء:</p>${loadCalc(p.gangs, p.watts || 600)}` : ''}
      ` : `<p style="font-size:1.05rem">${noWire}</p>`}
      ${onTrack ? `<h3>${p.wiring === 'track' ? 'شلون تتركب البلكات عليها' : 'شلون يتركب على السجة'}</h3>${TRACK.demoHTML(p.wiring === 'track' ? plugs : [p])}
        ${p.wiring === 'track' ? `<p style="margin:14px 0 8px">السجة تاخذ بلكاتها الخاصة بس:</p>
        <ul class="tk-buy">${plugs.map(q => `<li><a href="#p/${q.id}">${q.name}</a><span>${iqd(q.price)}</span><button type="button" class="btn btn-ink btn-sm" data-plug="${q.id}" aria-label="أضف ${q.name} للسلة">أضف للسلة</button></li>`).join('')}</ul>`
        : '<p style="margin-top:14px">يحتاج سجة: <a href="#p/19/wiring">سجة 30 سم</a> أو <a href="#p/30/wiring">سجة 40 سم</a>.</p>'}` : ''}
    </div>
    <div class="panel" role="tabpanel" id="panel-box" aria-labelledby="tab-box" hidden>
      <h3>شنو يجي بعلبة المنتج</h3>
      ${p.box ? `<ul class="box-list">${p.box.map(b => `<li>${boxIcon(b)}<span>${b}</span></li>`).join('')}</ul>${p.boxNote ? `<p style="margin-top:12px">${p.boxNote}</p>` : ''}`
        : `<p>محتويات العلبة لهذا المنتج نأكدها لك قبل الشحن. <a href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('شنو يجي بعلبة ' + p.name + '؟')}" target="_blank" rel="noopener">اسألنا على الواتساب</a>.</p>`}
      <div class="callout">ضمان سنة على المنتج. التوصيل ${iqd(DELIVERY_FEE)} لكل المحافظات.</div>
    </div>
    ${noApp ? '' : `<div class="panel" role="tabpanel" id="panel-app" aria-labelledby="tab-app" hidden>
      <h3>الربط بتطبيق Smart Life</h3>
      <ol class="stages">${appSteps(p).map((s, i) => `<li><button type="button" tabindex="-1" aria-current="${i === 0 ? 'step' : 'false'}"><span class="n">${i + 1}</span><span><b>${s[0]}</b><small>${s[1]}</small></span></button></li>`).join('')}</ol>
      ${p.rf ? `<div class="callout">إذا احتاجيت مساعدة بربط الريموت، <a href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('هلا، شلون أربط ريموت RF433 بالسويج؟')}" target="_blank" rel="noopener">راسلنا على الواتساب</a>.</div>` : ''}
      <div class="callout">الشرح الكامل مع الصور بقسم <a href="#pair" data-close>الربط بالتطبيق</a>.</div>
    </div>`}
  `;

  // التبويبات
  const tabBtns = $$('[role="tab"]', sheet);
  const showTab = k => {
    tabBtns.forEach(b => { const on = b.id === 'tab-' + k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    const bar = $('.tabs', sheet), a = $('#tab-' + k, sheet).getBoundingClientRect(), r = bar.getBoundingClientRect();
    bar.scrollLeft += a.left < r.left + 12 ? a.left - r.left - 12 : a.right > r.right - 12 ? a.right - r.right + 12 : 0;
    $$('.panel', sheet).forEach(pn => pn.hidden = pn.id !== 'panel-' + k);
  };
  tabBtns.forEach((b, i) => {
    b.addEventListener('click', () => showTab(b.id.slice(4)));
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if(!d) return;
      const n = tabBtns[(i + d + tabBtns.length) % tabBtns.length]; n.focus(); n.click();
    });
  });

  // الشراء
  if(!sold){
    let q = 1;
    $$('[data-q]', sheet).forEach(b => b.addEventListener('click', () => { q = Math.max(1, Math.min(99, q + +b.dataset.q)); $('#sheet-qty').value = q; $('#sheet-qty').textContent = q; total(); }));
    const box = $('#addon');
    const total = () => { if(box) $('#sheet-total').textContent = iqd(p.price * q + (box.checked ? extra.price : 0)); };
    box?.addEventListener('change', total); total();
    $('#sheet-add').addEventListener('click', () => {
      addAndTell(p.id, q, color);
      if(box?.checked){ Cart.add(extra.id, 1, extra.colors?.[0] || null); toast(`انضاف ${p.name}${q > 1 ? ` × ${q}` : ''} و${extra.name}`); }
    });
  }
  $$('.swatch', sheet).forEach(s => s.addEventListener('click', () => {
    color = s.dataset.color; $('#color-name').textContent = color; $$('.swatch', sheet).forEach(x => x.setAttribute('aria-checked', String(x === s)));
  }));

  // النوع: يبدّل السويج بنفس الصفحة
  $$('[data-type]', sheet).forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const top = sheet.scrollTop;
    history.replaceState(null, '', a.getAttribute('href'));
    openProduct(a.dataset.type);
    sheet.scrollTop = top; $('[data-type][aria-current="true"]', sheet)?.focus({ preventScroll:true });
  }));

  // القلب
  $('#flip-btn')?.addEventListener('click', e => {
    const f = $('#plate-flip'); const back = f.dataset.side === 'front';
    f.dataset.side = back ? 'back' : 'front';
    e.currentTarget.textContent = back ? 'رجّع للواجهة' : 'اقلب السويج وشوف ظهره';
  });

  // المخطط والمراحل
  if(wiring){
    const wd = $('#wd'), info = $('#term-info');
    const setStage = i => {
      const st = wiring.stages[i];
      $$('#stages button', sheet).forEach((b, k) => b.setAttribute('aria-current', k === i ? 'step' : 'false'));
      $$('[data-stage]', wd).forEach(el => el.classList.toggle('dim', st.dim ? true : !st.tags.includes(el.dataset.stage)));
      $$('.load', wd).forEach(l => l.classList.toggle('lit', !!st.lit));
      if(wiring.track) TRACK.showStep(wd, i);
    };
    $$('#stages button', sheet).forEach(b => b.addEventListener('click', () => setStage(+b.dataset.st)));
    setStage(wiring.start ?? wiring.stages.length - 1);
    const pick = el => {
      $$('.term', wd).forEach(t => t.classList.toggle('sel', t === el));
      const n = el.dataset.term, side = el.dataset.side;
      const ctx = wiring.breaker ? 'breaker' : '';
      let txt = termInfo(n.replace(/\s/g, ''), ctx);
      if(wiring.breaker) txt = (side === 'in' ? 'دخول (فوق): ' : 'خروج (جوّه): ') + (n === 'N' ? 'السلك البارد.' : n === 'L' ? 'السلك الحار.' : txt);
      if(p.wiring === 'fan' && n === 'L1') txt = 'خروج للمروحة السقفية.';
      if(p.wiring === 'load' && n === 'L1') txt = `خروج ${p.amps >= 40 ? 'للسخان' : 'للمكيف'} — استعمل سلك يتحمّل ${p.amps} أمبير.`;
      const nm = termName(n, wiring.breaker);
      info.innerHTML = `<b>${nm}</b> — ${txt}${nm !== n ? ` <span class="muted">مكتوب على الجهاز <bdi>${n}</bdi>.</span>` : ''}`;
    };
    $$('.term', wd).forEach(t => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(t); } });
    });
  }
  if(isGlassGangs) bindLoadCalc(sheet);
  FX.bind(sheet);
  TRACK.bind(sheet);
  $$('[data-plug]', sheet).forEach(b => b.addEventListener('click', () => addAndTell(b.dataset.plug)));
  if(tab && $('#tab-' + tab, sheet)) showTab(tab);

  if(!sheet.open){ lastFocus = document.activeElement; sheet.showModal(); }
  sheet.scrollTop = 0;
  $('[data-close]', sheet).focus();
  document.title = `${p.name} — سويجو`;
}
function appSteps(p){
  const press = p.wiring === 'bulb' ? 'طفّي وشغّل المصباح من السويج العادي 3 مرات لحد ما يرمش بسرعة (الطريقة الشائعة).'
    : p.leakage ? 'دوس مطوّل على زر CONNECTING لحد ما ضوء WIFI يرمش بسرعة.'
    : p.wiring === 'thermostat' ? 'خليه بوضع الاقتران حسب الدليل اللي وياه، لحد ما علامة الواي فاي بالشاشة ترمش.'
    : p.wiring?.startsWith('breaker') ? 'دوس على زر الجوزة لمدة 5 ثواني تقريباً لحد ما ضوء الواي فاي يرمش بسرعة.'
    : p.cat === 'more' ? 'دوس على زر الجهاز (أو زر إعادة الضبط) 5 ثواني لحد ما الضوء يرمش بسرعة.'
    : 'دوس على اللمسة أو زر الجهاز 5 إلى 6 ثواني لحد ما الضوء الأزرق يرمش بسرعة.';
  if(p.zigbee) return [
    ['اربط روتر زكبي أول', 'شغّل <a href="#p/6">روتر زكبي</a> وضيفه على تطبيق Smart Life.'],
    ['وضع الاقتران', press],
    ['أضف السويج من صفحة الروتر', 'بالتطبيق افتح روتر زكبي، واختار إضافة جهاز.'],
    ['سمّيه', 'مثل «ضوء الصالة». خلص، صار تتحكم بيه من أي مكان.'],
  ];
  return [
    ['نزّل Smart Life وسوّي حساب', 'من App Store أو Google Play.'],
    ['تلفونك على واي فاي 2.4GHz', 'الأجهزة ما تتصل على شبكة 5GHz.'],
    ['وضع الاقتران', press],
    ['أضف الجهاز', 'بالتطبيق اضغط + ثم «إضافة جهاز»، وشغّل البلوتوث والموقع حتى يلكاه.'],
    ['اكتب باسورد الواي فاي وسمّيه', 'مثل «ضوء الصالة». خلص، صار تتحكم بيه من أي مكان.'],
  ];
}
function closeSheet(){
  if(sheet.open) sheet.close();
}
sheet.addEventListener('close', () => {
  document.title = 'سويجو — سويجات ذكية لبيتك';
  if(location.hash.startsWith('#p/')) history.replaceState(null, '', location.pathname + location.search);
  lastFocus?.focus?.();
});
sheet.addEventListener('click', e => {
  const c = e.target.closest('[data-close]');
  if(c){ const href = c.getAttribute('href'); closeSheet(); if(href) setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior:'smooth' }), 30); if(href) e.preventDefault(); return; }
  if(e.target === sheet) closeSheet();
});

function route(){
  const m = location.hash.match(/^#p\/(\w+)(?:\/(\w+))?/);
  if(m) openProduct(m[1], m[2]);
  else if(sheet.open) sheet.close();
}
window.addEventListener('hashchange', route);

/* ===================== النيوترال ===================== */
function initNeutral(){
  const res = $('#neutral-result'), illus = $('#box-illus');
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('هلا، هاي صورة بوكس الحايط ورا سويجي، بيه نيوترال؟')}`;
  const show = v => {
    illus.dataset.neutral = v;
    $$('#neutral .seg button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.neutral === v)));
    res.innerHTML = v === 'yes'
      ? `<h3>تمام، تكدر تركّب أي سويج زجاجي أو ميني سويج.</h3><p>اختار حسب عدد الأضواء اللي يشغّلها سويجك الحالي.</p>
         <ul><li><a href="#cat-glass">السويجات الزجاجية</a> — تبدّل السويج القديم.</li><li><a href="#cat-mini">الميني سويج</a> — يبقى سويجك القديم وتنخفي الوحدة خلفه.</li></ul>`
      : `<h3>بدون نيوترال، السويجات الذكية ما تشتغل بهذا المكان.</h3><p>عندك ثلاث خيارات:</p>
         <ul>
           <li>كهربائي يسحب سلك نيوترال لبوكس الحايط — <b>عدنا تركيب ببغداد</b> والأجور بالاتفاق.</li>
           <li>تتحكم بالخط كلّه من اللوحة عن طريق <a href="#cat-breakers">جوزة ذكية</a> (اللوحة بيها نيوترال).</li>
           <li>تستعمل <a href="#p/13">مصباح ذكي</a> أو <a href="#p/12">مقبس محمول</a> — ما يحتاجن أسلاك.</li>
         </ul>
         <p style="margin-top:10px">مو متأكد؟ <a href="${wa}" target="_blank" rel="noopener">صوّر بوكس الحايط ودزّ الصورة على الواتساب</a>.</p>`;
  };
  $$('#neutral .seg button').forEach(b => b.addEventListener('click', () => show(b.dataset.neutral)));
  const hl = $('#neutral [data-hl]');
  ['mouseenter','focus','click'].forEach(ev => hl.addEventListener(ev, () => { illus.setAttribute('data-hl', 'n'); if(illus.dataset.neutral === 'no') show('yes'); }));
  ['mouseleave','blur'].forEach(ev => hl.addEventListener(ev, () => illus.removeAttribute('data-hl')));
  show('yes');
}

/* ===================== خطوات التطبيق ===================== */
const PAIR = [
  { b:'نزّل تطبيق Smart Life', d:'من App Store أو Google Play، وسوّي حساب بإيميلك أو رقمك.', led:'off', l:'الجهاز طافي' },
  { b:'خلّي تلفونك على واي فاي 2.4GHz', d:'الأجهزة الذكية ما تتصل على 5GHz. إذا راوترك يطلع شبكتين، اختار اللي ما بيها 5G.', led:'off', l:'الجهاز طافي' },
  { b:'شغّل الجهاز وخلّيه بوضع الاقتران', d:'دوس على اللمسة أو زر الجهاز 5 إلى 6 ثواني لحد ما الضوء الأزرق يرمش بسرعة.', led:'fast', l:'يرمش بسرعة = جاهز للاقتران' },
  { b:'أضف الجهاز بالتطبيق', d:'اضغط + ثم «إضافة جهاز». شغّل البلوتوث والموقع حتى التطبيق يلكاه تلقائياً.', led:'fast', l:'التطبيق يدوّر عليه' },
  { b:'اكتب باسورد الواي فاي', d:'التطبيق يربطه خلال دقيقة تقريباً.', led:'slow', l:'يرمش ببطء = دا يتصل' },
  { b:'سمّيه وحطّه بغرفة', d:'مثل «ضوء الصالة». بعدها تكدر تسوي جدول تشغيل أو مشهد كامل.', led:'on', l:'ثابت = متصل' },
  { b:'اربطه بأليكسا أو جوجل (اختياري)', d:'من تطبيق أليكسا فعّل مهارة Smart Life، ومن Google Home اختار «Works with Google» ثم Smart Life، وسجّل بنفس الحساب.', led:'on', l:'"أليكسا، شغّلي ضوء الصالة"' },
];
function initPair(){
  const list = $('#pair-list'), dev = $('.pair-device'), led = $('#pair-led');
  let i = 0;
  list.innerHTML = PAIR.map(s => `<li><div><b>${s.b}</b><span>${s.d}</span></div></li>`).join('');
  const items = $$('li', list);
  const set = k => {
    i = Math.max(0, Math.min(PAIR.length - 1, k));
    items.forEach((li, n) => li.setAttribute('aria-current', n === i ? 'step' : 'false'));
    dev.dataset.led = PAIR[i].led; led.textContent = PAIR[i].l;
    $('#pair-pos').textContent = `${i + 1} من ${PAIR.length}`;
    $('#pair-prev').disabled = i === 0; $('#pair-next').disabled = i === PAIR.length - 1;
  };
  items.forEach((li, n) => li.addEventListener('click', () => set(n)));
  $('#pair-prev').addEventListener('click', () => set(i - 1));
  $('#pair-next').addEventListener('click', () => set(i + 1));
  set(0);
}

/* ===================== السلة والطلب ===================== */
const cartDlg = $('#cart');
const GOVS = ['بغداد','البصرة','نينوى','أربيل','السليمانية','دهوك','كركوك','الأنبار','ديالى','بابل','كربلاء','النجف','واسط','الديوانية','ميسان','ذي قار','المثنى','صلاح الدين'];
let checkoutOpen = false;
function openCart(){ checkoutOpen = false; renderCart(); if(!cartDlg.open) cartDlg.showModal(); }
cartDlg.addEventListener('click', e => { if(e.target === cartDlg || e.target.closest('[data-close]')) cartDlg.close(); });
cartDlg.addEventListener('close', () => $('#cart-open').focus());

function renderCart(){
  const root = $('#cart-body');
  const cart = Cart.get();
  if(!cart.length){
    root.innerHTML = `<div class="empty"><div class="plate"><span class="ring"></span></div><p>السلة فارغة.</p><button type="button" class="btn btn-ink" data-go="#shop">تصفّح المنتجات</button></div>`;
    $('[data-go]', root).addEventListener('click', () => { cartDlg.close(); $('#shop').scrollIntoView({ behavior:'smooth' }); });
    return;
  }
  const sub = Cart.subtotal(), code = Coupon.get(), disc = Coupon.discount(sub, code);
  const rule = COUPONS[code];
  root.innerHTML = `
    <div>${cart.map((it, i) => {
      const p = byId[it.id]; const price = p?.price ?? it.price;
      return `<div class="line" data-i="${i}">
        <img src="${encodeURI(p?.img || it.img || '')}" alt="">
        <div><h3>${esc(it.name)}</h3><div class="meta">${it.color ? `اللون: ${esc(it.color)} · ` : ''}${iqd(price)}</div>
          <div class="qty"><button type="button" data-d="-1" aria-label="إنقاص">−</button><output>${it.qty}</output><button type="button" data-d="1" aria-label="زيادة">+</button></div></div>
        <div class="end"><strong>${iqd(price * it.qty)}</strong><button type="button" class="rm">حذف</button></div>
      </div>`; }).join('')}</div>
    ${code ? `<div class="coupon-state">كود <b dir="ltr">${code}</b> مفعّل <button type="button" id="cp-rm">إزالة</button>
        <div>${disc ? `وفّرت ${iqd(disc)}` : `باقي ${iqd(rule.minTotal - sub + 1)} حتى يتفعّل الخصم`}</div>
        ${disc ? '' : `<div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, sub / rule.minTotal * 100)}%"></div></div>`}</div>`
      : `<div><div class="coupon"><input id="cp-in" placeholder="عندك كود خصم؟" aria-label="كود الخصم" autocomplete="off"><button type="button" class="btn btn-glass" id="cp-ap">تطبيق</button></div><div class="form-err" id="cp-err"></div></div>`}
    <div class="sum">
      <div><span>المنتجات</span><span>${iqd(sub)}</span></div>
      ${disc ? `<div class="disc"><span>خصم ${code}</span><span>−${iqd(disc)}</span></div>` : ''}
      <div><span>التوصيل</span><span>${iqd(DELIVERY_FEE)}</span></div>
      <div class="total"><span>الإجمالي</span><span>${iqd(sub - disc + DELIVERY_FEE)}</span></div>
    </div>
    <div id="checkout"></div>
  `;
  $$('.line', root).forEach(l => {
    const i = +l.dataset.i;
    $$('[data-d]', l).forEach(b => b.addEventListener('click', () => { const c = Cart.get(); c[i].qty = Math.max(1, Math.min(99, c[i].qty + +b.dataset.d)); Cart.set(c); renderCart(); }));
    $('.rm', l).addEventListener('click', () => { const c = Cart.get(); c.splice(i, 1); Cart.set(c); renderCart(); });
  });
  $('#cp-rm')?.addEventListener('click', () => { Coupon.set(''); renderCart(); });
  const apply = () => { const v = $('#cp-in').value.trim().toUpperCase(); if(!COUPONS[v]){ $('#cp-err').textContent = v ? 'الكود غير صحيح' : 'اكتب الكود أولاً'; return; } Coupon.set(v); renderCart(); };
  $('#cp-ap')?.addEventListener('click', apply);
  $('#cp-in')?.addEventListener('keydown', e => { if(e.key === 'Enter') apply(); });
  renderCheckout();
}
function renderCheckout(){
  const box = $('#checkout');
  if(!checkoutOpen){
    box.innerHTML = `<button type="button" class="btn btn-ink" style="width:100%" id="co-go">إتمام الطلب</button>`;
    $('#co-go').addEventListener('click', () => { checkoutOpen = true; renderCheckout(); $('#co-gov').focus(); });
    return;
  }
  const saved = JSON.parse(localStorage.getItem('swicho_addr') || '{}');
  box.innerHTML = `
    <form id="co-form" novalidate style="display:grid;gap:12px">
      <h3 style="font-family:var(--text);font-size:1.1rem">معلومات التوصيل</h3>
      <label class="field">المحافظة
        <select id="co-gov" required><option value="">اختار المحافظة</option>${GOVS.map(g => `<option ${saved.gov === g ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
      <label class="field">العنوان<textarea id="co-addr" required placeholder="المنطقة، المحلة، أقرب نقطة دالة">${esc(saved.addr || '')}</textarea></label>
      <label class="field">رقم الهاتف<input id="co-phone" type="tel" inputmode="numeric" required placeholder="07XXXXXXXXX" dir="ltr" value="${esc(saved.phone || '')}"></label>
      <label class="field">الاسم (اختياري)<input id="co-name" autocomplete="name" value="${esc(saved.name || '')}"></label>
      <label class="field" id="co-inst-wrap" style="display:flex;align-items:center;gap:10px;${saved.gov === 'بغداد' ? '' : 'display:none'}"><input type="checkbox" id="co-inst" style="width:22px;height:22px;flex:none"> أحتاج تركيب (بغداد — الأجور بالاتفاق)</label>
      <div class="form-err" id="co-err" aria-live="assertive"></div>
      <button type="submit" class="btn btn-ink" style="width:100%"><img src="whatsapp.png" alt="" width="22" height="22"> أرسل الطلب على الواتساب</button>
      <p class="muted" style="font-size:.85rem;text-align:center">الدفع عند الاستلام. ينفتح الواتساب برسالة جاهزة، بس دوس إرسال.</p>
    </form>`;
  $('#co-gov').addEventListener('change', e => { $('#co-inst-wrap').style.display = e.target.value === 'بغداد' ? 'flex' : 'none'; });
  $('#co-form').addEventListener('submit', e => {
    e.preventDefault();
    const gov = $('#co-gov').value, addr = $('#co-addr').value.trim(), phone = $('#co-phone').value.replace(/[\s-]/g, ''), name = $('#co-name').value.trim();
    const err = $('#co-err');
    $$('#co-form [aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
    const bad = (el, m) => { el.setAttribute('aria-invalid', 'true'); el.focus(); err.textContent = m; };
    if(!gov) return bad($('#co-gov'), 'اختار المحافظة حتى نحسب التوصيل.');
    if(!addr) return bad($('#co-addr'), 'اكتب العنوان حتى يوصلك المندوب.');
    if(!/^07\d{9}$/.test(phone)) return bad($('#co-phone'), 'رقم الهاتف لازم يبدي بـ 07 ويكون 11 رقم.');
    err.textContent = '';
    localStorage.setItem('swicho_addr', JSON.stringify({ gov, addr, phone, name }));
    const cart = Cart.get(), sub = Cart.subtotal(), code = Coupon.get(), disc = Coupon.discount(sub, code);
    const L = ['طلب من متجر سويجو'];
    if(name) L.push('الاسم: ' + name);
    L.push('المحافظة: ' + gov, 'العنوان: ' + addr, 'الهاتف: ' + phone);
    if(gov === 'بغداد' && $('#co-inst').checked) L.push('يحتاج تركيب: نعم');
    L.push('---', 'المنتجات:');
    cart.forEach(it => { const pr = byId[it.id]?.price ?? it.price; L.push(`- ${it.name}${it.color ? ` (${it.color})` : ''} × ${it.qty} = ${iqd(pr * it.qty)}`); });
    L.push('---', 'المنتجات: ' + iqd(sub));
    if(disc) L.push(`كود الخصم (${code}): −${iqd(disc)}`);
    L.push('التوصيل: ' + iqd(DELIVERY_FEE), 'الإجمالي: ' + iqd(sub - disc + DELIVERY_FEE));
    stat('order');
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(L.join('\n'))}`, '_blank', 'noopener');
  });
}

/* ===================== تشغيل ===================== */
document.addEventListener('DOMContentLoaded', () => {
  $('#year').textContent = new Date().getFullYear();
  renderCount();
  initHero();
  initPlan();
  initShop();
  FX.initHome(products);
  initNeutral();
  initPair();
  $('#cart-open').addEventListener('click', openCart);
  $('#gift-btn').addEventListener('click', e => {
    Coupon.set('BRHM'); navigator.clipboard?.writeText('BRHM').catch(() => {});
    e.currentTarget.textContent = 'انفعّل الكود'; toast('كود BRHM مفعّل بالسلة', true);
  });
  // ربط روابط المنتجات بدون قفزة الصفحة
  route();
});

window.SWICHO_APP = { byId };
})();
