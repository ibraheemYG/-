/* عدّاد زيارات سويجو. الأرقام تنشاف من stats.html بالباسوورد.
   ما ينخزن اسم ولا رقم ولا IP: بس رمز عشوائي للمتصفح حتى ما ينحسب الزائر مرتين.
   المفتاح هنا عام ويكدر يسجّل بس، ما يكدر يقرا. */
(() => {
  const URL_ = 'https://apbkjyjhpaoxffftzjhi.supabase.co/rest/v1/rpc/track';
  const KEY = 'sb_publishable_nsZ-rYSAgE0LqptqeuIV-w_-QlNBoUQ';
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const live = /^(www\.)?xn--rgbn7dbi\.com$/.test(location.hostname) || get('swicho_stats_test') === '1';
  const bot = navigator.webdriver || /bot|crawl|spider|headless|preview|lighthouse/i.test(navigator.userAgent);
  if(!live || bot || get('swicho_owner') === '1') return; // جهاز صاحب المتجر ما ينحسب

  let visitor = get('swicho_vid');
  if(!/^[a-z0-9]{16}$/.test(visitor || '')){
    visitor = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => (b % 36).toString(36)).join('');
    set('swicho_vid', visitor);
  }
  const device = matchMedia('(pointer: coarse)').matches ? 'mobile' : 'desktop';

  function source(){
    const q = new URLSearchParams(location.search), ua = navigator.userAgent;
    const utm = (q.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, 60);
    let host = ''; try { host = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch {}
    const all = `${utm} ${host}`;
    if(/instagram|^ig /.test(all) || /Instagram/.test(ua)) return 'instagram';
    if(/facebook|fb\.|^fb /.test(all) || /FBAN|FBAV/.test(ua) || q.has('fbclid')) return 'facebook';
    if(/tiktok/.test(all) || /musical_ly|TikTok/i.test(ua)) return 'tiktok';
    if(/whatsapp|wa\.me/.test(all)) return 'whatsapp';
    if(/telegram|t\.me/.test(all)) return 'telegram';
    if(/google/.test(all)) return 'google';
    if(utm) return utm;
    return host && host !== location.hostname.replace(/^www\./, '') ? host : 'direct';
  }
  function send(kind, item = null, src = null){
    const go = () => fetch(URL_, { method:'POST', keepalive:true, headers:{ 'Content-Type':'application/json', apikey:KEY },
      body: JSON.stringify({ p_kind:kind, p_visitor:visitor, p_item:item, p_source:src, p_device:device }) });
    go().catch(() => setTimeout(() => go().catch(() => {}), 3000)); // محاولة ثانية إذا انقطع النت
  }

  /* الزيارة: دخول جديد، أو رجوع بعد نص ساعة */
  function visit(){
    const last = +get('swicho_seen') || 0;
    set('swicho_seen', Date.now());
    if(Date.now() - last > 30 * 60e3) send('visit', null, source());
  }
  visit();
  addEventListener('visibilitychange', () => { document.hidden ? set('swicho_seen', Date.now()) : visit(); });

  const opened = new Set();
  addEventListener('swicho:stat', e => {
    const { kind, item } = e.detail;
    if(kind === 'product'){ if(opened.has(item)) return; opened.add(item); }
    send(kind, item);
  });
  addEventListener('click', e => {
    if(e.target.closest?.('a[href*="wa.me/"]')) send('whatsapp');
    else if(e.target.closest?.('#download-catalog')) send('catalog');
  }, true);
})();
