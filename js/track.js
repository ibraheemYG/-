// سويجو — السجة: مخطط الربط، وتجربة تركيب بلكاتها الخاصة عليها
window.SWICHO_TRACK = (function(){
'use strict';
const $ = (s, r) => r.querySelector(s);
const $$ = (s, r) => Array.from(r.querySelectorAll(s));

// وجه البلك: usb = تايب سي، uni = يونفرسل
const FACE = {
  usb:'<g transform="rotate(90)"><rect x="-14" y="-7" width="6" height="14" rx="3"/><rect x="6" y="-8" width="9" height="16" rx="1"/></g>',
  uni:'<circle cy="-13" r="3.6"/><rect x="-2" y="-15" width="4" height="11" rx="1"/><rect x="-17" y="4" width="11" height="5" rx="1.5" transform="rotate(-24 -11 7)"/><circle cx="-12" cy="7" r="3.6"/><rect x="6" y="4" width="11" height="5" rx="1.5" transform="rotate(24 11 7)"/><circle cx="12" cy="7" r="3.6"/>',
};
const puck = face => `<circle class="tk-body" r="32"/><circle class="tk-rim" r="26"/><g class="tk-holes">${FACE[face]}</g>`;

/* ---------- مخطط الربط ----------
   كل مجموعة تظهر من مرحلة data-from إلى data-to */
function wiring(p){
  const T = [['L', 112, 'c-L', 'حار'], ['E', 140, 'c-E', 'أرضي'], ['N', 168, 'c-N', 'بارد']];
  const svg = `<svg class="tk" viewBox="0 0 360 250" role="img" aria-label="مخطط تركيب وربط ${p.name}">
    <g data-from="0" data-to="3">
      <rect class="tk-hole" x="30" y="122" width="30" height="36" rx="4"/>
      <text class="lbl-ar" x="52" y="${78}" data-from="0" data-to="1">أسلاك الحايط</text>
    </g>
    <g data-from="0" data-to="1">
      <path class="wire c-L" d="M40 146C38 176 44 194 36 214"/><path class="wire c-E" d="M46 146C46 178 54 196 52 216"/><path class="wire c-N" d="M52 146C56 174 66 192 70 212"/>
      <text class="lbl" x="26" y="229" text-anchor="middle">حار</text><text class="lbl" x="53" y="233" text-anchor="middle">أرضي</text><text class="lbl" x="82" y="227" text-anchor="middle">بارد</text>
    </g>
    <g data-from="1" data-to="1">
      ${[150, 280].map(x => `<rect class="tk-brk" x="${x - 20}" y="118" width="40" height="44" rx="3"/><circle class="tk-screw" cx="${x - 9}" cy="140" r="4"/><circle class="tk-screw" cx="${x + 9}" cy="140" r="4"/><path class="tk-hook" d="M${x - 12} 126h24M${x - 12} 154h24"/>`).join('')}
      <rect class="tk-level" x="126" y="92" width="178" height="16" rx="4"/><rect class="tk-bubble" x="201" y="95" width="28" height="10" rx="5"/><circle cx="215" cy="100" r="3.4" class="tk-air"/>
      <text class="lbl-ar" x="215" y="82">ميزان ماي حتى تطلع عدلة</text>
      <text class="lbl-ar" x="215" y="184">قاعدتين معدن على الحايط</text>
    </g>
    <g data-from="2" data-to="6">
      <rect class="tk-rail" x="20" y="92" width="322" height="96" rx="6"/>
      <path class="tk-slot" d="M142 140H332"/>
    </g>
    <g data-from="2" data-to="3">
      <rect class="tk-bay" x="26" y="98" width="106" height="84" rx="4"/>
      <rect class="tk-hole" x="30" y="122" width="30" height="36" rx="4"/>
    </g>
    <g data-from="2" data-to="2">
      <path class="wire c-L" d="M40 146C38 184 44 204 38 220"/><path class="wire c-E" d="M46 146C46 184 54 204 52 222"/><path class="wire c-N" d="M52 146C56 184 66 202 68 218"/>
      <path class="tk-arrow" d="M236 74V46M226 56l10-10 10 10"/><text class="lbl-ar" x="236" y="36">السهم لفوق</text>
    </g>
    <g data-from="3" data-to="3">
      ${T.map(([n, y, c], i) => `<path class="wire ${c}" d="M${40 + i * 6} 140C${44 + i * 6} ${y} 58 ${y} 80 ${y}"/>`).join('')}
      ${T.map(([n, y, , nm]) => `<g class="term" data-term="${n}" tabindex="0" role="button" aria-label="طرف ${nm}"><rect class="hit" x="74" y="${y - 14}" width="62" height="28"/><circle cx="90" cy="${y}" r="9"/><text x="116" y="${y + 4}">${nm}</text></g>`).join('')}
    </g>
    <g data-from="4" data-to="6"><rect class="tk-cap" x="20" y="92" width="116" height="96" rx="6"/></g>
    <g data-from="4" data-to="4"><text class="lbl-ar" x="78" y="144">الغطا</text></g>
    <g data-from="5" data-to="6"><g class="tk-puck" transform="translate(236 140)">${puck('usb')}</g></g>
    <g data-from="5" data-to="5"><path class="tk-arrow" d="M196 116A46 46 0 0 1 264 103M264 103l-13-3M264 103l-3 13"/><text class="lbl-ar" x="236" y="80">فرّه 90°</text></g>
    <g data-from="6" data-to="6"><circle class="tk-glow" cx="236" cy="140" r="26"/><text class="lbl-ar" x="236" y="212">جاهزة للاستعمال</text></g>
  </svg>`;
  const s = (b, d) => ({ tags:[], b, d });
  return { svg, track:true, start:3, stages:[
    s('اطفي الجوزة', 'من لوحة الكهرباء، وتأكد بالمفك الفاحص إن الأسلاك ما بيها كهرباء.'),
    s('ثبّت القواعد على الحايط', 'علّم المكان، سوّيه عدل بميزان ماي، وثبّت القواعد المعدنية بالبراغي.'),
    s('علّق السكة', 'طلّع الأسلاك من فتحة السكة، خلّي السهم لفوق، واضغطها على القواعد لحد ما تثبت.'),
    s('اربط الأسلاك الثلاثة', 'قص الأسلاك على القد، اقشطها، ركّب عليها رؤوس كبس، وشد برغي كل طرف زين: الحار (L)، الأرضي (E)، البارد (N).'),
    s('سد الغطا', 'رتّب الأسلاك جوّه وركّب الغطا الجانبي حتى ما يبقى شي مكشوف.'),
    s('ركّب البلك على الشق', 'دخّل لسان البلك بالشق وفرّه 90 درجة لحد ما يثبت. جرّبها بالتجربة اللي تحت.'),
    s('شغّل الجوزة', 'اشبك جهاز وتأكد إنه يشتغل.'),
  ] };
}

/* ---------- تجربة تركيب البلك ----------
   plugs: منتجات البلكات؛ إذا أكثر من واحد يطلع اختيار النوع */
function demoHTML(plugs){
  const face = plugs[0].trackFace;
  return `<div class="tk-demo" data-state="out">
    ${plugs.length > 1 ? `<div class="seg" role="group" aria-label="نوع البلك">${plugs.map((p, i) => `<button type="button" data-face="${p.trackFace}" aria-pressed="${!i}">${p.name}</button>`).join('')}</div>` : ''}
    <svg class="tk" viewBox="0 0 360 176" aria-hidden="true">
      <rect class="tk-rail" x="8" y="12" width="344" height="92" rx="6"/><path class="tk-slot" d="M24 58H336"/>
      <g class="tk-move"><g class="tk-drop"><g class="tk-turn"><g class="tk-face">${puck(face)}</g></g><circle class="tk-glow" r="26"/></g></g>
    </svg>
    <label class="tk-pos"><span>مكانه على السجة</span><input type="range" min="50" max="310" value="180" dir="ltr"></label>
    <div class="fx-foot"><button type="button" class="btn btn-ink btn-sm tk-go"></button><p class="fx-say" aria-live="polite"></p></div>
    <p class="muted fx-note">حتى تنقله أو تطلّعه، فرّه 90 درجة بالعكس أول.</p>
  </div>`;
}
const STEP = {
  out:{ next:'in', btn:'دخّله بالشق', say:'اللسان اللي ورا البلك لازم يكون موازي للشق. اختار المكان وبعدين دخّله.' },
  in:{ next:'locked', btn:'فرّه 90 درجة', say:'دخل اللسان، بس بعده مو ثابت وما بيه كهرباء.' },
  locked:{ next:'out', btn:'فرّه بالعكس وطلّعه', say:'ثبت واشتغلت إنارته الزرقاء. هسه تكدر تشبك جهازك بيه.' },
};
function bindDemo(root){
  const pos = $('input', root), go = $('.tk-go', root), say = $('.fx-say', root), mv = $('.tk-move', root);
  const place = () => mv.style.setProperty('--x', pos.value + 'px');
  const set = k => { root.dataset.state = k; go.textContent = STEP[k].btn; say.textContent = STEP[k].say; pos.disabled = k !== 'out'; };
  $$('[data-face]', root).forEach(b => b.addEventListener('click', () => {
    $$('[data-face]', root).forEach(x => x.setAttribute('aria-pressed', x === b));
    $('.tk-face', root).innerHTML = puck(b.dataset.face);
  }));
  pos.addEventListener('input', place);
  go.addEventListener('click', () => set(STEP[root.dataset.state].next));
  place(); set('out');
}
function showStep(root, i){
  $$('[data-from]', root).forEach(g => g.classList.toggle('off', i < +g.dataset.from || i > +g.dataset.to));
}
const bind = root => $$('.tk-demo', root).forEach(bindDemo);
return { wiring, demoHTML, bind, showStep };
})();
