/*
 * Preview scene: an admin dashboard that works (task 2.7, R-028; made complete and working on the owner's request,
 * 2026-11-30: «as if it were a real experience»). Browser: window.Hawiya.scenes.dashboard.
 *
 * A store's back office. The side menu switches pages, and every page does what it shows:
 *   - Overview: the period switch changes the numbers, the chart and the ring; the bars say their value under the
 *     pointer or the keyboard; the warning can be dismissed; activity and goals.
 *   - Orders: search, status tabs with counts, sortable columns, ticks with a bulk bar (export, delete with undo),
 *     paging; a row opens its order in a side panel (items, totals, customer, a status timeline, actions); a new
 *     order dialog with checks.
 *   - Customers: grid or list, segments, a profile panel with the customer's orders and a note.
 *   - Reports: range presets, three charts, an export that takes a moment.
 *   - Settings: account (saved with checks), team (invite dialog, roles), notification switches, billing (plan,
 *     usage, card, invoices) and a delete dialog that asks for the store's name.
 * The header folds the side menu (a drawer on a narrow preview), opens the alerts and the account menu; signing out
 * shows the sign-in page. Toasts confirm what was done.
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM, logical properties,
 * only the identity's CSS variables. Numbers use ctx.num (the identity's digits in Arabic); amounts, dates and the
 * phone number use ctx.money, ctx.date and ctx.telText (the identity's currency, calendar and phone format; the KPI
 * labels and the new order's field keep their unit in words, so the KPI figures stay plain numbers). The state
 * (scene.start) holds indexes, ids and what the user typed, never language text. In the first state the Overview shows the
 * month, and the first .hw-kpi-value is 48,250 (tests read it).
 *
 * Charts (add-ons batch 4): the series take the identity's chart colors in order (--color-chart-1, 2, 3), the bars,
 * grid lines and value labels follow its chart and number style (the wrapper's data-chart-* parts and --chart-*
 * variables, ctx.chart.style), the headline numbers are its number cards (ctx.kpi) with their changes (ctx.delta),
 * and big numbers are written as the style writes them (ctx.compact).
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var ICONS = { overview: 'home', orders: 'check', customers: 'user', reports: 'clock', settings: 'settings' };
  var STATUSES = ['done', 'progress', 'cancelled', 'new'];
  var PER_PAGE = 5;
  var VAT = 0.15;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // [id, customer (index in TEXT.people), day of November, items: [[product, quantity]], status]
  var ORDERS = [
    [
      1056,
      13,
      30,
      [
        [0, 2],
        [3, 1]
      ],
      'new'
    ],
    [1055, 12, 30, [[2, 1]], 'progress'],
    [
      1054,
      11,
      29,
      [
        [0, 1],
        [1, 2]
      ],
      'done'
    ],
    [1053, 10, 29, [[1, 1]], 'cancelled'],
    [
      1052,
      9,
      29,
      [
        [0, 3],
        [3, 2]
      ],
      'done'
    ],
    [
      1051,
      8,
      28,
      [
        [2, 1],
        [0, 1]
      ],
      'progress'
    ],
    [1050, 7, 28, [[3, 4]], 'done'],
    [1049, 6, 28, [[1, 3]], 'done'],
    [1048, 5, 27, [[0, 2]], 'new'],
    [
      1047,
      4,
      27,
      [
        [2, 2],
        [1, 1]
      ],
      'done'
    ],
    [1046, 3, 27, [[0, 1]], 'cancelled'],
    [
      1045,
      2,
      26,
      [
        [3, 2],
        [1, 1]
      ],
      'done'
    ],
    [
      1044,
      1,
      26,
      [
        [2, 1],
        [0, 2]
      ],
      'progress'
    ],
    [1043, 0, 26, [[0, 4]], 'done']
  ];

  var TEXT = {
    ar: {
      sections: ['الرئيسية', 'الإدارة'],
      pages: {
        overview: 'نظرة عامة',
        orders: 'الطلبات',
        customers: 'العملاء',
        reports: 'التقارير',
        settings: 'الإعدادات'
      },
      me: ['سارة أحمد', 'مديرة المبيعات', 'س', 'sara@example.com'],
      ui: {
        search: 'ابحث عن طلب أو عميل',
        keys: 'Ctrl K',
        fold: 'إظهار القائمة أو طيّها',
        alerts: 'التنبيهات',
        account: 'حسابك',
        close: 'إغلاق',
        cancel: 'إلغاء',
        save: 'احفظ التغييرات',
        undo: 'تراجع',
        export: 'تصدير',
        exporting: 'جارٍ التصدير…',
        markRead: 'تحديد الكل كمقروء',
        profile: 'الملف الشخصي',
        help: 'المساعدة',
        signOut: 'تسجيل الخروج',
        of: 'من',
        prev: 'السابق',
        next: 'التالي',
        page: 'الصفحة',
        required: 'هذا الحقل مطلوب.',
        badEmail: 'اكتب بريدًا صحيحًا، مثل name@example.com',
        badAmount: 'اكتب مبلغًا أكبر من صفر.',
        vsLast: 'عن الفترة السابقة',
        updated: 'آخر تحديث قبل 5 دقائق'
      },
      alerts: [
        ['وصل طلب جديد 1056 من دانة السبيعي', 'قبل دقيقتين'],
        ['المخزون منخفض: مطحنة يدوية', 'قبل ساعة'],
        ['تقييم جديد ★★★★★ من ريم الحربي', 'أمس'],
        ['اشتراكك ينتهي بعد 5 أيام', 'أمس']
      ],
      statuses: { done: 'مكتمل', progress: 'قيد التنفيذ', cancelled: 'ملغى', new: 'جديد' },
      products: [
        ['قهوة مختصة 250 غ', 65],
        ['كوب سيراميك', 45],
        ['مطحنة يدوية', 220],
        ['فلاتر ورقية (100)', 25]
      ],
      people: [
        ['سارة أحمد', 'س', 'الرياض', 'sara@example.com', 'regular', 2023],
        ['خالد العتيبي', 'خ', 'جدة', 'khalid@example.com', 'vip', 2022],
        ['منى سالم', 'م', 'الدمام', 'mona@example.com', 'regular', 2024],
        ['فهد الدوسري', 'ف', 'الرياض', 'fahad@example.com', 'idle', 2022],
        ['نورة القحطاني', 'ن', 'أبها', 'noura@example.com', 'vip', 2023],
        ['عبدالله الشهري', 'ع', 'الطائف', 'abdullah@example.com', 'new', 2026],
        ['ريم الحربي', 'ر', 'المدينة', 'reem@example.com', 'vip', 2021],
        ['ماجد الغامدي', 'م', 'الباحة', 'majed@example.com', 'regular', 2024],
        ['هند الزهراني', 'ه', 'جدة', 'hind@example.com', 'new', 2026],
        ['تركي المطيري', 'ت', 'حائل', 'turki@example.com', 'idle', 2023],
        ['لمى العنزي', 'ل', 'تبوك', 'lama@example.com', 'regular', 2025],
        ['يوسف البقمي', 'ي', 'مكة', 'yousef@example.com', 'new', 2026],
        ['سلطان القرني', 'س', 'الخبر', 'sultan@example.com', 'regular', 2025],
        ['دانة السبيعي', 'د', 'الرياض', 'dana@example.com', 'new', 2026]
      ],
      overview: {
        action: 'تقرير جديد',
        range: ['اليوم', 'الأسبوع', 'الشهر'],
        rangeLabel: 'الفترة',
        alert: ['اشتراكك ينتهي بعد 5 أيام، وستتوقف التقارير التلقائية.', 'جدّد الآن'],
        kpis: [
          ['الإيرادات (ريال)', [1840, 11320, 48250], [0.06, 0.09, 0.125]],
          ['الطلبات', [46, 297, 1284], [0.04, 0.05, 0.081]],
          ['العملاء الجدد', [9, 71, 312], [-0.1, 0.02, -0.032]],
          ['متوسط الطلب (ريال)', [40, 38.1, 37.6], [0.02, 0.04, 0.04]]
        ],
        sparks: [
          [4, 6, 5, 7, 6, 8, 9],
          [5, 5, 6, 6, 7, 7, 8],
          [8, 7, 7, 6, 7, 6, 5],
          [5, 6, 6, 5, 6, 7, 7]
        ],
        chart: {
          titles: ['الإيرادات حسب الساعة', 'الإيرادات حسب اليوم', 'الإيرادات حسب الشهر'],
          legend: ['الفترة الحالية', 'الفترة السابقة'],
          labels: [
            ['9 ص', '11 ص', '1 م', '3 م', '5 م', '7 م'],
            ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
            ['يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر']
          ],
          values: [
            [
              [120, 260, 410, 380, 330, 340],
              [100, 220, 300, 360, 280, 300]
            ],
            [
              [1500, 1720, 1380, 1650, 1810, 2040, 1220],
              [1300, 1500, 1420, 1500, 1600, 1700, 1100]
            ],
            [
              [32000, 41000, 38000, 52000, 45000, 48250],
              [28000, 30000, 35000, 37000, 40000, 43000]
            ]
          ],
          tops: [500, 2500, 60000]
        },
        ring: ['مصادر الطلبات', 'طلب', ['الموقع', 'التطبيق', 'المتاجر'], [0.62, 0.26, 0.12]],
        goals: [
          'أهداف الشهر',
          [
            ['المبيعات', 0.72],
            ['عملاء جدد', 0.45],
            ['رضا العملاء', 0.91]
          ]
        ],
        feed: [
          'آخر النشاطات',
          'عرض الكل',
          [
            [13, 'أضافت طلبًا جديدًا', 'قبل دقيقتين'],
            [10, 'ألغت الطلب 1053', 'قبل ساعة'],
            [9, 'دفع فاتورة الشهر', 'أمس']
          ]
        ]
      },
      orders: {
        title: 'الطلبات',
        lead: 'كل طلبات المتجر، الأحدث أولًا.',
        add: 'طلب جديد',
        search: 'ابحث برقم الطلب أو اسم العميل',
        tabs: ['الكل', 'مكتملة', 'قيد التنفيذ', 'ملغاة', 'جديدة'],
        head: ['الطلب', 'العميل', 'التاريخ', 'المبلغ', 'الحالة'],
        pick: 'اختر الطلب {n}',
        pickAll: 'اختر كل طلبات الصفحة',
        picked: 'المحدد: {n}',
        clear: 'إلغاء التحديد',
        remove: 'احذف',
        none: ['لا طلبات تطابق البحث.', 'جرّب كلمة أخرى أو امسح البحث.', 'امسح البحث'],
        sortBy: 'رتّب حسب {name}'
      },
      order: {
        title: 'الطلب {n}',
        placed: 'طُلب في {d}',
        items: 'المنتجات',
        qty: 'الكمية: {n}',
        subtotal: 'المجموع',
        shipping: 'الشحن',
        vat: 'ضريبة القيمة المضافة 15%',
        total: 'الإجمالي',
        customer: 'العميل',
        steps: ['استُلم الطلب', 'تم الدفع', 'شُحن مع سمسا', 'وصل للعميل'],
        cancelled: 'أُلغي الطلب بطلب العميل',
        print: 'اطبع الفاتورة',
        complete: 'علّم كمكتمل',
        cancel: 'ألغِ الطلب',
        remove: 'احذف الطلب',
        timeline: 'مراحل الطلب'
      },
      newOrder: {
        title: 'طلب جديد',
        who: 'اسم العميل',
        amount: 'المبلغ (ريال)',
        status: 'الحالة',
        note: 'ملاحظة (اختياري)',
        add: 'أضف الطلب'
      },
      confirm: {
        title: 'حذف الطلبات؟',
        text: 'ستُحذف الطلبات المحددة من القائمة. يمكنك التراجع خلال ثوانٍ.',
        one: 'سيُحذف الطلب {n} من القائمة. يمكنك التراجع خلال ثوانٍ.',
        yes: 'نعم، احذف'
      },
      customers: {
        title: 'العملاء',
        lead: 'من اشترى منك، ومتى عاد.',
        segments: ['الكل', 'الجدد', 'المميزون', 'المعتادون', 'غير النشطين'],
        views: ['شبكة', 'قائمة'],
        viewLabel: 'طريقة العرض',
        head: ['العميل', 'المدينة', 'الطلبات', 'المشتريات'],
        tags: { new: 'جديد', vip: 'مميز', regular: 'معتاد', idle: 'غير نشط' },
        since: 'عميل منذ {y}',
        orders: 'الطلبات',
        spend: 'المشتريات',
        recent: 'آخر طلباته',
        note: 'ملاحظة عن العميل',
        noteHint: 'لا يراها العميل.',
        message: 'راسل العميل',
        edit: 'عدّل البيانات',
        noOrders: 'لا طلبات بعد.'
      },
      reports: {
        title: 'التقارير',
        lead: 'كيف تسير المبيعات، وما الذي يبيع أكثر.',
        ranges: ['7 أيام', '30 يومًا', '3 أشهر', 'سنة'],
        sales: 'المبيعات',
        labels: [
          ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'],
          ['الأسبوع 1', 'الأسبوع 2', 'الأسبوع 3', 'الأسبوع 4'],
          ['سبتمبر', 'أكتوبر', 'نوفمبر'],
          ['الربع 1', 'الربع 2', 'الربع 3', 'الربع 4']
        ],
        factors: [1, 4.2, 12.5, 49],
        top: 'الأكثر مبيعًا',
        channels: 'قنوات البيع',
        channelNames: ['الموقع', 'التطبيق', 'المتاجر'],
        exportPdf: 'صدّر التقرير'
      },
      settings: {
        title: 'الإعدادات',
        tabs: ['الحساب', 'الفريق', 'الإشعارات', 'الفوترة', 'متقدم'],
        account: {
          name: 'الاسم',
          email: 'البريد الإلكتروني',
          phone: 'الجوال',
          lang: 'لغة اللوحة',
          langs: ['العربية', 'الإنجليزية'],
          zone: 'المنطقة الزمنية',
          zones: ['الرياض (GMT+3)', 'دبي (GMT+4)', 'القاهرة (GMT+2)'],
          photo: 'غيّر الصورة'
        },
        team: {
          lead: 'من يعمل معك في المتجر، وما يستطيع فعله.',
          invite: 'ادعُ عضوًا',
          roles: ['مالك', 'مدير', 'محرر', 'مشاهد'],
          role: 'الدور',
          members: [
            ['سارة أحمد', 'س', 'sara@example.com'],
            ['خالد العتيبي', 'خ', 'khalid@example.com'],
            ['منى سالم', 'م', 'mona@example.com']
          ],
          pending: 'بانتظار القبول',
          removeMember: 'أزل {name}',
          dialog: ['دعوة عضو', 'البريد الإلكتروني', 'name@example.com', 'أرسل الدعوة']
        },
        notify: [
          ['طلبات جديدة', 'تنبيه عند كل طلب يصل.'],
          ['تقارير أسبوعية', 'ملخص كل أحد على بريدك.'],
          ['مخزون منخفض', 'عندما تقل الكمية عن 10.'],
          ['رسائل العملاء', 'عند وصول رسالة أو تقييم.']
        ],
        billing: {
          plan: 'الباقة المتقدمة',
          price: 199,
          per: '/ شهريًا',
          renews: 'تتجدد في {d}',
          usage: ['الطلبات هذا الشهر', 1284, 2000],
          upgrade: 'رقِّ الباقة',
          card: ['Visa', '•••• 4242', 'تنتهي 08/28'],
          update: 'حدّث البطاقة',
          invoices: 'الفواتير',
          head: ['الفاتورة', 'الشهر', 'المبلغ', 'الحالة'],
          rows: [
            ['INV-2026-11', 'نوفمبر'],
            ['INV-2026-10', 'أكتوبر'],
            ['INV-2026-09', 'سبتمبر']
          ],
          paid: 'مدفوعة',
          download: 'نزّل الفاتورة {n}'
        },
        danger: {
          rows: [
            ['صدّر كل البيانات', 'ملف بكل الطلبات والعملاء والمنتجات.', 'صدّر'],
            ['احذف المتجر', 'يُحذف كل شيء نهائيًا ولا يمكن التراجع.', 'احذف المتجر']
          ],
          dialog: ['حذف المتجر نهائيًا؟', 'اكتب اسم المتجر للتأكيد:', 'احذف نهائيًا']
        }
      },
      signIn: {
        title: 'تسجيل الدخول',
        lead: 'مرحبًا بعودتك. ادخل إلى لوحة متجرك.',
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        remember: 'تذكرني على هذا الجهاز',
        forgot: 'نسيت كلمة المرور؟',
        go: 'دخول'
      },
      toasts: {
        saved: 'حُفظت التغييرات',
        added: 'أُضيف الطلب {n}',
        removed: 'حُذفت الطلبات المحددة: {n}',
        exported: 'صُدّر الملف، وتجده في التنزيلات',
        printed: 'جُهّزت الفاتورة للطباعة',
        completed: 'علّمنا الطلب {n} كمكتمل',
        cancelledOne: 'أُلغي الطلب {n}',
        invited: 'أُرسلت الدعوة',
        messageSent: 'فُتحت رسالة جديدة للعميل',
        help: 'فُتح مركز المساعدة',
        upgraded: 'سنتواصل معك لترقية الباقة',
        cardUpdate: 'فُتحت صفحة الدفع الآمنة',
        downloaded: 'نُزّلت الفاتورة',
        deleteAsked: 'طُلب حذف المتجر، وستصلك رسالة للتأكيد',
        photo: 'اختر صورة من جهازك',
        reset: 'أرسلنا رابط إعادة التعيين إلى بريدك',
        welcome: 'مرحبًا بعودتك',
        renew: 'فُتحت صفحة التجديد'
      }
    },
    en: {
      sections: ['Main', 'Manage'],
      pages: {
        overview: 'Overview',
        orders: 'Orders',
        customers: 'Customers',
        reports: 'Reports',
        settings: 'Settings'
      },
      me: ['Sara Ahmed', 'Sales manager', 'S', 'sara@example.com'],
      ui: {
        search: 'Search orders or customers',
        keys: 'Ctrl K',
        fold: 'Show or fold the menu',
        alerts: 'Alerts',
        account: 'Your account',
        close: 'Close',
        cancel: 'Cancel',
        save: 'Save changes',
        undo: 'Undo',
        export: 'Export',
        exporting: 'Exporting…',
        markRead: 'Mark all as read',
        profile: 'Profile',
        help: 'Help',
        signOut: 'Sign out',
        of: 'of',
        prev: 'Previous',
        next: 'Next',
        page: 'Page',
        required: 'This field is required.',
        badEmail: 'Type a valid email, like name@example.com',
        badAmount: 'Type an amount above zero.',
        vsLast: 'vs the period before',
        updated: 'Updated 5 minutes ago'
      },
      alerts: [
        ['New order 1056 from Dana Alsubaie', '2 minutes ago'],
        ['Low stock: hand grinder', 'An hour ago'],
        ['New ★★★★★ review from Reem Alharbi', 'Yesterday'],
        ['Your plan ends in 5 days', 'Yesterday']
      ],
      statuses: { done: 'Completed', progress: 'In progress', cancelled: 'Cancelled', new: 'New' },
      products: [
        ['Specialty coffee 250 g', 65],
        ['Ceramic mug', 45],
        ['Hand grinder', 220],
        ['Paper filters (100)', 25]
      ],
      people: [
        ['Sara Ahmed', 'S', 'Riyadh', 'sara@example.com', 'regular', 2023],
        ['Khalid Alotaibi', 'K', 'Jeddah', 'khalid@example.com', 'vip', 2022],
        ['Mona Salem', 'M', 'Dammam', 'mona@example.com', 'regular', 2024],
        ['Fahad Aldosari', 'F', 'Riyadh', 'fahad@example.com', 'idle', 2022],
        ['Noura Alqahtani', 'N', 'Abha', 'noura@example.com', 'vip', 2023],
        ['Abdullah Alshehri', 'A', 'Taif', 'abdullah@example.com', 'new', 2026],
        ['Reem Alharbi', 'R', 'Madinah', 'reem@example.com', 'vip', 2021],
        ['Majed Alghamdi', 'M', 'Al Baha', 'majed@example.com', 'regular', 2024],
        ['Hind Alzahrani', 'H', 'Jeddah', 'hind@example.com', 'new', 2026],
        ['Turki Almutairi', 'T', 'Hail', 'turki@example.com', 'idle', 2023],
        ['Lama Alanazi', 'L', 'Tabuk', 'lama@example.com', 'regular', 2025],
        ['Yousef Albaqami', 'Y', 'Makkah', 'yousef@example.com', 'new', 2026],
        ['Sultan Alqarni', 'S', 'Khobar', 'sultan@example.com', 'regular', 2025],
        ['Dana Alsubaie', 'D', 'Riyadh', 'dana@example.com', 'new', 2026]
      ],
      overview: {
        action: 'New report',
        range: ['Today', 'Week', 'Month'],
        rangeLabel: 'Period',
        alert: ['Your plan ends in 5 days, and automatic reports will stop.', 'Renew now'],
        kpis: [
          ['Revenue (SAR)', [1840, 11320, 48250], [0.06, 0.09, 0.125]],
          ['Orders', [46, 297, 1284], [0.04, 0.05, 0.081]],
          ['New customers', [9, 71, 312], [-0.1, 0.02, -0.032]],
          ['Average order (SAR)', [40, 38.1, 37.6], [0.02, 0.04, 0.04]]
        ],
        sparks: [
          [4, 6, 5, 7, 6, 8, 9],
          [5, 5, 6, 6, 7, 7, 8],
          [8, 7, 7, 6, 7, 6, 5],
          [5, 6, 6, 5, 6, 7, 7]
        ],
        chart: {
          titles: ['Revenue by hour', 'Revenue by day', 'Revenue by month'],
          legend: ['This period', 'The period before'],
          labels: [
            ['9 am', '11 am', '1 pm', '3 pm', '5 pm', '7 pm'],
            ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
          ],
          values: [
            [
              [120, 260, 410, 380, 330, 340],
              [100, 220, 300, 360, 280, 300]
            ],
            [
              [1500, 1720, 1380, 1650, 1810, 2040, 1220],
              [1300, 1500, 1420, 1500, 1600, 1700, 1100]
            ],
            [
              [32000, 41000, 38000, 52000, 45000, 48250],
              [28000, 30000, 35000, 37000, 40000, 43000]
            ]
          ],
          tops: [500, 2500, 60000]
        },
        ring: ['Where orders come from', 'orders', ['Website', 'App', 'Stores'], [0.62, 0.26, 0.12]],
        goals: [
          'Goals this month',
          [
            ['Sales', 0.72],
            ['New customers', 0.45],
            ['Customer satisfaction', 0.91]
          ]
        ],
        feed: [
          'Latest activity',
          'See all',
          [
            [13, 'placed a new order', '2 minutes ago'],
            [10, 'cancelled order 1053', 'An hour ago'],
            [9, "paid this month's invoice", 'Yesterday']
          ]
        ]
      },
      orders: {
        title: 'Orders',
        lead: 'Every order of the store, newest first.',
        add: 'New order',
        search: 'Search by order number or customer',
        tabs: ['All', 'Completed', 'In progress', 'Cancelled', 'New'],
        head: ['Order', 'Customer', 'Date', 'Amount', 'Status'],
        pick: 'Select order {n}',
        pickAll: 'Select every order on this page',
        picked: 'Selected: {n}',
        clear: 'Clear selection',
        remove: 'Delete',
        none: ['No orders match the search.', 'Try another word, or clear the search.', 'Clear the search'],
        sortBy: 'Sort by {name}'
      },
      order: {
        title: 'Order {n}',
        placed: 'Placed on {d}',
        items: 'Items',
        qty: 'Quantity: {n}',
        subtotal: 'Subtotal',
        shipping: 'Shipping',
        vat: 'VAT 15%',
        total: 'Total',
        customer: 'Customer',
        steps: ['Order received', 'Paid', 'Shipped with SMSA', 'Delivered'],
        cancelled: 'Cancelled at the customer’s request',
        print: 'Print the invoice',
        complete: 'Mark as completed',
        cancel: 'Cancel the order',
        remove: 'Delete the order',
        timeline: 'Order steps'
      },
      newOrder: {
        title: 'New order',
        who: 'Customer name',
        amount: 'Amount (SAR)',
        status: 'Status',
        note: 'Note (optional)',
        add: 'Add the order'
      },
      confirm: {
        title: 'Delete the orders?',
        text: 'The selected orders leave the list. You can undo it for a few seconds.',
        one: 'Order {n} leaves the list. You can undo it for a few seconds.',
        yes: 'Yes, delete'
      },
      customers: {
        title: 'Customers',
        lead: 'Who bought from you, and when they came back.',
        segments: ['All', 'New', 'Top', 'Regular', 'Inactive'],
        views: ['Grid', 'List'],
        viewLabel: 'View',
        head: ['Customer', 'City', 'Orders', 'Spent'],
        tags: { new: 'New', vip: 'Top', regular: 'Regular', idle: 'Inactive' },
        since: 'Customer since {y}',
        orders: 'Orders',
        spend: 'Spent',
        recent: 'Latest orders',
        note: 'Note about the customer',
        noteHint: 'The customer does not see it.',
        message: 'Message the customer',
        edit: 'Edit details',
        noOrders: 'No orders yet.'
      },
      reports: {
        title: 'Reports',
        lead: 'How sales are going, and what sells most.',
        ranges: ['7 days', '30 days', '3 months', 'Year'],
        sales: 'Sales',
        labels: [
          ['S', 'S', 'M', 'T', 'W', 'T', 'F'],
          ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          ['Sep', 'Oct', 'Nov'],
          ['Q1', 'Q2', 'Q3', 'Q4']
        ],
        factors: [1, 4.2, 12.5, 49],
        top: 'Best sellers',
        channels: 'Sales channels',
        channelNames: ['Website', 'App', 'Stores'],
        exportPdf: 'Export the report'
      },
      settings: {
        title: 'Settings',
        tabs: ['Account', 'Team', 'Notifications', 'Billing', 'Advanced'],
        account: {
          name: 'Name',
          email: 'Email',
          phone: 'Mobile',
          lang: 'Dashboard language',
          langs: ['Arabic', 'English'],
          zone: 'Time zone',
          zones: ['Riyadh (GMT+3)', 'Dubai (GMT+4)', 'Cairo (GMT+2)'],
          photo: 'Change the photo'
        },
        team: {
          lead: 'Who works with you on the store, and what they can do.',
          invite: 'Invite a member',
          roles: ['Owner', 'Manager', 'Editor', 'Viewer'],
          role: 'Role',
          members: [
            ['Sara Ahmed', 'S', 'sara@example.com'],
            ['Khalid Alotaibi', 'K', 'khalid@example.com'],
            ['Mona Salem', 'M', 'mona@example.com']
          ],
          pending: 'Waiting to accept',
          removeMember: 'Remove {name}',
          dialog: ['Invite a member', 'Email', 'name@example.com', 'Send the invite']
        },
        notify: [
          ['New orders', 'An alert for every order that arrives.'],
          ['Weekly reports', 'A summary every Sunday, by email.'],
          ['Low stock', 'When a quantity falls under 10.'],
          ['Customer messages', 'When a message or a review arrives.']
        ],
        billing: {
          plan: 'Advanced plan',
          price: 199,
          per: '/ month',
          renews: 'Renews on {d}',
          usage: ['Orders this month', 1284, 2000],
          upgrade: 'Upgrade the plan',
          card: ['Visa', '•••• 4242', 'Expires 08/28'],
          update: 'Update the card',
          invoices: 'Invoices',
          head: ['Invoice', 'Month', 'Amount', 'Status'],
          rows: [
            ['INV-2026-11', 'November'],
            ['INV-2026-10', 'October'],
            ['INV-2026-09', 'September']
          ],
          paid: 'Paid',
          download: 'Download invoice {n}'
        },
        danger: {
          rows: [
            ['Export all the data', 'One file with every order, customer and product.', 'Export'],
            ['Delete the store', 'Everything goes for good, with no way back.', 'Delete the store']
          ],
          dialog: ['Delete the store for good?', 'Type the store’s name to confirm:', 'Delete for good']
        }
      },
      signIn: {
        title: 'Sign in',
        lead: 'Welcome back. Sign in to your store’s dashboard.',
        email: 'Email',
        password: 'Password',
        remember: 'Remember me on this device',
        forgot: 'Forgot your password?',
        go: 'Sign in'
      },
      toasts: {
        saved: 'Changes saved',
        added: 'Order {n} added',
        removed: 'Selected orders deleted: {n}',
        exported: 'The file is ready in your downloads',
        printed: 'The invoice is ready to print',
        completed: 'Order {n} marked as completed',
        cancelledOne: 'Order {n} cancelled',
        invited: 'The invite was sent',
        messageSent: 'A new message to the customer is open',
        help: 'The help center is open',
        upgraded: 'We will contact you to upgrade the plan',
        cardUpdate: 'The secure payment page is open',
        downloaded: 'The invoice was downloaded',
        deleteAsked: 'Deleting the store was asked for; an email will confirm it',
        photo: 'Pick a photo from your device',
        reset: 'We sent a reset link to your email',
        welcome: 'Welcome back',
        renew: 'The renewal page is open'
      }
    }
  };

  var CSS = [
    // Plain keys and fields take the scene's look; the recipe button keeps its own (low specificity on purpose).
    ':where(.sc-dash, .sc-layer, .sc-signin) :where(button, input, select, textarea) { font: inherit; color: inherit; }',
    ':where(.sc-dash, .sc-layer, .sc-signin) button:where(:not(.hw-btn)) { cursor: pointer; background: none; border: 0; padding: 0; text-align: inherit; }',
    ':where(.sc-dash, .sc-layer, .sc-signin) :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    '.sc-dash { display: grid; grid-template-columns: 12.5rem minmax(0, 1fr); min-block-size: 42rem; }',
    '.sc-dash[data-folded="true"] { grid-template-columns: 4.25rem minmax(0, 1fr); }',
    // The side menu.
    '.sc-side { display: grid; grid-template-rows: auto 1fr auto; gap: var(--space-4); padding: var(--space-4); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); min-inline-size: 0; }',
    '.sc-brand { display: flex; align-items: center; gap: var(--space-2); min-inline-size: 0; font-family: var(--font-heading); font-weight: 700; overflow-wrap: anywhere; }',
    '.sc-mark { flex: none; inline-size: 1.4rem; block-size: 1.4rem; border-radius: var(--radius-sm); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.sc-groups { display: grid; align-content: start; gap: var(--space-4); }',
    '.sc-group { display: grid; gap: 2px; }',
    '.sc-group > small { padding-inline: var(--space-2); margin-block-end: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-item { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-md); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.sc-item > span:nth-child(2) { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }',
    '.sc-item:hover { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sc-item[aria-current="page"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, transparent); font-weight: 700; }',
    '.sc-count { padding-inline: var(--space-2); border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); font-size: var(--sc-small); font-weight: 700; font-variant-numeric: tabular-nums; }',
    '.sc-dash[data-folded="true"] .sc-side .sc-item > span:not(.hw-icon), .sc-dash[data-folded="true"] .sc-side .sc-group > small, .sc-dash[data-folded="true"] .sc-side .sc-brand > span:last-child, .sc-dash[data-folded="true"] .sc-me > span:last-child { display: none; }',
    '.sc-dash[data-folded="true"] .sc-side .sc-item { justify-content: center; }',
    '.sc-me { display: flex; align-items: center; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-me > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-me small { color: var(--color-muted-text); }',
    '.sc-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2em; block-size: 2em; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.sc-avatar[data-size="lg"] { inline-size: 3.5em; block-size: 3.5em; font-size: var(--sc-body); }',
    // The main column and its header.
    '.sc-main { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-5); padding: var(--space-5); min-inline-size: 0; }',
    '.sc-bar-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.sc-search { display: flex; align-items: center; gap: var(--space-2); flex: 1 1 12rem; min-inline-size: 0; max-inline-size: 24rem; padding-block: var(--space-1); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.sc-search:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.sc-search input { flex: 1; min-inline-size: 0; padding-block: var(--space-1); background: none; border: 0; outline: none; }',
    '.sc-search input::placeholder { color: var(--color-muted-text); }',
    '.sc-kbd { padding-inline: var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); font-size: var(--sc-small); white-space: nowrap; }',
    '.sc-tools { position: relative; display: flex; align-items: center; gap: var(--space-2); margin-inline-start: auto; }',
    '.sc-iconbtn { position: relative; display: inline-grid; place-items: center; flex: none; inline-size: 2.25rem; block-size: 2.25rem; color: var(--color-muted-text); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: background-color 0.15s, color 0.15s; }',
    '.sc-iconbtn:hover, .sc-iconbtn[aria-expanded="true"] { color: var(--color-on-surface); background: color-mix(in srgb, var(--color-on-surface) 7%, transparent); }',
    '.sc-dot { position: absolute; inset-block-start: -5px; inset-inline-end: -5px; min-inline-size: 1.2rem; padding-inline: 3px; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-danger); border: 2px solid var(--color-background); font-size: 0.7rem; font-weight: 700; line-height: 1.3; text-align: center; font-variant-numeric: tabular-nums; }',
    '.sc-me-btn { display: inline-flex; border-radius: var(--radius-full); }',
    // Dropdowns under the header keys (they open from the header's end edge, inside the scene).
    '.sc-pop { position: absolute; z-index: 5; inset-block-start: calc(100% + var(--space-2)); inset-inline-end: 0; display: grid; gap: var(--space-1); inline-size: min(21rem, 92cqi); padding: var(--space-2); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-drop 0.16s ease-out; }',
    '@keyframes sc-drop { from { opacity: 0; transform: translateY(-4px); } }',
    '.sc-pop-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); padding: var(--space-1) var(--space-2); }',
    '.sc-pop-head button { color: var(--color-accent-text); font-weight: 700; }',
    '.sc-pop-item { display: flex; align-items: start; gap: var(--space-2); inline-size: 100%; padding: var(--space-2); border-radius: var(--radius-md); }',
    '.sc-pop-item:hover { background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); }',
    '.sc-pop-item > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-pop-item small { color: var(--color-muted-text); }',
    '.sc-unread { flex: none; inline-size: 0.55rem; block-size: 0.55rem; margin-block-start: 0.45em; border-radius: 50%; background: var(--color-primary); }',
    '.sc-pop-item[data-read="true"] .sc-unread { background: transparent; }',
    '.sc-pop hr { inline-size: 100%; margin-block: var(--space-1); border: 0; border-block-start: 1px solid var(--color-border); }',
    '.sc-pop-who { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2); }',
    '.sc-pop-who > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-pop-who small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sc-pop-item[data-tone="danger"] { color: var(--color-danger); font-weight: 700; }',
    '.sc-pop-item[data-tone="danger"] .hw-icon { transform: rotate(180deg); }',
    // Page headings and shared pieces.
    '.sc-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-crumbs span:last-child { color: var(--color-on-surface); font-weight: 700; }',
    '.sc-top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--space-3); }',
    '.sc-top h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.25; }',
    '.sc-top small, .sc-top p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-top-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sc-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 3px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-seg > button { padding-block: 2px; padding-inline: var(--space-3); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color 0.15s, color 0.15s; }',
    '.sc-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; font-size: var(--sc-small); line-height: 1.3; transition: background-color 0.15s; }',
    '.sc-alt:hover { background: var(--color-surface); }',
    '.sc-alt[data-tone="danger"] { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 50%, var(--color-background)); }',
    '.sc-link { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.sc-alert { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); font-size: var(--sc-small); background: color-mix(in srgb, var(--color-warning) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-warning) 45%, var(--color-background)); border-radius: var(--radius-md); }',
    '.sc-alert > .hw-icon { color: var(--color-warning); }',
    '.sc-alert > span:nth-child(2) { flex: 1 1 14rem; }',
    '.sc-alert .sc-iconbtn { inline-size: 1.9rem; block-size: 1.9rem; border-color: transparent; }',
    // The numbers.
    // The number cards are the identity's (ctx.kpi: its recipe styles .hw-kpis and .hw-kpi); the change says what it
    // is compared with, in the muted text.
    '.hw-kpi-delta { flex-wrap: wrap; }',
    '.sc-vs { margin-inline-start: var(--space-1); color: var(--color-muted-text); font-weight: 400; white-space: nowrap; }',
    // Panels and charts.
    '.sc-pair { display: grid; gap: var(--space-4); grid-template-columns: minmax(0, 1fr); }',
    '.sc-panel { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); min-inline-size: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.sc-panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.sc-panel h3 { margin: 0; font-size: var(--sc-h3); }',
    '.sc-legend { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-legend > span, .sc-shares li { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sc-key { flex: none; inline-size: 0.7em; block-size: 0.7em; border-radius: 3px; background: var(--color-chart-1); }',
    '.sc-key[data-series="1"] { background: var(--color-chart-2); }',
    '.sc-key[data-series="2"] { background: var(--color-chart-3); }',
    '.sc-chart { overflow: clip; }',
    '.sc-plot { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-2); padding-block-start: 1.8rem; }',
    '.sc-axis { display: grid; align-content: space-between; block-size: 10rem; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; text-align: end; line-height: 1; }',
    '.sc-bars { display: flex; align-items: end; gap: var(--space-2); block-size: 10rem; padding-inline: var(--space-1); border-block-end: 1px solid var(--color-control-border); background: repeating-linear-gradient(to top, var(--chart-grid) 0 1px, transparent 1px 50%); }',
    // A full grid draws a line through every month too (behind its bars).
    '.sc-month { position: relative; flex: 1; display: flex; align-items: end; justify-content: center; gap: 2px; block-size: 100%; min-inline-size: 0; border-radius: var(--radius-sm); background: linear-gradient(var(--chart-grid-x), var(--chart-grid-x)) 50% 0 / 1px 100% no-repeat; }',
    '.sc-month:hover { background-color: color-mix(in srgb, var(--color-primary) 7%, transparent); }',
    '.sc-month > span:not(.sc-tip) { position: relative; inline-size: min(0.85rem, 45%); border-radius: var(--chart-end) var(--chart-end) 0 0; background: var(--color-chart-1); transition: block-size 0.35s ease-out; }',
    '.sc-month > span:not(.sc-tip) + span:not(.sc-tip) { background: var(--color-chart-2); }',
    // Direct labels (the chart style): the value over each bar of the period; the value axis then steps aside.
    '.sc-val { position: absolute; inset-block-end: calc(100% + 2px); inset-inline-start: 50%; transform: translateX(-50%); color: var(--color-on-surface); font-size: 0.7rem; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; pointer-events: none; }',
    '.scene[dir="rtl"] .sc-val { transform: translateX(50%); }',
    '.scene[data-chart-labels="direct"] .sc-axis { visibility: hidden; }',
    '.sc-tip { display: none; position: absolute; z-index: 2; inset-block-end: calc(100% + 4px); inset-inline-start: 50%; transform: translateX(-50%); padding-block: 2px; padding-inline: var(--space-2); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-sm); font-size: var(--sc-small); white-space: nowrap; font-variant-numeric: tabular-nums; pointer-events: none; }',
    '.scene[dir="rtl"] .sc-tip { transform: translateX(50%); }',
    '.sc-month:hover .sc-tip, .sc-month:focus-visible .sc-tip { display: block; }',
    '.sc-months { display: flex; gap: var(--space-2); grid-column: 2; padding-inline: var(--space-1); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-months span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; }',
    '.sc-ring-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-4); }',
    '.sc-ring { display: grid; place-items: center; inline-size: 8rem; aspect-ratio: 1; border-radius: 50%; }',
    '.sc-hole { display: grid; place-items: center; inline-size: 66%; aspect-ratio: 1; border-radius: 50%; background: var(--color-surface); text-align: center; line-height: 1.2; }',
    '.sc-hole strong { display: block; font-family: var(--font-numerals); font-size: var(--sc-h3); font-variant-numeric: tabular-nums; }',
    '.sc-hole small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-shares { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-shares b { margin-inline-start: auto; padding-inline-start: var(--space-3); font-variant-numeric: tabular-nums; }',
    '.sc-hbars { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-hbars li, div.sc-hbars { display: grid; gap: var(--space-1); }',
    '.sc-hbars div { display: flex; justify-content: space-between; gap: var(--space-2); }',
    '.sc-hbars b { font-variant-numeric: tabular-nums; }',
    '.sc-meter { display: block; block-size: 0.5em; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-meter > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); transition: inline-size 0.35s ease-out; }',
    '.sc-goals li:last-child .sc-meter > span { background: var(--color-success); }',
    '.sc-stack { display: flex; gap: 2px; block-size: 0.9rem; overflow: hidden; border-radius: var(--radius-full); }',
    '.sc-stack span { block-size: 100%; }',
    '.sc-feed { display: grid; gap: var(--space-3); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-feed li { display: flex; align-items: start; gap: var(--space-2); }',
    '.sc-feed li > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-feed small { color: var(--color-muted-text); }',
    // Tables, tabs, ticks, pills, paging.
    '.sc-tabs { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); border-block-end: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-tabs > button { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-2); margin-block-end: -1px; color: var(--color-muted-text); border-block-end: 2px solid transparent; }',
    '.sc-tabs > button:hover { color: var(--color-on-surface); }',
    '.sc-tabs > button[aria-selected="true"] { color: var(--color-on-surface); border-block-end-color: var(--color-primary); font-weight: 700; }',
    '.sc-tabs small { padding-inline: var(--space-1); border-radius: var(--radius-full); background: var(--color-background); border: 1px solid var(--color-border); font-variant-numeric: tabular-nums; }',
    '.sc-filters { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sc-filters .sc-search { max-inline-size: none; }',
    '.sc-table { inline-size: 100%; border-collapse: collapse; font-size: var(--sc-small); }',
    '.sc-table th, .sc-table td { padding-block: var(--space-2); padding-inline: var(--space-2); text-align: start; vertical-align: middle; border-block-end: 1px solid var(--color-border); overflow-wrap: anywhere; }',
    '.sc-table th { color: var(--color-muted-text); font-weight: 700; }',
    '.sc-table th button { display: inline-flex; align-items: center; gap: 2px; font-weight: 700; }',
    '.sc-table th button .hw-icon { inline-size: 1em; block-size: 1em; transform: rotate(90deg); opacity: 0.35; }',
    '.scene[dir="rtl"] .sc-table th button .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sc-table th[aria-sort] button .hw-icon { opacity: 1; }',
    '.sc-table th[aria-sort="ascending"] button .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .sc-table th[aria-sort="ascending"] button .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.sc-table tbody tr[data-row] { cursor: pointer; }',
    '.sc-table tbody tr[data-row]:hover td { background: color-mix(in srgb, var(--color-on-surface) 4%, transparent); }',
    '.sc-table tr[data-on="true"] td { background: color-mix(in srgb, var(--color-primary) 8%, transparent); }',
    '.sc-num, .sc-table td[data-col="amount"], .sc-table td[data-col="date"] { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sc-open { color: var(--color-accent-text); font-weight: 700; font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sc-open:hover { text-decoration: underline; }',
    '.sc-who { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-box { display: inline-grid; place-items: center; inline-size: 1.15em; block-size: 1.15em; vertical-align: middle; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); }',
    '.sc-box[aria-checked="true"], .sc-box[aria-checked="mixed"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.sc-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sc-box[aria-checked="mixed"]::after { content: ""; inline-size: 0.55em; block-size: 2px; background: currentColor; }',
    '.sc-pill { display: inline-block; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; white-space: nowrap; }',
    '.sc-pill[data-tone="done"], .sc-pill[data-tone="paid"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.sc-pill[data-tone="progress"], .sc-pill[data-tone="pending"] { color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 12%, var(--color-background)); }',
    '.sc-pill[data-tone="cancelled"], .sc-pill[data-tone="idle"] { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 12%, var(--color-background)); }',
    '.sc-pill[data-tone="new"], .sc-pill[data-tone="regular"] { color: var(--color-info); background: color-mix(in srgb, var(--color-info) 12%, var(--color-background)); }',
    '.sc-pill[data-tone="vip"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    '.sc-bulk { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-md); font-size: var(--sc-small); animation: sc-drop 0.16s ease-out; }',
    '.sc-bulk strong { margin-inline-end: auto; }',
    '.sc-bulk button { padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-sm); font-weight: 700; border: 1px solid color-mix(in srgb, var(--color-on-primary) 45%, transparent); }',
    '.sc-pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-pages { display: flex; flex-wrap: wrap; gap: var(--space-1); }',
    '.sc-pages button { display: grid; place-items: center; min-inline-size: 2em; block-size: 2em; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-md); color: var(--color-on-surface); background: var(--color-background); font-variant-numeric: tabular-nums; }',
    '.sc-pages button[aria-current="page"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.sc-pages button:disabled, .sc-alt:disabled { opacity: 0.45; cursor: not-allowed; }',
    '.sc-empty { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-6); text-align: center; }',
    '.sc-empty > .hw-icon { inline-size: 2.5rem; block-size: 2.5rem; color: var(--color-muted-text); }',
    '.sc-empty p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    // Customers.
    '.sc-people-grid { display: grid; gap: var(--space-3); grid-template-columns: repeat(auto-fill, minmax(min(12rem, 100%), 1fr)); }',
    '.sc-person { display: grid; justify-items: start; gap: var(--space-2); padding: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); text-align: start; transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s; }',
    '.sc-person:hover { border-color: var(--color-control-border); box-shadow: var(--shadow-md); transform: translateY(-1px); }',
    '.sc-person-top { display: flex; align-items: center; gap: var(--space-2); inline-size: 100%; }',
    '.sc-person-top > span:nth-child(2) { display: grid; flex: 1; min-inline-size: 0; }',
    '.sc-person small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-person-nums { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); font-size: var(--sc-small); }',
    '.sc-person-nums b { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    // Settings.
    '.sc-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); max-inline-size: 40rem; }',
    '.sc-row2 { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr)); }',
    '.sc-field { display: grid; gap: var(--space-1); min-inline-size: 0; font-size: var(--sc-small); }',
    '.sc-field > label { font-weight: 700; }',
    '.sc-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-body); transition: border-color 0.15s, box-shadow 0.15s; }',
    '.sc-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }',
    '.sc-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    'textarea.sc-input { resize: vertical; min-block-size: 5em; }',
    '.sc-error { color: var(--color-danger); }',
    '.sc-hint { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-photo { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.sc-list { display: grid; margin: 0; padding: 0; list-style: none; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }',
    '.sc-list > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); font-size: var(--sc-small); }',
    '.sc-list > li + li { border-block-start: 1px solid var(--color-border); }',
    '.sc-list-text { display: grid; flex: 1 1 10rem; min-inline-size: 0; }',
    '.sc-list-text small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sc-list select { inline-size: auto; padding-block: var(--space-1); font-size: var(--sc-small); }',
    '.sc-list .sc-iconbtn { inline-size: 1.9rem; block-size: 1.9rem; }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.6em; block-size: 1.5em; border-radius: var(--radius-full); background: var(--color-control-border); transition: background-color 0.2s; }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.2s; }',
    '.sc-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.sc-switch[aria-checked="true"]::after { inset-inline-start: calc(100% - 1.3em); }',
    '.sc-plan { display: grid; gap: var(--space-3); padding: var(--space-4); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 30%, var(--color-background)); border-radius: var(--radius-lg); }',
    '.sc-plan .hw-btn { justify-self: start; }',
    '.sc-plan-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); }',
    '.sc-plan-head strong { font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1); }',
    '.sc-price b { font-family: var(--font-numerals); font-size: var(--sc-h2); font-variant-numeric: tabular-nums; }',
    '.sc-price span, .sc-plan small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-cardrow { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); font-size: var(--sc-small); }',
    '.sc-cardrow > span:nth-child(2) { display: grid; flex: 1 1 8rem; }',
    '.sc-cardrow small { color: var(--color-muted-text); }',
    '.sc-visa { display: grid; place-items: center; inline-size: 3rem; block-size: 2rem; border-radius: var(--radius-sm); color: var(--color-on-primary); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-dl .hw-icon { transform: rotate(90deg); }',
    '.scene[dir="rtl"] .sc-dl .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sc-sub { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-danger-zone { display: grid; border: 1px solid color-mix(in srgb, var(--color-danger) 45%, var(--color-background)); border-radius: var(--radius-md); }',
    '.sc-danger-zone > div { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); font-size: var(--sc-small); }',
    '.sc-danger-zone > div + div { border-block-start: 1px solid color-mix(in srgb, var(--color-danger) 30%, var(--color-background)); }',
    // Overlays (in the scene's layer): a veil, a side panel, a dialog, toasts, the drawer.
    '.sc-veil { overflow: clip; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); animation: sc-fade 0.18s ease-out; }',
    '@keyframes sc-fade { from { opacity: 0; } }',
    '@keyframes sc-in-plus { from { opacity: 0; transform: translateX(24px); } }',
    '@keyframes sc-in-minus { from { opacity: 0; transform: translateX(-24px); } }',
    '.sc-side-panel { position: absolute; inset-block: 0; inset-inline-end: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; inline-size: min(27rem, 100%); background: var(--color-background); border-inline-start: 1px solid var(--color-border); box-shadow: var(--shadow-lg); animation: sc-in-plus 0.22s ease-out; }',
    '.scene[dir="rtl"] .sc-side-panel { animation-name: sc-in-minus; }',
    '.sc-panel-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.sc-panel-bar h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-panel-body { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.sc-panel-foot { display: flex; flex-wrap: wrap; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-block-start: 1px solid var(--color-border); background: var(--color-surface); }',
    '.sc-lines { display: grid; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-lines li { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }',
    '.sc-lines li > span:first-child { display: grid; min-inline-size: 0; }',
    '.sc-lines small { color: var(--color-muted-text); }',
    '.sc-lines b { font-variant-numeric: tabular-nums; white-space: nowrap; }',
    '.sc-lines li[data-total="true"] { border-block-end: 0; font-size: var(--sc-body); font-weight: 700; }',
    '.sc-steps { display: grid; margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-steps li { position: relative; display: flex; gap: var(--space-3); padding-block-end: var(--space-3); color: var(--color-muted-text); }',
    '.sc-steps li::before { content: ""; position: relative; z-index: 1; flex: none; inline-size: 0.75rem; block-size: 0.75rem; margin-block-start: 0.3em; border-radius: 50%; border: 2px solid var(--color-control-border); background: var(--color-background); }',
    '.sc-steps li:not(:last-child)::after { content: ""; position: absolute; inset-inline-start: calc(0.375rem - 1px); inset-block: 1.1em 0; inline-size: 2px; background: var(--color-border); }',
    '.sc-steps li[data-done="true"] { color: var(--color-on-surface); }',
    '.sc-steps li[data-done="true"]::before { border-color: var(--color-success); background: var(--color-success); }',
    '.sc-steps li[data-tone="danger"]::before { border-color: var(--color-danger); background: var(--color-danger); }',
    '.sc-customer { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-customer > span:last-child { display: grid; min-inline-size: 0; }',
    '.sc-customer small { color: var(--color-muted-text); overflow-wrap: anywhere; }',
    '.sc-modal-wrap { display: grid; place-items: center; padding: var(--space-3); }',
    '.sc-modal { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: min(28rem, 100%); max-block-size: 100%; overflow-y: auto; padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: sc-pop 0.2s ease-out; }',
    '@keyframes sc-pop { from { opacity: 0; transform: scale(0.97); } }',
    '.sc-modal-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }',
    '.sc-modal h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-modal p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-modal-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); }',
    '.sc-danger-btn { padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-background); background: var(--color-danger); border-radius: var(--radius-md); font-weight: 700; }',
    '.sc-danger-btn:disabled { opacity: 0.45; cursor: not-allowed; }',
    '.sc-toasts { pointer-events: none; display: flex; align-items: end; justify-content: center; padding: var(--space-4); }',
    '.sc-toast { pointer-events: auto; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-rise 0.22s ease-out; }',
    '@keyframes sc-rise { from { opacity: 0; transform: translateY(8px); } }',
    '.sc-toast button { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.sc-drawer { position: absolute; inset-block: 0; inset-inline-start: 0; display: grid; align-content: start; gap: var(--space-4); inline-size: min(17rem, 85%); padding: var(--space-4); background: var(--color-surface); box-shadow: var(--shadow-lg); overflow-y: auto; animation: sc-in-minus 0.22s ease-out; }',
    '.scene[dir="rtl"] .sc-drawer { animation-name: sc-in-plus; }',
    // Sign-in.
    '.sc-signin { display: grid; place-items: center; min-block-size: 36rem; padding: var(--space-5) var(--space-3); background: var(--color-surface); }',
    '.sc-signin-card { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: min(24rem, 100%); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }',
    '.sc-signin-card h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.sc-signin-card p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-signin-card .hw-btn { inline-size: 100%; }',
    '.sc-check-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); font-size: var(--sc-small); }',
    '.sc-check-row > span { display: inline-flex; align-items: center; gap: var(--space-2); }',
    '@container (min-width: 52rem) { .sc-pair { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); } }',
    '@container (max-width: 52rem) { .sc-table [data-col="date"] { display: none; } }',
    '@container (max-width: 34rem) {',
    '  .sc-dash, .sc-dash[data-folded="true"] { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-side { grid-template-rows: auto; padding-block: var(--space-3); border-inline-end: 0; border-block-end: 1px solid var(--color-border); }',
    '  .sc-side .sc-groups, .sc-side .sc-me, .sc-search .sc-kbd, .sc-crumbs, .sc-tools > .sc-iconbtn { display: none; }',
    '  .sc-bar-top .sc-search { flex-basis: 7rem; }',
    '  .sc-dash[data-folded="true"] .sc-side .sc-brand > span:last-child { display: inline; }',
    // Phone width (task 5.5, B-076, B-084): the column never grows past the screen to fit the table, and a large
    // spacing of the identity does not eat the narrow width (a real page tightens its padding on a phone too).
    '  .sc-main { padding: var(--space-3); gap: var(--space-4); }',
    '  .sc-panel { padding: var(--space-3); }',
    '  .hw-kpi-value { font-size: var(--sc-h3); }',
    '  .sc-table th, .sc-table td { padding-inline: var(--space-1); }',
    '  .sc-table [data-col="check"], .sc-table [data-col="amount"], .sc-table [data-col="city"], .sc-who .sc-avatar { display: none; }',
    '  .sc-modal { padding: var(--space-4); }',
    '}'
  ].join('\n');

  function start() {
    return {
      page: 'overview',
      folded: false,
      drawer: false,
      pop: null,
      period: 2,
      alert: true,
      unread: [true, true, true, false],
      q: '',
      tab: 0,
      sort: 'id',
      dir: -1,
      picked: [],
      pageNo: 0,
      order: null,
      dialog: null,
      removed: [],
      statusOf: {},
      added: [],
      draft: { who: '', amount: '', status: 3, note: '' },
      errors: {},
      view: 'grid',
      segment: 0,
      customer: null,
      notes: {},
      range: 1,
      exporting: false,
      stab: 0,
      account: { name: null, email: null, lang: 0, zone: 0 },
      notify: [true, true, false, true],
      roles: [0, 1, 2],
      gone: [],
      invites: [],
      invite: { email: '', role: 2 },
      confirmName: '',
      signedOut: false,
      signIn: { password: '', remember: true },
      toast: null,
      toastN: 0,
      undo: null,
      focus: null,
      opener: null
    };
  }

  function fill(str, map) {
    return String(str).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : all;
    });
  }

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var U = T.ui;
    var keyed = {};

    /* ---------- small builders ---------- */

    function b(cls, k, text, on, attrs) {
      var n = el('button', cls, text == null ? null : text);
      n.type = 'button';
      if (k) {
        n.setAttribute('data-k', k);
        keyed[k] = n;
      }
      if (on) n.addEventListener('click', on);
      if (attrs)
        Object.keys(attrs).forEach(function (a) {
          n.setAttribute(a, attrs[a]);
        });
      return n;
    }
    function ib(cls, k, meaning, label, on, attrs) {
      var n = b('sc-iconbtn' + (cls ? ' ' + cls : ''), k, null, on, attrs);
      n.setAttribute('aria-label', label);
      n.setAttribute('title', label);
      n.appendChild(ctx.icon(meaning));
      return n;
    }
    function primary(label, k, on) {
      var n = ctx.button(label);
      if (k) {
        n.setAttribute('data-k', k);
        keyed[k] = n;
      }
      if (on) n.addEventListener('click', on);
      return n;
    }
    function avatar(letter, size) {
      var a = el('span', 'sc-avatar', letter);
      a.setAttribute('aria-hidden', 'true');
      if (size) a.setAttribute('data-size', size);
      return a;
    }
    // Amounts in the identity's currency (ctx.money, a node; moneyText where only text fits: a label, a tooltip).
    function money(n) {
      return ctx.money(n, { maximumFractionDigits: 2 });
    }
    function moneyText(n) {
      return ctx.moneyText(n, { maximumFractionDigits: 2 });
    }
    // A day of November 2026 (the orders' month) in the identity's calendar.
    function day(d) {
      return ctx.date(new Date(2026, 10, d), { day: 'numeric', month: 'short' });
    }
    function put(tag, cls, node) {
      var n = el(tag, cls);
      n.appendChild(node);
      return n;
    }
    function pill(tone, text) {
      var p = el('span', 'sc-pill', text);
      p.setAttribute('data-tone', tone);
      return p;
    }
    function meter(share) {
      var m = el('span', 'sc-meter');
      var f = el('span');
      f.style.inlineSize = Math.max(0, Math.min(100, Math.round(share * 100))) + '%';
      m.appendChild(f);
      return m;
    }
    function tick(k, on, label, click) {
      var n = b('sc-box', k, null, click, { role: 'checkbox', 'aria-checked': String(on), 'aria-label': label });
      if (on === true) n.appendChild(ctx.icon('check'));
      return n;
    }
    function toggle(k, on, label, click) {
      return b('sc-switch', k, null, click, { role: 'switch', 'aria-checked': String(on), 'aria-label': label });
    }
    function seg(items, current, kp, pick, label) {
      var g = el('div', 'sc-seg');
      g.setAttribute('role', 'group');
      if (label) g.setAttribute('aria-label', label);
      items.forEach(function (it, i) {
        g.appendChild(
          b(
            null,
            kp + i,
            it,
            function () {
              pick(i);
            },
            { 'aria-pressed': String(i === current) }
          )
        );
      });
      return g;
    }
    function tabs(items, current, kp, pick, counts) {
      var t = el('div', 'sc-tabs');
      t.setAttribute('role', 'tablist');
      items.forEach(function (it, i) {
        var tb = b(
          null,
          kp + i,
          null,
          function () {
            pick(i);
          },
          { role: 'tab', 'aria-selected': String(i === current) }
        );
        tb.appendChild(el('span', null, it));
        if (counts) tb.appendChild(el('small', null, ctx.num(counts[i])));
        t.appendChild(tb);
      });
      return t;
    }
    function field(label, control, error, hint) {
      var f = el('div', 'sc-field');
      var id = 'sc-d-' + control.getAttribute('data-k');
      var l = el('label', null, label);
      l.setAttribute('for', id);
      control.id = id;
      f.appendChild(l);
      f.appendChild(control);
      if (error) {
        control.setAttribute('aria-invalid', 'true');
        var e = el('span', 'sc-error', error);
        e.id = id + '-e';
        control.setAttribute('aria-describedby', e.id);
        f.appendChild(e);
      } else if (hint) f.appendChild(el('span', 'sc-hint', hint));
      return f;
    }
    function input(k, value, onInput, type, ltr) {
      var n = el('input', 'sc-input');
      n.type = type || 'text';
      n.value = value;
      n.setAttribute('data-k', k);
      keyed[k] = n;
      if (ltr) n.setAttribute('dir', 'ltr');
      if (onInput)
        n.addEventListener('input', function () {
          onInput(n.value);
        });
      return n;
    }
    function select(k, options, current, onChange) {
      var s = el('select', 'sc-input');
      s.setAttribute('data-k', k);
      keyed[k] = s;
      options.forEach(function (o, i) {
        var op = el('option', null, o);
        op.value = String(i);
        if (i === current) op.selected = true;
        s.appendChild(op);
      });
      s.addEventListener('change', function () {
        onChange(Number(s.value));
      });
      return s;
    }
    function panel(title, extra) {
      var p = el('section', 'sc-panel');
      var h = el('div', 'sc-panel-head');
      h.appendChild(el('h3', null, title));
      if (extra) h.appendChild(extra);
      p.appendChild(h);
      return p;
    }
    function bdi(text) {
      return el('bdi', null, text);
    }

    /* ---------- state changes ---------- */

    function toast(key, value, undo) {
      var id = S.toastN + 1;
      ctx.set({ toast: { k: key, v: value == null ? null : value, id: id, undo: !!undo }, toastN: id });
      ctx.later(4500, function (s) {
        if (s.toast && s.toast.id === id) s.toast = null;
      });
    }
    function go(page) {
      ctx.set({ page: page, pop: null, drawer: false, order: null, customer: null, dialog: null, picked: [] });
      ctx.reveal(0);
    }
    function openLayer(patch, focusK, opener) {
      patch.focus = focusK;
      patch.opener = opener || null;
      patch.pop = null;
      ctx.set(patch);
    }
    function closeLayer(patch) {
      patch = patch || {};
      patch.focus = S.opener;
      ctx.set(patch);
    }
    // Esc closes what is on top: a dialog, then a side panel, then a menu or the drawer.
    function closeTop() {
      if (S.dialog) {
        closeLayer({ dialog: null, errors: {} });
        return true;
      }
      if (S.order != null || S.customer != null) {
        closeLayer({ order: null, customer: null });
        return true;
      }
      if (S.pop || S.drawer) {
        ctx.set({ pop: null, drawer: false, focus: S.pop ? 'pop-' + S.pop : 'fold' });
        return true;
      }
      return false;
    }
    function onKey(e) {
      if (e.key === 'Escape' && closeTop()) {
        e.preventDefault();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (keyed.search) keyed.search.focus();
      }
    }
    // Tab stays inside an open dialog or panel.
    function trap(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var list = Array.prototype.filter.call(box.querySelectorAll('button, input, select, textarea'), function (n) {
          return !n.disabled && n.offsetParent !== null;
        });
        if (!list.length) return;
        var active = box.getRootNode().activeElement;
        if (e.shiftKey && active === list[0]) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && active === list[list.length - 1]) {
          e.preventDefault();
          list[0].focus();
        }
      });
    }
    // The element a change asked for takes the focus once the scene is on screen (a dialog's first field, the
    // key that opened a closed panel).
    function focusLater() {
      if (!S.focus || !ctx.live) return;
      var want = S.focus;
      var layer = ctx.layer;
      // A later redraw may replace this one before it is on screen: whichever drawing is on screen moves the focus.
      Promise.resolve().then(function () {
        if (!layer.isConnected || S.focus !== want) return;
        S.focus = null;
        var n = layer.getRootNode().querySelector('[data-k="' + want + '"]');
        if (n) n.focus({ preventScroll: true });
      });
    }
    function drawToast() {
      if (!S.toast) return;
      var wrap = el('div', 'sc-toasts');
      var t = el('div', 'sc-toast');
      t.setAttribute('role', 'status');
      t.appendChild(ctx.icon('check'));
      var v = S.toast.v;
      t.appendChild(
        el('span', null, fill(T.toasts[S.toast.k], { n: v == null ? '' : ctx.num(v, { useGrouping: false }) }))
      );
      if (S.toast.undo && S.undo)
        t.appendChild(
          b(null, 'toast-undo', U.undo, function () {
            var back = S.undo;
            ctx.set({
              removed: S.removed.filter(function (id) {
                return back.indexOf(id) === -1;
              }),
              undo: null,
              toast: null
            });
          })
        );
      wrap.appendChild(t);
      ctx.layer.appendChild(wrap);
    }
    ctx.layer.addEventListener('keydown', onKey);

    /* ---------- the data as it stands ---------- */

    function person(i) {
      return T.people[i];
    }
    function orderList() {
      var list = ORDERS.filter(function (o) {
        return S.removed.indexOf(o[0]) === -1;
      }).map(function (o) {
        var sub = o[3].reduce(function (s, it) {
          return s + T.products[it[0]][1] * it[1];
        }, 0);
        return {
          id: o[0],
          name: person(o[1])[0],
          initial: person(o[1])[1],
          who: o[1],
          day: o[2],
          items: o[3],
          sub: sub,
          amount: Math.round(sub * (1 + VAT) + 20),
          status: S.statusOf[o[0]] || o[4]
        };
      });
      S.added.forEach(function (a) {
        if (S.removed.indexOf(a.id) !== -1) return;
        list.push({
          id: a.id,
          name: a.who,
          initial: a.who.trim().charAt(0) || '?',
          who: null,
          day: 30,
          items: [],
          sub: a.amount / (1 + VAT),
          amount: a.amount,
          status: S.statusOf[a.id] || STATUSES[a.status]
        });
      });
      return list;
    }

    /* ---------- the sign-in page (after signing out) ---------- */

    if (S.signedOut) {
      var page0 = el('div', 'sc-signin');
      page0.addEventListener('keydown', onKey);
      var card0 = el('div', 'sc-signin-card');
      var b0 = el('span', 'sc-brand');
      b0.appendChild(el('span', 'sc-mark'));
      b0.appendChild(el('span', null, ctx.brand));
      card0.appendChild(b0);
      card0.appendChild(el('h2', null, T.signIn.title));
      card0.appendChild(el('p', null, T.signIn.lead));
      var mail0 = input('in-email', S.account.email == null ? T.me[3] : S.account.email, null, 'email', true);
      card0.appendChild(field(T.signIn.email, mail0));
      var pass0 = input(
        'in-pass',
        S.signIn.password,
        function (v) {
          ctx.keep(function (s) {
            s.signIn.password = v;
          });
        },
        'password'
      );
      card0.appendChild(field(T.signIn.password, pass0, S.errors.password ? U.required : null));
      var row0 = el('div', 'sc-check-row');
      var rem = el('span');
      rem.appendChild(
        tick('in-remember', S.signIn.remember, T.signIn.remember, function () {
          ctx.set(function (s) {
            s.signIn = { password: s.signIn.password, remember: !s.signIn.remember };
          });
        })
      );
      rem.appendChild(el('span', null, T.signIn.remember));
      row0.appendChild(rem);
      row0.appendChild(
        b('sc-link', 'in-forgot', T.signIn.forgot, function () {
          toast('reset');
        })
      );
      card0.appendChild(row0);
      var signIn = function () {
        if (!S.signIn.password) return ctx.set({ errors: { password: true }, focus: 'in-pass' });
        ctx.set({
          signedOut: false,
          errors: {},
          signIn: { password: '', remember: S.signIn.remember },
          focus: 'search'
        });
        toast('welcome');
      };
      pass0.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') signIn();
      });
      card0.appendChild(primary(T.signIn.go, 'in-go', signIn));
      page0.appendChild(card0);
      drawToast();
      focusLater();
      return page0;
    }

    /* ---------- the frame: side menu and header ---------- */

    var root = el('div', 'sc-dash');
    if (S.folded) root.setAttribute('data-folded', 'true');
    root.addEventListener('keydown', onKey);
    root.addEventListener('click', function (e) {
      if (S.pop && !e.target.closest('[data-pop]')) ctx.set({ pop: null });
    });

    var all = orderList();
    var busy = all.filter(function (o) {
      return o.status === 'new' || o.status === 'progress';
    }).length;

    function nav(inDrawer) {
      var box = el('div', 'sc-groups');
      [
        [0, ['overview', 'orders', 'customers']],
        [1, ['reports', 'settings']]
      ].forEach(function (g) {
        var group = el('div', 'sc-group');
        group.appendChild(el('small', null, T.sections[g[0]]));
        g[1].forEach(function (p) {
          var item = b('sc-item', (inDrawer ? 'drawer-' : 'nav-') + p, null, function () {
            go(p);
          });
          if (S.page === p) item.setAttribute('aria-current', 'page');
          if (S.folded && !inDrawer) item.setAttribute('aria-label', T.pages[p]);
          item.appendChild(ctx.icon(ICONS[p]));
          item.appendChild(el('span', null, T.pages[p]));
          if (p === 'orders' && busy) item.appendChild(el('span', 'sc-count', ctx.num(busy)));
          group.appendChild(item);
        });
        box.appendChild(group);
      });
      return box;
    }
    function brand() {
      var br = el('div', 'sc-brand');
      br.appendChild(el('span', 'sc-mark'));
      br.appendChild(el('span', null, ctx.brand));
      return br;
    }
    function myName() {
      return S.account.name == null ? T.me[0] : S.account.name;
    }
    function myMail() {
      return S.account.email == null ? T.me[3] : S.account.email;
    }

    var side = el('nav', 'sc-side');
    side.setAttribute('aria-label', T.sections[0]);
    side.appendChild(brand());
    side.appendChild(nav(false));
    var me = el('div', 'sc-me');
    me.appendChild(avatar(T.me[2]));
    var meText = el('span');
    meText.appendChild(el('strong', null, myName()));
    meText.appendChild(el('small', null, T.me[1]));
    me.appendChild(meText);
    side.appendChild(me);
    root.appendChild(side);

    var main = el('main', 'sc-main');
    var bar = el('div', 'sc-bar-top');
    bar.appendChild(
      ib(
        '',
        'fold',
        'menu',
        U.fold,
        function () {
          // A narrow preview opens the menu as a drawer; a wide one folds it to its icons.
          if (root.getBoundingClientRect().width < 34 * 16) openLayer({ drawer: true }, 'drawer-' + S.page, 'fold');
          else ctx.set({ folded: !S.folded });
        },
        { 'aria-expanded': String(S.drawer || !S.folded) }
      )
    );
    var search = el('label', 'sc-search');
    search.appendChild(ctx.icon('search'));
    var q = el('input');
    q.type = 'search';
    q.value = S.q;
    q.placeholder = U.search;
    q.setAttribute('aria-label', U.search);
    q.setAttribute('data-k', 'search');
    keyed.search = q;
    q.addEventListener('input', function () {
      ctx.set({ q: q.value, page: 'orders', pageNo: 0, picked: [], order: null, customer: null });
    });
    search.appendChild(q);
    var keys = el('span', 'sc-kbd', U.keys);
    keys.setAttribute('dir', 'ltr');
    keys.setAttribute('aria-hidden', 'true');
    search.appendChild(keys);
    bar.appendChild(search);

    var tools = el('div', 'sc-tools');
    var unread = S.unread.filter(Boolean).length;
    var bellWrap = el('div');
    bellWrap.setAttribute('data-pop', 'alerts');
    var bell = ib(
      '',
      'pop-alerts',
      'bell',
      U.alerts,
      function () {
        ctx.set({ pop: S.pop === 'alerts' ? null : 'alerts' });
      },
      { 'aria-expanded': String(S.pop === 'alerts'), 'aria-haspopup': 'true' }
    );
    if (unread) {
      var dot = el('span', 'sc-dot', ctx.num(unread));
      dot.setAttribute('aria-hidden', 'true');
      bell.appendChild(dot);
    }
    bellWrap.appendChild(bell);
    if (S.pop === 'alerts') {
      var pop = el('div', 'sc-pop');
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', U.alerts);
      var ph = el('div', 'sc-pop-head');
      ph.appendChild(el('strong', null, U.alerts));
      if (unread)
        ph.appendChild(
          b(null, 'mark-read', U.markRead, function () {
            ctx.set({ unread: [false, false, false, false], focus: 'pop-alerts' });
          })
        );
      pop.appendChild(ph);
      T.alerts.forEach(function (a, i) {
        var item = b('sc-pop-item', 'alert-' + i, null, function () {
          var read = S.unread.slice();
          read[i] = false;
          if (i === 0) openLayer({ unread: read, page: 'orders', order: 1056 }, 'panel-close', 'pop-alerts');
          else if (i === 1) ctx.set({ unread: read, page: 'reports', pop: null });
          else if (i === 2) ctx.set({ unread: read, page: 'customers', pop: null });
          else ctx.set({ unread: read, page: 'settings', stab: 3, pop: null });
        });
        if (!S.unread[i]) item.setAttribute('data-read', 'true');
        item.appendChild(el('span', 'sc-unread'));
        var tx = el('span');
        tx.appendChild(el('span', null, a[0]));
        tx.appendChild(el('small', null, a[1]));
        item.appendChild(tx);
        pop.appendChild(item);
      });
      bellWrap.appendChild(pop);
    }
    tools.appendChild(bellWrap);
    tools.appendChild(
      ib('', 'gear', 'settings', T.pages.settings, function () {
        go('settings');
      })
    );
    var meWrap = el('div');
    meWrap.setAttribute('data-pop', 'me');
    var meBtn = b(
      'sc-me-btn',
      'pop-me',
      null,
      function () {
        ctx.set({ pop: S.pop === 'me' ? null : 'me' });
      },
      { 'aria-label': U.account, 'aria-expanded': String(S.pop === 'me'), 'aria-haspopup': 'true' }
    );
    meBtn.appendChild(avatar(T.me[2]));
    meWrap.appendChild(meBtn);
    if (S.pop === 'me') {
      var mp = el('div', 'sc-pop');
      mp.setAttribute('role', 'menu');
      mp.setAttribute('aria-label', U.account);
      var who = el('div', 'sc-pop-who');
      who.appendChild(avatar(T.me[2]));
      var whoT = el('span');
      whoT.appendChild(el('strong', null, myName()));
      var mail = el('small');
      mail.appendChild(bdi(myMail()));
      whoT.appendChild(mail);
      who.appendChild(whoT);
      mp.appendChild(who);
      mp.appendChild(el('hr'));
      [
        [
          'user',
          U.profile,
          function () {
            ctx.set({ page: 'settings', stab: 0, pop: null });
          }
        ],
        [
          'settings',
          T.pages.settings,
          function () {
            go('settings');
          }
        ],
        [
          'bell',
          U.help,
          function () {
            ctx.set({ pop: null });
            toast('help');
          }
        ]
      ].forEach(function (m, i) {
        var it = b('sc-pop-item', 'me-' + i, null, m[2], { role: 'menuitem' });
        it.appendChild(ctx.icon(m[0]));
        it.appendChild(el('span', null, m[1]));
        mp.appendChild(it);
      });
      mp.appendChild(el('hr'));
      var out = b(
        'sc-pop-item',
        'me-out',
        null,
        function () {
          ctx.set({ signedOut: true, pop: null, order: null, customer: null, dialog: null, focus: 'in-pass' });
          ctx.reveal(0);
        },
        { role: 'menuitem', 'data-tone': 'danger' }
      );
      out.appendChild(ctx.icon('arrow'));
      out.appendChild(el('span', null, U.signOut));
      mp.appendChild(out);
      meWrap.appendChild(mp);
    }
    tools.appendChild(meWrap);
    bar.appendChild(tools);
    main.appendChild(bar);

    var crumbs = el('div', 'sc-crumbs');
    crumbs.appendChild(el('span', null, T.sections[0]));
    crumbs.appendChild(ctx.icon('chevron'));
    crumbs.appendChild(el('span', null, T.pages[S.page]));
    main.appendChild(crumbs);

    /* ---------- the pages ---------- */

    function heading(title, lead, actions) {
      var top = el('div', 'sc-top');
      var h = el('div');
      h.appendChild(el('h2', null, title));
      if (lead) h.appendChild(el('p', null, lead));
      top.appendChild(h);
      if (actions) top.appendChild(actions);
      return top;
    }
    function bars(labels, series, top, kp, describe) {
      var plot = el('div', 'sc-plot');
      var axis = el('div', 'sc-axis');
      axis.setAttribute('aria-hidden', 'true');
      [top, top / 2, 0].forEach(function (a) {
        axis.appendChild(
          // One way for the whole axis, decided by its top: all short from 10,000 on, else all in full.
          el('span', null, ctx.compact(Math.round(a), { notation: top >= 10000 ? 'compact' : 'standard' }))
        );
      });
      plot.appendChild(axis);
      var row = el('div', 'sc-bars');
      labels.forEach(function (label, i) {
        var col = b('sc-month', kp + i, null, null, { 'aria-label': describe(i) });
        series.forEach(function (values, n) {
          var s = el('span');
          s.style.blockSize = Math.round((values[i] / top) * 100) + '%';
          // Direct labels name the period's bars only (one number per month, never one on every mark).
          if (n === 0 && ctx.chart.style.labels === 'direct') {
            var v = el('b', 'sc-val', ctx.compact(values[i], { notation: 'compact', maximumFractionDigits: 1 }));
            v.setAttribute('aria-hidden', 'true');
            s.appendChild(v);
          }
          col.appendChild(s);
        });
        var tip = el('span', 'sc-tip', label + ' · ');
        tip.appendChild(money(series[0][i]));
        tip.setAttribute('aria-hidden', 'true');
        col.appendChild(tip);
        row.appendChild(col);
      });
      plot.appendChild(row);
      var names = el('div', 'sc-months');
      names.setAttribute('aria-hidden', 'true');
      labels.forEach(function (m) {
        names.appendChild(el('span', null, m));
      });
      plot.appendChild(names);
      return plot;
    }
    function keyList(names, shares) {
      var list = el('ul', 'sc-shares');
      names.forEach(function (name, i) {
        var li = el('li');
        var key = el('span', 'sc-key');
        key.setAttribute('data-series', String(i));
        li.appendChild(key);
        li.appendChild(el('span', null, name));
        li.appendChild(el('b', null, ctx.num(shares[i], { style: 'percent' })));
        list.appendChild(li);
      });
      return list;
    }

    function overview() {
      var O = T.overview;
      var p = S.period;
      var acts = el('div', 'sc-top-actions');
      acts.appendChild(
        seg(
          O.range,
          p,
          'period-',
          function (i) {
            ctx.set({ period: i });
          },
          O.rangeLabel
        )
      );
      acts.appendChild(
        b('sc-alt', 'export-overview', U.export, function () {
          toast('exported');
        })
      );
      acts.appendChild(
        primary(O.action, 'new-report', function () {
          go('reports');
        })
      );
      main.appendChild(heading(T.pages.overview, U.updated, acts));

      if (S.alert) {
        var alert = el('div', 'sc-alert');
        alert.setAttribute('role', 'status');
        alert.appendChild(ctx.icon('bell'));
        alert.appendChild(el('span', null, O.alert[0]));
        alert.appendChild(
          b('sc-link', 'renew', O.alert[1], function () {
            toast('renew');
          })
        );
        alert.appendChild(
          ib('', 'alert-close', 'close', U.close, function () {
            ctx.set({ alert: false, focus: 'new-report' });
          })
        );
        main.appendChild(alert);
      }

      var kpis = el('section', 'hw-kpis sc-kpis');
      O.kpis.forEach(function (k, n) {
        var card = ctx.kpi(k[0], ctx.compact(k[1][p], { maximumFractionDigits: 1 }), Math.round(k[2][p] * 1000) / 10, {
          spark: O.sparks[n].map(function (v, i) {
            return Math.min(10, v + ((i * (p + 1)) % 3) - 1);
          })
        });
        var delta = card.querySelector('.hw-kpi-delta');
        if (delta) delta.appendChild(el('small', 'sc-vs', U.vsLast));
        kpis.appendChild(card);
      });
      main.appendChild(kpis);

      var pair = el('div', 'sc-pair');
      var C = O.chart;
      var legend = el('div', 'sc-legend');
      C.legend.forEach(function (l, i) {
        var s = el('span');
        var key = el('span', 'sc-key');
        key.setAttribute('data-series', String(i));
        s.appendChild(key);
        s.appendChild(el('span', null, l));
        legend.appendChild(s);
      });
      var chart = panel(C.titles[p], legend);
      chart.classList.add('sc-chart');
      chart.appendChild(
        bars(C.labels[p], C.values[p], C.tops[p], 'bar-', function (i) {
          return (
            C.labels[p][i] +
            ': ' +
            moneyText(C.values[p][0][i]) +
            ' (' +
            C.legend[1] +
            ': ' +
            moneyText(C.values[p][1][i]) +
            ')'
          );
        })
      );
      pair.appendChild(chart);

      var R = O.ring;
      var ring = panel(R[0]);
      var row = el('div', 'sc-ring-row');
      var donut = el('div', 'sc-ring');
      donut.setAttribute('role', 'img');
      var colors = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)'];
      var at = 0;
      donut.style.background =
        'conic-gradient(' +
        R[3]
          .map(function (share, i) {
            var from = at;
            at += share;
            return colors[i] + ' ' + Math.round(from * 100) + '% ' + Math.round(at * 100) + '%';
          })
          .join(', ') +
        ')';
      donut.setAttribute(
        'aria-label',
        R[2]
          .map(function (n, i) {
            return n + ' ' + ctx.num(R[3][i], { style: 'percent' });
          })
          .join(' / ')
      );
      var hole = el('div', 'sc-hole');
      var holeText = el('span');
      holeText.appendChild(el('strong', null, ctx.compact(O.kpis[1][1][p])));
      holeText.appendChild(el('small', null, R[1]));
      hole.appendChild(holeText);
      donut.appendChild(hole);
      row.appendChild(donut);
      row.appendChild(keyList(R[2], R[3]));
      ring.appendChild(row);
      pair.appendChild(ring);
      main.appendChild(pair);

      var pair2 = el('div', 'sc-pair');
      var F = O.feed;
      var feedPanel = panel(
        F[0],
        b('sc-link', 'feed-all', F[1], function () {
          go('orders');
        })
      );
      var feed = el('ul', 'sc-feed');
      F[2].forEach(function (a) {
        var li = el('li');
        li.appendChild(avatar(person(a[0])[1]));
        var tx = el('span');
        var line = el('span');
        line.appendChild(el('strong', null, person(a[0])[0]));
        line.appendChild(document.createTextNode(' ' + a[1]));
        tx.appendChild(line);
        tx.appendChild(el('small', null, a[2]));
        li.appendChild(tx);
        feed.appendChild(li);
      });
      feedPanel.appendChild(feed);
      pair2.appendChild(feedPanel);
      var goals = panel(O.goals[0]);
      var gl = el('ul', 'sc-hbars sc-goals');
      O.goals[1].forEach(function (g) {
        var li = el('li');
        var line = el('div');
        line.appendChild(el('span', null, g[0]));
        line.appendChild(el('b', null, ctx.num(g[1], { style: 'percent' })));
        li.appendChild(line);
        li.appendChild(meter(g[1]));
        gl.appendChild(li);
      });
      goals.appendChild(gl);
      pair2.appendChild(goals);
      main.appendChild(pair2);
    }

    function orders() {
      var D = T.orders;
      var acts = el('div', 'sc-top-actions');
      acts.appendChild(
        b('sc-alt', 'export-orders', U.export, function () {
          toast('exported');
        })
      );
      acts.appendChild(
        primary(D.add, 'new-order', function () {
          openLayer(
            { dialog: 'new-order', errors: {}, draft: { who: '', amount: '', status: 3, note: '' } },
            'no-who',
            'new-order'
          );
        })
      );
      main.appendChild(heading(D.title, D.lead, acts));

      var wrap = el('section', 'sc-panel');
      var filters = el('div', 'sc-filters');
      var fs = el('label', 'sc-search');
      fs.appendChild(ctx.icon('search'));
      var fq = el('input');
      fq.type = 'search';
      fq.value = S.q;
      fq.placeholder = D.search;
      fq.setAttribute('aria-label', D.search);
      fq.setAttribute('data-k', 'orders-q');
      keyed['orders-q'] = fq;
      fq.addEventListener('input', function () {
        ctx.set({ q: fq.value, pageNo: 0, picked: [] });
      });
      fs.appendChild(fq);
      filters.appendChild(fs);
      wrap.appendChild(filters);

      var keys = [null, 'done', 'progress', 'cancelled', 'new'];
      var q = S.q.trim().toLowerCase();
      var matching = all.filter(function (o) {
        return !q || String(o.id).indexOf(q) !== -1 || o.name.toLowerCase().indexOf(q) !== -1;
      });
      var counts = keys.map(function (k) {
        return matching.filter(function (o) {
          return !k || o.status === k;
        }).length;
      });
      wrap.appendChild(
        tabs(
          D.tabs,
          S.tab,
          'otab-',
          function (i) {
            ctx.set({ tab: i, pageNo: 0, picked: [] });
          },
          counts
        )
      );
      var shown = matching.filter(function (o) {
        return !keys[S.tab] || o.status === keys[S.tab];
      });
      var by = S.sort;
      shown.sort(function (a, c) {
        var x =
          by === 'name'
            ? a.name.localeCompare(c.name)
            : by === 'status'
              ? a.status.localeCompare(c.status)
              : a[by] - c[by];
        return (x || a.id - c.id) * S.dir;
      });
      var pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
      var pageNo = Math.min(S.pageNo, pages - 1);
      var rows = shown.slice(pageNo * PER_PAGE, pageNo * PER_PAGE + PER_PAGE);

      if (S.picked.length) {
        var bulk = el('div', 'sc-bulk');
        bulk.setAttribute('role', 'status');
        bulk.appendChild(el('strong', null, fill(D.picked, { n: ctx.num(S.picked.length) })));
        bulk.appendChild(
          b(null, 'bulk-export', U.export, function () {
            toast('exported');
          })
        );
        bulk.appendChild(
          b(null, 'bulk-remove', D.remove, function () {
            openLayer({ dialog: 'remove' }, 'confirm-no', 'bulk-remove');
          })
        );
        bulk.appendChild(
          b(null, 'bulk-clear', D.clear, function () {
            ctx.set({ picked: [], focus: 'pick-all' });
          })
        );
        wrap.appendChild(bulk);
      }

      if (!rows.length) {
        var empty = el('div', 'sc-empty');
        empty.appendChild(ctx.icon('search'));
        empty.appendChild(el('strong', null, D.none[0]));
        empty.appendChild(el('p', null, D.none[1]));
        empty.appendChild(
          b('sc-alt', 'clear-q', D.none[2], function () {
            ctx.set({ q: '', tab: 0, focus: 'orders-q' });
          })
        );
        wrap.appendChild(empty);
      } else {
        var table = el('table', 'sc-table');
        var thead = el('thead');
        var hr = el('tr');
        var th0 = el('th');
        th0.setAttribute('data-col', 'check');
        var pageIds = rows.map(function (o) {
          return o.id;
        });
        var allPicked = pageIds.every(function (id) {
          return S.picked.indexOf(id) !== -1;
        });
        var somePicked = pageIds.some(function (id) {
          return S.picked.indexOf(id) !== -1;
        });
        th0.appendChild(
          tick('pick-all', allPicked ? true : somePicked ? 'mixed' : false, D.pickAll, function () {
            ctx.set({ picked: allPicked ? [] : pageIds.slice() });
          })
        );
        hr.appendChild(th0);
        [
          ['id', null],
          ['name', null],
          ['day', 'date'],
          ['amount', 'amount'],
          ['status', null]
        ].forEach(function (c, i) {
          var th = el('th');
          if (c[1]) th.setAttribute('data-col', c[1]);
          if (S.sort === c[0]) th.setAttribute('aria-sort', S.dir > 0 ? 'ascending' : 'descending');
          var sb = b(
            null,
            'sort-' + c[0],
            null,
            function () {
              ctx.set({ sort: c[0], dir: S.sort === c[0] ? -S.dir : 1 });
            },
            { 'aria-label': fill(D.sortBy, { name: D.head[i] }) }
          );
          sb.appendChild(el('span', null, D.head[i]));
          sb.appendChild(ctx.icon('chevron'));
          th.appendChild(sb);
          hr.appendChild(th);
        });
        thead.appendChild(hr);
        table.appendChild(thead);
        var tbody = el('tbody');
        rows.forEach(function (o) {
          var tr = el('tr');
          tr.setAttribute('data-row', String(o.id));
          var on = S.picked.indexOf(o.id) !== -1;
          if (on) tr.setAttribute('data-on', 'true');
          tr.addEventListener('click', function (e) {
            if (e.target.closest('.sc-box, .sc-open')) return;
            openLayer({ order: o.id }, 'panel-close', 'open-' + o.id);
          });
          var c0 = el('td');
          c0.setAttribute('data-col', 'check');
          c0.appendChild(
            tick('pick-' + o.id, on, fill(D.pick, { n: o.id }), function () {
              ctx.set(function (s) {
                s.picked =
                  s.picked.indexOf(o.id) === -1
                    ? s.picked.concat([o.id])
                    : s.picked.filter(function (x) {
                        return x !== o.id;
                      });
              });
            })
          );
          tr.appendChild(c0);
          var c1 = el('td');
          c1.appendChild(
            b('sc-open', 'open-' + o.id, ctx.num(o.id, { useGrouping: false }), function () {
              openLayer({ order: o.id }, 'panel-close', 'open-' + o.id);
            })
          );
          tr.appendChild(c1);
          var who = el('td');
          var w = el('span', 'sc-who');
          w.appendChild(avatar(o.initial));
          w.appendChild(el('span', null, o.name));
          who.appendChild(w);
          tr.appendChild(who);
          var date = el('td', null, day(o.day));
          date.setAttribute('data-col', 'date');
          tr.appendChild(date);
          var amount = put('td', null, money(o.amount));
          amount.setAttribute('data-col', 'amount');
          tr.appendChild(amount);
          var st = el('td');
          st.appendChild(pill(o.status, T.statuses[o.status]));
          tr.appendChild(st);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
      }
      var pager = el('div', 'sc-pager');
      var from = shown.length ? pageNo * PER_PAGE + 1 : 0;
      pager.appendChild(
        el(
          'span',
          null,
          ctx.num(from) +
            '–' +
            ctx.num(Math.min(shown.length, (pageNo + 1) * PER_PAGE)) +
            ' ' +
            U.of +
            ' ' +
            ctx.num(shown.length)
        )
      );
      var pg = el('div', 'sc-pages');
      pg.setAttribute('role', 'group');
      pg.setAttribute('aria-label', U.page);
      var prev = b(null, 'pg-prev', U.prev, function () {
        ctx.set({ pageNo: pageNo - 1 });
      });
      prev.disabled = pageNo === 0;
      pg.appendChild(prev);
      for (var i = 0; i < pages; i++)
        (function (n) {
          var pb = b(
            null,
            'pg-' + n,
            ctx.num(n + 1),
            function () {
              ctx.set({ pageNo: n });
            },
            { 'aria-label': U.page + ' ' + ctx.num(n + 1) }
          );
          if (n === pageNo) pb.setAttribute('aria-current', 'page');
          pg.appendChild(pb);
        })(i);
      var next = b(null, 'pg-next', U.next, function () {
        ctx.set({ pageNo: pageNo + 1 });
      });
      next.disabled = pageNo >= pages - 1;
      pg.appendChild(next);
      pager.appendChild(pg);
      wrap.appendChild(pager);
      main.appendChild(wrap);
    }

    function customerNumbers(i) {
      var mine = all.filter(function (o) {
        return o.who === i;
      });
      return {
        orders: mine.length + ((i * 3) % 7) + 1,
        spend:
          mine.reduce(function (s, o) {
            return s + o.amount;
          }, 0) +
          ((i * 431) % 1900) +
          120
      };
    }

    function customers() {
      var C = T.customers;
      var acts = el('div', 'sc-top-actions');
      acts.appendChild(
        seg(
          C.views,
          S.view === 'grid' ? 0 : 1,
          'view-',
          function (i) {
            ctx.set({ view: i ? 'list' : 'grid' });
          },
          C.viewLabel
        )
      );
      main.appendChild(heading(C.title, C.lead, acts));
      var segs = [null, 'new', 'vip', 'regular', 'idle'];
      var list = T.people
        .map(function (p, i) {
          var n = customerNumbers(i);
          return { i: i, p: p, orders: n.orders, spend: n.spend };
        })
        .filter(function (c) {
          return !segs[S.segment] || c.p[4] === segs[S.segment];
        });
      var counts = segs.map(function (s) {
        return T.people.filter(function (p) {
          return !s || p[4] === s;
        }).length;
      });
      var wrap = el('section', 'sc-panel');
      wrap.appendChild(
        tabs(
          C.segments,
          S.segment,
          'seg-',
          function (i) {
            ctx.set({ segment: i });
          },
          counts
        )
      );
      if (S.view === 'grid') {
        var grid = el('div', 'sc-people-grid');
        list.forEach(function (c) {
          var card = b('sc-person', 'cust-' + c.i, null, function () {
            openLayer({ customer: c.i }, 'panel-close', 'cust-' + c.i);
          });
          var top = el('span', 'sc-person-top');
          top.appendChild(avatar(c.p[1]));
          var nm = el('span');
          nm.appendChild(el('strong', null, c.p[0]));
          nm.appendChild(el('small', null, c.p[2]));
          top.appendChild(nm);
          top.appendChild(pill(c.p[4], C.tags[c.p[4]]));
          card.appendChild(top);
          var nums = el('span', 'sc-person-nums');
          var n1 = el('span');
          n1.appendChild(el('span', null, C.orders + ': '));
          n1.appendChild(el('b', null, ctx.num(c.orders)));
          nums.appendChild(n1);
          var n2 = el('span');
          n2.appendChild(el('span', null, C.spend + ': '));
          n2.appendChild(put('b', null, money(c.spend)));
          nums.appendChild(n2);
          card.appendChild(nums);
          card.appendChild(el('small', null, fill(C.since, { y: ctx.num(c.p[5], { useGrouping: false }) })));
          grid.appendChild(card);
        });
        wrap.appendChild(grid);
      } else {
        var table = el('table', 'sc-table');
        var hr = el('tr');
        C.head.forEach(function (h, i) {
          var th = el('th', null, h);
          if (i === 1) th.setAttribute('data-col', 'city');
          hr.appendChild(th);
        });
        var thead = el('thead');
        thead.appendChild(hr);
        table.appendChild(thead);
        var tbody = el('tbody');
        list.forEach(function (c) {
          var tr = el('tr');
          tr.setAttribute('data-row', String(c.i));
          tr.addEventListener('click', function (e) {
            if (e.target.closest('.sc-open')) return;
            openLayer({ customer: c.i }, 'panel-close', 'cust-' + c.i);
          });
          var td = el('td');
          var w = el('span', 'sc-who');
          w.appendChild(avatar(c.p[1]));
          w.appendChild(
            b('sc-open', 'cust-' + c.i, c.p[0], function () {
              openLayer({ customer: c.i }, 'panel-close', 'cust-' + c.i);
            })
          );
          td.appendChild(w);
          tr.appendChild(td);
          var city = el('td', null, c.p[2]);
          city.setAttribute('data-col', 'city');
          tr.appendChild(city);
          tr.appendChild(el('td', 'sc-num', ctx.num(c.orders)));
          tr.appendChild(put('td', 'sc-num', money(c.spend)));
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
      }
      main.appendChild(wrap);
    }

    function reports() {
      var R = T.reports;
      var acts = el('div', 'sc-top-actions');
      acts.appendChild(
        seg(
          R.ranges,
          S.range,
          'range-',
          function (i) {
            ctx.set({ range: i });
          },
          R.title
        )
      );
      var ex = primary(S.exporting ? U.exporting : R.exportPdf, 'export-report', function () {
        if (S.exporting) return;
        ctx.set({ exporting: true });
        ctx.later(900, function (s) {
          s.exporting = false;
          s.toastN += 1;
          s.toast = { k: 'exported', v: null, id: s.toastN, undo: false };
          var id = s.toastN;
          ctx.later(4500, function (s2) {
            if (s2.toast && s2.toast.id === id) s2.toast = null;
          });
        });
      });
      if (S.exporting) ex.setAttribute('aria-busy', 'true');
      acts.appendChild(ex);
      main.appendChild(heading(R.title, R.lead, acts));
      var f = R.factors[S.range];
      var labels = R.labels[S.range];
      var pair = el('div', 'sc-pair');
      var sales = panel(R.sales);
      sales.classList.add('sc-chart');
      var base = [9, 12, 10, 14, 13, 16, 11];
      var vals = labels.map(function (l, i) {
        return Math.round(base[i % base.length] * 160 * f * (7 / labels.length));
      });
      var top = Math.max.apply(null, vals) * 1.15;
      sales.appendChild(
        bars(labels, [vals], top, 'rbar-', function (i) {
          return labels[i] + ': ' + moneyText(vals[i]);
        })
      );
      pair.appendChild(sales);
      var topP = panel(R.top);
      var hb = el('ul', 'sc-hbars');
      var shares = [0.46, 0.27, 0.17, 0.1];
      T.products.forEach(function (p, i) {
        var li = el('li');
        var line = el('div');
        line.appendChild(el('span', null, p[0]));
        line.appendChild(el('b', null, ctx.num(Math.round(1200 * f * shares[i]))));
        li.appendChild(line);
        li.appendChild(meter(shares[i] / shares[0]));
        hb.appendChild(li);
      });
      topP.appendChild(hb);
      pair.appendChild(topP);
      main.appendChild(pair);
      var ch = panel(R.channels);
      var split = [0.58 - S.range * 0.02, 0.3 + S.range * 0.01, 0.12 + S.range * 0.01];
      var stack = el('div', 'sc-stack');
      stack.setAttribute('role', 'img');
      stack.setAttribute(
        'aria-label',
        R.channelNames
          .map(function (n, i) {
            return n + ' ' + ctx.num(split[i], { style: 'percent' });
          })
          .join(' / ')
      );
      ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)'].forEach(function (c, i) {
        var s = el('span');
        s.style.inlineSize = Math.round(split[i] * 100) + '%';
        s.style.background = c;
        stack.appendChild(s);
      });
      ch.appendChild(stack);
      ch.appendChild(keyList(R.channelNames, split));
      main.appendChild(ch);
    }

    function settings() {
      var G = T.settings;
      main.appendChild(heading(G.title, null, null));
      var wrap = el('section', 'sc-panel');
      wrap.appendChild(
        tabs(G.tabs, S.stab, 'stab-', function (i) {
          ctx.set({ stab: i, errors: {} });
        })
      );
      var body = el('div', 'sc-form');
      body.setAttribute('role', 'tabpanel');
      body.setAttribute('aria-label', G.tabs[S.stab]);
      if (S.stab === 0) {
        var A = G.account;
        var photo = el('div', 'sc-photo');
        photo.appendChild(avatar(T.me[2], 'lg'));
        photo.appendChild(
          b('sc-alt', 'photo', A.photo, function () {
            toast('photo');
          })
        );
        body.appendChild(photo);
        var row = el('div', 'sc-row2');
        row.appendChild(
          field(
            A.name,
            input('acc-name', myName(), function (v) {
              ctx.keep(function (s) {
                s.account = Object.assign({}, s.account, { name: v });
              });
            }),
            S.errors.name ? U.required : null
          )
        );
        row.appendChild(
          field(
            A.email,
            input(
              'acc-email',
              myMail(),
              function (v) {
                ctx.keep(function (s) {
                  s.account = Object.assign({}, s.account, { email: v });
                });
              },
              'email',
              true
            ),
            S.errors.email ? U.badEmail : null
          )
        );
        body.appendChild(row);
        var row2 = el('div', 'sc-row2');
        row2.appendChild(field(A.phone, input('acc-phone', ctx.telText('0551234567'), null, 'tel', true)));
        row2.appendChild(
          field(
            A.lang,
            select('acc-lang', A.langs, S.account.lang, function (v) {
              ctx.keep(function (s) {
                s.account = Object.assign({}, s.account, { lang: v });
              });
            })
          )
        );
        row2.appendChild(
          field(
            A.zone,
            select('acc-zone', A.zones, S.account.zone, function (v) {
              ctx.keep(function (s) {
                s.account = Object.assign({}, s.account, { zone: v });
              });
            })
          )
        );
        body.appendChild(row2);
        var acts = el('div', 'sc-top-actions');
        acts.appendChild(
          primary(U.save, 'acc-save', function () {
            var errors = {};
            if (!myName().trim()) errors.name = true;
            if (!EMAIL.test(myMail())) errors.email = true;
            if (errors.name || errors.email)
              return ctx.set({ errors: errors, focus: errors.name ? 'acc-name' : 'acc-email' });
            ctx.set({ errors: {} });
            toast('saved');
          })
        );
        body.appendChild(acts);
      } else if (S.stab === 1) {
        var M = G.team;
        var tt = el('div', 'sc-top');
        tt.appendChild(el('p', null, M.lead));
        tt.appendChild(
          primary(M.invite, 'invite', function () {
            openLayer({ dialog: 'invite', errors: {}, invite: { email: '', role: 2 } }, 'inv-email', 'invite');
          })
        );
        body.appendChild(tt);
        var list = el('ul', 'sc-list');
        M.members.forEach(function (m, i) {
          if (S.gone.indexOf(i) !== -1) return;
          var li = el('li');
          li.appendChild(avatar(m[1]));
          var tx = el('span', 'sc-list-text');
          tx.appendChild(el('strong', null, m[0]));
          var sm = el('small');
          sm.appendChild(bdi(m[2]));
          tx.appendChild(sm);
          li.appendChild(tx);
          var rs = select('role-' + i, M.roles, S.roles[i], function (v) {
            ctx.set(function (s) {
              s.roles = s.roles.slice();
              s.roles[i] = v;
            });
            toast('saved');
          });
          rs.setAttribute('aria-label', M.role + ': ' + m[0]);
          rs.disabled = i === 0;
          li.appendChild(rs);
          if (i)
            li.appendChild(
              ib('', 'rm-' + i, 'close', fill(M.removeMember, { name: m[0] }), function () {
                ctx.set({ gone: S.gone.concat([i]), focus: 'invite' });
              })
            );
          list.appendChild(li);
        });
        S.invites.forEach(function (v, i) {
          var li = el('li');
          li.appendChild(avatar(v.email.charAt(0).toUpperCase()));
          var tx = el('span', 'sc-list-text');
          var st = el('strong');
          st.appendChild(bdi(v.email));
          tx.appendChild(st);
          tx.appendChild(el('small', null, M.roles[v.role]));
          li.appendChild(tx);
          li.appendChild(pill('pending', M.pending));
          li.appendChild(
            ib('', 'rm-inv-' + i, 'close', fill(M.removeMember, { name: v.email }), function () {
              ctx.set(function (s) {
                s.invites = s.invites.filter(function (x, j) {
                  return j !== i;
                });
                s.focus = 'invite';
              });
            })
          );
          list.appendChild(li);
        });
        body.appendChild(list);
      } else if (S.stab === 2) {
        var nl = el('ul', 'sc-list');
        G.notify.forEach(function (n, i) {
          var li = el('li');
          var tx = el('span', 'sc-list-text');
          tx.appendChild(el('strong', null, n[0]));
          tx.appendChild(el('small', null, n[1]));
          li.appendChild(tx);
          li.appendChild(
            toggle('notify-' + i, S.notify[i], n[0], function () {
              ctx.set(function (s) {
                s.notify = s.notify.slice();
                s.notify[i] = !s.notify[i];
              });
            })
          );
          nl.appendChild(li);
        });
        body.appendChild(nl);
        var ns = el('div', 'sc-top-actions');
        ns.appendChild(
          primary(U.save, 'notify-save', function () {
            toast('saved');
          })
        );
        body.appendChild(ns);
      } else if (S.stab === 3) {
        var B = G.billing;
        var plan = el('div', 'sc-plan');
        var phd = el('div', 'sc-plan-head');
        phd.appendChild(el('strong', null, B.plan));
        var price = el('span', 'sc-price');
        price.appendChild(put('b', null, money(B.price)));
        price.appendChild(el('span', null, B.per));
        phd.appendChild(price);
        plan.appendChild(phd);
        plan.appendChild(el('small', null, fill(B.renews, { d: ctx.date(new Date(2027, 0, 1)) })));
        var use = el('div', 'sc-hbars');
        var ul = el('div');
        ul.appendChild(el('span', null, B.usage[0]));
        ul.appendChild(el('b', null, ctx.num(B.usage[1]) + ' / ' + ctx.num(B.usage[2])));
        use.appendChild(ul);
        use.appendChild(meter(B.usage[1] / B.usage[2]));
        plan.appendChild(use);
        plan.appendChild(
          primary(B.upgrade, 'upgrade', function () {
            toast('upgraded');
          })
        );
        body.appendChild(plan);
        var cr = el('div', 'sc-cardrow');
        var visa = el('span', 'sc-visa', B.card[0]);
        visa.setAttribute('dir', 'ltr');
        cr.appendChild(visa);
        var ct = el('span');
        var num = el('strong');
        num.appendChild(bdi(B.card[1]));
        ct.appendChild(num);
        ct.appendChild(el('small', null, B.card[2]));
        cr.appendChild(ct);
        cr.appendChild(
          b('sc-alt', 'card-update', B.update, function () {
            toast('cardUpdate');
          })
        );
        body.appendChild(cr);
        body.appendChild(el('h3', 'sc-sub', B.invoices));
        var table = el('table', 'sc-table');
        var hr = el('tr');
        B.head.forEach(function (h) {
          hr.appendChild(el('th', null, h));
        });
        hr.appendChild(el('th'));
        var thead = el('thead');
        thead.appendChild(hr);
        table.appendChild(thead);
        var tbody = el('tbody');
        B.rows.forEach(function (r, i) {
          var tr = el('tr');
          var c0 = el('td');
          c0.appendChild(bdi(r[0]));
          tr.appendChild(c0);
          tr.appendChild(el('td', null, r[1]));
          tr.appendChild(put('td', 'sc-num', money(B.price)));
          var st = el('td');
          st.appendChild(pill('paid', B.paid));
          tr.appendChild(st);
          var dl = el('td');
          dl.appendChild(
            ib('sc-dl', 'dl-' + i, 'arrow', fill(B.download, { n: r[0] }), function () {
              toast('downloaded');
            })
          );
          tr.appendChild(dl);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        body.appendChild(table);
      } else {
        var Z = G.danger;
        var zone = el('div', 'sc-danger-zone');
        Z.rows.forEach(function (r, i) {
          var row = el('div');
          var tx = el('span', 'sc-list-text');
          tx.appendChild(el('strong', null, r[0]));
          tx.appendChild(el('small', null, r[1]));
          row.appendChild(tx);
          var key = b('sc-alt', 'danger-' + i, r[2], function () {
            if (i === 0) toast('exported');
            else openLayer({ dialog: 'delete-store', confirmName: '' }, 'confirm-name', 'danger-1');
          });
          if (i) key.setAttribute('data-tone', 'danger');
          row.appendChild(key);
          zone.appendChild(row);
        });
        body.appendChild(zone);
      }
      wrap.appendChild(body);
      main.appendChild(wrap);
    }

    if (S.page === 'orders') orders();
    else if (S.page === 'customers') customers();
    else if (S.page === 'reports') reports();
    else if (S.page === 'settings') settings();
    else overview();
    root.appendChild(main);

    /* ---------- overlays ---------- */

    function veil(close) {
      var v = el('div', 'sc-veil');
      v.addEventListener('click', function (e) {
        if (e.target === v) close();
      });
      return v;
    }
    function sidePanel(title, k) {
      var v = veil(function () {
        closeLayer({ order: null, customer: null });
      });
      var p = el('aside', 'sc-side-panel');
      p.setAttribute('role', 'dialog');
      p.setAttribute('aria-modal', 'true');
      p.setAttribute('aria-labelledby', 'sc-panel-title');
      var head = el('div', 'sc-panel-bar');
      var h = el('h3', null, title);
      h.id = 'sc-panel-title';
      head.appendChild(h);
      head.appendChild(
        ib('', 'panel-close', 'close', U.close, function () {
          closeLayer({ order: null, customer: null });
        })
      );
      p.appendChild(head);
      var body = el('div', 'sc-panel-body');
      body.setAttribute('data-scroll', k);
      p.appendChild(body);
      v.appendChild(p);
      trap(p);
      ctx.layer.appendChild(v);
      return { panel: p, body: body };
    }
    function modal(title, k) {
      var wrap = veil(function () {
        closeLayer({ dialog: null, errors: {} });
      });
      wrap.classList.add('sc-modal-wrap');
      var m = el('div', 'sc-modal');
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'sc-modal-title');
      m.setAttribute('data-scroll', k);
      var head = el('div', 'sc-modal-head');
      var h = el('h3', null, title);
      h.id = 'sc-modal-title';
      head.appendChild(h);
      head.appendChild(
        ib('', 'modal-close', 'close', U.close, function () {
          closeLayer({ dialog: null, errors: {} });
        })
      );
      m.appendChild(head);
      wrap.appendChild(m);
      trap(m);
      ctx.layer.appendChild(wrap);
      return m;
    }
    function dialogKeys(box, cancelK, go) {
      var a = el('div', 'sc-modal-actions');
      a.appendChild(
        b('sc-alt', cancelK, U.cancel, function () {
          closeLayer({ dialog: null, errors: {} });
        })
      );
      a.appendChild(go);
      box.appendChild(a);
    }

    if (S.drawer) {
      var dv = veil(function () {
        ctx.set({ drawer: false, focus: 'fold' });
      });
      var drawer = el('nav', 'sc-drawer');
      drawer.setAttribute('aria-label', T.sections[0]);
      var dh = el('div', 'sc-panel-head');
      dh.appendChild(brand());
      dh.appendChild(
        ib('', 'drawer-close', 'close', U.close, function () {
          ctx.set({ drawer: false, focus: 'fold' });
        })
      );
      drawer.appendChild(dh);
      drawer.appendChild(nav(true));
      dv.appendChild(drawer);
      trap(drawer);
      ctx.layer.appendChild(dv);
    }

    var open =
      S.order != null
        ? all.filter(function (x) {
            return x.id === S.order;
          })[0]
        : null;
    if (open) {
      var O = T.order;
      var o = open;
      var sp = sidePanel(fill(O.title, { n: ctx.num(o.id, { useGrouping: false }) }), 'order');
      var bd = sp.body;
      var meta = el('div', 'sc-top');
      meta.appendChild(el('p', null, fill(O.placed, { d: ctx.date(new Date(2026, 10, o.day)) })));
      meta.appendChild(pill(o.status, T.statuses[o.status]));
      bd.appendChild(meta);
      bd.appendChild(el('h4', 'sc-sub', O.items));
      var lines = el('ul', 'sc-lines');
      o.items.forEach(function (it) {
        var li = el('li');
        var nm = el('span');
        nm.appendChild(el('span', null, T.products[it[0]][0]));
        nm.appendChild(el('small', null, fill(O.qty, { n: ctx.num(it[1]) })));
        li.appendChild(nm);
        li.appendChild(put('b', null, money(T.products[it[0]][1] * it[1])));
        lines.appendChild(li);
      });
      [
        [O.subtotal, o.sub],
        [O.shipping, o.items.length ? 20 : 0],
        [O.vat, o.sub * VAT],
        [O.total, o.amount]
      ].forEach(function (r, i) {
        var li = el('li');
        if (i === 3) li.setAttribute('data-total', 'true');
        li.appendChild(el('span', null, r[0]));
        li.appendChild(put('b', null, money(Math.round(r[1] * 100) / 100)));
        lines.appendChild(li);
      });
      bd.appendChild(lines);
      bd.appendChild(el('h4', 'sc-sub', O.customer));
      var cust = el('div', 'sc-customer');
      cust.appendChild(avatar(o.initial));
      var custT = el('span');
      custT.appendChild(el('strong', null, o.name));
      if (o.who != null) {
        var cm = el('small');
        cm.appendChild(bdi(person(o.who)[3]));
        custT.appendChild(cm);
        custT.appendChild(el('small', null, person(o.who)[2]));
      }
      cust.appendChild(custT);
      bd.appendChild(cust);
      bd.appendChild(el('h4', 'sc-sub', O.timeline));
      var steps = el('ol', 'sc-steps');
      var reached = { new: 1, progress: 3, done: 4, cancelled: 2 }[o.status];
      O.steps.forEach(function (s, i) {
        if (o.status === 'cancelled' && i >= 2) return;
        var li = el('li', null, s);
        if (i < reached) li.setAttribute('data-done', 'true');
        steps.appendChild(li);
      });
      if (o.status === 'cancelled') {
        var cx = el('li', null, O.cancelled);
        cx.setAttribute('data-tone', 'danger');
        cx.setAttribute('data-done', 'true');
        steps.appendChild(cx);
      }
      bd.appendChild(steps);
      var foot = el('div', 'sc-panel-foot');
      if (o.status !== 'done' && o.status !== 'cancelled') {
        foot.appendChild(
          primary(O.complete, 'order-done', function () {
            ctx.set(function (s) {
              s.statusOf = Object.assign({}, s.statusOf);
              s.statusOf[o.id] = 'done';
              s.focus = 'order-print';
            });
            toast('completed', o.id);
          })
        );
      }
      foot.appendChild(
        b('sc-alt', 'order-print', O.print, function () {
          toast('printed');
        })
      );
      if (o.status !== 'done' && o.status !== 'cancelled') {
        foot.appendChild(
          b('sc-alt', 'order-cancel', O.cancel, function () {
            ctx.set(function (s) {
              s.statusOf = Object.assign({}, s.statusOf);
              s.statusOf[o.id] = 'cancelled';
              s.focus = 'order-print';
            });
            toast('cancelledOne', o.id);
          })
        );
      }
      var rm = b('sc-alt', 'order-remove', O.remove, function () {
        openLayer({ dialog: 'remove-one', order: S.order }, 'confirm-no', 'order-remove');
      });
      rm.setAttribute('data-tone', 'danger');
      foot.appendChild(rm);
      sp.panel.appendChild(foot);
    }

    if (S.customer != null) {
      var C = T.customers;
      var cp = person(S.customer);
      var cs = sidePanel(cp[0], 'customer');
      var cb = cs.body;
      var top = el('div', 'sc-customer');
      top.appendChild(avatar(cp[1], 'lg'));
      var tt = el('span');
      tt.appendChild(el('strong', null, cp[0]));
      var tm = el('small');
      tm.appendChild(bdi(cp[3]));
      tt.appendChild(tm);
      tt.appendChild(el('small', null, cp[2] + ' · ' + fill(C.since, { y: ctx.num(cp[5], { useGrouping: false }) })));
      top.appendChild(tt);
      cb.appendChild(top);
      var nums = customerNumbers(S.customer);
      var cl = el('ul', 'sc-lines');
      [
        [C.tags[cp[4]], null],
        [C.orders, ctx.num(nums.orders)],
        [C.spend, money(nums.spend)]
      ].forEach(function (r, i) {
        var li = el('li');
        li.appendChild(el('span', null, i ? r[0] : ''));
        if (i) li.appendChild(typeof r[1] === 'object' ? put('b', null, r[1]) : el('b', null, r[1]));
        else li.replaceChild(pill(cp[4], r[0]), li.firstChild);
        cl.appendChild(li);
      });
      cb.appendChild(cl);
      var mine = all.filter(function (x) {
        return x.who === S.customer;
      });
      cb.appendChild(el('h4', 'sc-sub', C.recent));
      if (mine.length) {
        var ml = el('ul', 'sc-lines');
        mine.forEach(function (x) {
          var li = el('li');
          var nm = el('span');
          nm.appendChild(
            b('sc-open', 'cust-order-' + x.id, ctx.num(x.id, { useGrouping: false }), function () {
              openLayer({ customer: null, order: x.id, page: 'orders' }, 'panel-close', 'nav-orders');
            })
          );
          nm.appendChild(el('small', null, day(x.day)));
          li.appendChild(nm);
          li.appendChild(pill(x.status, T.statuses[x.status]));
          ml.appendChild(li);
        });
        cb.appendChild(ml);
      } else cb.appendChild(el('p', 'sc-hint', C.noOrders));
      var note = el('textarea', 'sc-input');
      note.value = S.notes[S.customer] || '';
      note.setAttribute('data-k', 'cust-note');
      keyed['cust-note'] = note;
      note.addEventListener('input', function () {
        var v = note.value;
        ctx.keep(function (s) {
          s.notes = Object.assign({}, s.notes);
          s.notes[s.customer] = v;
        });
      });
      cb.appendChild(field(C.note, note, null, C.noteHint));
      var cf = el('div', 'sc-panel-foot');
      cf.appendChild(
        primary(C.message, 'cust-message', function () {
          toast('messageSent');
        })
      );
      cf.appendChild(
        b('sc-alt', 'cust-edit', C.edit, function () {
          go('settings');
        })
      );
      cs.panel.appendChild(cf);
    }

    if (S.dialog === 'new-order') {
      var N = T.newOrder;
      var m = modal(N.title, 'dlg-new');
      var d = S.draft;
      m.appendChild(
        field(
          N.who,
          input('no-who', d.who, function (v) {
            ctx.keep(function (s) {
              s.draft = Object.assign({}, s.draft, { who: v });
            });
          }),
          S.errors.who ? U.required : null
        )
      );
      var row = el('div', 'sc-row2');
      var amt = input('no-amount', d.amount, function (v) {
        ctx.keep(function (s) {
          s.draft = Object.assign({}, s.draft, { amount: v });
        });
      });
      amt.setAttribute('inputmode', 'decimal');
      row.appendChild(field(N.amount, amt, S.errors.amount ? U.badAmount : null));
      row.appendChild(
        field(
          N.status,
          select(
            'no-status',
            STATUSES.map(function (k) {
              return T.statuses[k];
            }),
            d.status,
            function (v) {
              ctx.keep(function (s) {
                s.draft = Object.assign({}, s.draft, { status: v });
              });
            }
          )
        )
      );
      m.appendChild(row);
      var nt = el('textarea', 'sc-input');
      nt.value = d.note;
      nt.setAttribute('data-k', 'no-note');
      keyed['no-note'] = nt;
      nt.addEventListener('input', function () {
        var v = nt.value;
        ctx.keep(function (s) {
          s.draft = Object.assign({}, s.draft, { note: v });
        });
      });
      m.appendChild(field(N.note, nt));
      dialogKeys(
        m,
        'no-cancel',
        primary(N.add, 'no-add', function () {
          var who = S.draft.who.trim();
          var amount = Number(
            String(S.draft.amount)
              .replace(/[٠-٩]/g, function (c) {
                return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c));
              })
              .replace('٫', '.')
              .replace(',', '.')
          );
          var errors = {};
          if (!who) errors.who = true;
          if (!(amount > 0)) errors.amount = true;
          if (errors.who || errors.amount)
            return ctx.set({ errors: errors, focus: errors.who ? 'no-who' : 'no-amount' });
          var id =
            Math.max.apply(
              null,
              ORDERS.map(function (x) {
                return x[0];
              }).concat(
                S.added.map(function (x) {
                  return x.id;
                })
              )
            ) + 1;
          ctx.set({
            added: S.added.concat([{ id: id, who: who, amount: Math.round(amount), status: S.draft.status }]),
            dialog: null,
            errors: {},
            q: '',
            tab: 0,
            sort: 'id',
            dir: -1,
            pageNo: 0,
            focus: 'open-' + id
          });
          toast('added', id);
        })
      );
    }

    if (S.dialog === 'remove' || S.dialog === 'remove-one') {
      var X = T.confirm;
      var one = S.dialog === 'remove-one';
      var ids = one ? [S.order] : S.picked.slice();
      var cm2 = modal(X.title, 'dlg-remove');
      cm2.setAttribute('role', 'alertdialog');
      cm2.appendChild(el('p', null, one ? fill(X.one, { n: ctx.num(S.order, { useGrouping: false }) }) : X.text));
      dialogKeys(
        cm2,
        'confirm-no',
        b('sc-danger-btn', 'confirm-yes', X.yes, function () {
          ctx.set({
            removed: S.removed.concat(ids),
            picked: [],
            dialog: null,
            order: null,
            undo: ids,
            focus: 'new-order'
          });
          toast('removed', ids.length, true);
        })
      );
    }

    if (S.dialog === 'invite') {
      var I = T.settings.team;
      var im = modal(I.dialog[0], 'dlg-invite');
      var mailIn = input(
        'inv-email',
        S.invite.email,
        function (v) {
          ctx.keep(function (s) {
            s.invite = { email: v, role: s.invite.role };
          });
        },
        'email',
        true
      );
      mailIn.placeholder = I.dialog[2];
      im.appendChild(field(I.dialog[1], mailIn, S.errors.invite ? U.badEmail : null));
      im.appendChild(
        field(
          I.role,
          select('inv-role', I.roles.slice(1), S.invite.role - 1, function (v) {
            ctx.keep(function (s) {
              s.invite = { email: s.invite.email, role: v + 1 };
            });
          })
        )
      );
      dialogKeys(
        im,
        'inv-cancel',
        primary(I.dialog[3], 'inv-send', function () {
          var v = S.invite.email.trim();
          if (!EMAIL.test(v)) return ctx.set({ errors: { invite: true }, focus: 'inv-email' });
          ctx.set({
            invites: S.invites.concat([{ email: v, role: S.invite.role }]),
            dialog: null,
            errors: {},
            focus: 'invite'
          });
          toast('invited');
        })
      );
    }

    if (S.dialog === 'delete-store') {
      var Z = T.settings.danger.dialog;
      var zm = modal(Z[0], 'dlg-store');
      zm.setAttribute('role', 'alertdialog');
      var zp = el('p', null, Z[1] + ' ');
      zp.appendChild(el('strong', null, ctx.brand));
      zm.appendChild(zp);
      var nameIn = input('confirm-name', S.confirmName, function (v) {
        ctx.set({ confirmName: v });
      });
      nameIn.setAttribute('aria-label', Z[1]);
      nameIn.setAttribute('autocomplete', 'off');
      zm.appendChild(nameIn);
      var match = S.confirmName.trim() === String(ctx.brand).trim();
      var del = b('sc-danger-btn', 'store-delete', Z[2], function () {
        if (!match) return;
        closeLayer({ dialog: null, confirmName: '' });
        toast('deleteAsked');
      });
      del.disabled = !match;
      dialogKeys(zm, 'store-cancel', del);
    }

    drawToast();
    focusLater();
    return root;
  }

  // Opens the back office on one screen of a blueprint (catalog plan, phase 2: the «Screens» panel). Inventory:
  // the overview (today's numbers), the sales list (the orders page), the reports and the staff (the team tab of
  // the settings). SaaS: the team and billing tabs of the settings. Menus, the drawer, panels, dialogs and toasts
  // close; the sign-in page (after signing out) gives way to the screen.
  var SCREENS = {
    overview: 'overview',
    reports: 'reports',
    staff: 'settings',
    team: 'settings',
    billing: 'settings'
  };
  function visit(s, screen) {
    if (!Object.prototype.hasOwnProperty.call(SCREENS, screen)) return false;
    s.page = SCREENS[screen];
    s.signedOut = false;
    s.drawer = false;
    s.pop = null;
    s.order = null;
    s.customer = null;
    s.dialog = null;
    s.errors = {};
    s.picked = [];
    s.toast = null;
    s.undo = null;
    s.exporting = false;
    s.focus = null;
    s.opener = null;
    if (screen === 'overview') s.period = 0;
    else if (screen === 'billing') s.stab = 3;
    else if (screen !== 'reports') s.stab = 1;
    return true;
  }

  H.scenes.dashboard = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);
