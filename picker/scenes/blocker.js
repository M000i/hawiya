/*
 * Preview scene «blocker» (owner's requests, 2026-11-30: five examples per project type, «an experience close to
 * 100%»). Browser: window.Hawiya.scenes.blocker. An ad and tracker blocker («حاجب», Hajib) in the kit's browser on
 * the Mac desktop (scenes/devices.js), working:
 *   - web pages in tabs: a news site full of ad slots with a pop-up and a cookie wall, a recipe blog with a video ad
 *     before its video and a floating one, a shop with sponsored products. With protection on, the ad slots fold away
 *     in a short collapse and leave a faint trace that says what was blocked on hover; off (the site allowed, or all
 *     paused) they show as loud ads, the pop-up and the cookie banners come up and the badge goes to zero; every
 *     change applies live;
 *   - the extension's key: a shield with a badge counting what it blocked on the page in front (each tab its own);
 *     nothing covers the page at first: until the popup is opened once, the kit's rings call for a look at the key;
 *   - its popup: the big on/off key for this site with the site's name, counters (ads, trackers, annoyances) for this
 *     page or since install, counting up, the trackers found on the page grouped by company with allow keys and their
 *     addresses, quick switches (cookie banners, pop-ups, social buttons), hide an element, report a problem (a sheet
 *     with a question that must be answered), pause for 30 minutes (a countdown shown in place), the dashboard;
 *   - hide an element: the page turns into picking mode (an outline under the pointer, Esc cancels), a click hides it
 *     and adds a rule to «My rules», «Undo» in the notification;
 *   - the dashboard, a tab of its own: the week in bars (SVG, a day picked), the companies that track most, the filter
 *     lists with switches and «Update now» (progress, then «updated»), the allowed sites (added with checks, removed
 *     with undo), my rules (the picker's too, edited as text with checks), backup (export asks first, import checks
 *     the file, reset asks and can be undone), about;
 *   - the browser: tabs (switch, close, a new one, reopen the closed one), back and forward, reload (a short
 *     skeleton), the address field, the extensions menu, the menus File, View, History, Window, Help and shortcuts.
 *
 * It is written with the extension kit (ctx.ext, scenes/ext-kit.js), so the identity's extension look (ext-shell) and
 * pages (ext-pages) apply; under the default ones (standard, medium) it looks as it did before the kit:
 *   - the key is the kit's (ext.action: its icon, badge and color follow the look; the extensions menu is the kit's:
 *     open, pin, options, remove); the popup is ext.popup with the example's own head (no close key) and foot: one
 *     long view on «tabs», three views (this site, quick options, tools) on «single» and «list»;
 *   - settings: the dashboard is the options page; on «side-panel» and «both» the browser's side panel holds the filter
 *     lists and the allowed sites; inside the page (inpage): float, today's traces; inline, the traces always say what
 *     was blocked; card, the kit's card at the window's corner instead; none, nothing;
 *   - a right-click on the page: the browser's items, then the extension's (hide the element under the pointer, the
 *     site's protection, a report); the site switch in the popup (siteToggle popup, both) or the dashboard's allowed
 *     sites (options); remove → the goodbye page (uninstall) → install again with the permissions explained → the
 *     welcome steps (welcome).
 * Only what opens animates (the engine draws the scene again after every change). Sample text in both preview
 * languages, numbers through ctx.num, text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      browser: 'رحّال',
      name: 'حاجب',
      tagline: 'حاجب الإعلانات والمتتبعات',
      keyLabel: '{e}، المحجوب في هذه الصفحة: {n}',
      keyOff: '{e}، الحماية متوقفة هنا',
      menus: { file: 'ملف', view: 'عرض', history: 'السجل', window: 'نافذة', help: 'مساعدة' },
      items: {
        newTab: 'تبويب جديد',
        reopen: 'إعادة فتح التبويب المغلق',
        dashboard: 'فتح لوحة حاجب',
        closeTab: 'إغلاق التبويب',
        reload: 'إعادة تحميل الصفحة',
        trace: 'إظهار أثر الإعلانات المحجوبة',
        picker: 'إخفاء عنصر من الصفحة',
        back: 'رجوع',
        forward: 'تقدّم',
        minimize: 'تصغير',
        prevTab: 'التبويب السابق',
        nextTab: 'التبويب التالي',
        help: 'مساعدة حاجب',
        report: 'الإبلاغ عن مشكلة في الصفحة…'
      },
      sites: {
        news: ['المدار', 'المدار | مدن ذكية بلا زحام'],
        recipes: ['سفرة', 'سفرة | كبسة دجاج على طريقة البيت'],
        shop: ['واحة', 'واحة | إلكترونيات ومستلزمات البيت'],
        start: ['رحّال', 'تبويب جديد'],
        dash: ['حاجب', 'لوحة حاجب'],
        welcome: ['حاجب', 'أهلًا بك في حاجب'],
        bye: ['حاجب', 'أُزيل حاجب'],
        none: ['!', 'تعذّر الوصول إلى الموقع']
      },
      news: {
        tagline: 'أخبار اليوم بوضوح',
        date: 'الأحد {d} نوفمبر {y}',
        nav: ['الرئيسية', 'محليات', 'اقتصاد', 'تقنية', 'رياضة', 'ثقافة'],
        breaking: ['عاجل', 'افتتاح المرحلة الثانية من قطار المدينة الأسبوع المقبل بعد اكتمال الاختبارات.'],
        kicker: 'تقنية',
        title: 'مدن ذكية بلا زحام: كيف تغيّر البيانات طريقنا إلى العمل',
        by: 'بقلم ريم الحربي',
        read: 'قراءة {n} دقائق',
        caption: 'إشارات المرور الذكية تقرأ حركة السير كل ثانية وتعدّل توقيتها.',
        paras: [
          'في السابعة صباحًا تتلقى غرفة التحكم المروري في المدينة آلاف الإشارات من الكاميرات والحساسات المدفونة تحت الأسفلت. لا أحد يراقب الشاشات طوال الوقت؛ فالنظام يقرّر وحده متى تطول الإشارة الخضراء ومتى تقصر.',
          'تقول المهندسة سلمى القحطاني، التي تقود فريق النقل الذكي، إن متوسط زمن الرحلة الصباحية قصر بنحو الخُمس منذ بدأت التجربة قبل عام، وإن الخطوة التالية ربط الحافلات بالإشارات نفسها.',
          'لكن جمع هذا القدر من البيانات يطرح سؤال الخصوصية. فالكاميرات لا تحفظ لوحات السيارات بحسب البلدية، وتحوّل كل ما تراه إلى أرقام مجهولة الهوية قبل أن يغادر الجهاز.',
          'ويرى خبراء أن الأهم نشر قواعد استخدام هذه البيانات علنًا، حتى يعرف السكان ما الذي يُجمع ومن يحق له الاطلاع عليه.',
          'وتخطط المدينة لتطبيق يعرض حالة الطرق مباشرة ويقترح أفضل وقت للخروج، مع خيار واضح لإيقاف مشاركة الموقع.'
        ],
        share: ['شارك المقال', 'أعجبني', 'نسخ الرابط', 'نُسخ الرابط'],
        likes: '{n} إعجاب',
        social: ['حجب حاجب أزرار «تواصل» لأنها تتتبع الصفحات التي تزورها.', 'تحميل الأزرار لهذه الصفحة'],
        trending: [
          'الأكثر قراءة',
          [
            'خمس عادات صباحية تحمي عينيك من الشاشات',
            'السوق المالية تغلق على ارتفاع للأسبوع الثالث',
            'منتخب الشباب يتأهل إلى النهائي بركلات الترجيح',
            'دليلك إلى معرض الكتاب: الجديد هذا العام',
            'كيف تختار حاسوبًا محمولًا للدراسة؟'
          ]
        ],
        letter: [
          'نشرة المدار الصباحية',
          'أهم خمسة أخبار في بريدك كل صباح، تقرؤها في دقيقتين.',
          'اشترك مجانًا',
          'اشتركت. تصلك أول نشرة غدًا.'
        ],
        more: ['اقرأ أيضًا', ['وصفة الأسبوع من سفرة: كبسة دجاج على طريقة البيت', 'عروض أسبوع البيت الذكي في متجر واحة']],
        foot: ['من نحن', 'اتصل بنا', 'سياسة الخصوصية', '© المدار {y}'],
        popup: [
          'مبروك! أنت الزائر رقم {n}',
          'اربح هاتفًا جديدًا الآن. أكمل بياناتك في أقل من دقيقة قبل أن ينتهي العرض.',
          'استلم جائزتك',
          'إغلاق'
        ],
        cookie: [
          'المدار يهتم بخصوصيتك',
          'نستخدم نحن و{n} شريكًا ملفات تعريف الارتباط لعرض إعلانات تناسبك وقياس أداء المحتوى. اختر قبل أن تتابع القراءة.',
          'موافقة على الكل',
          'رفض غير الضروري'
        ]
      },
      recipes: {
        tagline: 'وصفات بيتية مجرّبة',
        nav: ['وصفات', 'حلويات', 'أطباق سريعة', 'مشروبات'],
        kicker: 'أطباق رئيسية',
        title: 'كبسة دجاج على طريقة البيت',
        by: 'من مطبخ نورة السبيعي',
        facts: ['التحضير', 'الطبخ', 'تكفي'],
        mins: '{n} دقيقة',
        people: '{n} أشخاص',
        intro: 'كبسة يوم الجمعة كما تطبخها أمي: أرز مفلفل، ودجاج متبّل، ورائحة الهيل والقرنفل تملأ البيت.',
        video: ['شاهد طريقة التحضير', 'تشغيل الفيديو', 'إيقاف الفيديو', 'يُعرض الآن'],
        ingredients: [
          'المقادير',
          [
            'دجاجة مقطّعة أربعة أجزاء',
            'كوبان ونصف من الأرز البسمتي',
            'بصلتان مفرومتان',
            'ثلاث حبات طماطم مبشورة',
            'ملعقة كبيرة من بهارات الكبسة',
            'أربع حبات هيل وقرنفلتان',
            'ملعقتان من السمن'
          ]
        ],
        steps: [
          'طريقة التحضير',
          [
            'اغسل الأرز وانقعه في الماء نصف ساعة.',
            'حمّر البصل في السمن حتى يذبل، ثم أضف الدجاج وقلّبه حتى يتغيّر لونه.',
            'أضف الطماطم والبهارات ثم الماء الساخن، واترك الدجاج ينضج على نار هادئة.',
            'أخرج الدجاج وأضف الأرز إلى المرق، وغطّه حتى ينضج.',
            'حمّر الدجاج في الفرن عشر دقائق، وقدّمه فوق الأرز مع السلطة.'
          ]
        ],
        follow: ['تابع سفرة على تواصل', '{n} متابع'],
        social: ['حجب حاجب زر المتابعة من «تواصل» لأنه يتتبعك.', 'تحميل الزر'],
        author: ['نورة السبيعي', 'تكتب وصفات البيت منذ عشر سنين، وتؤمن أن أبسط الأطباق أصعبها.'],
        related: ['وصفات قد تعجبك', ['مندي اللحم في القدر', 'سلطة الدقوس الحارة', 'لقيمات بالعسل']],
        letter: ['وصفة جديدة كل خميس', 'اشترك في نشرة سفرة لتصلك وصفة الأسبوع.', 'اشترك', 'اشتركت. أهلًا بك!'],
        popup: [
          'لا تفوّت وصفات الأسبوع!',
          'اشترك الآن واحصل على كتاب «أطباق في نصف ساعة» مجانًا.',
          'اشترك الآن',
          'لا، شكرًا'
        ],
        cookie: ['تستخدم سفرة ملفات تعريف الارتباط لتحسين تجربتك.', 'حسنًا']
      },
      shop: {
        search: 'ابحث في واحة',
        cart: 'السلة',
        promo: 'شحن مجاني للطلبات فوق {n}',
        hero: ['أسبوع البيت الذكي', 'خصومات على السماعات والإضاءة والأجهزة المنزلية.', 'تسوّق العروض'],
        heading: 'الأكثر مبيعًا',
        products: [
          'سماعات لاسلكية بعزل الضوضاء',
          'مصباح مكتب ذكي',
          'ساعة رياضية',
          'شاحن سريع بثلاثة منافذ',
          'مكنسة روبوتية',
          'كاميرا مراقبة منزلية'
        ],
        price: '{n} ريال',
        add: 'أضف إلى السلة',
        added: 'في السلة',
        none: 'لا منتجات بهذا الاسم.',
        chat: ['تحتاج مساعدة؟', 'فريق واحة متاح الآن'],
        popup: ['جرّب حظك!', 'أدر العجلة واربح خصمًا يصل إلى {n} على طلبك الأول.', 'أدر العجلة', 'لاحقًا'],
        cookie: ['يستخدم متجر واحة ملفات تعريف الارتباط لحفظ سلتك وتحسين العروض.', 'موافق'],
        foot: ['الشحن والتوصيل', 'الاسترجاع', 'تواصل معنا'],
        cartEmpty: 'سلتك فارغة.',
        cartTotal: 'المجموع: {n}'
      },
      ads: {
        label: 'إعلان',
        close: 'إغلاق الإعلان',
        closed: 'أغلقت هذا الإعلان.',
        trace: 'حُجب إعلان',
        traceVideo: 'حُجب إعلان فيديو قبل التشغيل',
        skip: 'تخطَّ الإعلان',
        time: 'إعلان · {t}',
        c: {
          top: ['الجمعة البيضاء بدأت!', 'خصم حتى {n} على آلاف المنتجات', 'تسوّق الآن'],
          side: ['سيارتك الجديدة بقسط {n} ريال شهريًا', 'بلا دفعة أولى، والعرض لمدة محدودة.', 'احجز تجربة قيادة'],
          side2: ['تعلّم الإنجليزية في {n} يومًا', 'دروس مباشرة مع معلمين معتمدين.', 'ابدأ مجانًا'],
          mid: [
            'هذه الحيلة البسيطة توفّر عليك آلاف الريالات كل شهر',
            'خبراء المال لا يريدونك أن تعرفها.',
            'اكتشفها الآن'
          ],
          sponsored: [
            'قد يعجبك أيضًا',
            'برعاية شبكة لمعة',
            [
              'لن تصدّق كيف يبدو نجوم التسعينيات اليوم',
              'طبيب يكشف: توقّف عن هذه العادة فورًا',
              'أسعار الشقق في هذا الحي ستفاجئك'
            ]
          ],
          sticky: ['حمّل تطبيق «كاش» واحصل على {n} ريال هدية', 'حمّل الآن'],
          video: ['أقوى عروض الصيف على الرحلات', 'احجز الآن'],
          inline1: ['مطبخك الجديد يبدأ من هنا', 'تفصيل مطابخ بضمان عشر سنوات.', 'اطلب زيارة'],
          inline2: ['جائع؟ اطلب وجبتك الآن', 'توصيل مجاني لأول طلب.', 'اطلب'],
          float: ['شاهد الآن: مسلسل الموسم', 'الحلقة الأولى مجانًا'],
          ssp: ['منتجات مموّلة', ['سماعات ألفا برو', 'شاشة ألعاب منحنية', 'كرسي مكتب مريح']],
          banner: ['بطاقة «نجم» الائتمانية', 'استرداد نقدي {n} على كل مشترياتك.', 'قدّم الآن']
        }
      },
      companies: {
        lamaa: ['شبكة لمعة الإعلانية', 'إعلانات'],
        mirsad: ['مرصاد للتحليلات', 'تحليلات'],
        bawsala: ['بوصلة للبيانات', 'وسيط بيانات'],
        tawasul: ['تواصل', 'شبكة اجتماعية'],
        radar: ['رادار للفيديو', 'إعلانات فيديو'],
        sahm: ['سهم', 'إعادة استهداف']
      },
      pop: {
        dash: 'فتح لوحة التحكم',
        on: 'الحماية مفعّلة',
        off: 'الحماية متوقفة على هذا الموقع',
        paused: 'الحماية متوقفة مؤقتًا',
        onSub: 'يحجب حاجب الإعلانات والمتتبعات في هذا الموقع.',
        offSub: 'تظهر الإعلانات وتعمل المتتبعات هنا. اضغط الزر لتعيد الحماية.',
        pausedSub: 'تعود الحماية في كل المواقع بعد {t}.',
        power: 'الحماية على {s}',
        resume: 'استئناف الآن',
        scope: ['هذه الصفحة', 'منذ التثبيت'],
        scopeLabel: 'ما يُعدّ',
        counts: ['إعلانات', 'متتبعات', 'إزعاجات'],
        trackers: 'المتتبعات في هذه الصفحة',
        found: '{n} من {m} محجوبة',
        trackersOff: 'تعمل كل هذه المتتبعات الآن لأن الحماية متوقفة.',
        allow: 'سماح',
        allowFor: 'السماح لـ{c} في كل المواقع',
        quick: 'خيارات سريعة',
        quicks: [
          ['حجب لافتات ملفات تعريف الارتباط', 'يرفضها نيابةً عنك ويخفيها.'],
          ['حجب النوافذ المنبثقة', 'الإعلانات التي تغطي الصفحة.'],
          ['حجب أزرار التواصل', 'أزرار المشاركة والمتابعة التي تتتبعك.']
        ],
        acts: ['إخفاء عنصر', 'الإبلاغ عن مشكلة', 'إيقاف {m}', 'لوحة التحكم'],
        resumeIn: 'استئناف · {t}',
        noSite: [
          'لا يعمل حاجب على هذه الصفحة',
          'صفحات المتصفح والإضافات لا تحوي إعلانات. افتح موقعًا لترى ما يحجبه حاجب.'
        ],
        local: 'يجري كل الحجب على جهازك.'
      },
      report: {
        title: 'الإبلاغ عن مشكلة',
        on: 'في {s}',
        back: 'رجوع',
        legend: 'ما المشكلة؟',
        kinds: ['الصفحة لا تعمل كما يجب', 'ما زالت تظهر إعلانات', 'الفيديو أو الصوت لا يعمل', 'شيء آخر'],
        need: 'اختر نوع المشكلة أولًا.',
        details: 'تفاصيل (اختياري)',
        hint: 'مثلًا: زر الشراء لا يستجيب.',
        url: 'أرفق عنوان الصفحة مع البلاغ',
        send: 'إرسال البلاغ',
        sending: 'جارٍ الإرسال…',
        sent: ['شكرًا لك، وصلنا بلاغك', 'رقم البلاغ {n}. يراجعه فريق القوائم عادةً خلال يومين.', 'تم']
      },
      pick: {
        bar: 'اختر العنصر الذي تريد إخفاءه',
        hint: 'Esc للإلغاء',
        cancel: 'إلغاء',
        hide: 'إخفاء: {e}',
        names: {
          ticker: 'شريط الأخبار العاجلة',
          trending: 'الأكثر قراءة',
          newsletter: 'صندوق النشرة',
          more: 'اقرأ أيضًا',
          author: 'بطاقة الكاتبة',
          related: 'وصفات قد تعجبك',
          promo: 'شريط العرض',
          hero: 'لافتة العروض',
          chat: 'زر المحادثة'
        }
      },
      toasts: {
        hidden: 'أُخفي العنصر، وأُضيفت قاعدة إلى «قواعدي».',
        siteOff: 'أوقفت الحماية على {s}.',
        siteOn: 'عادت الحماية على {s}.',
        paused: 'أوقفت الحماية {m}.',
        resumed: 'عادت الحماية في كل المواقع.',
        coOn: 'سمحت لـ{c} في كل المواقع.',
        coOff: 'عاد حجب {c}.',
        added: 'أُضيف {s} إلى المواقع المسموحة.',
        removed: 'أُزيل {s} من المواقع المسموحة.',
        rules: 'حُفظت قواعدك: {r}.',
        lists: 'حُدّثت قوائم الحجب: أُضيفت {r}.',
        exported: 'صُدّر الملف {f} إلى التنزيلات.',
        imported: 'استُوردت الإعدادات من {f}.',
        reset: 'أُعيدت إعدادات حاجب إلى أصلها.',
        reopened: 'أُعيد فتح التبويب.',
        sent: 'أُرسل البلاغ.',
        copied: 'نُسخ رابط المقال.',
        gone: 'أُزيل حاجب من المتصفح.',
        back: 'عاد حاجب إلى المتصفح، والحماية تعمل.'
      },
      undo: 'تراجع',
      dash: {
        nav: [
          ['overview', 'نظرة عامة'],
          ['lists', 'قوائم الحجب'],
          ['allowed', 'المواقع المسموحة'],
          ['rules', 'قواعدي'],
          ['backup', 'النسخ الاحتياطي'],
          ['about', 'حول حاجب']
        ],
        navLabel: 'أقسام اللوحة',
        status: ['الحماية تعمل', 'متوقفة مؤقتًا · {t}'],
        overview: {
          sub: 'ما حجبه حاجب في الأيام السبعة الماضية.',
          kpis: ['إعلانات محجوبة', 'متتبعات محجوبة', 'بيانات وفّرتها', 'وقت وفّرته'],
          mb: '{n} ميجابايت',
          min: '{n} دقيقة',
          vs: '{p} عن الأسبوع الماضي',
          chart: 'يومًا بيوم',
          modes: ['الكل', 'الإعلانات', 'المتتبعات'],
          modesLabel: 'ما يظهر في الرسم',
          legend: ['إعلانات', 'متتبعات'],
          days: ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
          month: 'نوفمبر',
          today: 'اليوم',
          day: '{d} {n} {m}',
          line: '{a} و{t}',
          top: 'أكثر الجهات تتبّعًا',
          topSub: 'مرات الحجب هذا الأسبوع'
        },
        lists: {
          sub: 'يقرأ حاجب هذه القوائم ليعرف ما يحجبه، ويحدّثها كل يوم.',
          update: 'تحديث الآن',
          updating: 'جارٍ التحديث… {p}',
          progress: 'تقدّم التحديث',
          now: 'حُدّثت الآن',
          age: 'آخر تحديث قبل {h}',
          off: 'متوقفة',
          names: {
            ads: ['قائمة حاجب للإعلانات', 'تحجب الإعلانات في أغلب مواقع العالم.'],
            arabic: ['قائمة المواقع العربية', 'إعلانات المواقع العربية والخليجية خاصةً.'],
            trackers: ['قائمة الخصوصية', 'تحجب المتتبعات وأدوات جمع البيانات.'],
            cookies: ['لافتات ملفات تعريف الارتباط', 'ترفض الموافقات نيابةً عنك وتخفي اللافتات.'],
            annoy: ['الإزعاجات', 'نوافذ الاشتراك وأزرار المحادثة والعناصر العائمة.'],
            malware: ['المواقع الضارة', 'تمنع فتح مواقع الاحتيال والبرمجيات الخبيثة.']
          }
        },
        allowed: {
          sub: 'لا يحجب حاجب شيئًا في هذه المواقع. أضف المواقع التي تثق بها، أو التي لا تعمل مع الحجب.',
          label: 'عنوان الموقع',
          add: 'إضافة',
          empty: 'لا مواقع مسموحة بعد.',
          remove: 'إزالة {s}',
          open: 'مفتوح في تبويب',
          errs: [
            'اكتب عنوان الموقع أولًا.',
            'هذا ليس عنوان موقع صحيحًا. مثال: example.com',
            'هذا الموقع في القائمة من قبل.'
          ]
        },
        rules: {
          sub: 'قاعدة في كل سطر. ما تخفيه بـ«إخفاء عنصر» يظهر هنا، ويمكنك تعديله أو حذفه.',
          label: 'القواعد',
          save: 'حفظ القواعد',
          discard: 'تجاهل التعديلات',
          bad: 'السطر {n} ليس قاعدة صحيحة.',
          help: 'أمثلة',
          examples: [
            ['example.com##.ad-box', 'يخفي عنصرًا في موقع واحد'],
            ['||ads.example.com^', 'يحجب عنوانًا بالكامل'],
            ['! ملاحظة', 'سطر ملاحظة لا يُطبَّق']
          ]
        },
        backup: {
          sub: 'انقل إعداداتك إلى جهاز آخر، أو احتفظ بنسخة منها.',
          rows: [
            ['تصدير الإعدادات', 'ملف فيه قوائمك وقواعدك والمواقع المسموحة.', 'تصدير…'],
            ['استيراد الإعدادات', 'من ملف صدّرته من حاجب من قبل.', 'استيراد…'],
            ['إعادة ضبط كل شيء', 'يرجع حاجب كما كان أول مرة.', 'إعادة الضبط…']
          ],
          export: [
            'تصدير إعداداتك؟',
            'سيُحفظ الملف {f} في مجلد التنزيلات. فيه قوائم الحجب وقواعدك والمواقع المسموحة، ولا يحوي شيئًا من سجل تصفحك.',
            'تصدير'
          ],
          import: [
            'استيراد الإعدادات',
            'اختر ملفًا من مجلد التنزيلات:',
            'استيراد',
            'سيستبدل هذا إعداداتك الحالية.',
            'هذا الملف ليس ملف إعدادات من حاجب.',
            'اختر ملفًا أولًا.'
          ],
          reset: ['إعادة ضبط كل شيء؟', 'تعود القوائم والقواعد والمواقع المسموحة والخيارات إلى أصلها.', 'إعادة الضبط'],
          cancel: 'إلغاء'
        },
        about: {
          text: 'حاجب إضافة مجانية تحجب الإعلانات والمتتبعات وتسرّع تصفحك. يجري كل الحجب على جهازك، ولا نجمع شيئًا عن المواقع التي تزورها.',
          version: 'الإصدار',
          check: 'البحث عن تحديثات',
          checking: 'جارٍ البحث…',
          latest: 'لديك أحدث إصدار.',
          promises: [
            'لا نجمع بياناتك ولا نبيعها',
            'لا إعلانات «مقبولة» يدفع أصحابها لنا',
            'شيفرة مفتوحة يراجعها الجميع'
          ]
        }
      },
      // The extension kit's parts: the popup's views (single, list), the site switch in the options, the card in the
      // page, the right-click menu, the install again, the welcome and the goodbye.
      ext: {
        views: ['هذا الموقع', 'خيارات سريعة', 'أدوات'],
        sums: ['المحجوب في هذه الصفحة: {n}', 'ملفات الارتباط والنوافذ والأزرار', 'إخفاء، إبلاغ، إيقاف مؤقت'],
        siteNote: 'شغّل الحماية أو أوقفها على المواقع من «المواقع المسموحة» في لوحة حاجب.',
        siteKey: 'المواقع المسموحة',
        card: 'المحجوب في هذه الصفحة: {n}',
        cardOff: 'أوقف هنا',
        menuPick: 'إخفاء عنصر من الصفحة',
        menuOff: 'إيقاف الحماية على هذا الموقع',
        menuOn: 'تشغيل الحماية على هذا الموقع',
        menuReport: 'الإبلاغ عن مشكلة…',
        perms: [
          ['قراءة بيانات كل المواقع وتغييرها', 'ليحجب الإعلانات والمتتبعات في كل صفحة تفتحها، على جهازك.'],
          ['حفظ إعداداتك على هذا الجهاز', 'لتبقى قوائمك ومواقعك المسموحة كما تركتها.']
        ],
        welcome: {
          title: 'أهلًا بك في حاجب',
          lead: 'يحجب الإعلانات والمتتبعات، وكل الحجب يجري على جهازك.',
          steps: [
            ['ثبّت الدرع في شريط الأدوات', 'ليظهر عدد ما يحجبه في كل صفحة.', 'ثبّت الدرع'],
            ['راجع قوائم الحجب', 'القوائم المفعّلة تكفي أغلب الناس.', 'افتح القوائم'],
            ['جرّبه على موقع', 'افتح موقع أخبار وانظر الإعلانات تختفي.', 'افتح المدار']
          ]
        },
        bye: ['ما زالت تظهر إعلانات', 'بعض المواقع لا تعمل معه', 'أستخدم حاجبًا آخر', 'لم أعد أحتاجه']
      },
      start: {
        search: 'ابحث أو اكتب عنوان موقع',
        tiles: 'اختصاراتك',
        since: 'ما حجبه حاجب منذ ثبّتّه'
      },
      none: ['تعذّر الوصول إلى هذا الموقع', 'لم يستجب {s}. تأكد من العنوان ثم حاول مرة أخرى.', 'إعادة المحاولة'],
      loading: 'جارٍ التحميل…',
      plural: {
        ads: {
          zero: 'لا إعلانات',
          one: 'إعلان واحد',
          two: 'إعلانان',
          few: '{n} إعلانات',
          many: '{n} إعلانًا',
          other: '{n} إعلان'
        },
        trackers: {
          zero: 'لا متتبعات',
          one: 'متتبع واحد',
          two: 'متتبعان',
          few: '{n} متتبعات',
          many: '{n} متتبعًا',
          other: '{n} متتبع'
        },
        hours: {
          zero: 'أقل من ساعة',
          one: 'ساعة',
          two: 'ساعتين',
          few: '{n} ساعات',
          many: '{n} ساعة',
          other: '{n} ساعة'
        },
        minutes: {
          zero: 'لا دقائق',
          one: 'دقيقة',
          two: 'دقيقتين',
          few: '{n} دقائق',
          many: '{n} دقيقة',
          other: '{n} دقيقة'
        },
        rules: {
          zero: 'لا قواعد',
          one: 'قاعدة واحدة',
          two: 'قاعدتان',
          few: '{n} قواعد',
          many: '{n} قاعدة',
          other: '{n} قاعدة'
        },
        sites: {
          zero: 'لا مواقع',
          one: 'موقع واحد',
          two: 'موقعان',
          few: '{n} مواقع',
          many: '{n} موقعًا',
          other: '{n} موقع'
        }
      }
    },
    en: {
      browser: 'Rahhal',
      name: 'Hajib',
      tagline: 'Ad and tracker blocker',
      keyLabel: '{e}, blocked on this page: {n}',
      keyOff: '{e}, protection is off here',
      menus: { file: 'File', view: 'View', history: 'History', window: 'Window', help: 'Help' },
      items: {
        newTab: 'New Tab',
        reopen: 'Reopen Closed Tab',
        dashboard: 'Open the Hajib Dashboard',
        closeTab: 'Close Tab',
        reload: 'Reload This Page',
        trace: 'Show Traces of Blocked Ads',
        picker: 'Hide an Element on the Page',
        back: 'Back',
        forward: 'Forward',
        minimize: 'Minimize',
        prevTab: 'Show Previous Tab',
        nextTab: 'Show Next Tab',
        help: 'Hajib Help',
        report: 'Report a Problem with This Page…'
      },
      sites: {
        news: ['Al-Madar', 'Al-Madar | Smart cities without traffic'],
        recipes: ['Sufra', 'Sufra | Home-style chicken kabsa'],
        shop: ['Waha', 'Waha | Electronics and home'],
        start: ['Rahhal', 'New Tab'],
        dash: ['Hajib', 'Hajib dashboard'],
        welcome: ['Hajib', 'Welcome to Hajib'],
        bye: ['Hajib', 'Hajib was removed'],
        none: ['!', 'Site can’t be reached']
      },
      news: {
        tagline: 'Today’s news, clearly',
        date: 'Sunday, November {d}, {y}',
        nav: ['Home', 'Local', 'Economy', 'Tech', 'Sports', 'Culture'],
        breaking: ['Breaking', 'The second phase of the city train opens next week, after the last tests.'],
        kicker: 'Tech',
        title: 'Smart cities without traffic: how data is changing the way we get to work',
        by: 'By Reem Alharbi',
        read: '{n} min read',
        caption: 'Smart traffic lights read the traffic every second and adjust their timing.',
        paras: [
          'At seven in the morning, the city’s traffic control room receives thousands of signals from cameras and sensors buried under the asphalt. Nobody watches the screens all the time: the system decides on its own when a green light lasts longer and when it ends sooner.',
          'Engineer Salma Alqahtani, who leads the smart transport team, says the average morning trip is about a fifth shorter since the trial began a year ago, and that the next step is to link the buses to the same lights.',
          'But collecting this much data raises the question of privacy. The cameras keep no number plates, the municipality says, and turn everything they see into anonymous numbers before it leaves the device.',
          'Experts say what matters most is publishing the rules for using this data, so residents know what is collected and who may see it.',
          'The city plans an app that shows the roads live and suggests the best time to leave, with a clear choice to stop sharing your location.'
        ],
        share: ['Share the article', 'Like', 'Copy link', 'Link copied'],
        likes: '{n} likes',
        social: [
          'Hajib blocked the Tawasul buttons because they track the pages you visit.',
          'Load the buttons for this page'
        ],
        trending: [
          'Most read',
          [
            'Five morning habits that protect your eyes from screens',
            'The stock market closes higher for a third week',
            'The youth team reaches the final on penalties',
            'Your guide to the book fair: what’s new this year',
            'How to choose a laptop for school'
          ]
        ],
        letter: [
          'The Al-Madar morning briefing',
          'The five top stories in your inbox every morning, read in two minutes.',
          'Subscribe for free',
          'You’re subscribed. The first one arrives tomorrow.'
        ],
        more: [
          'Read next',
          ['Recipe of the week from Sufra: home-style chicken kabsa', 'Smart home week deals at the Waha store']
        ],
        foot: ['About us', 'Contact', 'Privacy policy', '© Al-Madar {y}'],
        popup: [
          'Congratulations! You are visitor number {n}',
          'Win a new phone now. Fill in your details in under a minute, before the offer ends.',
          'Claim your prize',
          'Close'
        ],
        cookie: [
          'Al-Madar cares about your privacy',
          'We and {n} partners use cookies to show ads that suit you and to measure how our content performs. Choose before you read on.',
          'Accept all',
          'Reject non-essential'
        ]
      },
      recipes: {
        tagline: 'Home recipes that work',
        nav: ['Recipes', 'Desserts', 'Quick meals', 'Drinks'],
        kicker: 'Main dishes',
        title: 'Home-style chicken kabsa',
        by: 'From Noura Alsubaie’s kitchen',
        facts: ['Prep', 'Cook', 'Serves'],
        mins: '{n} min',
        people: '{n} people',
        intro:
          'Friday kabsa the way my mother makes it: fluffy rice, spiced chicken, and the smell of cardamom and cloves filling the house.',
        video: ['Watch how it’s made', 'Play the video', 'Pause the video', 'Now playing'],
        ingredients: [
          'Ingredients',
          [
            'One chicken, cut in four',
            'Two and a half cups of basmati rice',
            'Two chopped onions',
            'Three grated tomatoes',
            'One tablespoon of kabsa spices',
            'Four cardamom pods and two cloves',
            'Two tablespoons of ghee'
          ]
        ],
        steps: [
          'Method',
          [
            'Wash the rice and soak it in water for half an hour.',
            'Fry the onion in the ghee until soft, then add the chicken and turn it until it changes color.',
            'Add the tomatoes and the spices, then hot water, and let the chicken cook on a low heat.',
            'Take out the chicken, add the rice to the broth, and cover it until it’s done.',
            'Brown the chicken in the oven for ten minutes and serve it on the rice with a salad.'
          ]
        ],
        follow: ['Follow Sufra on Tawasul', '{n} followers'],
        social: ['Hajib blocked the Tawasul follow button because it tracks you.', 'Load the button'],
        author: [
          'Noura Alsubaie',
          'She has written home recipes for ten years, and believes the simplest dishes are the hardest.'
        ],
        related: ['Recipes you may like', ['Lamb mandi in a pot', 'Spicy daqqus salad', 'Luqaimat with honey']],
        letter: [
          'A new recipe every Thursday',
          'Join the Sufra newsletter for the recipe of the week.',
          'Subscribe',
          'You’re subscribed. Welcome!'
        ],
        popup: [
          'Don’t miss this week’s recipes!',
          'Subscribe now and get the book “Dishes in half an hour” for free.',
          'Subscribe now',
          'No, thanks'
        ],
        cookie: ['Sufra uses cookies to improve your experience.', 'OK']
      },
      shop: {
        search: 'Search Waha',
        cart: 'Cart',
        promo: 'Free shipping on orders over {n}',
        hero: ['Smart home week', 'Discounts on headphones, lighting and home devices.', 'Shop the deals'],
        heading: 'Best sellers',
        products: [
          'Noise-cancelling wireless headphones',
          'Smart desk lamp',
          'Sports watch',
          'Three-port fast charger',
          'Robot vacuum',
          'Home security camera'
        ],
        price: 'SAR {n}',
        add: 'Add to cart',
        added: 'In the cart',
        none: 'No products by that name.',
        chat: ['Need help?', 'The Waha team is online'],
        popup: ['Try your luck!', 'Spin the wheel and win up to {n} off your first order.', 'Spin the wheel', 'Later'],
        cookie: ['The Waha store uses cookies to keep your cart and improve its offers.', 'OK'],
        foot: ['Shipping and delivery', 'Returns', 'Contact us'],
        cartEmpty: 'Your cart is empty.',
        cartTotal: 'Total: {n}'
      },
      ads: {
        label: 'Ad',
        close: 'Close the ad',
        closed: 'You closed this ad.',
        trace: 'Ad blocked',
        traceVideo: 'Pre-roll video ad blocked',
        skip: 'Skip ad',
        time: 'Ad · {t}',
        c: {
          top: ['White Friday has started!', 'Up to {n} off thousands of products', 'Shop now'],
          side: ['Your new car for SAR {n} a month', 'No down payment, for a limited time.', 'Book a test drive'],
          side2: ['Learn English in {n} days', 'Live lessons with certified teachers.', 'Start for free'],
          mid: [
            'This simple trick saves you thousands every month',
            'Money experts don’t want you to know it.',
            'Find out now'
          ],
          sponsored: [
            'You may also like',
            'Sponsored by Lamaa Network',
            [
              'You won’t believe what 90s stars look like today',
              'A doctor reveals: stop this habit right now',
              'Flat prices in this area will surprise you'
            ]
          ],
          sticky: ['Get the Cash app and a SAR {n} gift', 'Download'],
          video: ['The best summer travel deals', 'Book now'],
          inline1: [
            'Your new kitchen starts here',
            'Made-to-measure kitchens with a ten-year warranty.',
            'Book a visit'
          ],
          inline2: ['Hungry? Order your meal now', 'Free delivery on your first order.', 'Order'],
          float: ['Watch now: the show of the season', 'Episode one is free'],
          ssp: ['Sponsored products', ['Alpha Pro headphones', 'Curved gaming monitor', 'Comfort office chair']],
          banner: ['The Najm credit card', '{n} cash back on everything you buy.', 'Apply now']
        }
      },
      companies: {
        lamaa: ['Lamaa Ad Network', 'Advertising'],
        mirsad: ['Mirsad Analytics', 'Analytics'],
        bawsala: ['Bawsala Data', 'Data broker'],
        tawasul: ['Tawasul', 'Social network'],
        radar: ['Radar Video', 'Video ads'],
        sahm: ['Sahm', 'Retargeting']
      },
      pop: {
        dash: 'Open the dashboard',
        on: 'Protection is on',
        off: 'Protection is off on this site',
        paused: 'Protection is paused',
        onSub: 'Hajib blocks ads and trackers on this site.',
        offSub: 'Ads show and trackers run here. Press the key to protect it again.',
        pausedSub: 'Protection comes back on every site in {t}.',
        power: 'Protection on {s}',
        resume: 'Resume now',
        scope: ['This page', 'Since install'],
        scopeLabel: 'What is counted',
        counts: ['Ads', 'Trackers', 'Annoyances'],
        trackers: 'Trackers on this page',
        found: '{n} of {m} blocked',
        trackersOff: 'All of these trackers run now, because protection is off.',
        allow: 'Allow',
        allowFor: 'Allow {c} on every site',
        quick: 'Quick settings',
        quicks: [
          ['Block cookie banners', 'Says no for you and hides them.'],
          ['Block pop-ups', 'Ads that cover the page.'],
          ['Block social buttons', 'Share and follow buttons that track you.']
        ],
        acts: ['Hide an element', 'Report a problem', 'Pause for {m}', 'Dashboard'],
        resumeIn: 'Resume · {t}',
        noSite: [
          'Hajib doesn’t run on this page',
          'Browser and extension pages have no ads. Open a site to see what Hajib blocks.'
        ],
        local: 'All blocking happens on your device.'
      },
      report: {
        title: 'Report a problem',
        on: 'on {s}',
        back: 'Back',
        legend: 'What’s wrong?',
        kinds: [
          'The page doesn’t work as it should',
          'Ads still show',
          'Video or sound doesn’t work',
          'Something else'
        ],
        need: 'Choose the kind of problem first.',
        details: 'Details (optional)',
        hint: 'For example: the buy button does nothing.',
        url: 'Attach the page address to the report',
        send: 'Send report',
        sending: 'Sending…',
        sent: [
          'Thank you, we got your report',
          'Report number {n}. The list team usually reviews it within two days.',
          'Done'
        ]
      },
      pick: {
        bar: 'Choose the element you want to hide',
        hint: 'Esc to cancel',
        cancel: 'Cancel',
        hide: 'Hide: {e}',
        names: {
          ticker: 'Breaking news strip',
          trending: 'Most read',
          newsletter: 'Newsletter box',
          more: 'Read next',
          author: 'Author card',
          related: 'Recipes you may like',
          promo: 'Offer strip',
          hero: 'Deals banner',
          chat: 'Chat button'
        }
      },
      toasts: {
        hidden: 'The element is hidden, and a rule was added to My rules.',
        siteOff: 'Protection is off on {s}.',
        siteOn: 'Protection is back on {s}.',
        paused: 'Protection is paused for {m}.',
        resumed: 'Protection is back on every site.',
        coOn: '{c} is allowed on every site.',
        coOff: '{c} is blocked again.',
        added: '{s} was added to the allowed sites.',
        removed: '{s} was removed from the allowed sites.',
        rules: 'Your rules are saved: {r}.',
        lists: 'The filter lists are updated: {r} added.',
        exported: '{f} was exported to Downloads.',
        imported: 'The settings from {f} were imported.',
        reset: 'Hajib’s settings are back to the defaults.',
        reopened: 'The tab is open again.',
        sent: 'The report was sent.',
        copied: 'The article link was copied.',
        gone: 'Hajib was removed from the browser.',
        back: 'Hajib is back in the browser, and protection is on.'
      },
      undo: 'Undo',
      dash: {
        nav: [
          ['overview', 'Overview'],
          ['lists', 'Filter lists'],
          ['allowed', 'Allowed sites'],
          ['rules', 'My rules'],
          ['backup', 'Backup'],
          ['about', 'About Hajib']
        ],
        navLabel: 'Dashboard sections',
        status: ['Protection is on', 'Paused · {t}'],
        overview: {
          sub: 'What Hajib blocked in the last seven days.',
          kpis: ['Ads blocked', 'Trackers blocked', 'Data saved', 'Time saved'],
          mb: '{n} MB',
          min: '{n} min',
          vs: '{p} on last week',
          chart: 'Day by day',
          modes: ['All', 'Ads', 'Trackers'],
          modesLabel: 'What the chart shows',
          legend: ['Ads', 'Trackers'],
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          month: 'November',
          today: 'Today',
          day: '{d}, {m} {n}',
          line: '{a} and {t}',
          top: 'Companies that track the most',
          topSub: 'Times blocked this week'
        },
        lists: {
          sub: 'Hajib reads these lists to know what to block, and updates them every day.',
          update: 'Update now',
          updating: 'Updating… {p}',
          progress: 'Update progress',
          now: 'Updated just now',
          age: 'Updated {h} ago',
          off: 'Off',
          names: {
            ads: ['Hajib Ads', 'Blocks ads on most sites around the world.'],
            arabic: ['Arabic Sites', 'Ads on Arabic and Gulf sites in particular.'],
            trackers: ['Privacy', 'Blocks trackers and data collection tools.'],
            cookies: ['Cookie Banners', 'Says no to consent prompts for you and hides the banners.'],
            annoy: ['Annoyances', 'Sign-up pop-ups, chat buttons and floating elements.'],
            malware: ['Harmful Sites', 'Stops scam and malware sites from opening.']
          }
        },
        allowed: {
          sub: 'Hajib blocks nothing on these sites. Add the sites you trust, or those that break with blocking.',
          label: 'Site address',
          add: 'Add',
          empty: 'No allowed sites yet.',
          remove: 'Remove {s}',
          open: 'Open in a tab',
          errs: [
            'Type a site address first.',
            'That isn’t a valid site address. For example: example.com',
            'That site is on the list already.'
          ]
        },
        rules: {
          sub: 'One rule per line. What you hide with “Hide an element” shows here, and you can change or delete it.',
          label: 'Rules',
          save: 'Save rules',
          discard: 'Discard changes',
          bad: 'Line {n} isn’t a valid rule.',
          help: 'Examples',
          examples: [
            ['example.com##.ad-box', 'Hides an element on one site'],
            ['||ads.example.com^', 'Blocks an address completely'],
            ['! a note', 'A note line, not applied']
          ]
        },
        backup: {
          sub: 'Move your settings to another device, or keep a copy of them.',
          rows: [
            ['Export settings', 'A file with your lists, rules and allowed sites.', 'Export…'],
            ['Import settings', 'From a file you exported from Hajib before.', 'Import…'],
            ['Reset everything', 'Hajib goes back to how it was the first time.', 'Reset…']
          ],
          export: [
            'Export your settings?',
            '{f} will be saved in your Downloads folder. It holds your filter lists, rules and allowed sites, and nothing from your browsing history.',
            'Export'
          ],
          import: [
            'Import settings',
            'Choose a file from your Downloads folder:',
            'Import',
            'This replaces your current settings.',
            'This file isn’t a Hajib settings file.',
            'Choose a file first.'
          ],
          reset: [
            'Reset everything?',
            'Your lists, rules, allowed sites and options go back to the defaults.',
            'Reset'
          ],
          cancel: 'Cancel'
        },
        about: {
          text: 'Hajib is a free extension that blocks ads and trackers and makes browsing faster. All blocking happens on your device, and we collect nothing about the sites you visit.',
          version: 'Version',
          check: 'Check for updates',
          checking: 'Checking…',
          latest: 'You have the latest version.',
          promises: [
            'We don’t collect or sell your data',
            'No “acceptable ads” that pay us',
            'Open code anyone can review'
          ]
        }
      },
      ext: {
        views: ['This site', 'Quick options', 'Tools'],
        sums: ['Blocked on this page: {n}', 'Cookie banners, pop-ups and buttons', 'Hide, report, pause'],
        siteNote: 'Turn protection on or off for sites in Allowed sites, in Hajib’s dashboard.',
        siteKey: 'Allowed sites',
        card: 'Blocked on this page: {n}',
        cardOff: 'Turn off here',
        menuPick: 'Hide an element…',
        menuOff: 'Turn off on this site',
        menuOn: 'Turn on for this site',
        menuReport: 'Report a problem…',
        perms: [
          ['Read and change data on all sites', 'To block ads and trackers on every page you open, on your device.'],
          ['Store your settings on this device', 'So your lists and allowed sites stay as you left them.']
        ],
        welcome: {
          title: 'Welcome to Hajib',
          lead: 'It blocks ads and trackers, and all the blocking happens on your device.',
          steps: [
            ['Pin the shield to the toolbar', 'To see how much it blocks on every page.', 'Pin the shield'],
            ['Check the filter lists', 'The lists turned on suit most people.', 'Open the lists'],
            ['Try it on a site', 'Open a news site and watch the ads go.', 'Open Al-Madar']
          ]
        },
        bye: ['I still see ads', 'Some sites break with it', 'I use another blocker', 'I no longer need it']
      },
      start: {
        search: 'Search or type a site address',
        tiles: 'Your shortcuts',
        since: 'What Hajib blocked since you installed it'
      },
      none: ['This site can’t be reached', '{s} didn’t respond. Check the address and try again.', 'Try again'],
      loading: 'Loading…',
      plural: {
        ads: { zero: 'No ads', one: '{n} ad', two: '{n} ads', few: '{n} ads', many: '{n} ads', other: '{n} ads' },
        trackers: {
          zero: 'No trackers',
          one: '{n} tracker',
          two: '{n} trackers',
          few: '{n} trackers',
          many: '{n} trackers',
          other: '{n} trackers'
        },
        hours: {
          zero: 'less than an hour',
          one: '{n} hour',
          two: '{n} hours',
          few: '{n} hours',
          many: '{n} hours',
          other: '{n} hours'
        },
        minutes: {
          zero: 'no minutes',
          one: '{n} minute',
          two: '{n} minutes',
          few: '{n} minutes',
          many: '{n} minutes',
          other: '{n} minutes'
        },
        rules: {
          zero: 'no rules',
          one: '{n} rule',
          two: '{n} rules',
          few: '{n} rules',
          many: '{n} rules',
          other: '{n} rules'
        },
        sites: {
          zero: 'No sites',
          one: '{n} site',
          two: '{n} sites',
          few: '{n} sites',
          many: '{n} sites',
          other: '{n} sites'
        }
      }
    }
  };

  // The three sites: their address, the ads on them (slots by name), the trackers each company loads, the cookie
  // banner's kind and whether they carry social buttons. Addresses stay as they are in both languages.
  var SITES = {
    news: {
      host: 'madar-news.example',
      path: '/tech/smart-cities',
      tone: 'primary',
      ads: ['top', 'side', 'mid', 'side2', 'sponsored', 'sticky'],
      trackers: [
        ['lamaa', 5],
        ['mirsad', 3],
        ['bawsala', 4],
        ['tawasul', 2],
        ['sahm', 3]
      ],
      social: true
    },
    recipes: {
      host: 'sufra-kitchen.example',
      path: '/recipes/chicken-kabsa',
      tone: 'secondary',
      ads: ['video', 'inline1', 'inline2', 'float'],
      trackers: [
        ['radar', 4],
        ['lamaa', 3],
        ['mirsad', 2],
        ['tawasul', 3]
      ],
      social: true
    },
    shop: {
      host: 'waha-store.example',
      path: '/deals/smart-home',
      tone: 'neutral',
      ads: ['ssp', 'banner'],
      trackers: [
        ['sahm', 6],
        ['bawsala', 3],
        ['mirsad', 4],
        ['lamaa', 2]
      ],
      social: false
    }
  };
  var DOMAINS = {
    lamaa: ['ads.lamaa.example', 'pixel.lamaa.example', 'sync.lamaa.example', 'bid.lamaa.example', 'imp.lamaa.example'],
    mirsad: ['stats.mirsad.example', 'cdn.mirsad.example', 'heat.mirsad.example', 'tag.mirsad.example'],
    bawsala: ['id.bawsala.example', 'match.bawsala.example', 'seg.bawsala.example', 'api.bawsala.example'],
    tawasul: ['widgets.tawasul.example', 'like.tawasul.example', 'track.tawasul.example'],
    radar: ['vast.radar.example', 'play.radar.example', 'beacon.radar.example', 'ads.radar.example'],
    sahm: [
      'rt.sahm.example',
      'pixel.sahm.example',
      'cart.sahm.example',
      'feed.sahm.example',
      'sync.sahm.example',
      'cdn.sahm.example'
    ]
  };
  // The size of each ad slot (shown in its trace).
  var SLOTS = {
    top: [728, 90],
    side: [300, 250],
    mid: [640, 160],
    side2: [300, 250],
    sponsored: [640, 220],
    sticky: [320, 50],
    video: [640, 360],
    inline1: [728, 90],
    inline2: [728, 90],
    float: [300, 170],
    ssp: [970, 250],
    banner: [970, 90]
  };
  // The page elements the picker can hide, and the selector its rule names.
  var SELECTORS = {
    ticker: '.breaking-ticker',
    trending: '#most-read',
    newsletter: '.newsletter-box',
    more: '.read-more',
    author: '.author-card',
    related: '.related-recipes',
    promo: '.promo-strip',
    hero: '.hero-banner',
    chat: '.chat-bubble'
  };
  var TOTAL = [18240, 41376, 2318]; // ads, trackers, annoyances blocked before this visit
  // The week, Monday to Sunday (ads, trackers); this visit's pages add to Sunday, today.
  var WEEK = [
    [184, 412],
    [221, 468],
    [163, 359],
    [248, 530],
    [302, 611],
    [276, 574],
    [97, 215]
  ];
  var LAST_WEEK = [1310, 2894];
  var TOP = [
    ['lamaa', 842],
    ['mirsad', 731],
    ['bawsala', 516],
    ['sahm', 448],
    ['radar', 301],
    ['tawasul', 277]
  ];
  // The filter lists: rules, hours since the last update, rules an update adds.
  var LISTS = [
    ['ads', 48211, 3, 118],
    ['arabic', 6342, 5, 23],
    ['trackers', 21987, 3, 97],
    ['cookies', 15430, 26, 41],
    ['annoy', 9875, 26, 26],
    ['malware', 3120, 1, 7]
  ];
  var LIST_DEFAULTS = { ads: true, arabic: true, trackers: true, cookies: true, annoy: false, malware: true };
  var RULES = ['||popunder.example^', '||coin-miner.example^'];
  var ALLOWED = ['najm-bank.example', 'ajyal-school.example'];
  var PRICES = [349, 129, 499, 89, 1199, 219];
  var FILES = ['hajib-settings-2026-10-02.json', 'notes-backup.json'];
  var EXPORT_FILE = 'hajib-settings-2026-11-29.json';
  var VERSION = '3.2.0';
  var PAUSE_MIN = 30;

  // The extension's own line drawings (24 grid; * filled; # a stroke in the key's contrast color).
  var GLYPHS = {
    shield: ['*M12 2.8l7.6 3v5.7c0 4.6-3.1 8.4-7.6 9.8-4.5-1.4-7.6-5.2-7.6-9.8V5.8z', '#M8.6 12.1l2.4 2.4 4.5-4.7'],
    shieldOff: ['M12 2.8l7.6 3v5.7c0 4.6-3.1 8.4-7.6 9.8-4.5-1.4-7.6-5.2-7.6-9.8V5.8z', 'M4.5 4.5l15 15'],
    power: ['M12 3.5v8', 'M7.2 6.3a7.5 7.5 0 1 0 9.6 0'],
    pick: ['M5 4l13 5.5-5.6 1.9L10.5 17z', 'M12.6 11.6l5.4 5.4'],
    flag: ['M6 21V4', 'M6 4.5h11l-2 4 2 4H6'],
    pause: ['M8.5 5.5v13', 'M15.5 5.5v13'],
    play: ['*M8 5.5v13l10.5-6.5z'],
    gauge: ['M4 15a8 8 0 1 1 16 0', 'M12 15l4-5', 'M3.5 19h17'],
    chart: ['M5 19v-8', 'M10 19V5', 'M15 19v-6', 'M20 19V8'],
    lists: [
      'M9 7h11',
      'M9 12h11',
      'M9 17h11',
      '*M5 5.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z',
      '*M5 10.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z',
      '*M5 15.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z'
    ],
    check: ['M5 12.5l4.5 4.5L19 7.5'],
    code: ['M8.5 7.5L4 12l4.5 4.5', 'M15.5 7.5L20 12l-4.5 4.5', 'M13.5 5l-3 14'],
    box: ['M4 7.5l8-4 8 4v9l-8 4-8-4z', 'M4 7.5l8 4 8-4', 'M12 11.5v9'],
    info: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 11v5.5', 'M12 7.8h.01'],
    chevron: ['M8 10l4 4 4-4'],
    cart: ['M3.5 4.5h2.2l2.1 10.5h10l1.9-7.5H6.6', 'M9.5 19.5h.01', 'M16.5 19.5h.01'],
    heart: ['M12 19.5s-7.5-4.4-7.5-9.7A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.2c0 5.3-7.5 9.7-7.5 9.7z'],
    link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
    clock: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M12 7.5V12l3 2'],
    download: ['M12 4v11', 'M7.5 10.5L12 15l4.5-4.5', 'M4.5 19.5h15'],
    upload: ['M12 15V4', 'M7.5 8.5L12 4l4.5 4.5', 'M4.5 19.5h15'],
    reset: ['M4.5 12a7.5 7.5 0 1 0 2.2-5.3', 'M4.5 4.5v4h4'],
    cookie: [
      'M12 3.5a8.5 8.5 0 1 0 8.5 8.6 3 3 0 0 1-3.4-3.3 3 3 0 0 1-3.6-3.6 2.9 2.9 0 0 1-1.5-1.7z',
      'M9 9.5h.01',
      'M14.5 14.5h.01',
      'M9.5 15h.01'
    ],
    layers: ['M4.5 8.5h11v11h-11z', 'M8.5 8.5v-4h11v11h-4'],
    users: [
      'M9 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
      'M3.5 19a5.5 5.5 0 0 1 11 0',
      'M15.5 4.8a3 3 0 0 1 0 5.6',
      'M17 13.6a5.3 5.3 0 0 1 3.5 5.4'
    ],
    sparkle: ['M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9-1.9 5.6-1.9-5.6-5.6-1.9 5.6-1.9z']
  };
  var MIRROR = { pick: true };

  var CSS = [
    // The window and its page: the page scrolls inside itself, its overlays cover only the page.
    '.bk-win .hw-icon { padding: 0; background: none; border: 0; border-radius: 0; }',
    '.bk-win .dv-page { overflow: hidden; }',
    '.bk-win :where(button) { cursor: pointer; }',
    '.bk-win .hw-btn { font-size: 13px; }',
    '.bk-view { position: relative; display: flex; flex-direction: column; block-size: 100%; overflow: hidden; font-size: 14px; line-height: 1.55; }',
    '.bk-scroll { position: relative; flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; }',
    '.bk-scroll:focus-visible { outline: none; }',
    '.bk-loadbar { position: absolute; z-index: 15; inset-block-start: 0; inset-inline: 0; block-size: 2px; background: var(--color-primary); transform-origin: 0 50%; animation: bk-load 0.5s ease-out forwards; }',
    '.scene[dir="rtl"] .bk-loadbar { transform-origin: 100% 50%; }',
    '@keyframes bk-load { from { transform: scaleX(0.1); } to { transform: scaleX(0.92); } }',
    '.bk-skel { display: grid; gap: 14px; max-inline-size: 60rem; margin-inline: auto; padding: 22px 20px; }',
    '.bk-skel > i { display: block; block-size: 14px; border-radius: 7px; background: linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 7%, transparent) 30%, color-mix(in srgb, var(--color-on-surface) 13%, transparent) 50%, color-mix(in srgb, var(--color-on-surface) 7%, transparent) 70%) 0 0 / 300% 100%; animation: bk-shine 1.1s linear infinite; }',
    '.bk-skel > i:nth-child(1) { block-size: 26px; inline-size: 40%; }',
    '.bk-skel > i:nth-child(2) { block-size: 120px; }',
    '.bk-skel > i:nth-child(4) { inline-size: 86%; }',
    '.bk-skel > i:nth-child(5) { inline-size: 64%; }',
    '@keyframes bk-shine { to { background-position: -300% 0; } }',

    // The site's switch in the dashboard (ext-pages siteToggle options): a link where the big key was.
    '.bk-link { justify-self: start; padding: 0; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    // The side panel (ext-shell settings side-panel, both).
    '.bk-side { display: grid; gap: 12px; font-size: 13px; line-height: 1.45; }',
    '.bk-side-state { margin: 0; padding: 8px 10px; border-radius: 9px; font-weight: 600; background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.bk-side-state[data-paused="true"] { background: color-mix(in srgb, var(--color-warning) 16%, var(--color-background)); }',
    '.bk-side .bk-push { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }',
    '.bk-side .bk-push .dv-glyph { inline-size: 16px; block-size: 16px; }',

    // The extension's key (the kit's ext.action) in today's look: the shield at 20 px in the primary color (muted where
    // protection is off), the badge with a wider ring, grey at zero, a bump when the count changes.
    '.bk-win .xt-action .xt-tile[data-icon="glyph"] { inline-size: 20px; block-size: 20px; color: var(--color-primary); transition: color 0.2s ease-out; }',
    '.bk-win .xt-action .xt-tile[data-icon="glyph"] > .bk-shield { inline-size: 20px; block-size: 20px; }',
    '.bk-win .xt-action[data-on="false"] .xt-tile[data-icon="glyph"] { color: var(--color-muted-text); }',
    '.xt-action[aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.bk-mark { stroke: var(--color-on-primary); stroke-width: 2.2; }',
    '.xt-tile--box .bk-mark, .xt-tile[data-icon="glyph-on-color"] .bk-mark { stroke: var(--color-primary); }',
    '.xt-float .bk-mark { stroke: var(--color-on-surface); }',
    '.bk-win .xt-badge { box-shadow: 0 0 0 2px var(--color-background); }',
    '.bk-win .xt-badge:not([data-dot]) { inset-inline-end: -4px; }',
    '.bk-win .xt-badge[data-zero="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 16%, var(--color-background)); }',
    '.bk-win .xt-badge[data-bump="true"] { animation: bk-bump 0.35s ease-out; }',
    '@keyframes bk-bump { 40% { transform: scale(1.3); } }',
    '.bk-win.xt-browser .dv-tool[data-k="dv-puzzle"][aria-expanded="true"] { background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    // No address-bar suggestions here (omnibox off): the address field stays unpositioned, as today.
    '.bk-win[data-xt-look="chromium"] .dv-omni { position: static; }',

    // The popup.
    '.bk-pop { font-size: 13px; line-height: 1.45; }',
    '.bk-pop-head { flex: none; display: flex; align-items: center; gap: 10px; padding-block: 11px; padding-inline: 14px 10px; border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.bk-pop-head > span:nth-child(2) { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.bk-pop-head strong { font-size: 14px; }',
    '.bk-pop-head > span:nth-child(2) > strong { display: block; flex: initial; gap: normal; min-inline-size: auto; font-family: inherit; overflow-wrap: normal; }',
    '.bk-pop-head > .xt-tile { inline-size: 30px; block-size: 30px; border-radius: 9px; }',
    '.bk-pop-head small { font-size: 11px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.bk-logo { display: grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; border-radius: 9px; color: var(--color-on-primary); background: linear-gradient(160deg, var(--color-primary-400), var(--color-primary-700)); box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--color-neutral-50) 30%, transparent); }',
    '.bk-logo .dv-glyph { inline-size: 19px; block-size: 19px; }',
    '.bk-logo .bk-mark { stroke: var(--color-primary-600); }',
    '.bk-ikey { display: inline-grid; place-items: center; flex: none; inline-size: 30px; block-size: 30px; padding: 0; border: 0; border-radius: 8px; background: none; color: var(--color-muted-text); transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.bk-ikey:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); color: var(--color-on-surface); }',
    '.bk-ikey .dv-glyph { inline-size: 17px; block-size: 17px; }',
    '.bk-pop-body { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; gap: 12px; padding: 12px 14px 14px; }',
    '.bk-pop-foot { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; padding: 7px 14px; font-size: 11px; color: var(--color-muted-text); border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.bk-pop-foot .dv-glyph { inline-size: 12px; block-size: 12px; }',
    '.bk-pop-foot > bdi { margin-inline-start: auto; font-family: var(--font-numerals); }',
    // This site and the big key.
    '.bk-here { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 3px 12px; padding: 12px 14px; border-radius: 14px; background: color-mix(in srgb, var(--color-success) 11%, var(--color-background)); transition: background-color 0.25s ease-out; }',
    '.bk-here[data-on="false"] { background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); }',
    '.bk-host { display: flex; align-items: center; gap: 6px; min-inline-size: 0; font-size: 12px; color: var(--color-muted-text); }',
    '.bk-host > bdi { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.bk-state { font-size: 15px; line-height: 1.3; overflow-wrap: anywhere; }',
    '.bk-state-sub { font-size: 12px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.bk-power { grid-column: 2; grid-row: 1 / span 3; display: grid; place-items: center; inline-size: 56px; block-size: 56px; padding: 0; border: 0; border-radius: 50%; color: var(--color-background); background: var(--color-success); box-shadow: 0 8px 18px -8px color-mix(in srgb, var(--color-success) 80%, transparent), inset 0 -3px 0 color-mix(in srgb, var(--color-neutral-950) 18%, transparent); transition: transform 0.15s ease-out, background-color 0.25s ease-out, color 0.25s ease-out; }',
    '.bk-power[aria-pressed="false"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 14%, var(--color-background)); box-shadow: inset 0 -3px 0 color-mix(in srgb, var(--color-neutral-950) 12%, transparent); }',
    '.bk-power:hover { transform: scale(1.04); }',
    '.bk-power:active { transform: scale(0.94); }',
    '.bk-power .dv-glyph { inline-size: 26px; block-size: 26px; }',
    '.bk-power .dv-glyph path { stroke-width: 2.2; }',
    '.bk-paused { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 10px; padding: 8px 10px; border-radius: 10px; background: color-mix(in srgb, var(--color-warning) 16%, var(--color-background)); font-size: 12px; }',
    '.bk-time { font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.bk-push { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-block-size: 28px; padding: 3px 12px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); border-radius: 8px; background: var(--color-background); color: var(--color-on-surface); font-size: 12px; font-weight: 600; transition: background-color 0.15s ease-out; }',
    '.bk-push:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); }',
    '.bk-push:disabled { opacity: 0.45; cursor: default; }',
    '.bk-push[data-danger="true"] { border-color: transparent; color: var(--color-background); background: var(--color-danger); }',
    '.bk-push .dv-glyph { inline-size: 15px; block-size: 15px; }',
    // The counters.
    '.bk-seg { display: flex; padding: 2px; border-radius: 9px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.bk-seg > button { flex: 1; min-inline-size: 0; min-block-size: 26px; padding: 2px 8px; border: 0; border-radius: 7px; background: none; font-size: 12px; font-weight: 600; color: var(--color-muted-text); transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.bk-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-neutral-950) 18%, transparent); }',
    '.scene[data-mode="dark"] .bk-seg > button[aria-pressed="true"] { background: color-mix(in srgb, var(--color-on-surface) 16%, var(--color-background)); }',
    '.bk-counts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }',
    '.bk-count { display: grid; align-content: start; gap: 1px; min-inline-size: 0; padding: 9px 10px; border-radius: 12px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.bk-count > strong { font-family: var(--font-numerals); font-size: 21px; line-height: 1.15; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.bk-count:first-child > strong { color: var(--color-accent-text); }',
    '.bk-count > span { font-size: 11px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    // The trackers, grouped by company.
    '.bk-h3 { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 8px; margin: 2px 0 -4px; font-size: 12px; font-weight: 700; }',
    '.bk-h3 > span:last-child { font-weight: 500; color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.bk-note { margin: 0; font-size: 11.5px; color: var(--color-muted-text); }',
    '.bk-cos { display: grid; margin: 0; padding: 0; list-style: none; overflow: hidden; border-radius: 12px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.bk-cos > li + li { border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.bk-co { display: flex; align-items: center; gap: 8px; padding-block: 5px; padding-inline: 8px; }',
    '.bk-co-key { display: flex; align-items: center; gap: 6px; flex: 1; min-inline-size: 0; padding: 2px 0; border: 0; border-radius: 6px; background: none; text-align: start; }',
    '.bk-co-key > span:last-child { display: grid; min-inline-size: 0; line-height: 1.3; }',
    '.bk-co-key strong { font-size: 12.5px; overflow-wrap: anywhere; }',
    '.bk-co-key small { font-size: 11px; color: var(--color-muted-text); }',
    '.bk-chev { inline-size: 14px; block-size: 14px; color: var(--color-muted-text); transform: rotate(-90deg); transition: transform 0.2s ease-out; }',
    '.scene[dir="rtl"] .bk-chev { transform: rotate(90deg); }',
    '.bk-co-key[aria-expanded="true"] .bk-chev, .scene[dir="rtl"] .bk-co-key[aria-expanded="true"] .bk-chev { transform: none; }',
    '.bk-pill { flex: none; min-inline-size: 22px; padding: 0 6px; border-radius: 999px; font-size: 11px; font-weight: 700; line-height: 18px; text-align: center; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 13%, transparent); font-variant-numeric: tabular-nums; }',
    '.bk-pill[data-state="loaded"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-danger) 16%, transparent); }',
    '.bk-allow { display: inline-flex; align-items: center; gap: 4px; flex: none; min-block-size: 24px; padding: 1px 10px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 18%, transparent); border-radius: 999px; background: var(--color-background); font-size: 11.5px; font-weight: 600; transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.bk-allow:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); }',
    '.bk-allow[aria-pressed="true"] { border-color: transparent; color: var(--color-background); background: var(--color-on-surface); }',
    '.bk-allow:disabled { opacity: 0.45; cursor: default; }',
    '.bk-allow .dv-glyph { inline-size: 12px; block-size: 12px; }',
    '.bk-domains { display: grid; gap: 1px; margin: 0; padding-block: 0 8px; padding-inline: 34px 10px; list-style: none; font-size: 11.5px; color: var(--color-muted-text); }',
    '.bk-domains[data-enter="true"] { animation: bk-drop 0.2s ease-out; }',
    '.bk-domains > li { display: flex; align-items: center; gap: 6px; min-inline-size: 0; }',
    '.bk-domains > li::before { content: ""; flex: none; inline-size: 6px; block-size: 6px; border-radius: 50%; background: var(--color-success); }',
    '.bk-domains[data-state="loaded"] > li::before { background: var(--color-danger); }',
    '.bk-domains bdi { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '@keyframes bk-drop { from { opacity: 0; transform: translateY(-4px); } }',
    // Quick switches and the actions.
    '.bk-quick { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.bk-toggle { display: flex; align-items: center; gap: 10px; inline-size: 100%; padding: 6px 2px; border: 0; border-radius: 8px; background: none; text-align: start; }',
    '.bk-toggle > span:first-child { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.bk-toggle > span:first-child > span { font-size: 12.5px; font-weight: 600; overflow-wrap: anywhere; }',
    '.bk-toggle small { font-size: 11px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.bk-switch { position: relative; flex: none; inline-size: 34px; block-size: 20px; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 22%, transparent); transition: background-color 0.2s ease-out; }',
    '.bk-switch::after { content: ""; position: absolute; inset-block-start: 2px; inset-inline-start: 2px; inline-size: 16px; block-size: 16px; border-radius: 50%; background: var(--color-neutral-50); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); transition: translate 0.2s cubic-bezier(0.3, 0.7, 0.4, 1); }',
    '[aria-checked="true"] > .bk-switch { background: var(--color-success); }',
    '[aria-checked="true"] > .bk-switch::after { translate: 14px 0; }',
    '.scene[dir="rtl"] [aria-checked="true"] > .bk-switch::after { translate: -14px 0; }',
    '.bk-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }',
    '.bk-act { display: flex; align-items: center; gap: 8px; min-inline-size: 0; min-block-size: 38px; padding: 6px 10px; border: 0; border-radius: 10px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); font-size: 12px; font-weight: 600; text-align: start; transition: background-color 0.15s ease-out, transform 0.15s ease-out; }',
    '.bk-act:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 11%, transparent); }',
    '.bk-act:active:not(:disabled) { transform: scale(0.98); }',
    '.bk-act:disabled { opacity: 0.45; cursor: default; }',
    '.bk-act .dv-glyph { inline-size: 16px; block-size: 16px; color: var(--color-accent-text); }',
    '.bk-act > span:last-child { min-inline-size: 0; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }',
    '.bk-act[data-live="true"] { background: color-mix(in srgb, var(--color-warning) 18%, var(--color-background)); }',
    '.bk-nosite { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 2px 10px; padding: 12px; border-radius: 12px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.bk-nosite > .dv-glyph { grid-row: span 2; inline-size: 20px; block-size: 20px; color: var(--color-muted-text); }',
    '.bk-nosite > span { font-size: 12px; color: var(--color-muted-text); }',
    // The report sheet inside the popup.
    '.bk-rep-top { display: flex; align-items: center; gap: 8px; }',
    '.bk-rep-top > span { display: grid; min-inline-size: 0; line-height: 1.3; }',
    '.bk-rep-top small { font-size: 11px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.bk-sheet[data-enter="true"] { animation: bk-slide 0.25s cubic-bezier(0.2, 0.8, 0.3, 1); }',
    '@keyframes bk-slide { from { opacity: 0; transform: translateX(18px); } }',
    '.scene[dir="rtl"] .bk-sheet[data-enter="true"] { animation-name: bk-slide-rtl; }',
    '@keyframes bk-slide-rtl { from { opacity: 0; transform: translateX(-18px); } }',
    '.bk-sheet { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }',
    '.bk-fs { display: grid; gap: 2px; margin: 0; padding: 0; border: 0; min-inline-size: 0; }',
    '.bk-fs > legend { margin-block-end: 4px; padding: 0; font-size: 12px; font-weight: 700; }',
    '.bk-radio, .bk-check { display: flex; align-items: center; gap: 8px; padding: 4px 2px; font-size: 12.5px; cursor: pointer; }',
    '.bk-radio > input, .bk-check > input { flex: none; margin: 0; accent-color: var(--color-primary); }',
    '.bk-err { margin: 2px 0 0; font-size: 11.5px; font-weight: 600; color: var(--color-danger); }',
    '.bk-label { font-size: 12px; font-weight: 700; }',
    '.bk-textarea, .bk-input { inline-size: 100%; min-inline-size: 0; padding: 6px 9px; border: 1px solid var(--color-control-border); border-radius: 8px; background: var(--color-background); color: var(--color-on-surface); font-size: 13px; }',
    '.bk-textarea { resize: vertical; line-height: 1.45; }',
    '.bk-textarea:focus-visible, .bk-input:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 1px; }',
    '[aria-invalid="true"].bk-textarea, [aria-invalid="true"].bk-input { border-color: var(--color-danger); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-danger) 22%, transparent); }',
    '.bk-done { display: grid; justify-items: center; gap: 6px; padding: 18px 6px; text-align: center; }',
    '.bk-done > .dv-glyph { inline-size: 40px; block-size: 40px; padding: 8px; border-radius: 50%; color: var(--color-background); background: var(--color-success); animation: bk-pop 0.35s cubic-bezier(0.3, 0.8, 0.4, 1.3); }',
    '.bk-done > span { font-size: 12px; color: var(--color-muted-text); }',
    '@keyframes bk-pop { from { opacity: 0; transform: scale(0.6); } }',
    // The notification at the foot of the window.
    '.bk-toast { position: absolute; z-index: 40; inset-block-end: 14px; inset-inline: 0; display: flex; align-items: center; gap: 10px; inline-size: max-content; max-inline-size: calc(100% - 24px); margin-inline: auto; padding-block: 8px; padding-inline: 12px 8px; border-radius: 12px; color: var(--color-background); background: var(--color-on-surface); box-shadow: var(--shadow-lg); font-size: 13px; line-height: 1.4; }',
    '.bk-win:has(.xt-card) .bk-toast { z-index: 41; }',
    '.bk-toast[data-enter="true"] { animation: bk-rise 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.1); }',
    '@keyframes bk-rise { from { opacity: 0; transform: translateY(12px); } }',
    '.bk-toast > .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.bk-toast .bk-mark { stroke: var(--color-on-surface); }',
    '.bk-toast > .bk-words { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.bk-toast-undo { flex: none; min-block-size: 28px; padding: 2px 10px; border: 0; border-radius: 7px; background: color-mix(in srgb, var(--color-background) 16%, transparent); color: inherit; font-size: 12.5px; font-weight: 700; }',
    '.bk-toast-undo:hover { background: color-mix(in srgb, var(--color-background) 26%, transparent); }',
    '.bk-toast-undo:focus-visible { outline: 2px solid var(--color-background); outline-offset: 2px; }',

    // Ad slots: an ad, or what is left of it (a thin trace that says what was blocked on hover).
    '.bk-slot { display: grid; grid-template-rows: 1fr auto; grid-template-columns: minmax(0, 1fr); }',
    '.bk-slot-in { min-block-size: 0; overflow: hidden; }',
    '.bk-slot[data-blocked="true"] { grid-template-rows: 0fr auto; }',
    '.bk-slot[data-fold="in"] { animation: bk-fold 0.42s cubic-bezier(0.3, 0.7, 0.2, 1); }',
    '@keyframes bk-fold { from { grid-template-rows: 1fr auto; } }',
    '.bk-slot[data-fold="in"] .bk-ad { animation: bk-fade-out 0.32s ease-out forwards; }',
    '@keyframes bk-fade-out { to { opacity: 0; transform: scale(0.97); filter: grayscale(1); } }',
    '.bk-slot[data-fold="out"] { animation: bk-unfold 0.42s cubic-bezier(0.3, 0.7, 0.2, 1); }',
    '@keyframes bk-unfold { from { grid-template-rows: 0fr auto; } }',
    '.bk-slot[data-fold="out"] .bk-ad { animation: bk-ad-in 0.42s ease-out; }',
    '@keyframes bk-ad-in { from { opacity: 0; transform: scale(0.98); } }',
    '.bk-trace { position: relative; display: flex; align-items: center; justify-content: center; block-size: 16px; }',
    '.bk-trace::before { content: ""; position: absolute; inset-inline: 0; inset-block-start: 50%; border-block-start: 1px dashed color-mix(in srgb, var(--color-muted-text) 45%, transparent); }',
    '.bk-trace > span { position: relative; display: inline-flex; align-items: center; gap: 4px; padding: 0 8px; border-radius: 999px; font-size: 10.5px; line-height: 16px; color: var(--color-muted-text); background: var(--color-background); opacity: 0; transform: translateY(2px); transition: opacity 0.18s ease-out, transform 0.18s ease-out; }',
    '.bk-trace .dv-glyph { inline-size: 11px; block-size: 11px; color: var(--color-primary); }',
    '.bk-trace bdi { font-variant-numeric: tabular-nums; }',
    '.bk-slot:hover .bk-trace > span { opacity: 1; transform: none; }',
    '.bk-view[data-trace="false"] .bk-trace { display: none; }',
    '.bk-view[data-inpage="inline"] .bk-trace > span { opacity: 1; transform: none; }',
    '.bk-view:is([data-inpage="card"], [data-inpage="none"]) :is(.bk-trace, .bk-vtrace) { display: none; }',
    '.bk-adclosed { margin: 0; padding: 8px; text-align: center; font-size: 12px; color: var(--color-muted-text); border: 1px dashed color-mix(in srgb, var(--color-on-surface) 18%, transparent); border-radius: 6px; }',
    // A loud ad: stripes or a gradient around a bright panel, a tag, a close key, a pushy button.
    '.bk-ad { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); padding: 10px; border-radius: 6px; color: var(--color-neutral-950); background: repeating-linear-gradient(-45deg, var(--color-warning) 0 14px, color-mix(in srgb, var(--color-warning) 70%, var(--color-neutral-50)) 14px 28px); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--color-danger) 70%, transparent); font-family: var(--font-heading); }',
    '.bk-ad[data-look="2"] { background: linear-gradient(135deg, var(--color-secondary-500), var(--color-primary-700)); box-shadow: inset 0 0 0 3px var(--color-warning); }',
    '.bk-ad[data-look="3"] { background: repeating-linear-gradient(45deg, var(--color-info) 0 12px, color-mix(in srgb, var(--color-info) 60%, var(--color-neutral-50)) 12px 24px); }',
    '.bk-ad[data-look="4"] { background: radial-gradient(circle at 20% 30%, var(--color-danger), transparent 60%), radial-gradient(circle at 80% 70%, var(--color-warning), transparent 55%), var(--color-secondary-600); }',
    '.bk-ad-in { display: grid; align-content: center; justify-items: center; gap: 5px; min-block-size: 70px; padding: 12px 14px; border-radius: 4px; text-align: center; background: var(--color-neutral-50); }',
    '.bk-ad-in > strong { font-size: 17px; font-weight: 900; line-height: 1.25; color: var(--color-danger); overflow-wrap: anywhere; }',
    '.bk-ad[data-look="2"] .bk-ad-in > strong, .bk-ad[data-look="4"] .bk-ad-in > strong { color: var(--color-secondary-700); }',
    '.bk-ad-in > p { margin: 0; font-family: var(--font-body); font-size: 12px; font-weight: 600; color: var(--color-neutral-800); overflow-wrap: anywhere; }',
    '.bk-ad-cta { min-block-size: 30px; padding: 4px 18px; border: 0; border-radius: 999px; color: var(--color-neutral-50); background: var(--color-danger); font-family: var(--font-body); font-size: 13px; font-weight: 800; box-shadow: 0 3px 0 color-mix(in srgb, var(--color-danger) 55%, var(--color-neutral-950)); animation: bk-nudge 1.8s ease-in-out infinite; }',
    '@keyframes bk-nudge { 0%, 70%, 100% { transform: none; } 80% { transform: scale(1.06) rotate(-1.5deg); } 90% { transform: scale(1.06) rotate(1.5deg); } }',
    '.bk-ad-tag { position: absolute; z-index: 1; inset-block-start: 0; inset-inline-start: 0; padding: 0 7px; border-end-end-radius: 6px; font-family: var(--font-body); font-size: 10px; font-weight: 700; line-height: 16px; color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-950) 72%, transparent); }',
    '.bk-ad-x { position: absolute; z-index: 1; inset-block-start: 2px; inset-inline-end: 2px; display: grid; place-items: center; inline-size: 20px; block-size: 20px; padding: 0; border: 0; border-radius: 4px; color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); }',
    '.bk-ad-x .dv-glyph { inline-size: 12px; block-size: 12px; }',
    '.bk-slot--side .bk-ad-in, .bk-slot--side2 .bk-ad-in { min-block-size: 200px; }',
    '.bk-slot--mid .bk-ad-in { min-block-size: 110px; }',
    '.bk-slot--ssp .bk-ad-in { min-block-size: 0; }',
    '.bk-baits { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); gap: 10px; inline-size: 100%; }',
    '.bk-bait { display: grid; gap: 6px; padding: 0; border: 0; background: none; text-align: start; font-family: var(--font-body); font-size: 12.5px; font-weight: 700; color: var(--color-neutral-950); }',
    '.bk-bait > i { display: block; aspect-ratio: 16 / 9; border-radius: 4px; background: linear-gradient(135deg, var(--color-warning), var(--color-danger)); }',
    '.bk-bait:nth-child(2) > i { background: linear-gradient(135deg, var(--color-info), var(--color-secondary-600)); }',
    '.bk-bait:nth-child(3) > i { background: linear-gradient(135deg, var(--color-success), var(--color-primary-600)); }',
    '.bk-ad-in > small { font-family: var(--font-body); font-size: 11px; color: var(--color-neutral-600); }',
    // Floating ads, pop-ups and cookie banners: they cover the page, not the browser.
    '.bk-float { position: absolute; z-index: 6; }',
    '.bk-float[data-enter="true"] { animation: bk-rise 0.35s cubic-bezier(0.2, 0.8, 0.3, 1.1); }',
    '.bk-float[data-out="true"], .bk-veil[data-out="true"], .bk-wall[data-out="true"], .bk-cbar[data-out="true"], .bk-vad[data-out="true"] { opacity: 0; visibility: hidden; pointer-events: none; animation: bk-out 0.32s ease-out; }',
    '@keyframes bk-out { from { opacity: 1; visibility: visible; transform: none; } to { opacity: 0; transform: translateY(10px) scale(0.98); } }',
    '.bk-sticky { inset-block-end: 0; inset-inline: 0; }',
    '.bk-sticky .bk-ad { border-radius: 0; padding: 6px; }',
    '.bk-sticky .bk-ad-in { grid-auto-flow: column; justify-content: center; gap: 14px; min-block-size: 40px; padding: 6px 30px; }',
    '.bk-sticky .bk-ad-in > strong { font-size: 14px; }',
    '.bk-corner { inset-block-end: 12px; inset-inline-end: 12px; inline-size: min(17rem, calc(100% - 24px)); box-shadow: var(--shadow-lg); }',
    '.bk-corner .bk-ad-in { min-block-size: 0; }',
    '.bk-tv { display: grid; place-items: center; inline-size: 100%; aspect-ratio: 16 / 8; border-radius: 4px; color: var(--color-neutral-50); background: linear-gradient(160deg, var(--color-secondary-700), var(--color-neutral-950)); }',
    '.bk-tv .dv-glyph { inline-size: 28px; block-size: 28px; }',
    '.bk-veil { position: absolute; z-index: 8; inset: 0; display: grid; place-items: center; padding: 14px; background: color-mix(in srgb, var(--color-neutral-950) 50%, transparent); }',
    '.bk-veil[data-enter="true"] { animation: bk-fade 0.25s ease-out; }',
    '@keyframes bk-fade { from { opacity: 0; } }',
    '.bk-modal { position: relative; display: grid; grid-auto-rows: max-content; justify-items: center; gap: 8px; inline-size: min(24rem, 100%); max-block-size: 100%; overflow-y: auto; padding: 22px 20px 18px; border-radius: 16px; text-align: center; color: var(--color-neutral-950); background: var(--color-neutral-50); box-shadow: 0 0 0 4px var(--color-warning), 0 24px 60px -12px color-mix(in srgb, var(--color-neutral-950) 60%, transparent); }',
    '.bk-veil[data-enter="true"] .bk-modal { animation: bk-pop 0.35s cubic-bezier(0.3, 0.8, 0.4, 1.3); }',
    '.bk-modal > strong { font-family: var(--font-heading); font-size: 20px; line-height: 1.25; color: var(--color-danger); overflow-wrap: anywhere; }',
    '.bk-modal > p { margin: 0; font-size: 13px; color: var(--color-neutral-700); overflow-wrap: anywhere; }',
    '.bk-modal > .bk-ad-cta { min-block-size: 38px; padding-inline: 26px; font-size: 15px; }',
    '.bk-modal-x { position: absolute; inset-block-start: 8px; inset-inline-end: 8px; display: grid; place-items: center; inline-size: 26px; block-size: 26px; padding: 0; border: 0; border-radius: 50%; color: var(--color-neutral-700); background: var(--color-neutral-200); }',
    '.bk-modal-x .dv-glyph { inline-size: 13px; block-size: 13px; }',
    '.bk-modal-later { padding: 2px 6px; border: 0; background: none; font-size: 12px; color: var(--color-neutral-600); text-decoration: underline; }',
    '.bk-prize { display: grid; place-items: center; inline-size: 64px; block-size: 64px; border-radius: 50%; color: var(--color-neutral-50); background: conic-gradient(var(--color-danger) 0 25%, var(--color-warning) 0 50%, var(--color-success) 0 75%, var(--color-info) 0); box-shadow: 0 0 0 4px var(--color-neutral-50), 0 0 0 6px var(--color-warning); }',
    '.bk-prize .dv-glyph { inline-size: 28px; block-size: 28px; }',
    '.bk-wall { position: absolute; z-index: 7; inset: 0; display: grid; align-items: end; padding: 14px; background: linear-gradient(to bottom, color-mix(in srgb, var(--color-background) 10%, transparent), color-mix(in srgb, var(--color-background) 92%, transparent) 45%); }',
    '.bk-wall[data-enter="true"] { animation: bk-fade 0.3s ease-out; }',
    '.bk-wall-card { display: grid; grid-auto-rows: max-content; gap: 10px; inline-size: min(36rem, 100%); max-block-size: 100%; overflow-y: auto; margin-inline: auto; padding: 18px; border-radius: 14px; background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-lg); }',
    '.bk-wall-card > strong { display: flex; align-items: center; gap: 8px; font-family: var(--font-heading); font-size: 16px; }',
    '.bk-wall-card > strong .dv-glyph { inline-size: 20px; block-size: 20px; color: var(--color-warning); }',
    '.bk-wall-card > p { margin: 0; font-size: 13px; color: var(--color-muted-text); }',
    '.bk-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
    '.bk-cbar { position: absolute; z-index: 7; inset-block-end: 0; inset-inline: 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 14px; padding: 10px 16px; color: var(--color-background); background: color-mix(in srgb, var(--color-on-surface) 92%, transparent); font-size: 13px; }',
    '.bk-cbar[data-enter="true"] { animation: bk-rise 0.3s ease-out; }',
    '.bk-cbar > span { display: inline-flex; align-items: center; gap: 8px; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.bk-cbar .dv-glyph { inline-size: 18px; block-size: 18px; color: var(--color-warning); }',
    '.bk-cbar > button { min-block-size: 28px; padding: 2px 16px; border: 0; border-radius: 7px; color: var(--color-on-surface); background: var(--color-background); font-size: 12.5px; font-weight: 700; }',

    // Picking mode: an outline under the pointer, a bar that says what to do.
    '.bk-pickbar { position: absolute; z-index: 20; inset-block-start: 8px; inset-inline: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; inline-size: max-content; max-inline-size: calc(100% - 16px); margin-inline: auto; padding-block: 6px; padding-inline: 14px 6px; border-radius: 12px; color: var(--color-background); background: var(--color-on-surface); box-shadow: var(--shadow-lg); font-size: 13px; animation: bk-drop 0.25s ease-out; }',
    '.bk-pickbar > .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.bk-pickbar > .bk-words { display: grid; min-inline-size: 0; line-height: 1.3; }',
    '.bk-pickbar small { font-size: 11px; opacity: 0.75; }',
    '.bk-pickbar > button { min-block-size: 28px; padding: 2px 12px; border: 0; border-radius: 8px; color: inherit; background: color-mix(in srgb, var(--color-background) 18%, transparent); font-weight: 700; font-size: 12.5px; }',
    '.bk-pickbar > button:focus-visible { outline: 2px solid var(--color-background); }',
    '.bk-view[data-picking="true"] .bk-scroll { cursor: crosshair; }',
    '.bk-view[data-picking="true"] [data-pick] { cursor: crosshair; transition: outline-color 0.12s ease-out, background-color 0.12s ease-out; outline: 2px solid transparent; outline-offset: 2px; }',
    '.bk-view[data-picking="true"] [data-pick]:not(.bk-chat) { position: relative; }',
    '.bk-view[data-picking="true"] [data-pick]:hover, .bk-view[data-picking="true"] [data-pick]:focus-visible { outline-color: var(--color-danger); background-color: color-mix(in srgb, var(--color-danger) 9%, transparent); }',
    '.bk-view[data-picking="true"] [data-pick]:hover::after, .bk-view[data-picking="true"] [data-pick]:focus-visible::after { content: attr(data-pick-label); position: absolute; z-index: 3; inset-block-start: 0; inset-inline-start: 0; padding: 0 7px; border-end-end-radius: 6px; font-family: var(--font-body); font-size: 11px; font-weight: 700; line-height: 18px; color: var(--color-neutral-50); background: var(--color-danger); pointer-events: none; }',
    '.bk-gone { display: grid; grid-template-rows: 0fr; overflow: hidden; animation: bk-gone 0.38s cubic-bezier(0.3, 0.7, 0.2, 1); }',
    '.bk-gone > * { min-block-size: 0; animation: bk-fade-out 0.3s ease-out forwards; }',
    '@keyframes bk-gone { from { grid-template-rows: 1fr; } }',

    // The sites' shared parts.
    '.bk-site { max-inline-size: 66rem; margin-inline: auto; padding: 0 20px 80px; }',
    '.bk-site :where(h2, h3, p) { margin: 0; }',
    '.bk-site button { font-family: inherit; }',
    '.bk-kicker { display: inline-block; padding: 0 8px; border-radius: 4px; font-size: 12px; font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); }',
    '.bk-link { padding: 0; border: 0; background: none; color: var(--color-accent-text); text-align: start; font: inherit; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }',
    '.bk-foot { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-block-start: 28px; padding-block: 16px; border-block-start: 1px solid var(--color-border); font-size: 12px; color: var(--color-muted-text); }',
    '.bk-social { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 12px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); font-size: 13px; }',
    '.bk-social > strong { margin-inline-end: auto; }',
    '.bk-social[data-blocked="true"] { border: 1px dashed color-mix(in srgb, var(--color-on-surface) 20%, transparent); background: none; color: var(--color-muted-text); }',
    '.bk-social[data-blocked="true"] > span { display: inline-flex; align-items: center; gap: 8px; flex: 1 1 14rem; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.bk-social .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.bk-tw { display: inline-flex; align-items: center; gap: 6px; min-block-size: 30px; padding: 3px 12px; border: 0; border-radius: 999px; color: var(--color-on-secondary); background: var(--color-secondary); font-size: 12.5px; font-weight: 700; }',
    '.bk-tw[aria-pressed="true"] { color: var(--color-background); background: var(--color-danger); }',
    '.bk-tw--ghost { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.bk-box { display: grid; gap: 8px; padding: 14px; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-background); }',
    '.bk-box > h3 { font-family: var(--font-heading); font-size: 15px; }',
    '.bk-box > p { font-size: 13px; color: var(--color-muted-text); }',
    '.bk-box .hw-btn { justify-self: start; }',
    '.bk-ok { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: var(--color-success); }',
    '.bk-ok .dv-glyph { inline-size: 16px; block-size: 16px; }',
    // The news site.
    '.bk-n-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 4px 16px; padding-block: 18px 10px; border-block-end: 3px solid var(--color-on-surface); }',
    '.bk-n-brand { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 12px; min-inline-size: 0; }',
    '.bk-n-logo { font-family: var(--font-heading); font-size: 30px; font-weight: 900; line-height: 1; letter-spacing: -0.01em; color: var(--color-accent-text); }',
    '.bk-n-brand > span, .bk-n-date { font-size: 12px; color: var(--color-muted-text); }',
    '.bk-n-nav { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 2px 4px; margin-block-start: 8px; }',
    '.bk-n-nav > button { padding: 3px 10px; border: 0; border-radius: 6px; background: none; font-size: 13px; font-weight: 600; color: var(--color-on-surface); }',
    '.bk-n-nav > button:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.bk-n-nav > button[aria-current="page"] { color: var(--color-accent-text); box-shadow: inset 0 -2px 0 var(--color-primary); border-radius: 0; }',
    '.bk-ticker { display: flex; align-items: center; gap: 10px; margin-block: 10px; padding: 6px 10px; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-danger) 9%, var(--color-background)); font-size: 13px; }',
    '.bk-ticker > b { flex: none; padding: 0 8px; border-radius: 4px; color: var(--color-background); background: var(--color-danger); font-size: 11.5px; }',
    '.bk-ticker > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.bk-n-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 17.5rem); gap: 26px; margin-block-start: 12px; }',
    '.bk-n-article { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 14px; }',
    '.bk-n-title { font-family: var(--font-heading); font-size: 28px; line-height: 1.25; overflow-wrap: anywhere; }',
    '.bk-meta { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 12.5px; color: var(--color-muted-text); }',
    '.bk-n-fig { display: grid; gap: 6px; margin: 0; }',
    '.bk-n-img { aspect-ratio: 16 / 7; border-radius: var(--radius-md); background: radial-gradient(circle at 78% 30%, var(--color-warning) 0 7%, transparent 7.5%), linear-gradient(to top, var(--color-primary-900) 0 16%, transparent 16%), repeating-linear-gradient(90deg, var(--color-primary-700) 0 7%, transparent 7% 9%, var(--color-primary-800) 9% 15%, transparent 15% 18%, var(--color-primary-600) 18% 22%, transparent 22% 25%) 0 100% / 100% 58% no-repeat, linear-gradient(180deg, var(--color-secondary-200), var(--color-primary-300)); }',
    '.bk-n-fig > figcaption { font-size: 12px; color: var(--color-muted-text); }',
    '.bk-n-article > p { font-size: 15px; line-height: 1.8; overflow-wrap: anywhere; }',
    '.bk-n-side { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 18px; }',
    '.bk-rank { display: grid; gap: 0; margin: 0; padding: 0; list-style: none; counter-reset: bk-rank; }',
    '.bk-rank > li { display: flex; gap: 10px; padding-block: 8px; border-block-start: 1px solid var(--color-border); font-size: 13px; font-weight: 600; counter-increment: bk-rank; }',
    '.bk-rank > li::before { content: counter(bk-rank); flex: none; inline-size: 1.4em; font-family: var(--font-numerals); font-size: 18px; font-weight: 800; line-height: 1.1; color: var(--color-accent-text); }',
    '.bk-more { display: grid; gap: 6px; padding: 12px 14px; border-inline-start: 3px solid var(--color-primary); background: color-mix(in srgb, var(--color-on-surface) 3%, transparent); }',
    '.bk-more > strong { font-size: 13px; }',
    // The recipe blog.
    '.bk-r-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 18px; padding-block: 16px 12px; border-block-end: 1px solid var(--color-border); }',
    '.bk-r-logo { display: flex; align-items: center; gap: 8px; font-family: var(--font-heading); font-size: 24px; font-weight: 800; color: var(--color-secondary-700); }',
    '.scene[data-mode="dark"] .bk-r-logo { color: var(--color-secondary-300); }',
    '.bk-r-logo > i { inline-size: 26px; block-size: 26px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, var(--color-warning), var(--color-danger)); }',
    '.bk-r-logo > small { font-family: var(--font-body); font-size: 12px; font-weight: 500; color: var(--color-muted-text); }',
    '.bk-r-nav { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 13px; font-weight: 600; }',
    '.bk-r-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; max-inline-size: 46rem; margin-inline: auto; padding-block-start: 18px; }',
    '.bk-r-main > h2 { font-family: var(--font-heading); font-size: 28px; line-height: 1.25; overflow-wrap: anywhere; }',
    '.bk-r-main > p { font-size: 15px; line-height: 1.8; }',
    '.bk-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 0; }',
    '.bk-facts > div { display: grid; gap: 1px; padding: 8px 12px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-secondary) 9%, var(--color-background)); }',
    '.bk-facts dt { font-size: 11.5px; color: var(--color-muted-text); }',
    '.bk-facts dd { margin: 0; font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.bk-player { position: relative; overflow: hidden; aspect-ratio: 16 / 9; border-radius: var(--radius-md); color: var(--color-neutral-50); background: radial-gradient(circle at 50% 56%, var(--color-warning) 0 7%, color-mix(in srgb, var(--color-warning) 55%, var(--color-danger)) 7.5% 10.5%, var(--color-neutral-200) 11% 14%, transparent 14.5%), linear-gradient(160deg, var(--color-secondary-800), var(--color-neutral-950)); }',
    '.bk-player > strong { position: absolute; inset-block-start: 12px; inset-inline-start: 14px; font-size: 14px; text-shadow: 0 1px 3px color-mix(in srgb, var(--color-neutral-950) 60%, transparent); }',
    '.bk-play { position: absolute; inset: 0; margin: auto; display: grid; place-items: center; inline-size: 58px; block-size: 58px; padding: 0; border: 0; border-radius: 50%; color: var(--color-neutral-950); background: color-mix(in srgb, var(--color-neutral-50) 88%, transparent); box-shadow: 0 8px 22px -6px color-mix(in srgb, var(--color-neutral-950) 60%, transparent); transition: transform 0.15s ease-out; }',
    '.bk-play:hover { transform: scale(1.06); }',
    '.bk-play .dv-glyph { inline-size: 24px; block-size: 24px; }',
    '.bk-player[data-playing="true"] .bk-play { inset: auto; inset-block-end: 12px; inset-inline-start: 12px; inline-size: 34px; block-size: 34px; }',
    '.bk-player[data-playing="true"] .bk-play .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.bk-bar-track { position: absolute; inset-block-end: 0; inset-inline: 0; block-size: 4px; background: color-mix(in srgb, var(--color-neutral-50) 25%, transparent); }',
    '.bk-bar-track > span { display: block; block-size: 100%; inline-size: 6%; background: var(--color-danger); }',
    '.bk-player[data-playing="true"] .bk-bar-track > span { animation: bk-play 40s linear forwards; }',
    '@keyframes bk-play { to { inline-size: 100%; } }',
    '.bk-playing { position: absolute; inset-block-end: 18px; inset-inline-start: 56px; font-size: 12px; font-weight: 600; }',
    '.bk-vad { position: absolute; z-index: 2; inset: 0; display: grid; place-items: center; align-content: center; gap: 8px; padding: 16px; text-align: center; background: linear-gradient(135deg, var(--color-info), var(--color-secondary-700)); }',
    '.bk-vad[data-enter="true"] { animation: bk-fade 0.3s ease-out; }',
    '.bk-vad > b { position: absolute; inset-block-start: 10px; inset-inline-start: 10px; padding: 0 8px; border-radius: 4px; font-size: 11px; line-height: 18px; color: var(--color-neutral-950); background: var(--color-warning); font-variant-numeric: tabular-nums; }',
    '.bk-vad > strong { font-family: var(--font-heading); font-size: 22px; line-height: 1.2; overflow-wrap: anywhere; }',
    '.bk-skip { position: absolute; inset-block-end: 14px; inset-inline-end: 0; display: inline-flex; align-items: center; gap: 6px; min-block-size: 32px; padding: 3px 14px; border: 1px solid color-mix(in srgb, var(--color-neutral-50) 50%, transparent); border-inline-end: 0; color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-950) 70%, transparent); font-size: 13px; font-weight: 600; }',
    '.bk-skip .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.bk-vtrace { position: absolute; z-index: 1; inset-block-start: 10px; inset-inline-end: 10px; display: inline-flex; align-items: center; gap: 5px; padding: 0 8px; border-radius: 999px; font-size: 11px; line-height: 20px; color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); }',
    '.bk-vtrace .dv-glyph { inline-size: 12px; block-size: 12px; }',
    '.bk-view[data-trace="false"] .bk-vtrace { display: none; }',
    '.bk-r-main > h3 { font-family: var(--font-heading); font-size: 19px; margin-block-start: 4px; }',
    '.bk-ingr { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr)); gap: 2px 18px; margin: 0; padding: 0; list-style: none; }',
    '.bk-tick { display: flex; align-items: center; gap: 10px; inline-size: 100%; padding: 5px 0; border: 0; background: none; text-align: start; font-size: 14px; }',
    '.bk-tick > i { display: grid; place-items: center; flex: none; inline-size: 18px; block-size: 18px; border-radius: 5px; border: 1.5px solid var(--color-control-border); color: var(--color-background); transition: background-color 0.15s ease-out; }',
    '.bk-tick[aria-checked="true"] > i { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }',
    '.bk-tick[aria-checked="true"] > span { color: var(--color-muted-text); text-decoration: line-through; }',
    '.bk-tick .dv-glyph { inline-size: 12px; block-size: 12px; }',
    '.bk-tick .dv-glyph path { stroke-width: 3; }',
    '.bk-steps { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; counter-reset: bk-step; }',
    '.bk-steps > li { display: flex; gap: 12px; font-size: 14.5px; line-height: 1.7; counter-increment: bk-step; }',
    '.bk-steps > li::before { content: counter(bk-step); display: grid; place-items: center; flex: none; inline-size: 26px; block-size: 26px; border-radius: 50%; font-family: var(--font-numerals); font-size: 13px; font-weight: 700; color: var(--color-on-primary); background: var(--color-primary); }',
    '.bk-author { display: flex; align-items: center; gap: 14px; padding: 14px; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-secondary) 8%, var(--color-background)); }',
    '.bk-author > i { flex: none; inline-size: 52px; block-size: 52px; border-radius: 50%; background: linear-gradient(135deg, var(--color-secondary-300), var(--color-secondary-600)); }',
    '.bk-author > span { display: grid; min-inline-size: 0; }',
    '.bk-author small { font-size: 12.5px; color: var(--color-muted-text); }',
    '.bk-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); gap: 12px; }',
    '.bk-card { display: grid; gap: 6px; font-size: 13px; font-weight: 600; }',
    '.bk-card > i { aspect-ratio: 4 / 3; border-radius: var(--radius-md); background: radial-gradient(circle at 50% 55%, var(--color-warning) 0 22%, var(--color-neutral-200) 23% 34%, transparent 35%), linear-gradient(135deg, var(--color-secondary-300), var(--color-secondary-600)); }',
    '.bk-card:nth-child(2) > i { background: radial-gradient(circle at 50% 55%, var(--color-success) 0 24%, var(--color-neutral-200) 25% 34%, transparent 35%), linear-gradient(135deg, var(--color-primary-200), var(--color-primary-500)); }',
    '.bk-card:nth-child(3) > i { background: radial-gradient(circle at 40% 50%, var(--color-warning) 0 9%, transparent 10%), radial-gradient(circle at 60% 58%, var(--color-warning) 0 9%, transparent 10%), linear-gradient(135deg, var(--color-neutral-200), var(--color-neutral-400)); }',
    '.bk-strip { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; padding: 16px; border-radius: var(--radius-lg); color: var(--color-on-primary); background: linear-gradient(120deg, var(--color-primary-600), var(--color-secondary-600)); }',
    '.bk-strip > span { display: grid; min-inline-size: 0; }',
    '.bk-strip strong { font-family: var(--font-heading); font-size: 17px; }',
    '.bk-strip small { font-size: 13px; opacity: 0.9; }',
    '.bk-strip .bk-ok { color: inherit; }',
    // The shop.
    '.bk-s-head { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; padding-block: 14px; }',
    '.bk-s-logo { display: flex; align-items: center; gap: 8px; font-family: var(--font-heading); font-size: 24px; font-weight: 800; }',
    '.bk-s-logo > i { inline-size: 26px; block-size: 26px; border-radius: 8px 8px 8px 2px; background: linear-gradient(135deg, var(--color-success), var(--color-primary-600)); }',
    '.bk-s-search { display: flex; align-items: center; gap: 6px; flex: 1 1 12rem; min-inline-size: 0; min-block-size: 36px; padding-inline: 12px; border-radius: 999px; border: 1px solid var(--color-control-border); color: var(--color-muted-text); }',
    '.bk-s-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.bk-s-search .dv-glyph { inline-size: 16px; block-size: 16px; }',
    '.bk-s-search input { flex: 1; min-inline-size: 0; border: 0; background: none; color: var(--color-on-surface); font-size: 13.5px; outline: none; }',
    '.bk-cartwrap { position: static; }',
    '.bk-cart { position: relative; display: inline-flex; align-items: center; gap: 6px; min-block-size: 36px; padding: 4px 12px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); font-size: 13px; font-weight: 600; }',
    '.bk-cart .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.bk-cart > b { min-inline-size: 18px; padding: 0 5px; border-radius: 9px; font-size: 11px; line-height: 18px; text-align: center; color: var(--color-on-primary); background: var(--color-primary); }',
    '.bk-cartpop { position: absolute; z-index: 4; inset-block-start: calc(100% - 6px); inset-inline-end: 0; display: grid; gap: 6px; inline-size: min(17rem, 100%); padding: 12px; border-radius: 12px; background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-lg); font-size: 12.5px; animation: bk-drop 0.18s ease-out; }',
    '.bk-cartpop > div { display: flex; justify-content: space-between; gap: 10px; }',
    '.bk-cartpop > div > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.bk-cartpop > strong { padding-block-start: 6px; border-block-start: 1px solid var(--color-border); }',
    '.bk-promo { display: flex; justify-content: center; padding: 6px 12px; border-radius: var(--radius-sm); font-size: 12.5px; font-weight: 700; color: var(--color-on-primary); background: var(--color-primary); text-align: center; }',
    '.bk-hero { display: grid; gap: 8px; justify-items: start; margin-block: 14px; padding: 26px 24px; border-radius: var(--radius-lg); color: var(--color-neutral-50); background: radial-gradient(circle at 85% 40%, color-mix(in srgb, var(--color-warning) 70%, transparent) 0 14%, transparent 15%), linear-gradient(120deg, var(--color-primary-800), var(--color-secondary-600)); }',
    '.bk-hero > strong { font-family: var(--font-heading); font-size: 26px; line-height: 1.2; }',
    '.bk-hero > span { font-size: 14px; opacity: 0.9; }',
    '.bk-hero > button { margin-block-start: 6px; min-block-size: 34px; padding: 4px 18px; border: 0; border-radius: 999px; color: var(--color-neutral-950); background: var(--color-neutral-50); font-weight: 700; }',
    '.bk-s-h { margin-block: 18px 10px; font-family: var(--font-heading); font-size: 19px; }',
    '.bk-goods { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(11rem, 100%), 1fr)); gap: 14px; }',
    '.bk-good { display: grid; align-content: start; gap: 6px; padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--color-border); background: var(--color-background); transition: transform 0.18s ease-out, box-shadow 0.18s ease-out; }',
    '.bk-good:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }',
    '.bk-good > i { display: grid; place-items: center; aspect-ratio: 1; border-radius: var(--radius-sm); color: var(--color-accent-text); background: linear-gradient(160deg, var(--color-primary-50), var(--color-primary-200)); }',
    '.scene[data-mode="dark"] .bk-good > i { background: linear-gradient(160deg, var(--color-primary-900), var(--color-primary-700)); }',
    '.bk-good > i .dv-glyph { inline-size: 40%; block-size: 40%; }',
    '.bk-good > strong { font-size: 13px; line-height: 1.35; overflow-wrap: anywhere; }',
    '.bk-good > span { font-family: var(--font-numerals); font-weight: 700; color: var(--color-accent-text); }',
    '.bk-good > button { min-block-size: 30px; padding: 3px 10px; border: 1px solid var(--color-primary); border-radius: var(--radius-sm); background: none; color: var(--color-accent-text); font-size: 12.5px; font-weight: 700; }',
    '.bk-good > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); }',
    '.bk-empty { padding: 20px; text-align: center; color: var(--color-muted-text); }',
    '.bk-ssp { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(8.5rem, 100%), 1fr)); gap: 10px; inline-size: 100%; }',
    '.bk-ssp > div { display: grid; gap: 4px; font-family: var(--font-body); font-size: 12px; font-weight: 700; text-align: start; }',
    '.bk-ssp > div > i { aspect-ratio: 16 / 9; max-block-size: 110px; border-radius: 4px; background: linear-gradient(135deg, var(--color-warning), var(--color-danger)); }',
    '.bk-ssp > div:nth-child(2) > i { background: linear-gradient(135deg, var(--color-info), var(--color-secondary-600)); }',
    '.bk-ssp > div:nth-child(3) > i { background: linear-gradient(135deg, var(--color-success), var(--color-primary-600)); }',
    '.bk-chat { inset-block-end: 14px; inset-inline-start: 14px; display: flex; align-items: center; gap: 8px; padding-block: 8px; padding-inline: 10px 14px; border-radius: 999px; color: var(--color-on-primary); background: var(--color-primary); box-shadow: var(--shadow-lg); font-size: 12.5px; line-height: 1.25; }',
    '.bk-chat > .bk-words { display: grid; }',
    '.bk-chat small { font-size: 11px; opacity: 0.85; }',
    '.bk-chat .dv-glyph { inline-size: 22px; block-size: 22px; }',
    // The new tab page and the page that can't be reached.
    '.bk-start { display: grid; justify-items: center; align-content: start; gap: 18px; min-block-size: 100%; padding: 40px 20px; background: radial-gradient(60% 50% at 50% 0%, color-mix(in srgb, var(--color-primary) 12%, transparent), transparent 70%); }',
    '.bk-start > strong { font-family: var(--font-heading); font-size: 30px; color: var(--color-accent-text); }',
    '.bk-start-search { display: flex; align-items: center; gap: 8px; inline-size: min(32rem, 100%); min-block-size: 44px; padding-inline: 16px; border-radius: 999px; background: var(--color-background); border: 1px solid var(--color-border); box-shadow: var(--shadow-md); color: var(--color-muted-text); }',
    '.bk-start-search:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring), var(--shadow-md); }',
    '.bk-start-search .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.bk-start-search input { flex: 1; min-inline-size: 0; border: 0; background: none; color: var(--color-on-surface); font-size: 14px; outline: none; }',
    '.bk-tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }',
    '.bk-tile { display: grid; justify-items: center; gap: 6px; inline-size: 84px; padding: 8px 4px; border: 0; border-radius: 12px; background: none; font-size: 12px; transition: background-color 0.15s ease-out; }',
    '.bk-tile:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.bk-tile > .dv-fav { inline-size: 44px; block-size: 44px; border-radius: 12px; font-size: 18px; }',
    '.bk-tile > span:last-child { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.bk-since { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 10px; padding: 8px 14px; border-radius: 999px; font-size: 12.5px; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.bk-since .dv-glyph { inline-size: 16px; block-size: 16px; color: var(--color-primary); }',
    '.bk-since b { color: var(--color-on-surface); font-variant-numeric: tabular-nums; }',
    '.bk-none { display: grid; justify-items: start; gap: 10px; max-inline-size: 34rem; margin-inline: auto; padding: 60px 24px; }',
    '.bk-none > .dv-glyph { inline-size: 40px; block-size: 40px; color: var(--color-muted-text); }',
    '.bk-none > strong { font-family: var(--font-heading); font-size: 22px; }',
    '.bk-none > p { margin: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',

    // The dashboard.
    '.bk-dash { display: grid; grid-template-columns: 13rem minmax(0, 1fr); min-block-size: 100%; font-size: 13px; background: color-mix(in srgb, var(--color-surface) 55%, var(--color-background)); }',
    '.bk-d-nav { display: flex; flex-direction: column; gap: 2px; padding: 16px 10px; background: var(--color-background); border-inline-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.bk-d-brand { display: flex; align-items: center; gap: 10px; padding: 0 6px 14px; }',
    '.bk-d-brand > span:last-child { display: grid; min-inline-size: 0; line-height: 1.3; }',
    '.bk-d-brand strong { font-size: 15px; }',
    '.bk-d-brand small { display: flex; align-items: center; gap: 5px; font-size: 11px; color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.bk-d-brand small::before { content: ""; flex: none; inline-size: 7px; block-size: 7px; border-radius: 50%; background: var(--color-success); }',
    '.bk-d-brand small[data-paused="true"]::before { background: var(--color-warning); }',
    '.bk-d-links { display: grid; gap: 2px; }',
    '.bk-d-link { display: flex; align-items: center; gap: 9px; inline-size: 100%; min-block-size: 34px; padding: 4px 10px; border: 0; border-radius: 8px; background: none; text-align: start; color: var(--color-on-surface); font-size: 13px; transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.bk-d-link:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.bk-d-link[aria-current="page"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 13%, transparent); font-weight: 700; }',
    '.bk-d-link .dv-glyph { inline-size: 17px; block-size: 17px; }',
    '.bk-d-main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 16px; inline-size: 100%; max-inline-size: 58rem; padding: 22px 26px 60px; }',
    '.bk-d-main[data-enter="true"] { animation: bk-drop 0.25s ease-out; }',
    '.bk-d-main h2 { margin: 0; font-family: var(--font-heading); font-size: 22px; line-height: 1.25; }',
    '.bk-d-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }',
    '.bk-d-sub { margin: -8px 0 0; color: var(--color-muted-text); }',
    '.bk-panel { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; min-inline-size: 0; padding: 16px; border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.bk-panel > h3 { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin: 0; font-size: 14px; }',
    '.bk-panel > h3 > small { font-size: 12px; font-weight: 500; color: var(--color-muted-text); }',
    '.bk-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(9.5rem, 100%), 1fr)); gap: 10px; }',
    '.bk-kpi { display: grid; gap: 2px; min-inline-size: 0; padding: 14px; border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.bk-kpi > span { font-size: 12px; color: var(--color-muted-text); }',
    '.bk-kpi > strong { font-family: var(--font-numerals); font-size: 24px; line-height: 1.2; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.bk-kpi > small { font-size: 11.5px; color: var(--color-muted-text); }',
    '.bk-kpi > small > b { color: var(--color-success); font-variant-numeric: tabular-nums; }',
    '.bk-legend { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 12px; color: var(--color-muted-text); }',
    '.bk-legend > span { display: inline-flex; align-items: center; gap: 6px; }',
    '.bk-legend > span::before { content: ""; inline-size: 10px; block-size: 10px; border-radius: 3px; background: var(--color-primary); }',
    '.bk-legend > span:last-child::before { background: var(--color-secondary-300); }',
    '.scene[data-mode="dark"] .bk-legend > span:last-child::before { background: var(--color-secondary-600); }',
    '.bk-chart { min-inline-size: 0; }',
    '.bk-chart svg { display: block; inline-size: 100%; block-size: auto; overflow: visible; }',
    '.bk-chart text { font-family: var(--font-numerals); font-size: 12px; fill: var(--color-muted-text); }',
    '.bk-gl { stroke: color-mix(in srgb, var(--color-on-surface) 10%, transparent); stroke-width: 1; }',
    '.bk-ba { fill: var(--color-primary); }',
    '.bk-bt { fill: var(--color-secondary-300); }',
    '.scene[data-mode="dark"] .bk-bt { fill: var(--color-secondary-600); }',
    '.bk-hit { fill: transparent; }',
    '.bk-bar { cursor: pointer; outline: none; }',
    '.bk-bar .bk-ba, .bk-bar .bk-bt { transition: opacity 0.15s ease-out; }',
    '.bk-chart:hover .bk-bar:not(:hover) .bk-ba, .bk-chart:hover .bk-bar:not(:hover) .bk-bt { opacity: 0.6; }',
    '.bk-bar[aria-pressed="true"] .bk-hit { fill: color-mix(in srgb, var(--color-primary) 9%, transparent); }',
    '.bk-bar:focus-visible .bk-hit { stroke: var(--color-focus-ring); stroke-width: 3; }',
    '.bk-chart[data-enter="true"] .bk-ba, .bk-chart[data-enter="true"] .bk-bt { transform-box: fill-box; transform-origin: 50% 100%; animation: bk-grow 0.5s cubic-bezier(0.2, 0.8, 0.3, 1) both; }',
    '@keyframes bk-grow { from { transform: scaleY(0); } }',
    '.bk-dayline { margin: 0; font-size: 13px; overflow-wrap: anywhere; }',
    '.bk-dayline > b { font-variant-numeric: tabular-nums; }',
    '.bk-tops { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }',
    '.bk-tops > li { display: grid; grid-template-columns: minmax(0, 9rem) minmax(0, 1fr) auto; align-items: center; gap: 10px; font-size: 12.5px; }',
    '.bk-tops > li > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.bk-tops > li > i { display: block; block-size: 8px; border-radius: 4px; background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); overflow: hidden; }',
    '.bk-tops > li > i > b { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.bk-tops > li > span:last-child { font-variant-numeric: tabular-nums; color: var(--color-muted-text); }',
    '.bk-lists { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.bk-lists > li { display: flex; align-items: center; gap: 12px; padding: 12px 2px; }',
    '.bk-lists > li + li { border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.bk-lists > li > span { display: grid; flex: 1; min-inline-size: 0; gap: 1px; }',
    '.bk-lists > li > span > small { font-size: 12px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.bk-lists > li > span > small:last-child { font-size: 11.5px; font-variant-numeric: tabular-nums; }',
    '.bk-lists > li > span > small[data-fresh="true"] { color: var(--color-success); font-weight: 600; }',
    '.bk-sw { position: relative; flex: none; inline-size: 38px; block-size: 22px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 22%, transparent); transition: background-color 0.2s ease-out; }',
    '.bk-sw::after { content: ""; position: absolute; inset-block-start: 2px; inset-inline-start: 2px; inline-size: 18px; block-size: 18px; border-radius: 50%; background: var(--color-neutral-50); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); transition: translate 0.2s cubic-bezier(0.3, 0.7, 0.4, 1); }',
    '.bk-sw[aria-checked="true"] { background: var(--color-success); }',
    '.bk-sw[aria-checked="true"]::after { translate: 16px 0; }',
    '.scene[dir="rtl"] .bk-sw[aria-checked="true"]::after { translate: -16px 0; }',
    '.bk-progress { display: block; block-size: 6px; overflow: hidden; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.bk-progress > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); transition: inline-size 0.18s linear; }',
    '.bk-progline { display: grid; gap: 6px; font-size: 12px; color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.bk-form { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 6px 8px; }',
    '.bk-form > label { grid-column: 1 / -1; font-size: 12px; font-weight: 700; }',
    '.bk-form > .bk-err { grid-column: 1 / -1; margin: 0; }',
    '.bk-sites { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.bk-sites > li { display: flex; align-items: center; gap: 10px; padding: 8px 2px; }',
    '.bk-sites > li + li { border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.bk-sites > li[data-enter="true"] { animation: bk-drop 0.25s ease-out; }',
    '.bk-sites > li > .bk-words { display: grid; flex: 1; min-inline-size: 0; }',
    '.bk-sites bdi { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.bk-sites small { font-size: 11px; color: var(--color-accent-text); }',
    '.bk-code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 12.5px; }',
    '.bk-rules-in { min-block-size: 9.5rem; white-space: pre; overflow-wrap: normal; overflow-x: auto; }',
    '.bk-examples { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; font-size: 12px; color: var(--color-muted-text); }',
    '.bk-examples > li { display: flex; flex-wrap: wrap; gap: 2px 10px; }',
    '.bk-examples code { color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.bk-backs { display: grid; margin: 0; padding: 0; list-style: none; }',
    '.bk-backs > li { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; padding: 12px 2px; }',
    '.bk-backs > li + li { border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.bk-backs > li > .dv-glyph { inline-size: 20px; block-size: 20px; color: var(--color-accent-text); }',
    '.bk-backs > li > .bk-words { display: grid; flex: 1 1 12rem; min-inline-size: 0; }',
    '.bk-backs small { font-size: 12px; color: var(--color-muted-text); }',
    '.bk-about { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }',
    '.bk-about > .bk-logo { inline-size: 56px; block-size: 56px; border-radius: 16px; }',
    '.bk-about > .bk-logo .dv-glyph { inline-size: 34px; block-size: 34px; }',
    '.bk-about > .bk-words { display: grid; flex: 1 1 12rem; min-inline-size: 0; }',
    '.bk-about strong { font-size: 18px; }',
    '.bk-about small { color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.bk-promises { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }',
    '.bk-promises > li { display: flex; align-items: center; gap: 8px; }',
    '.bk-promises .dv-glyph { inline-size: 16px; block-size: 16px; color: var(--color-success); }',
    '.bk-status { font-size: 12.5px; color: var(--color-muted-text); }',
    '.bk-status[data-ok="true"] { color: var(--color-success); font-weight: 600; }',
    // The question over the dashboard.
    '.bk-dim { position: absolute; z-index: 30; inset: 0; display: grid; place-items: center; padding: 14px; background: color-mix(in srgb, var(--color-neutral-950) 35%, transparent); }',
    '.bk-dim[data-enter="true"] { animation: bk-fade 0.2s ease-out; }',
    '.bk-dialog { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; gap: 12px; inline-size: min(26rem, 100%); max-block-size: 100%; overflow-y: auto; padding: 20px; border-radius: 16px; background: var(--color-background); box-shadow: 0 24px 60px -12px color-mix(in srgb, var(--color-neutral-950) 50%, transparent); font-size: 13px; }',
    '.bk-dim[data-enter="true"] .bk-dialog { animation: bk-pop 0.25s cubic-bezier(0.3, 0.8, 0.4, 1.15); }',
    '.bk-dialog > h2 { margin: 0; font-family: var(--font-heading); font-size: 17px; }',
    '.bk-dialog > p { margin: 0; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.bk-dialog .bk-foot2 { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }',
    '.bk-files { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }',
    '.bk-files .bk-radio { padding: 7px 10px; border-radius: 8px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.bk-files .bk-radio:has(input:checked) { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 7%, transparent); }',
    '.bk-files bdi { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.bk-warn { margin: 0; padding: 8px 10px; border-radius: 8px; font-size: 12px; background: color-mix(in srgb, var(--color-warning) 14%, var(--color-background)); }',

    // Narrower windows: the sidebars go under, the grids take fewer columns.
    '@container scene (max-width: 52rem) {',
    '  .bk-n-grid { grid-template-columns: minmax(0, 1fr); }',
    '  .bk-n-side { grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr)); }',
    '  .bk-dash { grid-template-columns: minmax(0, 1fr); }',
    '  .bk-d-nav { padding: 10px 10px 8px; border-inline-end: 0; border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '  .bk-d-brand { padding-block-end: 8px; }',
    '  .bk-d-links { display: flex; flex-wrap: wrap; gap: 4px; }',
    '  .bk-d-link { inline-size: auto; min-block-size: 30px; padding: 3px 10px; }',
    '  .bk-d-main { padding: 16px 16px 50px; }',
    '}',
    '@container scene (max-width: 34rem) {',
    '  .bk-site { padding-inline: 14px; }',
    '  .bk-n-title, .bk-r-main > h2 { font-size: 22px; }',
    '  .bk-n-logo { font-size: 24px; }',
    '  .bk-n-head { grid-template-columns: minmax(0, 1fr); }',
    '  .bk-n-date { display: none; }',
    '  .bk-n-article > p, .bk-r-main > p { font-size: 14px; }',
    '  .bk-count > strong { font-size: 17px; }',
    '  .bk-power { inline-size: 50px; block-size: 50px; }',
    '  .bk-d-link .dv-glyph { display: none; }',
    '  .bk-tops > li { grid-template-columns: minmax(0, 1fr) auto; }',
    '  .bk-tops > li > i { grid-column: 1 / -1; grid-row: 2; }',
    '  .bk-chart text { font-size: 15px; }',
    '  .bk-hero { padding: 18px 16px; }',
    '  .bk-hero > strong { font-size: 21px; }',
    '  .bk-goods { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }',
    '  .bk-sticky .bk-ad-in { grid-auto-flow: row; padding: 6px 26px; gap: 4px; }',
    '  .bk-corner { inline-size: min(13rem, calc(100% - 24px)); }',
    '  .bk-start { padding: 26px 14px; }',
    '  .bk-modal > strong { font-size: 17px; }',
    '}'
  ].join('\n');

  // data-k → its node in the latest drawing (handlers of an older drawing reach the new nodes through it).
  var made = {};
  var deskNode = null; // the latest drawing's desktop (the kit's own keys are found in it)
  var pending = false; // a click closed a popup without drawing anything yet
  var ticking = false; // the pause's countdown has its next second booked
  // What each state had on screen in its previous drawing (only what changes animates).
  var memo = typeof WeakMap === 'function' ? new WeakMap() : null;

  function newTab(id, page) {
    return { id: id, hist: [page], at: 0, shut: {} };
  }

  // The first state. A tab: its pages (hist, at) and what was closed on the page in front (shut: an ad, the pop-up,
  // the cookie banner). sum: what this visit's page loads blocked (added to the totals and to today). The kits keep
  // their own keys in this object too (the device frames' dv…; the extension kit's xt…: xtPop the popup, xtView its
  // view, xtOpened, xtPin, xtMenu the extensions menu, xtCtx the right-click menu, xtSide the side panel).
  function start() {
    var sum = { ads: 0, trackers: 0, annoy: 0 };
    Object.keys(SITES).forEach(function (id) {
      var s = SITES[id];
      sum.ads += s.ads.length;
      s.trackers.forEach(function (t) {
        sum.trackers += t[1];
      });
      sum.annoy += s.social ? 3 : 2;
    });
    return {
      tabs: [newTab(1, 'news'), newTab(2, 'recipes'), newTab(3, 'shop')],
      active: 1,
      nextTab: 4,
      closed: [],
      installed: true,
      popView: 'main',
      scope: 'page',
      openCo: '',
      ctxPick: '',
      allowed: ALLOWED.slice(),
      allowCo: [],
      quick: { popups: true, social: true },
      lists: JSON.parse(JSON.stringify(LIST_DEFAULTS)),
      fresh: false,
      update: -1,
      pauseUntil: 0,
      picking: false,
      rules: RULES.slice(),
      draft: null,
      draftBad: 0,
      trace: true,
      sum: sum,
      report: { kind: -1, text: '', url: true, bad: false, step: '', no: 0 },
      section: 'overview',
      day: 6,
      chart: 0,
      siteIn: '',
      siteBad: -1,
      dialog: null,
      about: '',
      toast: null,
      tick: 0,
      loading: 0,
      lt: 0,
      urlDraft: null,
      cart: [],
      cartOpen: false,
      shopQ: '',
      startQ: '',
      liked: false,
      copied: false,
      ticks: [],
      subscribed: [],
      justAdded: '',
      navAt: 3
    };
  }

  function fill(s, values) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, key) {
      return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : '';
    });
  }

  function glyph(name, cls) {
    var paths = GLYPHS[name];
    if (!paths) return H.devices ? H.devices.glyph(name, cls) : document.createElement('span');
    var NS = 'http://www.w3.org/2000/svg';
    var span = document.createElement('span');
    span.className = 'dv-glyph' + (cls ? ' ' + cls : '');
    span.setAttribute('aria-hidden', 'true');
    if (MIRROR[name]) span.setAttribute('data-mirror', 'true');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    paths.forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      var c = d.charAt(0);
      var solid = c === '*';
      var mark = c === '#';
      p.setAttribute('d', solid || mark ? d.slice(1) : d);
      if (solid) p.setAttribute('fill', 'currentColor');
      else {
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', 'currentColor');
        p.setAttribute('stroke-width', '1.8');
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
      }
      if (mark) p.setAttribute('class', 'bk-mark');
      svg.appendChild(p);
    });
    span.appendChild(svg);
    return span;
  }

  function stillMotion() {
    try {
      return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function normHost(v) {
    return String(v || '')
      .trim()
      .toLowerCase()
      .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
      .replace(/^www\./, '')
      .split(/[/?#:]/)[0];
  }
  function validHost(h) {
    return /^(?=.{3,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(h);
  }
  function validRule(line) {
    if (/^!/.test(line)) return true;
    if (/^(?:[a-z0-9.-]+(?:,[a-z0-9.-]+)*)?#[@?]?#\S.*$/i.test(line)) return true;
    return /^(?:@@)?\|\|[a-z0-9.*-]+\.[a-z0-9.*-]+\^?(?:\$[a-z0-9,=~_-]+)?$/i.test(line);
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    var I = T.items;
    var X = T.ext;
    var ext = ctx.ext;
    var SH = ext.shell;
    var PG = ext.pages;
    made = {};
    pending = false;
    var prev = (memo && memo.get(S)) || {};
    var now = {};
    if (memo) memo.set(S, now);

    if (!S.tabs.length) S.tabs.push(newTab(S.nextTab++, 'start'));
    var tab = tabById(S.active);
    if (!tab) {
      tab = S.tabs[0];
      S.active = tab.id;
    }
    var pageId = tab.hist[tab.at];
    var site = SITES[pageId] || null;
    // A pause that ran out: protection is back on every site.
    if (S.pauseUntil && S.pauseUntil <= Date.now()) {
      S.pauseUntil = 0;
      quietToast('resumed', {});
      loaded(pageId);
    }
    var isPaused = pausedNow();
    var C = counts(pageId);
    var badgeN = C.ads + C.trackers;
    now.page = tab.id + ':' + tab.at + ':' + pageId;
    // A popup that closed (Esc, a click outside, the kit's keys) opens again on its first view.
    if (!S.xtPop && S.popView !== 'main') S.popView = 'main';

    /* ------------------------------------------------------------ helpers */

    function entering(name, on) {
      if (on) now[name] = true;
      return !!on && !prev[name] && ctx.live;
    }
    function k(node, name) {
      node.setAttribute('data-k', name);
      made[name] = node;
      return node;
    }
    // Focus the first of these keys that is on screen in the latest drawing (the kit's keys too).
    function focusK() {
      for (var i = 0; i < arguments.length; i++) {
        var name = arguments[i];
        if (!name) continue;
        var n = made[name];
        if (!n || !n.isConnected) n = deskNode && deskNode.querySelector('[data-k="' + name + '"]');
        if (n && n.isConnected && n.getClientRects().length && !n.disabled) {
          n.focus({ preventScroll: true });
          return true;
        }
      }
      return false;
    }
    function setThen(patch) {
      ctx.set(patch);
      focusK.apply(null, Array.prototype.slice.call(arguments, 1));
    }
    function key(tag, cls, text, name) {
      var b = el(tag || 'button', cls, text);
      if (b.tagName === 'BUTTON') b.type = 'button';
      if (name) k(b, name);
      return b;
    }
    function ikey(g, label, name, fn) {
      var b = key('button', 'bk-ikey', null, name);
      b.setAttribute('aria-label', label);
      b.title = label;
      b.appendChild(glyph(g));
      if (fn) b.addEventListener('click', fn);
      return b;
    }
    function button(label, name, fn) {
      var b = ctx.button(label);
      if (b.tagName === 'BUTTON') b.type = 'button';
      k(b, name);
      if (fn) b.addEventListener('click', fn);
      return b;
    }
    function plural(forms, n) {
      var cat = 'zero';
      if (n !== 0) {
        cat = 'other';
        try {
          cat = new Intl.PluralRules(ctx.lang).select(n);
        } catch (e) {
          /* an old browser: the general form */
        }
      }
      return fill(forms[cat] || forms.other, { n: ctx.num(n) });
    }
    // A line of text with values in it; a value {ltr: …} (an address, a file name) goes in its own <bdi>.
    function rich(tag, cls, tpl, values) {
      var node = el(tag, cls);
      String(tpl)
        .split(/(\{[a-z]+\})/)
        .forEach(function (part) {
          var m = /^\{([a-z]+)\}$/.exec(part);
          if (!m) {
            if (part) node.appendChild(document.createTextNode(part));
            return;
          }
          var v = values[m[1]];
          if (v && typeof v === 'object') {
            var b = el('bdi', null, v.ltr);
            b.setAttribute('dir', 'ltr');
            node.appendChild(b);
          } else node.appendChild(document.createTextNode(v == null ? '' : String(v)));
        });
      return node;
    }
    function bdi(text, cls) {
      var b = el('bdi', cls, text);
      b.setAttribute('dir', 'ltr');
      return b;
    }
    function pct(n) {
      return ctx.num(n, { style: 'percent', maximumFractionDigits: 0 });
    }
    function money(n) {
      return fill(T.shop.price, { n: ctx.num(n) });
    }
    function clockText(ms) {
      var s = Math.max(0, Math.ceil(ms / 1000));
      var two = { minimumIntegerDigits: 2, useGrouping: false };
      return ctx.num(Math.floor(s / 60), two) + ':' + ctx.num(s % 60, two);
    }
    function remaining() {
      return clockText(S.pauseUntil - Date.now());
    }
    // A number that counts up to its value (from where it was), unless motion is reduced.
    function countUp(node, from, to) {
      if (!ctx.live || from === to || stillMotion() || typeof root.requestAnimationFrame !== 'function') return;
      var t0 = null;
      node.textContent = ctx.num(from);
      function step(ts) {
        if (!node.isConnected) return;
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / 450);
        var e = 1 - Math.pow(1 - p, 3);
        node.textContent = ctx.num(Math.round(from + (to - from) * e));
        if (p < 1) root.requestAnimationFrame(step);
      }
      root.requestAnimationFrame(step);
    }

    /* ------------------------------------------------------------ the state */

    function tabById(id) {
      for (var i = 0; i < S.tabs.length; i++) if (S.tabs[i].id === id) return S.tabs[i];
      return null;
    }
    function pageOf(t) {
      return t.hist[t.at];
    }
    function hostOf(p) {
      return SITES[p] ? SITES[p].host : p.indexOf('x:') === 0 ? p.slice(2) : '';
    }
    function titleOf(p) {
      if (T.sites[p]) return T.sites[p][1];
      return hostOf(p) || T.sites.none[1];
    }
    function letterOf(p) {
      if (p === 'start') return '';
      return (T.sites[p] || T.sites.none)[0].charAt(0);
    }
    function toneOf(p) {
      return SITES[p] ? SITES[p].tone : p === 'dash' || p === 'welcome' || p === 'bye' ? 'primary' : 'neutral';
    }
    function urlOf(p) {
      if (SITES[p]) return SITES[p].host + SITES[p].path;
      if (p === 'dash') return 'extension://hajib/dashboard';
      if (p === 'welcome') return 'extension://hajib/welcome';
      if (p === 'bye') return 'hajib.example/goodbye';
      if (p === 'start') return '';
      return hostOf(p);
    }
    function fav(p) {
      var f = el('span', 'dv-fav', letterOf(p) || T.sites.start[0].charAt(0));
      f.setAttribute('aria-hidden', 'true');
      f.setAttribute('data-tone', toneOf(p));
      return f;
    }
    function pausedNow() {
      return S.pauseUntil > Date.now();
    }
    function siteOn(s) {
      return !!s && S.installed && !pausedNow() && S.allowed.indexOf(s.host) === -1;
    }
    // What the extension blocks on a page now.
    function counts(p) {
      var s = SITES[p];
      var r = { ads: 0, trackers: 0, annoy: 0, found: 0, on: false, blockAds: false };
      if (!s) return r;
      r.on = siteOn(s);
      r.blockAds = r.on && (S.lists.ads || S.lists.arabic);
      if (r.blockAds) r.ads = s.ads.length;
      s.trackers.forEach(function (t) {
        r.found += t[1];
        if (r.on && S.lists.trackers && S.allowCo.indexOf(t[0]) === -1) r.trackers += t[1];
      });
      if (r.on) {
        if (S.quick.popups) r.annoy++;
        if (S.lists.cookies) r.annoy++;
        if (s.social && S.quick.social) r.annoy++;
      }
      return r;
    }
    // A page loads: what it blocks adds to the totals.
    function loaded(p) {
      var c = counts(p);
      S.sum.ads += c.ads;
      S.sum.trackers += c.trackers;
      S.sum.annoy += c.annoy;
    }
    function hidden(pid) {
      return C.on && !!site && S.rules.indexOf(site.host + '##' + SELECTORS[pid]) !== -1;
    }

    /* ------------------------------------------------------------ what the user does */

    function quietToast(m, o) {
      o = o || {};
      S.tick++;
      var t = S.tick;
      S.toast = { m: m, t: t, v: o.v || {}, undo: o.undo || null, icon: o.icon || '' };
      ctx.later(o.undo ? 6000 : 3500, function (s) {
        if (s.toast && s.toast.t === t) s.toast = null;
      });
    }
    // A notification; then the focus goes to the first of the keys named after o that is on screen.
    function toast(m, o) {
      quietToast(m, o);
      setThen.apply(null, [{}].concat(Array.prototype.slice.call(arguments, 2)));
    }
    function undoToast() {
      var u = S.toast && S.toast.undo;
      if (!u) return;
      if (u.kind === 'rule') {
        S.rules = S.rules.filter(function (r) {
          return r !== u.rule;
        });
        S.draft = null;
        S.draftBad = 0;
      } else if (u.kind === 'site') {
        if (S.allowed.indexOf(u.s) === -1) S.allowed.splice(Math.min(u.at, S.allowed.length), 0, u.s);
      } else if (u.kind === 'reset') {
        var o = JSON.parse(u.snap);
        Object.keys(o).forEach(function (key2) {
          S[key2] = o[key2];
        });
      }
      S.toast = null;
      setThen({}, u.focus, 'xt-action', 'dv-puzzle');
    }
    function leaving() {
      S.xtPop = false;
      S.xtMenu = false;
      S.xtCtx = null;
      S.xtTyped = null;
      S.picking = false;
      S.cartOpen = false;
      S.urlDraft = null;
    }
    function go(p, focus) {
      tab.hist = tab.hist.slice(0, tab.at + 1).concat([p]);
      tab.at = tab.hist.length - 1;
      tab.shut = {};
      tab.play = false;
      leaving();
      loaded(p);
      setThen({}, focus || 'scroll');
    }
    function step(d) {
      var to = tab.at + d;
      if (to < 0 || to >= tab.hist.length) return;
      tab.at = to;
      tab.shut = {};
      tab.play = false;
      leaving();
      loaded(pageOf(tab));
      setThen({}, d < 0 ? 'dv-back' : 'dv-forward', 'scroll');
    }
    function reload() {
      tab.shut = {};
      tab.play = false;
      leaving();
      S.loading = tab.id;
      S.lt++;
      var lt = S.lt;
      loaded(pageId);
      setThen({}, 'scroll');
      ctx.later(520, function (s) {
        if (s.lt === lt) s.loading = 0;
      });
      if (!ctx.live) S.loading = 0;
    }
    function goUrl(v) {
      var raw = String(v || '').trim();
      if (!raw) return;
      var host = normHost(raw);
      var p = '';
      if (/^extension:\/\/hajib/i.test(raw)) p = 'dash';
      Object.keys(SITES).forEach(function (id) {
        if (host === SITES[id].host) p = id;
      });
      if (!p) p = 'x:' + (validHost(host) ? host : raw).slice(0, 80);
      go(p);
    }
    function openTab(p, focus) {
      var t = newTab(S.nextTab++, p || 'start');
      S.tabs.push(t);
      S.active = t.id;
      leaving();
      if (p) loaded(p);
      setThen({}, focus || (p ? 'scroll' : 'start-q'), 'dv-url');
    }
    function closeTab(id) {
      var i = -1;
      S.tabs.forEach(function (t, j) {
        if (t.id === id) i = j;
      });
      if (i === -1) return;
      S.closed.push(S.tabs[i]);
      S.tabs.splice(i, 1);
      if (!S.tabs.length) S.tabs.push(newTab(S.nextTab++, 'start'));
      if (S.active === id) S.active = S.tabs[Math.max(0, i - 1)].id;
      leaving();
      setThen({}, 'dv-tab-' + S.active);
    }
    function reopen() {
      var t = S.closed.pop();
      if (!t) return;
      S.tabs.push(t);
      S.active = t.id;
      leaving();
      toast('reopened', {}, 'dv-tab-' + t.id);
    }
    function showTab(id) {
      if (id === S.active) return;
      S.active = id;
      leaving();
      setThen({}, 'dv-tab-' + id);
    }
    function nextTab(d) {
      if (S.tabs.length < 2) return;
      var i = S.tabs.indexOf(tab);
      showTab(S.tabs[(i + d + S.tabs.length) % S.tabs.length].id);
    }
    function openDash(section, focus) {
      if (!S.installed) return;
      var t = null;
      S.tabs.forEach(function (x) {
        if (pageOf(x) === 'dash') t = x;
      });
      if (!t) {
        t = newTab(S.nextTab++, 'dash');
        S.tabs.push(t);
      }
      S.active = t.id;
      if (section) S.section = section;
      leaving();
      setThen({}, focus || 'sec-' + S.section);
    }
    function toggleSite() {
      if (!site) return;
      if (pausedNow()) return resume();
      var i = S.allowed.indexOf(site.host);
      if (i === -1) {
        S.allowed.push(site.host);
        toast('siteOff', { v: { s: site.host } }, 'pow');
      } else {
        S.allowed.splice(i, 1);
        loaded(pageId);
        toast('siteOn', { v: { s: site.host } }, 'pow');
      }
    }
    function pause() {
      S.pauseUntil = Date.now() + PAUSE_MIN * 60000;
      toast('paused', { v: { m: PAUSE_MIN }, icon: 'pause' }, 'pause');
    }
    function resume() {
      S.pauseUntil = 0;
      loaded(pageId);
      toast('resumed', {}, 'pause', 'pow');
    }
    function allowCo(co) {
      var i = S.allowCo.indexOf(co);
      if (i === -1) {
        S.allowCo.push(co);
        toast('coOn', { v: { c: co } }, 'allow-' + co);
      } else {
        S.allowCo.splice(i, 1);
        toast('coOff', { v: { c: co } }, 'allow-' + co);
      }
    }
    function startPick() {
      if (!site || !C.on) return;
      setThen({ xtPop: false, xtMenu: false, xtCtx: null, picking: true }, 'pick-cancel');
    }
    function cancelPick() {
      setThen({ picking: false }, 'xt-action', 'dv-puzzle');
    }
    function hideEl(pid) {
      var rule = site.host + '##' + SELECTORS[pid];
      if (S.rules.indexOf(rule) === -1) S.rules.push(rule);
      S.draft = null;
      S.draftBad = 0;
      S.picking = false;
      toast('hidden', { undo: { kind: 'rule', rule: rule, focus: 'xt-action' }, icon: 'pick' }, 'toast-undo');
    }
    function openReport() {
      if (!site || !S.installed) return;
      if (S.report.step === 'sent') S.report = { kind: -1, text: '', url: true, bad: false, step: '', no: 0 };
      // The report is a sheet over the popup's view: the only view (tabs) or the tools (single, list).
      var at = SH.layout === 'tabs' ? '' : 'tools';
      setThen(
        { xtPop: true, xtOpened: true, xtView: at, xtMenu: false, xtCtx: null, popView: 'report', picking: false },
        'rep-back'
      );
    }
    // Removed from the extensions menu (the kit asks first): its pages close, the goodbye page opens (ext-pages
    // uninstall), the ads come back everywhere.
    function removeExt() {
      S.installed = false;
      S.dialog = null;
      leaving();
      S.tabs = S.tabs.filter(function (t) {
        return pageOf(t) !== 'dash' && pageOf(t) !== 'welcome';
      });
      if (PG.uninstall !== 'none') {
        var t = newTab(S.nextTab++, 'bye');
        S.tabs.push(t);
        S.active = t.id;
        setThen({}, 'xt-bye-again', 'scroll');
        return;
      }
      if (!S.tabs.length) S.tabs.push(newTab(S.nextTab++, 'start'));
      if (!tabById(S.active)) S.active = S.tabs[S.tabs.length - 1].id;
      toast('gone', {}, 'dv-puzzle');
    }
    // Installed again (the permissions explained, then the browser's dialog): the welcome page (ext-pages welcome),
    // or straight back with the shield pinned.
    function reinstalled() {
      S.installed = true;
      S.xtOpened = false;
      leaving();
      if (PG.welcome !== 'none') {
        S.xtPin = false;
        var t = newTab(S.nextTab++, 'welcome');
        S.tabs.push(t);
        S.active = t.id;
        setThen({}, 'xt-step-pin', 'xt-step-try', 'scroll');
        return;
      }
      S.xtPin = true;
      toast('back', {}, 'xt-action');
    }
    function closeDialog() {
      var from = S.dialog && S.dialog.from;
      setThen({ dialog: null }, from);
    }

    /* ------------------------------------------------------------ the extension's key */

    // The kit's key (ext.action, drawn by ext.browser while pinned): the shield (crossed out where protection is off),
    // its badge the count of what was blocked on the page in front (0 on a site where nothing is blocked); the kit's
    // rings until the popup is opened once (nothing covers the page).
    var keyOn = site ? C.on : !isPaused;
    if (site) {
      now.badge = tab.id + ':' + badgeN;
    }
    ext.use({
      name: T.name,
      icon: 'shield',
      version: VERSION,
      installed: S.installed,
      badge: site ? badgeN : 0,
      badgeZero: !!site,
      mark: function () {
        return glyph(keyOn ? 'shield' : 'shieldOff', 'bk-shield');
      },
      // The dashboard is the options page; on «side-panel» the settings are in the browser's side panel.
      onOptions:
        SH.settings === 'side-panel'
          ? null
          : function () {
              openDash('lists');
            },
      onRemove: removeExt
    });
    var keyLabel = site ? fill(C.on ? T.keyLabel : T.keyOff, { e: T.name, n: ctx.num(badgeN) }) : T.name;

    /* ------------------------------------------------------------ the popup */

    var popEnter = entering('pop', !!S.popup);

    function popupNode() {
      var P = T.pop;
      // Its head: the shield's mark (glyph: today's tile; the other icon looks: the kit's), the name and what it does,
      // the dashboard's key; no close key (Esc and a click outside close it).
      var logo;
      if (SH.icon === 'glyph') {
        logo = el('span', 'bk-logo');
        logo.appendChild(glyph('shield'));
      } else logo = ext.tile('xt-tile--head');
      var names = el('span');
      var title = el('strong', null, T.name);
      title.id = 'bk-pop-title';
      names.appendChild(title);
      names.appendChild(el('small', null, T.tagline));
      var head = document.createDocumentFragment();
      head.appendChild(logo);
      head.appendChild(names);
      var dash = ikey('gauge', P.dash, 'pop-dash', function () {
        openDash();
      });
      // A view's body straight in the panel; the report sheet takes the place of the view that has its key.
      function part(fn, report) {
        return function () {
          var f = document.createDocumentFragment();
          if (report && S.popView === 'report' && site) reportView(f);
          else fn(f);
          return f;
        };
      }
      // tabs: one long view (today's); single and list: this site, the quick options, the tools.
      var views =
        SH.layout === 'tabs'
          ? [{ id: 'main', label: T.name, icon: 'check', body: part(mainView, true) }]
          : [
              {
                id: 'site',
                label: X.views[0],
                icon: 'check',
                summary: site ? fill(X.sums[0], { n: ctx.num(badgeN) }) : P.noSite[0],
                body: part(siteView)
              },
              { id: 'quick', label: X.views[1], icon: 'settings', summary: X.sums[1], body: part(quick) },
              { id: 'tools', label: X.views[2], icon: 'menu', summary: X.sums[2], body: part(actions, true) }
            ];
      var foot = el('footer', 'bk-pop-foot');
      foot.appendChild(glyph('lock'));
      foot.appendChild(el('span', null, P.local));
      foot.appendChild(bdi('v' + VERSION));
      var pop = ext.popup(views, {
        title: head,
        keys: [dash],
        close: false,
        settings: SH.settings !== 'options',
        after: SH.popup === 'compact' ? [] : [foot]
      });
      pop.classList.add('bk-pop');
      pop.setAttribute('data-k', 'popup');
      var top = pop.querySelector('.xt-pop-head');
      if (top) top.classList.add('bk-pop-head');
      var body = pop.querySelector('.xt-ppanel');
      if (body) {
        body.classList.add('bk-pop-body');
        body.setAttribute('data-scroll', 'pop-' + (S.popView === 'report' ? 'report' : S.xtView || 'main'));
      }
      // Esc on the report sheet goes back to the view (the kit's Esc closes the popup).
      pop.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented || S.popView !== 'report') return;
        e.preventDefault();
        setThen({ popView: 'main' }, 'act-report');
      });
      return pop;
    }

    function mainView(body) {
      siteView(body);
      quick(body);
      actions(body);
    }
    // This site: its big key (ext-pages siteToggle popup, both; on «options» the switch is the dashboard's allowed
    // sites), the pause, the counters, the trackers.
    function siteView(body) {
      var P = T.pop;
      if (site) {
        var here = el('section', 'bk-here');
        here.setAttribute('data-on', String(C.on));
        here.setAttribute('aria-labelledby', 'bk-state');
        var host = el('span', 'bk-host');
        host.appendChild(fav(pageId));
        host.appendChild(bdi(site.host));
        here.appendChild(host);
        var state = el('strong', 'bk-state', isPaused ? P.paused : C.on ? P.on : P.off);
        state.id = 'bk-state';
        here.appendChild(state);
        here.appendChild(
          isPaused
            ? rich('span', 'bk-state-sub', P.pausedSub, { t: remaining() })
            : el('span', 'bk-state-sub', C.on ? P.onSub : P.offSub)
        );
        if (PG.siteToggle === 'options') {
          here.setAttribute('data-switch', 'options');
          here.appendChild(el('span', 'bk-state-sub', X.siteNote));
          var opts = key('button', 'bk-link', X.siteKey, 'site-opts');
          opts.addEventListener('click', function () {
            openDash('allowed', 'allow-in');
          });
          here.appendChild(opts);
        } else {
          var pow = key('button', 'bk-power', null, 'pow');
          pow.setAttribute('aria-pressed', String(C.on));
          pow.setAttribute('aria-label', fill(P.power, { s: site.host }));
          pow.title = pow.getAttribute('aria-label');
          pow.appendChild(glyph('power'));
          pow.addEventListener('click', toggleSite);
          here.appendChild(pow);
        }
        body.appendChild(here);
      } else {
        var none = el('div', 'bk-nosite');
        none.appendChild(glyph('info'));
        none.appendChild(el('strong', null, P.noSite[0]));
        none.appendChild(el('span', null, P.noSite[1]));
        body.appendChild(none);
      }
      if (isPaused) {
        var row = el('div', 'bk-paused');
        row.setAttribute('role', 'status');
        var left = el('span');
        left.appendChild(el('span', null, P.paused + ' · '));
        left.appendChild(el('span', 'bk-time', remaining()));
        row.appendChild(left);
        var res = key('button', 'bk-push', P.resume, 'resume');
        res.addEventListener('click', resume);
        row.appendChild(res);
        body.appendChild(row);
      }
      counters(body);
      if (site) trackers(body);
    }

    function counters(body) {
      var P = T.pop;
      var scope = site ? S.scope : 'all';
      if (site) {
        var seg = el('div', 'bk-seg');
        seg.setAttribute('role', 'group');
        seg.setAttribute('aria-label', P.scopeLabel);
        ['page', 'all'].forEach(function (sc, i) {
          var b = key('button', null, P.scope[i], 'scope-' + sc);
          b.setAttribute('aria-pressed', String(S.scope === sc));
          b.addEventListener('click', function () {
            setThen({ scope: sc }, 'scope-' + sc);
          });
          seg.appendChild(b);
        });
        body.appendChild(seg);
      } else body.appendChild(el('h3', 'bk-h3', P.scope[1]));
      var vals =
        scope === 'all'
          ? [TOTAL[0] + S.sum.ads, TOTAL[1] + S.sum.trackers, TOTAL[2] + S.sum.annoy]
          : [C.ads, C.trackers, C.annoy];
      var grid = el('div', 'bk-counts');
      grid.setAttribute('aria-live', 'polite');
      now.scope = scope + ':' + tab.id;
      vals.forEach(function (v, i) {
        var c = el('div', 'bk-count');
        var n = el('strong', null, ctx.num(v));
        c.appendChild(n);
        c.appendChild(el('span', null, P.counts[i]));
        grid.appendChild(c);
        now['cnt' + i] = v;
        var from = popEnter || prev.scope !== now.scope ? 0 : prev['cnt' + i];
        if (typeof from === 'number') countUp(n, from, v);
      });
      body.appendChild(grid);
    }

    function trackers(body) {
      var P = T.pop;
      var head = el('h3', 'bk-h3');
      head.appendChild(el('span', null, P.trackers));
      head.appendChild(el('span', null, fill(P.found, { n: ctx.num(C.trackers), m: ctx.num(C.found) })));
      body.appendChild(head);
      if (!C.on) body.appendChild(el('p', 'bk-note', P.trackersOff));
      var ul = el('ul', 'bk-cos');
      site.trackers.forEach(function (t) {
        var co = t[0];
        var n = t[1];
        var allowed = S.allowCo.indexOf(co) !== -1;
        var blocked = C.on && S.lists.trackers && !allowed;
        var open = S.openCo === co;
        var li = el('li');
        var row = el('div', 'bk-co');
        var kb = key('button', 'bk-co-key', null, 'co-' + co);
        kb.setAttribute('aria-expanded', String(open));
        if (open) kb.setAttribute('aria-controls', 'bk-dom-' + co);
        kb.appendChild(glyph('chevron', 'bk-chev'));
        var names = el('span');
        names.appendChild(el('strong', null, T.companies[co][0]));
        names.appendChild(el('small', null, T.companies[co][1]));
        kb.appendChild(names);
        kb.addEventListener('click', function () {
          setThen({ openCo: open ? '' : co }, 'co-' + co);
        });
        row.appendChild(kb);
        var pill = el('span', 'bk-pill', ctx.num(n));
        pill.setAttribute('data-state', blocked ? 'blocked' : 'loaded');
        row.appendChild(pill);
        var al = key('button', 'bk-allow', null, 'allow-' + co);
        if (allowed) al.appendChild(glyph('check'));
        al.appendChild(el('span', null, P.allow));
        al.setAttribute('aria-pressed', String(allowed));
        al.setAttribute('aria-label', fill(P.allowFor, { c: T.companies[co][0] }));
        al.disabled = !C.on;
        al.addEventListener('click', function () {
          allowCo(co);
        });
        row.appendChild(al);
        li.appendChild(row);
        if (open) {
          var dl = el('ul', 'bk-domains');
          dl.id = 'bk-dom-' + co;
          dl.setAttribute('data-state', blocked ? 'blocked' : 'loaded');
          if (entering('dom-' + co, true)) dl.setAttribute('data-enter', 'true');
          DOMAINS[co].slice(0, n).forEach(function (d) {
            var di = el('li');
            di.appendChild(bdi(d));
            dl.appendChild(di);
          });
          li.appendChild(dl);
        }
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    function quick(body) {
      var P = T.pop;
      var head = el('h3', 'bk-h3', P.quick);
      head.id = 'bk-quick';
      body.appendChild(head);
      var list = el('ul', 'bk-quick');
      list.setAttribute('aria-labelledby', 'bk-quick');
      [
        ['cookies', S.lists.cookies],
        ['popups', S.quick.popups],
        ['social', S.quick.social]
      ].forEach(function (d, i) {
        var li = el('li');
        var b = key('button', 'bk-toggle', null, 'q-' + d[0]);
        b.setAttribute('role', 'switch');
        b.setAttribute('aria-checked', String(!!d[1]));
        var words = el('span');
        words.appendChild(el('span', null, P.quicks[i][0]));
        words.appendChild(el('small', null, P.quicks[i][1]));
        b.appendChild(words);
        b.appendChild(el('span', 'bk-switch'));
        b.addEventListener('click', function () {
          if (d[0] === 'cookies') S.lists.cookies = !S.lists.cookies;
          else S.quick[d[0]] = !S.quick[d[0]];
          setThen({}, 'q-' + d[0]);
        });
        li.appendChild(b);
        list.appendChild(li);
      });
      body.appendChild(list);
    }

    function actions(body) {
      var P = T.pop;
      var box = el('div', 'bk-actions');
      function act(name, g, label, fn, disabled) {
        var b = key('button', 'bk-act', null, name);
        b.appendChild(glyph(g));
        b.appendChild(el('span', null, label));
        b.disabled = !!disabled;
        b.addEventListener('click', fn);
        box.appendChild(b);
        return b;
      }
      act('act-pick', 'pick', P.acts[0], startPick, !site || !C.on);
      act('act-report', 'flag', P.acts[1], openReport, !site);
      if (isPaused) {
        var pz = act('pause', 'play', fill(P.resumeIn, { t: remaining() }), resume);
        pz.setAttribute('data-live', 'true');
        pz.setAttribute('aria-label', P.resume + ' (' + remaining() + ')');
      } else act('pause', 'pause', fill(P.acts[2], { m: plural(T.plural.minutes, PAUSE_MIN) }), pause);
      act('act-dash', 'gauge', P.acts[3], function () {
        openDash();
      });
      body.appendChild(box);
    }

    function reportView(body) {
      var R = T.report;
      var rep = S.report;
      var sheet = el('div', 'bk-sheet');
      if (entering('report', true)) sheet.setAttribute('data-enter', 'true');
      var top = el('div', 'bk-rep-top');
      var back = ikey('back', R.back, 'rep-back', function () {
        setThen({ popView: 'main' }, 'act-report');
      });
      top.appendChild(back);
      var tt = el('span');
      tt.appendChild(el('strong', null, R.title));
      tt.appendChild(rich('small', null, R.on, { s: { ltr: site.host } }));
      top.appendChild(tt);
      sheet.appendChild(top);
      if (rep.step === 'sent') {
        var done = el('div', 'bk-done');
        done.setAttribute('role', 'status');
        done.appendChild(glyph('check'));
        done.appendChild(el('strong', null, R.sent[0]));
        done.appendChild(el('span', null, fill(R.sent[1], { n: ctx.num(rep.no, { useGrouping: false }) })));
        var ok = button(R.sent[2], 'rep-done', function () {
          S.report = { kind: -1, text: '', url: true, bad: false, step: '', no: 0 };
          setThen({ popView: 'main' }, 'act-report');
        });
        done.appendChild(ok);
        sheet.appendChild(done);
        body.appendChild(sheet);
        return;
      }
      var fs = el('fieldset', 'bk-fs');
      fs.appendChild(el('legend', null, R.legend));
      R.kinds.forEach(function (kd, i) {
        var lab = el('label', 'bk-radio');
        var inp = k(el('input'), 'rep-' + i);
        inp.type = 'radio';
        inp.name = 'bk-rep-kind';
        inp.value = String(i);
        inp.checked = rep.kind === i;
        if (rep.bad) inp.setAttribute('aria-describedby', 'bk-rep-err');
        inp.addEventListener('change', function () {
          rep.kind = i;
          rep.bad = false;
          setThen({}, 'rep-' + i);
        });
        lab.appendChild(inp);
        lab.appendChild(el('span', null, kd));
        fs.appendChild(lab);
      });
      if (rep.bad) {
        var er = el('p', 'bk-err', R.need);
        er.id = 'bk-rep-err';
        er.setAttribute('role', 'alert');
        fs.appendChild(er);
      }
      sheet.appendChild(fs);
      var dl = el('label', 'bk-label', R.details);
      dl.setAttribute('for', 'bk-rep-text');
      sheet.appendChild(dl);
      var ta = k(el('textarea', 'bk-textarea'), 'rep-text');
      ta.id = 'bk-rep-text';
      ta.rows = 3;
      ta.value = rep.text;
      ta.placeholder = R.hint;
      ta.addEventListener('input', function () {
        rep.text = ta.value;
        ctx.keep({});
      });
      sheet.appendChild(ta);
      var ul = el('label', 'bk-check');
      var cb = k(el('input'), 'rep-url');
      cb.type = 'checkbox';
      cb.checked = !!rep.url;
      cb.addEventListener('change', function () {
        rep.url = cb.checked;
        ctx.keep({});
      });
      ul.appendChild(cb);
      ul.appendChild(el('span', null, R.url));
      sheet.appendChild(ul);
      var send = button(rep.step === 'sending' ? R.sending : R.send, 'rep-send', function () {
        if (rep.step === 'sending') return;
        if (rep.kind < 0) {
          rep.bad = true;
          setThen({}, 'rep-0');
          return;
        }
        rep.step = 'sending';
        setThen({}, 'rep-send');
        ctx.later(700, function (s) {
          s.report.step = 'sent';
          s.report.no = 4821 + s.tick;
          s.tick++;
          root.setTimeout(function () {
            focusK('rep-done');
          }, 0);
        });
      });
      if (rep.step === 'sending') send.setAttribute('aria-disabled', 'true');
      sheet.appendChild(send);
      body.appendChild(sheet);
    }

    /* ------------------------------------------------------------ the notification */

    function toastNode() {
      var t = S.toast;
      var v = t.v || {};
      var n = el('div', 'bk-toast');
      n.setAttribute('role', 'status');
      if (entering('toast-' + t.t, true)) n.setAttribute('data-enter', 'true');
      n.appendChild(glyph(t.icon || 'shield'));
      n.appendChild(
        rich('span', 'bk-words', T.toasts[t.m], {
          s: { ltr: v.s || '' },
          f: { ltr: v.f || '' },
          c: v.c ? T.companies[v.c][0] : '',
          m: v.m ? plural(T.plural.minutes, v.m) : '',
          r: v.r != null ? plural(T.plural.rules, v.r) : ''
        })
      );
      if (t.undo) {
        var u = key('button', 'bk-toast-undo', T.undo, 'toast-undo');
        u.addEventListener('click', undoToast);
        n.appendChild(u);
      }
      return n;
    }

    /* ------------------------------------------------------------ ads and what is left of them */

    var place = tab.id + '-' + tab.at + '-';

    // An ad: a tag, a close key, a bright panel inside stripes or a gradient.
    function adFrame(id, look, inner) {
      var ad = el('div', 'bk-ad');
      ad.setAttribute('data-look', String(look));
      ad.appendChild(el('span', 'bk-ad-tag', T.ads.label));
      var x = key('button', 'bk-ad-x', null, 'adx-' + id);
      x.setAttribute('aria-label', T.ads.close);
      x.appendChild(glyph('close'));
      x.addEventListener('click', function () {
        tab.shut[id] = true;
        setThen({}, 'scroll');
      });
      ad.appendChild(x);
      var box = el('div', 'bk-ad-in');
      inner(box);
      ad.appendChild(box);
      return ad;
    }
    // An ad's button opens the advertiser's page in a new tab, as ads do.
    function cta(id, label) {
      var b = key('button', 'bk-ad-cta', label, 'adc-' + id);
      b.addEventListener('click', function () {
        openTab('x:offers.lamaa.example');
      });
      return b;
    }
    function plainAd(id, look, values) {
      return function () {
        var c = T.ads.c[id];
        return adFrame(id, look, function (box) {
          box.appendChild(el('strong', null, fill(c[0], values || {})));
          if (c.length > 2) box.appendChild(el('p', null, fill(c[1], values || {})));
          box.appendChild(cta(id, c[c.length - 1]));
        });
      };
    }
    function trace(id, label) {
      var t = el('div', 'bk-trace');
      var pill = el('span');
      pill.appendChild(glyph('shield'));
      pill.appendChild(el('span', null, (label || T.ads.trace) + ' · '));
      pill.appendChild(bdi(ctx.num(SLOTS[id][0]) + '×' + ctx.num(SLOTS[id][1])));
      t.appendChild(pill);
      return t;
    }
    // A slot in the page's flow: the ad, or (blocked) a thin trace; the change folds or unfolds it.
    function slot(id, build) {
      var w = el('div', 'bk-slot bk-slot--' + id);
      var name = 'slot-' + place + id;
      var shut = !!tab.shut[id];
      var st = C.blockAds ? 'b' : shut ? 's' : 'a';
      now[name] = st;
      var was = prev[name];
      w.setAttribute('data-blocked', String(C.blockAds));
      var row = el('div', 'bk-slot-in');
      if (st === 'a') {
        row.appendChild(build());
        if (was === 'b' && ctx.live) w.setAttribute('data-fold', 'out');
      } else if (st === 'b' && was === 'a' && ctx.live) {
        var ghost = build();
        ghost.inert = true;
        ghost.setAttribute('aria-hidden', 'true');
        row.appendChild(ghost);
        w.setAttribute('data-fold', 'in');
      } else if (st === 's') row.appendChild(el('p', 'bk-adclosed', T.ads.closed));
      w.appendChild(row);
      if (C.blockAds) w.appendChild(trace(id));
      return w;
    }
    // Something that covers the page (a floating ad, a pop-up, a cookie banner): shown, or gone when blocked or
    // closed; it fades in or out when that changes.
    function cover(name, blocked, shut, build) {
      var st = blocked ? 'b' : shut ? 's' : 'a';
      var full = 'cv-' + place + name;
      now[full] = st;
      var was = prev[full];
      if (st === 'a') {
        var n = build();
        if (was === 'b' && ctx.live) n.setAttribute('data-enter', 'true');
        return n;
      }
      if (st === 'b' && was === 'a' && ctx.live) {
        var g = build();
        g.setAttribute('data-out', 'true');
        g.inert = true;
        g.setAttribute('aria-hidden', 'true');
        return g;
      }
      return null;
    }
    // A pop-up the site opens over its page.
    function popAd(kind, look) {
      return cover('popup', C.on && S.quick.popups, !!tab.shut.popup, function () {
        var W = T[kind].popup;
        var veil = el('div', 'bk-veil');
        var box = el('div', 'bk-modal');
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-labelledby', 'bk-modal-title');
        box.setAttribute('data-look', String(look));
        function shut() {
          tab.shut.popup = true;
          setThen({}, 'scroll');
        }
        var x = key('button', 'bk-modal-x', null, 'modal-x');
        x.setAttribute('aria-label', T.ads.close);
        x.appendChild(glyph('close'));
        x.addEventListener('click', shut);
        box.appendChild(x);
        var prize = el('span', 'bk-prize');
        prize.appendChild(glyph(kind === 'recipes' ? 'mail' : 'sparkle'));
        box.appendChild(prize);
        var title = el('strong', null, fill(W[0], { n: ctx.num(100000) }));
        title.id = 'bk-modal-title';
        box.appendChild(title);
        box.appendChild(el('p', null, fill(W[1], { n: pct(0.5) })));
        var go2 = key('button', 'bk-ad-cta', W[2], 'modal-go');
        go2.addEventListener('click', function () {
          tab.shut.popup = true;
          openTab('x:offers.lamaa.example');
        });
        box.appendChild(go2);
        var later = key('button', 'bk-modal-later', W[3], 'modal-later');
        later.addEventListener('click', shut);
        box.appendChild(later);
        veil.appendChild(box);
        veil.addEventListener('click', function (e) {
          if (e.target === veil) shut();
        });
        return veil;
      });
    }
    // The cookie banner: a wall over the news, a bar on the other two.
    function cookie(kind) {
      return cover('cookie', C.on && S.lists.cookies, !!tab.shut.cookie, function () {
        function shut() {
          tab.shut.cookie = true;
          setThen({}, 'scroll');
        }
        var W = T[kind].cookie;
        if (kind === 'news') {
          var wall = el('div', 'bk-wall');
          var card = el('div', 'bk-wall-card');
          card.setAttribute('role', 'dialog');
          card.setAttribute('aria-labelledby', 'bk-wall-title');
          var h = el('strong');
          h.id = 'bk-wall-title';
          h.appendChild(glyph('cookie'));
          h.appendChild(el('span', null, W[0]));
          card.appendChild(h);
          card.appendChild(el('p', null, fill(W[1], { n: ctx.num(142) })));
          var row = el('div', 'bk-row');
          row.appendChild(button(W[2], 'cookie-yes', shut));
          var no = key('button', 'bk-push', W[3], 'cookie-no');
          no.addEventListener('click', shut);
          row.appendChild(no);
          card.appendChild(row);
          wall.appendChild(card);
          return wall;
        }
        var bar = el('div', 'bk-cbar');
        bar.setAttribute('role', 'region');
        bar.setAttribute('aria-label', W[0]);
        var t = el('span');
        t.appendChild(glyph('cookie'));
        t.appendChild(el('span', null, W[0]));
        bar.appendChild(t);
        var ok = key('button', null, W[1], 'cookie-yes');
        ok.addEventListener('click', shut);
        bar.appendChild(ok);
        return bar;
      });
    }
    // A part of the page the picker can hide (and does, once a rule names it).
    function pick(pid, node) {
      var name = 'pk-' + place + pid;
      var gone = hidden(pid);
      now[name] = gone;
      if (gone) {
        if (prev[name] === false && ctx.live) {
          var g = el('div', 'bk-gone');
          g.inert = true;
          g.setAttribute('aria-hidden', 'true');
          g.appendChild(node);
          return g;
        }
        return null;
      }
      node.setAttribute('data-pick', pid);
      node.setAttribute('data-pick-label', T.pick.names[pid]);
      if (S.picking) {
        k(node, 'pk-' + pid);
        node.tabIndex = 0;
        node.setAttribute('role', 'button');
        node.setAttribute('aria-label', fill(T.pick.hide, { e: T.pick.names[pid] }));
        Array.prototype.forEach.call(node.querySelectorAll('button, input'), function (b) {
          b.tabIndex = -1;
        });
      }
      return node;
    }
    function add(parent) {
      for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
      return parent;
    }
    function socialBar(kind) {
      var blocked = C.on && S.quick.social && !tab.shut.social;
      var bar = el('div', 'bk-social');
      bar.setAttribute('data-blocked', String(blocked));
      var W = T[kind];
      if (blocked) {
        var t = el('span');
        t.appendChild(glyph('shield'));
        t.appendChild(el('span', null, W.social[0]));
        bar.appendChild(t);
        var load = key('button', 'bk-tw bk-tw--ghost', W.social[1], 'social-load');
        load.addEventListener('click', function () {
          tab.shut.social = true;
          setThen({}, 'like');
        });
        bar.appendChild(load);
        return bar;
      }
      if (kind === 'news') {
        bar.appendChild(el('strong', null, W.share[0]));
        var like = key('button', 'bk-tw', null, 'like');
        like.setAttribute('aria-pressed', String(!!S.liked));
        like.appendChild(glyph('heart'));
        like.appendChild(el('span', null, W.share[1] + ' · ' + fill(W.likes, { n: ctx.num(S.liked ? 1285 : 1284) })));
        like.addEventListener('click', function () {
          setThen({ liked: !S.liked }, 'like');
        });
        bar.appendChild(like);
        var copy = key('button', 'bk-tw bk-tw--ghost', null, 'copy');
        copy.appendChild(glyph(S.copied ? 'check' : 'link'));
        copy.appendChild(el('span', null, S.copied ? W.share[3] : W.share[2]));
        copy.addEventListener('click', function () {
          S.copied = true;
          toast('copied', { icon: 'link' }, 'copy');
          ctx.later(2500, function (s) {
            s.copied = false;
          });
        });
        bar.appendChild(copy);
      } else {
        bar.appendChild(el('strong', null, W.follow[0]));
        var f = key('button', 'bk-tw', null, 'like');
        f.setAttribute('aria-pressed', String(!!S.liked));
        f.appendChild(glyph(S.liked ? 'check' : 'plus'));
        f.appendChild(el('span', null, fill(W.follow[1], { n: ctx.num(S.liked ? 48211 : 48210) })));
        f.addEventListener('click', function () {
          setThen({ liked: !S.liked }, 'like');
        });
        bar.appendChild(f);
      }
      return bar;
    }
    function letterBox(kind, cls) {
      var W = T[kind].letter;
      var done = S.subscribed.indexOf(kind) !== -1;
      var box = el('section', cls);
      var words = el('span');
      words.appendChild(el(cls === 'bk-strip' ? 'strong' : 'h3', null, W[0]));
      words.appendChild(el(cls === 'bk-strip' ? 'small' : 'p', null, W[1]));
      if (cls === 'bk-strip') box.appendChild(words);
      else {
        box.appendChild(words.firstChild);
        box.appendChild(words.firstChild);
      }
      if (done) {
        var ok = el('p', 'bk-ok');
        ok.appendChild(glyph('check'));
        ok.appendChild(el('span', null, W[3]));
        box.appendChild(ok);
      } else
        box.appendChild(
          button(W[2], 'sub-' + kind, function () {
            S.subscribed.push(kind);
            setThen({}, 'scroll');
          })
        );
      return box;
    }

    /* ------------------------------------------------------------ the news site */

    function newsPage(sc, covers) {
      var N = T.news;
      var pg = el('div', 'bk-site bk-news');
      var head = el('header', 'bk-n-head');
      var brand = el('div', 'bk-n-brand');
      brand.appendChild(el('strong', 'bk-n-logo', T.sites.news[0]));
      brand.appendChild(el('span', null, N.tagline));
      head.appendChild(brand);
      head.appendChild(
        el('span', 'bk-n-date', fill(N.date, { d: ctx.num(29), y: ctx.num(2026, { useGrouping: false }) }))
      );
      var nav = el('nav', 'bk-n-nav');
      nav.setAttribute('aria-label', T.sites.news[0]);
      N.nav.forEach(function (label, i) {
        var b = key('button', null, label, 'nn-' + i);
        if (S.navAt === i) b.setAttribute('aria-current', 'page');
        b.addEventListener('click', function () {
          setThen({ navAt: i }, 'nn-' + i);
        });
        nav.appendChild(b);
      });
      head.appendChild(nav);
      pg.appendChild(head);
      var tick = el('div', 'bk-ticker');
      tick.appendChild(el('b', null, N.breaking[0]));
      tick.appendChild(el('span', null, N.breaking[1]));
      add(pg, pick('ticker', tick));
      pg.appendChild(slot('top', plainAd('top', 1, { n: pct(0.7) })));
      var grid = el('div', 'bk-n-grid');
      var art = el('article', 'bk-n-article');
      art.appendChild(el('span', 'bk-kicker', N.kicker));
      art.appendChild(el('h2', 'bk-n-title', N.title));
      var meta = el('div', 'bk-meta');
      meta.appendChild(el('span', null, N.by));
      meta.appendChild(el('span', null, fill(N.read, { n: ctx.num(6) })));
      art.appendChild(meta);
      var fig = el('figure', 'bk-n-fig');
      var img = el('div', 'bk-n-img');
      img.setAttribute('role', 'img');
      img.setAttribute('aria-label', N.caption);
      fig.appendChild(img);
      fig.appendChild(el('figcaption', null, N.caption));
      art.appendChild(fig);
      art.appendChild(el('p', null, N.paras[0]));
      art.appendChild(el('p', null, N.paras[1]));
      art.appendChild(slot('mid', plainAd('mid', 4)));
      art.appendChild(el('p', null, N.paras[2]));
      art.appendChild(el('p', null, N.paras[3]));
      art.appendChild(el('p', null, N.paras[4]));
      art.appendChild(socialBar('news'));
      var more = el('nav', 'bk-more');
      more.setAttribute('aria-label', N.more[0]);
      more.appendChild(el('strong', null, N.more[0]));
      ['recipes', 'shop'].forEach(function (p, i) {
        var l = key('button', 'bk-link', N.more[1][i], 'more-' + p);
        l.addEventListener('click', function () {
          go(p);
        });
        more.appendChild(l);
      });
      add(art, pick('more', more));
      grid.appendChild(art);
      var side = el('aside', 'bk-n-side');
      side.appendChild(slot('side', plainAd('side', 2, { n: ctx.num(1499) })));
      var trend = el('section', 'bk-box');
      trend.appendChild(el('h3', null, N.trending[0]));
      var ol = el('ol', 'bk-rank');
      N.trending[1].forEach(function (t) {
        ol.appendChild(el('li', null, t));
      });
      trend.appendChild(ol);
      add(side, pick('trending', trend));
      add(side, pick('newsletter', letterBox('news', 'bk-box')));
      side.appendChild(slot('side2', plainAd('side2', 3, { n: ctx.num(90) })));
      grid.appendChild(side);
      pg.appendChild(grid);
      pg.appendChild(
        slot('sponsored', function () {
          var c = T.ads.c.sponsored;
          return adFrame('sponsored', 1, function (box) {
            box.appendChild(el('strong', null, c[0]));
            var baits = el('div', 'bk-baits');
            c[2].forEach(function (b, i) {
              var x = key('button', 'bk-bait', null, 'bait-' + i);
              x.appendChild(el('i'));
              x.appendChild(el('span', null, b));
              x.addEventListener('click', function () {
                openTab('x:offers.lamaa.example');
              });
              baits.appendChild(x);
            });
            box.appendChild(baits);
            box.appendChild(el('small', null, c[1]));
          });
        })
      );
      var foot = el('footer', 'bk-foot');
      N.foot.forEach(function (f, i) {
        foot.appendChild(el('span', null, i === 3 ? fill(f, { y: ctx.num(2026, { useGrouping: false }) }) : f));
      });
      pg.appendChild(foot);
      sc.appendChild(pg);
      covers.push(
        cover('sticky', C.blockAds, !!tab.shut.sticky, function () {
          var n = el('div', 'bk-float bk-sticky');
          var c = T.ads.c.sticky;
          n.appendChild(
            adFrame('sticky', 2, function (box) {
              box.appendChild(el('strong', null, fill(c[0], { n: ctx.num(50) })));
              box.appendChild(cta('sticky', c[1]));
            })
          );
          return n;
        })
      );
      covers.push(cookie('news'));
      covers.push(popAd('news', 1));
    }

    /* ------------------------------------------------------------ the recipe blog */

    function player() {
      var R = T.recipes;
      var p = el('div', 'bk-player');
      var playing = !!tab.play;
      p.setAttribute('data-playing', String(playing));
      p.appendChild(el('strong', null, R.video[0]));
      var play = key('button', 'bk-play', null, 'play');
      play.setAttribute('aria-label', playing ? R.video[2] : R.video[1]);
      play.setAttribute('aria-pressed', String(playing));
      play.appendChild(glyph(playing ? 'pause' : 'play'));
      play.addEventListener('click', function () {
        tab.play = !tab.play;
        setThen({}, 'play');
      });
      p.appendChild(play);
      if (playing) p.appendChild(el('span', 'bk-playing', R.video[3]));
      var bar = el('span', 'bk-bar-track');
      bar.appendChild(el('span'));
      p.appendChild(bar);
      // The video ad before the video.
      var vad = cover('video', C.blockAds, !!tab.shut.video, function () {
        var c = T.ads.c.video;
        var v = el('div', 'bk-vad');
        v.appendChild(el('b', null, fill(T.ads.time, { t: ctx.num(0) + ':' + ctx.num(15) })));
        v.appendChild(el('strong', null, c[0]));
        v.appendChild(cta('video', c[1]));
        var skip = key('button', 'bk-skip', null, 'skip');
        skip.appendChild(el('span', null, T.ads.skip));
        skip.appendChild(glyph('forward'));
        skip.addEventListener('click', function () {
          tab.shut.video = true;
          tab.play = true;
          setThen({}, 'play');
        });
        v.appendChild(skip);
        return v;
      });
      add(p, vad);
      if (C.blockAds) {
        var tr = el('span', 'bk-vtrace');
        tr.appendChild(glyph('shield'));
        tr.appendChild(el('span', null, T.ads.traceVideo));
        p.appendChild(tr);
      }
      return p;
    }

    function recipesPage(sc, covers) {
      var R = T.recipes;
      var pg = el('div', 'bk-site bk-recipes');
      var head = el('header', 'bk-r-head');
      var logo = el('div', 'bk-r-logo');
      logo.appendChild(el('i'));
      logo.appendChild(el('span', null, T.sites.recipes[0]));
      logo.appendChild(el('small', null, R.tagline));
      head.appendChild(logo);
      var nav = el('nav', 'bk-r-nav');
      nav.setAttribute('aria-label', T.sites.recipes[0]);
      R.nav.forEach(function (n) {
        nav.appendChild(el('span', null, n));
      });
      head.appendChild(nav);
      pg.appendChild(head);
      var main = el('article', 'bk-r-main');
      main.appendChild(el('span', 'bk-kicker', R.kicker));
      main.appendChild(el('h2', null, R.title));
      var meta = el('div', 'bk-meta');
      meta.appendChild(el('span', null, R.by));
      main.appendChild(meta);
      var facts = el('dl', 'bk-facts');
      [fill(R.mins, { n: ctx.num(20) }), fill(R.mins, { n: ctx.num(50) }), fill(R.people, { n: ctx.num(6) })].forEach(
        function (v, i) {
          var d = el('div');
          d.appendChild(el('dt', null, R.facts[i]));
          d.appendChild(el('dd', null, v));
          facts.appendChild(d);
        }
      );
      main.appendChild(facts);
      main.appendChild(el('p', null, R.intro));
      main.appendChild(player());
      main.appendChild(el('h3', null, R.ingredients[0]));
      var ul = el('ul', 'bk-ingr');
      R.ingredients[1].forEach(function (t, i) {
        var on = S.ticks.indexOf(i) !== -1;
        var li = el('li');
        var b = key('button', 'bk-tick', null, 'ing-' + i);
        b.setAttribute('role', 'checkbox');
        b.setAttribute('aria-checked', String(on));
        var box = el('i');
        if (on) box.appendChild(glyph('check'));
        b.appendChild(box);
        b.appendChild(el('span', null, t));
        b.addEventListener('click', function () {
          S.ticks = on
            ? S.ticks.filter(function (x) {
                return x !== i;
              })
            : S.ticks.concat([i]);
          setThen({}, 'ing-' + i);
        });
        li.appendChild(b);
        ul.appendChild(li);
      });
      main.appendChild(ul);
      main.appendChild(slot('inline1', plainAd('inline1', 2)));
      main.appendChild(el('h3', null, R.steps[0]));
      var ol = el('ol', 'bk-steps');
      var ol2 = el('ol', 'bk-steps');
      ol2.start = 4;
      ol2.style.counterReset = 'bk-step 3';
      R.steps[1].forEach(function (t, i) {
        (i < 3 ? ol : ol2).appendChild(el('li', null, t));
      });
      main.appendChild(ol);
      main.appendChild(slot('inline2', plainAd('inline2', 1)));
      main.appendChild(ol2);
      main.appendChild(socialBar('recipes'));
      var author = el('section', 'bk-author');
      author.appendChild(el('i'));
      var aw = el('span');
      aw.appendChild(el('strong', null, R.author[0]));
      aw.appendChild(el('small', null, R.author[1]));
      author.appendChild(aw);
      add(main, pick('author', author));
      var rel = el('section', 'bk-box');
      rel.appendChild(el('h3', null, R.related[0]));
      var cards = el('div', 'bk-cards');
      R.related[1].forEach(function (t) {
        var c = el('div', 'bk-card');
        c.appendChild(el('i'));
        c.appendChild(el('span', null, t));
        cards.appendChild(c);
      });
      rel.appendChild(cards);
      add(main, pick('related', rel));
      add(main, pick('newsletter', letterBox('recipes', 'bk-strip')));
      pg.appendChild(main);
      sc.appendChild(pg);
      covers.push(
        cover('float', C.blockAds, !!tab.shut.float, function () {
          var n = el('div', 'bk-float bk-corner');
          var c = T.ads.c.float;
          n.appendChild(
            adFrame('float', 4, function (box) {
              var tv = el('div', 'bk-tv');
              tv.appendChild(glyph('play'));
              box.appendChild(tv);
              box.appendChild(el('strong', null, c[0]));
              box.appendChild(el('p', null, c[1]));
            })
          );
          return n;
        })
      );
      covers.push(cookie('recipes'));
      covers.push(popAd('recipes', 2));
    }

    /* ------------------------------------------------------------ the shop */

    var GOODS = ['music', 'sparkle', 'clock', 'control', 'settings', 'photos'];

    function shopPage(sc, covers) {
      var W = T.shop;
      var pg = el('div', 'bk-site bk-shop');
      var head = el('header', 'bk-s-head');
      var logo = el('div', 'bk-s-logo');
      logo.appendChild(el('i'));
      logo.appendChild(el('span', null, T.sites.shop[0]));
      head.appendChild(logo);
      var search = el('label', 'bk-s-search');
      search.appendChild(glyph('search'));
      var q = k(el('input'), 'shop-q');
      q.type = 'search';
      q.value = S.shopQ;
      q.placeholder = W.search;
      q.setAttribute('aria-label', W.search);
      q.addEventListener('input', function () {
        ctx.set({ shopQ: q.value });
      });
      search.appendChild(q);
      head.appendChild(search);
      var wrap = el('div', 'bk-cartwrap');
      var cart = key('button', 'bk-cart', null, 'cart');
      cart.setAttribute('aria-expanded', String(!!S.cartOpen));
      cart.appendChild(glyph('cart'));
      cart.appendChild(el('span', null, W.cart));
      cart.appendChild(el('b', null, ctx.num(S.cart.length)));
      cart.addEventListener('click', function () {
        setThen({ cartOpen: !S.cartOpen }, 'cart');
      });
      wrap.appendChild(cart);
      if (S.cartOpen) {
        var cp = el('div', 'bk-cartpop');
        cp.setAttribute('role', 'region');
        cp.setAttribute('aria-label', W.cart);
        var total = 0;
        S.cart.forEach(function (i) {
          var row = el('div');
          row.appendChild(el('span', null, W.products[i]));
          row.appendChild(el('span', null, money(PRICES[i])));
          total += PRICES[i];
          cp.appendChild(row);
        });
        cp.appendChild(
          el(
            S.cart.length ? 'strong' : 'span',
            null,
            S.cart.length ? fill(W.cartTotal, { n: money(total) }) : W.cartEmpty
          )
        );
        wrap.appendChild(cp);
      }
      head.appendChild(wrap);
      pg.appendChild(head);
      var promo = el('div', 'bk-promo', fill(W.promo, { n: money(200) }));
      add(pg, pick('promo', promo));
      var hero = el('section', 'bk-hero');
      hero.appendChild(el('strong', null, W.hero[0]));
      hero.appendChild(el('span', null, W.hero[1]));
      var hb = key('button', null, W.hero[2], 'hero-go');
      hb.addEventListener('click', function () {
        var sc2 = made.scroll;
        var target = made['goods-h'];
        if (sc2 && target) sc2.scrollTo({ top: target.offsetTop - 12, behavior: stillMotion() ? 'auto' : 'smooth' });
      });
      hero.appendChild(hb);
      add(pg, pick('hero', hero));
      pg.appendChild(
        slot('ssp', function () {
          var c = T.ads.c.ssp;
          return adFrame('ssp', 3, function (box) {
            box.appendChild(el('strong', null, c[0]));
            var row = el('div', 'bk-ssp');
            c[1].forEach(function (name) {
              var d = el('div');
              d.appendChild(el('i'));
              d.appendChild(el('span', null, name));
              row.appendChild(d);
            });
            box.appendChild(row);
          });
        })
      );
      var h = k(el('h2', 'bk-s-h', W.heading), 'goods-h');
      pg.appendChild(h);
      var needle = S.shopQ.trim().toLowerCase();
      var grid = el('div', 'bk-goods');
      var shown = 0;
      W.products.forEach(function (name, i) {
        if (needle && name.toLowerCase().indexOf(needle) === -1) return;
        shown++;
        var inCart = S.cart.indexOf(i) !== -1;
        var c = el('div', 'bk-good');
        var pic = el('i');
        pic.appendChild(glyph(GOODS[i]));
        c.appendChild(pic);
        c.appendChild(el('strong', null, name));
        c.appendChild(el('span', null, money(PRICES[i])));
        var b = key('button', null, inCart ? W.added : W.add, 'buy-' + i);
        b.setAttribute('aria-pressed', String(inCart));
        b.addEventListener('click', function () {
          S.cart = inCart
            ? S.cart.filter(function (x) {
                return x !== i;
              })
            : S.cart.concat([i]);
          setThen({}, 'buy-' + i);
        });
        c.appendChild(b);
        grid.appendChild(c);
      });
      pg.appendChild(shown ? grid : el('p', 'bk-empty', W.none));
      pg.appendChild(slot('banner', plainAd('banner', 2, { n: pct(0.05) })));
      var foot = el('footer', 'bk-foot');
      W.foot.forEach(function (f) {
        foot.appendChild(el('span', null, f));
      });
      pg.appendChild(foot);
      sc.appendChild(pg);
      var chat = el('div', 'bk-float bk-chat');
      chat.appendChild(glyph('messages'));
      var cw = el('span', 'bk-words');
      cw.appendChild(el('strong', null, W.chat[0]));
      cw.appendChild(el('small', null, W.chat[1]));
      chat.appendChild(cw);
      covers.push(pick('chat', chat));
      covers.push(cookie('shop'));
      covers.push(popAd('shop', 3));
    }

    /* ------------------------------------------------------------ the browser's own pages */

    function startPage(sc) {
      var X = T.start;
      var pg = el('div', 'bk-start');
      pg.appendChild(el('strong', null, T.browser));
      var box = el('label', 'bk-start-search');
      box.appendChild(glyph('search'));
      var q = k(el('input'), 'start-q');
      q.type = 'search';
      q.value = S.startQ;
      q.placeholder = X.search;
      q.setAttribute('aria-label', X.search);
      q.setAttribute('dir', 'auto');
      q.addEventListener('input', function () {
        ctx.keep({ startQ: q.value });
      });
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          S.startQ = '';
          goUrl(q.value);
        }
      });
      box.appendChild(q);
      pg.appendChild(box);
      var tiles = el('div', 'bk-tiles');
      tiles.setAttribute('role', 'group');
      tiles.setAttribute('aria-label', X.tiles);
      ['news', 'recipes', 'shop'].concat(S.installed ? ['dash'] : []).forEach(function (p) {
        var t = key('button', 'bk-tile', null, 'tile-' + p);
        t.appendChild(fav(p));
        t.appendChild(el('span', null, T.sites[p][0]));
        t.addEventListener('click', function () {
          if (p === 'dash') openDash();
          else go(p);
        });
        tiles.appendChild(t);
      });
      pg.appendChild(tiles);
      var since = el('p', 'bk-since');
      since.appendChild(glyph('shield'));
      since.appendChild(el('span', null, X.since));
      since.appendChild(el('b', null, plural(T.plural.ads, TOTAL[0] + S.sum.ads)));
      since.appendChild(el('b', null, plural(T.plural.trackers, TOTAL[1] + S.sum.trackers)));
      if (S.installed) pg.appendChild(since);
      sc.appendChild(pg);
    }

    // The welcome page after installing again (ext-pages welcome: steps, single).
    function welcomePage(sc) {
      var W = X.welcome;
      var page = ext.welcome({
        title: W.title,
        lead: W.lead,
        steps: [
          {
            id: 'pin',
            title: W.steps[0][0],
            body: W.steps[0][1],
            done: ext.isPinned(),
            action: {
              label: W.steps[0][2],
              run: function () {
                ext.pin();
              }
            }
          },
          {
            id: 'lists',
            title: W.steps[1][0],
            body: W.steps[1][1],
            done: !!S.seenLists,
            action: {
              label: W.steps[1][2],
              run: function () {
                S.seenLists = true;
                openDash('lists');
              }
            }
          },
          {
            id: 'try',
            title: W.steps[2][0],
            body: W.steps[2][1],
            action: {
              label: W.steps[2][2],
              run: function () {
                go('news');
              }
            }
          }
        ]
      });
      if (page) sc.appendChild(page);
      else nonePage(sc);
    }
    // The goodbye page after «Remove» (ext-pages uninstall: survey, simple); «Install again» asks as a new install.
    function byePage(sc) {
      var page = ext.uninstall({
        reasons: X.bye,
        onReinstall: function () {
          ext.askInstall();
        }
      });
      if (page) sc.appendChild(page);
      else nonePage(sc);
    }
    // The browser's side panel (ext-shell settings side-panel, both): the filter lists, the allowed sites, the way to
    // the whole dashboard.
    function sideNode() {
      var D = T.dash;
      var box = el('div', 'bk-side');
      var st = el('p', 'bk-side-state', isPaused ? fill(D.status[1], { t: remaining() }) : D.status[0]);
      st.setAttribute('data-paused', String(isPaused));
      box.appendChild(st);
      var h1 = el('h3', 'bk-h3', D.nav[1][1]);
      h1.id = 'bk-side-lists';
      box.appendChild(h1);
      var ul = el('ul', 'bk-quick');
      ul.setAttribute('aria-labelledby', 'bk-side-lists');
      LISTS.forEach(function (l) {
        var id = l[0];
        var li = el('li');
        var b = key('button', 'bk-toggle', null, 'sd-list-' + id);
        b.setAttribute('role', 'switch');
        b.setAttribute('aria-checked', String(!!S.lists[id]));
        var words = el('span');
        words.appendChild(el('span', null, D.lists.names[id][0]));
        words.appendChild(el('small', null, D.lists.names[id][1]));
        b.appendChild(words);
        b.appendChild(el('span', 'bk-switch'));
        b.addEventListener('click', function () {
          S.lists[id] = !S.lists[id];
          setThen({}, 'sd-list-' + id);
        });
        li.appendChild(b);
        ul.appendChild(li);
      });
      box.appendChild(ul);
      box.appendChild(el('h3', 'bk-h3', D.nav[2][1]));
      if (!S.allowed.length) box.appendChild(el('p', 'bk-note', D.allowed.empty));
      var sites = el('ul', 'bk-sites');
      S.allowed.forEach(function (h, i) {
        var li = el('li');
        var w = el('span', 'bk-words');
        w.appendChild(bdi(h));
        li.appendChild(w);
        li.appendChild(
          ikey('trash', fill(D.allowed.remove, { s: h }), 'sd-rm-' + h, function () {
            S.allowed.splice(i, 1);
            var next = S.allowed[i] || S.allowed[i - 1];
            toast(
              'removed',
              { v: { s: h }, undo: { kind: 'site', s: h, at: i, focus: 'sd-rm-' + h } },
              next ? 'sd-rm-' + next : 'sd-dash'
            );
          })
        );
        sites.appendChild(li);
      });
      box.appendChild(sites);
      var all = key('button', 'bk-push', null, 'sd-dash');
      all.appendChild(glyph('gauge'));
      all.appendChild(el('span', null, I.dashboard));
      all.addEventListener('click', function () {
        openDash('overview');
      });
      box.appendChild(all);
      return box;
    }

    function nonePage(sc) {
      var pg = el('div', 'bk-none');
      pg.appendChild(glyph('browser'));
      pg.appendChild(el('strong', null, T.none[0]));
      pg.appendChild(rich('p', null, T.none[1], { s: { ltr: hostOf(pageId) } }));
      pg.appendChild(button(T.none[2], 'retry', reload));
      sc.appendChild(pg);
    }

    function skeleton(sc) {
      var s = el('div', 'bk-skel');
      s.setAttribute('aria-busy', 'true');
      s.setAttribute('aria-label', T.loading);
      for (var i = 0; i < 6; i++) s.appendChild(el('i'));
      sc.appendChild(s);
    }

    /* ------------------------------------------------------------ the dashboard */

    var NAV_GLYPHS = {
      overview: 'chart',
      lists: 'lists',
      allowed: 'check',
      rules: 'code',
      backup: 'box',
      about: 'info'
    };

    function dashPage(sc) {
      var D = T.dash;
      var page = el('div', 'bk-dash');
      var nav = el('nav', 'bk-d-nav');
      nav.setAttribute('aria-label', D.navLabel);
      var brand = el('div', 'bk-d-brand');
      var logo = el('span', 'bk-logo');
      logo.appendChild(glyph('shield'));
      brand.appendChild(logo);
      var bw = el('span');
      bw.appendChild(el('strong', null, T.name));
      var st = el('small', null, isPaused ? fill(D.status[1], { t: remaining() }) : D.status[0]);
      st.setAttribute('data-paused', String(isPaused));
      bw.appendChild(st);
      brand.appendChild(bw);
      nav.appendChild(brand);
      var links = el('div', 'bk-d-links');
      D.nav.forEach(function (n) {
        var b = key('button', 'bk-d-link', null, 'sec-' + n[0]);
        if (S.section === n[0]) b.setAttribute('aria-current', 'page');
        b.appendChild(glyph(NAV_GLYPHS[n[0]]));
        b.appendChild(el('span', null, n[1]));
        b.addEventListener('click', function () {
          setThen({ section: n[0] }, 'sec-' + n[0]);
        });
        links.appendChild(b);
      });
      nav.appendChild(links);
      page.appendChild(nav);
      var main = el('section', 'bk-d-main');
      main.setAttribute('aria-labelledby', 'bk-d-title');
      if (entering('sec-' + S.section, true) && prev.page === now.page) main.setAttribute('data-enter', 'true');
      var title = null;
      D.nav.forEach(function (n) {
        if (n[0] === S.section) title = n[1];
      });
      var top = el('div', 'bk-d-top');
      var h = el('h2', null, title);
      h.id = 'bk-d-title';
      top.appendChild(h);
      main.appendChild(top);
      if (S.section === 'lists') listsSection(main, top);
      else if (S.section === 'allowed') allowedSection(main);
      else if (S.section === 'rules') rulesSection(main);
      else if (S.section === 'backup') backupSection(main);
      else if (S.section === 'about') aboutSection(main);
      else overview(main);
      page.appendChild(main);
      sc.appendChild(page);
    }

    function week() {
      return WEEK.map(function (d, i) {
        return i === 6 ? [d[0] + S.sum.ads, d[1] + S.sum.trackers] : d;
      });
    }

    function overview(main) {
      var O = T.dash.overview;
      main.appendChild(el('p', 'bk-d-sub', O.sub));
      var data = week();
      var ads = 0;
      var trk = 0;
      data.forEach(function (d) {
        ads += d[0];
        trk += d[1];
      });
      var kpis = el('div', 'bk-kpis');
      [
        [ctx.num(ads), (ads - LAST_WEEK[0]) / LAST_WEEK[0]],
        [ctx.num(trk), (trk - LAST_WEEK[1]) / LAST_WEEK[1]],
        [fill(O.mb, { n: ctx.num(Math.round(ads * 0.15 + trk * 0.02)) }), null],
        [fill(O.min, { n: ctx.num(Math.round(ads * 0.02 + trk * 0.01)) }), null]
      ].forEach(function (v, i) {
        var c = el('div', 'bk-kpi');
        c.appendChild(el('span', null, O.kpis[i]));
        c.appendChild(el('strong', null, v[0]));
        if (v[1] != null) {
          var sm = el('small');
          sm.appendChild(
            rich('span', null, O.vs, {
              p: ctx.num(v[1], { style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' })
            })
          );
          c.appendChild(sm);
        }
        kpis.appendChild(c);
      });
      main.appendChild(kpis);

      var panel = el('section', 'bk-panel');
      var ph = el('h3');
      ph.appendChild(el('span', null, O.chart));
      var seg = el('div', 'bk-seg');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', O.modesLabel);
      O.modes.forEach(function (m, i) {
        var b = key('button', null, m, 'mode-' + i);
        b.setAttribute('aria-pressed', String(S.chart === i));
        b.addEventListener('click', function () {
          setThen({ chart: i }, 'mode-' + i);
        });
        seg.appendChild(b);
      });
      ph.appendChild(seg);
      panel.appendChild(ph);
      var legend = el('div', 'bk-legend');
      if (S.chart !== 2) legend.appendChild(el('span', null, O.legend[0]));
      if (S.chart !== 1) legend.appendChild(el('span', null, O.legend[1]));
      panel.appendChild(legend);
      panel.appendChild(chart(data));
      var d = data[S.day];
      var line = el('p', 'bk-dayline');
      line.setAttribute('aria-live', 'polite');
      line.appendChild(
        el(
          'b',
          null,
          fill(O.day, { d: O.days[S.day], n: ctx.num(23 + S.day), m: O.month }) +
            (S.day === 6 ? ' (' + O.today + ')' : '') +
            ': '
        )
      );
      line.appendChild(
        el('span', null, fill(O.line, { a: plural(T.plural.ads, d[0]), t: plural(T.plural.trackers, d[1]) }))
      );
      panel.appendChild(line);
      main.appendChild(panel);

      var tops = el('section', 'bk-panel');
      var th = el('h3');
      th.appendChild(el('span', null, O.top));
      th.appendChild(el('small', null, O.topSub));
      tops.appendChild(th);
      var ul = el('ul', 'bk-tops');
      var max = TOP[0][1];
      TOP.forEach(function (t) {
        var li = el('li');
        li.appendChild(el('span', null, T.companies[t[0]][0]));
        var bar = el('i');
        var fillBar = el('b');
        fillBar.style.inlineSize = Math.round((t[1] / max) * 100) + '%';
        bar.appendChild(fillBar);
        li.appendChild(bar);
        li.appendChild(el('span', null, ctx.num(t[1])));
        ul.appendChild(li);
      });
      tops.appendChild(ul);
      main.appendChild(tops);
    }

    function chart(data) {
      var O = T.dash.overview;
      var NS = 'http://www.w3.org/2000/svg';
      function svgEl(tag, attrs) {
        var n = document.createElementNS(NS, tag);
        Object.keys(attrs || {}).forEach(function (a) {
          n.setAttribute(a, attrs[a]);
        });
        return n;
      }
      var vals = data.map(function (d) {
        return S.chart === 1 ? d[0] : S.chart === 2 ? d[1] : d[0] + d[1];
      });
      var max = Math.max.apply(null, vals);
      var stepV = max > 600 ? 250 : max > 300 ? 100 : 50;
      var topV = Math.ceil(max / stepV) * stepV;
      var W = 640;
      var Hh = 230;
      var padT = 12;
      var padB = 28;
      var axis = 46;
      var plotH = Hh - padT - padB;
      var slotW = (W - axis) / 7;
      var barW = Math.min(44, slotW * 0.56);
      var wrap = el('div', 'bk-chart');
      if (entering('chart-' + S.chart, true) && ctx.live) wrap.setAttribute('data-enter', 'true');
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + Hh, role: 'group', 'aria-label': O.chart });
      function y(v) {
        return padT + plotH * (1 - v / topV);
      }
      for (var g = 0; g <= topV; g += stepV) {
        var gy = y(g);
        svg.appendChild(svgEl('line', { class: 'bk-gl', x1: rtl ? 0 : axis, x2: rtl ? W - axis : W, y1: gy, y2: gy }));
        var lab = svgEl('text', {
          x: rtl ? W - axis + 8 : axis - 8,
          y: gy + 4,
          'text-anchor': rtl ? 'start' : 'end'
        });
        lab.textContent = ctx.num(g);
        svg.appendChild(lab);
      }
      data.forEach(function (d, i) {
        var x0 = rtl ? W - axis - (i + 1) * slotW : axis + i * slotW;
        var bx = x0 + (slotW - barW) / 2;
        var bar = svgEl('g', { class: 'bk-bar', tabindex: '0', role: 'button' });
        k(bar, 'bar-' + i);
        bar.setAttribute('aria-pressed', String(S.day === i));
        bar.setAttribute(
          'aria-label',
          fill(O.day, { d: O.days[i], n: ctx.num(23 + i), m: O.month }) +
            ': ' +
            fill(O.line, { a: plural(T.plural.ads, d[0]), t: plural(T.plural.trackers, d[1]) })
        );
        bar.appendChild(svgEl('rect', { class: 'bk-hit', x: x0 + 2, y: padT, width: slotW - 4, height: plotH, rx: 6 }));
        var aH = S.chart === 2 ? 0 : (d[0] / topV) * plotH;
        var tH = S.chart === 1 ? 0 : (d[1] / topV) * plotH;
        var base = padT + plotH;
        if (aH) {
          var ra = svgEl('rect', { class: 'bk-ba', x: bx, y: base - aH, width: barW, height: aH, rx: tH ? 0 : 4 });
          ra.style.animationDelay = i * 40 + 'ms';
          bar.appendChild(ra);
        }
        if (tH) {
          var rt = svgEl('rect', { class: 'bk-bt', x: bx, y: base - aH - tH, width: barW, height: tH, rx: 4 });
          rt.style.animationDelay = i * 40 + 'ms';
          bar.appendChild(rt);
        }
        var dl = svgEl('text', { x: x0 + slotW / 2, y: Hh - 8, 'text-anchor': 'middle' });
        dl.textContent = ctx.num(23 + i);
        bar.appendChild(dl);
        function choose(to) {
          setThen({ day: to }, 'bar-' + to);
        }
        bar.addEventListener('click', function () {
          choose(i);
        });
        bar.addEventListener('keydown', function (e) {
          var fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
          var bwd = rtl ? 'ArrowRight' : 'ArrowLeft';
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            choose(i);
          } else if (e.key === fwd && i < 6) {
            e.preventDefault();
            choose(i + 1);
          } else if (e.key === bwd && i > 0) {
            e.preventDefault();
            choose(i - 1);
          }
        });
        svg.appendChild(bar);
      });
      wrap.appendChild(svg);
      return wrap;
    }

    function listsSection(main, top) {
      var L = T.dash.lists;
      var busy = S.update >= 0;
      var up = button(L.update, 'lists-update', function () {
        if (S.update >= 0) return;
        S.update = 0;
        S.fresh = false;
        setThen({}, 'lists-update');
        if (!ctx.live) return;
        var stepUp = function (s) {
          if (s.update < 0) return;
          s.update = Math.min(100, s.update + 14);
          if (s.update < 100) ctx.later(170, stepUp);
          else {
            s.update = -1;
            s.fresh = true;
            var added = 0;
            LISTS.forEach(function (l) {
              if (s.lists[l[0]]) added += l[3];
            });
            quietToast('lists', { v: { r: added }, icon: 'check' });
          }
        };
        ctx.later(170, stepUp);
      });
      if (busy) up.setAttribute('aria-disabled', 'true');
      top.appendChild(up);
      main.appendChild(el('p', 'bk-d-sub', L.sub));
      if (busy) {
        var pl = el('div', 'bk-progline');
        var bar = el('span', 'bk-progress');
        bar.setAttribute('role', 'progressbar');
        bar.setAttribute('aria-valuemin', '0');
        bar.setAttribute('aria-valuemax', '100');
        bar.setAttribute('aria-valuenow', String(S.update));
        bar.setAttribute('aria-label', L.progress);
        var fillBar = el('span');
        fillBar.style.inlineSize = S.update + '%';
        bar.appendChild(fillBar);
        pl.appendChild(bar);
        pl.appendChild(el('span', null, fill(L.updating, { p: pct(S.update / 100) })));
        main.appendChild(pl);
      }
      var panel = el('section', 'bk-panel');
      var ul = el('ul', 'bk-lists');
      LISTS.forEach(function (l) {
        var id = l[0];
        var on = !!S.lists[id];
        var li = el('li');
        var sw = key('button', 'bk-sw', null, 'list-' + id);
        sw.setAttribute('role', 'switch');
        sw.setAttribute('aria-checked', String(on));
        sw.setAttribute('aria-label', L.names[id][0]);
        sw.addEventListener('click', function () {
          S.lists[id] = !on;
          setThen({}, 'list-' + id);
        });
        li.appendChild(sw);
        var w = el('span');
        w.appendChild(el('strong', null, L.names[id][0]));
        w.appendChild(el('small', null, L.names[id][1]));
        var rules = plural(T.plural.rules, l[1] + (S.fresh ? l[3] : 0));
        var when = !on
          ? L.off
          : busy
            ? fill(L.updating, { p: pct(S.update / 100) })
            : S.fresh
              ? L.now
              : fill(L.age, { h: plural(T.plural.hours, l[2]) });
        var meta = el('small', null, rules + ' · ' + when);
        if (S.fresh && on && !busy) meta.setAttribute('data-fresh', 'true');
        w.appendChild(meta);
        li.appendChild(w);
        ul.appendChild(li);
      });
      panel.appendChild(ul);
      main.appendChild(panel);
    }

    function allowedSection(main) {
      var A = T.dash.allowed;
      main.appendChild(el('p', 'bk-d-sub', A.sub));
      var panel = el('section', 'bk-panel');
      var form = el('div', 'bk-form');
      var lab = el('label', null, A.label);
      lab.setAttribute('for', 'bk-allow-in');
      form.appendChild(lab);
      var input = k(el('input', 'bk-input'), 'allow-in');
      input.id = 'bk-allow-in';
      input.type = 'text';
      input.value = S.siteIn;
      input.placeholder = 'example.com';
      input.setAttribute('dir', 'ltr');
      input.setAttribute('spellcheck', 'false');
      input.setAttribute('autocomplete', 'off');
      if (S.siteBad >= 0) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', 'bk-allow-err');
      }
      function addSite() {
        var raw = made['allow-in'] ? made['allow-in'].value : S.siteIn;
        var h = normHost(raw);
        var bad = !raw.trim() ? 0 : !validHost(h) ? 1 : S.allowed.indexOf(h) !== -1 ? 2 : -1;
        if (bad >= 0) {
          setThen({ siteIn: raw, siteBad: bad }, 'allow-in');
          return;
        }
        S.allowed.unshift(h);
        S.siteIn = '';
        S.siteBad = -1;
        S.justAdded = h;
        toast('added', { v: { s: h } }, 'allow-in');
      }
      input.addEventListener('input', function () {
        if (S.siteBad >= 0) ctx.set({ siteIn: input.value, siteBad: -1 });
        else ctx.keep({ siteIn: input.value });
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          addSite();
        }
      });
      form.appendChild(input);
      form.appendChild(button(A.add, 'allow-add', addSite));
      if (S.siteBad >= 0) {
        var er = el('p', 'bk-err', A.errs[S.siteBad]);
        er.id = 'bk-allow-err';
        er.setAttribute('role', 'alert');
        form.appendChild(er);
      }
      panel.appendChild(form);
      var head = el('h3');
      head.appendChild(el('span', null, plural(T.plural.sites, S.allowed.length)));
      panel.appendChild(head);
      if (!S.allowed.length) panel.appendChild(el('p', 'bk-note', A.empty));
      var ul = el('ul', 'bk-sites');
      S.allowed.forEach(function (h, i) {
        var li = el('li');
        if (S.justAdded === h && entering('added-' + h, true)) li.setAttribute('data-enter', 'true');
        var p = null;
        Object.keys(SITES).forEach(function (id) {
          if (SITES[id].host === h) p = id;
        });
        if (p) li.appendChild(fav(p));
        else {
          var lf = el('span', 'dv-fav', h.charAt(0).toUpperCase());
          lf.setAttribute('aria-hidden', 'true');
          lf.setAttribute('data-tone', 'neutral');
          li.appendChild(lf);
        }
        var w = el('span', 'bk-words');
        w.appendChild(bdi(h));
        var open = S.tabs.some(function (t) {
          return hostOf(pageOf(t)) === h;
        });
        if (open) w.appendChild(el('small', null, A.open));
        li.appendChild(w);
        li.appendChild(
          ikey('trash', fill(A.remove, { s: h }), 'rm-' + h, function () {
            S.allowed.splice(i, 1);
            var next = S.allowed[i] || S.allowed[i - 1];
            toast(
              'removed',
              { v: { s: h }, undo: { kind: 'site', s: h, at: i, focus: 'rm-' + h } },
              next ? 'rm-' + next : 'allow-in'
            );
          })
        );
        ul.appendChild(li);
      });
      panel.appendChild(ul);
      main.appendChild(panel);
    }

    function rulesSection(main) {
      var R = T.dash.rules;
      main.appendChild(el('p', 'bk-d-sub', R.sub));
      var panel = el('section', 'bk-panel');
      var lab = el('label', 'bk-label', R.label);
      lab.setAttribute('for', 'bk-rules-in');
      panel.appendChild(lab);
      var text = S.draft != null ? S.draft : S.rules.join('\n');
      var ta = k(el('textarea', 'bk-textarea bk-code bk-rules-in'), 'rules-in');
      ta.id = 'bk-rules-in';
      ta.rows = 8;
      ta.value = text;
      ta.setAttribute('dir', 'ltr');
      ta.setAttribute('spellcheck', 'false');
      ta.setAttribute('aria-describedby', S.draftBad ? 'bk-rules-err bk-rules-count' : 'bk-rules-count');
      if (S.draftBad) ta.setAttribute('aria-invalid', 'true');
      ta.addEventListener('input', function () {
        if (S.draftBad) ctx.set({ draft: ta.value, draftBad: 0 });
        else ctx.keep({ draft: ta.value });
      });
      panel.appendChild(ta);
      if (S.draftBad) {
        var er = el('p', 'bk-err', fill(R.bad, { n: ctx.num(S.draftBad) }));
        er.id = 'bk-rules-err';
        er.setAttribute('role', 'alert');
        panel.appendChild(er);
      }
      var count = S.rules.filter(function (r) {
        return r.charAt(0) !== '!';
      }).length;
      var cnt = el('p', 'bk-note', plural(T.plural.rules, count));
      cnt.id = 'bk-rules-count';
      panel.appendChild(cnt);
      var row = el('div', 'bk-row');
      row.appendChild(
        button(R.save, 'rules-save', function () {
          var src = made['rules-in'] ? made['rules-in'].value : text;
          var lines = src.split('\n');
          var bad = 0;
          var keep = [];
          lines.forEach(function (l, i) {
            var t = l.trim();
            if (!t) return;
            if (!bad && !validRule(t)) bad = i + 1;
            keep.push(t);
          });
          if (bad) {
            setThen({ draft: src, draftBad: bad }, 'rules-in');
            return;
          }
          S.rules = keep;
          S.draft = null;
          S.draftBad = 0;
          toast(
            'rules',
            {
              v: {
                r: keep.filter(function (r) {
                  return r.charAt(0) !== '!';
                }).length
              },
              icon: 'check'
            },
            'rules-save'
          );
        })
      );
      var discard = key('button', 'bk-push', R.discard, 'rules-discard');
      discard.disabled = S.draft == null;
      discard.addEventListener('click', function () {
        setThen({ draft: null, draftBad: 0 }, 'rules-in');
      });
      row.appendChild(discard);
      panel.appendChild(row);
      main.appendChild(panel);
      var help = el('section', 'bk-panel');
      help.appendChild(el('h3', null, R.help));
      var ul = el('ul', 'bk-examples');
      R.examples.forEach(function (x) {
        var li = el('li');
        var code = el('code', 'bk-code', x[0]);
        code.setAttribute('dir', 'ltr');
        li.appendChild(code);
        li.appendChild(el('span', null, x[1]));
        ul.appendChild(li);
      });
      help.appendChild(ul);
      main.appendChild(help);
    }

    function backupSection(main) {
      var B = T.dash.backup;
      main.appendChild(el('p', 'bk-d-sub', B.sub));
      var panel = el('section', 'bk-panel');
      var ul = el('ul', 'bk-backs');
      [
        ['download', 'export'],
        ['upload', 'import'],
        ['reset', 'reset']
      ].forEach(function (d, i) {
        var li = el('li');
        li.appendChild(glyph(d[0]));
        var w = el('span', 'bk-words');
        w.appendChild(el('strong', null, B.rows[i][0]));
        w.appendChild(el('small', null, B.rows[i][1]));
        li.appendChild(w);
        var b = key('button', 'bk-push', B.rows[i][2], 'bk-' + d[1]);
        if (d[1] === 'reset') b.setAttribute('data-danger', 'true');
        b.addEventListener('click', function () {
          setThen(
            { dialog: { kind: d[1], file: -1, bad: '', from: 'bk-' + d[1] } },
            d[1] === 'export' ? 'dlg-ok' : d[1] === 'import' ? 'file-0' : 'dlg-cancel'
          );
        });
        li.appendChild(b);
        ul.appendChild(li);
      });
      panel.appendChild(ul);
      main.appendChild(panel);
    }

    function aboutSection(main) {
      var A = T.dash.about;
      var panel = el('section', 'bk-panel');
      var head = el('div', 'bk-about');
      var logo = el('span', 'bk-logo');
      logo.appendChild(glyph('shield'));
      head.appendChild(logo);
      var w = el('span', 'bk-words');
      w.appendChild(el('strong', null, T.name));
      var v = el('small');
      v.appendChild(el('span', null, A.version + ' '));
      v.appendChild(bdi(VERSION));
      w.appendChild(v);
      head.appendChild(w);
      var check = key('button', 'bk-push', S.about === 'checking' ? A.checking : A.check, 'about-check');
      check.appendChild(glyph('reset'));
      check.disabled = S.about === 'checking';
      check.addEventListener('click', function () {
        setThen({ about: 'checking' }, 'about-check');
        ctx.later(650, function (s) {
          s.about = 'latest';
          root.setTimeout(function () {
            focusK('about-check');
          }, 0);
        });
        if (!ctx.live) S.about = 'latest';
      });
      head.appendChild(check);
      panel.appendChild(head);
      if (S.about === 'latest') {
        var ok = el('p', 'bk-status', A.latest);
        ok.setAttribute('data-ok', 'true');
        ok.setAttribute('role', 'status');
        panel.appendChild(ok);
      }
      panel.appendChild(el('p', null, A.text));
      var ul = el('ul', 'bk-promises');
      A.promises.forEach(function (p) {
        var li = el('li');
        li.appendChild(glyph('check'));
        li.appendChild(el('span', null, p));
        ul.appendChild(li);
      });
      panel.appendChild(ul);
      main.appendChild(panel);
    }

    // The question over the dashboard: export, import, reset.
    function dialogNode() {
      var d = S.dialog;
      var B = T.dash.backup;
      var dim = el('div', 'bk-dim');
      var box = el('div', 'bk-dialog');
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'bk-dlg-title');
      if (entering('dlg-' + d.kind, true)) dim.setAttribute('data-enter', 'true');
      var words = d.kind === 'export' ? B.export : d.kind === 'import' ? B.import : B.reset;
      var h = el('h2', null, words[0]);
      h.id = 'bk-dlg-title';
      box.appendChild(h);
      var foot = el('div', 'bk-foot2');
      var cancel = key('button', 'bk-push', B.cancel, 'dlg-cancel');
      cancel.addEventListener('click', closeDialog);
      var ok;
      if (d.kind === 'export') {
        box.appendChild(rich('p', null, words[1], { f: { ltr: EXPORT_FILE } }));
        ok = button(words[2], 'dlg-ok', function () {
          S.dialog = null;
          toast('exported', { v: { f: EXPORT_FILE }, icon: 'download' }, d.from);
        });
      } else if (d.kind === 'import') {
        box.appendChild(el('p', null, words[1]));
        var ul = el('ul', 'bk-files');
        FILES.forEach(function (f, i) {
          var li = el('li');
          var lab = el('label', 'bk-radio');
          var r = k(el('input'), 'file-' + i);
          r.type = 'radio';
          r.name = 'bk-file';
          r.checked = d.file === i;
          if (d.bad) r.setAttribute('aria-describedby', 'bk-dlg-err');
          r.addEventListener('change', function () {
            d.file = i;
            d.bad = '';
            setThen({}, 'file-' + i);
          });
          lab.appendChild(r);
          lab.appendChild(bdi(f, 'bk-code'));
          li.appendChild(lab);
          ul.appendChild(li);
        });
        box.appendChild(ul);
        if (d.bad) {
          var er = el('p', 'bk-err', d.bad === 'none' ? words[5] : words[4]);
          er.id = 'bk-dlg-err';
          er.setAttribute('role', 'alert');
          box.appendChild(er);
        } else if (d.file === 0) box.appendChild(el('p', 'bk-warn', words[3]));
        ok = button(words[2], 'dlg-ok', function () {
          if (d.file < 0) {
            d.bad = 'none';
            setThen({}, 'file-0');
            return;
          }
          if (d.file !== 0) {
            d.bad = 'wrong';
            setThen({}, 'file-' + d.file);
            return;
          }
          if (S.allowed.indexOf('qalam-library.example') === -1) S.allowed.push('qalam-library.example');
          if (S.rules.indexOf('qalam-library.example##.donate-banner') === -1)
            S.rules.push('qalam-library.example##.donate-banner');
          S.lists.annoy = true;
          S.draft = null;
          S.dialog = null;
          toast('imported', { v: { f: FILES[0] }, icon: 'upload' }, d.from);
        });
      } else {
        box.appendChild(el('p', null, words[1]));
        ok = key('button', 'bk-push', words[2], 'dlg-ok');
        ok.setAttribute('data-danger', 'true');
        ok.addEventListener('click', function () {
          var keys = ['allowed', 'allowCo', 'quick', 'lists', 'rules', 'trace', 'fresh'];
          var snap = {};
          keys.forEach(function (key2) {
            snap[key2] = S[key2];
          });
          var fresh = start();
          keys.forEach(function (key2) {
            S[key2] = fresh[key2];
          });
          S.draft = null;
          S.dialog = null;
          toast('reset', { undo: { kind: 'reset', snap: JSON.stringify(snap), focus: d.from }, icon: 'reset' }, d.from);
        });
      }
      foot.appendChild(cancel);
      foot.appendChild(ok);
      box.appendChild(foot);
      // The keyboard stays in the question while it is open.
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var all = Array.prototype.filter.call(box.querySelectorAll('button, input'), function (n) {
          return !n.disabled;
        });
        var first = all[0];
        var last = all[all.length - 1];
        if (e.shiftKey && e.target === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && e.target === last) {
          e.preventDefault();
          first.focus();
        }
      });
      dim.appendChild(box);
      dim.addEventListener('click', function (e) {
        if (e.target === dim) closeDialog();
      });
      return dim;
    }

    /* ------------------------------------------------------------ the page in front */

    function view() {
      var v = el('div', 'bk-view');
      v.setAttribute('data-picking', String(!!S.picking));
      v.setAttribute('data-trace', String(!!S.trace));
      // What shows inside the page (ext-shell inpage): float, today's traces that say what was blocked on hover;
      // inline, the traces always say it; card, the kit's card at the window's corner instead; none, nothing.
      v.setAttribute('data-inpage', SH.inpage);
      var sc = k(el('div', 'bk-scroll'), 'scroll');
      sc.tabIndex = -1;
      sc.setAttribute('data-scroll', 'p-' + place + (pageId === 'dash' ? S.section : pageId));
      var covers = [];
      if (S.loading === tab.id) {
        skeleton(sc);
        v.appendChild(el('span', 'bk-loadbar'));
      } else if (pageId === 'news') newsPage(sc, covers);
      else if (pageId === 'recipes') recipesPage(sc, covers);
      else if (pageId === 'shop') shopPage(sc, covers);
      else if (pageId === 'start') startPage(sc);
      else if (pageId === 'dash' && S.installed) dashPage(sc);
      else if (pageId === 'welcome') welcomePage(sc);
      else if (pageId === 'bye') byePage(sc);
      else nonePage(sc);
      v.appendChild(sc);
      if (SH.inpage === 'card' && site && C.blockAds && !S.picking && S.loading !== tab.id)
        ext.inPage(v, {
          k: 'bk-card-' + pageId,
          title: fill(X.card, { n: ctx.num(badgeN) }),
          lines: [
            [C.ads, C.trackers, C.annoy]
              .map(function (n, i) {
                return ctx.num(n) + ' ' + T.pop.counts[i];
              })
              .join(' · ')
          ],
          actions: [
            { id: 'pick', label: T.pop.acts[0], run: startPick, primary: true },
            { id: 'off', label: X.cardOff, run: toggleSite }
          ]
        });
      // The right-click menu on the page: the browser's items, then the extension's (ext-pages contextMenu: single,
      // its first; submenu, all): hide the element under the pointer (or pick one), the site's protection, a report.
      sc.addEventListener('contextmenu', function (e) {
        var p = e.target.closest && e.target.closest('[data-pick]');
        S.ctxPick = p ? p.getAttribute('data-pick') : '';
      });
      sc.addEventListener('keydown', function (e) {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          var p = e.target.closest && e.target.closest('[data-pick]');
          S.ctxPick = p ? p.getAttribute('data-pick') : '';
        }
      });
      var mine = [];
      if (site) {
        var pid = C.on && S.ctxPick && T.pick.names[S.ctxPick] && !hidden(S.ctxPick) ? S.ctxPick : '';
        if (pid)
          mine.push({
            id: 'hide',
            label: fill(T.pick.hide, { e: T.pick.names[pid] }),
            run: function () {
              hideEl(pid);
            }
          });
        else if (C.on) mine.push({ id: 'pick', label: X.menuPick, run: startPick });
        mine.push({ id: 'site', label: C.on ? X.menuOff : X.menuOn, run: toggleSite });
        mine.push({ id: 'report', label: X.menuReport, run: openReport });
      }
      ext.contextMenu(sc, {
        k: 'scroll',
        browser: [
          {
            label: I.back,
            disabled: tab.at <= 0,
            run: function () {
              step(-1);
            }
          },
          {
            label: I.forward,
            disabled: tab.at >= tab.hist.length - 1,
            run: function () {
              step(1);
            }
          },
          { label: I.reload, run: reload }
        ],
        items: mine
      });
      covers.forEach(function (c) {
        if (c) v.appendChild(c);
      });
      if (S.picking && site) {
        var bar = el('div', 'bk-pickbar');
        bar.setAttribute('role', 'status');
        bar.appendChild(glyph('pick'));
        var w = el('span', 'bk-words');
        w.appendChild(el('strong', null, T.pick.bar));
        w.appendChild(el('small', null, T.pick.hint));
        bar.appendChild(w);
        var cancel = key('button', null, T.pick.cancel, 'pick-cancel');
        cancel.addEventListener('click', cancelPick);
        bar.appendChild(cancel);
        v.appendChild(bar);
      }
      if (S.dialog && pageId === 'dash') v.appendChild(dialogNode());
      // Picking mode: a click (or Enter) on a part of the page hides it; nothing else on the page reacts.
      v.addEventListener(
        'click',
        function (e) {
          if (!S.picking) return;
          var t = e.target;
          if (t.closest && t.closest('.bk-pickbar')) return;
          e.preventDefault();
          e.stopPropagation();
          var p = t.closest && t.closest('[data-pick]');
          if (p) hideEl(p.getAttribute('data-pick'));
        },
        true
      );
      v.addEventListener('keydown', function (e) {
        if (!S.picking || (e.key !== 'Enter' && e.key !== ' ')) return;
        var p = e.target.closest && e.target.closest('[data-pick]');
        if (!p || e.target !== p) return;
        e.preventDefault();
        hideEl(p.getAttribute('data-pick'));
      });
      return v;
    }

    /* ------------------------------------------------------------ the menus */

    var menus = [
      {
        label: T.menus.file,
        items: [
          {
            label: I.newTab,
            keys: '⌘T',
            run: function () {
              openTab();
            }
          },
          { label: I.reopen, keys: '⇧⌘T', run: reopen, disabled: !S.closed.length },
          '-',
          {
            label: I.dashboard,
            disabled: !S.installed,
            run: function () {
              openDash();
            }
          },
          '-',
          {
            label: I.closeTab,
            keys: '⌘W',
            run: function () {
              closeTab(tab.id);
            }
          }
        ]
      },
      {
        label: T.menus.view,
        items: [
          { label: I.reload, keys: '⌘R', run: reload },
          '-',
          {
            label: I.trace,
            checked: !!S.trace && (SH.inpage === 'float' || SH.inpage === 'inline'),
            disabled: SH.inpage === 'card' || SH.inpage === 'none',
            run: function () {
              setThen({ trace: !S.trace }, 'scroll');
            }
          },
          { label: I.picker, run: startPick, disabled: !site || !C.on }
        ]
      },
      {
        label: T.menus.history,
        items: [
          {
            label: I.back,
            keys: '⌘[',
            run: function () {
              step(-1);
            },
            disabled: tab.at <= 0
          },
          {
            label: I.forward,
            keys: '⌘]',
            run: function () {
              step(1);
            },
            disabled: tab.at >= tab.hist.length - 1
          },
          '-'
        ].concat(
          ['news', 'recipes', 'shop'].map(function (p) {
            return {
              label: T.sites[p][1],
              run: function () {
                go(p);
              }
            };
          })
        )
      },
      {
        label: T.menus.window,
        items: [
          {
            label: I.minimize,
            keys: '⌘M',
            run: function () {
              ctx.set({ dvWin: 'min' });
            }
          },
          '-',
          {
            label: I.prevTab,
            keys: '⌃⇧⇥',
            run: function () {
              nextTab(-1);
            },
            disabled: S.tabs.length < 2
          },
          {
            label: I.nextTab,
            keys: '⌃⇥',
            run: function () {
              nextTab(1);
            },
            disabled: S.tabs.length < 2
          },
          '-'
        ].concat(
          S.tabs.map(function (t) {
            return {
              label: titleOf(pageOf(t)),
              checked: t.id === tab.id,
              run: function () {
                showTab(t.id);
              }
            };
          })
        )
      },
      {
        label: T.menus.help,
        items: [
          {
            label: I.help,
            disabled: !S.installed,
            run: function () {
              openDash('about');
            }
          },
          { label: I.report, run: openReport, disabled: !site || !S.installed }
        ]
      }
    ];

    /* ------------------------------------------------------------ the desktop */

    var overlay = [];
    if (S.toast) overlay.push(toastNode());
    var draft = S.urlDraft && S.urlDraft.id === tab.id ? S.urlDraft.v : null;
    var win = ext.browser({
      label: T.browser,
      tabs: S.tabs.map(function (t) {
        var p = pageOf(t);
        return { id: t.id, title: S.loading === t.id ? T.loading : titleOf(p), letter: letterOf(p), tone: toneOf(p) };
      }),
      active: tab.id,
      onTab: showTab,
      onClose: closeTab,
      onNew: function () {
        openTab();
      },
      url: draft != null ? draft : urlOf(pageId),
      onGo: goUrl,
      secure: !!site,
      onBack: function () {
        step(-1);
      },
      onForward: function () {
        step(1);
      },
      onReload: reload,
      canBack: tab.at > 0,
      canForward: tab.at < tab.hist.length - 1,
      page: view(),
      overlay: overlay,
      action: { label: keyLabel, title: T.name + ' · ' + T.tagline },
      popup: popupNode,
      side: sideNode,
      sideTitle: T.name,
      install: {
        perms: X.perms.map(function (p2) {
          return { label: p2[0], why: p2[1] };
        }),
        onAdd: reinstalled,
        k: 'xt-bye-again'
      }
    });
    win.classList.add('bk-win');
    var act = win.querySelector('[data-k="xt-action"]');
    if (act) {
      act.setAttribute('data-on', String(keyOn));
      var bdg = act.querySelector('.xt-badge');
      if (bdg && prev.badge && prev.badge !== now.badge && ctx.live) bdg.setAttribute('data-bump', 'true');
      // Opening the popup leaves picking and the cart (before the kit's own click opens it).
      act.addEventListener(
        'click',
        function () {
          if (S.xtPop) return;
          S.picking = false;
          S.cartOpen = false;
        },
        true
      );
      // On a page without a site the focus goes to the pause, the popup's first key that does something there.
      act.addEventListener('click', function () {
        if (S.xtPop && !site && SH.layout === 'tabs') ext.focus('pause');
      });
    }
    var puzzleKey = win.querySelector('[data-k="dv-puzzle"]');
    if (puzzleKey)
      puzzleKey.addEventListener(
        'click',
        function () {
          S.picking = false;
        },
        true
      );

    var desk = ctx.mac({
      app: T.browser,
      glyph: 'browser',
      menus: menus,
      // The browser's «Settings…»: the extension's own settings (its dashboard, or the side panel).
      settings: function () {
        if (S.installed) ext.openSettings();
      },
      window: win,
      dock: [
        'files',
        { glyph: 'browser', label: T.browser, open: true, tone: 'info' },
        'mail',
        'messages',
        'calendar',
        'music',
        'photos',
        'notes',
        'settings',
        'trash'
      ]
    });
    deskNode = desk;

    // The address field keeps what is typed in it through a redraw (the pause's countdown draws every second).
    var url = desk.querySelector('[data-k="dv-url"]');
    if (url)
      url.addEventListener('input', function () {
        ctx.keep({ urlDraft: { id: tab.id, v: url.value } });
      });
    // Clicks outside the browser (its menus, the dock) close the popup and the menus too (and still do what they do);
    // inside it the kit closes them.
    desk.addEventListener(
      'click',
      function (e) {
        var t = e.target;
        if (!t.closest) return;
        var closed = false;
        if ((S.xtPop || S.xtMenu || S.xtCtx) && !t.closest('.dv-browser')) {
          S.xtPop = false;
          S.xtMenu = false;
          S.xtCtx = null;
          closed = true;
        }
        if (S.cartOpen && !t.closest('.bk-cartwrap')) {
          S.cartOpen = false;
          closed = true;
        }
        if (closed) pending = true;
      },
      true
    );
    desk.addEventListener('click', function () {
      if (pending) {
        pending = false;
        ctx.set({});
      }
    });
    desk.addEventListener('keydown', onKey);

    // The pause's countdown: the next second is drawn when it comes.
    if (isPaused && ctx.live && !ticking) {
      ticking = true;
      ctx.later(1000 - (Date.now() % 1000) + 30, function () {
        ticking = false;
      });
    }
    return desk;

    /* ------------------------------------------------------------ the keyboard */

    function onKey(e) {
      if (e.defaultPrevented) return;
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        var fn = shortcut(e);
        if (fn) {
          e.preventDefault();
          if (S.dvMenu >= 0) S.dvMenu = -1;
          fn();
        }
        return;
      }
      if (e.key !== 'Escape') return;
      if (S.picking) cancelPick();
      else if (S.dialog) closeDialog();
      else if (S.xtPop && S.popView === 'report') setThen({ popView: 'main' }, 'act-report');
      else if (S.xtPop) ext.close();
      else if (S.xtMenu) setThen({ xtMenu: false }, 'dv-puzzle');
      else if (S.cartOpen) setThen({ cartOpen: false }, 'cart');
      else return;
      e.preventDefault();
    }
    // By the key's place on the keyboard, so the shortcuts work in an Arabic layout too.
    function shortcut(e) {
      var code = String(e.code || '');
      var c = /^Key[A-Z]$/.test(code)
        ? code.slice(3).toLowerCase()
        : { BracketLeft: '[', BracketRight: ']', Comma: ',' }[code] || String(e.key || '').toLowerCase();
      if (c === 't')
        return e.shiftKey
          ? reopen
          : function () {
              openTab();
            };
      if (c === 'w')
        return function () {
          closeTab(tab.id);
        };
      if (c === 'r') return reload;
      if (c === '[')
        return function () {
          step(-1);
        };
      if (c === ']')
        return function () {
          step(1);
        };
      if (c === ',')
        return function () {
          if (S.installed) ext.openSettings();
        };
      return null;
    }
  }

  H.scenes.blocker = { css: CSS, render: render, text: TEXT, start: start, device: 'browser' };
})(typeof self !== 'undefined' ? self : this);
