// داشبورد زيارات سويجو: الأرقام تجي من القاعدة بعد الباسوورد
(() => {
'use strict';
const API = 'https://apbkjyjhpaoxffftzjhi.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_nsZ-rYSAgE0LqptqeuIV-w_-QlNBoUQ';
const byId = Object.fromEntries(window.SWICHO.products.map(p => [p.id, p]));
const $ = id => document.getElementById(id);
const fmt = n => Number(n || 0).toLocaleString('en-US');
const store = { get token(){ return localStorage.getItem('swicho_stats_token'); }, set token(v){ v ? localStorage.setItem('swicho_stats_token', v) : localStorage.removeItem('swicho_stats_token'); } };
const SOURCES = { instagram:'انستغرام', facebook:'فيسبوك', tiktok:'تيك توك', whatsapp:'واتساب', telegram:'تليگرام', google:'گوگل', direct:'مباشر (كتب الرابط أو فتحه من تطبيق)' };
const PATH = [['visit','دخلوا الموقع'], ['product','فتحوا منتج'], ['cart','ضافوا للسلة'], ['order','ضغطوا إرسال الطلب']];
let days = 30, setup = false, timer;

async function rpc(name, body = {}){
  const go = () => fetch(API + name, { method:'POST', headers:{ 'Content-Type':'application/json', apikey:KEY }, body:JSON.stringify(body) });
  // النت يتقطع أحياناً: محاولة ثانية للقراءة فقط
  const r = await go().catch(e => { if(!/ready|report/.test(name)) throw e; return new Promise(ok => setTimeout(ok, 1200)).then(go); });
  if(!r.ok) throw Object.assign(new Error('server ' + r.status), { server:true });
  return r.status === 204 ? null : r.json();
}
// كل النصوص تنضاف كنص عادي، لأن المصادر تجي من برّه
function el(tag, props = {}, ...kids){
  const e = document.createElement(tag);
  for(const [k, v] of Object.entries(props)) k === 'class' ? e.className = v : k === 'css' ? Object.entries(v).forEach(([p, x]) => e.style.setProperty(p, x)) : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : v != null && e.setAttribute(k, v);
  e.append(...kids.filter(x => x != null));
  return e;
}
const day = (d, o) => new Intl.DateTimeFormat('ar-IQ-u-nu-latn', { timeZone:'UTC', ...o }).format(new Date(d + 'T00:00:00Z'));
const dm = d => `\u2066${+d.slice(8)}/${+d.slice(5, 7)}\u2069`; // يوم/شهر
const show = which => { for(const id of ['gate','msg','board']) $(id).hidden = id !== which; $('logout').hidden = which !== 'board'; };

/* ===== الدخول ===== */
async function gate(){
  clearInterval(timer);
  setup = !(await rpc('stats_ready'));
  $('gate-title').textContent = setup ? 'اختار باسوورد للداشبورد' : 'زيارات الموقع';
  $('gate-text').textContent = setup ? 'اكتب رمز التفعيل واختار باسوورد من 8 أحرف أو أكثر.' : 'اكتب الباسوورد حتى تشوف الأرقام.';
  $('code-wrap').hidden = $('pass2-wrap').hidden = !setup;
  $('code').required = $('pass2').required = setup;
  $('pass').autocomplete = setup ? 'new-password' : 'current-password';
  $('gate-go').textContent = setup ? 'احفظ الباسوورد وادخل' : 'دخول';
  show('gate');
}
const ERR = { password:'الباسوورد مو صحيح.', code:'رمز التفعيل مو صحيح أو انتهى وقته.', weak:'الباسوورد لازم يكون 8 أحرف أو أكثر، وما يكون طويل هواية.', locked:'محاولات هواية غلط. انتظر ربع ساعة وجرّب مرة ثانية.' };
$('gate').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('gate-err'), go = $('gate-go'), pass = $('pass').value;
  err.textContent = '';
  if(setup && pass !== $('pass2').value){ err.textContent = 'الباسووردين مو نفس الشي.'; $('pass2').focus(); return; }
  go.disabled = true;
  try {
    const r = setup ? await rpc('stats_setup', { p_code:$('code').value, p_password:pass }) : await rpc('stats_login', { p_password:pass });
    if(r.error) err.textContent = ERR[r.error] || 'صار خطأ، جرّب مرة ثانية.';
    else {
      store.token = r.token; localStorage.setItem('swicho_owner', '1');
      $('gate').reset(); start();
    }
  } catch(x) { err.textContent = x.server ? 'صار خطأ بالسيرفر. جرّب بعد شوية.' : 'ما كدرنا نوصل للسيرفر. تأكد من النت وجرّب مرة ثانية.'; }
  go.disabled = false;
});
$('logout').addEventListener('click', async () => { const t = store.token; store.token = null; rpc('stats_logout', { p_token:t }).catch(() => {}); await gate().catch(fail); });

