/*
 * Preview scene «tabs»: a tab manager browser extension (owner's requests, 2026-11-30: five examples per project
 * type, «an experience close to 100%»). Browser: window.Hawiya.scenes.tabs. Drawn on the extension kit
 * (scenes/ext-kit.js, ctx.ext, add-ons batch 8): a browser (ext.browser) on a Mac desktop (ctx.mac), crowded with
 * fourteen open tabs the way it really gets. Its key, badge, popup, extensions menu, settings surface and right-click
 * item follow the identity's extension look (ext-shell), its new tab and goodbye pages and the address-bar keyword its
 * extension pages (ext-pages); with the default ones it looks as it did before the kit. It shows nothing inside web
 * pages (ext-shell inpage has nothing to change here).
 *
 * «Tidy Tabs» (تبويبات مرتّبة), working:
 *   - the browser: its tabs switch, close and open; pinned tabs stand first and small; tab groups show on the strip
 *     as a coloured name (a click folds and unfolds the group) and a coloured line under each of their tabs; sleeping
 *     tabs are dimmed and wake (they load again) when opened; back, forward and reload per tab; the address field
 *     opens a known site (or the «cannot reach» page); the star marks the page; the menus: File (new tab, reopen the closed tab, close the tab, close the window), View (reload, full
 *     screen), History (back, forward, the recently closed), Tab (next, previous, pin, duplicate, to a new group, out
 *     of its group, close the others) and Window (minimize, the dashboard, the open tabs); the shortcuts work too;
 *     a right click on a page adds the tab to a new group (or, as a submenu, also sleeps the others, saves the
 *     session, opens the dashboard); the keyword «تب» / "tab" in the address field lists the open tabs (omnibox on);
 *     the extensions menu (the kit's) opens, pins, gives the options and removes it (then the goodbye page, as
 *     ext-pages says, with a key to install it again);
 *   - nothing covers the page at first: the popup is closed and its key calls for a look (the kit's soft rings) until
 *     it is opened once;
 *   - the extension's key, with a badge of the open tabs count (a setting hides it), opens the popup: a search of all
 *     open tabs as it is typed (title and site, the matches marked, arrows move, Enter switches to the chosen one);
 *     the tabs by group or by window (another window's tabs come here one by one or all at once); a memory meter that
 *     drops as tabs sleep; «group by site» (coloured groups), «close duplicates» (counted, asked first), «sleep the
 *     others»; groups fold, take a new name in place and a new colour; tabs move between groups by drag or the «move
 *     to» list of each tab's options (pin, sleep); the sessions: save this one (named), restore, delete with undo; the
 *     recently closed to reopen;
 *   - the dashboard, a page of its own in a new tab: every tab as a card with a picture drawn in CSS, by group; drag
 *     to reorder (or Alt and the arrows), select several to close, group or put to sleep; the keyboard shortcuts;
 *     the settings (sleep after N minutes, sites that never sleep, the badge, pinned tabs awake);
 *   - the page under it changes with the active tab: each site has a simple page of its own that works (mail opens a
 *     message, the shop's cart counts, the video plays, the flights are chosen…).
 * Only what opens plays its entrance (the engine draws the scene again after every change). Sample content in both
 * preview languages, text-only DOM, logical properties, only the identity's CSS variables.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      name: 'تبويبات مرتّبة',
      browser: 'المتصفح',
      me: 'ن',
      menus: ['ملف', 'عرض', 'السجل', 'تبويب', 'نافذة'],
      file: ['تبويب جديد', 'إعادة فتح التبويب المغلق', 'إغلاق التبويب', 'إغلاق النافذة'],
      view: ['إعادة التحميل', 'دخول ملء الشاشة', 'الخروج من ملء الشاشة'],
      history: ['رجوع', 'تقدّم', 'أُغلقت مؤخرًا', 'لا شيء أُغلق مؤخرًا'],
      tabMenu: [
        'التبويب التالي',
        'التبويب السابق',
        'تثبيت التبويب',
        'إلغاء تثبيت التبويب',
        'تكرار التبويب',
        'إضافة التبويب إلى مجموعة جديدة',
        'إزالة التبويب من المجموعة',
        'إغلاق التبويبات الأخرى'
      ],
      winMenu: ['تصغير', 'لوحة التبويبات'],
      closeTab: 'إغلاق التبويب: {t}',
      sleepingTab: '{t} (نائم)',
      star: 'في المفضلة',
      ext: {
        views: ['قائمة التبويبات', 'الجلسات المحفوظة', 'التبويبات المغلقة'],
        sessCount: {
          zero: 'لا جلسات',
          one: 'جلسة واحدة',
          two: 'جلستان',
          few: '{n} جلسات',
          many: '{n} جلسة',
          other: '{n} جلسة'
        },
        menu: ['أضف التبويب إلى مجموعة جديدة', 'أسبت التبويبات الأخرى', 'احفظ هذه الجلسة', 'افتح لوحة التبويبات'],
        keyword: 'تب',
        dash: 'لوحة التبويبات كلها',
        gone: 'الإضافة غير مثبّتة',
        bye: 'أُزيلت الإضافة',
        reasons: ['لم أعد أحتاج إليها', 'أبطأت المتصفح', 'لم أفهم طريقة عملها', 'وجدت أداة أخرى']
      },
      count: {
        zero: 'لا تبويبات',
        one: 'تبويب واحد',
        two: 'تبويبان',
        few: '{n} تبويبات',
        many: '{n} تبويبًا',
        other: '{n} تبويب'
      },
      groupsCount: {
        zero: 'بلا مجموعات',
        one: 'مجموعة واحدة',
        two: 'مجموعتان',
        few: '{n} مجموعات',
        many: '{n} مجموعة',
        other: '{n} مجموعة'
      },
      ago: {
        zero: 'الآن',
        one: 'قبل دقيقة',
        two: 'قبل دقيقتين',
        few: 'قبل {n} دقائق',
        many: 'قبل {n} دقيقة',
        other: 'قبل {n} دقيقة'
      },
      minutes: {
        zero: 'أبدًا',
        one: 'بعد دقيقة',
        two: 'بعد دقيقتين',
        few: 'بعد {n} دقائق',
        many: 'بعد {n} دقيقة',
        other: 'بعد {n} دقيقة'
      },
      length: {
        zero: '',
        one: 'دقيقة واحدة',
        two: 'دقيقتان',
        few: '{n} دقائق',
        many: '{n} دقيقة',
        other: '{n} دقيقة'
      },
      months: [
        'يناير',
        'فبراير',
        'مارس',
        'أبريل',
        'مايو',
        'يونيو',
        'يوليو',
        'أغسطس',
        'سبتمبر',
        'أكتوبر',
        'نوفمبر',
        'ديسمبر'
      ],
      today: 'اليوم',
      mb: '{n} ميجابايت',
      gb: '{n} جيجابايت',
      sites: {
        mail: ['بريد', 'ب'],
        cal: ['موعد', 'م'],
        docs: ['ورق', 'و'],
        code: ['مصدر', 'ص'],
        shop: ['نخلة', 'ن'],
        news: ['الساحة', 'س'],
        video: ['مشهد', 'ش'],
        travel: ['رحلة', 'ر'],
        maps: ['درب', 'د'],
        recipe: ['طبخة', 'ط']
      },
      groupNames: ['العمل', 'مجموعة جديدة'],
      pop: {
        count: '{c} · {g}',
        dash: 'فتح لوحة التبويبات',
        settings: 'إعدادات الإضافة',
        close: 'إغلاق',
        find: 'ابحث في التبويبات المفتوحة',
        findHint: 'ابحث بالعنوان أو الموقع',
        views: ['التبويبات', 'الجلسات', 'أُغلقت مؤخرًا'],
        viewsLabel: 'أقسام الإضافة',
        by: ['حسب المجموعة', 'حسب النافذة'],
        byLabel: 'عرض القائمة',
        memory: ['ذاكرة التبويبات', 'وفّر الإسبات {m}', 'لا تبويبات نائمة'],
        acts: ['تجميع حسب الموقع', 'إغلاق المكرر', 'إسبات الأخرى'],
        pinned: 'المثبّتة',
        loose: 'بلا مجموعة',
        thisWin: 'هذه النافذة',
        otherWin: 'نافذة أخرى',
        merge: 'نقل كلها إلى هنا',
        moveHere: 'إلى هذه النافذة',
        sleeping: 'نائم',
        pinnedTag: 'مثبّت',
        current: 'مفتوح الآن',
        more: 'خيارات التبويب: {t}',
        pin: ['تثبيت', 'إلغاء التثبيت'],
        sleep: ['إسبات', 'إيقاظ'],
        sleepNo: ['التبويب المفتوح لا يُسبت.', 'هذا الموقع لا يُسبت (من الإعدادات).'],
        moveTo: 'نقل إلى',
        newGroup: 'مجموعة جديدة',
        noGroup: 'بلا مجموعة',
        rename: 'إعادة تسمية المجموعة: {g}',
        renameLabel: 'اسم المجموعة',
        color: 'تغيير لون المجموعة: {g}',
        fold: ['طيّ المجموعة: {g}', 'فتح المجموعة: {g}'],
        dragHint: 'اسحب التبويب إلى مجموعة أخرى، أو اختر «نقل إلى» من خياراته.',
        results: 'نتائج البحث',
        none: ['لا تبويبات تطابق «{q}»', 'جرّب كلمة أخرى أو اسم الموقع.'],
        enter: 'Enter للانتقال · الأسهم للتنقل',
        empty: ['لا تبويبات هنا', 'افتح تبويبًا جديدًا أو استعد جلسة محفوظة.']
      },
      sess: {
        save: 'حفظ هذه الجلسة',
        nameLabel: 'اسم الجلسة',
        suggest: 'جلسة {d}',
        ok: 'حفظ',
        cancel: 'إلغاء',
        bad: 'اكتب اسمًا للجلسة.',
        hint: 'تُحفظ تبويبات هذه النافذة كلها: {c}.',
        restore: 'فتح',
        restoreLabel: 'فتح جلسة «{s}»',
        del: 'حذف جلسة «{s}»',
        empty: ['لا جلسات محفوظة', 'احفظ تبويباتك الآن وارجع إليها متى شئت.'],
        names: ['تخطيط رحلة جدة', 'مراجعة الربع']
      },
      closedView: {
        reopen: 'إعادة فتح',
        reopenLabel: 'إعادة فتح «{t}»',
        empty: ['لا شيء أُغلق مؤخرًا', 'التبويبات التي تغلقها تظهر هنا لتعيدها.']
      },
      confirm: [
        'إغلاق التبويبات المكررة؟',
        'وجدنا {c} مكررة. يبقى تبويب واحد من كل صفحة، وتجد ما أُغلق في «أُغلقت مؤخرًا».',
        'إلغاء',
        'أغلق {n}'
      ],
      toasts: {
        dups: 'أُغلقت {c} مكررة.',
        grouped: 'جُمعت التبويبات حسب الموقع: {g}.',
        ungrouped: 'لا موقع له أكثر من تبويب واحد.',
        slept: 'نامت {c}، ووفّرت {m}.',
        saved: 'حُفظت جلسة «{s}».',
        restored: 'فُتحت {c} من جلسة «{s}».',
        deleted: 'حُذفت جلسة «{s}».',
        closedSel: 'أُغلقت {c}.',
        groupedSel: 'جُمعت {c} في مجموعة جديدة.',
        sleptSel: 'نامت {c}.',
        moved: 'نُقل التبويب إلى «{g}».',
        merged: 'نُقلت {c} إلى هذه النافذة.',
        nothing: 'لا تبويبات تحتاج إلى الإسبات الآن.'
      },
      undo: 'تراجع',
      share: ['مشاركة', 'نُسخ رابط المستند، ويستطيع قراءته كل من معه الرابط.'],
      dash: {
        title: 'لوحة التبويبات',
        letter: 'ت',
        sub: '{c} · {g} · تستخدم {m}',
        nav: ['كل التبويبات', 'الاختصارات', 'الإعدادات'],
        navLabel: 'أقسام اللوحة',
        selectAll: 'تحديد الكل',
        selected: {
          zero: 'لم تحدد شيئًا',
          one: 'حددت تبويبًا واحدًا',
          two: 'حددت تبويبين',
          few: 'حددت {n} تبويبات',
          many: 'حددت {n} تبويبًا',
          other: 'حددت {n} تبويب'
        },
        acts: ['إغلاق', 'تجميع', 'إسبات', 'إلغاء التحديد'],
        pick: 'تحديد: {t}',
        open: 'الانتقال إلى: {t}',
        hint: 'اسحب البطاقات لترتيبها، أو اضغط Alt مع الأسهم.',
        empty: 'لا تبويبات أخرى مفتوحة.',
        keysHeads: ['تبويبات مرتّبة', 'المتصفح'],
        keys: [
          'فتح الإضافة والبحث في التبويبات',
          'حفظ هذه الجلسة',
          'إغلاق التبويبات المكررة',
          'تجميع التبويبات حسب الموقع',
          'إسبات التبويبات الأخرى',
          'فتح لوحة التبويبات',
          'نقل البطاقة في اللوحة'
        ],
        bkeys: ['تبويب جديد', 'إغلاق التبويب', 'إعادة فتح التبويب المغلق', 'التبويب السابق والتالي'],
        keysNote: 'تعمل الاختصارات في أي صفحة ما دامت نافذة المتصفح مفتوحة.',
        set: {
          after: 'إسبات التبويبات الخاملة',
          afterHint: 'التبويب النائم لا يستهلك الذاكرة، ويعود كما كان حين تفتحه.',
          keepPinned: 'إبقاء التبويبات المثبّتة مستيقظة',
          badge: 'إظهار عدد التبويبات على أيقونة الإضافة',
          exTitle: 'مواقع لا تُسبت أبدًا',
          exHint: 'مثل المواقع التي تشغّل صوتًا أو تنتظر رسائل.',
          exLabel: 'أضف موقعًا',
          exAdd: 'إضافة',
          exRemove: 'إزالة {s}',
          exBad: ['اكتب عنوان موقع صحيحًا، مثل example.com', 'هذا الموقع في القائمة.'],
          exEmpty: 'لا مواقع مستثناة.'
        }
      },
      newtab: {
        title: 'تبويب جديد',
        search: 'ابحث أو اكتب عنوانًا',
        tiles: 'الأكثر زيارة',
        widget: ['تبويبات مرتّبة', '{c} · {m}', 'فتح اللوحة', 'استعادة «{s}»']
      },
      offline: ['تعذّر الوصول إلى هذا الموقع', 'تأكد من كتابة العنوان: {u}', 'إعادة المحاولة'],
      loading: 'جارٍ التحميل…',
      pages: {
        mail: [
          {
            t: 'البريد الوارد',
            side: ['الوارد', 'المميّز بنجمة', 'المرسل', 'المسودات'],
            rows: [
              ['فريق ورق', 'دعوة لمراجعة خطة الربع الأول', 'شاركت ريم مستندًا معك لتراجعه قبل الخميس.', 9, 12, true],
              ['متجر نخلة', 'طلبك في الطريق إليك', 'وصلت شحنتك إلى مدينتك، والتوصيل اليوم.', 8, 40, true],
              ['خالد العتيبي', 'موعد اجتماع الإطلاق', 'هل يناسبك يوم الأحد الساعة العاشرة؟', 8, 5, false],
              ['رحلة', 'تأكيد حجزك إلى جدة', 'رقم الحجز وتفاصيل الرحلة في هذه الرسالة.', 7, 30, false],
              ['مصدر', 'طلب دمج جديد ينتظر مراجعتك', 'أضاف فهد تحسينات على صفحة الدفع.', 7, 2, false]
            ]
          },
          {
            t: 'دعوة لمراجعة خطة الربع الأول',
            from: 'فريق ورق',
            to: 'إليّ',
            body: [
              'مرحبًا،',
              'شاركت ريم السالم معك مستند «خطة الربع الأول» لتراجعه وتضيف ملاحظاتك قبل يوم الخميس.',
              'يمكنك فتح المستند من الزر أدناه.'
            ],
            open: 'فتح المستند',
            back: 'العودة إلى الوارد'
          }
        ],
        cal: [
          {
            t: 'تقويم هذا الأسبوع',
            days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
            events: [
              [0, 10, 'اجتماع الإطلاق'],
              [1, 9, 'ورشة التصميم'],
              [2, 13, 'مراجعة طلب الدمج'],
              [3, 12, 'غداء مع الفريق'],
              [4, 9, 'مراجعة خطة الربع']
            ],
            week: 'الأسبوع'
          }
        ],
        docs: [
          {
            t: 'خطة الربع الأول',
            meta: 'ريم السالم · عُدّل قبل ساعة',
            body: [
              'نركز في الربع الأول على ثلاثة أهداف: إطلاق صفحة الدفع الجديدة، وتحسين سرعة الموقع، ورفع رضا العملاء.',
              'لكل هدف مالك ومؤشر واضح، ونراجع التقدم كل أسبوعين في اجتماع قصير.'
            ],
            list: ['إطلاق صفحة الدفع الجديدة', 'خفض زمن تحميل الصفحات', 'الرد على العملاء خلال ساعة']
          },
          {
            t: 'ملاحظات الاجتماع',
            meta: 'خالد العتيبي · عُدّل أمس',
            body: [
              'اتفقنا على موعد الإطلاق، ويتابع خالد خطة التسويق مع الفريق.',
              'نرسل النسخة التجريبية إلى عشرين عميلًا ونجمع آراءهم خلال أسبوع.'
            ],
            list: ['تجهيز صور المتجر', 'كتابة نصوص الإعلان', 'تحديد موعد المراجعة الأخيرة']
          },
          {
            t: 'دليل الأسلوب',
            meta: 'فريق التصميم · عُدّل قبل أسبوع',
            body: [
              'نكتب بلغة واضحة وجمل قصيرة، ونخاطب القارئ مباشرة.',
              'الأرقام بالأرقام، والتواريخ باسم الشهر، والأزرار بفعل يصف ما تفعله.'
            ],
            list: ['جمل قصيرة', 'فعل واضح على كل زر', 'مسافات مريحة بين الفقرات']
          }
        ],
        code: [
          {
            t: 'تحسين صفحة الدفع',
            state: 'مفتوح',
            by: 'يطلب فهد دمج الفرع',
            desc: 'يبسّط هذا الطلب الدفع إلى خطوتين، ويضيف الدفع بالبطاقة المحفوظة.',
            filesTitle: 'الملفات المتغيرة',
            files: [
              ['checkout/page.js', 42, 9],
              ['checkout/steps.js', 18, 30],
              ['styles/checkout.css', 12, 4]
            ],
            approve: 'موافقة على الطلب',
            approved: 'وافقتَ على الطلب',
            issues: 'المشكلات المفتوحة'
          },
          {
            t: 'المشكلات',
            open: 'مفتوحة',
            rows: [
              [118, 'زر الدفع لا يستجيب على الجوال', 'خلل'],
              [117, 'إضافة الوضع الداكن للوحة', 'تحسين'],
              [115, 'ترجمة رسائل الخطأ', 'ترجمة'],
              [112, 'تحديث صور المتجر', 'تصميم']
            ],
            pr: 'طلب الدمج: تحسين صفحة الدفع'
          }
        ],
        shop: [
          {
            t: 'سماعات لاسلكية بعزل الضوضاء',
            price: 349,
            cur: 'ر.س',
            rating: 4.6,
            reviews: 1284,
            reviewsLabel: '{n} مراجعة',
            desc: 'صوت نقي وعزل للضوضاء، وبطارية تدوم يومين كاملين.',
            feats: ['عزل نشط للضوضاء', 'شحن سريع', 'ميكروفون للمكالمات'],
            add: 'أضف إلى السلة',
            added: 'أُضيفت إلى السلة',
            cart: 'عرض السلة'
          },
          {
            t: 'سلة المشتريات',
            rows: [
              ['سماعات لاسلكية بعزل الضوضاء', 349],
              ['حافظة للسماعات', 59]
            ],
            qty: 'الكمية',
            less: 'إنقاص الكمية: {t}',
            more: 'زيادة الكمية: {t}',
            total: 'المجموع',
            pay: 'إتمام الطلب',
            paid: 'هذا متجر تجريبي، لن يُطلب منك دفع.',
            back: 'متابعة التسوق',
            empty: 'السلة فارغة.'
          }
        ],
        news: [
          {
            t: 'التجارة الإلكترونية تنمو بثبات',
            kicker: 'اقتصاد',
            meta: 'قراءة قصيرة · اليوم',
            body: [
              'يتجه المتسوقون أكثر إلى الشراء من الإنترنت، خاصة من الجوال، ويبحثون عن توصيل أسرع ودفع أسهل.',
              'وتقول المتاجر الصغيرة إن صفحات المنتجات الواضحة والصور الجيدة ترفع المبيعات أكثر من الخصومات.',
              'ويتوقع التقرير أن يستمر النمو في العام المقبل مع انتشار الدفع بالجوال.'
            ],
            more: 'المزيد من أخبار التقنية'
          },
          {
            t: 'أخبار التقنية',
            kicker: 'تقنية',
            rows: [
              'التجارة الإلكترونية تنمو بثبات',
              'متصفحات أسرع وأخف على الذاكرة',
              'دليل مختصر لحماية حساباتك',
              'كيف تنظّم يومك الرقمي'
            ]
          }
        ],
        video: [
          {
            t: 'أساسيات التصميم للواجهات',
            channel: 'استوديو مشهد',
            views: 48200,
            viewsLabel: '{n} مشاهدة',
            nextTitle: 'التالي',
            next: [
              ['الألوان والتباين', 12],
              ['الخطوط العربية في الويب', 18],
              ['تصميم النماذج', 9]
            ],
            play: 'تشغيل',
            pause: 'إيقاف مؤقت'
          }
        ],
        travel: [
          {
            t: 'رحلات من الرياض إلى جدة',
            from: 'الرياض',
            to: 'جدة',
            day: 'الجمعة',
            date: [11, 5],
            direct: 'مباشرة',
            cur: 'ر.س',
            rows: [
              ['طيران الواحة', 6, 30, 8, 10, 420],
              ['خطوط النخيل', 9, 15, 10, 55, 385],
              ['طيران الشمال', 14, 0, 15, 40, 455]
            ],
            pick: 'اختيار',
            picked: 'اخترتها'
          }
        ],
        maps: [
          {
            t: 'الطريق إلى المكتب',
            from: 'المنزل',
            to: 'المكتب',
            via: 'عبر طريق الملك فهد',
            min: 24,
            km: 18.5,
            kmLabel: '{n} كم',
            go: 'ابدأ',
            stop: 'إنهاء',
            steps: ['اتجه شمالًا في شارع العليا', 'انعطف إلى طريق الملك فهد', 'المكتب أمامك بعد الإشارة الثالثة']
          }
        ],
        recipe: [
          {
            t: 'كبسة الدجاج',
            min: 75,
            serves: 'تكفي ستة أشخاص',
            ingTitle: 'المقادير',
            ing: ['دجاجة مقطّعة', 'كوبان من الأرز', 'بصلة مفرومة', 'طماطم وبهارات الكبسة'],
            stepsTitle: 'الطريقة',
            steps: [
              'حمّر البصل، ثم أضف الدجاج والبهارات.',
              'أضف الماء واتركه حتى ينضج الدجاج.',
              'أضف الأرز واتركه على نار هادئة.'
            ]
          }
        ]
      }
    },
    en: {
      name: 'Tidy Tabs',
      browser: 'Browser',
      me: 'N',
      menus: ['File', 'View', 'History', 'Tab', 'Window'],
      file: ['New Tab', 'Reopen Closed Tab', 'Close Tab', 'Close Window'],
      view: ['Reload', 'Enter Full Screen', 'Exit Full Screen'],
      history: ['Back', 'Forward', 'Recently Closed', 'Nothing closed recently'],
      tabMenu: [
        'Next Tab',
        'Previous Tab',
        'Pin Tab',
        'Unpin Tab',
        'Duplicate Tab',
        'Add Tab to New Group',
        'Remove Tab from Group',
        'Close Other Tabs'
      ],
      winMenu: ['Minimize', 'Tab Dashboard'],
      closeTab: 'Close tab: {t}',
      sleepingTab: '{t} (sleeping)',
      star: 'Bookmarked',
      ext: {
        views: ['The tab list', 'Saved sessions', 'Closed tabs'],
        sessCount: {
          zero: 'no sessions',
          one: '{n} session',
          two: '{n} sessions',
          few: '{n} sessions',
          many: '{n} sessions',
          other: '{n} sessions'
        },
        menu: [
          'Add the tab to a new group',
          'Put the other tabs to sleep',
          'Save this session',
          'Open the tab dashboard'
        ],
        keyword: 'tab',
        dash: 'The whole tab dashboard',
        gone: 'The extension is not installed',
        bye: 'Extension removed',
        reasons: [
          'I no longer need it',
          'It slowed the browser',
          'I did not understand how it works',
          'I found another tool'
        ]
      },
      count: {
        zero: 'No tabs',
        one: '{n} tab',
        two: '{n} tabs',
        few: '{n} tabs',
        many: '{n} tabs',
        other: '{n} tabs'
      },
      groupsCount: {
        zero: 'no groups',
        one: '{n} group',
        two: '{n} groups',
        few: '{n} groups',
        many: '{n} groups',
        other: '{n} groups'
      },
      ago: {
        zero: 'Just now',
        one: '{n} min ago',
        two: '{n} min ago',
        few: '{n} min ago',
        many: '{n} min ago',
        other: '{n} min ago'
      },
      minutes: {
        zero: 'Never',
        one: 'After {n} minute',
        two: 'After {n} minutes',
        few: 'After {n} minutes',
        many: 'After {n} minutes',
        other: 'After {n} minutes'
      },
      length: {
        zero: '',
        one: '{n} min',
        two: '{n} min',
        few: '{n} min',
        many: '{n} min',
        other: '{n} min'
      },
      months: [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December'
      ],
      today: 'Today',
      mb: '{n} MB',
      gb: '{n} GB',
      sites: {
        mail: ['Barid', 'B'],
        cal: ['Mawid', 'M'],
        docs: ['Waraq', 'W'],
        code: ['Masdar', 'M'],
        shop: ['Nakhla', 'N'],
        news: ['Al Saha', 'S'],
        video: ['Mashhad', 'M'],
        travel: ['Rihla', 'R'],
        maps: ['Darb', 'D'],
        recipe: ['Tabkha', 'T']
      },
      groupNames: ['Work', 'New group'],
      pop: {
        count: '{c} · {g}',
        dash: 'Open the tab dashboard',
        settings: 'Extension settings',
        close: 'Close',
        find: 'Search open tabs',
        findHint: 'Search by title or site',
        views: ['Tabs', 'Sessions', 'Recently closed'],
        viewsLabel: 'Extension sections',
        by: ['By group', 'By window'],
        byLabel: 'List view',
        memory: ['Tab memory', 'Sleep saved {m}', 'No sleeping tabs'],
        acts: ['Group by site', 'Close duplicates', 'Sleep the others'],
        pinned: 'Pinned',
        loose: 'Not in a group',
        thisWin: 'This window',
        otherWin: 'Another window',
        merge: 'Move all here',
        moveHere: 'To this window',
        sleeping: 'Sleeping',
        pinnedTag: 'Pinned',
        current: 'Open now',
        more: 'Tab options: {t}',
        pin: ['Pin', 'Unpin'],
        sleep: ['Sleep', 'Wake'],
        sleepNo: ['The open tab does not sleep.', 'This site never sleeps (see settings).'],
        moveTo: 'Move to',
        newGroup: 'New group',
        noGroup: 'No group',
        rename: 'Rename group: {g}',
        renameLabel: 'Group name',
        color: 'Change group color: {g}',
        fold: ['Collapse group: {g}', 'Expand group: {g}'],
        dragHint: 'Drag a tab to another group, or pick «Move to» from its options.',
        results: 'Search results',
        none: ['No tabs match “{q}”', 'Try another word or the site’s name.'],
        enter: 'Enter to switch · arrows to move',
        empty: ['No tabs here', 'Open a new tab or restore a saved session.']
      },
      sess: {
        save: 'Save this session',
        nameLabel: 'Session name',
        suggest: 'Session {d}',
        ok: 'Save',
        cancel: 'Cancel',
        bad: 'Type a name for the session.',
        hint: 'Saves every tab in this window: {c}.',
        restore: 'Open',
        restoreLabel: 'Open session “{s}”',
        del: 'Delete session “{s}”',
        empty: ['No saved sessions', 'Save your tabs now and come back to them any time.'],
        names: ['Jeddah trip planning', 'Quarter review']
      },
      closedView: {
        reopen: 'Reopen',
        reopenLabel: 'Reopen “{t}”',
        empty: ['Nothing closed recently', 'Tabs you close show here so you can bring them back.']
      },
      confirm: [
        'Close duplicate tabs?',
        'We found {c} that repeat a page. One tab of each page stays; the closed ones go to «Recently closed».',
        'Cancel',
        'Close {n}'
      ],
      toasts: {
        dups: 'Closed {c} that were duplicates.',
        grouped: 'Tabs grouped by site: {g}.',
        ungrouped: 'No site has more than one tab.',
        slept: '{c} asleep, {m} saved.',
        saved: 'Session “{s}” saved.',
        restored: 'Opened {c} from “{s}”.',
        deleted: 'Session “{s}” deleted.',
        closedSel: 'Closed {c}.',
        groupedSel: 'Put {c} in a new group.',
        sleptSel: '{c} asleep.',
        moved: 'Tab moved to “{g}”.',
        merged: 'Moved {c} to this window.',
        nothing: 'No tabs need to sleep right now.'
      },
      undo: 'Undo',
      share: ['Share', 'Link copied; anyone with the link can read the document.'],
      dash: {
        title: 'Tab Dashboard',
        letter: 'T',
        sub: '{c} · {g} · using {m}',
        nav: ['All tabs', 'Shortcuts', 'Settings'],
        navLabel: 'Dashboard sections',
        selectAll: 'Select all',
        selected: {
          zero: 'Nothing selected',
          one: '{n} tab selected',
          two: '{n} tabs selected',
          few: '{n} tabs selected',
          many: '{n} tabs selected',
          other: '{n} tabs selected'
        },
        acts: ['Close', 'Group', 'Sleep', 'Clear'],
        pick: 'Select: {t}',
        open: 'Go to: {t}',
        hint: 'Drag the cards to reorder them, or press Alt with the arrows.',
        empty: 'No other tabs are open.',
        keysHeads: ['Tidy Tabs', 'Browser'],
        keys: [
          'Open the extension and search tabs',
          'Save this session',
          'Close duplicate tabs',
          'Group tabs by site',
          'Put the other tabs to sleep',
          'Open the tab dashboard',
          'Move a card on the dashboard'
        ],
        bkeys: ['New tab', 'Close tab', 'Reopen closed tab', 'Previous and next tab'],
        keysNote: 'Shortcuts work on any page while the browser window is open.',
        set: {
          after: 'Put idle tabs to sleep',
          afterHint: 'A sleeping tab uses no memory and comes back as it was when you open it.',
          keepPinned: 'Keep pinned tabs awake',
          badge: 'Show the tab count on the extension’s icon',
          exTitle: 'Sites that never sleep',
          exHint: 'Such as sites that play sound or wait for messages.',
          exLabel: 'Add a site',
          exAdd: 'Add',
          exRemove: 'Remove {s}',
          exBad: ['Type a valid site address, such as example.com', 'This site is on the list already.'],
          exEmpty: 'No sites are excluded.'
        }
      },
      newtab: {
        title: 'New Tab',
        search: 'Search or type an address',
        tiles: 'Most visited',
        widget: ['Tidy Tabs', '{c} · {m}', 'Open dashboard', 'Restore “{s}”']
      },
      offline: ['This site can’t be reached', 'Check the address you typed: {u}', 'Try again'],
      loading: 'Loading…',
      pages: {
        mail: [
          {
            t: 'Inbox',
            side: ['Inbox', 'Starred', 'Sent', 'Drafts'],
            rows: [
              [
                'Waraq team',
                'Review the Q1 plan',
                'Reem shared a document with you to review before Thursday.',
                9,
                12,
                true
              ],
              [
                'Nakhla store',
                'Your order is on its way',
                'Your parcel reached your city and arrives today.',
                8,
                40,
                true
              ],
              ['Khalid Alotaibi', 'Launch meeting time', 'Does Sunday at ten work for you?', 8, 5, false],
              [
                'Rihla',
                'Your Jeddah booking is confirmed',
                'Your booking number and flight details are inside.',
                7,
                30,
                false
              ],
              [
                'Masdar',
                'A pull request waits for your review',
                'Fahad added improvements to the checkout page.',
                7,
                2,
                false
              ]
            ]
          },
          {
            t: 'Review the Q1 plan',
            from: 'Waraq team',
            to: 'To me',
            body: [
              'Hello,',
              'Reem Alsalem shared the document “Q1 plan” with you to review and comment on before Thursday.',
              'You can open the document with the button below.'
            ],
            open: 'Open the document',
            back: 'Back to Inbox'
          }
        ],
        cal: [
          {
            t: 'This week',
            days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
            events: [
              [0, 10, 'Launch meeting'],
              [1, 9, 'Design workshop'],
              [2, 13, 'Pull request review'],
              [3, 12, 'Team lunch'],
              [4, 9, 'Quarter plan review']
            ],
            week: 'Week'
          }
        ],
        docs: [
          {
            t: 'Q1 plan',
            meta: 'Reem Alsalem · edited an hour ago',
            body: [
              'In the first quarter we focus on three goals: launch the new checkout page, make the site faster, and raise customer satisfaction.',
              'Each goal has an owner and a clear measure, and we review progress every two weeks in a short meeting.'
            ],
            list: ['Launch the new checkout page', 'Cut page load times', 'Answer customers within an hour']
          },
          {
            t: 'Meeting notes',
            meta: 'Khalid Alotaibi · edited yesterday',
            body: [
              'We agreed on the launch date, and Khalid follows the marketing plan with the team.',
              'We send the beta to twenty customers and gather their views within a week.'
            ],
            list: ['Prepare the store pictures', 'Write the ad copy', 'Set the final review date']
          },
          {
            t: 'Style guide',
            meta: 'Design team · edited last week',
            body: [
              'We write in plain language and short sentences, and speak to the reader directly.',
              'Numbers as digits, dates with the month’s name, and buttons with a verb that says what they do.'
            ],
            list: ['Short sentences', 'A clear verb on every button', 'Comfortable space between paragraphs']
          }
        ],
        code: [
          {
            t: 'Improve the checkout page',
            state: 'Open',
            by: 'Fahad wants to merge the branch',
            desc: 'This request cuts checkout to two steps and adds paying with a saved card.',
            filesTitle: 'Files changed',
            files: [
              ['checkout/page.js', 42, 9],
              ['checkout/steps.js', 18, 30],
              ['styles/checkout.css', 12, 4]
            ],
            approve: 'Approve the request',
            approved: 'You approved the request',
            issues: 'Open issues'
          },
          {
            t: 'Issues',
            open: 'Open',
            rows: [
              [118, 'The pay button does not respond on phones', 'Bug'],
              [117, 'Add dark mode to the dashboard', 'Improvement'],
              [115, 'Translate the error messages', 'Translation'],
              [112, 'Update the store pictures', 'Design']
            ],
            pr: 'Pull request: Improve the checkout page'
          }
        ],
        shop: [
          {
            t: 'Noise-cancelling wireless headphones',
            price: 349,
            cur: 'SAR',
            rating: 4.6,
            reviews: 1284,
            reviewsLabel: '{n} reviews',
            desc: 'Clear sound, noise cancelling, and a battery that lasts two whole days.',
            feats: ['Active noise cancelling', 'Fast charging', 'A microphone for calls'],
            add: 'Add to cart',
            added: 'Added to your cart',
            cart: 'View cart'
          },
          {
            t: 'Shopping cart',
            rows: [
              ['Noise-cancelling wireless headphones', 349],
              ['Headphone case', 59]
            ],
            qty: 'Quantity',
            less: 'Fewer: {t}',
            more: 'More: {t}',
            total: 'Total',
            pay: 'Check out',
            paid: 'This is a sample store; you won’t be asked to pay.',
            back: 'Continue shopping',
            empty: 'Your cart is empty.'
          }
        ],
        news: [
          {
            t: 'Online shopping keeps growing',
            kicker: 'Economy',
            meta: 'A short read · today',
            body: [
              'Shoppers buy online more and more, mostly from their phones, and look for faster delivery and easier payment.',
              'Small stores say clear product pages and good pictures lift sales more than discounts do.',
              'The report expects the growth to go on next year as paying by phone spreads.'
            ],
            more: 'More tech news'
          },
          {
            t: 'Tech news',
            kicker: 'Tech',
            rows: [
              'Online shopping keeps growing',
              'Faster browsers that use less memory',
              'A short guide to keeping your accounts safe',
              'How to organize your digital day'
            ]
          }
        ],
        video: [
          {
            t: 'Interface design basics',
            channel: 'Mashhad Studio',
            views: 48200,
            viewsLabel: '{n} views',
            nextTitle: 'Up next',
            next: [
              ['Color and contrast', 12],
              ['Arabic fonts on the web', 18],
              ['Designing forms', 9]
            ],
            play: 'Play',
            pause: 'Pause'
          }
        ],
        travel: [
          {
            t: 'Flights from Riyadh to Jeddah',
            from: 'Riyadh',
            to: 'Jeddah',
            day: 'Friday',
            date: [11, 5],
            direct: 'Direct',
            cur: 'SAR',
            rows: [
              ['Oasis Air', 6, 30, 8, 10, 420],
              ['Palm Airlines', 9, 15, 10, 55, 385],
              ['North Air', 14, 0, 15, 40, 455]
            ],
            pick: 'Choose',
            picked: 'Chosen'
          }
        ],
        maps: [
          {
            t: 'Route to the office',
            from: 'Home',
            to: 'Office',
            via: 'via King Fahd Road',
            min: 24,
            km: 18.5,
            kmLabel: '{n} km',
            go: 'Start',
            stop: 'End',
            steps: [
              'Head north on Olaya Street',
              'Turn onto King Fahd Road',
              'The office is ahead after the third light'
            ]
          }
        ],
        recipe: [
          {
            t: 'Chicken kabsa',
            min: 75,
            serves: 'Serves six',
            ingTitle: 'Ingredients',
            ing: ['A chicken, cut up', 'Two cups of rice', 'A chopped onion', 'Tomatoes and kabsa spices'],
            stepsTitle: 'Method',
            steps: [
              'Brown the onion, then add the chicken and spices.',
              'Add water and leave it until the chicken is cooked.',
              'Add the rice and leave it on a low heat.'
            ]
          }
        ]
      }
    }
  };

  // The sites behind the tabs: their address, the colour of their icon and what a tab of theirs takes in memory (MB).
  var SITES = {
    mail: { domain: 'mail.barid.app', paths: ['/inbox', '/inbox/4821'], tone: 'info', mem: 190, kind: 'mail' },
    cal: { domain: 'mawid.app', paths: ['/week'], tone: 'danger', mem: 85, kind: 'cal' },
    docs: {
      domain: 'docs.waraq.app',
      paths: ['/d/q1-plan', '/d/meeting-notes', '/d/style-guide'],
      tone: 'primary',
      mem: 150,
      kind: 'doc'
    },
    code: {
      domain: 'masdar.dev',
      paths: ['/team/store/pull/42', '/team/store/issues'],
      tone: 'neutral',
      mem: 230,
      kind: 'code'
    },
    shop: {
      domain: 'nakhla.shop',
      paths: ['/p/wireless-headphones', '/cart'],
      tone: 'success',
      mem: 170,
      kind: 'shop'
    },
    news: {
      domain: 'alsaha.news',
      paths: ['/economy/online-shopping', '/tech'],
      tone: 'secondary',
      mem: 125,
      kind: 'news'
    },
    video: { domain: 'mashhad.tv', paths: ['/watch/design-basics'], tone: 'danger', mem: 340, kind: 'video' },
    travel: { domain: 'rihla.travel', paths: ['/flights/ruh-jed'], tone: 'info', mem: 160, kind: 'travel' },
    maps: { domain: 'darbmaps.com', paths: ['/route/office'], tone: 'success', mem: 280, kind: 'maps' },
    recipe: { domain: 'tabkha.com', paths: ['/r/chicken-kabsa'], tone: 'warning', mem: 110, kind: 'doc' }
  };
  var ORDER = ['mail', 'cal', 'docs', 'code', 'shop', 'news', 'video', 'travel', 'maps', 'recipe'];
  var INNER = { newtab: 35, dash: 70, offline: 20, bye: 20 }; // the browser's own pages
  var VIEWS = ['tabs', 'sessions', 'closed']; // the popup's views (the kit's xtView)
  var BYE_URL = 'tidy-tabs.app/goodbye';
  var TONES = ['primary', 'success', 'warning', 'info', 'danger', 'secondary'];
  var AFTER = [0, 5, 15, 30, 60, 120]; // «sleep idle tabs after» (minutes; 0 never)
  var KEYS = ['⌥⇧T', '⌥⇧S', '⌥⇧D', '⌥⇧G', '⌥⇧L', '⌥⇧M', '⌥ ← →'];
  var BKEYS = ['⌘T', '⌘W', '⇧⌘T', '⌥⌘← ⌥⌘→'];
  var DASH_URL = 'extension://tidy-tabs/dashboard';
  var TODAY = [11, 1]; // 1 December
  var CAP = 4096; // the memory meter's full bar (MB)

  // Line drawings on a 24 grid (a leading * fills the path).
  var GLYPHS = {
    stack: ['M5 9.5h14v9.5H5z', 'M7 6.5h10', 'M9 3.8h6'],
    pin: ['M9 4h6', 'M10 4v5l-3 4h10l-3-4V4', 'M12 13v7'],
    moon: ['M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z'],
    grid: ['M4.5 4.5h6v6h-6z', 'M13.5 4.5h6v6h-6z', 'M4.5 13.5h6v6h-6z', 'M13.5 13.5h6v6h-6z'],
    dots: [
      '*M6 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z',
      '*M12 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z',
      '*M18 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z'
    ],
    layers: ['M12 4l8 4-8 4-8-4z', 'M4 12l8 4 8-4', 'M4 16l8 4 8-4'],
    copy: ['M8.5 8.5h11v11h-11z', 'M5 15.5V5h10.5'],
    group: [
      'M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z',
      'M4 9.5h16'
    ],
    restore: ['M4.5 12a7.5 7.5 0 1 0 2.2-5.3', 'M4.5 4.5v4h4'],
    edit: ['M5 19l1-4L15.5 5.5a2 2 0 0 1 3 3L9 18z', 'M13.5 7.5l3 3'],
    play: ['*M8 5.5v13l10.5-6.5z'],
    pause: ['*M7 5.5h3.5v13H7z', '*M13.5 5.5H17v13h-3.5z'],
    keyboard: ['M3.5 7h17v10h-17z', 'M7 10.5h.01', 'M10.5 10.5h.01', 'M14 10.5h.01', 'M17 10.5h.01', 'M8 14h8'],
    windows: ['M4 5h16v14H4z', 'M4 9h16'],
    merge: ['M6 4v4c0 3 6 4 6 8v4', 'M18 4v4c0 3-6 4-6 8'],
    pinFill: ['*M9 4h6v5l3 4H6l3-4z', 'M12 13v7']
  };

  var CSS = [
    // The browser window: macOS sizes; the kit's frame.
    '.tt-win { font-size: 13px; }',
    // (Without weight: the kit's parts size their own icons.)
    ':where(.tt-win) .hw-icon { inline-size: 1.15em; block-size: 1.15em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.tt-win :where(button) { cursor: default; }',
    '.tt-win :where(input, select, textarea) { font: inherit; color: inherit; }',
    // Site icons in the identity's colours (the kit has primary, secondary and neutral).
    '.tt-win .dv-fav[data-tone="success"] { background: var(--color-success); color: var(--color-neutral-50); }',
    '.tt-win .dv-fav[data-tone="warning"] { background: var(--color-warning); color: var(--color-neutral-950); }',
    '.tt-win .dv-fav[data-tone="danger"] { background: var(--color-danger); color: var(--color-neutral-50); }',
    '.tt-win .dv-fav[data-tone="info"] { background: var(--color-info); color: var(--color-neutral-50); }',
    // The tab strip: groups (a coloured line under their tabs and a name before them), pinned and sleeping tabs.
    '.tt-win .dv-tab[data-group]::after { content: ""; position: absolute; inset-inline: 7px; inset-block-end: 0; block-size: 3px; border-radius: 3px 3px 0 0; background: var(--color-primary); }',
    '.tt-win .dv-tab[data-group="secondary"]::after { background: var(--color-secondary); }',
    '.tt-win .dv-tab[data-group="success"]::after { background: var(--color-success); }',
    '.tt-win .dv-tab[data-group="warning"]::after { background: var(--color-warning); }',
    '.tt-win .dv-tab[data-group="danger"]::after { background: var(--color-danger); }',
    '.tt-win .dv-tab[data-group="info"]::after { background: var(--color-info); }',
    '.tt-win .dv-tab[data-fold="true"] { display: none; }',
    '.tt-win .dv-tabs > .dv-tab-new { position: sticky; z-index: 2; inset-inline-end: 0; flex: none; box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); }',
    '.tt-win .dv-tabs > .dv-tab-new:hover { background: color-mix(in srgb, var(--color-on-surface) 13%, var(--color-surface)); }',
    '.tt-win .dv-tab.tt-pinned { flex: none; inline-size: 40px; min-inline-size: 40px; padding-inline: 12px; }',
    '.tt-win .dv-tab.tt-pinned .dv-tab-title, .tt-win .dv-tab.tt-pinned .dv-tab-x { display: none; }',
    '.tt-win .dv-tab[data-sleep="true"] .dv-fav { opacity: 0.45; filter: grayscale(1); }',
    '.tt-win .dv-tab[data-sleep="true"] .dv-tab-title { opacity: 0.7; }',
    '.tt-win .dv-tab-key { transition: opacity 0.15s ease-out; }',
    '.tt-chip { flex: none; align-self: center; display: inline-flex; align-items: center; gap: 4px; max-inline-size: 120px; block-size: 20px; margin-block-end: 5px; margin-inline: 3px 1px; padding: 0 8px; border: 0; border-radius: 6px; font-size: 11.5px; font-weight: 700; color: var(--color-on-primary); background: var(--color-primary); transition: transform 0.15s ease-out, opacity 0.15s ease-out; }',
    '.tt-chip > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-chip:active { transform: scale(0.95); }',
    '.tt-chip[aria-expanded="false"] { opacity: 0.85; }',
    '.tt-chip[data-tone="secondary"] { background: var(--color-secondary); color: var(--color-on-secondary); }',
    '.tt-chip[data-tone="success"] { background: var(--color-success); color: var(--color-neutral-50); }',
    '.tt-chip[data-tone="warning"] { background: var(--color-warning); color: var(--color-neutral-950); }',
    '.tt-chip[data-tone="danger"] { background: var(--color-danger); color: var(--color-neutral-50); }',
    '.tt-chip[data-tone="info"] { background: var(--color-info); color: var(--color-neutral-50); }',
    // The extension's key (the kit's): its mark in the toolbar's color, as the browser's own keys.
    '.tt-win .xt-action > .xt-tile[data-icon="glyph"] { color: inherit; }',
    '.tt-win .dv-tool[aria-pressed="true"] { color: var(--color-warning); }',
    '.tt-logo { display: inline-grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; border-radius: 8px; color: var(--color-on-primary); background: linear-gradient(160deg, color-mix(in srgb, var(--color-primary) 75%, var(--color-background)), var(--color-primary)); }',
    '.tt-logo .dv-glyph { inline-size: 18px; block-size: 18px; }',
    '.tt-win .dv-glyph svg path { vector-effect: non-scaling-stroke; }',
    '.tt-win .dv-page:focus { outline: none; }',

    // The popup (the kit's .dv-popup frame): a head, the search, the sections, then its own scrolling body.
    '.tt-pop { block-size: min(560px, calc(100% - 96px)); font-size: 13px; line-height: 1.4; }',
    '.tt-pop .xt-pop-head { gap: 8px; padding-block: 10px 8px; padding-inline: 12px 8px; }',
    '.tt-pop .xt-pop-keys { gap: 8px; }',
    '.tt-pop[data-size="compact"] .xt-pop-keys { gap: 0; }',
    '.tt-pop .xt-pop-keys .xt-iconkey { border-radius: 7px; color: color-mix(in srgb, var(--color-on-surface) 78%, transparent); transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.tt-pop-who { display: contents; }',
    '.tt-pop-who > span:last-child { display: grid; flex: 1; min-inline-size: 0; line-height: 1.25; }',
    '.tt-pop-who strong { display: block; font-family: inherit; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; overflow-wrap: normal; }',
    '.tt-pop-who small { font-size: 11.5px; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }',
    '.tt-key { display: inline-grid; place-items: center; flex: none; inline-size: 28px; block-size: 28px; padding: 0; border: 0; border-radius: 7px; background: none; color: color-mix(in srgb, var(--color-on-surface) 78%, transparent); transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.tt-key:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); color: var(--color-on-surface); }',
    '.tt-key:disabled { opacity: 0.35; }',
    '.tt-key .dv-glyph, .tt-key .hw-icon { inline-size: 16px; block-size: 16px; }',
    '.tt-find { flex: none; display: flex; align-items: center; gap: 6px; block-size: 32px; margin-inline: 10px; padding-inline: 10px; border-radius: 9px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); color: var(--color-muted-text); transition: box-shadow 0.15s ease-out, background-color 0.15s ease-out; }',
    '.tt-find:focus-within { background: var(--color-background); box-shadow: 0 0 0 2px var(--color-focus-ring); }',
    '.tt-find input { flex: 1; min-inline-size: 0; padding: 0; border: 0; background: none; outline: none; font-size: 13px; color: var(--color-on-surface); }',
    '.tt-find .hw-icon { inline-size: 15px; block-size: 15px; }',
    '.tt-seg, .tt-pop .xt-ptabs { flex: none; display: flex; gap: 2px; margin: 8px 10px 0; padding: 2px; border-radius: 9px; background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tt-seg > button, .tt-pop .xt-ptabs > button { flex: 1; min-inline-size: 0; min-block-size: 26px; padding: 2px 6px; border: 0; border-radius: 7px; background: none; font-size: 12px; font-weight: 600; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: background-color 0.15s ease-out, color 0.15s ease-out; }',
    '.tt-seg > button[aria-selected="true"], .tt-seg > button[aria-pressed="true"], .tt-pop .xt-ptabs > button[aria-selected="true"] { background: var(--color-background); color: var(--color-on-surface); font-weight: 600; box-shadow: 0 1px 3px color-mix(in srgb, var(--color-on-surface) 18%, transparent); }',
    '.scene[data-mode="dark"] .tt-seg > button[aria-selected="true"], .scene[data-mode="dark"] .tt-seg > button[aria-pressed="true"], .scene[data-mode="dark"] .tt-pop .xt-ptabs > button[aria-selected="true"] { background: color-mix(in srgb, var(--color-on-surface) 16%, var(--color-background)); }',
    '.tt-pop .xt-ppanel { position: relative; flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; align-content: start; grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 8px 10px 12px; }',
    '.tt-meter { display: grid; gap: 5px; padding: 8px 10px; border-radius: 10px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.tt-meter-top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 10px; }',
    '.tt-meter-top strong { font-size: 12px; }',
    '.tt-meter-top output { font-family: var(--font-numerals); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.tt-meter small { font-size: 11px; color: var(--color-muted-text); }',
    '.tt-bar { display: block; block-size: 6px; border-radius: 3px; overflow: hidden; background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.tt-bar > i { display: block; block-size: 100%; border-radius: 3px; background: var(--color-primary); transition: inline-size 0.4s ease-out; }',
    '.tt-bar[data-level="high"] > i { background: var(--color-warning); }',
    '.tt-acts { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.tt-act { display: inline-flex; align-items: center; gap: 5px; min-block-size: 26px; padding: 2px 9px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); border-radius: 999px; background: var(--color-background); font-size: 12px; transition: background-color 0.15s ease-out, transform 0.15s ease-out; }',
    '.tt-act:hover:not(:disabled) { background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); }',
    '.tt-act:active:not(:disabled) { transform: scale(0.97); }',
    '.tt-act:disabled { opacity: 0.5; }',
    '.tt-act .dv-glyph { inline-size: 14px; block-size: 14px; }',
    '.tt-act > b { min-inline-size: 16px; padding-inline: 4px; border-radius: 8px; font-size: 10.5px; line-height: 15px; text-align: center; color: var(--color-on-primary); background: var(--color-danger); font-family: var(--font-numerals); }',
    '.tt-sec { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; border-radius: 10px; transition: box-shadow 0.15s ease-out; }',
    '.tt-sec.is-over { box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 55%, transparent); }',
    '.tt-ghead { display: flex; align-items: center; gap: 4px; min-block-size: 28px; padding-inline: 4px 2px; font-size: 12px; color: var(--color-muted-text); }',
    '.tt-ghead > strong { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-on-surface); }',
    '.tt-ghead > small { font-variant-numeric: tabular-nums; }',
    '.tt-gname { flex: 1; min-inline-size: 0; padding: 2px 4px; border: 0; border-radius: 6px; background: none; text-align: start; font-weight: 700; font-size: 12px; color: var(--color-on-surface); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-gname:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tt-gfield { flex: 1; min-inline-size: 0; padding: 2px 6px; border: 1px solid var(--color-focus-ring); border-radius: 6px; background: var(--color-background); font-size: 12px; font-weight: 700; }',
    '.tt-dot { flex: none; inline-size: 12px; block-size: 12px; padding: 0; border: 0; border-radius: 50%; background: var(--color-primary); box-shadow: 0 0 0 2px var(--color-background), 0 0 0 3px color-mix(in srgb, var(--color-on-surface) 14%, transparent); transition: transform 0.15s ease-out; }',
    'button.tt-dot:hover { transform: scale(1.2); }',
    '.tt-dot[data-tone="secondary"] { background: var(--color-secondary); }',
    '.tt-dot[data-tone="success"] { background: var(--color-success); }',
    '.tt-dot[data-tone="warning"] { background: var(--color-warning); }',
    '.tt-dot[data-tone="danger"] { background: var(--color-danger); }',
    '.tt-dot[data-tone="info"] { background: var(--color-info); }',
    '.tt-dot[data-tone="neutral"] { background: var(--color-neutral-400); }',
    'span.tt-dot { inline-size: 8px; block-size: 8px; box-shadow: none; }',
    '.tt-pen { inline-size: 12px; block-size: 12px; opacity: 0; transition: opacity 0.12s ease-out; }',
    '.tt-ghead:hover .tt-pen, .tt-gname:focus-visible + .tt-pen { opacity: 0.7; }',
    '.tt-fold .hw-icon { transform: rotate(90deg); transition: transform 0.2s ease-out; }',
    '.scene[dir="rtl"] .tt-fold .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.tt-fold[aria-expanded="false"] .hw-icon { transform: none; }',
    '.tt-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; margin: 0; padding: 0; list-style: none; }',
    '.tt-row { position: relative; border-radius: 8px; transition: opacity 0.15s ease-out, box-shadow 0.15s ease-out; }',
    '.tt-row.is-drag { opacity: 0.4; }',
    '.tt-row.is-over { box-shadow: inset 0 2px 0 var(--color-primary); }',
    '.tt-line { display: flex; align-items: center; gap: 2px; }',
    '.tt-open { display: flex; align-items: center; gap: 8px; flex: 1; min-inline-size: 0; padding: 5px 6px; border: 0; border-radius: 8px; background: none; text-align: start; transition: background-color 0.12s ease-out; }',
    '.tt-row:hover .tt-open, .tt-open:focus-visible { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tt-open[aria-current="page"] { background: color-mix(in srgb, var(--color-primary) 12%, transparent); }',
    '.tt-open[aria-current="page"] .tt-t { font-weight: 700; }',
    '.tt-open > span:last-child { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.tt-t, .tt-u { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-u { font-size: 11px; color: var(--color-muted-text); }',
    '.tt-win .tt-open .dv-fav, .tt-win .tt-res .dv-fav, .tt-win .tt-sess .dv-fav { inline-size: 18px; block-size: 18px; font-size: 10.5px; border-radius: 5px; }',
    '.tt-open[data-sleep="true"] .dv-fav { opacity: 0.45; filter: grayscale(1); }',
    '.tt-open[data-sleep="true"] .tt-t { color: var(--color-muted-text); }',
    '.tt-tag { display: inline-flex; align-items: center; gap: 3px; margin-inline-start: 6px; padding-inline: 6px; border-radius: 999px; font-size: 10.5px; font-weight: 600; vertical-align: 1px; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.tt-tag .dv-glyph { inline-size: 10px; block-size: 10px; }',
    '.tt-mini { display: inline-grid; place-items: center; flex: none; inline-size: 24px; block-size: 24px; padding: 0; border: 0; border-radius: 6px; background: none; color: var(--color-muted-text); opacity: 0.55; transition: opacity 0.12s ease-out, background-color 0.12s ease-out; }',
    '.tt-row:hover .tt-mini, .tt-mini:focus-visible, .tt-mini[aria-expanded="true"] { opacity: 1; }',
    '.tt-mini:hover { background: color-mix(in srgb, var(--color-on-surface) 9%, transparent); color: var(--color-on-surface); }',
    '.tt-mini .dv-glyph, .tt-mini .hw-icon { inline-size: 14px; block-size: 14px; }',
    '.tt-more { display: grid; gap: 7px; margin: 2px 6px 6px; padding: 8px; border-radius: 9px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.tt-more[data-enter="true"] { animation: tt-in 0.2s ease-out; }',
    '.tt-more-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }',
    '.tt-more-row > small { color: var(--color-muted-text); font-size: 11px; }',
    '.tt-to { display: inline-flex; align-items: center; gap: 5px; min-block-size: 24px; max-inline-size: 100%; padding: 1px 8px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 14%, transparent); border-radius: 999px; background: var(--color-background); font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-to[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); font-weight: 700; }',
    '.tt-to .dv-glyph { inline-size: 12px; block-size: 12px; }',
    '.tt-note { margin: 0; font-size: 11px; color: var(--color-muted-text); }',
    '.tt-res { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; margin: 0; padding: 0; list-style: none; }',
    '.tt-res > li { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 8px; transition: background-color 0.12s ease-out; }',
    '.tt-res > li > span:nth-child(2) { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.tt-res > li:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tt-res > li[aria-selected="true"] { background: color-mix(in srgb, var(--color-primary) 14%, transparent); box-shadow: inset 3px 0 0 var(--color-primary); }',
    '.scene[dir="rtl"] .tt-res > li[aria-selected="true"] { box-shadow: inset -3px 0 0 var(--color-primary); }',
    '.tt-win mark { padding-inline: 1px; border-radius: 3px; color: inherit; background: color-mix(in srgb, var(--color-warning) 42%, transparent); }',
    '.tt-empty { display: grid; justify-items: center; gap: 4px; padding: 22px 10px; text-align: center; color: var(--color-muted-text); }',
    '.tt-empty strong { color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.tt-sesslist { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; margin: 0; padding: 0; list-style: none; }',
    '.tt-sess { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 4px 8px; padding: 8px 8px 8px 10px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); border-radius: 10px; transition: background-color 0.15s ease-out; }',
    '.tt-sess:hover { background: color-mix(in srgb, var(--color-on-surface) 3%, transparent); }',
    '.tt-sess[data-enter="true"] { animation: tt-in 0.3s ease-out; }',
    '.tt-sess > span { display: grid; gap: 3px; min-inline-size: 0; }',
    '.tt-sess strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-sess small { font-size: 11px; color: var(--color-muted-text); }',
    '.tt-sess > div { display: flex; align-items: center; gap: 2px; }',
    '.tt-favs { display: flex; flex-wrap: wrap; gap: 3px; }',
    '.tt-win .tt-favs .dv-fav { inline-size: 14px; block-size: 14px; font-size: 8.5px; border-radius: 4px; }',
    '.tt-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; padding: 10px; border-radius: 10px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.tt-form[data-enter="true"] { animation: tt-in 0.2s ease-out; }',
    '.tt-form > label { font-size: 12px; font-weight: 600; }',
    '.tt-field { inline-size: 100%; min-inline-size: 0; min-block-size: 30px; padding: 4px 8px; border: 1px solid var(--color-control-border); border-radius: 7px; background: var(--color-background); font-size: 13px; color: var(--color-on-surface); }',
    '.tt-field[aria-invalid="true"] { border-color: var(--color-danger); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-danger) 22%, transparent); }',
    '.tt-err { margin: 0; font-size: 11.5px; color: var(--color-danger); }',
    '.tt-btns { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }',
    '.tt-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-block-size: 28px; padding: 3px 12px; border: 0; border-radius: 8px; background: var(--color-primary); color: var(--color-on-primary); font-size: 12.5px; font-weight: 600; transition: transform 0.12s ease-out, background-color 0.15s ease-out, opacity 0.15s ease-out; }',
    '.tt-btn:active:not(:disabled) { transform: scale(0.97); }',
    '.tt-btn:disabled { opacity: 0.45; }',
    '.tt-btn--ghost { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); color: var(--color-on-surface); }',
    '.tt-btn--danger { background: var(--color-danger); color: var(--color-neutral-50); }',
    '.tt-btn .dv-glyph, .tt-btn .hw-icon { inline-size: 14px; block-size: 14px; }',
    '.tt-wide { inline-size: 100%; }',
    '.tt-veil { position: absolute; z-index: 5; inset: 0; display: grid; place-items: center; padding: 14px; background: color-mix(in srgb, var(--color-neutral-950) 22%, transparent); }',
    '.tt-veil[data-enter="true"] { animation: tt-fade 0.18s ease-out; }',
    '.tt-confirm { display: grid; gap: 8px; inline-size: min(300px, 100%); max-block-size: 100%; overflow-y: auto; padding: 16px; border-radius: 12px; background: var(--color-background); box-shadow: 0 18px 40px -12px color-mix(in srgb, var(--color-neutral-950) 50%, transparent); }',
    '.tt-veil[data-enter="true"] .tt-confirm { animation: tt-pop 0.22s cubic-bezier(0.2, 0.8, 0.3, 1.15); }',
    '.tt-confirm h3 { margin: 0; font-size: 14px; }',
    '.tt-confirm p { margin: 0; font-size: 12.5px; color: var(--color-muted-text); }',
    // Notifications at the foot of the window; the extensions menu.
    '.tt-toast { position: absolute; z-index: 60; inset-block-end: 14px; inset-inline: 0; display: flex; align-items: center; gap: 10px; inline-size: max-content; max-inline-size: calc(100% - 24px); margin-inline: auto; padding: 8px 8px 8px 14px; border-radius: 12px; color: var(--color-background); background: color-mix(in srgb, var(--color-on-surface) 92%, transparent); box-shadow: 0 12px 30px -10px color-mix(in srgb, var(--color-neutral-950) 55%, transparent); font-size: 12.5px; }',
    '.tt-toast[data-enter="true"] { animation: tt-rise 0.3s cubic-bezier(0.2, 0.8, 0.3, 1.1); }',
    '.tt-toast > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tt-pop > .tt-toast { z-index: 6; inset-block-end: 10px; inset-inline: 10px; inline-size: auto; max-inline-size: none; }',
    '.tt-toast > button { flex: none; min-block-size: 26px; padding: 2px 10px; border: 0; border-radius: 7px; background: color-mix(in srgb, var(--color-background) 18%, transparent); color: inherit; font-weight: 700; }',
    '.tt-toast .hw-icon { inline-size: 15px; block-size: 15px; }',
    '@keyframes tt-in { from { opacity: 0; transform: translateY(-4px); } }',
    '@keyframes tt-fade { from { opacity: 0; } }',
    '@keyframes tt-pop { from { opacity: 0; transform: scale(0.95); } }',
    '@keyframes tt-rise { from { opacity: 0; transform: translateY(12px); } }',
    '@keyframes tt-shine { from { background-position: 100% 0; } to { background-position: -100% 0; } }',
    '@keyframes tt-load { from { transform: scaleX(0); } to { transform: scaleX(0.85); } }',

    // A page loading (a tab waking up, a reload): a progress line and the page's outline.
    '.tt-loadbar { position: sticky; z-index: 3; inset-block-start: 0; display: block; block-size: 2px; background: var(--color-primary); transform-origin: 0 50%; animation: tt-load 0.45s ease-out forwards; }',
    '.scene[dir="rtl"] .tt-loadbar { transform-origin: 100% 50%; }',
    '.tt-skel { display: grid; gap: 12px; padding: 22px 26px; }',
    '.tt-skel > i { display: block; block-size: 12px; border-radius: 6px; background: linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 7%, transparent) 30%, color-mix(in srgb, var(--color-on-surface) 13%, transparent) 50%, color-mix(in srgb, var(--color-on-surface) 7%, transparent) 70%); background-size: 200% 100%; animation: tt-shine 1.2s linear infinite; }',
    '.tt-skel > i:nth-child(1) { block-size: 22px; inline-size: 55%; }',
    '.tt-skel > i:nth-child(2) { inline-size: 90%; }',
    '.tt-skel > i:nth-child(3) { inline-size: 80%; }',
    '.tt-skel > i:nth-child(4) { block-size: 90px; }',
    '.tt-skel > i:nth-child(5) { inline-size: 70%; }',

    // The web pages behind the tabs.
    '.tt-site { min-block-size: 100%; font-size: 14px; line-height: var(--line-height); color: var(--color-on-surface); background: var(--color-background); }',
    '.tt-site[data-enter="true"] { animation: tt-fade 0.25s ease-out; }',
    '.tt-site h1, .tt-site h2, .tt-site h3 { margin: 0; font-family: var(--font-heading); line-height: 1.3; overflow-wrap: anywhere; }',
    '.tt-site h1 { font-size: 22px; }',
    '.tt-site h2 { font-size: 16px; }',
    '.tt-site p { margin: 0; overflow-wrap: anywhere; }',
    '.tt-sitebar { display: flex; align-items: center; gap: 10px; min-block-size: 46px; padding: 8px 18px; border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.tt-sitebar > strong { flex: 1; min-inline-size: 0; font-family: var(--font-heading); font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-win .tt-sitebar .dv-fav { inline-size: 26px; block-size: 26px; border-radius: 7px; font-size: 13px; }',
    '.tt-ava { display: inline-grid; place-items: center; flex: none; inline-size: 26px; block-size: 26px; border-radius: 50%; font-size: 12px; font-weight: 700; color: var(--color-on-secondary); background: var(--color-secondary); }',
    '.tt-main { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; max-inline-size: 46rem; padding: 18px 22px 30px; }',
    '.tt-link { padding: 0; border: 0; background: none; color: var(--color-accent-text); text-align: start; text-decoration: underline; text-underline-offset: 3px; font-weight: 600; overflow-wrap: anywhere; }',
    '.tt-link:hover { text-decoration-thickness: 2px; }',
    '.tt-pbtn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; justify-self: start; min-block-size: 34px; padding: 6px 16px; border: 0; border-radius: var(--radius-md); background: var(--color-primary); color: var(--color-on-primary); font-weight: 600; transition: transform 0.12s ease-out, filter 0.15s ease-out; }',
    '.tt-pbtn:hover { filter: brightness(1.06); }',
    '.tt-pbtn:active { transform: scale(0.97); }',
    '.tt-pbtn[aria-pressed="true"] { background: var(--color-success); color: var(--color-neutral-50); }',
    '.tt-cta { justify-self: start; align-self: start; flex: none; }',
    '.tt-doctop { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 10px 16px; }',
    '.tt-doctop > div { display: grid; gap: 4px; flex: 1 1 14rem; min-inline-size: 0; }',
    '.tt-pbtn--soft { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); color: var(--color-on-surface); }',
    '.tt-muted { color: var(--color-muted-text); font-size: 12.5px; }',
    '.tt-ok { color: var(--color-success); font-weight: 600; font-size: 13px; }',
    // mail
    '.tt-mail { display: grid; grid-template-columns: 150px minmax(0, 1fr); min-block-size: 100%; }',
    '.tt-mail-side { display: grid; align-content: start; gap: 2px; padding: 14px 10px; border-inline-end: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.tt-mail-side > span { padding: 5px 10px; border-radius: 8px; font-size: 13px; }',
    '.tt-mail-side > span:nth-child(2) { font-weight: 700; background: color-mix(in srgb, var(--color-info) 14%, transparent); }',
    '.tt-mail-side > .tt-pbtn { margin-block-end: 8px; justify-self: stretch; }',
    '.tt-inbox { margin: 0; padding: 0; list-style: none; }',
    '.tt-inbox > li > button { display: grid; grid-template-columns: 10px minmax(0, 9rem) minmax(0, 1fr) auto; align-items: center; gap: 10px; inline-size: 100%; padding: 10px 16px; border: 0; border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 7%, transparent); background: none; text-align: start; font-size: 13px; transition: background-color 0.12s ease-out; }',
    '.tt-inbox > li > button:hover { background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.tt-inbox i { inline-size: 8px; block-size: 8px; border-radius: 50%; }',
    '.tt-inbox [data-new="true"] i { background: var(--color-info); }',
    '.tt-inbox [data-new="true"] strong { font-weight: 800; }',
    '.tt-inbox strong, .tt-inbox span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-inbox span > small { color: var(--color-muted-text); }',
    '.tt-inbox time { color: var(--color-muted-text); font-size: 12px; font-variant-numeric: tabular-nums; }',
    '.tt-msg { display: grid; gap: 12px; padding: 18px 22px 28px; max-inline-size: 44rem; }',
    '.tt-msgfrom { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }',
    '.tt-msgfrom > span:nth-child(2) { display: grid; }',
    // calendar
    '.tt-week { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }',
    '.tt-day { display: grid; align-content: start; gap: 6px; min-block-size: 160px; padding: 8px; border-radius: 12px; background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.tt-day > strong { font-size: 12px; color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.tt-day[data-today="true"] > strong { color: var(--color-danger); }',
    '.tt-ev { display: grid; gap: 2px; padding: 6px 8px; border: 0; border-inline-start: 3px solid var(--color-danger); border-radius: 6px; background: color-mix(in srgb, var(--color-danger) 10%, var(--color-background)); text-align: start; font-size: 12px; overflow-wrap: anywhere; transition: transform 0.15s ease-out, box-shadow 0.15s ease-out; }',
    '.tt-ev:hover { transform: translateY(-1px); }',
    '.tt-ev[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--color-danger); }',
    '.tt-ev small { color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    // docs
    '.tt-paper { display: grid; gap: 12px; max-inline-size: 40rem; margin: 18px auto 30px; padding: 26px 30px; border-radius: 6px; background: var(--color-background); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-on-surface) 14%, transparent), 0 10px 30px -18px color-mix(in srgb, var(--color-on-surface) 30%, transparent); }',
    '.tt-site[data-site="docs"], .tt-site[data-site="recipe"] { background: color-mix(in srgb, var(--color-surface) 70%, var(--color-background)); }',
    '.tt-paper ul, .tt-paper ol { margin: 0; padding-inline-start: 1.3em; display: grid; gap: 4px; }',
    '.tt-others { display: flex; flex-wrap: wrap; gap: 8px 16px; padding-block-start: 10px; border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    // code
    '.tt-state { display: inline-flex; align-items: center; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; color: var(--color-neutral-50); background: var(--color-success); }',
    '.tt-code-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }',
    '.tt-code-head > span:last-child { color: var(--color-muted-text); }',
    '.tt-files { margin: 0; padding: 0; list-style: none; border: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); border-radius: 10px; overflow: hidden; }',
    '.tt-files > li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; padding: 8px 12px; font-size: 13px; }',
    '.tt-files > li + li { border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.tt-files code { font-family: ui-monospace, monospace; font-size: 12.5px; overflow-wrap: anywhere; }',
    '.tt-plus { color: var(--color-success); font-variant-numeric: tabular-nums; }',
    '.tt-minus { color: var(--color-danger); font-variant-numeric: tabular-nums; }',
    '.tt-label { padding: 1px 8px; border-radius: 999px; font-size: 11.5px; background: color-mix(in srgb, var(--color-warning) 22%, transparent); }',
    // shop
    '.tt-product { display: grid; grid-template-columns: minmax(0, 15rem) minmax(0, 1fr); gap: 22px; align-items: start; }',
    '.tt-shot { position: relative; aspect-ratio: 1; border-radius: 16px; background: radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--color-success) 30%, var(--color-background)), color-mix(in srgb, var(--color-success) 8%, var(--color-background)) 70%); overflow: hidden; }',
    '.tt-shot::before { content: ""; position: absolute; inset: 22% 24% 34%; border: 10px solid color-mix(in srgb, var(--color-on-surface) 72%, transparent); border-block-end: 0; border-radius: 999px 999px 0 0; }',
    '.tt-shot::after { content: ""; position: absolute; inset-block: 52% 22%; inset-inline: 18%; border-inline: 26px solid color-mix(in srgb, var(--color-on-surface) 80%, transparent); border-radius: 14px; }',
    '.tt-price { font-family: var(--font-numerals); font-size: 22px; font-weight: 800; }',
    '.tt-stars { color: var(--color-warning); font-weight: 700; }',
    '.tt-feats { margin: 0; padding-inline-start: 1.2em; display: grid; gap: 3px; }',
    '.tt-buy { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }',
    '.tt-cartrows { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }',
    '.tt-cartrows > li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 10px 12px; border-radius: 12px; background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.tt-cartrows > li > span:first-child { flex: 1 1 10rem; min-inline-size: 0; font-weight: 600; overflow-wrap: anywhere; }',
    '.tt-step { display: inline-flex; align-items: center; gap: 4px; }',
    '.tt-step > output { min-inline-size: 1.6em; text-align: center; font-variant-numeric: tabular-nums; }',
    '.tt-step > button { inline-size: 26px; block-size: 26px; padding: 0; border: 1px solid var(--color-control-border); border-radius: 50%; background: var(--color-background); font-weight: 700; line-height: 1; }',
    '.tt-total { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; font-size: 16px; font-weight: 800; }',
    // news
    '.tt-article { display: grid; gap: 12px; max-inline-size: 40rem; padding: 20px 24px 30px; }',
    '.tt-kicker { justify-self: start; padding: 1px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; color: var(--color-on-secondary); background: var(--color-secondary); }',
    '.tt-hero { block-size: 120px; border-radius: 12px; background: linear-gradient(135deg, color-mix(in srgb, var(--color-secondary) 55%, var(--color-background)), color-mix(in srgb, var(--color-primary) 35%, var(--color-background))); }',
    '.tt-heads { margin: 0; padding: 0; list-style: none; display: grid; gap: 2px; }',
    '.tt-heads > li { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.tt-heads > li > i { flex: none; inline-size: 64px; block-size: 42px; border-radius: 8px; background: color-mix(in srgb, var(--color-secondary) 25%, var(--color-background)); }',
    // video
    '.tt-video { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 14rem); gap: 18px; padding: 16px 20px 28px; }',
    '.tt-player { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden; background: radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--color-danger) 45%, var(--color-neutral-900)), var(--color-neutral-950) 75%); }',
    '.tt-player > button { display: grid; place-items: center; inline-size: 54px; block-size: 54px; padding: 0; border: 0; border-radius: 50%; color: var(--color-neutral-50); background: color-mix(in srgb, var(--color-neutral-50) 22%, transparent); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); transition: transform 0.15s ease-out; }',
    '.tt-player > button:hover { transform: scale(1.06); }',
    '.tt-player > button .dv-glyph { inline-size: 24px; block-size: 24px; }',
    '.tt-player > span { position: absolute; inset-inline: 12px; inset-block-end: 10px; block-size: 4px; border-radius: 2px; background: color-mix(in srgb, var(--color-neutral-50) 30%, transparent); overflow: hidden; }',
    '.tt-player > span > i { display: block; block-size: 100%; inline-size: 32%; background: var(--color-danger); transition: inline-size 0.4s ease-out; }',
    '.tt-player[data-playing="true"] > span > i { inline-size: 46%; }',
    '.tt-upnext { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; align-content: start; }',
    '.tt-upnext > li { display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 8px; align-items: center; font-size: 12.5px; }',
    '.tt-upnext > li > i { block-size: 42px; border-radius: 8px; background: linear-gradient(135deg, color-mix(in srgb, var(--color-danger) 40%, var(--color-neutral-800)), var(--color-neutral-900)); }',
    '.tt-upnext > li > span { display: grid; min-inline-size: 0; overflow-wrap: anywhere; }',
    // travel
    '.tt-route { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 12px 14px; border-radius: 12px; background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.tt-route > strong { font-size: 16px; }',
    '.tt-flights { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }',
    '.tt-flights > li { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 8px 16px; padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); border-radius: 12px; transition: border-color 0.15s ease-out, background-color 0.15s ease-out; }',
    '.tt-flights > li[data-on="true"] { border-color: var(--color-info); background: color-mix(in srgb, var(--color-info) 7%, var(--color-background)); }',
    '.tt-flights > li > span:first-child { display: grid; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tt-flights time { font-weight: 700; font-variant-numeric: tabular-nums; }',
    // maps
    '.tt-map { position: relative; block-size: 210px; overflow: hidden; background-color: color-mix(in srgb, var(--color-success) 9%, var(--color-background)); background-image: linear-gradient(color-mix(in srgb, var(--color-on-surface) 7%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 7%, transparent) 1px, transparent 1px); background-size: 28px 28px; }',
    '.tt-map > i { position: absolute; inset-block: 24% 30%; inset-inline: 18% 22%; border: 5px solid var(--color-info); border-block-start-color: transparent; border-inline-end-color: transparent; border-radius: 0 0 0 60px; }',
    '.tt-map > b { position: absolute; inline-size: 16px; block-size: 16px; border-radius: 50% 50% 50% 0; background: var(--color-danger); box-shadow: 0 0 0 3px var(--color-background); }',
    '.tt-map > b:nth-of-type(1) { inset-block-start: calc(24% - 8px); inset-inline-start: calc(18% - 8px); background: var(--color-success); }',
    '.tt-map > b:nth-of-type(2) { inset-block-end: calc(30% - 8px); inset-inline-end: calc(22% - 8px); }',
    '.tt-trip { display: grid; gap: 8px; padding: 14px 16px; border-radius: 12px; background: var(--color-background); box-shadow: var(--shadow-md); }',
    '.tt-trip strong { font-size: 20px; font-family: var(--font-numerals); }',
    '.tt-steps { margin: 0; padding-inline-start: 1.3em; display: grid; gap: 4px; }',
    // recipe
    '.tt-ticks { margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; }',
    '.tt-ticks label { display: flex; align-items: center; gap: 8px; }',
    '.tt-ticks input { accent-color: var(--color-success); }',
    '.tt-ticks input:checked + span { text-decoration: line-through; color: var(--color-muted-text); }',
    // new tab and the «cannot reach» page
    '.tt-newtab { display: grid; justify-items: center; align-content: start; gap: 16px; min-block-size: 100%; padding: 30px 20px; background: radial-gradient(70% 60% at 50% 0%, color-mix(in srgb, var(--color-primary) 10%, transparent), transparent), var(--color-background); }',
    '.tt-bigfind { display: flex; align-items: center; gap: 8px; inline-size: min(30rem, 100%); min-block-size: 42px; padding-inline: 16px; border-radius: 999px; background: var(--color-background); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 14%, transparent), var(--shadow-md); }',
    '.tt-bigfind input { flex: 1; min-inline-size: 0; border: 0; background: none; outline: none; font-size: 14px; }',
    '.tt-bigfind:focus-within { box-shadow: 0 0 0 2px var(--color-focus-ring), var(--shadow-md); }',
    '.tt-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 10px; inline-size: min(34rem, 100%); margin: 0; padding: 0; list-style: none; }',
    '.tt-tiles button { display: grid; justify-items: center; gap: 6px; inline-size: 100%; padding: 10px 4px; border: 0; border-radius: 12px; background: none; font-size: 12px; transition: background-color 0.15s ease-out, transform 0.15s ease-out; }',
    '.tt-tiles button:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); transform: translateY(-2px); }',
    '.tt-win .tt-tiles .dv-fav { inline-size: 36px; block-size: 36px; border-radius: 10px; font-size: 16px; }',
    '.tt-tiles span { max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-widget { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; inline-size: min(30rem, 100%); padding: 12px 14px; border-radius: 14px; background: var(--color-background); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.tt-widget > span:nth-child(2) { display: grid; flex: 1 1 10rem; min-inline-size: 0; }',
    '.tt-widget small { color: var(--color-muted-text); }',
    '.tt-offline { display: grid; justify-items: start; gap: 10px; max-inline-size: 32rem; padding: 40px 28px; }',
    '.tt-offline > .dv-glyph { inline-size: 40px; block-size: 40px; color: var(--color-muted-text); }',

    // The dashboard (the extension's own page in a tab).
    '.tt-dash { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 14px; min-block-size: 100%; padding: 18px 22px 30px; font-size: 13px; background: color-mix(in srgb, var(--color-surface) 60%, var(--color-background)); }',
    '.tt-dhead { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; }',
    '.tt-dhead .tt-logo { inline-size: 40px; block-size: 40px; border-radius: 11px; }',
    '.tt-dhead .tt-logo .dv-glyph { inline-size: 24px; block-size: 24px; }',
    '.tt-dhead > span:last-child { display: grid; flex: 1 1 14rem; min-inline-size: 0; }',
    '.tt-dhead h1 { margin: 0; font-family: var(--font-heading); font-size: 20px; line-height: 1.3; }',
    '.tt-dhead small { color: var(--color-muted-text); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.tt-dnav { display: flex; flex-wrap: wrap; gap: 4px; border-block-end: 1px solid color-mix(in srgb, var(--color-on-surface) 12%, transparent); }',
    '.tt-dnav > button { min-block-size: 32px; padding: 4px 12px; border: 0; border-block-end: 2px solid transparent; background: none; color: var(--color-muted-text); font-weight: 600; transition: color 0.15s ease-out, border-color 0.15s ease-out; }',
    '.tt-dnav > button:hover { color: var(--color-on-surface); }',
    '.tt-dnav > button[aria-selected="true"] { border-block-end-color: var(--color-primary); color: var(--color-accent-text); }',
    '.tt-dtool { position: sticky; z-index: 4; inset-block-start: 6px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 12px; background: var(--color-background); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 9%, transparent), var(--shadow-sm); }',
    '.tt-dtool > label { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; }',
    '.tt-dtool > output { flex: 1 1 8rem; min-inline-size: 0; color: var(--color-muted-text); }',
    '.tt-dtool input, .tt-card-pick { accent-color: var(--color-primary); }',
    '.tt-block { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 6px; margin: -6px; border-radius: 14px; transition: box-shadow 0.15s ease-out; }',
    '.tt-block.is-over { box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 50%, transparent); }',
    '.tt-bhead { display: flex; align-items: center; gap: 8px; }',
    '.tt-bhead h2 { margin: 0; min-inline-size: 0; font-size: 14px; overflow-wrap: anywhere; }',
    '.tt-bhead small { color: var(--color-muted-text); }',
    '.tt-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 170px), 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }',
    '.tt-card { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); border-radius: 12px; overflow: hidden; background: var(--color-background); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 10%, transparent), var(--shadow-sm); transition: transform 0.18s ease-out, box-shadow 0.18s ease-out, opacity 0.15s ease-out; }',
    '.tt-card:hover { transform: translateY(-2px); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 14%, transparent), var(--shadow-md); }',
    '.tt-card[data-sel="true"] { box-shadow: 0 0 0 2px var(--color-primary), var(--shadow-md); }',
    '.tt-card.is-drag { opacity: 0.4; }',
    '.tt-card.is-over { box-shadow: 0 0 0 2px var(--color-primary), var(--shadow-md); transform: translateY(-2px); }',
    '.tt-card[data-enter="true"] { animation: tt-pop 0.25s ease-out; }',
    '.tt-cardopen { display: grid; grid-template-columns: minmax(0, 1fr); padding: 0; border: 0; background: none; text-align: start; }',
    '.tt-cardfoot { display: flex; align-items: center; gap: 8px; padding: 8px 10px; }',
    '.tt-cardfoot > span:last-child { display: grid; flex: 1; min-inline-size: 0; line-height: 1.3; }',
    '.tt-cardfoot strong { font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-cardfoot small { font-size: 11px; color: var(--color-muted-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
    '.tt-card-pick { position: absolute; z-index: 2; inset-block-start: 8px; inset-inline-start: 8px; inline-size: 16px; block-size: 16px; margin: 0; }',
    '.tt-card-x { position: absolute; z-index: 2; inset-block-start: 6px; inset-inline-end: 6px; display: inline-grid; place-items: center; inline-size: 24px; block-size: 24px; padding: 0; border: 0; border-radius: 50%; color: var(--color-on-surface); background: color-mix(in srgb, var(--color-background) 85%, transparent); box-shadow: var(--shadow-sm); opacity: 0.8; transition: opacity 0.12s ease-out; }',
    '.tt-card:hover .tt-card-x, .tt-card-x:focus-visible { opacity: 1; }',
    '.tt-card-x .hw-icon { inline-size: 13px; block-size: 13px; }',
    '.tt-zz { position: absolute; z-index: 1; inset-block-end: 8px; inset-inline-end: 8px; display: inline-flex; align-items: center; gap: 4px; padding: 1px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 700; color: var(--color-background); background: color-mix(in srgb, var(--color-on-surface) 75%, transparent); }',
    '.tt-zz .dv-glyph { inline-size: 11px; block-size: 11px; }',
    // The cards' pictures: a small drawing of each kind of page.
    '.tt-thumb { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: 9px repeat(4, auto); align-content: start; gap: 5px; aspect-ratio: 16 / 9; padding-block-end: 8px; overflow: hidden; background: color-mix(in srgb, var(--color-surface) 80%, var(--color-background)); }',
    '.tt-card[data-sleep="true"] .tt-thumb > i { opacity: 0.4; filter: grayscale(1); }',
    '.tt-thumb > i { display: block; block-size: 7px; margin-inline: 12px; border-radius: 3px; background: color-mix(in srgb, var(--color-on-surface) 14%, transparent); }',
    '.tt-thumb > i:nth-child(1) { block-size: 9px; margin: 0; border-radius: 0; background: var(--color-primary); }',
    '.tt-thumb > i:nth-child(2) { inline-size: 55%; block-size: 10px; margin-block-start: 6px; background: color-mix(in srgb, var(--color-on-surface) 28%, transparent); }',
    '.tt-thumb > i:nth-child(4) { inline-size: 80%; }',
    '.tt-thumb > i:nth-child(5) { inline-size: 65%; }',
    '.tt-thumb[data-tone="secondary"] > i:nth-child(1) { background: var(--color-secondary); }',
    '.tt-thumb[data-tone="success"] > i:nth-child(1) { background: var(--color-success); }',
    '.tt-thumb[data-tone="warning"] > i:nth-child(1) { background: var(--color-warning); }',
    '.tt-thumb[data-tone="danger"] > i:nth-child(1) { background: var(--color-danger); }',
    '.tt-thumb[data-tone="info"] > i:nth-child(1) { background: var(--color-info); }',
    '.tt-thumb[data-tone="neutral"] > i:nth-child(1) { background: var(--color-neutral-500); }',
    '.tt-thumb[data-kind="mail"] > i:not(:nth-child(1)) { inline-size: auto; block-size: 9px; margin-block-start: 0; box-shadow: 0 7px 0 -3px color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.tt-thumb[data-kind="mail"] > i:nth-child(2) { margin-block-start: 6px; }',
    '.tt-thumb[data-kind="shop"] { grid-template-columns: 38% minmax(0, 1fr); }',
    '.tt-thumb[data-kind="shop"] > i:nth-child(1) { grid-column: 1 / -1; }',
    '.tt-thumb[data-kind="shop"] > i:nth-child(2) { grid-row: 2 / span 4; inline-size: auto; block-size: auto; min-block-size: 48px; margin-inline: 10px 0; border-radius: 8px; background: color-mix(in srgb, var(--color-success) 35%, transparent); }',
    '.tt-thumb[data-kind="shop"] > i:nth-child(3) { margin-block-start: 6px; }',
    '.tt-thumb[data-kind="shop"] > i:nth-child(5) { inline-size: 40%; block-size: 12px; background: var(--color-success); }',
    '.tt-thumb[data-kind="news"] > i:nth-child(3) { block-size: 34px; border-radius: 6px; background: linear-gradient(135deg, color-mix(in srgb, var(--color-secondary) 45%, transparent), color-mix(in srgb, var(--color-primary) 30%, transparent)); }',
    '.tt-thumb[data-kind="video"] { background: var(--color-neutral-900); }',
    '.tt-thumb[data-kind="video"] > i:nth-child(2) { inline-size: auto; block-size: 46px; margin-block-start: 6px; border-radius: 6px; background: radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--color-danger) 55%, var(--color-neutral-800)), var(--color-neutral-950)); }',
    '.tt-thumb[data-kind="video"] > i:nth-child(3) { inline-size: 70%; background: color-mix(in srgb, var(--color-neutral-50) 30%, transparent); }',
    '.tt-thumb[data-kind="video"] > i:nth-child(n + 4) { background: color-mix(in srgb, var(--color-neutral-50) 16%, transparent); }',
    '.tt-thumb[data-kind="cal"] { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: 9px 1fr 1fr; }',
    '.tt-thumb[data-kind="cal"] > i:nth-child(1) { grid-column: 1 / -1; }',
    '.tt-thumb[data-kind="cal"] > i:not(:nth-child(1)) { inline-size: auto; block-size: auto; min-block-size: 18px; margin: 4px 6px 0; border-radius: 4px; background: color-mix(in srgb, var(--color-danger) 18%, transparent); }',
    '.tt-thumb[data-kind="cal"] > i:nth-child(3) { background: color-mix(in srgb, var(--color-danger) 45%, transparent); }',
    '.tt-thumb[data-kind="code"] > i:not(:nth-child(1)):not(:nth-child(2)) { box-shadow: -8px 0 0 -2px color-mix(in srgb, var(--color-success) 50%, transparent); }',
    '.tt-thumb[data-kind="code"] > i:nth-child(4) { background: color-mix(in srgb, var(--color-danger) 28%, transparent); }',
    '.tt-thumb[data-kind="travel"] > i:not(:nth-child(1)):not(:nth-child(2)) { inline-size: auto; block-size: 13px; border-radius: 5px; background: color-mix(in srgb, var(--color-info) 18%, transparent); }',
    '.tt-thumb[data-kind="maps"] { background-color: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); background-image: linear-gradient(color-mix(in srgb, var(--color-on-surface) 8%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--color-on-surface) 8%, transparent) 1px, transparent 1px); background-size: 14px 14px; }',
    '.tt-thumb[data-kind="maps"] > i:not(:nth-child(1)) { inline-size: 40%; block-size: 4px; background: var(--color-info); }',
    '.tt-thumb[data-kind="maps"] > i:nth-child(3) { margin-inline-start: 40%; }',
    '.tt-thumb[data-kind="newtab"] > i:nth-child(2) { justify-self: center; inline-size: 60%; block-size: 12px; margin-block-start: 14px; border-radius: 999px; }',
    '.tt-thumb[data-kind="newtab"] > i:nth-child(n + 3) { justify-self: center; inline-size: 40%; }',

    // The dashboard's settings and shortcuts.
    '.tt-side { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }',
    '.tt-side .tt-setrow, .tt-side .tt-exbox { padding: 10px 12px; }',
    '.tt-side > .xt-link { justify-self: start; }',
    '.tt-newtab--ext { display: block; padding: 0; background: none; }',
    '.xt-widget > .tt-widget { inline-size: auto; padding: 0; background: none; box-shadow: none; }',
    '.tt-ntlist { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }',
    '.tt-ntlist > li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 12px; }',
    '.tt-ntlist > li > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tt-settings { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; max-inline-size: 42rem; }',
    '.tt-setrow { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; padding: 12px 14px; border-radius: 12px; background: var(--color-background); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.tt-setrow > span, .tt-setrow > label { display: grid; flex: 1 1 14rem; min-inline-size: 0; gap: 2px; font-weight: 600; }',
    '.tt-setrow small { font-weight: 400; font-size: 12px; color: var(--color-muted-text); }',
    '.tt-select { min-block-size: 30px; padding: 3px 8px; border: 1px solid var(--color-control-border); border-radius: 8px; background: var(--color-background); color: var(--color-on-surface); font-size: 13px; }',
    '.tt-switch { position: relative; flex: none; inline-size: 38px; block-size: 22px; padding: 0; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-on-surface) 20%, transparent); transition: background-color 0.2s ease-out; }',
    '.tt-switch::after { content: ""; position: absolute; inset-block-start: 2px; inset-inline-start: 2px; inline-size: 18px; block-size: 18px; border-radius: 50%; background: var(--color-neutral-50); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-neutral-950) 30%, transparent); transition: translate 0.2s ease-out; }',
    '.tt-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.tt-switch[aria-checked="true"]::after { translate: 16px 0; }',
    '.scene[dir="rtl"] .tt-switch[aria-checked="true"]::after { translate: -16px 0; }',
    '.tt-exbox { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 12px 14px; border-radius: 12px; background: var(--color-background); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.tt-exbox > strong { font-size: 13px; }',
    '.tt-exbox > small { margin-block-start: -6px; font-size: 12px; color: var(--color-muted-text); }',
    '.tt-exlist { display: grid; grid-template-columns: minmax(0, 1fr); gap: 4px; margin: 0; padding: 0; list-style: none; }',
    '.tt-exlist > li { display: flex; align-items: center; gap: 8px; padding-block: 3px; padding-inline: 10px 3px; border-radius: 8px; background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); }',
    '.tt-exlist > li[data-enter="true"] { animation: tt-in 0.25s ease-out; }',
    '.tt-exlist > li > bdi { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tt-exadd { display: flex; flex-wrap: wrap; gap: 6px; }',
    '.tt-exadd > input { flex: 1 1 10rem; inline-size: auto; }',
    '.tt-keys { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; max-inline-size: 42rem; margin: 0; padding: 4px 14px; border-radius: 12px; list-style: none; background: var(--color-background); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-on-surface) 9%, transparent); }',
    '.tt-keys > li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 12px; padding: 8px 0; }',
    '.tt-keys > li + li { border-block-start: 1px solid color-mix(in srgb, var(--color-on-surface) 8%, transparent); }',
    '.tt-keys > li > span { min-inline-size: 0; overflow-wrap: anywhere; }',
    '.tt-keys kbd { padding: 1px 8px; border-radius: 6px; font-family: var(--font-numerals); font-size: 12px; background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); box-shadow: inset 0 -1px 0 color-mix(in srgb, var(--color-on-surface) 16%, transparent); white-space: nowrap; }',
    '.tt-dash h2.tt-sub { margin: 4px 0 0; font-size: 13px; color: var(--color-muted-text); }',

    // A long menu (the open tabs in Window) scrolls inside the screen.
    '.tt-desk .dv-menu { max-block-size: calc(max(var(--sc-view), 300px) - 40px); overflow-y: auto; }',

    '@container scene (max-width: 52rem) {',
    '  .tt-video { grid-template-columns: minmax(0, 1fr); }',
    '  .tt-product { grid-template-columns: minmax(0, 11rem) minmax(0, 1fr); gap: 16px; }',
    '}',
    // A phone: the kit shows only the active tab's title; groups show as coloured dots.
    '@container scene (max-width: 34rem) {',
    '  .tt-win .dv-tab:not(.is-on):not(.tt-pinned) { flex: 0 0 40px; min-inline-size: 40px; }',
    '  .tt-win .dv-tab.is-on:not(.tt-pinned) { flex: 0 0 128px; }',
    '  .tt-chip { inline-size: 12px; block-size: 12px; margin-block-end: 10px; padding: 0; border-radius: 50%; }',
    '  .tt-chip > span { display: none; }',
    '  .tt-mini { opacity: 1; }',
    '  .tt-pop { block-size: auto; }',
    '  .tt-mail { grid-template-columns: minmax(0, 1fr); }',
    '  .tt-mail-side { display: none; }',
    '  .tt-inbox > li > button { grid-template-columns: 10px minmax(0, 1fr) auto; }',
    '  .tt-inbox > li > button > span { grid-column: 2 / -1; }',
    '  .tt-main, .tt-article, .tt-msg { padding: 14px 14px 24px; }',
    '  .tt-paper { margin: 10px; padding: 16px; }',
    '  .tt-week { grid-template-columns: minmax(0, 1fr); }',
    '  .tt-day { min-block-size: 0; }',
    '  .tt-product { grid-template-columns: minmax(0, 1fr); }',
    '  .tt-shot { max-inline-size: 12rem; }',
    '  .tt-flights > li { grid-template-columns: minmax(0, 1fr) auto; }',
    '  .tt-flights > li > button { grid-column: 1 / -1; justify-self: stretch; }',
    '  .tt-video { padding: 12px; }',
    '  .tt-dash { padding: 12px 12px 24px; }',
    '  .tt-grid { grid-template-columns: repeat(auto-fill, minmax(min(100%, 130px), 1fr)); gap: 8px; }',
    '  .tt-toast { inset-inline: 8px; inline-size: auto; max-inline-size: none; }',
    '  .tt-sitebar { padding-inline: 12px; }',
    '}'
  ].join('\n');

  // data-k → its node in the latest drawing (handlers of an older drawing reach the new nodes through it).
  var made = {};
  var deskNode = null;
  var pending = false; // a click closed a popover without drawing anything yet
  var drag = null; // the tab being dragged (a redraw would end the drag: nothing is drawn while it lasts)
  var stripAt = 0; // where the tab strip was scrolled to
  // What each state had open in its previous drawing (only what opens plays its entrance).
  var memo = typeof WeakMap === 'function' ? new WeakMap() : null;

  /* The first state. A tab: id, its history h ([site, page] pairs) and where it stands in it (at), pinned, asleep,
     its group's id (g) and how many minutes it has been idle. Fourteen tabs in this window (three of them repeat a
     page), two in another one; one group, two saved sessions, three recently closed tabs. */
  function start() {
    function tab(id, s, p, o) {
      o = o || {};
      return { id: id, h: [[s, p]], at: 0, pin: !!o.pin, sleep: !!o.sleep, g: o.g || null, idle: o.idle || 0 };
    }
    return {
      tabs: [
        tab(1, 'mail', 0, { pin: true, idle: 2 }),
        tab(2, 'cal', 0, { pin: true, idle: 20 }),
        tab(3, 'docs', 0, { g: 1 }),
        tab(4, 'docs', 1, { g: 1, idle: 12 }),
        tab(5, 'code', 0, { g: 1, idle: 25 }),
        tab(6, 'docs', 0, { sleep: true, idle: 90 }),
        tab(7, 'shop', 0, { idle: 35 }),
        tab(8, 'news', 0, { idle: 50 }),
        tab(9, 'code', 1, { idle: 8 }),
        tab(10, 'shop', 1, { sleep: true, idle: 140 }),
        tab(11, 'video', 0, { idle: 15 }),
        tab(12, 'mail', 0, { sleep: true, idle: 200 }),
        tab(13, 'travel', 0, { idle: 5 }),
        tab(14, 'news', 0, { idle: 30 })
      ],
      other: [tab(15, 'maps', 0, { idle: 75 }), tab(16, 'docs', 2, { idle: 300 })],
      groups: [{ id: 1, name: null, n: 0, site: null, tone: 'primary', open: true }],
      sessions: [
        {
          id: 1,
          name: null,
          n: 0,
          tabs: [
            ['travel', 0],
            ['maps', 0],
            ['recipe', 0],
            ['cal', 0]
          ],
          d: [10, 27]
        },
        {
          id: 2,
          name: null,
          n: 1,
          tabs: [
            ['docs', 0],
            ['docs', 2],
            ['code', 1],
            ['mail', 0],
            ['cal', 0]
          ],
          d: [10, 21]
        }
      ],
      closed: [
        { sp: ['news', 1], ago: 6 },
        { sp: ['recipe', 0], ago: 18 },
        { sp: ['maps', 0], ago: 42 }
      ],
      next: 17,
      nextGroup: 2,
      nextSession: 3,
      active: 3,
      installed: true,
      by: 0,
      q: '',
      pick: 0,
      more: null,
      confirm: false,
      renaming: null,
      rename: '',
      saving: false,
      sname: '',
      sbad: false,
      toast: null,
      tick: 0,
      loading: null,
      typed: null,
      stars: [],
      dsec: 0,
      sel: [],
      opts: { after: 60, keepPinned: true, badge: true },
      exclude: ['mawid.app', 'mashhad.tv'],
      exAdd: '',
      exBad: 0,
      cart: [1, 1],
      added: false,
      paid: false,
      approved: false,
      playing: false,
      flight: -1,
      event: -1,
      driving: false,
      ticks: [false, false, false, false],
      msg: 0,
      shared: 0,
      read: [false, false, false, false, false]
    };
  }

  function fill(s, values) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
    });
  }

  // Search ignores case and the Arabic letters that are often typed one for another (one character for one, so the
  // marks fall on the right letters).
  function norm(s) {
    return String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    var P = T.pop;
    var ext = ctx.ext;
    made = {};
    pending = false;
    var prev = (memo && memo.get(S)) || {};
    var now = {};
    if (memo) memo.set(S, now);
    var winState = S.dvWin === 'min' || S.dvWin === 'full' || S.dvWin === 'closed' ? S.dvWin : 'open';
    var shown = winState === 'open' || winState === 'full';
    if (!shown || S.installed === false) {
      S.xtPop = false;
      S.xtMenu = false;
    }
    // What only lives in the popup ends with it (however it closed: its key, Esc, a click outside).
    if (!S.xtPop) {
      S.q = '';
      S.pick = 0;
      S.more = null;
      S.confirm = false;
      S.saving = false;
    }
    // The kit keeps what was typed in the address field too: it goes when the scene's own does.
    if (typeof S.typed !== 'string') S.xtTyped = null;
    // The window opens again on a new tab after its last tab closed it.
    if (!S.tabs.length) {
      var fresh = mkTab(['newtab', 0]);
      S.tabs = [fresh];
      S.active = fresh.id;
    }
    if (!tabOf(S.active)) S.active = S.tabs[0].id;
    var focusLater = null;

    // The extension on the kit (ctx.ext): its key with the open tabs as its badge (the setting hides it), its popup,
    // its options (the dashboard's settings, or the side panel), Remove and the goodbye page.
    ext.use({
      name: T.name,
      icon: 'menu',
      letter: T.dash.letter,
      mark: function () {
        return glyph('stack');
      },
      installed: S.installed !== false,
      badge: S.opts.badge ? S.tabs.length : 0,
      badgeLabel: plural(T.count, S.tabs.length),
      onOptions:
        ext.shell.settings === 'side-panel'
          ? null
          : function () {
              openDash(2);
            },
      onRemove: removeIt
    });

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
    function focusK() {
      for (var i = 0; i < arguments.length; i++) {
        var name = arguments[i];
        if (!name) continue;
        var n = made[name];
        if (!n || !n.isConnected) n = deskNode && deskNode.querySelector('[data-k="' + name + '"]');
        if (n && n.isConnected && !n.disabled && n.getClientRects().length) {
          n.focus({ preventScroll: name === 'page' });
          return true;
        }
      }
      return false;
    }
    function setThen(patch) {
      ctx.set(patch);
      focusK.apply(null, Array.prototype.slice.call(arguments, 1));
    }
    function key(cls, text, name) {
      var b = el('button', cls, text);
      b.type = 'button';
      if (name) k(b, name);
      return b;
    }
    function glyph(name) {
      var paths = GLYPHS[name];
      if (!paths) return H.devices ? H.devices.glyph(name) : el('span');
      var span = el('span', 'dv-glyph');
      span.setAttribute('aria-hidden', 'true');
      var NS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      paths.forEach(function (d) {
        var p = document.createElementNS(NS, 'path');
        var solid = d.charAt(0) === '*';
        p.setAttribute('d', solid ? d.slice(1) : d);
        p.setAttribute('fill', solid ? 'currentColor' : 'none');
        if (!solid) {
          p.setAttribute('stroke', 'currentColor');
          p.setAttribute('stroke-width', '1.8');
          p.setAttribute('stroke-linecap', 'round');
          p.setAttribute('stroke-linejoin', 'round');
        }
        svg.appendChild(p);
      });
      span.appendChild(svg);
      return span;
    }
    function icon(meaning) {
      var n = ctx.icon(meaning);
      n.setAttribute('aria-hidden', 'true');
      return n;
    }
    function iconKey(cls, art, label, name, fn) {
      var b = key(cls, null, name);
      b.setAttribute('aria-label', label);
      b.title = label;
      b.appendChild(art);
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
    function size(mb) {
      if (mb >= 1000) return fill(T.gb, { n: ctx.num(mb / 1024, { maximumFractionDigits: 1 }) });
      return fill(T.mb, { n: ctx.num(Math.round(mb)) });
    }
    function clock(h, m) {
      return ctx.num(h) + ':' + ctx.num(m, { minimumIntegerDigits: 2 });
    }
    function dateText(d) {
      if (d[0] === TODAY[0] && d[1] === TODAY[1]) return T.today;
      return ctx.num(d[1]) + ' ' + T.months[d[0]];
    }

    // The tabs and what they show.
    function tabOf(id) {
      for (var i = 0; i < S.tabs.length; i++) if (S.tabs[i].id === id) return S.tabs[i];
      return null;
    }
    function otherOf(id) {
      for (var i = 0; i < S.other.length; i++) if (S.other[i].id === id) return S.other[i];
      return null;
    }
    function mkTab(sp) {
      return { id: S.next++, h: [sp], at: 0, pin: false, sleep: false, g: null, idle: 0 };
    }
    function cur(t) {
      return t.h[t.at] || t.h[0];
    }
    function activeTab() {
      return tabOf(S.active) || S.tabs[0];
    }
    function keyOf(sp) {
      return sp[0] + ':' + sp[1];
    }
    function siteName(s) {
      return T.sites[s] ? T.sites[s][0] : '';
    }
    function pageText(sp) {
      var list = T.pages[sp[0]];
      return list ? list[sp[1]] || list[0] : null;
    }
    function titleOf(sp) {
      if (sp[0] === 'newtab') return T.newtab.title;
      if (sp[0] === 'dash') return T.dash.title;
      if (sp[0] === 'offline') return String(sp[1]);
      if (sp[0] === 'bye') return T.ext.bye;
      var p = pageText(sp);
      // A message other than the first one opened: its subject.
      if (sp[0] === 'mail' && sp[1] === 1 && S.msg > 0) return T.pages.mail[0].rows[S.msg][1];
      return p ? p.t : '';
    }
    function letterOf(sp) {
      if (T.sites[sp[0]]) return T.sites[sp[0]][1];
      if (sp[0] === 'dash' || sp[0] === 'bye') return T.dash.letter;
      if (sp[0] === 'newtab') return '+';
      return '!';
    }
    function toneOf(sp) {
      if (SITES[sp[0]]) return SITES[sp[0]].tone;
      return sp[0] === 'dash' || sp[0] === 'bye' ? 'primary' : 'neutral';
    }
    function domainOf(sp) {
      if (SITES[sp[0]]) return SITES[sp[0]].domain;
      if (sp[0] === 'dash') return 'tidy-tabs';
      if (sp[0] === 'offline') return String(sp[1]);
      if (sp[0] === 'bye') return 'tidy-tabs.app';
      return '';
    }
    function urlOf(sp) {
      if (SITES[sp[0]]) return SITES[sp[0]].domain + (SITES[sp[0]].paths[sp[1]] || '');
      if (sp[0] === 'dash') return DASH_URL;
      if (sp[0] === 'offline') return String(sp[1]);
      if (sp[0] === 'bye') return BYE_URL;
      return '';
    }
    function memOf(t) {
      if (t.sleep) return 0;
      var s = cur(t)[0];
      return SITES[s] ? SITES[s].mem : INNER[s] || 40;
    }
    function memory() {
      return S.tabs.reduce(function (sum, t) {
        return sum + memOf(t);
      }, 0);
    }
    function saved() {
      return S.tabs.reduce(function (sum, t) {
        if (!t.sleep) return sum;
        var s = cur(t)[0];
        return sum + (SITES[s] ? SITES[s].mem : INNER[s] || 40);
      }, 0);
    }
    function fav(sp, cls) {
      var f = el('span', 'dv-fav' + (cls ? ' ' + cls : ''), letterOf(sp));
      f.setAttribute('aria-hidden', 'true');
      f.setAttribute('data-tone', toneOf(sp));
      return f;
    }
    function groupOf(t) {
      if (!t || t.g == null) return null;
      for (var i = 0; i < S.groups.length; i++) if (S.groups[i].id === t.g) return S.groups[i];
      return null;
    }
    function groupById(id) {
      for (var i = 0; i < S.groups.length; i++) if (S.groups[i].id === id) return S.groups[i];
      return null;
    }
    function groupName(g) {
      if (g.name != null && g.name !== '') return g.name;
      if (g.site) return siteName(g.site);
      return T.groupNames[g.n] || T.groupNames[1];
    }
    function members(g) {
      return S.tabs.filter(function (t) {
        return t.g === g.id;
      });
    }
    function excluded(t) {
      return S.exclude.indexOf(domainOf(cur(t))) !== -1;
    }
    function sleepable(t) {
      return t.id !== S.active && !excluded(t);
    }
    function sessName(s) {
      return s.name != null ? s.name : T.sess.names[s.n] || '';
    }
    function dupes() {
      var seen = {};
      var order = [];
      S.tabs.forEach(function (t) {
        var kk = keyOf(cur(t));
        if (!seen[kk]) {
          seen[kk] = [];
          order.push(kk);
        }
        seen[kk].push(t);
      });
      var out = [];
      order.forEach(function (kk) {
        var list = seen[kk];
        if (list.length < 2) return;
        var keep =
          list.filter(function (t) {
            return t.id === S.active;
          })[0] ||
          list.filter(function (t) {
            return t.pin;
          })[0] ||
          list.filter(function (t) {
            return !t.sleep;
          })[0] ||
          list[0];
        list.forEach(function (t) {
          if (t !== keep) out.push(t.id);
        });
      });
      return out;
    }
    // Pinned tabs first, then each group's tabs together where its first tab stands; empty groups go.
    function tidy() {
      var pinned = S.tabs.filter(function (t) {
        return t.pin;
      });
      var rest = S.tabs.filter(function (t) {
        return !t.pin;
      });
      var out = pinned.slice();
      var placed = {};
      pinned.forEach(function (t) {
        t.g = null;
      });
      rest.forEach(function (t) {
        if (t.g != null && groupOf(t)) {
          if (placed[t.g]) return;
          placed[t.g] = true;
          rest.forEach(function (u) {
            if (u.g === t.g) out.push(u);
          });
        } else {
          t.g = null;
          out.push(t);
        }
      });
      S.tabs = out;
      S.groups = S.groups.filter(function (g) {
        return S.tabs.some(function (t) {
          return t.g === g.id;
        });
      });
      S.sel = S.sel.filter(function (id) {
        return !!tabOf(id);
      });
    }
    function snap() {
      return JSON.stringify({
        tabs: S.tabs,
        other: S.other,
        groups: S.groups,
        closed: S.closed,
        sessions: S.sessions,
        active: S.active
      });
    }
    function putBack(json) {
      var o = JSON.parse(json);
      Object.keys(o).forEach(function (kk) {
        S[kk] = o[kk];
      });
      S.more = null;
      S.renaming = null;
      if (!tabOf(S.active) && S.tabs.length) S.active = S.tabs[0].id;
    }
    function toast(m, args, undo) {
      S.tick++;
      var id = S.tick;
      S.toast = { id: id, m: m, a: args || {}, undo: undo || null };
      ctx.later(6000, function (s) {
        if (s.toast && s.toast.id === id) s.toast = null;
      });
    }
    function load(id) {
      if (!ctx.live) return;
      S.tick++;
      var n = S.tick;
      S.loading = { id: id, n: n };
      ctx.later(450, function (s) {
        if (s.loading && s.loading.n === n) s.loading = null;
      });
    }

    /* ------------------------------------------------------------ what the user does */

    function switchTab(id, focus) {
      var t = tabOf(id);
      if (!t) return;
      var was = activeTab();
      if (was && was !== t) was.idle = 0;
      var g = groupOf(t);
      if (g) g.open = true;
      S.active = id;
      S.typed = null;
      if (t.sleep) {
        t.sleep = false;
        load(id);
      }
      t.idle = 0;
      setThen({}, focus);
    }
    function step(d) {
      var list = S.tabs.filter(function (t) {
        var g = groupOf(t);
        return !g || g.open || t.id === S.active;
      });
      var i = list.indexOf(activeTab());
      var t = list[(i + d + list.length) % list.length];
      if (t) switchTab(t.id, 'dv-tab-' + t.id);
    }
    function nav(sp) {
      var t = activeTab();
      t.h = t.h.slice(0, t.at + 1).concat([sp]);
      t.at = t.h.length - 1;
      t.sleep = false;
      t.idle = 0;
      S.typed = null;
      load(t.id);
      // As in a browser, the focus goes to the new page.
      setThen({}, 'page');
    }
    function back() {
      var t = activeTab();
      if (t.at > 0) {
        t.at--;
        load(t.id);
        setThen({ typed: null }, 'dv-back', 'dv-forward');
      }
    }
    function forward() {
      var t = activeTab();
      if (t.at < t.h.length - 1) {
        t.at++;
        load(t.id);
        setThen({ typed: null }, 'dv-forward', 'dv-back');
      }
    }
    function reload() {
      load(S.active);
      ctx.set({ typed: null });
    }
    function go(value) {
      var raw = String(value || '').trim();
      if (!raw) return;
      var a = raw
        .replace(/^https?:\/\//i, '')
        .replace(/^www\./i, '')
        .toLowerCase();
      var found = null;
      if (a.indexOf('extension://tidy-tabs') === 0 || a.indexOf('tidy-tabs') === 0) found = ['dash', 0];
      ORDER.forEach(function (s) {
        var d = SITES[s].domain;
        if (found || !(a === d || a.indexOf(d + '/') === 0)) return;
        var p = 0;
        SITES[s].paths.forEach(function (path, i) {
          if (a === d + path) p = i;
        });
        found = [s, p];
      });
      if (!found)
        ORDER.forEach(function (s) {
          if (!found && (norm(siteName(s)) === norm(raw) || SITES[s].domain.split('.')[0] === a)) found = [s, 0];
        });
      nav(found || ['offline', raw]);
      focusK('dv-url');
    }
    function newTab(sp) {
      var t = mkTab(sp || ['newtab', 0]);
      S.tabs.push(t);
      var was = activeTab();
      if (was) was.idle = 0;
      S.active = t.id;
      S.typed = null;
      S.xtPop = false;
      S.xtMenu = false;
      tidy();
      setThen({}, sp ? 'dv-tab-' + t.id : 'dv-url');
    }
    function remove(id) {
      var t = tabOf(id);
      if (!t) return null;
      var at = S.tabs.indexOf(t);
      S.closed.unshift({ sp: cur(t), ago: 0, h: t.h, at: t.at });
      S.closed = S.closed.slice(0, 12);
      S.tabs.splice(at, 1);
      if (S.more === id) S.more = null;
      if (S.active === id && S.tabs.length) {
        var next = S.tabs[at] || S.tabs[at - 1];
        S.active = next.id;
        if (next.sleep) {
          next.sleep = false;
          load(next.id);
        }
      }
      return t;
    }
    // The last tab closes the window, as in a real browser; it opens again on a new tab.
    function lastClosed() {
      if (S.tabs.length) return false;
      S.xtPop = false;
      S.xtMenu = false;
      S.groups = [];
      var t = mkTab(['newtab', 0]);
      S.tabs = [t];
      S.active = t.id;
      setThen({ dvWin: 'closed' }, 'dv-reopen');
      return true;
    }
    function closeTab(id, focus) {
      if (!remove(id)) return;
      tidy();
      if (lastClosed()) return;
      setThen({}, focus, 'dv-tab-' + S.active);
    }
    function closeOthers() {
      var before = snap();
      S.tabs
        .filter(function (t) {
          return t.id !== S.active && !t.pin;
        })
        .map(function (t) {
          return t.id;
        })
        .forEach(remove);
      tidy();
      toast('closedSel', { c: S.closed.length }, before);
      setThen({}, 'dv-tab-' + S.active);
    }
    function reopen(i, focus) {
      var c = S.closed[i];
      if (!c) return;
      S.closed.splice(i, 1);
      var t = mkTab(c.sp);
      if (c.h) {
        t.h = c.h;
        t.at = c.at;
      }
      S.tabs.push(t);
      S.active = t.id;
      load(t.id);
      tidy();
      setThen({}, focus, 'dv-tab-' + t.id);
    }
    function duplicate(id) {
      var t = tabOf(id);
      if (!t) return;
      var d = mkTab(cur(t));
      d.h = t.h.slice();
      d.at = t.at;
      d.g = t.g;
      S.tabs.splice(S.tabs.indexOf(t) + 1, 0, d);
      S.active = d.id;
      tidy();
      setThen({}, 'dv-tab-' + d.id);
    }
    function pinTab(id, focus) {
      var t = tabOf(id);
      if (!t) return;
      t.pin = !t.pin;
      t.g = null;
      if (t.pin) {
        // A pinned tab goes after the others pinned.
        S.tabs.splice(S.tabs.indexOf(t), 1);
        var last = -1;
        S.tabs.forEach(function (u, i) {
          if (u.pin) last = i;
        });
        S.tabs.splice(last + 1, 0, t);
      }
      tidy();
      setThen({}, focus);
    }
    function sleepTab(id, focus) {
      var t = tabOf(id);
      if (!t) return;
      if (t.sleep) {
        t.sleep = false;
        t.idle = 0;
      } else if (sleepable(t)) t.sleep = true;
      setThen({}, focus);
    }
    function sleepOthers(focus) {
      var before = snap();
      var mb = 0;
      var n = 0;
      S.tabs.forEach(function (t) {
        if (t.sleep || !sleepable(t) || (t.pin && S.opts.keepPinned)) return;
        mb += memOf(t);
        t.sleep = true;
        n++;
      });
      if (n) toast('slept', { c: n, mb: mb }, before);
      else toast('nothing');
      setThen({}, focus);
    }
    // The setting «sleep idle tabs after N minutes»: the tabs idle that long go to sleep at once.
    function sleepIdle() {
      var mb = 0;
      var n = 0;
      if (!S.opts.after) return;
      S.tabs.forEach(function (t) {
        if (t.sleep || !sleepable(t) || (t.pin && S.opts.keepPinned) || t.idle < S.opts.after) return;
        mb += memOf(t);
        t.sleep = true;
        n++;
      });
      if (n) toast('slept', { c: n, mb: mb });
    }
    function newGroup(tone) {
      var used = S.groups.map(function (g) {
        return g.tone;
      });
      var free = TONES.filter(function (x) {
        return used.indexOf(x) === -1;
      });
      var g = {
        id: S.nextGroup++,
        name: null,
        n: 1,
        site: null,
        tone: tone || free[0] || TONES[S.groups.length % TONES.length],
        open: true
      };
      S.groups.push(g);
      return g;
    }
    function groupBySite(focus) {
      var before = snap();
      var by = {};
      var order = [];
      S.tabs.forEach(function (t) {
        var s = cur(t)[0];
        if (t.pin || !SITES[s]) return;
        if (!by[s]) {
          by[s] = [];
          order.push(s);
        }
        by[s].push(t);
      });
      S.tabs.forEach(function (t) {
        t.g = null;
      });
      S.groups = [];
      var count = 0;
      order.forEach(function (s) {
        if (by[s].length < 2) return;
        var g = newGroup(TONES[count % TONES.length]);
        g.n = -1;
        g.site = s;
        count++;
        by[s].forEach(function (t) {
          t.g = g.id;
        });
      });
      tidy();
      S.more = null;
      if (count) toast('grouped', { g: count }, before);
      else toast('ungrouped');
      setThen({ by: 0 }, focus);
    }
    function closeDupes() {
      var ids = dupes();
      if (!ids.length) return;
      var before = snap();
      ids.forEach(remove);
      tidy();
      toast('dups', { c: ids.length }, before);
      setThen({ confirm: false }, 'pop-q');
    }
    function moveTo(id, gid, focus) {
      var t = tabOf(id);
      if (!t) return;
      var before = snap();
      t.pin = false;
      var g = null;
      if (gid === 'new') {
        g = newGroup();
        t.g = g.id;
        S.renaming = g.id;
        S.rename = groupName(g);
      } else if (gid == null) {
        t.g = null;
      } else {
        g = groupById(gid);
        if (!g) return;
        t.g = g.id;
        S.tabs.splice(S.tabs.indexOf(t), 1);
        var last = -1;
        S.tabs.forEach(function (u, i) {
          if (u.g === g.id) last = i;
        });
        S.tabs.splice(last + 1, 0, t);
        g.open = true;
      }
      tidy();
      if (g && gid !== 'new') toast('moved', { gid: g.id }, before);
      setThen({ more: gid === 'new' ? null : S.more }, focus);
    }
    // A drop: before another tab (and into its group), into a group, out of the groups, or among the pinned.
    function dropTab(id, where) {
      var t = tabOf(id);
      if (!t) return;
      if (where.before != null) {
        var u = tabOf(where.before);
        if (!u || u === t) return;
        S.tabs.splice(S.tabs.indexOf(t), 1);
        S.tabs.splice(S.tabs.indexOf(u), 0, t);
        t.g = u.g;
        t.pin = u.pin;
      } else if (where.group != null) {
        moveTo(id, where.group);
        return;
      } else if (where.pinned) {
        t.pin = true;
        t.g = null;
      } else {
        t.pin = false;
        t.g = null;
        S.tabs.splice(S.tabs.indexOf(t), 1);
        S.tabs.push(t);
      }
      tidy();
      ctx.set({});
    }
    function moveBy(id, d) {
      var t = tabOf(id);
      if (!t) return;
      var list = S.tabs.filter(function (x) {
        return cur(x)[0] !== 'dash';
      });
      var i = list.indexOf(t);
      var u = list[i + d];
      if (!u) return;
      var a = S.tabs.indexOf(t);
      var b = S.tabs.indexOf(u);
      S.tabs[a] = u;
      S.tabs[b] = t;
      t.g = u.g;
      t.pin = u.pin;
      tidy();
      setThen({}, 'card-' + id);
    }
    function fold(g, focus) {
      g.open = !g.open;
      if (!g.open && activeTab().g === g.id) {
        var out = S.tabs.filter(function (t) {
          var gg = groupOf(t);
          return t.g !== g.id && (!gg || gg.open);
        });
        if (out.length) {
          S.active = out[0].id;
          if (out[0].sleep) {
            out[0].sleep = false;
            load(out[0].id);
          }
        } else g.open = true;
      }
      setThen({}, focus);
    }
    function recolor(g) {
      g.tone = TONES[(TONES.indexOf(g.tone) + 1) % TONES.length];
      setThen({}, 'gdot-' + g.id);
    }
    function startRename(g) {
      setThen({ renaming: g.id, rename: groupName(g) }, 'gname-field');
      var f = made['gname-field'];
      if (f && f.isConnected && ctx.live) f.select();
    }
    function commitRename() {
      var g = groupById(S.renaming);
      var id = S.renaming;
      if (g) {
        var v = String(S.rename || '').trim();
        if (v) g.name = v;
      }
      S.renaming = null;
      return id;
    }
    function bringHere(id) {
      var t = otherOf(id);
      if (!t) return null;
      S.other = S.other.filter(function (x) {
        return x.id !== id;
      });
      t.g = null;
      t.pin = false;
      S.tabs.push(t);
      tidy();
      return t;
    }
    function merge() {
      var before = snap();
      var n = S.other.length;
      S.other.slice().forEach(function (t) {
        bringHere(t.id);
      });
      toast('merged', { c: n }, before);
      setThen({}, 'act-merge', 'pop-q');
    }
    function saveSession() {
      var name = String(S.sname || '').trim();
      if (!name) {
        setThen({ sbad: true }, 'sess-name');
        return;
      }
      var s = {
        id: S.nextSession++,
        name: name,
        n: -1,
        tabs: S.tabs
          .filter(function (t) {
            return cur(t)[0] !== 'newtab';
          })
          .map(function (t) {
            return cur(t).slice();
          }),
        d: TODAY.slice()
      };
      S.sessions.unshift(s);
      S.saving = false;
      S.sbad = false;
      toast('saved', { sid: s.id });
      setThen({}, 'restore-' + s.id, 'sess-save');
    }
    function restoreSession(id) {
      var s = S.sessions.filter(function (x) {
        return x.id === id;
      })[0];
      if (!s) return;
      var before = snap();
      var first = null;
      s.tabs.forEach(function (sp) {
        var t = mkTab(sp.slice());
        if (!first) first = t;
        S.tabs.push(t);
      });
      if (first) {
        S.active = first.id;
        load(first.id);
      }
      tidy();
      toast('restored', { c: s.tabs.length, sid: s.id }, before);
      setThen({}, 'restore-' + id);
    }
    function deleteSession(id) {
      var s = S.sessions.filter(function (x) {
        return x.id === id;
      })[0];
      if (!s) return;
      var before = snap();
      var i = S.sessions.indexOf(s);
      S.sessions.splice(i, 1);
      toast('deleted', { sname: sessName(s) }, before);
      var next = S.sessions[i] || S.sessions[i - 1];
      setThen({}, next ? 'sdel-' + next.id : 'sess-save', 'toast-undo');
    }
    // The popup (the kit's: ext.open, ext.close) on one of its views, the focus on one of its keys (else the
    // search).
    function openPopup(view, then, focus) {
      if (S.installed === false) return;
      S.q = '';
      S.pick = 0;
      S.more = null;
      S.confirm = false;
      S.saving = false;
      if (then) then();
      ext.open(view != null ? VIEWS[view] : null);
      if (focus) popFocus(focus);
    }
    function popFocus(name) {
      if (focusK(name)) ctx.keep({ xtFocus: null });
    }
    function closePopup() {
      if (S.renaming) commitRename();
      ext.close();
    }
    function openDash(sec) {
      var t = S.tabs.filter(function (x) {
        return cur(x)[0] === 'dash';
      })[0];
      if (S.installed === false) return;
      S.dsec = sec || 0;
      S.xtPop = false;
      S.xtMenu = false;
      if (t) switchTab(t.id, 'dnav-' + S.dsec);
      else {
        var d = mkTab(['dash', 0]);
        var at = S.tabs.indexOf(activeTab());
        S.tabs.splice(at + 1, 0, d);
        var was = activeTab();
        if (was) was.idle = 0;
        S.active = d.id;
        d.g = null;
        tidy();
        setThen({}, 'dnav-' + S.dsec);
      }
    }
    function results() {
      var q = norm(String(S.q || '').trim());
      if (!q) return [];
      var out = [];
      S.tabs.concat(S.other).forEach(function (t) {
        var sp = cur(t);
        var hay = [titleOf(sp), domainOf(sp), siteName(sp[0])].map(norm).join(' ');
        if (hay.indexOf(q) !== -1) out.push(t);
      });
      return out;
    }
    function pickResult(t) {
      if (!t) return;
      if (otherOf(t.id)) bringHere(t.id);
      S.xtPop = false;
      S.q = '';
      S.pick = 0;
      switchTab(t.id, 'dv-tab-' + t.id);
    }

    /* ------------------------------------------------------------ small pieces */

    // A text with what was searched marked (the same length after norm, so the places match).
    function marked(text, q) {
      var span = el('span');
      var nq = norm(String(q || '').trim());
      if (!nq) {
        span.textContent = text;
        return span;
      }
      var hay = norm(text);
      var at = 0;
      var i = hay.indexOf(nq);
      while (i !== -1) {
        if (i > at) span.appendChild(document.createTextNode(text.slice(at, i)));
        span.appendChild(el('mark', null, text.slice(i, i + nq.length)));
        at = i + nq.length;
        i = hay.indexOf(nq, at);
      }
      if (at < text.length) span.appendChild(document.createTextNode(text.slice(at)));
      return span;
    }
    function bdi(text) {
      return el('bdi', null, text);
    }
    function switchRole(on, label, name, fn) {
      var b = key('tt-switch', null, name);
      b.setAttribute('role', 'switch');
      b.setAttribute('aria-checked', String(!!on));
      b.setAttribute('aria-label', label);
      b.addEventListener('click', fn);
      return b;
    }

    /* ------------------------------------------------------------ the extension's key and popup */

    // Tab › Add to a new group (and the right-click menu): the popup opens on the new group's name.
    function toNewGroup() {
      S.by = 0;
      if (S.installed === false) {
        moveTo(S.active, 'new');
        commitRename();
        ctx.set({});
        return;
      }
      openPopup(0);
      moveTo(S.active, 'new');
      popFocus('gname-field');
      var f = made['gname-field'];
      if (f && ctx.live) f.select();
    }
    // Save this session: the popup opens on the form with a name suggested.
    function saveAsk() {
      openPopup(
        1,
        function () {
          S.saving = true;
          S.sbad = false;
          S.sname = fill(T.sess.suggest, { d: ctx.num(TODAY[1]) + ' ' + T.months[TODAY[0]] });
        },
        'sess-name'
      );
    }
    // Remove (the kit's extensions menu, asked first): its pages close, the goodbye page opens (as ext-pages says).
    function removeIt() {
      S.tabs = S.tabs.filter(function (t) {
        return cur(t)[0] !== 'dash';
      });
      S.installed = false;
      S.xtPop = false;
      S.xtSide = false;
      if (ext.pages.uninstall !== 'none') newTab(['bye', 0]);
      else if (!lastClosed()) {
        if (!tabOf(S.active)) S.active = S.tabs[0].id;
        setThen({}, 'dv-puzzle');
      }
    }
    // The side panel (ext-shell settings side-panel or both): the settings, and the way to the dashboard.
    function sideNode() {
      var box = el('div', 'tt-side');
      settings(box, 'side-');
      var all = key('xt-link', T.ext.dash, 'side-dash');
      all.addEventListener('click', function () {
        openDash(0);
      });
      box.appendChild(all);
      return box;
    }
    // The right-click menu on a web page: the browser's items, then the extension's (one, or its name with all).
    function pageMenu(node) {
      var B = ext.text.browser;
      var M2 = T.ext.menu;
      node.setAttribute('data-k', 'site');
      return ext.contextMenu(node, {
        k: 'page',
        browser: [
          { label: B[0], run: back, disabled: here.at === 0 },
          { label: B[1], run: reload },
          '-',
          { label: B[2], disabled: true }
        ],
        items: [
          { id: 'group', label: M2[0], run: toNewGroup },
          {
            id: 'sleep',
            label: M2[1],
            run: function () {
              sleepOthers('page');
            }
          },
          { id: 'save', label: M2[2], run: saveAsk },
          {
            id: 'dash',
            label: M2[3],
            run: function () {
              openDash(0);
            }
          }
        ]
      });
    }

    // The popup (ext.popup): the head (the extension's mark, its name, what it holds, the dashboard key, then the
    // kit's settings and close keys), the search of every open tab, then its three views as the shell reaches them
    // (tabs: a row of tabs; single: keys in the head; list: a list). While a search is typed its results stand in
    // the view and no tab is chosen.
    function popupNode() {
      var found = results();
      if (S.pick >= found.length) S.pick = 0;
      var who = el('span', 'tt-pop-who');
      if (ext.shell.icon === 'glyph') {
        var logo = el('span', 'tt-logo');
        logo.appendChild(glyph('stack'));
        who.appendChild(logo);
      } else who.appendChild(ext.tile('xt-tile--head'));
      var hs = el('span');
      hs.appendChild(el('strong', null, T.name));
      hs.appendChild(
        el(
          'small',
          null,
          fill(P.count, { c: plural(T.count, S.tabs.length), g: plural(T.groupsCount, S.groups.length) })
        )
      );
      who.appendChild(hs);
      var dash = iconKey('tt-key', glyph('grid'), P.dash, 'pop-dash', function () {
        openDash(0);
      });

      // The search of all open tabs.
      var find = el('label', 'tt-find');
      find.appendChild(icon('search'));
      var q = k(el('input'), 'pop-q');
      q.type = 'search';
      q.value = S.q || '';
      q.placeholder = P.findHint;
      q.setAttribute('aria-label', P.find);
      q.setAttribute('autocomplete', 'off');
      q.setAttribute('spellcheck', 'false');
      if (found.length) {
        q.setAttribute('role', 'combobox');
        q.setAttribute('aria-expanded', 'true');
        q.setAttribute('aria-controls', 'tt-results');
        q.setAttribute('aria-autocomplete', 'list');
        q.setAttribute('aria-activedescendant', 'tt-res-' + found[S.pick].id);
      }
      q.addEventListener('input', function () {
        // On a list of views (layout list) the results open in the first view.
        ctx.set({ q: q.value, pick: 0, more: null, xtView: S.xtView || (q.value ? VIEWS[0] : '') });
      });
      q.addEventListener('keydown', function (e) {
        var list = results();
        if (!list.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var d = e.key === 'ArrowDown' ? 1 : -1;
          ctx.set({ pick: (S.pick + d + list.length) % list.length });
        } else if (e.key === 'Enter') {
          e.preventDefault();
          pickResult(list[S.pick] || list[0]);
        }
      });
      find.appendChild(q);

      function view(i, fn, summary) {
        return {
          id: VIEWS[i],
          label: P.views[i],
          icon: ['menu', 'home', 'clock'][i],
          summary: summary,
          body: function () {
            var f = document.createDocumentFragment();
            if (S.q) f.appendChild(resultsNode(found));
            else fn(f);
            return f;
          }
        };
      }
      var pop = ext.popup(
        [
          view(0, tabsView, plural(T.count, S.tabs.length)),
          view(1, sessionsView, plural(T.ext.sessCount, S.sessions.length)),
          view(2, closedView, plural(T.count, S.closed.length))
        ],
        {
          title: who,
          keys: [dash],
          before: [find],
          focus: 'pop-q',
          after: [S.confirm ? confirmNode() : null, S.toast ? toastNode() : null]
        }
      );
      pop.classList.add('tt-pop');
      // A search chooses no view; choosing one (a tab, a key of the head, the back key) ends the search (and what was
      // open in the last view).
      if (S.q)
        Array.prototype.forEach.call(pop.querySelectorAll('.xt-ptabs > [aria-selected]'), function (t) {
          t.setAttribute('aria-selected', 'false');
        });
      function leave(e) {
        var t = e.target && e.target.closest ? e.target.closest('[data-k]') : null;
        if (!t || !/^xt-(ptab-|view-|pop-back$)/.test(t.getAttribute('data-k'))) return;
        if (e.type === 'keydown' && !/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) return;
        S.q = '';
        S.more = null;
        S.saving = false;
      }
      pop.addEventListener('click', leave, true);
      pop.addEventListener('keydown', leave, true);
      // Esc closes what is open inside the popup first (the search, a name being typed, the question, a tab's
      // options, the session form); then the kit closes the popup.
      pop.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        var t = e.target;
        if (S.q && t.getAttribute && t.getAttribute('data-k') === 'pop-q') setThen({ q: '', pick: 0 }, 'pop-q');
        else if (S.renaming) {
          var gid = S.renaming;
          setThen({ renaming: null }, 'gname-' + gid);
        } else if (S.confirm) setThen({ confirm: false }, 'act-dups');
        else if (S.more != null) {
          var mid = S.more;
          setThen({ more: null }, 'more-' + mid);
        } else if (S.saving) setThen({ saving: false, sbad: false }, 'sess-save');
        else return;
        e.preventDefault();
      });
      return pop;
    }

    function resultsNode(found) {
      if (!found.length) {
        var none = el('div', 'tt-empty');
        none.setAttribute('role', 'status');
        none.appendChild(el('strong', null, fill(P.none[0], { q: S.q.trim() })));
        none.appendChild(el('span', null, P.none[1]));
        return none;
      }
      var wrap = el('div');
      var ul = el('ul', 'tt-res');
      ul.id = 'tt-results';
      ul.setAttribute('role', 'listbox');
      ul.setAttribute('aria-label', P.results);
      found.forEach(function (t, i) {
        var sp = cur(t);
        var li = k(el('li'), 'res-' + t.id);
        li.id = 'tt-res-' + t.id;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(i === S.pick));
        li.appendChild(fav(sp));
        var txt = el('span');
        var title = marked(titleOf(sp), S.q);
        title.className = 'tt-t';
        txt.appendChild(title);
        var u = el('span', 'tt-u');
        if (siteName(sp[0])) {
          u.appendChild(marked(siteName(sp[0]), S.q));
          u.appendChild(document.createTextNode(' · '));
        }
        var dm = marked(domainOf(sp) || titleOf(sp), S.q);
        dm.setAttribute('dir', 'ltr');
        u.appendChild(el('bdi')).appendChild(dm);
        if (otherOf(t.id)) u.appendChild(document.createTextNode(' · ' + P.otherWin));
        else if (t.id === S.active) u.appendChild(document.createTextNode(' · ' + P.current));
        if (t.sleep) u.appendChild(document.createTextNode(' · ' + P.sleeping));
        txt.appendChild(u);
        li.appendChild(txt);
        li.addEventListener('mousemove', function () {
          if (S.pick !== i) {
            S.pick = i;
            Array.prototype.forEach.call(ul.children, function (x, j) {
              x.setAttribute('aria-selected', String(j === i));
            });
            var qq = made['pop-q'];
            if (qq) qq.setAttribute('aria-activedescendant', li.id);
          }
        });
        li.addEventListener('click', function () {
          pickResult(t);
        });
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      wrap.appendChild(el('p', 'tt-note', P.enter));
      return wrap;
    }

    function meterNode() {
      var used = memory();
      var box = el('div', 'tt-meter');
      var top = el('div', 'tt-meter-top');
      top.appendChild(el('strong', null, P.memory[0]));
      var out = k(el('output'), 'mem');
      out.textContent = size(used);
      top.appendChild(out);
      box.appendChild(top);
      var bar = el('span', 'tt-bar');
      bar.setAttribute('role', 'meter');
      bar.setAttribute('aria-label', P.memory[0]);
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', String(CAP));
      bar.setAttribute('aria-valuenow', String(Math.round(used)));
      bar.setAttribute('aria-valuetext', size(used));
      bar.setAttribute('data-level', used > CAP * 0.6 ? 'high' : 'ok');
      var fillBar = el('i');
      fillBar.style.inlineSize = Math.min(100, (used / CAP) * 100).toFixed(1) + '%';
      bar.appendChild(fillBar);
      box.appendChild(bar);
      var sv = saved();
      box.appendChild(el('small', null, sv ? fill(P.memory[1], { m: size(sv) }) : P.memory[2]));
      return box;
    }

    function tabsView(body) {
      body.appendChild(meterNode());
      var acts = el('div', 'tt-acts');
      var g = key('tt-act', null, 'act-group');
      g.appendChild(glyph('group'));
      g.appendChild(el('span', null, P.acts[0]));
      g.addEventListener('click', function () {
        groupBySite('act-group');
      });
      acts.appendChild(g);
      var dd = dupes().length;
      var d = key('tt-act', null, 'act-dups');
      d.appendChild(glyph('copy'));
      d.appendChild(el('span', null, P.acts[1]));
      if (dd) {
        var cnt = el('b', null, ctx.num(dd));
        d.appendChild(cnt);
      }
      d.disabled = !dd;
      d.setAttribute('aria-haspopup', 'dialog');
      d.addEventListener('click', function () {
        setThen({ confirm: true, more: null }, 'confirm-no');
      });
      acts.appendChild(d);
      var s = key('tt-act', null, 'act-sleep');
      s.appendChild(glyph('moon'));
      s.appendChild(el('span', null, P.acts[2]));
      s.addEventListener('click', function () {
        sleepOthers('act-sleep');
      });
      acts.appendChild(s);
      body.appendChild(acts);

      var by = el('div', 'tt-seg');
      by.style.margin = '0';
      by.setAttribute('role', 'group');
      by.setAttribute('aria-label', P.byLabel);
      P.by.forEach(function (label, i) {
        var b = key(null, label, 'by-' + i);
        b.setAttribute('aria-pressed', String(S.by === i));
        b.addEventListener('click', function () {
          setThen({ by: i, more: null }, 'by-' + i);
        });
        by.appendChild(b);
      });
      body.appendChild(by);

      if (S.by === 1) {
        body.appendChild(section('win', P.thisWin, S.tabs, null));
        if (S.other.length) body.appendChild(otherSection());
        return;
      }
      var pinned = S.tabs.filter(function (t) {
        return t.pin;
      });
      if (pinned.length) body.appendChild(section('pinned', P.pinned, pinned, null));
      var done = {};
      S.tabs.forEach(function (t) {
        var gg = groupOf(t);
        if (!gg || done[gg.id]) return;
        done[gg.id] = true;
        body.appendChild(section('g' + gg.id, groupName(gg), members(gg), gg));
      });
      var loose = S.tabs.filter(function (t) {
        return !t.pin && !groupOf(t);
      });
      if (loose.length || S.groups.length) body.appendChild(section('loose', P.loose, loose, null));
      if (!S.tabs.length) {
        var e = el('div', 'tt-empty');
        e.appendChild(el('strong', null, P.empty[0]));
        e.appendChild(el('span', null, P.empty[1]));
        body.appendChild(e);
      }
      body.appendChild(el('p', 'tt-note', P.dragHint));
    }

    // A section of the list: its head (a group's dot, name, count, fold) and its tabs; a drop target.
    function section(id, label, list, g) {
      var sec = el('section', 'tt-sec');
      var head = el('div', 'tt-ghead');
      if (g) {
        var dot = iconKey('tt-dot', el('span'), fill(P.color, { g: groupName(g) }), 'gdot-' + g.id, function () {
          recolor(g);
        });
        dot.setAttribute('data-tone', g.tone);
        head.appendChild(dot);
        if (S.renaming === g.id) {
          var f = k(el('input', 'tt-gfield'), 'gname-field');
          f.value = S.rename;
          f.setAttribute('aria-label', P.renameLabel);
          f.addEventListener('input', function () {
            ctx.keep({ rename: f.value });
          });
          f.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              var gid = commitRename();
              setThen({}, 'gname-' + gid);
            } else if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              setThen({ renaming: null }, 'gname-' + g.id);
            }
          });
          head.appendChild(f);
        } else {
          // A click on the name renames the group in place.
          var nb = key('tt-gname', groupName(g), 'gname-' + g.id);
          nb.title = fill(P.rename, { g: groupName(g) });
          nb.setAttribute('aria-label', fill(P.rename, { g: groupName(g) }));
          nb.addEventListener('click', function () {
            startRename(g);
          });
          head.appendChild(nb);
          var pen = glyph('edit');
          pen.classList.add('tt-pen');
          head.appendChild(pen);
        }
        head.appendChild(el('small', null, ctx.num(list.length)));
        var fb = iconKey(
          'tt-mini tt-fold',
          icon('chevron'),
          fill(P.fold[g.open ? 0 : 1], { g: groupName(g) }),
          'gfold-' + g.id,
          function () {
            fold(g, 'gfold-' + g.id);
          }
        );
        fb.setAttribute('aria-expanded', String(!!g.open));
        head.appendChild(fb);
      } else {
        head.appendChild(el('strong', null, label));
        head.appendChild(el('small', null, ctx.num(list.length)));
      }
      sec.appendChild(head);
      // The section takes a dragged tab.
      var where =
        g != null ? { group: g.id } : id === 'pinned' ? { pinned: true } : id === 'loose' ? { loose: true } : null;
      if (where) dropZone(sec, where);
      if (!g || g.open) {
        var ul = el('ul', 'tt-list');
        list.forEach(function (t) {
          ul.appendChild(row(t));
        });
        sec.appendChild(ul);
      }
      return sec;
    }

    function dropZone(node, where) {
      node.addEventListener('dragover', function (e) {
        if (drag == null) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        node.classList.add('is-over');
      });
      node.addEventListener('dragleave', function (e) {
        if (!node.contains(e.relatedTarget)) node.classList.remove('is-over');
      });
      node.addEventListener('drop', function (e) {
        if (drag == null) return;
        e.preventDefault();
        e.stopPropagation();
        var id = drag;
        drag = null;
        dropTab(id, where);
      });
    }

    function row(t) {
      var sp = cur(t);
      var li = el('li', 'tt-row');
      li.draggable = true;
      li.setAttribute('data-tab', String(t.id));
      var line = el('div', 'tt-line');
      var open = key('tt-open', null, 'row-' + t.id);
      if (t.id === S.active) open.setAttribute('aria-current', 'page');
      if (t.sleep) open.setAttribute('data-sleep', 'true');
      open.appendChild(fav(sp));
      var txt = el('span');
      var title = el('span', 'tt-t', titleOf(sp));
      if (t.pin) {
        var pt = el('span', 'tt-tag', P.pinnedTag);
        title.appendChild(pt);
      }
      if (t.sleep) {
        var zz = el('span', 'tt-tag');
        zz.appendChild(glyph('moon'));
        zz.appendChild(document.createTextNode(P.sleeping));
        title.appendChild(zz);
      }
      txt.appendChild(title);
      var u = el('span', 'tt-u');
      u.appendChild(bdi(domainOf(sp) || titleOf(sp)));
      txt.appendChild(u);
      open.appendChild(txt);
      open.addEventListener('click', function () {
        switchTab(t.id, 'row-' + t.id);
      });
      line.appendChild(open);
      var more = iconKey('tt-mini', glyph('dots'), fill(P.more, { t: titleOf(sp) }), 'more-' + t.id, function () {
        setThen({ more: S.more === t.id ? null : t.id }, 'more-' + t.id);
      });
      more.setAttribute('aria-expanded', String(S.more === t.id));
      line.appendChild(more);
      line.appendChild(
        iconKey('tt-mini', icon('close'), fill(T.closeTab, { t: titleOf(sp) }), 'rowx-' + t.id, function () {
          var i = S.tabs.indexOf(t);
          var next = S.tabs[i + 1] || S.tabs[i - 1];
          closeTab(t.id, next ? 'row-' + next.id : 'pop-q');
        })
      );
      li.appendChild(line);
      if (S.more === t.id) li.appendChild(moreNode(t));
      li.addEventListener('dragstart', function (e) {
        drag = t.id;
        li.classList.add('is-drag');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          try {
            e.dataTransfer.setData('text/plain', titleOf(sp));
          } catch (x) {
            /* some browsers refuse data here */
          }
        }
      });
      li.addEventListener('dragend', function () {
        drag = null;
        li.classList.remove('is-drag');
      });
      li.addEventListener('dragover', function (e) {
        if (drag == null || drag === t.id) return;
        e.preventDefault();
        e.stopPropagation();
        li.classList.add('is-over');
      });
      li.addEventListener('dragleave', function () {
        li.classList.remove('is-over');
      });
      li.addEventListener('drop', function (e) {
        if (drag == null) return;
        e.preventDefault();
        e.stopPropagation();
        var id = drag;
        drag = null;
        dropTab(id, { before: t.id });
      });
      return li;
    }

    // A tab's options: pin, sleep, move to a group.
    function moreNode(t) {
      var box = el('div', 'tt-more');
      if (entering('more-' + t.id, true)) box.setAttribute('data-enter', 'true');
      var r1 = el('div', 'tt-more-row');
      var pin = key('tt-to', null, 'mpin-' + t.id);
      pin.appendChild(glyph('pin'));
      pin.appendChild(el('span', null, P.pin[t.pin ? 1 : 0]));
      pin.setAttribute('aria-pressed', String(!!t.pin));
      pin.addEventListener('click', function () {
        pinTab(t.id, 'mpin-' + t.id);
      });
      r1.appendChild(pin);
      var sl = key('tt-to', null, 'msleep-' + t.id);
      sl.appendChild(glyph('moon'));
      sl.appendChild(el('span', null, P.sleep[t.sleep ? 1 : 0]));
      sl.setAttribute('aria-pressed', String(!!t.sleep));
      if (!t.sleep && !sleepable(t)) {
        sl.disabled = true;
        r1.appendChild(sl);
        r1.appendChild(el('small', null, P.sleepNo[t.id === S.active ? 0 : 1]));
      } else {
        sl.addEventListener('click', function () {
          sleepTab(t.id, 'msleep-' + t.id);
        });
        r1.appendChild(sl);
      }
      box.appendChild(r1);
      var r2 = el('div', 'tt-more-row');
      r2.setAttribute('role', 'group');
      r2.setAttribute('aria-label', P.moveTo);
      r2.appendChild(el('small', null, P.moveTo));
      S.groups.forEach(function (g) {
        var b = key('tt-to', null, 'mto-' + t.id + '-' + g.id);
        var dot = el('span', 'tt-dot');
        dot.setAttribute('data-tone', g.tone);
        b.appendChild(dot);
        b.appendChild(el('span', null, groupName(g)));
        b.setAttribute('aria-pressed', String(t.g === g.id));
        b.addEventListener('click', function () {
          if (t.g !== g.id) moveTo(t.id, g.id, 'mto-' + t.id + '-' + g.id);
        });
        r2.appendChild(b);
      });
      var nb = key('tt-to', null, 'mto-' + t.id + '-new');
      nb.appendChild(icon('plus'));
      nb.appendChild(el('span', null, P.newGroup));
      nb.addEventListener('click', function () {
        moveTo(t.id, 'new', 'gname-field');
        var f = made['gname-field'];
        if (f && f.isConnected && ctx.live) f.select();
      });
      r2.appendChild(nb);
      if (t.g != null) {
        var ng = key('tt-to', P.noGroup, 'mto-' + t.id + '-none');
        ng.addEventListener('click', function () {
          moveTo(t.id, null, 'more-' + t.id);
        });
        r2.appendChild(ng);
      }
      box.appendChild(r2);
      return box;
    }

    function otherSection() {
      var sec = el('section', 'tt-sec');
      var head = el('div', 'tt-ghead');
      head.appendChild(glyph('windows'));
      head.appendChild(el('strong', null, P.otherWin));
      head.appendChild(el('small', null, ctx.num(S.other.length)));
      var m = key('tt-act', null, 'act-merge');
      m.appendChild(glyph('merge'));
      m.appendChild(el('span', null, P.merge));
      m.addEventListener('click', merge);
      head.appendChild(m);
      sec.appendChild(head);
      var ul = el('ul', 'tt-list');
      S.other.forEach(function (t) {
        var sp = cur(t);
        var li = el('li', 'tt-row');
        var line = el('div', 'tt-line');
        var open = key('tt-open', null, 'orow-' + t.id);
        open.appendChild(fav(sp));
        var txt = el('span');
        txt.appendChild(el('span', 'tt-t', titleOf(sp)));
        var u = el('span', 'tt-u');
        u.appendChild(bdi(domainOf(sp)));
        u.appendChild(document.createTextNode(' · ' + P.moveHere));
        txt.appendChild(u);
        open.appendChild(txt);
        open.addEventListener('click', function () {
          bringHere(t.id);
          switchTab(t.id, 'row-' + t.id);
        });
        line.appendChild(open);
        li.appendChild(line);
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      return sec;
    }

    function confirmNode() {
      var n = dupes().length;
      var veil = el('div', 'tt-veil');
      if (entering('confirm', true)) veil.setAttribute('data-enter', 'true');
      var box = el('div', 'tt-confirm');
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-labelledby', 'tt-confirm-t');
      box.setAttribute('aria-describedby', 'tt-confirm-d');
      var h = el('h3', null, T.confirm[0]);
      h.id = 'tt-confirm-t';
      box.appendChild(h);
      var p = el('p', null, fill(T.confirm[1], { c: plural(T.count, n) }));
      p.id = 'tt-confirm-d';
      box.appendChild(p);
      var btns = el('div', 'tt-btns');
      var no = key('tt-btn tt-btn--ghost', T.confirm[2], 'confirm-no');
      no.addEventListener('click', function () {
        setThen({ confirm: false }, 'act-dups');
      });
      var yes = key('tt-btn tt-btn--danger', fill(T.confirm[3], { n: ctx.num(n) }), 'confirm-yes');
      yes.addEventListener('click', closeDupes);
      btns.appendChild(no);
      btns.appendChild(yes);
      box.appendChild(btns);
      // The focus stays in the question until it is answered.
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        e.preventDefault();
        (box.getRootNode().activeElement === no ? yes : no).focus();
      });
      veil.appendChild(box);
      return veil;
    }

    function sessionsView(body) {
      if (S.saving) {
        var form = el('div', 'tt-form');
        if (entering('sform', true)) form.setAttribute('data-enter', 'true');
        var lab = el('label', null, T.sess.nameLabel);
        lab.htmlFor = 'tt-sname';
        form.appendChild(lab);
        var f = k(el('input', 'tt-field'), 'sess-name');
        f.id = 'tt-sname';
        f.value = S.sname;
        if (S.sbad) {
          f.setAttribute('aria-invalid', 'true');
          f.setAttribute('aria-describedby', 'tt-sname-err');
        }
        f.addEventListener('input', function () {
          ctx.keep({ sname: f.value });
          if (S.sbad && f.value.trim()) ctx.set({ sbad: false });
        });
        f.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            ctx.keep({ sname: f.value });
            saveSession();
          }
        });
        form.appendChild(f);
        if (S.sbad) {
          var err = el('p', 'tt-err', T.sess.bad);
          err.id = 'tt-sname-err';
          err.setAttribute('role', 'alert');
          form.appendChild(err);
        }
        form.appendChild(el('p', 'tt-note', fill(T.sess.hint, { c: plural(T.count, S.tabs.length) })));
        var btns = el('div', 'tt-btns');
        var c = key('tt-btn tt-btn--ghost', T.sess.cancel, 'sess-cancel');
        c.addEventListener('click', function () {
          setThen({ saving: false, sbad: false }, 'sess-save');
        });
        var ok = key('tt-btn', T.sess.ok, 'sess-ok');
        ok.addEventListener('click', saveSession);
        btns.appendChild(c);
        btns.appendChild(ok);
        form.appendChild(btns);
        body.appendChild(form);
      } else {
        var save = key('tt-btn tt-wide', null, 'sess-save');
        save.appendChild(glyph('layers'));
        save.appendChild(el('span', null, T.sess.save));
        save.addEventListener('click', function () {
          setThen(
            {
              saving: true,
              sbad: false,
              sname: fill(T.sess.suggest, { d: ctx.num(TODAY[1]) + ' ' + T.months[TODAY[0]] })
            },
            'sess-name'
          );
          var f2 = made['sess-name'];
          if (f2 && ctx.live) f2.select();
        });
        body.appendChild(save);
      }
      if (!S.sessions.length) {
        var e = el('div', 'tt-empty');
        e.appendChild(el('strong', null, T.sess.empty[0]));
        e.appendChild(el('span', null, T.sess.empty[1]));
        body.appendChild(e);
        return;
      }
      var ul = el('ul', 'tt-sesslist');
      S.sessions.forEach(function (s) {
        var li = el('li', 'tt-sess');
        if (entering('sess-' + s.id, true) && prev.sessSeen) li.setAttribute('data-enter', 'true');
        var info = el('span');
        info.appendChild(el('strong', null, sessName(s)));
        info.appendChild(el('small', null, plural(T.count, s.tabs.length) + ' · ' + dateText(s.d)));
        var favs = el('span', 'tt-favs');
        s.tabs.slice(0, 8).forEach(function (sp) {
          favs.appendChild(fav(sp));
        });
        info.appendChild(favs);
        li.appendChild(info);
        var acts = el('div');
        var r = key('tt-btn tt-btn--ghost', T.sess.restore, 'restore-' + s.id);
        r.setAttribute('aria-label', fill(T.sess.restoreLabel, { s: sessName(s) }));
        r.addEventListener('click', function () {
          restoreSession(s.id);
        });
        acts.appendChild(r);
        acts.appendChild(
          iconKey('tt-mini', glyph('trash'), fill(T.sess.del, { s: sessName(s) }), 'sdel-' + s.id, function () {
            deleteSession(s.id);
          })
        );
        li.appendChild(acts);
        ul.appendChild(li);
      });
      now.sessSeen = true;
      body.appendChild(ul);
    }

    function closedView(body) {
      if (!S.closed.length) {
        var e = el('div', 'tt-empty');
        e.appendChild(el('strong', null, T.closedView.empty[0]));
        e.appendChild(el('span', null, T.closedView.empty[1]));
        body.appendChild(e);
        return;
      }
      var ul = el('ul', 'tt-list');
      S.closed.forEach(function (c, i) {
        var li = el('li', 'tt-row');
        var line = el('div', 'tt-line');
        var open = key('tt-open', null, 'closed-' + i);
        open.appendChild(fav(c.sp));
        var txt = el('span');
        txt.appendChild(el('span', 'tt-t', titleOf(c.sp)));
        var u = el('span', 'tt-u');
        u.appendChild(bdi(domainOf(c.sp) || T.newtab.title));
        u.appendChild(document.createTextNode(' · ' + plural(T.ago, c.ago)));
        txt.appendChild(u);
        open.appendChild(txt);
        open.setAttribute('aria-label', fill(T.closedView.reopenLabel, { t: titleOf(c.sp) }));
        open.addEventListener('click', function () {
          reopen(i, 'closed-' + i);
        });
        line.appendChild(open);
        line.appendChild(
          iconKey(
            'tt-mini',
            glyph('restore'),
            fill(T.closedView.reopenLabel, { t: titleOf(c.sp) }),
            'reopen-' + i,
            function () {
              reopen(i, 'reopen-' + i, 'closed-' + i);
            }
          )
        );
        li.appendChild(line);
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    function toastNode() {
      var a = S.toast.a || {};
      var vals = {
        c: plural(T.count, a.c || 0),
        g: plural(T.groupsCount, a.g || 0),
        m: size(a.mb || 0),
        s: ''
      };
      if (a.sid != null) {
        var s = S.sessions.filter(function (x) {
          return x.id === a.sid;
        })[0];
        vals.s = s ? sessName(s) : '';
      }
      if (a.sname != null) vals.s = a.sname;
      if (a.gid != null) {
        var g = groupById(a.gid);
        vals.g = g ? groupName(g) : '';
      }
      var tn = el('div', 'tt-toast');
      tn.setAttribute('role', 'status');
      if (entering('toast-' + S.toast.id, true)) tn.setAttribute('data-enter', 'true');
      tn.appendChild(icon('check'));
      tn.appendChild(el('span', null, fill(T.toasts[S.toast.m], vals)));
      if (S.toast.undo) {
        var u = key(null, T.undo, 'toast-undo');
        u.addEventListener('click', function () {
          putBack(S.toast.undo);
          S.toast = null;
          setThen({}, S.xtPop ? 'pop-q' : 'dv-tab-' + S.active);
        });
        tn.appendChild(u);
      }
      return tn;
    }

    /* ------------------------------------------------------------ the web pages */

    function siteBar(s) {
      var bar = el('div', 'tt-sitebar');
      bar.appendChild(fav([s, 0]));
      bar.appendChild(el('strong', null, siteName(s)));
      bar.appendChild(el('span', 'tt-ava', T.me));
      return bar;
    }
    function link(text, name, fn) {
      var b = key('tt-link', text, name);
      b.addEventListener('click', fn);
      return b;
    }
    // The pages' main buttons are the identity's own button; a quieter one (cls) is drawn here.
    function pbtn(text, name, fn, cls) {
      var b;
      if (cls) b = key('tt-pbtn ' + cls, text, name);
      else {
        b = ctx.button(text);
        if (b.tagName === 'BUTTON') b.type = 'button';
        b.classList.add('tt-cta');
        k(b, name);
      }
      if (fn) b.addEventListener('click', fn);
      return b;
    }

    function pageNode(t) {
      var sp = cur(t);
      var s = sp[0];
      if (S.loading && S.loading.id === t.id) {
        var wrap0 = el('div', 'tt-site');
        wrap0.setAttribute('aria-busy', 'true');
        wrap0.setAttribute('aria-label', T.loading);
        wrap0.appendChild(el('span', 'tt-loadbar'));
        var sk = el('div', 'tt-skel');
        for (var i = 0; i < 5; i++) sk.appendChild(el('i'));
        wrap0.appendChild(sk);
        return wrap0;
      }
      // The dashboard is the extension's page: gone with it.
      if (s === 'dash') return S.installed === false ? offlinePage(DASH_URL) : dashboard();
      if (s === 'newtab') return newTabPage();
      if (s === 'bye') return byePage();
      if (s === 'offline') return offlinePage(sp[1]);
      var p = pageText(sp);
      var wrap = el('div', 'tt-site');
      wrap.setAttribute('data-site', s);
      if (prev.page && prev.page !== t.id + ':' + t.at && ctx.live) wrap.setAttribute('data-enter', 'true');
      wrap.appendChild(siteBar(s));
      var main = el('div', 'tt-main');
      var draw = {
        mail: mailPage,
        cal: calPage,
        docs: docPage,
        code: codePage,
        shop: shopPage,
        news: newsPage,
        video: videoPage,
        travel: travelPage,
        maps: mapPage,
        recipe: recipePage
      }[s];
      var node = draw(main, p, sp[1]);
      wrap.appendChild(node || main);
      return wrap;
    }

    function mailPage(main, p, i) {
      var rows = T.pages.mail[0].rows;
      if (i === 1) {
        // The message opened: the first one in full, the others from their summary.
        var r0 = rows[S.msg] || rows[0];
        var full = !S.msg;
        var msg = el('div', 'tt-msg');
        msg.appendChild(
          link(p.back, 'mail-back', function () {
            nav(['mail', 0]);
          })
        );
        msg.appendChild(el('h1', null, full ? p.t : r0[1]));
        var from = el('div', 'tt-msgfrom');
        var who0 = full ? p.from : r0[0];
        from.appendChild(el('span', 'tt-ava', who0.charAt(0)));
        var who = el('span');
        who.appendChild(el('strong', null, who0));
        who.appendChild(el('small', 'tt-muted', p.to + ' · ' + clock(r0[3], r0[4])));
        from.appendChild(who);
        msg.appendChild(from);
        (full ? p.body : [r0[2]]).forEach(function (x) {
          msg.appendChild(el('p', null, x));
        });
        if (full)
          msg.appendChild(
            pbtn(p.open, 'mail-open', function () {
              nav(['docs', 0]);
            })
          );
        return msg;
      }
      var box = el('div', 'tt-mail');
      var side = el('div', 'tt-mail-side');
      p.side.forEach(function (x) {
        side.appendChild(el('span', null, x));
      });
      box.appendChild(side);
      var ul = el('ul', 'tt-inbox');
      p.rows.forEach(function (r, j) {
        var li = el('li');
        var b = key(null, null, 'mail-' + j);
        b.setAttribute('data-new', String(r[5] && !S.read[j]));
        b.appendChild(el('i'));
        b.appendChild(el('strong', null, r[0]));
        var sub = el('span', null, r[1] + ' ');
        sub.appendChild(el('small', null, '— ' + r[2]));
        b.appendChild(sub);
        b.appendChild(el('time', null, clock(r[3], r[4])));
        b.addEventListener('click', function () {
          var read = S.read.slice();
          read[j] = true;
          S.read = read;
          S.msg = j;
          nav(['mail', 1]);
        });
        li.appendChild(b);
        ul.appendChild(li);
      });
      box.appendChild(ul);
      return box;
    }

    function calPage(main, p) {
      main.appendChild(el('h1', null, p.t));
      var week = el('div', 'tt-week');
      p.days.forEach(function (d, i) {
        var day = el('div', 'tt-day');
        if (i === 2) day.setAttribute('data-today', 'true');
        day.appendChild(el('strong', null, d + ' ' + ctx.num(i + 29 > 30 ? i - 1 : i + 29)));
        p.events.forEach(function (ev, j) {
          if (ev[0] !== i) return;
          var b = key('tt-ev', null, 'ev-' + j);
          b.setAttribute('aria-pressed', String(S.event === j));
          b.appendChild(el('span', null, ev[2]));
          b.appendChild(el('small', null, clock(ev[1], 0) + ' – ' + clock(ev[1] + 1, 0)));
          b.addEventListener('click', function () {
            setThen({ event: S.event === j ? -1 : j }, 'ev-' + j);
          });
          day.appendChild(b);
        });
        week.appendChild(day);
      });
      main.appendChild(week);
    }

    function docPage(main, p, i) {
      var paper = el('article', 'tt-paper');
      var top = el('div', 'tt-doctop');
      var hd = el('div');
      hd.appendChild(el('h1', null, p.t));
      hd.appendChild(el('span', 'tt-muted', p.meta));
      top.appendChild(hd);
      {
        top.appendChild(
          pbtn(T.share[0], 'doc-share', function () {
            S.tick++;
            var n = S.tick;
            ctx.later(3500, function (st) {
              if (st.shared === n) st.shared = 0;
            });
            setThen({ shared: n }, 'doc-share');
          })
        );
      }
      paper.appendChild(top);
      if (S.shared) {
        var note = el('p', 'tt-ok', '✓ ' + T.share[1]);
        note.setAttribute('role', 'status');
        paper.appendChild(note);
      }
      p.body.forEach(function (x) {
        paper.appendChild(el('p', null, x));
      });
      var ul = el('ul');
      p.list.forEach(function (x) {
        ul.appendChild(el('li', null, x));
      });
      paper.appendChild(ul);
      var others = el('nav', 'tt-others');
      T.pages.docs.forEach(function (d, j) {
        if (j === i) return;
        others.appendChild(
          link(d.t, 'doc-' + j, function () {
            nav(['docs', j]);
          })
        );
      });
      paper.appendChild(others);
      return paper;
    }

    function codePage(main, p, i) {
      if (i === 1) {
        main.appendChild(el('h1', null, p.t));
        var ul = el('ul', 'tt-files');
        p.rows.forEach(function (r) {
          var li = el('li');
          var t = el('span');
          t.appendChild(el('span', 'tt-plus', '● '));
          t.appendChild(document.createTextNode(r[1] + ' '));
          t.appendChild(el('span', 'tt-muted', '#' + ctx.num(r[0], { useGrouping: false })));
          li.appendChild(t);
          li.appendChild(el('span', 'tt-label', r[2]));
          ul.appendChild(li);
        });
        main.appendChild(ul);
        main.appendChild(
          link(p.pr, 'code-pr', function () {
            nav(['code', 0]);
          })
        );
        return;
      }
      var head = el('div', 'tt-code-head');
      head.appendChild(el('h1', null, p.t + ' #' + ctx.num(42)));
      head.appendChild(el('span', 'tt-state', p.state));
      main.appendChild(head);
      var by = el('p', 'tt-muted', p.by + ' ');
      var br = el('code', null, 'checkout-v2');
      br.setAttribute('dir', 'ltr');
      by.appendChild(br);
      main.appendChild(by);
      main.appendChild(el('p', null, p.desc));
      main.appendChild(el('h2', null, p.filesTitle));
      var files = el('ul', 'tt-files');
      p.files.forEach(function (f) {
        var li = el('li');
        var c = el('code', null, f[0]);
        c.setAttribute('dir', 'ltr');
        li.appendChild(c);
        var n = el('span');
        n.appendChild(el('span', 'tt-plus', '+' + ctx.num(f[1]) + ' '));
        n.appendChild(el('span', 'tt-minus', '−' + ctx.num(f[2])));
        li.appendChild(n);
        files.appendChild(li);
      });
      main.appendChild(files);
      var ok = pbtn(S.approved ? p.approved : p.approve, 'code-approve', function () {
        setThen({ approved: !S.approved }, 'code-approve');
      });
      ok.setAttribute('aria-pressed', String(!!S.approved));
      main.appendChild(ok);
      main.appendChild(
        link(p.issues, 'code-issues', function () {
          nav(['code', 1]);
        })
      );
    }

    function money(n, curText) {
      return ctx.num(n) + ' ' + curText;
    }

    function shopPage(main, p, i) {
      if (i === 1) {
        main.appendChild(el('h1', null, p.t));
        var total = 0;
        var ul = el('ul', 'tt-cartrows');
        p.rows.forEach(function (r, j) {
          var qn = S.cart[j] || 0;
          if (!qn) return;
          total += qn * r[1];
          var li = el('li');
          li.appendChild(el('span', null, r[0]));
          var stp = el('span', 'tt-step');
          stp.setAttribute('role', 'group');
          stp.setAttribute('aria-label', p.qty);
          var less = key(null, '−', 'cart-less-' + j);
          less.setAttribute('aria-label', fill(p.less, { t: r[0] }));
          less.addEventListener('click', function () {
            var c = S.cart.slice();
            c[j] = Math.max(0, c[j] - 1);
            setThen({ cart: c, paid: false }, c[j] ? 'cart-less-' + j : 'cart-back');
          });
          stp.appendChild(less);
          stp.appendChild(el('output', null, ctx.num(qn)));
          var more = key(null, '+', 'cart-more-' + j);
          more.setAttribute('aria-label', fill(p.more, { t: r[0] }));
          more.addEventListener('click', function () {
            var c = S.cart.slice();
            c[j] = Math.min(9, c[j] + 1);
            setThen({ cart: c, paid: false }, 'cart-more-' + j);
          });
          stp.appendChild(more);
          li.appendChild(stp);
          li.appendChild(el('strong', null, money(qn * r[1], T.pages.shop[0].cur)));
          ul.appendChild(li);
        });
        if (!total) main.appendChild(el('p', 'tt-muted', p.empty));
        else main.appendChild(ul);
        var tot = el('div', 'tt-total');
        tot.appendChild(el('span', null, p.total));
        tot.appendChild(el('span', null, money(total, T.pages.shop[0].cur)));
        main.appendChild(tot);
        var pay = pbtn(p.pay, 'cart-pay', function () {
          setThen({ paid: true }, 'cart-pay');
        });
        pay.disabled = !total;
        main.appendChild(pay);
        if (S.paid) {
          var note = el('p', 'tt-ok', p.paid);
          note.setAttribute('role', 'status');
          main.appendChild(note);
        }
        main.appendChild(
          link(p.back, 'cart-back', function () {
            nav(['shop', 0]);
          })
        );
        return;
      }
      var box = el('div', 'tt-product');
      box.appendChild(el('div', 'tt-shot'));
      var info = el('div', 'tt-main');
      info.style.padding = '0';
      info.appendChild(el('h1', null, p.t));
      var rate = el('p');
      rate.appendChild(el('span', 'tt-stars', '★ ' + ctx.num(p.rating, { minimumFractionDigits: 1 })));
      rate.appendChild(el('span', 'tt-muted', ' · ' + fill(p.reviewsLabel, { n: ctx.num(p.reviews) })));
      info.appendChild(rate);
      info.appendChild(el('span', 'tt-price', money(p.price, p.cur)));
      info.appendChild(el('p', null, p.desc));
      var ul2 = el('ul', 'tt-feats');
      p.feats.forEach(function (x) {
        ul2.appendChild(el('li', null, x));
      });
      info.appendChild(ul2);
      var buy = el('div', 'tt-buy');
      buy.appendChild(
        pbtn(p.add, 'shop-add', function () {
          var c = S.cart.slice();
          c[0] = Math.min(9, (c[0] || 0) + 1);
          setThen({ cart: c, added: true, paid: false }, 'shop-add');
        })
      );
      var count = S.cart.reduce(function (a, b) {
        return a + b;
      }, 0);
      buy.appendChild(
        link(p.cart + ' (' + ctx.num(count) + ')', 'shop-cart', function () {
          nav(['shop', 1]);
        })
      );
      info.appendChild(buy);
      if (S.added) {
        var ok = el('p', 'tt-ok', '✓ ' + p.added);
        ok.setAttribute('role', 'status');
        info.appendChild(ok);
      }
      box.appendChild(info);
      main.appendChild(box);
    }

    function newsPage(main, p, i) {
      var art = el('article', 'tt-article');
      art.appendChild(el('span', 'tt-kicker', p.kicker));
      art.appendChild(el('h1', null, p.t));
      if (i === 1) {
        var ul = el('ul', 'tt-heads');
        p.rows.forEach(function (r, j) {
          var li = el('li');
          li.appendChild(el('i'));
          if (j === 0)
            li.appendChild(
              link(r, 'news-0', function () {
                nav(['news', 0]);
              })
            );
          else li.appendChild(el('span', null, r));
          ul.appendChild(li);
        });
        art.appendChild(ul);
        return art;
      }
      art.appendChild(el('span', 'tt-muted', p.meta));
      art.appendChild(el('div', 'tt-hero'));
      p.body.forEach(function (x) {
        art.appendChild(el('p', null, x));
      });
      art.appendChild(
        link(p.more, 'news-more', function () {
          nav(['news', 1]);
        })
      );
      return art;
    }

    function videoPage(main, p) {
      var box = el('div', 'tt-video');
      var left = el('div', 'tt-main');
      left.style.padding = '0';
      var player = el('div', 'tt-player');
      player.setAttribute('data-playing', String(!!S.playing));
      var pl = key(null, null, 'video-play');
      pl.setAttribute('aria-label', S.playing ? p.pause : p.play);
      pl.setAttribute('aria-pressed', String(!!S.playing));
      pl.appendChild(glyph(S.playing ? 'pause' : 'play'));
      pl.addEventListener('click', function () {
        setThen({ playing: !S.playing }, 'video-play');
      });
      player.appendChild(pl);
      var prog = el('span');
      prog.appendChild(el('i'));
      player.appendChild(prog);
      left.appendChild(player);
      left.appendChild(el('h1', null, p.t));
      left.appendChild(el('span', 'tt-muted', p.channel + ' · ' + fill(p.viewsLabel, { n: ctx.num(p.views) })));
      box.appendChild(left);
      var side = el('div');
      side.appendChild(el('h2', null, p.nextTitle));
      var ul = el('ul', 'tt-upnext');
      p.next.forEach(function (n) {
        var li = el('li');
        li.appendChild(el('i'));
        var s = el('span');
        s.appendChild(el('strong', null, n[0]));
        s.appendChild(el('small', 'tt-muted', plural(T.length, n[1])));
        li.appendChild(s);
        ul.appendChild(li);
      });
      side.appendChild(ul);
      box.appendChild(side);
      return box;
    }

    function travelPage(main, p) {
      var route = el('div', 'tt-route');
      route.appendChild(el('strong', null, p.from + (rtl ? ' ← ' : ' → ') + p.to));
      var day = rtl
        ? p.day + '، ' + ctx.num(p.date[1]) + ' ' + T.months[p.date[0]]
        : p.day + ', ' + T.months[p.date[0]] + ' ' + ctx.num(p.date[1]);
      route.appendChild(el('span', 'tt-muted', day));
      main.appendChild(el('h1', null, p.t));
      main.appendChild(route);
      var ul = el('ul', 'tt-flights');
      p.rows.forEach(function (r, j) {
        var li = el('li');
        li.setAttribute('data-on', String(S.flight === j));
        var a = el('span');
        a.appendChild(el('strong', null, r[0]));
        var tm = el('span', 'tt-muted');
        tm.appendChild(el('time', null, clock(r[1], r[2]) + ' – ' + clock(r[3], r[4])));
        tm.appendChild(document.createTextNode(' · ' + p.direct));
        a.appendChild(tm);
        li.appendChild(a);
        li.appendChild(el('strong', 'tt-price', money(r[5], p.cur)));
        var b = pbtn(
          S.flight === j ? p.picked : p.pick,
          'flight-' + j,
          function () {
            setThen({ flight: S.flight === j ? -1 : j }, 'flight-' + j);
          },
          S.flight === j ? null : 'tt-pbtn--soft'
        );
        b.setAttribute('aria-pressed', String(S.flight === j));
        li.appendChild(b);
        ul.appendChild(li);
      });
      main.appendChild(ul);
    }

    function mapPage(main, p) {
      var wrap = el('div');
      var map = el('div', 'tt-map');
      map.setAttribute('aria-hidden', 'true');
      map.appendChild(el('i'));
      map.appendChild(el('b'));
      map.appendChild(el('b'));
      wrap.appendChild(map);
      var inner = el('div', 'tt-main');
      var trip = el('div', 'tt-trip');
      trip.appendChild(el('h1', null, p.t));
      trip.appendChild(el('strong', null, plural(T.length, p.min) + ' · ' + fill(p.kmLabel, { n: ctx.num(p.km) })));
      trip.appendChild(el('span', 'tt-muted', p.from + (rtl ? ' ← ' : ' → ') + p.to + ' · ' + p.via));
      var b = pbtn(S.driving ? p.stop : p.go, 'map-go', function () {
        setThen({ driving: !S.driving }, 'map-go');
      });
      b.setAttribute('aria-pressed', String(!!S.driving));
      trip.appendChild(b);
      if (S.driving) {
        var ol = el('ol', 'tt-steps');
        p.steps.forEach(function (x) {
          ol.appendChild(el('li', null, x));
        });
        trip.appendChild(ol);
      }
      inner.appendChild(trip);
      wrap.appendChild(inner);
      return wrap;
    }

    function recipePage(main, p) {
      var paper = el('article', 'tt-paper');
      paper.appendChild(el('h1', null, p.t));
      paper.appendChild(el('span', 'tt-muted', plural(T.length, p.min) + ' · ' + p.serves));
      paper.appendChild(el('h2', null, p.ingTitle));
      var ul = el('ul', 'tt-ticks');
      p.ing.forEach(function (x, j) {
        var li = el('li');
        var lab = el('label');
        var c = k(el('input'), 'ing-' + j);
        c.type = 'checkbox';
        c.checked = !!S.ticks[j];
        c.addEventListener('change', function () {
          var tk = S.ticks.slice();
          tk[j] = c.checked;
          ctx.set({ ticks: tk });
        });
        lab.appendChild(c);
        lab.appendChild(el('span', null, x));
        li.appendChild(lab);
        ul.appendChild(li);
      });
      paper.appendChild(ul);
      paper.appendChild(el('h2', null, p.stepsTitle));
      var ol = el('ol');
      p.steps.forEach(function (x) {
        ol.appendChild(el('li', null, x));
      });
      paper.appendChild(ol);
      return paper;
    }

    // The new tab: the browser's (a search, the sites visited most) with the extension's widget (minimal, today's
    // look), without it (none, or the extension removed), or the extension's own page (dashboard: the widget, the
    // sessions and the closed tabs; a key gives the browser's page back).
    function newTabPage() {
      var N = T.newtab;
      var mine = S.installed !== false && ext.pages.newtab !== 'none';
      if (mine && ext.pages.newtab === 'dashboard' && !S.ntOff) return extNewTab();
      var page = el('div', 'tt-newtab');
      var find = el('label', 'tt-bigfind');
      find.appendChild(icon('search'));
      var q = k(el('input'), 'nt-q');
      q.type = 'search';
      q.placeholder = N.search;
      q.setAttribute('aria-label', N.search);
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          go(q.value);
        }
      });
      find.appendChild(q);
      page.appendChild(find);
      page.appendChild(el('strong', 'tt-muted', N.tiles));
      var ul = el('ul', 'tt-tiles');
      ORDER.slice(0, 8).forEach(function (s) {
        var li = el('li');
        var b = key(null, null, 'tile-' + s);
        b.appendChild(fav([s, 0]));
        b.appendChild(el('span', null, siteName(s)));
        b.addEventListener('click', function () {
          nav([s, 0]);
        });
        li.appendChild(b);
        ul.appendChild(li);
      });
      page.appendChild(ul);
      if (mine) page.appendChild(widget());
      return page;
    }
    function widget() {
      var N = T.newtab;
      var w = el('div', 'tt-widget');
      var lg = el('span', 'tt-logo');
      lg.appendChild(glyph('stack'));
      w.appendChild(lg);
      var tx = el('span');
      tx.appendChild(el('strong', null, N.widget[0]));
      tx.appendChild(el('small', null, fill(N.widget[1], { c: plural(T.count, S.tabs.length), m: size(memory()) })));
      w.appendChild(tx);
      w.appendChild(
        pbtn(N.widget[2], 'nt-dash', function () {
          openDash(0);
        })
      );
      if (S.sessions.length) {
        var s0 = S.sessions[0];
        w.appendChild(
          pbtn(
            fill(N.widget[3], { s: sessName(s0) }),
            'nt-restore',
            function () {
              restoreSession(s0.id);
            },
            'tt-pbtn--soft'
          )
        );
      }
      return w;
    }
    function extNewTab() {
      var page = el('div', 'tt-newtab tt-newtab--ext');
      var sess = el('ul', 'tt-ntlist');
      S.sessions.slice(0, 4).forEach(function (s) {
        var li = el('li');
        li.appendChild(el('span', null, sessName(s)));
        var b = key('xt-link', T.sess.restore, 'nt-sess-' + s.id);
        b.setAttribute('aria-label', fill(T.sess.restoreLabel, { s: sessName(s) }));
        b.addEventListener('click', function () {
          restoreSession(s.id);
        });
        li.appendChild(b);
        sess.appendChild(li);
      });
      var shut = el('ul', 'tt-ntlist');
      S.closed.slice(0, 4).forEach(function (c, i) {
        var li = el('li');
        li.appendChild(el('span', null, titleOf(c.sp)));
        var b = key('xt-link', T.closedView.reopen, 'nt-reopen-' + i);
        b.setAttribute('aria-label', fill(T.closedView.reopenLabel, { t: titleOf(c.sp) }));
        b.addEventListener('click', function () {
          reopen(i);
        });
        li.appendChild(b);
        shut.appendChild(li);
      });
      page.appendChild(
        ext.newTab({
          search: { onSearch: go },
          widgets: [
            { id: 'tabs', title: T.name, body: widget() },
            { id: 'sessions', title: P.views[1], body: S.sessions.length ? sess : el('p', 'tt-note', T.sess.empty[0]) },
            {
              id: 'closed',
              title: P.views[2],
              body: S.closed.length ? shut : el('p', 'tt-note', T.closedView.empty[0])
            }
          ],
          onRestore: function () {
            setThen({ ntOff: true }, 'nt-q');
          }
        })
      );
      return page;
    }
    // The goodbye page after Remove (ext-pages uninstall: survey or simple); its key installs the extension again.
    function byePage() {
      var page = el('div', 'tt-newtab tt-newtab--ext');
      var bye = ext.uninstall({
        reasons: T.ext.reasons,
        onReinstall: function () {
          S.installed = true;
          nav(['dash', 0]);
        }
      });
      if (bye) page.appendChild(bye);
      return page;
    }

    function offlinePage(addr) {
      var page = el('div', 'tt-offline');
      page.appendChild(glyph('browser'));
      page.appendChild(el('h1', null, T.offline[0]));
      var p = el('p', 'tt-muted', fill(T.offline[1], { u: '' }));
      p.appendChild(bdi(String(addr)));
      page.appendChild(p);
      page.appendChild(pbtn(T.offline[2], 'retry', reload));
      return page;
    }

    /* ------------------------------------------------------------ the dashboard */

    function dashboard() {
      var D = T.dash;
      var page = el('div', 'tt-dash');
      var head = el('div', 'tt-dhead');
      var lg = el('span', 'tt-logo');
      lg.appendChild(glyph('stack'));
      head.appendChild(lg);
      var hs = el('span');
      hs.appendChild(el('h1', null, T.name));
      hs.appendChild(
        el(
          'small',
          null,
          fill(D.sub, {
            c: plural(T.count, S.tabs.length),
            g: plural(T.groupsCount, S.groups.length),
            m: size(memory())
          })
        )
      );
      head.appendChild(hs);
      page.appendChild(head);
      var nav2 = el('div', 'tt-dnav');
      nav2.setAttribute('role', 'tablist');
      nav2.setAttribute('aria-label', D.navLabel);
      D.nav.forEach(function (label, i) {
        var b = key(null, label, 'dnav-' + i);
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(S.dsec === i));
        b.addEventListener('click', function () {
          setThen({ dsec: i }, 'dnav-' + i);
        });
        b.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          var d = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
          var to = (i + d + 3) % 3;
          setThen({ dsec: to }, 'dnav-' + to);
        });
        nav2.appendChild(b);
      });
      page.appendChild(nav2);
      if (S.dsec === 1) shortcuts(page);
      else if (S.dsec === 2) settings(page);
      else cards(page);
      return page;
    }

    function cards(page) {
      var D = T.dash;
      var list = S.tabs.filter(function (t) {
        return cur(t)[0] !== 'dash';
      });
      var sel = S.sel.filter(function (id) {
        return list.some(function (t) {
          return t.id === id;
        });
      });
      var tool = el('div', 'tt-dtool');
      var all = el('label');
      var box = k(el('input'), 'sel-all');
      box.type = 'checkbox';
      box.checked = sel.length > 0 && sel.length === list.length;
      box.indeterminate = sel.length > 0 && sel.length < list.length;
      box.disabled = !list.length;
      box.addEventListener('change', function () {
        ctx.set({
          sel: box.checked
            ? list.map(function (t) {
                return t.id;
              })
            : []
        });
      });
      all.appendChild(box);
      all.appendChild(document.createTextNode(D.selectAll));
      tool.appendChild(all);
      var out = el('output', null, plural(D.selected, sel.length));
      out.setAttribute('aria-live', 'polite');
      tool.appendChild(out);
      var bx = key('tt-btn tt-btn--danger', null, 'sel-close');
      bx.appendChild(icon('close'));
      bx.appendChild(el('span', null, D.acts[0]));
      bx.disabled = !sel.length;
      bx.addEventListener('click', function () {
        var before = snap();
        var n = sel.length;
        sel.forEach(remove);
        S.sel = [];
        tidy();
        toast('closedSel', { c: n }, before);
        setThen({}, 'sel-all');
      });
      tool.appendChild(bx);
      var bg = key('tt-btn tt-btn--ghost', null, 'sel-group');
      bg.appendChild(glyph('group'));
      bg.appendChild(el('span', null, D.acts[1]));
      bg.disabled = sel.length < 1;
      bg.addEventListener('click', function () {
        var before = snap();
        var g = newGroup();
        sel.forEach(function (id) {
          var t = tabOf(id);
          if (!t) return;
          t.pin = false;
          t.g = g.id;
        });
        // tidy() gathers the group where its first tab stands.
        S.sel = [];
        tidy();
        toast('groupedSel', { c: members(g).length }, before);
        setThen({}, 'sel-all');
      });
      tool.appendChild(bg);
      var bs = key('tt-btn tt-btn--ghost', null, 'sel-sleep');
      bs.appendChild(glyph('moon'));
      bs.appendChild(el('span', null, D.acts[2]));
      bs.disabled = !sel.length;
      bs.addEventListener('click', function () {
        var n = 0;
        sel.forEach(function (id) {
          var t = tabOf(id);
          if (t && !t.sleep && sleepable(t)) {
            t.sleep = true;
            n++;
          }
        });
        S.sel = [];
        toast('sleptSel', { c: n });
        setThen({}, 'sel-all');
      });
      tool.appendChild(bs);
      if (sel.length) {
        var cl = key('tt-btn tt-btn--ghost', D.acts[3], 'sel-clear');
        cl.addEventListener('click', function () {
          setThen({ sel: [] }, 'sel-all');
        });
        tool.appendChild(cl);
      }
      page.appendChild(tool);
      page.appendChild(el('p', 'tt-note', D.hint));
      if (!list.length) {
        page.appendChild(el('p', 'tt-empty', D.empty));
        return;
      }
      // Blocks: the pinned, each group, then the rest.
      var blocks = [];
      var pinned = list.filter(function (t) {
        return t.pin;
      });
      if (pinned.length) blocks.push({ id: 'pinned', label: P.pinned, tabs: pinned, where: { pinned: true } });
      var done = {};
      list.forEach(function (t) {
        var g = groupOf(t);
        if (!g || done[g.id]) return;
        done[g.id] = true;
        blocks.push({
          id: 'g' + g.id,
          label: groupName(g),
          g: g,
          tabs: list.filter(function (u) {
            return u.g === g.id;
          }),
          where: { group: g.id }
        });
      });
      var loose = list.filter(function (t) {
        return !t.pin && !groupOf(t);
      });
      if (loose.length) blocks.push({ id: 'loose', label: P.loose, tabs: loose, where: { loose: true } });
      blocks.forEach(function (b) {
        var sec = el('section', 'tt-block');
        var h = el('div', 'tt-bhead');
        if (b.g) {
          var dot = el('span', 'tt-dot');
          dot.setAttribute('data-tone', b.g.tone);
          h.appendChild(dot);
        }
        var h2 = el('h2', null, b.label);
        h2.id = 'tt-b-' + b.id;
        h.appendChild(h2);
        h.appendChild(el('small', null, plural(T.count, b.tabs.length)));
        sec.appendChild(h);
        dropZone(sec, b.where);
        var ul = el('ul', 'tt-grid');
        ul.setAttribute('aria-labelledby', 'tt-b-' + b.id);
        b.tabs.forEach(function (t) {
          ul.appendChild(card(t, sel.indexOf(t.id) !== -1));
        });
        sec.appendChild(ul);
        page.appendChild(sec);
      });
    }

    function thumb(sp) {
      var th = el('span', 'tt-thumb');
      th.setAttribute('aria-hidden', 'true');
      th.setAttribute('data-kind', SITES[sp[0]] ? SITES[sp[0]].kind : sp[0]);
      th.setAttribute('data-tone', toneOf(sp));
      for (var i = 0; i < 5; i++) th.appendChild(el('i'));
      return th;
    }

    function card(t, on) {
      var D = T.dash;
      var sp = cur(t);
      var li = el('li', 'tt-card');
      li.draggable = true;
      li.setAttribute('data-tab', String(t.id));
      if (on) li.setAttribute('data-sel', 'true');
      if (t.sleep) li.setAttribute('data-sleep', 'true');
      if (entering('card-' + t.id, true) && prev.cardsSeen) li.setAttribute('data-enter', 'true');
      var pick = k(el('input', 'tt-card-pick'), 'pick-' + t.id);
      pick.type = 'checkbox';
      pick.checked = on;
      pick.setAttribute('aria-label', fill(D.pick, { t: titleOf(sp) }));
      pick.addEventListener('change', function () {
        var s = S.sel.filter(function (x) {
          return x !== t.id;
        });
        if (pick.checked) s.push(t.id);
        ctx.set({ sel: s });
      });
      li.appendChild(pick);
      var open = key('tt-cardopen', null, 'card-' + t.id);
      open.setAttribute('aria-label', fill(D.open, { t: titleOf(sp) }) + (t.sleep ? ' · ' + P.sleeping : ''));
      open.appendChild(thumb(sp));
      var foot = el('span', 'tt-cardfoot');
      foot.appendChild(fav(sp));
      var tx = el('span');
      tx.appendChild(el('strong', null, titleOf(sp)));
      var dm = el('small');
      dm.appendChild(bdi(domainOf(sp) || T.newtab.title));
      tx.appendChild(dm);
      foot.appendChild(tx);
      open.appendChild(foot);
      open.addEventListener('click', function () {
        switchTab(t.id, 'dv-tab-' + t.id);
      });
      open.addEventListener('keydown', function (e) {
        if (!e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
        e.preventDefault();
        moveBy(t.id, (e.key === 'ArrowRight') !== rtl ? 1 : -1);
      });
      li.appendChild(open);
      if (t.sleep) {
        var zz = el('span', 'tt-zz');
        zz.appendChild(glyph('moon'));
        zz.appendChild(document.createTextNode(P.sleeping));
        li.appendChild(zz);
      }
      var x = iconKey('tt-card-x', icon('close'), fill(T.closeTab, { t: titleOf(sp) }), 'cardx-' + t.id, function () {
        var list = S.tabs.filter(function (u) {
          return cur(u)[0] !== 'dash';
        });
        var i = list.indexOf(t);
        var next = list[i + 1] || list[i - 1];
        closeTab(t.id, next ? 'card-' + next.id : 'sel-all');
      });
      li.appendChild(x);
      li.addEventListener('dragstart', function (e) {
        drag = t.id;
        li.classList.add('is-drag');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          try {
            e.dataTransfer.setData('text/plain', titleOf(sp));
          } catch (err) {
            /* refused */
          }
        }
      });
      li.addEventListener('dragend', function () {
        drag = null;
        li.classList.remove('is-drag');
      });
      li.addEventListener('dragover', function (e) {
        if (drag == null || drag === t.id) return;
        e.preventDefault();
        e.stopPropagation();
        li.classList.add('is-over');
      });
      li.addEventListener('dragleave', function (e) {
        if (!li.contains(e.relatedTarget)) li.classList.remove('is-over');
      });
      li.addEventListener('drop', function (e) {
        if (drag == null) return;
        e.preventDefault();
        e.stopPropagation();
        var id = drag;
        drag = null;
        dropTab(id, { before: t.id });
      });
      now.cardsSeen = true;
      return li;
    }

    function shortcuts(page) {
      var D = T.dash;
      [
        [D.keysHeads[0], D.keys, KEYS],
        [D.keysHeads[1], D.bkeys, BKEYS]
      ].forEach(function (part, j) {
        page.appendChild(el('h2', 'tt-sub', part[0]));
        var ul = el('ul', 'tt-keys');
        part[1].forEach(function (label, i) {
          var li = el('li');
          li.appendChild(el('span', null, label));
          var kb = el('kbd', null, part[2][i]);
          kb.setAttribute('dir', 'ltr');
          li.appendChild(kb);
          ul.appendChild(li);
        });
        if (j === 0) ul.setAttribute('data-k', 'keys');
        page.appendChild(ul);
      });
      page.appendChild(el('p', 'tt-note', D.keysNote));
    }

    // The settings: in the dashboard, and in the side panel (pre «side-» keeps their keys and ids apart).
    function settings(page, pre) {
      pre = pre || '';
      var D = T.dash.set;
      var box = el('div', 'tt-settings');
      var r1 = el('div', 'tt-setrow');
      var l1 = el('span');
      var lt = el('label', null, D.after);
      lt.htmlFor = 'tt-' + pre + 'after';
      l1.appendChild(lt);
      var hint = el('small', null, D.afterHint);
      hint.id = 'tt-' + pre + 'after-hint';
      l1.appendChild(hint);
      r1.appendChild(l1);
      var sel = k(el('select', 'tt-select'), pre + 'set-after');
      sel.id = 'tt-' + pre + 'after';
      sel.setAttribute('aria-describedby', 'tt-' + pre + 'after-hint');
      AFTER.forEach(function (m) {
        var o = el('option', null, plural(T.minutes, m));
        o.value = String(m);
        if (m === S.opts.after) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', function () {
        S.opts.after = Number(sel.value);
        sleepIdle();
        setThen({}, pre + 'set-after');
      });
      r1.appendChild(sel);
      box.appendChild(r1);
      [
        ['keepPinned', D.keepPinned],
        ['badge', D.badge]
      ].forEach(function (o) {
        var r = el('div', 'tt-setrow');
        var lab = el('span', null, o[1]);
        lab.id = 'tt-' + pre + 'set-' + o[0];
        r.appendChild(lab);
        var sw = switchRole(S.opts[o[0]], o[1], pre + 'set-' + o[0], function () {
          S.opts[o[0]] = !S.opts[o[0]];
          setThen({}, pre + 'set-' + o[0]);
        });
        sw.removeAttribute('aria-label');
        sw.setAttribute('aria-labelledby', 'tt-' + pre + 'set-' + o[0]);
        r.appendChild(sw);
        box.appendChild(r);
      });
      var ex = el('div', 'tt-exbox');
      ex.appendChild(el('strong', null, D.exTitle));
      ex.appendChild(el('small', null, D.exHint));
      var ul = el('ul', 'tt-exlist');
      S.exclude.forEach(function (d, i) {
        var li = el('li');
        if (entering('ex-' + d, true) && prev.exSeen) li.setAttribute('data-enter', 'true');
        li.appendChild(bdi(d));
        li.appendChild(
          iconKey('tt-mini', icon('close'), fill(D.exRemove, { s: d }), pre + 'exrm-' + i, function () {
            var list = S.exclude.slice();
            list.splice(i, 1);
            setThen({ exclude: list }, list.length ? pre + 'exrm-' + Math.min(i, list.length - 1) : pre + 'ex-add');
          })
        );
        ul.appendChild(li);
      });
      now.exSeen = true;
      if (!S.exclude.length) ex.appendChild(el('p', 'tt-note', D.exEmpty));
      else ex.appendChild(ul);
      var add = el('div', 'tt-exadd');
      var f = k(el('input', 'tt-field'), pre + 'ex-add');
      f.value = S.exAdd;
      f.placeholder = 'example.com';
      f.setAttribute('dir', 'ltr');
      f.setAttribute('aria-label', D.exLabel);
      f.setAttribute('spellcheck', 'false');
      if (S.exBad) {
        f.setAttribute('aria-invalid', 'true');
        f.setAttribute('aria-describedby', 'tt-' + pre + 'ex-err');
      }
      function addSite() {
        var v = String(f.value || '')
          .trim()
          .toLowerCase()
          .replace(/^https?:\/\//, '')
          .replace(/^www\./, '')
          .replace(/\/.*$/, '');
        if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v)) {
          setThen({ exAdd: f.value, exBad: 1 }, pre + 'ex-add');
          return;
        }
        if (S.exclude.indexOf(v) !== -1) {
          setThen({ exAdd: f.value, exBad: 2 }, pre + 'ex-add');
          return;
        }
        setThen({ exclude: S.exclude.concat([v]), exAdd: '', exBad: 0 }, pre + 'ex-add');
      }
      f.addEventListener('input', function () {
        ctx.keep({ exAdd: f.value });
        if (S.exBad) ctx.set({ exBad: 0 });
      });
      f.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          addSite();
        }
      });
      add.appendChild(f);
      var ab = key('tt-btn', D.exAdd, pre + 'ex-addkey');
      ab.addEventListener('click', addSite);
      add.appendChild(ab);
      ex.appendChild(add);
      if (S.exBad) {
        var err = el('p', 'tt-err', D.exBad[S.exBad - 1]);
        err.id = 'tt-' + pre + 'ex-err';
        err.setAttribute('role', 'alert');
        ex.appendChild(err);
      }
      box.appendChild(ex);
      page.appendChild(box);
    }

    /* ------------------------------------------------------------ the browser's menus */

    var here = activeTab();
    var hereSp = cur(here);
    var M = T.menus;
    var menus = [
      {
        label: M[0],
        items: [
          {
            label: T.file[0],
            keys: '⌘T',
            run: function () {
              newTab();
            }
          },
          {
            label: T.file[1],
            keys: '⇧⌘T',
            disabled: !S.closed.length,
            run: function () {
              reopen(0);
            }
          },
          '-',
          {
            label: T.file[2],
            keys: '⌘W',
            run: function () {
              closeTab(S.active);
            }
          },
          {
            label: T.file[3],
            keys: '⇧⌘W',
            run: function () {
              setThen({ dvWin: 'closed', xtPop: false, xtMenu: false }, 'dv-reopen');
            }
          }
        ]
      },
      {
        label: M[1],
        items: [
          { label: T.view[0], keys: '⌘R', run: reload },
          '-',
          {
            label: winState === 'full' ? T.view[2] : T.view[1],
            keys: '⌃⌘F',
            run: function () {
              ctx.set({ dvWin: winState === 'full' ? 'open' : 'full' });
            }
          }
        ]
      },
      {
        label: M[2],
        items: [
          { label: T.history[0], keys: '⌘[', disabled: here.at === 0, run: back },
          { label: T.history[1], keys: '⌘]', disabled: here.at >= here.h.length - 1, run: forward },
          '-',
          { label: T.history[2], disabled: true }
        ].concat(
          S.closed.length
            ? S.closed.slice(0, 6).map(function (c, i) {
                return {
                  label: titleOf(c.sp),
                  run: function () {
                    reopen(i);
                  }
                };
              })
            : [{ label: T.history[3], disabled: true }]
        )
      },
      {
        label: M[3],
        items: [
          {
            label: T.tabMenu[0],
            keys: rtl ? '⌥⌘←' : '⌥⌘→',
            run: function () {
              step(1);
            }
          },
          {
            label: T.tabMenu[1],
            keys: rtl ? '⌥⌘→' : '⌥⌘←',
            run: function () {
              step(-1);
            }
          },
          '-',
          {
            label: here.pin ? T.tabMenu[3] : T.tabMenu[2],
            run: function () {
              pinTab(S.active);
            }
          },
          {
            label: T.tabMenu[4],
            run: function () {
              duplicate(S.active);
            }
          },
          {
            label: T.tabMenu[5],
            run: toNewGroup
          },
          {
            label: T.tabMenu[6],
            disabled: here.g == null,
            run: function () {
              moveTo(S.active, null);
            }
          },
          '-',
          { label: T.tabMenu[7], disabled: S.tabs.length < 2, run: closeOthers }
        ]
      },
      {
        label: M[4],
        items: [
          {
            label: T.winMenu[0],
            keys: '⌘M',
            run: function () {
              ctx.set({ dvWin: 'min', xtPop: false });
            }
          },
          {
            label: T.winMenu[1],
            keys: '⌥⇧M',
            run: function () {
              openDash(0);
            }
          },
          '-'
        ].concat(
          S.tabs.map(function (t) {
            return {
              label: titleOf(cur(t)),
              checked: t.id === S.active,
              run: function () {
                switchTab(t.id, 'dv-tab-' + t.id);
              }
            };
          })
        )
      }
    ];

    /* ------------------------------------------------------------ the browser window */

    // A notification stands at the foot of the popup while it is open (popupNode), else at the foot of the window.
    var overlay = [];
    if (S.toast && shown && !S.xtPop) overlay.push(toastNode());
    now.page = here.id + ':' + here.at;
    var content = pageNode(here);
    if (SITES[hereSp[0]] && !(S.loading && S.loading.id === here.id)) pageMenu(content);

    var win = ext.browser({
      label: T.browser,
      tabs: S.tabs.map(function (t) {
        var sp = cur(t);
        return { id: t.id, title: titleOf(sp), letter: letterOf(sp), tone: toneOf(sp) };
      }),
      active: here.id,
      onTab: function (id) {
        switchTab(id, 'dv-tab-' + id);
      },
      onClose: function (id) {
        closeTab(id);
      },
      onNew: function () {
        newTab();
      },
      url: typeof S.typed === 'string' ? S.typed : urlOf(hereSp),
      onGo: go,
      secure: !!SITES[hereSp[0]],
      onBack: back,
      onForward: forward,
      onReload: reload,
      canBack: here.at > 0,
      canForward: here.at < here.h.length - 1,
      // The extension's key: the kit's, with a badge of the open tabs (a setting hides it).
      action: { label: T.name + ': ' + plural(T.count, S.tabs.length), title: T.name },
      me: T.me,
      page: content,
      overlay: overlay,
      k: 'page-' + here.id + '-' + here.at,
      popup: popupNode,
      side: sideNode,
      sideTitle: T.name,
      // The address bar: the keyword, then a few letters, lists the open tabs to switch to.
      omnibox: {
        keyword: T.ext.keyword,
        suggest: function (text) {
          var nq = norm(String(text || '').trim());
          return S.tabs
            .filter(function (t) {
              var sp = cur(t);
              return !nq || norm([titleOf(sp), domainOf(sp), siteName(sp[0])].join(' ')).indexOf(nq) !== -1;
            })
            .slice(0, 6)
            .map(function (t) {
              var sp = cur(t);
              return {
                label: titleOf(sp),
                detail: domainOf(sp) || siteName(sp[0]),
                run: function () {
                  switchTab(t.id, 'dv-tab-' + t.id);
                }
              };
            });
        }
      }
    });
    win.classList.add('tt-win');
    var pageBox = win.querySelector('.dv-page');
    if (pageBox) {
      pageBox.tabIndex = -1;
      k(pageBox, 'page');
    }

    // The kit's tab strip, made to show the groups, the pinned and the sleeping tabs.
    var strip = win.querySelector('.dv-tabs');
    var chipsDone = {};
    S.tabs.forEach(function (t) {
      var b = win.querySelector('[data-k="dv-tab-' + t.id + '"]');
      if (!b) return;
      var cell = b.parentNode;
      var title = titleOf(cur(t));
      b.title = t.sleep ? fill(T.sleepingTab, { t: title }) : title;
      if (t.pin) {
        cell.classList.add('tt-pinned');
        b.setAttribute('aria-label', b.title);
      }
      if (t.sleep) cell.setAttribute('data-sleep', 'true');
      var x = win.querySelector('[data-k="dv-tab-x-' + t.id + '"]');
      if (x) x.setAttribute('aria-label', fill(T.closeTab, { t: title }));
      var g = groupOf(t);
      if (!g) return;
      cell.setAttribute('data-group', g.tone);
      if (!g.open && t.id !== here.id) cell.setAttribute('data-fold', 'true');
      if (chipsDone[g.id]) return;
      chipsDone[g.id] = true;
      var chip = key('tt-chip', null, 'chip-' + g.id);
      chip.setAttribute('data-tone', g.tone);
      chip.setAttribute('aria-expanded', String(!!g.open));
      chip.setAttribute('aria-label', fill(P.fold[g.open ? 0 : 1], { g: groupName(g) }));
      chip.title = groupName(g);
      chip.appendChild(el('span', null, groupName(g)));
      chip.addEventListener('click', function () {
        fold(g, 'chip-' + g.id);
      });
      strip.insertBefore(chip, cell);
    });
    var star = win.querySelector('[data-k="dv-star"]');
    if (star) {
      var u = urlOf(hereSp);
      var on = S.stars.indexOf(u) !== -1;
      star.setAttribute('aria-pressed', String(on));
      if (on) star.title = T.star;
      if (!SITES[hereSp[0]]) star.disabled = true;
      star.addEventListener('click', function () {
        var list = S.stars.filter(function (x) {
          return x !== u;
        });
        if (!on) list.push(u);
        setThen({ stars: list }, 'dv-star');
      });
    }
    var field = win.querySelector('[data-k="dv-url"]');
    if (field) {
      if (hereSp[0] === 'newtab') field.placeholder = T.newtab.search;
      field.addEventListener('input', function () {
        ctx.keep({ typed: field.value });
      });
    }

    /* ------------------------------------------------------------ the desktop */

    var desk = ctx.mac({
      app: T.browser,
      glyph: 'browser',
      menus: menus,
      settings: function () {
        if (S.installed !== false) ext.openSettings();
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
        'settings',
        'trash'
      ]
    });
    desk.classList.add('tt-desk');
    deskNode = desk;

    // A click outside the popup or the extensions menu closes it (and still does what it does), as in a browser.
    desk.addEventListener(
      'click',
      function (e) {
        var t = e.target;
        var closed = false;
        if (!t.closest) return;
        if (S.renaming && !t.closest('.tt-gfield')) {
          commitRename();
          closed = true;
        }
        // Inside the window the kit closes the popup and the extensions menu; a click outside it (the menu bar, the
        // dock) closes them too.
        if ((S.xtPop || S.xtMenu) && !t.closest('.xt-browser')) {
          S.xtPop = false;
          S.xtMenu = false;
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

    if (ctx.live) {
      Promise.resolve().then(function () {
        // The strip keeps the active tab in view (it does not scroll by itself when it is crowded).
        if (strip && strip.isConnected) {
          strip.scrollLeft = stripAt;
          var on = strip.querySelector('.dv-tab.is-on');
          if (on) {
            var a = strip.getBoundingClientRect();
            var c = on.getBoundingClientRect();
            if (c.right > a.right) strip.scrollLeft += c.right - a.right + 8;
            else if (c.left < a.left) strip.scrollLeft -= a.left - c.left + 8;
          }
          stripAt = strip.scrollLeft;
        }
        if (focusLater) focusK(focusLater);
      });
    }
    return desk;

    /* ------------------------------------------------------------ the keyboard */

    function onKey(e) {
      if (e.defaultPrevented) return;
      var code = String(e.code || '');
      var c = /^Key[A-Z]$/.test(code) ? code.slice(3).toLowerCase() : '';
      // The extension's own shortcuts: Alt Shift and a letter.
      if (e.altKey && e.shiftKey && !e.metaKey && !e.ctrlKey && c) {
        if (S.installed === false) return;
        var fn = {
          t: function () {
            if (S.xtPop) closePopup();
            else openPopup(0);
          },
          s: function () {
            saveAsk();
          },
          d: function () {
            if (!dupes().length) return;
            openPopup(
              0,
              function () {
                S.confirm = true;
              },
              'confirm-no'
            );
          },
          g: function () {
            groupBySite();
          },
          l: function () {
            sleepOthers();
          },
          m: function () {
            openDash(0);
          }
        }[c];
        if (fn) {
          e.preventDefault();
          fn();
        }
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        step((e.key === 'ArrowRight') !== rtl ? 1 : -1);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        var bfn = null;
        if (c === 't')
          bfn = e.shiftKey
            ? function () {
                reopen(0);
              }
            : function () {
                newTab();
              };
        else if (c === 'w')
          bfn = function () {
            closeTab(S.active);
          };
        else if (c === 'r') bfn = reload;
        else if (code === 'BracketLeft') bfn = back;
        else if (code === 'BracketRight') bfn = forward;
        if (bfn) {
          e.preventDefault();
          if (S.dvMenu >= 0) ctx.set({ dvMenu: -1 });
          bfn();
        }
        return;
      }
    }
  }

  H.scenes.tabs = { css: CSS, render: render, text: TEXT, start: start, device: 'browser' };
})(typeof self !== 'undefined' ? self : this);
