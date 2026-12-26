/* زينة أعياد الميلاد ورأس السنة.
   تظهر وحدها من 15/12 إلى 10/1 (يشمل ميلاد 25/12 و 6–7/1) وتختفي بعدها.
   للتجربة بأي وقت: ?xmas=1 يظهرها، ?xmas=0 يخفيها.
   للإزالة: احذف سطر xmas.js من index.html والملفين js/xmas.js و css/xmas.css. */
(() => {
  const force = new URLSearchParams(location.search).get('xmas');
  const d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
  if(force === '0' || (force !== '1' && !(md >= 1215 || md <= 110))) return;

  const hero = document.getElementById('home'), plate = document.getElementById('hero-plate');
  const hint = document.getElementById('hero-hint'), plan = document.getElementById('house-plan'), floor = document.getElementById('contact');
  if(!hero || !plate || !hint) return;

  const NS = 'http://www.w3.org/2000/svg';
  const BULBS = ['red', 'gold', 'ivory'];
  // عشوائي ثابت حتى الغصن ما يتغير شكله كل مرة
  const rand = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const DEFS = '<defs>' + [['red', '#ff5a47'], ['gold', '#ffcf55'], ['ivory', '#fff4d6']].map(([n, c]) =>
    `<radialGradient id="xh-${n}"><stop offset=".15" stop-color="${c}"/><stop offset=".5" stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('') + '</defs>';

  /* غصن صنوبر معلّق من السقف، والأضوية موزعة عليه */
  function garland(w, swags, sag){
    const r = rand(77), seg = w / swags, dark = [], light = [], bulbs = [];
    const at = x => { const t = (x % seg) / seg; return 4 + sag * 4 * t * (1 - t); };
    for(let x = 0; x <= w; x += 2){
      const y = at(x), slope = Math.atan2(at(Math.min(x + 1, w)) - y, 1);
      for(const side of [-1, 1]){
        const a = slope + side * (0.7 + r() * 0.8), len = (w < 700 ? 6 : 8) + r() * 7;
        (r() > .45 ? dark : light).push(`M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * len).toFixed(1)} ${(Math.sin(a) * len).toFixed(1)}`);
      }
    }
    const n = Math.round(w / 34);
    for(let i = 0; i < n; i++){
      const x = (i + .5) * w / n;
      bulbs.push(bulb(x, at(x) + 7 + (i % 2) * 4, 4.2, i));
    }
    return `${DEFS}<path class="fir fir-d" d="${dark.join('')}"/><path class="fir fir-l" d="${light.join('')}"/>${bulbs.join('')}`;
  }
  function bulb(x, y, size, i){
    return `<g class="xb xb-${BULBS[i % 3]}" data-i="${i}" style="--i:${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="halo" r="${(size * 4.4).toFixed(1)}" fill="url(#xh-${BULBS[i % 3]})"/><circle class="glass" r="${size}"/></g>`;
  }

  /* الشجرة على الرف */
  const TREE = `<svg viewBox="0 0 100 172" aria-hidden="true">
    <rect class="trunk" x="45" y="126" width="10" height="14"/>
    <path class="pot" d="M35 138h30l-4 20H39z"/>
    <path class="leaf-d" d="M50 66 86 124q3 6-4 6H18q-7 0-4-6z"/>
    <path class="leaf-m" d="M50 42 78 90q3 6-4 6H26q-7 0-4-6z"/>
    <path class="leaf-l" d="M50 20 69 56q3 6-4 6H35q-7 0-4-6z"/>
    ${[[44,50],[58,54],[36,82],[52,78],[66,86],[28,116],[44,108],[60,114],[74,120]].map(([x, y], i) => bulb(x, y, 3.4, i)).join('')}
    <path class="star" d="M50 5l3.8 8.2 9 1.1-6.6 6.2 1.7 8.9L50 25l-7.9 4.4 1.7-8.9-6.6-6.2 9-1.1z"/>
    <rect class="gift" x="70" y="140" width="20" height="18" rx="1.5"/><path class="ribbon" d="M80 140v18M70 147h20"/>
    <rect class="shelf" x="2" y="158" width="96" height="7" rx="2"/>
  </svg>`;

  const strip = () => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'xmas-garland'); s.setAttribute('aria-hidden', 'true'); return s; };
  const top = strip(), foot = strip();
  const tree = document.createElement('div');
  tree.className = 'xmas-tree'; tree.innerHTML = TREE;
  hint.setAttribute('aria-live', 'polite');

  let width = 0;
  function drawTop(){
    const w = hero.clientWidth;
    if(w === width) return;
    width = w;
    for(const s of [top, foot]){
      s.setAttribute('viewBox', `0 0 ${w} 70`);
      s.innerHTML = garland(w, w < 700 ? 3 : w < 1100 ? 4 : 5, w < 700 ? 20 : 34);
    }
    foot.querySelectorAll('.xb').forEach(b => b.classList.add('on'));
    sync();
  }

  /* كل خط بالسويج يشغّل حصته من الأضوية */
  function sync(){
    const on = [...plate.querySelectorAll('.gang')].map(g => g.getAttribute('aria-pressed') === 'true');
    if(!on.length) return;
    const all = on.every(Boolean);
    hero.querySelectorAll('.xb').forEach(b => b.classList.toggle('on', on[b.dataset.i % on.length]));
    hero.toggleAttribute('data-xmas-full', all);
    const text = all ? 'ميلاد مجيد وسنة جديدة سعيدة' : on.length > 1 ? 'شغّل كل الخطوط وتضوي الزينة' : 'شغّل الخط وتضوي الزينة';
    if(hint.textContent !== text) hint.textContent = text;
  }

  function start(){
    document.documentElement.classList.add('xmas');
    hero.prepend(top); hero.append(tree);
    floor?.prepend(foot);
    // شجرة بصالة المخطط
    if(plan){
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'xmas-plan'); g.setAttribute('transform', 'translate(309 92) scale(.33)');
      g.innerHTML = TREE.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<rect class="(gift|shelf)[^>]*>|<path class="ribbon[^>]*>/g, '');
      g.querySelectorAll('.xb').forEach(b => b.classList.add('on'));
      plan.append(g);
    }
    drawTop(); sync();
    new MutationObserver(sync).observe(plate, { subtree:true, childList:true, attributes:true, attributeFilter:['aria-pressed'] });
    new ResizeObserver(drawTop).observe(hero);
    // الوميض يوكف لما الواجهة تطلع من الشاشة
    new IntersectionObserver(([e]) => hero.toggleAttribute('data-xmas-away', !e.isIntersecting)).observe(hero);
  }
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = 'css/xmas.css' + (document.currentScript.src.match(/\?v=.*/) || [''])[0];
  css.onload = start;
  document.head.append(css);
})();
