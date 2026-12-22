/*
 * Preview scene «translate»: a translation browser extension, «Jisr» (owner's request, 2026-11-30: five examples per
 * project type, «an experience close to 100%»). Browser: window.Hawiya.scenes.translate. Drawn with the extension kit
 * (scenes/ext-kit.js, ctx.ext; add-ons batch 8) in its browser on the computer's desktop (ctx.mac).
 *
 * Three web pages in tabs, written in the language the preview does not speak (the preview in Arabic reads English
 * sites, the preview in English reads Arabic ones): a news article, a recipe and a shop's product page. The user has
 * told Jisr to always translate that language, so the pages open translated (the preview in English shows no Arabic
 * until the visitor asks for the original); «Show original» brings it back. Nothing covers the page in the first
 * state: the popup is closed and Jisr's key calls with soft rings (data-hint) until it is opened once; the bar's keys
 * are the identity's own buttons (ctx.button). Working:
 *   - the bar under the toolbar: «Translate this page?» with the page's language and the target, «Always translate
 *     this site», «Never translate …», Translate (each block shimmers, then swaps, one after the other); translated
 *     blocks keep the page's layout and take their own direction (Arabic right to left); «Show original»; hovering a
 *     translated block shows its original in a tooltip (and, with «Translate on hover», an untranslated block its
 *     translation);
 *   - selection: selecting words, a double click on a word, or the small Jisr key on the highlighted sample word
 *     shows a bubble at the selection: the translation (a word gets its part of speech and other meanings), listen
 *     (a speaking animation), copy, save to the phrasebook, open in Jisr;
 *   - the right-click menu on the page with Jisr's own items; ⌥T opens and closes the popup; Esc closes the top layer;
 *   - the popup: the page's state with Translate page / Show original, language pickers with search and a swap key,
 *     a text box that translates the sample phrases as typed (any other text gets a polite «sample only» with
 *     suggestions), the detected language, recent translations, the phrasebook (search, listen, remove with undo),
 *     settings (the default target language, translate on hover, the bubble on selection, the offer bar, the shortcut,
 *     the always / never lists with remove and undo);
 *   - the browser: tabs that switch, close, reopen and open (a new tab page with shortcuts), back and forward in each
 *     tab, reload, the address field, the extensions menu; the computer's menus (File, View, History, Extensions,
 *     Window) do the same things; the pages' own controls work too (a newsletter field, ticks on ingredients, colors,
 *     sizes, quantity and the cart, «helpful» on reviews).
 * The identity's extension look (ext-shell) and pages (ext-pages), through the kit; Jisr's own look where the identity
 * keeps the kit's defaults (ext.use own: its mark on a colored tile, the site switches on the options page), so the
 * default presets look as Jisr did before the kit:
 *   - the key (ext.action, data-k «xt-action»; a green dot while the page is translated), the extensions menu (open,
 *     pin, options, remove) and the popup (ext.popup: views translate, phrasebook and, with settings «options», the
 *     settings; tabs, single or list by layout; standard, compact or wide) are the kit's, restyled as Jisr's;
 *   - settings: «options» in the popup and on Jisr's options page (a tab, from the extensions menu); «side-panel» in
 *     the side panel (the popup's gear); «both» the side panel and the options page;
 *   - in the page (inpage): «float» Jisr's own bar under the toolbar (the kit's float is a small bar under a word),
 *     «card» the kit's card at the window's corner, «inline» the kit's chip at the top of the page; the bubble, the
 *     small key and the originals on hover with all three; «none» none of them (the right-click item opens the popup);
 *   - the right-click menu (ext.contextMenu): the browser's items, then Jisr's: the sentence under the pointer and the
 *     page (contextMenu «single»: the first of them; «submenu»: Jisr's name with both);
 *   - pages: the site switches on the options page (siteToggle options, both) or in the popup (popup, both): off, a
 *     site shows its original and none of Jisr's parts; Remove (the kit's) closes Jisr's pages and opens the goodbye
 *     page (uninstall), whose «Reinstall» asks as the browser does (permissions) and opens the welcome page
 *     (welcome); with omnibox «on», Jisr's keyword in the address field translates the sample phrases.
 * Translations are fixed sample pairs: every block and phrase has its Arabic and English text in TEXT, and the
 * «translation» shows the other one; no service is called. Text-only DOM, logical properties, only the identity's CSS
 * variables. The state (scene.start) holds ids, indexes, booleans and what the user typed, never language text.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var NS = 'http://www.w3.org/2000/svg';
  var LANGS = ['ar', 'en', 'fr', 'es', 'de', 'tr', 'ur', 'hi', 'fa', 'id', 'zh', 'ja', 'ko', 'ru', 'it', 'pt'];
  var RTL = { ar: true, ur: true, fa: true };
  var PAGES = ['news', 'recipe', 'product'];
  // The translatable blocks of each page, in the order the translation reaches them.
  var ORDER = {
    news: ['kicker', 'title', 'dek', 'byline', 'caption', 'p1', 'p2', 'quote', 'cite', 'p3', 'p4', 'p5', 'p6'],
    recipe: ['title', 'intro', 'meta', 'ing', 'steps', 'tip'],
    product: ['title', 'desc', 'feats', 'r1', 'r2', 'r3']
  };
  // The dictionary words that belong to each page (indexes in TEXT.*.words).
  var PAGE_WORDS = {
    news: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    recipe: [10, 11, 12, 13, 14, 15],
    product: [16, 17, 18, 19, 20, 21]
  };
  var TONES = { news: 'primary', recipe: 'secondary', product: 'neutral' };
  var NEVER_SITES = ['mail.example.com', 'docs.example.com'];
  var HELPFUL = [24, 11, 6];
  var SWATCH = ['warning', 'success', 'neutral'];
  var MAX = 500;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Where a press on a page began (a drag from one sentence to another selects them, whatever the browser did).
  var drag = null;
  // The shadow root the example is drawn in, once on screen (to see what has the focus when a timer ends).
  var liveRoot = null;

  var TEXT = {
    ar: {
      browser: 'المتصفح',
      me: 'س',
      name: 'جسر',
      full: 'جسر للترجمة',
      version: 'الإصدار 3.2',
      langs: {
        ar: 'العربية',
        en: 'الإنجليزية',
        fr: 'الفرنسية',
        es: 'الإسبانية',
        de: 'الألمانية',
        tr: 'التركية',
        ur: 'الأردية',
        hi: 'الهندية',
        fa: 'الفارسية',
        id: 'الإندونيسية',
        zh: 'الصينية',
        ja: 'اليابانية',
        ko: 'الكورية',
        ru: 'الروسية',
        it: 'الإيطالية',
        pt: 'البرتغالية'
      },
      auto: 'اكتشاف اللغة',
      menus: {
        file: ['ملف', 'تبويب جديد', 'إغلاق التبويب', 'إعادة فتح التبويب المغلق'],
        view: ['عرض', 'إعادة تحميل الصفحة', 'ترجمة الصفحة', 'عرض الأصل'],
        history: ['السجل', 'رجوع', 'تقدّم'],
        ext: ['الإضافات', 'افتح جسر', 'دفتر العبارات', 'إعدادات جسر'],
        win: ['نافذة', 'تصغير']
      },
      bar: {
        label: 'شريط ترجمة جسر',
        offer: 'ترجمة هذه الصفحة؟',
        from: 'لغة الصفحة',
        to: 'الترجمة إلى',
        go: 'ترجم',
        always: 'ترجم هذا الموقع دائمًا',
        never: 'لا تترجم {l} أبدًا',
        done: 'تُرجمت الصفحة من {a} إلى {b}',
        original: 'اعرض الأصل',
        busy: 'جارٍ ترجمة الصفحة…',
        cancel: 'إلغاء',
        close: 'أغلق شريط الترجمة'
      },
      pop: {
        tabs: ['ترجمة', 'دفتر العبارات', 'الإعدادات'],
        close: 'أغلق جسر',
        page: [
          'هذه الصفحة ب{l}',
          'تُرجمت هذه الصفحة إلى {l}',
          'ترجم الصفحة',
          'اعرض الأصل',
          'لا شيء للترجمة في هذه الصفحة',
          'جارٍ الترجمة…'
        ],
        from: 'الترجمة من',
        to: 'الترجمة إلى',
        swap: 'بدّل اللغتين',
        input: 'النص المراد ترجمته',
        placeholder: 'اكتب نصًا أو الصقه هنا',
        clear: 'امسح النص',
        count: '{n} من {m}',
        detected: 'اللغة المكتشفة: {l}',
        output: 'الترجمة',
        speak: 'استمع إلى النطق',
        stop: 'أوقف النطق',
        copy: 'انسخ الترجمة',
        copied: 'نُسخت',
        save: 'احفظ في دفتر العبارات',
        saved: 'محفوظة في دفتر العبارات',
        sample: ['هذا مثال فقط', 'يترجم جسر في هذا المثال عبارات جاهزة. جرّب إحداها:'],
        other: 'الترجمة إلى {l} ليست ضمن هذا المثال. اختر العربية أو الإنجليزية.',
        same: 'لغة هذا النص هي {l} أصلًا. اختر لغة أخرى للترجمة.',
        flipped: 'النص مكتوب ب{a}، فترجمه جسر إلى {b}.',
        looks: ['يبدو أن النص مكتوب ب{l}.', 'اكتشف اللغة'],
        suggest: 'هل تقصد:',
        hints: 'جرّب:',
        recent: ['آخر الترجمات', 'امسح', 'ستظهر هنا آخر ترجماتك.'],
        book: [
          'ابحث في دفتر العبارات',
          'دفتر العبارات فارغ',
          'احفظ الكلمات والجمل بالنجمة، وستجدها هنا.',
          'أزل «{t}»',
          'المحفوظ: {n}',
          'لا نتائج مطابقة.'
        ],
        langSearch: 'ابحث عن لغة',
        noLang: 'لا توجد لغة بهذا الاسم.',
        back: 'رجوع'
      },
      set: {
        general: 'عام',
        target: 'ترجم الصفحات والنصوص إلى',
        hover: ['الترجمة عند التمرير', 'مرّر المؤشر على فقرة لترى ترجمتها.'],
        bubble: ['أظهر الفقاعة عند تحديد نص', 'وإلا يظهر زر جسر صغير بجانب التحديد.'],
        offer: ['اعرض ترجمة الصفحات', 'يسألك شريط تحت شريط الأدوات في الصفحات المكتوبة بلغات أخرى.'],
        keys: ['اختصار لوحة المفاتيح', 'افتح جسر وأغلقه'],
        sites: 'المواقع واللغات',
        always: 'تُترجم دائمًا',
        never: 'لا تُترجم أبدًا',
        langRule: 'الصفحات المكتوبة ب{l}',
        empty: 'لا قواعد بعد.',
        remove: 'أزل {t}'
      },
      bub: {
        label: 'ترجمة جسر',
        orig: 'النص الأصلي',
        word: 'كلمة',
        sentence: 'جملة',
        also: 'ومن معانيها:',
        open: 'افتح في جسر',
        close: 'أغلق الفقاعة',
        mini: 'ترجم التحديد بجسر'
      },
      tip: { orig: 'النص الأصلي ب{l}', tr: 'ترجمة جسر إلى {l}' },
      cm: [
        'رجوع',
        'تقدّم',
        'إعادة تحميل',
        'نسخ',
        'ترجم التحديد بجسر',
        'ترجم الصفحة بجسر',
        'اعرض الأصل',
        'افحص',
        'قائمة الصفحة'
      ],
      opt: {
        url: 'extension://jisr/options',
        title: 'جسر: الخيارات',
        lead: 'اختر لغتك وكيف يعرض جسر الترجمة في الصفحات.',
        sites: 'تشغيل جسر على المواقع'
      },
      welcome: {
        url: 'extension://jisr/welcome',
        tab: 'مرحبًا بك في جسر',
        title: 'أهلًا بك في جسر',
        lead: 'ثلاث خطوات قصيرة، ثم تُترجم الصفحات بنقرة.',
        steps: [
          ['ثبّت جسر في شريط الأدوات', 'ليبقى مفتاحه أمامك في كل صفحة.', 'ثبّته'],
          ['اختر لغتك', 'تُترجم الصفحات والنصوص إليها.', 'افتح الإعدادات'],
          ['جرّب صفحة', 'افتح مقالًا وسيعرض جسر ترجمته.', 'افتح المقال']
        ]
      },
      bye: {
        url: 'jisr.example/bye',
        reasons: ['الترجمة لم تكن دقيقة', 'لم أعد أحتاجها', 'كانت تظهر كثيرًا في الصفحات', 'سبب آخر']
      },
      perms: [
        ['قراءة الصفحات التي تزورها وتغييرها', 'ليترجم نصها في مكانه ويعرض الأصل عند التمرير.'],
        ['إضافة عناصر إلى قائمة النقر بالزر الأيمن', 'لتترجم التحديد أو الصفحة من القائمة.']
      ],
      omni: { keyword: 'جسر', open: 'ترجم «{q}» في جسر', detail: 'من {a} إلى {b}' },
      card: 'جسر',
      toasts: {
        saved: 'حُفظت في دفتر العبارات',
        unsaved: 'أُزيلت من دفتر العبارات',
        copied: 'نُسخت الترجمة',
        never: 'لن يعرض جسر ترجمة الصفحات المكتوبة ب{l}',
        always: 'سيترجم جسر هذا الموقع دائمًا',
        alwaysOff: 'لن يترجم جسر هذا الموقع تلقائيًا',
        rule: 'أُزيلت القاعدة',
        cleared: 'مُسحت آخر الترجمات',
        sample: 'هذه الصفحة ب{a}، ويترجمها هذا المثال إلى {b} فقط.',
        other: 'الترجمة إلى {l} ليست ضمن هذا المثال.',
        already: 'هذه الصفحة ب{l} أصلًا.',
        nav: 'هذه صفحة تجريبية، وروابطها لا تفتح صفحات أخرى.',
        removed: 'أُزيل جسر من المتصفح',
        added: 'أُضيف جسر إلى المتصفح',
        undo: 'تراجع'
      },
      home: {
        tab: 'تبويب جديد',
        search: 'ابحث في الويب أو اكتب عنوانًا',
        tiles: 'الاختصارات',
        note: 'هذا متصفح تجريبي، ويفتح هذه المواقع الثلاثة فقط.',
        tip: 'تلميح: اضغط ⌥T لفتح جسر من أي صفحة.',
        book: 'دفتر العبارات'
      },
      phrases: [
        'أين أقرب محطة مترو؟',
        'كم سعر هذا؟',
        'هل يمكنك التحدث ببطء أكثر من فضلك؟',
        'لدي حجز باسم سارة.',
        'هل هذا الطبق حار؟',
        'شكرًا على مساعدتك.',
        'متى يفتح المتحف؟',
        'صباح الخير',
        'أراك غدًا'
      ],
      // [headword, part of speech (said in this language), two other meanings, the stem that finds it in the text]
      words: [
        ['ظل', 'اسم', ['فيء', 'ظلال'], 'ظل'],
        ['رصيف', 'اسم', ['ممشى', 'حافة الطريق'], 'رصيف'],
        ['مخطِّط', 'اسم', ['مصمم', 'منظِّم'], 'مخطط'],
        ['عاكس', 'صفة', ['لامع', 'يردّ الضوء'], 'عاكس'],
        ['جهاز استشعار', 'اسم', ['حسّاس', 'مستشعِر'], 'استشعار'],
        ['سكان', 'اسم', ['أهالي', 'قاطنون'], 'سكان'],
        ['أنواع', 'اسم', ['أصناف', 'فصائل'], 'أنواع'],
        ['بنية تحتية', 'اسم', ['مرافق', 'خدمات عامة'], 'بنية'],
        ['ممر', 'اسم', ['مسار', 'طريق مشاة'], 'ممر'],
        ['مشجِّع', 'صفة', ['مبشِّر', 'واعد'], 'مشجع'],
        ['تمر', 'اسم', ['رطب', 'بلح'], 'تمر'],
        ['هيل', 'اسم', ['حبّهان', 'بهار'], 'هيل'],
        ['عود', 'اسم', ['سيخ', 'عود خشبي'], 'عود'],
        ['قلّب برفق', 'فعل', ['اخلط بهدوء', 'حرّك'], 'تقليب'],
        ['قالب', 'اسم', ['صينية خَبز', 'وعاء'], 'قالب'],
        ['زبدة', 'اسم', ['سمن', 'دهن'], 'زبد'],
        ['حقيبة ظهر', 'اسم', ['شنطة ظهر', 'حقيبة يومية'], 'حقيبة'],
        ['مقاوم للماء', 'صفة', ['ضد البلل', 'يصدّ الرذاذ'], 'مقاوم'],
        ['مبطَّن', 'صفة', ['محشو', 'ناعم'], 'مبطن'],
        ['حزام', 'اسم', ['سير', 'رباط'], 'حزام'],
        ['سحّاب', 'اسم', ['سوستة', 'زمام'], 'سحاب'],
        ['خفيف', 'صفة', ['خفيف الوزن', 'سهل الحمل'], 'خفيف']
      ],
      news: {
        site: 'الأفق اليومي',
        url: 'alofoq.sa/cities/shade-first',
        tab: 'الظل أولًا: كيف تبرّد المدن الحارة شوارعها',
        nav: ['العالم', 'اقتصاد', 'مدن', 'علوم', 'ثقافة', 'رياضة'],
        edition: 'الاثنين 30 نوفمبر 2026',
        subscribe: 'اشترك',
        signIn: 'تسجيل الدخول',
        mostRead: 'الأكثر قراءة',
        related: [
          'حافلات الليل تصل إلى المطار ابتداءً من الأسبوع المقبل',
          'مقر جديد لأقدم مكتبة في المدينة',
          'خمس حدائق تستحق الزيارة قبل تغيّر الطقس',
          'مقاهٍ تحافظ على القهوة العربية'
        ],
        letter: [
          'الموجز الصباحي',
          'أهم أخبار اليوم في بريدك الساعة 7 صباحًا.',
          'البريد الإلكتروني',
          'اشترك',
          'شكرًا! افتح بريدك لتأكيد الاشتراك.',
          'اكتب بريدًا إلكترونيًا صحيحًا.'
        ],
        footer: '© 2026 الأفق اليومي. كل الحقوق محفوظة.',
        blocks: {
          kicker: ['مدن'],
          title: ['الظل أولًا: كيف تبرّد المدن الحارة شوارعها'],
          dek: [
            'الأشجار والأسطح الفاتحة والممرات المظللة تخفض حرارة الشوارع عدة درجات، والسكان يقولون إنهم يشعرون بالفرق.'
          ],
          byline: ['بقلم لينا حداد', 'قراءة في 6 دقائق'],
          caption: ['ممر مظلل في حديقة حي جديدة.', 'اختار المخططون الأشجار الأولى لأن أغصانها واسعة.'],
          p1: [
            'في ظهيرة يوم عادي من أواخر الصيف، قد تصل حرارة الرصيف أمام المكتبة المركزية إلى 60 درجة.',
            'وعلى بعد شارعين، تحت صف من أشجار النيم الصغيرة، تقترب من 38 درجة.'
          ],
          p2: [
            'هذا الفارق هو ما يسعى إليه مخططو المدينة اليوم.',
            'فخلال السنوات الثلاث الماضية، زرعت المدينة أكثر من 40 ألف شجرة، وطلت 1200 سطح بطلاء فاتح عاكس، وظللت أكثر مسارات المشاة ازدحامًا.'
          ],
          quote: ['«الظل ليس زينة، بل بنية تحتية مثل الماء والإنارة».'],
          cite: ['د. فيصل العمري، باحث في مناخ المدن'],
          p3: [
            'والنتائج الأولى مشجعة.',
            'إذ تُظهر أجهزة الاستشعار على المسارات الجديدة أن الشوارع المظللة باستمرار أبرد بأربع درجات في المتوسط في أول المساء.'
          ],
          p4: [
            'ويقول السكان إن الفرق واضح.',
            'تقول هدى، التي تسكن قرب أحد أول المسارات المظللة: «عاد أطفالي يمشون إلى المدرسة».',
            '«قبل عام كنا نذهب بالسيارة، حتى لو كانت المسافة عشر دقائق».'
          ],
          p5: [
            'ولم تنجح كل الأفكار.',
            'فبعض أنواع الأشجار احتاجت إلى ماء أكثر من المتوقع، وفقدت بعض الأسطح العاكسة لمعانها بعد موسم غبار واحد.',
            'لذلك تختبر المدينة الآن كل مادة عامًا كاملًا قبل أن تستخدمها على نطاق واسع.'
          ],
          p6: [
            'وتبدأ المرحلة التالية في يناير، وتشمل مواقف حافلات مظللة، وأرضيات ملاعب أبرد، وخريطة عامة تدل على أبرد طريق للمشي بين أي نقطتين.'
          ]
        }
      },
      recipe: {
        site: 'زعفران وملح',
        url: 'zafaran.sa/recipes/date-cake',
        tab: 'كيكة التمر بالهيل | زعفران وملح',
        nav: ['وصفات', 'مخبوزات', 'عشاء سريع', 'من نحن'],
        search: 'ابحث في الوصفات',
        author: 'وصفة: نورة الصالح',
        rating: '4.9 (128 تقييمًا)',
        save: 'احفظ الوصفة',
        saved: 'محفوظة',
        print: 'اطبع',
        ingredients: 'المقادير',
        method: 'طريقة التحضير',
        hint: 'علّم على كل مكوّن عند إضافته.',
        step: 'الخطوة {n}',
        blocks: {
          title: ['كيكة التمر الطرية بالهيل'],
          intro: ['هذه هي الكيكة التي كانت جدتي تعدّها كل جمعة.', 'طرية، وحلاوتها معتدلة، وتملأ البيت برائحة الهيل.'],
          meta: ['التحضير 15 دقيقة', 'الخَبز 45 دقيقة', 'تكفي 8 أشخاص'],
          ing: [
            '250 غرامًا من التمر منزوع النوى',
            'كوب ماء ساخن',
            'ملعقة صغيرة بيكربونات الصوديوم',
            '100 غرام زبدة طرية',
            'ثلاثة أرباع كوب سكر بني',
            'بيضتان',
            'كوب ونصف دقيق',
            'ملعقة صغيرة هيل مطحون',
            'رشة ملح'
          ],
          steps: [
            'سخّن الفرن على 180 درجة مئوية، وبطّن قالبًا مستطيلًا بورق الخَبز.',
            'انقع التمر في الماء الساخن مع البيكربونات 10 دقائق، ثم اهرسه بالشوكة.',
            'اخفق الزبدة والسكر حتى يفتح لونهما، ثم أضف البيض واحدة بعد الأخرى.',
            'أضف الدقيق والهيل والملح بالتقليب الخفيف، ثم التمر مع مائه.',
            'اخبز الكيكة 45 دقيقة حتى يخرج العود نظيفًا، واتركها تبرد 15 دقيقة قبل التقطيع.'
          ],
          tip: ['نصيحة: ادهن الكيكة وهي دافئة بدبس التمر ليصبح وجهها لامعًا.']
        }
      },
      product: {
        site: 'قمة للتجهيزات',
        url: 'qimma.sa/bags/trail-28',
        tab: 'حقيبة الظهر تريل 28 | قمة للتجهيزات',
        nav: ['جديد', 'حقائب', 'ملابس', 'تخييم', 'تخفيضات'],
        search: 'ابحث في المتجر',
        cart: 'السلة',
        crumbs: ['الرئيسية', 'حقائب', 'حقائب الظهر'],
        rating: '4.7 · 312 تقييمًا',
        price: '335 ريالًا',
        color: 'اللون',
        colors: ['رملي', 'زيتي', 'فحمي'],
        size: 'السعة',
        sizes: ['22 لترًا', '28 لترًا'],
        qty: 'الكمية',
        less: 'أنقص الكمية',
        more: 'زد الكمية',
        add: 'أضف إلى السلة',
        added: 'أُضيفت إلى السلة',
        ship: ['توصيل مجاني خلال 2 إلى 4 أيام', 'إرجاع مجاني خلال 30 يومًا'],
        about: 'عن الحقيبة',
        reviews: 'التقييمات',
        reviewers: ['عمر ك.', 'مها س.', 'جمال ر.'],
        verified: 'شراء موثّق',
        helpful: 'مفيد ({n})',
        blocks: {
          title: ['حقيبة ظهر خفيفة تريل 28'],
          desc: [
            'حقيبة ظهر خفيفة ومقاومة للماء لأيام المدينة والرحلات القصيرة.',
            'وزنها 680 غرامًا فقط، وتتسع لأغراض يوم كامل دون أن تشعر بثقلها.'
          ],
          feats: [
            'جيب مبطّن للحاسوب يتسع لشاشة حتى 16 بوصة',
            'قماش مقاوم للماء وسحّابات محكمة',
            'ظهر جيد التهوية مع حزام للصدر',
            'جيبان جانبيان يتسعان لقارورة لتر'
          ],
          r1: ['مريحة حتى وهي ممتلئة.', 'حملتها طوال اليوم في المعرض ولم تتعب كتفاي.'],
          r2: ['الجيوب الجانبية أعمق مما تبدو.', 'قارورتي لا تسقط أبدًا، حتى في الحافلة.'],
          r3: ['حقيبة رائعة، لكن اللون الزيتي أغمق مما في الصور.']
        }
      }
    },
    en: {
      browser: 'Browser',
      me: 'S',
      name: 'Jisr',
      full: 'Jisr Translate',
      version: 'Version 3.2',
      langs: {
        ar: 'Arabic',
        en: 'English',
        fr: 'French',
        es: 'Spanish',
        de: 'German',
        tr: 'Turkish',
        ur: 'Urdu',
        hi: 'Hindi',
        fa: 'Persian',
        id: 'Indonesian',
        zh: 'Chinese',
        ja: 'Japanese',
        ko: 'Korean',
        ru: 'Russian',
        it: 'Italian',
        pt: 'Portuguese'
      },
      auto: 'Detect language',
      menus: {
        file: ['File', 'New Tab', 'Close Tab', 'Reopen Closed Tab'],
        view: ['View', 'Reload This Page', 'Translate This Page', 'Show Original'],
        history: ['History', 'Back', 'Forward'],
        ext: ['Extensions', 'Open Jisr', 'Phrasebook', 'Jisr Settings'],
        win: ['Window', 'Minimize']
      },
      bar: {
        label: 'Jisr translation bar',
        offer: 'Translate this page?',
        from: 'Page language',
        to: 'Translate into',
        go: 'Translate',
        always: 'Always translate this site',
        never: 'Never translate {l}',
        done: 'Translated from {a} into {b}',
        original: 'Show original',
        busy: 'Translating the page…',
        cancel: 'Cancel',
        close: 'Close the translation bar'
      },
      pop: {
        tabs: ['Translate', 'Phrasebook', 'Settings'],
        close: 'Close Jisr',
        page: [
          'This page is in {l}',
          'This page was translated into {l}',
          'Translate page',
          'Show original',
          'Nothing to translate on this page',
          'Translating…'
        ],
        from: 'Translate from',
        to: 'Translate into',
        swap: 'Swap languages',
        input: 'Text to translate',
        placeholder: 'Type or paste text here',
        clear: 'Clear the text',
        count: '{n} of {m}',
        detected: 'Detected: {l}',
        output: 'Translation',
        speak: 'Listen',
        stop: 'Stop listening',
        copy: 'Copy the translation',
        copied: 'Copied',
        save: 'Save to phrasebook',
        saved: 'Saved in phrasebook',
        sample: ['This is a sample', 'In this sample, Jisr translates a few ready phrases. Try one:'],
        other: 'Translating into {l} is not part of this sample. Choose Arabic or English.',
        same: 'This text is already in {l}. Choose another language to translate into.',
        flipped: 'The text is in {a}, so Jisr translated it into {b}.',
        looks: ['The text looks like {l}.', 'Detect the language'],
        suggest: 'Did you mean:',
        hints: 'Try:',
        recent: ['Recent', 'Clear', 'Your recent translations will appear here.'],
        book: [
          'Search your phrasebook',
          'Your phrasebook is empty',
          'Save words and sentences with the star, and you will find them here.',
          'Remove “{t}”',
          'Saved: {n}',
          'No matches.'
        ],
        langSearch: 'Search languages',
        noLang: 'No language by that name.',
        back: 'Back'
      },
      set: {
        general: 'General',
        target: 'Translate pages and text into',
        hover: ['Translate on hover', 'Point at a paragraph to see its translation.'],
        bubble: ['Show the bubble when I select text', 'Otherwise a small Jisr key appears next to the selection.'],
        offer: ['Offer to translate pages', 'A bar under the toolbar asks on pages written in other languages.'],
        keys: ['Keyboard shortcut', 'Open and close Jisr'],
        sites: 'Sites and languages',
        always: 'Always translated',
        never: 'Never translated',
        langRule: 'Pages written in {l}',
        empty: 'No rules yet.',
        remove: 'Remove {t}'
      },
      bub: {
        label: 'Jisr translation',
        orig: 'Original text',
        word: 'Word',
        sentence: 'Sentence',
        also: 'Other meanings:',
        open: 'Open in Jisr',
        close: 'Close the bubble',
        mini: 'Translate the selection with Jisr'
      },
      tip: { orig: 'Original in {l}', tr: 'Jisr translation into {l}' },
      cm: [
        'Back',
        'Forward',
        'Reload',
        'Copy',
        'Translate selection with Jisr',
        'Translate this page with Jisr',
        'Show original',
        'Inspect',
        'Page menu'
      ],
      opt: {
        url: 'extension://jisr/options',
        title: 'Jisr: Options',
        lead: 'Choose your language and how Jisr shows translations on pages.',
        sites: 'Jisr on each site'
      },
      welcome: {
        url: 'extension://jisr/welcome',
        tab: 'Welcome to Jisr',
        title: 'Welcome to Jisr',
        lead: 'Three short steps, then pages translate with a click.',
        steps: [
          ['Pin Jisr to the toolbar', 'So its key stays in front of you on every page.', 'Pin it'],
          ['Choose your language', 'Pages and text are translated into it.', 'Open the settings'],
          ['Try a page', 'Open an article and Jisr offers its translation.', 'Open the article']
        ]
      },
      bye: {
        url: 'jisr.example/bye',
        reasons: [
          'The translations weren’t accurate',
          'I don’t need it any more',
          'It showed up on pages too often',
          'Something else'
        ]
      },
      perms: [
        ['Read and change the pages you visit', 'To translate their text in place and show the original on hover.'],
        ['Add items to the right-click menu', 'To translate a selection or the page from the menu.']
      ],
      omni: { keyword: 'jisr', open: 'Translate “{q}” in Jisr', detail: '{a} to {b}' },
      card: 'Jisr',
      toasts: {
        saved: 'Saved to your phrasebook',
        unsaved: 'Removed from your phrasebook',
        copied: 'Translation copied',
        never: 'Jisr won’t offer to translate pages written in {l}',
        always: 'Jisr will always translate this site',
        alwaysOff: 'Jisr won’t translate this site automatically',
        rule: 'Rule removed',
        cleared: 'Recent translations cleared',
        sample: 'This page is in {a}; this sample translates it into {b} only.',
        other: 'Translating into {l} is not part of this sample.',
        already: 'This page is already in {l}.',
        nav: 'A sample page: its links don’t open other pages.',
        removed: 'Jisr was removed from the browser',
        added: 'Jisr was added to the browser',
        undo: 'Undo'
      },
      home: {
        tab: 'New Tab',
        search: 'Search the web or type an address',
        tiles: 'Shortcuts',
        note: 'This is a sample browser, and it opens these three sites only.',
        tip: 'Tip: press ⌥T to open Jisr on any page.',
        book: 'Phrasebook'
      },
      phrases: [
        'Where is the nearest metro station?',
        'How much does this cost?',
        'Could you speak a little more slowly, please?',
        'I have a reservation under the name Sara.',
        'Is this dish spicy?',
        'Thank you for your help.',
        'What time does the museum open?',
        'Good morning',
        'See you tomorrow'
      ],
      words: [
        ['shade', 'noun', ['shadow', 'cover'], 'shade'],
        ['pavement', 'noun', ['sidewalk', 'footpath'], 'pavement'],
        ['planner', 'noun', ['designer', 'organizer'], 'planner'],
        ['reflective', 'adjective', ['mirror-like', 'shiny'], 'reflective'],
        ['sensor', 'noun', ['detector', 'probe'], 'sensor'],
        ['residents', 'noun', ['locals', 'inhabitants'], 'resident'],
        ['species', 'noun', ['kinds', 'types'], 'species'],
        ['infrastructure', 'noun', ['public works', 'utilities'], 'infrastructure'],
        ['walkway', 'noun', ['path', 'footway'], 'walkway'],
        ['encouraging', 'adjective', ['hopeful', 'promising'], 'encouraging'],
        ['dates', 'noun', ['date fruit', 'dried dates'], 'date'],
        ['cardamom', 'noun', ['cardamom pods', 'spice'], 'cardamom'],
        ['skewer', 'noun', ['stick', 'toothpick'], 'skewer'],
        ['fold in', 'verb', ['mix gently', 'stir in'], 'fold'],
        ['loaf tin', 'noun', ['baking tin', 'pan'], 'tin'],
        ['butter', 'noun', ['ghee', 'spread'], 'butter'],
        ['daypack', 'noun', ['backpack', 'rucksack'], 'daypack'],
        ['water-resistant', 'adjective', ['splash-proof', 'weatherproof'], 'resistant'],
        ['padded', 'adjective', ['cushioned', 'soft'], 'padded'],
        ['strap', 'noun', ['belt', 'band'], 'strap'],
        ['zip', 'noun', ['zipper', 'fastener'], 'zip'],
        ['lightweight', 'adjective', ['light', 'easy to carry'], 'lightweight']
      ],
      news: {
        site: 'Daily Horizon',
        url: 'dailyhorizon.com/cities/shade-first',
        tab: 'Shade first: how hot cities cool their streets',
        nav: ['World', 'Business', 'Cities', 'Science', 'Culture', 'Sport'],
        edition: 'Monday, 30 November 2026',
        subscribe: 'Subscribe',
        signIn: 'Sign in',
        mostRead: 'Most read',
        related: [
          'Night buses reach the airport from next week',
          'A new home for the city’s oldest bookshop',
          'Five parks to visit before the weather turns',
          'The cafés keeping Arabic coffee alive'
        ],
        letter: [
          'The Morning Briefing',
          'The day’s top stories in your inbox at 7 a.m.',
          'Email address',
          'Sign up',
          'Thanks! Check your inbox to confirm.',
          'Enter a valid email address.'
        ],
        footer: '© 2026 Daily Horizon. All rights reserved.',
        blocks: {
          kicker: ['Cities'],
          title: ['Shade first: how hot cities are cooling their streets'],
          dek: [
            'Trees, pale roofs and covered walkways are lowering street temperatures by several degrees, and residents say they can feel it.'
          ],
          byline: ['By Lina Haddad', '6 min read'],
          caption: [
            'A shaded walkway in a new neighborhood park.',
            'Planners chose the first trees for their wide crowns.'
          ],
          p1: [
            'On a weekday afternoon in late summer, the pavement outside the central library can reach 60 degrees.',
            'Two streets away, under a row of young neem trees, it is closer to 38.'
          ],
          p2: [
            'That gap is what city planners are now chasing.',
            'Over the past three years, the city has planted more than 40,000 trees, coated 1,200 roofs in a pale reflective paint and shaded its busiest walking routes.'
          ],
          quote: ['“Shade is not decoration. It is infrastructure, like water and light.”'],
          cite: ['Dr. Faisal Al-Amri, urban climate researcher'],
          p3: [
            'The early results are encouraging.',
            'Sensors along the new routes show that streets with steady shade are, on average, four degrees cooler in the early evening.'
          ],
          p4: [
            'Residents say the change is easy to feel.',
            '“My children walk to school again,” says Huda, who lives near one of the first shaded routes.',
            '“A year ago we drove, even for ten minutes.”'
          ],
          p5: [
            'Not every idea has worked.',
            'Some tree species needed more water than expected, and a few reflective roofs lost their shine after a single dusty season.',
            'So the city now tests each material for a full year before using it widely.'
          ],
          p6: [
            'The next phase starts in January, with shaded bus stops, cooler playground surfaces and a public map that shows the coolest way to walk between any two points.'
          ]
        }
      },
      recipe: {
        site: 'Saffron & Salt',
        url: 'saffronandsalt.com/recipes/date-cake',
        tab: 'Cardamom date cake | Saffron & Salt',
        nav: ['Recipes', 'Baking', 'Quick dinners', 'About'],
        search: 'Search recipes',
        author: 'Recipe by Noura Al-Saleh',
        rating: '4.9 (128 ratings)',
        save: 'Save recipe',
        saved: 'Saved',
        print: 'Print',
        ingredients: 'Ingredients',
        method: 'Method',
        hint: 'Tick each one as you add it.',
        step: 'Step {n}',
        blocks: {
          title: ['Soft cardamom date cake'],
          intro: [
            'This is the cake my grandmother made every Friday.',
            'It is soft, not too sweet, and fills the house with the smell of cardamom.'
          ],
          meta: ['Prep 15 min', 'Bake 45 min', 'Serves 8'],
          ing: [
            '250 g pitted dates',
            '1 cup hot water',
            '1 tsp baking soda',
            '100 g soft butter',
            '¾ cup brown sugar',
            '2 eggs',
            '1½ cups flour',
            '1 tsp ground cardamom',
            'A pinch of salt'
          ],
          steps: [
            'Heat the oven to 180°C and line a loaf tin with baking paper.',
            'Soak the dates in the hot water with the baking soda for 10 minutes, then mash them with a fork.',
            'Beat the butter and sugar until pale, then add the eggs one at a time.',
            'Fold in the flour, cardamom and salt, then the dates with their water.',
            'Bake for 45 minutes, until a skewer comes out clean, and let it cool for 15 minutes before slicing.'
          ],
          tip: ['Tip: brush the warm cake with date syrup for a glossy top.']
        }
      },
      product: {
        site: 'Summit Supply',
        url: 'summitsupply.com/bags/trail-28',
        tab: 'Trail 28 daypack | Summit Supply',
        nav: ['New', 'Bags', 'Clothing', 'Camping', 'Sale'],
        search: 'Search the shop',
        cart: 'Cart',
        crumbs: ['Home', 'Bags', 'Daypacks'],
        rating: '4.7 · 312 reviews',
        price: 'SAR 335',
        color: 'Color',
        colors: ['Sand', 'Olive', 'Charcoal'],
        size: 'Size',
        sizes: ['22 L', '28 L'],
        qty: 'Quantity',
        less: 'Fewer',
        more: 'More',
        add: 'Add to cart',
        added: 'Added to cart',
        ship: ['Free delivery in 2 to 4 days', 'Free returns within 30 days'],
        about: 'About this bag',
        reviews: 'Reviews',
        reviewers: ['Omar K.', 'Maha S.', 'Jamal R.'],
        verified: 'Verified purchase',
        helpful: 'Helpful ({n})',
        blocks: {
          title: ['Trail 28 lightweight daypack'],
          desc: [
            'A light, water-resistant daypack for city days and short hikes.',
            'It weighs just 680 g and carries a full day’s things without feeling heavy.'
          ],
          feats: [
            'Padded laptop sleeve for screens up to 16 inches',
            'Water-resistant fabric and sealed zips',
            'Breathable back panel with a chest strap',
            'Two side pockets that hold a one-litre bottle'
          ],
          r1: ['Comfortable even when full.', 'I carried it all day at the expo and my shoulders were fine.'],
          r2: ['The side pockets are deeper than they look.', 'My bottle never falls out, even on the bus.'],
          r3: ['Great bag, but the olive color is darker than in the photos.']
        }
      }
    }
  };

  // Line drawings on a 24 grid. The logo is the letters A and ع (drawn in a square by CSS).
  var PATHS = {
    logo: [
      'M4.4 17.2 7.8 6.8l3.4 10.4',
      'M5.6 13.6h4.4',
      'M19.6 7.4c-1.3-1.2-3.7-.9-3.9.9-.2 1.6 1.3 2.6 3.5 2.4',
      'M19.3 10.9c-2.6.2-5 1.7-5 4.1 0 2.6 2.7 3.6 5.5 2.8'
    ],
    speak: ['M4 9.5h3.2L12 5.8v12.4l-4.8-3.7H4z', 'M15.6 9.2a4 4 0 0 1 0 5.6', 'M18.4 6.6a7.8 7.8 0 0 1 0 10.8'],
    copy: ['M9 8.5h10v12H9z', 'M15 8.5V4H5v12h4'],
    swap: ['M4.5 8.5h15', 'M15.5 4.5l4 4-4 4', 'M19.5 15.5h-15', 'M8.5 11.5l-4 4 4 4'],
    star: ['M12 3.8l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z'],
    book: [
      'M6.5 4H18a1 1 0 0 1 1 1v15H7.5A2.5 2.5 0 0 1 5 17.5v-11A2.5 2.5 0 0 1 7.5 4',
      'M5 17.5A2.5 2.5 0 0 1 7.5 15H19'
    ],
    down: ['M6.5 9.5l5.5 5.5 5.5-5.5'],
    open: ['M13.5 4.5h6v6', 'M19.5 4.5l-8 8', 'M18 14v5.5H4.5V6H10'],
    cart: ['M3.5 4.5h2.2l2 10.5h10.6l1.9-7.5H6.6', 'M9.5 19.5h.01', 'M17 19.5h.01'],
    heart: ['M12 19.5s-7-4.3-7-9.3A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.2c0 5-7 9.3-7 9.3z'],
    print: ['M7 9V4h10v5', 'M6.5 17H4.5v-7h15v7h-2', 'M7 14h10v6H7z'],
    globe: [
      'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
      'M3.5 12h17',
      'M12 3.5c2.3 2.5 3.5 5.3 3.5 8.5s-1.2 6-3.5 8.5c-2.3-2.5-3.5-5.3-3.5-8.5s1.2-6 3.5-8.5z'
    ],
    thumb: [
      'M7.5 10.5v9h-3v-9z',
      'M7.5 10.5l4-6.5a2 2 0 0 1 2.4 2.4l-.9 3.6h5.2a2 2 0 0 1 2 2.4l-1.3 5.6a2 2 0 0 1-2 1.5H7.5'
    ],
    minus: ['M6 12h12'],
    plus: ['M12 6v12', 'M6 12h12'],
    keyboard: ['M3.5 7h17v10h-17z', 'M7 10.5h.01', 'M10.5 10.5h.01', 'M14 10.5h.01', 'M17 10.5h.01', 'M8 14h8']
  };

  function other(l) {
    return l === 'ar' ? 'en' : 'ar';
  }

  function dirOf(l) {
    return RTL[l] ? 'rtl' : 'ltr';
  }

  function fill(s, values) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
    });
  }

  function copyObj(o) {
    var r = {};
    Object.keys(o || {}).forEach(function (k) {
      r[k] = o[k];
    });
    return r;
  }

  // Text compared loosely: no case, no Arabic marks, the forms of alef, ya and ta marbuta as one, no punctuation.
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[ً-ْٰـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[.,!?؟،؛:;"“”«»'’‘()[\]…–—·|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // The forms a typed or selected word can take before its stem: Arabic «و، ف، ب، ل، ك» and «ال».
  function forms(word, lang) {
    var n = norm(word);
    var list = [n];
    if (lang === 'ar') {
      if (n.length > 3 && 'وفبلك'.indexOf(n.charAt(0)) >= 0) list.push(n.slice(1));
      list.slice().forEach(function (c) {
        if (c.length > 3 && (c.indexOf('ال') === 0 || c.indexOf('لل') === 0)) list.push(c.slice(2));
      });
    }
    return list;
  }

  function stemMatch(word, w, lang) {
    var stem = norm(TEXT[lang].words[w][3]);
    var room = lang === 'ar' ? 4 : 3;
    return forms(word, lang).some(function (c) {
      return c.indexOf(stem) === 0 && c.length - stem.length <= room;
    });
  }

  // A selected word of a page in its dictionary (-1: none).
  function findWord(text, pg, lang) {
    var t = norm(text);
    if (!t || t.split(' ').length > 2 || t.length > 32) return -1;
    var best = -1;
    var len = 0;
    PAGE_WORDS[pg].forEach(function (w) {
      var parts = t.split(/[\s-]+/);
      var hit = parts.some(function (p) {
        return stemMatch(p, w, lang);
      });
      if (hit && TEXT[lang].words[w][3].length > len) {
        best = w;
        len = TEXT[lang].words[w][3].length;
      }
    });
    return best;
  }

  // The text of a saved, recent or matched item in a language.
  function textOf(it, lang) {
    var X = TEXT[lang];
    if (!it) return '';
    if (it.kind === 'p') return X.phrases[it.i] || '';
    if (it.kind === 'w') return (X.words[it.i] || [''])[0];
    var list = (X[it.page] && X[it.page].blocks[it.b]) || [];
    if (it.kind === 'b') return list.join(' ');
    return list.slice(it.s, (it.e == null ? it.s : it.e) + 1).join(' ');
  }

  function sameItem(a, b) {
    if (!a || !b || a.kind !== b.kind) return false;
    if (a.kind === 'p' || a.kind === 'w') return a.i === b.i;
    if (a.kind === 'b') return a.page === b.page && a.b === b.b;
    return a.page === b.page && a.b === b.b && a.s === b.s && (a.e == null ? a.s : a.e) === (b.e == null ? b.s : b.e);
  }

  // What the popup's text is, if it is one of the sample pairs: a phrase, a dictionary word, a page's sentence or block.
  function match(text) {
    var n = norm(text);
    if (!n) return null;
    var found = null;
    ['ar', 'en'].some(function (l) {
      var X = TEXT[l];
      X.phrases.some(function (p, i) {
        if (norm(p) === n) found = { kind: 'p', i: i, from: l };
        return !!found;
      });
      if (!found)
        X.words.some(function (w, i) {
          if (norm(w[0]) === n) found = { kind: 'w', i: i, from: l };
          return !!found;
        });
      if (!found)
        PAGES.some(function (pg) {
          return ORDER[pg].some(function (b) {
            var list = X[pg].blocks[b];
            if (list.length > 1 && norm(list.join(' ')) === n) found = { kind: 'b', page: pg, b: b, from: l };
            if (!found)
              list.some(function (s, i) {
                if (norm(s) === n) found = { kind: 's', page: pg, b: b, s: i, e: i, from: l };
                return !!found;
              });
            return !!found;
          });
        });
      return !!found;
    });
    return found;
  }

  function guess(text) {
    if (/[؀-ۿ]/.test(text)) return 'ar';
    if (/[a-z]/i.test(text)) return 'en';
    return null;
  }

  // Sample phrases that begin with what was typed, in either language.
  function suggestions(text) {
    var n = norm(text);
    var out = [];
    if (n.length < 2) return out;
    ['ar', 'en'].forEach(function (l) {
      TEXT[l].phrases.forEach(function (p, i) {
        if (out.length < 3 && norm(p).indexOf(n) === 0) out.push({ kind: 'p', i: i, from: l });
      });
    });
    return out;
  }

  function svg(name, cls) {
    var span = document.createElement('span');
    span.className = 'tr-ico' + (cls ? ' ' + cls : '');
    span.setAttribute('aria-hidden', 'true');
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    (PATHS[name] || []).forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '1.8');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      s.appendChild(p);
    });
    span.appendChild(s);
    return span;
  }

  function logo(cls) {
    var box = document.createElement('span');
    box.className = 'tr-logo' + (cls ? ' ' + cls : '');
    box.setAttribute('aria-hidden', 'true');
    box.appendChild(svg('logo'));
    return box;
  }

  function start() {
    return {
      tabs: [
        { id: 1, page: 'news', back: [], fwd: [] },
        { id: 2, page: 'recipe', back: [], fwd: [] },
        { id: 3, page: 'product', back: [], fwd: [] }
      ],
      active: 1,
      nextId: 4,
      closed: [],
      // Shown translated: the user's rule «always translate» the pages' language opened them so.
      tr: { news: true, recipe: true, product: true },
      busy: null,
      barOff: {},
      barFrom: null,
      barTo: null,
      autoLang: true,
      never: false,
      always: [],
      neverSites: [0, 1],
      // The highlighted sample word («shade» in the headline), with Jisr's small key beside it.
      sel: { page: 'news', b: 'title', s: 0, e: 0, w: 0 },
      bubble: false,
      // The sentence under the last right click (the kit's menu: xtCtx), and whether Jisr is in the browser.
      cmRef: null,
      installed: true,
      text: '',
      pfrom: 'auto',
      pto: null,
      picker: null,
      pq: '',
      bq: '',
      recent: [
        { kind: 'p', i: 6, from: null },
        { kind: 'w', i: 1, from: null },
        { kind: 'p', i: 1, from: null }
      ],
      book: [
        { id: 1, kind: 'w', i: 0, from: null },
        { id: 2, kind: 'p', i: 0, from: null },
        { id: 3, kind: 's', page: 'news', b: 'quote', s: 0, e: 0, from: null },
        { id: 4, kind: 'w', i: 11, from: null }
      ],
      bookId: 5,
      hover: false,
      bubbleOn: true,
      offer: true,
      target: null,
      speak: null,
      copied: null,
      toast: null,
      undo: null,
      loading: null,
      nlEmail: '',
      nl: 0,
      ticks: {},
      savedRecipe: false,
      color: 0,
      size: 1,
      qty: 1,
      cart: 0,
      added: 0,
      helpful: [false, false, false],
      ntq: '',
      note: false,
      anim: { win: true },
      focus: null
    };
  }

  function render(ctx) {
    var S = ctx.state;
    var L = ctx.lang;
    var F = other(L); // the pages' own language
    var T = TEXT[L];
    var afters = [];
    var anim = S.anim || {};
    var tab =
      S.tabs.filter(function (t) {
        return t.id === S.active;
      })[0] || S.tabs[0];
    var pg = tab.page;
    var site = PAGES.indexOf(pg) >= 0;
    var desk;
    var win;
    // The extension kit (scenes/ext-kit.js): Jisr's key, popup, menus, settings surface and in-page parts as the
    // identity's ext-shell and ext-pages say. Jisr's own look where the identity keeps the kit's defaults: its mark on
    // a colored tile (icon glyph-on-color) and the site switches on the options page (siteToggle options).
    var ext = ctx.ext;
    ext.use({
      name: T.full,
      icon: 'arrow',
      letter: T.name.charAt(0),
      version: T.version,
      installed: S.installed !== false,
      mark: function () {
        return svg('logo', 'tr-jmark');
      },
      onOptions: ext.shell.settings === 'side-panel' ? null : openOptions,
      onRemove: removeIt,
      own: { icon: 'glyph-on-color', siteToggle: 'options' }
    });
    // Jisr removed, or turned off on a site: those pages show their original.
    PAGES.forEach(function (p) {
      if (jisrOn(p)) return;
      if (S.tr[p]) {
        S.tr = copyObj(S.tr);
        S.tr[p] = false;
      }
      if (S.busy && S.busy.page === p) S.busy = null;
    });

    /* ---------------------------------------------------------------- small helpers */

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }
    function setLang(n, lang) {
      n.setAttribute('lang', lang);
      n.setAttribute('dir', dirOf(lang));
      return n;
    }
    function txt(tag, cls, text, lang) {
      return setLang(el(tag, cls, text), lang);
    }
    function k(n, name) {
      n.setAttribute('data-k', name);
      return n;
    }
    function key(cls, name, text, fn) {
      var b = k(el('button', cls, text), name);
      b.type = 'button';
      if (fn)
        b.addEventListener('click', function (e) {
          fn(e);
        });
      return b;
    }
    // A key drawn with the identity's own button recipe.
    function hwKey(label, name, fn) {
      var b = k(ctx.button(label), name);
      b.type = 'button';
      b.classList.add('tr-hwbtn');
      b.addEventListener('click', function (e) {
        fn(e);
      });
      return b;
    }
    function round(icon, label, name, fn, cls) {
      var b = key('tr-round' + (cls ? ' ' + cls : ''), name, null, fn);
      b.setAttribute('aria-label', label);
      b.appendChild(typeof icon === 'string' ? svg(icon) : icon);
      return b;
    }
    function hwIcon(meaning) {
      var i = ctx.icon(meaning);
      i.classList.add('tr-hw');
      return i;
    }
    function num(n) {
      return ctx.num(n);
    }
    function withAnim(name, patch) {
      var a = copyObj(S.anim);
      a[name] = true;
      patch.anim = a;
      return patch;
    }
    function shown(p) {
      return S.tr[p] ? L : F;
    }
    function domain(p) {
      return TEXT[F][p].url.split('/')[0];
    }
    function tabTitle(t) {
      if (PAGES.indexOf(t.page) >= 0) return TEXT[shown(t.page)][t.page].tab;
      if (t.page === 'options') return T.opt.title;
      if (t.page === 'welcome') return T.welcome.tab;
      if (t.page === 'bye') return fill(ext.text.bye.title, { name: T.full });
      return T.home.tab;
    }
    function urlOf(p) {
      if (PAGES.indexOf(p) >= 0) return TEXT[F][p].url;
      if (p === 'options' || p === 'welcome' || p === 'bye') return T[p === 'options' ? 'opt' : p].url;
      return '';
    }
    function autoTr(p) {
      return !S.never && (S.autoLang || S.always.indexOf(p) >= 0);
    }
    // Jisr in the browser and on for this page's site; and allowed to show things inside it (ext-shell inpage).
    function jisrOn(p) {
      return S.installed !== false && PAGES.indexOf(p) >= 0 && ext.isOn(domain(p));
    }
    function inPage(p) {
      return jisrOn(p) && ext.shell.inpage !== 'none';
    }
    function fromOf(it) {
      return it.from || F;
    }
    function isSaved(it) {
      return S.book.some(function (x) {
        return sameItem(x, it);
      });
    }

    /* ---------------------------------------------------------------- toasts, undo, the phrasebook */

    function toast(m, opts, patch) {
      var t = Date.now();
      patch = patch || {};
      patch.toast = { m: m, t: t, undo: !!(opts && opts.undo), x: (opts && opts.x) || null };
      withAnim('toast', patch);
      ctx.later(opts && opts.undo ? 6000 : 3600, function (s) {
        if (s.toast && s.toast.t === t) s.toast = null;
      });
      return patch;
    }
    function say(m, opts, patch) {
      ctx.set(toast(m, opts, patch));
    }
    function undo() {
      if (!S.undo) return;
      var r = copyObj(S.undo);
      r.undo = null;
      r.toast = null;
      r.focus = r.at || (S.xtPop ? popKey() : home());
      delete r.at;
      ctx.set(r);
    }
    function addRecent(it) {
      var item = { kind: it.kind, i: it.i, page: it.page, b: it.b, s: it.s, e: it.e, from: it.from };
      return [item]
        .concat(
          S.recent.filter(function (x) {
            return !sameItem(x, item);
          })
        )
        .slice(0, 6);
    }
    function toggleBook(it, patch) {
      patch = patch || {};
      var old = S.book.filter(function (x) {
        return sameItem(x, it);
      })[0];
      if (old) {
        patch.book = S.book.filter(function (x) {
          return x !== old;
        });
        patch.undo = { book: S.book.slice() };
        return toast('unsaved', { undo: true }, patch);
      }
      var item = { id: S.bookId, kind: it.kind, i: it.i, page: it.page, b: it.b, s: it.s, e: it.e, from: it.from };
      patch.book = [item].concat(S.book);
      patch.bookId = S.bookId + 1;
      return toast('saved', null, patch);
    }
    function speak(id) {
      if (S.speak && S.speak.id === id) {
        ctx.set({ speak: null });
        return;
      }
      var t = Date.now();
      ctx.set({ speak: { id: id, t: t } });
      ctx.later(2400, function (s) {
        if (s.speak && s.speak.t === t) s.speak = null;
      });
    }
    function copyText(text, id) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(text).catch(function () {
            /* the sample works without the clipboard */
          });
      } catch (e) {
        /* the sample works without the clipboard */
      }
      var t = Date.now();
      ctx.later(1600, function (s) {
        if (s.copied && s.copied.t === t) s.copied = null;
      });
      say('copied', null, { copied: { id: id, t: t } });
    }
    function speakKey(id, name, cls) {
      var on = !!(S.speak && S.speak.id === id);
      var b = key('tr-round tr-say' + (cls ? ' ' + cls : ''), name, null, function () {
        speak(id);
      });
      b.setAttribute('aria-label', on ? T.pop.stop : T.pop.speak);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('data-on', on ? 'true' : 'false');
      b.appendChild(svg('speak'));
      var wave = el('span', 'tr-wave');
      wave.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 4; i++) wave.appendChild(el('span'));
      b.appendChild(wave);
      return b;
    }
    function copyKey(text, id, name) {
      var on = !!(S.copied && S.copied.id === id);
      var b = round(on ? hwIcon('check') : svg('copy'), on ? T.pop.copied : T.pop.copy, name, function () {
        copyText(text, id);
      });
      if (on) b.setAttribute('data-done', 'true');
      return b;
    }
    function starKey(it, name, extra) {
      var on = isSaved(it);
      var b = round('star', on ? T.pop.saved : T.pop.save, name, function () {
        ctx.set(toggleBook(it, extra ? extra() : null));
      });
      b.classList.add('tr-star');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      return b;
    }

    /* ---------------------------------------------------------------- the browser: tabs and pages */

    function tabsWith(id, fn) {
      return S.tabs.map(function (t) {
        if (t.id !== id) return t;
        var c = { id: t.id, page: t.page, back: t.back.slice(), fwd: t.fwd.slice() };
        fn(c);
        return c;
      });
    }
    // Arriving on a page (a new address, back, forward, reload): Jisr's rules decide whether it opens translated.
    function arrive(patch, p, id) {
      if (PAGES.indexOf(p) >= 0) {
        patch.tr = copyObj(S.tr);
        patch.tr[p] = autoTr(p) && jisrOn(p);
        patch.barOff = copyObj(S.barOff);
        delete patch.barOff[p];
        patch.xtHid = (S.xtHid || []).filter(function (h) {
          return h !== 'tr-offer-' + p;
        });
        if (S.busy && S.busy.page === p) patch.busy = null;
      }
      patch.sel = null;
      patch.bubble = false;
      patch.cmRef = null;
      patch.xtCtx = null;
      patch.xtPop = false;
      patch.picker = null;
      patch.xtMenu = false;
      var t = Date.now();
      patch.loading = { id: id, t: t };
      ctx.later(420, function (s) {
        if (s.loading && s.loading.t === t) s.loading = null;
      });
      return patch;
    }
    function navigate(p) {
      if (p === pg) {
        reload();
        return;
      }
      ctx.set(
        arrive(
          {
            tabs: tabsWith(tab.id, function (t) {
              t.back.push(t.page);
              t.fwd = [];
              t.page = p;
            }),
            note: false
          },
          p,
          tab.id
        )
      );
    }
    function back() {
      if (!tab.back.length) return;
      var to = tab.back[tab.back.length - 1];
      ctx.set(
        arrive(
          {
            tabs: tabsWith(tab.id, function (t) {
              t.fwd.unshift(t.page);
              t.page = t.back.pop();
            })
          },
          to,
          tab.id
        )
      );
    }
    function forward() {
      if (!tab.fwd.length) return;
      var to = tab.fwd[0];
      ctx.set(
        arrive(
          {
            tabs: tabsWith(tab.id, function (t) {
              t.back.push(t.page);
              t.page = t.fwd.shift();
            })
          },
          to,
          tab.id
        )
      );
    }
    function reload() {
      ctx.set(arrive({}, pg, tab.id));
    }
    function switchTab(id) {
      if (id === S.active) return;
      ctx.set({ active: id, sel: null, bubble: false, xtCtx: null, picker: null, xtMenu: false, xtPop: false });
    }
    function newTab(p) {
      var id = S.nextId;
      var patch = {
        tabs: S.tabs.concat([{ id: id, page: p || 'home', back: [], fwd: [] }]),
        active: id,
        nextId: id + 1,
        note: false,
        focus: p ? null : 'nt-q'
      };
      if (p) arrive(patch, p, id);
      else {
        patch.sel = null;
        patch.bubble = false;
      }
      ctx.set(patch);
    }
    function closeTab(id) {
      var i = -1;
      S.tabs.forEach(function (t, n) {
        if (t.id === id) i = n;
      });
      if (i < 0) return;
      var gone = S.tabs[i];
      var tabs = S.tabs.filter(function (t) {
        return t.id !== id;
      });
      var patch = { closed: [gone.page].concat(S.closed).slice(0, 5), sel: null, bubble: false, xtCtx: null };
      if (!tabs.length) {
        tabs = [{ id: S.nextId, page: 'home', back: [], fwd: [] }];
        patch.nextId = S.nextId + 1;
        patch.active = tabs[0].id;
      } else if (id === S.active) patch.active = tabs[Math.min(i, tabs.length - 1)].id;
      patch.tabs = tabs;
      ctx.set(patch);
    }
    function reopen() {
      if (!S.closed.length) return;
      var p = S.closed[0];
      ctx.keep({ closed: S.closed.slice(1) });
      newTab(p);
    }
    function go(value) {
      var v = String(value || '')
        .trim()
        .toLowerCase();
      if (!v) return;
      var hit = null;
      PAGES.forEach(function (p) {
        ['ar', 'en'].forEach(function (l) {
          var url = TEXT[l][p].url;
          var dom = url.split('/')[0];
          if (!hit && (v.indexOf(dom) >= 0 || (v.length > 3 && url.indexOf(v) === 0))) hit = p;
        });
      });
      if (hit) navigate(hit);
      else if (pg === 'home') ctx.set({ note: true });
      else
        ctx.set(
          arrive(
            {
              tabs: tabsWith(tab.id, function (t) {
                t.back.push(t.page);
                t.fwd = [];
                t.page = 'home';
              }),
              note: true
            },
            'home',
            tab.id
          )
        );
    }

    /* ---------------------------------------------------------------- translating a page */

    function timing(p) {
      var n = ORDER[p].length;
      var step = Math.max(95, Math.round(900 / n));
      return { shim: 260, step: step, total: 260 + n * step + 140 };
    }
    function translatePage(p, focus) {
      var from = S.barFrom || F;
      var to = S.barTo || S.target || L;
      if (from !== F) return say('sample');
      if (to === F) return say('already');
      if (to !== L) return say('other', { x: to });
      var patch = { sel: null, bubble: false, xtCtx: null };
      if (!ctx.live) {
        patch.tr = copyObj(S.tr);
        patch.tr[p] = true;
        ctx.set(patch);
        return;
      }
      var t = Date.now();
      patch.busy = { page: p, t: t };
      if (focus) patch.focus = focus;
      ctx.set(patch);
      ctx.later(timing(p).total, function (s) {
        if (s.busy && s.busy.t === t) {
          s.tr = copyObj(s.tr);
          s.tr[p] = true;
          s.busy = null;
          var a = liveRoot && liveRoot.activeElement;
          if (a && a.getAttribute('data-k') === 'bar-cancel') s.focus = 'bar-orig';
          if (a && a.getAttribute('data-k') === 'xt-in-cancel') s.focus = 'xt-in-orig';
        }
      });
    }
    function showOriginal(p, focus) {
      var tr = copyObj(S.tr);
      tr[p] = false;
      var patch = { tr: tr, busy: null, sel: null, bubble: false, xtCtx: null };
      if (focus) patch.focus = focus;
      ctx.set(patch);
    }
    function neverLang() {
      var tr = copyObj(S.tr);
      tr[pg] = false;
      say(
        'never',
        { undo: true },
        {
          never: true,
          autoLang: false,
          tr: tr,
          busy: null,
          sel: null,
          bubble: false,
          focus: 'site',
          undo: { never: S.never, autoLang: S.autoLang, tr: copyObj(S.tr) }
        }
      );
    }
    function toggleAlways(p) {
      var on = S.always.indexOf(p) >= 0;
      var list = on
        ? S.always.filter(function (x) {
            return x !== p;
          })
        : S.always.concat([p]);
      say(on ? 'alwaysOff' : 'always', null, { always: list });
    }

    /* ---------------------------------------------------------------- selection */

    function selection(siteNode, e) {
      var range = H.selection(siteNode);
      if (!range || range.collapsed) return null;
      var text = String(range).replace(/\s+/g, ' ').trim();
      if (!text) return null;
      var from = range.startContainer;
      // Safari starts a drag from the edge between two sentences at the end of the first, where nothing is selected.
      if (from.nodeType === 3 && range.startOffset === from.length) {
        var walk = document.createTreeWalker(siteNode, 4);
        walk.currentNode = from;
        from = walk.nextNode() || from;
      }
      var a = refOf(from, siteNode);
      var z = refOf(range.endContainer, siteNode);
      if (!a) a = refOf(e && e.target, siteNode);
      if (!a) return null;
      var end = z && z.b === a.b ? Math.max(a.s, z.s) : a.s;
      var lang = S.tr[pg] ? L : F;
      var w = a.s === end ? findWord(text, pg, lang) : -1;
      return { page: pg, b: a.b, s: Math.min(a.s, z && z.b === a.b ? z.s : a.s), e: end, w: w };
    }
    function refOf(node, siteNode) {
      var n = node && (node.nodeType === 1 ? node : node.parentNode);
      if (!n || !n.closest || !siteNode.contains(n)) return null;
      var u = n.closest('[data-b]');
      if (!u || n.closest('.tr-tip')) return null;
      // A sentence, else the list item or the block the pointer is on (between two sentences, after the last).
      var s = n.closest('[data-s]') || n.closest('[data-i]');
      var i = s ? Number(s.getAttribute(s.hasAttribute('data-s') ? 'data-s' : 'data-i')) : 0;
      return { b: u.getAttribute('data-b'), s: i };
    }
    function selInfo(sel) {
      if (!sel || PAGES.indexOf(sel.page) < 0) return null;
      var src = S.tr[sel.page] ? L : F;
      var dst = other(src);
      var list = TEXT[src][sel.page].blocks[sel.b];
      if (!list) return null;
      var e = sel.e == null ? sel.s : sel.e;
      if (sel.w >= 0) {
        return {
          word: true,
          src: src,
          dst: dst,
          source: TEXT[src].words[sel.w][0],
          out: TEXT[dst].words[sel.w][0],
          pos: T.words[sel.w][1],
          alts: TEXT[dst].words[sel.w][2],
          item: { kind: 'w', i: sel.w, from: src }
        };
      }
      return {
        word: false,
        src: src,
        dst: dst,
        source: list.slice(sel.s, e + 1).join(' '),
        out: TEXT[dst][sel.page].blocks[sel.b].slice(sel.s, e + 1).join(' '),
        item: { kind: 's', page: sel.page, b: sel.b, s: sel.s, e: e, from: src }
      };
    }
    function openBubble(sel, focus) {
      var info = selInfo(sel);
      var patch = { sel: sel, bubble: true, xtCtx: null, xtPop: false, picker: null, speak: null, copied: null };
      if (info) patch.recent = addRecent(info.item);
      if (focus) patch.focus = 'bub-say';
      ctx.set(withAnim('bubble', patch));
    }
    function closeBubble(focusSite) {
      ctx.set({ sel: null, bubble: false, focus: focusSite ? 'site' : null });
    }

    /* ---------------------------------------------------------------- the page's blocks */

    // A block (or one item of a list block): its sentences, the highlight, the tooltip, the shimmer while translating.
    function unit(p, b, tag, cls, item) {
      var lang = shown(p);
      var node = el(tag, 'tr-u' + (cls ? ' ' + cls : ''));
      var idx = [];
      var all = TEXT[lang][p].blocks[b];
      if (item != null) idx.push(item);
      else
        all.forEach(function (s, i) {
          idx.push(i);
        });
      if (item == null) node.setAttribute('data-b', b);
      else node.setAttribute('data-i', item);
      var busy = S.busy && S.busy.page === p && !S.tr[p];
      if (busy && ctx.live) {
        var tm = timing(p);
        var at = tm.shim + ORDER[p].indexOf(b) * tm.step - (Date.now() - S.busy.t);
        node.classList.add('is-busy');
        setLang(node, F);
        var swap = el('span', 'tr-swap');
        var oldN = setLang(el('span', 'tr-old'), F);
        var newN = setLang(el('span', 'tr-new'), L);
        oldN.style.animationDelay = at + 'ms';
        newN.style.animationDelay = at + 'ms';
        idx.forEach(function (i, n) {
          if (n) {
            oldN.appendChild(document.createTextNode(b === 'byline' ? ' · ' : ' '));
            newN.appendChild(document.createTextNode(b === 'byline' ? ' · ' : ' '));
          }
          oldN.appendChild(el('span', null, TEXT[F][p].blocks[b][i]));
          newN.appendChild(el('span', null, TEXT[L][p].blocks[b][i]));
        });
        swap.appendChild(oldN);
        swap.appendChild(newN);
        node.appendChild(swap);
        return node;
      }
      setLang(node, lang);
      var sel = S.sel && S.sel.page === p && S.sel.b === b ? S.sel : null;
      idx.forEach(function (i, n) {
        if (n) node.appendChild(document.createTextNode(b === 'byline' ? ' · ' : ' '));
        var sp = el('span', 'tr-s');
        sp.setAttribute('data-s', String(i));
        var text = all[i];
        var on = sel && i >= sel.s && i <= (sel.e == null ? sel.s : sel.e);
        if (on && sel.w >= 0) {
          var parts = splitWord(text, sel.w, lang);
          if (parts) {
            sp.appendChild(document.createTextNode(parts[0]));
            sp.appendChild(el('mark', 'tr-mark', parts[1]));
            sp.appendChild(document.createTextNode(parts[2]));
          } else sp.appendChild(el('mark', 'tr-mark', text));
        } else if (on) sp.appendChild(el('mark', 'tr-mark', text));
        else sp.textContent = text;
        node.appendChild(sp);
      });
      // Hovering: a translated block shows its original; with «Translate on hover», an original shows its translation.
      var tipLang = !inPage(p) ? null : S.tr[p] ? F : S.hover ? L : null;
      if (tipLang && b !== 'meta') {
        node.setAttribute('data-tip', 'true');
        var tip = el('span', 'tr-tip');
        tip.setAttribute('aria-hidden', 'true');
        tip.appendChild(txt('span', 'tr-tip-head', fill(S.tr[p] ? T.tip.orig : T.tip.tr, { l: T.langs[tipLang] }), L));
        tip.appendChild(
          txt(
            'span',
            'tr-tip-text',
            idx
              .map(function (i) {
                return TEXT[tipLang][p].blocks[b][i];
              })
              .join(' '),
            tipLang
          )
        );
        node.appendChild(tip);
      }
      return node;
    }
    // A list block: one item per sentence, each its own unit.
    function list(p, b, tag, cls, itemCls, decorate) {
      var box = el(tag, cls);
      box.setAttribute('data-b', b);
      setLang(box, shown(p));
      TEXT[shown(p)][p].blocks[b].forEach(function (s, i) {
        var li = unit(p, b, 'li', itemCls, i);
        if (decorate) decorate(li, i);
        box.appendChild(li);
      });
      return box;
    }
    function splitWord(text, w, lang) {
      var tokens = text.split(/(\s+|-)/);
      for (var j = 0; j < tokens.length; j++) {
        var tk = tokens[j];
        if (!tk || /^(\s+|-)$/.test(tk)) continue;
        var m = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(tk);
        if (m && m[2] && stemMatch(m[2], w, lang)) {
          return [tokens.slice(0, j).join('') + m[1], m[2], m[3] + tokens.slice(j + 1).join('')];
        }
      }
      return null;
    }

    /* ---------------------------------------------------------------- the web pages */

    function siteRoot(p) {
      var s = k(setLang(el('div', 'tr-site tr-site--' + p), F), 'site');
      s.setAttribute('tabindex', '-1');
      s.addEventListener('mousedown', function (e) {
        var under = e.button === 0 ? refOf(e.target, s) : null;
        drag = under ? { r: under, x: e.clientX, y: e.clientY, page: p } : null;
      });
      s.addEventListener('mouseup', function (e) {
        if (e.button !== 0) return;
        var t = e.target;
        var from = drag;
        drag = null;
        if (t && t.closest && t.closest('button, input, select, textarea, label, .tr-bubble, .tr-mini')) return;
        var got = selection(s, e);
        if (!got && from && from.page === p && Math.abs(e.clientX - from.x) + Math.abs(e.clientY - from.y) > 8) {
          var to = refOf(t, s);
          if (to && to.b === from.r.b)
            got = { page: p, b: to.b, s: Math.min(from.r.s, to.s), e: Math.max(from.r.s, to.s), w: -1 };
        }
        if (got) {
          if (S.bubbleOn && inPage(p)) openBubble(got, false);
          else ctx.set({ sel: got, bubble: false, xtCtx: null, xtPop: false });
          return;
        }
        if (S.sel && e.detail <= 1) ctx.set({ sel: null, bubble: false, xtPop: false });
      });
      // The right click (or Shift+F10, or the menu key): the sentence under it is kept for Jisr's items, then the kit
      // opens the browser's menu (ext.contextMenu below).
      s.addEventListener('contextmenu', function (e) {
        var got = selection(s, e);
        var under = refOf(e.target, s);
        ctx.keep({ cmRef: got || (under ? { page: p, b: under.b, s: under.s, e: under.s, w: -1 } : null) });
      });
      s.addEventListener('keydown', function (e) {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))
          ctx.keep({ cmRef: S.sel && S.sel.page === p ? S.sel : null });
      });
      ext.contextMenu(s, menuOf(p));
      return s;
    }
    function pageKey(cls, name, text, lang, fn) {
      var b = setLang(key(cls, name, text, fn || navToast), lang);
      return b;
    }
    function navToast() {
      say('nav');
    }

    function newsPage() {
      var p = 'news';
      var u = shown(p);
      var X = TEXT[u].news;
      var s = siteRoot(p);
      var mast = el('header', 'tr-mast');
      var brand = el('div', 'tr-brand-box');
      brand.appendChild(txt('strong', 'tr-brand', X.site, u));
      brand.appendChild(txt('span', 'tr-edition', X.edition, u));
      mast.appendChild(brand);
      var nav = el('nav', 'tr-nav');
      X.nav.forEach(function (n, i) {
        var b = pageKey('tr-navkey', 'nav-' + i, n, u);
        if (i === 2) b.setAttribute('aria-current', 'page');
        nav.appendChild(b);
      });
      mast.appendChild(nav);
      var acts = el('div', 'tr-mast-acts');
      acts.appendChild(pageKey('tr-pill tr-pill--solid', 'news-sub', X.subscribe, u));
      acts.appendChild(pageKey('tr-pill', 'news-in', X.signIn, u));
      mast.appendChild(acts);
      s.appendChild(mast);

      var grid = el('div', 'tr-news');
      var art = el('article', 'tr-article');
      art.appendChild(unit(p, 'kicker', 'p', 'tr-kicker'));
      art.appendChild(unit(p, 'title', 'h1', 'tr-h1'));
      art.appendChild(unit(p, 'dek', 'p', 'tr-dek'));
      art.appendChild(unit(p, 'byline', 'p', 'tr-byline'));
      var fig = el('figure', 'tr-fig');
      var pic = el('div', 'tr-art tr-art--street');
      pic.setAttribute('aria-hidden', 'true');
      ['sun', 'tree tree--1', 'tree tree--2', 'tree tree--3', 'path', 'shade'].forEach(function (c) {
        pic.appendChild(
          el(
            'span',
            c
              .split(' ')
              .map(function (x) {
                return 'tr-art-' + x;
              })
              .join(' ')
          )
        );
      });
      fig.appendChild(pic);
      fig.appendChild(unit(p, 'caption', 'figcaption', 'tr-cap'));
      art.appendChild(fig);
      ['p1', 'p2'].forEach(function (b) {
        art.appendChild(unit(p, b, 'p', 'tr-para'));
      });
      var q = el('blockquote', 'tr-quote');
      q.appendChild(unit(p, 'quote', 'p', 'tr-quote-text'));
      q.appendChild(unit(p, 'cite', 'p', 'tr-cite'));
      art.appendChild(q);
      ['p3', 'p4', 'p5', 'p6'].forEach(function (b) {
        art.appendChild(unit(p, b, 'p', 'tr-para'));
      });
      grid.appendChild(art);

      var side = el('aside', 'tr-aside');
      side.appendChild(txt('h2', 'tr-side-h', X.mostRead, u));
      var ol = el('ol', 'tr-read');
      X.related.forEach(function (r, i) {
        var li = el('li');
        li.appendChild(el('span', 'tr-read-n', String(i + 1)));
        li.appendChild(pageKey('tr-read-key', 'read-' + i, r, u));
        ol.appendChild(li);
      });
      side.appendChild(ol);
      var box = el('div', 'tr-letter');
      box.appendChild(txt('h2', 'tr-side-h', X.letter[0], u));
      if (S.nl === 2) {
        var ok = txt('p', 'tr-letter-ok', X.letter[4], u);
        ok.setAttribute('role', 'status');
        box.appendChild(ok);
      } else {
        box.appendChild(txt('p', 'tr-letter-lead', X.letter[1], u));
        var lab = txt('label', 'tr-field', null, u);
        lab.appendChild(el('span', 'tr-field-label', X.letter[2]));
        var inp = k(el('input', 'tr-input'), 'nl-email');
        inp.type = 'email';
        inp.value = S.nlEmail;
        inp.setAttribute('dir', 'ltr');
        inp.setAttribute('autocomplete', 'off');
        inp.placeholder = 'name@example.com';
        if (S.nl === 1) {
          inp.setAttribute('aria-invalid', 'true');
          inp.setAttribute('aria-describedby', 'tr-nl-err');
        }
        inp.addEventListener('input', function () {
          ctx.keep({ nlEmail: inp.value });
        });
        var submit = function () {
          ctx.set({ nl: EMAIL.test(inp.value.trim()) ? 2 : 1, nlEmail: inp.value, focus: 'nl-email' });
        };
        inp.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        });
        lab.appendChild(inp);
        box.appendChild(lab);
        if (S.nl === 1) {
          var err = txt('p', 'tr-error', X.letter[5], u);
          err.id = 'tr-nl-err';
          box.appendChild(err);
        }
        box.appendChild(pageKey('tr-pill tr-pill--solid tr-pill--wide', 'nl-go', X.letter[3], u, submit));
      }
      side.appendChild(box);
      grid.appendChild(side);
      s.appendChild(grid);
      s.appendChild(txt('footer', 'tr-foot', X.footer, u));
      return s;
    }

    function recipePage() {
      var p = 'recipe';
      var u = shown(p);
      var X = TEXT[u].recipe;
      var s = siteRoot(p);
      var mast = el('header', 'tr-mast tr-mast--recipe');
      mast.appendChild(txt('strong', 'tr-brand tr-brand--script', X.site, u));
      var nav = el('nav', 'tr-nav');
      X.nav.forEach(function (n, i) {
        nav.appendChild(pageKey('tr-navkey', 'rnav-' + i, n, u));
      });
      mast.appendChild(nav);
      var search = pageKey('tr-pill tr-pill--ghost', 'r-search', null, u);
      search.appendChild(hwIcon('search'));
      search.appendChild(el('span', null, X.search));
      mast.appendChild(search);
      s.appendChild(mast);

      var wrap = el('div', 'tr-recipe');
      var head = el('div', 'tr-r-head');
      var info = el('div', 'tr-r-info');
      info.appendChild(unit(p, 'title', 'h1', 'tr-h1'));
      var by = el('p', 'tr-r-by');
      by.appendChild(txt('span', null, X.author, u));
      var stars = el('span', 'tr-stars');
      stars.setAttribute('aria-hidden', 'true');
      stars.textContent = '★★★★★';
      by.appendChild(stars);
      by.appendChild(txt('span', null, X.rating, u));
      info.appendChild(by);
      info.appendChild(unit(p, 'intro', 'p', 'tr-dek'));
      info.appendChild(list(p, 'meta', 'ul', 'tr-meta', 'tr-meta-item'));
      var acts = el('div', 'tr-r-acts');
      var save = pageKey('tr-pill' + (S.savedRecipe ? ' tr-pill--solid' : ''), 'r-save', null, u, function () {
        ctx.set({ savedRecipe: !S.savedRecipe });
      });
      save.setAttribute('aria-pressed', S.savedRecipe ? 'true' : 'false');
      save.appendChild(svg('heart', S.savedRecipe ? 'is-on' : ''));
      save.appendChild(el('span', null, S.savedRecipe ? X.saved : X.save));
      acts.appendChild(save);
      var print = pageKey('tr-pill tr-pill--ghost', 'r-print', null, u);
      print.appendChild(svg('print'));
      print.appendChild(el('span', null, X.print));
      acts.appendChild(print);
      info.appendChild(acts);
      head.appendChild(info);
      var pic = el('div', 'tr-art tr-art--cake');
      pic.setAttribute('aria-hidden', 'true');
      ['plate', 'cake', 'slice', 'pod pod--1', 'pod pod--2'].forEach(function (c) {
        pic.appendChild(
          el(
            'span',
            c
              .split(' ')
              .map(function (x) {
                return 'tr-art-' + x;
              })
              .join(' ')
          )
        );
      });
      head.appendChild(pic);
      wrap.appendChild(head);

      var cols = el('div', 'tr-r-cols');
      var ing = el('section', 'tr-r-ing');
      ing.appendChild(txt('h2', 'tr-h2', X.ingredients, u));
      ing.appendChild(txt('p', 'tr-muted', X.hint, u));
      ing.appendChild(
        list(p, 'ing', 'ul', 'tr-ing', 'tr-ing-item', function (li, i) {
          var done = !!S.ticks[i];
          if (done) li.classList.add('is-done');
          var box = k(el('input', 'tr-tick'), 'ing-' + i);
          box.type = 'checkbox';
          box.checked = done;
          box.setAttribute('aria-label', TEXT[u].recipe.blocks.ing[i]);
          box.addEventListener('change', function () {
            var t = copyObj(S.ticks);
            if (box.checked) t[i] = true;
            else delete t[i];
            ctx.set({ ticks: t });
          });
          li.insertBefore(box, li.firstChild);
        })
      );
      cols.appendChild(ing);
      var method = el('section', 'tr-r-method');
      method.appendChild(txt('h2', 'tr-h2', X.method, u));
      method.appendChild(
        list(p, 'steps', 'ol', 'tr-steps', 'tr-step', function (li, i) {
          var n = txt('span', 'tr-step-n', fill(X.step, { n: String(i + 1) }), u);
          n.setAttribute('aria-hidden', 'true');
          li.insertBefore(n, li.firstChild);
        })
      );
      method.appendChild(unit(p, 'tip', 'p', 'tr-tipbox'));
      cols.appendChild(method);
      wrap.appendChild(cols);
      s.appendChild(wrap);
      return s;
    }

    function productPage() {
      var p = 'product';
      var u = shown(p);
      var X = TEXT[u].product;
      var s = siteRoot(p);
      var mast = el('header', 'tr-mast tr-mast--shop');
      mast.appendChild(txt('strong', 'tr-brand tr-brand--caps', X.site, u));
      var nav = el('nav', 'tr-nav');
      X.nav.forEach(function (n, i) {
        var b = pageKey('tr-navkey', 'pnav-' + i, n, u);
        if (i === 1) b.setAttribute('aria-current', 'page');
        nav.appendChild(b);
      });
      mast.appendChild(nav);
      var cart = pageKey('tr-cart', 'cart', null, u);
      cart.appendChild(svg('cart'));
      cart.appendChild(el('span', null, X.cart));
      if (S.cart) cart.appendChild(el('span', 'tr-cart-n', String(S.cart)));
      mast.appendChild(cart);
      s.appendChild(mast);

      var wrap = el('div', 'tr-shop');
      var crumbs = setLang(el('p', 'tr-crumbs'), u);
      X.crumbs.forEach(function (c, i) {
        if (i) crumbs.appendChild(el('span', 'tr-crumb-sep', '/'));
        crumbs.appendChild(el('span', null, c));
      });
      wrap.appendChild(crumbs);
      var top = el('div', 'tr-p-top');
      var gal = el('div', 'tr-art tr-art--bag');
      gal.setAttribute('data-color', SWATCH[S.color]);
      gal.setAttribute('aria-hidden', 'true');
      ['body', 'pocket', 'strap strap--1', 'strap strap--2', 'zip', 'tag'].forEach(function (c) {
        gal.appendChild(
          el(
            'span',
            c
              .split(' ')
              .map(function (x) {
                return 'tr-art-' + x;
              })
              .join(' ')
          )
        );
      });
      top.appendChild(gal);
      var buy = el('div', 'tr-p-buy');
      buy.appendChild(unit(p, 'title', 'h1', 'tr-h1'));
      var rate = el('p', 'tr-r-by');
      var stars = el('span', 'tr-stars');
      stars.setAttribute('aria-hidden', 'true');
      stars.textContent = '★★★★★';
      rate.appendChild(stars);
      rate.appendChild(txt('span', null, X.rating, u));
      buy.appendChild(rate);
      buy.appendChild(txt('p', 'tr-price', X.price, u));
      // Color
      var cg = el('div', 'tr-opt-group');
      cg.setAttribute('role', 'radiogroup');
      cg.setAttribute('aria-label', X.color);
      cg.appendChild(txt('p', 'tr-opt-label', X.color + ': ' + X.colors[S.color], u));
      var sw = el('div', 'tr-swatches');
      X.colors.forEach(function (c, i) {
        var b = key('tr-swatch tr-swatch--' + SWATCH[i], 'color-' + i, null, function () {
          ctx.set({ color: i });
        });
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', S.color === i ? 'true' : 'false');
        b.setAttribute('aria-label', c);
        setLang(b, u);
        sw.appendChild(b);
      });
      cg.appendChild(sw);
      buy.appendChild(cg);
      // Size
      var sg = el('div', 'tr-opt-group');
      sg.appendChild(txt('p', 'tr-opt-label', X.size, u));
      var seg = el('div', 'tr-seg');
      X.sizes.forEach(function (z, i) {
        var b = pageKey('tr-seg-key', 'size-' + i, z, u, function () {
          ctx.set({ size: i });
        });
        b.setAttribute('aria-pressed', S.size === i ? 'true' : 'false');
        seg.appendChild(b);
      });
      sg.appendChild(seg);
      buy.appendChild(sg);
      // Quantity and the cart
      var row = el('div', 'tr-buy-row');
      var step = el('div', 'tr-stepper');
      step.setAttribute('role', 'group');
      step.setAttribute('aria-label', X.qty);
      var minus = round('minus', X.less, 'qty-minus', function () {
        if (S.qty > 1) ctx.set({ qty: S.qty - 1 });
      });
      if (S.qty <= 1) minus.setAttribute('aria-disabled', 'true');
      step.appendChild(minus);
      var qn = el('output', 'tr-qty', String(S.qty));
      qn.setAttribute('aria-live', 'polite');
      step.appendChild(qn);
      step.appendChild(
        round('plus', X.more, 'qty-plus', function () {
          ctx.set({ qty: Math.min(9, S.qty + 1) });
        })
      );
      row.appendChild(step);
      var just = S.added && Date.now() - S.added < 1800;
      var add = pageKey('tr-pill tr-pill--solid tr-pill--wide', 'add-cart', null, u, function () {
        var t = Date.now();
        ctx.set({ cart: S.cart + S.qty, added: t });
        ctx.later(1800, function (st) {
          if (st.added === t) st.added = 0;
        });
      });
      add.appendChild(just ? hwIcon('check') : svg('cart'));
      add.appendChild(el('span', null, just ? X.added : X.add));
      row.appendChild(add);
      buy.appendChild(row);
      var ship = el('ul', 'tr-ship');
      X.ship.forEach(function (t) {
        var li = txt('li', null, null, u);
        li.appendChild(hwIcon('check'));
        li.appendChild(el('span', null, t));
        ship.appendChild(li);
      });
      buy.appendChild(ship);
      top.appendChild(buy);
      wrap.appendChild(top);

      var about = el('section', 'tr-p-about');
      about.appendChild(txt('h2', 'tr-h2', X.about, u));
      about.appendChild(unit(p, 'desc', 'p', 'tr-para'));
      about.appendChild(list(p, 'feats', 'ul', 'tr-feats', 'tr-feat'));
      wrap.appendChild(about);

      var rev = el('section', 'tr-p-reviews');
      rev.appendChild(txt('h2', 'tr-h2', X.reviews, u));
      ['r1', 'r2', 'r3'].forEach(function (b, i) {
        var card = el('div', 'tr-review');
        var who = setLang(el('p', 'tr-review-who'), u);
        who.appendChild(el('span', 'tr-avatar', X.reviewers[i].charAt(0)));
        who.appendChild(el('strong', null, X.reviewers[i]));
        who.appendChild(el('span', 'tr-badge', X.verified));
        card.appendChild(who);
        var st = el('span', 'tr-stars');
        st.setAttribute('aria-hidden', 'true');
        st.textContent = i === 2 ? '★★★★☆' : '★★★★★';
        card.appendChild(st);
        card.appendChild(unit(p, b, 'p', 'tr-review-text'));
        var n = HELPFUL[i] + (S.helpful[i] ? 1 : 0);
        var h = pageKey('tr-helpful', 'helpful-' + i, null, u, function () {
          var list2 = S.helpful.slice();
          list2[i] = !list2[i];
          ctx.set({ helpful: list2 });
        });
        h.setAttribute('aria-pressed', S.helpful[i] ? 'true' : 'false');
        h.appendChild(svg('thumb'));
        h.appendChild(el('span', null, fill(X.helpful, { n: String(n) })));
        card.appendChild(h);
        rev.appendChild(card);
      });
      wrap.appendChild(rev);
      s.appendChild(wrap);
      return s;
    }

    function homePage() {
      var s = el('div', 'tr-home');
      s.appendChild(logo('tr-home-logo'));
      var lab = el('label', 'tr-home-search');
      lab.appendChild(hwIcon('search'));
      var q = k(el('input'), 'nt-q');
      q.type = 'search';
      q.value = S.ntq;
      q.setAttribute('aria-label', T.home.search);
      q.placeholder = T.home.search;
      q.addEventListener('input', function () {
        ctx.keep({ ntq: q.value });
      });
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          go(q.value);
        }
      });
      lab.appendChild(q);
      s.appendChild(lab);
      if (S.note) {
        var note = el('p', 'tr-home-note', T.home.note);
        note.setAttribute('role', 'status');
        s.appendChild(note);
      }
      s.appendChild(el('h2', 'tr-home-h', T.home.tiles));
      var tiles = el('div', 'tr-tiles');
      PAGES.forEach(function (p) {
        var t = key('tr-tile', 'tile-' + p, null, function () {
          navigate(p);
        });
        var fav = el('span', 'tr-tile-fav', domain(p).charAt(0).toUpperCase());
        fav.setAttribute('data-tone', TONES[p]);
        fav.setAttribute('aria-hidden', 'true');
        t.appendChild(fav);
        t.appendChild(txt('span', 'tr-tile-name', TEXT[shown(p)][p].site, shown(p)));
        var d = el('bdi', 'tr-tile-url', domain(p));
        t.appendChild(d);
        tiles.appendChild(t);
      });
      var bk = key('tr-tile', 'tile-book', null, function () {
        openPopup('book');
      });
      var fv = logo('tr-tile-logo');
      bk.appendChild(fv);
      bk.appendChild(el('span', 'tr-tile-name', T.home.book));
      bk.appendChild(el('span', 'tr-tile-url', T.full));
      tiles.appendChild(bk);
      s.appendChild(tiles);
      s.appendChild(el('p', 'tr-home-tip', T.home.tip));
      return s;
    }

    /* ---------------------------------------------------------------- the translation bar */

    function langSelect(name, label, value, fn) {
      var sel = k(el('select', 'tr-select'), name);
      sel.setAttribute('aria-label', label);
      LANGS.forEach(function (c) {
        var o = el('option', null, T.langs[c]);
        o.value = c;
        if (c === value) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', function () {
        fn(sel.value);
      });
      return sel;
    }
    function bar() {
      if (!site || ext.shell.inpage !== 'float' || !jisrOn(pg)) return null;
      var busy = S.busy && S.busy.page === pg;
      var state = busy ? 'busy' : S.tr[pg] ? 'done' : 'offer';
      if (state === 'done' && S.barOff[pg]) return null;
      if (state === 'offer' && (S.never || !S.offer || S.barOff[pg])) return null;
      var b = el('div', 'tr-bar');
      b.setAttribute('role', 'region');
      b.setAttribute('aria-label', T.bar.label);
      b.setAttribute('data-state', state);
      b.appendChild(logo());
      if (state === 'busy') {
        var tm = timing(pg);
        var bt = el('p', 'tr-bar-text', T.bar.busy);
        bt.setAttribute('role', 'status');
        b.appendChild(bt);
        var prog = el('span', 'tr-progress');
        prog.setAttribute('aria-hidden', 'true');
        var fillN = el('span');
        fillN.style.animationDuration = tm.total + 'ms';
        fillN.style.animationDelay = -(Date.now() - S.busy.t) + 'ms';
        prog.appendChild(fillN);
        b.appendChild(prog);
        b.appendChild(
          key('tr-link', 'bar-cancel', T.bar.cancel, function () {
            ctx.set({ busy: null, focus: 'bar-go' });
          })
        );
        return b;
      }
      if (state === 'done') {
        b.appendChild(el('p', 'tr-bar-text', fill(T.bar.done, { a: T.langs[F], b: T.langs[L] })));
        b.appendChild(
          hwKey(T.bar.original, 'bar-orig', function () {
            showOriginal(pg, 'bar-go');
          })
        );
      } else {
        b.appendChild(el('p', 'tr-bar-text', T.bar.offer));
        var langs = el('span', 'tr-bar-langs');
        langs.appendChild(
          langSelect('bar-from', T.bar.from, S.barFrom || F, function (v) {
            ctx.set({ barFrom: v === F ? null : v, focus: 'bar-from' });
          })
        );
        var arrow = hwIcon('arrow');
        langs.appendChild(arrow);
        langs.appendChild(
          langSelect('bar-to', T.bar.to, S.barTo || S.target || L, function (v) {
            ctx.set({ barTo: v === (S.target || L) ? null : v, focus: 'bar-to' });
          })
        );
        b.appendChild(langs);
        b.appendChild(
          hwKey(T.bar.go, 'bar-go', function () {
            translatePage(pg, 'bar-cancel');
          })
        );
        b.appendChild(
          key('tr-link', 'bar-never', fill(T.bar.never, { l: T.langs[F] }), function () {
            neverLang();
          })
        );
      }
      var lab = el('label', 'tr-check');
      var box = k(el('input'), 'bar-always');
      box.type = 'checkbox';
      box.checked = S.always.indexOf(pg) >= 0;
      box.addEventListener('change', function () {
        toggleAlways(pg);
      });
      lab.appendChild(box);
      lab.appendChild(el('span', null, T.bar.always));
      b.appendChild(lab);
      var x = round(hwIcon('close'), T.bar.close, 'bar-x', function () {
        var off = copyObj(S.barOff);
        off[pg] = true;
        ctx.set({ barOff: off, focus: home() });
      });
      x.classList.add('tr-bar-x');
      b.appendChild(x);
      return b;
    }

    /* ---------------------------------------------------------------- the bubble and the small key */

    function bubbleNode() {
      var info = selInfo(S.sel);
      if (!info) return null;
      var box = el('div', 'tr-bubble');
      box.setAttribute('dir', dirOf(F));
      if (anim.bubble) box.setAttribute('data-anim', 'true');
      var inner = setLang(el('div', 'tr-bub-in'), L);
      inner.setAttribute('role', 'dialog');
      inner.setAttribute('aria-label', T.bub.label);
      var head = el('div', 'tr-bub-head');
      head.appendChild(logo());
      var pair = el('span', 'tr-pair');
      pair.appendChild(el('span', null, T.langs[info.src]));
      pair.appendChild(hwIcon('arrow'));
      pair.appendChild(el('span', null, T.langs[info.dst]));
      head.appendChild(pair);
      head.appendChild(el('span', 'tr-tag', info.word ? T.bub.word : S.tr[S.sel.page] ? T.bub.orig : T.bub.sentence));
      head.appendChild(
        round(hwIcon('close'), T.bub.close, 'bub-x', function () {
          closeBubble(true);
        })
      );
      inner.appendChild(head);
      if (info.word) {
        var src = el('p', 'tr-bub-src');
        src.appendChild(txt('span', null, info.source, info.src));
        src.appendChild(el('span', 'tr-pos', info.pos));
        inner.appendChild(src);
      }
      inner.appendChild(txt('p', 'tr-bub-out' + (info.word ? ' tr-bub-out--word' : ''), info.out, info.dst));
      if (info.word) {
        var also = el('p', 'tr-bub-also');
        also.appendChild(el('span', null, T.bub.also + ' '));
        also.appendChild(txt('span', null, info.alts.join(info.dst === 'ar' ? '، ' : ', '), info.dst));
        inner.appendChild(also);
      }
      var acts = el('div', 'tr-bub-acts');
      acts.appendChild(speakKey('bubble', 'bub-say'));
      acts.appendChild(copyKey(info.out, 'bubble', 'bub-copy'));
      acts.appendChild(starKey(info.item, 'bub-save'));
      var open = key('tr-link tr-bub-open', 'bub-open', null, function () {
        ctx.set({
          xtPop: true,
          xtOpened: true,
          xtView: 'translate',
          text: info.source,
          pfrom: 'auto',
          pto: null,
          picker: null,
          bubble: false,
          sel: null,
          focus: 'p-text'
        });
      });
      open.appendChild(svg('open'));
      open.appendChild(el('span', null, T.bub.open));
      acts.appendChild(open);
      inner.appendChild(acts);
      box.appendChild(inner);
      return box;
    }
    function miniKey() {
      var b = key('tr-mini', 'mini', null, function () {
        openBubble(S.sel, true);
      });
      b.setAttribute('dir', dirOf(F));
      b.setAttribute('aria-label', T.bub.mini);
      b.appendChild(logo());
      return b;
    }
    // Absolutely placed children: inset-inline-start is measured once and turned the right way for the box.
    function placeAt(node, box, left, top) {
      node.style.insetBlockStart = Math.round(top) + 'px';
      node.style.insetInlineStart = '0px';
      var b = box.getBoundingClientRect();
      var r = node.getBoundingClientRect();
      var fromLeft = Math.abs(r.left - b.left) <= Math.abs(r.right - b.right);
      node.style.insetInlineStart = Math.round(fromLeft ? left : b.width - left - r.width) + 'px';
      node.setAttribute('data-placed', 'true');
    }
    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(v, hi));
    }
    function placeSelection() {
      var s = desk.querySelector('.tr-site');
      if (!s) return;
      var marks = s.querySelectorAll('.tr-mark');
      var mini = s.querySelector('.tr-mini');
      var bub = s.querySelector('.tr-bubble');
      if (!marks.length) {
        if (mini) mini.remove();
        if (bub) bub.remove();
        return;
      }
      var sr = s.getBoundingClientRect();
      var lastRects = marks[marks.length - 1].getClientRects();
      var r = lastRects[lastRects.length - 1];
      var fr = marks[0].getClientRects()[0];
      if (!r || !fr) return;
      var rtlText = getComputedStyle(marks[marks.length - 1]).direction === 'rtl';
      if (mini) {
        var mw = mini.offsetWidth;
        var mx = rtlText ? r.left - sr.left - mw / 2 : r.right - sr.left - mw / 2;
        // Just above the end of the selection, so the next line stays readable (below it at the page's top).
        var mh = mini.offsetHeight;
        var my = r.top - sr.top - mh - 2;
        placeAt(mini, s, clamp(mx, 4, sr.width - mw - 4), my > 4 ? my : r.bottom - sr.top + 2);
      }
      if (bub) {
        var bw = bub.offsetWidth;
        var bx = rtlText ? fr.right - sr.left - bw : fr.left - sr.left;
        placeAt(bub, s, clamp(bx, 8, sr.width - bw - 8), r.bottom - sr.top + 8);
        if (anim.bubble) {
          var pageBox = s.closest('.dv-page');
          if (pageBox) {
            var pr = pageBox.getBoundingClientRect();
            var br = bub.getBoundingClientRect();
            if (br.bottom > pr.bottom - 8)
              pageBox.scrollTop += Math.min(br.bottom - pr.bottom + 16, br.top - pr.top - 60);
          }
        }
      }
    }

    /* ---------------------------------------------------------------- the right-click menu (the kit's) */

    // The browser's menu on a page (ext.contextMenu): its own items, then Jisr's: the sentence under the pointer (or
    // the selection) first, then the whole page. ext-pages contextMenu «single» shows the first, «submenu» Jisr's
    // name with both.
    function menuOf(p) {
      var ref = S.cmRef && S.cmRef.page === p ? S.cmRef : null;
      var info = ref ? selInfo(ref) : null;
      var translated = S.tr[p];
      var items = [];
      if (info)
        items.push({
          id: 'sel',
          label: T.cm[4],
          run: function () {
            translateSel(ref);
          }
        });
      items.push({
        id: 'page',
        label: translated ? T.cm[6] : T.cm[5],
        run: function () {
          if (S.busy && S.busy.page === p) return;
          if (translated) showOriginal(p);
          else translatePage(p);
        }
      });
      return {
        k: 'site',
        label: T.cm[8],
        host: domain(p),
        browser: [
          { label: T.cm[0], disabled: !tab.back.length, run: back },
          { label: T.cm[1], disabled: !tab.fwd.length, run: forward },
          { label: T.cm[2], run: reload },
          '-',
          {
            label: T.cm[3],
            disabled: !info,
            run: function () {
              copyText(info.source, 'cm');
            }
          }
        ],
        items: items,
        after: [{ label: T.cm[7], disabled: true }]
      };
    }
    // A sentence or a word: its bubble in the page, or (no in-page parts there) the popup with its text.
    function translateSel(ref) {
      if (inPage(ref.page)) {
        openBubble(ref, true);
        return;
      }
      var info = selInfo(ref);
      if (!info) return;
      ctx.set({
        xtPop: true,
        xtOpened: true,
        xtView: 'translate',
        text: info.source,
        pfrom: 'auto',
        pto: null,
        picker: null,
        sel: null,
        bubble: false,
        recent: addRecent(info.item),
        focus: 'p-text'
      });
    }

    /* ---------------------------------------------------------------- the popup (the kit's) */

    // Its views: translate and the phrasebook, and the settings while they live in the popup (ext-shell settings
    // «options»; the options page has them too). «side-panel» and «both»: the settings are in the side panel.
    function views() {
      var v = ['translate', 'book'];
      if (ext.shell.settings === 'options') v.push('settings');
      return v;
    }
    function curView() {
      var v = views();
      if (v.indexOf(S.xtView) >= 0) return S.xtView;
      return ext.shell.layout === 'list' ? '' : v[0];
    }
    // Where the focus goes back to: the popup's tab (or its close key), Jisr's key, or the extensions key.
    function popKey() {
      var v = curView();
      return ext.shell.layout === 'tabs' && v ? 'xt-ptab-' + v : 'xt-pop-x';
    }
    function home() {
      return ext.isPinned() ? 'xt-action' : 'dv-puzzle';
    }
    function openPopup(view) {
      if (S.installed === false) return;
      if (views().indexOf(view) < 0) {
        ext.openSettings();
        return;
      }
      ctx.set({
        xtPop: true,
        xtOpened: true,
        xtView: view,
        picker: null,
        xtCtx: null,
        xtMenu: false,
        focus: view === 'translate' ? 'p-text' : null,
        xtFocus: view === 'translate' ? null : 'xt-pop'
      });
    }
    function closePopup() {
      ctx.set({ xtPop: false, picker: null, focus: home() });
    }
    function togglePopup() {
      if (S.installed === false) return;
      var v = curView();
      if (S.xtPop) closePopup();
      else if (v) openPopup(v);
      else ext.open('');
    }
    function target() {
      return S.pto || S.target || L;
    }
    // What the popup's text box says, and what Jisr makes of it.
    function compute() {
      var text = String(S.text || '').trim();
      if (!text) return { kind: 'empty' };
      var m = match(text);
      var det = m ? m.from : guess(text);
      var from = S.pfrom === 'auto' ? det : S.pfrom;
      var to = target();
      var flipped = false;
      if (S.pfrom === 'auto' && det && det === to) {
        to = other(det);
        flipped = true;
      }
      if (to !== 'ar' && to !== 'en') return { kind: 'other', to: to, det: det, from: from };
      if (from && from === to) return { kind: 'same', to: to, det: det, from: from };
      if (m && from !== m.from) return { kind: 'looks', det: det, from: from, to: to };
      if (!m) return { kind: 'sample', det: det, from: from, to: to, sug: suggestions(text) };
      return { kind: 'ok', m: m, det: det, from: m.from, to: to, flipped: flipped, out: textOf(m, to) };
    }
    // A view's body: its nodes straight in the kit's panel.
    function viewBody(fill) {
      return function () {
        var f = document.createDocumentFragment();
        fill(f);
        return f;
      };
    }
    function popupNode() {
      var cur = curView();
      if (cur !== 'translate' && S.picker) S.picker = null;
      var all = {
        translate: {
          id: 'translate',
          label: T.pop.tabs[0],
          icon: 'arrow',
          body: viewBody(function (f) {
            if (S.picker) pickerPanel(f);
            else translateTab(f);
          })
        },
        book: {
          id: 'book',
          label: T.pop.tabs[1],
          icon: 'menu',
          summary: fill(T.pop.book[4], { n: num(S.book.length) }),
          body: viewBody(bookTab)
        },
        settings: { id: 'settings', label: T.pop.tabs[2], icon: 'settings', body: viewBody(settingsTab) }
      };
      var p = ext.popup(
        views().map(function (v) {
          return all[v];
        }),
        { settings: ext.shell.settings !== 'options', host: site ? domain(pg) : null }
      );
      // Jisr's own look over the kit's: its classes (its styles and the tests' hooks), the phrasebook's count on its
      // tab, the scroll kept per view and for the language picker.
      p.classList.add('tr-pop');
      setLang(p, L);
      var tabs = p.querySelector('.xt-ptabs');
      if (tabs) tabs.classList.add('tr-ptabs');
      Array.prototype.forEach.call(p.querySelectorAll('.xt-ptabs > button'), function (b) {
        var words = el('span', null, b.textContent);
        b.textContent = '';
        b.classList.add('tr-ptab');
        b.appendChild(words);
        if (b.getAttribute('data-k') === 'xt-ptab-book' && S.book.length)
          b.appendChild(el('span', 'tr-count', num(S.book.length)));
      });
      var panel = p.querySelector('.xt-ppanel');
      if (panel) {
        panel.classList.add('tr-pop-body');
        panel.setAttribute('data-scroll', 'tr-pop-' + (cur || 'list') + (S.picker ? '-pick' : ''));
      }
      // Esc in the language picker goes back to the text box first.
      p.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || !S.picker) return;
        e.preventDefault();
        e.stopPropagation();
        ctx.set({ picker: null, focus: 'p-' + S.picker });
      });
      return p;
    }
    function pageCard() {
      var card = el('div', 'tr-pcard');
      card.appendChild(svg('globe'));
      var busy = S.busy && S.busy.page === pg;
      if (!site) {
        card.appendChild(el('p', 'tr-pcard-text', T.pop.page[4]));
        return card;
      }
      card.appendChild(
        el('p', 'tr-pcard-text', fill(S.tr[pg] ? T.pop.page[1] : T.pop.page[0], { l: T.langs[S.tr[pg] ? L : F] }))
      );
      var b = key(
        'tr-btn' + (S.tr[pg] ? ' tr-btn--soft' : ''),
        'pg-tr',
        busy ? T.pop.page[5] : S.tr[pg] ? T.pop.page[3] : T.pop.page[2],
        function () {
          if (S.busy && S.busy.page === pg) return;
          if (S.tr[pg]) showOriginal(pg);
          else translatePage(pg);
        }
      );
      if (busy) b.setAttribute('aria-disabled', 'true');
      card.appendChild(b);
      return card;
    }
    function langKey(side, value) {
      var b = key('tr-lkey', 'p-' + side, null, function () {
        ctx.set({ picker: side, pq: '', focus: 'pk-q' });
      });
      b.setAttribute('aria-haspopup', 'listbox');
      b.setAttribute('aria-expanded', 'false');
      b.appendChild(el('span', 'tr-lkey-label', side === 'from' ? T.pop.from : T.pop.to));
      var v = el('span', 'tr-lkey-value');
      v.appendChild(el('span', null, value === 'auto' ? T.auto : T.langs[value]));
      v.appendChild(svg('down'));
      b.appendChild(v);
      return b;
    }
    function chip(it, name) {
      var l = fromOf(it);
      var b = setLang(
        key('tr-chip', name, textOf(it, l), function () {
          ctx.set({
            text: textOf(it, l),
            pfrom: 'auto',
            recent: addRecent({ kind: it.kind, i: it.i, from: l }),
            focus: 'p-text'
          });
        }),
        l
      );
      return b;
    }
    function translateTab(body) {
      var c = compute();
      var row = el('div', 'tr-langs');
      row.appendChild(langKey('from', S.pfrom));
      var sw = round('swap', T.pop.swap, 'p-swap', function () {
        swap(c);
      });
      if (S.pfrom === 'auto' && !c.det) sw.disabled = true;
      row.appendChild(sw);
      row.appendChild(langKey('to', S.pto || S.target || L));
      body.appendChild(row);

      var box = el('div', 'tr-in');
      var ta = k(el('textarea'), 'p-text');
      ta.value = S.text;
      ta.maxLength = MAX;
      ta.rows = 3;
      ta.placeholder = T.pop.placeholder;
      ta.setAttribute('aria-label', T.pop.input);
      ta.setAttribute('aria-describedby', 'tr-p-count');
      ta.setAttribute('spellcheck', 'false');
      var det = c.det || guess(S.text);
      ta.setAttribute('dir', det ? dirOf(det) : 'auto');
      ta.addEventListener('input', function () {
        var v = ta.value;
        var m = match(v.trim());
        var patch = { text: v };
        if (m) patch.recent = addRecent(m);
        ctx.set(patch);
      });
      box.appendChild(ta);
      var foot = el('div', 'tr-in-foot');
      if (S.pfrom === 'auto' && c.det) {
        foot.appendChild(el('span', 'tr-detected', fill(T.pop.detected, { l: T.langs[c.det] })));
      }
      var count = el('span', 'tr-in-count', fill(T.pop.count, { n: num(S.text.length), m: num(MAX) }));
      count.id = 'tr-p-count';
      foot.appendChild(count);
      if (S.text) {
        var clr = round(hwIcon('close'), T.pop.clear, 'p-clear', function () {
          ctx.set({ text: '', focus: 'p-text' });
        });
        clr.classList.add('tr-in-clear');
        foot.appendChild(clr);
      }
      box.appendChild(foot);
      body.appendChild(box);

      var out = el('div', 'tr-result');
      out.setAttribute('aria-live', 'polite');
      if (c.kind === 'empty') {
        var hints = el('div', 'tr-hints');
        hints.appendChild(el('p', 'tr-hints-h', T.pop.hints));
        var chips = el('div', 'tr-chips');
        [
          { kind: 'p', i: 0, from: F },
          { kind: 'p', i: 1, from: F },
          { kind: 'p', i: 5, from: L }
        ].forEach(function (it, i) {
          chips.appendChild(chip(it, 'chip-' + i));
        });
        hints.appendChild(chips);
        out.appendChild(hints);
      } else if (c.kind === 'ok') {
        var card = el('div', 'tr-outcard');
        card.appendChild(el('p', 'tr-out-label', T.langs[c.to]));
        card.appendChild(txt('p', 'tr-out', c.out, c.to));
        var acts = el('div', 'tr-out-acts');
        acts.appendChild(speakKey('out', 'p-say'));
        acts.appendChild(copyKey(c.out, 'out', 'p-copy'));
        acts.appendChild(starKey(c.m, 'p-save'));
        card.appendChild(acts);
        out.appendChild(card);
        if (c.flipped)
          out.appendChild(el('p', 'tr-flip', fill(T.pop.flipped, { a: T.langs[c.from], b: T.langs[c.to] })));
      } else {
        var note = el('div', 'tr-note');
        if (c.kind === 'other') note.appendChild(el('p', null, fill(T.pop.other, { l: T.langs[c.to] })));
        else if (c.kind === 'same') note.appendChild(el('p', null, fill(T.pop.same, { l: T.langs[c.to] })));
        else if (c.kind === 'looks') {
          note.appendChild(el('p', null, fill(T.pop.looks[0], { l: T.langs[c.det] })));
          note.appendChild(
            key('tr-btn tr-btn--soft', 'p-looks', fill(T.pop.looks[1], { l: T.langs[c.det] }), function () {
              ctx.set({ pfrom: 'auto', focus: 'p-text' });
            })
          );
        } else {
          note.appendChild(el('strong', null, T.pop.sample[0]));
          note.appendChild(el('p', null, c.sug.length ? T.pop.suggest : T.pop.sample[1]));
          var ch = el('div', 'tr-chips');
          (c.sug.length
            ? c.sug
            : [
                { kind: 'p', i: 2, from: F },
                { kind: 'p', i: 6, from: F },
                { kind: 'p', i: 4, from: L }
              ]
          ).forEach(function (it, i) {
            ch.appendChild(chip(it, 'sug-' + i));
          });
          note.appendChild(ch);
        }
        out.appendChild(note);
      }
      body.appendChild(out);
      body.appendChild(pageCard());

      var rec = el('section', 'tr-recent');
      var rh = el('div', 'tr-sec-row');
      rh.appendChild(el('h3', 'tr-sec', T.pop.recent[0]));
      if (S.recent.length)
        rh.appendChild(
          key('tr-link', 'rec-clear', T.pop.recent[1], function () {
            say('cleared', { undo: true }, { recent: [], undo: { recent: S.recent.slice() }, focus: 'p-text' });
          })
        );
      rec.appendChild(rh);
      if (!S.recent.length) rec.appendChild(el('p', 'tr-muted', T.pop.recent[2]));
      else {
        var ul = el('ul', 'tr-list');
        S.recent.forEach(function (it, i) {
          var l = fromOf(it);
          var li = el('li');
          var b = key('tr-rec', 'rec-' + i, null, function () {
            ctx.set({ text: textOf(it, l), pfrom: 'auto', focus: 'p-text' });
          });
          b.appendChild(txt('span', 'tr-rec-src', textOf(it, l), l));
          b.appendChild(txt('span', 'tr-rec-out', textOf(it, other(l)), other(l)));
          li.appendChild(b);
          ul.appendChild(li);
        });
        rec.appendChild(ul);
      }
      body.appendChild(rec);
    }
    function swap(c) {
      var to = target();
      if (c.kind === 'ok') {
        ctx.set({ pfrom: c.to, pto: c.from, text: c.out, focus: 'p-swap' });
        return;
      }
      var from = S.pfrom === 'auto' ? c.det : S.pfrom;
      if (!from) return;
      ctx.set({ pfrom: to, pto: from, focus: 'p-swap' });
    }
    function pickerPanel(body) {
      var side = S.picker;
      var top = el('div', 'tr-pick-head');
      var bk = round(hwIcon('arrow'), T.pop.back, 'pk-back', function () {
        ctx.set({ picker: null, focus: 'p-' + side });
      });
      bk.classList.add('tr-back');
      top.appendChild(bk);
      top.appendChild(el('h3', 'tr-pick-title', side === 'from' ? T.pop.from : T.pop.to));
      body.appendChild(top);
      var lab = el('label', 'tr-search');
      lab.appendChild(hwIcon('search'));
      var q = k(el('input'), 'pk-q');
      q.type = 'search';
      q.value = S.pq;
      q.placeholder = T.pop.langSearch;
      q.setAttribute('aria-label', T.pop.langSearch);
      q.setAttribute('aria-controls', 'tr-pk-list');
      lab.appendChild(q);
      body.appendChild(lab);
      var cur = side === 'from' ? S.pfrom : S.pto || S.target || L;
      var codes = (side === 'from' ? ['auto'] : []).concat(LANGS);
      var n = norm(S.pq);
      var shownCodes = codes.filter(function (c) {
        if (!n) return true;
        var name = c === 'auto' ? T.auto : T.langs[c];
        var en = c === 'auto' ? TEXT.en.auto : TEXT.en.langs[c];
        return norm(name).indexOf(n) >= 0 || norm(en).indexOf(n) >= 0 || c.indexOf(n) === 0;
      });
      function choose(c) {
        var patch = { picker: null, pq: '', focus: 'p-' + side };
        if (side === 'from') {
          patch.pfrom = c;
          if (c !== 'auto' && c === target()) patch.pto = S.pfrom === 'auto' ? other(c) : S.pfrom;
        } else {
          patch.pto = c === (S.target || L) ? null : c;
          if (c === S.pfrom) patch.pfrom = target();
        }
        ctx.set(patch);
      }
      q.addEventListener('input', function () {
        ctx.set({ pq: q.value });
      });
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && shownCodes.length) {
          e.preventDefault();
          choose(shownCodes[0]);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          var f = ul.querySelector('.tr-opt');
          if (f) f.focus();
        }
      });
      var ul = el('div', 'tr-opts');
      ul.id = 'tr-pk-list';
      ul.setAttribute('role', 'listbox');
      ul.setAttribute('aria-label', side === 'from' ? T.pop.from : T.pop.to);
      shownCodes.forEach(function (c) {
        var b = key('tr-opt', 'pk-' + c, null, function () {
          choose(c);
        });
        b.setAttribute('role', 'option');
        b.setAttribute('aria-selected', c === cur ? 'true' : 'false');
        b.appendChild(el('span', null, c === 'auto' ? T.auto : T.langs[c]));
        if (c === cur) b.appendChild(hwIcon('check'));
        b.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
          e.preventDefault();
          var all = Array.prototype.slice.call(ul.querySelectorAll('.tr-opt'));
          var i = all.indexOf(b) + (e.key === 'ArrowDown' ? 1 : -1);
          if (i < 0) q.focus();
          else if (all[i]) all[i].focus();
        });
        ul.appendChild(b);
      });
      body.appendChild(ul);
      if (!shownCodes.length) body.appendChild(el('p', 'tr-muted', T.pop.noLang));
    }
    function bookTab(body) {
      if (!S.book.length) {
        var empty = el('div', 'tr-empty');
        empty.appendChild(svg('book'));
        empty.appendChild(el('strong', null, T.pop.book[1]));
        empty.appendChild(el('p', null, T.pop.book[2]));
        body.appendChild(empty);
        return;
      }
      var lab = el('label', 'tr-search');
      lab.appendChild(hwIcon('search'));
      var q = k(el('input'), 'book-q');
      q.type = 'search';
      q.value = S.bq;
      q.placeholder = T.pop.book[0];
      q.setAttribute('aria-label', T.pop.book[0]);
      q.addEventListener('input', function () {
        ctx.set({ bq: q.value });
      });
      lab.appendChild(q);
      body.appendChild(lab);
      var n = norm(S.bq);
      var items = S.book.filter(function (it) {
        var l = fromOf(it);
        return !n || norm(textOf(it, l) + ' ' + textOf(it, other(l))).indexOf(n) >= 0;
      });
      body.appendChild(el('p', 'tr-muted', fill(T.pop.book[4], { n: num(S.book.length) })));
      if (!items.length) {
        body.appendChild(el('p', 'tr-muted', T.pop.book[5]));
        return;
      }
      var ul = el('ul', 'tr-list tr-book');
      items.forEach(function (it) {
        var l = fromOf(it);
        var li = el('li', 'tr-book-item');
        li.setAttribute('data-id', String(it.id));
        var words = el('div', 'tr-book-words');
        words.appendChild(txt('p', 'tr-book-src', textOf(it, l), l));
        words.appendChild(txt('p', 'tr-book-out', textOf(it, other(l)), other(l)));
        li.appendChild(words);
        var acts = el('div', 'tr-book-acts');
        acts.appendChild(speakKey('book-' + it.id, 'book-say-' + it.id));
        var rm = round('star', fill(T.pop.book[3], { t: textOf(it, l) }), 'book-rm-' + it.id, function () {
          var next = S.book.filter(function (x) {
            return x.id !== it.id;
          });
          say(
            'unsaved',
            { undo: true },
            { book: next, undo: { book: S.book.slice() }, focus: next.length ? 'book-q' : popKey() }
          );
        });
        rm.classList.add('tr-star');
        rm.setAttribute('aria-pressed', 'true');
        acts.appendChild(rm);
        li.appendChild(acts);
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }
    function switchRow(name, words, on, fn) {
      var row = el('div', 'tr-row');
      var t = el('div', 'tr-row-text');
      var title = el('span', 'tr-row-title', words[0]);
      title.id = 'tr-' + name + '-t';
      t.appendChild(title);
      var hint = el('span', 'tr-row-hint', words[1]);
      hint.id = 'tr-' + name + '-h';
      t.appendChild(hint);
      row.appendChild(t);
      var sw = key('tr-switch', name, null, fn);
      sw.setAttribute('role', 'switch');
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
      sw.setAttribute('aria-labelledby', title.id);
      sw.setAttribute('aria-describedby', hint.id);
      row.appendChild(sw);
      return row;
    }
    // The settings: in the popup and the side panel (keys «set-…»), on the options page (pre «opt-»).
    function settingsTab(body) {
      body.appendChild(el('h3', 'tr-sec', T.set.general));
      settingsGeneral(body, '');
      body.appendChild(el('h3', 'tr-sec', T.set.sites));
      settingsRules(body, '');
      body.appendChild(el('p', 'tr-version', T.full + ' · ' + T.version));
    }
    function settingsGeneral(body, pre) {
      var lab = el('label', 'tr-row tr-row--field');
      lab.appendChild(el('span', 'tr-row-title', T.set.target));
      var sel = langSelect(pre + 'set-target', T.set.target, S.target || L, function (v) {
        ctx.set({ target: v === L ? null : v, focus: pre + 'set-target' });
      });
      sel.removeAttribute('aria-label');
      lab.appendChild(sel);
      body.appendChild(lab);
      // What Jisr shows inside pages (nothing with ext-shell inpage «none», so no switches for it).
      if (ext.shell.inpage !== 'none') {
        body.appendChild(
          switchRow(pre + 'set-hover', T.set.hover, S.hover, function () {
            ctx.set({ hover: !S.hover });
          })
        );
        body.appendChild(
          switchRow(pre + 'set-bubble', T.set.bubble, S.bubbleOn, function () {
            ctx.set({ bubbleOn: !S.bubbleOn });
          })
        );
        body.appendChild(
          switchRow(pre + 'set-offer', T.set.offer, S.offer, function () {
            ctx.set({ offer: !S.offer });
          })
        );
      }
      var keys = el('div', 'tr-row');
      var kt = el('div', 'tr-row-text');
      kt.appendChild(el('span', 'tr-row-title', T.set.keys[0]));
      kt.appendChild(el('span', 'tr-row-hint', T.set.keys[1]));
      keys.appendChild(kt);
      var kbd = el('kbd', 'tr-kbd', '⌥T');
      kbd.setAttribute('dir', 'ltr');
      keys.appendChild(kbd);
      body.appendChild(keys);
    }
    function settingsRules(body, pre) {
      function rules(title, rows) {
        var sec = el('div', 'tr-rules');
        sec.appendChild(el('p', 'tr-rules-h', title));
        if (!rows.length) sec.appendChild(el('p', 'tr-muted', T.set.empty));
        else {
          var ul = el('ul', 'tr-list');
          rows.forEach(function (r) {
            var li = el('li', 'tr-rule');
            var t = el('span', 'tr-rule-text');
            if (r.site) {
              var d = el('bdi', null, r.text);
              t.appendChild(svg('globe'));
              t.appendChild(d);
            } else {
              t.appendChild(hwIcon('check'));
              t.appendChild(el('span', null, r.text));
            }
            li.appendChild(t);
            li.appendChild(round(hwIcon('close'), fill(T.set.remove, { t: r.text }), pre + r.key, r.remove));
            ul.appendChild(li);
          });
          sec.appendChild(ul);
        }
        return sec;
      }
      function removeRule(patch) {
        patch.undo = {
          autoLang: S.autoLang,
          never: S.never,
          always: S.always.slice(),
          neverSites: S.neverSites.slice(),
          at: pre ? pre + 'set-target' : S.xtPop ? popKey() : 'set-target'
        };
        patch.focus = patch.undo.at;
        say('rule', { undo: true }, patch);
      }
      var always = [];
      if (S.autoLang)
        always.push({
          key: 'rule-auto',
          text: fill(T.set.langRule, { l: T.langs[F] }),
          remove: function () {
            removeRule({ autoLang: false });
          }
        });
      S.always.forEach(function (p) {
        always.push({
          key: 'rule-always-' + p,
          site: true,
          text: domain(p),
          remove: function () {
            removeRule({
              always: S.always.filter(function (x) {
                return x !== p;
              })
            });
          }
        });
      });
      var never = [];
      if (S.never)
        never.push({
          key: 'rule-never',
          text: fill(T.set.langRule, { l: T.langs[F] }),
          remove: function () {
            removeRule({ never: false });
          }
        });
      S.neverSites.forEach(function (i) {
        never.push({
          key: 'rule-ns-' + i,
          site: true,
          text: NEVER_SITES[i],
          remove: function () {
            removeRule({
              neverSites: S.neverSites.filter(function (x) {
                return x !== i;
              })
            });
          }
        });
      });
      body.appendChild(rules(T.set.always, always));
      body.appendChild(rules(T.set.never, never));
    }

    /* ---------------------------------------------------------------- the toast */

    function toastNode() {
      var m = S.toast;
      var box = setLang(el('div', 'tr-toast'), L);
      box.setAttribute('role', 'status');
      if (anim.toast) box.setAttribute('data-anim', 'true');
      var words = T.toasts[m.m] || '';
      box.appendChild(el('span', null, fill(words, { l: T.langs[m.x || F], a: T.langs[F], b: T.langs[L] })));
      if (m.undo && S.undo)
        box.appendChild(
          key('tr-toast-undo', 'toast-undo', T.toasts.undo, function () {
            undo();
          })
        );
      return box;
    }

    /* ---------------------------------------------------------------- in the page: card and chip */

    // The page's offer and state as ext-shell inpage says: «float» Jisr's own bar under the toolbar (bar() above:
    // the kit's float is a small bar under a word, too small for a whole page), «card» the kit's card at the
    // window's end corner, «inline» the kit's chip at the top of the page, «none» nothing.
    function offerState() {
      if (!site || !jisrOn(pg)) return null;
      var state = S.busy && S.busy.page === pg ? 'busy' : S.tr[pg] ? 'done' : 'offer';
      if (state === 'offer' && (S.never || !S.offer)) return null;
      return state;
    }
    function offerParts(state) {
      if (state === 'busy')
        return {
          title: T.bar.busy,
          actions: [
            {
              id: 'cancel',
              label: T.bar.cancel,
              run: function () {
                ctx.set({ busy: null, focus: 'xt-in-go' });
              }
            }
          ]
        };
      if (state === 'done')
        return {
          title: fill(T.bar.done, { a: T.langs[F], b: T.langs[L] }),
          actions: [
            {
              id: 'orig',
              label: T.bar.original,
              primary: true,
              run: function () {
                showOriginal(pg, 'xt-in-go');
              }
            }
          ]
        };
      return {
        title: T.bar.offer,
        actions: [
          {
            id: 'go',
            label: T.bar.go,
            primary: true,
            run: function () {
              translatePage(pg, 'xt-in-cancel');
            }
          },
          { id: 'never', label: fill(T.bar.never, { l: T.langs[F] }), run: neverLang }
        ]
      };
    }
    function alwaysBox() {
      var lab = el('label', 'tr-check');
      var box = k(el('input'), 'bar-always');
      box.type = 'checkbox';
      box.checked = S.always.indexOf(pg) >= 0;
      box.addEventListener('change', function () {
        toggleAlways(pg);
      });
      lab.appendChild(box);
      lab.appendChild(el('span', null, T.bar.always));
      return lab;
    }
    function inPageOffer() {
      var look = ext.shell.inpage;
      var state = offerState();
      if (!state || (look !== 'card' && look !== 'inline')) return null;
      var parts = offerParts(state);
      var o = { k: 'tr-offer-' + pg, title: parts.title, actions: parts.actions, host: domain(pg) };
      if (look === 'card') {
        o.lines = state === 'offer' ? [alwaysBox()] : [];
        ext.inPage(el('span'), o);
        return null;
      }
      var row = el('div', 'tr-inrow');
      row.setAttribute('data-state', state);
      row.appendChild(ext.inPage(el('span', 'tr-inanchor'), o));
      return row;
    }

    /* ---------------------------------------------------------------- Jisr's own pages: options, welcome, goodbye */

    function ownPage() {
      var w = k(setLang(el('div', 'tr-own'), L), 'own-page');
      w.tabIndex = -1;
      return w;
    }
    function frag(fn, pre) {
      var f = document.createDocumentFragment();
      fn(f, pre);
      return f;
    }
    function optionsPage() {
      var w = ownPage();
      var sites = ext.siteList({ hosts: PAGES.map(domain) });
      w.appendChild(
        ext.optionsPage(
          [
            { id: 'general', title: T.set.general, body: frag(settingsGeneral, 'opt-') },
            { id: 'rules', title: T.set.sites, body: frag(settingsRules, 'opt-') },
            sites ? { id: 'sites', title: T.opt.sites, body: sites } : null
          ],
          { lead: T.opt.lead }
        )
      );
      w.appendChild(el('p', 'tr-version tr-own-version', T.full + ' · ' + T.version));
      return w;
    }
    function welcomePage() {
      var w = ownPage();
      var W = T.welcome.steps;
      var page = ext.welcome({
        title: T.welcome.title,
        lead: T.welcome.lead,
        steps: [
          {
            id: 'pin',
            title: W[0][0],
            body: W[0][1],
            done: ext.isPinned(),
            action: {
              label: W[0][2],
              run: function () {
                ext.pin(true);
              }
            }
          },
          {
            id: 'lang',
            title: W[1][0],
            body: W[1][1],
            done: !!S.target,
            action: {
              label: W[1][2],
              run: function () {
                openPopup('settings');
              }
            }
          },
          {
            id: 'try',
            title: W[2][0],
            body: W[2][1],
            action: {
              label: W[2][2],
              run: function () {
                navigate('news');
              }
            }
          }
        ]
      });
      if (page) w.appendChild(page);
      return w;
    }
    function byePage() {
      var w = ownPage();
      var page = ext.uninstall({
        reasons: T.bye.reasons,
        onReinstall: function () {
          ext.askInstall();
        }
      });
      if (page) w.appendChild(page);
      return w;
    }
    function openOptions() {
      var open = S.tabs.filter(function (t) {
        return t.page === 'options';
      })[0];
      if (open) ctx.set({ active: open.id, focus: 'own-page' });
      else newTab('options');
    }
    // Removed (after the kit's «Remove» is confirmed): Jisr's pages close, the pages show their original, and the
    // goodbye page opens (ext-pages uninstall) or a toast says it.
    function removeIt() {
      ctx.set(function (s) {
        var own = ['options', 'welcome'];
        var tabs = s.tabs.filter(function (t) {
          return own.indexOf(t.page) < 0;
        });
        if (!tabs.length) {
          tabs = [{ id: s.nextId, page: 'home', back: [], fwd: [] }];
          s.nextId += 1;
        }
        if (
          !tabs.some(function (t) {
            return t.id === s.active;
          })
        )
          s.active = tabs[tabs.length - 1].id;
        s.tabs = tabs;
        s.installed = false;
        s.sel = null;
        s.bubble = false;
        s.busy = null;
        s.toast = null;
        s.undo = null;
        s.picker = null;
        s.xtBye = false;
        s.xtWhy = null;
        s.xtWhyMore = '';
      });
      if (ext.pages.uninstall !== 'none') newTab('bye');
      else say('removed');
    }
    // Added again (the browser's dialog): unpinned, as a browser adds an extension; the welcome page (ext-pages) or a
    // toast.
    function installIt() {
      var tr = {};
      PAGES.forEach(function (p) {
        tr[p] = autoTr(p);
      });
      ctx.set({ installed: true, xtPin: false, xtOpened: false, tr: tr, barOff: {} });
      if (ext.pages.welcome !== 'none') newTab('welcome');
      else say('added');
    }
    // Typed in the address field after Jisr's keyword (ext-pages omnibox «on»): the sample's translation, or the text
    // in the popup.
    function openWith(text) {
      ctx.set({
        xtPop: true,
        xtOpened: true,
        xtView: 'translate',
        text: text,
        pfrom: 'auto',
        pto: null,
        picker: null,
        focus: 'p-text'
      });
    }
    function suggest(q) {
      var text = String(q || '').trim();
      if (!text) return [];
      var out = [];
      var m = match(text);
      if (m) {
        var to = other(m.from);
        out.push({
          label: textOf(m, to),
          detail: fill(T.omni.detail, { a: T.langs[m.from], b: T.langs[to] }),
          run: function () {
            openWith(text);
          }
        });
      }
      out.push({
        label: fill(T.omni.open, { q: text }),
        run: function () {
          openWith(text);
        }
      });
      return out;
    }
    // The side panel (ext-shell settings «side-panel», «both»): the settings.
    function sideNode() {
      var box = setLang(el('div', 'tr-side'), L);
      settingsTab(box);
      return box;
    }

    /* ---------------------------------------------------------------- the window */

    var doc = el('div', 'tr-doc');
    doc.setAttribute('data-inpage', site && inPage(pg) ? ext.shell.inpage : 'none');
    if (S.loading && S.loading.id === tab.id) {
      var load = el('span', 'tr-load');
      load.setAttribute('aria-hidden', 'true');
      doc.appendChild(load);
    }
    if (site) {
      var b = bar() || inPageOffer();
      if (b) doc.appendChild(b);
      var page = pg === 'news' ? newsPage() : pg === 'recipe' ? recipePage() : productPage();
      var hasSel = S.sel && S.sel.page === pg && !(S.busy && S.busy.page === pg);
      if (hasSel && S.bubble && inPage(pg)) {
        var bub = bubbleNode();
        if (bub) {
          page.appendChild(bub);
          afters.push(placeSelection);
        }
      } else if (hasSel && ctx.live && inPage(pg)) {
        page.appendChild(miniKey());
        afters.push(placeSelection);
      }
      doc.appendChild(page);
    } else if (pg === 'options') doc.appendChild(optionsPage());
    else if (pg === 'welcome') doc.appendChild(welcomePage());
    else if (pg === 'bye') doc.appendChild(byePage());
    else doc.appendChild(homePage());

    var overlay = [];
    if (S.toast) {
      var tn = toastNode();
      // The toast's keys work without closing the popup (the kit closes it on a click elsewhere in the window).
      tn.addEventListener('click', function (e) {
        e.stopPropagation();
      });
      overlay.push(tn);
    }

    win = ext.browser({
      label: T.browser,
      tabs: S.tabs.map(function (t) {
        var isSite = PAGES.indexOf(t.page) >= 0;
        var own = t.page === 'options' || t.page === 'welcome' || t.page === 'bye';
        return {
          id: t.id,
          title: tabTitle(t),
          letter: isSite ? domain(t.page).charAt(0).toUpperCase() : own ? T.name.charAt(0) : '',
          tone: isSite ? TONES[t.page] : own ? 'primary' : 'neutral'
        };
      }),
      active: S.active,
      onTab: switchTab,
      onClose: closeTab,
      onNew: function () {
        newTab();
      },
      url: urlOf(pg),
      onGo: go,
      secure: true,
      onBack: back,
      onForward: forward,
      onReload: reload,
      canBack: tab.back.length > 0,
      canForward: tab.fwd.length > 0,
      me: T.me,
      page: doc,
      overlay: overlay,
      k: 'tr-page-' + tab.id,
      popup: popupNode,
      side: ext.shell.settings === 'options' ? null : sideNode,
      sideTitle: T.menus.ext[3],
      omnibox: { keyword: T.omni.keyword, suggest: suggest },
      install: {
        perms: T.perms.map(function (x) {
          return { label: x[0], why: x[1] };
        }),
        onAdd: installIt
      }
    });
    win.classList.add('tr-win');
    if (anim.win) win.setAttribute('data-anim', 'true');
    // Jisr's key (the kit's): ⌥T says it too, a green dot while the page is translated; opened from it, the popup
    // puts the focus in the text box as before.
    var act = win.querySelector('[data-k="xt-action"]');
    if (act) {
      act.setAttribute('aria-keyshortcuts', 'Alt+T');
      if (site && S.tr[pg]) act.setAttribute('data-on', 'true');
      act.addEventListener('click', function () {
        if (S.xtPop && curView() === 'translate' && !S.picker) ext.focus('p-text');
      });
    }

    /* ---------------------------------------------------------------- the computer's menus */

    var M = T.menus;
    var busyHere = !!(S.busy && S.busy.page === pg);
    var menus = [
      {
        label: M.file[0],
        items: [
          {
            label: M.file[1],
            keys: '⌘T',
            run: function () {
              newTab();
            }
          },
          {
            label: M.file[2],
            keys: '⌘W',
            run: function () {
              closeTab(S.active);
            }
          },
          '-',
          { label: M.file[3], keys: '⇧⌘T', disabled: !S.closed.length, run: reopen }
        ]
      },
      {
        label: M.view[0],
        items: [
          { label: M.view[1], keys: '⌘R', run: reload },
          '-',
          {
            label: M.view[2],
            disabled: !site || S.tr[pg] || busyHere,
            run: function () {
              translatePage(pg);
            }
          },
          {
            label: M.view[3],
            disabled: !site || !S.tr[pg],
            run: function () {
              showOriginal(pg);
            }
          }
        ]
      },
      {
        label: M.history[0],
        items: [
          { label: M.history[1], keys: '⌘[', disabled: !tab.back.length, run: back },
          { label: M.history[2], keys: '⌘]', disabled: !tab.fwd.length, run: forward },
          '-'
        ].concat(
          PAGES.map(function (p) {
            return {
              label: TEXT[shown(p)][p].tab,
              run: function () {
                var open = S.tabs.filter(function (t) {
                  return t.page === p;
                })[0];
                if (open) switchTab(open.id);
                else navigate(p);
              }
            };
          })
        )
      },
      {
        label: M.ext[0],
        items: [
          {
            label: M.ext[1],
            keys: '⌥T',
            run: function () {
              openPopup('translate');
            }
          },
          {
            label: M.ext[2],
            run: function () {
              openPopup('book');
            }
          },
          {
            label: M.ext[3],
            run: function () {
              openPopup('settings');
            }
          }
        ]
      },
      {
        label: M.win[0],
        items: [
          {
            label: M.win[1],
            keys: '⌘M',
            run: function () {
              ctx.set({ dvWin: 'min' });
            }
          },
          '-'
        ].concat(
          S.tabs.map(function (t) {
            return {
              label: tabTitle(t),
              checked: t.id === S.active,
              run: function () {
                switchTab(t.id);
              }
            };
          })
        )
      }
    ];

    desk = ctx.mac({
      app: T.browser,
      glyph: 'browser',
      menus: menus,
      window: win,
      dock: [
        'files',
        { glyph: 'browser', label: T.browser, open: true },
        'mail',
        'messages',
        'photos',
        'music',
        'calendar',
        'notes',
        'settings',
        'trash'
      ]
    });
    desk.classList.add('tr-mac');

    // The keyboard: ⌥T opens and closes Jisr from anywhere in the window; Esc closes the top layer.
    function closeTop() {
      if (S.xtPop) {
        closePopup();
        return true;
      }
      if (S.sel && S.bubble) {
        closeBubble(true);
        return true;
      }
      return false;
    }
    desk.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) return;
      if (e.altKey && !e.metaKey && !e.ctrlKey && (e.code === 'KeyT' || e.key === 't' || e.key === '†')) {
        e.preventDefault();
        togglePopup();
        return;
      }
      if (e.key === 'Escape' && closeTop()) e.preventDefault();
    });

    // After the drawing is on screen: placed layers, the focus a change asked for, one-time entrances.
    if (ctx.live)
      Promise.resolve().then(function () {
        if (!desk.isConnected) return;
        liveRoot = desk.getRootNode();
        afters.forEach(function (fn) {
          fn();
        });
        if (S.focus) {
          var want = S.focus;
          S.focus = null;
          var n = desk.querySelector('[data-k="' + want + '"]');
          if (n && !n.disabled) n.focus({ preventScroll: true });
        }
        if (S.anim && Object.keys(S.anim).length) S.anim = {};
      });
    return desk;
  }

  /* ---------------------------------------------------------------- styles */

  var CSS = [
    '.tr-win:not([data-anim]) { animation: none; }',
    // Jisr's key (the kit's ext.action) and its mark wherever the kit draws its icon: Jisr's own corners and sizes.
    '.tr-win .xt-action[aria-expanded="true"] { background: color-mix(in srgb, var(--color-primary) 16%, transparent); }',
    '.tr-win .xt-action[data-on="true"]::before { content: ""; position: absolute; inset-block-end: 3px; inset-inline-end: 3px; inline-size: 7px; block-size: 7px; border-radius: 50%; background: var(--color-success); box-shadow: 0 0 0 1.5px var(--color-background); }',
    '.tr-win .xt-tile[data-icon="glyph-on-color"] { border-radius: 28%; box-shadow: inset 0 -1px 0 color-mix(in srgb, var(--color-on-surface) 18%, transparent); }',
    '.tr-win .xt-tile > .tr-jmark { inline-size: 100%; block-size: 100%; }',
    '.tr-win .xt-tile > .tr-jmark path { stroke-width: 2.1; }',
    '.tr-win .xt-action .xt-tile:not([data-icon="glyph"]) { inline-size: 20px; block-size: 20px; }',
    '.tr-pop .xt-tile--head:not([data-icon="glyph"]) { inline-size: 26px; block-size: 26px; border-radius: 8px; }',
    '.tr-ico { display: inline-flex; flex: none; inline-size: 18px; block-size: 18px; }',
    '.tr-ico svg { inline-size: 100%; block-size: 100%; }',
    '.tr-hw.hw-icon { inline-size: 16px; block-size: 16px; padding: 0; background: none; border: 0; border-radius: 0; vertical-align: middle; }',
    '.tr-logo { display: inline-grid; place-items: center; flex: none; inline-size: 18px; block-size: 18px; border-radius: 28%; background: var(--color-primary); color: var(--color-on-primary); box-shadow: inset 0 -1px 0 color-mix(in srgb, var(--color-on-surface) 18%, transparent); }',
    '.tr-logo .tr-ico { inline-size: 100%; block-size: 100%; }',
    '.tr-logo path { stroke-width: 2.1; }',
    '.tr-round { display: inline-grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; transition: background-color 0.15s ease-out, transform 0.15s ease-out; }',
    '.tr-round:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.tr-round:active:not(:disabled) { transform: scale(0.92); }',
    '.tr-round:disabled { opacity: 0.4; cursor: default; }',
    '.tr-round .tr-ico, .tr-round .tr-hw { inline-size: 17px; block-size: 17px; }',
    '.tr-round[data-done="true"] { color: var(--color-success); }',
    '.tr-star[aria-pressed="true"] { color: var(--color-warning); }',
    '.tr-star[aria-pressed="true"] path, .tr-ico.is-on path { fill: currentColor; }',
    '.tr-say .tr-wave { display: none; align-items: center; gap: 2px; block-size: 14px; }',
    '.tr-say .tr-wave > span { inline-size: 2.5px; block-size: 100%; border-radius: 2px; background: currentColor; animation: tr-wave 0.8s ease-in-out infinite; transform-origin: 50% 50%; }',
    '.tr-say .tr-wave > span:nth-child(2) { animation-delay: 0.12s; }',
    '.tr-say .tr-wave > span:nth-child(3) { animation-delay: 0.24s; }',
    '.tr-say .tr-wave > span:nth-child(4) { animation-delay: 0.36s; }',
    '.tr-say[data-on="true"] { color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 14%, transparent); }',
    '.tr-say[data-on="true"] .tr-ico { display: none; }',
    '.tr-say[data-on="true"] .tr-wave { display: inline-flex; }',
    '@keyframes tr-wave { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }',
    '.tr-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-block-size: 28px; padding: 3px 12px; border: 0; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary) !important; font-weight: 600; cursor: pointer; white-space: nowrap; transition: transform 0.15s ease-out, filter 0.15s; }',
    '.tr-btn:hover:not(:disabled) { filter: brightness(1.06); }',
    '.tr-btn:active:not(:disabled) { transform: scale(0.97); }',
    '.tr-btn:disabled { opacity: 0.55; cursor: default; }',
    '.tr-btn--soft { background: color-mix(in srgb, var(--color-primary) 14%, var(--color-background)); color: var(--color-accent-text) !important; }',
    '.tr-link { display: inline-flex; align-items: center; gap: 5px; padding: 3px 4px; border: 0; border-radius: 6px; background: none; color: var(--color-accent-text) !important; font-weight: 600; cursor: pointer; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 35%, transparent); text-underline-offset: 3px; }',
    '.tr-link:hover { text-decoration-color: currentColor; }',
    '.tr-muted { margin: 0; color: var(--color-muted-text); }',

    // The web page area
    '.tr-doc { position: relative; min-block-size: 100%; container: trdoc / inline-size; background: var(--color-background); }',
    '.tr-load { position: sticky; z-index: 7; inset-block-start: 0; display: block; block-size: 0; }',
    '.tr-load::before { content: ""; position: absolute; inset-block-start: 0; inset-inline-start: 0; block-size: 2px; inline-size: 100%; background: var(--color-primary); transform-origin: 0 50%; animation: tr-load 0.42s ease-out both; }',
    '.scene[dir="rtl"] .tr-load::before { transform-origin: 100% 50%; }',
    '@keyframes tr-load { from { transform: scaleX(0.05); } 80% { opacity: 1; } to { transform: scaleX(1); opacity: 0; } }',

    // The translation bar under the toolbar
    '.tr-bar { position: sticky; z-index: 6; inset-block-start: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding-block: 7px; padding-inline: 12px 10px; background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); border-block-end: 1px solid color-mix(in srgb, var(--color-primary) 22%, var(--color-border)); color: var(--color-on-surface); font-family: var(--font-body); font-size: 13px; line-height: 1.35; }',
    '.tr-bar-text { flex: 1 1 11rem; min-inline-size: 0; margin: 0; font-weight: 600; overflow-wrap: anywhere; }',
    '.tr-bar-langs { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; min-inline-size: 0; }',
    '.tr-select { min-block-size: 28px; max-inline-size: 10rem; padding: 2px 6px; border-radius: var(--radius-sm); border: 1px solid var(--color-control-border); background: var(--color-background); color: var(--color-on-surface); font: inherit; }',
    '.tr-check { display: inline-flex; align-items: center; gap: 6px; min-inline-size: 0; cursor: pointer; }',
    '.tr-check input { margin: 0; inline-size: 15px; block-size: 15px; accent-color: var(--color-primary); }',
    '.tr-bar-x { inline-size: 26px; block-size: 26px; }',
    '.tr-bar .tr-hwbtn { flex: none; min-block-size: 28px; min-inline-size: 0; padding-block: 2px; padding-inline: 12px; font-size: 13px; line-height: 1.3; white-space: nowrap; }',
    '.tr-round[aria-disabled="true"], .tr-btn[aria-disabled="true"] { opacity: 0.45; cursor: default; }',
    '.tr-progress { position: relative; flex: 1 1 6rem; max-inline-size: 12rem; block-size: 4px; border-radius: 999px; overflow: hidden; background: color-mix(in srgb, var(--color-primary) 18%, transparent); }',
    '.tr-progress > span { position: absolute; inset: 0; border-radius: inherit; background: var(--color-primary); transform-origin: 0 50%; animation: tr-progress linear both; }',
    '.scene[dir="rtl"] .tr-progress > span { transform-origin: 100% 50%; }',
    '@keyframes tr-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }',

    // A web page and its blocks
    '.tr-site { position: relative; min-block-size: 100%; color: var(--color-on-surface); background: var(--color-background); font-family: var(--font-body); font-size: 15px; line-height: 1.6; outline: none; }',
    '.tr-site :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    '.tr-site :where(h1, h2, h3, p, ul, ol, figure, blockquote) { margin: 0; }',
    '.tr-site [lang="ar"] { line-height: var(--line-height-ar); }',
    '.tr-u { position: relative; border-radius: 6px; transition: background-color 0.2s ease-out; overflow-wrap: anywhere; }',
    '.tr-u[data-tip]:hover { background: color-mix(in srgb, var(--color-primary) 7%, transparent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary) 7%, transparent); }',
    '.tr-tip { display: none; position: absolute; z-index: 20; inset-block-start: calc(100% + 8px); inset-inline: 0; padding-block: 9px 10px; padding-inline: 12px; border-radius: 10px; background: color-mix(in srgb, var(--color-on-surface) 92%, var(--color-background)); color: var(--color-background); box-shadow: var(--shadow-lg); font-family: var(--font-body); font-size: 13px; font-weight: 400; font-style: normal; line-height: 1.55; letter-spacing: normal; text-align: start; text-transform: none; pointer-events: none; user-select: none; }',
    '.tr-u:hover > .tr-tip { display: block; animation: tr-fade 0.18s ease-out 0.3s both; }',
    '.tr-tip-head { display: flex; align-items: center; gap: 6px; margin-block-end: 3px; font-size: 11px; font-weight: 700; opacity: 0.75; }',
    '.tr-tip-text { display: block; }',
    '.tr-mark { border-radius: 3px; background: color-mix(in srgb, var(--color-warning) 40%, transparent); color: inherit; -webkit-box-decoration-break: clone; box-decoration-break: clone; }',
    '.tr-swap { display: grid; }',
    '.tr-swap > * { grid-area: 1 / 1; }',
    '.tr-old { position: relative; color: var(--color-muted-text); animation: tr-out 0.18s ease-out both; }',
    '.tr-old::after { content: ""; position: absolute; inset: 0; border-radius: 6px; background: linear-gradient(90deg, transparent 25%, color-mix(in srgb, var(--color-primary) 26%, transparent) 50%, transparent 75%); background-size: 240% 100%; animation: tr-shim 0.9s linear infinite; }',
    '.tr-new { visibility: hidden; animation: tr-new 0.32s ease-out both; }',
    '@keyframes tr-shim { from { background-position: 130% 0; } to { background-position: -130% 0; } }',
    '@keyframes tr-out { to { opacity: 0; visibility: hidden; } }',
    '@keyframes tr-new { from { opacity: 0; transform: translateY(4px); visibility: visible; } to { opacity: 1; transform: none; visibility: visible; } }',
    '@keyframes tr-fade { from { opacity: 0; transform: translateY(-3px); } }',
    '@keyframes tr-pop { from { opacity: 0; transform: translateY(-6px) scale(0.97); } }',

    // Shared page parts
    '.tr-mast { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; padding-block: 10px; padding-inline: 24px; border-block-end: 1px solid var(--color-border); }',
    '.tr-brand { font-family: var(--font-heading); font-size: 22px; font-weight: 800; letter-spacing: -0.01em; line-height: 1.2; }',
    '.tr-brand--script { color: var(--color-secondary); font-style: italic; }',
    '.tr-brand--caps { letter-spacing: 0.06em; text-transform: uppercase; font-size: 18px; }',
    '.tr-nav { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 4px; flex: 1 1 14rem; min-inline-size: 0; }',
    '.tr-navkey { padding: 4px 8px; border: 0; border-radius: 6px; background: none; font-size: 13.5px; font-weight: 600; color: var(--color-muted-text) !important; cursor: pointer; }',
    '.tr-navkey:hover, .tr-navkey[aria-current="page"] { color: var(--color-on-surface) !important; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tr-mast-acts { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.tr-pill { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-block-size: 32px; padding: 4px 14px; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-background); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: transform 0.15s ease-out, background-color 0.15s; }',
    '.tr-pill:active { transform: scale(0.97); }',
    '.tr-pill--solid { border-color: transparent; background: var(--color-on-surface); color: var(--color-background) !important; }',
    '.tr-pill--ghost { border-color: transparent; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); color: var(--color-muted-text) !important; }',
    '.tr-pill--wide { flex: 1 1 auto; }',
    '.tr-pill .tr-ico, .tr-pill .tr-hw { inline-size: 16px; block-size: 16px; }',
    '.tr-brand-box { display: grid; gap: 0; }',
    '.tr-edition { font-size: 11.5px; color: var(--color-muted-text); }',
    '.tr-h1 { font-family: var(--font-heading); font-size: 30px; font-weight: 800; line-height: 1.2; letter-spacing: -0.01em; }',
    '.tr-h2 { font-family: var(--font-heading); font-size: 19px; font-weight: 700; margin-block-end: 8px !important; }',
    '.tr-dek { font-size: 17px; color: var(--color-muted-text); }',
    '.tr-para { margin-block-end: 14px !important; }',
    '.tr-art { position: relative; overflow: hidden; border-radius: var(--radius-md); }',
    '.tr-art > span { position: absolute; display: block; }',
    '.tr-field { display: grid; gap: 4px; font-size: 13px; font-weight: 600; }',
    '.tr-input { min-block-size: 36px; padding: 6px 10px; border: 1px solid var(--color-control-border); border-radius: var(--radius-sm); background: var(--color-background); font-size: 14px !important; font-weight: 400; }',
    '.tr-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.tr-error { color: var(--color-danger); font-size: 12.5px; }',
    '.tr-stars { color: var(--color-warning); letter-spacing: 1px; font-size: 13px; }',

    // The news page
    '.tr-news { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 15rem); gap: 28px; max-inline-size: 64rem; margin-inline: auto; padding-block: 16px 30px; padding-inline: 24px; }',
    '.tr-article { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; align-content: start; }',
    '.tr-kicker { justify-self: start; padding: 1px 10px; border-radius: 999px; background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); font-size: 12px; font-weight: 700; }',
    '.tr-byline { font-size: 13px; color: var(--color-muted-text); }',
    '.tr-fig { display: grid; gap: 6px; margin-block: 6px 10px !important; }',
    '.tr-art--street { block-size: 200px; background: linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 34%, var(--color-background)) 0%, color-mix(in srgb, var(--color-warning) 14%, var(--color-background)) 55%, color-mix(in srgb, var(--color-neutral-500) 30%, var(--color-background)) 55%); }',
    '.tr-art-sun { inset-block-start: 22px; inset-inline-end: 12%; inline-size: 54px; block-size: 54px; border-radius: 50%; background: color-mix(in srgb, var(--color-warning) 80%, var(--color-background)); box-shadow: 0 0 0 14px color-mix(in srgb, var(--color-warning) 18%, transparent); }',
    '.tr-art-tree { inset-block-end: 70px; inline-size: 96px; block-size: 82px; border-radius: 50% 50% 46% 46%; background: radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--color-success) 70%, var(--color-background)), var(--color-success)); }',
    '.tr-art-tree::after { content: ""; position: absolute; inset-block-start: 74px; inset-inline-start: 44px; inline-size: 8px; block-size: 40px; border-radius: 3px; background: color-mix(in srgb, var(--color-neutral-700) 80%, var(--color-warning)); }',
    '.tr-art-tree--1 { inset-inline-start: 8%; }',
    '.tr-art-tree--2 { inset-inline-start: 34%; transform: scale(0.86); }',
    '.tr-art-tree--3 { inset-inline-start: 58%; transform: scale(0.72); }',
    '.tr-art-path { inset-block-end: 0; inset-inline: 0; block-size: 52px; background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--color-neutral-300) 80%, var(--color-background)) 0 46px, color-mix(in srgb, var(--color-neutral-400) 70%, var(--color-background)) 46px 48px); }',
    '.tr-art-shade { inset-block-end: 0; inset-inline-start: 4%; inline-size: 70%; block-size: 52px; background: color-mix(in srgb, var(--color-neutral-900) 22%, transparent); border-radius: 50% 50% 0 0 / 30% 30% 0 0; }',
    '.tr-cap { font-size: 12.5px; color: var(--color-muted-text); }',
    '.tr-quote { margin-block: 6px 16px !important; padding-block: 4px; padding-inline: 16px 0; border-inline-start: 4px solid var(--color-primary); display: grid; gap: 4px; }',
    '.tr-quote-text { font-family: var(--font-heading); font-size: 20px; font-weight: 700; line-height: 1.4; }',
    '.tr-cite { font-size: 13px; color: var(--color-muted-text); }',
    '.tr-aside { display: grid; gap: 18px; align-content: start; }',
    '.tr-side-h { font-family: var(--font-heading); font-size: 15px; font-weight: 800; padding-block-end: 6px; border-block-end: 2px solid var(--color-on-surface); margin-block-end: 6px !important; }',
    '.tr-read { list-style: none; padding: 0 !important; display: grid; gap: 2px; }',
    '.tr-read > li { display: flex; gap: 10px; align-items: baseline; padding-block: 6px; border-block-end: 1px solid var(--color-border); }',
    '.tr-read-n { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--color-primary); line-height: 1; }',
    '.tr-read-key { padding: 0; border: 0; background: none; text-align: start; font-size: 14px; font-weight: 600; line-height: 1.4; cursor: pointer; }',
    '.tr-read-key:hover { color: var(--color-accent-text); }',
    '.tr-letter { display: grid; gap: 8px; padding: 14px; border-radius: var(--radius-md); background: var(--color-surface); }',
    '.tr-letter .tr-side-h { border: 0; padding: 0; margin: 0 !important; }',
    '.tr-letter-lead { font-size: 13px; color: var(--color-muted-text); }',
    '.tr-letter-ok { font-size: 13.5px; font-weight: 600; color: var(--color-success); }',
    '.tr-foot { padding-block: 14px 24px; padding-inline: 24px; font-size: 12px; color: var(--color-muted-text); border-block-start: 1px solid var(--color-border); }',

    // The recipe page
    '.tr-recipe { display: grid; gap: 24px; max-inline-size: 62rem; margin-inline: auto; padding-block: 22px 32px; padding-inline: 24px; }',
    '.tr-r-head { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 24px; align-items: center; }',
    '.tr-r-info { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }',
    '.tr-r-by { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; font-size: 13px; color: var(--color-muted-text); }',
    '.tr-meta { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; padding: 0 !important; }',
    '.tr-meta-item { padding: 3px 10px; border-radius: 999px; background: color-mix(in srgb, var(--color-secondary) 12%, transparent); font-size: 12.5px; font-weight: 600; }',
    '.tr-r-acts { display: flex; flex-wrap: wrap; gap: 8px; }',
    '.tr-art--cake { aspect-ratio: 4 / 3; background: radial-gradient(70% 60% at 50% 40%, color-mix(in srgb, var(--color-secondary) 16%, var(--color-background)), color-mix(in srgb, var(--color-secondary) 34%, var(--color-background))); }',
    '.tr-art-plate { inset-inline: 14%; inset-block-end: 14%; block-size: 22%; border-radius: 50%; background: var(--color-background); box-shadow: 0 10px 24px -10px color-mix(in srgb, var(--color-on-surface) 40%, transparent); }',
    '.tr-art-cake { inset-inline: 22%; inset-block-end: 24%; block-size: 34%; border-radius: 14px 14px 8px 8px; background: linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-800)) 0 18%, color-mix(in srgb, var(--color-warning) 45%, var(--color-neutral-700)) 18%); }',
    '.tr-art-slice { inset-inline-start: 24%; inset-block-end: 24%; inline-size: 14%; block-size: 34%; background: repeating-linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 28%, var(--color-background)) 0 6px, color-mix(in srgb, var(--color-warning) 40%, var(--color-neutral-600)) 6px 8px); border-radius: 4px 4px 0 0; }',
    '.tr-art-pod { inline-size: 16px; block-size: 26px; border-radius: 50%; background: color-mix(in srgb, var(--color-success) 60%, var(--color-background)); }',
    '.tr-art-pod--1 { inset-block-start: 16%; inset-inline-start: 16%; transform: rotate(-30deg); }',
    '.tr-art-pod--2 { inset-block-start: 12%; inset-inline-end: 18%; transform: rotate(24deg); }',
    '.tr-r-cols { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.4fr); gap: 28px; align-items: start; }',
    '.tr-r-ing, .tr-r-method { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); }',
    '.tr-ing { list-style: none; padding: 0 !important; display: grid; }',
    '.tr-ing-item { display: flex; align-items: baseline; gap: 10px; padding-block: 7px; border-block-end: 1px dashed var(--color-border); }',
    '.tr-ing-item.is-done > .tr-s { color: var(--color-muted-text); text-decoration: line-through; }',
    '.tr-tick { flex: none; inline-size: 16px; block-size: 16px; margin: 0; accent-color: var(--color-secondary); transform: translateY(2px); }',
    '.tr-steps { list-style: none; padding: 0 !important; display: grid; gap: 12px; }',
    '.tr-step { display: grid; gap: 2px; padding: 10px 12px; border-radius: var(--radius-md); background: var(--color-surface); }',
    '.tr-step-n { font-size: 11.5px; font-weight: 800; color: var(--color-secondary); }',
    '.tr-tipbox { padding: 10px 12px; border-radius: var(--radius-md); border: 1px dashed color-mix(in srgb, var(--color-secondary) 50%, var(--color-border)); font-size: 14px; }',

    // The product page
    '.tr-cart { position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); font-size: 13.5px; font-weight: 600; cursor: pointer; }',
    '.tr-cart-n { display: inline-grid; place-items: center; min-inline-size: 18px; block-size: 18px; padding-inline: 4px; border-radius: 999px; background: var(--color-primary); color: var(--color-on-primary); font-size: 11px; font-family: var(--font-numerals); }',
    '.tr-shop { display: grid; gap: 22px; max-inline-size: 62rem; margin-inline: auto; padding-block: 14px 32px; padding-inline: 24px; }',
    '.tr-crumbs { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12.5px; color: var(--color-muted-text); }',
    '.tr-crumb-sep { opacity: 0.6; }',
    '.tr-p-top { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 28px; align-items: start; }',
    '.tr-art--bag { aspect-ratio: 1 / 1; max-block-size: 340px; background: radial-gradient(60% 60% at 50% 45%, var(--color-background), color-mix(in srgb, var(--color-neutral-400) 26%, var(--color-background))); }',
    '.tr-art-body { inset-inline: 28%; inset-block: 14% 10%; border-radius: 38% 38% 18% 18% / 30% 30% 12% 12%; box-shadow: inset 0 -14px 24px -12px color-mix(in srgb, var(--color-neutral-950) 40%, transparent), inset 0 10px 18px -10px color-mix(in srgb, var(--color-neutral-50) 50%, transparent); }',
    '.tr-art--bag[data-color="warning"] .tr-art-body { background: color-mix(in srgb, var(--color-warning) 55%, var(--color-neutral-400)); }',
    '.tr-art--bag[data-color="success"] .tr-art-body { background: color-mix(in srgb, var(--color-success) 65%, var(--color-neutral-700)); }',
    '.tr-art--bag[data-color="neutral"] .tr-art-body { background: var(--color-neutral-700); }',
    '.tr-art-pocket { inset-inline: 34%; inset-block: 52% 16%; border-radius: 14px; background: color-mix(in srgb, var(--color-neutral-950) 18%, transparent); }',
    '.tr-art-zip { inset-inline: 36%; inset-block-start: 55%; block-size: 3px; background: color-mix(in srgb, var(--color-neutral-100) 70%, transparent); border-radius: 2px; }',
    '.tr-art-strap { inset-block: 8% 30%; inline-size: 9%; border-radius: 10px; border: 5px solid color-mix(in srgb, var(--color-neutral-900) 45%, transparent); border-block-end: 0; }',
    '.tr-art-strap--1 { inset-inline-start: 36%; }',
    '.tr-art-strap--2 { inset-inline-end: 36%; }',
    '.tr-art-tag { inset-block-start: 20%; inset-inline-start: 46%; inline-size: 8%; block-size: 6%; border-radius: 3px; background: color-mix(in srgb, var(--color-neutral-50) 80%, transparent); }',
    '.tr-p-buy { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); }',
    '.tr-price { font-family: var(--font-numerals); font-size: 24px; font-weight: 800; }',
    '.tr-opt-group { display: grid; gap: 6px; }',
    '.tr-opt-label { font-size: 13px; font-weight: 600; }',
    '.tr-swatches { display: flex; gap: 8px; }',
    '.tr-swatch { inline-size: 30px; block-size: 30px; padding: 0; border-radius: 50%; border: 2px solid var(--color-background); box-shadow: 0 0 0 1px var(--color-border); cursor: pointer; }',
    '.tr-swatch[aria-checked="true"] { box-shadow: 0 0 0 2px var(--color-on-surface); }',
    '.tr-swatch--warning { background: color-mix(in srgb, var(--color-warning) 60%, var(--color-neutral-400)); }',
    '.tr-swatch--success { background: color-mix(in srgb, var(--color-success) 70%, var(--color-neutral-700)); }',
    '.tr-swatch--neutral { background: var(--color-neutral-700); }',
    '.tr-seg { display: inline-flex; flex-wrap: wrap; gap: 6px; }',
    '.tr-seg-key { min-block-size: 32px; padding: 4px 14px; border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-background); font-weight: 600; cursor: pointer; }',
    '.tr-seg-key[aria-pressed="true"] { border-color: var(--color-on-surface); box-shadow: inset 0 0 0 1px var(--color-on-surface); }',
    '.tr-buy-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }',
    '.tr-stepper { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border: 1px solid var(--color-border); border-radius: 999px; }',
    '.tr-qty { min-inline-size: 24px; text-align: center; font-family: var(--font-numerals); font-weight: 700; }',
    '.tr-ship { list-style: none; padding: 0 !important; display: grid; gap: 4px; font-size: 13px; color: var(--color-muted-text); }',
    '.tr-ship > li { display: flex; gap: 6px; align-items: center; }',
    '.tr-ship .tr-hw { color: var(--color-success); }',
    '.tr-p-about { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }',
    '.tr-feats { display: grid; gap: 6px; padding-inline-start: 20px !important; }',
    '.tr-p-reviews { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr)); }',
    '.tr-p-reviews > .tr-h2 { grid-column: 1 / -1; }',
    '.tr-review { display: grid; gap: 6px; align-content: start; padding: 14px; border-radius: var(--radius-md); border: 1px solid var(--color-border); }',
    '.tr-review-who { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; font-size: 13px; }',
    '.tr-avatar { display: inline-grid; place-items: center; inline-size: 26px; block-size: 26px; border-radius: 50%; background: color-mix(in srgb, var(--color-primary) 16%, transparent); color: var(--color-accent-text); font-weight: 700; font-size: 12px; }',
    '.tr-badge { padding: 1px 8px; border-radius: 999px; background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-on-surface); font-size: 11px; font-weight: 600; }',
    '.tr-review-text { font-size: 14px; }',
    '.tr-helpful { justify-self: start; display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border: 1px solid var(--color-border); border-radius: 999px; background: none; font-size: 12.5px; cursor: pointer; }',
    '.tr-helpful .tr-ico { inline-size: 15px; block-size: 15px; }',
    '.tr-helpful[aria-pressed="true"] { border-color: var(--color-primary); color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',

    // The new tab page
    '.tr-home { display: grid; justify-items: center; align-content: start; gap: 14px; min-block-size: 100%; padding-block: 40px 30px; padding-inline: 20px; font-family: var(--font-body); }',
    '.tr-home-logo { inline-size: 52px; block-size: 52px; border-radius: 14px; }',
    '.tr-home-search { display: flex; align-items: center; gap: 8px; inline-size: min(100%, 34rem); min-block-size: 44px; padding-inline: 16px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); color: var(--color-muted-text); }',
    '.tr-home-search:focus-within { background: var(--color-background); box-shadow: 0 0 0 2px var(--color-focus-ring), var(--shadow-md); }',
    '.tr-home-search input { flex: 1; min-inline-size: 0; border: 0; background: none; outline: none; font-size: 15px; color: var(--color-on-surface); }',
    '.tr-home-note { max-inline-size: 34rem; padding: 8px 12px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); font-size: 13px; text-align: center; }',
    '.tr-home-h { margin-block: 8px 0; margin-inline: 0; font-size: 12px; font-weight: 700; color: var(--color-muted-text); }',
    '.tr-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr)); gap: 10px; inline-size: min(100%, 40rem); }',
    '.tr-tile { display: grid; justify-items: center; gap: 4px; padding: 14px 8px; border: 0; border-radius: var(--radius-lg); background: none; cursor: pointer; text-align: center; transition: background-color 0.15s, transform 0.2s ease-out; }',
    '.tr-tile:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); transform: translateY(-2px); }',
    '.tr-tile-fav { display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: 12px; background: var(--color-primary); color: var(--color-on-primary); font-weight: 800; font-size: 16px; }',
    '.tr-tile-fav[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.tr-tile-fav[data-tone="neutral"] { background: var(--color-neutral-700); color: var(--color-neutral-50); }',
    '.tr-tile-logo { inline-size: 40px; block-size: 40px; border-radius: 12px; }',
    '.tr-tile-name { max-inline-size: 100%; font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }',
    '.tr-tile-url { max-inline-size: 100%; font-size: 11px; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tr-home-tip { margin-block: 6px 0; margin-inline: 0; font-size: 12.5px; color: var(--color-muted-text); }',

    // The bubble at the selection and the small key
    '.tr-bubble { position: absolute; z-index: 30; inset-block-start: 0; inset-inline-start: 8px; inline-size: min(340px, calc(100% - 16px)); opacity: 0; }',
    '.tr-bubble[data-placed] { opacity: 1; }',
    '.tr-bubble[data-anim][data-placed] { animation: tr-pop 0.2s ease-out; }',
    '.tr-bub-in { display: grid; gap: 7px; padding-block: 10px 8px; padding-inline: 12px 10px; border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-lg), 0 18px 40px -14px color-mix(in srgb, var(--color-on-surface) 35%, transparent); font-family: var(--font-body); font-size: 13px; line-height: 1.5; color: var(--color-on-surface); }',
    '.tr-bub-head { display: flex; align-items: center; gap: 8px; min-inline-size: 0; }',
    '.tr-pair { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; flex: 1; min-inline-size: 0; font-size: 12px; font-weight: 700; color: var(--color-muted-text); }',
    '.tr-pair .tr-hw { inline-size: 13px; block-size: 13px; }',
    // The bubble speaks the preview's language inside a page of the other direction: its arrows follow the bubble.
    '.tr-bub-in[dir="ltr"] .hw-icon[data-mirror="true"] svg { transform: none; }',
    '.tr-bub-in[dir="rtl"] .hw-icon[data-mirror="true"] svg { transform: scaleX(-1); }',
    '.tr-tag { padding: 0 7px; border-radius: 999px; background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); font-size: 11px; font-weight: 700; white-space: nowrap; }',
    '.tr-bub-head .tr-round { inline-size: 26px; block-size: 26px; }',
    '.tr-bub-src { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; font-size: 13.5px; color: var(--color-muted-text); }',
    '.tr-pos { font-size: 11.5px; font-style: italic; }',
    '.tr-bub-out { margin: 0; font-size: 15px; font-weight: 600; line-height: 1.55; overflow-wrap: anywhere; }',
    '.tr-bub-out--word { font-family: var(--font-heading); font-size: 22px; line-height: 1.3; }',
    '.tr-bub-also { margin: 0; color: var(--color-muted-text); font-size: 12.5px; }',
    '.tr-bub-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding-block-start: 6px; border-block-start: 1px solid var(--color-border); }',
    '.tr-bub-open { margin-inline-start: auto; text-decoration: none; font-size: 12.5px; }',
    '.tr-bub-open .tr-ico { inline-size: 15px; block-size: 15px; }',
    '.tr-mini { position: absolute; z-index: 25; inset-block-start: 0; inset-inline-start: 0; display: grid; place-items: center; inline-size: 28px; block-size: 28px; padding: 0; border: 1px solid var(--color-border); border-radius: 9px; background: var(--color-background); box-shadow: var(--shadow-md); cursor: pointer; opacity: 0; transition: transform 0.15s ease-out; }',
    '.tr-mini[data-placed] { opacity: 1; animation: tr-fade 0.2s ease-out; }',
    '.tr-mini:hover { transform: translateY(-1px) scale(1.06); }',

    // The right-click menu (the kit's): Jisr's look for it, its items aligned past the mark's place.
    '.tr-win .xt-menu { padding: 5px; border-radius: 12px; background: color-mix(in srgb, var(--color-background) 94%, transparent); -webkit-backdrop-filter: blur(24px) saturate(1.6); backdrop-filter: blur(24px) saturate(1.6); box-shadow: 0 16px 40px -8px color-mix(in srgb, var(--color-on-surface) 32%, transparent); }',
    '.tr-win .xt-menu hr { inline-size: auto; margin: 4px 8px; }',
    '.tr-win .xt-mitem { gap: 8px; padding-block: 4px; padding-inline: 6px 10px; border-radius: 6px; white-space: normal; }',
    '.tr-win .xt-menu > .xt-mitem:not([data-ext])::before { content: ""; flex: none; inline-size: 16px; }',
    '.tr-win .xt-mitem:disabled { opacity: 0.42; }',
    '.tr-win .xt-mitem[data-ext="true"] { font-weight: inherit; }',
    '.tr-win .xt-tile--menu { transform: none; }',
    '.tr-win .xt-tile--menu:not([data-icon="glyph"]) { inline-size: 16px; block-size: 16px; }',

    // The popup
    '.tr-pop { font-family: var(--font-body); font-size: 13px; line-height: 1.45; color: var(--color-on-surface); }',
    '.tr-pop :where(h2, h3, p, ul) { margin: 0; }',
    // The kit's popup head, tabs and panel in Jisr's look (at the standard size; compact keeps the kit's spacing).
    '.tr-pop .xt-pop-head { justify-content: flex-start; gap: 10px; padding-block: 10px 6px; padding-inline: 14px 8px; }',
    '.tr-pop .xt-pop-head strong { gap: 10px; font-size: 15px; font-weight: 800; }',
    '.tr-pop .xt-pop-head .xt-iconkey { inline-size: 30px; block-size: 30px; color: inherit; transition: background-color 0.15s ease-out, transform 0.15s ease-out; }',
    '.tr-pop .xt-pop-head .xt-iconkey > * { inline-size: 17px; block-size: 17px; }',
    '.tr-pop .xt-pop-head .xt-iconkey:active { transform: scale(0.92); }',
    '.tr-pop .tr-ptabs { flex: none; display: flex; gap: 2px; margin: 0; padding-block: 0; padding-inline: 8px; background: none; border-radius: 0; border-block-end: 1px solid var(--color-border); }',
    '.tr-pop .tr-ptabs > .tr-ptab, .tr-pop .tr-ptabs > .tr-ptab[aria-selected="true"] { box-shadow: none; border-radius: 0; font-weight: 600; }',
    '.tr-pop .tr-ptabs > .tr-ptab { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex: 1 1 0; min-inline-size: 0; padding-block: 8px 9px; padding-inline: 4px; border: 0; background: none; font-weight: 600; color: var(--color-muted-text); cursor: pointer; white-space: nowrap; }',
    '.tr-ptab > span:not(.tr-count) { overflow: hidden; text-overflow: ellipsis; }',
    '.tr-ptab::after { content: ""; position: absolute; inset-inline: 8px; inset-block-end: -1px; block-size: 2px; border-radius: 2px; background: var(--color-primary); transform: scaleX(0); transition: transform 0.2s ease-out; }',
    '.tr-pop .tr-ptabs > .tr-ptab[aria-selected="true"] { color: var(--color-on-surface); background: none; }',
    '.tr-ptab[aria-selected="true"]::after { transform: scaleX(1); }',
    '.tr-count { display: inline-grid; place-items: center; min-inline-size: 17px; block-size: 17px; padding-inline: 4px; border-radius: 999px; background: color-mix(in srgb, var(--color-primary) 16%, transparent); color: var(--color-accent-text); font-size: 10.5px; font-family: var(--font-numerals); }',
    '.tr-pop-body { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 12px; padding-block: 12px 16px; padding-inline: 14px; }',
    '.tr-pcard { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding-block: 9px; padding-inline: 12px 10px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }',
    '.tr-pcard > .tr-ico { color: var(--color-accent-text); }',
    '.tr-pcard-text { flex: 1 1 9rem; min-inline-size: 0; font-weight: 600; overflow-wrap: anywhere; }',
    '.tr-langs { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 4px; }',
    '.tr-lkey { display: grid; gap: 0; min-inline-size: 0; padding: 5px 10px; border-radius: var(--radius-md); border: 1px solid var(--color-control-border); background: var(--color-background); text-align: start; cursor: pointer; transition: border-color 0.15s; }',
    '.tr-lkey:hover { border-color: var(--color-primary); }',
    '.tr-lkey-label { font-size: 11px; color: var(--color-muted-text); }',
    '.tr-lkey-value { display: flex; align-items: center; justify-content: space-between; gap: 4px; min-inline-size: 0; font-weight: 700; }',
    '.tr-lkey-value > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tr-lkey-value .tr-ico { inline-size: 14px; block-size: 14px; color: var(--color-muted-text); }',
    '.tr-in { position: relative; display: grid; border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); transition: box-shadow 0.15s; }',
    '.tr-in:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.tr-in textarea { display: block; inline-size: 100%; min-block-size: 64px; resize: none; padding-block: 9px 4px; padding-inline: 12px; border: 0; background: none; outline: none; font-size: 15px; line-height: 1.5; }',
    '.tr-in-clear { inline-size: 24px; block-size: 24px; margin-inline-start: -4px; }',
    '.tr-in-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 4px 10px; min-block-size: 24px; padding-block: 0 4px; padding-inline: 12px 6px; font-size: 11.5px; color: var(--color-muted-text); }',
    '.tr-detected { margin-inline-end: auto; font-weight: 700; color: var(--color-accent-text); }',
    '.tr-result { display: grid; gap: 8px; }',
    '.tr-outcard { display: grid; gap: 4px; padding-block: 10px 6px; padding-inline: 12px; border-radius: var(--radius-md); background: var(--color-surface); animation: tr-fade 0.2s ease-out; }',
    '.tr-out-label { font-size: 11px; font-weight: 700; color: var(--color-muted-text); }',
    '.tr-out { font-size: 17px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }',
    '.tr-out-acts { display: flex; gap: 2px; margin-inline-start: -6px; }',
    '.tr-flip { font-size: 12px; color: var(--color-muted-text); }',
    '.tr-note { display: grid; gap: 6px; padding: 10px 12px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-info) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-info) 28%, transparent); }',
    '.tr-note .tr-btn { justify-self: start; }',
    '.tr-hints { display: grid; gap: 6px; }',
    '.tr-hints-h { font-size: 12px; font-weight: 700; color: var(--color-muted-text); }',
    '.tr-chips { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.tr-chip { max-inline-size: 100%; padding: 3px 10px; border-radius: 999px; border: 1px solid var(--color-border); background: var(--color-background); text-align: start; font-size: 12.5px; overflow-wrap: anywhere; cursor: pointer; transition: border-color 0.15s, transform 0.15s ease-out; }',
    '.tr-chip:hover { border-color: var(--color-primary); transform: translateY(-1px); }',
    '.tr-sec-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }',
    '.tr-sec { font-size: 11.5px; font-weight: 800; color: var(--color-muted-text); letter-spacing: 0.02em; }',
    '.tr-list { list-style: none; padding: 0; display: grid; }',
    '.tr-list > li + li { border-block-start: 1px solid var(--color-border); }',
    '.tr-rec { display: grid; gap: 0; inline-size: 100%; padding: 6px 4px; border: 0; border-radius: 6px; background: none; text-align: start; cursor: pointer; }',
    '.tr-rec:hover { background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.tr-rec > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tr-rec-src { font-weight: 600; }',
    '.tr-rec-out { font-size: 12px; color: var(--color-muted-text); }',
    '.tr-pick-head { display: flex; align-items: center; gap: 6px; }',
    '.tr-back .tr-hw { transform: rotate(180deg); }',
    '.tr-pick-title { font-size: 14px; font-weight: 700; }',
    '.tr-search { display: flex; align-items: center; gap: 8px; min-block-size: 34px; padding-inline: 10px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); color: var(--color-muted-text); }',
    '.tr-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.tr-search input { flex: 1; min-inline-size: 0; border: 0; background: none; outline: none; font-size: 13.5px; color: var(--color-on-surface); }',
    '.tr-opts { display: grid; gap: 1px; }',
    '.tr-opt { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 10px; border: 0; border-radius: 8px; background: none; text-align: start; cursor: pointer; }',
    '.tr-opt:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tr-opt[aria-selected="true"] { background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); font-weight: 700; }',
    '.tr-book-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 8px; padding-block: 7px; }',
    '.tr-book-words { display: grid; gap: 1px; min-inline-size: 0; }',
    '.tr-book-src { font-weight: 600; overflow-wrap: anywhere; }',
    '.tr-book-out { font-size: 12.5px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.tr-book-acts { display: flex; gap: 0; }',
    '.tr-empty { display: grid; justify-items: center; gap: 6px; padding: 18px 8px; text-align: center; color: var(--color-muted-text); }',
    '.tr-empty .tr-ico { inline-size: 30px; block-size: 30px; }',
    '.tr-empty strong { color: var(--color-on-surface); }',
    '.tr-row { display: flex; align-items: center; gap: 10px; }',
    '.tr-row--field { flex-wrap: wrap; justify-content: space-between; }',
    '.tr-row-text { display: grid; flex: 1; min-inline-size: 0; }',
    '.tr-row-title { font-weight: 600; }',
    '.tr-row-hint { font-size: 11.5px; color: var(--color-muted-text); }',
    '.tr-switch { position: relative; flex: none; inline-size: 38px; block-size: 22px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 18%, transparent); cursor: pointer; transition: background-color 0.2s ease-out; }',
    '.tr-switch::after { content: ""; position: absolute; inset-block-start: 2px; inset-inline-start: 2px; inline-size: 18px; block-size: 18px; border-radius: 50%; background: var(--color-background); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-on-surface) 30%, transparent); transition: translate 0.2s ease-out; }',
    '.tr-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.tr-switch[aria-checked="true"]::after { translate: 16px 0; }',
    '.scene[dir="rtl"] .tr-switch[aria-checked="true"]::after { translate: -16px 0; }',
    '.tr-kbd { padding: 2px 8px; border-radius: 6px; border: 1px solid var(--color-border); border-block-end-width: 2px; background: var(--color-surface); font: inherit; font-weight: 700; }',
    '.tr-rules { display: grid; gap: 4px; }',
    '.tr-rules-h { font-weight: 700; }',
    '.tr-rule { display: flex; align-items: center; gap: 8px; padding-block: 3px; }',
    '.tr-rule-text { display: flex; align-items: center; gap: 8px; flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tr-rule-text .tr-ico, .tr-rule-text .tr-hw { inline-size: 15px; block-size: 15px; color: var(--color-muted-text); }',
    '.tr-rule .tr-round { inline-size: 26px; block-size: 26px; }',
    '.tr-version { font-size: 11.5px; color: var(--color-muted-text); text-align: center; }',
    // The settings in the side panel (ext-shell settings side-panel, both) and on Jisr's options page.
    '.tr-side { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; font-family: var(--font-body); font-size: 13px; line-height: 1.45; color: var(--color-on-surface); }',
    '.tr-side :where(h2, h3, p, ul), .tr-own :where(h3, p, ul) { margin: 0; }',
    '.tr-own .xt-section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }',
    '.tr-own-version { margin-block: 0 var(--space-6); }',
    // In the page: the kit's chip at the top of the page (ext-shell inpage inline).
    '.tr-inrow { position: sticky; z-index: 6; inset-block-start: 0; padding-block: 8px; padding-inline: 24px; border-block-end: 1px solid var(--color-border); background: var(--color-background); }',
    '.tr-inrow .xt-chip { margin-inline-start: 0; }',

    // The toast
    '.tr-toast { position: absolute; z-index: 70; inset-block-end: 14px; inset-inline: 0; display: flex; align-items: center; gap: 12px; inline-size: max-content; max-inline-size: calc(100% - 24px); margin-inline: auto; padding-block: 8px; padding-inline: 14px 8px; border-radius: 12px; background: var(--color-on-surface); color: var(--color-background); box-shadow: var(--shadow-lg); font-family: var(--font-body); font-size: 13px; }',
    '.tr-toast[data-anim] { animation: tr-up 0.22s ease-out; }',
    '.tr-toast > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tr-toast-undo { flex: none; padding: 3px 8px; border: 0; border-radius: 6px; background: color-mix(in srgb, var(--color-background) 16%, transparent); color: inherit; font-weight: 700; cursor: pointer; }',
    '@keyframes tr-up { from { opacity: 0; transform: translateY(8px); } }',
    '.tr-in textarea:focus-visible, .tr-search input:focus-visible, .tr-home-search input:focus-visible { outline: none; }',

    // Narrower pages: one column, smaller titles
    '@container trdoc (max-width: 46rem) { .tr-news, .tr-r-head, .tr-r-cols, .tr-p-top { grid-template-columns: minmax(0, 1fr); } .tr-art--cake, .tr-art--bag { max-block-size: 220px; inline-size: 100%; } .tr-art--bag { aspect-ratio: 4 / 3; } }',
    '@container trdoc (max-width: 32rem) { .tr-mast, .tr-foot { padding-inline: 14px; } .tr-news, .tr-recipe, .tr-shop { padding-inline: 14px; } .tr-h1 { font-size: 24px; } .tr-dek { font-size: 15px; } .tr-quote-text { font-size: 17px; } .tr-art--street { block-size: 150px; } .tr-nav { flex-basis: 100%; order: 3; } .tr-bar { padding-inline: 10px 6px; } .tr-bar > .tr-logo { order: -3; } .tr-bar-text { order: -2; } .tr-bar-x { order: -1; } .tr-select { max-inline-size: 8.5rem; } .tr-home { padding-block-start: 24px; } }'
  ].join('\n');

  H.scenes.translate = { css: CSS, render: render, text: TEXT, start: start, device: 'browser' };
})(typeof self !== 'undefined' ? self : this);
