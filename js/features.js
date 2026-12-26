// سويجو — تجارب الميزات: الجدولة، قراءة الأمبير، قفل الأطفال.
// يا منتج بيه يا ميزة: يتحدد بـ FEATURES داخل products.js
window.SWICHO_FEATURES = (function(){
'use strict';
const $ = (s, r) => r.querySelector(s);
const $$ = (s, r) => Array.from(r.querySelectorAll(s));

/* ---------- أدوات الوقت ---------- */
const clock = m => {
  m = ((Math.round(m) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
  return `${h % 12 || 12}:${mm} ${h < 12 ? 'ص' : 'م'}`;
};
const mins = n => n === 60 ? 'ساعة' : n === 120 ? 'ساعتين' : n === 90 ? 'ساعة ونص' : n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتين' : n <= 10 ? `${n} دقايق` : `${n} دقيقة`;
const secs = n => n === 1 ? 'ثانية' : n === 60 ? 'دقيقة' : n <= 10 ? `${n} ثواني` : `${n} ثانية`;
const hours = Array.from({ length: 24 }, (_, h) => h * 60);

/* ---------- الأوضاع ----------
   tl(v) يرجّع: مدة الخط، فترات التشغيل، علامات الوقت، وشرح النتيجة */
const MODES = {
  countdown: {
    name:'العد التنازلي', en:'Countdown',
    d:'تحدد مدة، ومن تخلص يطفي وحده.', ex:'تشغّله وتنام، وهو يطفي وحده بعد ساعة.',
    ctl:[{ k:'t', l:'يطفي بعد', opts:[15, 30, 60, 90, 120], v:60, f:mins }],
    tl:v => ({ len:v.t * 1.25, on:[[0, v.t]], marks:[[0, 'هسه'], [v.t, `بعد ${mins(v.t)}`]],
      say:`يبقى شغّال ${mins(v.t)}، وبعدها يطفي وحده.`,
      at:x => x < v.t ? `باقي ${mins(Math.max(1, Math.ceil(v.t - x)))}` : 'خلص الوقت' }),
  },
  schedule: {
    name:'الجدول', en:'Schedule',
    d:'يشتغل ويطفي بأوقات ثابتة، كل يوم أو بأيام تختارها.', ex:'ضوء الباب يشتغل المغرب ويطفي الصبح.',
    ctl:[{ k:'a', l:'يشتغل', opts:hours, v:18 * 60, f:clock }, { k:'b', l:'يطفي', opts:hours, v:23 * 60, f:clock }],
    tl:v => ({ len:1440, on: v.a === v.b ? [] : v.a < v.b ? [[v.a, v.b]] : [[0, v.b], [v.a, 1440]],
      marks:[[0, '12 ليل'], [360, '6 ص'], [720, '12 ظهر'], [1080, '6 م']],
      say: v.a === v.b ? 'اختار وقتين مختلفين للتشغيل والإطفاء.' : `كل يوم يشتغل ${clock(v.a)} ويطفي ${clock(v.b)}.`,
      at:clock }),
  },
  circulate: {
    name:'التكرار', en:'Circulate',
    d:'يشتغل فترة ويوكف فترة، ويعيدها وحده طول الوقت اللي تحدده.', ex:'مضخة أو ساحبة هوا تشتغل وترتاح بالتناوب.',
    ctl:[{ k:'a', l:'يشتغل', opts:[5, 10, 15, 30], v:15, f:mins }, { k:'b', l:'يوكف', opts:[5, 10, 15, 30], v:10, f:mins }],
    tl:v => {
      const on = [];
      for(let t = 0; t < 120; t += v.a + v.b) on.push([t, Math.min(120, t + v.a)]);
      return { len:120, on, marks:[[0, 'البداية'], [60, 'بعد ساعة'], [120, 'ساعتين']],
        say:`${mins(v.a)} شغّال، ${mins(v.b)} طافي، ويعيد.`,
        at:x => x < 1 ? 'البداية' : `بعد ${mins(Math.round(x))}` };
    },
  },
  random: {
    name:'العشوائي', en:'Random',
    d:'يشتغل ويطفي بأوقات متغيّرة ضمن فترة تحددها.', ex:'وأنت مسافر، البيت يبيّن بيه ناس.',
    ctl:[{ k:'a', l:'من', opts:[17, 18, 19, 20].map(h => h * 60), v:18 * 60, f:clock }, { k:'b', l:'إلى', opts:[22, 23, 24].map(h => h * 60), v:23 * 60, f:clock }],
    tl:v => {
      const on = [], len = v.b - v.a;
      let t = Math.random() * 25;
      while(t < len - 12){ const e = Math.min(len, t + 15 + Math.random() * 45); on.push([t, e]); t = e + 12 + Math.random() * 40; }
      return { len, on, marks:[[0, clock(v.a)], [len / 2, clock(v.a + len / 2)], [len, clock(v.b)]],
        say:`بين ${clock(v.a)} و ${clock(v.b)}، وكل مرة بترتيب مختلف.`,
        at:x => clock(v.a + x) };
    },
  },
  inching: {
    name:'النبضة', en:'Inching',
    d:'كل ما تشغّله، يطفي وحده بعد مدة قصيرة تحددها.', ex:'جرس أو قفل باب كهربائي يحتاج نبضة قصيرة.',
    ctl:[{ k:'t', l:'يطفي بعد', opts:[1, 3, 5, 10, 30, 60], v:3, f:secs }],
    tl:v => ({ len:v.t * 1.8, on:[[v.t * .4, v.t * 1.4]], marks:[[v.t * .4, 'تشغّله'], [v.t * 1.4, 'يطفي وحده']],
      say:`كل تشغيلة تبقى ${secs(v.t)} بس.`,
      at:x => x < v.t * .4 ? 'قبل ما تشغّله' : x < v.t * 1.4 ? '' : 'وحده' }),
  },
};

const plate = (tag, attrs = '') => `<div class="plate fx-plate"><${tag} class="gang" ${attrs}><span class="ring"></span></${tag}></div>`;

/* ---------- الجدولة ---------- */
function timerHTML(modes){
  return `<div class="fx-timer">
    <div class="fx-modes" role="radiogroup" aria-label="وضع الجدولة">${modes.map((m, i) => `<button type="button" role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" data-mode="${m}"><b>${MODES[m].name}</b><small lang="en" dir="ltr">${MODES[m].en}</small></button>`).join('')}</div>
    <div class="fx-stage">
      ${plate('span', 'aria-pressed="false" aria-hidden="true"')}
      <div class="fx-main">
        <p class="fx-desc"></p>
        <div class="fx-ctl"></div>
        <div class="fx-line">
          <div class="fx-now"><b class="fx-state"></b><span class="fx-at"></span></div>
          <div class="fx-track"><div class="fx-segs"></div><input type="range" min="0" max="1000" value="0" step="1" aria-label="حرّك الوقت"></div>
          <div class="fx-marks" aria-hidden="true"></div>
        </div>
        <div class="fx-foot"><button type="button" class="btn btn-ink btn-sm fx-play">شغّل التجربة</button><p class="fx-say" aria-live="polite"></p></div>
      </div>
    </div>
  </div>`;
}
function bindTimer(root){
  const range = $('input[type=range]', root), gang = $('.gang', root), play = $('.fx-play', root), btns = $$('[data-mode]', root);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let mode, vals, tl, raf = 0;
  const paint = () => {
    const x = range.value / 1000 * tl.len, on = tl.on.some(([a, b]) => x >= a && x < b), at = tl.at(x);
    gang.setAttribute('aria-pressed', on);
    $('.fx-state', root).textContent = on ? 'شغّال' : 'طافي';
    $('.fx-at', root).textContent = at;
    range.setAttribute('aria-valuetext', `${on ? 'شغّال' : 'طافي'} ${at}`.trim());
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; play.textContent = 'شغّل التجربة'; };
  const build = () => {
    stop();
    tl = MODES[mode].tl(vals);
    const pc = x => (x / tl.len * 100).toFixed(2);
    $('.fx-segs', root).innerHTML = tl.on.map(([a, b]) => `<i style="inset-inline-start:${pc(a)}%;width:${pc(b - a)}%"></i>`).join('');
    $('.fx-marks', root).innerHTML = tl.marks.map(([x, l]) => `<span data-edge="${x <= 0 ? 'start' : x >= tl.len ? 'end' : ''}" style="inset-inline-start:${pc(x)}%">${l}</span>`).join('');
    $('.fx-say', root).textContent = tl.say;
    const f = tl.on[0];
    range.value = f ? Math.round((f[0] + (f[1] - f[0]) * .3) / tl.len * 1000) : 0;
    paint();
  };
  const setMode = m => {
    mode = m;
    const M = MODES[m];
    vals = Object.fromEntries(M.ctl.map(c => [c.k, c.v]));
    btns.forEach(b => { const on = b.dataset.mode === m; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    $('.fx-desc', root).innerHTML = `${M.d} <span>مثال: ${M.ex}</span>`;
    $('.fx-ctl', root).innerHTML = M.ctl.map(c => `<label>${c.l}<select data-k="${c.k}">${c.opts.map(o => `<option value="${o}" ${o === c.v ? 'selected' : ''}>${c.f(o)}</option>`).join('')}</select></label>`).join('');
    build();
  };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => setMode(b.dataset.mode));
    b.addEventListener('keydown', e => {
      const d = { ArrowLeft:1, ArrowDown:1, ArrowRight:-1, ArrowUp:-1 }[e.key];
      if(!d) return;
      e.preventDefault();
      const n = btns[(i + d + btns.length) % btns.length];
      setMode(n.dataset.mode); n.focus();
    });
  });
  $('.fx-ctl', root).addEventListener('change', e => { vals[e.target.dataset.k] = +e.target.value; build(); });
  range.addEventListener('input', () => { if(raf) stop(); paint(); });
  play.addEventListener('click', () => {
    if(raf) return stop();
    if(mode === 'random') build();
    play.textContent = 'أوقف';
    const t0 = performance.now(), DUR = 6000;
    const step = now => {
      if(!root.isConnected) return;
      const k = Math.min(1, Math.max(0, (now - t0) / DUR));
      range.value = Math.round((still.matches ? Math.floor(k * 8) / 8 : k) * 1000);
      paint();
      if(k < 1) raf = requestAnimationFrame(step); else stop();
    };
    raf = requestAnimationFrame(step);
  });
  setMode(btns[0].dataset.mode);
}

/* ---------- قراءة الأمبير ---------- */
const LOADS = [['تلفزيون', 100], ['ثلاجة', 200], ['مكيف', 1500], ['مكواة', 1800], ['كتلي', 2000], ['سخان', 2500]];
const VOLT = 220;
function meterHTML(p){
  const multi = p.wiring.startsWith('breaker');
  return `<div class="fx-meter" data-amps="${p.amps}" data-multi="${multi ? 1 : ''}">
    <p class="fx-desc">${multi ? 'اختار الأجهزة الشغّالة على الخط' : 'اختار جهاز تشبكه'}، وشوف كم أمبير يسحب.</p>
    <div class="fx-loads" role="group" aria-label="الأجهزة">${LOADS.filter(l => multi || l[1] / VOLT <= p.amps * .8).map(([n, w]) => `<button type="button" aria-pressed="${n === 'مكيف'}" data-w="${w}">${n}</button>`).join('')}</div>
    <div class="fx-read" aria-live="polite"><strong><span class="fx-a" dir="ltr"></span> أمبير</strong><span class="fx-w"></span></div>
    <div class="fx-bar"><div class="track"><div class="fill"></div></div><span class="fx-max"></span></div>
    <p class="muted fx-note">أرقام تقريبية على جهد ${VOLT} فولت. الجهاز يعرض السحب الفعلي لأجهزتك.</p>
  </div>`;
}
function bindMeter(root){
  const max = +root.dataset.amps, multi = !!root.dataset.multi, bs = $$('[data-w]', root);
  const upd = () => {
    const w = bs.reduce((s, b) => s + (b.getAttribute('aria-pressed') === 'true' ? +b.dataset.w : 0), 0), a = w / VOLT;
    $('.fx-a', root).textContent = a.toFixed(1);
    $('.fx-w', root).textContent = `${w.toLocaleString('en-US')} واط`;
    $('.fill', root).style.width = Math.min(100, a / max * 100) + '%';
    $('.fx-max', root).textContent = `من ${max} أمبير`;
  };
  bs.forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    if(!multi) bs.forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', on);
    upd();
  }));
  upd();
}

/* ---------- قفل الأطفال ---------- */
function lockHTML(p){
  const what = p.cat === 'glass' || p.wiring === 'load' ? 'اللمس' : 'زر الجهاز';
  return `<div class="fx-lock" data-what="${what}">
    ${plate('button', `type="button" aria-pressed="false" aria-label="${what === 'اللمس' ? 'لمسة السويج' : what}"`)}
    <div class="fx-main">
      <p class="fx-desc">تفعّله من التطبيق، ويوكف ${what}. التحكم من التلفون يبقى شغّال.</p>
      <button type="button" class="fx-switch" role="switch" aria-checked="true"><span class="knob"></span><span>قفل الأطفال</span></button>
      <button type="button" class="btn btn-glass btn-sm fx-app">شغّل من التلفون</button>
      <p class="fx-say" aria-live="polite">القفل مفعّل. جرّب تدوس على الدائرة.</p>
    </div>
  </div>`;
}
function bindLock(root){
  const gang = $('.gang', root), sw = $('.fx-switch', root), app = $('.fx-app', root), say = $('.fx-say', root), pl = $('.fx-plate', root), what = root.dataset.what;
  let on = false, locked = true;
  const set = v => { on = v; gang.setAttribute('aria-pressed', on); app.textContent = on ? 'طفّي من التلفون' : 'شغّل من التلفون'; };
  gang.addEventListener('click', () => {
    if(locked){
      pl.classList.remove('nope'); void pl.offsetWidth; pl.classList.add('nope');
      say.textContent = `مقفول، ${what} ما يشتغل.`;
      return;
    }
    set(!on); say.textContent = on ? `اشتغل من ${what}.` : `طفى من ${what}.`;
  });
  app.addEventListener('click', () => { set(!on); say.textContent = `${on ? 'اشتغل' : 'طفى'} من التلفون${locked ? '، والقفل بعده مفعّل' : ''}.`; });
  sw.addEventListener('click', () => { locked = !locked; sw.setAttribute('aria-checked', locked); say.textContent = locked ? 'القفل مفعّل. جرّب تدوس على الدائرة.' : `القفل مفتوح، و${what} يشتغل.`; });
}

function bind(root){
  $$('.fx-timer', root).forEach(bindTimer);
  $$('.fx-meter', root).forEach(bindMeter);
  $$('.fx-lock', root).forEach(bindLock);
}
const has = p => !!(p.modes.length || p.meter || p.lock);
const specs = p => [
  ...(p.modes.length ? [['الجدولة', p.modes.map(m => MODES[m].name).join(' · ')]] : []),
  ...(p.meter ? [['قراءة الأمبير', p.screen ? 'موجودة، على الشاشة' : 'موجودة، من التطبيق']] : []),
  ...(p.lock ? [['قفل الأطفال', 'موجود']] : []),
];
const panel = p => `
  ${p.modes.length ? `<h3>الجدولة</h3>${timerHTML(p.modes)}` : ''}
  ${p.meter ? `<h3>قراءة الأمبير</h3>${meterHTML(p)}` : ''}
  ${p.lock ? `<h3>قفل الأطفال</h3>${lockHTML(p)}` : ''}`;

/* ---------- قسم الصفحة الرئيسية ---------- */
function initHome(products){
  const box = document.getElementById('fx-home'), list = document.getElementById('fx-list');
  if(!box) return;
  const tabs = $$('#features .fx-tabs button', document);
  const by = id => products.find(p => p.id === id);
  const views = {
    timer:{ html:() => timerHTML(Object.keys(MODES)), of:p => p.modes.length, lead:'الجدولة موجودة بـ', note:' الأوضاع تختلف حسب المنتج، وتلكاها بصفحته.' },
    meter:{ html:() => meterHTML(by('12')), of:p => p.meter, lead:'قراءة الأمبير موجودة بـ', note:'' },
    lock:{ html:() => lockHTML(by('21')), of:p => p.lock, lead:'قفل الأطفال موجود بـ', note:'' },
  };
  const show = k => {
    const v = views[k], ps = products.filter(p => !p.parent && v.of(p));
    tabs.forEach(b => { const on = b.dataset.fx === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    box.setAttribute('aria-labelledby', 'fx-tab-' + k);
    box.innerHTML = v.html();
    bind(box);
    list.innerHTML = ps.length <= 5
      ? `${v.lead}: ${ps.map(p => `<a href="#p/${p.id}/features">${p.name}</a>`).join('، ')}.`
      : `${v.lead}${ps.length} منتج من السويجات والجوزات والمقابس.${v.note}`;
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => show(b.dataset.fx));
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
      if(!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length];
      show(n.dataset.fx); n.focus();
    });
  });
  show('timer');
}
return { has, specs, panel, bind, initHome };
})();