/* ===== التحميل ===== */
async function load(){
  const body = document.querySelector('.st-body'); body?.setAttribute('data-busy', '');
  try {
    const r = await rpc('stats_report', { p_token:store.token, p_days:days });
    if(r.error){ store.token = null; return gate(); }
    render(r); show('board');
  } catch { body?.removeAttribute('data-busy'); if($('board').hidden) fail(); }
}
function fail(){
  $('msg').replaceChildren('ما كدرنا نجيب الأرقام. تأكد من النت.', el('br'), el('button', { type:'button', class:'btn btn-ink btn-sm', onclick:boot }, 'جرّب مرة ثانية'));
  show('msg');
}
function start(){ $('msg').textContent = 'دنحمّل الأرقام…'; show('msg'); load(); clearInterval(timer); timer = setInterval(() => { if(!document.hidden && !document.querySelector('.st details[open]')) load(); }, 60e3); }
function boot(){ store.token ? start() : gate().catch(fail); }

/* ===== الرسم ===== */
function nice(max){ if(max <= 4) return 4; const p = 10 ** Math.floor(Math.log10(max)); return [1, 2, 4, 5, 6, 8, 10].map(m => m * p).find(v => v >= max && v % 2 === 0) || 10 * p; }
function change(r){
  if(!r.since || !r.prev) return null;
  const from = new Date(r.daily[0].d + 'T00:00:00+03:00') - r.days * 864e5;
  if(new Date(r.since) > from + 864e5) return null; // ماكو بيانات كافية للمقارنة
  const c = Math.round((r.visits - r.prev) / r.prev * 100);
  return c === 0 ? `نفس الـ ${r.days} يوم اللي قبلها` : `${c > 0 ? 'أكثر' : 'أقل'} بـ ${Math.abs(c)}% من الـ ${r.days} يوم اللي قبلها`;
}
function chart(r){
  const top = nice(Math.max(...r.daily.map(x => x.v))), n = r.daily.length, step = Math.ceil(n / 6);
  const cols = el('div', { class:'st-cols', role:'group', 'aria-label':'الزيارات كل يوم' });
  const tip = $('tip');
  const hide = () => { tip.hidden = true; };
  r.daily.forEach((x, i) => {
    const name = day(x.d, { weekday:'long', day:'numeric', month:'long' });
    const b = el('button', { type:'button', tabindex: i === n - 1 ? '0' : '-1', 'aria-label':`${name}: ${x.v} زيارة، ${x.u} زائر` }, x.v ? el('i', { css:{ '--h':`${x.v / top * 100}%` } }) : null);
    const pop = () => {
      tip.replaceChildren(el('b', {}, `${fmt(x.v)} زيارة`), el('br'), `${fmt(x.u)} زائر${x.o ? `، ${fmt(x.o)} طلب` : ''}`, el('br'), name);
      tip.hidden = false;
      const c = b.getBoundingClientRect(), t = tip.getBoundingClientRect();
      tip.style.left = Math.max(8, Math.min(innerWidth - t.width - 8, c.left + c.width / 2 - t.width / 2)) + 'px';
      tip.style.top = Math.max(8, c.bottom - x.v / top * c.height - t.height - 10) + 'px';
    };
    b.addEventListener('pointerenter', pop); b.addEventListener('focus', pop); b.addEventListener('click', pop);
    b.addEventListener('pointerleave', hide); b.addEventListener('blur', hide);
    cols.append(b);
  });
  cols.addEventListener('keydown', e => {
    const d = { ArrowLeft:1, ArrowRight:-1 }[e.key]; if(!d) return;
    e.preventDefault();
    const all = [...cols.children], next = all[all.indexOf(document.activeElement) + d];
    if(next){ all.forEach(b => b.tabIndex = -1); next.tabIndex = 0; next.focus(); }
  });
  return el('div', { class:'st-plot' },
    el('div', { class:'st-y', 'aria-hidden':'true' }, el('span', {}, fmt(top)), el('span', {}, fmt(top / 2)), el('span', {}, '0')), cols,
    el('div', { class:'st-x', 'aria-hidden':'true' }, ...r.daily.map((x, i) => el('span', {}, (n - 1 - i) % step === 0 ? dm(x.d) : ''))));
}
function bars(rows, pics){
  const max = Math.max(...rows.map(x => x.v), 1);
  return el('ul', { class:'st-list' + (pics ? ' pics' : '') }, ...rows.map(x => el('li', {},
    pics ? el('img', { src:x.img || '', alt:'', loading:'lazy' }) : null,
    el('span', { class:'n' }, x.name), el('span', { class:'v' }, fmt(x.v), x.note ? el('small', {}, ` ${x.note}`) : null),
    el('span', { class:'t', 'aria-hidden':'true' }, x.v ? el('i', { css:{ '--w':`${x.v / max * 100}%` } }) : null))));
}
const card = (title, sub, ...kids) => el('section', { class:'st-card' }, el('h2', {}, title), sub ? el('p', { class:'sub' }, sub) : null, ...kids);
const empty = t => el('p', { class:'st-empty' }, t);

