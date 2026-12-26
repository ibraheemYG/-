// بيانات منتجات سويجو — المصدر الوحيد للأسعار والمواصفات.
// لتعديل سعر أو توفّر منتج: غيّر الحقل هنا فقط.
// stock: 'in' متوفر | 'out' نفدت الكمية
// wiring: نوع مخطط الربط (يُرسم تلقائياً في صفحة المنتج)
// box: محتويات العلبة؛ null = غير مؤكدة بعد فلا تُعرض

window.SWICHO = (function(){

  const GLASS_BOX = ['السويج بالواجهة الزجاجية', 'إطار تثبيت معدني', 'براغي تثبيت', 'دليل استخدام مع رمز QR للتطبيق'];
  const GLASS_SPECS = (gangs) => [
    ['الاتصال', 'WiFi 2.4GHz'],
    ['التطبيق', 'Smart Life / Tuya'],
    ['يحتاج نيوترال', 'نعم — سلك البارد لازم يكون ببوكس الحايط'],
    ['أقصى حمل', gangs > 1 ? `600 واط لكل خط (${gangs} خطوط)` : '600 واط'],
    ['الواجهة', 'زجاج مقسّى، لمس'],
    ['المساعد الصوتي', 'أليكسا و Google Home'],
  ];

  const FOUR = ['أبيض', 'أسود', 'ذهبي', 'رصاصي'];

  const categories = [
    { id: 'glass',    name: 'سويجات زجاجية', hint: 'تبدّل السويج القديم بنفس مكانه' },
    { id: 'mini',     name: 'ميني سويج',     hint: 'وحدة تنخفي خلف سويجك القديم' },
    { id: 'breakers', name: 'جوزات ذكية',    hint: 'تركب على لوحة الكهرباء' },
    { id: 'power',    name: 'مقابس وسويجات أحمال', hint: 'سخان، سبلت، بلكات' },
    { id: 'more',     name: 'حسّاسات وإنارة وتحكم', hint: 'أجهزة تكمّل البيت الذكي' },
  ];

  const products = [
    // ---------- سويجات زجاجية ----------
    { id:'21', cat:'glass', name:'سويج أحادي', price:15000, img:'switch (21).png', colors:FOUR,
      gangs:1, wiring:'glass', neutral:true,
      desc:'لمسة وحدة تشغّل ضوء غرفة أو ممر. يبدّل السويج العادي بنفس مكانه.',
      specs:GLASS_SPECS(1), box:GLASS_BOX },
    { id:'18', cat:'glass', name:'سويج ثنائي', price:17000, img:'switch (18).png', colors:FOUR,
      gangs:2, wiring:'glass', neutral:true,
      desc:'لمستين لخطّين إنارة منفصلين، مثل ضوء السقف وضوء الجدار.',
      specs:GLASS_SPECS(2), box:GLASS_BOX },
    { id:'5', cat:'glass', name:'سويج ثلاثي', price:20000, img:'switch (5).png', colors:FOUR,
      gangs:3, wiring:'glass', neutral:true,
      desc:'ثلاث دوائر إنارة من مكان واحد — مناسب للصالة والهول.',
      specs:GLASS_SPECS(3), box:GLASS_BOX },
    { id:'8', cat:'glass', name:'سويج رباعي', price:22000, oldPrice:25000, img:'switch (8).png', colors:FOUR,
      gangs:4, wiring:'glass', neutral:true,
      desc:'أربع دوائر إنارة بواجهة وحدة، للغرف الكبيرة والاستقبال.',
      specs:GLASS_SPECS(4), box:GLASS_BOX },
    { id:'16', cat:'glass', name:'سويج مروحة', price:20000, img:'switch (16).png?v=20260504-2', colors:['أبيض','أسود'],
      gangs:1, wiring:'fan', neutral:true,
      desc:'تشغيل وإطفاء المروحة السقفية والتحكم بسرعتها من الواجهة أو التطبيق.',
      specs:[['الاتصال','WiFi 2.4GHz'],['التطبيق','Smart Life / Tuya'],['يحتاج نيوترال','نعم'],['الأزرار','تشغيل + رفع وتنزيل السرعة'],['الواجهة','زجاج مقسّى، لمس']],
      box:GLASS_BOX },

    // ---------- سويجات أحمال ومقابس ----------
    { id:'9', cat:'power', name:'سويج سخّان 40 أمبير', price:25000, img:'switch (9).png', colors:['أبيض'],
      gangs:1, wiring:'load', amps:40, neutral:true,
      desc:'للسخان الكهربائي: شغّله قبل ما توصل البيت، أو حطله جدول يومي.',
      specs:[['الاتصال','WiFi 2.4GHz'],['التحمّل','40 أمبير'],['يحتاج نيوترال','نعم'],['مناسب لـ','السخان والأحمال العالية'],['الواجهة','زجاج مقسّى، لمس']],
      box:GLASS_BOX },
    { id:'11', cat:'power', name:'سويج سبلت 20 أمبير', price:20000, img:'switch (11).png', colors:['أبيض','أسود'],
      gangs:1, wiring:'load', amps:20, neutral:true,
      desc:'للمكيّف السبلت: تشغيل وفصل مباشر من التلفون.',
      specs:[['الاتصال','WiFi 2.4GHz'],['التحمّل','20 أمبير'],['يحتاج نيوترال','نعم'],['مناسب لـ','المكيّف السبلت'],['الواجهة','زجاج مقسّى، لمس']],
      box:GLASS_BOX },
    { id:'7', cat:'power', name:'مقبس سويج 13 أمبير', price:20000, img:'switch (7).png', colors:FOUR,
      gangs:1, wiring:'socket', amps:13, neutral:true,
      desc:'بلك جداري ذكي بواجهة زجاجية: تطفي وتشغّل اللي مشبوك بيه من التطبيق.',
      specs:[['الاتصال','WiFi 2.4GHz'],['التحمّل','13 أمبير'],['الأسلاك','حار وبارد وأرضي'],['الواجهة','زجاج مقسّى']],
      box:GLASS_BOX },
    { id:'12', cat:'power', name:'مقبس محمول 20 أمبير', price:10000, img:'switch (12).png?v=20260504-2', colors:['أبيض'],
      wiring:'plug', amps:20,
      desc:'تشبكه بالبلك وتشبك الجهاز بيه — بدون أي تأسيس.',
      specs:[['الاتصال','WiFi 2.4GHz'],['التحمّل','20 أمبير'],['التركيب','بدون أسلاك — يشتغل بالشبك'],['زر يدوي','موجود على الجانب']],
      box:null },
    { id:'19', cat:'power', name:'سجة 30 سم', price:15000, img:'switch (19).png?v=20260504-2', wiring:'track',
      desc:'سكة كهرباء تتثبت على الحايط، وبلكاتها الخاصة تركب على شقها بفرّة 90 درجة وتنقلها للمكان اللي تريده. طولها 30 سم.',
      specs:[['الطول','30 سم'],['التركيب','على الحايط بقواعد معدنية'],['الأسلاك','حار وبارد وأرضي'],['بلكاتها','بلك تايب سي أو بلك يونفرسل']], box:null },
    { id:'30', cat:'power', name:'سجة 40 سم', price:20000, img:'switch (19).png?v=20260504-2', wiring:'track',
      desc:'نفس السجة بطول 40 سم، بيها مكان لبلكات أكثر.',
      specs:[['الطول','40 سم'],['التركيب','على الحايط بقواعد معدنية'],['الأسلاك','حار وبارد وأرضي'],['بلكاتها','بلك تايب سي أو بلك يونفرسل']], box:null },
    { id:'31', cat:'power', name:'بلك سجة تايب سي', price:6000, img:'assets/track-usb.svg?v=3', wiring:'trackplug', trackFace:'usb',
      desc:'بلك شحن يتركب على السجة: تشحن تلفونك مباشرة بدون راس شاحن.',
      specs:[['الشحن','Type-C و USB-A'],['التركيب','يدخل بشق السجة وتفرّه 90 درجة'],['الإنارة','حلقة زرقاء'],['يشتغل على','سجة 30 سم وسجة 40 سم']], box:null },
    { id:'32', cat:'power', name:'بلك سجة يونفرسل', price:5000, img:'assets/track-uni.svg?v=3', wiring:'trackplug', trackFace:'uni',
      desc:'بلك عادي يونفرسل يتركب على السجة، تشبك بيه أجهزتك مثل أي بلك.',
      specs:[['النوع','يونفرسل'],['التركيب','يدخل بشق السجة وتفرّه 90 درجة'],['الإنارة','حلقة زرقاء'],['يشتغل على','سجة 30 سم وسجة 40 سم']], box:null },

    // ---------- ميني سويج ----------
    { id:'2', cat:'mini', name:'ميني سويج أحادي', price:8000, img:'switch (2).png', colors:['أبيض'],
      gangs:1, wiring:'mini1', neutral:true,
      desc:'ينخفي ببوكس الحايط ورا السويج ويخلّي سويجك القديم ذكي. يبقى السويج اليدوي يشتغل.',
      specs:[['الاتصال','WiFi 2.4GHz'],['التيار','16 أمبير'],['الجهد','من 100 إلى 240 فولت'],['السويج القديم','يربط على S1 / S2'],['يحتاج نيوترال','نعم']],
      box:null },
    { id:'1', cat:'mini', name:'ميني سويج ثنائي', price:12000, img:'switch (1).png', colors:['أبيض'],
      gangs:2, wiring:'mini2', neutral:true,
      desc:'خطّين إنارة من وحدة وحدة مخفية، والسويج القديم يبقى يشتغل.',
      specs:[['الاتصال','WiFi 2.4GHz'],['أقصى حمل','10 أمبير'],['الجهد','من 100 إلى 240 فولت'],['السويج القديم','يربط على S1 / S2'],['يحتاج نيوترال','نعم']],
      box:null },
    { id:'20', cat:'mini', name:'ميني سويج ثلاثي', price:15000, stock:'out', img:'switch (20).png?v=20260504-2', colors:['أبيض'],
      gangs:3, wiring:'mini3', neutral:true,
      desc:'ثلاث خطوط إنارة من خلف سويج تقليدي ثلاثي.',
      specs:[['الاتصال','WiFi 2.4GHz'],['أقصى حمل','LED 150 واط لكل خط'],['الجهد','من 100 إلى 240 فولت'],['السويج القديم','أسلاك S1 S2 S3 + COM'],['يحتاج نيوترال','نعم']],
      box:null },
    { id:'22', cat:'mini', name:'ميني سويج رباعي', price:17000, stock:'out', img:'switch (22).png?v=20260504-2', colors:['أبيض'],
      gangs:4, wiring:'mini4', neutral:true,
      desc:'أربع خطوط إنارة من وحدة مخفية وحدة.',
      specs:[['الاتصال','WiFi 2.4GHz'],['أقصى حمل','LED 150 واط لكل خط'],['الجهد','من 100 إلى 240 فولت'],['السويج القديم','أسلاك S1 إلى S4 + COM'],['يحتاج نيوترال','نعم']],
      box:null },
    { id:'4', cat:'mini', name:'سويج صغير', price:10000, stock:'out', img:'switch (4).png?v=20260504-2', colors:['أبيض'],
      gangs:1, wiring:'relay',
      desc:'ريليه صغير بين الكهرباء والجهاز: دخول من جهة وخروج من الجهة الثانية.',
      specs:[['الاتصال','WiFi 2.4GHz'],['الأطراف','دخول حار وبارد، خروج حار وبارد'],['زر يدوي','ON / OFF على الوحدة']],
      box:null },
    { id:'25', cat:'mini', name:'سمارت سويج DC', price:15000, img:'switch (25).png?v=20260504-2', colors:['أبيض'],
      wiring:'dc',
      desc:'لأحمال التيار المستمر: شريط LED، مضخة، أو منظومة طاقة شمسية.',
      specs:[['الاتصال','WiFi (Tuya)'],['جهد الدخول','من 8 إلى 80 فولت (DC)'],['أقصى تيار','30 أمبير'],['الأطراف','IN V+ V− / OUT V− V+']],
      box:null },

    // ---------- جوزات ----------
    { id:'28', cat:'breakers', name:'جوزة ذكية 63 أمبير', price:18000, img:'switch (28).png', colors:['أبيض'],
      wiring:'breaker1',
      desc:'جوزة نحيفة على سكة اللوحة: تطفي وتشغّل الخط وتجدوله من التلفون.',
      specs:[['الاتصال','WiFi'],['التيار','من 1 إلى 63 أمبير'],['الجهد','من 80 إلى 300 فولت'],['التركيب','سكة DIN باللوحة'],['الأطراف','حار وبارد، دخول وخروج']],
      box:null },
    { id:'17', cat:'breakers', name:'جوزة ذكية 63 أمبير مع قياس', price:20000, img:'switch (17).png', colors:['أبيض'],
      wiring:'breaker1', amps:63,
      desc:'تقيس الاستهلاك (واط، فولت، أمبير) وتفصل عند الحمل الزائد، وتتحكم بيها عن بُعد.',
      specs:[['الاتصال','WiFi'],['التيار','من 1 إلى 63 أمبير'],['الجهد','من 90 إلى 300 فولت'],['القياس','kWh · V · A · W'],['الحماية','حمل زائد وجهد']],
      box:null },
    { id:'33', cat:'breakers', name:'جوزة ذكية 63 أمبير إيرث لكج', price:30000, img:'assets/breaker-leakage.webp', colors:['أبيض'],
      wiring:'breaker1', amps:63, leakage:true, screen:true,
      desc:'تفصل الخط إذا صار تسريب كهرباء (إيرث لكج)، وشاشتها تعرض الفولت والأمبير والاستهلاك. تطفيها وتشغّلها من التلفون.',
      specs:[['الاتصال','WiFi'],['التطبيق','Smart Life / Tuya'],['التيار','63 أمبير'],['الحماية','إيرث لكج · جهد عالي · جهد واطي'],['فصل الجهد العالي','ينضبط من 230 إلى 300 فولت'],['فصل الجهد الواطي','ينضبط من 110 إلى 210 فولت'],['الشاشة','V · A · kWh · mA (التسريب)'],['الأطراف','حار وبارد، دخول وخروج']],
      box:null },
    { id:'26', cat:'breakers', name:'جوزة ذكية ثنائية 32 أمبير', price:45000, img:'switch (26).png', colors:['أبيض'],
      wiring:'breaker2',
      desc:'جوزة قطبين تفصل الحار والبارد سوا، مع تحكم عن بُعد وحماية من الحمل الزائد.',
      specs:[['الاتصال','WiFi (Tuya)'],['الأقطاب','2'],['التيار','32 أمبير'],['التركيب','سكة DIN باللوحة']],
      box:null },
    { id:'10', cat:'breakers', name:'جوزة ثلاثية', price:65000, img:'switch (10).png?v=20260504-2', colors:['أبيض'],
      wiring:'breaker3',
      desc:'جوزة ثلاث أقطاب للخطوط الثلاثية (3 فاز) مع فصل وتشغيل عن بُعد.',
      specs:[['الاتصال','WiFi (Tuya)'],['الأقطاب','3'],['الجهد','400 فولت'],['التركيب','سكة DIN باللوحة']],
      box:null },
    { id:'27', cat:'breakers', name:'جوزة ذكية رباعية 63 أمبير', price:75000, img:'switch (27).png', colors:['أبيض'],
      wiring:'breaker4',
      desc:'أربع أقطاب (3 فاز + نيوترال) للأحمال الكبيرة، تشغيل وفصل من التطبيق.',
      specs:[['الاتصال','WiFi (Tuya)'],['الأقطاب','4'],['التيار','63 أمبير'],['الجهد','400 فولت'],['التركيب','سكة DIN باللوحة']],
      box:null },

    // ---------- حسّاسات وإنارة وتحكم ----------
    { id:'13', cat:'more', name:'مصباح ذكي متعدّد الألوان', price:10000, img:'switch (13).png', colors:['أبيض'],
      wiring:'bulb',
      desc:'غيّر لون الإضاءة وقوتها من التلفون أو بصوتك، بدون أي تأسيس.',
      specs:[['الاتصال','WiFi 2.4GHz'],['الألوان','متعدد الألوان'],['التركيب','يتسكرو بمكان المصباح العادي']],
      box:null },
    { id:'14', cat:'more', name:'حسّاس دخان ورطوبة وحرارة', price:25000, img:'switch (14).png', colors:['أبيض'],
      wiring:'wireless',
      desc:'ينبّهك على التلفون إذا صار دخان، ويعرض حرارة ورطوبة الغرفة.',
      specs:[['الاتصال','WiFi 2.4GHz'],['يكشف','دخان · حرارة · رطوبة'],['التنبيه','إشعار فوري على التلفون']],
      box:null },
    { id:'29', cat:'more', name:'حسّاس باب ذكي', price:12000, img:'switch (29).png', colors:['أبيض'],
      wiring:'wireless',
      desc:'قطعتين على الباب والإطار: أول ما ينفتح الباب يوصلك إشعار، وتكدر تربطه بتشغيل ضوء.',
      specs:[['الاتصال','WiFi 2.4GHz'],['يكشف','فتح وغلق الباب أو الشباك'],['الأتمتة','يشغّل أجهزة ثانية تلقائياً']],
      box:null },
    { id:'34', cat:'more', name:'ثرموستات ذكي', price:35000, img:'assets/thermostat.webp', colors:['أسود'],
      wiring:'thermostat',
      desc:'للتبريد المركزي أو التدفئة: يعرض حرارة الغرفة والحرارة اللي تريدها، وتغيّرها من الأزرار أو من التلفون.',
      specs:[['الاتصال','WiFi'],['التطبيق','Smart Life'],['مناسب لـ','التبريد المركزي أو التدفئة'],['الطاقة','بطاريات أو كيبل تايب سي'],['الشاشة','حرارة الغرفة · الحرارة المطلوبة · الساعة'],['الأزرار','تشغيل · رفع وتنزيل الحرارة · الوقت · القائمة']],
      box:['الثرموستات', 'كيبل تايب سي'], boxNote:'البطاريات وراس الشاحن ما يجون وياه.' },
    { id:'15', cat:'more', name:'ريموت IR', price:10000, img:'switch (15).png', colors:['أسود'],
      wiring:'wireless',
      desc:'يحوّل التلفون لريموت للمكيف والتلفزيون والرسيفر — الأجهزة اللي بيها ريموت عادي.',
      specs:[['الاتصال','WiFi 2.4GHz'],['يتحكم بـ','الأجهزة اللي تشتغل بريموت أشعة'],['المساعد الصوتي','أليكسا و Google Home']],
      box:['ريموت IR', 'كيبل تايب سي'], boxNote:'راس الشاحن ما يجي وياه.' },
    { id:'6', cat:'more', name:'روتر زكبي (Hub)', price:20000, img:'switch (6).png', colors:['أبيض'],
      wiring:'wireless',
      desc:'بوابة لأجهزة زكبي. سويجاتنا نوع زكبي تحتاجه حتى تتصل، ومنتجات الـ WiFi ما تحتاجه.',
      specs:[['الاتصال','WiFi + Zigbee'],['التطبيق','Smart Life / Tuya'],['تحتاجه؟','فقط لأجهزة زكبي']],
      box:['روتر زكبي', 'كيبل تايب سي'], boxNote:'راس الشاحن ما يجي وياه.' },
    { id:'35', cat:'more', name:'ريموت RF433', price:5000, img:'assets/remote-rf.svg', wiring:'rfremote',
      desc:'ريموت للسويجات الزجاجية اللي تدعم الريموت: تشغّل وتطفي الضوء بدون ما تفتح التلفون. الصورة توضيحية.',
      specs:[['يشتغل ويا','سويجات سويجو اللي تدعم الريموت']],
      box:null },
  ];

  // ---------- أنواع السويجات الزجاجية ----------
  // نفس السويج بنوع ثاني (زكبي / WiFi يدعم الريموت). ما تطلع كبطاقات منفصلة، تنختار من صفحة السويج.
  // addon: قطعة تنضاف وياه للسلة | on: مختارة من البداية
  const kind = (specs, link) => specs.map(r => r[0] === 'الاتصال' ? ['الاتصال', link] : r);
  const variants = id => {
    const p = products.find(x => x.id === id);
    p.type = 'WiFi';
    return [
      { ...p, id:'z' + id, parent:id, type:'زكبي', zigbee:true, name:p.name + ' زكبي', price:p.oldPrice || p.price, oldPrice:undefined, colors:['أبيض'],
        specs:[...kind(p.specs, 'Zigbee'), ['يحتاج روتر زكبي', 'نعم'], ['اللون', 'أبيض']],
        addon:{ id:'6', label:'أضف روتر زكبي وياه' }, typeNote:'يتصل عن طريق <a href="#p/6">روتر زكبي</a>، وبدونه ما يشتغل من التطبيق.',
        boxNote:'روتر زكبي ينباع وحده.' },
      { ...p, id:'r' + id, parent:id, type:'WiFi + ريموت', rf:true, name:p.name + ' يدعم الريموت', colors:['أبيض'],
        specs:[...kind(p.specs, 'WiFi 2.4GHz + ريموت'), ['الريموت', 'RF433، ينباع وحده'], ['اللون', 'أبيض']],
        addon:{ id:'35', label:'ويا ريموت RF433', on:true }, typeNote:'تتحكم بيه من التطبيق ومن الريموت.',
        boxNote:'الريموت ينباع وحده.' },
    ];
  };
  ['21', '18', '5', '8'].forEach(id => {
    const v = variants(id);
    products.splice(products.findIndex(x => x.id === id) + 1, 0, ...v);
  });

  // ---------- الميزات ----------
  // modes: أوضاع الجدولة الموجودة بالمنتج | meter: يقرأ الأمبير | lock: قفل الأطفال
  // منتج مو مذكور هنا = ما تطلع عليه أي ميزة من هذني
  const BASIC = ['countdown', 'schedule'];
  const ALL = [...BASIC, 'circulate', 'random', 'inching'];
  const FEATURES = {
    // زجاجية
    '21':{ modes:ALL, lock:true }, '18':{ modes:ALL, lock:true }, '5':{ modes:ALL, lock:true }, '8':{ modes:ALL, lock:true },
    '16':{ modes:BASIC, lock:true },
    // أحمال ومقابس
    '9':{ modes:ALL, lock:true }, '11':{ modes:ALL, lock:true },
    '7':{ modes:ALL, lock:true, meter:true }, '12':{ modes:ALL, lock:true, meter:true },
    // ميني سويج
    '2':{ modes:ALL, lock:true }, '1':{ modes:ALL, lock:true }, '20':{ modes:ALL, lock:true }, '22':{ modes:ALL, lock:true },
    '4':{ modes:ALL, lock:true }, '25':{ modes:BASIC, lock:true },
    // جوزات
    '28':{ modes:ALL, lock:true }, '17':{ modes:ALL, lock:true, meter:true }, '33':{ meter:true },
    '26':{ modes:BASIC, lock:true }, '10':{ modes:BASIC, lock:true }, '27':{ modes:BASIC, lock:true },
  };
  products.forEach(p => Object.assign(p, { modes:[], meter:false, lock:false }, FEATURES[p.rf ? p.parent : p.id]));

  // ترتيب الحساب
  const COUPONS = { BRHM: { amount: 1000, minTotal: 25000 } };
  const DELIVERY_FEE = 5000;
  const WHATSAPP = '9647774823205';

  return { categories, products, COUPONS, DELIVERY_FEE, WHATSAPP };
})();