function render(r){
  const pct = v => r.visits ? `${Math.round(v / r.visits * 100)}%` : '';
  const prods = r.products.filter(p => byId[p.id]).slice(0, 10).map(p => ({ name:byId[p.id].name, img:byId[p.id].img, v:p.opens, note:p.carts ? `فتحة، ${fmt(p.carts)} للسلة` : 'فتحة' }));
  const people = r.people, first = people.visit || 0;
  $('tip').hidden = true;
  $('board').replaceChildren(
    el('div', { class:'st-now' },
      el('div', {}, el('h1', {}, 'زيارات اليوم'), el('div', { class:'big' }, fmt(r.today))),
      el('div', { class:'side' }, el('span', {}, 'البارحة: ', el('b', {}, fmt(r.yesterday))), el('span', { class:'st-live', 'data-on':r.now ? '' : null }, 'نشطين بآخر 5 دقايق: ', el('b', {}, fmt(r.now))))),
    el('div', { class:'st-range', role:'group', 'aria-label':'المدة' }, ...[[7,'7 أيام'],[30,'30 يوم'],[90,'90 يوم']].map(([d, t]) =>
      el('button', { type:'button', 'aria-pressed':String(d === days), onclick:e => { days = d; e.target.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.target))); load(); } }, t))),
    el('div', { class:'st-body' },
      el('section', { class:'st-card' },
        el('dl', { class:'st-sum' },
          el('div', {}, el('dt', {}, 'زيارات'), el('dd', {}, fmt(r.visits), change(r) ? el('small', {}, change(r)) : null)),
          el('div', {}, el('dt', {}, 'زوّار'), el('dd', {}, fmt(r.visitors))),
          el('div', {}, el('dt', {}, 'ضغطات إرسال الطلب'), el('dd', {}, fmt(r.orders)))),
        r.visits ? chart(r) : empty('بعد ماكو زيارات بهاي المدة. أول ما يدخل زائر يطلع هنا.'),
        r.visits ? el('details', {}, el('summary', {}, 'الأرقام بجدول'), el('div', { class:'st-scroll', tabindex:'0' }, el('table', {},
          el('thead', {}, el('tr', {}, ...['اليوم','زيارات','زوّار','طلبات'].map(t => el('th', { scope:'col' }, t)))),
          el('tbody', {}, ...[...r.daily].reverse().map(x => el('tr', {}, el('th', { scope:'row' }, `${day(x.d, { weekday:'long' })} ${dm(x.d)}`), ...[x.v, x.u, x.o].map(v => el('td', {}, fmt(v))))))))) : null),
      el('div', { class:'st-two' },
        card('أكثر المنتجات انفتاحاً', null, prods.length ? bars(prods, true) : empty('بعد محد فتح منتج بهاي المدة.')),
        el('div', { class:'st-col' },
          card('منين جايين', 'من كل الزيارات', r.sources.length ? bars(r.sources.map(s => ({ name:SOURCES[s.id] || s.id, v:s.v, note:pct(s.v) }))) : empty('بعد ماكو زيارات.')),
          card('وين يوصلون', 'عدد الزوّار بكل خطوة', first ? bars(PATH.map(([k, t]) => ({ name:t, v:people[k] || 0 }))) : empty('بعد ماكو زيارات.')),
          card('الجهاز', null, r.visits ? bars([['mobile','موبايل أو تابلت'],['desktop','حاسبة']].map(([k, t]) => ({ name:t, v:r.devices[k] || 0, note:pct(r.devices[k] || 0) }))) : empty('بعد ماكو زيارات.')))),
      el('p', { class:'st-foot' }, 'الزيارة: دخول للموقع، وإذا رجع نفس الشخص بعد نص ساعة تنحسب زيارة جديدة. الزائر: متصفح واحد مهما دخل. ضغطة إرسال الطلب تفتح الواتساب، وما تعني إن الرسالة وصلتك. هذا المتصفح ما ينحسب ويا الزوّار.')));
}
boot();
})();
